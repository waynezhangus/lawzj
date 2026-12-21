import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getDictionary, hasLocale } from '@/app/dictionaries/dictionaries';
import { pageMetadata } from '@/app/ui/content/metadata';
import PageHero from '@/app/ui/content/PageHero';
import SectionNav from '@/app/ui/content/SectionNav';
import PageEffects from '@/app/ui/home/PageEffects';
import { delay } from '@/app/ui/home/utils';
import { ArrowUpRight, MapPin, Network, Phone, QrCode } from '@/app/ui/icons';
import { HQ_WEBSITE, PHONE_HREF } from '@/app/ui/navigation';
import WechatModal from '@/app/ui/WechatModal';

export async function generateMetadata(
  props: PageProps<'/[lang]/about/locations'>
): Promise<Metadata> {
  const { lang } = await props.params;
  return pageMetadata(lang, dict => dict.header.nav.aboutLocations);
}

export default async function LocationsPage(props: PageProps<'/[lang]/about/locations'>) {
  const { lang } = await props.params;
  if (!hasLocale(lang)) notFound();
  const dict = await getDictionary(lang);
  const t = dict.pages.locations;
  const dalian = dict.home.about.dalian;
  const address = dict.footer.address;

  return (
    <main className="overflow-x-clip bg-brand-50 text-brand-950">
      <PageHero label={t.label} title={dict.header.nav.aboutLocations} description={t.description}>
        <SectionNav dict={dict} lang={lang} section="about" current={`/${lang}/about/locations`} />
      </PageHero>

      <section className="relative isolate py-20 sm:py-28">
        <div
          aria-hidden="true"
          className="bg-dots absolute inset-0 -z-10 mask-[linear-gradient(to_bottom,black,transparent_75%)]"
        />
        <div className="mx-auto grid max-w-7xl gap-4 px-6 lg:grid-cols-12 lg:px-8">
          {/* Dalian office */}
          <div className="lg:col-span-7 lg:row-span-2" data-reveal>
            <address className="relative isolate flex h-full flex-col overflow-hidden rounded-4xl bg-brand-900 p-8 not-italic text-white shadow-2xl shadow-brand-900/20 sm:p-12">
              <div aria-hidden="true" className="bg-grid absolute inset-0 -z-10 opacity-70" />
              <div
                aria-hidden="true"
                className="absolute -right-24 -top-24 -z-10 size-80 rounded-full bg-[radial-gradient(closest-side,rgb(121_163_185/0.4),transparent)]"
              />
              <div className="flex items-start justify-between gap-6">
                <p className="eyebrow text-brand-300">{t.dalianLabel}</p>
                <p className="text-right font-mono text-[11px] leading-5 text-brand-300/80">
                  38°55′N
                  <br />
                  121°37′E
                </p>
              </div>
              <p className="heading mt-10 text-6xl sm:text-7xl">{dalian.city}</p>
              <p className="mt-2 font-mono text-xs tracking-[0.45em] text-brand-300">
                {dalian.cityAlt}
              </p>

              <div className="mt-auto pt-14">
                <div className="flex gap-4">
                  <MapPin className="mt-1 size-5 shrink-0 text-brand-300" />
                  <p className="heading text-lg leading-relaxed sm:text-2xl">
                    {address.line1}
                    <br />
                    {address.line2}
                  </p>
                </div>
                <div className="my-8 h-px bg-white/10" />
                <div className="flex flex-wrap gap-3">
                  <a
                    href={PHONE_HREF}
                    className="inline-flex items-center gap-2.5 rounded-full bg-white px-6 py-3 text-sm font-semibold text-brand-900 transition hover:-translate-y-0.5 hover:bg-brand-50"
                  >
                    <Phone className="size-4.5" />
                    <span className="whitespace-nowrap font-mono">{address.phone}</span>
                  </a>
                  <WechatModal
                    buttonText={dict.home.contact.wechat}
                    labels={dict.wechat}
                    buttonClassName="inline-flex items-center gap-2.5 rounded-full border border-white/25 px-6 py-3 text-sm font-medium text-white transition hover:border-white/50 hover:bg-white/5"
                  >
                    <QrCode className="size-4.5 text-brand-300" />
                    {dict.home.contact.wechat}
                  </WechatModal>
                </div>
              </div>
            </address>
          </div>

          {/* Headquarters */}
          <div className="lg:col-span-5" data-reveal style={delay(100)}>
            <div className="flex h-full flex-col rounded-4xl bg-white p-8 ring-1 ring-brand-100 sm:p-10">
              <p className="eyebrow text-brand-700">{t.hqLabel}</p>
              <p className="heading mt-6 text-5xl text-brand-950">{t.hqCity}</p>
              <p className="mt-2 font-mono text-xs tracking-[0.45em] text-brand-400">
                {t.hqCityAlt}
              </p>
              <p className="mt-6 text-[15px] leading-7 text-slate-600">{t.hqDescription}</p>
              <a
                href={HQ_WEBSITE}
                target="_blank"
                rel="noopener noreferrer"
                className="group mt-6 inline-flex items-center gap-1.5 self-start text-sm font-semibold text-brand-700 transition hover:text-brand-950"
              >
                {t.website}
                <ArrowUpRight className="size-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
            </div>
          </div>

          {/* National network */}
          <div className="lg:col-span-5" data-reveal style={delay(200)}>
            <div className="flex h-full flex-col rounded-4xl bg-white p-8 ring-1 ring-brand-100 sm:p-10">
              <div className="flex items-start justify-between gap-4">
                <p className="eyebrow text-brand-700">{t.networkLabel}</p>
                <Network className="size-6 shrink-0 text-brand-400" />
              </div>
              <p className="mt-6 flex items-baseline gap-3">
                <span className="heading text-6xl text-brand-950">{t.networkCount}</span>
                <span className="text-sm text-slate-500">{t.networkUnit}</span>
              </p>
              <p className="mt-6 text-[15px] leading-7 text-slate-600">{t.networkDescription}</p>
            </div>
          </div>
        </div>
      </section>
      <PageEffects />
    </main>
  );
}
