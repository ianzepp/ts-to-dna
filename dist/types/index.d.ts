/**
 * Shared type definitions for the TypeScript to DNA encoding system
 */
/**
 * Token types for TypeScript source code elements
 */
export declare enum TokenType {
    KEYWORD = "keyword",
    VARIABLE = "variable",
    STRING = "string",
    JSON = "json",// JSON data with sub-motif encoding
    METADATA = "metadata",// Code metadata with sub-motif encoding
    FILE_ID_SHORT = "file_id_short",// 16-base file ID (4 hex chars)
    FILE_ID_MEDIUM = "file_id_medium",// 32-base file ID (8 hex chars)
    FILE_ID_LONG = "file_id_long",// 64-base file ID (16 hex chars)
    NUMBER = "number",
    SYMBOL = "symbol",
    WHITESPACE = "whitespace"
}
/**
 * Parsed token from TypeScript source code
 */
export interface Token {
    type: TokenType;
    value: string;
    position: number;
}
/**
 * DNA sequence validation result
 */
export interface ValidationResult {
    isValid: boolean;
    errors: string[];
    warnings: string[];
}
/**
 * Result of DNA encoding operation
 */
export interface EncodingResult {
    dnaSequence: string;
    validation: ValidationResult;
    metadata: EncodingMetadata;
}
/**
 * Result of DNA decoding operation
 */
export interface DecodingResult {
    typeScriptCode: string;
    validation: ValidationResult;
    metadata: DecodingMetadata;
}
/**
 * Metadata about the encoding process
 */
export interface EncodingMetadata {
    originalLength: number;
    dnaLength: number;
    tokenCount: number;
    compressionRatio?: number;
    encodingTime?: number;
    features: {
        hasExtendedStrings: boolean;
        hasCompression: boolean;
        hasChecksums: boolean;
    };
}
/**
 * Metadata about the decoding process
 */
export interface DecodingMetadata {
    dnaLength: number;
    decodedLength: number;
    tokenCount: number;
    decodingTime?: number;
    checksumValidation?: {
        passed: boolean;
        expectedChecksum?: number;
        calculatedChecksum?: number;
    };
}
/**
 * String encoding strategy result
 */
export interface StringEncodingResult {
    dnaSequence: string;
    encoding: 'short' | 'uncompressed' | 'compressed';
    originalLength: number;
    encodedLength?: number;
    checksum?: number;
    chunks?: number;
    compressionRatio?: number;
}
/**
 * String decoding result with validation
 */
export interface StringDecodingResult {
    value: string;
    consumedBases: number;
    encoding: 'short' | 'compressed';
    checksum?: number;
    isValid: boolean;
    originalLength?: number;
}
/**
 * Homopolymer detection result
 */
export interface HomopolymerRegion {
    sequence: string;
    position: number;
    length: number;
    base: 'A' | 'C' | 'G' | 'T';
}
/**
 * GC content analysis result
 */
export interface GCContentAnalysis {
    percentage: number;
    gcCount: number;
    totalBases: number;
    isOptimal: boolean;
    recommendation?: string;
}
/**
 * DNA sequence statistics
 */
export interface SequenceStatistics {
    length: number;
    gcContent: GCContentAnalysis;
    homopolymers: HomopolymerRegion[];
    isU32Aligned: boolean;
    estimatedSynthesisCost?: number;
    biologicalSafetyScore?: number;
}
/**
 * Configuration options for encoding
 */
export interface EncodingOptions {
    enableStringCompression?: boolean;
    stringCompressionThreshold?: number;
    maxStringLength?: number;
    enableIdentifierCompression?: boolean;
    preserveExportNames?: boolean;
    preserveTypeNames?: boolean;
    minIdentifierLength?: number;
    biologicalSafetyChecks?: boolean;
    generateChecksums?: boolean;
    includeSymbolTable?: boolean;
    compressionLevel?: 'none' | 'identifiers' | 'aggressive';
}
/**
 * Symbol table for identifier reconstruction
 */
export interface SymbolTable {
    version: string;
    identifiers: Record<string, string>;
    preservedNames: string[];
    compressionStats: {
        totalIdentifiers: number;
        compressedIdentifiers: number;
        spaceSaved: number;
    };
}
/**
 * Enhanced encoding result with compression metadata
 */
export interface EnhancedEncodingResult {
    dnaSequence: string;
    validation: ValidationResult;
    metadata: EncodingMetadata;
    symbolTable?: SymbolTable;
    compressionApplied: {
        identifiers: boolean;
        strings: boolean;
    };
}
/**
 * Configuration options for decoding
 */
export interface DecodingOptions {
    validateChecksums?: boolean;
    strictValidation?: boolean;
    repairCorruption?: boolean;
}
/**
 * Motif type enumeration
 */
export type MotifType = 'KEYWORD' | 'VARIABLE' | 'STRING' | 'STRING_COMPRESSED' | 'NUMBER' | 'SYMBOL' | 'WHITESPACE' | 'START';
/**
 * Token with additional decoding metadata
 */
export interface DecodedToken extends Token {
    consumedBases: number;
    motifType: MotifType;
    checksum?: number;
    isValid?: boolean;
}
/**
 * Encoding performance metrics
 */
export interface PerformanceMetrics {
    tokensPerSecond: number;
    basesPerSecond: number;
    compressionRatio: number;
    memoryUsage: number;
}
//# sourceMappingURL=index.d.ts.map