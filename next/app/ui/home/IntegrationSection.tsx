import ScenarioExplorer from './ScenarioExplorer';
import { delay, type Home } from './utils';

interface IntegrationSectionProps {
  integration: Home['integration'];
  lenses: string[];
  lensesAlt: string[];
}

export default function IntegrationSection({
  integration,
  lenses,
  lensesAlt,
}: IntegrationSectionProps) {
  return (
    <section
      id="integration"
      className="relative isolate scroll-mt-16 overflow-hidden bg-brand-50 py-24 sm:py-32"
    >
      <div
        aria-hidden="true"
        className="bg-dots absolute inset-0 -z-10 mask-[linear-gradient(to_bottom,black,transparent_75%)]"
      />
      <div
        aria-hidden="true"
        className="absolute -right-40 -top-40 -z-10 size-160 rounded-full bg-[radial-gradient(closest-side,rgb(175_206_221/0.45),transparent)]"
      />

      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-12">
          <div className="lg:col-span-7" data-reveal>
            <p className="eyebrow text-brand-700">{integration.label}</p>
            <h2 className="heading mt-4 text-4xl text-brand-950 max-sm:cjk:text-3xl sm:text-5xl lg:text-6xl">
              {integration.title}
            </h2>
          </div>
          <p
            className="text-base leading-8 text-slate-600 lg:col-span-5"
            data-reveal
            style={delay(120)}
          >
            {integration.description}
          </p>
        </div>

        <div className="mt-14" data-reveal style={delay(180)}>
          <ScenarioExplorer
            scenarios={integration.scenarios}
            lenses={lenses}
            lensesAlt={lensesAlt}
            outcomeLabel={integration.outcomeLabel}
            hint={integration.hint}
          />
        </div>
      </div>
    </section>
  );
}
