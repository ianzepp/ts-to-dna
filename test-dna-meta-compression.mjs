#!/usr/bin/env node
/**
 * Test existing DNA meta-compressor with WASM sequences
 */

import { DNAMetaCompressor } from './src/encoding/dna-meta-compressor.js';
import { LossyCompressionPipeline } from './src/encoding/lossy-compressor.js';
import { WASMBytecodeCompressor } from './src/encoding/wasm-compressor.js';

async function testDNAMetaCompression() {
  console.log('🧬 Testing DNA Meta-Compression on WASM Sequences');
  console.log('=' .repeat(60));
  
  const testFunctions = [
    "function add(a, b) { return a + b; }",
    "function multiply(x, y) { return x * y; }",
    "function subtract(a, b) { return a - b; }",
    "function divide(x, y) { return x / y; }",
    "function calculate(a, b, c) { return a + b * c; }"
  ];
  
  // Generate WASM sequences
  const wasmSequences = [];
  for (const func of testFunctions) {
    try {
      const lossy = LossyCompressionPipeline.compressForDNA(func);
      const wasm = WASMBytecodeCompressor.compressToWASM(lossy.minifiedJavaScript);
      wasmSequences.push({
        original: func,
        dnaSequence: wasm.dnaSequence
      });
    } catch (error) {
      console.log(`❌ Failed to generate WASM for: ${func}`);
    }
  }
  
  console.log(`📋 Generated ${wasmSequences.length} WASM DNA sequences`);
  
  // Test individual sequences
  console.log('\n🔬 INDIVIDUAL SEQUENCE COMPRESSION:');
  const results = [];
  
  for (const [index, seq] of wasmSequences.entries()) {
    console.log(`\n📋 Test ${index + 1}: ${seq.original}`);
    console.log(`   Original DNA: ${seq.dnaSequence.length} bases`);
    
    try {
      const compressed = DNAMetaCompressor.compressDNA(seq.dnaSequence);
      const reduction = ((seq.dnaSequence.length - compressed.compressedDNA.length) / seq.dnaSequence.length) * 100;
      
      console.log(`   Compressed: ${compressed.compressedDNA.length} bases`);
      console.log(`   Method: ${compressed.compressionMethod}`);
      console.log(`   Reduction: ${reduction.toFixed(1)}%`);
      
      if (compressed.dictionary) {
        console.log(`   Dictionary: ${Object.keys(compressed.dictionary.motifMappings).length} motifs mapped`);
        console.log(`   Savings: ${compressed.dictionary.statistics.spaceSaved} bases`);
      }
      
      results.push({
        original: seq,
        compressed,
        reduction
      });
      
    } catch (error) {
      console.log(`   ❌ Compression failed: ${error.message}`);
    }
  }
  
  // Concatenated sequence test
  console.log('\n🔗 CONCATENATED SEQUENCE COMPRESSION:');
  const concatenatedDNA = wasmSequences.map(s => s.dnaSequence).join('');
  console.log(`   Combined length: ${concatenatedDNA.length} bases`);
  
  try {
    const concatenatedCompressed = DNAMetaCompressor.compressDNA(concatenatedDNA);
    const concatenatedReduction = ((concatenatedDNA.length - concatenatedCompressed.compressedDNA.length) / concatenatedDNA.length) * 100;
    
    console.log(`   Compressed length: ${concatenatedCompressed.compressedDNA.length} bases`);
    console.log(`   Method: ${concatenatedCompressed.compressionMethod}`);
    console.log(`   Reduction: ${concatenatedReduction.toFixed(1)}%`);
    
    if (concatenatedCompressed.dictionary) {
      console.log(`   Dictionary size: ${Object.keys(concatenatedCompressed.dictionary.motifMappings).length} motifs`);
      console.log(`   Space saved: ${concatenatedCompressed.dictionary.statistics.spaceSaved} bases`);
      console.log(`   Top compressed motifs:`);
      Object.entries(concatenatedCompressed.dictionary.motifMappings).slice(0, 5).forEach(([motif, ref]) => {
        console.log(`      ${motif} → ${ref}`);
      });
    }
    
  } catch (error) {
    console.log(`   ❌ Concatenated compression failed: ${error.message}`);
  }
  
  // Summary and recommendations
  console.log('\n' + '='.repeat(60));
  console.log('📊 DNA META-COMPRESSION ANALYSIS SUMMARY');
  console.log('='.repeat(60));
  
  const avgReduction = results.reduce((sum, r) => sum + r.reduction, 0) / results.length;
  console.log(`📈 Average individual compression: ${avgReduction.toFixed(1)}%`);
  
  console.log('\n💡 NEXT STEPS RECOMMENDATIONS:');
  if (avgReduction > 10) {
    console.log('   ✅ DNA meta-compression is highly effective for WASM sequences');
    console.log('   🎯 Recommend implementing as additional compression layer');
    console.log('   📋 Priority features:');
    console.log('      • Dictionary compression for frequent motifs like CAAC');
    console.log('      • Pattern recognition for 8-base WASM instruction sequences');
    console.log('      • Biological safety validation for compressed sequences');
  } else {
    console.log('   📊 DNA meta-compression provides modest benefits');
    console.log('   💭 Consider for large-scale storage or batch processing');
  }
  
  return results;
}

testDNAMetaCompression().catch(console.error);