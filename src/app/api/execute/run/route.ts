import { NextResponse } from 'next/server';

const PISTON_API_URL = 'http://127.0.0.1:2000/api/v2/execute';



export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { language, version, source_code, stdin } = body;

        // 1. Validation
        if (!source_code || source_code.trim() === '') {
            return NextResponse.json({ 
                status: 'execution_failed', 
                stdout: '', 
                stderr: 'Source code cannot be empty',
                compile_output: '',
                time: '0',
                memory: '0'
            }, { status: 400 });
        }

        // Check size (e.g., 50KB limit)
        if (source_code.length > 50000) {
            return NextResponse.json({
                status: 'execution_failed',
                stdout: '',
                stderr: 'Source code exceeds size limit (50KB)',
                compile_output: '',
                time: '0',
                memory: '0'
            }, { status: 400 });
        }

        if (!language || !version) {
            return NextResponse.json({
                status: 'execution_failed',
                stdout: '',
                stderr: 'Language and version must be provided',
                compile_output: '',
                time: '0',
                memory: '0'
            }, { status: 400 });
        }

        // 2. Prepare Piston Payload
        const payload = {
            language: language,
            version: version,
            files: [
                {
                    name: 'main', 
                    content: source_code
                }
            ],
            stdin: stdin || "",
            run_timeout: 3000, // Reduced to 3s to match Piston's default max limit
            compile_timeout: 10000 
        };

        // 3. Call Piston API using fetch
        try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 8000); // 8s timeout to catch network issues
            
            const response = await fetch(PISTON_API_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload),
                signal: controller.signal
            });
            clearTimeout(timeoutId);

            if (!response.ok) {
                const errorBody = await response.text();
                throw new Error(`Piston API returned ${response.status}: ${errorBody}`);
            }

            const data = await response.json();
            const runStage = data.run || {};
            const compileStage = data.compile || {}; 

            // Determine status
            let status = 'success';
            if (runStage.status === 'TO') {
                status = 'timeout';
            } else if (runStage.signal || runStage.code !== 0) {
                status = 'runtime_error';
            }
            // If compile failed
            if (compileStage.code && compileStage.code !== 0) {
                status = 'compile_error';
            }

            // 4. Format Response
            const result = {
                stdout: runStage.stdout || '',
                stderr: runStage.stderr || '', // Runtime errors usually here
                compile_output: compileStage.stdout || compileStage.stderr || '', // Compile errors here
                time: "N/A", 
                memory: "N/A",
                status: status
            };
            
            // Override status logic: if compile error exists, it takes precedence
            if (status === 'compile_error') {
                 // For compile error, usually stderr is in compile_output
                 result.stdout = '';
                 result.stderr = ''; // Clear runtime stderr
            }

            return NextResponse.json(result);
        } catch (apiError: any) {
            console.error('Piston API Error:', apiError.message);
             return NextResponse.json({
                stdout: "",
                stderr: `Piston Error: ${apiError.message}`,
                compile_output: "",
                time: "0",
                memory: "0",
                status: "execution_failed"
            }, { status: 200 }); // Return 200 so frontend parses the JSON and shows the error
        }
    } catch (error: any) {
        console.error('Piston Route Error:', error);
        return NextResponse.json({
            stdout: "",
            stderr: `Internal Server Error: ${error.message}`,
            compile_output: "",
            time: "0",
            memory: "0",
            status: "execution_failed"
        }, { status: 200 }); // Return 200 so frontend parses the JSON and shows the error
    }
}
