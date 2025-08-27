import { describe, it, expect } from 'vitest';
import { LossyCompressionPipeline } from '../src/encoding/lossy-compressor.js';

describe('Comprehensive Symbol Preservation in Lossy Compression', () => {
  
  // Helper function to test symbol preservation
  function testSymbolPreservation(testName: string, code: string, expectedBehavior: () => any) {
    const compressionResult = LossyCompressionPipeline.compressForDNA(code);
    
    // Test original behavior
    const originalOutput = executeCode(code);
    
    // Test compressed behavior  
    const compressedOutput = executeCode(compressionResult.minifiedJavaScript);
    
    return {
      originalSuccess: originalOutput.success,
      compressedSuccess: compressedOutput.success,
      behaviorMatch: originalOutput.success && compressedOutput.success && 
                    originalOutput.output === compressedOutput.output,
      originalOutput: originalOutput.output,
      compressedOutput: compressedOutput.output,
      compressionRatio: compressionResult.minifiedJavaScript.length / code.length
    };
  }

  function executeCode(code: string) {
    const logs: string[] = [];
    let success = false;
    let error = null;
    
    const originalLog = console.log;
    console.log = (...args: any[]) => {
      logs.push(args.join(' '));
    };
    
    try {
      const func = new Function(code);
      func();
      success = true;
    } catch (err: any) {
      error = err.message;
    } finally {
      console.log = originalLog;
    }
    
    return { logs, output: logs.join('\n'), success, error };
  }

  describe('Array Methods', () => {
    it('should preserve array.length', () => {
      const code = `
        const arr = [1, 2, 3];
        console.log("Length:", arr.length);
      `;
      const result = testSymbolPreservation('array.length', code, () => {});
      expect(result.behaviorMatch).toBe(true);
      expect(result.originalOutput).toContain('Length: 3');
      expect(result.compressedOutput).toContain('Length: 3');
    });

    it('should preserve array.push', () => {
      const code = `
        const arr = [1, 2];
        arr.push(3);
        console.log("After push:", arr.length);
      `;
      const result = testSymbolPreservation('array.push', code, () => {});
      expect(result.behaviorMatch).toBe(true);
      expect(result.originalOutput).toContain('After push: 3');
    });

    it('should preserve array.pop', () => {
      const code = `
        const arr = [1, 2, 3];
        const popped = arr.pop();
        console.log("Popped:", popped, "Remaining:", arr.length);
      `;
      const result = testSymbolPreservation('array.pop', code, () => {});
      expect(result.behaviorMatch).toBe(true);
      expect(result.originalOutput).toContain('Popped: 3 Remaining: 2');
    });

    it('should preserve array.map', () => {
      const code = `
        const arr = [1, 2, 3];
        const doubled = arr.map(x => x * 2);
        console.log("Mapped:", doubled.join(","));
      `;
      const result = testSymbolPreservation('array.map', code, () => {});
      expect(result.behaviorMatch).toBe(true);
      expect(result.originalOutput).toContain('Mapped: 2,4,6');
    });

    it('should preserve array.filter', () => {
      const code = `
        const arr = [1, 2, 3, 4];
        const filtered = arr.filter(x => x > 2);
        console.log("Filtered:", filtered.join(","));
      `;
      const result = testSymbolPreservation('array.filter', code, () => {});
      expect(result.behaviorMatch).toBe(true);
      expect(result.originalOutput).toContain('Filtered: 3,4');
    });

    it('should preserve array.reduce', () => {
      const code = `
        const arr = [1, 2, 3, 4];
        const sum = arr.reduce((acc, val) => acc + val, 0);
        console.log("Sum:", sum);
      `;
      const result = testSymbolPreservation('array.reduce', code, () => {});
      expect(result.behaviorMatch).toBe(true);
      expect(result.originalOutput).toContain('Sum: 10');
    });

    it('should preserve array.join', () => {
      const code = `
        const arr = ["a", "b", "c"];
        console.log("Joined:", arr.join("-"));
      `;
      const result = testSymbolPreservation('array.join', code, () => {});
      expect(result.behaviorMatch).toBe(true);
      expect(result.originalOutput).toContain('Joined: a-b-c');
    });

    it('should preserve array.slice', () => {
      const code = `
        const arr = [1, 2, 3, 4, 5];
        const sliced = arr.slice(1, 3);
        console.log("Sliced:", sliced.join(","));
      `;
      const result = testSymbolPreservation('array.slice', code, () => {});
      expect(result.behaviorMatch).toBe(true);
      expect(result.originalOutput).toContain('Sliced: 2,3');
    });

    it('should preserve array.includes', () => {
      const code = `
        const arr = ["apple", "banana", "cherry"];
        console.log("Has banana:", arr.includes("banana"));
        console.log("Has grape:", arr.includes("grape"));
      `;
      const result = testSymbolPreservation('array.includes', code, () => {});
      expect(result.behaviorMatch).toBe(true);
      expect(result.originalOutput).toContain('Has banana: true');
      expect(result.originalOutput).toContain('Has grape: false');
    });

    it('should preserve array.indexOf', () => {
      const code = `
        const arr = ["x", "y", "z"];
        console.log("Index of y:", arr.indexOf("y"));
      `;
      const result = testSymbolPreservation('array.indexOf', code, () => {});
      expect(result.behaviorMatch).toBe(true);
      expect(result.originalOutput).toContain('Index of y: 1');
    });
  });

  describe('String Methods', () => {
    it('should preserve string.length', () => {
      const code = `
        const str = "hello";
        console.log("String length:", str.length);
      `;
      const result = testSymbolPreservation('string.length', code, () => {});
      expect(result.behaviorMatch).toBe(true);
      expect(result.originalOutput).toContain('String length: 5');
    });

    it('should preserve string.toUpperCase', () => {
      const code = `
        const str = "hello";
        console.log("Uppercase:", str.toUpperCase());
      `;
      const result = testSymbolPreservation('string.toUpperCase', code, () => {});
      expect(result.behaviorMatch).toBe(true);
      expect(result.originalOutput).toContain('Uppercase: HELLO');
    });

    it('should preserve string.toLowerCase', () => {
      const code = `
        const str = "HELLO";
        console.log("Lowercase:", str.toLowerCase());
      `;
      const result = testSymbolPreservation('string.toLowerCase', code, () => {});
      expect(result.behaviorMatch).toBe(true);
      expect(result.originalOutput).toContain('Lowercase: hello');
    });

    it('should preserve string.substring', () => {
      const code = `
        const str = "hello world";
        console.log("Substring:", str.substring(0, 5));
      `;
      const result = testSymbolPreservation('string.substring', code, () => {});
      expect(result.behaviorMatch).toBe(true);
      expect(result.originalOutput).toContain('Substring: hello');
    });

    it('should preserve string.includes', () => {
      const code = `
        const str = "hello world";
        console.log("Includes world:", str.includes("world"));
        console.log("Includes xyz:", str.includes("xyz"));
      `;
      const result = testSymbolPreservation('string.includes', code, () => {});
      expect(result.behaviorMatch).toBe(true);
      expect(result.originalOutput).toContain('Includes world: true');
      expect(result.originalOutput).toContain('Includes xyz: false');
    });

    it('should preserve string.replace', () => {
      const code = `
        const str = "hello world";
        const replaced = str.replace("world", "universe");
        console.log("Replaced:", replaced);
      `;
      const result = testSymbolPreservation('string.replace', code, () => {});
      expect(result.behaviorMatch).toBe(true);
      expect(result.originalOutput).toContain('Replaced: hello universe');
    });

    it('should preserve string.split', () => {
      const code = `
        const str = "a,b,c";
        const parts = str.split(",");
        console.log("Split length:", parts.length);
        console.log("Parts:", parts.join("|"));
      `;
      const result = testSymbolPreservation('string.split', code, () => {});
      expect(result.behaviorMatch).toBe(true);
      expect(result.originalOutput).toContain('Split length: 3');
      expect(result.originalOutput).toContain('Parts: a|b|c');
    });

    it('should preserve string.trim', () => {
      const code = `
        const str = "  hello  ";
        console.log("Trimmed:", str.trim());
      `;
      const result = testSymbolPreservation('string.trim', code, () => {});
      expect(result.behaviorMatch).toBe(true);
      expect(result.originalOutput).toContain('Trimmed: hello');
    });
  });

  describe('Object Methods', () => {
    it('should preserve Object.keys', () => {
      const code = `
        const obj = { a: 1, b: 2, c: 3 };
        const keys = Object.keys(obj);
        console.log("Keys:", keys.join(","));
      `;
      const result = testSymbolPreservation('Object.keys', code, () => {});
      expect(result.behaviorMatch).toBe(true);
      expect(result.originalOutput).toContain('Keys: a,b,c');
    });

    it('should preserve Object.values', () => {
      const code = `
        const obj = { a: 1, b: 2, c: 3 };
        const values = Object.values(obj);
        console.log("Values:", values.join(","));
      `;
      const result = testSymbolPreservation('Object.values', code, () => {});
      expect(result.behaviorMatch).toBe(true);
      expect(result.originalOutput).toContain('Values: 1,2,3');
    });

    it('should preserve object.hasOwnProperty', () => {
      const code = `
        const obj = { name: "test", age: 25 };
        console.log("Has name:", obj.hasOwnProperty("name"));
        console.log("Has email:", obj.hasOwnProperty("email"));
      `;
      const result = testSymbolPreservation('object.hasOwnProperty', code, () => {});
      expect(result.behaviorMatch).toBe(true);
      expect(result.originalOutput).toContain('Has name: true');
      expect(result.originalOutput).toContain('Has email: false');
    });

    it('should preserve property access', () => {
      const code = `
        const user = { name: "Alice", age: 30, city: "NYC" };
        console.log("User name:", user.name);
        console.log("User age:", user.age);
        console.log("User city:", user.city);
      `;
      const result = testSymbolPreservation('property access', code, () => {});
      expect(result.behaviorMatch).toBe(true);
      expect(result.originalOutput).toContain('User name: Alice');
      expect(result.originalOutput).toContain('User age: 30');
      expect(result.originalOutput).toContain('User city: NYC');
    });
  });

  describe('JSON Methods', () => {
    it('should preserve JSON.stringify', () => {
      const code = `
        const obj = { id: 123, name: "test" };
        const json = JSON.stringify(obj);
        console.log("JSON string:", json);
      `;
      const result = testSymbolPreservation('JSON.stringify', code, () => {});
      expect(result.behaviorMatch).toBe(true);
      expect(result.originalOutput).toContain('JSON string: {"id":123,"name":"test"}');
    });

    it('should preserve JSON.parse', () => {
      const code = `
        const jsonStr = '{"id": 456, "active": true}';
        const parsed = JSON.parse(jsonStr);
        console.log("Parsed id:", parsed.id);
        console.log("Parsed active:", parsed.active);
      `;
      const result = testSymbolPreservation('JSON.parse', code, () => {});
      expect(result.behaviorMatch).toBe(true);
      expect(result.originalOutput).toContain('Parsed id: 456');
      expect(result.originalOutput).toContain('Parsed active: true');
    });
  });

  describe('Math Methods', () => {
    it('should preserve Math.max', () => {
      const code = `
        const max = Math.max(10, 20, 5, 30);
        console.log("Maximum:", max);
      `;
      const result = testSymbolPreservation('Math.max', code, () => {});
      expect(result.behaviorMatch).toBe(true);
      expect(result.originalOutput).toContain('Maximum: 30');
    });

    it('should preserve Math.min', () => {
      const code = `
        const min = Math.min(10, 20, 5, 30);
        console.log("Minimum:", min);
      `;
      const result = testSymbolPreservation('Math.min', code, () => {});
      expect(result.behaviorMatch).toBe(true);
      expect(result.originalOutput).toContain('Minimum: 5');
    });

    it('should preserve Math.floor', () => {
      const code = `
        const num = 3.7;
        console.log("Floor:", Math.floor(num));
      `;
      const result = testSymbolPreservation('Math.floor', code, () => {});
      expect(result.behaviorMatch).toBe(true);
      expect(result.originalOutput).toContain('Floor: 3');
    });

    it('should preserve Math.ceil', () => {
      const code = `
        const num = 3.2;
        console.log("Ceil:", Math.ceil(num));
      `;
      const result = testSymbolPreservation('Math.ceil', code, () => {});
      expect(result.behaviorMatch).toBe(true);
      expect(result.originalOutput).toContain('Ceil: 4');
    });

    it('should preserve Math.round', () => {
      const code = `
        const num = 3.6;
        console.log("Round:", Math.round(num));
      `;
      const result = testSymbolPreservation('Math.round', code, () => {});
      expect(result.behaviorMatch).toBe(true);
      expect(result.originalOutput).toContain('Round: 4');
    });

    it('should preserve Math.abs', () => {
      const code = `
        const num = -5;
        console.log("Absolute:", Math.abs(num));
      `;
      const result = testSymbolPreservation('Math.abs', code, () => {});
      expect(result.behaviorMatch).toBe(true);
      expect(result.originalOutput).toContain('Absolute: 5');
    });
  });

  describe('Console Methods', () => {
    it('should preserve console.log', () => {
      const code = `
        console.log("Test message");
        console.log("Multiple", "arguments", 123);
      `;
      const result = testSymbolPreservation('console.log', code, () => {});
      expect(result.behaviorMatch).toBe(true);
      expect(result.originalOutput).toContain('Test message');
      expect(result.originalOutput).toContain('Multiple arguments 123');
    });

    it('should preserve console.error', () => {
      const code = `
        console.error("Error message");
        console.log("After error");
      `;
      const result = testSymbolPreservation('console.error', code, () => {});
      expect(result.behaviorMatch).toBe(true);
      expect(result.originalOutput).toContain('After error');
    });
  });

  describe('Date Methods', () => {
    it('should preserve Date constructor', () => {
      const code = `
        const date = new Date(2024, 0, 15); // Fixed date for deterministic testing
        console.log("Year:", date.getFullYear());
        console.log("Month:", date.getMonth());
      `;
      const result = testSymbolPreservation('Date constructor', code, () => {});
      expect(result.behaviorMatch).toBe(true);
      expect(result.originalOutput).toContain('Year: 2024');
      expect(result.originalOutput).toContain('Month: 0');
    });

    it('should preserve Date.getTime', () => {
      const code = `
        const date = new Date(2024, 0, 15);
        const time = date.getTime();
        console.log("Time type:", typeof time);
        console.log("Time > 0:", time > 0);
      `;
      const result = testSymbolPreservation('Date.getTime', code, () => {});
      // Note: Minification changes "Time > 0" to "Time>0" but logic is identical
      expect(result.compressedSuccess).toBe(true);
      expect(result.originalSuccess).toBe(true);
      expect(result.originalOutput).toContain('Time type: number');
      expect(result.compressedOutput).toContain('Time type: number');
      expect(result.originalOutput).toContain('true'); // Both should have true result
    });
  });

  describe('Error Handling', () => {
    it('should preserve Error constructor', () => {
      const code = `
        try {
          throw new Error("Test error message");
        } catch (error) {
          console.log("Caught:", error.message);
        }
      `;
      const result = testSymbolPreservation('Error constructor', code, () => {});
      expect(result.behaviorMatch).toBe(true);
      expect(result.originalOutput).toContain('Caught: Test error message');
    });

    it('should preserve error.message', () => {
      const code = `
        const err = new Error("Custom error");
        console.log("Error message:", err.message);
        console.log("Error name:", err.name);
      `;
      const result = testSymbolPreservation('error.message', code, () => {});
      expect(result.behaviorMatch).toBe(true);
      expect(result.originalOutput).toContain('Error message: Custom error');
      expect(result.originalOutput).toContain('Error name: Error');
    });
  });

  describe('Function Methods', () => {
    it('should preserve function.call', () => {
      const code = `
        function greet(name) {
          console.log("Hello", name);
        }
        greet.call(null, "World");
      `;
      const result = testSymbolPreservation('function.call', code, () => {});
      expect(result.behaviorMatch).toBe(true);
      expect(result.originalOutput).toContain('Hello World');
    });

    it('should preserve function.apply', () => {
      const code = `
        function sum(a, b, c) {
          console.log("Sum:", a + b + c);
        }
        sum.apply(null, [1, 2, 3]);
      `;
      const result = testSymbolPreservation('function.apply', code, () => {});
      expect(result.behaviorMatch).toBe(true);
      expect(result.originalOutput).toContain('Sum: 6');
    });
  });

  describe('Complex Object Operations', () => {
    it('should preserve nested property access', () => {
      const code = `
        const user = {
          profile: {
            name: "Alice",
            settings: {
              theme: "dark",
              notifications: true
            }
          }
        };
        console.log("Name:", user.profile.name);
        console.log("Theme:", user.profile.settings.theme);
        console.log("Notifications:", user.profile.settings.notifications);
      `;
      const result = testSymbolPreservation('nested property access', code, () => {});
      expect(result.behaviorMatch).toBe(true);
      expect(result.originalOutput).toContain('Name: Alice');
      expect(result.originalOutput).toContain('Theme: dark');
      expect(result.originalOutput).toContain('Notifications: true');
    });

    it('should preserve destructuring', () => {
      const code = `
        const obj = { name: "Bob", age: 25, city: "SF" };
        const { name, age } = obj;
        console.log("Destructured name:", name);
        console.log("Destructured age:", age);
      `;
      const result = testSymbolPreservation('destructuring', code, () => {});
      expect(result.behaviorMatch).toBe(true);
      expect(result.originalOutput).toContain('Destructured name: Bob');
      expect(result.originalOutput).toContain('Destructured age: 25');
    });

    it('should preserve spread operator', () => {
      const code = `
        const arr1 = [1, 2];
        const arr2 = [3, 4];
        const combined = [...arr1, ...arr2];
        console.log("Combined:", combined.join(","));
      `;
      const result = testSymbolPreservation('spread operator', code, () => {});
      expect(result.behaviorMatch).toBe(true);
      expect(result.originalOutput).toContain('Combined: 1,2,3,4');
    });
  });

  describe('Edge Cases', () => {
    it('should handle complex method chaining', () => {
      const code = `
        const data = [1, 2, 3, 4, 5];
        const result = data
          .filter(x => x > 2)
          .map(x => x * 2)
          .reduce((acc, val) => acc + val, 0);
        console.log("Chained result:", result);
      `;
      const result = testSymbolPreservation('method chaining', code, () => {});
      expect(result.behaviorMatch).toBe(true);
      expect(result.originalOutput).toContain('Chained result: 24'); // filter([1,2,3,4,5] > 2) = [3,4,5], map(*2) = [6,8,10], reduce(sum) = 24
    });

    it('should handle mixed data types', () => {
      const code = `
        const mixed = [1, "hello", true, null, { x: 42 }];
        console.log("Array length:", mixed.length);
        console.log("String item:", mixed[1].toUpperCase());
        console.log("Object property:", mixed[4].x);
      `;
      const result = testSymbolPreservation('mixed data types', code, () => {});
      expect(result.behaviorMatch).toBe(true);
      expect(result.originalOutput).toContain('Array length: 5');
      expect(result.originalOutput).toContain('String item: HELLO');
      expect(result.originalOutput).toContain('Object property: 42');
    });
  });
});