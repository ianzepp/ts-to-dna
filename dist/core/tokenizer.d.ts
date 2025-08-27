import { Token } from '../types/index.js';
export declare class TypeScriptTokenizer {
    constructor();
    tokenize(code: string): Token[];
    private processNode;
    private isTargetNode;
    private isSymbolKind;
    private createToken;
    private isKeyword;
    private isSymbol;
    private addWhitespaceTokens;
    /**
     * Detect if a string contains JSON data
     */
    private isJSONString;
    /**
     * Detect if a string contains metadata
     */
    private isMetadataString;
    /**
     * Check if metadata detection should be enabled
     * Only enable when filesystem encoding mode is active
     */
    private shouldDetectMetadata;
}
//# sourceMappingURL=tokenizer.d.ts.map