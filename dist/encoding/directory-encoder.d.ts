import { FileIdAssignment } from '../core/file-id-manager.js';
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
    fileMap: Map<string, string>;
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
export declare class DirectoryEncoder {
    /**
     * Encode complete directory structure to DNA
     */
    static encodeDirectory(directoryPath: string, options?: {
        compressionMethod?: 'basic' | 'lossy' | 'wasm';
        useCompressedDNA?: boolean;
        precisionOverride?: 'short' | 'medium' | 'long';
    }): Promise<DirectoryEncoding>;
    /**
     * Decode directory structure from DNA
     */
    static decodeDirectory(directoryDNA: string, outputPath: string): Promise<{
        files: FileEntry[];
        metadata: DirectoryMetadata;
        success: boolean;
    }>;
    /**
     * Scan directory and create file analysis
     */
    private static scanAndAnalyzeDirectory;
    /**
     * Encode directory header with metadata
     */
    private static encodeDirectoryHeader;
    /**
     * Encode individual file with assigned strategy
     */
    private static encodeFileWithStrategy;
    /**
     * Encode FILE_ID into DNA format
     */
    private static encodeFileIdDNA;
    /**
     * Decode directory header from DNA
     */
    private static decodeDirectoryHeader;
    /**
     * Decode file entry from DNA
     */
    private static decodeFileEntry;
}
//# sourceMappingURL=directory-encoder.d.ts.map