#!/usr/bin/env node
/**
 * Meta-Compression Execution Test Suite
 * Verifies that meta-compressed DNA sequences produce the same output as original TypeScript
 */

import { LossyCompressionPipeline } from './src/encoding/lossy-compressor.js';
import { WASMBytecodeCompressor } from './src/encoding/wasm-compressor.js';
import { DNAMetaCompressor } from './src/encoding/dna-meta-compressor.js';
import vm from 'vm';

const executionTestCases = [
  // === DETERMINISTIC FUNCTIONS WITH VERIFIABLE OUTPUT ===
  {
    name: "Simple Addition",
    typescript: "function add(a: number, b: number) { return a + b; }",
    testCall: "add(5, 3)",
    expectedOutput: 8,
    category: "arithmetic"
  },
  
  {
    name: "Multiplication",
    typescript: "function multiply(x: number, y: number) { return x * y; }",
    testCall: "multiply(4, 7)",
    expectedOutput: 28,
    category: "arithmetic"
  },
  
  {
    name: "Complex Calculation",
    typescript: "function calculate(a: number, b: number) { return (a + b) * 2 - 1; }",
    testCall: "calculate(3, 4)",
    expectedOutput: 13, // (3+4)*2-1 = 13
    category: "complex"
  },
  
  {
    name: "Conditional Logic",
    typescript: "function isEven(n: number) { return n % 2 === 0; }",
    testCall: "isEven(6)",
    expectedOutput: true,
    category: "logic"
  },
  
  {
    name: "String Length",
    typescript: "function getLength(s: string) { return s.length; }",
    testCall: 'getLength("hello")',
    expectedOutput: 5,
    category: "string"
  },
  
  {
    name: "Math Operations",
    typescript: "function square(n: number) { return n * n; }",
    testCall: "square(9)",
    expectedOutput: 81,
    category: "arithmetic"
  },
  
  {
    name: "Multiple Parameters",
    typescript: "function average(a: number, b: number, c: number) { return (a + b + c) / 3; }",
    testCall: "average(10, 20, 30)",
    expectedOutput: 20,
    category: "complex"
  },
  
  {
    name: "Zero Handling",
    typescript: "function addOne(n: number) { return n + 1; }",
    testCall: "addOne(0)",
    expectedOutput: 1,
    category: "edge"
  },
  
  {
    name: "Negative Numbers",
    typescript: "function negate(n: number) { return -n; }",
    testCall: "negate(42)",
    expectedOutput: -42,
    category: "edge"
  },
  
  {
    name: "Boolean Return",
    typescript: "function isPositive(n: number) { return n > 0; }",
    testCall: "isPositive(5)",
    expectedOutput: true,
    category: "logic"
  }
];

/**
 * Execute JavaScript code safely and capture output
 */
function executeJavaScript(jsCode, testCall) {
  try {
    // Create a safe execution context
    const context = vm.createContext({
      console: {
        log: (...args) => args.join(' '), // Capture console.log output
        error: (...args) => args.join(' ')
      },
      Math: Math,
      result: undefined
    });
    
    // Execute the function definition + test call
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

/**
 * Execute TypeScript by compiling it first
 */
function executeTypeScript(tsCode, testCall) {
  try {
    // Simple TypeScript to JavaScript conversion for testing
    // Remove type annotations for execution
    let jsCode = tsCode
      .replace(/:\s*number/g, '')
      .replace(/:\s*string/g, '')
      .replace(/:\s*boolean/g, '')
      .replace(/:\s*any/g, '');
    
    return executeJavaScript(jsCode, testCall);
  } catch (error) {
    return { success: false, result: null, error: error.message };
  }
}

/**
 * Test meta-compression pipeline end-to-end
 */
async function testMetaCompressionExecution(testCase) {
  const results = {
    testCase,
    originalExecution: null,
    metaCompressedExecution: null,
    compressionStats: null,
    passed: false,
    issues: []
  };
  
  try {
    // 1. Execute original TypeScript
    console.log(`📋 Testing: ${testCase.name}`);
    console.log(`   TypeScript: ${testCase.typescript}`);
    console.log(`   Test call: ${testCase.testCall}`);
    console.log(`   Expected: ${testCase.expectedOutput}`);
    
    const originalResult = executeTypeScript(testCase.typescript, testCase.testCall);
    results.originalExecution = originalResult;
    
    if (!originalResult.success) {
      results.issues.push(`Original TypeScript execution failed: ${originalResult.error}`);
      return results;
    }
    
    console.log(`   Original result: ${originalResult.result}`);
    
    // 2. Apply full meta-compression pipeline
    const lossyResult = LossyCompressionPipeline.compressForDNA(testCase.typescript);
    const wasmResult = WASMBytecodeCompressor.compressToWASM(lossyResult.minifiedJavaScript);
    const metaResult = DNAMetaCompressor.compressDNA(wasmResult.dnaSequence);
    
    results.compressionStats = {
      originalLength: testCase.typescript.length,
      wasmDnaLength: wasmResult.dnaSequence.length,
      metaCompressedLength: metaResult.compressedDNA.length,
      totalReduction: ((1 - metaResult.compressedDNA.length / (testCase.typescript.length * 4)) * 100),
      dnaLevelReduction: ((1 - metaResult.compressionRatio) * 100)
    };
    
    console.log(`   Compression: ${testCase.typescript.length} chars → ${wasmResult.dnaSequence.length} bases → ${metaResult.compressedDNA.length} bases`);
    console.log(`   Total reduction: ${results.compressionStats.totalReduction.toFixed(1)}%`);
    
    // 3. Decompress and execute the meta-compressed result
    // For this test, we'll decode the WASM and execute the reconstructed JavaScript
    const decompressedDNA = DNAMetaCompressor.decompressDNA(metaResult.compressedDNA);
    const wasmDecoded = WASMBytecodeCompressor.decompressFromDNA(decompressedDNA);
    
    console.log(`   Reconstructed JS: ${wasmDecoded.executableJS.substring(0, 50)}...`);
    
    // Execute the reconstructed JavaScript with parameter mapping
    const reconstructedResult = executeReconstructedWASM(wasmDecoded.executableJS, testCase.testCall);
    results.metaCompressedExecution = reconstructedResult;
    
    if (!reconstructedResult.success) {
      results.issues.push(`Meta-compressed execution failed: ${reconstructedResult.error}`);
      return results;
    }
    
    console.log(`   Meta-compressed result: ${reconstructedResult.result}`);
    
    // 4. Compare results
    const outputMatches = originalResult.result === reconstructedResult.result;
    const expectedMatches = originalResult.result === testCase.expectedOutput;
    
    if (outputMatches && expectedMatches) {
      results.passed = true;
      console.log(`   ✅ PASSED - Output matches original and expected value`);
    } else {
      if (!expectedMatches) {
        results.issues.push(`Original execution result ${originalResult.result} != expected ${testCase.expectedOutput}`);
      }
      if (!outputMatches) {
        results.issues.push(`Meta-compressed result ${reconstructedResult.result} != original ${originalResult.result}`);
      }
      console.log(`   ❌ FAILED - Output mismatch`);
    }
    
  } catch (error) {
    results.issues.push(`Test execution failed: ${error.message}`);
    console.log(`   💥 ERROR: ${error.message}`);
  }
  
  return results;
}

/**
 * Execute reconstructed WASM JavaScript with parameter mapping
 */
function executeReconstructedWASM(wasmJS, originalTestCall) {
  try {
    // Parse the original test call to extract function name and parameters
    const callMatch = originalTestCall.match(/(\w+)\((.*)\)/);
    if (!callMatch) {
      throw new Error('Could not parse test call');
    }
    
    const [, funcName, params] = callMatch;
    
    // The WASM function is always named 'wasmFunction' with param0, param1, etc.
    const testCall = `wasmFunction(${params})`;
    
    return executeJavaScript(wasmJS, testCall);
  } catch (error) {
    return { success: false, result: null, error: error.message };
  }
}

/**
 * Run the complete meta-compression execution test suite
 */
async function runMetaCompressionTestSuite() {
  console.log('🧬 Meta-Compression Execution Test Suite');
  console.log('=' .repeat(70));
  console.log('Verifying that meta-compressed DNA sequences produce the same output as original TypeScript\n');

  const results = [];
  let passed = 0;
  let failed = 0;

  for (const [index, testCase] of executionTestCases.entries()) {
    console.log(`\n📋 Test ${index + 1}/${executionTestCases.length}: ${testCase.name}`);
    
    const result = await testMetaCompressionExecution(testCase);
    results.push(result);
    
    if (result.passed) {
      passed++;
    } else {
      failed++;
      result.issues.forEach(issue => {
        console.log(`      ❌ ${issue}`);
      });
    }
  }

  // Summary Report
  console.log('\n' + '='.repeat(70));
  console.log('📊 META-COMPRESSION EXECUTION TEST SUMMARY');
  console.log('='.repeat(70));
  console.log(`Total Tests: ${executionTestCases.length}`);
  console.log(`✅ Passed: ${passed}`);
  console.log(`❌ Failed: ${failed}`);
  console.log(`📈 Success Rate: ${(passed / executionTestCases.length * 100).toFixed(1)}%`);

  // Category breakdown
  const categories = ['arithmetic', 'complex', 'logic', 'string', 'edge'];
  console.log('\n📋 RESULTS BY CATEGORY:');
  categories.forEach(category => {
    const categoryTests = results.filter(r => r.testCase.category === category);
    const categoryPassed = categoryTests.filter(r => r.passed).length;
    if (categoryTests.length > 0) {
      console.log(`   ${category}: ${categoryPassed}/${categoryTests.length} passed`);
    }
  });

  // Compression statistics
  const successfulTests = results.filter(r => r.passed && r.compressionStats);
  if (successfulTests.length > 0) {
    const avgTotalReduction = successfulTests.reduce((sum, r) => sum + r.compressionStats.totalReduction, 0) / successfulTests.length;
    const avgDnaReduction = successfulTests.reduce((sum, r) => sum + r.compressionStats.dnaLevelReduction, 0) / successfulTests.length;
    
    console.log('\n🚀 COMPRESSION PERFORMANCE (Successful Tests):');
    console.log(`   Average total compression: ${avgTotalReduction.toFixed(1)}%`);
    console.log(`   Average DNA-level compression: ${avgDnaReduction.toFixed(1)}%`);
    console.log(`   Meta-compression adds ~${avgDnaReduction.toFixed(1)}% additional efficiency`);
  }

  // Recommendations
  console.log('\n💡 ANALYSIS & RECOMMENDATIONS:');
  if (passed === executionTestCases.length) {
    console.log('   🎉 PERFECT! Meta-compression preserves execution correctness 100%');
    console.log('   ✅ Production ready for all function types tested');
    console.log('   🚀 Safe to use meta-compression for maximum efficiency');
  } else if (passed / executionTestCases.length >= 0.8) {
    console.log('   ✅ Excellent! Meta-compression works for most function types');
    console.log('   ⚠️  Review failed cases for specific limitations');
    console.log('   💡 Consider meta-compression for supported function patterns');
  } else {
    console.log('   ⚠️  Meta-compression has significant limitations');
    console.log('   🔍 Review implementation for systematic issues');
    console.log('   📋 Focus on WASM compression without meta-layer for now');
  }

  // Save detailed results
  await import('fs').then(fs => 
    fs.promises.writeFile('meta-compression-execution-results.json', JSON.stringify(results, null, 2))
  );
  console.log('\n💾 Detailed results saved to: meta-compression-execution-results.json');

  return { passed, failed, results, successRate: (passed / executionTestCases.length) };
}

// Run the test suite
runMetaCompressionTestSuite().catch(console.error);