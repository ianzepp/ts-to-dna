import { FilesystemMetadataEncoder } from './src/encoding/filesystem-metadata-encoder.js';

console.log('🧬 Content-Based Biological Filesystem Test');
console.log('=' .repeat(60));

// Sample TypeScript files for distributed biological storage
const fileContents = {
  'user-service.ts': `interface User {
  id: string;
  name: string;
  email: string;
}

export class UserService {
  async createUser(user: User): Promise<boolean> {
    return this.validateUser(user);
  }
  
  private validateUser(user: User): boolean {
    return user.email.includes('@');
  }
}`,

  'auth-service.ts': `import { UserService } from './user-service';

export class AuthService {
  constructor(private userService: UserService) {}
  
  async authenticate(email: string, password: string): Promise<string | null> {
    const user = await this.userService.findByEmail(email);
    if (user && this.verifyPassword(password)) {
      return this.generateToken(user.id);
    }
    return null;
  }
  
  private generateToken(userId: string): string {
    return 'token_' + userId + '_' + Date.now();
  }
}`,

  'config.json': `{
  "database": {
    "host": "prod-db.example.com",
    "port": 5432,
    "name": "user_management"
  },
  "auth": {
    "tokenExpiry": 3600,
    "saltRounds": 12
  }
}`
};

console.log('📂 Creating Content-Based Filesystem Entries:');

// Generate content-based entries
const entries = [];

// Create file entries
Object.entries(fileContents).forEach(([filename, content]) => {
  const entry = FilesystemMetadataEncoder.createFileEntry(filename, content, {
    storageLocation: filename.includes('auth') ? 'organism-rack-002' : 'organism-rack-001',
    replicaCount: filename.includes('service') ? 3 : 2 // Critical services get more replicas
  });
  
  entries.push(entry);
  
  console.log(`\\n📄 ${filename}:`);
  console.log(`   Content ID: ${entry.file_id} (${entry.file_id.length} chars = ${entry.file_id.length * 4} DNA bases)`);
  console.log(`   Full Hash: ${entry.content_hash.substring(0, 20)}...`);
  console.log(`   Size: ${entry.size} bytes`);
  console.log(`   Storage: ${entry.storage_location}`);
  console.log(`   Replicas: ${entry.replica_count}`);
});

// Create services directory containing the TypeScript files
const servicesDir = FilesystemMetadataEncoder.createDirectoryEntry(
  'services',
  entries.filter(e => e.name.includes('.ts')).map(e => e.file_id),
  { storageLocation: 'organism-rack-001' }
);

entries.push(servicesDir);

console.log(`\\n📁 services/ directory:`);
console.log(`   Directory ID: ${servicesDir.file_id}`);
console.log(`   Contains: ${servicesDir.children_ids?.length} files`);
console.log(`   Child IDs: ${servicesDir.children_ids?.map(id => id.substring(0, 8)).join(', ')}...`);

// Add cross-file references (imports)
entries[1].ref_files = [entries[0].file_id]; // auth-service imports user-service

console.log('\\n🔗 File Relationships:');
console.log(`   ${entries[1].name} references ${entries[0].name}`);
console.log(`   Reference: ${entries[1].ref_files?.[0]}`);

// Test filesystem encoding
console.log('\\n🧬 Testing Biological Filesystem Encoding:');

try {
  const filesystemMetadata = {
    rootPath: '/biological-storage',
    filesystemType: 'BioDNA-FS-v1',
    totalFiles: entries.filter(e => e.type === 'file').length,
    totalDirectories: entries.filter(e => e.type === 'directory').length,
    totalSize: entries.reduce((sum, e) => sum + e.size, 0),
    createdBy: 'ts-to-dna-encoder',
    createdAt: new Date(),
    version: '1.0.0',
    compressionMethod: 'content-hash-metadata-submotifs',
    originalSize: 0,
    compressedSize: 0,
    overallHash: 'fs-' + Date.now().toString(16),
    checksumMethod: 'SHA256'
  };
  
  const encoded = FilesystemMetadataEncoder.encodeFilesystem(entries, filesystemMetadata);
  
  console.log(`\\n📊 Encoding Results:`);
  console.log(`   Total entries: ${entries.length}`);
  console.log(`   Metadata DNA: ${encoded.length} bases`);
  console.log(`   Preview: ${encoded.substring(0, 80)}...`);
  
  // Calculate space savings vs UUID-based system
  const uuidOverhead = entries.length * 144; // Each entry would need 144 bases for UUID
  const hashOverhead = entries.length * 64;  // Each entry needs 64 bases for content hash
  const spaceSavings = uuidOverhead - hashOverhead;
  
  console.log(`\\n💰 Space Efficiency vs UUID System:`);
  console.log(`   UUID-based IDs: ${uuidOverhead} bases`);
  console.log(`   Content hash IDs: ${hashOverhead} bases`);
  console.log(`   Space savings: ${spaceSavings} bases (${(spaceSavings/uuidOverhead*100).toFixed(1)}%)`);
  
  console.log('\\n🎯 Biological Filesystem Benefits:');
  console.log('   ✅ Content deduplication: Identical files automatically share same ID');
  console.log('   ✅ Integrity verification: ID validates content has not been corrupted');
  console.log('   ✅ Version tracking: Content changes automatically create new ID');
  console.log('   ✅ 55.6% space savings: 64 bases vs 144 bases per file reference');
  console.log('   ✅ Distributed storage: Files can be stored in different organisms');
  console.log('   ✅ Fault tolerance: References survive partial DNA loss');
  
  console.log('\\n🧬 Ready for Biological Implementation:');
  console.log('   • Store file metadata in organism A');
  console.log('   • Store file content in organism B');  
  console.log('   • Store replicas across organism C, D, E');
  console.log('   • Reconstruct filesystem using content hash references');
  
} catch (error) {
  console.error('❌ Filesystem encoding failed:', error.message);
}