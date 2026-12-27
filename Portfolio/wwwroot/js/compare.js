// The dividers over the pictures in Services.
import { calm, clamp, swipe, ease, SHOW, show78 } from './common.js';

// Before and after: rests on the finished side, so nobody is left looking at the rough one. In view, the divider goes over to the rough side and comes back.
// After the visitor lets go, it returns to rest. The keyboard leaves it where it was put.
document.querySelectorAll('.cmp').forEach(lit => {
  const r = lit.querySelector('input');
  if (!r) return;
  const rest = +lit.dataset.rest || 14,
    still = 'still' in lit.dataset; // still: the scene already moves by itself, so the divider stays put
  let raf,
    wait,
    used = false;
  const set = v => {
      r.value = v;
      lit.style.setProperty('--x', v + '%');
    },
    stop = () => {
      cancelAnimationFrame(raf);
      clearTimeout(wait);
    };
  const move = (path, ms) => {
    stop();
    let t0;
    raf = requestAnimationFrame(function go(t) {
      t0 ??= t;
      const k = clamp((t - t0) / ms);
      set(path(k));
      if (k < 1) raf = requestAnimationFrame(go);
    });
  };
  const back = ms => {
    if (still) return;
    clearTimeout(wait);
    wait = setTimeout(() => {
      const a = +r.value;
      calm ? set(rest) : move(k => a + (rest - a) * ease(k), 700);
    }, ms);
  };
  const pad = r.parentElement,
    hold = x => {
      used = true;
      stop();
      r.step = 'any';
      const b = pad.getBoundingClientRect();
      set(clamp((x - b.left) / b.width) * 100);
    };
  r.step = 'any';
  set(rest);
  swipe(pad, hold, () => back(1800));
  r.addEventListener('input', () => {
    used = true;
    stop();
    set(r.value);
  });
  pad.addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse') hold(e.clientX);
  });
  pad.addEventListener('pointerleave', e => {
    if (e.pointerType === 'mouse') back(500);
  });
  r.addEventListener('keydown', () => {
    if (+r.step !== 5) r.step = 5;
  });
  if (!calm && !still)
    new IntersectionObserver(
      e => {
        if (!e[0].isIntersecting) {
          stop();
          if (!used) set(rest);
          return;
        }
        if (!used) wait = setTimeout(() => move(k => show78(k, rest), SHOW), 500);
      },
      { threshold: 0.6 },
    ).observe(r);
});
