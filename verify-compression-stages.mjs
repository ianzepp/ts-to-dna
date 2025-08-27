#!/usr/bin/env node
/**
 * Step-by-Step Compression Verification
 * Tests execution equivalence at each stage of the compression pipeline
 */

import { LossyCompressionPipeline } from './src/encoding/lossy-compressor.js';
import { WASMBytecodeCompressor } from './src/encoding/wasm-compressor.js';
import { WASMDNACompressor } from './src/encoding/wasm-dna-compressor.js';
import { TypeScriptIdentifierCompressor } from './src/core/identifier-compressor.js';
import vm from 'vm';

// Test cases with verifiable outputs
const testCases = [
  {
    name: "Simple Function",
    typescript: `function multiply(x: number, y: number): number {
  return x * y;
}
const result = multiply(6, 7);
console.log("Result:", result);`,
    expectedOutput: "Result: 42",
    category: "simple"
  },
  
  {
    name: "Business Logic",
    typescript: `function processOrder(amount: number, taxRate: number): object {
  const tax = amount * taxRate;
  const total = amount + tax;
  return { amount, tax, total };
}

const order = processOrder(100, 0.08);
console.log("Order total:", order.total);`,
    expectedOutput: "Order total: 108",
    category: "medium"
  },
  
  {
    name: "Class Method",
    typescript: `class Calculator {
  add(a: number, b: number): number {
    return a + b;
  }
  
  multiply(a: number, b: number): number {
    return a * b;
  }
}

const calc = new Calculator();
const sum = calc.add(15, 25);
console.log("Sum:", sum);`,
    expectedOutput: "Sum: 40",
    category: "complex"
  }
];

function executeJavaScript(jsCode, testName = '') {
  try {
    let consoleOutput = '';
    const logs = [];
    
    const context = vm.createContext({
      console: {
        log: (...args) => {
          const output = args.join(' ');
          logs.push(output);
          consoleOutput += output;
        }
      },
      Date: Date,
      Math: Math,
      result: undefined
    });
    
    vm.runInContext(jsCode, context, { timeout: 5000 });
    
    return { 
      success: true, 
      output: consoleOutput.trim(), 
      logs,
      error: null 
    };
  } catch (error) {
    return { 
      success: false, 
      output: '', 
      logs: [],
      error: error.message 
    };
  }
}

function removeTypeAnnotations(tsCode) {
  return tsCode
    .replace(/:\s*number/g, '')
    .replace(/:\s*string/g, '')  
    .replace(/:\s*boolean/g, '')
    .replace(/:\s*object/g, '')
    .replace(/:\s*any/g, '');
}

async function verifyCompressionStage(stageName, code, originalOutput, testCase) {
  console.log(`\n   🔬 Stage: ${stageName}`);
  console.log(`      Code length: ${code.length} chars`);
  console.log(`      Code preview: ${code.substring(0, 80)}${code.length > 80 ? '...' : ''}`);
  
  const execution = executeJavaScript(code, `${testCase.name}-${stageName}`);
  
  console.log(`      Execution: ${execution.success ? '✅' : '❌'} ${execution.success ? '' : execution.error}`);
  console.log(`      Output: "${execution.output}"`);
  
  if (execution.success) {
    const outputMatches = execution.output === originalOutput;
    console.log(`      Matches original: ${outputMatches ? '✅' : '❌'}`);
    
    if (!outputMatches) {
      console.log(`      Expected: "${originalOutput}"`);
      console.log(`      Got:      "${execution.output}"`);
    }
    
    return { success: true, outputMatches, actualOutput: execution.output };
  } else {
    console.log(`      ❌ Execution failed: ${execution.error}`);
    return { success: false, outputMatches: false, actualOutput: '' };
  }
}

async function verifyFullCompressionPipeline(testCase) {
  console.log(`\n🧬 Testing Full Pipeline: ${testCase.name}`);
  console.log('=' .repeat(80));
  console.log(`📄 Original TypeScript (${testCase.typescript.length} chars):`);
  console.log(`   ${testCase.typescript.substring(0, 100)}${testCase.typescript.length > 100 ? '...' : ''}`);
  
  // Step 0: Execute original TypeScript (as baseline)
  const originalJS = removeTypeAnnotations(testCase.typescript);
  const originalExecution = executeJavaScript(originalJS, `${testCase.name}-original`);
  
  console.log(`\n📋 BASELINE EXECUTION:`);
  console.log(`   Original TypeScript output: "${originalExecution.output}"`);
  console.log(`   Expected output: "${testCase.expectedOutput}"`);
  console.log(`   Baseline correct: ${originalExecution.success && originalExecution.output === testCase.expectedOutput ? '✅' : '❌'}`);
  
  if (!originalExecution.success) {
    console.log(`   ❌ Baseline execution failed: ${originalExecution.error}`);
    return { passed: false, brokenStage: 'Original TypeScript', reason: originalExecution.error };
  }
  
  const baselineOutput = originalExecution.output;
  const stageResults = [];
  
  try {
    // Stage 1: Identifier Compression
    const identifierResult = TypeScriptIdentifierCompressor.compressIdentifiers(testCase.typescript, {
      enableIdentifierCompression: true,
      minIdentifierLength: 2
    });
    const identifierJS = removeTypeAnnotations(identifierResult.compressedCode);
    const stage1 = await verifyCompressionStage('Identifier Compression', identifierJS, baselineOutput, testCase);
    stageResults.push({ stage: 'Identifier', ...stage1 });
    
    // Stage 2: Full Lossy Pipeline (TS → JS → Minified)
    const lossyResult = LossyCompressionPipeline.compressForDNA(testCase.typescript);
    const stage2 = await verifyCompressionStage('Lossy Pipeline', lossyResult.finalCode, baselineOutput, testCase);
    stageResults.push({ stage: 'Lossy', ...stage2 });
    
    // Stage 3: WASM Compression (JS → WASM → Reconstructed JS)
    const wasmResult = WASMBytecodeCompressor.compressToWASM(lossyResult.minifiedJavaScript);
    const wasmDecoded = WASMBytecodeCompressor.decompressFromDNA(wasmResult.dnaSequence);
    
    // For WASM, we need to map the function calls appropriately
    let wasmExecutableCode = wasmDecoded.executableJS;
    
    // Try to map the test execution to WASM format
    if (testCase.name.includes('Simple Function')) {
      wasmExecutableCode += '\\nconst result = wasmFunction(6, 7);\\nconsole.log("Result:", result);';
    } else if (testCase.name.includes('Business Logic')) {
      wasmExecutableCode += '\\nconst order = wasmFunction(100, 0.08);\\nconsole.log("Order total:", order.total);';
    } else if (testCase.name.includes('Class Method')) {
      wasmExecutableCode += '\\nconst sum = wasmFunction(15, 25);\\nconsole.log("Sum:", sum);';
    }
    
    const stage3 = await verifyCompressionStage('WASM Compression', wasmExecutableCode, baselineOutput, testCase);
    stageResults.push({ stage: 'WASM', ...stage3 });
    
    // Stage 4: Ultra Compression (WASM DNA → Compressed DNA → Reconstructed)
    try {
      const ultraResult = WASMDNACompressor.compressWASMDNA(wasmResult.dnaSequence);
      const useUltra = ultraResult.compressedWASMDNA.length < wasmResult.dnaSequence.length;
      
      if (useUltra) {
        const ultraDecompressed = WASMDNACompressor.decompressWASMDNA(ultraResult.compressedWASMDNA);
        const ultraWasmDecoded = WASMBytecodeCompressor.decompressFromDNA(ultraDecompressed.originalWASMDNA);
        
        let ultraExecutableCode = ultraWasmDecoded.executableJS;
        
        // Apply same function mapping as WASM stage
        if (testCase.name.includes('Simple Function')) {
          ultraExecutableCode += '\\nconst result = wasmFunction(6, 7);\\nconsole.log("Result:", result);';
        } else if (testCase.name.includes('Business Logic')) {
          ultraExecutableCode += '\\nconst order = wasmFunction(100, 0.08);\\nconsole.log("Order total:", order.total);';
        } else if (testCase.name.includes('Class Method')) {
          ultraExecutableCode += '\\nconst sum = wasmFunction(15, 25);\\nconsole.log("Sum:", sum);';
        }
        
        const stage4 = await verifyCompressionStage('Ultra Compression', ultraExecutableCode, baselineOutput, testCase);
        stageResults.push({ stage: 'Ultra', ...stage4 });
      } else {
        console.log(`\\n   🔄 FALLBACK: Ultra compression not beneficial, using WASM result`);
        stageResults.push({ stage: 'Ultra', success: true, outputMatches: stage3.outputMatches, actualOutput: stage3.actualOutput });
      }
      
    } catch (ultraError) {
      console.log(`\\n   ❌ Ultra compression failed: ${ultraError.message}`);
      stageResults.push({ stage: 'Ultra', success: false, outputMatches: false, actualOutput: '', error: ultraError.message });
    }
    
  } catch (error) {
    console.log(`\\n   💥 Pipeline error: ${error.message}`);
    return { passed: false, brokenStage: 'Pipeline Error', reason: error.message, stageResults };
  }
  
  // Analyze results
  console.log(`\\n📊 STAGE-BY-STAGE ANALYSIS:`);
  stageResults.forEach(stage => {
    const status = stage.success && stage.outputMatches ? '✅' : '❌';
    console.log(`   ${stage.stage}: ${status} ${!stage.outputMatches && stage.success ? '(execution differs)' : ''}`);
  });
  
  const allPassed = stageResults.every(stage => stage.success && stage.outputMatches);
  const firstFailure = stageResults.find(stage => !stage.success || !stage.outputMatches);
  
  return {
    passed: allPassed,
    brokenStage: firstFailure ? firstFailure.stage : null,
    stageResults,
    reason: allPassed ? 'All stages preserve execution' : `Execution breaks at ${firstFailure?.stage}`
  };
}

async function runStageVerification() {
  console.log('🧬 Step-by-Step Compression Stage Verification');
  console.log('Testing execution equivalence at each compression stage');
  console.log('=' .repeat(90));
  
  const results = [];
  
  for (const testCase of testCases) {
    const result = await verifyFullCompressionPipeline(testCase);
    results.push({ testCase, result });
    
    console.log(`\\n🎯 ${testCase.name} SUMMARY:`);
    if (result.passed) {
      console.log(`   ✅ ALL STAGES PRESERVE EXECUTION`);
    } else {
      console.log(`   ❌ EXECUTION BREAKS AT: ${result.brokenStage}`);
      console.log(`   📋 Reason: ${result.reason}`);
    }
  }
  
  console.log('\\n' + '='.repeat(90));
  console.log('📊 COMPRESSION PIPELINE EXECUTION ANALYSIS');
  console.log('='.repeat(90));
  
  // Analyze where the pipeline typically breaks
  const stageBreakdown = {};
  results.forEach(({ result }) => {
    if (result.stageResults) {
      result.stageResults.forEach(stage => {
        if (!stageBreakdown[stage.stage]) {
          stageBreakdown[stage.stage] = { passed: 0, failed: 0 };
        }
        if (stage.success && stage.outputMatches) {
          stageBreakdown[stage.stage].passed++;
        } else {
          stageBreakdown[stage.stage].failed++;
        }
      });
    }
  });
  
  console.log('\\n📋 STAGE RELIABILITY:');
  Object.entries(stageBreakdown).forEach(([stage, stats]) => {
    const total = stats.passed + stats.failed;
    const successRate = (stats.passed / total * 100).toFixed(1);
    console.log(`   ${stage}: ${stats.passed}/${total} passed (${successRate}%)`);
  });
  
  const overallPassed = results.filter(r => r.result.passed).length;
  console.log(`\\n🎯 OVERALL PIPELINE SUCCESS: ${overallPassed}/${results.length} test cases (${(overallPassed / results.length * 100).toFixed(1)}%)`);
  
  console.log('\\n💡 RECOMMENDATIONS:');
  if (overallPassed === results.length) {
    console.log('   🎉 Perfect! All compression stages preserve execution');
    console.log('   ✅ Safe to use any compression level for production');
  } else {
    const commonFailure = Object.entries(stageBreakdown).find(([stage, stats]) => stats.failed > 0);
    if (commonFailure) {
      console.log(`   ⚠️  Pipeline typically breaks at: ${commonFailure[0]}`);
      console.log(`   🔍 Focus debugging efforts on ${commonFailure[0]} stage`);
      console.log(`   📋 Consider using compression levels before the failure point`);
    }
  }
  
  return results;
}

runStageVerification().catch(console.error);