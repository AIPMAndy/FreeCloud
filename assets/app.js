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
const updateDateFormat = new Intl.DateTimeFormat('zh-CN', { timeZone: 'Asia/Shanghai', month: '2-digit', day: '2-digit' });
const formatted = (value, format = dateFormat) => {
  const time = Date.parse(value);
  return Number.isFinite(time) ? format.format(time) : '待核对';
};
const FRESH_WINDOW = 48 * 60 * 60 * 1000;
const isActive = (offer, now) => !offer.expiresAt || now < Date.parse(offer.expiresAt);
function priceState(offer, now) {
  if (offer.status === 'observed' && isActive(offer, now)) return 'observed';
  const age = now - Date.parse(offer.verifiedAt);
  return offer.status === 'verified' && age >= 0 && age < FRESH_WINDOW ? 'fresh' : 'stale';
}
const vendorFor = (id) => Object.hasOwn(providers, id) ? providers[id] : { name: id || '未知厂商', mark: '?' };
const categoryFor = (id) => Object.hasOwn(categories, id) ? categories[id] : id;
let sources = new Map();
let offers = new Map();
let gridKey;

function webUrl(value) {
  if (typeof value !== 'string') return null;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:' ? value : null;
  } catch { return null; }
}
function indexData() {
  sources = new Map(state.data.sources.map(source => [source.id, source]));
  offers = new Map(state.data.offers.map(offer => {
    const source = sources.get(offer.sourceId);
    const referral = webUrl(state.links[offer.referral]);
    const href = referral || webUrl(source?.url);
    const rel = referral ? 'sponsored noopener' : 'noopener';
    const keywords = [offer.title, offer.description, ...offer.tags, vendorFor(offer.provider).name,
      categoryFor(offer.category), offer.detail];
    const search = keywords.flatMap(text => [text, englishOfferText(text)]).join(' ').toLowerCase();
    return [offer.id, { offer, source, referral, href, rel, search }];
  }));
  gridKey = undefined;
}

function card(record, index, statusType) {
  const { offer, href, referral, rel } = record;
  if (record.card?.index === index && record.card.statusType === statusType) return record.card.html;
  const vendor = vendorFor(offer.provider);
  const observed = statusType === 'observed';
  const showPrice = statusType !== 'stale';
  const price = showPrice ? offer.priceLabel : '查看活动';
  const suffix = showPrice ? offer.priceSuffix : '最新价格待核对';
  const status = observed ? '账号实测' : showPrice ? '已核对' : '待核对';
  let action = referral ? `去${vendor.name}活动会场` : '查看官方定价';
  if (referral && offer.referral === 'workbuddy') action = '查看 WorkBuddy 优惠';
  if (observed) action = '登录活动页核价';
  const html = `<article class="offer-card" style="animation-delay:${Math.min(index, 7) * 35}ms" data-offer="${escapeHtml(offer.id)}">
    <div class="card-top"><button class="pick" data-pick="${escapeHtml(offer.id)}" aria-pressed="false">加入对比</button><span class="vendor-icon ${escapeHtml(offer.provider)}">${escapeHtml(vendor.mark)}</span><div class="vendor-meta"><strong>${escapeHtml(vendor.name)}</strong>${vendor.english ? `<small>${escapeHtml(vendor.english)}</small>` : ''}</div><span class="status-label ${showPrice ? '' : 'stale'}">${status}</span></div>
    <h3>${escapeHtml(offer.title)}</h3><p class="card-description">${escapeHtml(offer.description)}</p><div class="tags">${offer.tags.map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`).join('')}</div>
    <div class="price-row"><strong class="price ${!showPrice || offer.amount === null ? 'benefit' : ''}">${escapeHtml(price)}</strong><span class="price-suffix">${escapeHtml(suffix)}</span></div>
    <div class="card-bottom">${href ? `<a class="card-cta" href="${escapeHtml(href)}" target="_blank" rel="${rel}">${escapeHtml(action)}<span aria-hidden="true">↗</span></a>` : '<span class="card-cta" aria-disabled="true">入口待核对</span>'}<button class="icon-button copy-button" ${href ? '' : 'disabled'} data-copy="${escapeHtml(offer.id)}" aria-label="复制${escapeHtml(offer.title)}优惠入口" title="复制优惠入口"><svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="8" width="12" height="13" rx="2"/><path d="M14 5V4a1 1 0 0 0-1-1H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h1"/></svg></button></div>
    <button class="detail-button" data-detail="${escapeHtml(offer.id)}">价格条件与来源${observed ? '' : ` · ${formatted(offer.verifiedAt)}`} ↗</button>
  </article>`;
  record.card = { index, statusType, html };
  return html;
}

function render(now = Date.now(), refreshComparison = false) {
  if (!state.data) return;
  const query = state.query.trim().toLowerCase();
  const filtered = [...offers.values()].filter(({ offer, search }) => isActive(offer, now)
    && (state.provider === 'all' || offer.provider === state.provider)
    && (state.category === 'all' || offer.category === state.category)
    && search.includes(query));
  filtered.sort(state.sort === 'latest'
    ? (a, b) => (Date.parse(b.offer.changedAt) || 0) - (Date.parse(a.offer.changedAt) || 0)
    : (a, b) => a.offer.priority - b.offer.priority);
  const statuses = filtered.map(({ offer }) => priceState(offer, now));
  const nextKey = JSON.stringify(filtered.map(({ offer }, index) => [offer.id, statuses[index]]));
  if (gridKey !== nextKey) {
    $('#offer-grid').innerHTML = filtered.map((record, index) => card(record, index, statuses[index])).join('');
    gridKey = nextKey;
    refreshComparison = true;
  }
  if (refreshComparison) updateComparison(now);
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
  $('#updates-list').innerHTML = changes.length ? changes.map((change) => `<article class="update-row"><time class="update-date" datetime="${escapeHtml(change.at)}">${formatted(change.at, updateDateFormat)}</time><div><h3>${escapeHtml(change.title)}</h3><p>${change.before ? `${escapeHtml(change.before)} <span class="update-arrow">→</span> ${escapeHtml(change.after)}` : `首次收录 · ${escapeHtml(change.after)}`}<span> · ${escapeHtml(vendorFor(change.provider).name)}</span></p></div></article>`).join('') : '<p class="muted">还没有价格变化记录。下一次采集将持续追踪。</p>';
}

let activeDetail;
function showDetails(id, manualCopy = false, now = Date.now()) {
  const record = offers.get(id);
  if (!record || !isActive(record.offer, now)) return;
  const { offer, source, referral, href, rel } = record;
  const mode = priceState(offer, now);
  activeDetail = { id, manualCopy, mode };
  const observed = mode === 'observed';
  const fresh = mode === 'fresh';
  const showPrice = observed || fresh;
  let action = referral ? `进入${offer.referral === 'workbuddy' ? ' WorkBuddy ' : vendorFor(offer.provider).name}优惠会场` : '查看官方定价';
  if (observed) action = '登录活动页核价';
  const evidenceLabel = observed ? '官方活动说明' : `官方活动原文${fresh ? '' : '（上次采集记录）'}`;
  const dates = observed ? `<dt>账号实测日期</dt><dd>${escapeHtml(offer.observedOn)}</dd>` : `<dt>上次核对 / 最近检查</dt><dd>${formatted(offer.verifiedAt)} / ${formatted(offer.checkedAt)}</dd>`;
  $('#dialog-content').innerHTML = `<p class="dialog-provider">${escapeHtml(vendorFor(offer.provider).name)} / ${escapeHtml(categoryFor(offer.category))}</p><h2 id="dialog-title">${escapeHtml(offer.title)}</h2><p class="dialog-price">${escapeHtml(showPrice ? offer.priceLabel : '最新价格待核对')} <small class="price-suffix">${escapeHtml(showPrice ? offer.priceSuffix : '')}</small></p><p class="dialog-terms">${escapeHtml(offer.detail)}</p><dl><dt>${evidenceLabel}</dt><dd data-original lang="zh-CN">${escapeHtml(offer.evidence || '暂未提取到明确价格，请前往会场查看。')}</dd><dt>采集来源</dt><dd>${escapeHtml(source?.name || '来源待核对')}<br>${escapeHtml(source?.resolvedUrl || source?.url || '')}</dd>${dates}</dl>${href ? `<a class="primary-button" href="${escapeHtml(href)}" target="_blank" rel="${rel}">${escapeHtml(action)} ↗</a>` : '<p class="muted">入口待核对</p>'}`;
  const dialog = $('#offer-dialog');
  if (!dialog.open) dialog.showModal();
  if (manualCopy && href) {
    const label = document.createElement('label');
    label.className = 'manual-link';
    label.textContent = '链接已选中，请用浏览器的复制功能。';
    const field = document.createElement('input');
    field.type = 'text';
    field.readOnly = true;
    field.value = href;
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
  const record = offers.get(id);
  if (!record?.href || !isActive(record.offer, Date.now())) return;
  try { await navigator.clipboard.writeText(record.href); toast('优惠链接已复制，可以分享给朋友了。'); }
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

let freshnessTimer;
function refreshFreshness(now = Date.now()) {
  clearTimeout(freshnessTimer);
  if (!state.data) return;
  const active = state.data.offers.filter(offer => isActive(offer, now));
  $('#offer-count').textContent = active.length;
  $('#nav-count').textContent = active.length;
  $('#provider-count').textContent = new Set(active.map(offer => offer.provider)).size;
  for (const id of selection) {
    const record = offers.get(id);
    if (!record || !isActive(record.offer, now)) selection.delete(id);
  }
  render(now, true);
  const dialog = $('#offer-dialog');
  if (dialog.open && activeDetail) {
    const { id, manualCopy, mode } = activeDetail;
    const record = offers.get(id);
    if (!record || !isActive(record.offer, now)) {
      dialog.close();
      $('#search').focus();
    } else if (priceState(record.offer, now) !== mode) {
      showDetails(id, manualCopy, now);
    }
  }
  let next = Infinity;
  for (const offer of active) {
    const expiry = Date.parse(offer.expiresAt);
    if (expiry > now) next = Math.min(next, expiry);
    if (offer.status !== 'verified') continue;
    const verified = Date.parse(offer.verifiedAt);
    if (verified > now) next = Math.min(next, verified);
    if (verified + FRESH_WINDOW > now) next = Math.min(next, verified + FRESH_WINDOW);
  }
  if (Number.isFinite(next)) {
    freshnessTimer = setTimeout(() => refreshFreshness(), Math.min(next - now, 2147483647));
  }
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') refreshFreshness();
});

async function loadLinks() {
  const response = await fetch('./data/links.json');
  if (!response.ok) throw new Error('Links unavailable');
  return response.json();
}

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
  const linksRequest = loadLinks();
  try {
    const [dataResponse, links] = await Promise.all([fetch('./data/offers.json'), linksRequest]);
    if (!dataResponse.ok) throw new Error('Data unavailable');
    [state.data, state.links] = [await dataResponse.json(), links];
    indexData();
    $('#source-count').textContent = state.data.sources.length;
    const successCount = state.data.sources.filter((source) => source.status === 'ok').length;
    $('#last-check').textContent = `${formatted(state.data.generatedAt)} 更新${successCount < state.data.sources.length ? ' · 部分来源待重试' : ''}`;
    const shared = new URLSearchParams(location.search).getAll('compare');
    for (const id of shared.slice(0,2)) {
      if (offers.has(id)) selection.add(id);
    }
    refreshFreshness();
    renderUpdates();
    $('#shared-offers').hidden = !shared.length || selection.size === 2;
    if (selection.size === 2) openComparison();
    if (retrying) $('#search').focus();
  } catch {
    state.data = null;
    offers.clear();
    clearTimeout(freshnessTimer);
    grid.replaceChildren();
    $('#error-state').hidden = false;
    $('#last-check').textContent = '优惠数据暂时不可用';
    if (retrying) $('#retry').focus();
    try {
      const links = await linksRequest.catch(() => loadLinks());
      $('#fallback-links').innerHTML = ['aliyun', 'tencent'].filter(provider => webUrl(links[provider])).map((provider) => `<a class="secondary-button" target="_blank" rel="sponsored noopener" href="${escapeHtml(links[provider])}">${providers[provider].name}会场 ↗</a>`).join(' ');
    } catch { /* A local retry is still available without the links file. */ }
  } finally {
    grid.setAttribute('aria-busy', 'false');
  }
}
$('#retry').addEventListener('click', init);
const selection = new Set();
const compareSection = $('#side-by-side');
function updateComparison(now = Date.now()) {
  if (!state.data) return;
  const selected = state.data.offers.filter(offer => selection.has(offer.id) && isActive(offer, now));
  $('#compare-example').hidden = selected.length > 0 || !sampleIds.every(id => {
    const record = offers.get(id);
    return record && isActive(record.offer, now);
  });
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
    const mode = priceState(offer, now);
    const show = mode !== 'stale';
    return '<article><small>'+escapeHtml(vendorFor(offer.provider).name)+'</small><h3>'+escapeHtml(offer.title)+'</h3>'
      + '<p><b>'+escapeHtml(show ? offer.priceLabel : '最新价格待核对')+'</b> <span>'+escapeHtml(show ? offer.priceSuffix : '')+'</span></p>'
      + '<small class="source-type">'+(mode === 'observed' ? '仅限特定账号' : show ? '近期来源记录' : '官方价格待核对')+'</small>'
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
  const now = Date.now();
  if (!sampleIds.every(id => offers.has(id) && isActive(offers.get(id).offer, now))) return;
  for (const id of sampleIds) selection.add(id);
  updateComparison();
  openComparison();
});
$('#offer-grid').addEventListener('click', event => {
  const pick = event.target.closest('[data-pick]');
  if (!pick) return;
  const id = pick.dataset.pick;
  const record = offers.get(id);
  if (!record || !isActive(record.offer, Date.now())) return;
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
