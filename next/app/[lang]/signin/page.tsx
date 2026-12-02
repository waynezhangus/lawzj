import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { getDictionary, hasLocale } from '@/app/dictionaries/dictionaries';
import { getCurrentUser } from '@/app/lib/auth';
import PageShell from '@/app/ui/account/PageShell';
import SignInForm from '@/app/ui/account/SignInForm';
import { cardClass, linkClass } from '@/app/ui/forms/styles';

export const metadata: Metadata = { robots: { index: false } };

export default async function SignInPage(props: PageProps<'/[lang]/signin'>) {
  const { lang } = await props.params;
  if (!hasLocale(lang)) notFound();
  const { next } = await props.searchParams;
  const returnTo = typeof next === 'string' ? next : '';

  if (await getCurrentUser()) redirect(`/${lang}/account`);
  const dict = await getDictionary(lang);

  return (
    <PageShell
      width="narrow"
      title={dict.auth.signInTitle}
      description={dict.auth.signInDescription}
    >
      <div className={cardClass}>
        <SignInForm lang={lang} next={returnTo} labels={dict.auth} errors={dict.formErrors} />
      </div>
      <p className="mt-6 text-center text-sm text-slate-600">
        {dict.auth.noAccount}{' '}
        <Link href={`/${lang}/signup`} className={linkClass}>
          {dict.auth.signUp}
        </Link>
      </p>
      <p className="mt-2 text-center text-xs text-slate-500">{dict.auth.forgotPassword}</p>
    </PageShell>
  );
}
