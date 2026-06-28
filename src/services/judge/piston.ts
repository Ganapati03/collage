const PISTON_URL = process.env.PISTON_URL || 'http://127.0.0.1:2000';

export interface PistonExecuteResult {
  stdout: string;
  stderr: string;
  compile_output: string;
  status: 'success' | 'compile_error' | 'runtime_error' | 'timeout' | 'execution_failed';
  time: string;
  memory: string;
}

/** Piston requires specific file names for some languages. */
export function getPistonFileName(language: string): string {
  const lang = language.toLowerCase();
  if (lang === 'java') return 'Main';
  if (lang === 'csharp' || lang === 'mono' || lang === 'c#') return 'Main';
  if (lang === 'php') return 'main';
  if (lang === 'ruby') return 'main';
  if (lang === 'go') return 'main';
  return 'main';
}

/** Piston enforces run_timeout <= 3000ms on this instance. */
export function getPistonTimeouts(language: string): { runTimeout: number; compileTimeout: number } {
  return { runTimeout: 3000, compileTimeout: 10000 };
}

export async function executeOnPiston(
  language: string,
  version: string,
  sourceCode: string,
  stdin: string,
  options?: { runTimeout?: number; compileTimeout?: number }
): Promise<PistonExecuteResult> {
  const fileName = getPistonFileName(language);
  const defaults = getPistonTimeouts(language);
  const payload = {
    language,
    version,
    files: [{ name: fileName, content: sourceCode }],
    stdin: stdin ?? '',
    run_timeout: options?.runTimeout ?? defaults.runTimeout,
    compile_timeout: options?.compileTimeout ?? defaults.compileTimeout,
  };

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);

    const response = await fetch(`${PISTON_URL}/api/v2/execute`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (!response.ok) {
      const errorBody = await response.text();
      throw new Error(`Piston API returned ${response.status}: ${errorBody}`);
    }

    const data = await response.json();
    const runStage = data.run || {};
    const compileStage = data.compile || {};

    let status: PistonExecuteResult['status'] = 'success';
    if (compileStage.code && compileStage.code !== 0) {
      status = 'compile_error';
    } else if (runStage.status === 'TO') {
      status = 'timeout';
    } else if (runStage.signal || runStage.code !== 0) {
      status = 'runtime_error';
    }

    const compileOutput = [compileStage.stdout, compileStage.stderr]
      .filter(Boolean)
      .join('\n');

    return {
      stdout: status === 'compile_error' ? '' : runStage.stdout || '',
      stderr: status === 'compile_error' ? '' : runStage.stderr || '',
      compile_output: compileOutput,
      time: 'N/A',
      memory: 'N/A',
      status,
    };
  } catch (error: any) {
    return {
      stdout: '',
      stderr: `Piston Error: ${error.message}`,
      compile_output: '',
      time: '0',
      memory: '0',
      status: 'execution_failed',
    };
  }
}
