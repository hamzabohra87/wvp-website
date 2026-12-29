/**
 * Content collections. All editable copy lives in src/content/:
 *   pages/*.json       – per-page copy (SEO, hero, sections, FAQs)
 *   services/*.json    – one file per service page (URL = file name)
 *   doctors.json       – the periodontists shown on Team / Home
 *   testimonials.json  – patient reviews
 *   stats.json         – animated numbers
 *   logos.json         – insurance logos
 *   articles/*.json    – symptom pages, location pages and guides (URL = file name; see `kind`)
 *
 * Text in `body`, `bullets`, block cells and FAQ answers may contain simple HTML links (<a href="/gum-disease">…</a>).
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

/** A content block rendered as an H2 section: paragraphs, bullet list, numbered steps and/or a comparison table. */
const block = z.object({
  /** Optional anchor id, e.g. "costs" → /dental-implants#costs */
  id: z.string().optional(),
  kicker: z.string().optional(),
  title: z.string(),
  body: z.array(z.string()).default([]),
  bullets: z.array(z.string()).default([]),
  steps: z.array(z.object({ title: z.string(), body: z.string() })).default([]),
  table: z
    .object({
      caption: z.string(),
      head: z.array(z.string()),
      rows: z.array(z.array(z.string())),
    })
    .optional(),
  /** "alert" = highlighted box, used for "When it's an emergency" */
  tone: z.enum(['default', 'alert']).default('default'),
});

/** Medical schema for a treatment or symptom page. */
const medical = z.object({
  type: z.enum(['MedicalProcedure', 'SurgicalProcedure', 'TherapeuticProcedure', 'DiagnosticProcedure', 'MedicalSignOrSymptom', 'MedicalCondition']),
  name: z.string(),
  alternateName: z.array(z.string()).default([]),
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
    /** Group on the Services page */
    category: z.enum(['Treating gum disease', 'Diagnosis', 'Replacing teeth', 'Restoring the gumline', 'Bone grafting', 'Protecting your teeth']),
    /** hero.title + " in Surprise & Avondale, AZ" is the page's H1. hero.lead is the answer-first opening paragraph. */
    hero: z.object({ title: z.string(), lead: z.string(), image: z.string() }),
    detail: z.object({ title: z.string(), body: z.array(z.string()), image: z.string() }),
    highlights: z.array(z.string()).default([]),
    /** Extra H2 sections after the main text (process, comparisons, costs…) */
    blocks: z.array(block).default([]),
    /** Symptom pages (articles ids) shown in "Related symptoms" */
    relatedSymptoms: z.array(z.string()).default([]),
    /** Related service ids (2+) linked at the bottom of the main text */
    relatedServices: z.array(z.string()).default([]),
    /** Doctor id shown in "Medically reviewed by" (defaults to site.medicalReview.defaultReviewer) */
    reviewer: z.string().optional(),
    medical,
    faqs: z.array(faq).default([]),
  }),
});

const articles = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/articles' }),
  schema: z.object({
    kind: z.enum(['symptom', 'location', 'guide']),
    /** Order in menus/lists within its kind */
    order: z.number(),
    /** Short name for menus and links, e.g. "Bleeding gums" */
    name: z.string(),
    /** One sentence for link lists */
    summary: z.string(),
    seo,
    /** title = the H1 (plain text, may contain <em>); lead = answer-first opening paragraph */
    hero: z.object({ kicker: z.string().optional(), title: z.string(), lead: z.string(), image: z.string() }),
    /** Location pages only: office id from src/data/site.ts */
    office: z.enum(['surprise', 'avondale']).optional(),
    blocks: z.array(block).default([]),
    /** Service ids this page sends people to ("How we treat it" cards) */
    services: z.array(z.string()).default([]),
    reviewer: z.string().optional(),
    medical: medical.optional(),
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
    /** Factual one-paragraph introduction (first thing on the doctor's page) */
    intro: z.string(),
    /** Optional meta description for search results (keep under ~155 characters) */
    description: z.string().max(160).optional(),
    /** "Credentials at a glance" list */
    credentialsList: z.array(z.string()).default([]),
    /** For schema.org Person */
    schema: z.object({
      givenName: z.string(),
      familyName: z.string(),
      honorificSuffix: z.string(),
      jobTitle: z.string(),
      alumniOf: z.array(z.string()).default([]),
      knowsAbout: z.array(z.string()).default([]),
    }),
    bio: z.array(z.string()),
    /** Optional photo section, e.g. teaching and lecturing (image = slot in src/data/images.ts) */
    teaching: z
      .object({
        kicker: z.string(),
        title: z.string(),
        lead: z.string(),
        photos: z.array(z.object({ image: z.string(), caption: z.string(), wide: z.boolean().default(false) })),
      })
      .optional(),
    /** Optional light-hearted story, shown separately and clearly labelled as humor */
  }),
});

const testimonials = defineCollection({
  loader: file('./src/content/testimonials.json'),
  schema: z.object({
    order: z.number(),
    quote: z.array(z.string()),
    name: z.string(),
    source: z.string().optional(),
    /** Doctor ids named in the review (shown on that doctor's page) */
    mentions: z.array(z.string()).default([]),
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

export const collections = { pages, services, articles, doctors, testimonials, stats, logos };
