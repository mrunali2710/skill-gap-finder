import type { Analysis } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { verifyToken } from "@/lib/auth";

export const runtime = "nodejs";

export async function GET(request: Request): Promise<Response> {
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

    const analyses = await prisma.analysis.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });

    return Response.json(
      analyses.map((a: Analysis) => ({
        id: a.id,
        createdAt: a.createdAt,
        score: a.score,
        strengths: a.strengths,
        gaps: a.gaps,
        advice: a.advice,
      })),
    );
  } catch (error) {
    console.error("History API error:", error);
    return Response.json(
      { error: "Unexpected server error while fetching history." },
      { status: 500 },
    );
  }
}

