/**
 * Smart FILE_ID Assignment Manager
 *
 * Implements intelligent file ID assignment logic:
 * - Tiny files (<20 bytes): Embed inline, no ID needed
 * - Small files with few references: Consider duplication vs ID overhead
 * - Large files or heavily referenced: Assign appropriate precision FILE_ID
 */
export interface FileAnalysis {
    name: string;
    content: string;
    size: number;
    referenceCount: number;
    isImported: boolean;
    isExported: boolean;
    dependencies: string[];
}
export interface FileIdAssignment {
    strategy: 'inline' | 'duplicate' | 'file_id';
    precision?: 'short' | 'medium' | 'long';
    fileId?: string;
    reason: string;
    spaceSavings: number;
}
export declare class FileIdManager {
    /**
     * Analyze file and determine optimal ID assignment strategy
     */
    static analyzeFile(file: FileAnalysis, totalFilesInProject: number, options?: {
        forceFileIds?: boolean;
        maxInlineSize?: number;
        precisionOverride?: 'short' | 'medium' | 'long';
    }): FileIdAssignment;
    /**
     * Calculate ID overhead based on project size and precision
     */
    private static calculateIdOverhead;
    /**
     * Adjust precision if the generated ID can fit in a smaller precision
     */
    private static adjustPrecisionForId;
    /**
     * Get the character length for a precision level
     */
    private static getPrecisionLength;
    /**
     * Analyze entire project and assign FILE_IDs optimally
     */
    static assignFileIdsToProject(files: FileAnalysis[], options?: {
        forceFileIds?: boolean;
        maxInlineSize?: number;
        precisionOverride?: 'short' | 'medium' | 'long';
    }): Map<string, FileIdAssignment>;
    /**
     * Get precision distribution statistics
     */
    private static getPrecisionStats;
    /**
     * Create FileAnalysis from TypeScript content (simplified)
     */
    static analyzeTypeScriptFile(name: string, content: string): FileAnalysis;
    /**
     * Extract import statements (simplified)
     */
    private static extractImports;
    /**
     * Estimate how many times this file is likely referenced (heuristic)
     */
    private static estimateReferenceCount;
}
//# sourceMappingURL=file-id-manager.d.ts.map