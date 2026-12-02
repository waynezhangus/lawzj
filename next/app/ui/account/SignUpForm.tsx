'use client';

import { useState } from 'react';
import { signUp } from '@/app/lib/actions/auth';
import type { Dictionary } from '@/app/dictionaries/dictionaries';
import { errorText, FormAlert, TextInput } from '@/app/ui/forms/fields';
import { primaryButton } from '@/app/ui/forms/styles';
import { useFormAction } from '@/app/ui/forms/useFormAction';

interface SignUpFormProps {
  lang: string;
  labels: Dictionary['auth'];
  errors: Dictionary['formErrors'];
}

export default function SignUpForm({ lang, labels, errors }: SignUpFormProps) {
  const { state, pending, onSubmit } = useFormAction(signUp);
  const [internal, setInternal] = useState(false);
  const fieldError = (name: string) => errorText(errors, state.fieldErrors?.[name]);

  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate>
      <input type="hidden" name="lang" value={lang} />
      {state.error && <FormAlert tone="error">{errorText(errors, state.error)!}</FormAlert>}
      <TextInput
        label={labels.name}
        name="name"
        autoComplete="name"
        maxLength={100}
        required
        error={fieldError('name')}
      />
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
        autoComplete="new-password"
        minLength={8}
        required
        hint={labels.passwordHint}
        error={fieldError('password')}
      />

      <div className="rounded-2xl border border-brand-100 bg-brand-50/60 p-4">
        <label className="flex cursor-pointer items-center gap-3 text-sm font-medium text-brand-950">
          <input
            type="checkbox"
            name="internal"
            checked={internal}
            onChange={e => setInternal(e.target.checked)}
            className="size-4 rounded border-brand-300 accent-brand-800"
          />
          {labels.internal}
        </label>
        {internal && (
          <TextInput
            wrapperClassName="mt-4"
            label={labels.inviteCode}
            name="inviteCode"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            required
            hint={labels.inviteCodeHint}
            error={fieldError('inviteCode')}
          />
        )}
      </div>

      <button type="submit" disabled={pending} className={`${primaryButton} w-full`}>
        {labels.signUp}
      </button>
    </form>
  );
}
