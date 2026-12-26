/**
 * POST /api/referral: the doctor referral form on /referring-dentists (runs in the Cloudflare Worker).
 *
 * The browser fills in the referral slip PDF (src/lib/referral-pdf.ts) and sends it as `slip`, together
 * with the answers and any X-ray files (`xrayFiles`). This handler checks everything and emails the
 * practice through Resend: the answers in the message, the filled slip and the X-rays as attachments.
 * Without JavaScript the browser can't build the PDF; the email then carries the answers only.
 *
 * Uses the same settings as /api/contact: RESEND_API_KEY, CONTACT_TO_EMAIL, RESEND_FROM_EMAIL.
 */
import type { APIRoute } from 'astro';
import { Resend } from 'resend';
import { RESEND_API_KEY, CONTACT_TO_EMAIL, RESEND_FROM_EMAIL } from 'astro:env/server';
import { normalizeReferral, validateReferral, checkUploads, referralRows, usDate } from '../../lib/referral';
import { site } from '../../data/site';

export const prerender = false;

const CALL_US = `please call Surprise ${site.offices[0].phone} or Avondale ${site.offices[1].phone}, or print the slip and send it with your patient`;
const MAX_SLIP_BYTES = 3 * 1024 * 1024;

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/** Keep attachment names simple and safe. */
const safeName = (s: string) => s.replace(/[^\w.\- ]+/g, '').replace(/\s+/g, ' ').trim().slice(0, 80) || 'file';

export const POST: APIRoute = async ({ request, redirect }) => {
  const wantsJson = (request.headers.get('accept') ?? '').includes('application/json');
  const respond = (status: number, body: Record<string, unknown>) => {
    if (!wantsJson) return redirect(status === 200 ? '/referring-dentists?sent=1#referral-form' : '/referring-dentists?error=1#referral-form', 303);
    return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
  };

  let fd: FormData;
  try {
    fd = await request.formData();
  } catch {
    return respond(400, { ok: false, error: 'Invalid request.' });
  }

  const data = normalizeReferral(fd);
  if (data.website) return respond(200, { ok: true }); // honeypot: pretend success, send nothing

  const errors = validateReferral(data);
  const files = fd.getAll('xrayFiles').filter((f): f is File => typeof f !== 'string' && f.size > 0);
  const uploadError = checkUploads(files);
  if (uploadError) errors.xrayFiles = uploadError;
  if (Object.keys(errors).length) return respond(400, { ok: false, errors });

  const slipEntry = fd.get('slip');
  let slip: Uint8Array | null = null;
  if (slipEntry && typeof slipEntry !== 'string' && slipEntry.size > 0 && slipEntry.size <= MAX_SLIP_BYTES) {
    const bytes = new Uint8Array(await slipEntry.arrayBuffer());
    if (new TextDecoder().decode(bytes.slice(0, 5)) === '%PDF-') slip = bytes;
  }

  const to = (CONTACT_TO_EMAIL ?? '').split(',').map((s) => s.trim()).filter(Boolean);
  if (!RESEND_API_KEY || to.length === 0) {
    console.error('[referral] RESEND_API_KEY or CONTACT_TO_EMAIL is not set');
    return respond(500, { ok: false, error: `Online referrals aren’t available right now. To refer a patient, ${CALL_US}.` });
  }

  const sections = referralRows(data);
  const html = `
    <div style="font-family:Arial,Helvetica,sans-serif;color:#131a2d;max-width:640px">
      <h2 style="margin:0 0 6px">New doctor referral: ${escapeHtml(data.patientName)}</h2>
      <p style="margin:0 0 20px;color:#54595f">From ${escapeHtml(data.doctorName)} · ${escapeHtml(data.doctorPhone)}</p>
      ${sections
        .map(
          (s) => `
        <h3 style="margin:24px 0 8px;font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:#2e4392">${s.section}</h3>
        <table cellpadding="8" style="border-collapse:collapse;width:100%">
          ${s.rows
            .map(
              ([k, v]) =>
                `<tr><td style="background:#eef1f8;font-weight:bold;width:170px;vertical-align:top">${k}</td><td style="border-bottom:1px solid #eef1f8;white-space:pre-line">${escapeHtml(v)}</td></tr>`,
            )
            .join('')}
        </table>`,
        )
        .join('')}
      <p style="margin-top:24px;line-height:1.6">${
        slip ? 'The completed referral slip is attached as a PDF.' : 'The referral slip PDF could not be created in the sender’s browser, so the answers are listed above only.'
      }${files.length ? ` ${files.length} X-ray file${files.length > 1 ? 's are' : ' is'} attached.` : ''}</p>
      <p style="margin-top:32px;font-size:12px;color:#54595f">Sent from the referral form on westvalleyperio.com</p>
    </div>`;

  const text = [
    `New doctor referral: ${data.patientName}`,
    '',
    ...sections.flatMap((s) => [s.section.toUpperCase(), ...s.rows.map(([k, v]) => `${k}: ${v}`), '']),
    slip ? 'The completed referral slip is attached as a PDF.' : 'No PDF attached (answers above).',
  ].join('\n');

  const attachments: { filename: string; content: Buffer }[] = [];
  if (slip) attachments.push({ filename: `Referral - ${safeName(data.patientName)} - ${usDate(data.date).replace(/\//g, '-')}.pdf`, content: Buffer.from(slip) });
  for (const [i, f] of files.entries()) attachments.push({ filename: `X-ray ${i + 1} - ${safeName(f.name)}`, content: Buffer.from(await f.arrayBuffer()) });

  try {
    const resend = new Resend(RESEND_API_KEY);
    const { error } = await resend.emails.send({
      from: RESEND_FROM_EMAIL,
      to,
      subject: `Doctor referral: ${data.patientName} (from ${data.doctorName})`,
      html,
      text,
      attachments,
    });
    if (error) {
      console.error('[referral] Resend error', error);
      return respond(502, { ok: false, error: `Sorry, we couldn’t send the referral right now. To refer a patient, ${CALL_US}.` });
    }
  } catch (err) {
    console.error('[referral] Unexpected error', err);
    return respond(500, { ok: false, error: `Sorry, something went wrong. To refer a patient, ${CALL_US}.` });
  }

  return respond(200, { ok: true });
};

export const ALL: APIRoute = () =>
  new Response(JSON.stringify({ ok: false, error: 'Method not allowed' }), {
    status: 405,
    headers: { 'Content-Type': 'application/json', Allow: 'POST' },
  });
