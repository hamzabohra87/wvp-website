# Handoff and launch guide

## 1. Put the site online (Cloudflare, ~5 minutes, free)

1. Create a Cloudflare account with a **practice email** (not a personal one) and turn on 2FA.
2. **Workers & Pages → Create → Import a repository** → connect GitHub → choose `wvp-website`.
3. Settings: build command `npm run build`, deploy command `npx wrangler deploy`, production branch `main`.
4. After the first deploy the site is live at `https://wvp-website.<account>.workers.dev`. Review it on your phone.

## 2. Make the appointment form deliver email (Resend, free)

1. Sign up at resend.com, **ideally with the inbox that should receive requests** (until the domain is verified, Resend's test sender only delivers to the account owner's address).
2. Create an API key.
3. In Cloudflare → wvp-website → **Settings → Variables and Secrets**, add:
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
- [ ] ~2 weeks later: back up the WordPress site, then cancel the old hosting/plugins (turn off auto-renew).

## 4. Before launch: content to confirm

See the Status list at the bottom of `CLAUDE.md`. Highlights: correct practice email, a group photo of the current doctors, Privacy Policy/Terms legal review, and the stats and video contents.

## 5. Access

- Add the site maintainer as a GitHub collaborator and a Cloudflare account member.
- Keep Cloudflare, Resend and GitHub under practice-owned emails with 2FA.
