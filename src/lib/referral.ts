/**
 * Shared fields and validation for the doctor referral form on /referring-dentists
 * (used by the browser, by the PDF filler and by /api/referral).
 * The fields mirror the paper slip in public/forms/referral-slip.pdf.
 */

export const PERIO_SERVICES = [
  { value: 'eval', label: 'Comprehensive Periodontal Evaluation' },
  { value: 'recession', label: 'Gingival Recession' },
  { value: 'crown', label: 'Crown Lengthening' },
  { value: 'frenectomy', label: 'Frenectomy / Gingivectomy' },
  { value: 'other', label: 'Other' },
] as const;

export const IMPLANT_SERVICES = [
  { value: 'implant', label: 'Dental Implant' },
  { value: 'fullarch', label: 'Full-Arch / All-on-X Reconstruction' },
  { value: 'sinus', label: 'Sinus Lift / Ridge Augmentation' },
  { value: 'periimplantitis', label: 'Peri-Implantitis Management' },
  { value: 'sedation', label: 'Sedation / Anxiety Management' },
] as const;

export const CROWN_TYPES = [
  { value: 'func', label: 'Functional' },
  { value: 'esth', label: 'Esthetic' },
] as const;

export const QUADRANTS = [
  { value: 'UR', label: 'Upper right (UR)' },
  { value: 'UL', label: 'Upper left (UL)' },
  { value: 'LL', label: 'Lower left (LL)' },
  { value: 'LR', label: 'Lower right (LR)' },
] as const;

export const XRAY_OPTIONS = [
  { value: 'emailed', label: 'Emailed' },
  { value: 'withPatient', label: 'Sent with patient' },
  { value: 'takeNew', label: 'Take new' },
] as const;

export const FOLLOW_UP = [
  { value: 'return', label: 'Return patient for restorative care' },
  { value: 'call', label: 'Call doctor prior to treatment' },
] as const;

export const UPPER_TEETH = Array.from({ length: 16 }, (_, i) => i + 1);
export const LOWER_TEETH = Array.from({ length: 16 }, (_, i) => 32 - i);

export const LIMITS = { name: 80, phone: 30, other: 80, tooth: 20, notes: 1000 } as const;

/** X-ray uploads: file types, count and total size (emails must stay under the provider's limit). */
export const UPLOADS = {
  accept: '.jpg,.jpeg,.png,.pdf,.heic,.heif,.webp,.tif,.tiff,.dcm',
  extensions: ['jpg', 'jpeg', 'png', 'pdf', 'heic', 'heif', 'webp', 'tif', 'tiff', 'dcm'],
  maxFiles: 10,
  maxTotalBytes: 20 * 1024 * 1024,
} as const;

export type ReferralPayload = {
  patientName: string;
  patientPhone: string;
  doctorName: string;
  doctorPhone: string;
  /** YYYY-MM-DD */
  date: string;
  services: string[];
  crownType: string[];
  otherText: string;
  implantTooth: string;
  teeth: number[];
  quadrants: string[];
  xrays: string[];
  notes: string;
  followUp: string[];
  /** Honeypot: real people never fill this in. */
  website: string;
};

export type ReferralErrors = Partial<Record<'patientName' | 'patientPhone' | 'doctorName' | 'doctorPhone' | 'date' | 'otherText' | 'implantTooth' | 'notes' | 'xrayFiles', string>>;

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const pick = <T extends readonly { value: string }[]>(list: T, values: string[]) =>
  list.filter((o) => values.includes(o.value)).map((o) => o.value);

/** Read the form (FormData from the browser or the Worker) into a clean payload. */
export function normalizeReferral(fd: FormData): ReferralPayload {
  const str = (k: string) => {
    const v = fd.get(k);
    return typeof v === 'string' ? v.replace(/\s+/g, ' ').trim() : '';
  };
  const all = (k: string) => fd.getAll(k).filter((v): v is string => typeof v === 'string');
  const notes = fd.get('notes');
  const teeth = [...new Set(all('teeth').map(Number))].filter((n) => Number.isInteger(n) && n >= 1 && n <= 32);
  return {
    patientName: str('patientName'),
    patientPhone: str('patientPhone'),
    doctorName: str('doctorName'),
    doctorPhone: str('doctorPhone'),
    date: str('date'),
    services: pick([...PERIO_SERVICES, ...IMPLANT_SERVICES], all('services')),
    crownType: pick(CROWN_TYPES, all('crownType')),
    otherText: str('otherText'),
    implantTooth: str('implantTooth'),
    teeth: [...UPPER_TEETH, ...LOWER_TEETH].filter((t) => teeth.includes(t)),
    quadrants: pick(QUADRANTS, all('quadrants')),
    xrays: pick(XRAY_OPTIONS, all('xrays')),
    notes: typeof notes === 'string' ? notes.replace(/\r\n?/g, '\n').trim() : '',
    followUp: pick(FOLLOW_UP, all('followUp')),
    website: str('website'),
  };
}

const badPhone = (p: string) => {
  const digits = p.replace(/\D/g, '');
  return p.length > LIMITS.phone || digits.length < 10 || digits.length > 15 || /[^\d\s()+.\-x]/i.test(p);
};

export function validateReferral(p: ReferralPayload): ReferralErrors {
  const e: ReferralErrors = {};
  if (!p.patientName) e.patientName = 'Please enter the patient’s name.';
  else if (p.patientName.length > LIMITS.name) e.patientName = `Please keep this under ${LIMITS.name} characters.`;

  if (!p.patientPhone) e.patientPhone = 'Please enter the patient’s phone number.';
  else if (badPhone(p.patientPhone)) e.patientPhone = 'Please enter a valid phone number, e.g. (623) 555-0123.';

  if (!p.doctorName) e.doctorName = 'Please enter the referring doctor’s name.';
  else if (p.doctorName.length > LIMITS.name) e.doctorName = `Please keep this under ${LIMITS.name} characters.`;

  if (!p.doctorPhone) e.doctorPhone = 'Please enter the doctor’s phone number.';
  else if (badPhone(p.doctorPhone)) e.doctorPhone = 'Please enter a valid phone number, e.g. (623) 555-0123.';

  if (!p.date) e.date = 'Please enter the date.';
  else if (!DATE_RE.test(p.date) || Number.isNaN(Date.parse(p.date))) e.date = 'Please enter a valid date.';

  if (p.otherText.length > LIMITS.other) e.otherText = `Please keep this under ${LIMITS.other} characters.`;
  if (p.implantTooth.length > LIMITS.tooth) e.implantTooth = `Please keep this under ${LIMITS.tooth} characters.`;
  if (p.notes.length > LIMITS.notes) e.notes = `Please keep notes under ${LIMITS.notes} characters.`;
  return e;
}

/** Check X-ray files (count, total size, type). Returns an error message or ''. */
export function checkUploads(files: { name: string; size: number }[]): string {
  if (files.length > UPLOADS.maxFiles) return `Please attach no more than ${UPLOADS.maxFiles} files.`;
  const total = files.reduce((s, f) => s + f.size, 0);
  if (total > UPLOADS.maxTotalBytes) return `The files add up to more than ${UPLOADS.maxTotalBytes / 1024 / 1024} MB. Please attach fewer or smaller files, or email the X-rays separately.`;
  const bad = files.find((f) => !(UPLOADS.extensions as readonly string[]).includes(f.name.split('.').pop()?.toLowerCase() ?? ''));
  if (bad) return `“${bad.name}” isn’t a supported file type. Please use JPG, PNG, PDF, HEIC, TIFF or DICOM.`;
  return '';
}

/** MM/DD/YYYY for the slip and the email. */
export const usDate = (iso: string) => (DATE_RE.test(iso) ? `${iso.slice(5, 7)}/${iso.slice(8, 10)}/${iso.slice(0, 4)}` : iso);

/** Every answer as labelled rows, in the slip's order (used for the email). */
export function referralRows(p: ReferralPayload): { section: string; rows: [string, string][] }[] {
  const label = (list: readonly { value: string; label: string }[], v: string) => list.find((o) => o.value === v)?.label ?? v;
  const services = [...PERIO_SERVICES, ...IMPLANT_SERVICES]
    .filter((s) => p.services.includes(s.value))
    .map((s) => {
      if (s.value === 'crown' && p.crownType.length) return `${s.label} (${p.crownType.map((c) => label(CROWN_TYPES, c)).join(', ')})`;
      if (s.value === 'other' && p.otherText) return `Other: ${p.otherText}`;
      if (s.value === 'implant' && p.implantTooth) return `${s.label} (tooth #${p.implantTooth})`;
      return s.label;
    });
  const none = '—';
  return [
    {
      section: 'Patient / doctor information',
      rows: [
        ['Patient name', p.patientName],
        ['Patient phone', p.patientPhone],
        ['Referring doctor', p.doctorName],
        ['Doctor phone', p.doctorPhone],
        ['Date', usDate(p.date)],
      ],
    },
    { section: 'Reason for referral', rows: [['Services requested', services.join('\n') || none]] },
    {
      section: 'Teeth involved & radiographs',
      rows: [
        ['Teeth', p.teeth.length ? p.teeth.map((t) => `#${t}`).join(', ') : none],
        ['Quadrants', p.quadrants.join(', ') || none],
        ['X-rays', p.xrays.map((x) => label(XRAY_OPTIONS, x)).join(', ') || none],
      ],
    },
    {
      section: 'Clinical notes / restorative plan',
      rows: [
        ['Notes', p.notes || none],
        ['Follow-up', p.followUp.map((f) => label(FOLLOW_UP, f)).join('\n') || none],
      ],
    },
  ];
}
