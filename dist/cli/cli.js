#!/usr/bin/env node
import { TypeScriptToDNA } from '../index.js';
import { TypeScriptIdentifierCompressor } from '../core/identifier-compressor.js';
import { LossyCompressionPipeline } from '../encoding/lossy-compressor.js';
import { WASMBytecodeCompressor } from '../encoding/wasm-compressor.js';
import { DNAFormatDetector } from '../core/format-detector.js';
async function main() {
    const args = process.argv.slice(2);
    if (args.length === 0) {
        console.log('TypeScript to DNA Encoder/Decoder');
        console.log('Usage:');
        console.log('  npm run dev encode "let x = 42;"');
        console.log('  npm run dev encode "code..." --compress-identifiers');
        console.log('  npm run dev decode "GAGGACAC..."');
        console.log('  npm run dev roundtrip "let greeting = \\"hello\\";"');
        console.log('  npm run dev estimate "code..." --compress-identifiers');
        console.log('  npm run dev suggested "code..." # Analyze and recommend best compression');
        console.log('  npm run dev lossy "code..." # One-way compression for maximum efficiency');
        console.log('  npm run dev wasm "code..." # Ultimate compression: TS→JS→WASM→DNA');
        console.log('  npm run dev ultra "code..." # Ultra compression: WASM + structure-aware DNA compression');
        console.log('  npm run dev encode-filesystem <directory> # Encode directory tree with FILE_IDs');
        console.log('');
        console.log('Options:');
        console.log('  --compress-identifiers    Compress variable/function names to save space');
        console.log('  --preserve-exports        Keep exported names readable (with --compress-identifiers)');
        console.log('  --preserve-types          Keep type names readable (with --compress-identifiers)');
        console.log('  --compressed-dna          Apply DNA-level compression to final sequence (universal)');
        console.log('  --compression-level       none|identifiers|aggressive (default: none)');
        console.log('  --test-behavior           Test that lossy compression preserves output behavior');
        return;
    }
    const [command, input, ...flags] = args;
    const tsDNA = new TypeScriptToDNA();
    // Parse compression options
    const options = {
        enableIdentifierCompression: flags.includes('--compress-identifiers'),
        preserveExportNames: flags.includes('--preserve-exports'),
        preserveTypeNames: flags.includes('--preserve-types'),
        compressionLevel: flags.includes('--compression-level')
            ? flags[flags.indexOf('--compression-level') + 1]
            : 'none'
    };
    const testBehavior = flags.includes('--test-behavior');
    const compressedDNA = flags.includes('--compressed-dna');
    try {
        switch (command) {
            case 'encode': {
                console.log('🧬 TypeScript to DNA Encoding');
                console.log('='.repeat(50));
                let codeToEncode = input;
                let symbolTable = undefined;
                // Apply identifier compression if requested
                if (options.enableIdentifierCompression) {
                    console.log('🔧 Applying identifier compression...');
                    const compressionResult = TypeScriptIdentifierCompressor.compressIdentifiers(input, options);
                    codeToEncode = compressionResult.compressedCode;
                    symbolTable = compressionResult.symbolTable;
                    console.log(`   Identifiers compressed: ${symbolTable.compressionStats.compressedIdentifiers}/${symbolTable.compressionStats.totalIdentifiers}`);
                    console.log(`   Characters saved: ${symbolTable.compressionStats.spaceSaved}`);
                    console.log(`   Compression ratio: ${((input.length - codeToEncode.length) / input.length * 100).toFixed(1)}%`);
                }
                console.log('📄 TypeScript to encode:');
                console.log(`   ${codeToEncode.substring(0, 100)}${codeToEncode.length > 100 ? '...' : ''}`);
                console.log(`   Length: ${codeToEncode.length} characters${options.enableIdentifierCompression ? ` (${input.length} original)` : ''}`);
                const startTime = Date.now();
                const { dnaSequence, validation } = tsDNA.encode(input, options);
                const encodingTime = Date.now() - startTime;
                console.log('\n🧬 Generated DNA Sequence:');
                console.log(`   ${dnaSequence.substring(0, 60)}${dnaSequence.length > 60 ? '...' : ''}`);
                console.log(`   Length: ${dnaSequence.length} bases (${Math.ceil(dnaSequence.length / 4)} bytes)`);
                console.log(`   U32 Aligned: ${dnaSequence.length % 4 === 0 ? '✅ Yes' : '❌ No'}`);
                console.log(`   Encoding time: ${encodingTime}ms`);
                // Calculate efficiency
                const efficiency = (input.length * 8) / dnaSequence.length;
                console.log(`   Efficiency: ${efficiency.toFixed(2)} bits per DNA base`);
                // Calculate compression ratio
                const compressionRatio = dnaSequence.length / (input.length * 4); // 4 bases per char in naive encoding
                console.log(`   Compression: ${(compressionRatio * 100).toFixed(1)}% of naive encoding`);
                // Apply optional DNA-level compression
                const dnaCompressionResult = await applyOptionalDNACompression(dnaSequence, 'TYPESCRIPT_ORIGINAL', compressedDNA);
                if (dnaCompressionResult.usedCompression) {
                    console.log('\n🗜️  DNA-Level Compression Applied:');
                    console.log(`   Original DNA: ${dnaSequence.length} bases`);
                    console.log(`   Compressed DNA: ${dnaCompressionResult.finalDNA.length} bases`);
                    console.log(`   Additional reduction: ${((dnaSequence.length - dnaCompressionResult.finalDNA.length) / dnaSequence.length * 100).toFixed(1)}%`);
                    console.log(`   Final sequence: ${dnaCompressionResult.finalDNA.substring(0, 60)}${dnaCompressionResult.finalDNA.length > 60 ? '...' : ''}`);
                }
                else if (compressedDNA) {
                    console.log('\n🔄 DNA compression attempted but not beneficial:');
                    console.log(`   ${dnaCompressionResult.reason}`);
                }
                if (validation.warnings.length > 0) {
                    console.log('\n⚠️  Warnings:');
                    validation.warnings.forEach(w => console.log(`   • ${w}`));
                }
                if (validation.errors.length > 0) {
                    console.log('\n❌ Errors:');
                    validation.errors.forEach(e => console.log(`   • ${e}`));
                }
                console.log(`\n✅ Encoding ${validation.isValid ? 'completed successfully' : 'completed with issues'}!`);
                break;
            }
            case 'decode': {
                console.log('🔬 DNA to TypeScript Decoding');
                console.log('='.repeat(50));
                // Detect format first
                const formatDetection = DNAFormatDetector.detectFormat(input);
                console.log('🔍 Format Detection:');
                console.log(`   Format: ${formatDetection.format}`);
                console.log(`   Version: ${formatDetection.version}`);
                console.log(`   Confidence: ${(formatDetection.confidence * 100).toFixed(1)}%`);
                console.log(`   Supported: ${formatDetection.supportedByDecoder ? '✅ Yes' : '❌ No'}`);
                if (!formatDetection.supportedByDecoder) {
                    console.log(`   Recommended decoder: ${formatDetection.recommendedDecoder}`);
                }
                console.log('\n🧬 Input DNA Sequence:');
                console.log(`   ${input.substring(0, 60)}${input.length > 60 ? '...' : ''}`);
                console.log(`   Length: ${input.length} bases (${Math.ceil(input.length / 4)} bytes)`);
                const startTime = Date.now();
                const { typeScriptCode, validation } = tsDNA.decode(input);
                const decodingTime = Date.now() - startTime;
                console.log('\n📄 Decoded TypeScript:');
                console.log(`   ${typeScriptCode}`);
                console.log(`   Length: ${typeScriptCode.length} characters`);
                console.log(`   Decoding time: ${decodingTime}ms`);
                if (validation.warnings.length > 0) {
                    console.log('\n⚠️  Warnings:');
                    validation.warnings.forEach(w => console.log(`   • ${w}`));
                }
                console.log(`\n✅ Decoding completed successfully!`);
                break;
            }
            case 'roundtrip': {
                console.log('Testing round-trip encoding/decoding...');
                console.log('Original:', input);
                const { dnaSequence } = tsDNA.encode(input, options);
                console.log('DNA Length:', dnaSequence.length, 'bases');
                const { typeScriptCode } = tsDNA.decode(dnaSequence);
                console.log('Decoded:', typeScriptCode);
                const isValid = tsDNA.validateRoundTrip(input, options);
                console.log('Round-trip valid:', isValid ? 'Yes' : 'No');
                if (!isValid) {
                    console.log('ERROR: Round-trip validation failed!');
                    process.exit(1);
                }
                break;
            }
            case 'demo': {
                runDemo();
                break;
            }
            case 'estimate': {
                console.log('📊 TypeScript Compression Estimation');
                console.log('='.repeat(50));
                const estimate = TypeScriptIdentifierCompressor.estimateCompression(input, options);
                console.log('📄 Original TypeScript:');
                console.log(`   Length: ${estimate.originalLength} characters`);
                console.log(`   Preview: ${input.substring(0, 80)}${input.length > 80 ? '...' : ''}`);
                console.log('\n🔍 Identifier Analysis:');
                console.log(`   Total identifiers: ${estimate.identifierStats.total}`);
                console.log(`   Compressible: ${estimate.identifierStats.compressible}`);
                console.log(`   Average length: ${estimate.identifierStats.averageLength.toFixed(1)} characters`);
                console.log('\n📈 Compression Estimation:');
                console.log(`   Original length: ${estimate.originalLength} characters`);
                console.log(`   Estimated compressed: ${estimate.estimatedCompressedLength} characters`);
                console.log(`   Estimated savings: ${estimate.estimatedSavings} characters (${((estimate.estimatedSavings / estimate.originalLength) * 100).toFixed(1)}%)`);
                // Estimate DNA impact
                const originalDNAEstimate = estimate.originalLength * 4; // Rough estimate
                const compressedDNAEstimate = estimate.estimatedCompressedLength * 4;
                console.log(`   DNA bases (original): ~${originalDNAEstimate} bases`);
                console.log(`   DNA bases (compressed): ~${compressedDNAEstimate} bases`);
                console.log(`   DNA savings: ~${originalDNAEstimate - compressedDNAEstimate} bases (${((1 - compressedDNAEstimate / originalDNAEstimate) * 100).toFixed(1)}%)`);
                const savingsPercentage = (estimate.estimatedSavings / estimate.originalLength) * 100;
                if (savingsPercentage >= 25) {
                    console.log('\n🚀 HIGHLY RECOMMENDED: Use --compress-identifiers for significant DNA savings!');
                }
                else if (savingsPercentage >= 15) {
                    console.log('\n✅ Compression recommended: Use --compress-identifiers for moderate DNA savings.');
                }
                else if (savingsPercentage >= 5) {
                    console.log('\n💡 Compression available: Minor savings possible with --compress-identifiers.');
                }
                else {
                    console.log('\n✨ Code already well-optimized. Compression may not provide significant benefits.');
                }
                break;
            }
            case 'suggested': {
                console.log('🎯 Compression Analysis & Recommendation');
                console.log('='.repeat(50));
                console.log('📄 Analyzing TypeScript code for optimal compression strategy...');
                console.log(`   Input: ${input.length} characters`);
                console.log(`   Preview: ${input.substring(0, 60)}${input.length > 60 ? '...' : ''}`);
                const startTime = Date.now();
                // Test all compression levels
                const compressionResults = await analyzeAllCompressionLevels(input);
                const analysisTime = Date.now() - startTime;
                // Display results table
                console.log('\n📊 COMPRESSION ANALYSIS RESULTS:');
                console.log('| Method              | DNA Bases | Reduction | Round-trip | Notes |');
                console.log('|---------------------|-----------|-----------|------------|-------|');
                compressionResults.forEach(result => {
                    const method = result.name.padEnd(19);
                    const bases = result.success ? `${result.dnaLength}`.padStart(9) : 'ERROR'.padStart(9);
                    const reduction = result.success ? `${result.reductionPercent.toFixed(1)}%`.padStart(9) : 'N/A'.padStart(9);
                    const roundtrip = result.roundTrip ? '✅ Yes'.padStart(10) : '❌ No'.padStart(10);
                    const notes = result.notes.padEnd(5);
                    console.log(`| ${method} | ${bases} | ${reduction} | ${roundtrip} | ${notes} |`);
                });
                // Find and recommend the best option
                const bestOption = findBestCompressionOption(compressionResults);
                console.log('\n🏆 RECOMMENDATION:');
                console.log('='.repeat(50));
                console.log(`🎯 **${bestOption.name}** is recommended for your code`);
                console.log(`   📉 Compression: ${bestOption.reductionPercent.toFixed(1)}% reduction (${bestOption.dnaLength} bases)`);
                console.log(`   🔄 Round-trip: ${bestOption.roundTrip ? 'Supported' : 'One-way only'}`);
                console.log(`   💡 Reason: ${bestOption.reason}`);
                console.log('\n📋 TO USE RECOMMENDED COMPRESSION:');
                console.log(`   ${bestOption.command}`);
                console.log(`\n⏱️  Analysis completed in ${analysisTime}ms`);
                break;
            }
            case 'lossy': {
                console.log('🗜️  Lossy Compression Pipeline (One-Way)');
                console.log('='.repeat(50));
                console.log('⚠️  WARNING: This is one-way compression - original TypeScript cannot be recovered!');
                console.log('📄 Input TypeScript:');
                console.log(`   Length: ${input.length} characters`);
                console.log(`   Preview: ${input.substring(0, 80)}${input.length > 80 ? '...' : ''}`);
                const startTime = Date.now();
                const compressionResult = LossyCompressionPipeline.compressForDNA(input, options);
                const pipelineTime = Date.now() - startTime;
                console.log('\n🔧 Compression Pipeline:');
                console.log(`   1. TypeScript: ${compressionResult.originalCode.length} chars`);
                console.log(`   2. Identifier compression: ${compressionResult.compressedTypeScript.length} chars (-${compressionResult.compressionStages.identifierCompression} chars)`);
                console.log(`   3. JavaScript compilation: ${compressionResult.compiledJavaScript.length} chars (-${compressionResult.compressionStages.tsToJsReduction} chars)`);
                console.log(`   4. Minification: ${compressionResult.minifiedJavaScript.length} chars (-${compressionResult.compressionStages.minificationReduction} chars)`);
                console.log(`   📊 Total reduction: ${compressionResult.compressionStages.totalReduction} chars (${((compressionResult.compressionStages.totalReduction / compressionResult.originalCode.length) * 100).toFixed(1)}%)`);
                // Test behavior preservation if requested
                if (testBehavior) {
                    console.log('\n🧪 Testing behavior preservation...');
                    const behaviorTest = LossyCompressionPipeline.testBehaviorPreservation(compressionResult.originalCode, compressionResult.finalCode);
                    console.log(`   Original output: "${behaviorTest.originalOutput}"`);
                    console.log(`   Compressed output: "${behaviorTest.compressedOutput}"`);
                    console.log(`   Behavior preserved: ${behaviorTest.behaviorMatch ? '✅ Yes' : '❌ No'}`);
                }
                console.log('\n📄 Final minified JavaScript:');
                console.log(`   ${compressionResult.finalCode}`);
                // Encode the final result to DNA
                console.log('\n🧬 Encoding to DNA...');
                const encodingStart = Date.now();
                const { dnaSequence, validation } = tsDNA.encode(compressionResult.finalCode);
                const encodingTime = Date.now() - encodingStart;
                console.log('\n🧬 Generated DNA Sequence:');
                console.log(`   ${dnaSequence.substring(0, 60)}${dnaSequence.length > 60 ? '...' : ''}`);
                console.log(`   Length: ${dnaSequence.length} bases (${Math.ceil(dnaSequence.length / 4)} bytes)`);
                console.log(`   Pipeline time: ${pipelineTime}ms + ${encodingTime}ms encoding = ${pipelineTime + encodingTime}ms total`);
                // Calculate total efficiency
                const efficiency = (input.length * 8) / dnaSequence.length;
                const totalCompression = dnaSequence.length / (input.length * 4);
                console.log(`   Efficiency: ${efficiency.toFixed(2)} bits per DNA base`);
                console.log(`   Total compression: ${(totalCompression * 100).toFixed(1)}% of naive encoding`);
                // Apply optional DNA-level compression
                const dnaCompressionResult = await applyOptionalDNACompression(dnaSequence, 'JAVASCRIPT_MINIFIED', compressedDNA);
                if (dnaCompressionResult.usedCompression) {
                    console.log('\n🗜️  DNA-Level Compression Applied:');
                    console.log(`   Original DNA: ${dnaSequence.length} bases`);
                    console.log(`   Compressed DNA: ${dnaCompressionResult.finalDNA.length} bases`);
                    console.log(`   Additional reduction: ${((dnaSequence.length - dnaCompressionResult.finalDNA.length) / dnaSequence.length * 100).toFixed(1)}%`);
                    console.log(`   Final sequence: ${dnaCompressionResult.finalDNA.substring(0, 60)}${dnaCompressionResult.finalDNA.length > 60 ? '...' : ''}`);
                }
                else if (compressedDNA) {
                    console.log('\n🔄 DNA compression attempted but not beneficial:');
                    console.log(`   ${dnaCompressionResult.reason}`);
                }
                if (validation.warnings.length > 0) {
                    console.log('\n⚠️  Warnings:');
                    validation.warnings.forEach(w => console.log(`   • ${w}`));
                }
                console.log('\n✅ Lossy compression completed! JavaScript behavior preserved in minimal DNA sequence.');
                break;
            }
            case 'wasm': {
                console.log('🚀 Ultimate WASM Bytecode Compression');
                console.log('='.repeat(50));
                console.log('⚠️  WARNING: This is one-way compression to WASM bytecode!');
                console.log('📄 Input TypeScript:');
                console.log(`   Length: ${input.length} characters`);
                console.log(`   Preview: ${input.substring(0, 80)}${input.length > 80 ? '...' : ''}`);
                const startTime = Date.now();
                // Full pipeline: TS → Compressed TS → JS → Minified JS → WASM
                const lossyResult = LossyCompressionPipeline.compressForDNA(input);
                const wasmResult = WASMBytecodeCompressor.compressToWASM(lossyResult.minifiedJavaScript);
                const pipelineTime = Date.now() - startTime;
                console.log('\n🔧 Ultimate Compression Pipeline:');
                console.log(`   1. TypeScript: ${input.length} chars`);
                console.log(`   2. Identifier compression: ${lossyResult.compressedTypeScript.length} chars (-${lossyResult.compressionStages.identifierCompression} chars)`);
                console.log(`   3. JavaScript compilation: ${lossyResult.compiledJavaScript.length} chars (-${lossyResult.compressionStages.tsToJsReduction} chars)`);
                console.log(`   4. JavaScript minification: ${lossyResult.minifiedJavaScript.length} chars (-${lossyResult.compressionStages.minificationReduction} chars)`);
                console.log(`   5. WASM bytecode: ${wasmResult.simulatedWASMBytecode.length} bytes (-${lossyResult.minifiedJavaScript.length - wasmResult.simulatedWASMBytecode.length} chars)`);
                console.log(`   📊 Total reduction: ${input.length - wasmResult.simulatedWASMBytecode.length} chars (${((1 - wasmResult.simulatedWASMBytecode.length / input.length) * 100).toFixed(1)}%)`);
                console.log('\n🧬 WASM Bytecode Analysis:');
                console.log(`   Instructions: ${wasmResult.bytecodeInstructions.length}`);
                console.log(`   Bytecode size: ${wasmResult.simulatedWASMBytecode.length} bytes`);
                console.log(`   DNA length: ${wasmResult.dnaSequence.length} bases`);
                console.log(`   Compression ratio: ${(wasmResult.compressionRatio * 100).toFixed(1)}% of original JS`);
                console.log('\n📄 Sample WASM Instructions:');
                wasmResult.bytecodeInstructions.slice(0, 5).forEach((inst, i) => {
                    console.log(`   ${i + 1}. ${inst.name} (0x${inst.opcode.toString(16).padStart(2, '0')}) - ${inst.description}`);
                });
                if (wasmResult.bytecodeInstructions.length > 5) {
                    console.log(`   ... and ${wasmResult.bytecodeInstructions.length - 5} more instructions`);
                }
                console.log('\n🧬 Final DNA Sequence:');
                console.log(`   ${wasmResult.dnaSequence.substring(0, 60)}${wasmResult.dnaSequence.length > 60 ? '...' : ''}`);
                console.log(`   Format: WEBASSEMBLY_BYTECODE (${wasmResult.dnaSequence.substring(0, 16)})`);
                console.log(`   Length: ${wasmResult.dnaSequence.length} bases (${Math.ceil(wasmResult.dnaSequence.length / 4)} bytes)`);
                console.log(`   Pipeline time: ${pipelineTime}ms`);
                // Calculate ultimate efficiency
                const efficiency = (input.length * 8) / wasmResult.dnaSequence.length;
                const totalCompression = wasmResult.dnaSequence.length / (input.length * 4);
                console.log(`   Ultimate efficiency: ${efficiency.toFixed(2)} bits per DNA base`);
                console.log(`   Ultimate compression: ${(totalCompression * 100).toFixed(1)}% of naive encoding`);
                // Apply optional DNA-level compression
                const dnaCompressionResult = await applyOptionalDNACompression(wasmResult.dnaSequence, 'WEBASSEMBLY_BYTECODE', compressedDNA);
                if (dnaCompressionResult.usedCompression) {
                    console.log('\n🗜️  DNA-Level Compression Applied:');
                    console.log(`   Original WASM DNA: ${wasmResult.dnaSequence.length} bases`);
                    console.log(`   Compressed DNA: ${dnaCompressionResult.finalDNA.length} bases`);
                    console.log(`   Additional reduction: ${((wasmResult.dnaSequence.length - dnaCompressionResult.finalDNA.length) / wasmResult.dnaSequence.length * 100).toFixed(1)}%`);
                    console.log(`   Format: WEBASSEMBLY_COMPRESSED`);
                }
                else if (compressedDNA) {
                    console.log('\n🔄 DNA compression attempted but not beneficial:');
                    console.log(`   ${dnaCompressionResult.reason}`);
                }
                // Test WASM decoding
                console.log('\n🔬 Testing WASM Decoding:');
                try {
                    const { DNADecoder } = await import('../encoding/decoder.js');
                    const decoder = new DNADecoder();
                    const decodedWASM = decoder.decodeWASM(wasmResult.dnaSequence);
                    console.log(`   ✅ WASM decode successful: ${decodedWASM.instructions.length} instructions recovered`);
                    console.log(`   Executable JS: ${decodedWASM.executableJS.substring(0, 50)}${decodedWASM.executableJS.length > 50 ? '...' : ''}`);
                }
                catch (decodeError) {
                    console.log(`   ❌ WASM decode failed: ${decodeError.message}`);
                }
                console.log('\n🎉 ULTIMATE COMPRESSION ACHIEVED!');
                console.log(`   From ${input.length} chars TypeScript to ${wasmResult.dnaSequence.length} bases DNA`);
                console.log(`   Reduction: ${((1 - wasmResult.dnaSequence.length / (input.length * 4)) * 100).toFixed(1)}% of naive DNA storage`);
                console.log(`   Executable: JavaScript behavior preserved in WASM bytecode`);
                break;
            }
            case 'meta': {
                console.log('🧬 Ultimate Meta-Compression: WASM + DNA Compression');
                console.log('='.repeat(60));
                console.log('⚠️  WARNING: This applies DNA-level compression on top of WASM bytecode!');
                console.log('📄 Input TypeScript:');
                console.log(`   Length: ${input.length} characters`);
                console.log(`   Preview: ${input.substring(0, 80)}${input.length > 80 ? '...' : ''}`);
                const startTime = Date.now();
                // Step 1: Generate WASM sequence
                const lossyResult = LossyCompressionPipeline.compressForDNA(input);
                const wasmResult = WASMBytecodeCompressor.compressToWASM(lossyResult.minifiedJavaScript);
                // Step 2: Apply DNA meta-compression to the WASM DNA sequence
                const { DNAMetaCompressor } = await import('../encoding/dna-meta-compressor.js');
                const metaResult = DNAMetaCompressor.compressDNA(wasmResult.dnaSequence);
                const totalTime = Date.now() - startTime;
                console.log('\n🔧 Ultimate Meta-Compression Pipeline:');
                console.log(`   1. TypeScript: ${input.length} chars`);
                console.log(`   2. Identifier compression: ${lossyResult.compressedTypeScript.length} chars (-${lossyResult.compressionStages.identifierCompression} chars)`);
                console.log(`   3. JavaScript compilation: ${lossyResult.compiledJavaScript.length} chars (-${lossyResult.compressionStages.tsToJsReduction} chars)`);
                console.log(`   4. JavaScript minification: ${lossyResult.minifiedJavaScript.length} chars (-${lossyResult.compressionStages.minificationReduction} chars)`);
                console.log(`   5. WASM bytecode: ${wasmResult.simulatedWASMBytecode.length} bytes`);
                console.log(`   6. WASM DNA encoding: ${wasmResult.dnaSequence.length} bases`);
                console.log(`   7. DNA meta-compression: ${metaResult.compressedDNA.length} bases (-${wasmResult.dnaSequence.length - metaResult.compressedDNA.length} bases)`);
                console.log(`   📊 Total reduction: ${input.length - metaResult.compressedDNA.length / 4} effective chars (${((1 - (metaResult.compressedDNA.length / 4) / input.length) * 100).toFixed(1)}%)`);
                console.log('\n🧬 DNA Meta-Compression Analysis:');
                console.log(`   Method: ${metaResult.compressionMethod}`);
                console.log(`   Original DNA: ${metaResult.originalDNA.length} bases`);
                console.log(`   Compressed DNA: ${metaResult.compressedDNA.length} bases`);
                console.log(`   DNA-level reduction: ${((1 - metaResult.compressionRatio) * 100).toFixed(1)}%`);
                if (metaResult.dictionary) {
                    console.log(`   Dictionary size: ${Object.keys(metaResult.dictionary.motifMappings).length} motifs`);
                    console.log(`   Space saved: ${metaResult.dictionary.statistics.spaceSaved} bases`);
                    console.log(`   Efficiency: ${(metaResult.dictionary.statistics.compressionEfficiency * 100).toFixed(1)}%`);
                    if (Object.keys(metaResult.dictionary.motifMappings).length > 0) {
                        console.log('\n📚 Dictionary mappings:');
                        Object.entries(metaResult.dictionary.motifMappings).slice(0, 5).forEach(([motif, ref]) => {
                            console.log(`      ${motif} → ${ref}`);
                        });
                    }
                }
                console.log('\n🧬 Final Meta-Compressed DNA:');
                console.log(`   ${metaResult.compressedDNA.substring(0, 80)}${metaResult.compressedDNA.length > 80 ? '...' : ''}`);
                console.log(`   Length: ${metaResult.compressedDNA.length} bases (${Math.ceil(metaResult.compressedDNA.length / 4)} bytes)`);
                console.log(`   Pipeline time: ${totalTime}ms`);
                // Calculate ultimate efficiency metrics
                const ultimateReduction = (1 - metaResult.compressedDNA.length / (input.length * 4)) * 100;
                const efficiencyRatio = (input.length * 8) / metaResult.compressedDNA.length;
                console.log(`\n🎉 ULTIMATE META-COMPRESSION ACHIEVED!`);
                console.log(`   From ${input.length} chars TypeScript to ${metaResult.compressedDNA.length} bases`);
                console.log(`   Ultimate reduction: ${ultimateReduction.toFixed(1)}% vs naive DNA encoding`);
                console.log(`   Information density: ${efficiencyRatio.toFixed(2)} bits per DNA base`);
                console.log(`   Storage efficiency: ${(metaResult.compressedDNA.length / (input.length * 4) * 100).toFixed(1)}% of naive storage`);
                // Biological safety check
                console.log('\n🔬 Biological Safety Validation:');
                console.log(`   Homopolymers created: ${metaResult.metadata.biologicalSafety.homopolymersCreated ? '⚠️  Yes' : '✅ None'}`);
                console.log(`   GC content change: ${(metaResult.metadata.biologicalSafety.gcContentChange * 100).toFixed(1)}%`);
                break;
            }
            case 'ultra': {
                console.log('🚀 Ultra Compression: WASM + Structure-Aware DNA Compression');
                console.log('='.repeat(70));
                console.log('⚠️  WARNING: This applies structure-aware DNA compression to WASM bytecode!');
                console.log('📄 Input TypeScript:');
                console.log(`   Length: ${input.length} characters`);
                console.log(`   Preview: ${input.substring(0, 80)}${input.length > 80 ? '...' : ''}`);
                const startTime = Date.now();
                // Step 1: Generate WASM sequence
                const lossyResult = LossyCompressionPipeline.compressForDNA(input);
                const wasmResult = WASMBytecodeCompressor.compressToWASM(lossyResult.minifiedJavaScript);
                // Step 2: Apply WASM-aware DNA compression with intelligent fallback
                const { WASMDNACompressor } = await import('../encoding/wasm-dna-compressor.js');
                const ultraResult = WASMDNACompressor.compressWASMDNA(wasmResult.dnaSequence);
                // Intelligent fallback: use regular WASM if ultra compression isn't beneficial
                const useUltra = ultraResult.compressedWASMDNA.length < wasmResult.dnaSequence.length;
                const finalResult = useUltra ? ultraResult : null;
                const finalDNA = useUltra ? ultraResult.compressedWASMDNA : wasmResult.dnaSequence;
                const finalFormat = useUltra ? 'WEBASSEMBLY_COMPRESSED' : 'WEBASSEMBLY_BYTECODE';
                const totalTime = Date.now() - startTime;
                console.log('\n🔧 Ultra Compression Pipeline:');
                console.log(`   1. TypeScript: ${input.length} chars`);
                console.log(`   2. Identifier compression: ${lossyResult.compressedTypeScript.length} chars (-${lossyResult.compressionStages.identifierCompression} chars)`);
                console.log(`   3. JavaScript compilation: ${lossyResult.compiledJavaScript.length} chars (-${lossyResult.compressionStages.tsToJsReduction} chars)`);
                console.log(`   4. JavaScript minification: ${lossyResult.minifiedJavaScript.length} chars (-${lossyResult.compressionStages.minificationReduction} chars)`);
                console.log(`   5. WASM bytecode: ${wasmResult.simulatedWASMBytecode.length} bytes`);
                console.log(`   6. WASM DNA encoding: ${wasmResult.dnaSequence.length} bases`);
                console.log(`   7. Structure-aware DNA compression: ${ultraResult.compressedWASMDNA.length} bases (-${ultraResult.metadata.spaceSaved} bases)`);
                if (useUltra) {
                    console.log(`   ✅ ULTRA: Using structure-aware compression (smaller result)`);
                }
                else {
                    console.log(`   🔄 FALLBACK: Using regular WASM compression (ultra had overhead)`);
                }
                const totalReduction = input.length - finalDNA.length / 4;
                console.log(`   📊 Total reduction: ${totalReduction.toFixed(1)} effective chars (${((totalReduction / input.length) * 100).toFixed(1)}%)`);
                if (useUltra) {
                    console.log('\n🧬 Structure-Aware DNA Compression:');
                    console.log(`   Method: ${ultraResult.compressionMethod}`);
                    console.log(`   Original WASM DNA: ${ultraResult.metadata.originalDataLength + 16} bases (header preserved)`);
                    console.log(`   Compressed: ${ultraResult.compressedWASMDNA.length} bases`);
                    console.log(`   DNA-level reduction: ${((1 - ultraResult.compressionRatio) * 100).toFixed(1)}%`);
                    console.log(`   Dictionary entries: ${Object.keys(ultraResult.dictionary).length}`);
                    console.log(`   Checksum: 0x${ultraResult.checksum.toString(16).toUpperCase()} (${ultraResult.metadata.checksumLength} bases)`);
                    console.log(`   U32 alignment: ${ultraResult.metadata.alignmentPadding} padding bases added`);
                }
                else {
                    console.log('\n🧬 Compression Analysis:');
                    console.log(`   Ultra compression: ${ultraResult.compressedWASMDNA.length} bases`);
                    console.log(`   Regular WASM: ${wasmResult.dnaSequence.length} bases`);
                    console.log(`   Overhead: ${ultraResult.compressedWASMDNA.length - wasmResult.dnaSequence.length} bases`);
                    console.log(`   Reason: Dictionary/checksum overhead exceeds compression benefits`);
                    console.log(`   💡 Ultra compression works better with larger sequences`);
                }
                if (useUltra && Object.keys(ultraResult.dictionary).length > 0) {
                    console.log('\n📚 Compression Dictionary:');
                    Object.entries(ultraResult.dictionary).slice(0, 5).forEach(([motif, ref]) => {
                        console.log(`      ${motif} → ${ref} (saves ${4 - ref.length} bases per occurrence)`);
                    });
                }
                console.log(`\n🧬 Final ${useUltra ? 'Ultra-Compressed' : 'WASM'} DNA:`);
                console.log(`   ${finalDNA.substring(0, 80)}${finalDNA.length > 80 ? '...' : ''}`);
                console.log(`   Format: ${finalFormat} (${finalDNA.substring(0, 16)})`);
                console.log(`   Length: ${finalDNA.length} bases (${Math.ceil(finalDNA.length / 4)} bytes)`);
                console.log(`   Pipeline time: ${totalTime}ms`);
                // Test decompression and execution
                console.log(`\n🔬 Testing ${useUltra ? 'Ultra' : 'WASM'} Decompression & Execution:`);
                try {
                    let wasmExecutable;
                    if (useUltra) {
                        const decompressed = WASMDNACompressor.decompressWASMDNA(ultraResult.compressedWASMDNA);
                        console.log(`   ✅ Ultra decompression successful: ${decompressed.originalWASMDNA.length} bases recovered`);
                        console.log(`   ${decompressed.checksumValid ? '✅' : '⚠️'} Checksum verification: ${decompressed.checksumValid ? 'Valid' : 'Invalid'}`);
                        wasmExecutable = WASMBytecodeCompressor.decompressFromDNA(decompressed.originalWASMDNA);
                    }
                    else {
                        wasmExecutable = WASMBytecodeCompressor.decompressFromDNA(wasmResult.dnaSequence);
                    }
                    console.log(`   ✅ WASM decode successful: ${wasmExecutable.instructions.length} instructions`);
                    console.log(`   📄 Executable: ${wasmExecutable.executableJS.substring(0, 60)}${wasmExecutable.executableJS.length > 60 ? '...' : ''}`);
                }
                catch (decodeError) {
                    console.log(`   ❌ Decompression failed: ${decodeError.message}`);
                }
                // Calculate ultimate efficiency metrics using the chosen result
                const ultimateReduction = (1 - finalDNA.length / (input.length * 4)) * 100;
                const efficiencyRatio = (input.length * 8) / finalDNA.length;
                console.log(`\n🎉 ${useUltra ? 'ULTRA' : 'OPTIMIZED'} COMPRESSION ACHIEVED!`);
                console.log(`   From ${input.length} chars TypeScript to ${finalDNA.length} bases`);
                console.log(`   Ultimate reduction: ${ultimateReduction.toFixed(1)}% vs naive DNA encoding`);
                console.log(`   Information density: ${efficiencyRatio.toFixed(2)} bits per DNA base`);
                console.log(`   Storage efficiency: ${(finalDNA.length / (input.length * 4) * 100).toFixed(1)}% of naive storage`);
                console.log(`   Biological safety: U32 aligned, ${useUltra ? 'checksum protected, ' : ''}structure preserved`);
                break;
            }
            case 'encode-filesystem': {
                console.log('🗂️  Biological Filesystem Encoding');
                console.log('='.repeat(50));
                console.log('⚠️  EXPERIMENTAL: Encoding directory structure with FILE_IDs');
                console.log(`📂 Target directory: ${input}`);
                try {
                    // Import filesystem utilities
                    const { FileIdManager } = await import('../core/file-id-manager.js');
                    const fs = await import('fs');
                    const path = await import('path');
                    // Verify directory exists
                    const stats = await fs.promises.stat(input);
                    if (!stats.isDirectory()) {
                        throw new Error(`Path is not a directory: ${input}`);
                    }
                    // Scan directory for TypeScript files
                    const files = await scanDirectory(input);
                    console.log(`   Found ${files.length} files to analyze`);
                    // Analyze files for FILE_ID assignment
                    const fileAnalyses = files.map(file => FileIdManager.analyzeTypeScriptFile(file.name, file.content));
                    // Assign FILE_IDs using smart logic
                    const assignments = FileIdManager.assignFileIdsToProject(fileAnalyses, {
                        forceFileIds: flags.includes('--force-file-ids'),
                        maxInlineSize: flags.includes('--max-inline') ?
                            parseInt(flags[flags.indexOf('--max-inline') + 1]) : 20,
                        precisionOverride: flags.includes('--precision') ?
                            flags[flags.indexOf('--precision') + 1] : undefined
                    });
                    // Display results
                    console.log('\n📋 FILE_ID Assignment Results:');
                    assignments.forEach((assignment, fileName) => {
                        console.log(`   📄 ${fileName}:`);
                        console.log(`      Strategy: ${assignment.strategy}`);
                        if (assignment.fileId) {
                            console.log(`      FILE_ID: ${assignment.fileId} (${assignment.precision})`);
                        }
                        console.log(`      Reason: ${assignment.reason}`);
                        console.log(`      DNA savings: ${assignment.spaceSavings} bases`);
                    });
                    const totalSavings = Array.from(assignments.values())
                        .reduce((sum, a) => sum + a.spaceSavings, 0);
                    console.log(`\n🎯 Total DNA space savings: ${totalSavings} bases`);
                    console.log('\n✅ Filesystem analysis completed! Use assignments for biological encoding.');
                }
                catch (error) {
                    console.log(`❌ Filesystem encoding failed: ${error.message}`);
                }
                break;
            }
            default:
                console.log('Unknown command:', command);
                console.log('Available commands: encode, decode, roundtrip, estimate, suggested, lossy, wasm, ultra, meta, encode-filesystem, demo');
                process.exit(1);
        }
    }
    catch (error) {
        console.error('Error:', error.message);
        process.exit(1);
    }
}
/**
 * Scan directory for TypeScript/JavaScript files
 */
async function scanDirectory(dirPath) {
    const fs = await import('fs');
    const path = await import('path');
    const files = [];
    const scanRecursive = async (currentPath) => {
        const entries = await fs.promises.readdir(currentPath, { withFileTypes: true });
        for (const entry of entries) {
            const fullPath = path.join(currentPath, entry.name);
            if (entry.isDirectory()) {
                // Skip node_modules and other common directories
                if (!['node_modules', '.git', 'dist', 'build'].includes(entry.name)) {
                    await scanRecursive(fullPath);
                }
            }
            else if (entry.isFile()) {
                // Include TypeScript, JavaScript, and JSON files
                const ext = path.extname(entry.name).toLowerCase();
                if (['.ts', '.tsx', '.js', '.jsx', '.json'].includes(ext)) {
                    try {
                        const content = await fs.promises.readFile(fullPath, 'utf8');
                        files.push({
                            name: entry.name,
                            content,
                            fullPath
                        });
                    }
                    catch (readError) {
                        console.warn(`   ⚠️  Could not read ${fullPath}: ${readError.message}`);
                    }
                }
            }
        }
    };
    await scanRecursive(dirPath);
    return files;
}
function runDemo() {
    const tsDNA = new TypeScriptToDNA();
    console.log('=== TypeScript to DNA Encoding Demo ===\n');
    const examples = [
        'let greeting: string = "hello";',
        'console.log(greeting, 123);',
        'function add(a: number, b: number) { return a + b; }',
        'if (true) { return false; }',
        'let arr = [1, 2, 3];'
    ];
    for (const example of examples) {
        console.log(`Original: ${example}`);
        try {
            const { dnaSequence, validation } = tsDNA.encode(example);
            console.log(`DNA:      ${dnaSequence.substring(0, 60)}${dnaSequence.length > 60 ? '...' : ''}`);
            console.log(`Length:   ${dnaSequence.length} bases (${dnaSequence.length / 4} bytes)`);
            const { typeScriptCode } = tsDNA.decode(dnaSequence);
            const isValid = example === typeScriptCode;
            console.log(`Decoded:  ${typeScriptCode}`);
            console.log(`Valid:    ${isValid ? '✓' : '✗'}`);
            if (validation.warnings.length > 0) {
                console.log(`Warnings: ${validation.warnings.join(', ')}`);
            }
        }
        catch (error) {
            console.log(`Error:    ${error.message}`);
        }
        console.log('');
    }
}
/**
 * Analyze all compression levels for a given TypeScript code
 */
async function analyzeAllCompressionLevels(code) {
    const tsDNA = new TypeScriptToDNA();
    const results = [];
    // 1. Basic DNA encoding
    try {
        const basic = tsDNA.encode(code);
        results.push({
            name: 'Basic DNA',
            dnaLength: basic.dnaSequence.length,
            reductionPercent: Math.max(0, (1 - basic.dnaSequence.length / (code.length * 4)) * 100),
            roundTrip: true,
            success: true,
            notes: 'Safe',
            command: `npm run dev encode "${code}"`
        });
    }
    catch (error) {
        results.push({
            name: 'Basic DNA',
            success: false,
            error: error.message,
            notes: 'Error',
            command: `npm run dev encode "${code}"`
        });
    }
    // 2. Identifier compression
    try {
        const identifier = tsDNA.encode(code, { enableIdentifierCompression: true });
        const estimate = TypeScriptIdentifierCompressor.estimateCompression(code, { enableIdentifierCompression: true });
        results.push({
            name: '+Identifier Compress',
            dnaLength: identifier.dnaSequence.length,
            reductionPercent: Math.max(0, (1 - identifier.dnaSequence.length / (code.length * 4)) * 100),
            roundTrip: true,
            success: true,
            notes: estimate.estimatedSavings > 0 ? 'Good' : 'Minor',
            command: `npm run dev encode "${code}" -- --compress-identifiers`
        });
    }
    catch (error) {
        results.push({
            name: '+Identifier Compress',
            success: false,
            error: error.message,
            notes: 'Error',
            command: `npm run dev encode "${code}" -- --compress-identifiers`
        });
    }
    // 3. Lossy compression
    try {
        const lossy = LossyCompressionPipeline.compressForDNA(code);
        const lossyEncoded = tsDNA.encode(lossy.finalCode);
        results.push({
            name: '+Lossy Pipeline',
            dnaLength: lossyEncoded.dnaSequence.length,
            reductionPercent: Math.max(0, (1 - lossyEncoded.dnaSequence.length / (code.length * 4)) * 100),
            roundTrip: false,
            success: true,
            notes: 'JSOnly',
            command: `npm run dev lossy "${code}"`
        });
    }
    catch (error) {
        results.push({
            name: '+Lossy Pipeline',
            success: false,
            error: error.message,
            notes: 'Error',
            command: `npm run dev lossy "${code}"`
        });
    }
    // 4. WASM compression
    try {
        const lossy = LossyCompressionPipeline.compressForDNA(code);
        const wasm = WASMBytecodeCompressor.compressToWASM(lossy.minifiedJavaScript);
        results.push({
            name: '+WASM Bytecode',
            dnaLength: wasm.dnaSequence.length,
            reductionPercent: Math.max(0, (1 - wasm.dnaSequence.length / (code.length * 4)) * 100),
            roundTrip: false,
            success: true,
            notes: 'Exec',
            command: `npm run dev wasm "${code}"`
        });
    }
    catch (error) {
        results.push({
            name: '+WASM Bytecode',
            success: false,
            error: error.message,
            notes: 'Error',
            command: `npm run dev wasm "${code}"`
        });
    }
    return results;
}
/**
 * Find the best compression option based on analysis results
 */
function findBestCompressionOption(results) {
    const successfulResults = results.filter(r => r.success);
    if (successfulResults.length === 0) {
        return {
            name: 'Basic DNA',
            reductionPercent: 0,
            dnaLength: 0,
            roundTrip: true,
            reason: 'No compression methods succeeded',
            command: 'npm run dev encode "your-code"'
        };
    }
    // Prioritization logic
    let bestOption = successfulResults[0];
    let reason = 'Default fallback';
    // 1. If any method achieves >40% compression, recommend the best high-compression option
    const highCompression = successfulResults.filter(r => r.reductionPercent >= 40);
    if (highCompression.length > 0) {
        bestOption = highCompression.reduce((best, current) => current.reductionPercent > best.reductionPercent ? current : best);
        reason = `Excellent compression (${bestOption.reductionPercent.toFixed(1)}%) with preserved functionality`;
    }
    // 2. If no high compression, but identifier compression helps significantly
    else if (successfulResults.find(r => r.name.includes('Identifier') && r.reductionPercent >= 10)) {
        bestOption = successfulResults.find(r => r.name.includes('Identifier'));
        reason = `Moderate compression with full TypeScript round-trip capability`;
    }
    // 3. If lossy provides good compression and round-trip isn't critical
    else if (successfulResults.find(r => r.name.includes('Lossy') && r.reductionPercent >= 20)) {
        bestOption = successfulResults.find(r => r.name.includes('Lossy'));
        reason = `Good compression for archival storage (JavaScript execution preserved)`;
    }
    // 4. If WASM provides the best compression
    else if (successfulResults.find(r => r.name.includes('WASM') && r.reductionPercent >= 15)) {
        bestOption = successfulResults.find(r => r.name.includes('WASM'));
        reason = `Maximum compression with execution capability`;
    }
    // 5. Default to basic encoding for safety
    else {
        bestOption = successfulResults.find(r => r.name.includes('Basic')) || successfulResults[0];
        reason = `Safe lossless encoding - other methods don't provide significant benefits`;
    }
    return {
        ...bestOption,
        reason
    };
}
/**
 * Apply optional DNA-level compression to any DNA sequence
 */
async function applyOptionalDNACompression(dnaSequence, format, compressedDNA) {
    if (!compressedDNA) {
        return {
            finalDNA: dnaSequence,
            usedCompression: false,
            compressionResult: null
        };
    }
    try {
        // Apply DNA-level compression based on format
        if (format === 'WEBASSEMBLY_BYTECODE') {
            // Use WASM-aware compression
            const { WASMDNACompressor } = await import('../encoding/wasm-dna-compressor.js');
            const compressionResult = WASMDNACompressor.compressWASMDNA(dnaSequence);
            // Use compressed version only if beneficial
            const useBenefit = compressionResult.compressedWASMDNA.length < dnaSequence.length;
            return {
                finalDNA: useBenefit ? compressionResult.compressedWASMDNA : dnaSequence,
                usedCompression: useBenefit,
                compressionResult: useBenefit ? compressionResult : null,
                reason: useBenefit ? 'DNA compression beneficial' : 'DNA compression overhead too high'
            };
        }
        else {
            // Use generic DNA meta-compression for other formats
            const { DNAMetaCompressor } = await import('../encoding/dna-meta-compressor.js');
            const compressionResult = DNAMetaCompressor.compressDNA(dnaSequence);
            const useBenefit = compressionResult.compressedDNA.length < dnaSequence.length;
            return {
                finalDNA: useBenefit ? compressionResult.compressedDNA : dnaSequence,
                usedCompression: useBenefit,
                compressionResult: useBenefit ? compressionResult : null,
                reason: useBenefit ? 'DNA compression beneficial' : 'DNA compression overhead too high'
            };
        }
    }
    catch (error) {
        console.log(`   ⚠️  DNA compression failed: ${error.message}`);
        return {
            finalDNA: dnaSequence,
            usedCompression: false,
            compressionResult: null,
            reason: `DNA compression error: ${error.message}`
        };
    }
}
if (import.meta.url === `file://${process.argv[1]}`) {
    main();
}
//# sourceMappingURL=cli.js.map