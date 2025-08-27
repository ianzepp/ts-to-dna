import { TypeScriptTokenizer } from './core/tokenizer.js';
import { DNAEncoder } from './encoding/encoder.js';
import { DNADecoder } from './encoding/decoder.js';
import { DNAValidator } from './validation/validator.js';
import { TypeScriptIdentifierCompressor } from './core/identifier-compressor.js';
import { DNAFormatDetector } from './core/format-detector.js';
import { START_SEQUENCES } from './core/motifs.js';
import { EncodingOptions, EnhancedEncodingResult, SymbolTable } from './types/index.js';
import { DNASequenceFormat } from './types/format-types.js';
import { coreLogger } from './core/logger.js';
import { Project, ScriptTarget, ModuleKind } from 'ts-morph';

/**
 * Main class for converting TypeScript source code to DNA sequences and back
 * 
 * Uses a paired motif structure where each token becomes an 8-base pair:
 * - 4-base type motif (indicates token category)
 * - 4-base data motif (specifies exact value or payload length)
 * 
 * Features:
 * - Lossless encoding/decoding with semantic validation
 * - Extended string support up to 4KB with compression and checksums
 * - Frequency-optimized motifs for biological compatibility
 * - U32-aligned sequences for efficient binary processing
 * - Comprehensive biological safety validation
 * 
 * @example
 * ```typescript
 * const tsDNA = new TypeScriptToDNA();
 * const { dnaSequence } = tsDNA.encode('let x: number = 42;');
 * const { typeScriptCode } = tsDNA.decode(dnaSequence);
 * console.log(typeScriptCode); // "let x: number = 42;"
 * ```
 */
export class TypeScriptToDNA {
  private tokenizer: TypeScriptTokenizer;
  private encoder: DNAEncoder;
  private decoder: DNADecoder;
  private validator: DNAValidator;

  /**
   * Initialize the TypeScript to DNA encoding system
   */
  constructor() {
    this.tokenizer = new TypeScriptTokenizer();
    this.encoder = new DNAEncoder();
    this.decoder = new DNADecoder();
    this.validator = new DNAValidator();
  }

  /**
   * Encode TypeScript source code into a DNA sequence
   * 
   * @param typeScriptCode - TypeScript source code to encode
   * @param options - Optional encoding configuration
   * @returns Object containing the DNA sequence and validation results
   * 
   * @example
   * ```typescript
   * const result = tsDNA.encode('console.log("Hello, DNA!");');
   * console.log(result.dnaSequence); // "GAGGACACAGGA..."
   * console.log(result.validation.isValid); // true
   * ```
   */
  encode(typeScriptCode: string, options?: EncodingOptions): { dnaSequence: string; validation: any } {
    let codeToEncode = typeScriptCode;
    
    // Apply identifier compression if enabled
    if (options?.enableIdentifierCompression) {
      const compressionResult = TypeScriptIdentifierCompressor.compressIdentifiers(typeScriptCode, options);
      codeToEncode = compressionResult.compressedCode;
    }
    
    // Tokenize the (possibly compressed) TypeScript code
    const tokens = this.tokenizer.tokenize(codeToEncode);
    
    // Determine format based on compression options
    const format = options?.enableIdentifierCompression 
      ? 'TYPESCRIPT_COMPRESSED' 
      : 'TYPESCRIPT_ORIGINAL';
    
    // Encode tokens to DNA with format identification
    let dnaSequence = this.encoder.encode(tokens, format);
    
    // Validate and potentially fix the sequence
    let validation = this.validator.validateSequence(dnaSequence);
    
    // Fix homopolymers if present
    if (validation.warnings.some(w => w.includes('homopolymer'))) {
      dnaSequence = this.validator.fixHomopolymers(dnaSequence);
      validation = this.validator.validateSequence(dnaSequence);
    }
    
    // Ensure u32 alignment
    dnaSequence = this.validator.ensureU32Alignment(dnaSequence);
    
    return { dnaSequence, validation };
  }

  /**
   * Decode a DNA sequence back into TypeScript source code
   * 
   * @param dnaSequence - DNA sequence (ACGT string) to decode
   * @returns Object containing the reconstructed TypeScript code and validation results
   * 
   * @example
   * ```typescript
   * const result = tsDNA.decode('GAGGACACAGGA...');
   * console.log(result.typeScriptCode); // "console.log('Hello, DNA!');"
   * console.log(result.validation.isValid); // true
   * ```
   */
  decode(dnaSequence: string): { typeScriptCode: string; validation: any } {
    // Validate the DNA sequence
    const validation = this.validator.validateSequence(dnaSequence);
    
    if (!validation.isValid) {
      throw new Error(`Invalid DNA sequence: ${validation.errors.join(', ')}`);
    }
    
    // Decode DNA to tokens
    const tokens = this.decoder.decode(dnaSequence);
    
    // Reconstruct TypeScript code
    const typeScriptCode = this.decoder.reconstructCode(tokens);
    
    return { typeScriptCode, validation };
  }

  /**
   * Validate that a TypeScript code sample can be encoded and decoded with perfect fidelity
   * 
   * Uses semantic equivalence checking - two code samples are considered equivalent
   * if they compile to the same JavaScript, even if whitespace differs.
   * 
   * @param typeScriptCode - TypeScript source code to test
   * @returns true if round-trip encoding preserves semantic equivalence
   * 
   * @example
   * ```typescript
   * const isValid = tsDNA.validateRoundTrip('let x = 42;');
   * console.log(isValid); // true
   * ```
   */
  validateRoundTrip(typeScriptCode: string, options?: EncodingOptions): boolean {
    try {
      const { dnaSequence } = this.encode(typeScriptCode, options);
      const { typeScriptCode: decoded } = this.decode(dnaSequence);
      
      // If compression was used, compare the compressed version
      let codeToCompare = typeScriptCode;
      if (options?.enableIdentifierCompression) {
        const compressionResult = TypeScriptIdentifierCompressor.compressIdentifiers(typeScriptCode, options);
        codeToCompare = compressionResult.compressedCode;
      }
      
      // Compare semantic equivalence by compiling both to JavaScript
      return this.areSemanticallySame(codeToCompare, decoded);
    } catch (error) {
      coreLogger.error('Round trip validation failed', error);
      return false;
    }
  }

  private areSemanticallySame(original: string, decoded: string): boolean {
    try {
      // First try exact string match (fastest)
      if (original === decoded) {
        return true;
      }

      // If strings differ, compile both and compare the compiled output
      const originalJS = this.compileToJS(original);
      const decodedJS = this.compileToJS(decoded);
      
      return originalJS === decodedJS;
    } catch (error) {
      // If compilation fails, fall back to string comparison
      coreLogger.warn('Semantic comparison failed, using string comparison', error);
      return original === decoded;
    }
  }

  private compileToJS(tsCode: string): string {
    // Use ts-morph to compile TypeScript to JavaScript
    const project = new Project({
      useInMemoryFileSystem: true,
      compilerOptions: {
        target: ScriptTarget.ES2020,
        module: ModuleKind.ESNext,
        removeComments: true,
        noEmit: false
      }
    });

    const sourceFile = project.createSourceFile('temp.ts', tsCode);
    const compiled = sourceFile.getEmitOutput();
    
    if (compiled.getOutputFiles().length === 0) {
      throw new Error('No compiled output generated');
    }
    
    // Get the compiled JavaScript and normalize whitespace
    const jsCode = compiled.getOutputFiles()[0].getText();
    return this.normalizeCode(jsCode);
  }

  private normalizeCode(code: string): string {
    // Normalize whitespace and formatting for comparison
    return code
      .replace(/\s+/g, ' ')        // Replace multiple whitespace with single space
      .replace(/\s*([{}();,])\s*/g, '$1')  // Remove spaces around punctuation
      .replace(/\s*=\s*/g, '=')    // Remove spaces around equals
      .replace(/\s*:\s*/g, ':')    // Remove spaces around colons
      .trim();
  }
}

export * from './core/tokenizer.js';
export * from './encoding/encoder.js';
export * from './encoding/decoder.js';
export * from './validation/validator.js';
export * from './core/motifs.js';