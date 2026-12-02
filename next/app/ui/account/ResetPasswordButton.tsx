'use client';

import { resetPasswordAsAdmin } from '@/app/lib/actions/admin';
import type { Dictionary } from '@/app/dictionaries/dictionaries';
import { errorText } from '@/app/ui/forms/fields';
import { useFormAction } from '@/app/ui/forms/useFormAction';

interface ResetPasswordButtonProps {
  userId: number;
  name: string;
  labels: Dictionary['admin'];
  errors: Dictionary['formErrors'];
}

/** Resets a user's password and shows the temporary one to pass on to them. */
export default function ResetPasswordButton({
  userId,
  name,
  labels,
  errors,
}: ResetPasswordButtonProps) {
  const { state, pending, onSubmit } = useFormAction(resetPasswordAsAdmin);

  if (state.tempPassword) {
    return (
      <p className="text-xs text-brand-900">
        {labels.tempPassword}
        <code className="ml-1 select-all rounded-md bg-amber-100 px-2 py-1 font-mono text-sm text-amber-950">
          {state.tempPassword}
        </code>
      </p>
    );
  }

  return (
    <form
      onSubmit={event => {
        if (!window.confirm(labels.resetConfirm.replace('{name}', name))) {
          event.preventDefault();
          return;
        }
        onSubmit(event);
      }}
    >
      <input type="hidden" name="userId" value={userId} />
      <button
        type="submit"
        disabled={pending}
        className="text-xs font-medium text-brand-700 underline decoration-brand-200 underline-offset-4 transition hover:decoration-brand-700 disabled:opacity-60"
      >
        {labels.resetPassword}
      </button>
      {state.error && <p className="mt-1 text-xs text-red-600">{errorText(errors, state.error)}</p>}
    </form>
  );
}
