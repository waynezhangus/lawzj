import type { Dictionary } from '@/app/dictionaries/dictionaries';
import { ArrowRight, MapPin, Phone, QrCode } from '@/app/ui/icons';
import { PHONE_HREF } from '@/app/ui/navigation';
import WechatModal, { type WechatLabels } from '@/app/ui/WechatModal';
import { delay, type Home } from './utils';

interface ContactSectionProps {
  contact: Home['contact'];
  address: Dictionary['footer']['address'];
  wechat: WechatLabels;
}

/** Three light beams sweeping down diagonal tracks, after the logo's three strokes. */
function Beams() {
  const widths = ['w-16', 'w-12', 'w-9'];
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute -right-24 top-1/2 -z-10 flex h-[170%] -translate-y-1/2 rotate-30 gap-12 sm:right-0 sm:gap-16"
    >
      {widths.map((width, i) => (
        <div
          key={width}
          className={`relative h-full ${width} overflow-hidden rounded-full bg-linear-to-b from-transparent via-white/6 to-transparent`}
        >
          <div
            className="beam absolute inset-x-0 top-0 h-1/2 bg-linear-to-b from-transparent via-brand-200/35 to-transparent"
            style={delay(i * 1100)}
          />
        </div>
      ))}
    </div>
  );
}

export default function ContactSection({ contact, address, wechat }: ContactSectionProps) {
  return (
    <section
      id="contact"
      data-pause-offscreen
      className="relative isolate overflow-hidden bg-brand-900 py-24 text-white sm:py-32"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-20 bg-[radial-gradient(ellipse_at_top_right,var(--color-brand-700),transparent_60%)]"
      />
      <div
        aria-hidden="true"
        className="bg-grid absolute inset-0 -z-20 mask-[radial-gradient(ellipse_at_30%_50%,black,transparent_70%)]"
      />
      <div aria-hidden="true" className="bg-noise absolute inset-0 -z-10 opacity-[0.05]" />
      <Beams />

      <div className="mx-auto grid max-w-7xl gap-12 px-6 lg:grid-cols-12 lg:items-center lg:gap-16 lg:px-8">
        <div className="lg:col-span-7" data-reveal>
          <p className="eyebrow text-brand-300">{contact.label}</p>
          <h2 className="heading mt-5 text-4xl max-sm:cjk:text-3xl sm:text-5xl lg:text-6xl">
            {contact.title}
          </h2>
          <p className="mt-6 max-w-xl text-base leading-8 text-brand-100/80 sm:text-lg">
            {contact.description}
          </p>
          <div className="mt-10 flex flex-wrap gap-3 sm:gap-4">
            <WechatModal
              buttonText={contact.wechat}
              labels={wechat}
              buttonClassName="group inline-flex items-center gap-2.5 rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-brand-900 shadow-[0_12px_40px_-12px_rgb(175_206_221/0.7)] transition hover:-translate-y-0.5 hover:bg-brand-50"
            >
              <QrCode className="size-4.5" />
              {contact.wechat}
              <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
            </WechatModal>
            <a
              href={PHONE_HREF}
              className="inline-flex items-center gap-2.5 rounded-full border border-white/25 px-7 py-3.5 text-sm font-medium text-white transition hover:border-white/50 hover:bg-white/5"
            >
              <Phone className="size-4.5 text-brand-300" />
              {contact.call}
            </a>
          </div>
        </div>

        <div className="lg:col-span-5" data-reveal style={delay(150)}>
          <address className="rounded-4xl border border-white/10 bg-white/5 p-6 not-italic shadow-2xl shadow-black/20 backdrop-blur-md sm:p-10">
            <p className="eyebrow text-brand-300">{contact.officeLabel}</p>
            <div className="mt-6 flex gap-4">
              <MapPin className="mt-1 size-5 shrink-0 text-brand-300" />
              <p className="heading text-lg leading-relaxed sm:text-2xl">
                {address.line1}
                <br />
                {address.line2}
              </p>
            </div>
            <div className="my-8 h-px bg-white/10" />
            <a
              href={PHONE_HREF}
              className="group flex items-center gap-4 text-base text-white transition hover:text-brand-200 sm:text-lg"
            >
              <Phone className="size-5 shrink-0 text-brand-300" />
              <span className="whitespace-nowrap font-mono sm:tracking-wide">{address.phone}</span>
              <ArrowRight className="ml-auto size-4 text-brand-300 transition group-hover:translate-x-1" />
            </a>
          </address>
        </div>
      </div>
    </section>
  );
}
