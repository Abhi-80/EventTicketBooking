import jwt from 'jsonwebtoken';

/** What we put inside a token: just enough to identify the user and their role. */
export interface TokenPayload {
  sub: string;
  role: string;
}

const TOKEN_TTL = '24h';

function secret(): string {
  const value = process.env.JWT_SECRET;
  if (!value) throw new Error('JWT_SECRET is not set');
  return value;
}

export function signToken(user: { id: string; role: string }): string {
  return jwt.sign({ role: user.role }, secret(), { subject: user.id, expiresIn: TOKEN_TTL });
}

/** Throws if the token is missing, tampered with or expired. */
export function verifyToken(token: string): TokenPayload {
  const decoded = jwt.verify(token, secret());
  if (typeof decoded !== 'object' || typeof decoded.sub !== 'string' || typeof decoded.role !== 'string') {
    throw new Error('Malformed token payload');
  }
  return { sub: decoded.sub, role: decoded.role };
}
