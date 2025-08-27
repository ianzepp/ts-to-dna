/**
 * Custom error classes for TypeScript to DNA encoding system
 */

/**
 * Base error class for all DNA encoding errors
 */
export class DNAEncodingError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly context?: any
  ) {
    super(message);
    this.name = 'DNAEncodingError';
  }
}

/**
 * Errors related to tokenization and parsing
 */
export class TokenizationError extends DNAEncodingError {
  constructor(message: string, context?: any) {
    super(message, 'TOKENIZATION_ERROR', context);
    this.name = 'TokenizationError';
  }
}

/**
 * Errors related to compression operations
 */
export class CompressionError extends DNAEncodingError {
  constructor(
    message: string, 
    public readonly compressionType: string,
    context?: any
  ) {
    super(message, 'COMPRESSION_ERROR', context);
    this.name = 'CompressionError';
  }
}

/**
 * Errors related to DNA sequence validation
 */
export class ValidationError extends DNAEncodingError {
  constructor(
    message: string,
    public readonly validationRule: string,
    context?: any
  ) {
    super(message, 'VALIDATION_ERROR', context);
    this.name = 'ValidationError';
  }
}

/**
 * Errors related to biological safety constraints
 */
export class BiologicalSafetyError extends ValidationError {
  constructor(
    message: string,
    public readonly safetyViolation: string,
    context?: any
  ) {
    super(message, 'BIOLOGICAL_SAFETY', context);
    this.name = 'BiologicalSafetyError';
  }
}

/**
 * Errors related to DNA sequence decoding
 */
export class DecodingError extends DNAEncodingError {
  constructor(
    message: string,
    public readonly sequencePosition?: number,
    context?: any
  ) {
    super(message, 'DECODING_ERROR', context);
    this.name = 'DecodingError';
  }
}

/**
 * Errors related to format detection and compatibility
 */
export class FormatError extends DNAEncodingError {
  constructor(
    message: string,
    public readonly detectedFormat?: string,
    public readonly expectedFormat?: string,
    context?: any
  ) {
    super(message, 'FORMAT_ERROR', context);
    this.name = 'FormatError';
  }
}

/**
 * Errors related to string encoding (extended strings, JSON, etc.)
 */
export class StringEncodingError extends DNAEncodingError {
  constructor(
    message: string,
    public readonly stringLength: number,
    public readonly encodingType: string,
    context?: any
  ) {
    super(message, 'STRING_ENCODING_ERROR', context);
    this.name = 'StringEncodingError';
  }
}

/**
 * Errors related to WASM bytecode operations
 */
export class WASMError extends DNAEncodingError {
  constructor(
    message: string,
    public readonly wasmStage: string,
    context?: any
  ) {
    super(message, 'WASM_ERROR', context);
    this.name = 'WASMError';
  }
}

/**
 * Errors related to JSON sub-motif encoding
 */
export class JSONEncodingError extends DNAEncodingError {
  constructor(
    message: string,
    public readonly jsonPath?: string,
    context?: any
  ) {
    super(message, 'JSON_ENCODING_ERROR', context);
    this.name = 'JSONEncodingError';
  }
}

/**
 * Configuration and option validation errors
 */
export class ConfigurationError extends DNAEncodingError {
  constructor(
    message: string,
    public readonly configKey?: string,
    context?: any
  ) {
    super(message, 'CONFIGURATION_ERROR', context);
    this.name = 'ConfigurationError';
  }
}

/**
 * Performance and resource limit errors
 */
export class ResourceError extends DNAEncodingError {
  constructor(
    message: string,
    public readonly resourceType: 'memory' | 'time' | 'size',
    public readonly limit?: number,
    context?: any
  ) {
    super(message, 'RESOURCE_ERROR', context);
    this.name = 'ResourceError';
  }
}

/**
 * Error factory for creating appropriate error types
 */
export class ErrorFactory {
  static createTokenizationError(message: string, sourceCode?: string, position?: number): TokenizationError {
    return new TokenizationError(message, { sourceCode, position });
  }

  static createCompressionError(message: string, compressionType: string, inputSize?: number): CompressionError {
    return new CompressionError(message, compressionType, { inputSize });
  }

  static createValidationError(message: string, rule: string, sequence?: string): ValidationError {
    return new ValidationError(message, rule, { sequence });
  }

  static createBiologicalSafetyError(message: string, violation: string, sequence?: string): BiologicalSafetyError {
    return new BiologicalSafetyError(message, violation, { sequence });
  }

  static createDecodingError(message: string, position?: number, motif?: string): DecodingError {
    return new DecodingError(message, position, { motif });
  }

  static createFormatError(message: string, detected?: string, expected?: string): FormatError {
    return new FormatError(message, detected, expected);
  }

  static createStringEncodingError(message: string, length: number, type: string): StringEncodingError {
    return new StringEncodingError(message, length, type);
  }

  static createWASMError(message: string, stage: string, bytecodeSize?: number): WASMError {
    return new WASMError(message, stage, { bytecodeSize });
  }

  static createJSONError(message: string, path?: string, jsonData?: any): JSONEncodingError {
    return new JSONEncodingError(message, path, { jsonData });
  }

  static createConfigurationError(message: string, key?: string, value?: any): ConfigurationError {
    return new ConfigurationError(message, key, { value });
  }

  static createResourceError(message: string, type: 'memory' | 'time' | 'size', limit?: number): ResourceError {
    return new ResourceError(message, type, limit);
  }
}