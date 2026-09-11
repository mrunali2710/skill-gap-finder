import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

export async function POST(request: Request): Promise<Response> {
  try {
    const body = (await request.json().catch(() => null)) as
      | { name?: string; email?: string; password?: string }
      | null;

    const name = body?.name?.trim();
    const email = body?.email?.toLowerCase().trim();
    const password = body?.password ?? "";

    if (!name || !email || !password) {
      return Response.json(
        { error: "Name, email, and password are required." },
        { status: 400 },
      );
    }

    if (password.length < 6) {
      return Response.json(
        { error: "Password must be at least 6 characters long." },
        { status: 400 },
      );
    }

    const existing = await prisma.user.findUnique({
      where: { email },
    });

    if (existing) {
      return Response.json(
        { error: "An account with this email already exists." },
        { status: 409 },
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);

    await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
      },
    });

    return Response.json({ success: true });
  } catch (error) {
    console.error("Register API error:", error);
    return Response.json(
      { error: "Unexpected server error while registering." },
      { status: 500 },
    );
  }
}

