import { NextResponse } from 'next/server';
import { verifyAuth } from '@/lib/auth';
import connectDB from '@/lib/db';
import Resume from '@/models/Resume';
import SystemConfig from '@/models/SystemConfig';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import zlib from 'zlib';
// @ts-ignore
const pdfParse = require('pdf-parse/lib/pdf-parse.js');

export async function POST(req: Request) {
  try {
    const session = await verifyAuth();
    if (!session || !session.userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get('resume') as File;

    if (!file) {
      return NextResponse.json({ error: 'No resume file uploaded' }, { status: 400 });
    }

    // 1. Read file buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // 2. Extract Text using pdf-parse
    let parsedText = "";
    try {
        const data = await pdfParse(buffer);
        parsedText = data.text;
    } catch (err: any) {
        console.error("PDF Parsing failed:", err);
        return NextResponse.json({ error: 'Failed to read PDF text. Details: ' + (err.message || err) }, { status: 400 });
    }

    if (!parsedText || parsedText.trim().length < 50) {
        return NextResponse.json({ error: 'Could not extract sufficient text from the PDF. Ensure it is not an image-only PDF.' }, { status: 400 });
    }

    // --- TOKEN OPTIMIZATION 1: Minify & Truncate Text ---
    // Remove all double spaces, tabs, and newlines to compress the prompt size.
    // Cap at 4000 characters (~1000 tokens) which is plenty for 99% of resumes.
    const cleanText = parsedText.replace(/\s+/g, ' ').trim().substring(0, 4000);

    // --- TOKEN OPTIMIZATION 2: Caching via Hash ---
    const textHash = crypto.createHash('sha256').update(cleanText).digest('hex');

    await connectDB();

    // Check if this EXACT resume text was already analyzed by this user
    const existingResume = await Resume.findOne({ user: session.userId, textHash });
    if (existingResume) {
        // Return cached result, ZERO tokens consumed!
        const resumeData = {
          id: existingResume._id.toString(),
          fileName: file.name || existingResume.fileName,
          uploadDate: new Date().toISOString(),
          atsScore: existingResume.analysis.atsScore,
          version: existingResume.version,
          analysis: existingResume.analysis
        };
        return NextResponse.json({ success: true, resume: resumeData, tokensConsumed: 0, cached: true }, { status: 200 });
    }

    // 3. Fetch AI Configuration
    const config = await SystemConfig.getSingleton();
    if (!config.openRouterApiKey) {
        return NextResponse.json({ error: 'AI Integration is not configured. Please contact the administrator.' }, { status: 500 });
    }

    // 4. Send to OpenRouter
    const systemPrompt = `You are a strict, expert ATS (Applicant Tracking System) evaluator. Critically analyze the provided resume text.
    
    STRICT GRADING RULES:
    1. Content Score (0-100): Start at 50. Add points for quantifiable metrics (e.g., "increased sales by 20%"). Deduct 10 points for vague descriptions. Deduct 20 points for missing project details.
    2. Format Score (0-100): Start at 60. Deduct 20 points if section headers (Experience, Education, Skills) are missing or jumbled.
    3. Keyword Score (0-100): Extract the applicant's role based on the text. If they lack standard industry keywords for that role, maximum score is 40.
    4. Overall ATS Score (0-100): This must be the exact average of Content, Format, and Keyword scores.
    5. Detailed Improvements: For the improvements section, you MUST provide highly detailed suggestions. Do not use generic phrases. Extract a weak bullet point from their text and provide a specific example of how to rewrite it with metrics.
    
    Your grading must be harsh and highly realistic. A truly average resume should score around 40-60. Do NOT give scores above 75 unless the resume is exceptional.
    
    Return ONLY a raw JSON object with no markdown formatting or other text.
    Format exactly like this:
    {
        "atsScore": [Number between 0-100 representing the overall score],
        "contentScore": [Number 0-100 based on impact and metrics],
        "formatScore": [Number 0-100 based on readability of extracted text],
        "keywordScore": [Number 0-100 based on industry standard tech keywords],
        "strengths": ["Specific strength 1 found in the text", "Specific strength 2"],
        "improvements": [
            "Detailed suggestion quoting a weak part of their resume and providing an exact rewrite example.",
            "Detailed suggestion on missing sections or specific metrics to add, tailored to their exact role."
        ],
        "missingKeywords": ["Specific tech/industry keywords that are missing"],
        "summary": "Provide a blunt 2-sentence summary explaining EXACTLY why it received this atsScore and what the biggest weakness is."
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
                { role: "user", content: `RESUME TEXT:\n${cleanText}` }
            ],
            response_format: { type: "json_object" }
        })
    });

    if (!response.ok) {
        const errData = await response.text();
        console.error("OpenRouter Error:", errData);
        return NextResponse.json({ error: 'AI Evaluation failed. Please check Admin API keys.' }, { status: 500 });
    }

    const aiData = await response.json();
    
    // 5. Update Telemetry / Token Tracking
    const tokensUsed = aiData.usage?.total_tokens || 0;
    if (tokensUsed > 0) {
        config.totalTokensUsed = (config.totalTokensUsed || 0) + tokensUsed;
        await config.save();
    }

    // 6. Parse AI JSON
    let analysis;
    try {
        let contentStr = aiData.choices[0].message.content.trim();
        // Fallback cleanup if LLM returns markdown codeblocks
        if (contentStr.startsWith("```json")) {
            contentStr = contentStr.replace(/```json/g, "").replace(/```/g, "").trim();
        }
        analysis = JSON.parse(contentStr);
    } catch (err) {
        console.error("Failed to parse AI JSON:", err, aiData.choices[0].message.content);
        return NextResponse.json({ error: 'AI returned an invalid format.' }, { status: 500 });
    }

    // 7. Ensure upload directory exists and save compressed buffer
    const uploadDir = path.join(process.cwd(), 'uploads', 'resumes');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    const compressedBuffer = zlib.gzipSync(buffer);
    const fileName = file.name || 'Resume.pdf';
    const timestamp = Date.now();
    const safeFileName = `${session.userId}_${timestamp}.gz`;
    const localFilePath = path.join(uploadDir, safeFileName);
    fs.writeFileSync(localFilePath, compressedBuffer);

    // 8. Determine version number
    const previousResumes = await Resume.countDocuments({ user: session.userId });
    const version = previousResumes + 1;

    // 9. Save to DB
    const newResume = await Resume.create({
      user: session.userId,
      fileName: fileName,
      localFilePath: localFilePath,
      textHash: textHash,
      version: version,
      analysis: analysis
    });

    const resumeData = {
      id: newResume._id.toString(),
      fileName: newResume.fileName,
      uploadDate: newResume.createdAt.toISOString(),
      atsScore: newResume.analysis.atsScore,
      version: newResume.version,
      analysis: newResume.analysis
    };

    return NextResponse.json({ success: true, resume: resumeData, tokensConsumed: tokensUsed }, { status: 201 });
  } catch (error: any) {
    console.error('Resume upload error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
