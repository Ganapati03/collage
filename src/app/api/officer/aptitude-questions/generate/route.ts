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

    const { topic, difficulty, title } = await request.json();

    await connectDB();
    const config = await SystemConfig.getSingleton();

    if (!config.openRouterApiKey) {
      return NextResponse.json({ error: 'No OpenRouter API Key configured in System Settings.' }, { status: 400 });
    }

    const prompt = `
You are an expert aptitude and reasoning test creator. Your task is to generate a high-quality multiple choice aptitude question.
${title ? `The question MUST be specifically about: "${title}".` : ''}
${difficulty ? `Difficulty should be: ${difficulty}.` : 'Choose a random difficulty.'}
${topic ? `Topic category: ${topic}.` : 'Choose a random aptitude topic (e.g. Quantitative, Logical, Verbal).'}

You MUST return your response as a STRICT, valid JSON object with NO markdown wrapping, NO backticks, and NO conversational text. Just the raw JSON.

The JSON object must match this exact structure:
{
  "title": "String - The detailed aptitude question text itself.",
  "options": [
    "String - Option A",
    "String - Option B",
    "String - Option C",
    "String - Option D"
  ],
  "correctOptionIndex": "Number - 0, 1, 2, or 3 representing the index of the correct option in the options array.",
  "explanation": "String - A step-by-step explanation of the solution."
}

Ensure there are exactly 4 options. Do not include markdown code blocks around the JSON.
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
        response_format: { type: "json_object" }
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("OpenRouter API Error:", errText);
      return NextResponse.json({ error: 'Failed to communicate with AI provider.' }, { status: 500 });
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || "";
    
    // Clean up potential markdown code block wrappers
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
