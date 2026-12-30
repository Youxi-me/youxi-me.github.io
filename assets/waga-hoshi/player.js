(() => {
  const figure = document.querySelector('.hoshi-player');
  if (!figure) return;
  const screen = figure.querySelector('.hoshi-screen');
  const poster = screen.querySelector('.hoshi-poster');
  const close = figure.querySelector('.hoshi-close');
  const status = figure.querySelector('[role="status"]');
  // Only the standalone preview has a local source selector.
  const source = figure.querySelector('.hoshi-source');
  let localURL = figure.dataset.localVideo;
  let useLocal = Boolean(localURL);

  function updateControls() {
    const collapsed = screen.contains(poster);
    close.hidden = collapsed;
    poster.setAttribute('aria-label', useLocal ? '播放本地视频《わが星》' : '内嵌播放 B 站视频《わが星》');
    if (!source) return;
    source.hidden = useLocal && collapsed;
    source.textContent = useLocal ? '切换到 B 站' : localURL ? '本地播放' : '选择本地视频';
    figure.querySelector('.hoshi-local-label').hidden = !useLocal || !collapsed;
  }

  function replacePlayer(next) {
    const video = screen.querySelector('video');
    screen.replaceChildren(next);
    if (video) {
      video.pause();
      video.removeAttribute('src');
      video.load();
    }
    updateControls();
  }

  function showCover(message = '') {
    replacePlayer(poster);
    status.textContent = message;
    poster.focus({ preventScroll: true });
  }

  function play() {
    status.textContent = '';
    let player;
    if (useLocal) {
      player = document.createElement('video');
      player.className = 'embed-video';
      player.controls = player.playsInline = player.autoplay = true;
      player.addEventListener('loadedmetadata', () => {
        player.currentTime = 0;
      }, { once: true });
      player.src = localURL;
      player.addEventListener('error', () => {
        if (!player.isConnected) return;
        if (localURL.startsWith('blob:')) URL.revokeObjectURL(localURL);
        localURL = null;
        useLocal = false;
        showCover('无法读取或解码本地视频。点封面播放 B 站视频，或重新选择本地文件。');
      });
    } else {
      player = figure.querySelector('template').content.querySelector('iframe').cloneNode(true);
      const url = new URL(player.src);
      url.searchParams.set('isOutside', 'true');
      url.searchParams.set('p', '1');
      url.searchParams.set('t', '0');
      url.searchParams.set('autoplay', '1');
      player.src = url.href;
      player.allow = 'autoplay; fullscreen; picture-in-picture';
      player.referrerPolicy = 'strict-origin-when-cross-origin';
    }
    player.title = '《わが星》舞台剧';
    replacePlayer(player);
    player.focus({ preventScroll: true });
  }

  poster.addEventListener('click', (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    play();
  });
  close.addEventListener('click', () => showCover());
  source?.addEventListener('click', () => {
    if (localURL) {
      useLocal = !useLocal;
      play();
      return;
    }
    const picker = document.createElement('input');
    picker.type = 'file';
    picker.accept = 'video/*,.mkv,.m4v,.flv';
    picker.addEventListener('change', () => {
      if (!picker.files.length) return;
      localURL = URL.createObjectURL(picker.files[0]);
      useLocal = true;
      play();
    });
    picker.click();
  });
  updateControls();
})();
