/**
 * Global site settings: offices, phones, hours, email, social links and menus.
 * Edit here and the header, footer, contact page, office cards and SEO tags all update.
 */
export type Office = {
  id: 'surprise' | 'avondale';
  name: string;
  phone: string;
  phoneHref: string;
  street: string;
  suite: string;
  city: string;
  region: string;
  postalCode: string;
  /** Google Maps directions link (from the current site) */
  mapUrl: string;
  /** This office's own page */
  page: string;
  geo: { lat: number; lng: number };
};

export const site = {
  name: 'West Valley Periodontics',
  url: 'https://www.westvalleyperio.com',
  /** Shown under the logo in the footer */
  tagline: 'Periodontists serving Surprise, Avondale and the West Valley since 2002',
  foundingYear: 2002,
  /** Languages spoken by the team */
  languages: ['English', 'Spanish', 'Gujarati'],
  defaultDescription:
    'Periodontists in Surprise and Avondale, Arizona. Gum disease treatment, deep cleaning, LANAP laser gum surgery, gum grafting and dental implants since 2002. No referral needed.',

  /**
   * "Medically reviewed by" line on treatment and symptom pages.
   * Set `approved: true` only once Dr. Bohra / Dr. Chen have actually read the medical pages;
   * until then the pages show "Last updated" only (never claim a review that hasn't happened).
   * `lastUpdated` is YYYY-MM: change it whenever the medical pages are materially edited.
   */
  medicalReview: {
    approved: false,
    defaultReviewer: 'aziz-bohra',
    lastUpdated: '2026-12',
  },

  /**
   * Practice email. Leave empty ('') to hide it everywhere.
   */
  email: 'wvpfrontoffice@gmail.com',

  offices: [
    {
      id: 'surprise',
      name: 'Surprise',
      phone: '(623) 556-1294',
      phoneHref: 'tel:+16235561294',
      street: '18731 N Reems Rd',
      suite: 'Suite F-620',
      city: 'Surprise',
      region: 'AZ',
      postalCode: '85374',
      mapUrl: 'https://www.google.com/maps/dir/?api=1&destination=West+Valley+Periodontics,+18731+N+Reems+Rd+F-620,+Surprise,+AZ+85374',
      page: '/surprise-az-periodontist',
      geo: { lat: 33.6537243, lng: -112.3747167 },
    },
    {
      id: 'avondale',
      name: 'Avondale',
      phone: '(623) 935-0004',
      phoneHref: 'tel:+16239350004',
      street: '13065 W McDowell Rd',
      suite: 'Suite A101',
      city: 'Avondale',
      region: 'AZ',
      postalCode: '85392',
      mapUrl: 'https://www.google.com/maps/dir/?api=1&destination=13065+W+McDowell+Rd+A101,+Avondale,+AZ+85392',
      page: '/avondale-az-periodontist',
      geo: { lat: 33.4635379, lng: -112.3377095 },
    },
  ] satisfies Office[],

  /** Office hours, as listed on the current site. */
  hours: [
    { days: 'Monday – Friday', short: 'Mon – Fri', time: '8 AM – 4 PM' },
    { days: 'Saturday – Sunday', short: 'Sat – Sun', time: 'Closed' },
  ],

  social: [
    { label: 'Instagram', icon: 'instagram', href: 'https://www.instagram.com/smilesbywvp/' },
    { label: 'Facebook', icon: 'facebook', href: 'https://www.facebook.com/WestValleyPeriodontics' },
  ],

  /** Google reviews link from the current site */
  reviewsUrl: 'https://maps.app.goo.gl/1EoaKHmd1jC624617',

  /** Secure online patient forms (current provider) */
  onlineFormsUrl: 'https://forms.mydentistlink.com/fab6417f-9e7e-4a9f-b90d-9f1233f0f12c',
  paperwork: [
    { label: 'New patient paperwork (English)', href: '/forms/new-patient-paperwork-english.pdf' },
    { label: 'New patient paperwork (Spanish)', href: '/forms/new-patient-paperwork-spanish.pdf' },
  ],
} as const;

export type NavChild = { label: string; href: string; description?: string };
export type NavItem = { label: string; href: string; children?: NavChild[] };

/** Service pages, in menu order. Each one has a content file in src/content/services/. */
export const serviceLinks: NavChild[] = [
  { label: 'Gum Disease', href: '/gum-disease' },
  { label: 'Scaling and Root Planing', href: '/scaling-and-root-planing' },
  { label: 'LANAP Laser Gum Surgery', href: '/laser-gum-surgery' },
  { label: 'Painless Gum Surgery', href: '/painless-gum-surgery' },
  { label: 'Periodontal Maintenance', href: '/periodontal-maintenance' },
  { label: 'PerioView Dental Endoscope', href: '/perioview-dental-endoscope' },
  { label: 'Dental Implants', href: '/dental-implants' },
  { label: 'All-on-X Dental Implants', href: '/all-on-four-implant-surgery' },
  { label: 'Gum Grafting', href: '/tissue-grafting' },
  { label: 'Extractions & Bone Grafting', href: '/extraction-and-bone-grafting' },
  { label: 'Ridge Augmentation', href: '/ridge-augmentation' },
  { label: 'Sinus Augmentation', href: '/sinus-augmentation' },
  { label: 'Night Guards', href: '/night-guards' },
];

/** Symptom pages (src/content/articles/, kind "symptom") */
export const symptomLinks: NavChild[] = [
  { label: 'Bleeding gums', href: '/bleeding-gums' },
  { label: 'Receding gums', href: '/receding-gums' },
  { label: 'Loose teeth', href: '/loose-teeth' },
  { label: 'Bad breath', href: '/bad-breath' },
  { label: 'Gum pain & swelling', href: '/gum-pain-and-swelling' },
];

export const locationLinks: NavChild[] = [
  { label: 'Surprise office', href: '/surprise-az-periodontist' },
  { label: 'Avondale office', href: '/avondale-az-periodontist' },
];

export const nav: NavItem[] = [
  { label: 'Services', href: '/services', children: [{ label: 'All Services', href: '/services' }, ...serviceLinks] },
  {
    label: 'Symptoms',
    href: '/what-is-a-periodontist',
    children: [...symptomLinks, { label: 'Do I need a periodontist?', href: '/what-is-a-periodontist' }],
  },
  {
    label: 'About',
    href: '/about-us',
    children: [
      { label: 'About Us', href: '/about-us' },
      { label: 'Our Team', href: '/team' },
      { label: 'Patient Reviews', href: '/about-us#reviews' },
    ],
  },
  {
    label: 'Patients',
    href: '/patient-information',
    children: [
      { label: 'Patient Information', href: '/patient-information' },
      { label: 'Patient Forms', href: '/patient-information#forms' },
      { label: 'Scheduling', href: '/scheduling' },
    ],
  },
  { label: 'Referring Dentists', href: '/referring-dentists' },
  { label: 'Contact', href: '/contact-us' },
];
