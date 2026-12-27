// Pictures further down load by themselves, from top to bottom, without waiting for the visitor to get there.
// Two at a time: the next ones never slow down the ones the visitor sees first. One that is still late fades in.
export const loadInOrder = () => {
  const queue = [...document.querySelectorAll('img[loading=lazy]')];
  const next = () => {
    const m = queue.shift();
    if (!m) return;
    m.decoding = 'sync';
    m.loading = 'eager';
    if (m.complete && m.naturalWidth) return next();
    m.classList.add('late');
    const on = () => {
      m.classList.remove('late');
      next();
    };
    m.decode().then(on, on);
  };
  next();
  next();
};
