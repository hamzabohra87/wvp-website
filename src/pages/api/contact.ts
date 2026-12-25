/**
 * POST /api/contact: the appointment request form handler (runs in the Cloudflare Worker).
 *
 * Env vars (Cloudflare → Workers & Pages → wvp-website → Settings → Variables and Secrets):
 *   RESEND_API_KEY     required: API key from resend.com
 *   CONTACT_TO_EMAIL   required: the inbox that receives requests (comma-separate several)
 *   RESEND_FROM_EMAIL  optional: sender on a domain verified in Resend;
 *                      defaults to Resend's test sender (onboarding@resend.dev)
 */
import type { APIRoute } from 'astro';
import { Resend } from 'resend';
import { RESEND_API_KEY, CONTACT_TO_EMAIL, RESEND_FROM_EMAIL } from 'astro:env/server';
import { normalize, validate } from '../../lib/contact';
import { site } from '../../data/site';

export const prerender = false;

const CALL_US = `please call Surprise ${site.offices[0].phone} or Avondale ${site.offices[1].phone}`;

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

const prettyDate = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

export const POST: APIRoute = async ({ request, redirect }) => {
  const contentType = request.headers.get('content-type') ?? '';
  const isJson = contentType.includes('application/json');
  const wantsJson = isJson || (request.headers.get('accept') ?? '').includes('application/json');

  const respond = (status: number, body: Record<string, unknown>) => {
    if (!wantsJson) return redirect(status === 200 ? '/thank-you' : '/contact-us?error=1#contact-form', 303);
    return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
  };

  let raw: Record<string, unknown>;
  try {
    raw = isJson ? await request.json() : Object.fromEntries(await request.formData());
  } catch {
    return respond(400, { ok: false, error: 'Invalid request.' });
  }

  const data = normalize(raw);

  // Honeypot filled → almost certainly a bot. Pretend success, send nothing.
  if (data.website) return respond(200, { ok: true });

  const errors = validate(data);
  if (Object.keys(errors).length) return respond(400, { ok: false, errors });

  const to = (CONTACT_TO_EMAIL ?? '').split(',').map((s) => s.trim()).filter(Boolean);
  if (!RESEND_API_KEY || to.length === 0) {
    console.error('[contact] RESEND_API_KEY or CONTACT_TO_EMAIL is not set');
    return respond(500, { ok: false, error: `Online requests aren’t available right now. To book, ${CALL_US}.` });
  }

  const name = `${data.firstName} ${data.lastName}`;
  const rows: [string, string][] = [
    ['Name', name],
    ['Email', data.email],
    ['Phone', data.phone || '(not given)'],
    ['Preferred date', prettyDate(data.date)],
    ['Preferred office', data.location],
  ];

  const html = `
    <div style="font-family:Arial,Helvetica,sans-serif;color:#131a2d;max-width:600px">
      <h2 style="margin:0 0 16px">New appointment request: ${escapeHtml(data.location)} office</h2>
      <table cellpadding="8" style="border-collapse:collapse;width:100%">
        ${rows
          .map(
            ([k, v]) =>
              `<tr><td style="background:#eef1f8;font-weight:bold;width:160px">${k}</td><td style="border-bottom:1px solid #eef1f8">${escapeHtml(v)}</td></tr>`,
          )
          .join('')}
      </table>
      <p style="margin-top:24px;line-height:1.6">Reply to this email to answer ${escapeHtml(data.firstName)} directly.</p>
      <p style="margin-top:32px;font-size:12px;color:#54595f">Sent from the appointment form on westvalleyperio.com</p>
    </div>`;

  const text = [...rows.map(([k, v]) => `${k}: ${v}`), '', 'Reply to this email to answer them directly.'].join('\n');

  try {
    const resend = new Resend(RESEND_API_KEY);
    const { error } = await resend.emails.send({
      from: RESEND_FROM_EMAIL,
      to,
      replyTo: data.email,
      subject: `Appointment request (${data.location}): ${name}, ${prettyDate(data.date)}`,
      html,
      text,
    });
    if (error) {
      console.error('[contact] Resend error', error);
      return respond(502, { ok: false, error: `Sorry, we couldn’t send your request right now. To book, ${CALL_US}.` });
    }
  } catch (err) {
    console.error('[contact] Unexpected error', err);
    return respond(500, { ok: false, error: `Sorry, something went wrong. To book, ${CALL_US}.` });
  }

  return respond(200, { ok: true });
};

export const ALL: APIRoute = () =>
  new Response(JSON.stringify({ ok: false, error: 'Method not allowed' }), {
    status: 405,
    headers: { 'Content-Type': 'application/json', Allow: 'POST' },
  });
