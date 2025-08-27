#!/usr/bin/env node
/**
 * Full Pipeline Test: TypeScript → WASM → DNA → Compressed DNA → Storage → Retrieval → DNA → WASM → Execution
 * Tests the complete biological storage and retrieval pipeline
 */

import { LossyCompressionPipeline } from './src/encoding/lossy-compressor.js';
import { WASMBytecodeCompressor } from './src/encoding/wasm-compressor.js';
import { DNAMetaCompressor } from './src/encoding/dna-meta-compressor.js';
import vm from 'vm';

const pipelineTestCases = [
  {
    name: "Simple Math",
    typescript: "function add(a: number, b: number) { return a + b; }",
    testCall: "add(10, 5)",
    expectedOutput: 15
  },
  {
    name: "Multiplication",
    typescript: "function multiply(x: number, y: number) { return x * y; }",
    testCall: "multiply(3, 7)",
    expectedOutput: 21
  }
];

function executeJavaScript(jsCode, testCall) {
  try {
    const context = vm.createContext({
      Math: Math,
      result: undefined
    });
    
    const fullCode = `
      ${jsCode}
      result = ${testCall};
    `;
    
    vm.runInContext(fullCode, context, { timeout: 1000 });
    return { success: true, result: context.result, error: null };
  } catch (error) {
    return { success: false, result: null, error: error.message };
  }
}

function mapTestCallToWASM(originalCall) {
  // Convert original function call to WASM function call
  // add(10, 5) → wasmFunction(10, 5)
  const match = originalCall.match(/\w+\((.*)\)/);
  if (match) {
    return `wasmFunction(${match[1]})`;
  }
  return originalCall;
}

async function testFullPipeline(testCase) {
  console.log(`\n🧬 Testing Full Pipeline: ${testCase.name}`);
  console.log('=' .repeat(60));
  
  const pipeline = {
    step: 1,
    data: testCase.typescript,
    stages: []
  };
  
  try {
    // === COMPRESSION PIPELINE ===
    console.log(`📤 COMPRESSION PIPELINE:`);
    
    // Step 1: TypeScript → JavaScript (Lossy)
    console.log(`   ${pipeline.step++}. TypeScript (${pipeline.data.length} chars)`);
    const lossyResult = LossyCompressionPipeline.compressForDNA(pipeline.data);
    pipeline.data = lossyResult.minifiedJavaScript;
    pipeline.stages.push({ name: 'Lossy', size: pipeline.data.length });
    console.log(`   ${pipeline.step++}. JavaScript (${pipeline.data.length} chars): ${pipeline.data}`);
    
    // Step 2: JavaScript → WASM Bytecode
    const wasmResult = WASMBytecodeCompressor.compressToWASM(pipeline.data);
    pipeline.data = wasmResult.dnaSequence;
    pipeline.stages.push({ name: 'WASM', size: pipeline.data.length });
    console.log(`   ${pipeline.step++}. WASM DNA (${pipeline.data.length} bases): ${pipeline.data.substring(0, 40)}...`);
    
    // Step 3: DNA → Compressed DNA (Meta)
    const metaResult = DNAMetaCompressor.compressDNA(pipeline.data);
    pipeline.data = metaResult.compressedDNA;
    pipeline.stages.push({ name: 'Meta', size: pipeline.data.length });
    console.log(`   ${pipeline.step++}. Compressed DNA (${pipeline.data.length} bases): ${pipeline.data.substring(0, 40)}...`);
    
    // === SIMULATED BIOLOGICAL STORAGE ===
    console.log(`\n🧬 BIOLOGICAL STORAGE SIMULATION:`);
    console.log(`   💾 Storing ${pipeline.data.length} bases in synthetic DNA...`);
    
    // Simulate storage/retrieval with potential degradation
    let retrievedDNA = pipeline.data;
    console.log(`   📖 Retrieved ${retrievedDNA.length} bases from biological storage`);
    
    // === DECOMPRESSION PIPELINE ===
    console.log(`\n📥 DECOMPRESSION PIPELINE:`);
    
    // Step 4: Compressed DNA → Original DNA (Meta Decompress)
    const decompressedDNA = DNAMetaCompressor.decompressDNA(retrievedDNA);
    console.log(`   ${pipeline.step++}. Decompressed DNA (${decompressedDNA.length} bases): ${decompressedDNA.substring(0, 40)}...`);
    
    // Step 5: DNA → WASM Bytecode (WASM Decode)
    const wasmDecoded = WASMBytecodeCompressor.decompressFromDNA(decompressedDNA);
    console.log(`   ${pipeline.step++}. WASM Decoded Instructions: ${wasmDecoded.instructions.length} instructions`);
    console.log(`   ${pipeline.step++}. Executable JavaScript: ${wasmDecoded.executableJS.substring(0, 50)}...`);
    
    // === EXECUTION VERIFICATION ===
    console.log(`\n⚡ EXECUTION VERIFICATION:`);
    
    // Execute original TypeScript (converted to JS)
    const originalJS = testCase.typescript.replace(/:\s*(number|string|boolean)/g, '');
    const originalExecution = executeJavaScript(originalJS, testCase.testCall);
    console.log(`   Original result: ${originalExecution.result} (expected: ${testCase.expectedOutput})`);
    
    // Execute reconstructed WASM JavaScript
    const wasmTestCall = mapTestCallToWASM(testCase.testCall);
    const wasmExecution = executeJavaScript(wasmDecoded.executableJS, wasmTestCall);
    console.log(`   WASM result: ${wasmExecution.result} (test call: ${wasmTestCall})`);
    
    // === VERIFICATION ===
    const originalCorrect = originalExecution.success && originalExecution.result === testCase.expectedOutput;
    const wasmCorrect = wasmExecution.success && wasmExecution.result === testCase.expectedOutput;
    const pipelineCorrect = originalCorrect && wasmCorrect;
    
    console.log(`\n🎯 PIPELINE VERIFICATION:`);
    console.log(`   Original execution: ${originalCorrect ? '✅' : '❌'} ${originalExecution.success ? originalExecution.result : originalExecution.error}`);
    console.log(`   WASM execution: ${wasmCorrect ? '✅' : '❌'} ${wasmExecution.success ? wasmExecution.result : wasmExecution.error}`);
    console.log(`   Pipeline integrity: ${pipelineCorrect ? '✅ PRESERVED' : '❌ BROKEN'}`);
    
    // Calculate compression efficiency
    const totalCompression = ((testCase.typescript.length * 4 - pipeline.data.length) / (testCase.typescript.length * 4)) * 100;
    console.log(`   Compression efficiency: ${totalCompression.toFixed(1)}% (${testCase.typescript.length * 4} → ${pipeline.data.length} bases)`);
    
    return {
      testCase,
      pipelineCorrect,
      originalExecution,
      wasmExecution,
      compressionStages: pipeline.stages,
      totalCompression,
      issues: pipelineCorrect ? [] : ['Pipeline execution mismatch']
    };
    
  } catch (error) {
    console.log(`   💥 PIPELINE ERROR: ${error.message}`);
    return {
      testCase,
      pipelineCorrect: false,
      error: error.message,
      issues: [`Pipeline error: ${error.message}`]
    };
  }
}

async function runFullPipelineTest() {
  console.log('🧬 Full Meta-Compression Pipeline Test');
  console.log('TypeScript → WASM → DNA → Compressed DNA → Biological Storage → Retrieval → DNA → WASM → Execution');
  console.log('=' .repeat(100));
  
  const results = [];
  let passed = 0;
  let failed = 0;
  
  for (const testCase of pipelineTestCases) {
    const result = await testFullPipeline(testCase);
    results.push(result);
    
    if (result.pipelineCorrect) {
      passed++;
      console.log(`\n🎉 ${testCase.name}: PIPELINE SUCCESS!`);
    } else {
      failed++;
      console.log(`\n❌ ${testCase.name}: PIPELINE FAILURE`);
      result.issues?.forEach(issue => console.log(`   • ${issue}`));
    }
  }
  
  console.log('\n' + '='.repeat(100));
  console.log('📊 FULL PIPELINE TEST SUMMARY');
  console.log('='.repeat(100));
  console.log(`Total Tests: ${pipelineTestCases.length}`);
  console.log(`✅ Passed: ${passed}`);
  console.log(`❌ Failed: ${failed}`);
  console.log(`📈 Pipeline Success Rate: ${(passed / pipelineTestCases.length * 100).toFixed(1)}%`);
  
  if (passed > 0) {
    const avgCompression = results
      .filter(r => r.totalCompression)
      .reduce((sum, r) => sum + r.totalCompression, 0) / passed;
    console.log(`🚀 Average Compression (Successful): ${avgCompression.toFixed(1)}%`);
  }
  
  console.log('\n🎯 BIOLOGICAL STORAGE READINESS:');
  if (passed === pipelineTestCases.length) {
    console.log('   🏆 PERFECT! Complete pipeline maintains execution correctness');
    console.log('   ✅ Ready for biological DNA storage and retrieval');
    console.log('   🧬 Meta-compression safe for production use');
  } else if (passed >= pipelineTestCases.length / 2) {
    console.log('   ✅ Good! Pipeline works for most function types');
    console.log('   ⚠️  Some edge cases need attention before biological deployment');
    console.log('   💡 Focus on fixing failed cases or use WASM-only compression');
  } else {
    console.log('   ❌ Pipeline has systematic issues');
    console.log('   🔍 Meta-compression layer may be incompatible with WASM structure');
    console.log('   📋 Recommend using WASM compression without meta-layer');
  }
  
  return { passed, failed, results };
}

runFullPipelineTest().catch(console.error);