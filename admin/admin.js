(function () {
  const sections = [
    ['hero', 'Hero'], ['about', 'About'], ['projects', 'Projects'], ['expertise', 'Expertise'],
    ['journey', 'Journey'], ['vision', 'Vision'], ['investors', 'Investors'], ['contact', 'Contact'],
    ['media', 'Media'], ['pages', 'Pages'], ['newsroom', 'Newsroom'], ['footer', 'Footer'], ['seo', 'SEO'], ['photo', 'Photo']
  ];
  let content = null;
  let current = 'hero';
  const pending = [];

  const $ = (id) => document.getElementById(id);
  const toast = (msg) => {
    const el = $('toast');
    el.hidden = false;
    el.textContent = msg;
    clearTimeout(toast.t);
    toast.t = setTimeout(() => { el.hidden = true; }, 3200);
  };

  function themeInit() {
    const apply = () => {
      const theme = localStorage.getItem('theme') === 'light' ? 'light' : 'dark';
      document.documentElement.dataset.theme = theme;
      $('theme').textContent = theme === 'dark' ? '☀' : '☾';
    };
    apply();
    $('theme').onclick = () => {
      localStorage.setItem('theme', localStorage.getItem('theme') === 'light' ? 'dark' : 'light');
      apply();
    };
  }

  function field(label, value, path, area) {
    const tag = area ? 'textarea' : 'input';
    return `<label>${label}<${tag} data-path="${path}">${area ? esc(value || '') : ''}</${tag}>`.replace(
      `<${tag} data-path="${path}">`,
      area ? `<textarea data-path="${path}">` : `<input data-path="${path}" value="${esc(value || '')}">`
    );
  }
  function esc(v) {
    return String(v ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  }
  function setPath(obj, path, value) {
    const parts = path.split('.');
    let cur = obj;
    for (let i = 0; i < parts.length - 1; i++) cur = cur[parts[i]];
    cur[parts[parts.length - 1]] = value;
  }
  function getPath(obj, path) {
    return path.split('.').reduce((a, k) => (a == null ? a : a[k]), obj);
  }

  function mediaEditor(path, items) {
    const list = items || [];
    return `<div class="item"><strong>Images and videos</strong>
      ${list.map((item, i) => `<div class="item">
        <div>${esc(item.type)} ${esc(item.alt || item.title || item.src || item.url || '')}</div>
        ${item.type === 'image' ? field('Alt text', item.alt, path + '.' + i + '.alt') : ''}
        <button type="button" data-del-media="${path}" data-index="${i}">Remove</button>
      </div>`).join('')}
      <label>Add image<input type="file" accept="image/jpeg,image/png,image/webp" data-upload="${path}" data-kind="image"></label>
      <label>Add short video (MP4/WebM, under 3 MB)<input type="file" accept="video/mp4,video/webm" data-upload="${path}" data-kind="video"></label>
      <label>Or video URL (YouTube, Vimeo, or file link)<input data-embed="${path}" placeholder="https://"></label>
      <button type="button" data-add-embed="${path}">Add video link</button>
      <button type="button" data-add-gallery="${path}">Add gallery from current images</button>
    </div>`;
  }

  function renderNav() {
    $('nav').innerHTML = sections.map(([id, label]) => `<button type="button" data-section="${id}" class="${id === current ? 'on' : ''}">${label}</button>`).join('');
  }

  function renderEditor() {
    $('section-title').textContent = sections.find((s) => s[0] === current)[1];
    const c = content;
    let html = '';
    if (current === 'hero') {
      html = field('Brand name', c.brand, 'brand') + field('Eyebrow', c.hero.eyebrow, 'hero.eyebrow', true) +
        field('Title', c.hero.title, 'hero.title') + field('Intro', c.hero.intro, 'hero.intro', true) +
        field('Primary button', c.hero.primaryCta, 'hero.primaryCta') + field('Second button', c.hero.secondaryCta, 'hero.secondaryCta') +
        field('Third button', c.hero.tertiaryCta, 'hero.tertiaryCta') + field('Claim', c.claim, 'claim');
    } else if (current === 'about') {
      html = field('Title', c.about.title, 'about.title') + field('Paragraph 1', c.about.paragraphs[0], 'about.paragraphs.0', true) +
        field('Paragraph 2', c.about.paragraphs[1], 'about.paragraphs.1', true) + field('How I work title', c.about.howTitle, 'about.howTitle') +
        field('How I work text', c.about.howBody, 'about.howBody', true);
    } else if (current === 'projects') {
      html = field('Section title', c.projectsTitle, 'projectsTitle') + c.projects.map((p, i) => `<div class="item">
        <strong>Project ${i + 1}</strong>
        ${field('Title', p.title, 'projects.' + i + '.title')}
        ${field('Tagline', p.tagline, 'projects.' + i + '.tagline')}
        ${field('Description', p.description, 'projects.' + i + '.description', true)}
        ${field('Link', p.link, 'projects.' + i + '.link')}
        ${field('Image path', p.image, 'projects.' + i + '.image')}
        <label>Upload project image<input type="file" accept="image/jpeg,image/png,image/webp" data-project-image="${i}"></label>
        ${field('Status', p.status, 'projects.' + i + '.status')}
        ${field('Features', p.features, 'projects.' + i + '.features', true)}
        ${field('Note', p.note, 'projects.' + i + '.note', true)}
        <label><input type="checkbox" data-path="projects.${i}.flagship" ${p.flagship ? 'checked' : ''}> Flagship</label>
        ${mediaEditor('projects.' + i + '.media', p.media)}
        <div class="item-actions">
          <button type="button" data-move="projects" data-index="${i}" data-dir="-1">Up</button>
          <button type="button" data-move="projects" data-index="${i}" data-dir="1">Down</button>
          <button type="button" data-remove="projects" data-index="${i}">Remove</button>
        </div>
      </div>`).join('') + '<button type="button" id="add-project">Add project</button>';
    } else if (current === 'expertise') {
      html = field('Title', c.expertise.title, 'expertise.title') + field('Skills, one per line', c.expertise.items.join('\n'), 'expertise.items', true) +
        field('Tools title', c.expertise.toolsTitle, 'expertise.toolsTitle') + field('Tools', c.expertise.tools, 'expertise.tools', true) +
        field('Role title', c.expertise.roleTitle, 'expertise.roleTitle') + field('Role text', c.expertise.roleBody, 'expertise.roleBody', true) +
        field('Partner note', c.expertise.partner, 'expertise.partner', true);
    } else if (current === 'journey') {
      html = field('Title', c.journey.title, 'journey.title') + c.journey.items.map((item, i) => `<div class="item">
        ${field('Status', item.status, 'journey.items.' + i + '.status')}
        ${field('Text', item.text, 'journey.items.' + i + '.text')}
        <label><input type="checkbox" data-path="journey.items.${i}.done" ${item.done ? 'checked' : ''}> Completed</label>
        <button type="button" data-remove="journey.items" data-index="${i}">Remove</button>
      </div>`).join('') + '<button type="button" id="add-journey">Add timeline item</button>';
    } else if (current === 'vision') {
      html = field('Title', c.vision.title, 'vision.title') + field('Vision title', c.vision.visionTitle, 'vision.visionTitle') +
        field('Vision text', c.vision.visionBody, 'vision.visionBody', true) + field('Mission title', c.vision.missionTitle, 'vision.missionTitle') +
        field('Mission text', c.vision.missionBody, 'vision.missionBody', true) + field('Note', c.vision.note, 'vision.note', true);
    } else if (current === 'investors') {
      html = field('Title', c.investors.title, 'investors.title') + field('Intro', c.investors.intro, 'investors.intro', true) +
        c.investors.amounts.map((a, i) => field('Amount ' + (i + 1), a.value, 'investors.amounts.' + i + '.value') + field('Label ' + (i + 1), a.label, 'investors.amounts.' + i + '.label')).join('') +
        field('Note', c.investors.note, 'investors.note', true) + field('Capital title', c.investors.capitalTitle, 'investors.capitalTitle') +
        field('Capital text', c.investors.capital, 'investors.capital', true);
    } else if (current === 'contact') {
      html = field('Title', c.contact.title, 'contact.title') + field('Intro', c.contact.intro, 'contact.intro', true) +
        field('Email', c.contact.email, 'contact.email') + field('LinkedIn URL', c.contact.linkedin, 'contact.linkedin') +
        field('LinkedIn label', c.contact.linkedinLabel, 'contact.linkedinLabel');
    } else if (current === 'media') {
      html = Object.keys(c.media || {}).map((key) => `<h3>${esc(key)}</h3>` + mediaEditor('media.' + key, c.media[key])).join('');
    } else if (current === 'newsroom') {
      html = newsroomEditor();
    } else if (current === 'pages') {
      html = (c.pages || []).map((page, i) => `<div class="item">
        <strong>${esc(page.title || 'Untitled page')}</strong>
        ${field('Title', page.title, 'pages.' + i + '.title')}
        ${field('URL slug', page.slug, 'pages.' + i + '.slug')}
        ${field('Nav label', page.navLabel, 'pages.' + i + '.navLabel')}
        ${field('SEO title', page.seoTitle, 'pages.' + i + '.seoTitle')}
        ${field('SEO description', page.seoDescription, 'pages.' + i + '.seoDescription', true)}
        <label><input type="checkbox" data-path="pages.${i}.showInNav" ${page.showInNav ? 'checked' : ''}> Show in menu</label>
        ${(page.blocks || []).map((block, b) => `<div class="item">
          <div>${esc(block.type)}</div>
          ${block.type === 'image' ? field('Alt text', block.alt, 'pages.' + i + '.blocks.' + b + '.alt') + field('Image path', block.src, 'pages.' + i + '.blocks.' + b + '.src') : ''}
          ${block.type === 'video' ? field('Video path or URL', block.src || block.url, block.src ? 'pages.' + i + '.blocks.' + b + '.src' : 'pages.' + i + '.blocks.' + b + '.url') : ''}
          ${block.type === 'heading' || block.type === 'text' || block.type === 'button' ? field('Text', block.text, 'pages.' + i + '.blocks.' + b + '.text', block.type === 'text') : ''}
          ${block.type === 'button' ? field('Link', block.href, 'pages.' + i + '.blocks.' + b + '.href') : ''}
          ${block.type === 'gallery' ? mediaEditor('pages.' + i + '.blocks.' + b + '.items', block.items) : ''}
          <button type="button" data-remove-block="${i}" data-index="${b}">Remove block</button>
        </div>`).join('')}
        <div class="item-actions">
          <button type="button" data-add-block="${i}" data-type="heading">Heading</button>
          <button type="button" data-add-block="${i}" data-type="text">Text</button>
          <button type="button" data-add-block="${i}" data-type="image">Image</button>
          <button type="button" data-add-block="${i}" data-type="video">Video</button>
          <button type="button" data-add-block="${i}" data-type="gallery">Gallery</button>
          <button type="button" data-add-block="${i}" data-type="button">Button</button>
          <button type="button" data-remove="pages" data-index="${i}">Delete page</button>
        </div>
        <label>Upload image into this page<input type="file" accept="image/jpeg,image/png,image/webp" data-page-image="${i}"></label>
      </div>`).join('') + '<button type="button" id="add-page">Create page</button>';
    } else if (current === 'footer') {
      html = field('Footer text', c.footer, 'footer', true);
    } else if (current === 'seo') {
      html = field('Site title', c.seo.title, 'seo.title') + field('Meta description', c.seo.description, 'seo.description', true) +
        field('Share image URL', c.seo.ogImage, 'seo.ogImage');
    } else if (current === 'photo') {
      html = field('Alt text', c.photo.alt, 'photo.alt') + field('JPG path', c.photo.jpg, 'photo.jpg') + field('WebP path', c.photo.webp, 'photo.webp') +
        '<label>Upload new portrait<input id="photo-file" type="file" accept="image/jpeg,image/png,image/webp"></label>';
    }
    $('editor').innerHTML = html;
    $('editor').querySelectorAll('input[data-path],textarea[data-path]').forEach((el) => {
      if (el.type === 'checkbox') return;
      if (el.tagName === 'INPUT') el.value = getPath(content, el.dataset.path) ?? '';
    });
  }

  function collect() {
    $('editor').querySelectorAll('[data-path]').forEach((el) => {
      const path = el.dataset.path;
      if (el.type === 'checkbox') setPath(content, path, el.checked);
      else if (path === 'expertise.items') content.expertise.items = el.value.split('\n').map((s) => s.trim()).filter(Boolean);
      else setPath(content, path, el.value);
    });
    newsroomState().posts.forEach((post) => {
      post.slug = slugify(post.slug || post.title);
    });
    $('editor').querySelectorAll('select[data-path]').forEach((el) => {
      setPath(content, el.dataset.path, el.value);
    });
  }

  async function compressImage(file) {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.82));
    return blob;
  }

  function blobToBase64(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result).split(',')[1]);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }

  async function queueFile(file, kind) {
    if (kind === 'image') {
      const blob = await compressImage(file);
      const name = file.name.replace(/\.[^.]+$/, '') + '.jpg';
      pending.push({ name, type: 'image/jpeg', data: await blobToBase64(blob) });
      return 'assets/' + name.toLowerCase().replace(/[^a-z0-9._-]+/g, '-');
    }
    if (file.size > 3 * 1024 * 1024) throw new Error('Video is over 3 MB. Use a YouTube or Vimeo link instead.');
    pending.push({ name: file.name, type: file.type, data: await blobToBase64(file) });
    return 'assets/' + file.name.toLowerCase().replace(/[^a-z0-9._-]+/g, '-');
  }

  function mediaList(path) {
    const list = getPath(content, path);
    if (!Array.isArray(list)) setPath(content, path, []);
    return getPath(content, path);
  }

  function coverSrc(src) {
    const value = String(src || '');
    if (!value) return '';
    if (/^(https?:|data:|\/)/.test(value)) return value;
    return '/' + value.replace(/^\.\//, '');
  }

  function slugify(value) {
    return String(value || 'story').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80) || 'story';
  }

  function today() {
    return new Date().toISOString().slice(0, 10);
  }

  function youtubeOk(url) {
    if (!url) return true;
    try {
      const host = new URL(url).hostname.replace(/^www\./, '');
      return host === 'youtu.be' || host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com';
    } catch (e) {
      return false;
    }
  }

  function newsroomState() {
    content.newsroom = content.newsroom || { title: 'Newsroom', intro: 'Updates from Mohan Washington.', empty: 'No stories yet — check back soon.', posts: [] };
    content.newsroom.posts = content.newsroom.posts || [];
    return content.newsroom;
  }

  function newsroomEditor() {
    const news = newsroomState();
    return field('Newsroom title', news.title, 'newsroom.title') +
      field('Intro', news.intro, 'newsroom.intro', true) +
      field('Empty state text', news.empty, 'newsroom.empty') +
      (news.posts.length ? '' : '<p class="muted">No stories yet. Create a post to publish it on /newsroom.</p>') +
      news.posts.map((post, i) => `<div class="item">
        <strong>${esc(post.title || 'Untitled story')}</strong>
        <div class="muted">${post.published ? 'Published' : 'Draft'} · /newsroom/${esc(post.slug || '')}</div>
        ${post.cover ? `<img class="preview" src="${esc(coverSrc(post.cover))}" alt="">` : ''}
        ${field('Title', post.title, 'newsroom.posts.' + i + '.title')}
        ${field('URL slug', post.slug, 'newsroom.posts.' + i + '.slug')}
        ${field('Date', post.date, 'newsroom.posts.' + i + '.date')}
        <label>Category
          <select data-path="newsroom.posts.${i}.category">
            ${['Announcement', 'Product', 'Press', 'Event', 'Market Insights', 'AI', 'Africa Tech'].map((cat) => `<option value="${cat}" ${post.category === cat ? 'selected' : ''}>${cat}</option>`).join('')}
            ${post.category && !['Announcement', 'Product', 'Press', 'Event', 'Market Insights', 'AI', 'Africa Tech'].includes(post.category) ? `<option value="${esc(post.category)}" selected>${esc(post.category)}</option>` : ''}
          </select>
        </label>
        ${field('Excerpt', post.excerpt, 'newsroom.posts.' + i + '.excerpt', true)}
        ${field('Cover image path', post.cover, 'newsroom.posts.' + i + '.cover')}
        ${field('Cover image alt text', post.coverAlt, 'newsroom.posts.' + i + '.coverAlt')}
        <label>Upload cover image<input type="file" accept="image/jpeg,image/png,image/webp" data-news-cover="${i}"></label>
        ${field('YouTube link', post.youtube, 'newsroom.posts.' + i + '.youtube')}
        ${field('SEO title', post.seoTitle, 'newsroom.posts.' + i + '.seoTitle')}
        ${field('SEO description', post.seoDescription, 'newsroom.posts.' + i + '.seoDescription', true)}
        <label><input type="checkbox" data-path="newsroom.posts.${i}.published" ${post.published ? 'checked' : ''}> Published</label>
        <label><input type="checkbox" data-path="newsroom.posts.${i}.featured" ${post.featured ? 'checked' : ''}> Featured</label>
        ${(post.blocks || []).map((block, b) => `<div class="item">
          <div>${esc(block.type)}</div>
          ${block.type === 'image' ? field('Alt text', block.alt, 'newsroom.posts.' + i + '.blocks.' + b + '.alt') + field('Image path', block.src, 'newsroom.posts.' + i + '.blocks.' + b + '.src') : ''}
          ${block.type === 'heading' || block.type === 'text' || block.type === 'button' ? field('Text', block.text, 'newsroom.posts.' + i + '.blocks.' + b + '.text', block.type === 'text') : ''}
          ${block.type === 'button' ? field('Link', block.href, 'newsroom.posts.' + i + '.blocks.' + b + '.href') : ''}
          <button type="button" data-remove-news-block="${i}" data-index="${b}">Remove block</button>
        </div>`).join('')}
        <div class="item-actions">
          <button type="button" data-add-news-block="${i}" data-type="heading">Heading</button>
          <button type="button" data-add-news-block="${i}" data-type="text">Text</button>
          <button type="button" data-add-news-block="${i}" data-type="image">Image</button>
          <button type="button" data-add-news-block="${i}" data-type="button">Button</button>
          <button type="button" data-toggle-publish="${i}">${post.published ? 'Unpublish' : 'Publish'}</button>
          <button type="button" data-remove="newsroom.posts" data-index="${i}">Delete story</button>
        </div>
        <label>Upload image into this story<input type="file" accept="image/jpeg,image/png,image/webp" data-news-image="${i}"></label>
      </div>`).join('') + '<button type="button" id="add-news">Create story</button>';
  }

  async function onEditorClick(e) {
    const t = e.target;
    if (t.id === 'add-project') { collect(); content.projects.push({ title: 'New project', tagline: '', description: '', link: '', image: '', flagship: false, status: '', plannedLabel: '', features: '', note: '', media: [] }); renderEditor(); }
    if (t.id === 'add-journey') { collect(); content.journey.items.push({ done: false, status: 'Planned', text: '' }); renderEditor(); }
    if (t.id === 'add-page') { collect(); content.pages.push({ title: 'New page', slug: 'new-page', navLabel: 'New page', seoTitle: 'New page', seoDescription: '', showInNav: false, blocks: [{ type: 'heading', text: 'New page' }] }); renderEditor(); }
    if (t.id === 'add-news') {
      collect();
      const posts = newsroomState().posts;
      posts.unshift({
        title: 'New story',
        slug: 'new-story-' + Date.now().toString().slice(-4),
        date: today(),
        category: 'Announcement',
        excerpt: '',
        cover: '',
        coverAlt: '',
        youtube: '',
        seoTitle: '',
        seoDescription: '',
        published: false,
        featured: false,
        blocks: [{ type: 'text', text: '' }]
      });
      renderEditor();
    }
    if (t.dataset.togglePublish) {
      collect();
      const post = newsroomState().posts[Number(t.dataset.togglePublish)];
      if (post) post.published = !post.published;
      renderEditor();
    }
    if (t.dataset.remove) {
      collect();
      if (t.dataset.remove === 'newsroom.posts' && !confirm('Delete this story?')) return;
      getPath(content, t.dataset.remove).splice(Number(t.dataset.index), 1);
      renderEditor();
    }
    if (t.dataset.move) {
      collect();
      const list = getPath(content, t.dataset.move);
      const i = Number(t.dataset.index), j = i + Number(t.dataset.dir);
      if (j >= 0 && j < list.length) [list[i], list[j]] = [list[j], list[i]];
      renderEditor();
    }
    if (t.dataset.delMedia) { collect(); mediaList(t.dataset.delMedia).splice(Number(t.dataset.index), 1); renderEditor(); }
    if (t.dataset.addEmbed) {
      collect();
      const input = $('editor').querySelector(`[data-embed="${t.dataset.addEmbed}"]`);
      if (input && input.value) mediaList(t.dataset.addEmbed).push({ type: 'embed', url: input.value, title: 'Video' });
      renderEditor();
    }
    if (t.dataset.addGallery) {
      collect();
      const list = mediaList(t.dataset.addGallery);
      const images = list.filter((item) => item.type === 'image');
      list.push({ type: 'gallery', items: images });
      renderEditor();
    }
    if (t.dataset.addBlock) {
      collect();
      const page = content.pages[Number(t.dataset.addBlock)];
      const type = t.dataset.type;
      page.blocks = page.blocks || [];
      page.blocks.push(type === 'gallery' ? { type, items: [] } : type === 'button' ? { type, text: 'Open', href: '/' } : { type, text: '', src: '', alt: '', url: '' });
      renderEditor();
    }
    if (t.dataset.removeBlock) {
      collect();
      content.pages[Number(t.dataset.removeBlock)].blocks.splice(Number(t.dataset.index), 1);
      renderEditor();
    }
    if (t.dataset.addNewsBlock) {
      collect();
      const post = newsroomState().posts[Number(t.dataset.addNewsBlock)];
      const type = t.dataset.type;
      post.blocks = post.blocks || [];
      post.blocks.push(type === 'button' ? { type, text: 'Open', href: '/' } : { type, text: '', src: '', alt: '' });
      renderEditor();
    }
    if (t.dataset.removeNewsBlock) {
      collect();
      newsroomState().posts[Number(t.dataset.removeNewsBlock)].blocks.splice(Number(t.dataset.index), 1);
      renderEditor();
    }
  }

  async function onEditorChange(e) {
    const t = e.target;
    try {
      if (t.dataset.upload && t.files[0]) {
        collect();
        const src = await queueFile(t.files[0], t.dataset.kind);
        mediaList(t.dataset.upload).push(t.dataset.kind === 'image' ? { type: 'image', src, alt: '' } : { type: 'video', src });
        renderEditor();
      }
      if (t.dataset.projectImage && t.files[0]) {
        collect();
        content.projects[Number(t.dataset.projectImage)].image = await queueFile(t.files[0], 'image');
        renderEditor();
      }
      if (t.dataset.pageImage && t.files[0]) {
        collect();
        const src = await queueFile(t.files[0], 'image');
        content.pages[Number(t.dataset.pageImage)].blocks.push({ type: 'image', src, alt: '' });
        renderEditor();
      }
      if (t.dataset.newsCover && t.files[0]) {
        collect();
        newsroomState().posts[Number(t.dataset.newsCover)].cover = await queueFile(t.files[0], 'image');
        renderEditor();
      }
      if (t.dataset.newsImage && t.files[0]) {
        collect();
        const src = await queueFile(t.files[0], 'image');
        const post = newsroomState().posts[Number(t.dataset.newsImage)];
        post.blocks = post.blocks || [];
        post.blocks.push({ type: 'image', src, alt: '' });
        renderEditor();
      }
      if (t.id === 'photo-file' && t.files[0]) {
        collect();
        const src = await queueFile(t.files[0], 'image');
        content.photo.jpg = src;
        content.photo.webp = src;
        renderEditor();
      }
    } catch (err) {
      toast(err.message || 'Upload failed');
    }
  }

  async function save() {
    collect();
    const bad = newsroomState().posts.find((post) => post.youtube && !youtubeOk(post.youtube));
    if (bad) {
      toast('YouTube links must be youtube.com or youtu.be URLs.');
      return;
    }
    $('save').disabled = true;
    try {
      const res = await fetch('/api/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content, images: pending })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Save failed');
      pending.length = 0;
      toast(data.message || 'Published, live in ~1 min');
    } catch (err) {
      toast(err.message || 'Save failed');
    } finally {
      $('save').disabled = false;
    }
  }

  async function boot() {
    themeInit();
    const session = await fetch('/api/session').then((r) => r.json()).catch(() => ({ ok: false }));
    if (!session.ok) {
      $('login').hidden = false;
      $('app').hidden = true;
      return;
    }
    content = await fetch('/content.json', { cache: 'no-store' }).then((r) => r.json());
    content.pages = content.pages || [];
    content.media = content.media || {};
    newsroomState();
    content.nav = content.nav || {};
    content.nav.newsroom = content.nav.newsroom || 'Newsroom';
    $('login').hidden = true;
    $('app').hidden = false;
    renderNav();
    renderEditor();
  }

  $('login-form').onsubmit = async (e) => {
    e.preventDefault();
    $('login-error').textContent = '';
    const res = await fetch('/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: $('password').value }) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { $('login-error').textContent = data.error || 'Could not sign in.'; return; }
    boot();
  };
  $('logout').onclick = async () => { await fetch('/api/logout', { method: 'POST' }); location.reload(); };
  $('save').onclick = save;
  $('menu').onclick = () => document.querySelector('.side').classList.toggle('open');
  $('nav').onclick = (e) => {
    const btn = e.target.closest('[data-section]');
    if (!btn) return;
    collect();
    current = btn.dataset.section;
    renderNav();
    renderEditor();
    document.querySelector('.side').classList.remove('open');
  };
  $('editor').onclick = onEditorClick;
  $('editor').onchange = onEditorChange;
  boot();
})();
