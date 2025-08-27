import { EncodingOptions } from './types/index.js';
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
export declare class TypeScriptToDNA {
    private tokenizer;
    private encoder;
    private decoder;
    private validator;
    /**
     * Initialize the TypeScript to DNA encoding system
     */
    constructor();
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
    encode(typeScriptCode: string, options?: EncodingOptions): {
        dnaSequence: string;
        validation: any;
    };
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
    decode(dnaSequence: string): {
        typeScriptCode: string;
        validation: any;
    };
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
    validateRoundTrip(typeScriptCode: string, options?: EncodingOptions): boolean;
    private areSemanticallySame;
    private compileToJS;
    private normalizeCode;
}
export * from './core/tokenizer.js';
export * from './encoding/encoder.js';
export * from './encoding/decoder.js';
export * from './validation/validator.js';
export * from './core/motifs.js';
//# sourceMappingURL=index.d.ts.map