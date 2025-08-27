// API-based TypeScript to DNA Web UI

// API endpoint base
const API_BASE = '';

// Initialize the UI when the page loads
window.addEventListener('DOMContentLoaded', async () => {
    try {
        // Check if API is available
        const response = await fetch('/api/health', { method: 'GET' });
        console.log('✅ API connection established');
        
        // Show ready state
        const statusElement = document.getElementById('encoder-status');
        if (statusElement) {
            statusElement.textContent = '✅ Ready';
            statusElement.style.color = 'green';
        }
    } catch (error) {
        console.log('⚠️ API not available, using fallback encoder');
        
        const statusElement = document.getElementById('encoder-status');
        if (statusElement) {
            statusElement.textContent = '⚠️ Using Demo Mode';
            statusElement.style.color = 'orange';
        }
    }
});

// Tab switching functionality
window.switchTab = function(tabName) {
    // Hide all tab contents
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Remove active class from all tab buttons
    document.querySelectorAll('.tab-button').forEach(button => {
        button.classList.remove('active');
    });
    
    // Show selected tab
    document.getElementById(`${tabName}-tab`).classList.add('active');
    
    // Add active class to clicked button
    event.target.classList.add('active');
};

// Encode TypeScript to DNA
window.encodeTypescript = async function() {
    const typescriptCode = document.getElementById('typescript-input').value.trim();
    if (!typescriptCode) {
        showError('Please enter some TypeScript code to encode.');
        return;
    }

    const compressionType = document.querySelector('input[name="compression"]:checked').value;
    const useCdna = document.getElementById('use-cdna').checked;

    try {
        // Show loading state
        document.getElementById('encode-button').textContent = '🧬 Encoding...';
        document.getElementById('encode-button').disabled = true;

        const startTime = Date.now();

        // Call API
        const response = await fetch('/api/encode', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                code: typescriptCode,
                options: {
                    compression: compressionType,
                    useCdna: useCdna
                }
            })
        });

        const result = await response.json();

        if (!result.success) {
            throw new Error(result.error);
        }

        const encodingTime = Date.now() - startTime;

        // Display results
        document.getElementById('dna-output').value = result.dnaSequence;
        
        // Show size change stats
        const sizeChange = result.stats.sizeChangeRatio;
        const changeText = sizeChange > 0 
            ? `${sizeChange}% expansion` 
            : `${Math.abs(sizeChange)}% compression`;
            
        document.getElementById('compression-stats').textContent = 
            `${result.stats.originalLength} chars → ${result.stats.dnaLength} bases (${changeText}) • ${encodingTime}ms`;

        // Generate DNA breakdown
        generateDnaBreakdown(result.dnaSequence, typescriptCode, compressionType);

    } catch (error) {
        console.error('Encoding error:', error);
        showError(`Encoding failed: ${error.message}`);
    } finally {
        // Reset button state
        document.getElementById('encode-button').textContent = '🧬 Encode to DNA';
        document.getElementById('encode-button').disabled = false;
    }
};

// Decode DNA to TypeScript
window.decodeTypescript = async function() {
    const dnaSequence = document.getElementById('dna-input').value.trim();
    if (!dnaSequence) {
        showError('Please enter a DNA sequence to decode.');
        return;
    }

    try {
        // Show loading state
        document.getElementById('decode-button').textContent = '🔬 Decoding...';
        document.getElementById('decode-button').disabled = true;

        const startTime = Date.now();

        // Call API
        const response = await fetch('/api/decode', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                dnaSequence: dnaSequence
            })
        });

        const result = await response.json();

        if (!result.success) {
            throw new Error(result.error);
        }

        const decodingTime = Date.now() - startTime;

        // Display results
        document.getElementById('typescript-output').value = result.typeScriptCode;
        
        // Show decode stats
        document.getElementById('decode-info').textContent = 
            `${result.stats.dnaLength} bases → ${result.stats.outputLength} chars • ${decodingTime}ms`;

    } catch (error) {
        console.error('Decoding error:', error);
        showError(`Decoding failed: ${error.message}`);
    } finally {
        // Reset button state
        document.getElementById('decode-button').textContent = '🔬 Decode to TypeScript';
        document.getElementById('decode-button').disabled = false;
    }
};

// Generate DNA sequence breakdown
function generateDnaBreakdown(dnaSequence, originalCode, compressionType) {
    const breakdownDiv = document.getElementById('dna-breakdown');
    
    try {
        // Basic sequence analysis
        const gcContent = calculateGcContent(dnaSequence);
        const motifs = analyzeDnaMotifs(dnaSequence);
        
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
function calculateGcContent(sequence) {
    const gcCount = (sequence.match(/[GC]/g) || []).length;
    return ((gcCount / sequence.length) * 100).toFixed(1);
}

function countBase(sequence, base) {
    return (sequence.match(new RegExp(base, 'g')) || []).length;
}

function analyzeDnaMotifs(sequence) {
    const motifs = [];
    for (let i = 0; i < sequence.length; i += 4) {
        motifs.push(sequence.substr(i, 4));
    }
    return motifs;
}

function interpretMotif(typeMotif, dataMotif) {
    // Common motif interpretations based on the project's motif system
    const motifMeanings = {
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
window.copyToClipboard = function(elementId) {
    const element = document.getElementById(elementId);
    element.select();
    document.execCommand('copy');
    
    // Show feedback
    const button = event.target;
    const originalText = button.textContent;
    button.textContent = '✅ Copied!';
    setTimeout(() => {
        button.textContent = originalText;
    }, 2000);
};

// Load example code
window.loadExample = function(exampleType) {
    const examples = {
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
        document.getElementById('typescript-input').value = code;
        // Switch to encode tab if not already there
        if (!document.getElementById('encode-tab').classList.contains('active')) {
            switchTab('encode');
        }
    }
};

// Error display function
function showError(message) {
    // Create or update error display
    let errorDiv = document.getElementById('error-display');
    if (!errorDiv) {
        errorDiv = document.createElement('div');
        errorDiv.id = 'error-display';
        errorDiv.className = 'error-message';
        document.querySelector('.container').insertBefore(errorDiv, document.querySelector('.tabs'));
    }
    
    errorDiv.textContent = message;
    errorDiv.style.display = 'block';
    
    // Auto-hide after 5 seconds
    setTimeout(() => {
        errorDiv.style.display = 'none';
    }, 5000);
}