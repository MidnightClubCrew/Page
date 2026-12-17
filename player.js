/* MidnightClub — Midnight Radio (home page only) */
const TRACKS = [
  {
    title: "Real Big (Dirty)",
    artist: "Mannie Fresh",
    src: "https://ik.imagekit.io/MidnightClub/WEBSITE%20MIDNIGHT/musics/Real%20big-%20mannie%20fresh%20(dirty)%20-%20Eamon%20McNeil.mp3"
  },
  {
    title: "Lean Back (NFSU2) (Explicit)",
    artist: "Terror Squad",
    src: "https://ik.imagekit.io/MidnightClub/WEBSITE%20MIDNIGHT/musics/Terror%20Squad%20-%20Lean%20back%20(NFSU2)%20(Explicit)%20-%20need4speedmusic.mp3"
  },
  {
    title: "Six Days (Tokyo Drift)",
    artist: "Samdroid",
    src: "https://ik.imagekit.io/MidnightClub/WEBSITE%20MIDNIGHT/musics/Tokyo%20Drift%20-%20Six%20Days%20(4K)%20-%20Samdroid.mp3"
  },
  {
    title: "Act A Fool",
    artist: "Ludacris",
    src: "https://ik.imagekit.io/MidnightClub/WEBSITE%20MIDNIGHT/musics/Ludacris%20-%20Act%20A%20Fool%20(Official%20Music%20Video)%20-%20LudacrisVEVO.mp3"
  },
  {
    title: "Still D.R.E. (feat. Snoop Dogg)",
    artist: "Dr. Dre",
    src: "https://ik.imagekit.io/MidnightClub/WEBSITE%20MIDNIGHT/musics/Dr.%20Dre%20-%20Still%20D.R.E.%20(feat.%20Snoop%20Dogg)%20-%2090s%20HipHop.mp3"
  },
  {
    title: "Wonderful (feat. R. Kelly, Ashanti)",
    artist: "Ja Rule",
    src: "https://ik.imagekit.io/MidnightClub/WEBSITE%20MIDNIGHT/musics/Ja%20Rule%20-%20Wonderful%20ft.%20R.%20Kelly,%20Ashanti%20-%20JaRuleVEVO.mp3"
  },
  {
    title: "Get Busy / Like Glue",
    artist: "Sean Paul",
    src: "https://ik.imagekit.io/MidnightClub/WEBSITE%20MIDNIGHT/musics/Sean%20Paul%20-%20Get%20Busy_Like%20Glue%20(Official%20Video)%20-%20Atlantic%20Records.mp3"
  },
  {
    title: "Gangsta's Paradise",
    artist: "Coolio",
    src: "https://ik.imagekit.io/MidnightClub/WEBSITE%20MIDNIGHT/musics/Gangsta's%20Paradise%20-%20Coolio.mp3"
  },
  {
    title: "The Next Episode (ft. Snoop Dogg, Kurupt, Nate Dogg)",
    artist: "Dr. Dre",
    src: "https://ik.imagekit.io/MidnightClub/WEBSITE%20MIDNIGHT/musics/Dr.%20Dre%20-%20The%20Next%20Episode%20(Official%20Music%20Video)%20ft.%20Snoop%20Dogg,%20Kurupt,%20Nate%20Dogg%20-%20DrDreVEVO.mp3"
  },
  {
    title: "Ridin' (ft. Krayzie Bone)",
    artist: "Chamillionaire",
    src: "https://ik.imagekit.io/MidnightClub/WEBSITE%20MIDNIGHT/musics/Chamillionaire%20-%20Ridin'%20(Official%20Music%20Video)%20ft.%20Krayzie%20Bone%20-%20ChamillionaireVEVO.mp3"
  },
  {
    title: "Se Me Nota (Agarrame)",
    artist: "Chimbala x Omega",
    src: "https://ik.imagekit.io/MidnightClub/WEBSITE%20MIDNIGHT/musics/Chimbala%20x%20Omega%20-%20Se%20Me%20Nota%20-%20(Agarrame)%20-%20(Video%20Oficial)%20-%20ChimbalaHD.mp3"
  },
  {
    title: "I'm About",
    artist: "Chemical Surf feat. Malker",
    src: "https://ik.imagekit.io/MidnightClub/WEBSITE%20MIDNIGHT/musics/Chemical%20Surf%20feat.%20Malker%20-%20I'm%20About%20-%20Chemical%20Surf.mp3?updatedAt=1795139575383"
  }
];

(() => {
  const playerEl = document.getElementById('music-player');
  const audio = document.getElementById('audio-el');
  if (!playerEl || !audio || !TRACKS.length) return;

  const $ = id => document.getElementById(id);
  const playBtns = Array.from(playerEl.querySelectorAll('[data-mp="play"]'));
  const prevBtn = $('prev-btn'), nextBtn = $('next-btn'), muteBtn = $('mute-btn');
  const progressBar = $('progress-bar'), progressWrap = $('progress-wrap');
  const currentTimeEl = $('current-time'), durationEl = $('duration');
  const trackNameEl = $('track-name'), trackArtistEl = $('track-artist');
  const volumeSlider = $('volume-slider'), statusEl = $('player-status');
  const compactBtn = $('mode-compact'), expandedBtn = $('mode-expanded'), bodyEl = $('mp-body');

  const ICON = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg>',
    vol: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h4l5 4v-13l-5 4zM16.5 9a4 4 0 0 1 0 6M18.8 6.5a7.5 7.5 0 0 1 0 11"/></svg>',
    mute: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h4l5 4v-13l-5 4zM17 9.5l4 5M21 9.5l-4 5"/></svg>'
  };

  let currentTrack = 0;
  let autoplayPending = true;

  const fmt = s => {
    if (!Number.isFinite(s) || s < 0) return '0:00';
    const r = Math.floor(s % 60);
    return Math.floor(s / 60) + ':' + (r < 10 ? '0' : '') + r;
  };
  const setStatus = msg => { statusEl.textContent = msg; };

  /* ----- Size modes: the player ALWAYS starts compact (nothing is persisted) ----- */
  function setMode(expanded) {
    playerEl.classList.toggle('collapsed', !expanded);
    compactBtn.setAttribute('aria-pressed', String(!expanded));
    expandedBtn.setAttribute('aria-pressed', String(expanded));
    bodyEl.setAttribute('aria-hidden', String(!expanded));
    bodyEl.inert = !expanded;
  }
  compactBtn.addEventListener('click', () => setMode(false));
  expandedBtn.addEventListener('click', () => setMode(true));
  setMode(false);

  /* ----- Playback UI ----- */
  function renderPlayState() {
    const playing = !audio.paused;
    playerEl.classList.toggle('is-playing', playing);
    playBtns.forEach(b => {
      b.innerHTML = playing ? ICON.pause : ICON.play;
      b.setAttribute('aria-label', playing ? 'Pause music' : 'Play music');
      b.title = playing ? 'Pause music' : 'Play music';
    });
  }
  function renderMute() {
    const muted = audio.muted || audio.volume === 0;
    muteBtn.innerHTML = muted ? ICON.mute : ICON.vol;
    muteBtn.setAttribute('aria-label', muted ? 'Unmute' : 'Mute');
    muteBtn.title = muted ? 'Unmute' : 'Mute';
  }

  function loadTrack(i) {
    currentTrack = (i + TRACKS.length) % TRACKS.length;
    const t = TRACKS[currentTrack];
    audio.src = t.src;
    audio.load();
    trackNameEl.textContent = t.title;
    trackArtistEl.textContent = t.artist || 'MidnightClub';
    progressBar.style.width = '0%';
    currentTimeEl.textContent = '0:00';
    durationEl.textContent = '0:00';
    progressWrap.setAttribute('aria-valuenow', '0');
  }

  async function play() {
    try {
      await audio.play();
      return true;
    } catch (err) {
      renderPlayState();
      if (err && err.name === 'NotAllowedError') return false;
      setStatus('Playback could not start. Check your connection and try again.');
      return false;
    }
  }
  function pause() { audio.pause(); }
  function toggle() { autoplayPending = false; audio.paused ? play() : pause(); }
  function step(delta) { autoplayPending = false; loadTrack(currentTrack + delta); play(); }

  playBtns.forEach(b => b.addEventListener('click', toggle));
  nextBtn.addEventListener('click', () => step(1));
  prevBtn.addEventListener('click', () => step(-1));

  /* ----- Audio events ----- */
  audio.addEventListener('play', renderPlayState);
  audio.addEventListener('pause', () => { renderPlayState(); if (!audio.ended) setStatus('Paused.'); });
  audio.addEventListener('playing', () => { renderPlayState(); setStatus('Now playing: ' + TRACKS[currentTrack].title); });
  audio.addEventListener('waiting', () => setStatus('Buffering…'));
  audio.addEventListener('ended', () => step(1));
  let failures = 0;
  audio.addEventListener('error', () => {
    renderPlayState();
    if (++failures >= TRACKS.length) { setStatus('Unable to load the music. Check your connection.'); return; }
    setStatus('Unable to load this track. Skipping…');
    setTimeout(() => step(1), 1200);
  });
  audio.addEventListener('playing', () => { failures = 0; });
  audio.addEventListener('loadedmetadata', () => {
    durationEl.textContent = fmt(audio.duration);
    progressWrap.setAttribute('aria-valuemax', String(Math.floor(audio.duration || 0)));
  });
  audio.addEventListener('timeupdate', () => {
    if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;
    progressBar.style.width = Math.min(100, (audio.currentTime / audio.duration) * 100) + '%';
    currentTimeEl.textContent = fmt(audio.currentTime);
    progressWrap.setAttribute('aria-valuenow', String(Math.floor(audio.currentTime)));
    progressWrap.setAttribute('aria-valuetext', fmt(audio.currentTime) + ' of ' + fmt(audio.duration));
  });
  audio.addEventListener('volumechange', renderMute);

  /* ----- Seek & volume ----- */
  progressWrap.addEventListener('click', e => {
    if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;
    const r = progressWrap.getBoundingClientRect();
    audio.currentTime = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * audio.duration;
  });
  progressWrap.addEventListener('keydown', e => {
    if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;
    const d = e.shiftKey ? 15 : 5;
    if (e.key === 'ArrowLeft') audio.currentTime = Math.max(0, audio.currentTime - d);
    else if (e.key === 'ArrowRight') audio.currentTime = Math.min(audio.duration, audio.currentTime + d);
    else if (e.key === 'Home') audio.currentTime = 0;
    else if (e.key === 'End') audio.currentTime = audio.duration;
    else return;
    e.preventDefault();
  });
  const applyVolume = () => {
    const v = Number(volumeSlider.value) / 100;
    audio.volume = v;
    audio.muted = false;
    volumeSlider.style.setProperty('--fill', volumeSlider.value + '%');
  };
  volumeSlider.addEventListener('input', applyVolume);
  muteBtn.addEventListener('click', () => { audio.muted = !audio.muted; });
  applyVolume();

  /* ----- Only one Midnight Radio at a time across open tabs -----
     Links open in new tabs, so a visitor can end up with several home pages.
     A freshly opened home tab stays silent if another one is already playing,
     and pressing play in one tab pauses the others. */
  const channel = 'BroadcastChannel' in window ? new BroadcastChannel('midnight-radio') : null;
  let otherTabPlaying = false;
  if (channel) {
    channel.onmessage = ({ data }) => {
      if (data === 'hello' && !audio.paused) channel.postMessage('busy');
      else if (data === 'busy') otherTabPlaying = true;
      else if (data === 'playing' && !audio.paused) { pause(); setStatus('Paused — Midnight Radio is playing in another tab.'); }
    };
    audio.addEventListener('playing', () => channel.postMessage('playing'));
  }

  /* ----- Autoplay on page load -----
     Browsers block sound until the visitor interacts with the page. We try right away;
     if the browser refuses, playback starts on the very first click, tap or key press. */
  function armGestureFallback() {
    setStatus('Tap anywhere to start the music.');
    const events = ['pointerdown', 'keydown', 'touchstart'];
    const start = async e => {
      // play / prev / next handle themselves; don't double-trigger them
      if (e.target.closest && e.target.closest('[data-mp="play"], #prev-btn, #next-btn')) return;
      if (!autoplayPending) { events.forEach(e => document.removeEventListener(e, start, true)); return; }
      if (await play()) {
        autoplayPending = false;
        events.forEach(e => document.removeEventListener(e, start, true));
      }
    };
    events.forEach(e => document.addEventListener(e, start, true));
  }
  async function autoplay() {
    if (otherTabPlaying) { autoplayPending = false; setStatus('Midnight Radio is already playing in another tab.'); return; }
    if (!(await play())) armGestureFallback();
  }

  loadTrack(0);
  renderPlayState();
  renderMute();
  if (channel) channel.postMessage('hello');
  setTimeout(autoplay, channel ? 180 : 0);
})();
