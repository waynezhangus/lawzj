import type { ReactNode } from 'react';
import { Briefcase, Check, Diamond, Network } from '@/app/ui/icons';
import { delay, LENS_ON_DARK as COLORS, pad, type Home } from './utils';

type Strengths = Home['strengths'];

/** Three strands (legal, financial, tax) converging into one beam, like the logo's strokes. */
function ThreeStrands({ labels }: { labels: string[] }) {
  const ys = [36, 110, 184];
  return (
    <svg viewBox="0 0 480 220" aria-hidden="true" className="h-auto w-full overflow-visible">
      <defs>
        <linearGradient id="zj-beam" gradientUnits="userSpaceOnUse" x1="320" x2="436">
          <stop offset="0" stopColor="#afcedd" stopOpacity="0.5" />
          <stop offset="1" stopColor="#ffffff" />
        </linearGradient>
      </defs>
      {ys.map((y, i) => {
        const d = `M24 ${y} C 170 ${y}, 200 110, 320 110`;
        return (
          <g key={y}>
            <path d={d} fill="none" stroke={COLORS[i]} strokeOpacity="0.28" strokeWidth="2" />
            <path
              d={d}
              fill="none"
              stroke={COLORS[i]}
              strokeWidth="2.5"
              strokeLinecap="round"
              pathLength={100}
              className="strand-pulse"
              style={delay(i * 450)}
            />
            <circle cx="24" cy={y} r="4.5" fill={COLORS[i]} />
            <text
              x="24"
              y={y - 14}
              className="font-mono"
              fontSize="13"
              letterSpacing="2"
              fill="rgb(205 228 239 / 0.7)"
            >
              {labels[i]}
            </text>
          </g>
        );
      })}
      <path
        d="M320 110 H 432"
        stroke="#afcedd"
        strokeOpacity="0.2"
        strokeWidth="10"
        strokeLinecap="round"
      />
      <path d="M320 110 H 432" stroke="url(#zj-beam)" strokeWidth="3" strokeLinecap="round" />
      <g transform="translate(452 110) rotate(45)">
        <rect
          x="-11"
          y="-11"
          width="22"
          height="22"
          fill="none"
          stroke="#dfeef6"
          className="svg-halo"
        />
        <rect x="-11" y="-11" width="22" height="22" fill="#f2f8fb" />
      </g>
    </svg>
  );
}

function BentoCard({
  className = '',
  delayMs,
  children,
}: {
  className?: string;
  delayMs: number;
  children: ReactNode;
}) {
  return (
    <div data-reveal style={delay(delayMs)} className={className}>
      <div data-spotlight className="spot-card h-full rounded-[1.75rem] p-px">
        <div className="h-full rounded-[calc(1.75rem-1px)] bg-brand-950/95 p-7 sm:p-9">
          {children}
        </div>
      </div>
    </div>
  );
}

function TileTitle({ index, title, icon }: { index: number; title: string; icon?: ReactNode }) {
  return (
    <>
      <div className="flex min-h-11 items-center justify-between gap-4">
        <p className="font-mono text-xs text-brand-400">{pad(index)}</p>
        {icon && (
          <span className="grid size-11 shrink-0 place-items-center rounded-full border border-white/10 bg-white/5 text-brand-300">
            {icon}
          </span>
        )}
      </div>
      <h3 className="heading mt-3 text-2xl text-white sm:text-3xl">{title}</h3>
    </>
  );
}

export default function StrengthsSection({
  strengths,
  pillars,
}: {
  strengths: Strengths;
  pillars: string[];
}) {
  const [integrated, network, team, experience] = strengths.items;

  return (
    <section
      id="strengths"
      data-pause-offscreen
      className="relative isolate scroll-mt-16 overflow-hidden bg-ink py-24 text-white sm:py-32"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="bg-grid absolute inset-0 mask-[linear-gradient(to_bottom,black,transparent_65%)]" />
        <div className="absolute -left-48 -top-24 size-160 rounded-full bg-[radial-gradient(closest-side,rgb(29_88_140/0.4),transparent)]" />
        <div className="absolute -bottom-48 -right-32 size-140 rounded-full bg-[radial-gradient(closest-side,rgb(68_109_141/0.3),transparent)]" />
      </div>

      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-12">
          <div className="lg:col-span-7" data-reveal>
            <p className="eyebrow text-brand-300">{strengths.label}</p>
            <h2 className="heading mt-4 text-4xl max-sm:cjk:text-3xl sm:text-5xl lg:text-6xl">
              {strengths.title}
            </h2>
          </div>
          <p
            className="text-base leading-8 text-brand-100/70 lg:col-span-5"
            data-reveal
            style={delay(120)}
          >
            {strengths.description}
          </p>
        </div>

        <div className="mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-12">
          <BentoCard className="md:col-span-2 lg:col-span-6 lg:row-span-2" delayMs={0}>
            <div className="flex h-full flex-col">
              <TileTitle index={1} title={integrated.title} />
              <p className="mt-4 max-w-md text-[15px] leading-7 text-brand-100/70">
                {integrated.description}
              </p>
              <div className="flex flex-1 items-center pt-12 lg:pb-4">
                <ThreeStrands labels={pillars} />
              </div>
            </div>
          </BentoCard>

          <BentoCard className="md:col-span-2 lg:col-span-6" delayMs={100}>
            <TileTitle index={2} title={team.title} />
            <p className="mt-4 text-[15px] leading-7 text-brand-100/70">{team.description}</p>
            <div className="mt-7 grid gap-6 sm:grid-cols-2">
              <div>
                <p className="eyebrow text-brand-300/80">{strengths.team.credentialsLabel}</p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {strengths.team.credentials.map(credential => (
                    <li
                      key={credential}
                      className="inline-flex items-center gap-1.5 rounded-full border border-brand-300/25 bg-brand-300/10 px-3 py-1.5 text-xs text-brand-100"
                    >
                      <Check className="size-3.5 text-brand-300" />
                      {credential}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="eyebrow text-brand-300/80">{strengths.team.backgroundsLabel}</p>
                <ul className="mt-3 space-y-2 text-sm leading-6 text-brand-100/80">
                  {strengths.team.backgrounds.map(background => (
                    <li key={background} className="flex gap-3">
                      <Diamond className="mt-2 size-2 shrink-0 text-brand-400" />
                      {background}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </BentoCard>

          <BentoCard className="lg:col-span-3" delayMs={200}>
            <TileTitle index={3} title={network.title} icon={<Network className="size-5" />} />
            <p className="mt-4 text-sm leading-7 text-brand-100/70">{network.description}</p>
          </BentoCard>

          <BentoCard className="lg:col-span-3" delayMs={300}>
            <TileTitle index={4} title={experience.title} icon={<Briefcase className="size-5" />} />
            <p className="mt-4 text-sm leading-7 text-brand-100/70">{experience.description}</p>
          </BentoCard>
        </div>
      </div>
    </section>
  );
}
