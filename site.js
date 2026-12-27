(() => {
  const characters = window.AI_CHARACTERS || [];
  const creators = window.AI_CREATORS || [];
  const lineup = window.AI_LINEUP || [];
  const supplements = Object.values(window.AI_SUPPLEMENTS || {});
  const resourceSites = window.AI_RESOURCE_SITES || [];
  const aigengtuItems = window.AI_AIGENGTU || [];
  const genderswapItems = window.AI_GENDERSWAP || [];
  const galleryItems = window.GALLERY_ITEMS || [];
  const grid = document.getElementById('characterGrid');
  const filters = document.getElementById('filters');
  const searchInput = document.getElementById('searchInput');
  const resultCount = document.getElementById('resultCount');
  const modal = document.getElementById('detailModal');
  const modalImage = document.getElementById('modalImage');
  const modalThumbs = document.getElementById('modalThumbs');
  const formSwitch = document.getElementById('formSwitch');
  const workCaption = document.getElementById('workCaption');
  const modalInfo = document.getElementById('modalInfo');
  const imageLightbox = document.getElementById('imageLightbox');
  const lightboxImage = document.getElementById('lightboxImage');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxDownload = document.getElementById('lightboxDownload');
  const lightboxSize = document.getElementById('lightboxSize');
  const modalImageDownload = document.getElementById('modalImageDownload');
  const modalImageSize = document.getElementById('modalImageSize');
  const lineupTrack = document.getElementById('lineupTrack');
  const creatorGrid = document.getElementById('creatorGrid');
  const resourceSitesEl = document.getElementById('resourceSites');
  const supplementGrid = document.getElementById('supplementGrid');
  const memeFilters = document.getElementById('memeFilters');
  const memeGrid = document.getElementById('aigengtuGrid');
  const memeCount = document.getElementById('memeCount');
  const threeviewFilters = document.getElementById('threeviewFilters');
  const threeviewGrid = document.getElementById('threeviewGrid');
  const threeviewCount = document.getElementById('threeviewCount');
  const backTop = document.getElementById('backTop');
  const state = { category: '全部', query: '', selected: null, workIndex: 0, memeCategory: '全部', threeviewCategory: '全部' };
  const categories = ['全部', ...new Set(characters.map(c => c.category))];

  document.getElementById('statCharacters').textContent = characters.length;
  document.getElementById('statWorks').textContent = characters.reduce((n,c) => n + c.works.length, 0);
  const statGallery = document.getElementById('statGallery');
  const statIps = document.getElementById('statIps');
  if (statGallery && galleryItems.length) statGallery.textContent = galleryItems.length;
  if (statIps && galleryItems.length) statIps.textContent = new Set(galleryItems.map(x => x.ip)).size;

  const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const isBiliSource = url => /^https?:\/\/([^/]+\.)?bilibili\.com\//i.test(String(url || ''));
  const sourceButtonLabel = (url, verified) => {
    if (!url) return '';
    if (verified === false) return '查看原出处（未核实）';
    return isBiliSource(url) ? '查看B站原动态' : '查看原出处';
  };
  const categoryCount = category => category === '全部' ? characters.length : characters.filter(c => c.category === category).length;

  function renderFilters() {
    filters.innerHTML = categories.map(category => `
      <button class="filter-btn ${state.category === category ? 'active' : ''}" data-category="${esc(category)}">
        ${esc(category)}<span class="count">${categoryCount(category)}</span>
      </button>`).join('');
  }

  // A work can select a complete alternate profile. Never inherit unrelated
  // persona fields from the cover when switching designs.
  function designFor(character, work) {
    return character.forms?.[work.form] || character;
  }

  function filteredCharacters() {
    const q = state.query.toLowerCase();
    const match = values => values.join(' ').toLowerCase().includes(q);
    return characters.flatMap(c => {
      if (state.category !== '全部' && c.category !== state.category) return [];
      if (!q || match([c.name, c.en, c.brand, c.subtitle, c.initialLabel, c.one,
        c.design, c.vibe, ...c.tags, ...c.profile.personality])) return [c];
      const form = Object.values(c.forms || {}).find(f => match([f.name, f.subtitle]));
      const work = c.works.find(w => w.slug && w.slug === form?.cover)
        || c.works.find(w => match([w.label, w.title]))
        || c.works.find(w => match([w.origin, w.summary, w.creator, w.credit, w.designNote]))
        || c.works.find(w => {
          const d = designFor(c, w);
          return match([d.one, d.design, d.vibe, ...d.tags, d.profile.archetype, ...d.profile.personality]);
        });
      return work ? [{ ...c, workSlug:work.slug }] : [];
    });
  }

  function cardMarkup(c, index) {
    return `<article class="character-card" data-id="${esc(c.id)}" data-work="${esc(c.workSlug)}" tabindex="0" role="button" aria-label="打开 ${esc(c.name)} 的人物档案" style="--accent:${esc(c.accent)}">
      <div class="card-visual">
        <img src="${esc(c.cover)}" alt="${esc(c.name)}人设立绘" loading="lazy">
        <span class="card-index">${String(index + 1).padStart(2,'0')}</span>
        <span class="card-category">${esc(c.category)}</span>
        ${c.forms ? '<span class="multi-design">多设</span>' : ''}
        <span class="card-open">打开档案 ↗</span>
      </div>
      <div class="card-copy">
        <div class="card-name-row"><h3 class="card-name">${esc(c.name)}</h3><span class="card-en">${esc(c.en)}</span></div>
        <p class="card-subtitle">${esc(c.subtitle)}</p>
        <p class="card-one">${esc(c.one)}</p>
        <div class="card-bottom"><div class="tags">${((c.profile && c.profile.personality) || c.tags || []).slice(0,3).map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div><div class="palette" aria-label="配色">${(c.palette || []).map(color => `<i style="background:${esc(color)}"></i>`).join('')}</div></div>
      </div>
    </article>`;
  }

  let observer;
  let revealFallback;
  function observeCards() {
    clearTimeout(revealFallback);
    revealFallback = setTimeout(() => [...document.querySelectorAll('.character-card')].forEach(el => el.classList.add('is-visible')), 900);
    if (!('IntersectionObserver' in window)) {
      [...document.querySelectorAll('.character-card')].forEach(el => el.classList.add('is-visible'));
      return;
    }
    if (observer) observer.disconnect();
    observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: .08 });
    [...document.querySelectorAll('.character-card')].forEach(el => observer.observe(el));
  }

  function renderGrid() {
    const list = filteredCharacters();
    grid.innerHTML = list.length ? list.map(cardMarkup).join('') : '<div class="empty-state">没有找到匹配的角色。试试别的关键词，或切换到“全部”。</div>';
    resultCount.textContent = `显示 ${list.length} 位角色`;
    observeCards();
  }

  function renderLineup() {
    const source = lineup.length ? lineup : [];
    const items = [...source, ...source].map((item, i) => {
      const name = item.name || `角色 ${(i % source.length) + 1}`;
      const thumb = item.image || item;
      return `<a class="lineup-item" href="#archive" data-focus="${esc(item.id || '')}" aria-label="打开 ${esc(name)} 档案" title="${esc(name)} · ${esc(item.category || '')}"><img src="${esc(thumb)}" alt="${esc(name)}" loading="lazy"></a>`;
    }).join('');
    lineupTrack.innerHTML = items;
  }

  function creatorShot(image, className, caption) {
    return `<button class="${className}" data-creator-src="${esc(image.src)}" data-creator-caption="${esc(caption)}" data-creator-source="${esc(image.source || '')}" data-creator-verified="${image.sourceVerified === false ? 'false' : 'true'}" data-creator-download="${esc(image.download || image.src)}" aria-label="查看大图：${esc(caption)}">
      <img src="${esc(image.src)}" alt="${esc(caption)}" loading="lazy"><span>${esc(caption)}</span>
    </button>`;
  }

  function renderThreeviewFilters() {
    if (!threeviewFilters) return;
    const order = ['MiniMax','DeepSeek','GPT','Claude','Gemini','Seed / 豆包','Qwen','Grok','Kimi','GLM','文心','Llama','Codex','Perplexity','Mistral','JEV','Image 2'];
    const cats = ['全部', ...order.filter(cat => genderswapItems.some(x => x.categoryName === cat))];
    threeviewFilters.innerHTML = cats.map(cat => {
      const count = cat === '全部' ? genderswapItems.length : genderswapItems.filter(x => x.categoryName === cat).length;
      return `<button class="threeview-filter ${state.threeviewCategory === cat ? 'active' : ''}" data-threeview-cat="${esc(cat)}">${esc(cat)} <span>${count}</span></button>`;
    }).join('');
  }

  function renderThreeviewGrid() {
    if (!threeviewGrid || !threeviewCount) return;
    const list = state.threeviewCategory === '全部' ? genderswapItems : genderswapItems.filter(x => x.categoryName === state.threeviewCategory);
    threeviewCount.textContent = `显示 ${list.length} / ${genderswapItems.length} 张`;
    threeviewGrid.innerHTML = list.map(item => {
      const isCC = String(item.license || '').startsWith('CC ');
      const license = isCC
        ? `<a class="license-pill cc" href="${esc(item.licenseUrl)}" target="_blank" rel="license noopener noreferrer">CC BY-NC-SA 4.0</a>`
        : `<span class="license-pill unknown">未标注 / 以原帖为准</span>`;
      const caption = `${item.title} · ${item.credit} · ${item.license}`;
      return `<article class="threeview-card">
        <button class="threeview-image" data-creator-src="${esc(item.image)}" data-creator-caption="${esc(caption)}" data-creator-source="${esc(item.source)}" data-creator-verified="${item.sourceVerified === false ? 'false' : 'true'}" data-creator-download="${esc(item.download || item.image)}" aria-label="查看大图：${esc(item.title)}"><img src="${esc(item.image)}" alt="${esc(item.title)}" loading="eager"></button>
        <div class="threeview-body"><h3 class="threeview-title">${esc(item.title)}</h3><p class="threeview-credit">${esc(item.credit)}</p><div class="threeview-meta">${license}<a class="threeview-source" href="${esc(item.source)}" target="_blank" rel="noopener">${esc(sourceButtonLabel(item.source, item.sourceVerified))} ↗</a></div></div>
      </article>`;
    }).join('');
  }

  function renderMemeFilters() {
    if (!memeFilters) return;
    const order = ['全部','DeepSeek娘','GPT娘','Claude娘','GLM娘','Kimi娘','Gemini娘','StepFun娘','豆包娘'];
    const cats = order.filter(cat => cat === '全部' || aigengtuItems.some(x => x.category === cat));
    memeFilters.innerHTML = cats.map(cat => {
      const count = cat === '全部' ? aigengtuItems.length : aigengtuItems.filter(x => x.category === cat).length;
      return `<button class="meme-filter ${state.memeCategory === cat ? 'active' : ''}" data-meme-cat="${esc(cat)}">${esc(cat)} <span>${count}</span></button>`;
    }).join('');
  }

  function renderMemeGrid() {
    if (!memeGrid || !memeCount) return;
    const list = state.memeCategory === '全部' ? aigengtuItems : aigengtuItems.filter(x => x.category === state.memeCategory);
    memeCount.textContent = `显示 ${list.length} / ${aigengtuItems.length} 张`;
    memeGrid.innerHTML = list.map(item => `<button class="meme-card" data-creator-src="${esc(item.image)}" data-creator-caption="${esc(item.title)}" data-creator-source="${esc(item.source)}" data-creator-verified="${item.sourceVerified === false ? 'false' : 'true'}" data-creator-download="${esc(item.download || item.image)}" aria-label="查看大图：${esc(item.title)}">
      <img src="${esc(item.image)}" alt="${esc(item.title)}" loading="eager"><span class="meme-card-info"><b>${esc(item.category)} · #${esc(item.stem)}</b><span>${esc(item.title.replace(/^#\d+\s*/, ''))}</span></span>
    </button>`).join('');
  }

  function renderSupplements() {
    if (!supplementGrid) return;
    supplementGrid.innerHTML = supplements.map(item => {
      const wide = item.width > item.height;
      return `<article class="supp-card ${wide ? 'wide' : ''}">
        <button class="supp-image" data-creator-src="${esc(item.image)}" data-creator-caption="${esc(item.display || item.title)}" data-creator-source="${esc(item.source)}" data-creator-download="${esc(item.download || item.image)}" aria-label="查看大图：${esc(item.display || item.title)}">
          <img src="${esc(item.image)}" alt="${esc(item.display || item.title)}" loading="eager"><span class="supp-kind">${esc(item.kind || 'OPUS 补遗')}</span>
        </button>
        <div class="supp-body"><h3 class="supp-title">${esc(item.display || item.title)}</h3><p class="supp-desc">${esc(item.description || '')}</p><a class="supp-link" href="${esc(item.source)}" target="_blank" rel="noopener">${esc(sourceButtonLabel(item.source, item.sourceVerified))} ↗</a></div>
      </article>`;
    }).join('');
  }

  function renderResourceSites() {
    if (!resourceSitesEl) return;
    resourceSitesEl.innerHTML = resourceSites.map(site => `<article class="resource-card">
      <a class="resource-main" href="${esc(site.url)}" target="_blank" rel="noopener"><div class="resource-kicker">EXTERNAL RESOURCE / 站外资料</div><h3 class="resource-title">${esc(site.name)}</h3><p class="resource-desc">${esc(site.description)}</p><span class="resource-bias">${esc(site.bias || site.tagline || '')}</span></a>
      <div class="resource-links">${(site.links || []).map(link => `<a href="${esc(link.url)}" target="_blank" rel="noopener"><span>${esc(link.label)}</span><span>↗</span></a>`).join('')}</div>
    </article>`).join('');
  }

  function renderCreators() {
    if (!creatorGrid) return;
    creatorGrid.innerHTML = creators.map(c => {
      const images = c.images || [];
      const main = images[0];
      const rest = images.slice(1,3);
      return `<article class="creator-card" style="--creator-accent:${esc(c.accent || '#8f8f8f')}">
        <div class="creator-head">
          <img src="${esc(c.avatar)}" alt="${esc(c.name)}头像" loading="lazy">
          <span class="creator-copy"><span class="creator-name">@${esc(c.name)}</span><span class="creator-role">${esc(c.role)}</span></span>
          <a class="creator-arrow" href="${esc(c.space)}" target="_blank" rel="noopener" aria-label="打开 ${esc(c.name)} 的 B 站空间">↗</a>
        </div>
        <button class="creator-main ${c.portrait ? 'portrait' : ''}" data-creator-src="${esc(main.src)}" data-creator-caption="${esc(main.label)}" data-creator-source="${esc(main.source || c.space)}" data-creator-verified="${main.sourceVerified === false ? 'false' : 'true'}" data-creator-download="${esc(main.download || main.src)}" aria-label="查看大图：${esc(main.label)}">
          <img src="${esc(main.src)}" alt="${esc(main.label)}" loading="lazy"><span class="creator-main-label">${esc(main.label)}</span>
        </button>
        <div class="creator-shots">${rest.map(image => creatorShot(image, 'creator-shot', image.label)).join('')}</div>
        <div class="creator-body"><span class="creator-persona">${esc(c.persona || '代表角色')}</span><p class="creator-note">${esc(c.note || '')}</p><div class="creator-mini-links"><a href="${esc(main.source || c.space)}" target="_blank" rel="noopener">${esc(sourceButtonLabel(main.source || c.space, main.sourceVerified !== false))} ↗</a><a href="${esc(c.space)}" target="_blank" rel="noopener">B 站空间 ↗</a></div></div>
      </article>`;
    }).join('');
  }

  function profileMarkup(p) {
    if (!p) return '';
    const personality = (p.personality || []).map(x => `<span>${esc(x)}</span>`).join('');
    const behavior = (p.behavior || []).map(x => `<li>${esc(x)}</li>`).join('');
    return `<div class="modal-profile">
      <div class="profile-head"><span class="spec-label">人物设定 / PERSONA</span><span class="profile-kind">${esc(p.kind || '社区二创')}</span></div>
      <div class="profile-archetype">${esc(p.archetype || '')}</div>
      <div class="personality-chips">${personality}</div>
      <div class="profile-columns"><div><div class="profile-label">典型行为</div><ul class="profile-list">${behavior}</ul></div><div><div class="profile-label">口癖 / 语气</div><p class="profile-speech">${p.speech ? esc(p.speech) : '暂无稳定口癖，以上性格以社区二创和视觉演绎为主。'}</p></div></div>
      ${p.relations ? `<div class="profile-relation"><span>关系</span>${esc(p.relations)}</div>` : ''}
      ${p.note || p.source ? `<div class="profile-basis">${esc(p.note || '')}${p.source ? ` <a href="${esc(p.source)}" target="_blank" rel="noopener">查设定依据 ↗</a>` : ''}</div>` : ''}
    </div>`;
  }

  function profileExtras(p) {
    if (!p) return '';
    const lore = (p.lore || []).map(x => `<div class="lore-item"><b>${esc(x.year)}</b><p>${esc(x.text)}</p></div>`).join('');
    const memes = (p.relatedMemes || []).map(m => `<a class="related-meme" href="${esc(m.url)}" target="_blank" rel="noopener"><b>${esc(m.title)}</b><span>${esc(m.summary)}</span><em>${(m.tags || []).slice(0,4).map(t => `#${esc(t)}`).join(' ')}</em></a>`).join('');
    return `
      ${p.variants && p.variants.length ? `<div class="persona-variants"><div class="profile-label">人设流派</div><div class="variants-grid">${p.variants.map(v => `<div class="variant-item"><b>${esc(v.name)}</b><span>${esc(v.tone)}</span><p>${esc(v.desc)}</p></div>`).join('')}</div><p class="variants-note">${esc(p.variantsNote || '')}${p.variantsSource ? ` <a href="${esc(p.variantsSource)}" target="_blank" rel="noopener">查看全部人设卡 ↗</a>` : ''}</p></div>` : ''}
      ${lore ? `<div class="persona-lore"><div class="profile-label">人设演变</div><div class="lore-list">${lore}</div>${p.loreSource ? `<p class="variants-note"><a href="${esc(p.loreSource)}" target="_blank" rel="noopener">查看演变资料 ↗</a></p>` : ''}</div>` : ''}
      ${memes ? `<div class="related-memes"><div class="profile-label">相关梗 / 梗Wiki</div><div class="related-meme-list">${memes}</div><p class="variants-note">仅引用梗Wiki公开摘要并链接原词条，完整内容请前往来源。</p></div>` : ''}
    `;
  }

  function currentWork() {
    return state.selected.works[state.workIndex];
  }

  function currentGroup() {
    const form = currentWork().form;
    return state.selected.works.filter(w => w.form === form);
  }

  function renderFormSwitch(c, w) {
    const options = Object.entries(c.forms || {}).map(([key, form]) => ({
      key, name: form.name, face: form.face, index: c.works.findIndex(item => item.slug === form.cover)
    })).filter(option => option.index >= 0);
    if (options.length) {
      const index = c.works.findIndex(item => item.image === c.image);
      options.unshift({ name: c.initialLabel || '初设', face: c.face, index: Math.max(0, index) });
    }
    formSwitch.innerHTML = options.map(opt => `
      <button type="button" data-work-index="${opt.index}" aria-pressed="${opt.key === w.form}">
        ${opt.face ? `<img src="${esc(opt.face)}" alt="">` : ''}${esc(opt.name)}
      </button>`).join('');
  }

  function renderGallery(c, w, download) {
    const group = currentGroup();
    const multiple = group.length > 1;
    renderFormSwitch(c, w);
    workCaption.innerHTML = `<b>${esc(w.title)}</b>${multiple ? `<span>${group.indexOf(w) + 1} / ${group.length}</span>` : ''}`;
    modalImageDownload.href = download;
    modalImageSize.textContent = w.width && w.height ? `完整原图 ${w.width} × ${w.height}` : '';
    function updateImage() {
      modal.classList.toggle('is-wide', !w.views && modalImage.naturalWidth > modalImage.naturalHeight);
      if (!w.width || !w.height) {
        modalImageSize.textContent = `预览 ${modalImage.naturalWidth} × ${modalImage.naturalHeight}`;
      }
    }
    modalImage.onload = updateImage;
    showWorkViews(modalImage, document.getElementById('modalViews'), w);
    if (modalImage.complete && modalImage.naturalWidth) updateImage();
    modalThumbs.hidden = !multiple;
    document.getElementById('prevWork').hidden = !multiple;
    document.getElementById('nextWork').hidden = !multiple;
    modalThumbs.innerHTML = !multiple ? '' : group.map((item, i) => `
      <button class="modal-thumb ${item === w ? 'active' : ''}" aria-pressed="${item === w}" data-work-index="${c.works.indexOf(item)}" aria-label="查看第 ${i + 1} 张 · ${esc(item.title)}" title="${esc(item.title)}">
        <img src="${esc(item.thumb)}" alt="">
        <span>${esc(item.label || String(i + 1).padStart(2,'0'))}</span>
      </button>`).join('');
    if (multiple) {
      const active = modalThumbs.querySelector('.active');
      modalThumbs.scrollLeft += active.getBoundingClientRect().left - modalThumbs.getBoundingClientRect().left - (modalThumbs.clientWidth - active.offsetWidth) / 2;
    }
  }

  const galleryByImage = new Map(galleryItems.map(item => [item.image, item]));

  function artworkInfo(c, w) {
    const item = galleryByImage.get(w.image);
    const source = w.creatorUrl || (w.source ?? c.source);
    const verified = w.sourceVerified ?? (w.source ? true : c.sourceVerified);
    return {
      source,
      sourceLabel: w.creatorUrl ? '查看小红书主页' : sourceButtonLabel(source, verified),
      credit: w.credit || item?.credit || '原作者待核实',
      download: w.download || c.primaryDownload || w.image,
    };
  }

  function renderModalWork() {
    const c = state.selected;
    const w = currentWork();
    const design = designFor(c, w);
    const { source, sourceLabel, credit, download } = artworkInfo(c, w);
    const quote = w.quote || design.quote;
    const subtitle = [design.initialLabel, design.subtitle].filter(Boolean).join(' · ');
    const license = w.license || '未标注';
    const licenseMarkup = w.licenseUrl
      ? `<a class="license-pill cc" href="${esc(w.licenseUrl)}" target="_blank" rel="license noopener noreferrer">${esc(license)}</a>`
      : `<span class="license-pill unknown">授权：${esc(license)}</span>`;
    modal.style.setProperty('--accent', w.accent || design.accent);
    renderGallery(c, w, download);
    modalInfo.scrollTop = 0;
    modalInfo.innerHTML = `
      <div class="modal-topline"><span class="modal-category">${esc(c.category)} · ${esc(c.brand)}</span><button class="modal-close" id="modalClose" aria-label="关闭">×</button></div>
      <h2 class="modal-name" id="modalName">${esc(c.name)}</h2>
      <div class="modal-byline">
        <span>${esc(subtitle)}</span>
        ${design.designer ? `<span>形象原设 <a href="gallery.html?creator=${encodeURIComponent(design.designer)}">${esc(design.designer)} ↗</a></span>` : ''}
      </div>
      <p class="modal-one">${esc(design.one)}</p>
      ${profileMarkup(design.profile)}
      <div class="modal-spec">
        <div class="spec-label">视觉设定 / DESIGN</div>
        <p class="spec-text">${esc(w.design || design.design || w.summary)}</p>
        ${w.designNote ? `<p class="design-note">${esc(w.designNote)}</p>` : ''}
        ${quote ? `<blockquote class="modal-quote">“${esc(quote)}”<br><span>—— 原帖摘录</span></blockquote>` : ''}
      </div>
      <div class="spec-row">
        <div><div class="spec-label">性格印象 / VIBE</div><p class="spec-text">${esc(design.vibe)}</p></div>
        <div><div class="spec-label">识别锚点 / TAGS</div><div class="modal-tags">${design.tags.map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div><div class="modal-palette">${design.palette.map(color => `<i style="background:${esc(color)}" title="${esc(color)}"></i>`).join('')}</div></div>
      </div>
      <div class="modal-source">
        ${w.origin && !design.designer ? `<div>${esc(w.origin)}</div>` : ''}
        图片署名：${esc(credit)} ${licenseMarkup}
      </div>
      ${profileExtras(design.profile)}
      <div class="modal-actions">
        ${source ? `<a class="btn btn-dark" href="${esc(source)}" target="_blank" rel="noopener">${esc(sourceLabel)} ↗</a>` : ''}
        <a class="btn btn-line" href="${esc(download)}" download>下载原始高清图 ↓</a>
        <button class="btn btn-line" id="copyCredit">复制署名</button>
      </div>`;
    document.getElementById('modalClose').addEventListener('click', closeModal);
    document.getElementById('copyCredit').addEventListener('click', event => copyCredit(event.currentTarget));
  }

  function selectWork(index) {
    if (!state.selected?.works[index]) return;
    state.workIndex = index;
    renderModalWork();
    modal.querySelector('.modal-shell').scrollTop = 0;
    if (currentWork().slug) {
      const hash = '#char-' + state.selected.id + '/' + currentWork().slug;
      history.replaceState(null, '', hash);
    }
  }

  for (const controls of [formSwitch, modalThumbs]) {
    controls.addEventListener('click', event => {
      const button = event.target.closest('[data-work-index]');
      if (!button) return;
      selectWork(Number(button.dataset.workIndex));
      controls.querySelector('[aria-pressed="true"]')?.focus({ preventScroll:true });
    });
  }

  function openCharacter(id, workSlug) {
    const c = characters.find(item => item.id === id);
    if (!c) return;
    state.selected = c;
    const requested = workSlug && c.works.find(w => w.slug === workSlug);
    state.workIndex = Math.max(0, c.works.findIndex(w => w.image === (requested?.image || c.image)));
    modal.classList.add('open');
    modal.setAttribute('aria-hidden','false');
    document.body.style.overflow = 'hidden';
    renderModalWork();
    modal.querySelector('.modal-shell').scrollTop = 0;
    setTimeout(() => document.getElementById('modalClose')?.focus({preventScroll:true}), 20);
  }

  function closeModal() {
    if (state.selected && location.hash.startsWith('#char-' + state.selected.id)) {
      history.replaceState(null, '', location.pathname + location.search);
    }
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden','true');
    document.body.style.overflow = '';
    state.selected = null;
  }

  function stepWork(delta) {
    if (!state.selected) return;
    const group = currentGroup();
    const next = (group.indexOf(currentWork()) + delta + group.length) % group.length;
    selectWork(state.selected.works.indexOf(group[next]));
  }

  async function copyCredit(button) {
    const c = state.selected;
    if (!c) return;
    const w = currentWork();
    const { credit, source } = artworkInfo(c, w);
    const text = [w.title, `署名：${credit}`, w.origin, source].filter(Boolean).join('\n');
    try { await navigator.clipboard.writeText(text); button.textContent = '已复制 ✓'; setTimeout(() => button.textContent = '复制署名', 1600); }
    catch { button.textContent = '复制失败'; }
  }

  function openCreatorLightbox(button) {
    const src = button.dataset.creatorSrc;
    const download = button.dataset.creatorDownload || src;
    const caption = button.dataset.creatorCaption || '';
    const source = button.dataset.creatorSource || '';
    const sourceVerified = button.dataset.creatorVerified !== 'false';
    const sourceBtnLabel = sourceButtonLabel(source, sourceVerified);
    lightboxImage.src = src;
    lightboxImage.alt = caption;
    lightboxDownload.href = download;
    lightboxDownload.setAttribute('download','');
    lightboxSize.textContent = '';
    lightboxImage.onload = () => { lightboxSize.textContent = `${lightboxImage.naturalWidth} × ${lightboxImage.naturalHeight}`; };
    if (lightboxImage.complete) lightboxSize.textContent = `${lightboxImage.naturalWidth} × ${lightboxImage.naturalHeight}`;
    lightboxCaption.innerHTML = `${esc(caption)}${source ? `<br><a href="${esc(source)}" target="_blank" rel="noopener">${esc(sourceBtnLabel)} ↗</a>` : ''}`;
    imageLightbox.classList.add('open');
    imageLightbox.setAttribute('aria-hidden','false');
    document.body.style.overflow = 'hidden';
  }

  function closeCreatorLightbox() {
    imageLightbox.classList.remove('open');
    imageLightbox.setAttribute('aria-hidden','true');
    document.body.style.overflow = '';
    lightboxImage.src = '';
  }

  if (creatorGrid) creatorGrid.addEventListener('click', event => {
    const shot = event.target.closest('[data-creator-src]');
    if (!shot) return;
    event.preventDefault();
    openCreatorLightbox(shot);
  });

  if (supplementGrid) supplementGrid.addEventListener('click', event => {
    const shot = event.target.closest('[data-creator-src]');
    if (!shot) return;
    event.preventDefault();
    openCreatorLightbox(shot);
  });

  if (memeFilters) memeFilters.addEventListener('click', event => {
    const btn = event.target.closest('[data-meme-cat]');
    if (!btn) return;
    state.memeCategory = btn.dataset.memeCat;
    renderMemeFilters();
    renderMemeGrid();
  });

  if (memeGrid) memeGrid.addEventListener('click', event => {
    const shot = event.target.closest('[data-creator-src]');
    if (!shot) return;
    event.preventDefault();
    openCreatorLightbox(shot);
  });

  if (threeviewFilters) threeviewFilters.addEventListener('click', event => {
    const btn = event.target.closest('[data-threeview-cat]');
    if (!btn) return;
    state.threeviewCategory = btn.dataset.threeviewCat;
    renderThreeviewFilters();
    renderThreeviewGrid();
  });

  if (threeviewGrid) threeviewGrid.addEventListener('click', event => {
    const shot = event.target.closest('[data-creator-src]');
    if (!shot) return;
    event.preventDefault();
    openCreatorLightbox(shot);
  });

  document.getElementById('lightboxClose').addEventListener('click', closeCreatorLightbox);
  imageLightbox.addEventListener('click', event => { if (event.target === imageLightbox) closeCreatorLightbox(); });

  filters.addEventListener('click', event => {
    const btn = event.target.closest('.filter-btn');
    if (!btn) return;
    state.category = btn.dataset.category;
    renderFilters();
    renderGrid();
  });

  searchInput.addEventListener('input', event => {
    state.query = event.target.value.trim();
    renderGrid();
  });

  grid.addEventListener('click', event => {
    const card = event.target.closest('.character-card');
    if (card) openCharacter(card.dataset.id, card.dataset.work);
  });

  grid.addEventListener('keydown', event => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const card = event.target.closest('.character-card');
    if (card) { event.preventDefault(); openCharacter(card.dataset.id, card.dataset.work); }
  });

  document.querySelectorAll('[data-focus]').forEach(el => el.addEventListener('click', event => {
    event.preventDefault();
    openCharacter(el.dataset.focus);
  }));

  lineupTrack.addEventListener('click', event => {
    const item = event.target.closest('[data-focus]');
    if (!item || !item.dataset.focus) return;
    event.preventDefault();
    openCharacter(item.dataset.focus);
  });

  document.getElementById('prevWork').addEventListener('click', () => stepWork(-1));
  document.getElementById('nextWork').addEventListener('click', () => stepWork(1));
  modal.addEventListener('click', event => { if (event.target === modal) closeModal(); });
  document.addEventListener('keydown', event => {
    if (imageLightbox.classList.contains('open')) {
      if (event.key === 'Escape') closeCreatorLightbox();
      return;
    }
    if (!modal.classList.contains('open')) return;
    if (event.key === 'Escape') closeModal();
    if (event.key === 'ArrowLeft') stepWork(-1);
    if (event.key === 'ArrowRight') stepWork(1);
  });

  window.addEventListener('scroll', () => backTop.classList.toggle('show', window.scrollY > 900), { passive:true });
  backTop.addEventListener('click', () => window.scrollTo({ top:0, behavior:'smooth' }));

  renderFilters();
  renderLineup();
  renderSupplements();
  renderMemeFilters();
  renderMemeGrid();
  renderThreeviewFilters();
  renderThreeviewGrid();
  renderCreators();
  renderResourceSites();
  renderGrid();

  function openLinkedCharacter() {
    if (location.hash.startsWith('#char-')) {
      openCharacter(...location.hash.slice(6).split('/'));
    } else if (state.selected) {
      closeModal();
    }
  }
  window.addEventListener('hashchange', openLinkedCharacter);
  openLinkedCharacter();
})();
