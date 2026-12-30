import type { CSSProperties, ReactNode } from 'react';
import { delay, type Home } from './utils';

type About = Home['about'];

/** Rolling sea along the bottom of the Dalian card. Each path is twice the view width. */
function Waves() {
  const wave = (amplitude: number, y: number) => {
    let d = `M0 ${y}`;
    for (let x = 0; x < 2400; x += 200) d += ` q 50 ${-amplitude} 100 0 t 100 0`;
    return `${d} V 160 H 0 Z`;
  };
  const layers = [
    { amplitude: 10, y: 70, duration: '19s', fill: 'rgb(121 163 185 / 0.10)', reverse: false },
    { amplitude: 8, y: 96, duration: '13s', fill: 'rgb(121 163 185 / 0.14)', reverse: true },
    { amplitude: 6, y: 122, duration: '9s', fill: 'rgb(175 206 221 / 0.12)', reverse: false },
  ];
  return (
    <svg
      viewBox="0 0 1200 160"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="absolute inset-x-0 bottom-0 -z-10 h-36 w-full"
    >
      {layers.map(layer => (
        <g
          key={layer.y}
          className="wave"
          style={
            {
              '--dur': layer.duration,
              animationDirection: layer.reverse ? 'reverse' : 'normal',
            } as CSSProperties
          }
        >
          <path d={wave(layer.amplitude, layer.y)} fill={layer.fill} />
        </g>
      ))}
    </svg>
  );
}

export function DalianCard({ dalian }: { dalian: About['dalian'] }) {
  return (
    <div
      data-pause-offscreen
      className="relative isolate flex h-full flex-col overflow-hidden rounded-4xl bg-brand-900 p-8 text-white shadow-2xl shadow-brand-900/20 sm:p-10"
    >
      <div aria-hidden="true" className="bg-grid absolute inset-0 -z-10 opacity-70" />
      <div
        aria-hidden="true"
        className="absolute -right-24 -top-24 -z-10 size-72 rounded-full bg-[radial-gradient(closest-side,rgb(121_163_185/0.4),transparent)]"
      />
      <Waves />

      <div className="flex items-start justify-between gap-6">
        <p className="eyebrow text-brand-300">{dalian.label}</p>
        <p className="text-right font-mono text-[11px] leading-5 text-brand-300/80">
          38°55′N
          <br />
          121°37′E
        </p>
      </div>

      <p className="heading mt-10 text-6xl sm:text-7xl">{dalian.city}</p>
      <p className="mt-2 font-mono text-xs tracking-[0.45em] text-brand-300">{dalian.cityAlt}</p>

      <p className="mt-8 text-sm leading-7 text-brand-100/80">{dalian.description}</p>

      <ul className="mt-8 flex flex-wrap gap-2 pb-10">
        {dalian.tags.map(tag => (
          <li
            key={tag}
            className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs text-brand-100 backdrop-blur-sm"
          >
            {tag}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Development philosophy beside the three service commitments. */
export function PhilosophyPanel({ about }: { about: About }) {
  return (
    <div className="overflow-hidden rounded-[2.5rem] bg-brand-50 ring-1 ring-brand-100">
      <div className="grid lg:grid-cols-12">
        <div className="relative overflow-hidden border-b border-brand-100 p-8 sm:p-12 lg:col-span-5 lg:border-b-0 lg:border-r">
          <span
            aria-hidden="true"
            className="heading pointer-events-none absolute right-6 top-2 text-[10rem] leading-none text-brand-200/80"
          >
            “
          </span>
          <p className="eyebrow relative text-brand-700">{about.philosophy.label}</p>
          <blockquote className="heading relative mt-6 text-4xl leading-tight text-brand-950 sm:text-5xl">
            {about.philosophy.quote}
          </blockquote>
          <p className="relative mt-3 font-mono text-xs uppercase tracking-[0.18em] text-brand-500">
            {about.philosophy.alt}
          </p>
          <p className="relative mt-8 leading-8 text-slate-600">{about.philosophy.description}</p>
        </div>

        <div className="p-8 sm:p-12 lg:col-span-7">
          <p className="eyebrow text-brand-700">{about.promise.title}</p>
          <ul className="mt-8 grid gap-4 sm:grid-cols-3">
            {about.promise.items.map(item => (
              <li
                key={item.char}
                className="group relative isolate min-h-56 overflow-hidden rounded-3xl bg-white p-6 ring-1 ring-brand-100 transition duration-500 hover:-translate-y-1 hover:shadow-xl hover:shadow-brand-900/10"
              >
                <span
                  aria-hidden="true"
                  className="heading pointer-events-none absolute -bottom-8 right-1 -z-10 text-[7rem] leading-none text-brand-100 transition duration-500 group-hover:-translate-y-1 group-hover:text-brand-200"
                >
                  {item.char}
                </span>
                <p className="heading text-2xl text-brand-950">{item.label}</p>
                <p className="mt-3 text-sm leading-7 text-slate-600">{item.desc}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

interface AboutSectionProps {
  about: About;
  /** Shown between the introduction and the philosophy, e.g. office photos. */
  children?: ReactNode;
}

export default function AboutSection({ about, children }: AboutSectionProps) {
  return (
    <section id="about" className="scroll-mt-16 bg-white py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <div data-reveal>
              <p className="eyebrow text-brand-700">{about.label}</p>
              <h2 className="heading mt-4 text-4xl text-brand-950 max-sm:cjk:text-3xl sm:text-5xl lg:text-6xl">
                {about.title}
              </h2>
            </div>
            <div className="mt-10 space-y-6 text-base leading-8 text-slate-600 sm:text-[17px]">
              {about.paragraphs.map((paragraph, i) => (
                <p key={i} data-reveal style={delay(80 * i)}>
                  {paragraph}
                </p>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5" data-reveal style={delay(150)}>
            <DalianCard dalian={about.dalian} />
          </div>
        </div>

        {children && <div className="mt-20 sm:mt-24">{children}</div>}

        {/* Philosophy & commitments */}
        <div className="mt-20 sm:mt-24" data-reveal>
          <PhilosophyPanel about={about} />
        </div>
      </div>
    </section>
  );
}
