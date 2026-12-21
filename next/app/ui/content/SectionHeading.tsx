interface SectionHeadingProps {
  label: string;
  title: string;
  description?: string;
}

/** Eyebrow and title on the left, an optional description on the right. */
export default function SectionHeading({ label, title, description }: SectionHeadingProps) {
  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-12" data-reveal>
      <div className="lg:col-span-7">
        <p className="eyebrow text-brand-700">{label}</p>
        <h2 className="heading mt-4 text-4xl text-brand-950 max-sm:cjk:text-3xl sm:text-5xl">
          {title}
        </h2>
      </div>
      {description && (
        <p className="text-base leading-8 text-slate-600 lg:col-span-5">{description}</p>
      )}
    </div>
  );
}
