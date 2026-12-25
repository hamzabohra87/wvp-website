/**
 * Locks page scrolling while an overlay (Calendly, video, mobile menu) is open.
 * Stops Lenis smooth scrolling and native scrolling; reference-counted so overlays can nest.
 */
let locks = 0;

export function lockScroll() {
  locks += 1;
  if (locks > 1) return;
  const root = document.documentElement;
  const scrollbar = window.innerWidth - root.clientWidth;
  root.style.overflow = 'hidden';
  if (scrollbar > 0) root.style.paddingRight = `${scrollbar}px`;
  (window as any).__lenis?.stop();
}

export function unlockScroll() {
  if (locks === 0) return;
  locks -= 1;
  if (locks > 0) return;
  const root = document.documentElement;
  root.style.overflow = '';
  root.style.paddingRight = '';
  (window as any).__lenis?.start();
}
