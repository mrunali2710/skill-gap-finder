import jwt from "jsonwebtoken";

type JwtPayload = {
  userId: string;
  email: string;
};

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  // In Next.js API routes this will evaluate on the server.
  console.warn("JWT_SECRET is not set. Auth routes will fail at runtime.");
}

export function createToken(payload: JwtPayload): string {
  if (!JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured on the server.");
  }

  return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });
}

export function verifyToken(token: string): JwtPayload {
  if (!JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured on the server.");
  }

  const decoded = jwt.verify(token, JWT_SECRET);

  if (typeof decoded !== "object" || decoded === null || !("userId" in decoded)) {
    throw new Error("Invalid token payload");
  }

  return decoded as JwtPayload;
}

