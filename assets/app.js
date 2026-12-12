const providers = {
  aliyun: { name: '阿里云', english: 'ALIBABA CLOUD', mark: 'A' },
  tencent: { name: '腾讯云', english: 'TENCENT CLOUD', mark: 'T' },
  hoody: { name: 'Hoody', mark: 'H' },
  'experiential-labs': { name: 'Experiential Labs', mark: 'E' },
};
const categories = { server: '云服务器', ai: 'AI 工具与模型', agent: 'Agent 部署' };
const state = { provider: 'all', category: 'all', query: '', sort: 'recommended', data: null, links: null };
const $ = (selector) => document.querySelector(selector);
const escapeHtml = (value = '') => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
const dateFormat = new Intl.DateTimeFormat('zh-CN', { timeZone: 'Asia/Shanghai', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false });
const formatted = (value) => { const time = Date.parse(value); return Number.isFinite(time) ? dateFormat.format(time) : '待核对'; };
const isFresh = (offer) => { const age = Date.now() - Date.parse(offer.verifiedAt); return offer.status === 'verified' && Number.isFinite(age) && age >= 0 && age < 48 * 60 * 60 * 1000; };
const isActive = (offer) => !offer.expiresAt || Date.now() < Date.parse(offer.expiresAt);
const isObserved = (offer) => offer.status === 'observed' && isActive(offer);
const outbound = (offer) => state.links[offer.referral] ?? state.data.sources.find((source) => source.id === offer.sourceId).url;
const outboundRel = (offer) => offer.referral ? 'sponsored noopener' : 'noopener';

function card(offer, index) {
  const vendor = providers[offer.provider];
  const observed = isObserved(offer);
  const showPrice = observed || isFresh(offer);
  const price = showPrice ? offer.priceLabel : '查看活动';
  const suffix = showPrice ? offer.priceSuffix : '最新价格待核对';
  const status = observed ? '账号实测' : showPrice ? '已核对' : '待核对';
  let action = offer.referral ? `去${vendor.name}活动会场` : '查看官方定价';
  if (offer.referral === 'workbuddy') action = '查看 WorkBuddy 优惠';
  if (observed) action = '登录活动页核价';
  return `<article class="offer-card" style="animation-delay:${Math.min(index, 7) * 35}ms" data-offer="${escapeHtml(offer.id)}">
    <div class="card-top"><button class="pick" data-pick="${escapeHtml(offer.id)}" aria-pressed="${selection.has(offer.id)}">${selection.has(offer.id) ? '已选' : '加入对比'}</button><span class="vendor-icon ${offer.provider}">${vendor.mark}</span><div class="vendor-meta"><strong>${vendor.name}</strong>${vendor.english ? `<small>${vendor.english}</small>` : ''}</div><span class="status-label ${showPrice ? '' : 'stale'}">${status}</span></div>
    <h3>${escapeHtml(offer.title)}</h3><p class="card-description">${escapeHtml(offer.description)}</p><div class="tags">${offer.tags.map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`).join('')}</div>
    <div class="price-row"><strong class="price ${!showPrice || offer.amount === null ? 'benefit' : ''}">${escapeHtml(price)}</strong><span class="price-suffix">${escapeHtml(suffix)}</span></div>
    <div class="card-bottom"><a class="card-cta" href="${escapeHtml(outbound(offer))}" target="_blank" rel="${outboundRel(offer)}">${action}<span aria-hidden="true">↗</span></a><button class="icon-button copy-button" data-copy="${escapeHtml(offer.id)}" aria-label="复制${escapeHtml(offer.title)}优惠入口" title="复制优惠入口"><svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="8" width="12" height="13" rx="2"/><path d="M14 5V4a1 1 0 0 0-1-1H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h1"/></svg></button></div>
    <button class="detail-button" data-detail="${escapeHtml(offer.id)}">价格条件与来源${observed ? '' : ` · ${formatted(offer.verifiedAt)}`} ↗</button>
  </article>`;
}

function render() {
  if (!state.data) return;
  const query = state.query.trim().toLowerCase();
  const filtered = state.data.offers.filter((offer) => isActive(offer) && (state.provider === 'all' || offer.provider === state.provider)
    && (state.category === 'all' || offer.category === state.category)
    && (!query || [offer.title, offer.description, ...offer.tags, providers[offer.provider].name,
      categories[offer.category], offer.detail].flatMap(text => [text, englishOfferText(text)])
      .join(' ').toLowerCase().includes(query)));
  filtered.sort(state.sort === 'latest' ? (a, b) => (Date.parse(b.changedAt) || 0) - (Date.parse(a.changedAt) || 0) : (a, b) => a.priority - b.priority);
  $('#offer-grid').innerHTML = filtered.map(card).join('');
  updateComparison();
  $('#empty-state').hidden = filtered.length > 0;
  $('#result-count').textContent = `${filtered.length} 条优惠`;
  $('#offers-title').textContent = state.category === 'all' ? '折扣清单' : categories[state.category];
  document.querySelectorAll('[data-provider]').forEach((button) => {
    const selected = button.dataset.provider === state.provider;
    button.classList.toggle('selected', selected);
    button.setAttribute('aria-pressed', String(selected));
  });
  document.querySelectorAll('[data-category]').forEach((button) => {
    const selected = button.dataset.category === state.category;
    button.classList.toggle('active', selected);
    button.setAttribute('aria-pressed', String(selected));
  });
}

function renderUpdates() {
  const changes = state.data.changes.slice(0, 5);
  $('#updates-list').innerHTML = changes.length ? changes.map((change) => `<article class="update-row"><time class="update-date" datetime="${escapeHtml(change.at)}">${new Intl.DateTimeFormat('zh-CN', { timeZone: 'Asia/Shanghai', month: '2-digit', day: '2-digit' }).format(new Date(change.at))}</time><div><h3>${escapeHtml(change.title)}</h3><p>${change.before ? `${escapeHtml(change.before)} <span class="update-arrow">→</span> ${escapeHtml(change.after)}` : `首次收录 · ${escapeHtml(change.after)}`}<span> · ${providers[change.provider].name}</span></p></div></article>`).join('') : '<p class="muted">还没有价格变化记录。下一次采集将持续追踪。</p>';
}

function showDetails(id, manualCopy = false) {
  const offer = state.data.offers.find((item) => item.id === id);
  if (!offer || !isActive(offer)) return;
  const source = state.data.sources.find((item) => item.id === offer.sourceId);
  const observed = isObserved(offer);
  const fresh = isFresh(offer);
  const showPrice = observed || fresh;
  let action = offer.referral ? `进入${offer.referral === 'workbuddy' ? ' WorkBuddy ' : providers[offer.provider].name}优惠会场` : '查看官方定价';
  if (observed) action = '登录活动页核价';
  const evidenceLabel = observed ? '官方活动说明' : `官方活动原文${fresh ? '' : '（上次采集记录）'}`;
  const dates = observed ? `<dt>账号实测日期</dt><dd>${escapeHtml(offer.observedOn)}</dd>` : `<dt>上次核对 / 最近检查</dt><dd>${formatted(offer.verifiedAt)} / ${formatted(offer.checkedAt)}</dd>`;
  $('#dialog-content').innerHTML = `<p class="dialog-provider">${providers[offer.provider].name} / ${categories[offer.category]}</p><h2 id="dialog-title">${escapeHtml(offer.title)}</h2><p class="dialog-price">${escapeHtml(showPrice ? offer.priceLabel : '最新价格待核对')} <small class="price-suffix">${escapeHtml(showPrice ? offer.priceSuffix : '')}</small></p><p class="dialog-terms">${escapeHtml(offer.detail)}</p><dl><dt>${evidenceLabel}</dt><dd data-original lang="zh-CN">${escapeHtml(offer.evidence || '暂未提取到明确价格，请前往会场查看。')}</dd><dt>采集来源</dt><dd>${escapeHtml(source.name)}<br>${escapeHtml(source.resolvedUrl || source.url)}</dd>${dates}</dl><a class="primary-button" href="${escapeHtml(outbound(offer))}" target="_blank" rel="${outboundRel(offer)}">${action} ↗</a>`;
  const dialog = $('#offer-dialog');
  dialog.showModal();
  if (manualCopy) {
    const label = document.createElement('label');
    label.className = 'manual-link';
    label.textContent = '链接已选中，请用浏览器的复制功能。';
    const field = document.createElement('input');
    field.type = 'text';
    field.readOnly = true;
    field.value = outbound(offer);
    label.append(field);
    $('#dialog-content').prepend(label);
    field.focus();
    field.select();
  }
}

let toastTimer;
function toast(message) {
  clearTimeout(toastTimer);
  $('#toast').textContent = message;
  $('#toast').hidden = false;
  toastTimer = setTimeout(() => { $('#toast').hidden = true; }, 3600);
}

async function copyOffer(id) {
  const offer = state.data.offers.find((item) => item.id === id);
  if (!offer) return;
  try { await navigator.clipboard.writeText(outbound(offer)); toast('优惠链接已复制，可以分享给朋友了。'); }
  catch { showDetails(id, true); }
}

document.addEventListener('click', (event) => {
  const category = event.target.closest('[data-category]');
  const provider = event.target.closest('[data-provider]');
  const detail = event.target.closest('[data-detail]');
  const copy = event.target.closest('[data-copy]');
  if (category) { state.category = category.dataset.category; render(); $('#offers').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' }); }
  if (provider) { state.provider = provider.dataset.provider; render(); }
  if (detail) showDetails(detail.dataset.detail);
  if (copy) copyOffer(copy.dataset.copy);
});
$('#search').addEventListener('input', (event) => { state.query = event.target.value; render(); });
$('#sort').addEventListener('change', (event) => { state.sort = event.target.value; render(); });
$('#reset-filters').addEventListener('click', () => { Object.assign(state, { provider: 'all', category: 'all', query: '', sort: 'recommended' }); $('#search').value = ''; $('#sort').value = 'recommended'; render(); $('#search').focus(); });
$('#close-dialog').addEventListener('click', () => $('#offer-dialog').close());
$('#offer-dialog').addEventListener('click', (event) => { if (event.target === $('#offer-dialog')) { const rect = event.target.getBoundingClientRect(); if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) event.target.close(); } });

async function init() {
  const grid = $('#offer-grid');
  const retrying = !$('#error-state').hidden;
  if (retrying) {
    $('#error-state').hidden = true;
    $('#fallback-links').replaceChildren();
    $('#last-check').textContent = '正在读取最新优惠';
    const pending = document.createElement('div');
    pending.className = 'loading';
    pending.textContent = '正在读取优惠清单…';
    grid.setAttribute('aria-busy', 'true');
    grid.replaceChildren(pending);
  }
  try {
    const [dataResponse, linksResponse] = await Promise.all([fetch('./data/offers.json'), fetch('./data/links.json')]);
    if (!dataResponse.ok || !linksResponse.ok) throw new Error('Data unavailable');
    [state.data, state.links] = await Promise.all([dataResponse.json(), linksResponse.json()]);
    state.data.offers = state.data.offers.filter(isActive);
    $('#offer-count').textContent = state.data.offers.length;
    $('#nav-count').textContent = state.data.offers.length;
    $('#provider-count').textContent = new Set(state.data.offers.map((offer) => offer.provider)).size;
    $('#source-count').textContent = state.data.sources.length;
    const successCount = state.data.sources.filter((source) => source.status === 'ok').length;
    $('#last-check').textContent = `${formatted(state.data.generatedAt)} 更新${successCount < state.data.sources.length ? ' · 部分来源待重试' : ''}`;
    const shared = new URLSearchParams(location.search).getAll('compare');
    for (const id of shared.slice(0,2)) {
      if (state.data.offers.some(offer => offer.id === id)) selection.add(id);
    }
    render(); renderUpdates();
    $('#shared-offers').hidden = !shared.length || selection.size === 2;
    if (selection.size === 2) openComparison();
    if (retrying) $('#search').focus();
  } catch {
    state.data = null;
    grid.replaceChildren();
    $('#error-state').hidden = false;
    $('#last-check').textContent = '优惠数据暂时不可用';
    if (retrying) $('#retry').focus();
    try {
      const response = await fetch('./data/links.json');
      if (!response.ok) return;
      const links = await response.json();
      $('#fallback-links').innerHTML = ['aliyun', 'tencent'].map((provider) => `<a class="secondary-button" target="_blank" rel="sponsored noopener" href="${escapeHtml(links[provider])}">${providers[provider].name}会场 ↗</a>`).join(' ');
    } catch { /* A local retry is still available without the links file. */ }
  } finally {
    grid.setAttribute('aria-busy', 'false');
  }
}
$('#retry').addEventListener('click', init);
const selection = new Set();
const compareSection = $('#side-by-side');
function updateComparison() {
  const selected = state.data.offers.filter(o => selection.has(o.id));
  $('#compare-example').hidden = selection.size > 0 || !sampleIds.every(id => state.data.offers.some(o => o.id === id));
  $('.comparison').hidden = !selected.length;
  $('#compare').disabled = selected.length !== 2;
  $('#chosen').textContent = selected.length + ' / 2';
  const choices = document.getElementById('pick-names');
  choices.replaceChildren(...selected.map(offer => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.textContent = offer.title;
    chip.className = 'unpick';
    chip.addEventListener('click', () => {
      selection.delete(offer.id);
      updateComparison();
      (choices.firstElementChild || $('#search')).focus();
    });
    return chip;
  }));
  document.querySelectorAll('[data-pick]').forEach(button => {
    const picked = selection.has(button.dataset.pick);
    button.setAttribute('aria-pressed',String(picked));
    button.textContent = picked ? '已选' : '加入对比';
  });
  if (selected.length !== 2) {
    compareSection.hidden = true;
    $('#compare').setAttribute('aria-expanded','false');
    $('#versus').replaceChildren();
    return;
  }
  const shared = new URL(document.querySelector('[rel=canonical]').href);
  $('#versus').innerHTML = selected.map(offer => {
    shared.searchParams.append('compare',offer.id);
    const show = isObserved(offer) || isFresh(offer);
    return '<article><small>'+providers[offer.provider].name+'</small><h3>'+escapeHtml(offer.title)+'</h3>'
      + '<p><b>'+escapeHtml(show ? offer.priceLabel : '最新价格待核对')+'</b> <span>'+escapeHtml(show ? offer.priceSuffix : '')+'</span></p>'
      + '<small class="source-type">'+(isObserved(offer) ? '仅限特定账号' : show ? '近期来源记录' : '官方价格待核对')+'</small>'
      + '<p>'+escapeHtml(offer.detail)+'</p><button class="secondary-button" data-detail="'+escapeHtml(offer.id)+'">价格条件与来源</button></article>';
  }).join('');
  shared.hash = 'side-by-side';
  $('[data-share]').dataset.share = shared.href;
}
function openComparison() {
  compareSection.hidden = false;
  $('#compare').setAttribute('aria-expanded','true');
  $('#shared-offers').hidden = true;
  compareSection.scrollIntoView({block:'start'});
  $('#compare-heading').focus({preventScroll:true});
}
const sampleIds = ['aliyun-agent','tencent-agent'];
$('#compare-example').addEventListener('click', () => {
  if (!state.data || selection.size) return;
  for (const id of sampleIds) selection.add(id);
  updateComparison();
  openComparison();
});
$('#offer-grid').addEventListener('click', event => {
  const pick = event.target.closest('[data-pick]');
  if (!pick) return;
  const id = pick.dataset.pick;
  if (selection.has(id)) selection.delete(id);
  else if (selection.size < 2) selection.add(id);
  else return toast('对比栏已满，请先取消一项。');
  updateComparison();
});
$('#compare').addEventListener('click', () => {
  if (compareSection.hidden) openComparison();
  else {
    compareSection.hidden = true;
    $('#compare').setAttribute('aria-expanded','false');
  }
});
$('#clear').addEventListener('click', () => {
  selection.clear();
  updateComparison();
  $('#search').focus();
});


init();
