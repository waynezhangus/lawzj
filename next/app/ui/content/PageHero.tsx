import type { ReactNode } from 'react';

interface PageHeroProps {
  label: string;
  title: string;
  description?: string;
  /** Shown below the text, e.g. the section navigation. */
  children?: ReactNode;
}

/** Dark title band at the top of an inner page. */
export default function PageHero({ label, title, description, children }: PageHeroProps) {
  return (
    <section className="relative isolate overflow-hidden bg-brand-950 text-white">
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,var(--color-brand-700),transparent_60%)]"
      />
      <div
        aria-hidden="true"
        className="bg-grid absolute inset-0 -z-10 mask-[radial-gradient(ellipse_at_20%_0%,black,transparent_70%)]"
      />
      <div className="mx-auto max-w-7xl px-6 pb-16 pt-20 sm:pb-20 sm:pt-24 lg:px-8">
        <p className="eyebrow text-brand-300">{label}</p>
        <h1 className="heading mt-5 text-4xl max-sm:cjk:text-3xl sm:text-5xl lg:text-6xl">
          {title}
        </h1>
        {description && (
          <p className="mt-6 max-w-2xl text-base leading-8 text-brand-100/80 sm:text-lg">
            {description}
          </p>
        )}
        {children && <div className="mt-10 sm:mt-12">{children}</div>}
      </div>
    </section>
  );
}
