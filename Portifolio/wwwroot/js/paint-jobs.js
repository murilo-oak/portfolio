// "One mesh. Four paint jobs.": one building that changes its paint as the page scrolls.
import { calm, $, clamp } from './common.js';
import { loadModels, tex, skin, lam, stage, prog, addScene, redraw, start } from './scene.js';

const paint = $('.paint');
// The background behind each paint, in the same order as the buttons in PaintJobs.razor.
const BACKGROUNDS = ['#f1c27d', '#c5cbe3', '#f3a883', '#eec9c4'];
const buttons = [...$('#swatches').children];
let pick = 0;
buttons.forEach(
  (b, i) =>
    (b.onclick = () => {
      if (calm) {
        pick = i;
        redraw();
      } else
        scrollTo({
          top: paint.offsetTop - 56 + ((paint.offsetHeight - innerHeight + 56) * (i + 0.5)) / 4,
          behavior: 'smooth',
        });
    }),
);

async function build() {
  const [{ building_01: building }, ...P] = await Promise.all([
    loadModels(),
    ...[0, 1, 2, 3].map(i => tex('paint' + i)),
  ]);
  const S = stage(
    $('#house'),
    [-20, 14, 20],
    (w, h) => (w < 760 ? 9 : 5.6),
    (w, h) => (w < 760 ? [0.5, 0.76] : [0.5, 0.72]),
    [0, 12, 12],
  );
  const g = new THREE.Group();
  S.s.add(g);
  const up = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0),
    down = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);
  const mk = pl => {
    const m = lam(P[0]);
    m.clippingPlanes = [pl];
    m.side = THREE.DoubleSide;
    g.add(skin(building, () => m));
    return m;
  };
  const over = mk(up),
    under = mk(down);
  let seenAt = '';
  addScene({
    el: paint,
    draw() {
      const x = calm ? pick + 0.5 : prog(paint) * 4,
        i = Math.min(3, Math.floor(x)),
        f = x - i,
        w = i < 3 ? clamp((f - 0.72) / 0.28) : 0,
        n = Math.min(3, i + 1);
      under.map = P[i];
      over.map = P[n];
      const y = 8 - 9 * w;
      up.constant = -y;
      down.constant = y;
      g.rotation.y = calm ? 0 : (x / 4 - 0.12) * Math.PI * 1.1 - 0.45;
      const now = x + ' ' + innerWidth + 'x' + innerHeight;
      if (now === seenAt) return;
      seenAt = now;
      const cur = w > 0.5 ? n : i;
      paint.style.background = BACKGROUNDS[cur];
      buttons.forEach((b, k) => b.setAttribute('aria-pressed', k === cur));
      S.draw();
    },
  });
}
start();
build()
  .then(() => {
    if (calm) redraw();
  })
  .catch(e => console.error('3D models did not load', e));
