import { ValidationResult } from '../types/index.js';
export declare class DNAValidator {
    validateSequence(sequence: string): ValidationResult;
    fixHomopolymers(sequence: string): string;
    private getAlternatives;
    adjustGCContent(sequence: string, targetGC?: number): string;
    ensureU32Alignment(sequence: string): string;
}
//# sourceMappingURL=validator.d.ts.map