import type { NextAuthOptions } from 'next-auth';
import GoogleProvider from 'next-auth/providers/google';
import { randomUUID } from 'crypto';
import { createAuditLog, generateToken, getSession, setSession, upsertUser } from '@/lib/core';

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || '',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
    }),
  ],
  pages: {
    signIn: '/',
  },
  callbacks: {
    async signIn({ user }) {
      if (!user.email || !user.name) {
        return false;
      }

      try {
        const dbUser = await upsertUser(user.email, user.name, user.image ?? null);
        await createAuditLog(dbUser.id, 'LOGIN', `Google OAuth: ${user.email}`);
        return true;
      } catch (error) {
        console.error('Sign-in callback error:', error);
        return false;
      }
    },
    async jwt({ token, user }) {
      if (user?.email && user?.name) {
        const dbUser = await upsertUser(user.email, user.name, user.image ?? null);
        const sessionId = randomUUID();

        const jwtPayload = {
          sub: dbUser.id,
          email: dbUser.email,
          role: dbUser.role,
          sessionId,
        };

        token.accessToken = generateToken(jwtPayload);
        token.sessionId = sessionId;
        token.userId = dbUser.id;
        token.userRole = dbUser.role;

        await setSession(
          sessionId,
          dbUser.id,
          {
            userId: dbUser.id,
            email: dbUser.email,
            role: dbUser.role,
            sessionId,
          },
        );
      }

      return token;
    },
    async session({ session, token }) {
      if (!token.sessionId || !token.userId || !token.userRole) {
        throw new Error('Session token is incomplete');
      }

      const activeSession = await getSession(token.sessionId);
      if (!activeSession) {
        throw new Error('Session invalidated');
      }

      session.accessToken = token.accessToken;
      session.user.id = token.userId;
      session.user.role = token.userRole;
      return session;
    },
  },
  session: {
    strategy: 'jwt',
    maxAge: 7 * 24 * 60 * 60,
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'dev-jwt-secret',
  },
  secret: process.env.NEXTAUTH_SECRET || 'dev-nextauth-secret',
};
