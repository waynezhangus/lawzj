import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getDictionary, hasLocale } from '@/app/dictionaries/dictionaries';
import { deleteProfileAsAdmin, saveProfileAsAdmin } from '@/app/lib/actions/admin';
import { requireRole } from '@/app/lib/auth';
import { fill, formatDate } from '@/app/lib/format';
import { photoUrl } from '@/app/lib/photo-url';
import { toFormValues } from '@/app/lib/profile-form-values';
import { getEditBase, getLawyer, listAccounts } from '@/app/lib/profiles';
import PageShell from '@/app/ui/account/PageShell';
import ProfileForm, { DeleteProfileForm } from '@/app/ui/account/ProfileForm';

export const metadata: Metadata = { robots: { index: false } };

/** Admin editor for any profile; /admin/profiles/new creates one. */
export default async function AdminProfilePage(props: PageProps<'/[lang]/admin/profiles/[id]'>) {
  const { lang, id } = await props.params;
  if (!hasLocale(lang)) notFound();
  await requireRole(lang, `/${lang}/admin/profiles/${id}`, ['admin']);

  const isNew = id === 'new';
  const lawyerId = isNew ? null : Number(id);
  if (!isNew && !Number.isInteger(lawyerId)) notFound();
  const lawyer = lawyerId ? await getLawyer(lawyerId) : null;
  if (!isNew && !lawyer) notFound();

  const dict = await getDictionary(lang);
  const labels = dict.profileForm;
  const latest = lawyer ? await getEditBase(lawyer.id, 'admin') : null;
  const hasPending = latest?.status === 'pending';

  // Accounts that may own this profile: internal staff without another profile.
  const owners = (await listAccounts())
    .filter(a => a.role !== 'client' && (!a.lawyerId || a.lawyerId === lawyer?.id))
    .map(a => ({ id: a.id, label: `${a.name} <${a.email}>` }));

  return (
    <PageShell
      width="wide"
      eyebrow={dict.admin.title}
      title={isNew ? dict.admin.newProfile : latest?.nameZh || dict.admin.untitled}
      description={latest?.nameEn}
      actions={
        <Link
          href={`/${lang}/admin`}
          className="rounded-full border border-white/20 px-5 py-2 text-sm text-white transition hover:border-white/50 hover:bg-white/5"
        >
          {dict.admin.back}
        </Link>
      }
    >
      <ProfileForm
        lang={lang}
        action={saveProfileAsAdmin}
        mode="admin"
        labels={labels}
        errors={dict.formErrors}
        initial={toFormValues(latest)}
        photoUrl={latest?.photoId ? photoUrl(latest.photoId) : null}
        notice={
          hasPending
            ? fill(labels.pendingNotice, { date: formatDate(latest.updatedAt, lang, true) })
            : undefined
        }
        lawyerId={lawyer?.id}
        hasPending={hasPending}
        settings={{
          slug: lawyer?.slug ?? '',
          sortOrder: lawyer?.sortOrder ?? 100,
          isListed: lawyer?.isListed ?? true,
          ownerUserId: lawyer?.userId ?? null,
        }}
        owners={owners}
      />
      {lawyer && (
        <div className="mt-10 border-t border-brand-100 pt-6">
          <DeleteProfileForm
            lang={lang}
            lawyerId={lawyer.id}
            action={deleteProfileAsAdmin}
            labels={labels}
          />
        </div>
      )}
    </PageShell>
  );
}
