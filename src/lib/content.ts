import { getCollection, getEntry, type CollectionEntry } from 'astro:content';

export type Page = CollectionEntry<'pages'>['data'];
export type Section = Page['sections'][string];

export async function getPage(id: string): Promise<Page> {
  const entry = await getEntry('pages', id);
  if (!entry) throw new Error(`Missing page content: src/content/pages/${id}.json`);
  return entry.data;
}

/** Returns a section and fails the build loudly if it is missing from the JSON. */
export function section(page: Page, key: string): Section {
  const s = page.sections[key];
  if (!s) throw new Error(`Missing section "${key}" in page content`);
  return s;
}

export async function getServices() {
  return (await getCollection('services')).sort((a, b) => a.data.order - b.data.order);
}

export async function getDoctors() {
  return (await getCollection('doctors')).sort((a, b) => a.data.order - b.data.order);
}

export async function getTestimonials() {
  return (await getCollection('testimonials')).map((t) => t.data).sort((a, b) => a.order - b.order);
}

export async function getStats() {
  return (await getCollection('stats')).map((t) => t.data).sort((a, b) => a.order - b.order);
}

export async function getLogos(group: 'association' | 'insurance') {
  return (await getCollection('logos')).map((l) => l.data).filter((l) => l.group === group);
}
