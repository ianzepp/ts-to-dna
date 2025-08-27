/**
 * WASM-Aware DNA Compression
 *
 * Compresses WASM DNA sequences while preserving structural integrity:
 * - Keeps 16-base header intact (start + format + version)
 * - Compresses only the internal WASM bytecode data
 * - Maintains U32 alignment
 * - Adds checksum for integrity verification
 * - Uses new WEBASSEMBLY_COMPRESSED format identifier
 */
export interface WASMDNACompressionResult {
    originalWASMDNA: string;
    compressedWASMDNA: string;
    compressionMethod: string;
    compressionRatio: number;
    metadata: {
        originalDataLength: number;
        compressedDataLength: number;
        headerLength: number;
        checksumLength: number;
        dictionarySize: number;
        spaceSaved: number;
        alignmentPadding: number;
    };
    dictionary: Record<string, string>;
    checksum: number;
}
export declare class WASMDNACompressor {
    /**
     * Compress WASM DNA sequence with structure preservation
     */
    static compressWASMDNA(wasmDnaSequence: string): WASMDNACompressionResult;
    /**
     * Decompress WASM DNA sequence back to original WASM format
     */
    static decompressWASMDNA(compressedWASMDNA: string): {
        originalWASMDNA: string;
        checksumValid: boolean;
        metadata: any;
    };
    /**
     * Compress WASM data portion using dictionary compression
     */
    private static compressWASMData;
    /**
     * Decompress WASM data using dictionary
     */
    private static decompressWASMData;
    /**
     * Encode CRC32 checksum as 8-base DNA sequence
     */
    private static encodeChecksum;
    /**
     * Decode CRC32 checksum from 8-base DNA sequence
     */
    private static decodeChecksum;
    /**
     * Encode dictionary size as 4-base DNA (simple approach)
     */
    private static encodeDictionarySize;
    /**
     * Decode dictionary size from 4-base DNA
     */
    private static decodeDictionarySize;
}
//# sourceMappingURL=wasm-dna-compressor.d.ts.map