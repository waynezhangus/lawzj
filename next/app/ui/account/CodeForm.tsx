'use client';

import type { Dictionary } from '@/app/dictionaries/dictionaries';
import type { FormState } from '@/app/lib/form-state';
import { errorText, FormAlert, TextInput } from '@/app/ui/forms/fields';
import { secondaryButton } from '@/app/ui/forms/styles';
import { useFormAction } from '@/app/ui/forms/useFormAction';

interface CodeFormProps {
  lang: string;
  action: (state: FormState, form: FormData) => Promise<FormState>;
  label: string;
  submit: string;
  errors: Dictionary['formErrors'];
}

/** One code field + button: the invitation code or the admin code. */
export default function CodeForm({ lang, action, label, submit, errors }: CodeFormProps) {
  const { state, pending, onSubmit } = useFormAction(action);

  return (
    <form onSubmit={onSubmit} className="mt-5 space-y-3" noValidate>
      <input type="hidden" name="lang" value={lang} />
      {state.error && <FormAlert tone="error">{errorText(errors, state.error)!}</FormAlert>}
      <div className="flex flex-wrap items-start gap-3">
        <TextInput
          wrapperClassName="min-w-0 flex-1 basis-56"
          label={label}
          name="code"
          type="password"
          autoComplete="off"
          required
          error={errorText(errors, state.fieldErrors?.code)}
        />
        <button type="submit" disabled={pending} className={`${secondaryButton} mt-7`}>
          {submit}
        </button>
      </div>
    </form>
  );
}
