import { BaseAdapter, LanguageCapabilities, ProblemMetadata } from './BaseAdapter';
import * as fs from 'fs';
import * as path from 'path';
import { pythonParserLine } from '../param-parsers';

export class PythonAdapter implements BaseAdapter {
  get language(): string {
    return 'python';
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
    const templatePath = path.join(process.cwd(), 'src', 'services', 'judge', 'templates', 'python.template');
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
class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next

def buildLinkedList(arr):
    if not arr:
        return None
    head = ListNode(arr[0])
    current = head
    for val in arr[1:]:
        current.next = ListNode(val)
        current = current.next
    return head

def serializeLinkedList(head):
    arr = []
    while head:
        arr.append(head.val)
        head = head.next
    return arr
`;
      for (let i = 0; i < metadata.parameters.length; i++) {
        parsers += pythonParserLine(i, metadata.parameters[i].type, `arg${i}`);
        paramNames.push(`arg${i}`);
      }
      if (metadata.returnType?.toLowerCase() === 'listnode') {
        serializers = '        final_output = serializeLinkedList(result)';
      }
    } else {
      for (let i = 0; i < metadata.parameters.length; i++) {
        parsers += pythonParserLine(i, metadata.parameters[i].type, `arg${i}`);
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
