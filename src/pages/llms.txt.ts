/** /llms.txt: a plain-text overview of the practice for AI tools, generated from the same data as the site. */
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { site } from '../data/site';
import { getDoctors, getServices } from '../lib/content';

export const GET: APIRoute = async () => {
  const url = (p: string) => new URL(p, site.url).href;
  const doctors = await getDoctors();
  const services = await getServices();
  const articles = (await getCollection('articles')).sort((a, b) => a.data.order - b.data.order);
  const ofKind = (k: string) => articles.filter((a) => a.data.kind === k);

  const lines = [
    `# ${site.name}`,
    '',
    `> Periodontal and dental implant practice with offices in Surprise and Avondale, Arizona, founded in ${site.foundingYear} by periodontist Dr. Aziz Bohra.`,
    `> Periodontists: ${doctors.map((d) => `${d.data.name}, ${d.data.credentials} (${d.data.role.toLowerCase()})`).join(' and ')}.`,
    `> No referral needed. Se habla español. Languages: English, Spanish and Gujarati. Hours: ${site.hours.map((h) => `${h.days}, ${h.time}`).join('; ')}.`,
    '',
    '## Offices',
    ...site.offices.map((o) => `- [${o.name}](${url(o.page)}): ${o.street}, ${o.suite}, ${o.city}, ${o.region} ${o.postalCode}. ${o.phone}`),
    ...(site.email ? [`- Email: ${site.email}`] : []),
    '',
    '## Periodontists',
    ...doctors.map((d) => `- [${d.data.name}, ${d.data.credentials}](${url(`/team/dr-${d.id}`)}): ${d.data.intro}`),
    '',
    '## Treatments',
    ...services.map((s) => `- [${s.data.name}](${url(`/${s.id}`)}): ${s.data.summary}`),
    '',
    '## Symptoms',
    ...ofKind('symptom').map((a) => `- [${a.data.name}](${url(`/${a.id}`)}): ${a.data.summary}`),
    '',
    '## Patients',
    ...ofKind('guide').map((a) => `- [${a.data.name}](${url(`/${a.id}`)}): ${a.data.summary}`),
    `- [New patient information and forms (English and Spanish)](${url('/patient-information')})`,
    `- [Insurance and financing](${url('/patient-information#financial')}): a wide range of dental insurance plans, including Delta Dental, MetLife, Cigna and Aetna; Cherry financing.`,
    `- [Scheduling](${url('/scheduling')})`,
    `- [About the practice](${url('/about-us')})`,
    `- [Contact](${url('/contact-us')})`,
    '',
  ];
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
