import { Token } from '../types/index.js';
import { START_SEQUENCES } from '../core/motifs.js';
export declare class DNAEncoder {
    encode(tokens: Token[], format?: keyof typeof START_SEQUENCES): string;
    private encodeToken;
    private encodeKeyword;
    private encodeVariable;
    private encodeString;
    private encodeJSON;
    private encodeMetadata;
    private encodeFileId;
    private encodeNumber;
    private encodeInteger;
    private encodeFloat;
    private encodeSymbol;
    private encodeWhitespace;
    private bufferToPayload;
}
//# sourceMappingURL=encoder.d.ts.map