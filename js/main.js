/* Magnolia by the Beach: builds every page from the JSON files in /data.
 * The site content lives in data/*.json and is edited through /admin.
 * To add a new kind of section, add a renderer to BLOCKS below and a matching
 * entry to the block list in admin/config.yml. */
(function () {
  'use strict';

  /* ---------- helpers ---------- */
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const src = (p) => esc(String(p || '').replace(/^\/+/, '')); // keep paths relative so the site works in a sub-folder too
  const has = (v) => v !== undefined && v !== null && String(v).trim() !== '';
  const shown = (sec) => sec && sec.show !== false;
  const isExternal = (url) => /^https?:\/\//i.test(url || '');
  const linkAttrs = (url) => `href="${esc(url)}"${isExternal(url) ? ' target="_blank" rel="noopener"' : ''}`;

  // Small Markdown converter: paragraphs, **bold**, *italic*, [links](url), lists and ### headings.
  function md(text) {
    if (!has(text)) return '';
    const inline = (s) => esc(s)
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/(^|[^*])\*(?!\s)(.+?)\*/g, '$1<em>$2</em>')
      .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, t, u) => `<a ${linkAttrs(u.replace(/&amp;/g, '&'))}>${t}</a>`);
    return String(text).trim().split(/\n\s*\n/).map((block) => {
      const lines = block.split('\n');
      if (lines.every((l) => /^\s*[-*]\s+/.test(l))) return '<ul>' + lines.map((l) => `<li>${inline(l.replace(/^\s*[-*]\s+/, ''))}</li>`).join('') + '</ul>';
      if (lines.every((l) => /^\s*\d+\.\s+/.test(l))) return '<ol>' + lines.map((l) => `<li>${inline(l.replace(/^\s*\d+\.\s+/, ''))}</li>`).join('') + '</ol>';
      const h = block.match(/^(#{1,4})\s+(.*)$/);
      if (h && lines.length === 1) return `<h${h[1].length + 1}>${inline(h[2])}</h${h[1].length + 1}>`;
      return `<p>${lines.map(inline).join('<br>')}</p>`;
    }).join('');
  }

  /* ---------- icons ---------- */
  const ICONS = {
    bed: '<path d="M3 7v11M3 14h18v4M21 14v-3a3 3 0 0 0-3-3h-7v6"/><circle cx="7" cy="11" r="2"/>',
    guests: '<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.4"/><path d="M3 19c0-3.3 2.7-6 6-6s6 2.7 6 6M15 13.3c.6-.2 1.3-.3 2-.3 2.8 0 5 2.2 5 5"/>',
    star: '<path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9z" fill="currentColor"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M7.5 14h1M11.5 14h1M15.5 14h1M7.5 17.5h1M11.5 17.5h1"/>',
    heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    wave: '<path d="M2 10c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2M2 16c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2"/>',
    food: '<path d="M4 3v8a3 3 0 0 0 3 3v7M7 3v6M10 3v8a3 3 0 0 1-3 3M17 21V3c-2 1-3.5 4-3.5 8h3.5"/>',
    wifi: '<path d="M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0"/><circle cx="12" cy="19.5" r="1" fill="currentColor"/>',
    car: '<path d="M5 16V11l2-5h10l2 5v5M3 16h18v3H3zM5 11h14"/><circle cx="7.5" cy="19" r="1.5"/><circle cx="16.5" cy="19" r="1.5"/>',
    check: '<path d="M4 12.5l5 5L20 6.5"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    chevron: '<path d="M6 9l6 6 6-6"/>',
    phone: '<path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z" fill="currentColor" stroke="none"/>',
    pin: '<path d="M12 22s7-6.5 7-12a7 7 0 0 0-14 0c0 5.5 7 12 7 12z" fill="currentColor" stroke="none"/><circle cx="12" cy="10" r="2.6" fill="#fff" stroke="none"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    book: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/><path d="M9 15l2 2 4-4"/>',
    instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r="1" fill="currentColor" stroke="none"/>',
    facebook: '<path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v7h4v-7h3l1-4h-4V8.5c0-.3.2-.5.5-.5z" fill="currentColor" stroke="none"/>',
    whatsapp: '<path d="M12 2.5a9.5 9.5 0 0 0-8.2 14.3L2.5 21.5l4.8-1.3A9.5 9.5 0 1 0 12 2.5z" fill="currentColor" stroke="none"/><path d="M8.6 7.6c.2-.4.4-.4.7-.4h.5c.2 0 .4 0 .6.5l.8 1.9c.1.2.1.4 0 .6l-.5.7c-.1.2-.2.3 0 .6.4.7 1 1.4 1.6 1.9.7.6 1.3.8 1.6.9.2.1.4.1.5-.1l.7-.9c.2-.2.3-.2.6-.1l1.8.9c.3.1.4.2.5.3 0 .2 0 .9-.3 1.5-.3.6-1.5 1.2-2.1 1.2-.5 0-1.1.2-3.6-.8-3-1.2-4.9-4.3-5-4.5-.2-.2-1.2-1.6-1.2-3 0-1.4.7-2.1 1-2.4z" fill="#fff" stroke="none"/>'
  };
  const icon = (name, cls = '') => `<svg class="icon ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ICONS.star}</svg>`;

  const FLOWER = `<svg class="logo-flower" viewBox="0 0 120 50" aria-hidden="true">
    <path d="M6 40 C40 30 70 34 112 22" stroke="#5a3a2a" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M30 34 l-6 -10 M78 28 l4 -10" stroke="#5a3a2a" stroke-width="1.6" fill="none"/>
    <g transform="translate(54 24)"><ellipse rx="6" ry="14" fill="#f06aac" transform="rotate(-38) translate(0 -9)"/><ellipse rx="6" ry="14" fill="#f48cc0" transform="rotate(38) translate(0 -9)"/><ellipse rx="6.5" ry="15" fill="#d42a7e" transform="translate(0 -10)"/></g>
    <g transform="translate(86 16) scale(.75)"><ellipse rx="6" ry="14" fill="#f06aac" transform="rotate(-38) translate(0 -9)"/><ellipse rx="6" ry="14" fill="#f48cc0" transform="rotate(38) translate(0 -9)"/><ellipse rx="6.5" ry="15" fill="#d42a7e" transform="translate(0 -10)"/></g>
    <ellipse cx="22" cy="24" rx="4" ry="9" fill="#e45ea0" transform="rotate(-30 22 24)"/>
  </svg>`;

  const HIBISCUS = `<svg class="hibiscus" viewBox="0 0 120 120" aria-hidden="true"><g transform="translate(60 60)" fill="#4cc4d6" opacity=".85">
    ${[0, 72, 144, 216, 288].map((r) => `<path transform="rotate(${r})" d="M0 0 C-22 -12 -24 -46 0 -50 C24 -46 22 -12 0 0z"/>`).join('')}
    <circle r="7" fill="#2aa7bb"/></g></svg>`;

  const WAVE = (cls) => `<svg class="wave ${cls}" viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true">
    <path class="w1" d="M0 70 C240 120 480 20 720 50 C960 80 1200 120 1440 60 V120 H0z"/>
    <path class="w2" d="M0 90 C300 130 520 50 760 75 C1000 100 1220 120 1440 85 V120 H0z"/></svg>`;

  const button = (label, url, style = 'solid') => has(label) && has(url)
    ? `<a class="btn btn-${style}" ${linkAttrs(url)}>${esc(label)} ${icon('arrow', 'btn-arrow')}</a>` : '';

  /* ---------- site-wide pieces ---------- */
  function waLink(site, msg) {
    const c = site.contact || {};
    if (!has(c.whatsapp_number)) return '';
    const text = msg ?? c.whatsapp_message;
    return `https://wa.me/${String(c.whatsapp_number).replace(/\D/g, '')}${has(text) ? '?text=' + encodeURIComponent(text) : ''}`;
  }

  function socialIcons(site, cls = '') {
    const s = site.social || {};
    const items = [
      has(s.instagram) && `<a class="social instagram" ${linkAttrs(s.instagram)} aria-label="Instagram">${icon('instagram')}</a>`,
      has(s.facebook) && `<a class="social facebook" ${linkAttrs(s.facebook)} aria-label="Facebook">${icon('facebook')}</a>`
    ].filter(Boolean);
    return items.length ? `<div class="socials ${cls}">${items.join('')}</div>` : '';
  }

  function logo(site) {
    if (has(site.logo)) return `<a class="logo" href="index.html"><img src="${src(site.logo)}" alt="${esc(site.name)}"></a>`;
    return `<a class="logo" href="index.html" aria-label="${esc(site.name)} home">
      ${FLOWER}<span class="logo-name">${esc(site.name)}</span>
      ${has(site.tagline) ? `<span class="logo-tag">${esc(site.tagline)}</span>` : ''}</a>`;
  }

  function isCurrent(link) {
    if (!has(link) || link.includes('#')) return false;
    const here = location.pathname.split('/').pop() || 'index.html';
    const [file, query] = link.split('?');
    if (file !== here) return false;
    return query ? location.search.replace(/^\?/, '') === query : !location.search;
  }

  function renderHeader(site) {
    const items = (site.menu || []).filter((m) => m.show !== false).map((m) => {
      const kids = (m.children || []).filter((k) => has(k.label));
      const cur = isCurrent(m.link) ? ' class="active"' : '';
      if (!kids.length) return `<li><a ${linkAttrs(m.link || '#')}${cur}>${esc(m.label)}</a></li>`;
      return `<li class="has-sub"><a ${linkAttrs(m.link || '#')}${cur}>${esc(m.label)} ${icon('chevron', 'chev')}</a>
        <ul class="sub">${kids.map((k) => `<li><a ${linkAttrs(k.link || '#')}>${esc(k.label)}</a></li>`).join('')}</ul></li>`;
    }).join('');
    const book = site.book_button || {};
    document.getElementById('site-header').innerHTML = `
      <header class="site-header">
        <div class="container header-inner">
          ${logo(site)}
          <nav class="main-nav" id="main-nav" aria-label="Main"><ul>${items}</ul>
            ${has(book.label) ? `<a class="btn btn-aqua book-mobile" ${linkAttrs(book.link || '#contact')}>${icon('book')} ${esc(book.label)}</a>` : ''}
          </nav>
          ${has(book.label) ? `<a class="btn btn-aqua book-btn" ${linkAttrs(book.link || '#contact')}>${icon('book')} ${esc(book.label)}</a>` : ''}
          <button class="nav-toggle" aria-label="Open menu" aria-expanded="false" aria-controls="main-nav">${icon('menu')}</button>
        </div>
      </header>`;
    const header = document.querySelector('.site-header');
    const toggle = header.querySelector('.nav-toggle');
    toggle.addEventListener('click', () => {
      const open = header.classList.toggle('nav-open');
      toggle.setAttribute('aria-expanded', open);
      toggle.innerHTML = icon(open ? 'close' : 'menu');
    });
    header.querySelectorAll('.main-nav a').forEach((a) => a.addEventListener('click', () => {
      header.classList.remove('nav-open'); toggle.innerHTML = icon('menu'); toggle.setAttribute('aria-expanded', 'false');
    }));
    const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 30);
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  }

  function renderFooter(site) {
    const c = site.contact || {}, f = site.footer || {};
    const year = new Date().getFullYear();
    const links = (site.menu || []).filter((m) => m.show !== false).map((m) => `<a ${linkAttrs(m.link || '#')}>${esc(m.label)}</a>`).join('');
    document.getElementById('site-footer').innerHTML = `
      <footer class="site-footer">
        ${WAVE('wave-footer')}
        <div class="footer-main">
          <div class="container footer-grid">
            <div class="footer-address">${icon('pin')}
              ${has(c.map_link) ? `<a ${linkAttrs(c.map_link)}>${esc(c.address)}</a>` : `<span>${esc(c.address)}</span>`}
            </div>
            <div class="footer-thanks"><span class="script">${esc(f.thank_you || 'Thank You!')}</span> ${icon('heart')}</div>
            <div class="footer-msg"><em>${esc(f.message)}</em></div>
          </div>
          <div class="container footer-bottom">
            <nav class="footer-links">${links}</nav>
            ${socialIcons(site, 'light')}
            <p class="copy">© ${year} ${esc(site.name)} ${esc(site.tagline)}</p>
          </div>
        </div>
      </footer>
      ${c.floating_whatsapp && has(c.whatsapp_number) ? `<a class="wa-float" ${linkAttrs(waLink(site))} aria-label="Chat on WhatsApp">${icon('whatsapp')}</a>` : ''}`;
  }

  /* ---------- home page sections ---------- */
  function stats(items) {
    return `<div class="stats">${(items || []).map((s) => `
      <div class="stat">${icon(s.icon)}<strong>${esc(s.number)}</strong><span>${esc(s.label)}</span></div>`).join('')}</div>`;
  }

  const HOME = {
    hero(h) {
      const tags = (h.taglines || []).filter(has).map(esc).join('<span class="dot">•</span>');
      return `<section class="hero" id="top">
        ${has(h.image) ? `<div class="hero-img" style="background-image:url('${src(h.image)}')"></div>` : ''}
        <div class="container hero-text">
          <h1 class="script">${esc(h.title)}</h1>
          ${has(h.subtitle) ? `<p class="hero-sub">${esc(h.subtitle)}</p>` : ''}
          ${tags ? `<p class="hero-tags">${tags}</p>` : ''}
          ${button(h.button_label, h.button_link)}
        </div>
        ${WAVE('wave-hero')}
      </section>`;
    },
    about(a) {
      return `<section class="about" id="about">
        <div class="container about-grid">
          <div class="about-text">
            <h2>${esc(a.heading)}</h2>
            <div class="prose">${md(a.text)}</div>
            ${button(a.button_label, a.button_link, 'outline')}
          </div>
          <div class="about-visual">
            ${has(a.image) ? `<figure class="polaroid"><img src="${src(a.image)}" alt="${esc(a.heading)}" loading="lazy"></figure>` : ''}
            <div class="stats-panel">${stats(a.stats)}${HIBISCUS}</div>
          </div>
        </div>
      </section>`;
    },
    rooms(r) {
      return `<section class="rooms" id="rooms">
        <div class="container">
          <h2 class="lined">${esc(r.heading)}</h2>
          <div class="room-grid">${(r.items || []).map((room, i) => `
            <article class="room" id="room-${i + 1}">
              ${has(room.image) ? `<div class="room-img"><img src="${src(room.image)}" alt="${esc(room.name)}" loading="lazy"></div>` : ''}
              <h3>${esc(room.name)}</h3>
              <p>${esc(room.description)}</p>
              ${has(room.price) ? `<p class="price">${esc(room.price)}</p>` : ''}
            </article>`).join('')}
          </div>
        </div>
      </section>`;
    },
    experience(e) {
      const list = (e.sightseeing || []).filter(has);
      return `<section class="experience" id="experience">
        ${has(e.image) ? `<div class="exp-img" style="background-image:url('${src(e.image)}')"></div>` : ''}
        <div class="container exp-grid">
          <div class="exp-text">
            <h2>${esc(e.heading)}</h2>
            <div class="prose">${md(e.text)}</div>
            ${button(e.button_label, e.button_link, 'outline')}
          </div>
          ${list.length ? `<div class="exp-list" id="sightseeing">
            <h3>${esc(e.sightseeing_heading)}</h3>
            <ul class="checks">${list.map((s) => `<li>${icon('check')}${esc(s)}</li>`).join('')}</ul>
          </div>` : ''}
        </div>
      </section>`;
    },
    cuisineAndContact(cu, ct, site) {
      const c = site.contact || {};
      const phones = (c.phones || []).filter(has);
      const s = site.social || {};
      const cuisine = shown(cu) ? `<div class="cuisine">
          <div class="cuisine-text">
            <h2>${esc(cu.heading)}</h2>
            <div class="prose">${md(cu.text)}</div>
            ${button(cu.button_label, cu.button_link, 'outline')}
          </div>
          ${has(cu.image) ? `<div class="cuisine-img"><img src="${src(cu.image)}" alt="${esc(cu.heading)}" loading="lazy"></div>` : ''}
        </div>` : '';
      const contact = shown(ct) ? `<div class="plan" id="contact">
          <div class="plan-main">
            <h2 class="script">${esc(ct.heading)}</h2>
            ${phones.length ? `<p class="phones">${icon('phone')} ${phones.map((p) => `<a href="tel:${esc(p.replace(/\s/g, ''))}">${esc(p)}</a>`).join(' / ')}</p>` : ''}
            ${has(c.email) ? `<p class="phones">${icon('mail')} <a href="mailto:${esc(c.email)}">${esc(c.email)}</a></p>` : ''}
            ${has(c.whatsapp_number) ? `<a class="btn btn-whatsapp" ${linkAttrs(waLink(site))}>${icon('whatsapp')} ${esc(ct.whatsapp_label || 'Chat on WhatsApp')}</a>` : ''}
          </div>
          ${(has(s.instagram) || has(s.facebook)) ? `<div class="follow">
            <h3>${esc(ct.follow_heading || 'Follow Us')}</h3>
            ${socialIcons(site, 'color')}
            ${has(s.instagram_handle) ? `<a class="handle" ${linkAttrs(s.instagram || '#')}>${esc(s.instagram_handle)}</a>` : ''}
          </div>` : ''}
        </div>` : '';
      if (!cuisine && !contact) return '';
      return `<section class="cuisine-contact"><div class="container cc-grid ${cuisine && contact ? '' : 'single'}">${cuisine}${contact}</div></section>`;
    }
  };

  function renderHome(home, site) {
    let html = '';
    if (shown(home.hero)) html += HOME.hero(home.hero);
    if (shown(home.about)) html += HOME.about(home.about);
    if (shown(home.rooms)) html += HOME.rooms(home.rooms);
    if (shown(home.experience)) html += HOME.experience(home.experience);
    html += HOME.cuisineAndContact(home.cuisine || { show: false }, home.contact || { show: false }, site);
    html += renderBlocks(home.extra_sections, site);
    return html;
  }

  /* ---------- reusable blocks for any page (and extra home sections) ---------- */
  const fmtDate = (d) => {
    const dt = new Date(String(d).slice(0, 10) + 'T00:00:00');
    return isNaN(dt) ? { day: '', mon: '', full: esc(d) } : {
      day: dt.getDate(), mon: dt.toLocaleString('en', { month: 'short' }),
      full: dt.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
    };
  };

  const BLOCKS = {
    banner: (b) => `<section class="page-banner">
        ${has(b.image) ? `<div class="hero-img" style="background-image:url('${src(b.image)}')"></div>` : ''}
        <div class="container hero-text"><h1 class="script">${esc(b.heading)}</h1>
        ${has(b.subheading) ? `<p class="hero-sub">${esc(b.subheading)}</p>` : ''}</div>
        ${WAVE('wave-hero')}</section>`,

    text: (b) => `<section class="block"><div class="container narrow">
        ${has(b.heading) ? `<h2>${esc(b.heading)}</h2>` : ''}<div class="prose">${md(b.text)}</div></div></section>`,

    text_image: (b) => `<section class="block"><div class="container ti ${b.image_position === 'left' ? 'img-left' : ''}">
        <div class="ti-text">${has(b.heading) ? `<h2>${esc(b.heading)}</h2>` : ''}<div class="prose">${md(b.text)}</div>
          ${button(b.button_label, b.button_link, 'outline')}</div>
        ${has(b.image) ? `<figure class="polaroid ti-img"><img src="${src(b.image)}" alt="${esc(b.heading)}" loading="lazy"></figure>` : ''}
      </div></section>`,

    stats: (b) => `<section class="block"><div class="container">
        ${has(b.heading) ? `<h2 class="lined">${esc(b.heading)}</h2>` : ''}<div class="stats-panel wide">${stats(b.items)}</div></div></section>`,

    cards: (b) => `<section class="block"><div class="container">
        ${has(b.heading) ? `<h2 class="lined">${esc(b.heading)}</h2>` : ''}
        ${has(b.intro) ? `<div class="prose center">${md(b.intro)}</div>` : ''}
        <div class="room-grid">${(b.items || []).map((c) => `<article class="room">
          ${has(c.image) ? `<div class="room-img"><img src="${src(c.image)}" alt="${esc(c.title)}" loading="lazy"></div>` : ''}
          <h3>${has(c.link) ? `<a ${linkAttrs(c.link)}>${esc(c.title)}</a>` : esc(c.title)}</h3>
          <div class="prose">${md(c.text)}</div></article>`).join('')}</div></div></section>`,

    gallery: (b) => `<section class="block"><div class="container">
        ${has(b.heading) ? `<h2 class="lined">${esc(b.heading)}</h2>` : ''}
        <div class="gallery">${(b.images || []).filter((g) => has(g.image)).map((g) => `<figure>
          <a href="${src(g.image)}" target="_blank" rel="noopener"><img src="${src(g.image)}" alt="${esc(g.caption)}" loading="lazy"></a>
          ${has(g.caption) ? `<figcaption>${esc(g.caption)}</figcaption>` : ''}</figure>`).join('')}</div></div></section>`,

    checklist: (b) => `<section class="block"><div class="container narrow">
        ${has(b.heading) ? `<h2>${esc(b.heading)}</h2>` : ''}
        <ul class="checks big">${(b.items || []).filter(has).map((s) => `<li>${icon('check')}${esc(s)}</li>`).join('')}</ul></div></section>`,

    cta: (b) => `<section class="block"><div class="container"><div class="cta">
        <h2 class="script">${esc(b.heading)}</h2>${has(b.text) ? `<div class="prose">${md(b.text)}</div>` : ''}
        ${button(b.button_label, b.button_link)}</div></div></section>`,

    events: (b) => {
      const today = new Date(); today.setHours(0, 0, 0, 0);
      const all = (b.items || []).filter((e) => has(e.title))
        .sort((x, y) => String(x.date || '').localeCompare(String(y.date || '')));
      const isPast = (e) => has(e.date) && new Date(String(e.date).slice(0, 10) + 'T00:00:00') < today;
      const upcoming = all.filter((e) => !isPast(e));
      const past = all.filter(isPast).reverse();
      const card = (e, old) => {
        const d = has(e.date) ? fmtDate(e.date) : null;
        return `<article class="event ${old ? 'past' : ''}">
          <div class="event-img">${has(e.image) ? `<img src="${src(e.image)}" alt="${esc(e.title)}" loading="lazy">` : ''}
            ${d && d.day ? `<div class="event-date"><strong>${d.day}</strong><span>${esc(d.mon)}</span></div>` : ''}</div>
          <div class="event-body"><h3>${esc(e.title)}</h3>
            <p class="event-meta">${d ? `${icon('calendar')} ${d.full}` : ''}${has(e.time) ? ` &nbsp;${icon('clock')} ${esc(e.time)}` : ''}</p>
            <div class="prose">${md(e.description)}</div>
            ${!old ? button(e.link_label || 'Know More', e.link, 'outline') : ''}</div></article>`;
      };
      return `<section class="block"><div class="container">
        ${has(b.heading) ? `<h2 class="lined">${esc(b.heading)}</h2>` : ''}
        ${has(b.intro) ? `<div class="prose center">${md(b.intro)}</div>` : ''}
        ${upcoming.length ? `<div class="events">${upcoming.map((e) => card(e, false)).join('')}</div>`
          : `<p class="center muted">New events coming soon. Follow us on social media for updates.</p>`}
        ${b.show_past && past.length ? `<h3 class="past-title">Past events</h3><div class="events">${past.map((e) => card(e, true)).join('')}</div>` : ''}
      </div></section>`;
    },

    contact: (b, site) => {
      const c = site.contact || {};
      const phones = (c.phones || []).filter(has);
      const mapSrc = 'https://www.google.com/maps?output=embed&q=' + encodeURIComponent(c.address || '');
      return `<section class="block"><div class="container contact-block ${b.show_map ? '' : 'single'}">
        <div class="contact-info">${has(b.heading) ? `<h2>${esc(b.heading)}</h2>` : ''}
          ${has(c.address) ? `<p>${icon('pin')} ${has(c.map_link) ? `<a ${linkAttrs(c.map_link)}>${esc(c.address)}</a>` : esc(c.address)}</p>` : ''}
          ${phones.length ? `<p>${icon('phone')} ${phones.map((p) => `<a href="tel:${esc(p.replace(/\s/g, ''))}">${esc(p)}</a>`).join(' / ')}</p>` : ''}
          ${has(c.email) ? `<p>${icon('mail')} <a href="mailto:${esc(c.email)}">${esc(c.email)}</a></p>` : ''}
          ${has(c.whatsapp_number) ? `<a class="btn btn-whatsapp" ${linkAttrs(waLink(site))}>${icon('whatsapp')} Chat on WhatsApp</a>` : ''}
          ${socialIcons(site, 'color')}
        </div>
        ${b.show_map && has(c.address) ? `<div class="map"><iframe title="Map" src="${esc(mapSrc)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe></div>` : ''}
      </div></section>`;
    }
  };

  function renderBlocks(list, site) {
    return (list || []).map((b) => {
      const fn = BLOCKS[b.type];
      return fn && b.show !== false ? fn(b, site) : '';
    }).join('');
  }

  /* ---------- boot ---------- */
  async function getJSON(path) {
    const res = await fetch(path, { cache: 'no-cache' });
    if (!res.ok) throw new Error(`${path}: ${res.status}`);
    return res.json();
  }

  async function init() {
    const main = document.getElementById('content');
    const kind = document.body.dataset.page;
    let site = { name: 'Magnolia', menu: [] };
    try {
      site = await getJSON('data/site.json');
    } catch (e) {
      main.innerHTML = location.protocol === 'file:'
        ? '<div class="notice container"><h2>Open this site through a web server</h2><p>Browsers block the content files when the page is opened by double-clicking. See <b>README.md</b> → "Preview on your computer".</p></div>'
        : '<div class="notice container"><h2>Could not load the site settings.</h2></div>';
      return;
    }
    renderHeader(site);
    renderFooter(site);
    if (has(site.seo_description)) document.querySelector('meta[name="description"]').setAttribute('content', site.seo_description);
    const brand = `${site.name} ${site.tagline || ''}`.trim();

    try {
      if (kind === 'home') {
        const home = await getJSON('data/home.json');
        main.innerHTML = renderHome(home, site);
        document.title = `${brand} | ${home.title || 'Home'}`;
      } else {
        const params = new URLSearchParams(location.search);
        const slug = (params.get('p') || location.pathname.split('/').pop().replace(/\.html$/, '') || '').replace(/[^a-z0-9_-]/gi, '');
        const page = await getJSON(`data/pages/${slug}.json`);
        if (page.published === false) throw new Error('unpublished');
        main.innerHTML = renderBlocks(page.sections, site);
        if (!(page.sections || []).some((s) => s.type === 'banner')) main.classList.add('no-banner');
        document.title = `${page.title} | ${brand}`;
        if (has(page.description)) document.querySelector('meta[name="description"]').setAttribute('content', page.description);
      }
    } catch (e) {
      main.classList.add('no-banner');
      main.innerHTML = `<div class="notice container"><h2>Page not found</h2><p>This page doesn't exist (yet). <a href="index.html">Go to the home page</a>.</p></div>`;
    }
    if (location.hash) { const t = document.querySelector(location.hash); if (t) setTimeout(() => t.scrollIntoView(), 50); }
  }

  init();
})();
