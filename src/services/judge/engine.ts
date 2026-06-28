import { ProblemMetadata } from './adapters/BaseAdapter';
import { JavascriptAdapter } from './adapters/javascript';
import { PythonAdapter } from './adapters/python';
import { JavaAdapter } from './adapters/java';
import { CppAdapter } from './adapters/cpp';
import { CAdapter } from './adapters/c';
import { CsharpAdapter } from './adapters/csharp';
import { GoAdapter } from './adapters/go';
import { PhpAdapter } from './adapters/php';

class JudgeEngine {
  private adapters = new Map<string, any>();

  constructor() {
    this.registerAdapter(new JavascriptAdapter());
    this.registerAdapter(new PythonAdapter());
    this.registerAdapter(new JavaAdapter());
    this.registerAdapter(new CppAdapter());
    this.registerAdapter(new CAdapter());
    this.registerAdapter(new CsharpAdapter());
    this.registerAdapter(new GoAdapter());
    this.registerAdapter(new PhpAdapter());
  }

  private registerAdapter(adapter: any) {
    this.adapters.set(adapter.language.toLowerCase(), adapter);
    // Add common aliases
    if (adapter.language === 'javascript') {
      this.adapters.set('node', adapter);
      this.adapters.set('typescript', adapter);
    }
    if (adapter.language === 'python') {
      this.adapters.set('python3', adapter);
    }
    if (adapter.language === 'cpp') {
      this.adapters.set('c++', adapter);
    }
    if (adapter.language === 'csharp') {
      this.adapters.set('mono', adapter);
      this.adapters.set('c#', adapter);
      this.adapters.set('cs', adapter);
    }
    if (adapter.language === 'c') {
      this.adapters.set('gcc', adapter);
    }
  }

  public getAdapter(language: string) {
    const adapter = this.adapters.get(language.toLowerCase());
    if (!adapter) {
      throw new Error(`Judge Engine Error: Unsupported language '${language}'`);
    }
    return adapter;
  }

  public validateSecurityLimits(sourceCode: string, stdin?: string) {
    if (sourceCode.length > 50000) {
      throw new Error('Security Validation Error: Source code exceeds size limit (50KB)');
    }
    if (stdin && stdin.length > 100000) {
      throw new Error('Security Validation Error: Input payload exceeds size limit (100KB)');
    }
  }

  public generateExecutablePayload(language: string, sourceCode: string, metadata?: ProblemMetadata): string {
    // 1. If metadata is missing or incomplete, assume STDIN mode (fallback)
    if (!metadata || !metadata.functionName) {
      return sourceCode; 
    }

    // 2. Locate adapter
    const adapter = this.getAdapter(language);
    
    // 3. Generate wrapper using the registry pattern
    try {
      const generatedCode = adapter.generateWrapper(sourceCode, metadata);
      
      if (process.env.DEBUG === 'true') {
         console.log('--- JUDGE ENGINE DEBUG ---');
         console.log(`Language: ${language}`);
         console.log(`Capabilities:`, adapter.capabilities);
         console.log(`Generated Wrapper:\n${generatedCode}`);
         console.log('--------------------------');
      }
      
      return generatedCode;
    } catch (e: any) {
      throw new Error(`Wrapper Generation Error: ${e.message}`);
    }
  }
}

export const judgeEngine = new JudgeEngine();
