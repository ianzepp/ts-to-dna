import { SymbolTable, EncodingOptions } from '../types/index.js';
/**
 * TypeScript identifier compression for reducing DNA sequence length
 *
 * Compresses variable names, function names, and property names while preserving:
 * - Type information
 * - Exported identifiers (optional)
 * - Scope correctness
 * - Semantic meaning
 */
export declare class TypeScriptIdentifierCompressor {
    private static readonly SHORT_NAMES;
    /**
     * Compress TypeScript code by shortening identifiers
     */
    static compressIdentifiers(typeScriptCode: string, options?: EncodingOptions): {
        compressedCode: string;
        symbolTable: SymbolTable;
    };
    /**
     * Decompress TypeScript code by restoring original identifiers
     */
    static decompressIdentifiers(compressedCode: string, symbolTable: SymbolTable): string;
    /**
     * Collect all identifiers that can be safely compressed
     */
    private static collectIdentifiers;
    /**
     * Generate symbol table with compressed names
     */
    private static generateSymbolTable;
    /**
     * Apply identifier renaming to the AST
     */
    private static applyRenaming;
    /**
     * Check if an identifier should be preserved (not compressed)
     */
    private static shouldPreserve;
    /**
     * Check if identifier is exported
     */
    private static isExported;
    /**
     * Check if identifier is in a type annotation context
     */
    private static isTypeAnnotation;
    /**
     * Check if identifier is a method call on a built-in object
     */
    private static isBuiltInMethodCall;
    /**
     * Check if identifier is being used as a property access
     */
    private static isPropertyAccess;
    /**
     * Get scope information for identifier
     */
    private static getScope;
    /**
     * Generate short identifier names: a, b, c, ..., z, aa, ab, ...
     */
    private static generateShortNames;
    /**
     * Escape special regex characters
     */
    private static escapeRegex;
    /**
     * Estimate compression savings
     */
    static estimateCompression(typeScriptCode: string, options?: EncodingOptions): {
        originalLength: number;
        estimatedCompressedLength: number;
        estimatedSavings: number;
        identifierStats: {
            total: number;
            compressible: number;
            averageLength: number;
        };
    };
}
//# sourceMappingURL=identifier-compressor.d.ts.map