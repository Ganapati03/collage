import { BaseAdapter, LanguageCapabilities, ProblemMetadata } from './BaseAdapter';
import * as fs from 'fs';
import * as path from 'path';
import { goParserLine, goSerializer, GO_ARRAY_HELPER, goNeedsArrayHelper } from '../param-parsers';

export class GoAdapter implements BaseAdapter {
  get language(): string {
    return 'go';
  }

  get capabilities(): LanguageCapabilities {
    return {
      functionMode: true,
      stdinMode: true,
      supportedBuilders: ['ARRAY', 'STRING'],
      supportedSerializers: ['ARRAY', 'STRING'],
    };
  }

  getTemplate(): string {
    const templatePath = path.join(process.cwd(), 'src', 'services', 'judge', 'templates', 'go.template');
    return fs.readFileSync(templatePath, 'utf8');
  }

  validateMetadata(metadata: ProblemMetadata): void {
    if (!metadata.functionName) throw new Error('Metadata Validation Error: Missing functionName');
    if (!metadata.parameters?.length) throw new Error('Metadata Validation Error: Missing parameters');
  }

  generateWrapper(sourceCode: string, metadata: ProblemMetadata): string {
    this.validateMetadata(metadata);

    let template = this.getTemplate();
    let parsers = '';
    const paramNames: string[] = [];

    for (let i = 0; i < metadata.parameters.length; i++) {
      parsers += goParserLine(i, metadata.parameters[i].type, `arg${i}`);
      paramNames.push(`arg${i}`);
    }

    const serializers = goSerializer(metadata.returnType || 'void');
    const functionCall = `${metadata.functionName}(${paramNames.join(', ')})`;
    const builders = goNeedsArrayHelper(metadata) ? GO_ARRAY_HELPER : '';

    template = template.replace('{{BUILDERS}}', builders);
    template = template.replace('{{USER_CODE}}', sourceCode);
    template = template.replace('{{PARSERS}}', parsers);
    template = template.replace('{{FUNCTION_CALL}}', functionCall);
    template = template.replace('{{SERIALIZERS}}', serializers);

    return template;
  }
}
