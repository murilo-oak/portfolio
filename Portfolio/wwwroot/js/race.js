import { $ } from './common.js';

// The texts of this example, in the language of the page.
const TEXTS = {
  en: {
    say: [
      'Fewer players finish the new tutorial. Is it worse?',
      'No, it just had more beginners.\nBoth groups did better.',
    ],
    tutorials: ['Old tutorial', 'New tutorial'],
    groups: ['Veterans', 'Beginners'],
    gaveUp: 'gave up',
    finished: 'finished',
    button: ['Show me why', 'Take the hats off'],
    hats: 'Crown: veterans. Eggshell: beginners.',
    percent: '% = players who finished.',
    example: 'Example data.',
    label:
      'Example with 20 players per tutorial. Old tutorial: 11 finished and 9 gave up. New tutorial: 8 finished and 12 gave up. Veterans who finished: 63% with the old one, 75% with the new one. Beginners who finished: 25% with the old one, 31% with the new one.',
  },
  'pt-BR': {
    say: [
      'Menos jogadores terminam o tutorial novo. Ele é pior?',
      'Não, ele só teve mais iniciantes.\nOs dois grupos foram melhor.',
    ],
    tutorials: ['Tutorial antigo', 'Tutorial novo'],
    groups: ['Veteranos', 'Iniciantes'],
    gaveUp: 'desistiram',
    finished: 'terminaram',
    button: ['Me mostra por quê', 'Tirar os chapéus'],
    hats: 'Coroa: veteranos. Casca de ovo: iniciantes.',
    percent: '% = jogadores que terminaram.',
    example: 'Dados de exemplo.',
    label:
      'Exemplo com 20 jogadores por tutorial. Tutorial antigo: 11 terminaram e 9 desistiram. Tutorial novo: 8 terminaram e 12 desistiram. Veteranos que terminaram: 63% no antigo, 75% no novo. Iniciantes que terminaram: 25% no antigo, 31% no novo.',
  },
};
const text = TEXTS[document.documentElement.lang];

// Statistics as a race: 20 players per tutorial run to a finish flag. The players are the pigeons from Heist & Rush. The ones who gave up fell asleep halfway.
// The answer puts hats on the same pigeons: the old race was full of veterans, the new one is full of beginners.
// Fewer finish the new one, yet each group does better, because it went mostly to beginners.
const ans = $('.ans'),
  plot = $('.plot'),
  b = $('#closer');
let open = false;
const DATA = [
    { name: text.tutorials[0], vets: [10, 16], news: [1, 4] },
    { name: text.tutorials[1], vets: [3, 4], news: [5, 16] },
  ],
  pct = ([a, n]) => Math.round((a / n) * 100) + '%';
// The same game manual twice: worn, torn and taped, then brand new and shining
const mark = c =>
  `<path d="M25.500 18.500a6.500 6.500 0 1 1 9.500 5.800c-2.300 1.200-3 2.200-3 4.700" fill="none" stroke="${c}" stroke-width="4.200" stroke-linecap="round"/><circle cx="32" cy="35.500" r="2.700" fill="${c}"/>`;
const BOOK = [
  `<g transform="rotate(-9 32 24)"><path d="M17 5H48V45H17Z" fill="#d9c49a"/><path d="M13 2H45V31L40 35 43 38 37 43H13Z" fill="#a08a66"/><path d="M13 2H18.500V43H13Z" fill="#7d6a4c"/>${mark('#e9dcc0')}<path d="M38 2 41 8 38.500 12 42 17" fill="none" stroke="#6b5a40" stroke-width="1.800"/><path d="M9 32 23 28 24.500 33.500 10.500 37.500Z" fill="#efe3b8"/></g>`,
  `<path d="M17 5H48V46H17Z" fill="#fff" stroke="#c9c2b4" stroke-width="1.500"/><path d="M13 2H45V42H13Z" fill="#b8201f"/><path d="M13 2H18.500V42H13Z" fill="#8a1514"/>${mark('#fff')}<path d="M52-3 54.300 4.700 62 7 54.300 9.300 52 17 49.700 9.300 42 7 49.700 4.700ZM7 28 8.500 32.500 13 34 8.500 35.500 7 40 5.500 35.500 1 34 5.500 32.500Z" fill="#f2b01e"/>`,
];
const FLAG =
  '<path d="M2 0V60" stroke="#1b1a1f" stroke-width="4" stroke-linecap="round"/><path d="M4 1H34V25H4Z" fill="#1b1a1f"/><path d="M4 1h7.500v8H4ZM19 1h7.500v8H19ZM11.500 9H19v8h-7.500ZM26.500 9H34v8h-7.500ZM4 17h7.500v8H4ZM19 17h7.500v8H19Z" fill="#fff"/><path d="M4 1H34V25H4Z" fill="none" stroke="#1b1a1f" stroke-width="2"/>';
// Veterans wear a crown, beginners still have the eggshell on their head
const HAT = [
  '<path d="M-7-9.500-8.500-17-4.500-14-1-19 2.500-14 6.500-17 5.500-9.500Z" fill="#e0a11f"/>',
  '<path d="M-10.500-5.500C-10-19 8.500-20 10.500-6L7.500-8.500 4.500-5 1-8.500-2.500-5-6-8.500Z" fill="#f6e3b4" stroke="#a5865a" stroke-width="1" stroke-linejoin="round"/>',
];
const people = DATA.map(({ vets, news }) => {
  const l = [],
    at = [0, 0];
  for (const [v, [back, n]] of [
    [1, vets],
    [0, news],
  ])
    for (let k = 0; k < n; k++) l.push({ v, k, back: k < back, i: at[+(k < back)]++ });
  return l.sort((a, b) => b.i - a.i);
});
plot.innerHTML = `<svg role="img" aria-label="${text.label}">${DATA.map(
  (d, c) => {
    const done = d.vets[0] + d.news[0];
    return `<g class="lane"><g class="top"><g transform="translate(-5 0) scale(.74)">${BOOK[c]}</g><text x="46" y="23">${d.name}</text></g>${['vets', 'news'].map((g, i) => `<g class="tag"><image href="img/pigeon-head.webp" x="-13" y="-11.500" width="26" height="23"/>${HAT[i]}<text x="18" y="7"${c ? ' class="up"' : ''}><tspan class="unit">${text.groups[i]} </tspan>${pct(d[g])}</text></g>`).join('')}<g class="race"><line stroke="#1b1a1f" stroke-width="3" stroke-linecap="round"/><g class="flag">${FLAG}</g><g class="zzz">${[0, 1, 2].map(k => `<text x="${k * 12}" y="${-k * 17}" style="font-size:${17 + k * 6}px;animation-delay:${k * 0.5}s">z</text>`).join('')}</g><text class="lost">${20 - done} ${text.gaveUp}</text><text class="won" text-anchor="end">${done} ${text.finished}</text></g>${people[c].map(p => `<g class="who${p.back ? ' back' : ''}"><image href="img/pigeon-${p.back ? 'head' : 'sleep'}.webp" x="-1" y="1" width="26" height="23"/><g transform="translate(12 12.5)"><g class="hat">${HAT[1 - p.v]}</g></g></g>`).join('')}</g>`;
  },
).join('')}</svg>`;
const svg = plot.firstChild,
  lanes = [...svg.querySelectorAll('.lane')],
  pos = (e, x, y) => {
    e.setAttribute('x', x);
    e.setAttribute('y', y);
  };
const place = () => {
  const W = plot.clientWidth,
    H = plot.clientHeight;
  if (!W) return;
  ans.classList.toggle('slim', W < 420);
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  const slim = W < 420,
    L = (H + 14) / 2,
    big = Math.min(W / 11, (L - 76) / 3),
    f = Math.min(1.25, big / 26),
    pole = W - 36 * f;
  lanes.forEach((g, c) => {
    const q = k => g.querySelector(k),
      floor = L * c + 38 + big * 3;
    q('.top').style.transform = `translate(0px,${L * c}px) scale(${Math.min(1, W / 306)})`;
    g.querySelectorAll('.tag').forEach((t, k) =>
      t.setAttribute(
        'transform',
        `translate(${W - (slim ? (W < 290 ? [122, 50] : [136, 58]) : [306, 146])[k]} ${L * c + 20})`,
      ),
    );
    const l = q('line');
    l.setAttribute('x1', 2);
    l.setAttribute('x2', W - 2);
    l.setAttribute('y1', floor);
    l.setAttribute('y2', floor);
    q('.flag').setAttribute('transform', `translate(${pole} ${floor - 60 * f}) scale(${f})`);
    pos(q('.lost'), 0, floor + 23);
    q('.zzz').setAttribute('transform', `translate(${4 * big + 5} ${floor - big * 1.5})`);
    pos(q('.won'), W, floor + 23);
    g.querySelectorAll('.who').forEach((el, k) => {
      const p = people[c][k];
      let s, x, t;
      s = big * (open ? 0.88 : 1);
      x = p.back ? pole - ((p.i % 4) + 1) * big - 2 : (p.i % 4) * big;
      t = floor - 1 - Math.floor(p.i / 4) * big - s * 0.86;
      el.style.transform = `translate(${x}px,${t}px) scale(${s / 28})`;
      el.style.transitionDelay = k * 12 + 'ms';
    });
  });
};
const set = v => {
  open = v;
  ans.classList.toggle('open', v);
  // The pigeon speaks after the first answer, and what it said stays.
  if (v) ans.classList.add('spoken');
  ans.querySelector('h3').textContent = text.say[+v];
  b.textContent = text.button[+v];
  ans.querySelector('figcaption').innerHTML =
    (v ? `<span class="hats">${text.hats} </span>${text.percent} ` : '') + text.example;
  place();
};
b.onclick = () => set(!open);
set(false);
new ResizeObserver(place).observe(plot);
