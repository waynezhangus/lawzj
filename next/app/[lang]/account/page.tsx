import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getDictionary, hasLocale } from '@/app/dictionaries/dictionaries';
import { becomeAdmin, becomeLawyer } from '@/app/lib/actions/account';
import { isStaff, requireUser } from '@/app/lib/auth';
import { fill, formatDate } from '@/app/lib/format';
import {
  countPending,
  getLatestDecision,
  getLawyerByUser,
  getPendingRevision,
} from '@/app/lib/profiles';
import ChangePasswordForm from '@/app/ui/account/ChangePasswordForm';
import CodeForm from '@/app/ui/account/CodeForm';
import PageShell from '@/app/ui/account/PageShell';
import SignOutButton from '@/app/ui/account/SignOutButton';
import { FormAlert } from '@/app/ui/forms/fields';
import { cardClass, primaryButton, secondaryButton } from '@/app/ui/forms/styles';

export const metadata: Metadata = { robots: { index: false } };

const cardTitle = 'heading text-xl text-brand-950';
const cardText = 'mt-2 text-sm leading-6 text-slate-600';

export default async function AccountPage(props: PageProps<'/[lang]/account'>) {
  const { lang } = await props.params;
  if (!hasLocale(lang)) notFound();
  const user = await requireUser(lang, `/${lang}/account`);
  const { saved } = await props.searchParams;
  const dict = await getDictionary(lang);
  const t = dict.account;

  const lawyer = isStaff(user.role) ? await getLawyerByUser(user.id) : null;
  const pending = lawyer ? await getPendingRevision(lawyer.id) : null;
  // Lawyers see the outcome of their own last submission; admins approve their own.
  const decision = lawyer && user.role === 'lawyer' ? await getLatestDecision(lawyer.id) : null;
  const ownDecision = decision?.submittedBy === user.id ? decision : null;
  const pendingCount = user.role === 'admin' ? await countPending() : 0;
  const hasProfile = Boolean(lawyer?.publishedRevisionId || pending || ownDecision);

  return (
    <PageShell
      eyebrow={t.roles[user.role]}
      title={user.name}
      description={user.email}
      actions={<SignOutButton lang={lang} label={dict.auth.signOut} />}
    >
      <div className="space-y-6">
        {(saved === 'submitted' || saved === 'published') && (
          <FormAlert tone="success">{t.saved[saved]}</FormAlert>
        )}

        {isStaff(user.role) && (
          <section className={cardClass}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className={cardTitle}>{t.profile.title}</h2>
              {lawyer && hasProfile && (
                <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700 ring-1 ring-brand-100">
                  {!lawyer.publishedRevisionId
                    ? t.profile.notLive
                    : lawyer.isListed
                      ? t.profile.live
                      : t.profile.hidden}
                </span>
              )}
            </div>

            {!hasProfile && <p className={cardText}>{t.profile.none}</p>}
            {pending && <p className={cardText}>{t.profile.pending}</p>}
            {!pending && ownDecision?.reviewedAt && (
              <div className={cardText}>
                <p>
                  {fill(t.profile[ownDecision.status === 'approved' ? 'approved' : 'rejected'], {
                    date: formatDate(ownDecision.reviewedAt, lang),
                  })}
                </p>
                {ownDecision.status === 'rejected' && ownDecision.reviewNote && (
                  <p className="mt-2 whitespace-pre-line rounded-2xl bg-amber-50 px-4 py-3 text-amber-900">
                    {t.profile.note}
                    {ownDecision.reviewNote}
                  </p>
                )}
              </div>
            )}

            <div className="mt-6 flex flex-wrap gap-3">
              <Link href={`/${lang}/account/profile`} className={primaryButton}>
                {hasProfile ? t.profile.edit : t.profile.create}
              </Link>
              {lawyer?.publishedRevisionId && lawyer.isListed && lawyer.slug && (
                <Link href={`/${lang}/professionals/${lawyer.slug}`} className={secondaryButton}>
                  {t.profile.view}
                </Link>
              )}
            </div>
          </section>
        )}

        {user.role === 'admin' && (
          <section className={cardClass}>
            <h2 className={cardTitle}>{t.adminPanel.title}</h2>
            <p className={cardText}>{t.adminPanel.description}</p>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <Link href={`/${lang}/admin`} className={primaryButton}>
                {t.adminPanel.open}
              </Link>
              {pendingCount > 0 && (
                <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900">
                  {fill(t.adminPanel.pending, { count: pendingCount })}
                </span>
              )}
            </div>
          </section>
        )}

        {user.role === 'client' && (
          <section className={cardClass}>
            <h2 className={cardTitle}>{t.becomeLawyer.title}</h2>
            <p className={cardText}>{t.becomeLawyer.description}</p>
            <CodeForm
              lang={lang}
              action={becomeLawyer}
              label={t.becomeLawyer.label}
              submit={t.becomeLawyer.submit}
              errors={dict.formErrors}
            />
          </section>
        )}

        {user.role === 'lawyer' && (
          <section className={cardClass}>
            <h2 className={cardTitle}>{t.becomeAdmin.title}</h2>
            <p className={cardText}>{t.becomeAdmin.description}</p>
            <CodeForm
              lang={lang}
              action={becomeAdmin}
              label={t.becomeAdmin.label}
              submit={t.becomeAdmin.submit}
              errors={dict.formErrors}
            />
          </section>
        )}

        <section className={cardClass}>
          <h2 className={cardTitle}>{t.password.title}</h2>
          <ChangePasswordForm labels={t.password} errors={dict.formErrors} />
        </section>
      </div>
    </PageShell>
  );
}
