import { EncodingOptions } from '../types/index.js';
/**
 * Compression strategy types
 */
export declare enum CompressionStrategy {
    NONE = "none",
    IDENTIFIERS = "identifiers",
    LOSSY = "lossy",
    WASM = "wasm",
    META = "meta"
}
/**
 * Compression result with detailed analytics
 */
export interface CompressionResult {
    strategy: CompressionStrategy;
    originalCode: string;
    compressedCode: string;
    stages: CompressionStage[];
    analytics: CompressionAnalytics;
    behaviorPreserved: boolean;
    recommendedForProduction: boolean;
}
export interface CompressionStage {
    name: string;
    inputLength: number;
    outputLength: number;
    reductionPercent: number;
    processingTime: number;
}
export interface CompressionAnalytics {
    totalReduction: number;
    totalReductionPercent: number;
    dnaBaseEstimate: number;
    compressionRatio: number;
    biologicalSafety: {
        gcContent: number;
        homopolymerCount: number;
        synthesisReady: boolean;
    };
    performance: {
        totalTime: number;
        memoryUsage?: number;
    };
}
/**
 * Unified compression manager with strategy pattern
 * Consolidates all compression approaches into a single, well-tested interface
 */
export declare class CompressionManager {
    /**
     * Apply compression using specified strategy
     */
    static compressCode(code: string, strategy: CompressionStrategy, options?: EncodingOptions): Promise<CompressionResult>;
    /**
     * Analyze code and recommend optimal compression strategy
     */
    static analyzeAndRecommend(code: string): {
        recommended: CompressionStrategy;
        reasoning: string;
        estimatedSavings: number;
        alternatives: Array<{
            strategy: CompressionStrategy;
            savings: number;
            tradeoffs: string;
        }>;
    };
    /**
     * Validate compression result preserves behavior
     */
    static validateBehaviorPreservation(original: string, compressed: string, strategy: CompressionStrategy): Promise<boolean>;
    private static applyNoCompression;
    private static applyIdentifierCompression;
    private static applyLossyCompression;
    private static applyWASMCompression;
    private static applyMetaCompression;
    private static calculateAnalytics;
    private static detectJSONContent;
    private static analyzeCodeComplexity;
}
//# sourceMappingURL=compression-manager.d.ts.map