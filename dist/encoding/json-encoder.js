import { TYPE_MOTIFS } from '../core/motifs.js';
import { bytesToDNA, calculateCRC32 } from '../core/utils.js';
/**
 * JSON Sub-Motif System: Frequency-optimized GC distribution for JSON data
 *
 * Uses a single main motif (GCAG) for JSON type, then employs sub-motifs
 * within the JSON payload that are optimized for JSON frequency patterns.
 */
/**
 * JSON Sub-Motif Vocabulary (within JSON payload context)
 *
 * These motifs are only used WITHIN JSON payloads and don't conflict
 * with main TypeScript motifs. They're optimized for JSON frequency patterns.
 */
// JSON structure tokens (ultra-high frequency → 0% GC for biological safety)
export const JSON_STRUCTURE_SUBMOTIFS = {
    'OBJECT_START': 'AAAT', // { - ultra high frequency → 0% GC
    'OBJECT_END': 'AATA', // } - ultra high frequency → 0% GC  
    'ARRAY_START': 'AATT', // [ - high frequency → 0% GC
    'ARRAY_END': 'ATAA', // ] - high frequency → 0% GC
    'KEY_VALUE_SEP': 'ATTA', // : - ultra high frequency → 0% GC
    'ITEM_SEP': 'TAAA', // , - ultra high frequency → 0% GC
};
// JSON value type indicators (high frequency → 0-25% GC)
export const JSON_VALUE_SUBMOTIFS = {
    'STRING_VALUE': 'TAAT', // String value follows → 0% GC
    'NUMBER_VALUE': 'TATA', // Number value follows → 0% GC  
    'BOOLEAN_TRUE': 'TTTA', // true → 0% GC
    'BOOLEAN_FALSE': 'AAAC', // false → 25% GC
    'NULL_VALUE': 'AAAG', // null → 25% GC
    'NESTED_OBJECT': 'AACA', // Nested object follows → 25% GC
    'NESTED_ARRAY': 'AACT', // Array follows → 25% GC
};
// Common JSON keys (frequency-optimized for JSON context)
export const JSON_KEY_SUBMOTIFS = {
    // Ultra common API keys → 25% GC (balanced for JSON)
    'id': 'AAGA', // Ultra common in APIs
    'name': 'AAGT', // Very common
    'type': 'AATC', // Very common
    'data': 'AATG', // Common in responses
    'status': 'ACAA', // API status
    'value': 'ACAT', // Generic values
    'config': 'ACTA', // Configuration
    'message': 'ACTT', // Messages
    // API/HTTP keys → 50% GC
    'method': 'AGAA', // HTTP methods
    'path': 'AGAC', // URL paths
    'headers': 'AGAG', // HTTP headers
    'body': 'AGAT', // Request body
    'response': 'AGCA', // Response data
    'endpoint': 'AGCC', // API endpoints
    'url': 'AGCG', // URLs
    // Database/system keys → 50% GC  
    'host': 'AGCT', // Database host
    'port': 'AGGA', // Port numbers
    'user': 'AGGC', // Username
    'password': 'AGGG', // Password
    'database': 'AGGT', // Database name
    'table': 'AGTA', // Table name
    'connection': 'AGTC', // Connection
    'timeout': 'AGTG', // Timeouts
    // Custom key indicator
    'CUSTOM_KEY': 'AGTT' // Followed by string-encoded custom key
};
/**
 * JSON-specific encoder with sub-motif system
 */
export class JSONEncoder {
    /**
     * Encode JSON data using sub-motif system
     */
    static encodeJSON(jsonData) {
        const tokens = this.tokenizeJSON(jsonData);
        const payload = this.encodeTokens(tokens);
        const checksum = calculateCRC32(JSON.stringify(jsonData));
        // JSON format: [JSON_TYPE][LENGTH_2B][CRC32_4B][SUB_MOTIF_PAYLOAD]
        let result = TYPE_MOTIFS.JSON;
        // Length of sub-motif payload (2 bytes)
        const lengthBytes = new Uint8Array(2);
        new DataView(lengthBytes.buffer).setUint16(0, payload.length / 4, false); // Length in bytes
        result += bytesToDNA(lengthBytes);
        // CRC32 checksum (4 bytes)
        const checksumBytes = new Uint8Array(4);
        new DataView(checksumBytes.buffer).setUint32(0, checksum, false);
        result += bytesToDNA(checksumBytes);
        // Sub-motif payload
        result += payload;
        return result;
    }
    /**
     * Tokenize JSON into sub-motif tokens
     */
    static tokenizeJSON(data, depth = 0) {
        const tokens = [];
        if (data === null) {
            tokens.push({
                type: 'primitive',
                subType: 'NULL_VALUE',
                value: null,
                motif: JSON_VALUE_TYPE_MOTIFS.NULL_VALUE
            });
        }
        else if (typeof data === 'boolean') {
            tokens.push({
                type: 'primitive',
                subType: data ? 'BOOLEAN_TRUE' : 'BOOLEAN_FALSE',
                value: data,
                motif: data ? JSON_VALUE_TYPE_MOTIFS.BOOLEAN_TRUE : JSON_VALUE_TYPE_MOTIFS.BOOLEAN_FALSE
            });
        }
        else if (typeof data === 'number') {
            tokens.push({
                type: 'value',
                subType: 'NUMBER_VALUE',
                value: data,
                motif: JSON_VALUE_TYPE_MOTIFS.NUMBER_VALUE
            });
        }
        else if (typeof data === 'string') {
            tokens.push({
                type: 'value',
                subType: 'STRING_VALUE',
                value: data,
                motif: JSON_VALUE_TYPE_MOTIFS.STRING_VALUE
            });
        }
        else if (Array.isArray(data)) {
            tokens.push({
                type: 'structure',
                subType: 'ARRAY_START',
                motif: JSON_STRUCTURE_MOTIFS.ARRAY_START
            });
            for (let i = 0; i < data.length; i++) {
                if (i > 0) {
                    tokens.push({
                        type: 'structure',
                        subType: 'ITEM_SEP',
                        motif: JSON_STRUCTURE_MOTIFS.ITEM_SEP
                    });
                }
                tokens.push(...this.tokenizeJSON(data[i], depth + 1));
            }
            tokens.push({
                type: 'structure',
                subType: 'ARRAY_END',
                motif: JSON_STRUCTURE_MOTIFS.ARRAY_END
            });
        }
        else if (typeof data === 'object') {
            tokens.push({
                type: 'structure',
                subType: 'OBJECT_START',
                motif: JSON_STRUCTURE_MOTIFS.OBJECT_START
            });
            const entries = Object.entries(data);
            for (let i = 0; i < entries.length; i++) {
                const [key, value] = entries[i];
                if (i > 0) {
                    tokens.push({
                        type: 'structure',
                        subType: 'ITEM_SEP',
                        motif: JSON_STRUCTURE_MOTIFS.ITEM_SEP
                    });
                }
                // Encode key
                const keyMotif = JSON_KEY_MOTIFS[key];
                if (keyMotif) {
                    tokens.push({
                        type: 'key',
                        subType: key,
                        value: key,
                        motif: keyMotif
                    });
                }
                else {
                    // Custom key - encode as string
                    tokens.push({
                        type: 'key',
                        subType: 'CUSTOM_KEY',
                        value: key,
                        motif: JSON_KEY_MOTIFS.CUSTOM_KEY
                    });
                }
                // Key-value separator
                tokens.push({
                    type: 'structure',
                    subType: 'KEY_VALUE_SEP',
                    motif: JSON_STRUCTURE_MOTIFS.KEY_VALUE_SEP
                });
                // Encode value
                tokens.push(...this.tokenizeJSON(value, depth + 1));
            }
            tokens.push({
                type: 'structure',
                subType: 'OBJECT_END',
                motif: JSON_STRUCTURE_MOTIFS.OBJECT_END
            });
        }
        return tokens;
    }
    /**
     * Encode JSON tokens to DNA sub-motifs
     */
    static encodeTokens(tokens) {
        let result = '';
        for (const token of tokens) {
            result += token.motif;
            // Add payload for value types
            if (token.type === 'value') {
                if (token.subType === 'STRING_VALUE') {
                    // Encode string length + string data
                    const strBytes = new TextEncoder().encode(token.value);
                    const lengthByte = new Uint8Array([Math.min(strBytes.length, 255)]);
                    result += bytesToDNA(lengthByte);
                    result += bytesToDNA(strBytes.slice(0, 255)); // Truncate if too long
                }
                else if (token.subType === 'NUMBER_VALUE') {
                    // Encode number as 4-byte float
                    const numBytes = new Uint8Array(4);
                    new DataView(numBytes.buffer).setFloat32(0, token.value, false);
                    result += bytesToDNA(numBytes);
                }
            }
            else if (token.type === 'key' && token.subType === 'CUSTOM_KEY') {
                // Encode custom key as string
                const keyBytes = new TextEncoder().encode(token.value);
                const lengthByte = new Uint8Array([Math.min(keyBytes.length, 255)]);
                result += bytesToDNA(lengthByte);
                result += bytesToDNA(keyBytes.slice(0, 255));
            }
        }
        return result;
    }
    /**
     * Calculate compression efficiency vs string encoding
     */
    static analyzeCompressionBenefit(jsonString) {
        try {
            const jsonData = JSON.parse(jsonString);
            const jsonEncoded = this.encodeJSON(jsonData);
            // Compare to string encoding (estimated)
            const stringEncodingBases = jsonString.length * 4 + 32; // String + overhead
            const jsonSubMotifBases = jsonEncoded.length;
            const compressionRatio = jsonSubMotifBases / stringEncodingBases;
            // Calculate GC improvement (JSON-optimized motifs)
            const stringGC = 0.625; // Typical string encoding GC content
            const jsonGC = this.calculateJSONGCContent(jsonEncoded);
            const gcContentImprovement = (stringGC - jsonGC) / stringGC;
            return {
                stringEncodingBases,
                jsonSubMotifBases,
                compressionRatio,
                gcContentImprovement
            };
        }
        catch (error) {
            throw new Error(`Invalid JSON: ${error.message}`);
        }
    }
    static calculateJSONGCContent(dnaSequence) {
        const gcCount = (dnaSequence.match(/[GC]/g) || []).length;
        return gcCount / dnaSequence.length;
    }
}
//# sourceMappingURL=json-encoder.js.map