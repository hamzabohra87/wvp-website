/**
 * schema.org structured data (JSON-LD), built from the same data as the visible page so they never disagree.
 * Base.astro puts orgSchema() on every page; pages add their own nodes (MedicalWebPage, BreadcrumbList, Person).
 * Validate changes with Google's Rich Results Test and validator.schema.org.
 */
import { site, serviceLinks, type Office } from '../data/site';

export const abs = (path: string) => new URL(path, site.url).href.replace(/\/$/, path === '/' ? '/' : '');

export const ids = {
  org: abs('/') + '#org',
  location: (o: Office) => abs(o.page) + '#location',
  person: (doctorId: string) => abs(`/team/dr-${doctorId}`) + '#person',
  webpage: (path: string) => abs(path) + '#webpage',
};

/** The two doctors, by content id (src/content/doctors.json) */
const doctorIds = ['aziz-bohra', 'clark-chen'];

function location(o: Office) {
  return {
    '@type': 'Dentist',
    '@id': ids.location(o),
    name: `${site.name} – ${o.name}`,
    url: abs(o.page),
    parentOrganization: { '@id': ids.org },
    medicalSpecialty: 'Periodontic',
    image: abs('/og-default.jpg'),
    telephone: o.phoneHref.replace('tel:', ''),
    ...(site.email ? { email: site.email } : {}),
    address: {
      '@type': 'PostalAddress',
      streetAddress: `${o.street}, ${o.suite}`,
      addressLocality: o.city,
      addressRegion: o.region,
      postalCode: o.postalCode,
      addressCountry: 'US',
    },
    geo: { '@type': 'GeoCoordinates', latitude: o.geo.lat, longitude: o.geo.lng },
    hasMap: o.mapUrl,
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        opens: '08:00',
        closes: '16:00',
      },
    ],
    isAcceptingNewPatients: true,
    availableLanguage: site.languages.map((name) => ({ '@type': 'Language', name })),
    paymentAccepted: 'Dental insurance, CareCredit, Lending Club',
    currenciesAccepted: 'USD',
    employee: doctorIds.map((d) => ({ '@id': ids.person(d) })),
    availableService: serviceLinks.map((s) => ({ '@type': 'MedicalProcedure', name: s.label, url: abs(s.href) })),
  };
}

export function orgSchema() {
  return [
    {
      '@type': 'MedicalOrganization',
      '@id': ids.org,
      name: site.name,
      url: abs('/'),
      logo: abs('/favicon-512.png'),
      description: site.defaultDescription,
      medicalSpecialty: 'Periodontic',
      foundingDate: String(site.foundingYear),
      founder: { '@id': ids.person('aziz-bohra') },
      knowsLanguage: site.languages,
      ...(site.email ? { email: site.email } : {}),
      telephone: site.offices[0].phoneHref.replace('tel:', ''),
      sameAs: site.social.map((s) => s.href),
      department: site.offices.map((o) => ({ '@id': ids.location(o) })),
      employee: doctorIds.map((d) => ({ '@id': ids.person(d) })),
    },
    ...site.offices.map(location),
  ];
}

/** BreadcrumbList from [{name, path}] (Home is added automatically) */
export function breadcrumbs(items: { name: string; path?: string }[]) {
  const all = [{ name: 'Home', path: '/' }, ...items];
  return {
    '@type': 'BreadcrumbList',
    itemListElement: all.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      ...(c.path ? { item: abs(c.path) } : {}),
    })),
  };
}

/** MedicalWebPage for a treatment or symptom page */
export function medicalWebPage(opts: {
  path: string;
  name: string;
  description: string;
  lastReviewed?: string;
  reviewer?: string | null;
  about?: { type: string; name: string; alternateName?: string[] };
  image?: string;
}) {
  return {
    '@type': 'MedicalWebPage',
    '@id': ids.webpage(opts.path),
    url: abs(opts.path),
    name: opts.name,
    description: opts.description,
    inLanguage: 'en-US',
    publisher: { '@id': ids.org },
    // Machine-readable byline (not shown on the page): written by the practice, last updated.
    author: { '@id': ids.org },
    ...(opts.lastReviewed ? { dateModified: opts.lastReviewed } : {}),
    ...(opts.image ? { primaryImageOfPage: abs(opts.image) } : {}),
    // "lastReviewed" only once a doctor has actually reviewed the page.
    ...(opts.lastReviewed && opts.reviewer ? { lastReviewed: opts.lastReviewed } : {}),
    ...(opts.reviewer ? { reviewedBy: { '@id': ids.person(opts.reviewer) } } : {}),
    ...(opts.about
      ? {
          about: {
            '@type': opts.about.type,
            name: opts.about.name,
            ...(opts.about.alternateName?.length ? { alternateName: opts.about.alternateName } : {}),
          },
        }
      : {}),
  };
}
