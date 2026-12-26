/** Builds a 1200×630 social-share image (og:image) from a photo slot, at build time. */
import { getImage } from 'astro:assets';
import { img } from '../data/images';

export async function ogImageFor(slot: string) {
  const photo = img(slot);
  const out = await getImage({ src: photo.src, width: 1200, height: 630, fit: 'cover', position: 'center', format: 'jpg', quality: 80 });
  return { src: out.src, alt: photo.alt || 'West Valley Periodontics' };
}
