import { StringEncodingResult, StringDecodingResult } from '../types/index.js';
/**
 * Unified string encoder supporting short strings, long strings, and compression
 */
export declare class UnifiedStringEncoder {
    private static readonly SHORT_STRING_LIMIT;
    private static readonly COMPRESSION_THRESHOLD;
    private static readonly MAX_CHUNK_SIZE;
    private static readonly MAX_TOTAL_SIZE;
    /**
     * Encode a string using the optimal strategy based on length
     */
    static encodeString(str: string): StringEncodingResult;
    /**
     * Decode a string from DNA sequence (public interface for decoder)
     */
    static decodeString(dnaSequence: string, position: number, typeMotif: string): StringDecodingResult;
    /**
     * Decode compressed string (public interface for testing)
     */
    static decodeCompressedString(dnaSequence: string, position: number): StringDecodingResult;
    /**
     * Encode short strings (1-16 characters) using original format
     */
    private static encodeShortString;
    /**
     * Encode medium strings (17-255 characters) without compression but with checksum
     */
    private static encodeUncompressedLongString;
    /**
     * Encode large strings (256+ characters) with compression and chunking
     */
    private static encodeCompressedString;
    /**
     * Decode short string (original format)
     */
    private static decodeShortString;
    /**
     * Decode compressed string with checksum validation (internal implementation)
     */
    private static decodeCompressedStringInternal;
    /**
     * Compress string using TypeScript-aware dictionary
     */
    private static compressString;
    /**
     * Decompress string using TypeScript dictionary
     */
    private static decompressString;
    /**
     * Split string into chunks of specified size
     */
    private static chunkString;
    /**
     * Prevent homopolymers in compressed strings
     */
    private static preventHomopolymers;
}
//# sourceMappingURL=string-encoder.d.ts.map