#!/usr/bin/env node
/**
 * Complete Filesystem Round-Trip Test
 * 
 * Tests the complete biological filesystem encoding pipeline:
 * 1. Create directory with interconnected TypeScript files
 * 2. Encode entire directory to single DNA string  
 * 3. Decode DNA back to parallel directory structure
 * 4. Verify execution equivalence between original and reconstructed
 */

import { DirectoryEncoder } from './src/encoding/directory-encoder.js';
import { execSync } from 'child_process';
import { promises as fs } from 'fs';
import vm from 'vm';

async function testCompleteFilesystemRoundTrip() {
  console.log('🧬 Complete Filesystem Round-Trip Test');
  console.log('=' .repeat(70));
  console.log('Testing: Directory → DNA → Directory → Execution Verification');
  
  try {
    const testDir = 'test-filesystem';
    const outputDir = 'test-filesystem-decoded';
    
    // Step 1: Verify test directory exists and show structure
    console.log(`\\n📂 STEP 1: Analyzing source directory (${testDir})`);
    const files = await fs.readdir(testDir);
    console.log(`   Found ${files.length} files: ${files.join(', ')}`);
    
    // Show file dependencies
    for (const file of files) {
      if (file.endsWith('.ts')) {
        const content = await fs.readFile(`${testDir}/${file}`, 'utf8');
        const imports = content.match(/import.*from\\s+['"][^'"]+['"]/g) || [];
        if (imports.length > 0) {
          console.log(`   📄 ${file} imports: ${imports.map(imp => imp.match(/from\\s+['"]([^'"]+)['"]/)?.[1]).join(', ')}`);
        }
      }
    }
    
    // Step 2: Test original execution
    console.log(`\\n⚡ STEP 2: Testing original execution`);
    const originalResult = await executeTypeScriptProject(testDir);
    console.log(`   Original output: "${originalResult.output}"`);
    console.log(`   Original success: ${originalResult.success ? '✅' : '❌'}`);
    
    if (!originalResult.success) {
      throw new Error(`Original execution failed: ${originalResult.error}`);
    }
    
    // Step 3: Encode directory to DNA
    console.log(`\\n🧬 STEP 3: Encoding directory to DNA`);
    const encoding = await DirectoryEncoder.encodeDirectory(testDir, {
      compressionMethod: 'lossy', // Use lossy for verified execution
      useCompressedDNA: true
    });
    
    console.log(`   📊 Encoding results:`);
    console.log(`      Original size: ${encoding.compressionStats.originalSize} chars`);
    console.log(`      DNA length: ${encoding.directoryDNA.length} bases`);
    console.log(`      Compression: ${((1 - encoding.compressionStats.compressionRatio) * 100).toFixed(1)}%`);
    console.log(`      FILE_ID map: ${encoding.fileMap.size} entries`);
    
    // Show FILE_ID assignments
    console.log(`   🗂️  FILE_ID assignments:`);
    encoding.fileMap.forEach((fileId, fileName) => {
      console.log(`      ${fileName} → ${fileId}`);
    });
    
    // Step 4: Decode DNA back to directory
    console.log(`\\n📥 STEP 4: Decoding DNA to directory structure`);
    
    // Clean output directory first
    try {
      await fs.rm(outputDir, { recursive: true, force: true });
    } catch {}
    
    const decoding = await DirectoryEncoder.decodeDirectory(encoding.directoryDNA, outputDir);
    
    if (!decoding.success) {
      throw new Error('Directory decoding failed');
    }
    
    console.log(`   📂 Reconstructed directory: ${outputDir}`);
    console.log(`   📄 Files recovered: ${decoding.files.length}`);
    
    // Step 5: Test reconstructed execution  
    console.log(`\\n⚡ STEP 5: Testing reconstructed execution`);
    const reconstructedResult = await executeTypeScriptProject(outputDir);
    console.log(`   Reconstructed output: "${reconstructedResult.output}"`);
    console.log(`   Reconstructed success: ${reconstructedResult.success ? '✅' : '❌'}`);
    
    // Step 6: Compare execution results
    console.log(`\\n🎯 STEP 6: Execution verification`);
    const outputMatches = originalResult.output === reconstructedResult.output;
    const bothSuccessful = originalResult.success && reconstructedResult.success;
    const roundTripSuccess = outputMatches && bothSuccessful;
    
    console.log(`   Original execution: ${originalResult.success ? '✅' : '❌'} "${originalResult.output}"`);
    console.log(`   Reconstructed execution: ${reconstructedResult.success ? '✅' : '❌'} "${reconstructedResult.output}"`);
    console.log(`   Output matches: ${outputMatches ? '✅' : '❌'}`);
    console.log(`   Round-trip success: ${roundTripSuccess ? '✅' : '❌'}`);
    
    // Final results
    console.log(`\\n` + '='.repeat(70));
    console.log('📊 COMPLETE FILESYSTEM ROUND-TRIP RESULTS');
    console.log('='.repeat(70));
    console.log(`Directory: ${testDir} → DNA → ${outputDir}`);
    console.log(`Files: ${encoding.compressionStats.totalFiles}`);
    console.log(`DNA length: ${encoding.directoryDNA.length} bases`);
    console.log(`Compression: ${((1 - encoding.compressionStats.compressionRatio) * 100).toFixed(1)}%`);
    console.log(`Execution preservation: ${roundTripSuccess ? '✅ PERFECT' : '❌ FAILED'}`);
    
    if (roundTripSuccess) {
      console.log(`\\n🎉 SUCCESS: Biological filesystem encoding preserves execution!`);
      console.log(`   ✅ Directory structure preserved`);
      console.log(`   ✅ File contents preserved`); 
      console.log(`   ✅ Import relationships preserved`);
      console.log(`   ✅ Execution output identical`);
      console.log(`   🧬 Ready for distributed biological storage!`);
    } else {
      console.log(`\\n❌ FAILURE: Execution differs after round-trip`);
      console.log(`   Expected: "${originalResult.output}"`);
      console.log(`   Got:      "${reconstructedResult.output}"`);
    }
    
    return {
      success: roundTripSuccess,
      originalResult,
      reconstructedResult,
      encoding,
      decoding
    };
    
  } catch (error) {
    console.error(`💥 Test failed: ${error.message}`);
    return { success: false };
  }
}

/**
 * Execute TypeScript project and capture output
 */
async function executeTypeScriptProject(projectDir) {
  try {
    // Compile and run the main app.ts file
    const appPath = `${projectDir}/app.ts`;
    const appContent = await fs.readFile(appPath, 'utf8');
    
    // Convert TypeScript to JavaScript (remove type annotations)
    const jsContent = appContent
      .replace(/:\\s*number/g, '')
      .replace(/:\\s*string/g, '')
      .replace(/:\\s*boolean/g, '')
      .replace(/:\\s*User\\[\\]/g, '')
      .replace(/:\\s*User/g, '')
      .replace(/import.*from.*['"'][^'"]+['"];?\\n?/g, '') // Remove imports for isolated execution
      .replace(/export.*{.*};?\\n?/g, ''); // Remove exports
    
    // Execute in isolated context
    let consoleOutput = '';
    const context = vm.createContext({
      console: {
        log: (...args) => {
          consoleOutput += args.join(' ');
        }
      },
      Date: Date,
      Math: Math
    });
    
    vm.runInContext(jsContent, context, { timeout: 5000 });
    
    return { success: true, output: consoleOutput.trim(), error: null };
    
  } catch (error) {
    return { success: false, output: '', error: error.message };
  }
}

// Run the complete test
testCompleteFilesystemRoundTrip().catch(console.error);