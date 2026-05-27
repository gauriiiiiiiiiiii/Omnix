import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getModuleBySlug } from '@/modules/registry';
import { OmnixShell } from '@/components/omnix-shell';

interface ModulePageProps {
  params: {
    slug: string;
  };
}

export default function ModulePage({ params }: ModulePageProps) {
  const moduleItem = getModuleBySlug(params.slug);

  if (!moduleItem) {
    notFound();
  }

  return (
    <OmnixShell
      actions={
        <>
          <Link href="/apps" className="omnix-button omnix-button--secondary">
            App Library
          </Link>
          <Link href="/dashboard" className="omnix-button">
            Dashboard
          </Link>
        </>
      }
    >
      <section className="omnix-section omnix-module-page">
        <div className="omnix-module-hero">
          <div className="omnix-module-heading">
            <span className="omnix-icon omnix-icon--large">{moduleItem.name.charAt(0)}</span>
            <div>
              <p className="omnix-eyebrow">Omnix module</p>
              <h1 className="omnix-page-title">{moduleItem.name}</h1>
              <p className="omnix-subtitle">{moduleItem.tagline}</p>
            </div>
          </div>
          <span className={`omnix-status omnix-status--${moduleItem.status}`}>{moduleItem.status}</span>
        </div>

        <div className="omnix-module-details">
          <div className="omnix-stat">
            <p className="omnix-eyebrow">Status</p>
            <p className="omnix-detail-value">{moduleItem.status}</p>
          </div>
          <div className="omnix-stat">
            <p className="omnix-eyebrow">Category</p>
            <p className="omnix-detail-value">{moduleItem.category}</p>
          </div>
          <div className="omnix-stat">
            <p className="omnix-eyebrow">Access</p>
            <p className="omnix-detail-value">Authenticated</p>
          </div>
        </div>

        <div className="omnix-panel omnix-module-empty">
          <p className="omnix-eyebrow">Module workspace</p>
          <h2>{moduleItem.name} is ready for your next workflow</h2>
          <p className="omnix-subtitle">
            This module is registered in your secure Omnix workspace. It can expand independently
            while authentication and session controls remain centralized.
          </p>
          <Link href="/apps" className="omnix-button omnix-button--secondary">
            Back to all apps
          </Link>
        </div>
      </section>
    </OmnixShell>
  );
}
