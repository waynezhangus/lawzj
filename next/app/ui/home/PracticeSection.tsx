import { Diamond } from '@/app/ui/icons';
import { delay, pad, type Home } from './utils';

export default function PracticeSection({ practice }: { practice: Home['practiceAreas'] }) {
  return (
    <section id="practice" className="scroll-mt-16 bg-white py-24 sm:py-32">
      <div className="mx-auto grid max-w-7xl gap-12 px-6 lg:grid-cols-12 lg:gap-16 lg:px-8">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-32" data-reveal>
            <p className="eyebrow text-brand-700">{practice.label}</p>
            <h2 className="heading mt-4 text-4xl text-brand-950 max-sm:cjk:text-3xl sm:text-5xl">
              {practice.title}
            </h2>
            <p className="mt-6 text-base leading-8 text-slate-600">{practice.description}</p>
            <p
              aria-hidden="true"
              className="heading mt-10 hidden bg-linear-to-b from-brand-200 to-brand-50 bg-clip-text text-[9rem] leading-none text-transparent lg:block"
            >
              {pad(practice.items.length)}
            </p>
          </div>
        </div>

        <ol className="border-t border-brand-100 lg:col-span-8">
          {practice.items.map((item, i) => (
            <li
              key={item}
              className="border-b border-brand-100"
              data-reveal
              style={delay((i % 5) * 60)}
            >
              <div className="group relative isolate flex items-center gap-5 px-2 py-6 sm:gap-8 sm:px-4 sm:py-7">
                <span
                  aria-hidden="true"
                  className="absolute inset-0 -z-10 origin-left scale-x-0 bg-linear-to-r from-brand-50 via-brand-50/60 to-transparent transition-transform duration-500 ease-out group-hover:scale-x-100"
                />
                <span className="w-7 shrink-0 font-mono text-xs text-brand-400">{pad(i + 1)}</span>
                <span className="heading text-2xl text-brand-950 transition-transform duration-500 ease-out group-hover:translate-x-2 sm:text-3xl">
                  {item}
                </span>
                <Diamond className="ml-auto size-2.5 shrink-0 text-brand-200 transition duration-500 group-hover:rotate-45 group-hover:scale-150 group-hover:text-brand-700" />
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
