import { FilesystemMetadataEncoder } from './src/encoding/filesystem-metadata-encoder.js';

// Example distributed biological filesystem
const biologicalFilesystem = [
  {
    file_id: 'f47ac10b-58cc-4372-a567-0e02b2c3d479',
    name: 'user-service.ts',
    type: 'file',
    size: 2547,
    created: new Date('2024-01-15'),
    modified: new Date('2024-01-20'),
    hash: 'sha256:abc123...',
    content_id: 'content-uuid-001',
    parent_id: 'dir-services-uuid',
    dna_organism: 'organism-rack-001',
    dna_location: 'sector-A-slot-042',
    replica_count: 3
  },
  
  {
    file_id: 'dir-services-uuid', 
    name: 'services',
    type: 'directory',
    created: new Date('2024-01-10'),
    modified: new Date('2024-01-20'),
    parent_id: 'dir-src-uuid',
    ref_children: ['f47ac10b-58cc-4372-a567-0e02b2c3d479', 'auth-service-uuid'],
    dna_organism: 'organism-rack-001',
    dna_location: 'sector-A-slot-001'
  },
  
  {
    file_id: 'auth-service-uuid',
    name: 'auth-service.ts', 
    type: 'file',
    size: 1823,
    created: new Date('2024-01-12'),
    modified: new Date('2024-01-18'),
    hash: 'sha256:def456...',
    content_id: 'content-uuid-002',
    parent_id: 'dir-services-uuid',
    ref_file: 'f47ac10b-58cc-4372-a567-0e02b2c3d479', // References user-service
    dna_organism: 'organism-rack-002', // Different organism!
    dna_location: 'sector-B-slot-018',
    replica_count: 2
  }
];

console.log('🧬 Biological Distributed Filesystem Test');
console.log('=' .repeat(60));

console.log('📂 Sample Distributed Filesystem:');
biologicalFilesystem.forEach((entry, index) => {
  console.log(`\\n${index + 1}. ${entry.name} (${entry.type})`);
  console.log(`   UUID: ${entry.file_id}`);
  console.log(`   Parent: ${entry.parent_id || 'root'}`);
  console.log(`   Storage: ${entry.dna_organism} @ ${entry.dna_location}`);
  console.log(`   Size: ${entry.size || 0} bytes`);
  
  if (entry.ref_children) {
    console.log(`   Children: ${entry.ref_children.length} files`);
  }
  
  if (entry.ref_file) {
    console.log(`   References: ${entry.ref_file}`);
  }
});

console.log('\\n🧬 Testing Metadata Compression:');

try {
  // Test encoding individual file metadata
  const testFile = biologicalFilesystem[0];
  const encoded = FilesystemMetadataEncoder.encodeFilesystem([testFile], {
    rootPath: 'biological-fs-root',
    filesystemType: 'BioDNA-FS',
    totalFiles: 3,
    totalDirectories: 1,
    totalSize: 4370,
    createdBy: 'ts-to-dna-encoder',
    createdAt: new Date(),
    version: '1.0.0',
    compressionMethod: 'metadata-submotifs',
    originalSize: 4370,
    compressedSize: 0, // Will be calculated
    overallHash: 'fs-hash-12345',
    checksumMethod: 'CRC32'
  });
  
  console.log(`\\nEncoded filesystem metadata: ${encoded.length} bases`);
  console.log(`Preview: ${encoded.substring(0, 80)}...`);
  
  // Estimate compression benefits
  const estimate = FilesystemMetadataEncoder.estimateFilesystemCompression(biologicalFilesystem);
  console.log(`\\n📊 Compression Estimation:`);
  console.log(`   Total files: ${estimate.totalFiles}`);
  console.log(`   Naive metadata size: ${estimate.naiveMetadataSize} bases`);
  console.log(`   Compressed metadata: ${estimate.estimatedMetadataSize} bases`);
  console.log(`   Compression ratio: ${(estimate.compressionRatio * 100).toFixed(1)}%`);
  console.log(`   Space savings: ${estimate.spaceSavings} bases`);
  
  console.log('\\n🎯 Biological Filesystem Benefits:');
  console.log('   • Files identified by UUID (distributed storage friendly)');
  console.log('   • No hierarchical path dependencies (resilient to partial loss)');
  console.log('   • Biological storage metadata (organism, location, replicas)');
  console.log('   • Content references by ID (large files can be sharded)');
  console.log('   • Cross-file references preserved (import/export relationships)');
  
} catch (error) {
  console.error('❌ Filesystem encoding failed:', error.message);
}

console.log('\\n💡 Use Cases for Biological Filesystem:');
console.log('• **Long-term code archival**: Store entire repositories in DNA');
console.log('• **Distributed computing**: Files spread across multiple organisms');
console.log('• **Disaster recovery**: Redundant biological storage');
console.log('• **Space missions**: Ultra-long-term software preservation');
console.log('• **Digital archaeology**: Preserve human software knowledge');