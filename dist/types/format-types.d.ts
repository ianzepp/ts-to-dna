/**
 * DNA sequence format types for different compression levels
 */
export declare enum DNASequenceFormat {
    TYPESCRIPT_ORIGINAL = "typescript_original",// Original TS with readable names
    TYPESCRIPT_COMPRESSED = "typescript_compressed",// TS with compressed identifiers
    JAVASCRIPT_MINIFIED = "javascript_minified",// Minified JS from TS
    WEBASSEMBLY_BYTECODE = "webassembly_bytecode",// WASM binary format
    WEBASSEMBLY_COMPRESSED = "webassembly_compressed",// WASM with DNA-level compression
    CUSTOM_BYTECODE = "custom_bytecode",// DNA-optimized VM bytecode
    COMPRESSED_BINARY = "compressed_binary"
}
/**
 * Format metadata included in DNA sequences
 */
export interface FormatMetadata {
    format: DNASequenceFormat;
    version: string;
    compressionOptions: {
        identifiersCompressed: boolean;
        stringsCompressed: boolean;
        bytecodeLevel: 'none' | 'wasm' | 'custom';
    };
    originalInfo?: {
        language: 'typescript' | 'javascript';
        originalLength: number;
        compressionRatio: number;
    };
}
/**
 * Enhanced start sequence with format identification
 */
export interface DNAHeader {
    startSequence: string;
    formatType: string;
    version: string;
    metadata?: string;
    dataStart: number;
}
/**
 * Format type motifs for sequence identification
 */
export declare const FORMAT_TYPE_MOTIFS: {
    readonly typescript_original: "GGAC";
    readonly typescript_compressed: "GGAG";
    readonly javascript_minified: "GGAT";
    readonly webassembly_bytecode: "GGCA";
    readonly custom_bytecode: "GGGC";
    readonly compressed_binary: "GGGG";
};
/**
 * Version motifs for format versioning
 */
export declare const VERSION_MOTIFS: {
    readonly 'v1.0': "GGGT";
    readonly 'v1.1': "GGTA";
    readonly 'v1.2': "GGTC";
    readonly 'v1.3': "GGTG";
    readonly 'v2.0': "GGTT";
    readonly 'v2.1': "GTAA";
};
/**
 * Complete DNA sequence structure with format identification
 */
export interface IdentifiedDNASequence {
    startSequence: string;
    formatType: string;
    version: string;
    hasMetadata: boolean;
    metadataLength?: number;
    metadata?: string;
    dataSequence: string;
    isValid: boolean;
    totalLength: number;
}
/**
 * Format detection result
 */
export interface FormatDetectionResult {
    format: DNASequenceFormat;
    version: string;
    confidence: number;
    supportedByDecoder: boolean;
    recommendedDecoder: string;
    metadata?: FormatMetadata;
}
//# sourceMappingURL=format-types.d.ts.map