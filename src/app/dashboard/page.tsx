'use client';

import { signOut, useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { moduleRegistry } from '@/modules/registry';
import { OmnixShell } from '@/components/omnix-shell';
import { ModuleIcon } from '@/components/module-icon';

const appLabels: Record<string, string> = {
  tasks: 'Plan and track work',
  notes: 'Quick thoughts and docs',
  weather: 'Forecast at a glance',
  analytics: 'Workspace insights',
  calendar: 'Events and schedules',
  automation: 'Connected routines',
};

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/');
    }
  }, [router, status]);

  if (status !== 'authenticated' || !session?.user) {
    return null;
  }

  const normalizedQuery = query.trim().toLowerCase();
  const visibleModules = moduleRegistry.filter((moduleItem) => {
    const appText = `${moduleItem.name} ${appLabels[moduleItem.slug]}`.toLowerCase();
    return appText.includes(normalizedQuery);
  });
  const showAdmin = session.user.role === 'ADMIN' && 'admin access and sessions'.includes(normalizedQuery);

  return (
    <OmnixShell
      center={
        <label className="omnix-search">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m20 20-4.6-4.6M10.8 18a7.2 7.2 0 1 1 0-14.4 7.2 7.2 0 0 1 0 14.4Z" /></svg>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search apps..."
            aria-label="Search apps"
          />
        </label>
      }
      actions={
        <>
          <span className="omnix-avatar">{(session.user.name ?? session.user.email ?? 'O').charAt(0)}</span>
          <span className="omnix-user-name">{session.user.name ?? session.user.email}</span>
          <span className="omnix-role">{session.user.role.toLowerCase()}</span>
          <button
            type="button"
            onClick={() => signOut({ callbackUrl: '/' })}
            className="omnix-signout"
          >
            Sign out
          </button>
        </>
      }
    >
      <section className="omnix-launcher">
        <header className="omnix-launcher-head">
          <h1>Your workspace</h1>
          <p>Select an app to get started.</p>
        </header>
        <div className="omnix-app-grid">
          {visibleModules.map((moduleItem) => (
            <Link key={moduleItem.slug} href={`/apps/${moduleItem.slug}`} className="omnix-app-tile">
              <span className="omnix-app-icon"><ModuleIcon name={moduleItem.name} /></span>
              <strong>{moduleItem.name}</strong>
              <span>{appLabels[moduleItem.slug]}</span>
            </Link>
          ))}
          {showAdmin ? (
            <Link href="/admin" className="omnix-app-tile">
              <span className="omnix-app-icon"><ModuleIcon name="admin" /></span>
              <strong>Admin</strong>
              <span>Access and sessions</span>
            </Link>
          ) : null}
        </div>
        {visibleModules.length === 0 && !showAdmin ? (
          <p className="omnix-empty">No apps match your search.</p>
        ) : null}
      </section>
    </OmnixShell>
  );
}
