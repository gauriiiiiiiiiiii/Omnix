export type UserRole = 'USER' | 'ADMIN';

export interface JwtPayload {
  sub: string;
  email: string;
  role: UserRole;
  sessionId: string;
  iat?: number;
  exp?: number;
}

export interface SessionData {
  userId: string;
  email: string;
  role: UserRole;
  sessionId: string;
  createdAt: number;
  expiresAt: number;
}
