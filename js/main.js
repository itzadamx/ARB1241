// Theme toggle (defaults to dark, persisted in localStorage) — mirrors the portfolio's dark/light toggle
// Runs immediately (before DOMContentLoaded) to avoid a flash of the wrong theme.
(function initTheme() {
  const saved = localStorage.getItem('theme');
  const theme = saved || 'dark';
  document.documentElement.setAttribute('data-theme', theme);
})();

const STORY_IDS = [1, 2, 3, 4];

async function fetchJSON(path) {
  const res = await fetch(path, { cache: 'no-store' });
  if (!res.ok) throw new Error(`Failed to load ${path}: ${res.status}`);
  return res.json();
}

function escapeHTML(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

// ----- Chrome shared by every page: navbar brand/links, footer -----
function renderChrome(site) {
  const page = window.PAGE || { type: 'home' };

  const brandIcon = document.getElementById('brand-icon');
  if (brandIcon) brandIcon.textContent = site.brand.icon;

  const brandText = document.getElementById('brand-text');
  if (brandText) {
    brandText.innerHTML = `<span>${escapeHTML(site.brand.arabicLabel)}</span> `
      + `<bdi class="brand-name">${escapeHTML(site.brand.name)}</bdi>`;
  }

  const navToggleBtn = document.getElementById('nav-toggle-btn');
  if (navToggleBtn) navToggleBtn.setAttribute('aria-label', site.navToggleLabel);

  const links = [
    { href: 'index.html', label: site.nav.home, active: page.type === 'home' },
  ];
  for (const id of STORY_IDS) {
    links.push({
      href: `story${id}.html`,
      label: site.storyNavLabels ? site.storyNavLabels[id - 1] : `قصة ${id}`,
      active: page.type === 'story' && page.id === id,
    });
  }

  const navbarLinks = document.getElementById('navbar-links');
  if (navbarLinks) {
    const linksHTML = links
      .map((l) => `<a href="${l.href}"${l.active ? ' class="active"' : ''}>${escapeHTML(l.label)}</a>`)
      .join('');
    navbarLinks.innerHTML = `${linksHTML}
      <button class="theme-toggle" id="theme-toggle-btn" aria-label="${escapeHTML(site.themeToggleLabel)}">
        <span class="knob">🌙</span>
      </button>`;
  }

  const footer = document.getElementById('site-footer');
  if (footer) footer.textContent = site.footer;
}

// ----- Home page: hero + the three story widgets -----
async function renderHome(site) {
  const heroTitle = document.getElementById('hero-title');
  if (heroTitle) heroTitle.textContent = site.hero.title;

  const sectionTitle = document.getElementById('section-title');
  if (sectionTitle) sectionTitle.textContent = site.home.sectionTitle;

  const stories = await Promise.all(STORY_IDS.map((id) => fetchJSON(`data/story${id}.json`)));
  site.storyNavLabels = stories.map((s) => s.arTitle);
  renderChrome(site);

  const grid = document.getElementById('widgets-grid');
  if (grid) {
    grid.innerHTML = stories.map((s) => `
      <div class="story-card fade-in">
        <div class="story-card-top">
          <div class="story-number">${escapeHTML(s.numberLabel)}</div>
          <div class="story-ar-title">${escapeHTML(s.arTitle)}</div>
        </div>
        <div class="card-body">
          <h3>${escapeHTML(s.title)}</h3>
          <p>${escapeHTML(s.blurb)}</p>
          <div class="tags">${s.tags.map((t) => `<span class="tag">${escapeHTML(t)}</span>`).join('')}</div>
          <a class="btn btn-solid" href="story${s.id}.html">${escapeHTML(site.home.readStoryLabel)}</a>
        </div>
      </div>
    `).join('');
  }
}

// ----- Story page: header, sidebar, content sections, prev/next -----
async function renderStory(site, id) {
  const story = await fetchJSON(`data/story${id}.json`);

  const others = (await Promise.all(
    STORY_IDS.filter((n) => n !== id).map((n) => fetchJSON(`data/story${n}.json`)),
  ));
  const all = [story, ...others].sort((a, b) => a.id - b.id);
  site.storyNavLabels = all.map((s) => s.arTitle);
  renderChrome(site);

  document.title = `${story.title} · ${site.brand.arabicLabel}`;

  const eyebrow = document.getElementById('story-eyebrow');
  if (eyebrow) eyebrow.textContent = story.numberLabel;

  const title = document.getElementById('story-title');
  if (title) title.textContent = story.title;

  const arTitle = document.getElementById('story-ar-title');
  if (arTitle) arTitle.textContent = story.arTitle;

  const contentsLabel = document.getElementById('contents-label');
  if (contentsLabel) contentsLabel.textContent = site.sidebar.contentsLabel;

  const sidebarList = document.getElementById('sidebar-list');
  if (sidebarList) {
    const items = [
      { href: '#video', label: site.sidebar.video },
    ];
    if (story.storyParagraphs && story.storyParagraphs.length) {
      items.push({ href: '#story', label: site.sidebar.story });
    }
    if (story.summary) {
      items.push({ href: '#summary', label: site.sidebar.summary });
    }
    if (story.vocab && story.vocab.length) {
      items.push({ href: '#vocab', label: site.sidebar.vocab });
    }
    if (story.images && story.images.length) {
      items.push({ href: '#images', label: site.sidebar.images });
    }
    if (story.themes) {
      items.push({ href: '#themes', label: site.sidebar.themes });
    }
    if (story.references && story.references.length) {
      items.push({ href: '#references', label: site.sidebar.references });
    }
    sidebarList.innerHTML = items
      .map((i) => `<li><a href="${i.href}">${escapeHTML(i.label)}</a></li>`)
      .join('');
  }

  const allStoriesLink = document.getElementById('sidebar-all-stories');
  if (allStoriesLink) allStoriesLink.textContent = site.sidebar.allStories;

  const content = document.getElementById('story-content');
  if (content) {
    const vocabRows = (story.vocab || []).map((v) => `
      <tr>
        <td class="ar">${escapeHTML(v.ar)}</td>
        <td>${escapeHTML(v.meaning)}</td>
      </tr>
    `).join('');

    const refItems = (story.references || []).map((r) => `<li>${escapeHTML(r)}</li>`).join('');

    const prevHref = story.prev ? story.prev.file : 'index.html';
    const prevLabel = story.prev ? story.prev.label : site.sidebar.allStories;
    const nextHref = story.next ? story.next.file : 'index.html';
    const nextLabel = story.next ? story.next.label : site.sidebar.allStories;

    const renderParagraphs = (paragraphs) => paragraphs.map((p) => `<p>${escapeHTML(p)}</p>`).join('');

    const hasDialect = Array.isArray(story.dialectParagraphs) && story.dialectParagraphs.length;
    const dialectToggleHTML = hasDialect ? `
      <div class="dialect-toggle" role="group">
        <button type="button" class="dialect-btn active" data-dialect="fusha">${escapeHTML(site.dialectToggle.fusha)}</button>
        <button type="button" class="dialect-btn" data-dialect="darija">${escapeHTML(site.dialectToggle.darija)}</button>
      </div>
    ` : '';

    const imagesHTML = (story.images && story.images.length) ? `
      <section id="images" class="fade-in">
        <h2>${escapeHTML(site.sidebar.images)}</h2>
        <div class="story-gallery">
          ${story.images.map((img) => `
            <figure>
              <img src="${img.src}" alt="${escapeHTML(img.caption || '')}" loading="lazy">
              ${img.caption ? `<figcaption>${escapeHTML(img.caption)}</figcaption>` : ''}
            </figure>
          `).join('')}
        </div>
      </section>
    ` : '';

    const themesHTML = story.themes ? `
      <section id="themes" class="fade-in">
        <h2>${escapeHTML(site.sidebar.themes)}</h2>
        ${Array.isArray(story.themes)
          ? story.themes.map((t) => `
              <div class="theme-block">
                <h3>${escapeHTML(t.title)}</h3>
                <p>${escapeHTML(t.body)}</p>
              </div>
            `).join('')
          : `<p>${escapeHTML(story.themes)}</p>`}
      </section>
    ` : '';

    const videoHTML = `
      <section id="video" class="fade-in">
        <h2>${escapeHTML(site.sidebar.video)}</h2>
        ${story.video ? `
        <div class="video-embed">
          <iframe src="${story.video}" title="${escapeHTML(story.title)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen loading="lazy"></iframe>
        </div>
        ` : `<p class="video-placeholder-note">سيُضاف رابط الفيديو قريباً.</p>`}
      </section>
    `;

    const storyHTML = (story.storyParagraphs && story.storyParagraphs.length) ? `
      <section id="story" class="fade-in">
        <h2>${escapeHTML(site.sidebar.story)}</h2>
        ${dialectToggleHTML}
        <div class="story-text-block" id="story-text-block" data-dialect="fusha">${renderParagraphs(story.storyParagraphs)}</div>
      </section>
    ` : '';

    const referencesHTML = (story.references && story.references.length) ? `
      <section id="references" class="fade-in">
        <h2>${escapeHTML(site.sidebar.references)}</h2>
        <ul class="ref-list">${refItems}</ul>
      </section>
    ` : '';

    content.innerHTML = `
      ${videoHTML}

      ${storyHTML}

      ${story.summary ? `
      <section id="summary" class="fade-in">
        <h2>${escapeHTML(site.sidebar.summary)}</h2>
        <p>${escapeHTML(story.summary)}</p>
      </section>
      ` : ''}

      ${(story.vocab && story.vocab.length) ? `
      <section id="vocab" class="fade-in">
        <h2>${escapeHTML(site.sidebar.vocab)}</h2>
        <table class="vocab-table">
          <thead>
            <tr>
              <th>${escapeHTML(site.vocabTable.arabic)}</th>
              <th>${escapeHTML(site.vocabTable.meaning)}</th>
            </tr>
          </thead>
          <tbody>${vocabRows}</tbody>
        </table>
      </section>
      ` : ''}

      ${imagesHTML}

      ${themesHTML}

      ${referencesHTML}

      <div class="story-nav-buttons">
        <a class="btn" href="${prevHref}">${escapeHTML(prevLabel)}</a>
        <a class="btn btn-solid" href="${nextHref}">${escapeHTML(nextLabel)}</a>
      </div>
    `;

    if (hasDialect) {
      const block = document.getElementById('story-text-block');
      const buttons = content.querySelectorAll('.dialect-btn');
      buttons.forEach((btn) => {
        btn.addEventListener('click', () => {
          const dialect = btn.dataset.dialect;
          block.dataset.dialect = dialect;
          block.innerHTML = renderParagraphs(
            dialect === 'darija' ? story.dialectParagraphs : story.storyParagraphs,
          );
          buttons.forEach((b) => b.classList.toggle('active', b === btn));
        });
      });
    }
  }
}

// ----- Interactive behavior: run only after content has been rendered into the DOM -----
function initInteractivity() {
  const toggle = document.querySelector('.theme-toggle');
  if (toggle) {
    const knob = toggle.querySelector('.knob');
    const sync = () => {
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      knob.textContent = isDark ? '🌙' : '☀️';
    };
    sync();
    toggle.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      const next = current === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('theme', next);
      sync();
    });
  }

  const navToggle = document.querySelector('.nav-toggle');
  const navLinks = document.querySelector('.navbar-links');
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      navLinks.classList.toggle('open');
    });
  }

  const fadeEls = document.querySelectorAll('.fade-in');
  if ('IntersectionObserver' in window && fadeEls.length) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0, rootMargin: '0px 0px -10% 0px' });
    fadeEls.forEach((el) => observer.observe(el));
  } else {
    fadeEls.forEach((el) => el.classList.add('visible'));
  }

  const sideLinks = document.querySelectorAll('.story-sidebar a[href^="#"]');
  const sections = Array.from(sideLinks)
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  if (sideLinks.length && sections.length && 'IntersectionObserver' in window) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          sideLinks.forEach((l) => l.classList.remove('active'));
          const active = document.querySelector(`.story-sidebar a[href="#${entry.target.id}"]`);
          if (active) active.classList.add('active');
        }
      });
    }, { rootMargin: '-20% 0px -70% 0px' });
    sections.forEach((sec) => spy.observe(sec));
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  const site = await fetchJSON('data/site.json');
  const page = window.PAGE || { type: 'home' };

  if (page.type === 'story') {
    await renderStory(site, page.id);
  } else {
    await renderHome(site);
  }

  initInteractivity();
});
