import { EncodingOptions } from '../types/index.js';
/**
 * Result of lossy compression pipeline
 */
export interface LossyCompressionResult {
    originalCode: string;
    compressedTypeScript: string;
    compiledJavaScript: string;
    minifiedJavaScript: string;
    finalCode: string;
    compressionStages: {
        identifierCompression: number;
        tsToJsReduction: number;
        minificationReduction: number;
        totalReduction: number;
    };
    testResults?: {
        originalOutput: string;
        compressedOutput: string;
        behaviorMatch: boolean;
    };
}
/**
 * Lossy compression pipeline: TypeScript → Compressed TS → JavaScript → Minified JS → DNA
 *
 * This is a one-way transformation that maximizes DNA storage efficiency
 * by sacrificing code readability and round-trip capability.
 */
export declare class LossyCompressionPipeline {
    /**
     * Apply aggressive lossy compression for maximum DNA efficiency
     */
    static compressForDNA(typeScriptCode: string, options?: EncodingOptions): LossyCompressionResult;
    /**
     * Test that lossy compression preserves behavior by comparing outputs
     */
    static testBehaviorPreservation(originalCode: string, compressedCode: string): {
        behaviorMatch: boolean;
        originalOutput: string;
        compressedOutput: string;
    };
    /**
     * Compile TypeScript to JavaScript
     */
    private static compileToJavaScript;
    /**
     * Minify JavaScript for maximum compression
     */
    private static minifyJavaScript;
    /**
     * Execute JavaScript code safely for testing
     */
    private static executeCode;
    /**
     * Estimate lossy compression benefits
     */
    static estimateLossyCompression(typeScriptCode: string, options?: EncodingOptions): {
        stages: {
            original: number;
            afterIdentifierCompression: number;
            afterJSCompilation: number;
            afterMinification: number;
        };
        totalSavings: number;
        savingsPercentage: number;
        estimatedDNABases: number;
    };
}
//# sourceMappingURL=lossy-compressor.d.ts.map