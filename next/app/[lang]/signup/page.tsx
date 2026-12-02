import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { getDictionary, hasLocale } from '@/app/dictionaries/dictionaries';
import { getCurrentUser } from '@/app/lib/auth';
import PageShell from '@/app/ui/account/PageShell';
import SignUpForm from '@/app/ui/account/SignUpForm';
import { cardClass, linkClass } from '@/app/ui/forms/styles';

export const metadata: Metadata = { robots: { index: false } };

export default async function SignUpPage(props: PageProps<'/[lang]/signup'>) {
  const { lang } = await props.params;
  if (!hasLocale(lang)) notFound();
  if (await getCurrentUser()) redirect(`/${lang}/account`);
  const dict = await getDictionary(lang);

  return (
    <PageShell
      width="narrow"
      title={dict.auth.signUpTitle}
      description={dict.auth.signUpDescription}
    >
      <div className={cardClass}>
        <SignUpForm lang={lang} labels={dict.auth} errors={dict.formErrors} />
      </div>
      <p className="mt-6 text-center text-sm text-slate-600">
        {dict.auth.haveAccount}{' '}
        <Link href={`/${lang}/signin`} className={linkClass}>
          {dict.auth.signIn}
        </Link>
      </p>
    </PageShell>
  );
}
