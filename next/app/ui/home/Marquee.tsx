import { Diamond } from '@/app/ui/icons';

/** Endless band of practice areas. Decorative: the same list appears in the practice section. */
export default function Marquee({ items }: { items: string[] }) {
  const row = (copy: number) => (
    <ul key={copy} className="flex shrink-0 items-center gap-10 pr-10 sm:gap-14 sm:pr-14">
      {items.map((item, i) => (
        <li key={item} className="flex items-center gap-10 whitespace-nowrap sm:gap-14">
          <span
            className={`heading text-2xl sm:text-4xl ${
              i % 2 ? 'text-brand-400 en:italic' : 'text-brand-900'
            }`}
          >
            {item}
          </span>
          <Diamond className="size-2.5 text-brand-300" />
        </li>
      ))}
    </ul>
  );

  return (
    <div
      aria-hidden="true"
      data-pause-offscreen
      className="marquee relative overflow-hidden border-b border-brand-100 bg-white py-6 mask-[linear-gradient(to_right,transparent,black_8%,black_92%,transparent)] sm:py-8"
    >
      <div className="marquee-track">{[0, 1].map(row)}</div>
    </div>
  );
}
