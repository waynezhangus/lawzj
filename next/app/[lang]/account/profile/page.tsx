import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getDictionary, hasLocale } from '@/app/dictionaries/dictionaries';
import { saveOwnProfile } from '@/app/lib/actions/account';
import { requireRole } from '@/app/lib/auth';
import { photoUrl } from '@/app/lib/photo-url';
import { toFormValues } from '@/app/lib/profile-form-values';
import { getEditBase, getLawyerByUser } from '@/app/lib/profiles';
import PageShell from '@/app/ui/account/PageShell';
import ProfileForm from '@/app/ui/account/ProfileForm';

export const metadata: Metadata = { robots: { index: false } };

/** A lawyer (or admin) edits their own profile. */
export default async function OwnProfilePage(props: PageProps<'/[lang]/account/profile'>) {
  const { lang } = await props.params;
  if (!hasLocale(lang)) notFound();
  const user = await requireRole(lang, `/${lang}/account/profile`, ['lawyer', 'admin']);
  const dict = await getDictionary(lang);
  const labels = dict.profileForm;

  const lawyer = await getLawyerByUser(user.id);
  const latest = lawyer
    ? await getEditBase(lawyer.id, user.role === 'admin' ? 'admin' : 'lawyer')
    : null;

  return (
    <PageShell
      width="wide"
      eyebrow={dict.account.title}
      title={latest ? labels.titleEdit : labels.titleNew}
      actions={
        <Link
          href={`/${lang}/account`}
          className="rounded-full border border-white/20 px-5 py-2 text-sm text-white transition hover:border-white/50 hover:bg-white/5"
        >
          {labels.cancel}
        </Link>
      }
    >
      <ProfileForm
        lang={lang}
        action={saveOwnProfile}
        mode={user.role === 'admin' ? 'admin' : 'lawyer'}
        labels={labels}
        errors={dict.formErrors}
        initial={toFormValues(latest, user.name)}
        photoUrl={latest?.photoId ? photoUrl(latest.photoId) : null}
        notice={user.role === 'admin' ? labels.adminNotice : labels.lawyerNotice}
      />
    </PageShell>
  );
}
