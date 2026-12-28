import { calm, $ } from './common.js';
import { start, redraw } from './scene.js';
import { buildHomeScenes } from './home-scenes.js';
import './screen.js';
import './compare.js';
import './race.js';
import './pigeons.js';
import { loadInOrder } from './pictures.js';

// The second picture of each game loads only when a mouse or the keyboard reaches the list.
const loadHoverPictures = () =>
  document.querySelectorAll('.peek[data-srcset]').forEach(m => {
    m.onload = () => m.classList.add('ok');
    m.srcset = m.dataset.srcset;
    m.removeAttribute('data-srcset');
  });
$('#games').addEventListener('pointerover', e => {
  if (e.pointerType === 'mouse') loadHoverPictures();
});
$('#games').addEventListener('focusin', loadHoverPictures);

start();
buildHomeScenes()
  .then(() => {
    if (calm) redraw();
  })
  .catch(e => console.error('3D models did not load', e))
  // On a slow connection the street at the top comes first, then the pictures further down.
  .finally(loadInOrder);
