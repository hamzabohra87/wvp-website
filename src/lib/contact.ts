/**
 * Shared validation for the appointment request form (used by the browser and by /api/contact).
 * Fields match the current site's form: first name, last name, email, phone (optional),
 * preferred date and preferred office.
 */
export const LOCATION_OPTIONS = ['Surprise', 'Avondale'] as const;

export type ContactPayload = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  date: string;
  location: string;
  /** Honeypot: real people never fill this in. */
  website?: string;
};

export type FieldErrors = Partial<Record<keyof ContactPayload, string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export const LIMITS = { name: 60, email: 254, phone: 30 } as const;

export function normalize(input: Record<string, unknown>): ContactPayload {
  const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
  return {
    firstName: str(input.firstName),
    lastName: str(input.lastName),
    email: str(input.email).toLowerCase(),
    phone: str(input.phone),
    date: str(input.date),
    location: str(input.location),
    website: str(input.website),
  };
}

/** Today's date in Arizona (no daylight saving: UTC−7), as YYYY-MM-DD. */
export function todayInArizona(now = new Date()): string {
  return new Date(now.getTime() - 7 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

export function validate(p: ContactPayload, today = todayInArizona()): FieldErrors {
  const errors: FieldErrors = {};
  if (!p.firstName) errors.firstName = 'Please enter your first name.';
  else if (p.firstName.length > LIMITS.name) errors.firstName = `Please keep this under ${LIMITS.name} characters.`;

  if (!p.lastName) errors.lastName = 'Please enter your last name.';
  else if (p.lastName.length > LIMITS.name) errors.lastName = `Please keep this under ${LIMITS.name} characters.`;

  if (!p.email) errors.email = 'Please enter your email address.';
  else if (p.email.length > LIMITS.email || !EMAIL_RE.test(p.email)) errors.email = 'Please enter a valid email address.';

  if (p.phone) {
    const digits = p.phone.replace(/\D/g, '');
    if (p.phone.length > LIMITS.phone || digits.length < 10 || digits.length > 15 || /[^\d\s()+.\-]/.test(p.phone))
      errors.phone = 'Please enter a valid phone number, e.g. (623) 555-0123.';
  }

  if (!p.date) errors.date = 'Please choose a preferred date.';
  else if (!DATE_RE.test(p.date) || Number.isNaN(Date.parse(p.date))) errors.date = 'Please choose a valid date.';
  else if (p.date < today) errors.date = 'Please choose today or a future date.';

  if (!p.location) errors.location = 'Please choose an office.';
  else if (!(LOCATION_OPTIONS as readonly string[]).includes(p.location)) errors.location = 'Please choose an office from the list.';

  return errors;
}
