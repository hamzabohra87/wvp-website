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
  geo: { lat: number; lng: number };
};

export const site = {
  name: 'West Valley Periodontics',
  url: 'https://www.westvalleyperio.com',
  tagline: 'Your Ultimate Team for Modern Periodontics',
  defaultDescription:
    'Periodontists in Surprise and Avondale, Arizona. Gum disease treatment, laser and painless gum surgery, dental implants, All-On-Four and tissue grafting.',

  /**
   * Practice email. Leave empty ('') to hide it everywhere.
   * TODO: the old site's hello@westvalleyperiodontics.com is wrong; the correct address is still to come.
   */
  email: '',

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
      geo: { lat: 33.4635379, lng: -112.3377095 },
    },
  ] satisfies Office[],

  /** Office hours, as listed on the current site. */
  hours: [
    { days: 'Monday – Thursday', short: 'Mon – Thu', time: '8 AM – 4 PM' },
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
  { label: 'Laser Gum Surgery', href: '/laser-gum-surgery' },
  { label: 'Painless Gum Surgery', href: '/painless-gum-surgery' },
  { label: 'PerioView Dental Endoscope', href: '/perioview-dental-endoscope' },
  { label: 'Dental Implants', href: '/dental-implants' },
  { label: 'All-On-Four Implant Surgery', href: '/all-on-four-implant-surgery' },
  { label: 'Tissue Grafting', href: '/tissue-grafting' },
];

export const nav: NavItem[] = [
  { label: 'Services', href: '/services', children: [{ label: 'All Services', href: '/services' }, ...serviceLinks] },
  {
    label: 'About',
    href: '/about-us',
    children: [
      { label: 'About Us', href: '/about-us' },
      { label: 'Our Team', href: '/team' },
    ],
  },
  {
    label: 'Patients',
    href: '/patient-information',
    children: [
      { label: 'Patient Information', href: '/patient-information' },
      { label: 'Insurance & Financing', href: '/insurance' },
      { label: 'Scheduling', href: '/scheduling' },
    ],
  },
  { label: 'Contact', href: '/contact-us' },
];
