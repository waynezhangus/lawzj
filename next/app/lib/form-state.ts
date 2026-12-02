/**
 * What a Server Action returns to its form. Errors are codes, not sentences:
 * the form looks them up in the dictionary so they appear in the page language.
 */
export type FormState = {
  /** Error for the whole form, e.g. "invalidCredentials". */
  error?: string;
  /** Error per field name, e.g. { email: "emailTaken" }. */
  fieldErrors?: Record<string, string>;
  /** Success message code, e.g. "passwordChanged". */
  message?: string;
  /** Shown once to the admin after a password reset. */
  tempPassword?: string;
};

export const initialFormState: FormState = {};
