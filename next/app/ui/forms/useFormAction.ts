'use client';

import { startTransition, useActionState, type FormEvent } from 'react';
import { initialFormState, type FormState } from '@/app/lib/form-state';

type Action = (state: FormState, form: FormData) => Promise<FormState>;

/**
 * useActionState for a form, submitted from onSubmit rather than
 * <form action>. React resets a <form action> after every submit, which
 * would wipe a long profile (and the chosen photo) whenever the server sends
 * back a validation error. The clicked button's name/value is included, so
 * one form can have "approve" and "reject" buttons.
 */
export function useFormAction(action: Action) {
  const [state, dispatch, pending] = useActionState(action, initialFormState);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    const data = new FormData(event.currentTarget, submitter);
    startTransition(() => dispatch(data));
  };

  return { state, pending, onSubmit };
}
