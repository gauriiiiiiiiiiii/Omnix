import { getServerSession } from 'next-auth';
import { NextResponse } from 'next/server';
import { authOptions } from '@/lib/auth-config';
import { createAuditLog, getUserById, invalidateUserSessions } from '@/lib/core';

export async function POST() {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const user = await getUserById(session.user.id);

  if (user) {
    await invalidateUserSessions(user.id);
    await createAuditLog(user.id, 'LOGOUT');
  }

  return NextResponse.json({ success: true });
}
