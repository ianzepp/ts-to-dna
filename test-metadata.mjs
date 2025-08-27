import { TypeScriptTokenizer } from './src/core/tokenizer.js';
import { MetadataEncoder } from './src/encoding/metadata-encoder.js';

// Test metadata detection
const testCases = [
  {
    name: "File Metadata",
    code: `const metadata = {"name": "user-service.ts", "path": "/src/user-service.ts", "created": "2024-01-15", "author": "dev@example.com", "version": "1.2.3"};`
  },
  {
    name: "macOS File Metadata", 
    code: `const macMetadata = {"name": "app.ts", "bundle": "com.example.app", "creator": "VSCode", "kind": "TypeScript Source", "modified": "2024-01-15T10:30:00Z"};`
  },
  {
    name: "Database Record",
    code: `const record = {"id": "user_123", "uuid": "550e8400-e29b-41d4-a716-446655440000", "created": "2024-01-15", "modified": "2024-01-20", "hash": "abc123def456"};`
  },
  {
    name: "Regular JSON (Not Metadata)",
    code: `const config = {"host": "localhost", "port": 3000, "ssl": true, "timeout": 30000};`
  }
];

console.log('🧬 Metadata Detection and Compression Test');
console.log('=' .repeat(60));

const tokenizer = new TypeScriptTokenizer();

testCases.forEach(testCase => {
  console.log(`\\n📋 Testing: ${testCase.name}`);
  console.log(`   Code: ${testCase.code.substring(0, 80)}...`);
  
  try {
    const tokens = tokenizer.tokenize(testCase.code);
    const stringTokens = tokens.filter(t => ['string', 'json', 'metadata'].includes(t.type));
    
    console.log(`   Detected ${stringTokens.length} string-like tokens:`);
    stringTokens.forEach(token => {
      console.log(`      Type: ${token.type} | Value: ${token.value.substring(0, 50)}${token.value.length > 50 ? '...' : ''}`);
      
      if (token.type === 'metadata') {
        // Test metadata encoding
        try {
          const metadataObj = JSON.parse(token.value);
          const encoded = MetadataEncoder.encodeMetadata(metadataObj);
          console.log(`      Metadata encoded: ${encoded.length} bases`);
          console.log(`      vs JSON string: ${token.value.length * 4} bases (${((1 - encoded.length / (token.value.length * 4)) * 100).toFixed(1)}% compression)`);
        } catch (encodeError) {
          console.log(`      Encoding failed: ${encodeError.message}`);
        }
      }
    });
    
  } catch (error) {
    console.log(`   ❌ Tokenization failed: ${error.message}`);
  }
});

console.log('\\n🎯 Testing Manual Metadata Encoding:');
const sampleMetadata = {
  name: 'user-service.ts',
  path: '/src/services/user-service.ts', 
  created: new Date('2024-01-15'),
  author: 'developer@company.com',
  version: '1.2.3',
  id: 'file_12345',
  uuid: '550e8400-e29b-41d4-a716-446655440000',
  description: 'User authentication and management service',
  size: 2547,
  hash: 'abc123def456789'
};

try {
  console.log('Sample metadata object:');
  console.log(JSON.stringify(sampleMetadata, null, 2));
  
  const encoded = MetadataEncoder.encodeMetadata(sampleMetadata);
  const originalAsString = JSON.stringify(sampleMetadata);
  
  console.log(`\\nEncoding results:`);
  console.log(`   Original JSON: ${originalAsString.length} chars = ${originalAsString.length * 4} bases`);
  console.log(`   Metadata encoding: ${encoded.length} bases`);
  console.log(`   Compression: ${((1 - encoded.length / (originalAsString.length * 4)) * 100).toFixed(1)}%`);
  console.log(`   Encoded sequence: ${encoded.substring(0, 80)}${encoded.length > 80 ? '...' : ''}`);
  
} catch (error) {
  console.log(`❌ Manual encoding failed: ${error.message}`);
}