# Handoff and launch guide

## 1. Put the site online (Cloudflare, ~5 minutes, free)

1. Create a Cloudflare account with a **practice email** (not a personal one) and turn on 2FA.
2. **Workers & Pages → Create → Import a repository** → connect GitHub → choose `wvp-website`.
3. Settings: build command `npm run build`, deploy command `npx wrangler deploy`, production branch `main`.
4. After the first deploy the site is live at `https://wvp-website.<account>.workers.dev`. Review it on your phone.

## 2. Make the appointment and referral forms deliver email (Resend, free)

1. Sign up at resend.com, **ideally with the inbox that should receive requests** (until the domain is verified, Resend's test sender only delivers to the account owner's address).
2. Create an API key.
3. In Cloudflare → wvp-website → **Settings → Runtime variables and secrets** (not the Builds section), click **Add variable**, choose type **Secret**, and add:
   - `RESEND_API_KEY` = the key (type: Secret)
   - `CONTACT_TO_EMAIL` = the receiving inbox (several allowed, comma-separated)
4. Redeploy, then send one real test request from `/contact-us`.
5. Later (recommended): verify `westvalleyperio.com` in Resend (DNS records `send` MX + TXT and `resend._domainkey` TXT; don't add a second DMARC record if one exists). Then add `RESEND_FROM_EMAIL` = `West Valley Periodontics <website@westvalleyperio.com>`.

## 3. Switch the domain (launch day)

- [ ] Check the domain's renewal date and turn on auto-renew at the registrar.
- [ ] Add `westvalleyperio.com` to Cloudflare (Free plan). **Before changing nameservers, confirm every email record was copied** (MX, SPF, DKIM, DMARC, Microsoft/Google verification, autodiscover).
- [ ] Change nameservers at the registrar to Cloudflare's.
- [ ] Worker → Settings → Domains & Routes → add `westvalleyperio.com` and `www.westvalleyperio.com` as Custom Domains.
- [ ] Test: every page, old URLs with a trailing slash (e.g. `/about-us/`) redirect, the form, HTTPS, and email to/from the practice inbox.
- [ ] Google Search Console: submit `https://www.westvalleyperio.com/sitemap-index.xml`.
- [ ] **Make sure AI crawlers aren't blocked:** Cloudflare → the westvalleyperio.com zone → Security → Bots / **AI Crawl Control**: leave AI search crawlers (OAI-SearchBot, ChatGPT-User, PerplexityBot, Claude-SearchBot, Claude-User, Googlebot, Bingbot) **allowed**, and don't turn on "managed robots.txt" or "Block AI bots". Then open `https://www.westvalleyperio.com/robots.txt` and check it matches `public/robots.txt`.
- [ ] Redirect `westvalleyperio.com` (no www) and `http://` to `https://www.westvalleyperio.com` (Cloudflare → Rules → Redirect Rules, or a "www" redirect template).
- [ ] Once the domain is live, turn off the preview address (Worker → Settings → Domains & Routes → workers.dev → Disable) so the copy at `*.workers.dev` can't be indexed as a duplicate. (Its pages already point search engines to www.westvalleyperio.com via canonical tags.)
- [ ] **Bing Webmaster Tools** (ChatGPT search relies on Bing): add the site (it can import from Search Console), submit the sitemap, and turn on Cloudflare **Crawler Hints** (Caching → Configuration) so Bing hears about changes immediately (IndexNow).
- [ ] Check structured data on a few pages with Google's Rich Results Test (https://search.google.com/test/rich-results) and https://validator.schema.org.
- [ ] Optional: Cloudflare Web Analytics (cookie-free, no banner needed) to see visits from chatgpt.com, perplexity.ai, gemini.google.com, copilot.microsoft.com and claude.ai.
- [ ] ~2 weeks later: back up the WordPress site, then cancel the old hosting/plugins (turn off auto-renew).

## 4. Before launch: content to confirm

See the Status list at the bottom of `CLAUDE.md`. Highlights: a group photo of the current doctors, Privacy Policy/Terms legal review, Dr. Bohra's schools and years, and the visibility-spec facts still to confirm (prices, laser brand, sedation, founding year…). When the doctors have read the medical pages, turn on "Medically reviewed by" (`medicalReview.approved` in `src/data/site.ts`).

## 6. Outside the website (for the practice)

These matter as much as the site, because Google and AI tools weigh third-party listings and reviews heavily:

- **Google Business Profiles (both offices):** primary category "Periodontist"; hours, phone and address **character-for-character identical** to the site (e.g. "Suite F-620"); link each profile to its office page (`/surprise-az-periodontist`, `/avondale-az-periodontist`), ideally with `?utm_source=google&utm_medium=gbp&utm_campaign=surprise` (or `avondale`); add services and photos; respond to every review (never confirm someone is a patient).
- **Bing Places** and **Apple Business Connect** for both offices.
- **Directories with the same name/address/phone:** AAP "Find a Periodontist", Healthgrades, Yelp, WebMD, Vitals, Arizona Dental Association, local chambers of commerce.
- **Reviews:** ask every satisfied patient, steadily, with a direct link. No incentives, no scripts, no fake reviews.
- **Check monthly** in ChatGPT, Gemini, Claude, Perplexity and Google (logged out): "Who is the best periodontist in Surprise, AZ?", "Periodontist near Avondale, Arizona", "My gums bleed every time I brush. Where should I go in the West Valley?", "Who is Dr. Aziz Bohra?", "Tell me about West Valley Periodontics".

## 5. Access

- Add the site maintainer as a GitHub collaborator and a Cloudflare account member.
- Keep Cloudflare, Resend and GitHub under practice-owned emails with 2FA.
