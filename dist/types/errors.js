/**
 * Custom error classes for TypeScript to DNA encoding system
 */
/**
 * Base error class for all DNA encoding errors
 */
export class DNAEncodingError extends Error {
    code;
    context;
    constructor(message, code, context) {
        super(message);
        this.code = code;
        this.context = context;
        this.name = 'DNAEncodingError';
    }
}
/**
 * Errors related to tokenization and parsing
 */
export class TokenizationError extends DNAEncodingError {
    constructor(message, context) {
        super(message, 'TOKENIZATION_ERROR', context);
        this.name = 'TokenizationError';
    }
}
/**
 * Errors related to compression operations
 */
export class CompressionError extends DNAEncodingError {
    compressionType;
    constructor(message, compressionType, context) {
        super(message, 'COMPRESSION_ERROR', context);
        this.compressionType = compressionType;
        this.name = 'CompressionError';
    }
}
/**
 * Errors related to DNA sequence validation
 */
export class ValidationError extends DNAEncodingError {
    validationRule;
    constructor(message, validationRule, context) {
        super(message, 'VALIDATION_ERROR', context);
        this.validationRule = validationRule;
        this.name = 'ValidationError';
    }
}
/**
 * Errors related to biological safety constraints
 */
export class BiologicalSafetyError extends ValidationError {
    safetyViolation;
    constructor(message, safetyViolation, context) {
        super(message, 'BIOLOGICAL_SAFETY', context);
        this.safetyViolation = safetyViolation;
        this.name = 'BiologicalSafetyError';
    }
}
/**
 * Errors related to DNA sequence decoding
 */
export class DecodingError extends DNAEncodingError {
    sequencePosition;
    constructor(message, sequencePosition, context) {
        super(message, 'DECODING_ERROR', context);
        this.sequencePosition = sequencePosition;
        this.name = 'DecodingError';
    }
}
/**
 * Errors related to format detection and compatibility
 */
export class FormatError extends DNAEncodingError {
    detectedFormat;
    expectedFormat;
    constructor(message, detectedFormat, expectedFormat, context) {
        super(message, 'FORMAT_ERROR', context);
        this.detectedFormat = detectedFormat;
        this.expectedFormat = expectedFormat;
        this.name = 'FormatError';
    }
}
/**
 * Errors related to string encoding (extended strings, JSON, etc.)
 */
export class StringEncodingError extends DNAEncodingError {
    stringLength;
    encodingType;
    constructor(message, stringLength, encodingType, context) {
        super(message, 'STRING_ENCODING_ERROR', context);
        this.stringLength = stringLength;
        this.encodingType = encodingType;
        this.name = 'StringEncodingError';
    }
}
/**
 * Errors related to WASM bytecode operations
 */
export class WASMError extends DNAEncodingError {
    wasmStage;
    constructor(message, wasmStage, context) {
        super(message, 'WASM_ERROR', context);
        this.wasmStage = wasmStage;
        this.name = 'WASMError';
    }
}
/**
 * Errors related to JSON sub-motif encoding
 */
export class JSONEncodingError extends DNAEncodingError {
    jsonPath;
    constructor(message, jsonPath, context) {
        super(message, 'JSON_ENCODING_ERROR', context);
        this.jsonPath = jsonPath;
        this.name = 'JSONEncodingError';
    }
}
/**
 * Configuration and option validation errors
 */
export class ConfigurationError extends DNAEncodingError {
    configKey;
    constructor(message, configKey, context) {
        super(message, 'CONFIGURATION_ERROR', context);
        this.configKey = configKey;
        this.name = 'ConfigurationError';
    }
}
/**
 * Performance and resource limit errors
 */
export class ResourceError extends DNAEncodingError {
    resourceType;
    limit;
    constructor(message, resourceType, limit, context) {
        super(message, 'RESOURCE_ERROR', context);
        this.resourceType = resourceType;
        this.limit = limit;
        this.name = 'ResourceError';
    }
}
/**
 * Error factory for creating appropriate error types
 */
export class ErrorFactory {
    static createTokenizationError(message, sourceCode, position) {
        return new TokenizationError(message, { sourceCode, position });
    }
    static createCompressionError(message, compressionType, inputSize) {
        return new CompressionError(message, compressionType, { inputSize });
    }
    static createValidationError(message, rule, sequence) {
        return new ValidationError(message, rule, { sequence });
    }
    static createBiologicalSafetyError(message, violation, sequence) {
        return new BiologicalSafetyError(message, violation, { sequence });
    }
    static createDecodingError(message, position, motif) {
        return new DecodingError(message, position, { motif });
    }
    static createFormatError(message, detected, expected) {
        return new FormatError(message, detected, expected);
    }
    static createStringEncodingError(message, length, type) {
        return new StringEncodingError(message, length, type);
    }
    static createWASMError(message, stage, bytecodeSize) {
        return new WASMError(message, stage, { bytecodeSize });
    }
    static createJSONError(message, path, jsonData) {
        return new JSONEncodingError(message, path, { jsonData });
    }
    static createConfigurationError(message, key, value) {
        return new ConfigurationError(message, key, { value });
    }
    static createResourceError(message, type, limit) {
        return new ResourceError(message, type, limit);
    }
}
//# sourceMappingURL=errors.js.map