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

  fetch('/content.json', { cache: 'no-store' }).then(function (res) { return res.json(); }).then(function (content) {
    const page = (content.pages || []).find(function (item) { return item.slug === slug; });
    const root = document.getElementById('page');
    const footCopy = document.querySelector('#foot .foot-copy');
    if (footCopy) footCopy.textContent = content.footer || '';
    else document.getElementById('foot').textContent = content.footer || '';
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
