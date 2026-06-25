import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import * as jose from 'jose';
import connectDB from '@/lib/db';
import SystemConfig from '@/models/SystemConfig';

export const dynamic = 'force-dynamic';

async function verifyOfficer() {
  const cookieStore = await cookies();
  const token = cookieStore.get('session')?.value;
  if (!token) return false;
  
  try {
    const secret = new TextEncoder().encode(process.env.JWT_SECRET || 'fallback_secret');
    const { payload } = await jose.jwtVerify(token, secret);
    return payload.role === 'officer';
  } catch (e) {
    return false;
  }
}

export async function POST(request: Request) {
  try {
    const isOfficer = await verifyOfficer();
    if (!isOfficer) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const { difficulty, topics } = await request.json();

    await connectDB();
    const config = await SystemConfig.getSingleton();

    if (!config.openRouterApiKey) {
      return NextResponse.json({ error: 'No OpenRouter API Key configured in System Settings.' }, { status: 400 });
    }

    const prompt = `
You are an expert computer science professor. Your task is to generate a high-quality data structures and algorithms coding problem.
${difficulty ? `Difficulty should be: ${difficulty}.` : 'Choose a random difficulty.'}
${topics ? `Topics should cover: ${topics}.` : 'Choose random DSA topics.'}

You MUST return your response as a STRICT, valid JSON object with NO markdown wrapping, NO backticks, and NO conversational text. Just the raw JSON.

The JSON object must match this exact structure:
{
  "title": "String - The name of the problem",
  "difficulty": "String - Must be exactly 'Easy', 'Medium', or 'Hard'",
  "topics": "String - Comma separated list of topics (e.g., 'Array, Hash Table')",
  "description": "String - The detailed problem statement. Use newlines (\\n) for formatting.",
  "inputFormat": "String - Explanation of the input format.",
  "outputFormat": "String - Explanation of the output format.",
  "constraints": "String - Important constraints (e.g., '1 <= nums.length <= 10^4'). Use newlines.",
  "sampleInput": "String - A sample standard input.",
  "sampleOutput": "String - The expected standard output for the sample input.",
  "testCases": [
    {
      "input": "String - Exact string passed to standard input (stdin).",
      "output": "String - Exact string expected from standard output (stdout)."
    }
  ]
}

Ensure you provide at least 3 distinct test cases in the testCases array. They must be robust. Do not include markdown code blocks around the JSON.
    `.trim();

    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${config.openRouterApiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: config.openRouterModel || 'meta-llama/llama-3-8b-instruct',
        messages: [{ role: 'user', content: prompt }],
        response_format: { type: "json_object" } // Tell supporting models to return JSON
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("OpenRouter API Error:", errText);
      return NextResponse.json({ error: 'Failed to communicate with AI provider.' }, { status: 500 });
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || "";
    
    // Clean up potential markdown code block wrappers (```json ... ```)
    const cleanedContent = content.replace(/^```json/i, '').replace(/```$/i, '').trim();

    let parsedResult;
    try {
      parsedResult = JSON.parse(cleanedContent);
    } catch (parseError) {
      console.error("Failed to parse AI response as JSON:", cleanedContent);
      return NextResponse.json({ error: 'AI returned malformed JSON.' }, { status: 500 });
    }

    return NextResponse.json(parsedResult, { status: 200 });

  } catch (error: any) {
    console.error("AI Generation Route Error:", error);
    return NextResponse.json({ error: error.message || 'Unknown error occurred' }, { status: 500 });
  }
}
