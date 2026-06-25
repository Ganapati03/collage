import { NextResponse } from 'next/server';
import { verifyAuth } from '@/lib/auth';
import connectDB from '@/lib/db';
import MockInterviewAttempt from '@/models/MockInterviewAttempt';
import MockInterviewTemplate from '@/models/MockInterviewTemplate';
import SystemConfig from '@/models/SystemConfig';

export async function POST(request: Request) {
  try {
    const session = await verifyAuth();
    if (!session || !session.userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { attemptId, lastAnswer } = await request.json();
    if (!attemptId) {
      return NextResponse.json({ error: 'Attempt ID required' }, { status: 400 });
    }

    await connectDB();
    const config = await SystemConfig.getSingleton();
    if (!config.openRouterApiKey) {
      return NextResponse.json({ error: 'AI not configured' }, { status: 500 });
    }

    const attempt = await MockInterviewAttempt.findById(attemptId).populate('templateId');
    if (!attempt) {
      return NextResponse.json({ error: 'Attempt not found' }, { status: 404 });
    }

    const template = attempt.templateId;
    const domains = template.domains ? template.domains.join(', ') : 'General Programming';
    const difficulty = template.difficulty || 'Intermediate';

    // If there was a previous answer, save it to the array
    if (lastAnswer && attempt.qna.length > 0) {
      attempt.qna[attempt.qna.length - 1].answer = lastAnswer;
      await attempt.save();
    }

    // Build the AI Prompt
    const systemPrompt = `You are an expert technical interviewer for the following domains: ${domains}.
You are conducting a live interview at a ${difficulty.toUpperCase()} difficulty level. 
Adjust your questioning appropriately (e.g. basic concepts for Beginner, complex architectural/system design questions for Advanced).
Based on the interview context, ask ONE challenging, highly specific interview question.
CRITICAL INSTRUCTION: Keep your question VERY short and conversational. Maximum 1-2 sentences. Do NOT ask multi-part questions.
Do NOT provide greetings or feedback. Just return the pure string of the question you want to ask.
Format your response as a raw JSON object: {"question": "The question text"}`;

    const messages = [{ role: 'system', content: systemPrompt }];
    
    // Add context of previous Q&A
    for (const qa of attempt.qna) {
      messages.push({ role: 'assistant', content: qa.question });
      if (qa.answer) {
        messages.push({ role: 'user', content: qa.answer });
      }
    }

    // Ask AI to generate the NEXT question
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${config.openRouterApiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: config.openRouterModel || "meta-llama/llama-3-8b-instruct",
        messages: messages,
        response_format: { type: "json_object" }
      })
    });

    if (!response.ok) {
       console.error("OpenRouter Error:", await response.text());
       return NextResponse.json({ error: 'AI failed to generate question.' }, { status: 500 });
    }

    const aiData = await response.json();
    let nextQuestion = "Could you tell me more about your experience?";
    try {
        let contentStr = aiData.choices[0].message.content.trim();
        if (contentStr.startsWith("```json")) {
            contentStr = contentStr.replace(/```json/g, "").replace(/```/g, "").trim();
        }
        const parsed = JSON.parse(contentStr);
        nextQuestion = parsed.question || nextQuestion;
    } catch (e) {
        console.error("Failed to parse AI response:", e, aiData.choices[0].message.content);
    }

    // Save the new question to DB
    attempt.qna.push({ question: nextQuestion, answer: "" });
    await attempt.save();

    return NextResponse.json({ question: nextQuestion }, { status: 200 });
  } catch (error) {
    console.error('Generate question error:', error);
    return NextResponse.json({ error: 'Failed to generate question.' }, { status: 500 });
  }
}
