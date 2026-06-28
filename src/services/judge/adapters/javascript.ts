import { BaseAdapter, LanguageCapabilities, ProblemMetadata } from './BaseAdapter';
import * as fs from 'fs';
import * as path from 'path';
import { javascriptParserLine } from '../param-parsers';

export class JavascriptAdapter implements BaseAdapter {
  get language(): string {
    return 'javascript';
  }

  get capabilities(): LanguageCapabilities {
    return {
      functionMode: true,
      stdinMode: true,
      supportedBuilders: ['ARRAY', 'STRING', 'LINKED_LIST'],
      supportedSerializers: ['ARRAY', 'STRING', 'LINKED_LIST'],
    };
  }

  getTemplate(): string {
    const templatePath = path.join(process.cwd(), 'src', 'services', 'judge', 'templates', 'javascript.template');
    return fs.readFileSync(templatePath, 'utf8');
  }

  validateMetadata(metadata: ProblemMetadata): void {
    if (!metadata.functionName) throw new Error('Metadata Validation Error: Missing functionName');
    if (!metadata.parameters?.length) throw new Error('Metadata Validation Error: Missing parameters');
  }

  generateWrapper(sourceCode: string, metadata: ProblemMetadata): string {
    this.validateMetadata(metadata);

    let template = this.getTemplate();
    let builders = '';
    let parsers = '';
    const paramNames: string[] = [];
    let serializers = '';

    if (metadata.problemType === 'LINKED_LIST') {
      builders = `
class ListNode {
    constructor(val = 0, next = null) {
        this.val = val;
        this.next = next;
    }
}
function buildLinkedList(arr) {
    if (!arr || !arr.length) return null;
    let head = new ListNode(arr[0]);
    let current = head;
    for (let i = 1; i < arr.length; i++) {
        current.next = new ListNode(arr[i]);
        current = current.next;
    }
    return head;
}
function serializeLinkedList(head) {
    let arr = [];
    while (head) {
        arr.push(head.val);
        head = head.next;
    }
    return arr;
}
`;
      for (let i = 0; i < metadata.parameters.length; i++) {
        parsers += javascriptParserLine(i, metadata.parameters[i].type, `arg${i}`);
        paramNames.push(`arg${i}`);
      }
      if (metadata.returnType?.toLowerCase() === 'listnode') {
        serializers = '    finalOutput = serializeLinkedList(result);';
      }
    } else {
      for (let i = 0; i < metadata.parameters.length; i++) {
        parsers += javascriptParserLine(i, metadata.parameters[i].type, `arg${i}`);
        paramNames.push(`arg${i}`);
      }
    }

    const functionCall = `${metadata.functionName}(${paramNames.join(', ')})`;

    template = template.replace('{{BUILDERS}}', builders);
    template = template.replace('{{USER_CODE}}', sourceCode);
    template = template.replace('{{PARSERS}}', parsers);
    template = template.replace('{{FUNCTION_CALL}}', functionCall);
    template = template.replace('{{SERIALIZERS}}', serializers);

    return template;
  }
}
