'use client';

import { signOut, useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { OmnixShell } from '@/components/omnix-shell';

interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: 'USER' | 'ADMIN';
}

interface AdminLog {
  id: string;
  user: { email: string };
  action: string;
  createdAt: string;
}

export default function AdminPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [logs, setLogs] = useState<AdminLog[]>([]);
  const [pendingUserId, setPendingUserId] = useState<string | null>(null);

  const loadAdminData = useCallback(async () => {
    const [usersResponse, logsResponse] = await Promise.all([
      fetch('/api/admin/users', { cache: 'no-store' }),
      fetch('/api/admin/logs', { cache: 'no-store' }),
    ]);

    if (usersResponse.ok) {
      const usersData = (await usersResponse.json()) as AdminUser[];
      setUsers(usersData);
    }

    if (logsResponse.ok) {
      const logsData = (await logsResponse.json()) as AdminLog[];
      setLogs(logsData);
    }
  }, []);

  const updateRole = useCallback(async (userId: string, role: 'USER' | 'ADMIN') => {
    setPendingUserId(userId);

    await fetch(`/api/admin/users/${userId}/role`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role }),
    });

    await loadAdminData();
    setPendingUserId(null);
  }, [loadAdminData]);

  const revokeUserSessions = useCallback(async (userId: string) => {
    setPendingUserId(userId);
    await fetch(`/api/admin/users/${userId}/revoke`, { method: 'POST' });
    await loadAdminData();
    setPendingUserId(null);
  }, [loadAdminData]);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/');
      return;
    }

    if (status === 'authenticated' && session?.user.role !== 'ADMIN') {
      router.push('/dashboard');
    }
  }, [router, session?.user.role, status]);

  useEffect(() => {
    if (status === 'authenticated' && session?.user.role === 'ADMIN') {
      void loadAdminData();
    }
  }, [loadAdminData, session?.user.role, status]);

  if (status !== 'authenticated' || session?.user.role !== 'ADMIN') {
    return null;
  }

  return (
    <OmnixShell
      variant="console"
      actions={
        <>
          <Link href="/dashboard" className="omnix-button omnix-button--secondary">Dashboard</Link>
          <button type="button" onClick={() => signOut({ callbackUrl: '/' })} className="omnix-button omnix-button--secondary">
            Sign out
          </button>
        </>
      }
    >
      <section className="omnix-section omnix-console-head">
        <p className="omnix-eyebrow">Administration</p>
        <h1 className="omnix-page-title">Control Center</h1>
        <p className="omnix-subtitle">Manage workspace membership, roles, and active security events.</p>
        <div className="omnix-console-stats">
          <div className="omnix-stat"><strong className="omnix-stat-value">{users.length}</strong><span>Total users</span></div>
          <div className="omnix-stat"><strong className="omnix-stat-value">{logs.length}</strong><span>Audit events</span></div>
          <div className="omnix-stat"><strong className="omnix-stat-value">{users.filter((user) => user.role === 'ADMIN').length}</strong><span>Admins</span></div>
        </div>
      </section>

      <section className="omnix-section omnix-console-grid">
        <article className="omnix-panel omnix-table-panel">
          <header className="omnix-panel-heading">
            <div><p className="omnix-eyebrow">Access</p><h2>Users</h2></div>
            <span className="omnix-pill"><span className="omnix-dot" /> Managed</span>
          </header>
          <div className="omnix-table-scroll">
          <table className="omnix-table">
            <thead>
              <tr>
                <th>Email</th>
                <th>Name</th>
                <th>Role</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td>{user.email}</td>
                  <td>{user.name}</td>
                  <td><span className="omnix-pill">{user.role}</span></td>
                  <td>
                    <div className="omnix-row-actions">
                      <button
                        type="button"
                        onClick={() => updateRole(user.id, user.role === 'ADMIN' ? 'USER' : 'ADMIN')}
                        className="omnix-inline-button"
                        disabled={pendingUserId === user.id}
                      >
                        {user.role === 'ADMIN' ? 'Set USER' : 'Set ADMIN'}
                      </button>
                      <button
                        type="button"
                        onClick={() => revokeUserSessions(user.id)}
                        className="omnix-inline-button omnix-inline-button--danger"
                        disabled={pendingUserId === user.id}
                      >
                        Revoke
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </article>

        <article className="omnix-panel omnix-table-panel">
          <header className="omnix-panel-heading">
            <div><p className="omnix-eyebrow">Security</p><h2>Audit logs</h2></div>
          </header>
          <div className="omnix-table-scroll">
          <table className="omnix-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Action</th>
                <th>Timestamp</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id}>
                  <td>{log.user.email}</td>
                  <td>{log.action}</td>
                  <td className="omnix-muted">{new Date(log.createdAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </article>
      </section>
    </OmnixShell>
  );
}
