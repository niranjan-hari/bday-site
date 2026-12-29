(function () {
  'use strict';

  const escapeHtml = (str) =>
    String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  let currentIndex = 0;
  let memoriesList = [];
  let keyListenerBound = false;

  function buildPlaceholderHTML(path, label) {
    return `
      <div class="media-placeholder">
        <div class="placeholder-icon" aria-hidden="true">♡</div>
        <div class="placeholder-label">${escapeHtml(label)}</div>
        <span class="placeholder-path">${escapeHtml(path)}</span>
      </div>
    `;
  }

  function ensureLightbox() {
    let lb = document.getElementById('memory-lightbox');
    if (lb) return lb;

    lb = document.createElement('div');
    lb.id = 'memory-lightbox';
    lb.className = 'lightbox';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.setAttribute('aria-label', 'Memory photo viewer');
    lb.innerHTML = `
      <button type="button" class="lightbox-close" aria-label="Close photo viewer">×</button>
      <button type="button" class="lightbox-nav lightbox-prev" aria-label="Previous memory">‹</button>
      <button type="button" class="lightbox-nav lightbox-next" aria-label="Next memory">›</button>
      <div class="lightbox-dialog">
        <div class="lightbox-stage" id="lightbox-stage"></div>
        <div class="lightbox-info">
          <div class="lightbox-counter" id="lightbox-counter"></div>
          <p class="lightbox-caption" id="lightbox-caption"></p>
          <p class="lightbox-note" id="lightbox-note"></p>
        </div>
      </div>
    `;
    document.body.appendChild(lb);

    lb.querySelector('.lightbox-close').addEventListener('click', closeLightbox);
    lb.querySelector('.lightbox-prev').addEventListener('click', () => stepLightbox(-1));
    lb.querySelector('.lightbox-next').addEventListener('click', () => stepLightbox(1));
    lb.addEventListener('click', (e) => {
      if (e.target === lb) closeLightbox();
    });

    // Touch swipe inside lightbox
    let touchStartX = 0;
    const stage = lb.querySelector('#lightbox-stage');
    stage.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].clientX;
    }, { passive: true });
    stage.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 48) {
        stepLightbox(dx < 0 ? 1 : -1);
      }
    }, { passive: true });

    if (!keyListenerBound) {
      keyListenerBound = true;
      document.addEventListener('keydown', (e) => {
        const box = document.getElementById('memory-lightbox');
        if (!box || !box.classList.contains('open')) return;
        if (e.key === 'Escape') closeLightbox();
        if (e.key === 'ArrowRight') stepLightbox(1);
        if (e.key === 'ArrowLeft') stepLightbox(-1);
      });
    }

    return lb;
  }

  function renderLightboxSlide(index) {
    const lb = ensureLightbox();
    const item = memoriesList[index];
    if (!item) return;

    const stage = lb.querySelector('#lightbox-stage');
    const counter = lb.querySelector('#lightbox-counter');
    const caption = lb.querySelector('#lightbox-caption');
    const note = lb.querySelector('#lightbox-note');

    const num = String(index + 1).padStart(2, '0');
    const total = String(memoriesList.length).padStart(2, '0');
    counter.textContent = `Memory ${num} of ${total} · ${item.title}`;
    caption.textContent = item.caption;
    note.textContent = item.note;

    stage.innerHTML = '';
    const img = document.createElement('img');
    img.src = item.src;
    img.alt = item.title + ' — ' + item.caption;
    img.onerror = () => {
      stage.innerHTML = buildPlaceholderHTML(item.src, `Add your photo for "${item.title}"`);
    };
    stage.appendChild(img);
  }

  function openLightbox(index) {
    currentIndex = index;
    const lb = ensureLightbox();
    renderLightboxSlide(currentIndex);
    lb.classList.add('open');
    document.body.classList.add('no-scroll');
    lb.querySelector('.lightbox-close').focus();
  }

  function closeLightbox() {
    const lb = document.getElementById('memory-lightbox');
    if (!lb) return;
    lb.classList.remove('open');
    document.body.classList.remove('no-scroll');
  }

  function stepLightbox(dir) {
    if (!memoriesList.length) return;
    currentIndex = (currentIndex + dir + memoriesList.length) % memoriesList.length;
    renderLightboxSlide(currentIndex);
  }

  function initMemories() {
    const grid = document.getElementById('memories-grid');
    if (!grid) return;

    memoriesList = (window.PRABHA_CONFIG && window.PRABHA_CONFIG.memories) || [];
    grid.innerHTML = '';

    memoriesList.forEach((item, idx) => {
      const num = String(idx + 1).padStart(2, '0');
      const card = document.createElement('article');
      card.className = `memory-card ${item.size || 'size-square'} ${item.style === 'polaroid' ? 'style-polaroid' : ''} reveal`;
      card.dataset.tilt = item.tilt || 'none';
      card.setAttribute('tabindex', '0');
      card.setAttribute('role', 'button');
      card.setAttribute('aria-label', `Open memory ${num}: ${item.title}`);

      card.innerHTML = `
        ${item.tape ? '<span class="memory-tape" aria-hidden="true"></span>' : ''}
        <div class="memory-frame">
          <div class="memory-media">
            <img src="${escapeHtml(item.src)}" alt="${escapeHtml(item.title)}" loading="lazy" decoding="async">
          </div>
          <div class="memory-meta">
            <div class="memory-meta-top">
              <span class="memory-index">No. ${num} · ${escapeHtml(item.title)}</span>
              <span class="memory-heart" aria-hidden="true">♥</span>
            </div>
            <p class="memory-caption">${escapeHtml(item.caption)}</p>
            <p class="memory-note">${escapeHtml(item.note)}</p>
          </div>
        </div>
      `;

      const media = card.querySelector('.memory-media');
      const img = media.querySelector('img');
      img.addEventListener('error', () => {
        img.remove();
        media.innerHTML = buildPlaceholderHTML(item.src, `Add memory-${num}.jpg`);
      });

      card.addEventListener('click', () => openLightbox(idx));
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openLightbox(idx);
        }
      });

      grid.appendChild(card);
    });

    if (window.PrabhaAnimations) {
      window.PrabhaAnimations.initScrollReveals(grid);
    }
  }

  /* ------------------------------------------------------------------------
     Video Memories Gallery
     ------------------------------------------------------------------------ */
  function initVideos() {
    const grid = document.getElementById('videos-grid');
    if (!grid) return;

    const videosList = (window.PRABHA_CONFIG && window.PRABHA_CONFIG.videos) || [];
    grid.innerHTML = '';

    videosList.forEach((item, idx) => {
      const num = String(idx + 1).padStart(2, '0');
      const card = document.createElement('article');
      card.className = 'video-card reveal';

      card.innerHTML = `
        <div class="video-frame">
          <video preload="metadata" playsinline controlsList="nodownload">
            <source src="${escapeHtml(item.src)}" type="video/mp4">
          </video>
          <div class="video-play-overlay">
            <button type="button" class="video-play-btn" aria-label="Play video ${num}: ${escapeHtml(item.title)}">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.14v14l11-7-11-7z"/></svg>
            </button>
          </div>
        </div>
        <div class="video-meta">
          <div class="video-meta-top">
            <span class="video-reel-label">${escapeHtml(item.reel)}</span>
            <div class="video-actions-mini">
              <button type="button" class="video-mini-btn btn-play-toggle">Play</button>
              <button type="button" class="video-mini-btn btn-fullscreen">Fullscreen</button>
            </div>
          </div>
          <h3 class="video-caption">${escapeHtml(item.title)}</h3>
          <p class="video-note">${escapeHtml(item.caption)}</p>
        </div>
      `;

      const frame = card.querySelector('.video-frame');
      const video = frame.querySelector('video');
      const source = video.querySelector('source');
      const overlay = frame.querySelector('.video-play-overlay');
      const playOverlayBtn = frame.querySelector('.video-play-btn');
      const playToggleBtn = card.querySelector('.btn-play-toggle');
      const fsBtn = card.querySelector('.btn-fullscreen');

      let isMissing = false;

      function markMissing() {
        if (isMissing) return;
        isMissing = true;
        overlay.remove();
        video.remove();
        frame.innerHTML = buildPlaceholderHTML(item.src, `Add memory-video-${num}.mp4`);
        playToggleBtn.textContent = 'Add Video';
        playToggleBtn.disabled = true;
        playToggleBtn.style.opacity = '0.5';
        fsBtn.disabled = true;
        fsBtn.style.opacity = '0.5';
      }

      // Catch missing MP4 reliably on both <source> and <video>
      source.addEventListener('error', markMissing);
      video.addEventListener('error', markMissing);

      function togglePlayback() {
        if (isMissing) return;
        if (video.paused) {
          // Pause any other playing videos first
          grid.querySelectorAll('video').forEach((other) => {
            if (other !== video && !other.paused) other.pause();
          });
          // Softly pause background music while a video memory plays
          if (window.PrabhaMusic && typeof window.PrabhaMusic.pause === 'function') {
            window.PrabhaMusic.pause();
          }
          video.play().catch(markMissing);
        } else {
          video.pause();
        }
      }

      video.addEventListener('play', () => {
        overlay.classList.add('is-hidden');
        playToggleBtn.textContent = 'Pause';
        video.controls = true;
      });
      video.addEventListener('pause', () => {
        overlay.classList.remove('is-hidden');
        playToggleBtn.textContent = 'Play';
      });
      video.addEventListener('ended', () => {
        overlay.classList.remove('is-hidden');
        playToggleBtn.textContent = 'Replay';
      });

      playOverlayBtn.addEventListener('click', togglePlayback);
      playToggleBtn.addEventListener('click', togglePlayback);
      fsBtn.addEventListener('click', () => {
        if (isMissing) return;
        if (video.requestFullscreen) {
          video.requestFullscreen();
        } else if (video.webkitEnterFullscreen) {
          video.webkitEnterFullscreen();
        }
      });

      grid.appendChild(card);
    });

    if (window.PrabhaAnimations) {
      window.PrabhaAnimations.initScrollReveals(grid);
    }
  }

  window.PrabhaGallery = {
    initMemories,
    initVideos,
    closeLightbox
  };
})();
