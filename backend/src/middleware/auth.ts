import { FastifyRequest, FastifyReply } from 'fastify';
import jwt from 'jsonwebtoken';
import { query } from '../services/database.js';

const JWT_SECRET = process.env.JWT_SECRET || 'change-me-in-production';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

export interface JwtPayload {
  sub: string;
  email: string;
  is_admin: boolean;
}

declare module 'fastify' {
  interface FastifyRequest {
    user?: JwtPayload;
  }
}

export async function authenticate(request: FastifyRequest, reply: FastifyReply): Promise<void> {
  const authHeader = request.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    reply.code(401).send({ error: 'Missing or invalid authorization header' });
    return;
  }

  const token = authHeader.slice(7);
  try {
    const payload = jwt.verify(token, JWT_SECRET) as JwtPayload;
    request.user = payload;
  } catch {
    reply.code(401).send({ error: 'Invalid or expired token' });
  }
}

export async function requireAdmin(request: FastifyRequest, reply: FastifyReply): Promise<void> {
  await authenticate(request, reply);
  if (request.user && !request.user.is_admin) {
    reply.code(403).send({ error: 'Admin access required' });
  }
}

export function signToken(payload: JwtPayload): string {
  const opts: jwt.SignOptions = {};
  (opts as any).expiresIn = JWT_EXPIRES_IN;
  return jwt.sign(payload, JWT_SECRET, opts);
}

export async function getUserProfile(userId: string) {
  const result = await query(
    'SELECT id, email, full_name, avatar_url, is_admin, balance, referral_code, referred_by, is_blocked, created_at FROM public.profiles WHERE id = $1',
    [userId]
  );
  return result.rows[0] || null;
}