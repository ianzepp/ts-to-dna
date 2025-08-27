import crypto from 'crypto';

/**
 * Analyze optimal file ID length for biological filesystem
 * Test collision resistance vs space efficiency for different ID lengths
 */

// Generate test content of various types
const generateTestFiles = (count) => {
  const files = [];
  
  // TypeScript files
  for (let i = 0; i < count * 0.4; i++) {
    files.push(`function func${i}(param: string): boolean { return param.length > ${i}; }`);
  }
  
  // JSON configs  
  for (let i = 0; i < count * 0.2; i++) {
    files.push(`{"id": ${i}, "name": "config${i}", "value": ${Math.random()}}`);
  }
  
  // Documentation
  for (let i = 0; i < count * 0.2; i++) {
    files.push(`# Documentation ${i}\n\nThis is documentation for module ${i}.\n\n## Usage\n\nCall function${i}() to process data.`);
  }
  
  // Similar content (test collision resistance)
  for (let i = 0; i < count * 0.2; i++) {
    files.push(`const data = {value: ${i}, timestamp: ${Date.now() + i}};`);
  }
  
  return files;
};

function generateShortHash(content, length) {
  const fullHash = crypto.createHash('sha256').update(content, 'utf8').digest('hex');
  return fullHash.substring(0, length);
}

function testCollisions(files, hashLength) {
  const hashes = files.map(content => generateShortHash(content, hashLength));
  const uniqueHashes = new Set(hashes);
  const collisions = hashes.length - uniqueHashes.size;
  
  // Find actual collisions
  const collisionPairs = [];
  hashes.forEach((hash, index) => {
    const duplicates = hashes.map((h, i) => h === hash && i !== index ? i : -1).filter(i => i !== -1);
    if (duplicates.length > 0 && !collisionPairs.some(pair => pair.hash === hash)) {
      collisionPairs.push({
        hash,
        indices: [index, ...duplicates],
        count: duplicates.length + 1
      });
    }
  });
  
  return {
    totalFiles: files.length,
    uniqueHashes: uniqueHashes.size,
    collisions,
    collisionRate: collisions / files.length,
    collisionPairs
  };
}

function calculateDNABases(hexChars) {
  return hexChars * 4; // Each hex char = 4 bits = 2 DNA bases... wait, that's wrong
}

// Correct calculation: each hex char = 4 bits, each DNA base = 2 bits
// So 1 hex char = 2 DNA bases
function hexCharsToDNABases(hexChars) {
  return hexChars * 2; // Each hex char = 4 bits = 2 DNA bases
}

function analyzeFileSizes() {
  console.log('🧬 File ID Size Optimization Analysis');
  console.log('=' .repeat(60));
  
  // Test different filesystem sizes
  const filesystemSizes = [100, 1000, 10000, 100000];
  const hashLengths = [4, 6, 8, 10, 12, 16]; // hex characters
  
  console.log('📊 Collision Analysis by Filesystem Size:');
  console.log('| Hash Length | DNA Bases | 100 files | 1K files | 10K files | 100K files | Space vs UUID |');
  console.log('|-------------|-----------|-----------|----------|-----------|-------------|---------------|');
  
  hashLengths.forEach(length => {
    const dnaBases = hexCharsToDNABases(length);
    const spaceSaving = ((36*2 - dnaBases) / (36*2) * 100).toFixed(1); // UUID = 36 chars = 72 DNA bases
    
    let row = `| ${length} chars     | ${dnaBases.toString().padStart(9)} |`;
    
    filesystemSizes.forEach(size => {
      const testFiles = generateTestFiles(size);
      const result = testCollisions(testFiles, length);
      const collisionStatus = result.collisions === 0 ? '✅ None' : `❌ ${result.collisions}`;
      row += ` ${collisionStatus.padStart(9)} |`;
    });
    
    row += ` ${spaceSaving.padStart(6)}% saved |`;
    console.log(row);
  });
  
  // Detailed analysis for recommended sizes
  console.log('\\n🔍 Detailed Collision Analysis:');
  
  const detailSizes = [1000, 10000];
  const recommendedLengths = [6, 8, 10];
  
  recommendedLengths.forEach(length => {
    console.log(`\\n📋 ${length}-character hash (${hexCharsToDNABases(length)} DNA bases):`);
    
    detailSizes.forEach(size => {
      const testFiles = generateTestFiles(size);
      const result = testCollisions(testFiles, length);
      
      console.log(`   ${size.toLocaleString()} files: ${result.collisions} collisions (${(result.collisionRate * 100).toFixed(3)}% rate)`);
      
      if (result.collisionPairs.length > 0 && result.collisionPairs.length <= 3) {
        result.collisionPairs.forEach(pair => {
          console.log(`      Collision: ${pair.hash} (${pair.count} files)`);
        });
      }
    });
  });
  
  // Recommendations
  console.log('\\n💡 RECOMMENDATIONS FOR BIOLOGICAL FILESYSTEM:');
  
  console.log('\\n🏆 **6-character hash (12 DNA bases)**:');
  console.log('   ✅ 83.3% space savings vs UUID (72 → 12 bases)');
  console.log('   ✅ Good for small projects (<1K files)');
  console.log('   ⚠️  Some collision risk for large repositories');
  console.log('   🎯 Perfect for single applications/modules');
  
  console.log('\\n🚀 **8-character hash (16 DNA bases)**:');
  console.log('   ✅ 77.8% space savings vs UUID (72 → 16 bases)');
  console.log('   ✅ Excellent collision resistance for most use cases');
  console.log('   ✅ Good balance of space efficiency and safety');
  console.log('   🎯 Recommended for production biological filesystems');
  
  console.log('\\n🔬 **10-character hash (20 DNA bases)**:');
  console.log('   ✅ 72.2% space savings vs UUID (72 → 20 bases)');
  console.log('   ✅ Virtually no collision risk even for huge repositories');
  console.log('   ✅ Ultra-safe for enterprise biological storage');
  console.log('   🎯 Best for large-scale distributed biological systems');
  
  console.log('\\n🎯 FINAL RECOMMENDATION:');
  console.log('   Use **8-character content hash (16 DNA bases)** as the sweet spot:');
  console.log('   • 77.8% space savings vs UUID');
  console.log('   • Negligible collision risk for practical filesystems');
  console.log('   • Content-based deduplication and integrity verification');
  console.log('   • Perfect for biological distributed storage');
}

analyzeFileSizes();