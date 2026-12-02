import type { profileRevisions } from '@/app/db/schema';
import { joinList } from './format';

type Revision = typeof profileRevisions.$inferSelect;

/** Field values for the profile editor (all strings, as in the form). */
export type ProfileFormValues = Record<
  | 'nameZh'
  | 'nameEn'
  | 'titleZh'
  | 'titleEn'
  | 'practiceAreasZh'
  | 'practiceAreasEn'
  | 'licenseNo'
  | 'publicEmail'
  | 'bioZh'
  | 'bioEn'
  | 'educationZh'
  | 'educationEn'
  | 'honorsZh'
  | 'honorsEn'
  | 'highlightsZh'
  | 'highlightsEn',
  string
>;

/** Pre-fills the editor from a saved version, or blank (with a suggested name). */
export function toFormValues(revision: Revision | null, suggestedName = ''): ProfileFormValues {
  const r = revision;
  return {
    nameZh: r?.nameZh ?? suggestedName,
    nameEn: r?.nameEn ?? '',
    titleZh: r?.titleZh ?? '',
    titleEn: r?.titleEn ?? '',
    practiceAreasZh: joinList(r?.practiceAreasZh ?? [], 'zh'),
    practiceAreasEn: joinList(r?.practiceAreasEn ?? [], 'en'),
    licenseNo: r?.licenseNo ?? '',
    publicEmail: r?.publicEmail ?? '',
    bioZh: r?.bioZh ?? '',
    bioEn: r?.bioEn ?? '',
    educationZh: r?.educationZh ?? '',
    educationEn: r?.educationEn ?? '',
    honorsZh: r?.honorsZh ?? '',
    honorsEn: r?.honorsEn ?? '',
    highlightsZh: r?.highlightsZh ?? '',
    highlightsEn: r?.highlightsEn ?? '',
  };
}
