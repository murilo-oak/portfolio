// Visitors who ask for less motion get still pictures.
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const $ = s => document.querySelector(s);
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

// A finger only moves a divider when it goes sideways. Scrolling the page over one leaves it alone. A tap moves it there.
export const swipe = (el, to, end) => {
  let a = null,
    go = false;
  el.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse') return;
    a = [e.clientX, e.clientY];
    go = false;
  });
  el.addEventListener('pointermove', e => {
    if (!a) return;
    const x = Math.abs(e.clientX - a[0]),
      y = Math.abs(e.clientY - a[1]);
    if (!go && (x < 8 || x < y * 1.5)) return;
    go = true;
    to(e.clientX);
  });
  el.addEventListener('pointerup', e => {
    if (!a) return;
    const tap = !go && Math.hypot(e.clientX - a[0], e.clientY - a[1]) < 8;
    a = null;
    if (tap) to(e.clientX);
    if (tap || go) end();
  });
  el.addEventListener('pointercancel', () => {
    a = null;
    if (go) end();
  });
};
// The show: over to the rough side, a short pause, and back to rest. k goes from 0 to 1 in SHOW ms.
export const ease = k => k * k * (3 - 2 * k),
  SHOW = 2900,
  show78 = (k, rest) => rest + (78 - rest) * (k < 0.4 ? ease(k / 0.4) : k < 0.52 ? 1 : 1 - ease((k - 0.52) / 0.48));
