import { Project, Node, ScriptTarget } from 'ts-morph';
/**
 * TypeScript identifier compression for reducing DNA sequence length
 *
 * Compresses variable names, function names, and property names while preserving:
 * - Type information
 * - Exported identifiers (optional)
 * - Scope correctness
 * - Semantic meaning
 */
export class TypeScriptIdentifierCompressor {
    static SHORT_NAMES = TypeScriptIdentifierCompressor.generateShortNames();
    /**
     * Compress TypeScript code by shortening identifiers
     */
    static compressIdentifiers(typeScriptCode, options = {}) {
        const project = new Project({
            useInMemoryFileSystem: true,
            compilerOptions: {
                target: ScriptTarget.ES2020,
                allowJs: true
            }
        });
        const sourceFile = project.createSourceFile('temp.ts', typeScriptCode);
        // Collect all identifiers that can be compressed
        const identifierMap = this.collectIdentifiers(sourceFile, options);
        // Generate compressed names
        const symbolTable = this.generateSymbolTable(identifierMap, options);
        // Apply renaming to the AST
        this.applyRenaming(sourceFile, symbolTable);
        // Get the transformed code
        const compressedCode = sourceFile.getFullText();
        return {
            compressedCode,
            symbolTable
        };
    }
    /**
     * Decompress TypeScript code by restoring original identifiers
     */
    static decompressIdentifiers(compressedCode, symbolTable) {
        let decompressed = compressedCode;
        // Replace compressed identifiers with original names
        for (const [compressed, original] of Object.entries(symbolTable.identifiers)) {
            // Use word boundaries to avoid partial replacements
            const regex = new RegExp(`\\b${this.escapeRegex(compressed)}\\b`, 'g');
            decompressed = decompressed.replace(regex, original);
        }
        return decompressed;
    }
    /**
     * Collect all identifiers that can be safely compressed
     */
    static collectIdentifiers(sourceFile, options) {
        const identifiers = new Map();
        const minLength = options.minIdentifierLength || 4; // Only compress names >= 4 chars
        // Find all identifier nodes
        sourceFile.forEachDescendant((node) => {
            if (Node.isIdentifier(node)) {
                const name = node.getText();
                // Skip if too short or should be preserved
                if (name.length < minLength || this.shouldPreserve(name, node, options)) {
                    return;
                }
                // Collect information about this identifier
                if (!identifiers.has(name)) {
                    identifiers.set(name, {
                        originalName: name,
                        occurrences: [],
                        isExported: this.isExported(node),
                        isTypeAnnotation: this.isTypeAnnotation(node),
                        scope: this.getScope(node)
                    });
                }
                identifiers.get(name).occurrences.push(node);
            }
        });
        return identifiers;
    }
    /**
     * Generate symbol table with compressed names
     */
    static generateSymbolTable(identifierMap, options) {
        const identifiers = {};
        const preservedNames = [];
        let nameIndex = 0;
        // Sort by frequency (most used gets shortest names)
        const sortedIdentifiers = Array.from(identifierMap.entries())
            .sort(([, a], [, b]) => b.occurrences.length - a.occurrences.length);
        for (const [originalName, info] of sortedIdentifiers) {
            if (this.shouldPreserve(originalName, info.occurrences[0], options)) {
                preservedNames.push(originalName);
            }
            else {
                const shortName = this.SHORT_NAMES[nameIndex++];
                if (shortName) {
                    identifiers[shortName] = originalName;
                }
            }
        }
        const totalIdentifiers = identifierMap.size;
        const compressedIdentifiers = Object.keys(identifiers).length;
        const spaceSaved = Array.from(identifierMap.entries())
            .reduce((saved, [original, info]) => {
            const compressed = Object.keys(identifiers).find(k => identifiers[k] === original);
            if (compressed) {
                return saved + (original.length - compressed.length) * info.occurrences.length;
            }
            return saved;
        }, 0);
        return {
            version: '1.0.0',
            identifiers,
            preservedNames,
            compressionStats: {
                totalIdentifiers,
                compressedIdentifiers,
                spaceSaved
            }
        };
    }
    /**
     * Apply identifier renaming to the AST
     */
    static applyRenaming(sourceFile, symbolTable) {
        const reverseMap = new Map();
        for (const [compressed, original] of Object.entries(symbolTable.identifiers)) {
            reverseMap.set(original, compressed);
        }
        // Rename all identifiers in the source file
        sourceFile.forEachDescendant((node) => {
            if (Node.isIdentifier(node)) {
                const name = node.getText();
                const newName = reverseMap.get(name);
                if (newName) {
                    node.replaceWithText(newName);
                }
            }
        });
    }
    /**
     * Check if an identifier should be preserved (not compressed)
     */
    static shouldPreserve(name, node, options) {
        // Always preserve built-in JavaScript/TypeScript identifiers AND their properties
        const builtIns = new Set([
            // Core JavaScript objects
            'console', 'log', 'JSON', 'parse', 'stringify', 'Object', 'Array', 'String',
            'Number', 'Boolean', 'Date', 'Error', 'Promise', 'Set', 'Map', 'Math',
            'undefined', 'null', 'true', 'false', 'this', 'super', 'constructor', 'prototype',
            // Critical JavaScript properties and methods (DO NOT COMPRESS!)
            'length', 'push', 'pop', 'shift', 'unshift', 'slice', 'splice', 'join',
            'indexOf', 'includes', 'forEach', 'map', 'filter', 'reduce', 'find',
            'name', 'value', 'type', 'id', 'className', 'innerHTML', 'textContent',
            'addEventListener', 'removeEventListener', 'getAttribute', 'setAttribute',
            'createElement', 'getElementById', 'querySelector', 'querySelectorAll',
            // Function properties that break if compressed
            'call', 'apply', 'bind', 'arguments', 'caller',
            // Object properties
            'hasOwnProperty', 'isPrototypeOf', 'propertyIsEnumerable', 'valueOf', 'toString',
            // Array methods that are critical
            'concat', 'reverse', 'sort', 'every', 'some', 'fill', 'copyWithin',
            // String methods
            'charAt', 'charCodeAt', 'substring', 'substr', 'toLowerCase', 'toUpperCase',
            'trim', 'replace', 'split', 'match', 'search', 'startsWith', 'endsWith',
            // Number methods
            'toFixed', 'toPrecision', 'toExponential', 'parseInt', 'parseFloat',
            // Common DOM/API properties
            'document', 'window', 'location', 'history', 'navigator', 'screen',
            'localStorage', 'sessionStorage', 'fetch', 'XMLHttpRequest',
            // Object static methods (CRITICAL!)
            'keys', 'values', 'entries', 'assign', 'create', 'freeze', 'seal',
            // Math methods (CRITICAL!)
            'max', 'min', 'floor', 'ceil', 'round', 'abs', 'sqrt', 'pow', 'random',
            // Date methods (CRITICAL!)
            'getTime', 'getFullYear', 'getMonth', 'getDate', 'getHours', 'getMinutes'
        ]);
        if (builtIns.has(name)) {
            return true;
        }
        // Preserve method calls on built-in objects (CRITICAL!)
        if (this.isBuiltInMethodCall(name, node)) {
            return true;
        }
        // Preserve ALL property access to avoid breaking object structures
        if (this.isPropertyAccess(name, node)) {
            return true;
        }
        // Preserve exported names if requested
        if (options.preserveExportNames && this.isExported(node)) {
            return true;
        }
        // Preserve type names if requested  
        if (options.preserveTypeNames && this.isTypeAnnotation(node)) {
            return true;
        }
        // Preserve very short names (already optimized)
        if (name.length <= (options.minIdentifierLength || 4)) {
            return true;
        }
        return false;
    }
    /**
     * Check if identifier is exported
     */
    static isExported(node) {
        const parent = node.getParent();
        if (!parent)
            return false;
        // Check if this identifier is part of an export declaration
        let current = parent;
        while (current) {
            if (Node.isExportDeclaration(current) ||
                Node.isExportAssignment(current) ||
                (Node.isFunctionDeclaration(current) && current.hasExportKeyword()) ||
                (Node.isVariableStatement(current) && current.hasExportKeyword()) ||
                (Node.isClassDeclaration(current) && current.hasExportKeyword())) {
                return true;
            }
            current = current.getParent();
        }
        return false;
    }
    /**
     * Check if identifier is in a type annotation context
     */
    static isTypeAnnotation(node) {
        const parent = node.getParent();
        if (!parent)
            return false;
        return Node.isTypeReference(parent) ||
            Node.isTypeNode(parent) ||
            Node.isInterfaceDeclaration(parent) ||
            Node.isTypeAliasDeclaration(parent);
    }
    /**
     * Check if identifier is a method call on a built-in object
     */
    static isBuiltInMethodCall(name, node) {
        const parent = node.getParent();
        if (!parent)
            return false;
        // Check if this is a property access (obj.method)
        if (Node.isPropertyAccessExpression(parent)) {
            const objectName = parent.getExpression().getText();
            // Built-in objects whose methods should never be compressed
            const builtInObjects = [
                'Object', 'Array', 'String', 'Number', 'Boolean', 'Date', 'Math',
                'JSON', 'console', 'Error', 'Promise', 'Set', 'Map', 'RegExp'
            ];
            if (builtInObjects.includes(objectName)) {
                return true; // This is a method on a built-in object
            }
            // Also check if the object itself might be an array/string/etc.
            // These are harder to detect statically, but we can preserve common patterns
            const commonMethodNames = [
                'length', 'push', 'pop', 'shift', 'unshift', 'slice', 'splice', 'join',
                'map', 'filter', 'reduce', 'forEach', 'find', 'findIndex', 'includes',
                'indexOf', 'lastIndexOf', 'reverse', 'sort', 'concat',
                'charAt', 'charCodeAt', 'substring', 'substr', 'toLowerCase', 'toUpperCase',
                'trim', 'replace', 'split', 'match', 'search', 'startsWith', 'endsWith',
                'toString', 'valueOf', 'hasOwnProperty', 'keys', 'values', 'entries'
            ];
            if (commonMethodNames.includes(name)) {
                return true; // This looks like a built-in method call
            }
        }
        return false;
    }
    /**
     * Check if identifier is being used as a property access
     */
    static isPropertyAccess(name, node) {
        const parent = node.getParent();
        if (!parent)
            return false;
        // Check if this identifier is the property name in a property access expression
        if (Node.isPropertyAccessExpression(parent)) {
            const propertyName = parent.getName();
            if (propertyName === name) {
                return true; // This is obj.propertyName - preserve the property name
            }
        }
        // Check if this is being used in an object literal as a property
        if (Node.isPropertyAssignment(parent)) {
            return true; // This is {propertyName: value} - preserve property names
        }
        return false;
    }
    /**
     * Get scope information for identifier
     */
    static getScope(node) {
        let current = node.getParent();
        const scopes = [];
        while (current) {
            if (Node.isFunctionDeclaration(current) && current.getName()) {
                scopes.unshift(`function:${current.getName()}`);
            }
            else if (Node.isClassDeclaration(current) && current.getName()) {
                scopes.unshift(`class:${current.getName()}`);
            }
            else if (Node.isBlock(current)) {
                scopes.unshift('block');
            }
            current = current.getParent();
        }
        return scopes.join('/') || 'global';
    }
    /**
     * Generate short identifier names: a, b, c, ..., z, aa, ab, ...
     */
    static generateShortNames() {
        const names = [];
        // Single letters: a-z (26 names)
        for (let i = 0; i < 26; i++) {
            names.push(String.fromCharCode(97 + i)); // a-z
        }
        // Two letters: aa-zz (676 names)
        for (let i = 0; i < 26; i++) {
            for (let j = 0; j < 26; j++) {
                names.push(String.fromCharCode(97 + i) + String.fromCharCode(97 + j));
            }
        }
        // Three letters if needed: aaa-zzz (17576 names)
        for (let i = 0; i < 26; i++) {
            for (let j = 0; j < 26; j++) {
                for (let k = 0; k < 26; k++) {
                    names.push(String.fromCharCode(97 + i) +
                        String.fromCharCode(97 + j) +
                        String.fromCharCode(97 + k));
                }
            }
        }
        return names;
    }
    /**
     * Escape special regex characters
     */
    static escapeRegex(str) {
        return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }
    /**
     * Estimate compression savings
     */
    static estimateCompression(typeScriptCode, options = {}) {
        const project = new Project({ useInMemoryFileSystem: true });
        const sourceFile = project.createSourceFile('temp.ts', typeScriptCode);
        const identifiers = this.collectIdentifiers(sourceFile, options);
        const compressibleIdentifiers = Array.from(identifiers.entries())
            .filter(([name, info]) => !this.shouldPreserve(name, info.occurrences[0], options));
        const totalSavings = compressibleIdentifiers.reduce((saved, [original, info], index) => {
            const shortName = this.SHORT_NAMES[index];
            if (shortName && shortName.length < original.length) {
                return saved + (original.length - shortName.length) * info.occurrences.length;
            }
            return saved;
        }, 0);
        const averageLength = identifiers.size > 0
            ? Array.from(identifiers.keys()).reduce((sum, name) => sum + name.length, 0) / identifiers.size
            : 0;
        return {
            originalLength: typeScriptCode.length,
            estimatedCompressedLength: typeScriptCode.length - totalSavings,
            estimatedSavings: totalSavings,
            identifierStats: {
                total: identifiers.size,
                compressible: compressibleIdentifiers.length,
                averageLength
            }
        };
    }
}
//# sourceMappingURL=identifier-compressor.js.map