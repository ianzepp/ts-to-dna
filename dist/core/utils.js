/**
 * Shared utility functions for DNA encoding/decoding operations
 */
/**
 * Convert a byte array to DNA sequence (ACGT)
 * Each byte becomes 4 DNA bases using 2-bit encoding: 00=A, 01=C, 10=G, 11=T
 */
export function bytesToDNA(bytes) {
    let dna = '';
    for (const byte of bytes) {
        const binary = byte.toString(2).padStart(8, '0');
        for (let i = 0; i < 8; i += 2) {
            const twoBits = binary.substring(i, i + 2);
            switch (twoBits) {
                case '00':
                    dna += 'A';
                    break;
                case '01':
                    dna += 'C';
                    break;
                case '10':
                    dna += 'G';
                    break;
                case '11':
                    dna += 'T';
                    break;
            }
        }
    }
    return dna;
}
/**
 * Convert DNA sequence (ACGT) back to byte array
 * Each group of 4 DNA bases becomes 1 byte using 2-bit decoding
 */
export function dnaToBytes(dna) {
    if (dna.length % 4 !== 0) {
        throw new Error(`DNA sequence length must be divisible by 4, got ${dna.length}`);
    }
    const bytes = new Uint8Array(dna.length / 4);
    for (let i = 0; i < dna.length; i += 4) {
        let byte = 0;
        for (let j = 0; j < 4; j++) {
            const base = dna[i + j];
            let twoBits;
            switch (base) {
                case 'A':
                    twoBits = 0b00;
                    break;
                case 'C':
                    twoBits = 0b01;
                    break;
                case 'G':
                    twoBits = 0b10;
                    break;
                case 'T':
                    twoBits = 0b11;
                    break;
                default: throw new Error(`Invalid DNA base: ${base}`);
            }
            byte = (byte << 2) | twoBits;
        }
        bytes[i / 4] = byte;
    }
    return bytes;
}
/**
 * Calculate CRC32 checksum using IEEE 802.3 polynomial
 * Provides error detection for DNA storage applications
 */
export function calculateCRC32(data) {
    const bytes = typeof data === 'string' ? new TextEncoder().encode(data) : data;
    let crc = 0xFFFFFFFF;
    for (const byte of bytes) {
        crc ^= byte;
        for (let i = 0; i < 8; i++) {
            crc = (crc >>> 1) ^ (crc & 1 ? 0xEDB88320 : 0);
        }
    }
    return (crc ^ 0xFFFFFFFF) >>> 0; // Unsigned 32-bit
}
/**
 * Convert string to DNA payload
 * Encodes UTF-8 string as DNA sequence
 */
export function stringToPayload(str) {
    const bytes = new TextEncoder().encode(str);
    return bytesToDNA(bytes);
}
/**
 * Convert DNA payload back to string
 * Decodes DNA sequence back to UTF-8 string
 */
export function payloadToString(payload, expectedBytes) {
    const bytes = dnaToBytes(payload);
    if (bytes.length !== expectedBytes) {
        throw new Error(`Payload length mismatch: expected ${expectedBytes}, got ${bytes.length}`);
    }
    return new TextDecoder().decode(bytes);
}
/**
 * Ensure DNA sequence is U32-aligned (length divisible by 4)
 * Adds padding bases if necessary
 */
export function ensureU32Alignment(sequence) {
    const remainder = sequence.length % 4;
    if (remainder === 0) {
        return sequence;
    }
    const padding = 4 - remainder;
    return sequence + 'A'.repeat(padding);
}
/**
 * Validate DNA sequence contains only valid bases (ACGT)
 */
export function isValidDNASequence(sequence) {
    return /^[ACGT]*$/.test(sequence);
}
/**
 * Calculate GC content percentage of DNA sequence
 */
export function calculateGCContent(sequence) {
    const gcCount = (sequence.match(/[GC]/g) || []).length;
    return gcCount / sequence.length;
}
/**
 * Find homopolymer regions (4+ consecutive same bases) in DNA sequence
 */
export function findHomopolymers(sequence) {
    const homopolymers = [];
    const regex = /([ACGT])\1{3,}/g;
    let match;
    while ((match = regex.exec(sequence)) !== null) {
        homopolymers.push({
            sequence: match[0],
            position: match.index,
            length: match[0].length
        });
    }
    return homopolymers;
}
//# sourceMappingURL=utils.js.map