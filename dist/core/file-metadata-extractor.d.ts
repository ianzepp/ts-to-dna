/**
 * File Metadata Extractor
 *
 * Extracts metadata from the source file itself:
 * - File system properties (size, dates, permissions)
 * - Git information (commit, branch, author)
 * - macOS extended attributes
 * - Project context (package.json, tsconfig.json)
 */
export interface SourceFileMetadata {
    name: string;
    path: string;
    size: number;
    created: Date;
    modified: Date;
    accessed: Date;
    extension: string;
    commit?: string;
    branch?: string;
    author?: string;
    commitDate?: Date;
    projectName?: string;
    projectVersion?: string;
    packageName?: string;
    bundle?: string;
    creator?: string;
    kind?: string;
    label?: string;
    contentHash: string;
    functions: number;
    classes: number;
    interfaces: number;
    lines: number;
}
export declare class FileMetadataExtractor {
    /**
     * Extract comprehensive metadata from a source file
     */
    static extractMetadata(filePath: string, typeScriptContent: string): Promise<SourceFileMetadata>;
    /**
     * Extract Git metadata for the file
     */
    private static extractGitMetadata;
    /**
     * Extract project metadata from package.json, tsconfig.json
     */
    private static extractProjectMetadata;
    /**
     * Extract macOS extended attributes
     */
    private static extractMacOSMetadata;
    /**
     * Analyze TypeScript content for structural metadata
     */
    private static analyzeTypeScriptContent;
    /**
     * Find project file (package.json, tsconfig.json) by walking up directories
     */
    private static findProjectFile;
    /**
     * Encode file metadata into DNA with compression
     */
    static encodeFileWithMetadata(filePath: string, typeScriptContent: string): Promise<{
        contentDNA: string;
        metadataDNA: string;
        totalDNA: string;
        metadata: SourceFileMetadata;
        compressionStats: {
            contentBases: number;
            metadataBases: number;
            totalBases: number;
            metadataCompression: number;
        };
    }>;
}
//# sourceMappingURL=file-metadata-extractor.d.ts.map