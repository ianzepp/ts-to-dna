// Simple function optimized for WASM compression
function calculateArea(width: number, height: number): number {
  return width * height;
}

function calculateVolume(length: number, width: number, height: number): number {
  return length * width * height;
}

const area = calculateArea(10, 5);
const volume = calculateVolume(10, 5, 2);
console.log("Area:", area, "Volume:", volume);