import { calm } from './common.js';

// A pigeon hops when the mouse arrives or a finger taps it. The hop always ends before another can start: the bird
// leaves the mouse on its way up, so a plain :hover would start and stop many times a second.
if (!calm)
  document.querySelectorAll('.birds img, .coo img').forEach(pigeon => {
    const hop = () => pigeon.classList.add('hop');
    pigeon.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse') hop();
    });
    pigeon.addEventListener('click', hop);
    pigeon.addEventListener('animationend', () => pigeon.classList.remove('hop'));
  });
