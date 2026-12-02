import type { ReactNode } from 'react';

interface PageShellProps {
  eyebrow?: string;
  title: string;
  description?: ReactNode;
  /** Shown to the right of the title, e.g. a sign-out button. */
  actions?: ReactNode;
  /** Max width of the content column. */
  width?: 'narrow' | 'regular' | 'wide';
  children: ReactNode;
}

const widths = { narrow: 'max-w-md', regular: 'max-w-3xl', wide: 'max-w-6xl' };

/** Dark title band followed by a light content area, for account and admin pages. */
export default function PageShell({
  eyebrow,
  title,
  description,
  actions,
  width = 'regular',
  children,
}: PageShellProps) {
  return (
    <main className="min-h-[70vh] bg-brand-50 pb-20">
      <div className="relative isolate overflow-hidden bg-brand-950 text-white">
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,var(--color-brand-800),transparent_60%)]"
        />
        <div
          aria-hidden="true"
          className="bg-grid absolute inset-0 -z-10 mask-[radial-gradient(ellipse_at_30%_0%,black,transparent_70%)]"
        />
        <div
          className={`mx-auto flex flex-wrap items-end justify-between gap-6 px-6 pb-12 pt-14 sm:pb-14 sm:pt-16 ${widths[width]}`}
        >
          <div className="min-w-0">
            {eyebrow && <p className="eyebrow text-brand-300">{eyebrow}</p>}
            <h1 className="heading mt-3 text-3xl sm:text-4xl">{title}</h1>
            {description && (
              <div className="mt-3 max-w-xl text-sm leading-6 text-brand-100/75">{description}</div>
            )}
          </div>
          {actions}
        </div>
      </div>
      <div className={`mx-auto px-6 pt-8 sm:pt-10 ${widths[width]}`}>{children}</div>
    </main>
  );
}
