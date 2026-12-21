import { delay } from '@/app/ui/home/utils';
import { Seal } from '@/app/ui/icons';

/** Qualifications as a grid of tiles, each with a seal icon. Pass grid columns via className. */
export default function SealList({
  items,
  className = '',
}: {
  items: string[];
  className?: string;
}) {
  return (
    <ul className={`grid gap-3 ${className}`}>
      {items.map((item, i) => (
        <li key={item} data-reveal style={delay(i * 60)}>
          <div className="group flex h-full items-center gap-4 rounded-2xl bg-white px-5 py-5 shadow-sm shadow-brand-900/5 ring-1 ring-brand-100 transition duration-300 hover:ring-brand-300">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700 transition duration-300 group-hover:bg-brand-900 group-hover:text-brand-100">
              <Seal className="size-5.5" />
            </span>
            <span className="text-[15px] font-medium text-brand-950">{item}</span>
          </div>
        </li>
      ))}
    </ul>
  );
}
