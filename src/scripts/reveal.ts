/**
 * Scroll-triggered fade/slide-in for [data-reveal] elements and animated
 * counters for [data-count] elements. Respects prefers-reduced-motion.
 */
const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function animateCount(el: HTMLElement) {
  const target = el.dataset.count ?? el.textContent ?? '';
  const parts = target.split(/(\d[\d,]*(?:\.\d+)?)/); // keeps numbers (incl. 2,500) at odd indexes
  if (reduceMotion() || parts.length < 2) {
    el.textContent = target;
    return;
  }
  const duration = 1800;
  const start = performance.now();
  const ease = (t: number) => 1 - Math.pow(1 - t, 4);
  const frame = (now: number) => {
    const p = Math.min(1, (now - start) / duration);
    el.textContent = parts
      .map((part, i) => {
        if (i % 2 === 0) return part;
        const n = parseFloat(part.replace(/,/g, ''));
        const decimals = part.includes('.') ? part.split('.')[1].length : 0;
        const v = n * ease(p);
        return part.includes(',') ? Math.round(v).toLocaleString('en-US') : v.toFixed(decimals);
      })
      .join('');
    if (p < 1) requestAnimationFrame(frame);
    else el.textContent = target;
  };
  requestAnimationFrame(frame);
}

export function initReveal() {
  const revealEls = document.querySelectorAll<HTMLElement>('[data-reveal]');
  const countEls = document.querySelectorAll<HTMLElement>('[data-count]');

  if (!('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const el = entry.target as HTMLElement;
        if (el.hasAttribute('data-count')) animateCount(el);
        else el.classList.add('is-visible');
        io.unobserve(el);
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
  );

  revealEls.forEach((el) => io.observe(el));
  countEls.forEach((el) => {
    // Start from zero so the count-up is visible; real value is in data-count.
    if (!reduceMotion()) el.textContent = (el.dataset.count ?? '').replace(/\d[\d,]*(?:\.\d+)?/g, '0');
    io.observe(el);
  });
}
