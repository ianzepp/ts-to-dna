/**
 * Custom error classes for TypeScript to DNA encoding system
 */
/**
 * Base error class for all DNA encoding errors
 */
export declare class DNAEncodingError extends Error {
    readonly code: string;
    readonly context?: any | undefined;
    constructor(message: string, code: string, context?: any | undefined);
}
/**
 * Errors related to tokenization and parsing
 */
export declare class TokenizationError extends DNAEncodingError {
    constructor(message: string, context?: any);
}
/**
 * Errors related to compression operations
 */
export declare class CompressionError extends DNAEncodingError {
    readonly compressionType: string;
    constructor(message: string, compressionType: string, context?: any);
}
/**
 * Errors related to DNA sequence validation
 */
export declare class ValidationError extends DNAEncodingError {
    readonly validationRule: string;
    constructor(message: string, validationRule: string, context?: any);
}
/**
 * Errors related to biological safety constraints
 */
export declare class BiologicalSafetyError extends ValidationError {
    readonly safetyViolation: string;
    constructor(message: string, safetyViolation: string, context?: any);
}
/**
 * Errors related to DNA sequence decoding
 */
export declare class DecodingError extends DNAEncodingError {
    readonly sequencePosition?: number | undefined;
    constructor(message: string, sequencePosition?: number | undefined, context?: any);
}
/**
 * Errors related to format detection and compatibility
 */
export declare class FormatError extends DNAEncodingError {
    readonly detectedFormat?: string | undefined;
    readonly expectedFormat?: string | undefined;
    constructor(message: string, detectedFormat?: string | undefined, expectedFormat?: string | undefined, context?: any);
}
/**
 * Errors related to string encoding (extended strings, JSON, etc.)
 */
export declare class StringEncodingError extends DNAEncodingError {
    readonly stringLength: number;
    readonly encodingType: string;
    constructor(message: string, stringLength: number, encodingType: string, context?: any);
}
/**
 * Errors related to WASM bytecode operations
 */
export declare class WASMError extends DNAEncodingError {
    readonly wasmStage: string;
    constructor(message: string, wasmStage: string, context?: any);
}
/**
 * Errors related to JSON sub-motif encoding
 */
export declare class JSONEncodingError extends DNAEncodingError {
    readonly jsonPath?: string | undefined;
    constructor(message: string, jsonPath?: string | undefined, context?: any);
}
/**
 * Configuration and option validation errors
 */
export declare class ConfigurationError extends DNAEncodingError {
    readonly configKey?: string | undefined;
    constructor(message: string, configKey?: string | undefined, context?: any);
}
/**
 * Performance and resource limit errors
 */
export declare class ResourceError extends DNAEncodingError {
    readonly resourceType: 'memory' | 'time' | 'size';
    readonly limit?: number | undefined;
    constructor(message: string, resourceType: 'memory' | 'time' | 'size', limit?: number | undefined, context?: any);
}
/**
 * Error factory for creating appropriate error types
 */
export declare class ErrorFactory {
    static createTokenizationError(message: string, sourceCode?: string, position?: number): TokenizationError;
    static createCompressionError(message: string, compressionType: string, inputSize?: number): CompressionError;
    static createValidationError(message: string, rule: string, sequence?: string): ValidationError;
    static createBiologicalSafetyError(message: string, violation: string, sequence?: string): BiologicalSafetyError;
    static createDecodingError(message: string, position?: number, motif?: string): DecodingError;
    static createFormatError(message: string, detected?: string, expected?: string): FormatError;
    static createStringEncodingError(message: string, length: number, type: string): StringEncodingError;
    static createWASMError(message: string, stage: string, bytecodeSize?: number): WASMError;
    static createJSONError(message: string, path?: string, jsonData?: any): JSONEncodingError;
    static createConfigurationError(message: string, key?: string, value?: any): ConfigurationError;
    static createResourceError(message: string, type: 'memory' | 'time' | 'size', limit?: number): ResourceError;
}
//# sourceMappingURL=errors.d.ts.map