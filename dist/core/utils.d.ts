/**
 * Shared utility functions for DNA encoding/decoding operations
 */
/**
 * Convert a byte array to DNA sequence (ACGT)
 * Each byte becomes 4 DNA bases using 2-bit encoding: 00=A, 01=C, 10=G, 11=T
 */
export declare function bytesToDNA(bytes: Uint8Array): string;
/**
 * Convert DNA sequence (ACGT) back to byte array
 * Each group of 4 DNA bases becomes 1 byte using 2-bit decoding
 */
export declare function dnaToBytes(dna: string): Uint8Array;
/**
 * Calculate CRC32 checksum using IEEE 802.3 polynomial
 * Provides error detection for DNA storage applications
 */
export declare function calculateCRC32(data: string | Uint8Array): number;
/**
 * Convert string to DNA payload
 * Encodes UTF-8 string as DNA sequence
 */
export declare function stringToPayload(str: string): string;
/**
 * Convert DNA payload back to string
 * Decodes DNA sequence back to UTF-8 string
 */
export declare function payloadToString(payload: string, expectedBytes: number): string;
/**
 * Ensure DNA sequence is U32-aligned (length divisible by 4)
 * Adds padding bases if necessary
 */
export declare function ensureU32Alignment(sequence: string): string;
/**
 * Validate DNA sequence contains only valid bases (ACGT)
 */
export declare function isValidDNASequence(sequence: string): boolean;
/**
 * Calculate GC content percentage of DNA sequence
 */
export declare function calculateGCContent(sequence: string): number;
/**
 * Find homopolymer regions (4+ consecutive same bases) in DNA sequence
 */
export declare function findHomopolymers(sequence: string): Array<{
    sequence: string;
    position: number;
    length: number;
}>;
//# sourceMappingURL=utils.d.ts.map