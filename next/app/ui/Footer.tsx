import Link from 'next/link';
import { Dictionary } from '@/app/dictionaries/dictionaries';
import BrandMark from '@/app/ui/BrandMark';
import { MapPin, Phone } from '@/app/ui/icons';
import { PHONE_HREF } from '@/app/ui/navigation';
import WechatModal from '@/app/ui/WechatModal';

interface FooterProps {
  dict: Dictionary;
  lang: string;
}

const footerLink = 'transition hover:text-white';

export default function Footer({ dict, lang }: FooterProps) {
  const currentYear = new Date().getFullYear().toString();

  // Replace the {year} placeholder in the dictionary with the actual year
  const copyrightText = dict.footer.legal.copyright.replace('{year}', currentYear);

  const quickLinks = [
    { href: `/${lang}/about`, label: dict.footer.links.about },
    { href: `/${lang}/professionals`, label: dict.footer.links.professionals },
    { href: `/${lang}/expertise`, label: dict.footer.links.expertise },
    { href: `/${lang}/news`, label: dict.footer.links.news },
  ];

  return (
    <footer className="relative isolate overflow-hidden bg-ink pt-20 text-sm text-brand-100/60">
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-brand-400/40 to-transparent"
      />
      <div
        aria-hidden="true"
        className="absolute -top-48 left-1/2 -z-10 h-96 w-240 max-w-[150vw] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(29_88_140/0.3),transparent)]"
      />

      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-12">
          {/* Brand & intro */}
          <div className="col-span-2 lg:col-span-5">
            <Link href={`/${lang}`} className="inline-flex items-center gap-3">
              <BrandMark className="size-10" />
              <span>
                <span className="block text-base font-semibold tracking-wide text-white">
                  {dict.header.logoTitle}
                </span>
                <span className="block text-[10px] uppercase tracking-[0.18em] text-brand-300/70">
                  {dict.header.logoSubtitle}
                </span>
              </span>
            </Link>
            <p className="mt-6 max-w-sm leading-7">{dict.footer.brand.description}</p>
            <p className="eyebrow mt-6 text-brand-300/70">{dict.home.hero.pillars.join(' × ')}</p>
          </div>

          {/* Quick links */}
          <div className="lg:col-span-2">
            <h3 className="font-semibold text-white">{dict.footer.links.quickLinksTitle}</h3>
            <ul className="mt-5 space-y-3">
              {quickLinks.map(link => (
                <li key={link.href}>
                  <Link href={link.href} className={footerLink}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & careers */}
          <div className="lg:col-span-2">
            <h3 className="font-semibold text-white">{dict.footer.contact.title}</h3>
            <ul className="mt-5 space-y-3">
              <li>
                <WechatModal
                  buttonText={dict.footer.contact.contactUs}
                  labels={dict.wechat}
                  buttonClassName={`${footerLink} text-left`}
                />
              </li>
              <li>
                <Link href={`/${lang}/careers`} className={footerLink}>
                  {dict.footer.contact.careers}
                </Link>
              </li>
            </ul>
          </div>

          {/* Address */}
          <div className="col-span-2 lg:col-span-3">
            <h3 className="font-semibold text-white">{dict.footer.address.title}</h3>
            <address className="mt-5 space-y-3 not-italic leading-relaxed">
              <p className="flex gap-2.5">
                <MapPin className="mt-0.5 size-4 shrink-0 text-brand-400" />
                <span>
                  {dict.footer.address.line1}
                  <br />
                  {dict.footer.address.line2}
                </span>
              </p>
              <a href={PHONE_HREF} className={`${footerLink} flex items-center gap-2.5`}>
                <Phone className="size-4 shrink-0 text-brand-400" />
                {dict.footer.address.phone}
              </a>
            </address>
          </div>
        </div>
      </div>

      {/* Oversized wordmark */}
      <p
        aria-hidden="true"
        className="heading pointer-events-none mt-16 select-none overflow-x-clip whitespace-nowrap bg-linear-to-b from-white/10 to-white/0 bg-clip-text px-4 pb-[0.12em] text-center text-[clamp(3rem,15vw,14rem)] leading-none text-transparent en:text-[clamp(2.75rem,12.5vw,11rem)]"
      >
        {dict.footer.wordmark}
      </p>

      {/* Legal & copyright */}
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-6 py-6 text-xs sm:flex-row sm:items-center sm:justify-between lg:px-8">
          <p>{copyrightText}</p>
          <div className="flex flex-wrap items-center gap-4">
            <a
              href="https://beian.miit.gov.cn/"
              target="_blank"
              rel="noopener noreferrer"
              className={footerLink}
            >
              {dict.footer.legal.icp}
            </a>
            <a
              href="http://www.beian.gov.cn/"
              target="_blank"
              rel="noopener noreferrer"
              className={footerLink}
            >
              {dict.footer.legal.police}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
