/**
 * Named constants for byte widths, DNA structure sizes, and encoding parameters
 * Centralizes all magic numbers to improve maintainability and reduce errors
 */
export declare const DNA_BITS_PER_BASE = 2;
export declare const DNA_BASES_PER_BYTE = 4;
export declare const DNA_BASES_PER_U32 = 4;
export declare const TOKEN_TYPE_MOTIF_LENGTH = 4;
export declare const TOKEN_DATA_MOTIF_LENGTH = 4;
export declare const TOKEN_TOTAL_LENGTH = 8;
export declare const TOKEN_HEADER_OFFSET = 4;
export declare const START_SEQUENCE_LENGTH = 8;
export declare const FORMAT_MOTIF_LENGTH = 4;
export declare const VERSION_MOTIF_LENGTH = 4;
export declare const SEQUENCE_HEADER_LENGTH = 16;
export declare const SEQUENCE_DATA_OFFSET = 16;
export declare const WASM_HEADER_LENGTH = 16;
export declare const WASM_INSTRUCTION_LENGTH = 8;
export declare const WASM_PARAMETER_OFFSET = 8;
export declare const CRC32_BYTE_LENGTH = 4;
export declare const CRC32_DNA_LENGTH = 16;
export declare const CHECKSUM_VALIDATION_ENABLED = true;
export declare const SHORT_STRING_MAX_LENGTH = 16;
export declare const STRING_LENGTH_DNA_LENGTH = 8;
export declare const STRING_CHUNK_MAX_SIZE = 255;
export declare const STRING_MAX_CHUNKS = 16;
export declare const STRING_MAX_TOTAL_SIZE = 4080;
export declare const VARIABLE_NAME_MAX_LENGTH = 16;
export declare const IDENTIFIER_MIN_COMPRESS_LENGTH = 2;
export declare const NUMBER_8BIT_BYTES = 1;
export declare const NUMBER_16BIT_BYTES = 2;
export declare const NUMBER_32BIT_BYTES = 4;
export declare const NUMBER_64BIT_BYTES = 8;
export declare const NUMBER_8BIT_DNA_LENGTH = 4;
export declare const NUMBER_16BIT_DNA_LENGTH = 8;
export declare const NUMBER_32BIT_DNA_LENGTH = 16;
export declare const NUMBER_64BIT_DNA_LENGTH = 32;
export declare const DICTIONARY_MAX_ENTRIES = 15;
export declare const DICTIONARY_SIZE_DNA_LENGTH = 4;
export declare const DICTIONARY_ENTRY_MOTIF_LENGTH = 4;
export declare const DICTIONARY_ENTRY_REF_LENGTH = 2;
export declare const DICTIONARY_ENTRY_TOTAL_LENGTH = 6;
export declare const MOTIF_MIN_FREQUENCY_FOR_COMPRESSION = 2;
export declare const MOTIF_HIGH_FREQUENCY_THRESHOLD = 5;
export declare const PATTERN_MIN_FREQUENCY_FOR_COMPRESSION = 3;
export declare const HOMOPOLYMER_MAX_LENGTH = 3;
export declare const GC_CONTENT_MIN = 0.4;
export declare const GC_CONTENT_MAX = 0.6;
export declare const GC_CONTENT_OPTIMAL = 0.5;
export declare const COMPRESSION_TIMEOUT_MS = 30000;
export declare const MAX_SEQUENCE_LENGTH = 1000000;
export declare const CHUNK_PROCESSING_SIZE = 1024;
export declare const MIN_VALID_SEQUENCE_LENGTH = 16;
export declare const MAX_INSTRUCTION_COUNT = 1000;
export declare const MAX_COMPRESSION_ROUNDS = 5;
/**
 * Convert bytes to DNA bases count
 */
export declare function bytesToDNALength(bytes: number): number;
/**
 * Convert DNA bases to byte count
 */
export declare function dnaLengthToBytes(dnaLength: number): number;
/**
 * Check if DNA length is U32 aligned
 */
export declare function isU32Aligned(dnaLength: number): boolean;
/**
 * Calculate padding needed for U32 alignment
 */
export declare function calculateU32Padding(dnaLength: number): number;
//# sourceMappingURL=constants.d.ts.map