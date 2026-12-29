/* ==========================================================================
   Ambient Particles, Cursor Glow, Scroll Reveals, Heart Bursts & Fireworks
   Respects prefers-reduced-motion & keeps mobile performance silky smooth.
   ========================================================================== */

(function () {
  'use strict';

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouch = window.matchMedia('(hover: none) and (pointer: coarse)').matches;

  /* ------------------------------------------------------------------------
     1. Ambient Background Canvas (Floating subtle hearts + gold/rose embers)
     ------------------------------------------------------------------------ */
  function initAmbientCanvas() {
    if (prefersReduced) return;
    let canvas = document.getElementById('ambient-canvas');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.id = 'ambient-canvas';
      canvas.setAttribute('aria-hidden', 'true');
      document.body.prepend(canvas);
    }
    if (canvas.dataset.initialized === 'true') return;
    canvas.dataset.initialized = 'true';

    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    let particles = [];
    const maxCount = isTouch ? 24 : 44;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function makeParticle(randomY) {
      const isHeart = Math.random() < 0.24;
      const palette = [
        'rgba(244, 166, 184,',
        'rgba(216, 176, 120,',
        'rgba(193, 18, 63,',
        'rgba(255, 245, 245,'
      ];
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : height + 24,
        size: isHeart ? 5 + Math.random() * 7 : 1.1 + Math.random() * 2.4,
        speedY: 0.16 + Math.random() * 0.42,
        speedX: (Math.random() - 0.5) * 0.24,
        driftPhase: Math.random() * Math.PI * 2,
        alpha: isHeart ? 0.1 + Math.random() * 0.18 : 0.12 + Math.random() * 0.34,
        color: isHeart
          ? (Math.random() < 0.55 ? 'rgba(193, 18, 63,' : 'rgba(244, 166, 184,')
          : palette[Math.floor(Math.random() * palette.length)],
        isHeart
      };
    }

    function drawHeart(x, y, size, color, alpha) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(size / 14, size / 14);
      ctx.beginPath();
      ctx.moveTo(0, 4);
      ctx.bezierCurveTo(-1, -2, -10, -4, -10, 3);
      ctx.bezierCurveTo(-10, 9, -2, 13, 0, 16);
      ctx.bezierCurveTo(2, 13, 10, 9, 10, 3);
      ctx.bezierCurveTo(10, -4, 1, -2, 0, 4);
      ctx.closePath();
      ctx.fillStyle = color + alpha + ')';
      ctx.fill();
      ctx.restore();
    }

    resize();
    particles = Array.from({ length: maxCount }, () => makeParticle(true));
    window.addEventListener('resize', resize, { passive: true });

    let frameId = null;
    function tick() {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.driftPhase += 0.008;
        p.y -= p.speedY;
        p.x += p.speedX + Math.sin(p.driftPhase) * 0.2;

        if (p.y < -30 || p.x < -30 || p.x > width + 30) {
          particles[i] = makeParticle(false);
          continue;
        }

        if (p.isHeart) {
          drawHeart(p.x, p.y, p.size, p.color, p.alpha);
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fillStyle = p.color + p.alpha + ')';
          ctx.fill();
        }
      }
      frameId = requestAnimationFrame(tick);
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden && frameId) {
        cancelAnimationFrame(frameId);
        frameId = null;
      } else if (!document.hidden && !frameId) {
        tick();
      }
    });

    tick();
  }

  /* ------------------------------------------------------------------------
     2. Soft Cursor Glow (Desktop Fine Pointer)
     ------------------------------------------------------------------------ */
  function initCursorGlow() {
    if (prefersReduced || isTouch) return;
    let glow = document.querySelector('.cursor-glow');
    if (!glow) {
      glow = document.createElement('div');
      glow.className = 'cursor-glow';
      glow.setAttribute('aria-hidden', 'true');
      document.body.appendChild(glow);
    }
    if (glow.dataset.initialized === 'true') return;
    glow.dataset.initialized = 'true';

    let mouseX = -300;
    let mouseY = -300;
    let curX = -300;
    let curY = -300;
    let visible = false;

    window.addEventListener('pointermove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!visible) {
        visible = true;
        glow.style.opacity = '1';
      }
    }, { passive: true });

    document.addEventListener('mouseleave', () => {
      visible = false;
      glow.style.opacity = '0';
    });

    function animate() {
      curX += (mouseX - curX) * 0.14;
      curY += (mouseY - curY) * 0.14;
      glow.style.left = curX + 'px';
      glow.style.top = curY + 'px';
      requestAnimationFrame(animate);
    }
    animate();
  }

  /* ------------------------------------------------------------------------
     3. Scroll Reveal Observer
     ------------------------------------------------------------------------ */
  function initScrollReveals(root = document) {
    const items = root.querySelectorAll('.reveal');
    if (!items.length) return;

    if (prefersReduced || !('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('in-view'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -36px 0px' }
    );

    items.forEach((el) => observer.observe(el));
  }

  /* ------------------------------------------------------------------------
     4. Heart Burst Emitter (For envelope, cards, wish & big hug finale!)
     ------------------------------------------------------------------------ */
  function spawnHeartBurst({ count = 20, originX = null, originY = null, fullScreen = false } = {}) {
    if (prefersReduced) return;

    let layer = document.querySelector('.heart-burst-layer');
    if (!layer) {
      layer = document.createElement('div');
      layer.className = 'heart-burst-layer';
      layer.setAttribute('aria-hidden', 'true');
      document.body.appendChild(layer);
    }

    const glyphs = ['❤', '♥', '✦', '💕', '💗'];
    const colors = ['#E01E51', '#C1123F', '#F4A6B8', '#D8B078', '#FFF5F5'];

    for (let i = 0; i < count; i++) {
      const el = document.createElement('span');
      el.className = 'floating-burst-heart';
      el.textContent = glyphs[Math.floor(Math.random() * glyphs.length)];

      const startX = fullScreen
        ? Math.random() * window.innerWidth
        : (originX ?? window.innerWidth / 2) + (Math.random() - 0.5) * 40;
      const startY = fullScreen
        ? window.innerHeight + 20 + Math.random() * 80
        : (originY ?? window.innerHeight / 2) + (Math.random() - 0.5) * 30;

      const size = 14 + Math.random() * (fullScreen ? 26 : 18);
      el.style.left = startX + 'px';
      el.style.top = startY + 'px';
      el.style.fontSize = size + 'px';
      el.style.color = colors[Math.floor(Math.random() * colors.length)];
      el.style.filter = 'drop-shadow(0 0 8px rgba(193, 18, 63, 0.5))';

      layer.appendChild(el);

      const dx = fullScreen ? (Math.random() - 0.5) * 140 : (Math.random() - 0.5) * 260;
      const dy = fullScreen ? -(window.innerHeight + 180 + Math.random() * 140) : -(120 + Math.random() * 220);
      const rot = (Math.random() - 0.5) * 70;
      const duration = fullScreen ? 2800 + Math.random() * 2200 : 1200 + Math.random() * 900;
      const delay = fullScreen ? Math.random() * 750 : Math.random() * 120;

      const anim = el.animate(
        [
          { transform: 'translate(-50%, -50%) scale(0.4) rotate(0deg)', opacity: 0 },
          { transform: `translate(calc(-50% + ${dx * 0.25}px), calc(-50% + ${dy * 0.25}px)) scale(1.1) rotate(${rot * 0.3}deg)`, opacity: 1, offset: 0.22 },
          { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(0.85) rotate(${rot}deg)`, opacity: 0 }
        ],
        { duration, delay, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' }
      );

      anim.onfinish = () => el.remove();
    }
  }

  /* ------------------------------------------------------------------------
     5. Fireworks & Confetti Engine (Birthday Celebration Page)
     ------------------------------------------------------------------------ */
  let fireworksController = null;

  function initFireworks() {
    const canvas = document.getElementById('fireworks-canvas');
    if (!canvas || prefersReduced) return null;

    if (fireworksController && fireworksController.canvas === canvas) {
      return fireworksController;
    }

    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    let sparks = [];
    let confetti = [];
    let active = true;
    let rafId = null;
    let launchTimer = null;

    const palette = ['#C1123F', '#E01E51', '#F4A6B8', '#D8B078', '#FFF5F5', '#FF8BA7'];

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function launchFirework(x, y, count = 42) {
      const cx = x ?? width * (0.18 + Math.random() * 0.64);
      const cy = y ?? height * (0.14 + Math.random() * 0.36);
      const color = palette[Math.floor(Math.random() * palette.length)];
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
        const speed = 1.6 + Math.random() * 3.8;
        sparks.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          decay: 0.012 + Math.random() * 0.014,
          size: 1.8 + Math.random() * 2.2,
          color: Math.random() < 0.3 ? '#FFF5F5' : color
        });
      }
    }

    function dropConfetti(count = 75) {
      for (let i = 0; i < count; i++) {
        confetti.push({
          x: Math.random() * width,
          y: -15 - Math.random() * 140,
          w: 5 + Math.random() * 6,
          h: 8 + Math.random() * 7,
          vx: (Math.random() - 0.5) * 2.2,
          vy: 1.8 + Math.random() * 2.8,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.14,
          color: palette[Math.floor(Math.random() * palette.length)],
          alpha: 0.9
        });
      }
    }

    function loop() {
      if (!active || !document.body.contains(canvas)) {
        active = false;
        if (launchTimer) clearInterval(launchTimer);
        return;
      }

      ctx.clearRect(0, 0, width, height);

      // Update sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.045;
        s.vx *= 0.985;
        s.life -= s.decay;
        if (s.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = s.life;
        ctx.fillStyle = s.color;
        ctx.shadowColor = s.color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Update confetti
      for (let i = confetti.length - 1; i >= 0; i--) {
        const c = confetti[i];
        c.x += c.vx + Math.sin(c.y * 0.02) * 0.5;
        c.y += c.vy;
        c.rot += c.vrot;
        if (c.y > height + 30) {
          confetti.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rot);
        ctx.globalAlpha = c.alpha;
        ctx.fillStyle = c.color;
        ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
        ctx.restore();
      }

      rafId = requestAnimationFrame(loop);
    }

    resize();
    window.addEventListener('resize', resize, { passive: true });

    // Gentle celebratory opening burst
    setTimeout(() => launchFirework(width * 0.28, height * 0.22, 36), 350);
    setTimeout(() => launchFirework(width * 0.72, height * 0.26, 36), 950);
    launchTimer = setInterval(() => {
      if (!document.hidden && sparks.length < 180) {
        launchFirework();
      }
    }, 3400);

    loop();

    fireworksController = {
      canvas,
      celebrate() {
        dropConfetti(isTouch ? 70 : 120);
        launchFirework(width * 0.5, height * 0.22, 56);
        setTimeout(() => launchFirework(width * 0.24, height * 0.3, 46), 240);
        setTimeout(() => launchFirework(width * 0.76, height * 0.28, 46), 460);
        setTimeout(() => launchFirework(width * 0.42, height * 0.18, 42), 820);
      },
      destroy() {
        active = false;
        if (rafId) cancelAnimationFrame(rafId);
        if (launchTimer) clearInterval(launchTimer);
        window.removeEventListener('resize', resize);
      }
    };

    return fireworksController;
  }

  window.PrabhaAnimations = {
    initAmbientCanvas,
    initCursorGlow,
    initScrollReveals,
    spawnHeartBurst,
    initFireworks
  };
})();
