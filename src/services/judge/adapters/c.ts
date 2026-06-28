import { BaseAdapter, LanguageCapabilities, ProblemMetadata } from './BaseAdapter';
import * as fs from 'fs';
import * as path from 'path';

export class CAdapter implements BaseAdapter {
  get language(): string {
    return 'c';
  }

  get capabilities(): LanguageCapabilities {
    return {
      functionMode: true,
      stdinMode: true,
      supportedBuilders: ['ARRAY', 'STRING'],
      supportedSerializers: ['ARRAY', 'STRING']
    };
  }

  getTemplate(): string {
    const templatePath = path.join(process.cwd(), 'src', 'services', 'judge', 'templates', 'c.template');
    return fs.readFileSync(templatePath, 'utf8');
  }

  validateMetadata(metadata: ProblemMetadata): void {
    if (!metadata.functionName) {
      throw new Error('Metadata Validation Error: Missing functionName');
    }
  }

  generateWrapper(sourceCode: string, metadata: ProblemMetadata): string {
    this.validateMetadata(metadata);
    
    let template = this.getTemplate();
    let parsers = '';
    let paramNames: string[] = [];

    const parseLogic = (index: number, type: string, name: string) => {
        const t = type.toLowerCase().replace(/\s+/g, '');
        if (t === 'int' || t === 'number') {
            return `    int ${name} = atoi(lines[${index}]);`;
        } else if (t === 'string') {
            return `    char* ${name} = lines[${index}];\n    if(${name}[0] == '"') { ${name}++; ${name}[strlen(${name})-1] = 0; }`;
        } else if (t === 'int[]' || t === 'number[]') {
            // Simplified for C: We assume it's "[1,2,3]". Memory management in C makes dynamic arrays tricky.
            // But we can parse it in place.
            return `    char* raw${index} = lines[${index}];
    int ${name}[1000]; // Assuming max 1000 elements for primitive C
    int ${name}_len = 0;
    char* token${index} = strtok(raw${index} + 1, ",]");
    while(token${index} != NULL) {
        ${name}[${name}_len++] = atoi(token${index});
        token${index} = strtok(NULL, ",]");
    }`;
        }
        return `    char* ${name} = lines[${index}];`; 
    };

    for (let i = 0; i < metadata.parameters.length; i++) {
        parsers += parseLogic(i, metadata.parameters[i].type, `arg${i}`) + '\n';
        paramNames.push(`arg${i}`);
    }

    let serializers = '    printf("%d\\n", result);'; // Default primitive
    const retT = metadata.returnType?.toLowerCase().replace(/\s+/g, '') || '';
    if (retT === 'int[]' || retT === 'number[]') {
        // Warning: Requires function to return length or we can't serialize arrays in C automatically.
        // We will default to a basic implementation.
        serializers = `    // Returning dynamic array in C without length is unsupported currently`;
    } else if (retT === 'string') {
        serializers = '    printf("%s\\n", result);';
    }

    const functionCall = `${metadata.functionName}(${paramNames.join(', ')})`;

    template = template.replace('{{BUILDERS}}', ''); 
    template = template.replace('{{USER_CODE}}', sourceCode);
    template = template.replace('{{PARSERS}}', parsers);
    template = template.replace('{{FUNCTION_CALL}}', functionCall);
    template = template.replace('{{SERIALIZERS}}', serializers);

    return template;
  }
}
