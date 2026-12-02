import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getDictionary, hasLocale } from '@/app/dictionaries/dictionaries';
import { requireRole } from '@/app/lib/auth';
import { fill, formatDate } from '@/app/lib/format';
import { photoUrl } from '@/app/lib/photo-url';
import { listAccounts, listProfilesForAdmin } from '@/app/lib/profiles';
import PageShell from '@/app/ui/account/PageShell';
import ResetPasswordButton from '@/app/ui/account/ResetPasswordButton';
import { FormAlert } from '@/app/ui/forms/fields';
import { cardClass, linkClass, primaryButton } from '@/app/ui/forms/styles';

export const metadata: Metadata = { robots: { index: false } };

const sectionTitle = 'heading text-2xl text-brand-950';
const th = 'px-3 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500';
const td = 'px-3 py-3 align-middle';

export default async function AdminPage(props: PageProps<'/[lang]/admin'>) {
  const { lang } = await props.params;
  if (!hasLocale(lang)) notFound();
  const admin = await requireRole(lang, `/${lang}/admin`, ['admin']);
  const { done } = await props.searchParams;
  const dict = await getDictionary(lang);
  const t = dict.admin;

  const [profiles, accounts] = await Promise.all([listProfilesForAdmin(), listAccounts()]);
  const pending = profiles
    .filter(p => p.pendingSince)
    .sort((a, b) => +a.pendingSince! - +b.pendingSince!);

  const status = (p: (typeof profiles)[number]) =>
    !p.isPublished ? t.status.draft : p.isListed ? t.status.live : t.status.hidden;

  return (
    <PageShell
      width="wide"
      eyebrow={dict.account.roles.admin}
      title={t.title}
      actions={
        <Link
          href={`/${lang}/account`}
          className="rounded-full border border-white/20 px-5 py-2 text-sm text-white transition hover:border-white/50 hover:bg-white/5"
        >
          {dict.account.title}
        </Link>
      }
    >
      <div className="space-y-10">
        {(done === 'published' || done === 'rejected' || done === 'deleted') && (
          <FormAlert tone="success">{t.done[done]}</FormAlert>
        )}

        {/* Review queue, oldest first */}
        <section>
          <h2 className={sectionTitle}>{t.pending}</h2>
          {pending.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">{t.noPending}</p>
          ) : (
            <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {pending.map(p => (
                <li key={p.id}>
                  <Link
                    href={`/${lang}/admin/profiles/${p.id}`}
                    className="flex items-center gap-4 rounded-2xl border border-amber-200 bg-amber-50/70 p-4 transition hover:border-amber-300 hover:bg-amber-50"
                  >
                    <Thumb photoId={p.photoId} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium text-brand-950">
                        {p.nameZh ?? t.untitled}
                      </span>
                      <span className="block text-xs text-slate-600">
                        {fill(t.submittedAt, { date: formatDate(p.pendingSince!, lang, true) })}
                      </span>
                    </span>
                    <span className="text-sm font-semibold text-amber-900">{t.review}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* All profiles */}
        <section>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className={sectionTitle}>{t.profiles}</h2>
            <Link href={`/${lang}/admin/profiles/new`} className={primaryButton}>
              {t.newProfile}
            </Link>
          </div>
          {profiles.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">{t.noProfiles}</p>
          ) : (
            <div className={`${cardClass} mt-4 overflow-x-auto p-0! sm:p-0!`}>
              <table className="w-full min-w-xl text-sm">
                <thead className="border-b border-brand-100">
                  <tr>
                    <th className={`${th} pl-5`}>{t.name}</th>
                    <th className={th}>{t.statusColumn}</th>
                    <th className={th}>{t.owner}</th>
                    <th className={th}>{t.order}</th>
                    <th className={th}>
                      <span className="sr-only">{t.edit}</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-50">
                  {profiles.map(p => (
                    <tr key={p.id}>
                      <td className={`${td} pl-5`}>
                        <div className="flex items-center gap-3">
                          <Thumb photoId={p.photoId} />
                          <div>
                            <p className="font-medium text-brand-950">{p.nameZh ?? t.untitled}</p>
                            <p className="text-xs text-slate-500">{p.titleZh}</p>
                          </div>
                        </div>
                      </td>
                      <td className={td}>
                        <span className="whitespace-nowrap">{status(p)}</span>
                        {p.pendingSince && (
                          <span className="ml-2 whitespace-nowrap rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-900">
                            {t.status.pending}
                          </span>
                        )}
                      </td>
                      <td className={`${td} text-xs text-slate-600`}>{p.ownerEmail ?? '—'}</td>
                      <td className={`${td} tabular-nums text-slate-600`}>{p.sortOrder}</td>
                      <td className={`${td} whitespace-nowrap pr-5 text-right`}>
                        {p.isPublished && p.isListed && p.slug && (
                          <Link
                            href={`/${lang}/professionals/${p.slug}`}
                            className={`${linkClass} mr-4`}
                          >
                            {t.view}
                          </Link>
                        )}
                        <Link href={`/${lang}/admin/profiles/${p.id}`} className={linkClass}>
                          {t.edit}
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Accounts */}
        <section>
          <h2 className={sectionTitle}>{t.accounts}</h2>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">{t.accountsHint}</p>
          <div className={`${cardClass} mt-4 overflow-x-auto p-0! sm:p-0!`}>
            <table className="w-full min-w-2xl text-sm">
              <thead className="border-b border-brand-100">
                <tr>
                  <th className={`${th} pl-5`}>{t.name}</th>
                  <th className={th}>{t.email}</th>
                  <th className={th}>{t.role}</th>
                  <th className={th}>{t.joined}</th>
                  <th className={th}>{t.lastSignIn}</th>
                  <th className={th}>
                    <span className="sr-only">{t.resetPassword}</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-50">
                {accounts.map(a => (
                  <tr key={a.id}>
                    <td className={`${td} pl-5 font-medium text-brand-950`}>{a.name}</td>
                    <td className={`${td} text-slate-600`}>{a.email}</td>
                    <td className={`${td} whitespace-nowrap`}>{dict.account.roles[a.role]}</td>
                    <td className={`${td} whitespace-nowrap text-slate-600`}>
                      {formatDate(a.createdAt, lang)}
                    </td>
                    <td className={`${td} whitespace-nowrap text-slate-600`}>
                      {a.lastSignInAt ? formatDate(a.lastSignInAt, lang) : '—'}
                    </td>
                    <td className={`${td} pr-5 text-right`}>
                      {a.id === admin.id ? (
                        <span className="text-xs text-slate-400">{t.you}</span>
                      ) : (
                        <ResetPasswordButton
                          userId={a.id}
                          name={a.name}
                          labels={t}
                          errors={dict.formErrors}
                        />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </PageShell>
  );
}

function Thumb({ photoId }: { photoId: string | null }) {
  return photoId ? (
    // eslint-disable-next-line @next/next/no-img-element -- already resized on upload
    <img
      src={photoUrl(photoId)}
      alt=""
      className="size-11 shrink-0 rounded-xl object-cover object-top"
    />
  ) : (
    <span className="size-11 shrink-0 rounded-xl bg-brand-100" />
  );
}
