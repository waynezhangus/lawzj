import { Building, FileSearch, Scale, Seal, ShieldCheck } from '@/app/ui/icons';
import { delay, pad, type Home } from './utils';

// Matches the order of capabilities.items in the dictionaries.
const CAPABILITY_ICONS = [FileSearch, ShieldCheck, Scale, Building];

interface CredentialsSectionProps {
  qualifications: Home['qualifications'];
  capabilities: Home['capabilities'];
}

export default function CredentialsSection({
  qualifications,
  capabilities,
}: CredentialsSectionProps) {
  return (
    <section
      id="qualifications"
      className="relative isolate scroll-mt-16 overflow-hidden bg-brand-50 py-24 sm:py-32"
    >
      <div
        aria-hidden="true"
        className="bg-dots absolute inset-0 -z-10 mask-[linear-gradient(to_top,black,transparent_70%)]"
      />

      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        {/* Qualifications */}
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5" data-reveal>
            <p className="eyebrow text-brand-700">{qualifications.label}</p>
            <h2 className="heading mt-4 text-4xl text-brand-950 max-sm:cjk:text-3xl sm:text-5xl">
              {qualifications.title}
            </h2>
            <p className="mt-6 text-base leading-8 text-slate-600">{qualifications.description}</p>
          </div>

          <ul className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
            {qualifications.items.map((item, i) => (
              <li key={item} data-reveal style={delay(i * 70)}>
                <div className="group flex h-full items-center gap-4 rounded-2xl bg-white px-5 py-5 shadow-sm shadow-brand-900/5 ring-1 ring-brand-100 transition duration-300 hover:ring-brand-300">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700 transition duration-300 group-hover:bg-brand-900 group-hover:text-brand-100">
                    <Seal className="size-5.5" />
                  </span>
                  <span className="text-[15px] font-medium text-brand-950">{item}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Representative capabilities */}
        <div className="mt-24 sm:mt-32">
          <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-16" data-reveal>
            <div className="lg:col-span-7">
              <p className="eyebrow text-brand-700">{capabilities.label}</p>
              <h2 className="heading mt-4 text-4xl text-brand-950 max-sm:cjk:text-3xl sm:text-5xl">
                {capabilities.title}
              </h2>
            </div>
            <p className="text-base leading-8 text-slate-600 lg:col-span-5">
              {capabilities.description}
            </p>
          </div>

          <div className="mt-12 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {capabilities.items.map((item, i) => {
              const Icon = CAPABILITY_ICONS[i % CAPABILITY_ICONS.length];
              return (
                <div key={item} data-reveal style={delay(i * 90)}>
                  <div className="group relative flex h-full min-h-48 flex-col sm:min-h-60 overflow-hidden rounded-3xl bg-white p-7 ring-1 ring-brand-100 transition duration-500 hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-brand-900/10">
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-linear-to-r from-brand-900 via-brand-700 to-brand-400 transition-transform duration-500 group-hover:scale-x-100"
                    />
                    <div className="flex items-start justify-between">
                      <span className="heading bg-linear-to-b from-brand-700 to-brand-300 bg-clip-text text-6xl leading-none text-transparent">
                        {pad(i + 1)}
                      </span>
                      <Icon className="size-6 text-brand-400 transition duration-500 group-hover:text-brand-700" />
                    </div>
                    <h3 className="heading mt-auto pt-10 text-2xl text-brand-950 cjk:text-xl">
                      {item}
                    </h3>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
