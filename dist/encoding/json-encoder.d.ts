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
export declare const JSON_STRUCTURE_SUBMOTIFS: {
    readonly OBJECT_START: "AAAT";
    readonly OBJECT_END: "AATA";
    readonly ARRAY_START: "AATT";
    readonly ARRAY_END: "ATAA";
    readonly KEY_VALUE_SEP: "ATTA";
    readonly ITEM_SEP: "TAAA";
};
export declare const JSON_VALUE_SUBMOTIFS: {
    readonly STRING_VALUE: "TAAT";
    readonly NUMBER_VALUE: "TATA";
    readonly BOOLEAN_TRUE: "TTTA";
    readonly BOOLEAN_FALSE: "AAAC";
    readonly NULL_VALUE: "AAAG";
    readonly NESTED_OBJECT: "AACA";
    readonly NESTED_ARRAY: "AACT";
};
export declare const JSON_KEY_SUBMOTIFS: {
    readonly id: "AAGA";
    readonly name: "AAGT";
    readonly type: "AATC";
    readonly data: "AATG";
    readonly status: "ACAA";
    readonly value: "ACAT";
    readonly config: "ACTA";
    readonly message: "ACTT";
    readonly method: "AGAA";
    readonly path: "AGAC";
    readonly headers: "AGAG";
    readonly body: "AGAT";
    readonly response: "AGCA";
    readonly endpoint: "AGCC";
    readonly url: "AGCG";
    readonly host: "AGCT";
    readonly port: "AGGA";
    readonly user: "AGGC";
    readonly password: "AGGG";
    readonly database: "AGGT";
    readonly table: "AGTA";
    readonly connection: "AGTC";
    readonly timeout: "AGTG";
    readonly CUSTOM_KEY: "AGTT";
};
export interface JSONToken {
    type: 'structure' | 'key' | 'value' | 'primitive';
    subType: string;
    value?: any;
    motif: string;
}
/**
 * JSON-specific encoder with sub-motif system
 */
export declare class JSONEncoder {
    /**
     * Encode JSON data using sub-motif system
     */
    static encodeJSON(jsonData: any): string;
    /**
     * Tokenize JSON into sub-motif tokens
     */
    private static tokenizeJSON;
    /**
     * Encode JSON tokens to DNA sub-motifs
     */
    private static encodeTokens;
    /**
     * Calculate compression efficiency vs string encoding
     */
    static analyzeCompressionBenefit(jsonString: string): {
        stringEncodingBases: number;
        jsonSubMotifBases: number;
        compressionRatio: number;
        gcContentImprovement: number;
    };
    private static calculateJSONGCContent;
}
//# sourceMappingURL=json-encoder.d.ts.map