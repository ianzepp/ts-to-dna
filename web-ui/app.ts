// TypeScript to DNA Web UI - Direct TypeScript execution
import { TypeScriptToDNA } from '../src/index.js';

// Global encoder instance
let encoder: TypeScriptToDNA | null = null;

// Initialize the encoder when the page loads
async function initializeEncoder() {
    try {
        encoder = new TypeScriptToDNA();
        console.log('✅ TypeScript to DNA encoder initialized');
        
        // Show ready state
        const statusElement = document.getElementById('encoder-status');
        if (statusElement) {
            statusElement.textContent = '✅ Ready';
            statusElement.style.color = 'green';
        }
    } catch (error) {
        console.error('❌ Failed to initialize encoder:', error);
        showError('Failed to initialize the DNA encoder. Please refresh the page.');
        
        const statusElement = document.getElementById('encoder-status');
        if (statusElement) {
            statusElement.textContent = '❌ Error';
            statusElement.style.color = 'red';
        }
    }
}

// Tab switching functionality
(window as any).switchTab = function(tabName: string) {
    // Hide all tab contents
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Remove active class from all tab buttons
    document.querySelectorAll('.tab-button').forEach(button => {
        button.classList.remove('active');
    });
    
    // Show selected tab
    const selectedTab = document.getElementById(`${tabName}-tab`);
    if (selectedTab) {
        selectedTab.classList.add('active');
    }
    
    // Add active class to clicked button
    const clickedButton = (event as Event).target as HTMLElement;
    clickedButton.classList.add('active');
};

// Encode TypeScript to DNA
(window as any).encodeTypescript = async function() {
    if (!encoder) {
        showError('Encoder not initialized. Please refresh the page.');
        return;
    }

    const typescriptInput = document.getElementById('typescript-input') as HTMLTextAreaElement;
    const typescriptCode = typescriptInput?.value.trim();
    
    if (!typescriptCode) {
        showError('Please enter some TypeScript code to encode.');
        return;
    }

    const compressionType = (document.querySelector('input[name="compression"]:checked') as HTMLInputElement)?.value;
    const useCdna = (document.getElementById('use-cdna') as HTMLInputElement)?.checked;

    try {
        // Show loading state
        const encodeButton = document.getElementById('encode-button') as HTMLButtonElement;
        if (encodeButton) {
            encodeButton.textContent = '🧬 Encoding...';
            encodeButton.disabled = true;
        }

        const startTime = Date.now();
        let result: { dnaSequence: string; validation: any };

        // Apply the selected compression method
        switch (compressionType) {
            case 'basic':
                result = encoder.encode(typescriptCode);
                break;
            case 'identifier':
                result = encoder.encode(typescriptCode, { enableIdentifierCompression: true });
                break;
            case 'lossy':
                // For lossy compression, we'd need to call the lossy compressor
                // For now, use basic encoding
                result = encoder.encode(typescriptCode);
                break;
            case 'wasm':
                // For WASM compression, we'd need to call the WASM compressor
                // For now, use basic encoding
                result = encoder.encode(typescriptCode);
                break;
            default:
                throw new Error('Unknown compression type');
        }

        let finalDna = result.dnaSequence;

        // Apply cDNA compression if requested (placeholder for now)
        if (useCdna) {
            // TODO: Implement cDNA compression when available
            console.log('cDNA compression requested but not yet implemented');
        }

        const encodingTime = Date.now() - startTime;

        // Display results
        const dnaOutput = document.getElementById('dna-output') as HTMLTextAreaElement;
        if (dnaOutput) {
            dnaOutput.value = finalDna;
        }
        
        // Calculate compression stats
        const originalLength = typescriptCode.length;
        const dnaLength = finalDna.length;
        const compressionRatio = ((originalLength - dnaLength) / originalLength * 100).toFixed(1);
        
        const statsElement = document.getElementById('compression-stats');
        if (statsElement) {
            statsElement.textContent = 
                `${originalLength} chars → ${dnaLength} bases (${compressionRatio}% reduction) • ${encodingTime}ms`;
        }

        // Generate DNA breakdown
        generateDnaBreakdown(finalDna, typescriptCode, compressionType);

    } catch (error) {
        console.error('Encoding error:', error);
        showError(`Encoding failed: ${(error as Error).message}`);
    } finally {
        // Reset button state
        const encodeButton = document.getElementById('encode-button') as HTMLButtonElement;
        if (encodeButton) {
            encodeButton.textContent = '🧬 Encode to DNA';
            encodeButton.disabled = false;
        }
    }
};

// Decode DNA to TypeScript
(window as any).decodeTypescript = async function() {
    if (!encoder) {
        showError('Encoder not initialized. Please refresh the page.');
        return;
    }

    const dnaInput = document.getElementById('dna-input') as HTMLTextAreaElement;
    const dnaSequence = dnaInput?.value.trim();
    
    if (!dnaSequence) {
        showError('Please enter a DNA sequence to decode.');
        return;
    }

    try {
        // Show loading state
        const decodeButton = document.getElementById('decode-button') as HTMLButtonElement;
        if (decodeButton) {
            decodeButton.textContent = '🔬 Decoding...';
            decodeButton.disabled = true;
        }

        const startTime = Date.now();
        const result = encoder.decode(dnaSequence);
        const decodingTime = Date.now() - startTime;

        // Display results
        const typescriptOutput = document.getElementById('typescript-output') as HTMLTextAreaElement;
        if (typescriptOutput) {
            typescriptOutput.value = result.typeScriptCode;
        }
        
        // Show decode stats
        const decodeInfo = document.getElementById('decode-info');
        if (decodeInfo) {
            decodeInfo.textContent = 
                `${dnaSequence.length} bases → ${result.typeScriptCode.length} chars • ${decodingTime}ms`;
        }

    } catch (error) {
        console.error('Decoding error:', error);
        showError(`Decoding failed: ${(error as Error).message}`);
    } finally {
        // Reset button state
        const decodeButton = document.getElementById('decode-button') as HTMLButtonElement;
        if (decodeButton) {
            decodeButton.textContent = '🔬 Decode to TypeScript';
            decodeButton.disabled = false;
        }
    }
};

// Generate DNA sequence breakdown
function generateDnaBreakdown(dnaSequence: string, originalCode: string, compressionType: string) {
    const breakdownDiv = document.getElementById('dna-breakdown');
    if (!breakdownDiv) return;
    
    try {
        // Basic sequence analysis
        const gcContent = calculateGcContent(dnaSequence);
        
        let html = `
            <div class="breakdown-stats">
                <h4>Sequence Statistics</h4>
                <p><strong>Length:</strong> ${dnaSequence.length} bases</p>
                <p><strong>GC Content:</strong> ${gcContent}% (optimal for synthesis: 40-60%)</p>
                <p><strong>Compression Method:</strong> ${compressionType.charAt(0).toUpperCase() + compressionType.slice(1)}</p>
            </div>
            
            <div class="breakdown-motifs">
                <h4>Motif Analysis</h4>
                <div class="motif-grid">
        `;

        // Analyze motifs in chunks of 8 bases (paired motifs)
        for (let i = 0; i < Math.min(dnaSequence.length, 160); i += 8) {
            const motifPair = dnaSequence.substr(i, 8);
            if (motifPair.length === 8) {
                const typeMotif = motifPair.substr(0, 4);
                const dataMotif = motifPair.substr(4, 4);
                const interpretation = interpretMotif(typeMotif, dataMotif);
                
                html += `
                    <div class="motif-pair">
                        <span class="motif-sequence">${typeMotif}</span>
                        <span class="motif-sequence">${dataMotif}</span>
                        <span class="motif-meaning">${interpretation}</span>
                    </div>
                `;
            }
        }

        if (dnaSequence.length > 160) {
            html += `<p class="truncated">... showing first 20 motif pairs (${Math.floor(dnaSequence.length / 8)} total)</p>`;
        }

        html += `
                </div>
            </div>
            
            <div class="breakdown-composition">
                <h4>Base Composition</h4>
                <div class="base-counts">
                    <span>A: ${countBase(dnaSequence, 'A')}</span>
                    <span>T: ${countBase(dnaSequence, 'T')}</span>
                    <span>G: ${countBase(dnaSequence, 'G')}</span>
                    <span>C: ${countBase(dnaSequence, 'C')}</span>
                </div>
            </div>
        `;

        breakdownDiv.innerHTML = html;

    } catch (error) {
        console.error('Error generating breakdown:', error);
        breakdownDiv.innerHTML = '<p>Error analyzing DNA sequence</p>';
    }
}

// Helper functions for DNA analysis
function calculateGcContent(sequence: string): string {
    const gcCount = (sequence.match(/[GC]/g) || []).length;
    return ((gcCount / sequence.length) * 100).toFixed(1);
}

function countBase(sequence: string, base: string): number {
    return (sequence.match(new RegExp(base, 'g')) || []).length;
}

function interpretMotif(typeMotif: string, dataMotif: string): string {
    // Common motif interpretations based on the project's motif system
    const motifMeanings: Record<string, string> = {
        'ACAC': 'KEYWORD',
        'AGGA': 'VARIABLE', 
        'ATTG': 'STRING',
        'GCAC': 'STRING_COMPRESSED',
        'GCAG': 'JSON',
        'ATTC': 'NUMBER',
        'ACCG': 'SYMBOL',
        'ACTA': 'WHITESPACE',
        'GAGG': 'START'
    };
    
    const typeMeaning = motifMeanings[typeMotif] || 'UNKNOWN';
    return `${typeMeaning} (${typeMotif}|${dataMotif})`;
}

// Copy to clipboard functionality
(window as any).copyToClipboard = function(elementId: string) {
    const element = document.getElementById(elementId) as HTMLTextAreaElement;
    if (element) {
        element.select();
        document.execCommand('copy');
        
        // Show feedback
        const button = (event as Event).target as HTMLButtonElement;
        const originalText = button.textContent;
        button.textContent = '✅ Copied!';
        setTimeout(() => {
            button.textContent = originalText;
        }, 2000);
    }
};

// Load example code
(window as any).loadExample = function(exampleType: string) {
    const examples: Record<string, string> = {
        'hello-world': `function greet(name: string): string {
    return \`Hello, \${name}!\`;
}

console.log(greet("World"));`,

        'function': `interface User {
    id: number;
    name: string;
    email: string;
}

function createUser(name: string, email: string): User {
    return {
        id: Math.floor(Math.random() * 1000),
        name,
        email
    };
}`,

        'class': `class Calculator {
    private history: number[] = [];
    
    add(a: number, b: number): number {
        const result = a + b;
        this.history.push(result);
        return result;
    }
    
    getHistory(): number[] {
        return [...this.history];
    }
}`,

        'complex': `type ApiResponse<T> = {
    data: T;
    success: boolean;
    message?: string;
};

async function fetchUserData(userId: string): Promise<ApiResponse<User>> {
    try {
        const response = await fetch(\`/api/users/\${userId}\`);
        const data = await response.json();
        
        if (!response.ok) {
            return { success: false, data: null, message: data.error };
        }
        
        return { success: true, data };
    } catch (error) {
        return { 
            success: false, 
            data: null, 
            message: error.message 
        };
    }
}`
    };
    
    const code = examples[exampleType];
    if (code) {
        const typescriptInput = document.getElementById('typescript-input') as HTMLTextAreaElement;
        if (typescriptInput) {
            typescriptInput.value = code;
        }
        // Switch to encode tab if not already there
        const encodeTab = document.getElementById('encode-tab');
        if (encodeTab && !encodeTab.classList.contains('active')) {
            (window as any).switchTab('encode');
        }
    }
};

// Error display function
function showError(message: string) {
    // Create or update error display
    let errorDiv = document.getElementById('error-display');
    if (!errorDiv) {
        errorDiv = document.createElement('div');
        errorDiv.id = 'error-display';
        errorDiv.className = 'error-message';
        const container = document.querySelector('.container');
        const tabs = document.querySelector('.tabs');
        if (container && tabs) {
            container.insertBefore(errorDiv, tabs);
        }
    }
    
    errorDiv.textContent = message;
    errorDiv.style.display = 'block';
    
    // Auto-hide after 5 seconds
    setTimeout(() => {
        errorDiv.style.display = 'none';
    }, 5000);
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', initializeEncoder);