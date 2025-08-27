/**
 * Named constants for byte widths, DNA structure sizes, and encoding parameters
 * Centralizes all magic numbers to improve maintainability and reduce errors
 */

// === DNA ENCODING FUNDAMENTAL CONSTANTS ===
export const DNA_BITS_PER_BASE = 2;              // Each DNA base encodes 2 bits
export const DNA_BASES_PER_BYTE = 4;             // 1 byte = 4 DNA bases
export const DNA_BASES_PER_U32 = 4;              // U32 alignment requirement

// === TOKEN STRUCTURE CONSTANTS ===
export const TOKEN_TYPE_MOTIF_LENGTH = 4;        // Type motifs are 4 bases
export const TOKEN_DATA_MOTIF_LENGTH = 4;        // Data motifs are 4 bases  
export const TOKEN_TOTAL_LENGTH = 8;             // Complete token = 8 bases
export const TOKEN_HEADER_OFFSET = 4;            // Data motif starts at position 4

// === SEQUENCE HEADER CONSTANTS ===
export const START_SEQUENCE_LENGTH = 8;          // GAGGACAC = 8 bases
export const FORMAT_MOTIF_LENGTH = 4;            // Format identifier = 4 bases
export const VERSION_MOTIF_LENGTH = 4;           // Version identifier = 4 bases
export const SEQUENCE_HEADER_LENGTH = 16;        // Total header = 16 bases
export const SEQUENCE_DATA_OFFSET = 16;          // Data starts after header

// === WASM STRUCTURE CONSTANTS ===
export const WASM_HEADER_LENGTH = 16;            // WASM DNA header = 16 bases
export const WASM_INSTRUCTION_LENGTH = 8;        // WASM instructions = 8 bases
export const WASM_PARAMETER_OFFSET = 8;          // Parameter data offset

// === CHECKSUM CONSTANTS ===
export const CRC32_BYTE_LENGTH = 4;              // CRC32 = 4 bytes
export const CRC32_DNA_LENGTH = 16;              // CRC32 = 16 DNA bases
export const CHECKSUM_VALIDATION_ENABLED = true; // Enable checksum validation

// === STRING ENCODING CONSTANTS ===  
export const SHORT_STRING_MAX_LENGTH = 16;       // Max length for simple encoding
export const STRING_LENGTH_DNA_LENGTH = 8;       // String length field = 8 bases
export const STRING_CHUNK_MAX_SIZE = 255;        // Max bytes per chunk
export const STRING_MAX_CHUNKS = 16;             // Max chunks per string
export const STRING_MAX_TOTAL_SIZE = 4080;       // 16 chunks × 255 bytes

// === IDENTIFIER LIMITS ===
export const VARIABLE_NAME_MAX_LENGTH = 16;      // Max variable name length
export const IDENTIFIER_MIN_COMPRESS_LENGTH = 2; // Min length to compress

// === NUMBER ENCODING CONSTANTS ===
export const NUMBER_8BIT_BYTES = 1;              // int8 = 1 byte
export const NUMBER_16BIT_BYTES = 2;             // int16 = 2 bytes  
export const NUMBER_32BIT_BYTES = 4;             // int32/float32 = 4 bytes
export const NUMBER_64BIT_BYTES = 8;             // int64/float64 = 8 bytes

export const NUMBER_8BIT_DNA_LENGTH = 4;         // int8 = 4 DNA bases
export const NUMBER_16BIT_DNA_LENGTH = 8;        // int16 = 8 DNA bases
export const NUMBER_32BIT_DNA_LENGTH = 16;       // int32 = 16 DNA bases  
export const NUMBER_64BIT_DNA_LENGTH = 32;       // int64 = 32 DNA bases

// === COMPRESSION CONSTANTS ===
export const DICTIONARY_MAX_ENTRIES = 15;        // Max dictionary size for efficient encoding
export const DICTIONARY_SIZE_DNA_LENGTH = 4;     // Dictionary size field = 4 bases
export const DICTIONARY_ENTRY_MOTIF_LENGTH = 4;  // Original motif = 4 bases
export const DICTIONARY_ENTRY_REF_LENGTH = 2;    // Reference code = 2 bases
export const DICTIONARY_ENTRY_TOTAL_LENGTH = 6;  // Total per entry = 6 bases

// === MOTIF FREQUENCY THRESHOLDS ===
export const MOTIF_MIN_FREQUENCY_FOR_COMPRESSION = 2;  // Must appear 2+ times
export const MOTIF_HIGH_FREQUENCY_THRESHOLD = 5;       // High frequency motifs
export const PATTERN_MIN_FREQUENCY_FOR_COMPRESSION = 3; // 8-base patterns

// === BIOLOGICAL SAFETY CONSTANTS ===
export const HOMOPOLYMER_MAX_LENGTH = 3;         // Max consecutive same bases
export const GC_CONTENT_MIN = 0.4;               // Minimum GC content (40%)
export const GC_CONTENT_MAX = 0.6;               // Maximum GC content (60%)
export const GC_CONTENT_OPTIMAL = 0.5;           // Optimal GC content (50%)

// === PERFORMANCE CONSTANTS ===
export const COMPRESSION_TIMEOUT_MS = 30000;     // Max compression time
export const MAX_SEQUENCE_LENGTH = 1000000;      // Max DNA sequence length
export const CHUNK_PROCESSING_SIZE = 1024;       // Process in 1KB chunks

// === FORMAT VALIDATION CONSTANTS ===
export const MIN_VALID_SEQUENCE_LENGTH = 16;     // Must have at least a header
export const MAX_INSTRUCTION_COUNT = 1000;       // Max WASM instructions
export const MAX_COMPRESSION_ROUNDS = 5;         // Max compression iterations

// === HELPER FUNCTIONS FOR CONVERSIONS ===

/**
 * Convert bytes to DNA bases count
 */
export function bytesToDNALength(bytes: number): number {
  return bytes * DNA_BASES_PER_BYTE;
}

/**
 * Convert DNA bases to byte count
 */
export function dnaLengthToBytes(dnaLength: number): number {
  return Math.ceil(dnaLength / DNA_BASES_PER_BYTE);
}

/**
 * Check if DNA length is U32 aligned
 */
export function isU32Aligned(dnaLength: number): boolean {
  return dnaLength % DNA_BASES_PER_U32 === 0;
}

/**
 * Calculate padding needed for U32 alignment
 */
export function calculateU32Padding(dnaLength: number): number {
  const remainder = dnaLength % DNA_BASES_PER_U32;
  return remainder === 0 ? 0 : DNA_BASES_PER_U32 - remainder;
}