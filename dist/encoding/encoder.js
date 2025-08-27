import { TokenType } from '../types/index.js';
import { TYPE_MOTIFS, KEYWORD_MOTIFS, SYMBOL_MOTIFS, WHITESPACE_MOTIF, START_SEQUENCES, VARIABLE_LENGTH_MOTIFS, NUMBER_LENGTH_MOTIFS } from '../core/motifs.js';
import { bytesToDNA, stringToPayload, ensureU32Alignment } from '../core/utils.js';
import { UnifiedStringEncoder } from './string-encoder.js';
import { JSONEncoder } from './json-encoder.js';
import { MetadataEncoder } from './metadata-encoder.js';
import { FileIdEncoder } from './file-id-encoder.js';
export class DNAEncoder {
    encode(tokens, format = 'TYPESCRIPT_ORIGINAL') {
        // Use format-specific start sequence
        let dnaSequence = START_SEQUENCES[format];
        for (const token of tokens) {
            dnaSequence += this.encodeToken(token);
        }
        return ensureU32Alignment(dnaSequence);
    }
    encodeToken(token) {
        switch (token.type) {
            case TokenType.KEYWORD:
                return this.encodeKeyword(token.value);
            case TokenType.VARIABLE:
                return this.encodeVariable(token.value);
            case TokenType.STRING:
                return this.encodeString(token.value);
            case TokenType.JSON:
                return this.encodeJSON(token.value);
            case TokenType.METADATA:
                // METADATA encoding disabled until FILE_ID system is integrated
                return this.encodeString(token.value);
            case TokenType.FILE_ID_SHORT:
                return this.encodeFileId(token.value, 'short');
            case TokenType.FILE_ID_MEDIUM:
                return this.encodeFileId(token.value, 'medium');
            case TokenType.FILE_ID_LONG:
                return this.encodeFileId(token.value, 'long');
            case TokenType.NUMBER:
                return this.encodeNumber(token.value);
            case TokenType.SYMBOL:
                return this.encodeSymbol(token.value);
            case TokenType.WHITESPACE:
                return this.encodeWhitespace(token.value);
            default:
                throw new Error(`Unknown token type: ${token.type}`);
        }
    }
    encodeKeyword(keyword) {
        const dataMotif = KEYWORD_MOTIFS[keyword];
        if (!dataMotif) {
            throw new Error(`Unknown keyword: ${keyword}`);
        }
        return TYPE_MOTIFS.KEYWORD + dataMotif;
    }
    encodeVariable(variable) {
        if (variable.length > 16) {
            throw new Error(`Variable name too long (max 16 chars): ${variable}`);
        }
        const lengthMotif = VARIABLE_LENGTH_MOTIFS[variable.length];
        if (!lengthMotif) {
            throw new Error(`Invalid variable length: ${variable.length}`);
        }
        const payload = stringToPayload(variable);
        return TYPE_MOTIFS.VARIABLE + lengthMotif + payload;
    }
    encodeString(str) {
        // Use the unified string encoder which handles all string lengths
        const result = UnifiedStringEncoder.encodeString(str);
        return result.dnaSequence;
    }
    encodeJSON(jsonStr) {
        // Use JSON sub-motif encoder for optimal compression
        try {
            const jsonData = JSON.parse(jsonStr);
            return JSONEncoder.encodeJSON(jsonData);
        }
        catch (error) {
            // If JSON parsing fails, fall back to string encoding
            const result = UnifiedStringEncoder.encodeString(jsonStr);
            return result.dnaSequence;
        }
    }
    encodeMetadata(metadataStr) {
        // Use metadata sub-motif encoder for optimal compression
        try {
            const metadataData = JSON.parse(metadataStr);
            return MetadataEncoder.encodeMetadata(metadataData);
        }
        catch (error) {
            // If metadata parsing fails, fall back to string encoding
            const result = UnifiedStringEncoder.encodeString(metadataStr);
            return result.dnaSequence;
        }
    }
    encodeFileId(fileIdStr, precision) {
        // Validate file ID format (hex string)
        if (!/^[0-9a-fA-F]+$/.test(fileIdStr)) {
            throw new Error(`Invalid file ID format: ${fileIdStr} (must be hex)`);
        }
        // Use file ID encoder
        return FileIdEncoder.encodeFileId(fileIdStr, precision);
    }
    encodeNumber(numStr) {
        const num = parseFloat(numStr);
        if (Number.isInteger(num)) {
            return this.encodeInteger(num);
        }
        else {
            return this.encodeFloat(num);
        }
    }
    encodeInteger(num) {
        let bits;
        let buffer;
        let view;
        if (num >= -128 && num <= 127) {
            bits = 8;
            buffer = new ArrayBuffer(1);
            view = new DataView(buffer);
            view.setInt8(0, num);
        }
        else if (num >= -32768 && num <= 32767) {
            bits = 16;
            buffer = new ArrayBuffer(2);
            view = new DataView(buffer);
            view.setInt16(0, num, false); // big-endian
        }
        else if (num >= -2147483648 && num <= 2147483647) {
            bits = 32;
            buffer = new ArrayBuffer(4);
            view = new DataView(buffer);
            view.setInt32(0, num, false); // big-endian
        }
        else {
            bits = 64;
            buffer = new ArrayBuffer(8);
            view = new DataView(buffer);
            view.setBigInt64(0, BigInt(num), false); // big-endian
        }
        const lengthMotif = NUMBER_LENGTH_MOTIFS[bits];
        const payload = this.bufferToPayload(buffer);
        return TYPE_MOTIFS.NUMBER + lengthMotif + payload;
    }
    encodeFloat(num) {
        const buffer = new ArrayBuffer(8);
        const view = new DataView(buffer);
        view.setFloat64(0, num, false); // big-endian
        const lengthMotif = NUMBER_LENGTH_MOTIFS[64];
        const payload = this.bufferToPayload(buffer);
        return TYPE_MOTIFS.NUMBER + lengthMotif + payload;
    }
    encodeSymbol(symbol) {
        const dataMotif = SYMBOL_MOTIFS[symbol];
        if (!dataMotif) {
            throw new Error(`Unknown symbol: ${symbol}`);
        }
        return TYPE_MOTIFS.SYMBOL + dataMotif;
    }
    encodeWhitespace(whitespace) {
        return TYPE_MOTIFS.WHITESPACE + WHITESPACE_MOTIF;
    }
    bufferToPayload(buffer) {
        const bytes = new Uint8Array(buffer);
        return bytesToDNA(bytes);
    }
}
//# sourceMappingURL=encoder.js.map