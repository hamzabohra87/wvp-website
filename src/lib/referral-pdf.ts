/**
 * Fills in the paper referral slip (public/forms/referral-slip.pdf) with the online form's answers.
 * Runs in the browser (loaded only when a dentist presses Send), so the Worker never spends CPU on it.
 *
 * Positions are in PDF points measured from the TOP-left of the 612 × 396 pt page (as read with
 * pdfplumber); they're converted to pdf-lib's bottom-left origin below. If the slip's layout
 * changes, re-measure these numbers.
 */
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from 'pdf-lib';
import { usDate, type ReferralPayload } from './referral';

const PAGE_H = 396;
const INK = rgb(0.09, 0.16, 0.45);

/** [x0, x1, top, bottom] of a "[ ]" box. */
type Box = [number, number, number, number];
const BOXES: Record<string, Box> = {
  eval: [21.6, 33.5, 147.3, 155.9],
  recession: [21.6, 33.5, 158.6, 167.2],
  crown: [21.6, 33.5, 169.8, 178.3],
  frenectomy: [21.6, 33.5, 181.1, 189.6],
  other: [21.6, 33.5, 192.2, 200.8],
  implant: [309.7, 321.5, 147.3, 155.9],
  fullarch: [309.7, 321.6, 158.6, 167.2],
  sinus: [309.8, 321.6, 169.8, 178.3],
  periimplantitis: [309.7, 321.6, 181.1, 189.6],
  sedation: [309.8, 321.6, 192.2, 200.8],
  'crown-func': [136.1, 147.9, 169.8, 178.3],
  'crown-esth': [174.5, 186.2, 169.8, 178.3],
  'q-UR': [69.4, 81.2, 257.3, 265.8],
  'q-UL': [103.0, 114.8, 257.3, 265.8],
  'q-LL': [135.0, 146.8, 257.3, 265.8],
  'q-LR': [165.8, 177.6, 257.3, 265.8],
  'x-emailed': [379.7, 392.5, 257.3, 265.8],
  'x-withPatient': [434.6, 447.3, 257.3, 265.8],
  'x-takeNew': [524.8, 537.5, 257.3, 265.8],
  'f-return': [170.5, 184.7, 320.1, 328.7],
  'f-call': [323.2, 337.5, 320.1, 328.7],
};

/** Tooth number → [x0, x1] on its row. */
const UPPER_ROW: [number, number] = [234.8, 243.4];
const LOWER_ROW: [number, number] = [246.1, 254.6];
const UPPER_X: Record<number, [number, number]> = {
  1: [51.4, 56.1], 2: [74.9, 79.6], 3: [96.0, 100.7], 4: [117.2, 121.9], 5: [138.2, 143.0], 6: [159.4, 164.1],
  7: [180.6, 185.3], 8: [201.8, 206.5], 9: [222.9, 227.6], 10: [241.6, 251.0], 11: [262.6, 272.1], 12: [283.7, 293.3],
  13: [304.8, 314.4], 14: [326.0, 335.6], 15: [347.1, 356.5], 16: [368.3, 377.7],
};
const LOWER_X: Record<number, [number, number]> = {
  32: [51.9, 61.4], 31: [73.0, 82.5], 30: [94.1, 103.6], 29: [115.3, 124.7], 28: [136.4, 145.8], 27: [157.5, 167.0],
  26: [178.6, 188.1], 25: [199.8, 209.2], 24: [220.9, 230.4], 23: [242.0, 251.5], 22: [263.1, 272.6], 21: [284.3, 293.7],
  20: [305.4, 314.9], 19: [326.5, 336.1], 18: [347.6, 357.1], 17: [368.8, 378.2],
};

/** Text blanks: x start, baseline (from top), width available. */
const FIELDS = {
  patientName: { x: 83, base: 85.0, w: 236 },
  patientPhone: { x: 389, base: 85.0, w: 184 },
  doctorName: { x: 96, base: 106.0, w: 156 },
  doctorPhone: { x: 320, base: 106.0, w: 133 },
  date: { x: 483, base: 106.0, w: 95 },
  otherText: { x: 64, base: 198.1, w: 138 },
  implantTooth: { x: 414, base: 153.2, w: 24 },
};
const NOTES = [
  { x: 50, base: 303.5, w: 535 },
  { x: 23, base: 314.7, w: 564 },
];

/** The standard PDF fonts only cover Western characters; swap anything else so drawing never fails. */
const ALLOWED = /[\x20-\x7e\xa0-\xff‘’“”–—…•€]/;
const clean = (s: string) =>
  [...s.replace(/\s+/g, ' ')]
    .map((c) => (ALLOWED.test(c) ? c : '?'))
    .join('');

function fit(text: string, font: PDFFont, width: number, size = 9, min = 6) {
  let s = size;
  while (s > min && font.widthOfTextAtSize(text, s) > width) s -= 0.5;
  let t = text;
  while (t.length > 1 && font.widthOfTextAtSize(t, s) > width) t = t.slice(0, -2) + '…';
  return { text: t, size: s };
}

function write(page: PDFPage, font: PDFFont, value: string, f: { x: number; base: number; w: number }, size = 9) {
  if (!value) return;
  const { text, size: s } = fit(clean(value), font, f.w, size);
  page.drawText(text, { x: f.x, y: PAGE_H - f.base, size: s, font, color: INK });
}

function tick(page: PDFPage, font: PDFFont, key: string) {
  const b = BOXES[key];
  if (!b) return;
  const size = 9;
  const w = font.widthOfTextAtSize('X', size);
  const cx = (b[0] + b[1]) / 2;
  const cy = (b[2] + b[3]) / 2;
  page.drawText('X', { x: cx - w / 2, y: PAGE_H - cy - size * 0.35, size, font, color: INK });
}

function circle(page: PDFPage, x: [number, number], row: [number, number]) {
  page.drawEllipse({
    x: (x[0] + x[1]) / 2,
    y: PAGE_H - (row[0] + row[1]) / 2,
    xScale: (x[1] - x[0]) / 2 + 2.8,
    yScale: 6,
    borderColor: INK,
    borderWidth: 1.1,
  });
}

/** Split notes over the slip's two lines, shrinking the text a little if needed. */
function notesLines(text: string, font: PDFFont) {
  const words = clean(text).split(' ').filter(Boolean);
  for (let size = 8.5; size >= 6; size -= 0.5) {
    const lines: string[] = [];
    let i = 0;
    for (const slot of NOTES) {
      let line = '';
      while (i < words.length) {
        const next = line ? `${line} ${words[i]}` : words[i];
        if (font.widthOfTextAtSize(next, size) > slot.w) break;
        line = next;
        i++;
      }
      lines.push(line);
    }
    if (i >= words.length) return { lines, size, truncated: false };
    if (size === 6) {
      const last = NOTES.length - 1;
      lines[last] = fit(`${lines[last]} … (full notes in the email)`, font, NOTES[last].w, 6, 6).text;
      return { lines, size, truncated: true };
    }
  }
  return { lines: [], size: 8, truncated: false };
}

export async function fillReferralPdf(template: ArrayBuffer, p: ReferralPayload): Promise<Uint8Array> {
  const doc = await PDFDocument.load(template);
  const page = doc.getPages()[0];
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);

  write(page, font, p.patientName, FIELDS.patientName);
  write(page, font, p.patientPhone, FIELDS.patientPhone);
  write(page, font, p.doctorName, FIELDS.doctorName);
  write(page, font, p.doctorPhone, FIELDS.doctorPhone);
  write(page, font, usDate(p.date), FIELDS.date);

  for (const s of p.services) tick(page, bold, s);
  for (const c of p.crownType) tick(page, bold, `crown-${c}`);
  if (p.services.includes('other')) write(page, font, p.otherText, FIELDS.otherText, 8.5);
  if (p.services.includes('implant')) write(page, font, p.implantTooth, FIELDS.implantTooth, 8);

  for (const t of p.teeth) {
    if (UPPER_X[t]) circle(page, UPPER_X[t], UPPER_ROW);
    else if (LOWER_X[t]) circle(page, LOWER_X[t], LOWER_ROW);
  }
  for (const q of p.quadrants) tick(page, bold, `q-${q}`);
  for (const x of p.xrays) tick(page, bold, `x-${x}`);

  if (p.notes) {
    const { lines, size } = notesLines(p.notes, font);
    lines.forEach((line, i) => line && page.drawText(line, { x: NOTES[i].x, y: PAGE_H - NOTES[i].base, size, font, color: INK }));
  }
  for (const f of p.followUp) tick(page, bold, `f-${f}`);

  doc.setTitle(`Doctor referral: ${clean(p.patientName)}`);
  doc.setSubject('West Valley Periodontics doctor referral slip (submitted online)');
  return doc.save();
}
