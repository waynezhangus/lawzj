'use client';

import { useId, useState, type ChangeEvent } from 'react';
import type { Dictionary } from '@/app/dictionaries/dictionaries';
import type { FormState } from '@/app/lib/form-state';
import type { ProfileFormValues } from '@/app/lib/profile-form-values';
import { errorText, FormAlert, TextArea, TextInput } from '@/app/ui/forms/fields';
import {
  dangerButton,
  errorClass,
  hintClass,
  inputClass,
  labelClass,
  primaryButton,
  secondaryButton,
} from '@/app/ui/forms/styles';
import { useFormAction } from '@/app/ui/forms/useFormAction';

/** Must match MAX_UPLOAD_BYTES in app/lib/photos.ts. */
const MAX_UPLOAD_BYTES = 7 * 1024 * 1024;

export type AdminSettingsValues = {
  slug: string;
  sortOrder: number;
  isListed: boolean;
  ownerUserId: number | null;
};

interface ProfileFormProps {
  lang: string;
  action: (state: FormState, form: FormData) => Promise<FormState>;
  /** lawyer: submit for review. admin: save and publish (approve if pending). */
  mode: 'lawyer' | 'admin';
  labels: Dictionary['profileForm'];
  errors: Dictionary['formErrors'];
  initial: ProfileFormValues;
  photoUrl: string | null;
  notice?: string;
  /** Admin editor only. */
  lawyerId?: number;
  hasPending?: boolean;
  settings?: AdminSettingsValues;
  owners?: { id: number; label: string }[];
}

const sectionTitle = 'heading text-xl text-brand-950';
const LONG_FIELDS = ['bio', 'education', 'honors', 'highlights'] as const;

export default function ProfileForm({
  lang,
  action,
  mode,
  labels,
  errors,
  initial,
  photoUrl,
  notice,
  lawyerId,
  hasPending = false,
  settings,
  owners = [],
}: ProfileFormProps) {
  const { state, pending, onSubmit } = useFormAction(action);
  const fe = (name: string) => errorText(errors, state.fieldErrors?.[name]);
  const hasFieldErrors = Object.keys(state.fieldErrors ?? {}).length > 0;

  return (
    <form onSubmit={onSubmit} className="space-y-6" noValidate>
      <input type="hidden" name="lang" value={lang} />
      {lawyerId && <input type="hidden" name="lawyerId" value={lawyerId} />}

      {notice && (
        <p className="rounded-2xl border border-brand-100 bg-white px-5 py-4 text-sm leading-6 text-brand-800">
          {notice}
        </p>
      )}
      {state.error && <FormAlert tone="error">{errorText(errors, state.error)!}</FormAlert>}

      {/* Basics */}
      <section className="rounded-3xl border border-brand-100 bg-white p-6 sm:p-8">
        <h2 className={sectionTitle}>{labels.basics}</h2>
        <div className="mt-6 grid gap-8 lg:grid-cols-[13rem_1fr]">
          <PhotoPicker
            initialUrl={photoUrl}
            labels={labels}
            error={fe('photo')}
            tooBig={errors.photoSize}
          />
          <div className="grid content-start gap-5 sm:grid-cols-2">
            <TextInput
              label={labels.nameZh}
              name="nameZh"
              lang="zh-CN"
              defaultValue={initial.nameZh}
              maxLength={50}
              required
              error={fe('nameZh')}
            />
            <TextInput
              label={labels.nameEn}
              name="nameEn"
              defaultValue={initial.nameEn}
              maxLength={100}
              required
              lang="en"
              hint={labels.nameEnHint}
              error={fe('nameEn')}
            />
            <TextInput
              label={labels.titleZh}
              name="titleZh"
              lang="zh-CN"
              defaultValue={initial.titleZh}
              maxLength={100}
              required
              error={fe('titleZh')}
            />
            <TextInput
              label={labels.titleEn}
              name="titleEn"
              defaultValue={initial.titleEn}
              maxLength={100}
              lang="en"
              error={fe('titleEn')}
            />
            <TextArea
              label={labels.practiceAreasZh}
              name="practiceAreasZh"
              lang="zh-CN"
              defaultValue={initial.practiceAreasZh}
              rows={2}
              hint={labels.practiceAreasHint}
              error={fe('practiceAreasZh')}
            />
            <TextArea
              label={labels.practiceAreasEn}
              name="practiceAreasEn"
              defaultValue={initial.practiceAreasEn}
              rows={2}
              lang="en"
              hint={labels.practiceAreasHint}
              error={fe('practiceAreasEn')}
            />
            <TextInput
              label={labels.licenseNo}
              name="licenseNo"
              defaultValue={initial.licenseNo}
              inputMode="numeric"
              maxLength={40}
              hint={labels.licenseNoHint}
              error={fe('licenseNo')}
            />
            <TextInput
              label={labels.publicEmail}
              name="publicEmail"
              type="email"
              defaultValue={initial.publicEmail}
              maxLength={254}
              error={fe('publicEmail')}
            />
          </div>
        </div>
      </section>

      {/* Long text, Chinese and English side by side */}
      <section className="rounded-3xl border border-brand-100 bg-white p-6 sm:p-8">
        <h2 className={sectionTitle}>{labels.details}</h2>
        <p className={hintClass}>{labels.detailsHint}</p>
        <div className="mt-6 space-y-8">
          {LONG_FIELDS.map(field => (
            <fieldset key={field}>
              <legend className="text-sm font-semibold text-brand-950">{labels[field]}</legend>
              <div className="mt-1 grid gap-4 lg:grid-cols-2">
                <TextArea
                  label={labels.chinese}
                  name={`${field}Zh`}
                  lang="zh-CN"
                  defaultValue={initial[`${field}Zh`]}
                  rows={5}
                  maxLength={5000}
                  error={fe(`${field}Zh`)}
                />
                <TextArea
                  label={labels.english}
                  name={`${field}En`}
                  defaultValue={initial[`${field}En`]}
                  rows={5}
                  maxLength={5000}
                  lang="en"
                  error={fe(`${field}En`)}
                />
              </div>
            </fieldset>
          ))}
        </div>
      </section>

      {mode === 'admin' && settings && (
        <AdminSettings labels={labels} settings={settings} owners={owners} fe={fe} />
      )}

      {mode === 'admin' && hasPending && (
        <section className="rounded-3xl border border-amber-200 bg-amber-50/60 p-6 sm:p-8">
          <TextArea label={labels.rejectNote} name="reviewNote" rows={2} maxLength={1000} />
          <button
            type="submit"
            name="intent"
            value="reject"
            disabled={pending}
            className={`${dangerButton} mt-4`}
          >
            {labels.reject}
          </button>
        </section>
      )}

      {/* Sticky so the button stays in reach on this long form. */}
      <div className="sticky bottom-0 z-10 -mx-2 flex flex-wrap items-center gap-4 rounded-t-3xl border-t border-brand-100 bg-brand-50/90 px-2 py-4 backdrop-blur">
        <button
          type="submit"
          name="intent"
          value="publish"
          disabled={pending}
          className={primaryButton}
        >
          {mode === 'lawyer' ? labels.submit : hasPending ? labels.approve : labels.publish}
        </button>
        {hasFieldErrors && (
          <p role="alert" className="text-sm font-medium text-red-600">
            {errors.generic}
          </p>
        )}
      </div>
    </form>
  );
}

function PhotoPicker({
  initialUrl,
  labels,
  error,
  tooBig,
}: {
  initialUrl: string | null;
  labels: Dictionary['profileForm'];
  error?: string;
  tooBig: string;
}) {
  const id = useId();
  const [preview, setPreview] = useState(initialUrl);
  const [localError, setLocalError] = useState<string>();

  const onChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (preview?.startsWith('blob:')) URL.revokeObjectURL(preview);
    if (!file) {
      setPreview(initialUrl);
      setLocalError(undefined);
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      event.target.value = '';
      setPreview(initialUrl);
      setLocalError(tooBig);
      return;
    }
    setLocalError(undefined);
    setPreview(URL.createObjectURL(file));
  };

  const shownError = localError ?? error;
  return (
    <div>
      <p className={labelClass}>{labels.photo}</p>
      <label
        htmlFor={id}
        className="group mt-2 block aspect-4/5 w-full max-w-52 cursor-pointer overflow-hidden rounded-2xl border border-dashed border-brand-200 bg-brand-50 transition hover:border-brand-400"
      >
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element -- local blob preview
          <img src={preview} alt="" className="size-full object-cover" />
        ) : (
          <span className="grid size-full place-items-center px-4 text-center text-sm text-brand-500">
            {labels.choosePhoto}
          </span>
        )}
      </label>
      <input
        id={id}
        type="file"
        name="photo"
        accept="image/jpeg,image/png,image/webp"
        onChange={onChange}
        aria-invalid={shownError ? true : undefined}
        className="mt-3 block w-full max-w-52 text-xs text-slate-600 file:mr-3 file:rounded-full file:border-0 file:bg-brand-100 file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-brand-900 hover:file:bg-brand-200"
      />
      {shownError ? (
        <p className={errorClass}>{shownError}</p>
      ) : (
        <p className={`${hintClass} max-w-52`}>{labels.photoHint}</p>
      )}
    </div>
  );
}

function AdminSettings({
  labels,
  settings,
  owners,
  fe,
}: {
  labels: Dictionary['profileForm'];
  settings: AdminSettingsValues;
  owners: { id: number; label: string }[];
  fe: (name: string) => string | undefined;
}) {
  const ownerId = useId();
  return (
    <section className="rounded-3xl border border-brand-100 bg-white p-6 sm:p-8">
      <h2 className={sectionTitle}>{labels.settings}</h2>
      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <TextInput
          label={labels.slug}
          name="slug"
          defaultValue={settings.slug}
          maxLength={80}
          spellCheck={false}
          autoCapitalize="none"
          hint={labels.slugHint}
          error={fe('slug')}
        />
        <TextInput
          label={labels.sortOrder}
          name="sortOrder"
          type="number"
          step={1}
          defaultValue={settings.sortOrder}
          hint={labels.sortOrderHint}
          error={fe('sortOrder')}
        />
        <div>
          <label htmlFor={ownerId} className={labelClass}>
            {labels.owner}
          </label>
          <select
            id={ownerId}
            name="ownerUserId"
            defaultValue={settings.ownerUserId ?? ''}
            aria-invalid={fe('ownerUserId') ? true : undefined}
            className={`mt-2 ${inputClass}`}
          >
            <option value="">{labels.noOwner}</option>
            {owners.map(owner => (
              <option key={owner.id} value={owner.id}>
                {owner.label}
              </option>
            ))}
          </select>
          {fe('ownerUserId') ? (
            <p className={errorClass}>{fe('ownerUserId')}</p>
          ) : (
            <p className={hintClass}>{labels.ownerHint}</p>
          )}
        </div>
        <label className="flex cursor-pointer items-center gap-3 self-center text-sm font-medium text-brand-950">
          <input
            type="checkbox"
            name="isListed"
            defaultChecked={settings.isListed}
            className="size-4 rounded border-brand-300 accent-brand-800"
          />
          {labels.isListed}
        </label>
      </div>
    </section>
  );
}

/** Separate from the editor (forms can't be nested). Asks before deleting. */
export function DeleteProfileForm({
  lang,
  lawyerId,
  action,
  labels,
}: {
  lang: string;
  lawyerId: number;
  action: (form: FormData) => Promise<void>;
  labels: Dictionary['profileForm'];
}) {
  return (
    <form
      action={action}
      onSubmit={event => {
        if (!window.confirm(labels.deleteConfirm)) event.preventDefault();
      }}
    >
      <input type="hidden" name="lang" value={lang} />
      <input type="hidden" name="lawyerId" value={lawyerId} />
      <button type="submit" className={secondaryButton}>
        {labels.delete}
      </button>
    </form>
  );
}
