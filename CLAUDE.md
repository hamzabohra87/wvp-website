# West Valley Periodontics website: instructions for Claude

This file is read automatically by Claude Code. It explains how the website works and how to make the changes the practice usually asks for. The person asking is usually **not a developer**: explain in plain language, make the change yourself, check it, and tell them what changed and where to see it.

## What this is

- The website for **West Valley Periodontics**, a periodontal practice with two offices: **Surprise** and **Avondale**, Arizona. Domain: **westvalleyperio.com**. Audience: patients (and referring dentists).
- Built with **Astro 7 + Tailwind CSS 4**, hosted on **Cloudflare Workers** (free plan). Every page is static HTML; the only server code is the appointment form handler `POST /api/contact` (`src/pages/api/contact.ts`), which emails the practice through **Resend**.
- There is **no CMS**. All text, lists and photos live in plain files in this repo (table below).
- **Brand colors are fixed** (taken from the previous site and the logo). Do not rebrand: keep navy `#131A2D`, royal blue `#2E4392`, logo green `#4B7737`.
- **Main goal: visibility to new patients** in Google and AI assistants (ChatGPT, Gemini, Claude, Perplexity). Every page leads with a plain, answer-first paragraph that names the practice, the cities and the doctors; one H1 per page containing its keyword; structured data (JSON-LD) from `src/lib/schema.ts`. **Never publish a guessed fact** (prices, founding year, laser brand, sedation types, which doctor works at which office…): AI tools repeat what the site says.
- Page URLs are the **same as the old WordPress site** (e.g. `/laser-gum-surgery`, `/about-us`, `/contact-us`) so Google rankings carry over. Don't rename a page URL without adding a 301 in `public/_redirects`.

## How to make a change (always follow this)

1. Make the edit (recipes below).
2. Run `npm install` once if `node_modules/` is missing (Node 22.23+).
3. Run **`npm run build`** and **`npm run check`**. Both must finish with 0 errors.
4. If the change affects how a page **looks** (photos, layout, new sections, long text), run `npm run dev` and look at the page at desktop (1440 px) and phone (390 px) widths; Playwright screenshots work well. Plain text or number edits only need the build and check.
5. **Publish straight to `main`** (the site owner asked for this in Dec 2026: don't ask first), then tell the user what changed and where to see it. Only publish after the build and check pass. Publishing = pushing to the `main` branch: Cloudflare rebuilds and publishes in about 1–2 minutes. A failed build does **not** publish (the live site keeps the last good version).
6. Keep `README.md`, `IMAGES.md` and **this file** accurate if you change how something works or the Status list below.
7. If something is left unfinished (e.g. "photo coming later"), say so clearly in your summary.

## Where everything lives

| What | File |
|---|---|
| Phones, addresses, hours, **practice email**, social links, online-forms link, menus | `src/data/site.ts` |
| Page text (SEO title/description, banner, every section, FAQs) | `src/content/pages/<page>.json`: home, services, about-us, team, patient-information, scheduling, contact-us |
| Each service page (URL = file name) | `src/content/services/<url>.json` (13 files; `category` groups them on /services) |
| Symptom pages, office (location) pages, guides | `src/content/articles/<url>.json` (`kind`: symptom / location / guide) + a 4-line page file in `src/pages/<url>.astro` |
| Doctor profile pages `/team/dr-<id>` | `src/content/doctors.json` → `src/pages/team/[doctor].astro` |
| Structured data (Google/AI) | `src/lib/schema.ts` (organization, both offices, pages, breadcrumbs); doctors' Person data in `doctors.json` → `schema` |
| "Medically reviewed by" switch | `medicalReview` in `src/data/site.ts` |
| robots.txt / llms.txt | `public/robots.txt` (AI search crawlers allowed) / `src/pages/llms.txt.ts` (generated) |
| Doctors (name, credentials, bio, photo) | `src/content/doctors.json` |
| Patient reviews | `src/content/testimonials.json` |
| Animated numbers (24+ years, 2 offices, no referral) | `src/content/stats.json` |
| Insurance logos | `src/content/logos.json` + `public/images/logos/` |
| **Every photo slot** (which image + alt text) | `src/data/images.ts` (see `IMAGES.md`) |
| Photo files | `src/assets/images/` (optimized automatically at build) |
| Logo: diamond mark image in `src/assets/brand/`; the words "West Valley Periodontics" are typeset in the site fonts in `src/components/Logo.astro` |
| New-patient PDF paperwork | `public/forms/` |
| Form fields & validation | `src/lib/contact.ts` (shared by browser and server) |
| Doctor referral form (`/referring-dentists`) | fields/validation `src/lib/referral.ts`, form `src/components/ReferralForm.astro`, email handler `src/pages/api/referral.ts`, PDF filling `src/lib/referral-pdf.ts`, blank slip `public/forms/referral-slip.pdf` |
| Old-URL redirects | `public/_redirects` |
| Colors and fonts | `src/styles/global.css` (`@theme` block) |
| Privacy / Terms / Accessibility | `src/pages/privacy.astro`, `terms.astro`, `accessibility.astro` |

Content JSON is validated by `src/content.config.ts`; a missing field or broken JSON fails the build with a clear message (and therefore never goes live). Headings may contain `<em>…</em>` for the italic blue accent words, and `<br>` for a line break. Paragraphs, bullets and FAQ answers may contain internal links (`<a href="/gum-disease">gum disease</a>`): link related treatments, symptoms, doctors and both office pages, since internal links help search and AI tools understand the site.

## Common requests

### Change a phone number, address or hours
Edit `src/data/site.ts` (`offices` / `hours`). The header bar, footer, office cards, contact page, mobile call bar and Google structured data all update. If hours change, also update `openingHoursSpecification` in `src/layouts/Base.astro`.

### Set or change the practice email
`email` in `src/data/site.ts` (empty = hidden everywhere). The **inbox that receives form requests** is separate: the `CONTACT_TO_EMAIL` secret in Cloudflare (Workers & Pages → wvp-website → Settings → Variables and Secrets). Change both when the address changes.

### Add, remove or edit a doctor
Edit `src/content/doctors.json` (`order` controls position). Add the portrait (portrait 2:3, ~1200 px tall, JPEG) to `src/assets/images/`, register a slot in `src/data/images.ts`, and set `"image"` to that slot. **When a doctor leaves**, also search the whole repo for their name (`grep -ri "<last name>" src`), e.g. patient-information text ("Dr. Bohra or Dr. Chen") and reviews that name them, and check photos that show them (`IMAGES.md`).

### Edit a service page / add a service
Edit `src/content/services/<url>.json`. `hero.title` is the H1 (the practice asked to drop the "in Surprise & Avondale, AZ" line under it; the cities stay in the SEO title); `hero.lead` is the answer-first opening paragraph; `blocks` are extra H2 sections (text, bullets, steps or a comparison table); `relatedSymptoms`/`relatedServices` add links. To add a service: copy an existing file with a new kebab-case name (that becomes the URL), set `order` and `category`, and add it to `serviceLinks` in `src/data/site.ts` (menus, footer, schema).

### Add a symptom, guide or office page
Copy a file in `src/content/articles/` (new kebab-case name = URL), then copy a matching 4-line file in `src/pages/` (e.g. `bad-breath.astro`) and change the id. Add symptoms to `symptomLinks` in `site.ts`.

### Turn on "Medically reviewed by"
Only after Dr. Bohra/Dr. Chen have actually read the treatment and symptom pages: set `medicalReview.approved: true` in `src/data/site.ts` (implant pages name Dr. Chen via `reviewer`). Update `lastUpdated` when medical pages change.

### Add a review
Add an entry to `src/content/testimonials.json`. The lowest `order` is shown large. Only use real reviews, with the patient's permission; first name and last initial at most. Add `"mentions": ["aziz-bohra"]` to also show it on that doctor's page. Don't add star-rating schema for these reviews.

### Replace a photo
1. Find the slot in `IMAGES.md` / `src/data/images.ts`.
2. Prepare the file: fix rotation, JPEG quality ~84, long side **2400 px** for page banners (`*Hero`) or **1600 px** for others. Convert iPhone HEIC with `pillow-heif`.
3. Save in `src/assets/images/` (kebab-case name), import it in `images.ts`, point the slot at it, write a real, descriptive `alt` (banners too: it helps image search). Adjust `position` (CSS object-position) if the subject is cropped. Each treatment/symptom/doctor page's social-share image is generated from its banner automatically.
4. **Real photos only**, no AI-generated images or graphics with baked-in text. Remove unused files. Update `IMAGES.md`.

### Change the appointment form
Fields are defined in `src/lib/contact.ts` (validation), `src/components/ContactForm.astro` (inputs) and `src/pages/api/contact.ts` (email). Change all three together. Keep the hidden `website` honeypot field.

## Do not break

- **Two forms only**: the appointment request on `/contact-us` and the doctor referral form on `/referring-dentists`. Don't add other forms.
- Don't add an accessibility overlay widget, tracking cookies or chat widgets without asking; the privacy policy says the site has none.
- Keep the mobile menu **outside** `<header>` (a blur/transform on the header collapses it) and keep `lockScroll()`/`unlockScroll()` for overlays (`src/scripts/scroll-lock.ts`).
- Decorative big words use `data-text` + CSS `::before`, not real text (keeps contrast checks clean).
- Tailwind 4: classes used with `@apply` must be declared with `@utility`; don't build class names dynamically.
- Accessibility bar: **0 axe-core violations** (WCAG 2.2 AA). Motion: fade-ins on headings only.

## Status (keep up to date)

- **Practice email:** `wvpfrontoffice@gmail.com` (shown in the footer, contact page and privacy policy). The old site's `hello@westvalleyperiodontics.com` was wrong.
- **Hours:** Monday–Friday 8 AM–4 PM, closed weekends.
- **Form delivery: working (Dec 2026).** `RESEND_API_KEY` + `CONTACT_TO_EMAIL` (= wvpfrontoffice@gmail.com) are set as Secrets under Workers & Pages → wvp-website → Settings → **Runtime** variables and secrets (not the Builds section). Both forms use them. Emails still come from Resend's test sender (`onboarding@resend.dev`), which only delivers to the Resend account owner's address; at launch, verify westvalleyperio.com in Resend and add `RESEND_FROM_EMAIL` (see HANDOFF.md).
- **Referring Dentists page (Dec 2026):** its own top-menu tab. Shows only the hero (text from `src/content/articles/referring-dentists.json`; its other blocks/FAQs are no longer displayed), two options (download/print `public/forms/referral-slip.pdf`, or fill it in online) and the office cards. The online form mirrors the paper slip; on Send the **browser** fills in the PDF (pdf-lib, so the free Worker's CPU limit isn't hit) and `/api/referral` emails it to `CONTACT_TO_EMAIL` with the answers and any X-ray uploads (max 10 files, 20 MB). The practice confirmed its receiving inbox is HIPAA-compliant. **If the paper slip's layout changes**, replace the PDF and re-measure the positions in `src/lib/referral-pdf.ts` (pdfplumber word positions).
- **Dr. Katie Martin** and **Dr. Trever Siu** have left the practice: removed everywhere (bios, photos, review, patient-info text). Don't re-add.
- **Staff photo** (`team-bohra-staff.jpg`) is cropped to Dr. Bohra and three team members on purpose: a former team member was cropped out. Don't restore the wider original.
- **Treatment-room photo** (`office-operatory.jpg`) is cropped to hide the gas tank and hoses on the left.
- **Removed at the practice's request:** the "Proud members of" association logo banner, and the "2,500+ patients each month" stat.
- **Wording the practice asked for:** homepage slogan "We save smiles."; health card "Memory" (memory loss / Alzheimer's) instead of lungs; "world-leading technology"; implants described as **fixed** (not "permanent") vs. dentures; imaging written as "X-rays (CBCT) and a 3D scan"; treatment pages mention Surprise and Avondale only in the heading and opening paragraph (not repeated in every section); round bullets, not check marks. Say **"we/our"** instead of repeating "At West Valley Periodontics…" (keep the full name only where it first identifies the practice: home/about openings, doctor intros, office page openings, titles, policies, reviews). Don't lean on LANAP outside its own page (e.g. Painless Gum Surgery talks about comfort and sedation, not the laser). **"No referral needed" appears only once visibly**: the homepage opening paragraph plus the "No referral" stat, and one FAQ on /what-is-a-periodontist (the referring-dentists page also answers it for dentists). Don't add it to other pages, templates or call-to-action bands (hidden meta descriptions/structured data may keep it).
- **Dr. Bohra's bio:** his profile page leads with a factual intro (DDS, MS; periodontist; co-founder of PerioView, a confirmed fact from the PerioView site). The humorous old-site story was **removed at the practice's request** (Dec 2026); don't re-add. Confirmed: DDS, Marquette University School of Dentistry; certificate in periodontics and MS in Oral Biology, University of Louisville; founded the practice in 2002. Graduation years unknown: don't add. Also confirmed (Dec 2026): lectures nationally and internationally on minimally invasive treatment; trains perio residents and lectures at OHSU, Ohio State, Indiana, Pittsburgh and the University of Bologna; 15+ years with periodontal endoscopy.
- **Dr. Bohra's teaching photos (Dec 2026):** his profile page has a "Teaching & lecturing" section (`#teaching`, from `teaching` in `doctors.json`), linked from the PerioView page. Confirmed locations: University of Pittsburgh only. Don't publish superlatives such as "world's leading expert"; show it with facts (co-founded PerioView, 15+ years with endoscopy, universities where he teaches).
- **Dr. Chen:** no longer teaches at ASDOH (removed; his past full-time faculty role stays in the bio story only). **Doctor pages have no "Treatments Dr. X focuses on" section**: both doctors provide every treatment.
- **Visibility spec (Dec 2026) done**, Confirmed by the practice: founded 2002, uses LANAP® (**always combined with the PerioView endoscope**; PerioView is also used in every deep cleaning), has 3D scans, staff speak Spanish ("Se habla español" in the header bar), **no prices shown** (practice decision), no Medicare/AHCCCS answers for now. **Comfort/sedation (confirmed Dec 2026):** local anesthesia, nitrous oxide, oral sedation, IV sedation by a dental anesthesiologist. Still unconfirmed (don't publish): which doctor is at which office/days, in-network vs out-of-network wording, office landmarks/parking, video transcripts, extra pages (crown lengthening, peri-implantitis, /es). **Added at the practice's request (Dec 2026):** service pages for Extractions & Bone Grafting (`/extraction-and-bone-grafting`), Ridge Augmentation, Sinus Augmentation (category "Bone grafting") and Night Guards (category "Protecting your teeth"). Their text is general patient education; don't add specifics (graft materials, brands, timelines, lab vs in-office guards) unless the practice confirms them.
- **"Medically reviewed by"** is switched **off** (`medicalReview.approved: false`) until the doctors have read the medical pages; until then **no byline is shown at all** (the practice asked to hide the "Written by the periodontal team · Last updated" line everywhere). The byline still exists for Google/AI as structured data only (`author` = the practice, `dateModified` = `lastUpdated`, in `medicalWebPage()` in `src/lib/schema.ts`). Don't add hidden on-page text for crawlers instead: Google treats text hidden from people as spam. When switched on, pages show "Medically reviewed by Dr. … · Last updated …".
- **All-on-X (not All-on-Four):** the full-arch page is named **All-on-X** everywhere visible ("four or more implants"); the URL stays `/all-on-four-implant-surgery` for search rankings, and "All-on-4"/"All-on-Four" are kept only as hidden `alternateName`s so people searching those terms still find it.
- **Financing:** **Cherry** only (the practice replaced CareCredit and Lending Club, Dec 2026). **Languages:** English, Spanish and Gujarati (`site.languages`). New-patient forms exist in English and Spanish (`public/forms/`).
- **About page (practice notes, Dec 2026):** no hero subtitle; "Saving smiles since 2002"; technology in the story = PerioView endoscope, latest gum grafting techniques and implant therapy; fact table has no Insurance row; the office pages are not in the About menu (still linked from the footer and office cards); a **Patient reviews** section (`#reviews`, linked from the About menu) shows every review in `testimonials.json`.
- **Reviews:** Cristina A., Margaret and Lisa D. (Google review supplied by the practice, Dec 2026; shown on Dr. Bohra's page). Arthur's "open heart surgery" joke review is not used (an AI could read it literally).
- **Group photo wanted:** `aboutGroup` slot (Dr. Bohra and Dr. Chen together) is not shown anywhere until a real photo arrives; the About page uses the team photo instead.
- **Dental Implants page** text was rewritten from implant content elsewhere on the old site, because the old page was broken (redirect loop).
- **No cancellation notice period or missed-appointment fee is mentioned anywhere** (practice request, Dec 2026: all "48 hours" wording and the fee section were removed). Patients are asked to let the office know as soon as possible.
- **Gum disease prevalence** is written as "at least half of U.S. adults 40 and older" (practice wording, Dec 2026), not attributed to the CDC, whose published figure is for adults 30 and older.
- **Insurance & Financing page removed** (practice request, Dec 2026): `/insurance` 301-redirects to `/patient-information`, whose financial-policy section (`#financial`) covers insurance and Cherry. The Patients menu has a **Patient Forms** item (`/patient-information#forms`). Office cards have no "About our … office" link; the office pages stay live for search (linked from the footer and FAQs).
