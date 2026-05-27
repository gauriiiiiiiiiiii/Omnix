import { PrismaClient } from '@prisma/client';
import jwt, { type SignOptions } from 'jsonwebtoken';
import type { JwtPayload, SessionData, UserRole } from '@/types';

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: ['error'],
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

// Upstash Redis REST API client
const UPSTASH_URL = process.env.UPSTASH_REDIS_REST_URL;
const UPSTASH_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;

async function upstashRequest(method: string, args: string[]): Promise<unknown> {
  if (!UPSTASH_URL || !UPSTASH_TOKEN) {
    throw new Error('Upstash Redis credentials not configured');
  }

  const response = await fetch(`${UPSTASH_URL}/${method}/${args.join('/')}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${UPSTASH_TOKEN}`,
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Upstash error: ${response.statusText}`);
  }

  const data = await response.json() as { result: unknown };
  return data.result;
}

export async function createAuditLog(userId: string, action: string, details?: string) {
  return prisma.auditLog.create({
    data: { userId, action, details },
  });
}

export async function upsertUser(email: string, name: string, image?: string | null) {
  return prisma.user.upsert({
    where: { email },
    update: { name, image: image ?? null, updatedAt: new Date() },
    create: { email, name, image: image ?? null },
  });
}

export async function getUserById(id: string) {
  return prisma.user.findUnique({ where: { id } });
}

export async function getAllUsers() {
  return prisma.user.findMany({
    select: { id: true, email: true, name: true, role: true, createdAt: true },
    orderBy: { createdAt: 'desc' },
  });
}

export async function updateUserRole(userId: string, role: UserRole) {
  return prisma.user.update({ where: { id: userId }, data: { role } });
}

export async function getAuditLogs(limit = 100) {
  return prisma.auditLog.findMany({
    include: { user: { select: { email: true } } },
    orderBy: { createdAt: 'desc' },
    take: limit,
  });
}

export async function setSession(
  sessionId: string,
  userId: string,
  data: Omit<SessionData, 'createdAt' | 'expiresAt'>,
  ttl = 7 * 24 * 60 * 60,
) {
  const userKey = `user:${userId}:sessions`;

  // Get active sessions
  const activeSessions = await upstashRequest('smembers', [userKey]) as string[];
  if (activeSessions.length > 0) {
    // Delete all active sessions
    await Promise.all(activeSessions.map((s) => upstashRequest('del', [`session:${s}`])));
    await upstashRequest('del', [userKey]);
  }

  const createdAt = Date.now();
  const expiresAt = createdAt + ttl * 1000;

  const payload: SessionData = {
    userId,
    email: data.email,
    role: data.role,
    sessionId,
    createdAt,
    expiresAt,
  };

  // Set session with TTL
  await upstashRequest('setex', [
    `session:${sessionId}`,
    ttl.toString(),
    JSON.stringify(payload),
  ]);
  
  // Add to user's active sessions
  await upstashRequest('sadd', [userKey, sessionId]);
  await upstashRequest('expire', [userKey, ttl.toString()]);
}

export async function getSession(sessionId: string): Promise<SessionData | null> {
  try {
    const data = await upstashRequest('get', [`session:${sessionId}`]) as string | null;

    if (!data) {
      return null;
    }

    return JSON.parse(data) as SessionData;
  } catch {
    return null;
  }
}

export async function invalidateUserSessions(userId: string) {
  const userKey = `user:${userId}:sessions`;
  const activeSessions = await upstashRequest('smembers', [userKey]) as string[];

  if (activeSessions.length > 0) {
    await Promise.all(activeSessions.map((s) => upstashRequest('del', [`session:${s}`])));
  }

  await upstashRequest('del', [userKey]);
}

export function generateToken(payload: JwtPayload, expiresIn: string | number = '7d') {
  const signOptions: SignOptions = {
    expiresIn: expiresIn as SignOptions['expiresIn'],
  };

  return jwt.sign(payload, process.env.JWT_SECRET || 'dev-jwt-secret', signOptions);
}

export function verifyToken(token: string): JwtPayload | null {
  try {
    return jwt.verify(token, process.env.JWT_SECRET || 'dev-jwt-secret') as JwtPayload;
  } catch {
    return null;
  }
}
