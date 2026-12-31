(function () {
  const THEME_KEY = 'theme';

  function currentTheme() {
    return localStorage.getItem(THEME_KEY) === 'light' ? 'light' : 'dark';
  }

  function applyTheme(theme) {
    const next = theme === 'light' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    document.documentElement.style.colorScheme = next;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', next === 'light' ? '#ffffff' : '#080B12');
    const btn = document.getElementById('theme');
    if (btn) {
      btn.setAttribute('aria-label', next === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
      btn.textContent = next === 'dark' ? '☀' : '☾';
    }
  }

  window.MWTheme = {
    apply: applyTheme,
    toggle: function () {
      const next = currentTheme() === 'dark' ? 'light' : 'dark';
      localStorage.setItem(THEME_KEY, next);
      applyTheme(next);
    },
    init: function () {
      applyTheme(currentTheme());
      const btn = document.getElementById('theme');
      if (btn) btn.onclick = function () { window.MWTheme.toggle(); };
    }
  };

  function text(el, value) {
    if (el && value != null) el.textContent = value;
  }

  function setMeta(selector, value) {
    const el = document.querySelector(selector);
    if (el && value) el.setAttribute('content', value);
  }

  function render(content) {
    if (!content) return;
    if (content.seo) {
      if (content.seo.title) document.title = content.seo.title;
      setMeta('meta[name="description"]', content.seo.description);
      setMeta('meta[property="og:title"]', content.seo.title);
      setMeta('meta[property="og:description"]', content.seo.description);
      setMeta('meta[name="twitter:title"]', content.seo.title);
      setMeta('meta[name="twitter:description"]', content.seo.description);
      if (content.seo.ogImage) {
        setMeta('meta[property="og:image"]', content.seo.ogImage);
        setMeta('meta[name="twitter:image"]', content.seo.ogImage);
      }
    }

    text(document.querySelector('.logo'), content.brand);
    const nav = content.nav || {};
    document.querySelectorAll('nav.links a').forEach(function (a) {
      const href = a.getAttribute('href') || '';
      const key = href.replace(/^#/, '').replace(/^\//, '');
      if (nav[key]) a.textContent = nav[key];
    });
    text(document.querySelector('header .btn.p'), nav.connect);

    const hero = content.hero || {};
    text(document.querySelector('.hero .mut'), hero.eyebrow);
    text(document.querySelector('.hero h1'), hero.title);
    text(document.querySelector('.hero .lead'), hero.intro);
    const ctas = document.querySelectorAll('.hero .row .btn');
    text(ctas[0], hero.primaryCta);
    text(ctas[1], hero.secondaryCta);
    text(ctas[2], hero.tertiaryCta);

    if (content.photo) {
      const img = document.querySelector('.photo img');
      const source = document.querySelector('.photo source');
      if (img) {
        if (content.photo.jpg) img.src = assetUrl(content.photo.jpg);
        if (content.photo.alt) img.alt = content.photo.alt;
      }
      if (source && content.photo.webp) source.srcset = assetUrl(content.photo.webp);
    }

    const email = (content.contact && content.contact.email) || '';
    const linkedin = (content.contact && content.contact.linkedin) || '';
    document.querySelectorAll('.photo-links a').forEach(function (a) {
      if (a.getAttribute('aria-label') === 'Email Mohan Washington' && email) a.href = 'mailto:' + email;
      if (a.getAttribute('aria-label') === 'Mohan Washington on LinkedIn' && linkedin) a.href = linkedin;
    });

    text(document.querySelector('.claim'), content.claim);
    (content.stats || []).forEach(function (stat, i) {
      const card = document.querySelectorAll('section.alt .bento .c.s2')[i];
      if (!card) return;
      text(card.querySelector('.num'), stat.value);
      text(card.querySelector('.mut'), stat.label);
    });
    if (content.yc) {
      const yc = document.querySelector('section.alt .c.s6');
      if (yc) {
        text(yc.querySelector('h3'), content.yc.title);
        text(yc.querySelector('p.mut'), content.yc.body);
        text(yc.querySelector('.note'), content.yc.note);
      }
    }

    if (content.about) {
      text(document.querySelector('#about h2'), content.about.title);
      const paras = document.querySelectorAll('#about .lead');
      (content.about.paragraphs || []).forEach(function (p, i) { text(paras[i], p); });
      text(document.querySelector('#about h3'), content.about.howTitle);
      text(document.querySelector('#about .flag p'), content.about.howBody);
    }

    text(document.querySelector('#projects h2'), content.projectsTitle);
    const bento = document.querySelector('#projects .bento');
    if (bento && Array.isArray(content.projects)) {
      bento.innerHTML = content.projects.map(function (project) {
        const span = project.flagship ? 's4 flag' : 's2';
        const tags = [
          project.flagship && project.flagLabel ? '<span class="tag ok">' + escapeHtml(project.flagLabel) + '</span>' : '',
          project.status ? '<span class="tag">' + escapeHtml(project.status) + '</span>' : ''
        ].join('');
        const image = project.image ? '<img src="' + escapeAttr(assetUrl(project.image)) + '" alt="" style="width:100%;border-radius:14px;margin:10px 0;display:block">' : '';
        const link = project.link ? '<p><a class="btn" href="' + escapeAttr(project.link) + '" target="_blank" rel="noopener">View project</a></p>' : '';
        const titleStyle = project.flagship ? ' style="font-size:32px;margin:6px 0"' : '';
        return '<div class="c ' + span + '">' + tags +
          '<h3' + titleStyle + '>' + escapeHtml(project.title || '') + '</h3>' +
          (project.tagline ? '<p style="font-weight:500">' + escapeHtml(project.tagline) + '</p>' : '') +
          image +
          '<p class="mut">' + escapeHtml(project.description || '') + '</p>' +
          (project.features ? '<p>' + (project.plannedLabel ? '<span class="tag pl">' + escapeHtml(project.plannedLabel) + '</span> ' : '') + '<span class="mut">' + escapeHtml(project.features) + '</span></p>' : '') +
          (project.note ? '<p class="note">' + escapeHtml(project.note) + '</p>' : '') +
          link +
          '</div>';
      }).join('');
    }

    if (content.expertise) {
      text(document.querySelector('#expertise h2'), content.expertise.title);
      const cards = document.querySelectorAll('#expertise .c');
      if (cards[0]) cards[0].innerHTML = (content.expertise.items || []).map(function (item) {
        return '<span class="tag">' + escapeHtml(item) + '</span>';
      }).join('');
      if (cards[1]) {
        text(cards[1].querySelector('h3'), content.expertise.toolsTitle);
        text(cards[1].querySelector('p'), content.expertise.tools);
      }
      if (cards[2]) {
        text(cards[2].querySelector('h3'), content.expertise.roleTitle);
        const ps = cards[2].querySelectorAll('p');
        text(ps[0], content.expertise.roleBody);
        text(ps[1], content.expertise.partner);
      }
    }

    if (content.journey) {
      text(document.querySelector('#journey h2'), content.journey.title);
      const list = document.querySelector('#journey .tl');
      if (list) {
        list.innerHTML = (content.journey.items || []).map(function (item) {
          return '<li' + (item.done ? ' class="done"' : '') + '><span class="tag ' + (item.done ? 'ok' : 'pl') + '">' +
            escapeHtml(item.status || '') + '</span><b>' + escapeHtml(item.text || '') + '</b></li>';
        }).join('');
      }
    }

    if (content.vision) {
      text(document.querySelector('#vision h2'), content.vision.title);
      const cards = document.querySelectorAll('#vision .c');
      if (cards[0]) {
        text(cards[0].querySelector('h3'), content.vision.visionTitle);
        text(cards[0].querySelector('p'), content.vision.visionBody);
      }
      if (cards[1]) {
        text(cards[1].querySelector('h3'), content.vision.missionTitle);
        text(cards[1].querySelector('p'), content.vision.missionBody);
      }
      text(document.querySelector('#vision .note'), content.vision.note);
    }

    if (content.investors) {
      text(document.querySelector('#investors h2'), content.investors.title);
      text(document.querySelector('#investors .lead'), content.investors.intro);
      (content.investors.amounts || []).forEach(function (amount, i) {
        const card = document.querySelectorAll('#investors .c.s3')[i];
        if (!card) return;
        text(card.querySelector('.num'), amount.value);
        text(card.querySelector('.mut'), amount.label);
      });
      text(document.querySelector('#investors .note'), content.investors.note);
      const last = document.querySelector('#investors .c.s6');
      if (last) {
        text(last.querySelector('h3'), content.investors.capitalTitle);
        text(last.querySelector('p.mut'), content.investors.capital);
        const buttons = last.querySelectorAll('.btn');
        text(buttons[0], content.investors.cta1);
        text(buttons[1], content.investors.cta2);
        text(buttons[2], content.investors.cta3);
      }
    }

    if (content.contact) {
      text(document.querySelector('#contact h2'), content.contact.title);
      text(document.querySelector('#contact .s3 .mut'), content.contact.intro);
      const mail = document.querySelector('#contact a[href^="mailto:"]');
      if (mail && content.contact.email) {
        mail.href = 'mailto:' + content.contact.email;
        mail.textContent = content.contact.email;
      }
      const li = document.querySelector('#contact a[href*="linkedin"]');
      if (li && content.contact.linkedin) {
        li.href = content.contact.linkedin;
        li.textContent = content.contact.linkedinLabel || 'LinkedIn';
      }
      const form = content.contact.form || {};
      const labels = document.querySelectorAll('#f label span');
      text(labels[0], form.name);
      text(labels[1], form.email);
      text(labels[2], form.topic);
      text(labels[3], form.message);
      const select = document.getElementById('t');
      if (select && Array.isArray(form.topics)) {
        select.innerHTML = form.topics.map(function (topic) { return '<option>' + escapeHtml(topic) + '</option>'; }).join('');
      }
      text(document.querySelector('#f button'), form.submit);
      text(document.getElementById('ok'), form.success);
    }

    const footCopy = document.querySelector('footer .foot-copy');
    if (footCopy) text(footCopy, content.footer);
    else text(document.querySelector('footer .w'), content.footer);
    const footNews = document.querySelector('footer a[href="/newsroom"]');
    if (footNews) text(footNews, nav.newsroom || 'Newsroom');

    const navLinks = document.querySelector('nav.links');
    if (navLinks) {
      navLinks.querySelectorAll('a[data-page]').forEach(function (a) { a.remove(); });
      (content.pages || []).filter(function (page) { return page.showInNav && page.slug; }).forEach(function (page) {
        const a = document.createElement('a');
        a.href = '/p/' + encodeURIComponent(page.slug);
        a.dataset.page = page.slug;
        a.textContent = page.navLabel || page.title || page.slug;
        navLinks.appendChild(a);
      });
    }

    document.querySelectorAll('[data-media]').forEach(function (slot) {
      slot.innerHTML = renderMedia((content.media && content.media[slot.dataset.media]) || []);
    });
    document.querySelectorAll('#projects .c').forEach(function (card, i) {
      const project = (content.projects || [])[i];
      if (!project || !project.media || !project.media.length) return;
      card.insertAdjacentHTML('beforeend', '<div class="media-slot">' + renderMedia(project.media) + '</div>');
    });

    window.MW_CONTENT = content;
  }

  function embedUrl(url) {
    try {
      const u = new URL(url);
      if (u.hostname.includes('youtu')) {
        const id = u.hostname.includes('youtu.be') ? u.pathname.slice(1) : u.searchParams.get('v');
        return id ? 'https://www.youtube.com/embed/' + id : '';
      }
      if (u.hostname.includes('vimeo.com')) {
        const id = u.pathname.split('/').filter(Boolean).pop();
        return id ? 'https://player.vimeo.com/video/' + id : '';
      }
    } catch (e) {}
    return '';
  }

  function renderMedia(items) {
    return (items || []).map(function (item) {
      if (item.type === 'image' && item.src) return '<img src="' + escapeAttr(assetUrl(item.src)) + '" alt="' + escapeAttr(item.alt || '') + '">';
      if (item.type === 'video' && item.src) {
        var sized = Number.isInteger(item.width) && Number.isInteger(item.height) && item.width > 0 && item.height > 0;
        var attrs = sized ? ' width="' + item.width + '" height="' + item.height + '" style="aspect-ratio:' + item.width + '/' + item.height + '"' : '';
        var landscape = sized && item.width > item.height ? ' video-landscape' : '';
        return '<video controls playsinline preload="metadata" class="uploaded-video' + landscape + '"' + attrs +
          (item.poster ? ' poster="' + escapeAttr(assetUrl(item.poster)) + '"' : '') +
          ' aria-label="' + escapeAttr(item.title || item.alt || 'Portfolio video') + '" src="' + escapeAttr(assetUrl(item.src)) + '"></video>';
      }
      if (item.type === 'embed' && item.url) {
        const embed = embedUrl(item.url);
        if (embed) return '<iframe class="video-embed" src="' + escapeAttr(embed) + '" title="' + escapeAttr(item.title || 'Video') + '" allowfullscreen loading="lazy"></iframe>';
        return '<p><a href="' + escapeAttr(item.url) + '" target="_blank" rel="noopener">' + escapeHtml(item.title || item.url) + '</a></p>';
      }
      if (item.type === 'gallery') return '<div class="gallery">' + renderMedia(item.items || []) + '</div>';
      return '';
    }).join('');
  }

  document.addEventListener('loadedmetadata', function (event) {
    var video = event.target;
    if (video && video.tagName === 'VIDEO' && video.classList.contains('uploaded-video') && video.videoWidth && video.videoHeight) {
      video.style.aspectRatio = video.videoWidth + ' / ' + video.videoHeight;
      video.classList.toggle('video-landscape', video.videoWidth > video.videoHeight);
    }
  }, true);

  window.MWMedia = { render: renderMedia, embedUrl: embedUrl };

  function assetUrl(src) {
    if (!src) return '';
    if (/^(https?:|data:|\/)/.test(src)) return src;
    return '/' + src.replace(/^\.\//, '');
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, function (ch) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch];
    });
  }
  function escapeAttr(value) { return escapeHtml(value); }

  window.MWSite = {
    render: render,
    load: function () {
      return fetch('/content.json', { cache: 'no-store' })
        .then(function (res) { if (!res.ok) throw new Error('content'); return res.json(); })
        .then(render)
        .catch(function () { /* keep the initial HTML text */ });
    }
  };
})();
