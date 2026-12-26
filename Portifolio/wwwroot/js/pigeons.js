import { calm } from './common.js';

// A pigeon hops when the mouse arrives. The hop always ends before another can start: the bird leaves the mouse
// on its way up, so a plain :hover would start and stop many times a second.
if (!calm)
  document.querySelectorAll('.birds img,.coo img').forEach(b => {
    b.onpointerenter = v => {
      if (v.pointerType === 'mouse') b.classList.add('hop');
    };
    b.onanimationend = () => b.classList.remove('hop');
  });
