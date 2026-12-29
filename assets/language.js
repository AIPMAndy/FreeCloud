// The directory uses the same English terms for display and search.
const englishOfferText = (() => {
  const key = 'FreeCloud:language';
  const words = {
    "两款云服务的起步价可以直接比吗？": "Can I compare two starting prices directly?",
    "先核对计费周期、规格、地域、新客资格和续费条件。组合套餐与按年计费的起步价不能直接判断哪项更便宜。": "Compare the billing period, specifications, region, eligibility and renewal terms first. Bundle and annual starting prices alone cannot identify the cheaper option.",
    "核对时间距今不足 48 小时的已验证记录才作为近期价格。账号样本只适用于对应条件。实际费用以厂商结算页为准。": "Verified records count as recent for less than 48 hours. Account-specific samples have limited applicability. The provider determines the final charge.",
    "对照两条记录的来源和条件。缺项时回到清单重选，保留待核对状态。": "Read the sources and terms for both records. If one is missing, choose another pair and leave the price unconfirmed.",
    "查看数据时，用 verifiedAt 判断价格时效。checkedAt 只记录检查时间，observed 表示特定账号样本。": "For price freshness, use verifiedAt. The checkedAt field only records a check. The observed status marks an account-specific sample.",
    "对照两款 Agent 套餐": "Compare two Agent offers",
    "查看原始记录": "View source records",
    "AI 导读": "AI guide",
    "示例 JSON": "Example JSON",
  "咨询提纲 · 规划企业 AI 试点预算": "Brief · Plan an AI pilot budget",
  "如需 AI 工作流咨询，可先与 Andy 确认目标、交付和费用。使用本站无需咨询。": "For optional AI workflow consulting, agree on goals, deliverables and fees with Andy first. The site is free to use.",
  "编辑咨询提纲": "Edit your brief",
  "只在本页编辑。请勿填入密码、地址或内部资料。复制后可自行发给微信 AIPMAndy。": "Edited only on this page. Omit passwords, addresses and internal data. Copy and send it yourself to AIPMAndy on WeChat.",
  "复制提纲": "Copy brief",
  "查看咨询流程 ↗": "How consultations work ↗",
  "对比两款 Agent 云服务 →": "Compare two Agent hosting offers →",
  "部分优惠已下架，请从当前清单重新选择。": "Some offers are no longer listed. Choose a new pair from the current list.",
  "先核对计费方式": "Check the billing terms first",
  "起步价可能对应不同期限和规格。请先核实续费、地域与适用资格。": "Starting prices can cover different terms and configurations. Check renewal, region and eligibility.",
  "仅限特定账号": "Account-specific",
  "官方价格待核对": "Confirm current pricing",
  "近期来源记录": "Recently checked",
  "移除已选优惠": "Remove a selected offer",
  "微信": "WeChat",
  "微信 AIPMAndy": "WeChat AIPMAndy",
  "微信号": "WeChat ID",
  "复制": "Copy",
  "复制微信号": "Copy WeChat ID",
  "已复制": "Copied",
  "已选中": "Selected",
  "请手动复制": "Select and copy",
  "复制微信号 AIPMAndy": "Copy WeChat ID AIPMAndy",
  "个人官网": "Personal site",
  "公司官网": "Company site",
  "星觉科技": "Company site",
  "个人官网 ↗": "Personal site ↗",
  "联系": "Contact",
  "问题反馈": "Feedback",
  "回到顶部 ↑": "Back to top ↑",
  "主导航": "Main navigation",
  "跳至正文": "Skip to content",
  "分享": "Share",
  "复制链接": "Copy link",
  "复制失败，请手动选中复制": "Copy manually",
  "复制链接失败，请手动复制": "Select the link to copy it",
  "已复制链接": "Link copied",
  "手动复制": "Copy manually",
  "切换到深色模式": "Switch to dark mode",
  "切换到浅色模式": "Switch to light mode",
  "切换深浅色模式": "Toggle theme",
  "深色": "Dark",
  "浅色": "Light",
  "全部": "All",
  "免费开源": "Free and open source",
  "联系作者": "Contact",
  "咨询与服务": "Consulting",
  "关于作者": "About Andy",
  "值得看看的优惠": "All offers",
  "部分活动入口为推广链接，购买可能为作者带来佣金。工具免费，第三方云资源可能收费；请在厂商页面核对资格、期限、续费及最终价格。": "Some links are sponsored. Purchases may earn Andy a commission. This directory is free. Check eligibility, expiration, renewal and final charges on the provider’s site.",
  "全部厂商": "All providers",
  "阿里云": "Alibaba Cloud",
  "阿里云会场": "Alibaba Cloud offers",
  "腾讯云会场": "Tencent Cloud offers",
  "腾讯云": "Tencent Cloud",
  "优惠排序": "Sort offers",
  "精选排序": "Featured",
  "最近变化": "Latest",
  "正在读取优惠清单…": "Loading offers…",
  "暂时没有匹配的优惠": "No matching offers",
  "换个关键词，或查看全部厂商。": "Try another keyword or show all providers.",
  "查看全部优惠": "Reset filters",
  "优惠暂时没有加载成功": "Offers could not be loaded",
  "请重新加载清单，也可以直接查看厂商活动。": "Try again or visit a provider directly.",
  "重新加载": "Try again",
  "优惠动态": "Price history",
  "查看开放数据 ↗": "View open data ↗",
  "少翻几个页面，": "Found an offer",
  "多做一点喜欢的事。": "we missed?",
  "持续收录官方活动里的价格与福利。": "We track deals from official sources,",
  "关注服务器，也关注 AI 时代的新工具。": "from cloud hosting to new AI tools.",
  "分享一个新发现 ↗": "Suggest an offer ↗",
  "发现好云，轻松开工。": "Cloud deals at a glance",
  "MIT 开源 · Built by Andy ↗": "MIT license · Built by Andy ↗",
  "AI 酋长 Andy · 微信 AIPMAndy ·": "Andy · WeChat AIPMAndy ·",
  "请启用 JavaScript 查看最新优惠数据。也可在 GitHub 仓库读取 data/offers.json。": "Enable JavaScript to browse offers or open data/offers.json on GitHub.",
  "云优惠对比": "Cloud deals",
  "先看条件，再看价格。": "Compare the fine print.",
  "选两项优惠，对照资格、计费周期和来源。": "Pick two offers to compare eligibility, billing periods and sources.",
  "选中两项即可对比": "Select two offers to compare",
  "对比所选": "Compare picks",
  "全品类": "All offers",
  "云服务器": "Cloud servers",
  "AI 工具与模型": "AI tools",
  "Agent 部署": "Agent hosting",
  "条优惠": "Offers",
  "家厂商": "Providers",
  "个来源": "Sources",
  "更新于": "Updated",
  "更新时间": "Last update",
  "正在读取最新优惠": "Loading offers",
  "跳到优惠列表": "Skip to offers",
  "账号实测": "Account sample",
  "已核对": "Verified",
  "待核对": "Check price",
  "查看活动": "See offer",
  "最新价格待核对": "Check the current price",
  "去阿里云活动会场": "Visit Alibaba Cloud",
  "去腾讯云活动会场": "Visit Tencent Cloud",
  "查看官方定价": "View pricing",
  "查看 WorkBuddy 优惠": "Visit WorkBuddy",
  "登录活动页核价": "Sign in to verify",
  "新客专享": "New users only",
  "新老同享": "All customers",
  "新用户": "New users",
  "海外 Linux": "Overseas Linux",
  "限时付费": "Limited-time paid offer",
  "轻量服务器": "Light server",
  "零代码部署": "No-code deployment",
  "AI 应用开发": "AI app development",
  "个人套餐": "Individual",
  "AI 编程": "AI coding",
  "活动起价": "Starting price",
  "模型订阅": "Model plan",
  "AI 办公": "AI office",
  "积分活动": "Credit promotion",
  "活动套餐": "Promotion",
  "轻量云主机": "Cloud server",
  "共享资源": "Shared resources",
  "网站预览": "Website preview",
  "模型 API": "Model API",
  "每日免费额度": "Daily quota",
  "OpenAI 兼容": "OpenAI compatible",
  "双倍 Credits": "Double credits",
  "100 万 token / 天": "1M tokens / day",
  "免费": "Free",
  "限时活动": "Limited time",
  "免绑卡": "No card required",
  "验卡 $1 后退回": "Refundable $1 card check",
  "2 核": "2 cores",
  "4 核 4G": "4 cores, 4 GB",
  "起 / 组合购": "and up · bundle",
  "起 / 年": "and up / year",
  "首年 · 12/12 实测": "Year one · Dec 12 sample",
  "起 / 月": "and up / month",
  "/ 月": "/ month",
  "起": "and up",
  "加入对比": "Compare",
  "已选": "Selected",
  "价格条件与来源": "Terms and source",
  "官方活动说明": "Provider’s terms",
  "官方活动原文": "Source excerpt",
  "官方活动原文（上次采集记录）": "Last recorded excerpt",
  "账号实测日期": "Sample date",
  "上次核对 / 最近检查": "Verified / last checked",
  "来源待核对": "Source needs verification",
  "入口待核对": "Offer link needs verification",
  "采集来源": "Source",
  "暂未提取到明确价格，请前往会场查看。": "No price recorded. Check the provider.",
  "搜索优惠": "Search offers",
  "搜优惠": "Search",
  "关闭优惠详情": "Close details",
  "筛选云厂商": "Filter providers",
  "筛选类型": "Filter categories",
  "复制优惠入口": "Copy offer link",
  "清空": "Clear",
  "对比": "Compare",
  "关闭": "Close",
  "优惠链接已复制，可以分享给朋友了。": "Offer link copied.",
  "链接已选中，请用浏览器的复制功能。": "Link selected. Use Copy in your browser.",
  "优惠数据暂时不可用": "Offer data unavailable",
  "还没有价格变化记录。下一次采集将持续追踪。": "No price changes recorded yet.",
  "先选两项优惠": "Select two offers first",
  "对比栏已满，请先取消一项。": "Remove a selection before adding another offer.",
  "优惠对比": "Compare offers",
  "分享对比": "Share comparison",
  "推广链接": "Sponsored link",
  "阿里云上云优惠会场": "Alibaba Cloud offers",
  "阿里云 AI 优惠会场": "Alibaba AI offers",
  "阿里云 Agent 部署活动": "Alibaba agent hosting",
  "腾讯云官方优惠会场": "Tencent Cloud offers",
  "腾讯云轻量云专场": "Tencent Lighthouse",
  "WorkBuddy 官方产品页": "WorkBuddy",
  "Hoody 官方定价": "Hoody pricing",
  "Experiential Labs 官方定价": "Experiential Labs pricing",
  "首次收录": "First seen",
  "计费与资格": "Terms",
  "选择两项后查看": "Select two to compare",
  "查看条件": "View terms",
  "官方来源": "Sources",
  "均为北京时间": "Beijing time",
  "云服务优惠": "Cloud & AI offers",
  "折扣清单": "Offer index",
  "OpenClaw / Hermes 云端部署": "OpenClaw / Hermes hosting",
  "轻量服务器与 Token Plan 组合，适合搭建自己的常驻 AI 助手。": "A light server plus Token Plan for a persistent AI assistant.",
  "组合购起价；机型、地域与套餐以会场可选项为准。": "Bundle price depends on the machine, region and plan.",
  "Lighthouse Agent 4 核 4G": "Lighthouse Agent · 4 cores, 4 GB",
  "面向 AI Agent 的云服务器，新客年度入门配置。": "An entry-level annual cloud server plan for new customers running AI agents.",
  "限新客；进入腾讯云会场选择对应机型、地域与库存。": "New customers only. Check stock, region and configuration with Tencent Cloud.",
  "腾讯云轻量应用服务器 · 海外 Linux": "Tencent Lighthouse · Overseas Linux",
  "海外 2 核 Linux 限时付费优惠，活动至 12 月 30 日。12/12 实购地点为美国硅谷，当前地域和库存请登录核对。": "Paid 2-core Linux offer through Dec 30. The Dec 12 purchase was in Silicon Valley. Check available regions and stock.",
  "12 月 12 日硅谷实购样本：Linux，2 核、2 GB 内存、40 GB 系统盘，活动档标示 20 Mbps。国内站实名认证的新老用户可参与，按活动规则限购。登录活动页，在「新老同享」选择「轻量 海外2核(Linux)」。首年报价、账号资格、可选地域、库存、续费价格及附加费用以实际结算为准。": "Dec 12 sample in Silicon Valley with Linux, 2 cores, 2 GB RAM, 40 GB storage and 20 Mbps advertised. Identity-verified customers on the China site may qualify, subject to limits. Check region, first-year and renewal prices, and extra charges at checkout.",
  "秒悟 Pro 个人进阶版": "Meoo Pro individual",
  "通过自然语言创作前后端应用，适合快速验证产品想法。": "Build a full-stack app from a natural-language description to try out an idea.",
  "个人进阶版；价格来自官方会场，套餐权益以购买页为准。": "Pro individual plan. Check entitlements on the order page.",
  "Qoder AI 编程优惠": "Qoder coding plans",
  "从代码补全到项目任务，探索 AI 编程工具的活动套餐。": "AI coding packages for completions and project work.",
  "会场宣传起价；订阅周期和适用套餐请在活动页选择。": "Starting price. Check billing periods and eligible plans.",
  "腾讯云 Token Plan": "Tencent Token Plan",
  "多款国产大模型组合订阅，用于 Agent 与编程工具。": "A subscription bundling multiple Chinese models for coding tools and agents.",
  "会场宣传起价；模型、积分和订阅条件请查看当前套餐。": "Starting price. Review included models, credits and subscription terms.",
  "WorkBuddy AI 办公": "WorkBuddy office AI",
  "用 AI 完成文档、表格与日常工作，查看最新订阅活动。": "Subscription offers for documents, spreadsheets and everyday tasks.",
  "新购、续费、扩容赠送积分的具体范围以官方活动说明为准。": "See terms for bonus credits on new, renewed and upgraded plans.",
  "千问办公活动套餐": "Qwen office plans",
  "围绕研究、文档与任务执行的 AI 办公订阅。": "AI subscriptions for research, writing and tasks.",
  "会场宣传起价；个人版和企业版的权益与计费不同。": "Starting price. Individual and business terms differ.",
  "腾讯云轻量应用服务器": "Tencent Lighthouse",
  "适合个人网站、小型应用与海外业务的轻量云主机。": "Light servers for websites, small apps and international workloads.",
  "新用户起价；进入服务器专区核对地域、带宽与购买条件。": "New-customer price. Check regions, bandwidth and terms.",
  "Hoody 免费 Linux 环境": "Hoody Linux environments",
  "最多 3 个 Linux 环境，适合网站预览和轻量采集。": "Up to three Linux environments for site previews and light workloads.",
  "每人一份免费配额，免绑卡。最多 3 个 Linux 环境共享 2 核 CPU、3 GB 内存和 20 GB 存储。开通视账号资格与可用容量而定。": "One quota per person, no card. Three environments share two CPU cores, 3 GB RAM and 20 GB storage. Subject to eligibility and capacity.",
  "Experiential Labs 免费模型 API": "Experiential Labs model API",
  "通过 API 批量做摘要、分类和打标签，免费模型共享每日额度。": "Summarize, classify and tag using an API with a shared daily allowance.",
  "GPT-6 Luna、DeepSeek V4.1 Flash 和 Clef 共享每天 100 万输入与输出 token，每日 UTC 00:00 重置。验证支付卡时临时扣款 $1，随后退回。": "GPT-6 Luna, DeepSeek V4.1 Flash and Clef share 1M input and output tokens per day, resetting at 00:00 UTC. Card verification carries a refundable $1 charge."
};
  const toggle = document.getElementById('language');
  const root = document.documentElement;
  const originalTitle = document.title;
  let saved;
  try { saved = localStorage.getItem(key); } catch {}
  let english = saved ? saved === 'en' : !/^zh\b/i.test(navigator.language);
  const originals = new WeakMap();

  function translate(value) {
    if (Object.hasOwn(words, value)) return words[value];
        if (value.includes(' 更新')) return 'Updated '+value.replace(' 更新','').replace(' · 部分来源待重试',' · Partial data');
    if (value.includes(' 条优惠')) return value === '1 条优惠' ? '1 offer' : value.split(' ')[0]+' offers';
    if (value.startsWith('复制') && value.endsWith('优惠入口')) return 'Copy offer link for '+translate(value.slice(2,-4));
    const vendor = value.match(/^进入(.+?)优惠会场( ↗)?$/);
    if (vendor) return 'View '+translate(vendor[1].trim())+' offers'+(vendor[2] || '');
    if (value.startsWith('首次收录 · ')) return 'First seen · '+translate(value.slice(7));
    if (value.includes(' · ')) return value.split(' · ').map(translate).join(' · ');
    if (value.startsWith('· ')) return '· '+translate(value.slice(2));
    if (value.endsWith(' ↗')) return translate(value.slice(0,-2))+' ↗';
    if (value.includes(' / ')) return value.split(' / ').map(translate).join(' / ');
    return value;
  }
  function localize(node, prop) {
    const initial = prop ? node.getAttribute(prop) : node.nodeValue;
    if (!initial) return;
    const memory = originals.get(node);
    const last = memory?.[prop];
    const source = last?.result === initial ? last.source : initial;
    const result = english ? source.replace(source.trim(), () => translate(source.trim())) : source;
    if (result === initial) return;
    if (prop) node.setAttribute(prop, result);
    else node.nodeValue = result;
    originals.set(node, {...memory, [prop]: {source, result}});
  }
  function visit(node) {
    if (node.nodeType === 3) {
      if (node.nodeValue.trim()) localize(node, '');
      return;
    }
    if (node.nodeType !== 1 || node.matches('script,style,pre,svg,[data-original],#language')) return;
    for (const attr of ['aria-label','placeholder','title','alt']) {
      if (node.hasAttribute(attr)) localize(node,attr);
    }
    node.childNodes.forEach(visit);
  }
  const updates = new MutationObserver(records => {
    if (!english) return;
    for (const change of records) {
      if (change.target.closest('pre,script,style,[data-original],#language')) continue;
      if (change.attributeName) localize(change.target,change.attributeName);
      else change.addedNodes.forEach(visit);
    }
  });
  function setLanguage() {
    updates.disconnect();
    root.lang = english ? 'en' : 'zh-CN';
    document.title = english ? "FreeCloud \u00b7 Compare cloud and AI deals" : originalTitle;
    toggle.textContent = english ? '中文' : 'EN';
    toggle.lang = english ? 'zh-CN' : 'en';
    toggle.setAttribute('aria-label',english ? '切换到中文' : 'EN · Switch to English');
    visit(document.body);
    if (english) updates.observe(document.body, {subtree:true,childList:true,attributeFilter:['aria-label','title','placeholder']});
    document.dispatchEvent(new CustomEvent('languagechange',{detail:root.lang}));
  }
  toggle.addEventListener('click', () => {
    english = !english;
    try { localStorage.setItem(key,english ? 'en' : 'zh'); } catch {}
    setLanguage();
  });
  setLanguage();
  return translate;
})();

(() => {
  const message = document.createElement('div');
  message.id = 'feedback';
  message.role = 'status';
  message.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    message.querySelector('button')?.click();
  });
  document.body.append(message);
  let timer;
  document.addEventListener('click', async event => {
    const button = event.target.closest('[data-andy], [data-share]');
    if (!button) return;
    const contact = button.hasAttribute('data-andy');
    const text = contact ? 'AIPMAndy' : button.dataset.share || document.querySelector('link[rel=canonical]').href;
    clearTimeout(timer);
    const en = document.documentElement.lang === 'en';
    try {
      await navigator.clipboard.writeText(text);
      if (!contact) document.dispatchEvent(new Event('freekit:copied'));
      message.textContent = contact ? (en ? 'WeChat ID copied' : '已复制微信号 AIPMAndy') : (en ? 'Link copied' : '已复制链接');
      timer = setTimeout(() => message.replaceChildren(), 2400);
    } catch {
      const input = document.createElement('input');
      const close = document.createElement('button');
      input.value = text;
      input.readOnly = true;
      const help = en ? 'Select and copy manually' : '请长按或选中后手动复制';
      input.setAttribute('aria-label',help);
      close.textContent = en ? 'Close' : '关闭';
      close.onclick = () => { message.replaceChildren(); button.focus(); };
      message.replaceChildren(help, input, close);
      input.focus(); input.select();
    }
  });
})();

// Only coarse, in-page actions. No requests, persistent identifiers or user text.
(() => {
  const form = document.getElementById('inquiry');
  if (!form) return;
  const lang = () => document.documentElement.lang === 'en';
  const fromShare = new URLSearchParams(location.search).has('compare');
  const source = fromShare ? 'shared-link' : !document.referrer ? 'direct' :
    document.referrer.startsWith(location.origin + '/') ? 'same-site' : 'referral';
  function step(event) {
    document.dispatchEvent(new CustomEvent('freekit:step', {
      detail: { product: 'FreeCloud', event, source, language: lang() ? 'en' : 'zh' }
    }));
  }
  step('view');
  let activated = false;
  function activate(event) {
    if (activated || !event.isTrusted || !event.target.closest('#compare-example,[data-detail],#compare[aria-expanded="true"]')) return;
    if (event.type === 'click' && event.target.matches('input,select')) return;
    if (event.target.matches('input,select') && !event.target.validity.valid) return;
    activated = true;
    step('activate');
  }
  document.addEventListener('click', activate);
  document.addEventListener('submit', activate);
  document.addEventListener('change', activate);
  document.addEventListener('freekit:copied', () => step('share_copy'));
  const draft = document.getElementById('brief-draft');
  const note = document.getElementById('brief-status');
  const contact = document.getElementById('consult-scope');
  let edited = false;
  draft.addEventListener('input', () => { edited = true; note.textContent = ''; });
  const meta = [...document.querySelectorAll('meta[name="description"],meta[property="og:description"],meta[name="twitter:description"]')].map(el => [el,el.content]);
  function translate() {
    if (!edited) draft.value = lang()
      ? 'FreeCloud\n1. My role and stage\n2. Objective and deadline\n3. Current obstacle (e.g. defining a low-cost test of a business goal)\n4. Preferred support (one session or follow-up)'
      : 'FreeCloud\n1. 我的角色和阶段\n2. 目标和时间范围\n3. 卡点（例如如何把试用成本和业务验证目标对应起来）\n4. 希望单次咨询还是分阶段陪跑';
    note.textContent = '';
    for (const [el, original] of meta) el.content = lang() ? 'Compare two cloud offers, check billing terms and share the pair. Confirm renewal and eligibility with each provider.' : original;
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.content = document.title;
    const ogLocale = document.querySelector('meta[property="og:locale"]');
    if (ogLocale) ogLocale.content = lang() ? 'en_US' : 'zh_CN';
  }
  translate();
  document.addEventListener('languagechange', translate);
  form.addEventListener('toggle', () => { if (form.open) step('brief_open'); });
  contact.addEventListener('click', () => step('consult_info'));
  document.getElementById('copy-brief').addEventListener('click', async () => {
    if (!draft.value.trim()) {
      note.textContent = lang() ? 'Add a goal before copying.' : '请先写下目标。';
      draft.focus();
      return;
    }
    try {
      await navigator.clipboard.writeText(draft.value.trim());
      note.textContent = lang() ? 'Copied. Nothing was sent.' : '提纲已复制，尚未发送。';
      step('brief_copy');
    } catch {
      draft.focus();
      draft.select();
      note.textContent = lang() ? 'Copy the selected text manually.' : '请手动复制已选中的提纲。';
    }
  });
})();
