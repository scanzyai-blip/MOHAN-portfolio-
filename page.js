(function () {
  MWTheme.init();
  const parts = location.pathname.replace(/\/+$/, '').split('/').filter(Boolean);
  const slug = decodeURIComponent(parts[0] === 'p' ? (parts[1] || '') : (parts[0] || ''));

  function blockHtml(block) {
    if (!block) return '';
    if (block.type === 'heading') return '<h2 class="block">' + esc(block.text || '') + '</h2>';
    if (block.type === 'text') return '<p class="block">' + esc(block.text || '') + '</p>';
    if (block.type === 'button') return '<p class="block"><a class="btn p" href="' + esc(block.href || '#') + '">' + esc(block.text || 'Open') + '</a></p>';
    if (block.type === 'video' && block.url && !block.src) {
      return '<div class="block">' + MWMedia.render([{ type: 'embed', url: block.url, title: block.title || 'Video' }]) + '</div>';
    }
    if (block.type === 'image' || block.type === 'video' || block.type === 'gallery') {
      return '<div class="block">' + MWMedia.render([block]) + '</div>';
    }
    return '';
  }
  function esc(value) {
    return String(value).replace(/[&<>"']/g, function (ch) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch];
    });
  }
  function linkify(text) {
    return esc(text).replace(/(https:\/\/[^\s<]+)|([A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,})/gi, function (match, url, email) {
      if (url) return '<a href="' + url + '" target="_blank" rel="noopener">' + url + '</a>';
      return '<a href="mailto:' + email + '">' + email + '</a>';
    }).replace(/(^|[\s(])(\/(?:privacy|terms))\b/g, function (_, lead, path) {
      return lead + '<a href="' + path + '">' + path + '</a>';
    });
  }
  function renderLegalBody(body) {
    const lines = String(body || '').replace(/\r\n/g, '\n').split('\n');
    let html = '';
    let list = [];
    let para = [];
    function flushPara() {
      if (!para.length) return;
      html += '<p>' + para.map(linkify).join('<br>') + '</p>';
      para = [];
    }
    function flushList() {
      if (!list.length) return;
      html += '<ul>' + list.map(function (item) { return '<li>' + linkify(item) + '</li>'; }).join('') + '</ul>';
      list = [];
    }
    lines.forEach(function (raw) {
      const line = raw.trim();
      if (!line) {
        flushPara();
        flushList();
        return;
      }
      if (line.indexOf('### ') === 0) {
        flushPara();
        flushList();
        html += '<h3>' + esc(line.slice(4)) + '</h3>';
        return;
      }
      if (line.indexOf('## ') === 0) {
        flushPara();
        flushList();
        html += '<h2>' + esc(line.slice(3)) + '</h2>';
        return;
      }
      if (line.indexOf('- ') === 0) {
        flushPara();
        list.push(line.slice(2));
        return;
      }
      flushList();
      para.push(line);
    });
    flushPara();
    flushList();
    return html;
  }
  function renderFooter(content) {
    const foot = document.getElementById('foot');
    foot.innerHTML = '<p class="foot-copy"></p><nav class="foot-links" aria-label="Legal"><a href="/privacy">Privacy Policy</a><a href="/terms">Terms of Use</a></nav>';
    foot.querySelector('.foot-copy').textContent = (content && content.footer) || '';
  }
  function renderLegal(page) {
    const root = document.getElementById('page');
    root.classList.add('legal');
    document.title = page.seoTitle || page.title || 'Mohan Washington';
    const desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute('content', page.seoDescription || page.title || '');
    const updated = page.effectiveDate ? '<p class="updated">Effective date: ' + esc(page.effectiveDate) + '</p>' : '';
    const body = String(page.body || '');
    const cleaned = body.replace(/^Effective date:\s*.+\n+/, '');
    root.innerHTML = '<h1>' + esc(page.title || '') + '</h1>' + updated + renderLegalBody(cleaned);
  }

  fetch('/content.json', { cache: 'no-store' }).then(function (res) { return res.json(); }).then(function (content) {
    renderFooter(content);
    const legal = content.legal || {};
    if ((slug === 'privacy' || slug === 'terms') && legal[slug]) {
      renderLegal(legal[slug]);
      return;
    }
    const page = (content.pages || []).find(function (item) { return item.slug === slug; });
    const root = document.getElementById('page');
    if (!page) {
      document.title = 'Page not found — Mohan Washington';
      root.innerHTML = '<h1>Page not found</h1><p>This page could not be found.</p><p><a class="btn p" href="/">Back to home</a></p>';
      return;
    }
    document.title = page.seoTitle || page.title || 'Mohan Washington';
    const desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute('content', page.seoDescription || page.title || '');
    root.innerHTML = '<h1>' + esc(page.title || '') + '</h1>' + (page.blocks || []).map(blockHtml).join('');
  }).catch(function () {
    document.getElementById('page').innerHTML = '<h1>Page not found</h1><p><a href="/">Back to home</a></p>';
  });
})();
