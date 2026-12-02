'use client';

import { useRef } from 'react';
import { changePassword } from '@/app/lib/actions/account';
import type { Dictionary } from '@/app/dictionaries/dictionaries';
import type { FormState } from '@/app/lib/form-state';
import { errorText, FormAlert, TextInput } from '@/app/ui/forms/fields';
import { secondaryButton } from '@/app/ui/forms/styles';
import { useFormAction } from '@/app/ui/forms/useFormAction';

interface ChangePasswordFormProps {
  labels: Dictionary['account']['password'];
  errors: Dictionary['formErrors'];
}

export default function ChangePasswordForm({ labels, errors }: ChangePasswordFormProps) {
  const formRef = useRef<HTMLFormElement>(null);
  // Clear both fields once the password has changed.
  const action = async (state: FormState, form: FormData) => {
    const result = await changePassword(state, form);
    if (result.message) formRef.current?.reset();
    return result;
  };
  const { state, pending, onSubmit } = useFormAction(action);

  return (
    <form ref={formRef} onSubmit={onSubmit} className="mt-5 space-y-4" noValidate>
      {state.error && <FormAlert tone="error">{errorText(errors, state.error)!}</FormAlert>}
      {state.message && <FormAlert tone="success">{labels.changed}</FormAlert>}
      <div className="grid gap-4 sm:grid-cols-2">
        <TextInput
          label={labels.current}
          name="currentPassword"
          type="password"
          autoComplete="current-password"
          required
          error={errorText(errors, state.fieldErrors?.currentPassword)}
        />
        <TextInput
          label={labels.new}
          name="newPassword"
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
          error={errorText(errors, state.fieldErrors?.newPassword)}
        />
      </div>
      <button type="submit" disabled={pending} className={secondaryButton}>
        {labels.submit}
      </button>
    </form>
  );
}
