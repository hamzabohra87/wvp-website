// @ts-check
import { defineConfig, envField } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://www.westvalleyperio.com',
  // Pages are prerendered to static HTML; only /api/contact runs on demand (Cloudflare Worker).
  output: 'static',
  // 'compile' optimizes images at build time, so pages need no image service at runtime.
  adapter: cloudflare({ imageService: 'compile' }),
  // The site doesn't use Astro sessions; disabling them avoids needing a Cloudflare KV namespace.
  session: false,
  trailingSlash: 'never',
  devToolbar: { enabled: false },
  // Page URLs match the old WordPress site; a few retired URLs 301-redirect via public/_redirects.
  integrations: [
    sitemap({
      filter: (page) => !/\/(404|thank-you)$/.test(page.replace(/\/$/, '')),
    }),
  ],
  // Read at runtime by the /api/contact serverless function (set them in Cloudflare → Worker → Settings → Variables and Secrets).
  env: {
    schema: {
      RESEND_API_KEY: envField.string({ context: 'server', access: 'secret', optional: true }),
      CONTACT_TO_EMAIL: envField.string({ context: 'server', access: 'secret', optional: true }),
      RESEND_FROM_EMAIL: envField.string({
        context: 'server',
        access: 'secret',
        default: 'West Valley Periodontics Website <onboarding@resend.dev>',
      }),
    },
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
