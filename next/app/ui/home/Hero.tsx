import type { CSSProperties } from 'react';
import type { WechatLabels } from '@/app/ui/WechatModal';
import WechatModal from '@/app/ui/WechatModal';
import { ArrowDown, ArrowRight } from '@/app/ui/icons';
import IntegrationDiagram from './IntegrationDiagram';
import { delay, type Home } from './utils';

interface HeroProps {
  hero: Home['hero'];
  stats: Home['stats'];
  wechat: WechatLabels;
}

export default function Hero({ hero, stats, wechat }: HeroProps) {
  return (
    <section
      data-spotlight
      data-pause-offscreen
      className="relative isolate overflow-hidden bg-ink text-white"
    >
      {/* Backdrop: grid, drifting glows, pointer spotlight, grain */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="bg-grid absolute inset-0 mask-[radial-gradient(ellipse_75%_65%_at_65%_40%,black,transparent)]" />
        <div className="anim-drift absolute right-[-20%] top-[-35%] size-[75vmax] rounded-full bg-[radial-gradient(closest-side,rgb(29_88_140/0.55),transparent)]" />
        <div className="anim-drift absolute bottom-[-45%] left-[-25%] size-[65vmax] rounded-full bg-[radial-gradient(closest-side,rgb(68_109_141/0.32),transparent)] [--drift-x:-4%] [--drift-y:5%] [animation-duration:26s]" />
        <div className="spot-hero absolute inset-0" />
        <div className="bg-noise absolute inset-0 opacity-[0.05]" />
        <div className="absolute inset-x-0 bottom-0 h-px bg-linear-to-r from-transparent via-brand-400/50 to-transparent" />
      </div>

      <div className="mx-auto max-w-7xl px-6 pb-14 pt-12 sm:pt-16 lg:px-8 lg:pb-16 lg:pt-20">
        <div className="grid items-center gap-y-10 lg:grid-cols-12 lg:gap-x-12">
          {/* Copy */}
          <div className="lg:col-span-7">
            <p className="anim-rise inline-flex items-center gap-3 rounded-full border border-white/15 bg-white/4 py-1.5 pl-3 pr-4 text-xs tracking-wide text-brand-100/90 sm:text-sm">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-brand-300 opacity-60" />
                <span className="relative inline-flex size-2 rounded-full bg-brand-300" />
              </span>
              {hero.eyebrow}
            </p>

            <h1 className="heading mt-8">
              <span className="sr-only">{hero.srTitle}</span>
              <span aria-hidden="true" className="block">
                <span className="flex flex-nowrap items-center whitespace-nowrap text-[clamp(2.1rem,9.6vw,4.75rem)] leading-[1.08] en:text-[clamp(2rem,9.2vw,4.5rem)] lg:text-[clamp(3.25rem,5.4vw,5.25rem)] lg:en:text-[clamp(3rem,5vw,4.9rem)]">
                  {hero.pillars.map((pillar, i) => (
                    <span key={pillar} className="contents">
                      {i > 0 && (
                        <span
                          className="anim-x mx-[0.2em] inline-block text-[0.62em] font-normal text-brand-400"
                          style={delay(420 + i * 160)}
                        >
                          ×
                        </span>
                      )}
                      <span className="hero-word inline-block" style={delay(120 + i * 160)}>
                        {pillar}
                      </span>
                    </span>
                  ))}
                </span>

                <span
                  className="anim-rise mt-3 block text-[clamp(1.4rem,5.8vw,2.6rem)] font-normal leading-tight text-brand-200/90 cjk:font-medium lg:text-[clamp(1.9rem,2.9vw,2.85rem)]"
                  style={delay(720)}
                >
                  <span className="relative inline-block text-white en:italic">
                    {hero.taglineAccent}
                    <svg
                      viewBox="0 0 200 12"
                      preserveAspectRatio="none"
                      className="absolute -bottom-2 left-0 h-3 w-full overflow-visible text-brand-300"
                    >
                      <path
                        d="M2 8.5C46 3 120 2.5 198 6.5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        pathLength={1}
                        vectorEffect="non-scaling-stroke"
                        className="svg-draw"
                        style={delay(1250)}
                      />
                    </svg>
                  </span>
                  <span className="ml-[0.3em] cjk:ml-[0.15em]">{hero.taglineRest}</span>
                </span>
              </span>
            </h1>

            <p
              className="anim-rise mt-8 max-w-xl text-base leading-8 text-brand-100/75 sm:text-lg sm:leading-8"
              style={delay(880)}
            >
              {hero.description}
            </p>

            <div
              className="anim-rise mt-10 flex flex-wrap items-center gap-3 sm:gap-4"
              style={delay(1000)}
            >
              <WechatModal
                buttonText={hero.ctaPrimary}
                labels={wechat}
                buttonClassName="group inline-flex items-center gap-2.5 rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-brand-900 shadow-[0_12px_40px_-12px_rgb(175_206_221/0.7)] transition hover:-translate-y-0.5 hover:bg-brand-50"
              >
                {hero.ctaPrimary}
                <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
              </WechatModal>
              <a
                href="#integration"
                className="group inline-flex items-center gap-2.5 rounded-full border border-white/20 px-7 py-3.5 text-sm font-medium text-white transition hover:border-white/40 hover:bg-white/5"
              >
                {hero.ctaSecondary}
                <ArrowDown className="size-4 transition group-hover:translate-y-0.5" />
              </a>
            </div>
          </div>

          {/* Diagram */}
          <div className="lg:col-span-5">
            <div
              className="anim-scale mx-auto w-full max-w-88 sm:max-w-md lg:max-w-none"
              style={delay(150)}
            >
              <IntegrationDiagram
                pillars={hero.pillars}
                pillarsAlt={hero.pillarsAlt}
                center={hero.diagramCenter}
                centerAlt={hero.diagramCenterAlt}
                label={hero.diagramLabel}
              />
            </div>
          </div>
        </div>

        {/* Key figures, counting up */}
        <dl
          className="anim-rise mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-white/10 bg-white/10 lg:mt-14 lg:grid-cols-4"
          style={delay(1100)}
        >
          {stats.map((stat, i) => {
            const match = /^(\d+)(.*)$/.exec(stat.value);
            const to = match ? Number(match[1]) : 0;
            const counter = {
              '--to': to,
              '--from': to > 1000 ? to - 30 : 0, // years tick up from a nearby year
              '--d': `${1300 + i * 120}ms`,
            } as CSSProperties;
            return (
              <div
                key={stat.label}
                className="flex flex-col-reverse gap-2 bg-ink/85 px-5 py-6 backdrop-blur-md sm:px-7 sm:py-7"
              >
                <dt className="text-xs leading-5 text-brand-200/70 sm:text-sm">{stat.label}</dt>
                <dd className="heading text-4xl leading-none text-white sm:text-5xl">
                  {match ? (
                    <>
                      <span className="count" aria-hidden="true" style={counter} />
                      <span className="sr-only">{match[1]}</span>
                      <span className="text-brand-300">{match[2]}</span>
                    </>
                  ) : (
                    stat.value
                  )}
                </dd>
              </div>
            );
          })}
        </dl>
      </div>
    </section>
  );
}
