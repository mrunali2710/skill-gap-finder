import { GoogleGenerativeAI } from "@google/generative-ai";
import pdfParse from "pdf-parse";
import { prisma } from "@/lib/prisma";
import { verifyToken } from "@/lib/auth";

export const runtime = "nodejs";

type AnalysisResult = {
  score: number;
  strengths: string[];
  gaps: string[];
  advice: string;
};

function extractJson(text: string): string {
  const fenced =
    text.match(/```json([\s\S]*?)```/i) ?? text.match(/```([\s\S]*?)```/i);

  const content = fenced ? fenced[1] : text;
  const firstBrace = content.indexOf("{");
  const lastBrace = content.lastIndexOf("}");

  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    return content.slice(firstBrace, lastBrace + 1).trim();
  }

  return content.trim();
}

export async function POST(request: Request): Promise<Response> {
  try {
    const authHeader = request.headers.get("authorization") ?? "";
    const token = authHeader.startsWith("Bearer ")
      ? authHeader.slice("Bearer ".length).trim()
      : "";

    if (!token) {
      return Response.json(
        { error: "Unauthorized. Please log in." },
        { status: 401 },
      );
    }

    let userId: string;
    try {
      const payload = verifyToken(token);
      userId = payload.userId;
    } catch {
      return Response.json(
        { error: "Invalid or expired token. Please log in again." },
        { status: 401 },
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return Response.json(
        { error: "GEMINI_API_KEY is not configured on the server." },
        { status: 500 },
      );
    }

    const formData = await request.formData();
    const resumeFile = formData.get("resume");
    const jobDescription = formData.get("jobDescription");

    if (!(resumeFile instanceof File)) {
      return Response.json(
        { error: "Resume file is required and must be a PDF." },
        { status: 400 },
      );
    }

    if (typeof jobDescription !== "string" || !jobDescription.trim()) {
      return Response.json(
        { error: "Job description is required." },
        { status: 400 },
      );
    }

    const arrayBuffer = await resumeFile.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const pdfData = await pdfParse(buffer);
    const resumeText = pdfData.text;

    const genAI = new GoogleGenerativeAI(apiKey);
    // Use a baseline text model that is available on v1beta.
    const model = genAI.getGenerativeModel({
      model: "gemini-3-flash-preview",
    });

    const prompt = `
You are a career coach. Compare the following resume text with the job description and respond ONLY with JSON that matches this TypeScript type:

{
  "score": number,
  "strengths": string[],
  "gaps": string[],
  "advice": string
}

Rules:
- score is an integer 0–100 representing how strong the candidate is for the role.
- strengths lists concrete skills and experiences that match the job.
- gaps lists specific missing or weak skills, tools, or experiences from the job description.
- advice is 2–4 sentences of practical, encouraging guidance.
- Do not wrap the JSON in any explanation or markdown.

JOB DESCRIPTION:
${jobDescription}

RESUME:
${resumeText}
`;

    const result = await model.generateContent(prompt);
    const rawText = result.response.text();
    const jsonText = extractJson(rawText);

    let analysis: AnalysisResult;
    try {
      analysis = JSON.parse(jsonText) as AnalysisResult;
    } catch (error) {
      return Response.json(
        {
          error:
            "Failed to parse model response as JSON. Please try again or refine the prompt.",
        },
        { status: 500 },
      );
    }

    await prisma.analysis.create({
      data: {
        userId,
        resumeText,
        jobDescription,
        score: analysis.score,
        strengths: analysis.strengths,
        gaps: analysis.gaps,
        advice: analysis.advice,
      },
    });

    return Response.json(analysis satisfies AnalysisResult);
  } catch (error) {
    console.error("Analyze API error:", error);

    const maybeStatus =
      typeof error === "object" && error !== null && "status" in error
        ? // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (error as any).status
        : undefined;

    if (maybeStatus === 429) {
      return Response.json(
        {
          error:
            "Gemini API quota has been exceeded for this project. Please check your plan/billing in ai.google.dev or try again later.",
        },
        { status: 429 },
      );
    }

    return Response.json(
      { error: "Unexpected server error while analyzing resume." },
      { status: 500 },
    );
  }
}

