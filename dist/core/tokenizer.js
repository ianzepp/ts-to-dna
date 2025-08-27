import { Project, SyntaxKind } from 'ts-morph';
import { TokenType } from '../types/index.js';
export class TypeScriptTokenizer {
    constructor() {
        // Don't create a persistent project - create it fresh each time
    }
    tokenize(code) {
        // Create a fresh project for each tokenization to avoid conflicts
        const project = new Project({
            useInMemoryFileSystem: true
        });
        const fileName = `temp_${Date.now()}_${Math.random()}.ts`;
        const sourceFile = project.createSourceFile(fileName, code);
        const tokens = [];
        // Get all tokens from the source file
        const syntaxList = sourceFile.getChildren()[0];
        this.processNode(syntaxList, tokens);
        tokens.sort((a, b) => a.position - b.position);
        // Skip whitespace tokens for more compact encoding
        // TypeScript syntax allows us to infer where spaces should go during reconstruction
        return tokens;
    }
    processNode(node, tokens) {
        const kind = node.getKind();
        const text = node.getText();
        const start = node.getStart();
        // Handle specific node types
        if (this.isTargetNode(kind)) {
            const token = this.createToken(node, text, start);
            if (token) {
                tokens.push(token);
            }
        }
        // Process children
        node.getChildren().forEach(child => {
            this.processNode(child, tokens);
        });
    }
    isTargetNode(kind) {
        return this.isKeyword(kind) ||
            kind === SyntaxKind.Identifier ||
            kind === SyntaxKind.StringLiteral ||
            kind === SyntaxKind.NumericLiteral ||
            this.isSymbolKind(kind);
    }
    isSymbolKind(kind) {
        return [
            // Basic punctuation
            SyntaxKind.ColonToken,
            SyntaxKind.SemicolonToken,
            SyntaxKind.CommaToken,
            SyntaxKind.DotToken,
            // Parentheses and brackets
            SyntaxKind.OpenParenToken,
            SyntaxKind.CloseParenToken,
            SyntaxKind.OpenBracketToken,
            SyntaxKind.CloseBracketToken,
            SyntaxKind.OpenBraceToken,
            SyntaxKind.CloseBraceToken,
            // Arithmetic operators
            SyntaxKind.PlusToken,
            SyntaxKind.MinusToken,
            SyntaxKind.AsteriskToken,
            SyntaxKind.SlashToken,
            SyntaxKind.PercentToken,
            SyntaxKind.AsteriskAsteriskToken, // **
            // Assignment operators
            SyntaxKind.EqualsToken,
            SyntaxKind.PlusEqualsToken,
            SyntaxKind.MinusEqualsToken,
            SyntaxKind.AsteriskEqualsToken,
            SyntaxKind.SlashEqualsToken,
            SyntaxKind.PercentEqualsToken,
            SyntaxKind.AsteriskAsteriskEqualsToken,
            // Comparison operators
            SyntaxKind.EqualsEqualsToken,
            SyntaxKind.EqualsEqualsEqualsToken,
            SyntaxKind.ExclamationEqualsToken,
            SyntaxKind.ExclamationEqualsEqualsToken,
            SyntaxKind.LessThanToken,
            SyntaxKind.GreaterThanToken,
            SyntaxKind.LessThanEqualsToken,
            SyntaxKind.GreaterThanEqualsToken,
            // Logical operators
            SyntaxKind.AmpersandAmpersandToken,
            SyntaxKind.BarBarToken,
            SyntaxKind.ExclamationToken,
            // Bitwise operators
            SyntaxKind.AmpersandToken,
            SyntaxKind.BarToken,
            SyntaxKind.CaretToken,
            SyntaxKind.TildeToken,
            SyntaxKind.LessThanLessThanToken,
            SyntaxKind.GreaterThanGreaterThanToken,
            SyntaxKind.GreaterThanGreaterThanGreaterThanToken,
            // Bitwise assignment
            SyntaxKind.AmpersandEqualsToken,
            SyntaxKind.BarEqualsToken,
            SyntaxKind.CaretEqualsToken,
            SyntaxKind.LessThanLessThanEqualsToken,
            SyntaxKind.GreaterThanGreaterThanEqualsToken,
            SyntaxKind.GreaterThanGreaterThanGreaterThanEqualsToken,
            // Increment/Decrement
            SyntaxKind.PlusPlusToken,
            SyntaxKind.MinusMinusToken,
            // Other operators
            SyntaxKind.QuestionToken,
            SyntaxKind.QuestionQuestionToken,
            SyntaxKind.QuestionDotToken,
            SyntaxKind.EqualsGreaterThanToken, // =>
            SyntaxKind.DotDotDotToken, // ...
            // Template literals
            SyntaxKind.BacktickToken,
            SyntaxKind.TemplateHead,
            SyntaxKind.TemplateMiddle,
            SyntaxKind.TemplateTail
        ].includes(kind);
    }
    createToken(node, text, position) {
        const kind = node.getKind();
        if (this.isKeyword(kind)) {
            return { type: TokenType.KEYWORD, value: text, position };
        }
        if (kind === SyntaxKind.Identifier) {
            return { type: TokenType.VARIABLE, value: text, position };
        }
        if (kind === SyntaxKind.StringLiteral) {
            const stringValue = text.slice(1, -1); // Remove quotes
            // Check if this is JSON data
            if (this.isJSONString(stringValue)) {
                return { type: TokenType.JSON, value: stringValue, position };
            }
            // Check if this is metadata (only when filesystem mode is enabled)
            if (this.shouldDetectMetadata() && this.isMetadataString(stringValue)) {
                return { type: TokenType.METADATA, value: stringValue, position };
            }
            return { type: TokenType.STRING, value: stringValue, position };
        }
        if (kind === SyntaxKind.NumericLiteral) {
            return { type: TokenType.NUMBER, value: text, position };
        }
        if (this.isSymbolKind(kind)) {
            return { type: TokenType.SYMBOL, value: text, position };
        }
        return null;
    }
    isKeyword(kind) {
        return [
            // Variable declarations
            SyntaxKind.LetKeyword,
            SyntaxKind.ConstKeyword,
            SyntaxKind.VarKeyword,
            // Types
            SyntaxKind.StringKeyword,
            SyntaxKind.NumberKeyword,
            SyntaxKind.BooleanKeyword,
            SyntaxKind.ObjectKeyword,
            SyntaxKind.UndefinedKeyword,
            SyntaxKind.NullKeyword,
            SyntaxKind.VoidKeyword,
            SyntaxKind.AnyKeyword,
            SyntaxKind.UnknownKeyword,
            SyntaxKind.NeverKeyword,
            SyntaxKind.BigIntKeyword,
            SyntaxKind.SymbolKeyword,
            // Control flow
            SyntaxKind.IfKeyword,
            SyntaxKind.ElseKeyword,
            SyntaxKind.SwitchKeyword,
            SyntaxKind.CaseKeyword,
            SyntaxKind.DefaultKeyword,
            SyntaxKind.BreakKeyword,
            SyntaxKind.ContinueKeyword,
            SyntaxKind.ReturnKeyword,
            // Loops
            SyntaxKind.ForKeyword,
            SyntaxKind.WhileKeyword,
            SyntaxKind.DoKeyword,
            SyntaxKind.InKeyword,
            SyntaxKind.OfKeyword,
            // Functions
            SyntaxKind.FunctionKeyword,
            SyntaxKind.AsyncKeyword,
            SyntaxKind.AwaitKeyword,
            SyntaxKind.YieldKeyword,
            SyntaxKind.ConstructorKeyword,
            // Classes and objects
            SyntaxKind.ClassKeyword,
            SyntaxKind.ExtendsKeyword,
            SyntaxKind.ImplementsKeyword,
            SyntaxKind.InterfaceKeyword,
            SyntaxKind.TypeKeyword,
            SyntaxKind.EnumKeyword,
            SyntaxKind.NamespaceKeyword,
            SyntaxKind.ModuleKeyword,
            // Access modifiers
            SyntaxKind.PublicKeyword,
            SyntaxKind.PrivateKeyword,
            SyntaxKind.ProtectedKeyword,
            SyntaxKind.ReadonlyKeyword,
            SyntaxKind.StaticKeyword,
            SyntaxKind.AbstractKeyword,
            // Other keywords
            SyntaxKind.NewKeyword,
            SyntaxKind.ThisKeyword,
            SyntaxKind.SuperKeyword,
            SyntaxKind.InstanceOfKeyword,
            SyntaxKind.TypeOfKeyword,
            SyntaxKind.DeleteKeyword,
            SyntaxKind.WithKeyword,
            SyntaxKind.TryKeyword,
            SyntaxKind.CatchKeyword,
            SyntaxKind.FinallyKeyword,
            SyntaxKind.ThrowKeyword,
            // Literals
            SyntaxKind.TrueKeyword,
            SyntaxKind.FalseKeyword,
            // Import/Export
            SyntaxKind.ImportKeyword,
            SyntaxKind.ExportKeyword,
            SyntaxKind.FromKeyword,
            SyntaxKind.AsKeyword
        ].includes(kind);
    }
    isSymbol(text) {
        return [
            ':', '=', ';', '.', '(', ')', ',', '{', '}', '[', ']',
            '+', '-', '*', '/', '%', '!', '?', '<', '>', '&', '|'
        ].includes(text);
    }
    addWhitespaceTokens(tokens, code) {
        const result = [];
        let lastPosition = 0;
        for (const token of tokens) {
            if (token.position > lastPosition) {
                const whitespace = code.substring(lastPosition, token.position);
                if (whitespace.trim() === '' && whitespace.length > 0) {
                    result.push({
                        type: TokenType.WHITESPACE,
                        value: whitespace,
                        position: lastPosition
                    });
                }
            }
            result.push(token);
            lastPosition = token.position + token.value.length;
        }
        if (lastPosition < code.length) {
            const whitespace = code.substring(lastPosition);
            if (whitespace.trim() === '' && whitespace.length > 0) {
                result.push({
                    type: TokenType.WHITESPACE,
                    value: whitespace,
                    position: lastPosition
                });
            }
        }
        return result.sort((a, b) => a.position - b.position);
    }
    /**
     * Detect if a string contains JSON data
     */
    isJSONString(str) {
        // Basic heuristics for JSON detection
        if (str.length < 2)
            return false;
        const trimmed = str.trim();
        // Must start and end with JSON delimiters
        if (!((trimmed.startsWith('{') && trimmed.endsWith('}')) ||
            (trimmed.startsWith('[') && trimmed.endsWith(']')))) {
            return false;
        }
        // Try to parse as JSON
        try {
            const parsed = JSON.parse(trimmed);
            // Must be object or array (not primitive)
            if (typeof parsed !== 'object' || parsed === null) {
                return false;
            }
            // Additional heuristics for confidence
            if (Array.isArray(parsed)) {
                return parsed.length > 0; // Non-empty arrays
            }
            else {
                // Objects with common JSON keys
                const keys = Object.keys(parsed);
                const commonKeys = ['id', 'name', 'type', 'data', 'status', 'value', 'config', 'message'];
                const hasCommonKeys = keys.some(key => commonKeys.includes(key));
                return keys.length > 0 && (hasCommonKeys || keys.length > 2);
            }
        }
        catch {
            return false;
        }
    }
    /**
     * Detect if a string contains metadata
     */
    isMetadataString(str) {
        // Import metadata detection logic
        try {
            // Use the metadata encoder's detection logic
            const { MetadataEncoder } = require('../encoding/metadata-encoder.js');
            return MetadataEncoder.isMetadataString(str);
        }
        catch {
            // Fallback detection
            if (str.length < 10)
                return false;
            try {
                const parsed = JSON.parse(str);
                if (typeof parsed === 'object' && parsed !== null) {
                    const keys = Object.keys(parsed);
                    const metadataKeys = ['name', 'path', 'version', 'created', 'modified', 'author', 'description', 'id', 'uuid', 'hash'];
                    return keys.some(key => metadataKeys.includes(key.toLowerCase())) && keys.length >= 2;
                }
            }
            catch {
                // Not JSON - check for other metadata patterns
                return str.includes('name:') || str.includes('path:') || str.includes('version:');
            }
            return false;
        }
    }
    /**
     * Check if metadata detection should be enabled
     * Only enable when filesystem encoding mode is active
     */
    shouldDetectMetadata() {
        // For now, metadata detection is disabled until full FILE_ID integration
        // TODO: Enable based on CLI flags or context indicating filesystem encoding mode
        return false;
    }
}
//# sourceMappingURL=tokenizer.js.map