interface Stat {
  value: string;
  label: string;
}

/** Key figures in a row of cells divided by hairlines, under a page hero. */
export default function StatsBand({ stats }: { stats: Stat[] }) {
  const columns = stats.length === 4 ? 'grid-cols-2 lg:grid-cols-4' : 'sm:grid-cols-3';

  return (
    <section className="border-b border-brand-100 bg-white">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <dl className={`grid gap-px bg-brand-100 ${columns}`}>
          {stats.map(stat => (
            <div
              key={stat.label}
              className="flex flex-col-reverse items-center gap-2 bg-white px-4 py-9 text-center sm:py-11"
            >
              <dt className="text-sm text-slate-500">{stat.label}</dt>
              <dd className="heading text-4xl text-brand-950 sm:text-5xl">{stat.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
