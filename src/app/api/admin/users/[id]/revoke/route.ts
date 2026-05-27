import { getServerSession } from 'next-auth';
import { NextResponse } from 'next/server';
import { authOptions } from '@/lib/auth-config';
import { createAuditLog, invalidateUserSessions } from '@/lib/core';

interface RouteContext {
  params: {
    id: string;
  };
}

export async function POST(_: Request, { params }: RouteContext) {
  const session = await getServerSession(authOptions);

  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  await invalidateUserSessions(params.id);
  await createAuditLog(session.user.id, 'SESSION_REVOKED', `Revoked sessions for ${params.id}`);

  return NextResponse.json({ success: true });
}
