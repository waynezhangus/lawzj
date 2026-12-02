import { signOut } from '@/app/lib/actions/auth';

export default function SignOutButton({ lang, label }: { lang: string; label: string }) {
  return (
    <form action={signOut}>
      <input type="hidden" name="lang" value={lang} />
      <button
        type="submit"
        className="rounded-full border border-white/20 px-5 py-2 text-sm text-white transition hover:border-white/50 hover:bg-white/5"
      >
        {label}
      </button>
    </form>
  );
}
