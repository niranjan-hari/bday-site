/* ==========================================================================
   Persistent Floating Background Music Player
   - Starts softly only after first user interaction (browser autoplay-safe)
   - Never restarts during SPA chapter navigation on HTTP/GitHub Pages
   - Persists time, volume & play state across hard reloads (file:// fallback)
   - Handles missing assets/music/our-song.mp3 gracefully with zero breakage
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEY = 'prabha_music_state_v1';
  const cfg = (window.PRABHA_CONFIG && window.PRABHA_CONFIG.music) || {
    src: 'images/our-song.mp4',
    title: 'Our Song',
    subtitle: 'Tap to play · For Prabha'
  };

  let audio = null;
  let playerEl = null;
  let toggleBtn = null;
  let statusEl = null;
  let toastEl = null;
  let volInput = null;
  let fileMissing = false;
  let isPlaying = false;
  let toastTimer = null;

  function loadState() {
    try {
      return JSON.parse(sessionStorage.getItem(STORAGE_KEY) || '{}');
    } catch {
      return {};
    }
  }

  function saveState() {
    if (!audio) return;
    try {
      sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          playing: isPlaying,
          volume: audio.volume,
          time: audio.currentTime || 0,
          missing: fileMissing
        })
      );
    } catch {
      // Ignore storage quota / privacy mode issues
    }
  }

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 3600);
  }

  function updateUI() {
    if (!playerEl || !toggleBtn || !statusEl) return;
    playerEl.classList.toggle('is-playing', isPlaying);
    toggleBtn.setAttribute('aria-label', isPlaying ? 'Pause background music' : 'Play background music');
    toggleBtn.setAttribute('aria-pressed', String(isPlaying));

    toggleBtn.innerHTML = isPlaying
      ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>'
      : '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.14v14l11-7-11-7z"/></svg>';

    if (fileMissing) {
      statusEl.textContent = 'Song unavailable';
    } else if (isPlaying) {
      statusEl.textContent = 'Playing for Kunja';
    } else {
      statusEl.textContent = cfg.subtitle;
    }
  }

  function tryPlay(silentIfMissing = false) {
    if (!audio) return Promise.resolve(false);
    if (fileMissing) {
      if (!silentIfMissing) {
        showToast('Could not load images/our-song.mp4.');
      }
      return Promise.resolve(false);
    }

    return audio
      .play()
      .then(() => {
        isPlaying = true;
        updateUI();
        saveState();
        return true;
      })
      .catch(() => {
        // Could be missing audio file or autoplay restriction
        if (audio.error) {
          fileMissing = true;
          if (!silentIfMissing) {
            showToast('Could not load images/our-song.mp4.');
          }
        }
        isPlaying = false;
        updateUI();
        saveState();
        return false;
      });
  }

  function pause() {
    if (!audio) return;
    audio.pause();
    isPlaying = false;
    updateUI();
    saveState();
  }

  function toggle() {
    if (isPlaying) {
      pause();
    } else {
      tryPlay(false);
    }
  }

  function init() {
    if (document.getElementById('floating-music-player')) return;

    const saved = loadState();

    audio = document.createElement('audio');
    audio.id = 'bg-music-audio';
    audio.src = cfg.src;
    audio.loop = true;
    audio.preload = 'metadata';
    audio.volume = typeof saved.volume === 'number' ? saved.volume : 0.45;

    audio.addEventListener('error', () => {
      fileMissing = true;
      isPlaying = false;
      updateUI();
    });

    audio.addEventListener('loadedmetadata', () => {
      fileMissing = false;
      if (saved.time && saved.time < audio.duration) {
        try {
          audio.currentTime = saved.time;
        } catch {
          // Ignore seek errors
        }
      }
      updateUI();
    });

    playerEl = document.createElement('aside');
    playerEl.id = 'floating-music-player';
    playerEl.className = 'music-player';
    playerEl.setAttribute('aria-label', 'Background music player');

    playerEl.innerHTML = `
      <button type="button" class="music-toggle-btn" aria-label="Play background music" aria-pressed="false"></button>
      <div class="music-eq" aria-hidden="true"><span></span><span></span><span></span></div>
      <div class="music-meta">
        <span class="music-title">${cfg.title}</span>
        <span class="music-status">${cfg.subtitle}</span>
      </div>
      <input type="range" class="music-volume" min="0" max="1" step="0.05" value="${audio.volume}" aria-label="Music volume">
    `;

    toastEl = document.createElement('div');
    toastEl.className = 'music-toast';
    toastEl.setAttribute('role', 'status');
    toastEl.setAttribute('aria-live', 'polite');

    document.body.appendChild(audio);
    document.body.appendChild(playerEl);
    document.body.appendChild(toastEl);

    toggleBtn = playerEl.querySelector('.music-toggle-btn');
    statusEl = playerEl.querySelector('.music-status');
    volInput = playerEl.querySelector('.music-volume');

    toggleBtn.addEventListener('click', toggle);
    volInput.addEventListener('input', (e) => {
      audio.volume = parseFloat(e.target.value);
      saveState();
    });

    // Save position gently during playback / page unload
    setInterval(() => {
      if (isPlaying) saveState();
    }, 2500);
    window.addEventListener('pagehide', saveState);

    updateUI();

    // Resume playback if Prabha already started music on a previous page (file:// fallback)
    if (saved.playing && !saved.missing) {
      tryPlay(true);
    }
  }

  window.PrabhaMusic = {
    init,
    toggle,
    pause,
    startOnInteraction() {
      if (!isPlaying && !fileMissing) {
        tryPlay(true);
      }
    }
  };
})();
