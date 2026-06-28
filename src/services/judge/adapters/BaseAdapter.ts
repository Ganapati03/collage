export interface LanguageCapabilities {
  functionMode: boolean;
  stdinMode: boolean;
  supportedBuilders: string[];
  supportedSerializers: string[];
  compilerVersion?: string;
  runtimeVersion?: string;
}

export interface ProblemMetadata {
  functionName: string;
  parameters: { name: string; type: string }[];
  returnType: string;
  problemType?: string;
}

export interface BaseAdapter {
  /**
   * Identifies the language (e.g. "javascript", "python")
   */
  get language(): string;

  /**
   * Returns the capabilities of this language adapter
   */
  get capabilities(): LanguageCapabilities;

  /**
   * Retrieves the raw template string for the language wrapper.
   */
  getTemplate(): string;

  /**
   * Generates the fully hydrated wrapper source code from the template.
   */
  generateWrapper(sourceCode: string, metadata: ProblemMetadata): string;

  /**
   * Validates if the given metadata is fully supported by this language adapter.
   * Throws an error if unsupported.
   */
  validateMetadata(metadata: ProblemMetadata): void;
}
