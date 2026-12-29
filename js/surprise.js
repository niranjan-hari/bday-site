(function () {
  'use strict';

  const SHOWN_KEY = 'prabha_exit_surprise_shown_v1';
  const VISITED_KEY = 'prabha_pages_visited_v1';
  const START_TIME_KEY = 'prabha_session_start_v1';

  let overlayEl = null;
  let hiddenAt = null;
  let isOpen = false;

  function recordVisit() {
    try {
      const visited = JSON.parse(sessionStorage.getItem(VISITED_KEY) || '[]');
      const current = document.body.dataset.page || 'welcome';
      if (!visited.includes(current)) {
        visited.push(current);
        sessionStorage.setItem(VISITED_KEY, JSON.stringify(visited));
      }
      if (!sessionStorage.getItem(START_TIME_KEY)) {
        sessionStorage.setItem(START_TIME_KEY, String(Date.now()));
      }
      return visited.length;
    } catch {
      return 1;
    }
  }

  function hasBeenShown() {
    try {
      return sessionStorage.getItem(SHOWN_KEY) === 'true';
    } catch {
      return false;
    }
  }

  function markShown() {
    try {
      sessionStorage.setItem(SHOWN_KEY, 'true');
    } catch {
      // Ignore
    }
  }

  function buildOverlay() {
    if (overlayEl) return overlayEl;
    overlayEl = document.getElementById('exit-surprise-overlay');
    if (overlayEl) return overlayEl;

    overlayEl = document.createElement('div');
    overlayEl.id = 'exit-surprise-overlay';
    overlayEl.className = 'exit-surprise-overlay';
    overlayEl.setAttribute('role', 'dialog');
    overlayEl.setAttribute('aria-modal', 'true');
    overlayEl.setAttribute('aria-labelledby', 'exit-surprise-title');

    overlayEl.innerHTML = `
      <button type="button" class="exit-surprise-close" aria-label="Close surprise message">×</button>
      <div class="exit-surprise-card">
        <div class="exit-heart-glow" aria-hidden="true">
          <svg viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>
        </div>

        <div id="exit-message-stage">
          <h2 class="exit-surprise-title" id="exit-surprise-title">Wait, my Papu... ❤️</h2>
          <div class="exit-surprise-text">
            <p>Before you go, Kunjaa I have one last thing to tell you.</p>
            <p>I know you've reached the end of this little world, but there's something I hope you carry with you long after you close this page.</p>
            <p>You are one of the most beautiful parts of my life, Prabha.</p>
            <p>If I could make one birthday wish for myself, it would be to see you smile on countless more birthdays, to create a thousand more memories together, and to keep finding new reasons to fall in love with you.</p>
            <p>You deserve all the happiness this world can offer.</p>
            <p>And if you ever wonder how much you mean to me, remember this:</p>
            <p class="exit-surprise-highlight">Out of all the people in this world, I'm so lucky that I get to call you MY KUNJA.</p>
            <p>Since 30 September 2022, you've been my favourite story.</p>
            <p>Happy Birthday once again, Papu.</p>
            <p class="exit-surprise-highlight">Forever your Balu. ❤️</p>
          </div>
          <p class="exit-hug-prompt">One last hug before you go?</p>
          <button type="button" class="btn btn-primary" id="btn-send-hug">Sending you the biggest hug ❤️</button>
        </div>

        <div class="exit-hug-finale" id="exit-hug-finale">
          <div class="exit-love-shout">I LOVE YOU, KUNJA! ❤️</div>
          <p class="exit-surprise-text" style="margin-bottom: 8px;">
            Always yours everyday and forever.<br>
            — Your Balu
          </p>
          <div style="display:flex; gap:12px; flex-wrap:wrap; justify-content:center; margin-top:10px;">
            <button type="button" class="btn btn-ghost" id="btn-replay-hearts">More Hugs &amp; Hearts ♥</button>
            <button type="button" class="btn btn-soft" id="btn-close-after-hug">Keep Exploring</button>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(overlayEl);

    const closeBtn = overlayEl.querySelector('.exit-surprise-close');
    const hugBtn = overlayEl.querySelector('#btn-send-hug');
    const msgStage = overlayEl.querySelector('#exit-message-stage');
    const finaleStage = overlayEl.querySelector('#exit-hug-finale');
    const replayBtn = overlayEl.querySelector('#btn-replay-hearts');
    const closeAfterBtn = overlayEl.querySelector('#btn-close-after-hug');

    closeBtn.addEventListener('click', close);
    closeAfterBtn.addEventListener('click', close);
    overlayEl.addEventListener('click', (e) => {
      if (e.target === overlayEl) close();
    });

    hugBtn.addEventListener('click', () => {
      msgStage.style.display = 'none';
      finaleStage.classList.add('show');
      if (window.PrabhaAnimations) {
        window.PrabhaAnimations.spawnHeartBurst({ count: 48, fullScreen: true });
        setTimeout(() => window.PrabhaAnimations.spawnHeartBurst({ count: 32, fullScreen: true }), 420);
      }
    });

    replayBtn.addEventListener('click', () => {
      if (window.PrabhaAnimations) {
        window.PrabhaAnimations.spawnHeartBurst({ count: 42, fullScreen: true });
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isOpen) close();
    });

    return overlayEl;
  }

  function open(manual = false) {
    if (!manual && hasBeenShown()) return;
    const el = buildOverlay();

    // Reset state cleanly so deliberate re-opens feel fresh
    const msgStage = el.querySelector('#exit-message-stage');
    const finaleStage = el.querySelector('#exit-hug-finale');
    msgStage.style.display = 'block';
    finaleStage.classList.remove('show');
    el.scrollTop = 0;

    markShown();
    isOpen = true;
    el.classList.add('open');
    document.body.classList.add('no-scroll');
    el.querySelector('.exit-surprise-close').focus();
  }

  function close() {
    if (!overlayEl) return;
    isOpen = false;
    overlayEl.classList.remove('open');
    document.body.classList.remove('no-scroll');
  }

  function canAutoTrigger() {
    if (hasBeenShown() || isOpen) return false;
    try {
      const visited = JSON.parse(sessionStorage.getItem(VISITED_KEY) || '[]');
      const start = Number(sessionStorage.getItem(START_TIME_KEY) || Date.now());
      const elapsedSec = (Date.now() - start) / 1000;
      return visited.length >= 2 || elapsedSec >= 45;
    } catch {
      return false;
    }
  }

  function init() {
    buildOverlay();
    recordVisit();

    // Guard so listeners are only attached once even during SPA navigation
    if (window.__prabhaExitBound) return;
    window.__prabhaExitBound = true;

    // 1. Trigger gently when she returns after leaving the tab hidden >= 20 seconds
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        hiddenAt = Date.now();
      } else if (hiddenAt) {
        const awaySec = (Date.now() - hiddenAt) / 1000;
        hiddenAt = null;
        if (awaySec >= 20 && canAutoTrigger()) {
          setTimeout(() => open(false), 500);
        }
      }
    });

    // 2. Subtle desktop exit-intent once she has explored the site
    document.addEventListener('mouseleave', (e) => {
      if (e.clientY <= 0 && canAutoTrigger()) {
        open(false);
      }
    });

    // 3. Persist state cleanly on pagehide (never traps browser closing)
    window.addEventListener('pagehide', () => {
      recordVisit();
    });
  }

  window.PrabhaSurprise = {
    init,
    open: () => open(true),
    close,
    recordVisit
  };
})();
