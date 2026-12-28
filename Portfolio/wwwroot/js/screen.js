// On phones and tablets the browser bars come and go while the page scrolls, and 100vh can change with them.
// The page would get longer and shorter under the finger and shake, so the height only changes when the screen turns.
if (matchMedia('(pointer: coarse)').matches) {
  let width = 0;
  const hold = () => {
    if (innerWidth === width) return;
    width = innerWidth;
    document.documentElement.style.setProperty('--screen', `${innerHeight}px`);
  };
  hold();
  addEventListener('resize', hold);
}
