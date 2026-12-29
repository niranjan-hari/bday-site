/* ==========================================================================
   A Little World for Prabha — Main Orchestrator & Page Initializers
   ========================================================================== */

(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     Page 1: Welcome — The Sealed Love Letter
     ------------------------------------------------------------------------ */
  function initWelcomePage() {
    const envBtn = document.getElementById('envelope-trigger');
    const envScene = document.getElementById('envelope-scene');
    const intro = document.getElementById('welcome-intro');
    const instruction = document.getElementById('envelope-instruction');
    const letterCard = document.getElementById('welcome-letter-reveal');
    const skipBtn = document.getElementById('skip-envelope-btn');

    if (!envBtn || !letterCard) return;

    let opened = false;

    function revealLetterInstant() {
      opened = true;
      document.body.classList.add('envelope-opened');
      if (window.PrabhaMusic) window.PrabhaMusic.startOnInteraction();
      if (intro) {
        intro.style.opacity = '0';
        intro.style.transform = 'translateY(-16px)';
        setTimeout(() => { intro.style.display = 'none'; }, 350);
      }
      if (envScene) envScene.style.display = 'none';
      letterCard.classList.add('is-visible', 'is-active');
      letterCard.querySelectorAll('.welcome-letter-body p, .welcome-letter-date, .welcome-letter-cta').forEach((el) => {
        el.classList.add('shown');
      });
    }

    function openEnvelope() {
      if (opened) return;
      opened = true;
      document.body.classList.add('envelope-opened');

      // Start romantic background music after first user interaction
      if (window.PrabhaMusic) window.PrabhaMusic.startOnInteraction();

      const rect = envBtn.getBoundingClientRect();
      const ox = rect.left + rect.width / 2;
      const oy = rect.top + rect.height / 2;

      if (instruction) instruction.style.opacity = '0';
      if (skipBtn) skipBtn.style.opacity = '0';

      // Step 1: Animate & dissolve wax seal
      envBtn.classList.add('is-unsealing', 'is-opened');
      if (window.PrabhaAnimations) {
        window.PrabhaAnimations.spawnHeartBurst({ count: 16, originX: ox, originY: oy });
      }

      // Step 2: Open envelope flap
      setTimeout(() => {
        envBtn.classList.add('is-opening');
      }, 420);

      // Step 3: Letter slowly rises out of envelope
      setTimeout(() => {
        envBtn.classList.add('is-rising');
      }, 980);

      // Step 4: Envelope softly recedes and full letter expands
      setTimeout(() => {
        if (intro) {
          intro.style.opacity = '0';
          intro.style.transform = 'translateY(-18px)';
        }
        if (envScene) {
          envScene.style.opacity = '0';
          envScene.style.transform = 'translateY(28px) scale(0.92)';
        }
      }, 1700);

      setTimeout(() => {
        if (intro) intro.style.display = 'none';
        if (envScene) envScene.style.display = 'none';

        letterCard.classList.add('is-visible');
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            letterCard.classList.add('is-active');
          });
        });

        // Step 5: Reveal message lines warmly one by one
        const paras = letterCard.querySelectorAll('.welcome-letter-body p');
        paras.forEach((p, idx) => {
          setTimeout(() => p.classList.add('shown'), 360 + idx * 520);
        });

        const dateLine = letterCard.querySelector('.welcome-letter-date');
        const cta = letterCard.querySelector('.welcome-letter-cta');
        const tailDelay = 360 + paras.length * 520 + 200;

        setTimeout(() => {
          if (dateLine) dateLine.classList.add('shown');
        }, tailDelay);

        setTimeout(() => {
          if (cta) cta.classList.add('shown');
          if (window.PrabhaAnimations) {
            window.PrabhaAnimations.spawnHeartBurst({ count: 22, fullScreen: false });
          }
        }, tailDelay + 360);
      }, 2180);
    }

    envBtn.addEventListener('click', openEnvelope);
    if (skipBtn) skipBtn.addEventListener('click', revealLetterInstant);
  }

  /* ------------------------------------------------------------------------
     Page 3: Reasons I Love You (18 Interactive Notes + Random Surprise Modal)
     ------------------------------------------------------------------------ */
  function initReasonsPage() {
    const grid = document.getElementById('reasons-grid');
    if (!grid) return;

    const reasons = (window.PRABHA_CONFIG && window.PRABHA_CONFIG.reasons) || [];
    const openedSet = new Set();
    const countEl = document.getElementById('reasons-count');
    const totalEl = document.getElementById('reasons-total');
    const revealAllBtn = document.getElementById('btn-reveal-all');
    const randomBtn = document.getElementById('btn-random-reason');

    if (totalEl) totalEl.textContent = String(reasons.length);

    function updateProgress() {
      if (countEl) countEl.textContent = String(openedSet.size);
    }

    grid.innerHTML = '';

    reasons.forEach((item, idx) => {
      const num = String(idx + 1).padStart(2, '0');
      const card = document.createElement('div');
      card.className = 'reason-card reveal';
      card.setAttribute('role', 'button');
      card.setAttribute('tabindex', '0');
      card.setAttribute('aria-pressed', 'false');
      card.setAttribute('aria-label', `Reveal reason number ${idx + 1}`);

      card.innerHTML = `
        <div class="reason-card-inner">
          <div class="reason-face reason-front">
            <span class="reason-num">${num}</span>
            <span class="reason-tag">${item.tag}</span>
            <span class="reason-seal" aria-hidden="true">♥</span>
            <span class="reason-hint">Tap to open note</span>
          </div>
          <div class="reason-face reason-back">
            <span class="reason-back-num">Reason ${num} · ${item.tag}</span>
            <p class="reason-text">${item.text}</p>
            <span class="reason-subnote">${item.note}</span>
          </div>
        </div>
      `;

      function toggleCard() {
        const revealed = card.classList.toggle('is-revealed');
        card.setAttribute('aria-pressed', String(revealed));
        if (revealed) {
          openedSet.add(idx);
          const rect = card.getBoundingClientRect();
          if (window.PrabhaAnimations) {
            window.PrabhaAnimations.spawnHeartBurst({
              count: 8,
              originX: rect.left + rect.width / 2,
              originY: rect.top + rect.height / 2
            });
          }
        }
        updateProgress();
      }

      card.addEventListener('click', toggleCard);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggleCard();
        }
      });

      grid.appendChild(card);
    });

    if (revealAllBtn) {
      revealAllBtn.addEventListener('click', () => {
        const cards = grid.querySelectorAll('.reason-card');
        const allOpen = openedSet.size === reasons.length;
        cards.forEach((c, i) => {
          if (allOpen) {
            c.classList.remove('is-revealed');
            c.setAttribute('aria-pressed', 'false');
          } else {
            setTimeout(() => {
              c.classList.add('is-revealed');
              c.setAttribute('aria-pressed', 'true');
            }, i * 55);
            openedSet.add(i);
          }
        });
        if (allOpen) {
          openedSet.clear();
          revealAllBtn.textContent = 'Open All Notes';
        } else {
          revealAllBtn.textContent = 'Fold All Notes';
          if (window.PrabhaAnimations) {
            window.PrabhaAnimations.spawnHeartBurst({ count: 24, fullScreen: true });
          }
        }
        updateProgress();
      });
    }

    // Random Surprise Reason Spotlight
    let spotlight = document.getElementById('reason-spotlight');
    if (!spotlight) {
      spotlight = document.createElement('div');
      spotlight.id = 'reason-spotlight';
      spotlight.className = 'reason-spotlight';
      spotlight.setAttribute('role', 'dialog');
      spotlight.setAttribute('aria-modal', 'true');
      spotlight.innerHTML = `
        <div class="reason-spotlight-card">
          <div class="chapter-eyebrow" id="spot-eyebrow">A Random Note</div>
          <p class="reason-text" id="spot-text" style="font-size: clamp(1.45rem, 3vw, 1.9rem); margin: 16px 0 12px;"></p>
          <p class="reason-subnote" id="spot-note" style="font-size: 0.95rem; margin-bottom: 26px;"></p>
          <div style="display:flex; gap:12px; justify-content:center; flex-wrap:wrap;">
            <button type="button" class="btn btn-primary" id="spot-another">Pick Another ♥</button>
            <button type="button" class="btn btn-ghost" id="spot-close">Close</button>
          </div>
        </div>
      `;
      document.body.appendChild(spotlight);

      spotlight.querySelector('#spot-close').addEventListener('click', () => {
        spotlight.classList.remove('open');
      });
      spotlight.addEventListener('click', (e) => {
        if (e.target === spotlight) spotlight.classList.remove('open');
      });
      spotlight.querySelector('#spot-another').addEventListener('click', openRandomSpotlight);
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && spotlight.classList.contains('open')) {
          spotlight.classList.remove('open');
        }
      });
    }

    function openRandomSpotlight() {
      const idx = Math.floor(Math.random() * reasons.length);
      const item = reasons[idx];
      spotlight.querySelector('#spot-eyebrow').textContent = `Reason ${String(idx + 1).padStart(2, '0')} · ${item.tag}`;
      spotlight.querySelector('#spot-text').textContent = item.text;
      spotlight.querySelector('#spot-note').textContent = item.note;
      spotlight.classList.add('open');

      const matchingCard = grid.children[idx];
      if (matchingCard) {
        matchingCard.classList.add('is-revealed');
        matchingCard.setAttribute('aria-pressed', 'true');
        openedSet.add(idx);
        updateProgress();
      }
      if (window.PrabhaAnimations) {
        window.PrabhaAnimations.spawnHeartBurst({ count: 16, fullScreen: false });
      }
    }

    if (randomBtn) randomBtn.addEventListener('click', openRandomSpotlight);

    if (window.PrabhaAnimations) {
      window.PrabhaAnimations.initScrollReveals(grid);
    }
  }

  /* ------------------------------------------------------------------------
     Page 4: A Letter From Balu (Gentle Unfolding Reveal)
     ------------------------------------------------------------------------ */
  function initLetterPage() {
    const paras = document.querySelectorAll('.letter-para');
    const sigBlock = document.querySelector('.letter-signature-block');
    const readAllBtn = document.getElementById('btn-letter-instant');
    const replayBtn = document.getElementById('btn-letter-replay');

    if (!paras.length) return;

    let timers = [];

    function clearTimers() {
      timers.forEach((t) => clearTimeout(t));
      timers = [];
    }

    function showAll() {
      clearTimers();
      paras.forEach((p) => p.classList.add('visible'));
      if (sigBlock) sigBlock.classList.add('visible');
    }

    function playReveal() {
      clearTimers();
      paras.forEach((p) => p.classList.remove('visible'));
      if (sigBlock) sigBlock.classList.remove('visible');

      paras.forEach((p, idx) => {
        timers.push(setTimeout(() => p.classList.add('visible'), 250 + idx * 520));
      });
      timers.push(
        setTimeout(() => {
          if (sigBlock) sigBlock.classList.add('visible');
        }, 350 + paras.length * 520)
      );
    }

    if (readAllBtn) readAllBtn.addEventListener('click', showAll);
    if (replayBtn) replayBtn.addEventListener('click', playReveal);

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      showAll();
    } else {
      playReveal();
    }
  }

  /* ------------------------------------------------------------------------
     Page 5: Birthday Celebration (Fireworks, Cake Candles, Wish & Counter)
     ------------------------------------------------------------------------ */
  function initBirthdayPage() {
    if (window.PrabhaCounter) window.PrabhaCounter.init();
    if (window.PrabhaAnimations) {
      window.__activeFireworks = window.PrabhaAnimations.initFireworks();
    }

    const cake = document.getElementById('birthday-cake');
    const wishBtn = document.getElementById('btn-birthday-wish');
    const relightBtn = document.getElementById('btn-relight-candles');
    const wishReveal = document.getElementById('wish-reveal');

    if (!cake || !wishBtn) return;

    let blown = false;

    function triggerWish() {
      if (!blown) {
        blown = true;
        cake.classList.add('candles-out');
        wishBtn.textContent = 'Make Another Wish ✨';
        if (relightBtn) relightBtn.style.display = 'inline-flex';
      }

      if (wishReveal) {
        wishReveal.classList.add('open');
        requestAnimationFrame(() => {
          requestAnimationFrame(() => wishReveal.classList.add('visible'));
        });
      }

      if (window.__activeFireworks) {
        window.__activeFireworks.celebrate();
      }
      if (window.PrabhaAnimations) {
        const rect = cake.getBoundingClientRect();
        window.PrabhaAnimations.spawnHeartBurst({
          count: 30,
          originX: rect.left + rect.width / 2,
          originY: rect.top + rect.height / 3
        });
      }
    }

    wishBtn.addEventListener('click', triggerWish);

    if (relightBtn) {
      relightBtn.addEventListener('click', () => {
        blown = false;
        cake.classList.remove('candles-out');
        wishBtn.textContent = 'Make a Birthday Wish ✨';
        relightBtn.style.display = 'none';
      });
    }
  }

  /* ------------------------------------------------------------------------
     Page 7: The Final Surprise
     ------------------------------------------------------------------------ */
  function initSurprisePage() {
    const openBtn = document.getElementById('btn-open-final-surprise');
    if (openBtn) {
      openBtn.addEventListener('click', () => {
        if (window.PrabhaSurprise) window.PrabhaSurprise.open();
      });
    }
  }

  /* ------------------------------------------------------------------------
     Master Page Initializer (Called on initial load + SPA chapter swaps)
     ------------------------------------------------------------------------ */
  function initPage(pageId) {
    if (window.PrabhaAnimations) {
      window.PrabhaAnimations.initScrollReveals(document);
    }

    switch (pageId) {
      case 'welcome':
        initWelcomePage();
        break;
      case 'memories':
        if (window.PrabhaGallery) window.PrabhaGallery.initMemories();
        break;
      case 'reasons':
        initReasonsPage();
        break;
      case 'letter':
        initLetterPage();
        break;
      case 'birthday':
        initBirthdayPage();
        break;
      case 'videos':
        if (window.PrabhaGallery) window.PrabhaGallery.initVideos();
        break;
      case 'surprise':
        initSurprisePage();
        break;
      default:
        break;
    }

    // Bind any global "[data-open-surprise]" buttons anywhere on the page
    document.querySelectorAll('[data-open-surprise]').forEach((btn) => {
      if (btn.dataset.bound === 'true') return;
      btn.dataset.bound = 'true';
      btn.addEventListener('click', () => {
        if (window.PrabhaSurprise) window.PrabhaSurprise.open();
      });
    });
  }

  window.PrabhaApp = { initPage };

  document.addEventListener('DOMContentLoaded', () => {
    if (window.PrabhaNav) window.PrabhaNav.init();
    if (window.PrabhaAnimations) {
      window.PrabhaAnimations.initAmbientCanvas();
      window.PrabhaAnimations.initCursorGlow();
    }
    if (window.PrabhaMusic) window.PrabhaMusic.init();
    if (window.PrabhaSurprise) window.PrabhaSurprise.init();

    const pageId = document.body.dataset.page || 'welcome';
    initPage(pageId);
  });
})();
