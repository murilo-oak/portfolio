// Pictures further down start loading as soon as the page is ready, before the visitor gets there. One that is still late fades in.
const loadEarly = () =>
  document.querySelectorAll('img[loading=lazy]').forEach(m => {
    m.decoding = 'sync';
    m.loading = 'eager';
    if (m.complete && m.naturalWidth) return;
    m.classList.add('late');
    const on = () => m.classList.remove('late');
    m.decode().then(on, on);
  });
if (document.readyState === 'complete') loadEarly();
else addEventListener('load', loadEarly);
