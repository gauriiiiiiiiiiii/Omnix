import { getServerSession } from 'next-auth';
import { NextRequest, NextResponse } from 'next/server';
import { authOptions } from '@/lib/auth-config';
import { createAuditLog, updateUserRole } from '@/lib/core';

interface RouteContext {
  params: {
    id: string;
  };
}

export async function POST(req: NextRequest, { params }: RouteContext) {
  const session = await getServerSession(authOptions);

  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  const { role } = await req.json();

  if (role !== 'USER' && role !== 'ADMIN') {
    return NextResponse.json({ error: 'Invalid role' }, { status: 400 });
  }

  const user = await updateUserRole(params.id, role);
  await createAuditLog(session.user.id, 'ROLE_CHANGE', `Changed ${params.id} to ${role}`);

  return NextResponse.json(user);
}
