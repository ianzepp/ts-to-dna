/**
 * File ID Encoder with Variable-Width Precision
 *
 * Three precision levels for different biological filesystem scales:
 * - SHORT (16 bases): 4 hex chars, 65K address space, small projects
 * - MEDIUM (32 bases): 8 hex chars, 4.3B address space, standard projects
 * - LONG (64 bases): 16 hex chars, 2^64 address space, enterprise scale
 */
export interface FileIdConfig {
    precision: 'short' | 'medium' | 'long';
    expectedFileCount?: number;
    collisionTolerance?: 'high' | 'medium' | 'low';
}
export interface FileIdResult {
    fileId: string;
    motif: string;
    dnaBases: number;
    addressSpace: number;
    collisionRisk: 'very_low' | 'low' | 'medium' | 'high';
    recommendedFor: string;
}
export declare class FileIdEncoder {
    /**
     * Generate optimally-sized file ID based on configuration
     */
    static generateFileId(content: string, config?: FileIdConfig): FileIdResult;
    /**
     * Automatically choose optimal precision based on filesystem size
     */
    static autoSelectPrecision(expectedFileCount: number): 'short' | 'medium' | 'long';
    /**
     * Encode file ID into DNA with appropriate motif
     */
    static encodeFileId(fileId: string, precision: 'short' | 'medium' | 'long'): string;
    /**
     * Decode file ID from DNA sequence
     */
    static decodeFileId(dnaSequence: string, position: number): {
        fileId: string;
        precision: 'short' | 'medium' | 'long';
        consumedBases: number;
    };
    /**
     * Compare space efficiency of different precisions
     */
    static compareSpaceEfficiency(fileCount: number): {
        precision: 'short' | 'medium' | 'long';
        dnaBasesPerFile: number;
        totalDnaBases: number;
        spaceSavingsVsUuid: number;
        collisionRisk: string;
        recommendation: string;
    }[];
}
//# sourceMappingURL=file-id-encoder.d.ts.map