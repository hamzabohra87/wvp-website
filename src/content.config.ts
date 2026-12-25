/**
 * Content collections. All editable copy lives in src/content/:
 *   pages/*.json       – per-page copy (SEO, hero, sections, FAQs)
 *   services/*.json    – one file per service page (URL = file name)
 *   doctors.json       – the periodontists shown on Team / Home
 *   testimonials.json  – patient reviews
 *   stats.json         – animated numbers
 *   logos.json         – professional association + insurance logos
 */
import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';

const link = z.object({ label: z.string(), href: z.string() });
const faq = z.object({ q: z.string(), a: z.string() });
const seo = z.object({
  title: z.string().max(70),
  description: z.string().min(50).max(170),
});

/** A flexible but validated content block. Each page template decides which fields it renders. */
const section = z.object({
  kicker: z.string().optional(),
  title: z.string().optional(),
  lead: z.string().optional(),
  body: z.array(z.string()).default([]),
  bullets: z.array(z.string()).default([]),
  items: z.array(z.object({ title: z.string(), body: z.string().optional() })).default([]),
  faqs: z.array(faq).default([]),
  image: z.string().optional(),
  video: z.string().optional(),
  cta: link.optional(),
});

const pages = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/pages' }),
  schema: z.object({
    seo,
    hero: z.object({
      kicker: z.string().optional(),
      title: z.string(),
      lead: z.string().optional(),
      image: z.string(),
    }),
    sections: z.record(z.string(), section).default({}),
  }),
});

const services = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/services' }),
  schema: z.object({
    order: z.number(),
    /** Name used in menus, cards and the page title */
    name: z.string(),
    /** One-sentence summary for the services list */
    summary: z.string(),
    seo,
    hero: z.object({ title: z.string(), lead: z.string(), image: z.string() }),
    detail: z.object({ title: z.string(), body: z.array(z.string()), image: z.string() }),
    highlights: z.array(z.string()).default([]),
    faqs: z.array(faq).default([]),
  }),
});

const doctors = defineCollection({
  loader: file('./src/content/doctors.json'),
  schema: z.object({
    order: z.number(),
    name: z.string(),
    credentials: z.string(),
    role: z.string(),
    image: z.string(),
    bio: z.array(z.string()),
  }),
});

const testimonials = defineCollection({
  loader: file('./src/content/testimonials.json'),
  schema: z.object({
    order: z.number(),
    quote: z.array(z.string()),
    name: z.string(),
    source: z.string().optional(),
  }),
});

const stats = defineCollection({
  loader: file('./src/content/stats.json'),
  schema: z.object({
    order: z.number(),
    /** Display value; every number inside it is animated, e.g. "24+". */
    value: z.string(),
    label: z.string(),
  }),
});

const logos = defineCollection({
  loader: file('./src/content/logos.json'),
  schema: z.object({
    group: z.enum(['association', 'insurance']),
    name: z.string(),
    src: z.string(),
    width: z.number(),
    height: z.number(),
    href: z.string().optional(),
  }),
});

export const collections = { pages, services, doctors, testimonials, stats, logos };
