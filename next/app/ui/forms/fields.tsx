import { useId, type InputHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { errorClass, hintClass, inputClass, labelClass } from './styles';

type Extra = { label: string; hint?: string; error?: string; wrapperClassName?: string };

function Messages({ id, hint, error }: { id: string; hint?: string; error?: string }) {
  if (error)
    return (
      <p id={id} className={errorClass}>
        {error}
      </p>
    );
  if (hint)
    return (
      <p id={id} className={hintClass}>
        {hint}
      </p>
    );
  return null;
}

export function TextInput({
  label,
  hint,
  error,
  wrapperClassName,
  ...props
}: Extra & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <div className={wrapperClassName}>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      <input
        id={id}
        {...props}
        aria-invalid={error ? true : undefined}
        aria-describedby={hint || error ? `${id}-msg` : undefined}
        className={`mt-2 ${inputClass}`}
      />
      <Messages id={`${id}-msg`} hint={hint} error={error} />
    </div>
  );
}

export function TextArea({
  label,
  hint,
  error,
  wrapperClassName,
  ...props
}: Extra & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId();
  return (
    <div className={wrapperClassName}>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      <textarea
        id={id}
        rows={4}
        {...props}
        aria-invalid={error ? true : undefined}
        aria-describedby={hint || error ? `${id}-msg` : undefined}
        className={`mt-2 resize-y leading-7 ${inputClass}`}
      />
      <Messages id={`${id}-msg`} hint={hint} error={error} />
    </div>
  );
}

/** Banner for a whole-form error or success message. */
export function FormAlert({ tone, children }: { tone: 'error' | 'success'; children: string }) {
  return (
    <p
      role={tone === 'error' ? 'alert' : 'status'}
      className={`rounded-2xl px-4 py-3 text-sm ${
        tone === 'error'
          ? 'border border-red-200 bg-red-50 text-red-700'
          : 'border border-emerald-200 bg-emerald-50 text-emerald-800'
      }`}
    >
      {children}
    </p>
  );
}

/** Looks up an error code in dict.formErrors, falling back to a generic message. */
export function errorText(errors: Record<string, string>, code?: string) {
  return code ? (errors[code] ?? errors.generic) : undefined;
}
