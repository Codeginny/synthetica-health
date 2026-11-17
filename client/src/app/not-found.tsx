import Link from 'next/link';
import { Activity, SearchX } from 'lucide-react';

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-surface-muted px-gutter font-sans">
      <section className="w-full max-w-md rounded-card border border-line bg-surface-raised p-section text-center shadow-card">
        <span aria-hidden="true" className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-accent/10 text-accent">
          <SearchX className="h-6 w-6" />
        </span>
        <p className="text-caption font-semibold uppercase tracking-widest text-accent">Error 404</p>
        <h1 className="mt-1 text-title text-content">Esta página no existe</h1>
        <p className="mt-2 text-body text-content-muted">
          Puede que el enlace esté mal escrito o que la página se haya movido. Tus datos y filtros no se perdieron.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/dashboard"
            className="rounded-control bg-accent px-4 py-2 text-body font-semibold text-accent-fg hover:bg-brand-800 focus-visible:shadow-focus focus-visible:outline-none dark:hover:bg-brand-300"
          >
            Ir al dashboard
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-control border border-line-strong px-4 py-2 text-body font-semibold text-content hover:bg-surface-muted focus-visible:shadow-focus focus-visible:outline-none"
          >
            <Activity aria-hidden="true" className="h-4 w-4" /> ¿Qué es Synthetica?
          </Link>
        </div>
      </section>
    </main>
  );
}
