import Link from 'next/link';
import type { CSSProperties } from 'react';
import type { Dictionary } from '@/app/dictionaries/dictionaries';
import BrandMark from '@/app/ui/BrandMark';
import { ArrowRight, Phone, QrCode } from '@/app/ui/icons';
import { PHONE_HREF, type NavSection } from '@/app/ui/navigation';
import WechatModal from '@/app/ui/WechatModal';
import PageHero from './PageHero';
import SectionNav from './SectionNav';

interface ComingSoonPageProps {
  dict: Dictionary;
  lang: string;
  label: string;
  title: string;
  /** What is coming, and where to look meanwhile. */
  message: string;
  /** Shows the section's sub-page links in the hero. */
  section?: { name: NavSection; current: string };
}

/**
 * A page whose content is not written yet: the usual hero, a short note, and
 * ways to get in touch, so visitors never land on a 404.
 */
export default function ComingSoonPage({
  dict,
  lang,
  label,
  title,
  message,
  section,
}: ComingSoonPageProps) {
  const t = dict.pages.underConstruction;

  return (
    <main className="bg-brand-50 text-brand-950">
      <PageHero label={label} title={title}>
        {section && (
          <SectionNav dict={dict} lang={lang} section={section.name} current={section.current} />
        )}
      </PageHero>

      <section className="relative isolate overflow-hidden py-20 sm:py-28">
        <div
          aria-hidden="true"
          className="bg-dots absolute inset-0 -z-10 mask-[radial-gradient(ellipse_at_center,black,transparent_70%)]"
        />
        <div className="mx-auto max-w-2xl px-6 text-center">
          <div className="relative mx-auto grid size-32 place-items-center">
            <svg viewBox="0 0 100 100" aria-hidden="true" className="absolute inset-0 size-full">
              <g className="svg-rotate" style={{ '--dur': '60s' } as CSSProperties}>
                <circle
                  cx="50"
                  cy="50"
                  r="48"
                  className="fill-none stroke-brand-400"
                  strokeWidth="1.2"
                  strokeDasharray="0.5 5"
                  strokeLinecap="round"
                />
              </g>
              <circle cx="50" cy="50" r="39" className="fill-white stroke-brand-100" />
            </svg>
            <BrandMark className="relative size-14" />
          </div>

          <p className="eyebrow mt-10 text-brand-700">{t.label}</p>
          <h2 className="heading mt-4 text-3xl text-brand-950 sm:text-4xl">{t.title}</h2>
          <p className="mx-auto mt-5 max-w-xl text-base leading-8 text-slate-600">{message}</p>

          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <WechatModal
              buttonText={t.wechat}
              labels={dict.wechat}
              buttonClassName="inline-flex items-center gap-2.5 rounded-full bg-brand-900 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-900/20 transition hover:-translate-y-0.5 hover:bg-brand-800"
            >
              <QrCode className="size-4.5" />
              {t.wechat}
            </WechatModal>
            <a
              href={PHONE_HREF}
              className="inline-flex items-center gap-2.5 rounded-full border border-brand-200 bg-white px-6 py-3 text-sm font-medium text-brand-900 transition hover:border-brand-400"
            >
              <Phone className="size-4.5 text-brand-600" />
              {t.call}
            </a>
            <Link
              href={`/${lang}`}
              className="group inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-medium text-brand-700 transition hover:text-brand-950"
            >
              {t.home}
              <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
