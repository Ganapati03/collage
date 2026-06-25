import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import MockInterviewAttempt from '@/models/MockInterviewAttempt';
import SystemConfig from '@/models/SystemConfig';
import { verifyAuth } from '@/lib/auth';

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const session = await verifyAuth();
    if (!session || !session.userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();
    const { id: attemptId } = await context.params;
    
    const config = await SystemConfig.getSingleton();
    if (!config.openRouterApiKey) {
      return NextResponse.json({ error: 'AI not configured' }, { status: 500 });
    }

    const attempt = await MockInterviewAttempt.findById(attemptId).populate('templateId');
    if (!attempt) {
      return NextResponse.json({ error: 'Attempt not found' }, { status: 404 });
    }

    // Build the transcript text
    let transcriptText = '';
    attempt.qna.forEach((qa: any, i: number) => {
        transcriptText += `Q${i+1}: ${qa.question}\nA${i+1}: ${qa.answer}\n\n`;
    });

    if (!transcriptText.trim()) {
        return NextResponse.json({ error: 'No answers provided to evaluate.' }, { status: 400 });
    }

    const body = await request.json();
    const expressionScore = body.expressionScore || 100;

    // AI Evaluation Prompt
    const systemPrompt = `You are an expert technical interviewer evaluating a candidate's mock interview.
Below is the transcript of the questions asked and the candidate's answers.
Critically evaluate their performance.

Return ONLY a raw JSON object with this exact structure:
{
    "overallScore": [Number 0-100],
    "knowledgeScore": [Number 0-100],
    "communicationScore": [Number 0-100],
    "feedback": "A 3-sentence holistic feedback paragraph.",
    "strengths": ["Strength 1", "Strength 2"],
    "weaknesses": ["Actionable weakness 1", "Actionable weakness 2"]
}`;

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${config.openRouterApiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: config.openRouterModel || "meta-llama/llama-3-8b-instruct",
        messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: `TRANSCRIPT:\n${transcriptText}` }
        ],
        response_format: { type: "json_object" }
      })
    });

    if (!response.ok) {
       return NextResponse.json({ error: 'AI failed to evaluate interview.' }, { status: 500 });
    }

    const aiData = await response.json();
    let evaluation = { overallScore: 50, knowledgeScore: 50, communicationScore: 50, feedback: "Evaluation failed.", strengths: [], weaknesses: [] };
    try {
        let contentStr = aiData.choices[0].message.content.trim();
        // Robust JSON extraction using regex
        const jsonMatch = contentStr.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            contentStr = jsonMatch[0];
        }
        evaluation = JSON.parse(contentStr);
    } catch (e) {
        console.error("Failed to parse AI evaluation:", e, aiData.choices[0].message.content);
    }

    // Merge Expression Score from Frontend
    evaluation.expressionScore = expressionScore;

    // Track Tokens
    const tokensUsed = aiData.usage?.total_tokens || 0;
    if (tokensUsed > 0) {
        config.totalTokensUsed = (config.totalTokensUsed || 0) + tokensUsed;
        await config.save();
    }

    // Update Attempt in DB
    attempt.status = 'completed';
    attempt.evaluation = evaluation;
    await attempt.save();

    return NextResponse.json({ success: true, evaluation }, { status: 200 });

  } catch (error: any) {
    console.error('Interview submit error:', error);
    return NextResponse.json({ error: 'Failed to evaluate interview.' }, { status: 500 });
  }
}
