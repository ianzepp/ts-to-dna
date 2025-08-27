import { TYPE_MOTIFS } from '../core/motifs.js';
import { bytesToDNA, stringToPayload, calculateCRC32 } from '../core/utils.js';
import crypto from 'crypto';

/**
 * Filesystem Metadata Encoder
 * 
 * Optimized for encoding complete filesystems in DNA:
 * - File/directory structure and hierarchy
 * - File metadata (names, paths, timestamps, permissions)
 * - Filesystem properties (inodes, links, attributes)
 * - Platform-specific metadata (macOS, Windows, Linux)
 * 
 * Designed for reconstructing entire directory trees from DNA storage.
 */

// Distributed biological filesystem metadata sub-motifs
export const FILESYSTEM_METADATA_SUBMOTIFS = {
  // File identification (ultra-high frequency - 0% GC)
  'file_id': 'AAAT',        // File content hash (8 hex chars = 16 DNA bases, 77.8% space savings vs UUID)
  'parent_id': 'AATA',      // Parent directory content hash
  'name': 'AATT',           // Display name
  'extension': 'ATAA',      // File extension
  'content_hash': 'ATTA',   // Full content verification hash (optional)
  
  // File attributes (very high frequency - 0% GC) 
  'size': 'TAAA',           // File size in bytes
  'type': 'TAAT',           // Entry type (file/directory/symlink)
  'storage_location': 'TATA', // Biological storage location ID
  'replica_count': 'TTTA',  // Number of DNA replicas
  'shard_count': 'TTAA',    // Number of content shards
  
  // Timestamps (very high frequency - 0% GC)
  'created': 'TTAA',        // Creation timestamp
  'modified': 'TTTT',       // Modification timestamp (most accessed)
  'accessed': 'ATAT',       // Last access timestamp
  'archived': 'TATT',       // Archive timestamp
  
  // Distributed system internals (high frequency - 25% GC)
  'hash': 'AAAC',           // Content hash (integrity verification)
  'checksum': 'AAAG',       // Metadata checksum
  'version': 'AACA',        // File version number
  'sequence_id': 'AACT',    // DNA sequence identifier
  'chunk_id': 'AGAA',       // Chunk identifier (for large files)
  
  // Reference relationships (high frequency - 25% GC)
  'ref_file': 'AGAC',       // References another file by UUID
  'ref_parent': 'AGAG',     // Parent directory UUID
  'ref_children': 'AGAT',   // Child file UUIDs (JSON array)
  'ref_symlink': 'AGCA',    // Symlink target UUID
  'ref_content': 'AGCC',    // Content storage UUID
  
  // Biological storage metadata (medium frequency - 25% GC)
  'dna_organism': 'AGCG',   // Host organism identifier
  'dna_location': 'AGCT',   // Storage location in organism
  'dna_replicas': 'AGTA',   // Replica locations
  'synthesis_date': 'AGTC', // DNA synthesis timestamp
  'retrieval_key': 'AGTG',  // Biological retrieval identifier
  
  // Platform-specific (medium frequency - 50% GC)
  // macOS extended attributes
  'bundle': 'ACCA',         // Bundle identifier
  'creator': 'ACCT',        // Creator application
  'finder_info': 'ACGA',    // Finder info
  'resource_fork': 'ACGT',  // Resource fork data
  'quarantine': 'ACTC',     // Quarantine attribute
  'spotlight': 'ACTG',      // Spotlight metadata
  
  // Windows attributes
  'attributes': 'ATCA',     // Windows file attributes
  'security': 'ATCC',       // Security descriptor
  'streams': 'ATCG',        // Alternate data streams
  'shortname': 'ATCT',      // 8.3 short name
  
  // Linux extended attributes
  'xattr': 'ATGA',          // Extended attributes
  'selinux': 'ATGC',        // SELinux context
  'capabilities': 'ATGG',   // File capabilities
  'acl': 'ATGT',            // Access control list
  
  // Version control integration (lower frequency - 50% GC)
  'git_hash': 'CCAA',       // Git object hash
  'git_author': 'CCAT',     // Git author
  'git_commit': 'CCTA',     // Git commit info
  'git_branch': 'CCTT',     // Git branch
  'svn_revision': 'CGAA',   // SVN revision
  
  // Archive/backup metadata (lower frequency - 75% GC)
  'archive_date': 'CGCA',   // Archive timestamp
  'backup_set': 'CGCC',     // Backup set ID
  'compression': 'CGCG',    // Compression method
  'encryption': 'CGCT',     // Encryption status
  'integrity': 'CGGA'       // Integrity verification
} as const;

// Filesystem value types (optimized for common filesystem values)
export const FILESYSTEM_VALUE_SUBMOTIFS = {
  // Common file types (0% GC for highest frequency)
  'file_type': 'AAAA',      // Regular file
  'dir_type': 'TTTT',       // Directory (Note: homopolymer - handle carefully)
  'link_type': 'ATAT',      // Symbolic link
  'device_type': 'TATA',    // Device file
  
  // Permission patterns (0% GC)
  'perm_755': 'AATT',       // rwxr-xr-x (common executable)
  'perm_644': 'TTAA',       // rw-r--r-- (common file)
  'perm_600': 'ATTA',       // rw------- (private file)
  'perm_777': 'TAAT',       // rwxrwxrwx (full access)
  
  // Common extensions (25% GC)
  'ext_ts': 'AAAC',         // .ts files
  'ext_js': 'AAAG',         // .js files  
  'ext_json': 'AACA',       // .json files
  'ext_md': 'AACT',         // .md files
  'ext_txt': 'AGAC',        // .txt files
  'ext_log': 'AGAG',        // .log files
  
  // Size categories (25% GC)
  'size_small': 'AGAA',     // < 1KB
  'size_medium': 'AGAT',    // 1KB - 1MB
  'size_large': 'AGCA',     // 1MB - 100MB
  'size_huge': 'AGCC',      // > 100MB
  
  // Value encodings (25% GC)
  'string_value': 'ACAA',   // String follows
  'number_value': 'ACAC',   // Number follows
  'timestamp_value': 'ACAG', // Unix timestamp follows
  'boolean_true': 'ACAT',   // Boolean true
  'boolean_false': 'ACCA',  // Boolean false
  'null_value': 'ACCC'      // Null/undefined
} as const;

// Filesystem structure markers (0% GC for ultra-high frequency)
export const FILESYSTEM_STRUCTURE_SUBMOTIFS = {
  'fs_start': 'AAAA',       // Start filesystem block
  'fs_end': 'TTAA',         // End filesystem block (avoid TTTT homopolymer)
  'entry_start': 'ATAT',    // Start file/directory entry
  'entry_end': 'TATA',      // End file/directory entry
  'metadata_start': 'ATTA', // Start metadata section
  'metadata_end': 'TAAT',   // End metadata section
  'hierarchy_up': 'ATTT',   // Move up directory level
  'hierarchy_down': 'TAAA'  // Move down directory level
} as const;

export interface FilesystemEntry {
  // Content-based identification
  file_id: string;          // SHA256-short of content (8 hex chars = 16 DNA bases)
  name: string;             // Display name
  type: 'file' | 'directory' | 'symlink';
  
  // Content and verification
  content?: string;         // File content (for files)
  content_hash: string;     // Full SHA256 for verification
  size: number;             // Size in bytes
  
  // Biological storage
  storage_location?: string; // Organism/location identifier
  replica_count?: number;   // Number of DNA replicas
  shard_count?: number;     // Number of content shards (for large files)
  
  // Timestamps
  created: Date;
  modified: Date;
  accessed?: Date;
  archived?: Date;
  
  // Relationships (using content hashes)
  parent_id?: string;       // Parent directory content hash
  children_ids?: string[];  // Child file content hashes
  ref_files?: string[];     // Referenced file content hashes (imports/dependencies)
  
  // Platform metadata
  extension?: string;       // File extension
  permissions?: number;     // Unix permissions
  owner?: string;           // File owner
  group?: string;          // File group
  
  // Extended attributes
  xattrs?: Record<string, any>;
  
  // Version control (optional)
  git_hash?: string;
  git_author?: string;
  git_commit?: string;
}

export interface FilesystemMetadata {
  // Filesystem root info
  rootPath: string;
  filesystemType: string;
  totalFiles: number;
  totalDirectories: number;
  totalSize: number;
  
  // Archive info
  createdBy: string;
  createdAt: Date;
  version: string;
  
  // Compression info
  compressionMethod: string;
  originalSize: number;
  compressedSize: number;
  
  // Integrity
  overallHash: string;
  checksumMethod: string;
}

export class FilesystemMetadataEncoder {
  
  /**
   * Generate content-based file ID (8-character SHA256)
   */
  static generateFileId(content: string): string {
    const hash = crypto.createHash('sha256').update(content, 'utf8').digest('hex');
    return hash.substring(0, 8); // 8 hex chars = 16 DNA bases (77.8% savings vs UUID)
  }
  
  /**
   * Generate directory ID based on children and metadata
   */
  static generateDirectoryId(name: string, childIds: string[]): string {
    const directorySignature = name + '|' + childIds.sort().join(',');
    const hash = crypto.createHash('sha256').update(directorySignature, 'utf8').digest('hex');
    return hash.substring(0, 8); // 8 hex chars for consistency
  }
  
  /**
   * Create filesystem entry from file content
   */
  static createFileEntry(
    name: string,
    content: string,
    options: {
      parentId?: string;
      storageLocation?: string;
      replicaCount?: number;
    } = {}
  ): FilesystemEntry {
    const contentHash = crypto.createHash('sha256').update(content, 'utf8').digest('hex');
    const fileId = contentHash.substring(0, 8); // 8-character hash
    
    return {
      file_id: fileId,
      name,
      type: 'file',
      content,
      content_hash: contentHash,
      size: Buffer.byteLength(content, 'utf8'),
      created: new Date(),
      modified: new Date(),
      parent_id: options.parentId,
      storage_location: options.storageLocation,
      replica_count: options.replicaCount || 1,
      extension: name.split('.').pop() || ''
    };
  }
  
  /**
   * Create directory entry
   */
  static createDirectoryEntry(
    name: string,
    childIds: string[],
    options: {
      parentId?: string;
      storageLocation?: string;
    } = {}
  ): FilesystemEntry {
    const directoryId = this.generateDirectoryId(name, childIds);
    
    return {
      file_id: directoryId,
      name,
      type: 'directory',
      content_hash: directoryId, // Directory hash is based on structure
      size: 0,
      created: new Date(),
      modified: new Date(),
      parent_id: options.parentId,
      children_ids: childIds,
      storage_location: options.storageLocation
    };
  }
  
  /**
   * Encode complete filesystem structure in DNA
   */
  static encodeFilesystem(
    entries: FilesystemEntry[],
    metadata: FilesystemMetadata
  ): string {
    console.log(`🗂️  Encoding filesystem: ${metadata.totalFiles} files, ${metadata.totalDirectories} directories`);
    
    let result = TYPE_MOTIFS.METADATA; // 4-base metadata motif
    result += FILESYSTEM_STRUCTURE_SUBMOTIFS.fs_start; // 4-base filesystem start
    
    // Encode filesystem metadata header
    result += this.encodeFilesystemMetadata(metadata);
    
    // Encode directory structure and files
    result += this.encodeDirectoryTree(entries);
    
    // End filesystem block
    result += FILESYSTEM_STRUCTURE_SUBMOTIFS.fs_end;
    
    console.log(`   Encoded filesystem metadata: ${result.length} bases`);
    return result;
  }
  
  /**
   * Encode filesystem header metadata
   */
  private static encodeFilesystemMetadata(metadata: FilesystemMetadata): string {
    let result = FILESYSTEM_STRUCTURE_SUBMOTIFS.metadata_start;
    
    // Encode each metadata property using optimized sub-motifs
    result += this.encodeProperty('path', metadata.rootPath);
    result += this.encodeProperty('filesystem', metadata.filesystemType);
    result += this.encodeProperty('created', metadata.createdAt);
    result += this.encodeProperty('version', metadata.version);
    result += this.encodeProperty('hash', metadata.overallHash);
    result += this.encodeProperty('size', metadata.originalSize);
    
    result += FILESYSTEM_STRUCTURE_SUBMOTIFS.metadata_end;
    return result;
  }
  
  /**
   * Encode directory tree structure
   */
  private static encodeDirectoryTree(entries: FilesystemEntry[]): string {
    let result = '';
    
    for (const entry of entries) {
      result += FILESYSTEM_STRUCTURE_SUBMOTIFS.entry_start;
      result += this.encodeFilesystemEntry(entry);
      result += FILESYSTEM_STRUCTURE_SUBMOTIFS.entry_end;
    }
    
    return result;
  }
  
  /**
   * Encode individual filesystem entry (file or directory)
   */
  private static encodeFilesystemEntry(entry: FilesystemEntry): string {
    let result = '';
    
    // Essential file properties
    result += this.encodeProperty('filename', entry.name);
    result += this.encodeProperty('path', entry.path);
    result += this.encodeProperty('type', entry.type);
    result += this.encodeProperty('size', entry.size || 0);
    result += this.encodeProperty('modified', entry.modified);
    result += this.encodeProperty('created', entry.created);
    
    // Permissions and ownership
    if (entry.permissions) {
      result += this.encodeProperty('permissions', entry.permissions);
    }
    if (entry.owner) {
      result += this.encodeProperty('owner', entry.owner);
    }
    if (entry.group) {
      result += this.encodeProperty('group', entry.group);
    }
    
    // Content hash for integrity
    if (entry.contentHash) {
      result += this.encodeProperty('hash', entry.contentHash);
    }
    
    // Platform-specific attributes
    if (entry.inode) {
      result += this.encodeProperty('inode', entry.inode);
    }
    
    // Extended attributes
    if (entry.xattrs && Object.keys(entry.xattrs).length > 0) {
      for (const [key, value] of Object.entries(entry.xattrs)) {
        result += this.encodeProperty(key, value);
      }
    }
    
    // Directory children (recursive)
    if (entry.children && entry.children.length > 0) {
      result += FILESYSTEM_STRUCTURE_SUBMOTIFS.hierarchy_down;
      result += this.encodeDirectoryTree(entry.children);
      result += FILESYSTEM_STRUCTURE_SUBMOTIFS.hierarchy_up;
    }
    
    return result;
  }
  
  /**
   * Encode property using optimized sub-motifs
   */
  private static encodeProperty(key: string, value: any): string {
    let result = '';
    
    // Use optimized sub-motif for property key
    const keyMotif = FILESYSTEM_METADATA_SUBMOTIFS[key as keyof typeof FILESYSTEM_METADATA_SUBMOTIFS];
    if (keyMotif) {
      result += keyMotif;
    } else {
      // Fallback to string encoding for custom properties
      result += FILESYSTEM_VALUE_SUBMOTIFS.string_value;
      result += stringToPayload(key);
    }
    
    // Encode value based on type
    result += this.encodeFilesystemValue(value);
    
    return result;
  }
  
  /**
   * Encode filesystem value with type-specific optimization
   */
  private static encodeFilesystemValue(value: any): string {
    if (value === null || value === undefined) {
      return FILESYSTEM_VALUE_SUBMOTIFS.null_value;
    }
    
    if (typeof value === 'boolean') {
      return value ? FILESYSTEM_VALUE_SUBMOTIFS.boolean_true : FILESYSTEM_VALUE_SUBMOTIFS.boolean_false;
    }
    
    if (typeof value === 'number') {
      return FILESYSTEM_VALUE_SUBMOTIFS.number_value + this.encodeNumber(value);
    }
    
    if (value instanceof Date) {
      return FILESYSTEM_VALUE_SUBMOTIFS.timestamp_value + this.encodeTimestamp(value);
    }
    
    if (typeof value === 'string') {
      // Check for common filesystem patterns
      if (this.isCommonExtension(value)) {
        const extMotif = this.getExtensionMotif(value);
        if (extMotif) return extMotif;
      }
      
      if (this.isCommonPermission(value)) {
        const permMotif = this.getPermissionMotif(value);
        if (permMotif) return permMotif;
      }
      
      if (this.isCommonFileType(value)) {
        const typeMotif = this.getFileTypeMotif(value);
        if (typeMotif) return typeMotif;
      }
      
      // Generic string encoding
      return FILESYSTEM_VALUE_SUBMOTIFS.string_value + stringToPayload(value);
    }
    
    // Unknown type - encode as string
    return FILESYSTEM_VALUE_SUBMOTIFS.string_value + stringToPayload(String(value));
  }
  
  /**
   * Encode Unix timestamp efficiently
   */
  private static encodeTimestamp(date: Date): string {
    const timestamp = Math.floor(date.getTime() / 1000);
    const buffer = new ArrayBuffer(4);
    const view = new DataView(buffer);
    view.setUint32(0, timestamp, false);
    return bytesToDNA(new Uint8Array(buffer));
  }
  
  /**
   * Encode number efficiently based on range
   */
  private static encodeNumber(num: number): string {
    if (Number.isInteger(num)) {
      if (num >= 0 && num < 256) {
        // Single byte for small numbers
        return bytesToDNA(new Uint8Array([num]));
      } else if (num >= 0 && num < 65536) {
        // Two bytes for medium numbers
        const buffer = new ArrayBuffer(2);
        const view = new DataView(buffer);
        view.setUint16(0, num, false);
        return bytesToDNA(new Uint8Array(buffer));
      } else {
        // Four bytes for large numbers
        const buffer = new ArrayBuffer(4);
        const view = new DataView(buffer);
        view.setUint32(0, num, false);
        return bytesToDNA(new Uint8Array(buffer));
      }
    } else {
      // Floating point - encode as string
      return stringToPayload(num.toString());
    }
  }
  
  /**
   * Check for common file extensions
   */
  private static isCommonExtension(value: string): boolean {
    const commonExts = ['.ts', '.js', '.json', '.md', '.txt', '.log', '.css', '.html', '.xml', '.yml'];
    return commonExts.includes(value.toLowerCase());
  }
  
  /**
   * Get optimized motif for common extensions
   */
  private static getExtensionMotif(ext: string): string | null {
    const extMotifs: Record<string, string> = {
      '.ts': FILESYSTEM_VALUE_SUBMOTIFS.ext_ts,
      '.js': FILESYSTEM_VALUE_SUBMOTIFS.ext_js,
      '.json': FILESYSTEM_VALUE_SUBMOTIFS.ext_json,
      '.md': FILESYSTEM_VALUE_SUBMOTIFS.ext_md,
      '.txt': FILESYSTEM_VALUE_SUBMOTIFS.ext_txt,
      '.log': FILESYSTEM_VALUE_SUBMOTIFS.ext_log
    };
    return extMotifs[ext.toLowerCase()] || null;
  }
  
  /**
   * Check for common permission patterns
   */
  private static isCommonPermission(value: string): boolean {
    return ['755', '644', '600', '777', '666', '555'].includes(value);
  }
  
  /**
   * Get optimized motif for common permissions
   */
  private static getPermissionMotif(perm: string): string | null {
    const permMotifs: Record<string, string> = {
      '755': FILESYSTEM_VALUE_SUBMOTIFS.perm_755,
      '644': FILESYSTEM_VALUE_SUBMOTIFS.perm_644,
      '600': FILESYSTEM_VALUE_SUBMOTIFS.perm_600,
      '777': FILESYSTEM_VALUE_SUBMOTIFS.perm_777
    };
    return permMotifs[perm] || null;
  }
  
  /**
   * Check for common file types
   */
  private static isCommonFileType(value: string): boolean {
    return ['file', 'directory', 'symlink', 'device'].includes(value.toLowerCase());
  }
  
  /**
   * Get optimized motif for common file types
   */
  private static getFileTypeMotif(type: string): string | null {
    const typeMotifs: Record<string, string> = {
      'file': FILESYSTEM_VALUE_SUBMOTIFS.file_type,
      'directory': FILESYSTEM_VALUE_SUBMOTIFS.dir_type,
      'symlink': FILESYSTEM_VALUE_SUBMOTIFS.link_type,
      'device': FILESYSTEM_VALUE_SUBMOTIFS.device_type
    };
    return typeMotifs[type.toLowerCase()] || null;
  }
  
  /**
   * Calculate compression benefit for filesystem metadata
   */
  static estimateFilesystemCompression(entries: FilesystemEntry[]): {
    totalFiles: number;
    estimatedMetadataSize: number;
    naiveMetadataSize: number;
    compressionRatio: number;
    spaceSavings: number;
  } {
    let totalFiles = 0;
    let metadataProperties = 0;
    
    const countEntries = (entryList: FilesystemEntry[]) => {
      for (const entry of entryList) {
        totalFiles++;
        metadataProperties += 6; // Basic properties: name, path, type, size, created, modified
        
        if (entry.permissions) metadataProperties++;
        if (entry.owner) metadataProperties++;
        if (entry.group) metadataProperties++;
        if (entry.contentHash) metadataProperties++;
        if (entry.xattrs) metadataProperties += Object.keys(entry.xattrs).length;
        
        if (entry.children) {
          countEntries(entry.children);
        }
      }
    };
    
    countEntries(entries);
    
    // Estimate compression
    const avgPropertySize = 20; // Average property name + value length
    const naiveSize = metadataProperties * avgPropertySize * 4; // 4 bases per char
    const compressedSize = metadataProperties * 12; // ~12 bases per property with sub-motifs
    
    return {
      totalFiles,
      estimatedMetadataSize: compressedSize,
      naiveMetadataSize: naiveSize,
      compressionRatio: compressedSize / naiveSize,
      spaceSavings: naiveSize - compressedSize
    };
  }
}

// Export reverse mappings for decoding
export const REVERSE_FILESYSTEM_METADATA_SUBMOTIFS = Object.fromEntries(
  Object.entries(FILESYSTEM_METADATA_SUBMOTIFS).map(([k, v]) => [v, k])
);

export const REVERSE_FILESYSTEM_VALUE_SUBMOTIFS = Object.fromEntries(
  Object.entries(FILESYSTEM_VALUE_SUBMOTIFS).map(([k, v]) => [v, k])
);

export const REVERSE_FILESYSTEM_STRUCTURE_SUBMOTIFS = Object.fromEntries(
  Object.entries(FILESYSTEM_STRUCTURE_SUBMOTIFS).map(([k, v]) => [v, k])
);