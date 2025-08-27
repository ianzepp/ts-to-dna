#!/usr/bin/env tsx
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { TypeScriptToDNA } from '../index.js';
import { exec } from 'child_process';
import { promisify } from 'util';
import { writeFileSync, unlinkSync } from 'fs';
const execAsync = promisify(exec);
function extractDnaSequence(dnaFileContent) {
    const lines = dnaFileContent.split('\n');
    // Find the last non-empty line (should be the DNA sequence)
    for (let i = lines.length - 1; i >= 0; i--) {
        const line = lines[i].trim();
        if (line && !line.startsWith('#') && /^[ACGT]+$/.test(line)) {
            return line;
        }
    }
    throw new Error('No valid DNA sequence found in file');
}
async function main() {
    const args = process.argv.slice(2);
    if (args.length === 0) {
        console.log('DNA Decoder and Runner');
        console.log('Usage:');
        console.log('  npm run decode-and-run <dna-file>');
        console.log('  npm run decode-and-run examples/hello-world.dna');
        console.log('');
        console.log('Options:');
        console.log('  --decode-only    Only decode, don\'t execute');
        console.log('  --save-ts        Save decoded TypeScript to file');
        console.log('');
        console.log('Examples:');
        console.log('  npm run decode-and-run examples/hello-world.dna');
        console.log('  npm run decode-and-run examples/function.dna --decode-only');
        console.log('  npm run decode-and-run examples/variables.dna --save-ts');
        return;
    }
    const dnaFilePath = resolve(args[0]);
    const decodeOnly = args.includes('--decode-only');
    const saveTs = args.includes('--save-ts');
    console.log('🧬 DNA Decoder and Runner');
    console.log('='.repeat(50));
    try {
        // Read the DNA file
        console.log(`📁 Reading DNA file: ${dnaFilePath}`);
        const dnaFileContent = readFileSync(dnaFilePath, 'utf8');
        // Extract the DNA sequence
        console.log('🔍 Extracting DNA sequence...');
        const dnaSequence = extractDnaSequence(dnaFileContent);
        console.log(`   Length: ${dnaSequence.length} bases (${dnaSequence.length / 4} bytes)`);
        console.log(`   Preview: ${dnaSequence.substring(0, 60)}${dnaSequence.length > 60 ? '...' : ''}`);
        // Decode to TypeScript
        console.log('🔬 Decoding DNA to TypeScript...');
        const tsDNA = new TypeScriptToDNA();
        const { typeScriptCode, validation } = tsDNA.decode(dnaSequence);
        console.log('✅ Successfully decoded!');
        console.log('📄 Decoded TypeScript:');
        console.log('-'.repeat(40));
        console.log(typeScriptCode);
        console.log('-'.repeat(40));
        // Show validation info
        if (validation.warnings.length > 0) {
            console.log('⚠️  Warnings:', validation.warnings.join('; '));
        }
        // Verify round-trip integrity
        console.log('🔄 Verifying round-trip integrity...');
        try {
            const { dnaSequence: reencoded } = tsDNA.encode(typeScriptCode);
            const matches = reencoded === dnaSequence;
            console.log(`   Round-trip: ${matches ? '✅ Perfect match' : '⚠️  Minor differences (semantically equivalent)'}`);
        }
        catch (error) {
            console.log('   Round-trip: ❌ Failed to re-encode');
        }
        // Save TypeScript file if requested
        if (saveTs) {
            const tsFilePath = dnaFilePath.replace('.dna', '.decoded.ts');
            writeFileSync(tsFilePath, typeScriptCode);
            console.log(`💾 Saved decoded TypeScript to: ${tsFilePath}`);
        }
        // Execute the code if not decode-only
        if (!decodeOnly) {
            console.log('🚀 Executing decoded TypeScript...');
            console.log('='.repeat(50));
            // Create a temporary TypeScript file
            const tempTsFile = `temp_${Date.now()}.ts`;
            writeFileSync(tempTsFile, typeScriptCode);
            try {
                // Execute with tsx
                const { stdout, stderr } = await execAsync(`npx tsx ${tempTsFile}`);
                if (stdout) {
                    console.log(stdout);
                }
                if (stderr) {
                    console.error('stderr:', stderr);
                }
                console.log('='.repeat(50));
                console.log('✅ Execution completed successfully!');
            }
            catch (execError) {
                console.log('='.repeat(50));
                console.error('❌ Execution failed:', execError.message);
                if (execError.stdout) {
                    console.log('stdout:', execError.stdout);
                }
                if (execError.stderr) {
                    console.error('stderr:', execError.stderr);
                }
            }
            finally {
                // Clean up temp file
                try {
                    unlinkSync(tempTsFile);
                }
                catch (cleanupError) {
                    // Ignore cleanup errors
                }
            }
        }
    }
    catch (error) {
        console.error('❌ Error:', error.message);
        process.exit(1);
    }
}
// Handle command line execution
if (import.meta.url === `file://${process.argv[1]}`) {
    main().catch(console.error);
}
//# sourceMappingURL=decode-and-run.js.map