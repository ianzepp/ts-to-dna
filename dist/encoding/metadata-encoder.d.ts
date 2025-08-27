/**
 * Metadata Encoder with Sub-Motif Optimization
 *
 * Efficiently encodes code metadata using specialized sub-motifs:
 * - File properties: name, path, extension, size
 * - Timestamps: created, modified, version dates
 * - Identifiers: UUID, hash, version numbers
 * - Descriptions: comments, documentation, annotations
 * - Author info: name, email, organization
 */
export declare const METADATA_PROPERTY_SUBMOTIFS: {
    readonly name: "AAAT";
    readonly path: "AATA";
    readonly file: "AATT";
    readonly type: "ATAA";
    readonly size: "ATTA";
    readonly created: "TAAA";
    readonly modified: "TAAT";
    readonly accessed: "TATA";
    readonly date: "TTTA";
    readonly version: "AAAC";
    readonly commit: "AAAG";
    readonly branch: "AACA";
    readonly tag: "AACT";
    readonly id: "AGAA";
    readonly uuid: "AGAC";
    readonly hash: "AGAG";
    readonly key: "AGAT";
    readonly slug: "AGCA";
    readonly index: "AGCC";
    readonly bundle: "AGCG";
    readonly creator: "AGCT";
    readonly kind: "AGTA";
    readonly label: "AGTC";
    readonly description: "ACCA";
    readonly comment: "ACCT";
    readonly summary: "ACGA";
    readonly title: "ACGT";
    readonly keywords: "ACTC";
    readonly category: "ACTG";
    readonly author: "ATCA";
    readonly email: "ATCC";
    readonly org: "ATCG";
    readonly team: "ATCT";
    readonly owner: "ATGA";
    readonly group: "ATGC";
    readonly encoding: "CCCA";
    readonly format: "CCCG";
    readonly mime: "CCCT";
    readonly checksum: "CCGA";
    readonly signature: "CCGC";
    readonly license: "CCGG";
};
export declare const METADATA_VALUE_SUBMOTIFS: {
    readonly string_value: "TAAA";
    readonly number_value: "TAAT";
    readonly date_value: "TATA";
    readonly boolean_value: "TTTA";
    readonly null_value: "TAAC";
    readonly empty_value: "TAAG";
    readonly true_value: "TACA";
    readonly false_value: "TACT";
};
export declare const METADATA_STRUCTURE_SUBMOTIFS: {
    readonly start_meta: "AAAA";
    readonly end_meta: "TTTT";
    readonly separator: "ATAT";
    readonly key_start: "TAAT";
    readonly value_start: "ATTA";
};
export interface MetadataObject {
    [key: string]: string | number | boolean | Date | null;
}
export declare class MetadataEncoder {
    /**
     * Encode metadata object using sub-motif optimization
     */
    static encodeMetadata(metadata: MetadataObject): string;
    /**
     * Encode a single metadata property (key-value pair)
     */
    private static encodeMetadataProperty;
    /**
     * Encode metadata value based on its type
     */
    private static encodeMetadataValue;
    /**
     * Encode number efficiently
     */
    private static encodeNumber;
    /**
     * Encode date efficiently (timestamp as number)
     */
    private static encodeDate;
    /**
     * Encode UUID efficiently
     */
    private static encodeUUID;
    /**
     * Encode file path with common prefix compression
     */
    private static encodeFilePath;
    /**
     * Check if string looks like a UUID
     */
    private static isUUID;
    /**
     * Check if string looks like a file path
     */
    private static isFilePath;
    /**
     * Decode metadata from DNA sequence
     */
    static decodeMetadata(dnaSequence: string, position: number): {
        metadata: MetadataObject;
        consumedBases: number;
    };
    /**
     * Decode a single metadata property
     */
    private static decodeMetadataProperty;
    /**
     * Create metadata object from TypeScript code analysis
     */
    static analyzeCodeMetadata(typescript: string, filename?: string): MetadataObject;
    /**
     * Generate simple hash for content identification
     */
    private static generateSimpleHash;
    /**
     * Check if string contains metadata-like content
     */
    static isMetadataString(str: string): boolean;
}
export declare const REVERSE_METADATA_PROPERTY_SUBMOTIFS: {
    [k: string]: string;
};
export declare const REVERSE_METADATA_VALUE_SUBMOTIFS: {
    [k: string]: string;
};
export declare const REVERSE_METADATA_STRUCTURE_SUBMOTIFS: {
    [k: string]: string;
};
//# sourceMappingURL=metadata-encoder.d.ts.map