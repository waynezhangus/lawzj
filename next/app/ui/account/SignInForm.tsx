'use client';

import { signIn } from '@/app/lib/actions/auth';
import type { Dictionary } from '@/app/dictionaries/dictionaries';
import { errorText, FormAlert, TextInput } from '@/app/ui/forms/fields';
import { primaryButton } from '@/app/ui/forms/styles';
import { useFormAction } from '@/app/ui/forms/useFormAction';

interface SignInFormProps {
  lang: string;
  next: string;
  labels: Dictionary['auth'];
  errors: Dictionary['formErrors'];
}

export default function SignInForm({ lang, next, labels, errors }: SignInFormProps) {
  const { state, pending, onSubmit } = useFormAction(signIn);
  const fieldError = (name: string) => errorText(errors, state.fieldErrors?.[name]);

  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate>
      <input type="hidden" name="lang" value={lang} />
      <input type="hidden" name="next" value={next} />
      {state.error && <FormAlert tone="error">{errorText(errors, state.error)!}</FormAlert>}
      <TextInput
        label={labels.email}
        name="email"
        type="email"
        autoComplete="email"
        required
        error={fieldError('email')}
      />
      <TextInput
        label={labels.password}
        name="password"
        type="password"
        autoComplete="current-password"
        required
        error={fieldError('password')}
      />
      <button type="submit" disabled={pending} className={`${primaryButton} w-full`}>
        {labels.signIn}
      </button>
    </form>
  );
}
