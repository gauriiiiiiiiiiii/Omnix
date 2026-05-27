import Link from 'next/link';
import type { ReactNode } from 'react';

type ShellVariant = 'landing' | 'workspace' | 'console';

interface OmnixShellProps {
  children: ReactNode;
  actions?: ReactNode;
  center?: ReactNode;
  variant?: ShellVariant;
}

export function OmnixShell({ actions, center, children, variant = 'workspace' }: OmnixShellProps) {
  return (
    <main className="omnix-page">
      <div className={`omnix-frame omnix-frame--${variant}`}>
        <div className="omnix-shell">
          <nav className="omnix-nav">
            <Link href="/" className="omnix-logo" aria-label="Omnix home">
              {variant === 'landing' ? <span className="omnix-landing-logo-mark" aria-hidden="true" /> : null}
              <span className="omnix-brand-name">Omnix</span>
            </Link>
            {center ? <div className="omnix-nav-center">{center}</div> : null}
            {actions ? <div className="omnix-actions">{actions}</div> : null}
          </nav>
          {children}
        </div>
      </div>
    </main>
  );
}
