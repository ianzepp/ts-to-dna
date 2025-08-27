import { TokenType } from '../types/index.js';
import { START_SEQUENCE_BASE, REVERSE_TYPE_MOTIFS, REVERSE_KEYWORD_MOTIFS, REVERSE_SYMBOL_MOTIFS, REVERSE_VARIABLE_LENGTH_MOTIFS, REVERSE_NUMBER_LENGTH_MOTIFS } from '../core/motifs.js';
import { dnaToBytes, payloadToString } from '../core/utils.js';
import { UnifiedStringEncoder } from './string-encoder.js';
import { DNAFormatDetector } from '../core/format-detector.js';
import { WASMBytecodeCompressor } from './wasm-compressor.js';
import { DNASequenceFormat } from '../types/format-types.js';
import { FileIdEncoder } from './file-id-encoder.js';
import { SEQUENCE_HEADER_LENGTH, TOKEN_TOTAL_LENGTH, TOKEN_HEADER_OFFSET, DNA_BASES_PER_BYTE } from '../core/constants.js';
export class DNADecoder {
    decode(dnaSequence) {
        // First check for start sequence before format detection
        if (!dnaSequence.startsWith(START_SEQUENCE_BASE)) {
            throw new Error('Invalid DNA sequence: missing start sequence');
        }
        // Detect format and validate compatibility
        const formatDetection = DNAFormatDetector.detectFormat(dnaSequence);
        // Handle WASM format specially (returns binary data, not tokens)
        if (formatDetection.format === DNASequenceFormat.WEBASSEMBLY_BYTECODE ||
            formatDetection.format === 'WEBASSEMBLY_BYTECODE') {
            throw new Error('WASM bytecode format requires special decoder - use decodeWASM() method');
        }
        // Check if format is supported by the standard decoder
        if (!formatDetection.supportedByDecoder && formatDetection.format !== DNASequenceFormat.WEBASSEMBLY_BYTECODE) {
            throw new Error(`Unsupported DNA sequence format: ${formatDetection.format} (confidence: ${formatDetection.confidence})`);
        }
        const tokens = [];
        let position = SEQUENCE_HEADER_LENGTH; // New format header (start + format + version)
        let tokenIndex = 0;
        while (position < dnaSequence.length - 3) { // Leave room for padding
            const token = this.decodeTokenAt(dnaSequence, position);
            if (!token)
                break;
            tokens.push({ ...token, position: tokenIndex++ });
            position += token.consumedBases;
        }
        return tokens;
    }
    decodeTokenAt(sequence, position) {
        if (position + TOKEN_TOTAL_LENGTH > sequence.length) {
            return null;
        }
        const typeMotif = sequence.substring(position, position + TOKEN_HEADER_OFFSET);
        const dataMotif = sequence.substring(position + TOKEN_HEADER_OFFSET, position + TOKEN_TOTAL_LENGTH);
        const tokenType = REVERSE_TYPE_MOTIFS[typeMotif];
        if (!tokenType) {
            throw new Error(`Unknown type motif: ${typeMotif}`);
        }
        switch (tokenType) {
            case 'KEYWORD':
                return this.decodeKeyword(dataMotif, position);
            case 'VARIABLE':
                return this.decodeVariable(sequence, position, dataMotif);
            case 'STRING':
                return this.decodeString(sequence, position, typeMotif);
            case 'STRING_COMPRESSED':
                return this.decodeString(sequence, position, typeMotif);
            case 'FILE_ID_SHORT':
                return this.decodeFileId(sequence, position, 'short');
            case 'FILE_ID_MEDIUM':
                return this.decodeFileId(sequence, position, 'medium');
            case 'FILE_ID_LONG':
                return this.decodeFileId(sequence, position, 'long');
            case 'NUMBER':
                return this.decodeNumber(sequence, position, dataMotif);
            case 'SYMBOL':
                return this.decodeSymbol(dataMotif, position);
            case 'WHITESPACE':
                return this.decodeWhitespace(position);
            default:
                throw new Error(`Unknown token type: ${tokenType}`);
        }
    }
    decodeKeyword(dataMotif, position) {
        const keyword = REVERSE_KEYWORD_MOTIFS[dataMotif];
        if (!keyword) {
            throw new Error(`Unknown keyword motif: ${dataMotif}`);
        }
        return {
            type: TokenType.KEYWORD,
            value: keyword,
            position,
            consumedBases: TOKEN_TOTAL_LENGTH
        };
    }
    decodeVariable(sequence, position, lengthMotif) {
        const lengthKey = REVERSE_VARIABLE_LENGTH_MOTIFS[lengthMotif];
        const length = lengthKey ? parseInt(lengthKey.toString()) : 0;
        if (!length) {
            throw new Error(`Unknown variable length motif: ${lengthMotif}`);
        }
        const payloadStart = position + TOKEN_TOTAL_LENGTH;
        const payloadBases = length * DNA_BASES_PER_BYTE;
        if (payloadStart + payloadBases > sequence.length) {
            throw new Error('Variable payload extends beyond sequence');
        }
        const payload = sequence.substring(payloadStart, payloadStart + payloadBases);
        const value = payloadToString(payload, length);
        return {
            type: TokenType.VARIABLE,
            value,
            position,
            consumedBases: TOKEN_TOTAL_LENGTH + payloadBases
        };
    }
    decodeString(sequence, position, typeMotif) {
        // Use the unified string decoder for both STRING and STRING_COMPRESSED
        const result = UnifiedStringEncoder.decodeString(sequence, position, typeMotif);
        return {
            type: TokenType.STRING,
            value: result.value,
            position,
            consumedBases: result.consumedBases
        };
    }
    decodeNumber(sequence, position, lengthMotif) {
        const bitsKey = REVERSE_NUMBER_LENGTH_MOTIFS[lengthMotif];
        const bits = bitsKey ? parseInt(bitsKey.toString()) : 0;
        if (!bits) {
            throw new Error(`Unknown number length motif: ${lengthMotif}`);
        }
        const payloadStart = position + 8;
        const payloadBases = bits / 2; // 2 bits per base
        if (payloadStart + payloadBases > sequence.length) {
            throw new Error('Number payload extends beyond sequence');
        }
        const payload = sequence.substring(payloadStart, payloadStart + payloadBases);
        const value = this.payloadToNumber(payload, bits);
        return {
            type: TokenType.NUMBER,
            value: value.toString(),
            position,
            consumedBases: TOKEN_TOTAL_LENGTH + payloadBases
        };
    }
    decodeSymbol(dataMotif, position) {
        const symbol = REVERSE_SYMBOL_MOTIFS[dataMotif];
        if (!symbol) {
            throw new Error(`Unknown symbol motif: ${dataMotif}`);
        }
        return {
            type: TokenType.SYMBOL,
            value: symbol,
            position,
            consumedBases: TOKEN_TOTAL_LENGTH
        };
    }
    decodeWhitespace(position) {
        return {
            type: TokenType.WHITESPACE,
            value: ' ',
            position,
            consumedBases: TOKEN_TOTAL_LENGTH
        };
    }
    decodeFileId(sequence, position, precision) {
        try {
            const result = FileIdEncoder.decodeFileId(sequence, position);
            // Verify precision matches expected
            if (result.precision !== precision) {
                throw new Error(`File ID precision mismatch: expected ${precision}, got ${result.precision}`);
            }
            return {
                type: precision === 'short' ? TokenType.FILE_ID_SHORT :
                    precision === 'medium' ? TokenType.FILE_ID_MEDIUM : TokenType.FILE_ID_LONG,
                value: result.fileId,
                position,
                consumedBases: result.consumedBases
            };
        }
        catch (error) {
            throw new Error(`File ID decoding failed: ${error.message}`);
        }
    }
    payloadToNumber(payload, bits) {
        const bytes = this.payloadToBytes(payload);
        const buffer = new ArrayBuffer(bytes.length);
        const view = new DataView(buffer);
        bytes.forEach((byte, index) => {
            view.setUint8(index, byte);
        });
        switch (bits) {
            case 8:
                return view.getInt8(0);
            case 16:
                return view.getInt16(0, false); // big-endian
            case 32:
                return view.getInt32(0, false); // big-endian
            case 64:
                const bigInt = view.getBigInt64(0, false); // big-endian
                // Check if it's a float (heuristic: if the exponent field looks like IEEE 754)
                if (this.looksLikeFloat64(bytes)) {
                    return view.getFloat64(0, false);
                }
                return Number(bigInt);
            default:
                throw new Error(`Unsupported number bit length: ${bits}`);
        }
    }
    looksLikeFloat64(bytes) {
        if (bytes.length !== 8)
            return false;
        // Check if the exponent field (bits 52-62) has a reasonable value for a float
        const exponentBits = ((bytes[0] & 0x7F) << 4) | ((bytes[1] & 0xF0) >> 4);
        return exponentBits > 0 && exponentBits < 2047; // Valid IEEE 754 exponent range
    }
    payloadToBytes(payload) {
        return dnaToBytes(payload);
    }
    reconstructCode(tokens) {
        const result = [];
        for (let i = 0; i < tokens.length; i++) {
            const token = tokens[i];
            const nextToken = tokens[i + 1];
            // Add the token value
            if (token.type === TokenType.STRING) {
                result.push(`"${token.value}"`);
            }
            else {
                result.push(token.value);
            }
            // Add space after token if needed for proper TypeScript syntax
            if (nextToken && this.needsSpaceAfter(token, nextToken)) {
                result.push(' ');
            }
        }
        return result.join('');
    }
    /**
     * Decode WASM bytecode from DNA sequence
     */
    decodeWASM(dnaSequence) {
        const formatDetection = DNAFormatDetector.detectFormat(dnaSequence);
        if (formatDetection.format !== DNASequenceFormat.WEBASSEMBLY_BYTECODE &&
            formatDetection.format !== 'WEBASSEMBLY_BYTECODE') {
            throw new Error(`Expected WASM format, got: ${formatDetection.format}`);
        }
        const wasmResult = WASMBytecodeCompressor.decompressFromDNA(dnaSequence);
        return {
            wasmBytecode: wasmResult.wasmBytecode,
            instructions: wasmResult.instructions,
            executableJS: wasmResult.executableJS,
            format: formatDetection.format,
            version: formatDetection.version
        };
    }
    needsSpaceAfter(current, next) {
        // Keywords need space before identifiers/keywords
        if (current.type === TokenType.KEYWORD &&
            (next.type === TokenType.VARIABLE || next.type === TokenType.KEYWORD)) {
            return true;
        }
        // Variables need space before equals but NOT before colon (type annotations)
        if (current.type === TokenType.VARIABLE &&
            next.type === TokenType.SYMBOL && next.value === '=') {
            return true;
        }
        // Type keywords need space before equals
        if (current.type === TokenType.KEYWORD &&
            next.type === TokenType.SYMBOL && next.value === '=') {
            return true;
        }
        // Colon needs space before type keywords  
        if (current.type === TokenType.SYMBOL && current.value === ':' &&
            next.type === TokenType.KEYWORD) {
            return true;
        }
        // Equals needs space before values
        if (current.type === TokenType.SYMBOL && current.value === '=' &&
            (next.type === TokenType.STRING || next.type === TokenType.NUMBER || next.type === TokenType.VARIABLE)) {
            return true;
        }
        // Comma needs space before next parameter
        if (current.type === TokenType.SYMBOL && current.value === ',' &&
            (next.type === TokenType.VARIABLE || next.type === TokenType.NUMBER)) {
            return true;
        }
        // Semicolon needs space before next statement/keyword
        if (current.type === TokenType.SYMBOL && current.value === ';' &&
            next.type === TokenType.KEYWORD) {
            return true;
        }
        return false;
    }
}
//# sourceMappingURL=decoder.js.map