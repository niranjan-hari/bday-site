
(function () {
  'use strict';

  const CHAPTERS = [
    { id: 'welcome', href: 'index.html', num: 'I', label: 'Letter', title: 'Sealed Letter', sub: 'The Beginning' },
    { id: 'memories', href: 'memories.html', num: 'II', label: 'Memories', title: 'Our Memories', sub: 'Photo Gallery' },
    { id: 'reasons', href: 'reasons.html', num: 'III', label: 'Reasons', title: 'Reasons I Love You', sub: '18 Little Notes' },
    { id: 'letter', href: 'letter.html', num: 'IV', label: 'From Balu', title: 'Letter From Balu', sub: 'Handwritten' },
    { id: 'birthday', href: 'birthday.html', num: 'V', label: 'Birthday', title: 'Celebration', sub: 'Cake & Counter' },
    { id: 'videos', href: 'videos.html', num: 'VI', label: 'Videos', title: 'Video Memories', sub: 'Moving Frames' },
    { id: 'surprise', href: 'surprise.html', num: 'VII', label: 'Surprise', title: 'The Finale', sub: 'One Last Note' }
  ];

  const isHttp = window.location.protocol === 'http:' || window.location.protocol === 'https:';
  let navBar = null;
  let drawer = null;
  let toggleBtn = null;
  let isTransitioning = false;

  function renderNavShell() {
    if (document.getElementById('site-nav')) return;

    const skip = document.createElement('a');
    skip.href = '#page-content';
    skip.className = 'skip-link';
    skip.textContent = 'Skip to story content';
    document.body.prepend(skip);

    const grain = document.createElement('div');
    grain.className = 'film-grain';
    grain.setAttribute('aria-hidden', 'true');
    document.body.prepend(grain);

    const vignette = document.createElement('div');
    vignette.className = 'vignette';
    vignette.setAttribute('aria-hidden', 'true');
    document.body.prepend(vignette);

    navBar = document.createElement('header');
    navBar.id = 'site-nav';
    navBar.className = 'site-nav';
    navBar.setAttribute('role', 'banner');

    const linksHTML = CHAPTERS.map(
      (ch) => `
        <li>
          <a href="${ch.href}" class="nav-link" data-chapter="${ch.id}">
            <span class="chapter-num">${ch.num}.</span>
            <span>${ch.label}</span>
          </a>
        </li>
      `
    ).join('');

    navBar.innerHTML = `
      <a href="index.html" class="nav-brand" aria-label="A Little World for Prabha home">
        <span class="brand-monogram" aria-hidden="true">P&amp;B</span>
        <span class="brand-text">
          <span class="brand-title">Kunjaaaa</span>
          <span class="brand-date">Your bday</span>
        </span>
      </a>
      <nav aria-label="Story chapters">
        <ul class="nav-links">${linksHTML}</ul>
      </nav>
      <button type="button" class="nav-toggle" aria-label="Open chapter menu" aria-expanded="false" aria-controls="mobile-drawer">
        <span></span><span></span><span></span>
      </button>
    `;

    drawer = document.createElement('div');
    drawer.id = 'mobile-drawer';
    drawer.className = 'mobile-drawer';
    drawer.setAttribute('aria-hidden', 'true');

    const drawerLinksHTML = CHAPTERS.map(
      (ch) => `
        <li>
          <a href="${ch.href}" class="mobile-drawer-link" data-chapter="${ch.id}">
            <span class="ch-label">
              <span class="chapter-num">${ch.num}.</span>
              <span class="ch-name">${ch.title}</span>
            </span>
            <span class="ch-sub">${ch.sub}</span>
          </a>
        </li>
      `
    ).join('');

    drawer.innerHTML = `
      <ul class="mobile-drawer-list">${drawerLinksHTML}</ul>
      <div class="mobile-drawer-footer">
        Created with love by your own Balu<br>
        <button type="button" class="btn btn-soft mt-2" id="drawer-surprise-btn" style="margin-top:18px;">Before You Go… ♥</button>
      </div>
    `;

    document.body.appendChild(navBar);
    document.body.appendChild(drawer);

    toggleBtn = navBar.querySelector('.nav-toggle');
    toggleBtn.addEventListener('click', () => {
      setDrawerOpen(!drawer.classList.contains('open'));
    });

    const drawerSurpriseBtn = drawer.querySelector('#drawer-surprise-btn');
    drawerSurpriseBtn.addEventListener('click', () => {
      setDrawerOpen(false);
      if (window.PrabhaSurprise) window.PrabhaSurprise.open();
    });

    window.addEventListener('scroll', () => {
      navBar.classList.toggle('scrolled', window.scrollY > 24);
    }, { passive: true });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawer.classList.contains('open')) {
        setDrawerOpen(false);
      }
    });
  }

  function setDrawerOpen(open) {
    if (!drawer || !toggleBtn) return;
    drawer.classList.toggle('open', open);
    drawer.setAttribute('aria-hidden', String(!open));
    toggleBtn.classList.toggle('open', open);
    toggleBtn.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('no-scroll', open);
  }

  function updateActiveNav(pageId) {
    document.querySelectorAll('[data-chapter]').forEach((el) => {
      const isActive = el.dataset.chapter === pageId;
      el.classList.toggle('active', isActive);
      if (isActive) {
        el.setAttribute('aria-current', 'page');
      } else {
        el.removeAttribute('aria-current');
      }
    });
  }

  function resolveHref(href) {
    try {
      return new URL(href, window.location.href);
    } catch {
      return null;
    }
  }

  function navigateTo(href, pushHistory = true) {
    if (!isHttp) {
      window.location.href = href;
      return;
    }

    const url = resolveHref(href);
    if (!url || url.origin !== window.location.origin) {
      window.location.href = href;
      return;
    }

    if (isTransitioning) return;
    isTransitioning = true;
    setDrawerOpen(false);

    // Ensure any open lightbox closes cleanly
    if (window.PrabhaGallery) window.PrabhaGallery.closeLightbox();

    const main = document.getElementById('page-content');
    if (main) main.classList.add('is-leaving');

    fetch(url.href, { cache: 'no-cache' })
      .then((res) => {
        if (!res.ok) throw new Error('Network error');
        return res.text();
      })
      .then((html) => {
        const parser = new DOMParser();
        const doc = parser.parseFromString(html, 'text/html');
        const nextMain = doc.getElementById('page-content');
        const nextPageId = doc.body.dataset.page || 'welcome';

        if (!nextMain || !main) {
          window.location.href = url.href;
          return;
        }

        // Destroy any active birthday fireworks canvas when leaving birthday page
        if (window.__activeFireworks && nextPageId !== 'birthday') {
          window.__activeFireworks.destroy();
          window.__activeFireworks = null;
        }

        setTimeout(() => {
          document.title = doc.title;
          document.body.dataset.page = nextPageId;
          if (nextPageId !== 'welcome') {
            document.body.classList.remove('envelope-opened');
          }

          main.innerHTML = nextMain.innerHTML;
          main.classList.remove('is-leaving');
          main.classList.add('is-entering');

          if (pushHistory) {
            window.history.pushState({ page: nextPageId }, doc.title, url.href);
          }

          window.scrollTo({ top: 0, behavior: 'auto' });
          updateActiveNav(nextPageId);

          if (window.PrabhaApp && typeof window.PrabhaApp.initPage === 'function') {
            window.PrabhaApp.initPage(nextPageId);
          }

          if (window.PrabhaSurprise) {
            window.PrabhaSurprise.recordVisit();
          }

          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              main.classList.remove('is-entering');
              isTransitioning = false;
            });
          });
        }, 240);
      })
      .catch(() => {
        // Fallback to standard browser navigation if fetch fails
        isTransitioning = false;
        window.location.href = url.href;
      });
  }

  function bindLinks() {
    document.addEventListener('click', (e) => {
      const link = e.target.closest('a[href]');
      if (!link) return;
      if (link.target === '_blank' || link.hasAttribute('download')) return;
      const rawHref = link.getAttribute('href');
      if (!rawHref || rawHref.startsWith('#') || rawHref.startsWith('mailto:')) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

      // Keep same-origin relative chapter links smooth on HTTP/HTTPS
      const url = resolveHref(rawHref);
      if (isHttp && url && url.origin === window.location.origin && url.pathname.endsWith('.html')) {
        e.preventDefault();
        if (url.href === window.location.href) {
          setDrawerOpen(false);
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }
        navigateTo(url.href, true);
      }
    });

    window.addEventListener('popstate', () => {
      if (isHttp) navigateTo(window.location.href, false);
    });
  }

  function init() {
    renderNavShell();
    updateActiveNav(document.body.dataset.page || 'welcome');
    bindLinks();
  }

  window.PrabhaNav = {
    init,
    navigateTo,
    updateActiveNav,
    chapters: CHAPTERS
  };
})();
