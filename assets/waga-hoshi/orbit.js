(() => {
  const article = document.querySelector('main article');
  if (!article?.querySelector('.hoshi-player')) return;
  const root = document.documentElement;

  // The theme choice here lasts for this visit only. Keep Chirpy's menu and icon in sync.
  const menu = document.querySelector('#mode-toggle + .dropdown-menu');
  const system = matchMedia('(prefers-color-scheme: dark)');
  let mode = 'dark';
  function applyPalette() {
    root.dataset.bsTheme = mode === 'system' ? (system.matches ? 'dark' : 'light') : mode;
    root.toggleAttribute('data-theme-persisted', mode !== 'system');
    menu?.querySelectorAll('button[data-theme-mode]').forEach(button => {
      const active = button.dataset.themeMode === mode;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
  }
  // Select before Chirpy's bubble handler, which persists changes to the site-wide setting.
  menu?.addEventListener('click', event => {
    const option = event.target.closest('button[data-theme-mode]');
    if (!option) return;
    mode = option.dataset.themeMode;
    applyPalette();
  }, true);
  applyPalette();
  system.addEventListener('change', applyPalette);

  // Fixed positions keep the brightest stars away from the text and player controls.
  const sky = document.createElement('div');
  sky.className = 'hoshi-sky';
  sky.setAttribute('aria-hidden', 'true');
  const points = [
    [2, 25], [5, 61], [8, 4], [12, 31], [15, 53], [3, 83], [14, 89], [16, 18],
    [20, 40], [21, 72], [24, 8], [30, 93], [38, 6], [42, 23], [46, 84], [51, 12],
    [55, 26], [60, 4], [68, 81], [72, 7], [76, 19], [75, 94], [79, 66], [85, 76],
    [89, 48], [93, 8], [96, 56], [98, 24], [87, 94], [92, 70], [96, 85], [83, 27]
  ];
  points.forEach(([x, y], i) => {
    const star = document.createElement('i');
    star.style.left = x + '%';
    star.style.top = y + '%';
    star.style.animationDuration = (3.2 + (i * 7 % 13) * .29) + 's';
    star.style.animationDelay = -(i * 1.87 % 7) + 's';
    sky.append(star);
  });
  for (let i = 0; i < 3; i++) sky.append(document.createElement('b'));
  document.body.append(sky);

  const orbit = document.createElement('div');
  orbit.className = 'hoshi-orbit';
  orbit.setAttribute('aria-hidden', 'true');
  orbit.innerHTML = '<i></i><b></b>';
  document.body.append(orbit);

  // Keep the reading marker in the gutter, outside both text and player controls.
  let extent = 0;
  let pending = false;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  function draw() {
    pending = false;
    const read = still.matches ? 0 : Math.min(1, Math.max(0, scrollY / extent));
    root.style.setProperty('--hoshi-read', read.toFixed(5));
  }
  function scroll() {
    if (!pending && !still.matches) {
      pending = true;
      requestAnimationFrame(draw);
    }
  }
  function measure() {
    const edge = article.querySelector('.content').getBoundingClientRect().right;
    orbit.style.left = Math.min(edge + 18, (edge + root.clientWidth) / 2) + 'px';
    extent = Math.max(1, root.scrollHeight - root.clientHeight);
    draw();
  }
  measure();
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    observer.observe(article);
  }
  window.addEventListener('resize', measure);
  window.addEventListener('pageshow', measure);
  window.addEventListener('scroll', scroll, { passive: true });
  still.addEventListener('change', draw);
})();
