import { DNASequenceFormat, FormatDetectionResult, FormatMetadata } from '../types/format-types.js';
/**
 * DNA sequence format detection and identification
 */
export declare class DNAFormatDetector {
    /**
     * Detect the format and version of a DNA sequence
     */
    static detectFormat(dnaSequence: string): FormatDetectionResult;
    /**
     * Generate the appropriate start sequence for a given format
     */
    static generateStartSequence(format: DNASequenceFormat, version?: string): string;
    /**
     * Extract format metadata from DNA sequence header
     */
    static extractMetadata(dnaSequence: string): FormatMetadata | null;
    /**
     * Validate that decoder can handle this format
     */
    static validateDecoderCompatibility(dnaSequence: string): {
        canDecode: boolean;
        requiredFeatures: string[];
        warnings: string[];
    };
    private static motifToFormat;
    private static formatToMotif;
    private static motifToVersion;
    private static isFormatSupported;
    private static getRecommendedDecoder;
}
//# sourceMappingURL=format-detector.d.ts.map