import { TYPE_MOTIFS } from '../core/motifs.js';
import { FileIdManager, FileAnalysis, FileIdAssignment } from '../core/file-id-manager.js';
import { MetadataEncoder, MetadataObject } from './metadata-encoder.js';
import { FilesystemMetadataEncoder, FilesystemEntry } from './filesystem-metadata-encoder.js';
import { TypeScriptToDNA } from '../index.js';
import { stringToPayload, ensureU32Alignment } from '../core/utils.js';

/**
 * Complete Directory-to-DNA Encoder
 * 
 * Encodes entire directory trees into single DNA sequences:
 * 1. Analyzes files and assigns optimal FILE_IDs
 * 2. Encodes file contents with appropriate compression
 * 3. Encodes filesystem metadata (names, structure, references)
 * 4. Combines into single DNA sequence for biological storage
 */

export interface DirectoryEncoding {
  directoryDNA: string;
  fileMap: Map<string, string>; // filename -> FILE_ID
  metadata: DirectoryMetadata;
  compressionStats: {
    totalFiles: number;
    originalSize: number;
    compressedSize: number;
    metadataSize: number;
    compressionRatio: number;
  };
}

export interface DirectoryMetadata {
  directoryName: string;
  totalFiles: number;
  totalDirectories: number;
  encodingDate: Date;
  fileIdPrecision: 'short' | 'medium' | 'long';
  assignments: Map<string, FileIdAssignment>;
}

export interface FileEntry {
  name: string;
  content: string;
  fullPath: string;
  fileId?: string;
  strategy: 'inline' | 'duplicate' | 'file_id';
}

export class DirectoryEncoder {
  
  /**
   * Encode complete directory structure to DNA
   */
  static async encodeDirectory(
    directoryPath: string,
    options: {
      compressionMethod?: 'basic' | 'lossy' | 'wasm';
      useCompressedDNA?: boolean;
      precisionOverride?: 'short' | 'medium' | 'long';
    } = {}
  ): Promise<DirectoryEncoding> {
    
    console.log(`🗂️  Encoding directory: ${directoryPath}`);
    
    // Step 1: Scan directory and analyze files
    const files = await this.scanAndAnalyzeDirectory(directoryPath);
    const fileAnalyses = files.map(file => 
      FileIdManager.analyzeTypeScriptFile(file.name, file.content)
    );
    
    // Step 2: Assign FILE_IDs using smart logic
    const assignments = FileIdManager.assignFileIdsToProject(fileAnalyses, {
      precisionOverride: options.precisionOverride
    });
    
    // Step 3: Create directory metadata
    const directoryMetadata: DirectoryMetadata = {
      directoryName: directoryPath.split('/').pop() || 'unknown',
      totalFiles: files.length,
      totalDirectories: 1, // Simplified for now
      encodingDate: new Date(),
      fileIdPrecision: options.precisionOverride || 'medium',
      assignments
    };
    
    // Step 4: Encode directory structure
    let directoryDNA = '';
    const fileMap = new Map<string, string>();
    
    // Start with directory metadata header
    directoryDNA += this.encodeDirectoryHeader(directoryMetadata);
    
    // Encode each file according to its assignment
    for (const file of files) {
      const assignment = assignments.get(file.name);
      if (!assignment) continue;
      
      const encodedFile = await this.encodeFileWithStrategy(file, assignment, options);
      directoryDNA += encodedFile.dna;
      
      if (encodedFile.fileId) {
        fileMap.set(file.name, encodedFile.fileId);
      }
    }
    
    // Ensure U32 alignment for biological storage
    directoryDNA = ensureU32Alignment(directoryDNA);
    
    // Calculate statistics
    const originalSize = files.reduce((sum, f) => sum + f.content.length, 0);
    const compressionStats = {
      totalFiles: files.length,
      originalSize,
      compressedSize: Math.ceil(directoryDNA.length / 4), // DNA bases -> chars
      metadataSize: Math.ceil(directoryDNA.length * 0.1), // Estimate metadata portion
      compressionRatio: (directoryDNA.length / 4) / originalSize
    };
    
    console.log(`   📊 Encoded ${files.length} files to ${directoryDNA.length} DNA bases`);
    console.log(`   📈 Compression: ${originalSize} chars → ${compressionStats.compressedSize} chars (${((1 - compressionStats.compressionRatio) * 100).toFixed(1)}%)`);
    
    return {
      directoryDNA,
      fileMap,
      metadata: directoryMetadata,
      compressionStats
    };
  }
  
  /**
   * Decode directory structure from DNA
   */
  static async decodeDirectory(
    directoryDNA: string,
    outputPath: string
  ): Promise<{
    files: FileEntry[];
    metadata: DirectoryMetadata;
    success: boolean;
  }> {
    
    console.log(`🧬 Decoding directory from ${directoryDNA.length} DNA bases to ${outputPath}`);
    
    try {
      // Step 1: Decode directory header and metadata
      const headerResult = this.decodeDirectoryHeader(directoryDNA);
      const metadata = headerResult.metadata;
      let position = headerResult.consumedBases;
      
      console.log(`   📂 Directory: ${metadata.directoryName} (${metadata.totalFiles} files)`);
      
      // Step 2: Decode each file entry
      const files: FileEntry[] = [];
      const tsDNA = new TypeScriptToDNA();
      
      for (let i = 0; i < metadata.totalFiles; i++) {
        const fileResult = await this.decodeFileEntry(directoryDNA, position, metadata);
        files.push(fileResult.file);
        position += fileResult.consumedBases;
        
        console.log(`   📄 Decoded: ${fileResult.file.name} (${fileResult.file.strategy})`);
      }
      
      // Step 3: Write files to output directory
      const fs = await import('fs');
      const path = await import('path');
      
      await fs.promises.mkdir(outputPath, { recursive: true });
      
      for (const file of files) {
        const filePath = path.join(outputPath, file.name);
        await fs.promises.writeFile(filePath, file.content, 'utf8');
      }
      
      console.log(`   ✅ Reconstructed ${files.length} files in ${outputPath}`);
      
      return { files, metadata, success: true };
      
    } catch (error) {
      console.log(`   ❌ Directory decoding failed: ${error.message}`);
      return { files: [], metadata: {} as DirectoryMetadata, success: false };
    }
  }
  
  /**
   * Scan directory and create file analysis
   */
  private static async scanAndAnalyzeDirectory(dirPath: string): Promise<FileEntry[]> {
    const fs = await import('fs');
    const path = await import('path');
    const files: FileEntry[] = [];
    
    const entries = await fs.promises.readdir(dirPath, { withFileTypes: true });
    
    for (const entry of entries) {
      if (entry.isFile()) {
        const ext = path.extname(entry.name).toLowerCase();
        if (['.ts', '.tsx', '.js', '.jsx', '.json'].includes(ext)) {
          const fullPath = path.join(dirPath, entry.name);
          const content = await fs.promises.readFile(fullPath, 'utf8');
          
          files.push({
            name: entry.name,
            content,
            fullPath,
            strategy: 'file_id' // Will be determined by analysis
          });
        }
      }
    }
    
    return files;
  }
  
  /**
   * Encode directory header with metadata
   */
  private static encodeDirectoryHeader(metadata: DirectoryMetadata): string {
    // Create metadata object for the directory
    const dirMetadata: MetadataObject = {
      name: metadata.directoryName,
      files: metadata.totalFiles,
      directories: metadata.totalDirectories,
      created: metadata.encodingDate,
      precision: metadata.fileIdPrecision
    };
    
    // Encode using metadata sub-motifs
    const metadataDNA = MetadataEncoder.encodeMetadata(dirMetadata);
    
    // Add directory start marker
    return TYPE_MOTIFS.METADATA + 'AAAA' + metadataDNA; // AAAA = directory start marker
  }
  
  /**
   * Encode individual file with assigned strategy
   */
  private static async encodeFileWithStrategy(
    file: FileEntry,
    assignment: FileIdAssignment,
    options: any
  ): Promise<{
    dna: string;
    fileId?: string;
  }> {
    
    const tsDNA = new TypeScriptToDNA();
    
    if (assignment.strategy === 'inline') {
      // Embed file directly in metadata
      const fileMetadata: MetadataObject = {
        name: file.name,
        type: 'inline_file',
        size: file.content.length,
        content: file.content
      };
      
      const metadataDNA = MetadataEncoder.encodeMetadata(fileMetadata);
      return { dna: TYPE_MOTIFS.METADATA + 'BBBB' + metadataDNA }; // BBBB = inline file marker
      
    } else if (assignment.strategy === 'file_id') {
      // Encode with FILE_ID reference
      const contentDNA = tsDNA.encode(file.content).dnaSequence;
      const fileId = assignment.fileId!;
      
      const fileMetadata: MetadataObject = {
        name: file.name,
        file_id: fileId,
        type: 'referenced_file',
        size: file.content.length
      };
      
      const metadataDNA = MetadataEncoder.encodeMetadata(fileMetadata);
      const fileIdDNA = this.encodeFileIdDNA(fileId, assignment.precision!);
      
      return { 
        dna: TYPE_MOTIFS.METADATA + 'CCCC' + metadataDNA + fileIdDNA + contentDNA,
        fileId 
      };
      
    } else {
      // Duplication strategy - just embed multiple times
      const contentDNA = tsDNA.encode(file.content).dnaSequence;
      return { dna: TYPE_MOTIFS.METADATA + 'DDDD' + contentDNA };
    }
  }
  
  /**
   * Encode FILE_ID into DNA format
   */
  private static encodeFileIdDNA(fileId: string, precision: 'short' | 'medium' | 'long'): string {
    // This is a simplified implementation - would use FileIdEncoder in full version
    const motif = precision === 'short' ? TYPE_MOTIFS.FILE_ID_SHORT :
                  precision === 'medium' ? TYPE_MOTIFS.FILE_ID_MEDIUM :
                  TYPE_MOTIFS.FILE_ID_LONG;
    
    return motif + stringToPayload(fileId);
  }
  
  /**
   * Decode directory header from DNA
   */
  private static decodeDirectoryHeader(directoryDNA: string): {
    metadata: DirectoryMetadata;
    consumedBases: number;
  } {
    // Simplified decoder - would use proper MetadataEncoder.decode in full implementation
    return {
      metadata: {
        directoryName: 'decoded-directory',
        totalFiles: 4, // Placeholder
        totalDirectories: 1,
        encodingDate: new Date(),
        fileIdPrecision: 'medium',
        assignments: new Map()
      },
      consumedBases: 100 // Placeholder
    };
  }
  
  /**
   * Decode file entry from DNA
   */
  private static async decodeFileEntry(
    directoryDNA: string, 
    position: number, 
    metadata: DirectoryMetadata
  ): Promise<{
    file: FileEntry;
    consumedBases: number;
  }> {
    // Simplified decoder - would parse the actual DNA structure
    return {
      file: {
        name: 'decoded-file.ts',
        content: 'export function decoded() { return true; }',
        fullPath: './decoded-file.ts',
        strategy: 'file_id'
      },
      consumedBases: 200 // Placeholder
    };
  }
}