(function () {
  MWTheme.init();

  const SITE = 'https://mohan-portfolio-neon.vercel.app';
  const root = document.getElementById('main');
  const menu = document.getElementById('menu');
  const links = document.getElementById('links');

  menu.onclick = function () {
    const open = links.classList.toggle('open');
    menu.setAttribute('aria-expanded', open ? 'true' : 'false');
  };
  links.onclick = function (e) {
    if (e.target.tagName === 'A') {
      links.classList.remove('open');
      menu.setAttribute('aria-expanded', 'false');
    }
  };

  function esc(value) {
    return String(value ?? '').replace(/[&<>"']/g, function (ch) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch];
    });
  }

  function assetUrl(src) {
    if (!src) return '';
    if (/^(https?:|data:|\/)/.test(src)) return src;
    return '/' + String(src).replace(/^\.\//, '');
  }

  function absUrl(src) {
    const path = assetUrl(src);
    if (!path) return SITE + '/assets/og.jpg';
    if (/^https?:/.test(path)) return path;
    return SITE + path;
  }

  function setMeta(selector, value) {
    const el = document.querySelector(selector);
    if (el && value) el.setAttribute('content', value);
  }

  function applySeo(opts) {
    document.title = opts.title;
    setMeta('meta[name="description"]', opts.description);
    setMeta('meta[property="og:title"]', opts.title);
    setMeta('meta[property="og:description"]', opts.description);
    setMeta('meta[property="og:url"]', opts.url);
    setMeta('meta[property="og:type"]', opts.type || 'website');
    setMeta('meta[property="og:image"]', opts.image);
    setMeta('meta[property="og:image:alt"]', opts.imageAlt || opts.title);
    setMeta('meta[name="twitter:title"]', opts.title);
    setMeta('meta[name="twitter:description"]', opts.description);
    setMeta('meta[name="twitter:image"]', opts.image);
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) canonical.setAttribute('href', opts.url);
  }

  function formatDate(value) {
    if (!value) return '';
    const date = new Date(value + (String(value).length === 10 ? 'T00:00:00' : ''));
    if (Number.isNaN(date.getTime())) return String(value);
    return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  }

  function youtubeId(url) {
    try {
      const u = new URL(url);
      const host = u.hostname.replace(/^www\./, '');
      if (host === 'youtu.be') return u.pathname.split('/').filter(Boolean)[0] || '';
      if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
        if (u.searchParams.get('v')) return u.searchParams.get('v');
        const parts = u.pathname.split('/').filter(Boolean);
        if (parts[0] === 'embed' || parts[0] === 'shorts' || parts[0] === 'live') return parts[1] || '';
      }
    } catch (e) {}
    return '';
  }

  function publishedPosts(newsroom) {
    return (newsroom.posts || [])
      .filter(function (post) { return post && post.published && post.slug && post.title; })
      .slice()
      .sort(function (a, b) { return String(b.date || '').localeCompare(String(a.date || '')); });
  }

  function coverHtml(post, className) {
    if (post.cover) {
      return '<img src="' + esc(assetUrl(post.cover)) + '" alt="' + esc(post.coverAlt || post.title || '') + '">';
    }
    return '<div class="ph" role="img" aria-label="' + esc(post.title || 'News cover') + '"></div>';
  }

  function cardHtml(post, featured) {
    const href = '/newsroom/' + encodeURIComponent(post.slug);
    const wrap = featured ? 'featured' : 'card';
    const heading = featured ? 'h2' : 'h3';
    return '<' + (featured ? 'article' : 'article') + ' class="' + wrap + '">' +
      '<a class="cover-link" href="' + href + '">' + coverHtml(post) + '</a>' +
      '<div class="body">' +
      '<div class="meta">' + (post.category ? '<span class="tag">' + esc(post.category) + '</span>' : '') +
      (post.date ? '<time datetime="' + esc(post.date) + '">' + esc(formatDate(post.date)) + '</time>' : '') +
      (featured ? '<span>' + (post.featured ? 'Featured' : 'Latest') + '</span>' : '') + '</div>' +
      '<' + heading + '><a class="title" href="' + href + '">' + esc(post.title) + '</a></' + heading + '>' +
      (post.excerpt ? '<p class="mut">' + esc(post.excerpt) + '</p>' : '') +
      '<p><a class="btn" href="' + href + '">Read story</a></p>' +
      '</div></' + 'article>';
  }

  function rich(text) {
    return esc(text).replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, function (_, label, href) {
      return '<a href="' + href + '" target="_blank" rel="noopener">' + label + '</a>';
    });
  }

  function blockHtml(block) {
    if (!block) return '';
    if (block.type === 'heading') return '<h2 class="block">' + rich(block.text || '') + '</h2>';
    if (block.type === 'text') {
      const lines = String(block.text || '').split('\n');
      const items = lines.map(function (line) { return line.trim(); }).filter(Boolean);
      if (items.length && items.every(function (line) { return line.indexOf('- ') === 0; })) {
        return '<ul class="block">' + items.map(function (line) {
          return '<li>' + rich(line.slice(2)) + '</li>';
        }).join('') + '</ul>';
      }
      return '<p class="block">' + rich(block.text || '') + '</p>';
    }
    if (block.type === 'button') {
      return '<p class="block"><a class="btn p" href="' + esc(block.href || '#') + '">' + esc(block.text || 'Open') + '</a></p>';
    }
    if (block.type === 'image' && block.src) {
      return '<figure class="block"><img src="' + esc(assetUrl(block.src)) + '" alt="' + esc(block.alt || '') + '"></figure>';
    }
    return '';
  }

  function shareHtml(url, title) {
    const encoded = encodeURIComponent(url);
    const text = encodeURIComponent(title + ' ' + url);
    return '<div class="share" role="group" aria-label="Share this story">' +
      '<button type="button" class="btn" data-copy="' + esc(url) + '">Copy link</button>' +
      '<a class="btn" href="https://www.linkedin.com/sharing/share-offsite/?url=' + encoded + '" target="_blank" rel="noopener" aria-label="Share on LinkedIn">LinkedIn</a>' +
      '<a class="btn" href="https://twitter.com/intent/tweet?url=' + encoded + '&text=' + encodeURIComponent(title) + '" target="_blank" rel="noopener" aria-label="Share on X">Share on X</a>' +
      '<a class="btn" href="https://wa.me/?text=' + text + '" target="_blank" rel="noopener" aria-label="Share on WhatsApp">WhatsApp</a>' +
      '<p class="status" id="share-status" role="status"></p>' +
      '</div>';
  }

  function renderList(content, category) {
    const newsroom = content.newsroom || {};
    const posts = publishedPosts(newsroom);
    const cats = [];
    posts.forEach(function (post) {
      if (post.category && cats.indexOf(post.category) === -1) cats.push(post.category);
    });
    const filtered = category ? posts.filter(function (post) { return post.category === category; }) : posts;
    const featured = filtered.find(function (post) { return post.featured; }) || filtered[0];
    const rest = featured ? filtered.filter(function (post) { return post !== featured; }) : [];

    applySeo({
      title: (newsroom.title || 'Newsroom') + ' — Mohan Washington',
      description: newsroom.intro || 'News and updates from Mohan Washington, Founder & CEO of Synapse Brand.',
      url: SITE + '/newsroom',
      image: (content.seo && content.seo.ogImage) || SITE + '/assets/og.jpg',
      imageAlt: 'Mohan Washington, founder of Synapse Brand',
      type: 'website'
    });

    let html = '<h1>' + esc(newsroom.title || 'Newsroom') + '</h1>';
    html += '<p class="lead">' + esc(newsroom.intro || 'Updates from Mohan Washington.') + '</p>';

    if (!posts.length) {
      html += '<div class="empty"><h2>' + esc(newsroom.empty || 'No stories yet — check back soon.') + '</h2><p class="mut">Published stories will appear here.</p></div>';
      root.innerHTML = html;
      return;
    }

    if (cats.length) {
      html += '<div class="filters" role="group" aria-label="Filter stories by category">';
      html += '<button type="button" data-cat="" aria-pressed="' + (!category ? 'true' : 'false') + '">All</button>';
      cats.forEach(function (cat) {
        html += '<button type="button" data-cat="' + esc(cat) + '" aria-pressed="' + (category === cat ? 'true' : 'false') + '">' + esc(cat) + '</button>';
      });
      html += '</div>';
    }

    if (!filtered.length) {
      html += '<div class="empty"><h2>No stories in this category</h2><p class="mut">Try another filter or view all stories.</p></div>';
    } else {
      html += cardHtml(featured, true);
      if (rest.length) html += '<div class="grid">' + rest.map(function (post) { return cardHtml(post, false); }).join('') + '</div>';
    }
    root.innerHTML = html;
  }

  function renderPost(content, slug) {
    const newsroom = content.newsroom || {};
    const post = publishedPosts(newsroom).find(function (item) { return item.slug === slug; });
    if (!post) {
      applySeo({
        title: 'Story not found — Mohan Washington',
        description: 'This news story could not be found.',
        url: SITE + '/newsroom/' + encodeURIComponent(slug || ''),
        image: SITE + '/assets/og.jpg',
        type: 'website'
      });
      root.innerHTML = '<p class="back"><a href="/newsroom">Back to Newsroom</a></p><h1>Story not found</h1><p class="lead">This story is unpublished or does not exist.</p><p><a class="btn p" href="/newsroom">Back to Newsroom</a></p>';
      return;
    }

    const url = SITE + '/newsroom/' + encodeURIComponent(post.slug);
    const image = post.cover ? absUrl(post.cover) : ((content.seo && content.seo.ogImage) || SITE + '/assets/og.jpg');
    applySeo({
      title: post.seoTitle || (post.title + ' — Mohan Washington'),
      description: post.seoDescription || post.excerpt || post.title,
      url: url,
      image: image,
      imageAlt: post.coverAlt || post.title,
      type: 'article'
    });

    const videoId = post.youtube ? youtubeId(post.youtube) : '';
    let html = '<article class="article">';
    html += '<p class="back"><a href="/newsroom">Back to Newsroom</a></p>';
    html += '<div class="meta">' + (post.category ? '<span class="tag">' + esc(post.category) + '</span>' : '') +
      (post.date ? '<time datetime="' + esc(post.date) + '">' + esc(formatDate(post.date)) + '</time>' : '') + '</div>';
    html += '<h1>' + esc(post.title) + '</h1>';
    if (post.excerpt) html += '<p class="lead">' + esc(post.excerpt) + '</p>';
    html += '<div class="cover">' + coverHtml(post) + '</div>';
    html += (post.blocks || []).map(blockHtml).join('');
    if (videoId) {
      html += '<div class="block"><iframe class="video-embed" src="https://www.youtube-nocookie.com/embed/' + esc(videoId) + '" title="' + esc(post.title + ' video') + '" allowfullscreen loading="lazy" referrerpolicy="strict-origin-when-cross-origin"></iframe></div>';
    } else if (post.youtube) {
      html += '<p class="block"><a href="' + esc(post.youtube) + '" target="_blank" rel="noopener">Watch on YouTube</a></p>';
    }
    html += shareHtml(url, post.title);
    html += '</article>';
    root.innerHTML = html;
  }

  function currentSlug() {
    const parts = location.pathname.replace(/\/+$/, '').split('/').filter(Boolean);
    if (parts[0] !== 'newsroom') return '';
    return decodeURIComponent(parts[1] || '');
  }

  function applyChrome(content) {
    if (content.brand) {
      const logo = document.querySelector('.logo');
      if (logo) logo.textContent = content.brand;
    }
    const nav = content.nav || {};
    document.querySelectorAll('nav.links a').forEach(function (a) {
      const href = a.getAttribute('href') || '';
      if (href === '/') a.textContent = nav.home || a.textContent;
      else if (href === '/newsroom') a.textContent = nav.newsroom || 'Newsroom';
      else if (href.indexOf('/#') === 0) {
        const key = href.slice(2);
        if (nav[key]) a.textContent = nav[key];
      }
    });
    const connect = document.querySelector('header .btn.p');
    if (connect && nav.connect) connect.textContent = nav.connect;
    const footCopy = document.querySelector('footer .foot-copy');
    if (footCopy && content.footer) footCopy.textContent = content.footer;
    const footNews = document.querySelector('footer a[href="/newsroom"]');
    if (footNews) footNews.textContent = nav.newsroom || 'Newsroom';
  }

  let cache = null;
  let activeCat = '';

  function draw() {
    const slug = currentSlug();
    if (slug) renderPost(cache, slug);
    else renderList(cache, activeCat);
  }

  root.addEventListener('click', function (e) {
    const filter = e.target.closest('[data-cat]');
    if (filter) {
      activeCat = filter.getAttribute('data-cat') || '';
      draw();
      return;
    }
    const copyBtn = e.target.closest('[data-copy]');
    if (!copyBtn) return;
    const value = copyBtn.getAttribute('data-copy');
    const status = document.getElementById('share-status');
    const done = function () { if (status) status.textContent = 'Link copied.'; };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(value).then(done).catch(function () {
        if (status) status.textContent = value;
      });
    } else if (status) {
      status.textContent = value;
    }
  });

  fetch('/content.json', { cache: 'no-store' }).then(function (res) { return res.json(); }).then(function (content) {
    cache = content;
    applyChrome(content);
    draw();
  }).catch(function () {
    root.innerHTML = '<h1>Newsroom</h1><div class="empty"><h2>No stories yet — check back soon.</h2></div>';
  });
})();
