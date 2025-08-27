import { Token } from '../types/index.js';
export declare class DNADecoder {
    decode(dnaSequence: string): Token[];
    private decodeTokenAt;
    private decodeKeyword;
    private decodeVariable;
    private decodeString;
    private decodeNumber;
    private decodeSymbol;
    private decodeWhitespace;
    private decodeFileId;
    private payloadToNumber;
    private looksLikeFloat64;
    private payloadToBytes;
    reconstructCode(tokens: Token[]): string;
    /**
     * Decode WASM bytecode from DNA sequence
     */
    decodeWASM(dnaSequence: string): {
        wasmBytecode: Uint8Array;
        instructions: any[];
        executableJS: string;
        format: string;
        version: string;
    };
    private needsSpaceAfter;
}
//# sourceMappingURL=decoder.d.ts.map