import Link from 'next/link';
import { moduleRegistry } from '@/modules/registry';
import { OmnixShell } from '@/components/omnix-shell';

export default function AppsPage() {
  return (
    <OmnixShell
      actions={
        <Link href="/dashboard" className="omnix-button omnix-button--secondary">
          Dashboard
        </Link>
      }
    >
      <section className="omnix-section omnix-library-head">
        <p className="omnix-eyebrow">Omnix modules</p>
        <h1 className="omnix-page-title">App Library</h1>
        <p className="omnix-subtitle">
          Each module runs inside the same secure Omnix session context and can evolve independently.
        </p>
      </section>

      <section className="omnix-section omnix-library">
        <div className="omnix-library-filter">
          <span className="omnix-pill omnix-pill--selected">All apps</span>
          <span className="omnix-pill">Productivity</span>
          <span className="omnix-pill">Insights</span>
          <span className="omnix-pill">Utility</span>
        </div>
        <div className="omnix-library-grid">
          {moduleRegistry.map((moduleItem) => (
            <Link
              key={moduleItem.slug}
              href={`/apps/${moduleItem.slug}`}
              className="omnix-library-card"
            >
              <div className="omnix-module-row">
                <span className="omnix-icon">{moduleItem.name.charAt(0)}</span>
                <span className={`omnix-status omnix-status--${moduleItem.status}`}>{moduleItem.status}</span>
              </div>
              <h2>{moduleItem.name}</h2>
              <p>{moduleItem.tagline}</p>
              <div className="omnix-card-footer">
                <small>{moduleItem.category}</small>
                <span>Open &rarr;</span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </OmnixShell>
  );
}
