'use client';

import { signIn, useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { OmnixShell } from '@/components/omnix-shell';

type AuthMode = 'signin' | 'signup';

interface LandingScreenProps {
  initialMode?: AuthMode;
}

export function LandingScreen({ initialMode }: LandingScreenProps) {
  const { data: session } = useSession();
  const router = useRouter();
  const [authMode, setAuthMode] = useState<AuthMode | null>(initialMode ?? null);

  useEffect(() => {
    if (session?.user) {
      router.push('/dashboard');
    }
  }, [router, session]);

  useEffect(() => {
    if (!authMode) {
      return undefined;
    }

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setAuthMode(null);
      }
    };

    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, [authMode]);

  if (session?.user) {
    return null;
  }

  return (
    <OmnixShell variant="landing">
      <div className="omnix-landing-lights" aria-hidden="true">
        <span className="omnix-beam omnix-beam--left-one" />
        <span className="omnix-beam omnix-beam--left-two" />
        <span className="omnix-beam omnix-beam--right-one" />
        <span className="omnix-beam omnix-beam--right-two" />
      </div>
      <section className="omnix-simple-hero">
        <p className="omnix-landing-kicker">All your tools In One place</p>
        <h1 className="omnix-landing-title">
          <span>One Workspace.</span>
          <span>Multiple Tools.</span>
        </h1>
        <p className="omnix-landing-subtitle">
          Access all your productivity and utility apps from
          <br className="omnix-desktop-break" />
          one secure platform built for speed and simplicity.
        </p>
        <button type="button" onClick={() => setAuthMode('signin')} className="omnix-continue">
          Continue
          <span aria-hidden="true">&rarr;</span>
        </button>
      </section>
      {authMode ? (
        <div className="omnix-auth-overlay" onMouseDown={() => setAuthMode(null)}>
          <section
            className="omnix-auth-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="omnix-auth-title"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="omnix-auth-close"
              onClick={() => setAuthMode(null)}
              aria-label="Close authentication"
            >
              &times;
            </button>
            <div key={authMode} className="omnix-auth-panel">
              <p className="omnix-landing-kicker">{authMode === 'signin' ? 'Welcome back' : 'New workspace'}</p>
              <h2 id="omnix-auth-title">{authMode === 'signin' ? 'Sign in to Omnix' : 'Create account'}</h2>
              <p className="omnix-auth-description">
                {authMode === 'signin'
                  ? 'Continue securely to your Omnix workspace.'
                  : 'Create your Omnix workspace through secure Google authentication.'}
              </p>
              <button
                type="button"
                onClick={() => signIn('google', { callbackUrl: '/dashboard' })}
                className="omnix-auth-google"
              >
                <GoogleMark />
                Continue with Google
                <span aria-hidden="true">&rarr;</span>
              </button>
              <p className="omnix-auth-switch">
                {authMode === 'signin' ? "Don't have an account?" : 'Already have an account?'}
                <button
                  type="button"
                  onClick={() => setAuthMode(authMode === 'signin' ? 'signup' : 'signin')}
                >
                  {authMode === 'signin' ? 'Create account' : 'Sign in'}
                </button>
              </p>
            </div>
          </section>
        </div>
      ) : null}
    </OmnixShell>
  );
}

function GoogleMark() {
  return (
    <svg className="omnix-google-mark" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M22.5 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.9a5 5 0 0 1-2.19 3.3v2.76h3.55c2.08-1.91 3.24-4.73 3.24-8.07Z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.68l-3.55-2.76c-.99.66-2.25 1.05-3.73 1.05-2.86 0-5.29-1.93-6.16-4.53H2.18v2.85A11 11 0 0 0 12 23Z" />
      <path fill="#FBBC05" d="M5.84 14.08a6.61 6.61 0 0 1 0-4.16V7.07H2.18a11 11 0 0 0 0 9.86l3.66-2.85Z" />
      <path fill="#EA4335" d="M12 5.39c1.62 0 3.06.55 4.2 1.64l3.16-3.16C17.45 2.09 14.97 1 12 1a11 11 0 0 0-9.82 6.07l3.66 2.85c.87-2.6 3.3-4.53 6.16-4.53Z" />
    </svg>
  );
}
