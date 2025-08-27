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
export declare const FILESYSTEM_METADATA_SUBMOTIFS: {
    readonly file_id: "AAAT";
    readonly parent_id: "AATA";
    readonly name: "AATT";
    readonly extension: "ATAA";
    readonly content_hash: "ATTA";
    readonly size: "TAAA";
    readonly type: "TAAT";
    readonly storage_location: "TATA";
    readonly replica_count: "TTTA";
    readonly shard_count: "TTAA";
    readonly created: "TTAA";
    readonly modified: "TTTT";
    readonly accessed: "ATAT";
    readonly archived: "TATT";
    readonly hash: "AAAC";
    readonly checksum: "AAAG";
    readonly version: "AACA";
    readonly sequence_id: "AACT";
    readonly chunk_id: "AGAA";
    readonly ref_file: "AGAC";
    readonly ref_parent: "AGAG";
    readonly ref_children: "AGAT";
    readonly ref_symlink: "AGCA";
    readonly ref_content: "AGCC";
    readonly dna_organism: "AGCG";
    readonly dna_location: "AGCT";
    readonly dna_replicas: "AGTA";
    readonly synthesis_date: "AGTC";
    readonly retrieval_key: "AGTG";
    readonly bundle: "ACCA";
    readonly creator: "ACCT";
    readonly finder_info: "ACGA";
    readonly resource_fork: "ACGT";
    readonly quarantine: "ACTC";
    readonly spotlight: "ACTG";
    readonly attributes: "ATCA";
    readonly security: "ATCC";
    readonly streams: "ATCG";
    readonly shortname: "ATCT";
    readonly xattr: "ATGA";
    readonly selinux: "ATGC";
    readonly capabilities: "ATGG";
    readonly acl: "ATGT";
    readonly git_hash: "CCAA";
    readonly git_author: "CCAT";
    readonly git_commit: "CCTA";
    readonly git_branch: "CCTT";
    readonly svn_revision: "CGAA";
    readonly archive_date: "CGCA";
    readonly backup_set: "CGCC";
    readonly compression: "CGCG";
    readonly encryption: "CGCT";
    readonly integrity: "CGGA";
};
export declare const FILESYSTEM_VALUE_SUBMOTIFS: {
    readonly file_type: "AAAA";
    readonly dir_type: "TTTT";
    readonly link_type: "ATAT";
    readonly device_type: "TATA";
    readonly perm_755: "AATT";
    readonly perm_644: "TTAA";
    readonly perm_600: "ATTA";
    readonly perm_777: "TAAT";
    readonly ext_ts: "AAAC";
    readonly ext_js: "AAAG";
    readonly ext_json: "AACA";
    readonly ext_md: "AACT";
    readonly ext_txt: "AGAC";
    readonly ext_log: "AGAG";
    readonly size_small: "AGAA";
    readonly size_medium: "AGAT";
    readonly size_large: "AGCA";
    readonly size_huge: "AGCC";
    readonly string_value: "ACAA";
    readonly number_value: "ACAC";
    readonly timestamp_value: "ACAG";
    readonly boolean_true: "ACAT";
    readonly boolean_false: "ACCA";
    readonly null_value: "ACCC";
};
export declare const FILESYSTEM_STRUCTURE_SUBMOTIFS: {
    readonly fs_start: "AAAA";
    readonly fs_end: "TTAA";
    readonly entry_start: "ATAT";
    readonly entry_end: "TATA";
    readonly metadata_start: "ATTA";
    readonly metadata_end: "TAAT";
    readonly hierarchy_up: "ATTT";
    readonly hierarchy_down: "TAAA";
};
export interface FilesystemEntry {
    file_id: string;
    name: string;
    type: 'file' | 'directory' | 'symlink';
    content?: string;
    content_hash: string;
    size: number;
    storage_location?: string;
    replica_count?: number;
    shard_count?: number;
    created: Date;
    modified: Date;
    accessed?: Date;
    archived?: Date;
    parent_id?: string;
    children_ids?: string[];
    ref_files?: string[];
    extension?: string;
    permissions?: number;
    owner?: string;
    group?: string;
    xattrs?: Record<string, any>;
    git_hash?: string;
    git_author?: string;
    git_commit?: string;
}
export interface FilesystemMetadata {
    rootPath: string;
    filesystemType: string;
    totalFiles: number;
    totalDirectories: number;
    totalSize: number;
    createdBy: string;
    createdAt: Date;
    version: string;
    compressionMethod: string;
    originalSize: number;
    compressedSize: number;
    overallHash: string;
    checksumMethod: string;
}
export declare class FilesystemMetadataEncoder {
    /**
     * Generate content-based file ID (8-character SHA256)
     */
    static generateFileId(content: string): string;
    /**
     * Generate directory ID based on children and metadata
     */
    static generateDirectoryId(name: string, childIds: string[]): string;
    /**
     * Create filesystem entry from file content
     */
    static createFileEntry(name: string, content: string, options?: {
        parentId?: string;
        storageLocation?: string;
        replicaCount?: number;
    }): FilesystemEntry;
    /**
     * Create directory entry
     */
    static createDirectoryEntry(name: string, childIds: string[], options?: {
        parentId?: string;
        storageLocation?: string;
    }): FilesystemEntry;
    /**
     * Encode complete filesystem structure in DNA
     */
    static encodeFilesystem(entries: FilesystemEntry[], metadata: FilesystemMetadata): string;
    /**
     * Encode filesystem header metadata
     */
    private static encodeFilesystemMetadata;
    /**
     * Encode directory tree structure
     */
    private static encodeDirectoryTree;
    /**
     * Encode individual filesystem entry (file or directory)
     */
    private static encodeFilesystemEntry;
    /**
     * Encode property using optimized sub-motifs
     */
    private static encodeProperty;
    /**
     * Encode filesystem value with type-specific optimization
     */
    private static encodeFilesystemValue;
    /**
     * Encode Unix timestamp efficiently
     */
    private static encodeTimestamp;
    /**
     * Encode number efficiently based on range
     */
    private static encodeNumber;
    /**
     * Check for common file extensions
     */
    private static isCommonExtension;
    /**
     * Get optimized motif for common extensions
     */
    private static getExtensionMotif;
    /**
     * Check for common permission patterns
     */
    private static isCommonPermission;
    /**
     * Get optimized motif for common permissions
     */
    private static getPermissionMotif;
    /**
     * Check for common file types
     */
    private static isCommonFileType;
    /**
     * Get optimized motif for common file types
     */
    private static getFileTypeMotif;
    /**
     * Calculate compression benefit for filesystem metadata
     */
    static estimateFilesystemCompression(entries: FilesystemEntry[]): {
        totalFiles: number;
        estimatedMetadataSize: number;
        naiveMetadataSize: number;
        compressionRatio: number;
        spaceSavings: number;
    };
}
export declare const REVERSE_FILESYSTEM_METADATA_SUBMOTIFS: {
    [k: string]: string;
};
export declare const REVERSE_FILESYSTEM_VALUE_SUBMOTIFS: {
    [k: string]: string;
};
export declare const REVERSE_FILESYSTEM_STRUCTURE_SUBMOTIFS: {
    [k: string]: string;
};
//# sourceMappingURL=filesystem-metadata-encoder.d.ts.map