(function () {
'use strict';
var CFG = window.LS_CONFIG || {};
var PRODUCTS = window.LS_PRODUCTS || [];
var root = document.documentElement;
var ROOT = root.getAttribute('data-root') || '';
var NS = 'http://www.w3.org/2000/svg';
var REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var $ = function (s, c) { return (c || document).querySelector(s); };
var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
var safe = function (fn) { try { fn(); } catch (e) {  } };
function h(tag, cls, text) {
var n = document.createElement(tag);
if (cls) n.className = cls;
if (text != null) n.textContent = text;
return n;
}
function icon(name, cls) {
var s = document.createElementNS(NS, 'svg');
s.setAttribute('class', 'icon' + (cls ? ' ' + cls : ''));
s.setAttribute('aria-hidden', 'true');
var u = document.createElementNS(NS, 'use');
u.setAttribute('href', ROOT + 'assets/icons.svg#i-' + name);
s.appendChild(u);
return s;
}
function initTheme() {
var btn = $('[data-theme-toggle]');
if (!btn) return;
var sync = function (t) {
btn.setAttribute('aria-pressed', String(t === 'dark'));
btn.setAttribute('aria-label', t === 'dark' ? 'التبديل إلى الوضع النهاري' : 'التبديل إلى الوضع الليلي');
};
sync(root.getAttribute('data-theme') || 'light');
btn.addEventListener('click', function () {
var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
root.setAttribute('data-theme', next);
try { localStorage.setItem('ls-theme', next); } catch (e) {  }
sync(next);
});
}
function initNavigation() {
var nav = $('.navbar'), toggle = $('.nav-toggle'), menu = document.getElementById('nav-menu');
if (!nav) return;
var onScroll = function () { nav.classList.toggle('is-scrolled', nav.hasAttribute('data-solid') || window.scrollY > 12); };
onScroll();
window.addEventListener('scroll', onScroll, { passive: true });
if (!toggle || !menu) return;
var setOpen = function (open) {
menu.classList.toggle('is-open', open);
toggle.setAttribute('aria-expanded', String(open));
if (open) nav.classList.add('is-scrolled'); else onScroll();
};
toggle.addEventListener('click', function () { setOpen(!menu.classList.contains('is-open')); });
menu.addEventListener('click', function (e) { if (e.target.closest('a')) setOpen(false); });
document.addEventListener('click', function (e) { if (!nav.contains(e.target)) setOpen(false); });
document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { setOpen(false); toggle.focus(); } });
window.matchMedia('(min-width: 860px)').addEventListener('change', function (m) { if (m.matches) setOpen(false); });
}
function markActiveLink() {
var current = location.pathname.split('/').pop() || 'index.html';
current = current.replace(/\.html$/, '') || 'index';
$$('.navbar__menu .nav-link').forEach(function (a) {
var target = (a.getAttribute('href') || '').split('/').pop().replace(/\.html$/, '');
var inBlog = location.pathname.indexOf('/blog/') !== -1 && target === 'blog';
var isDetail = current === 'product-details' && target === 'products';
if (target === current || inBlog || isDetail) a.setAttribute('aria-current', 'page');
});
}
var WA = String(CFG.whatsapp || '966546867780').replace(/\D/g, '');
function waLink(text) { return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(text); }
function initWhatsApp() {
document.addEventListener('click', function (e) {
var el = e.target.closest('[data-wa-name]');
if (!el) return;
e.preventDefault();
var msg = 'السلام عليكم، أرغب في طلب ' + (el.dataset.waKind || 'المنتج') + ': ' + el.dataset.waName;
window.open(waLink(msg), '_blank', 'noopener,noreferrer');
});
}
var COLOR_LABEL = { black: 'أسود', white: 'أبيض' };
var kindOf = function (p) { return p.group === 'digital' ? 'الخدمة' : 'المنتج'; };
function priceNode(p) {
var box = h('div', 'product-card__price' + (p.price == null ? ' product-card__price--ask' : ''));
if (p.price == null) { box.appendChild(h('span', null, 'السعر عند التواصل')); return box; }
box.appendChild(h('span', 'num', String(Number(p.price))));
box.appendChild(h('small', null, 'SAR / ريال'));
return box;
}
function imageNode(p) {
var wrap = h('div', 'product-card__image' + (p.logo ? ' product-card__image--logo' : ''));
var placeholder = function () {
wrap.classList.remove('is-loading');
var ph = h('div', 'product-card__ph');
ph.appendChild(icon('image'));
ph.appendChild(h('span', null, 'الصورة غير متوفرة حاليًا'));
wrap.replaceChildren(ph);
};
if (!p.image) { placeholder(); return wrap; }
wrap.classList.add('is-loading');
var img = document.createElement('img');
img.src = ROOT + 'assets/images/' + p.image;
img.alt = p.imageNote || p.name;
img.width = p.logo ? 760 : 800; img.height = p.logo ? 407 : 1000;
img.loading = 'lazy'; img.decoding = 'async';
var done = function () { img.classList.add('is-loaded'); wrap.classList.remove('is-loading'); };
img.addEventListener('load', done);
img.addEventListener('error', placeholder);
wrap.appendChild(img);
if (img.complete && img.naturalWidth) done();
if (p.imageNote) wrap.appendChild(h('span', 'product-card__tag', p.imageNote));
return wrap;
}
function waButton(p, cls) {
var b = h('button', 'btn btn--wa ' + cls);
b.type = 'button'; b.dataset.waName = p.name; b.dataset.waKind = kindOf(p);
b.appendChild(icon('whatsapp', 'icon--btn'));
b.appendChild(document.createTextNode('اطلب عبر واتساب'));
return b;
}
function productCard(p) {
var card = h('article', 'product-card');
card.appendChild(imageNode(p));
var body = h('div', 'product-card__body');
body.appendChild(h('h3', 'product-card__title', p.name));
body.appendChild(priceNode(p));
body.appendChild(h('p', 'product-card__desc', p.short));
var actions = h('div', 'product-card__actions');
var more = h('a', 'btn btn--ghost btn--sm', 'عرض التفاصيل');
more.href = ROOT + 'product-details.html?id=' + encodeURIComponent(p.id);
actions.appendChild(more);
actions.appendChild(waButton(p, 'btn--sm'));
body.appendChild(actions);
card.appendChild(body);
return card;
}
function renderProducts() {
$$('[data-products]').forEach(function (host) {
var group = host.dataset.products, limit = Number(host.dataset.limit) || Infinity;
host.replaceChildren();
PRODUCTS.filter(function (p) { return group === 'all' || p.group === group; }).slice(0, limit)
.forEach(function (p) { host.appendChild(productCard(p)); });
});
}
function renderDetails() {
var host = document.getElementById('product-detail');
if (!host) return;
var id = new URLSearchParams(location.search).get('id');
var p = PRODUCTS.filter(function (x) { return x.id === id; })[0];
if (!p) {
var empty = h('div', 'empty');
empty.appendChild(h('h2', null, 'المنتج غير موجود'));
empty.appendChild(h('p', null, 'تعذر العثور على المنتج المطلوب.'));
var back = h('a', 'btn btn--primary', 'العودة إلى المنتجات'); back.href = 'products.html';
empty.appendChild(back);
host.replaceChildren(empty);
return;
}
document.title = p.name + ' | متجر لوكيشن';
var md = $('meta[name="description"]'); if (md) md.setAttribute('content', p.short);
var crumb = $('[data-crumb]'); if (crumb) crumb.textContent = p.name;
var title = $('[data-title]'); if (title) title.textContent = p.name;
var wrap = h('div', 'detail');
var fig = h('figure', 'photo m0'); fig.appendChild(imageNode(p)); wrap.appendChild(fig);
var info = h('div');
info.appendChild(h('h2', null, p.name));
info.appendChild(priceNode(p));
info.appendChild(h('p', null, p.full));
info.appendChild(h('h3', null, 'المواصفات'));
var table = h('table', 'spec'), tb = h('tbody');
p.specs.forEach(function (kv) {
var tr = h('tr'), th = h('th', null, kv[0]); th.scope = 'row';
tr.appendChild(th); tr.appendChild(h('td', null, kv[1])); tb.appendChild(tr);
});
table.appendChild(tb); info.appendChild(table);
if (p.colors && p.colors.length) {
info.appendChild(h('h3', null, 'الألوان المتاحة'));
var chips = h('div', 'chips');
p.colors.forEach(function (c) {
var chip = h('span', 'chip'), dot = h('i', 'c-' + (COLOR_LABEL[c] ? c : 'white'));
chip.appendChild(dot); chip.appendChild(document.createTextNode(COLOR_LABEL[c] || c)); chips.appendChild(chip);
});
info.appendChild(chips);
}
if (p.group === 'physical') info.appendChild(h('p', 'note mt-4', 'يمكن تخصيص اسم النشاط والعبارة المطلوبة عند الطلب.'));
var pw = h('p', 'mt-4'); pw.appendChild(waButton(p, '')); info.appendChild(pw);
wrap.appendChild(info);
host.replaceChildren(wrap);
}
function initFaq() {
$$('.faq__q').forEach(function (btn) {
btn.addEventListener('click', function () {
var open = btn.getAttribute('aria-expanded') === 'true';
btn.setAttribute('aria-expanded', String(!open));
var panel = document.getElementById(btn.getAttribute('aria-controls'));
if (panel) panel.hidden = open;
});
});
}
function initYear() { $$('[data-year]').forEach(function (n) { n.textContent = new Date().getFullYear(); }); }
var REVEAL = '.section__head,.card,.product-card,.service,.package,.feature,.step,.stat,.review,.faq__item,.photo';
function initReveal() {
if (REDUCED || !('IntersectionObserver' in window)) return;
var items = $$(REVEAL);
root.classList.add('reveal-ready');
var io = new IntersectionObserver(function (entries) {
entries.forEach(function (en) {
if (!en.isIntersecting) return;
var n = en.target;
n.classList.add('is-in');
io.unobserve(n);
setTimeout(function () { n.removeAttribute('data-reveal'); n.classList.remove('is-in'); n.style.removeProperty('--d'); }, 1100);
});
}, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
items.forEach(function (n) {
n.setAttribute('data-reveal', '');
var idx = n.parentElement ? Array.prototype.indexOf.call(n.parentElement.children, n) : 0;
n.style.setProperty('--d', (Math.min(idx, 6) * 0.07).toFixed(2) + 's');
io.observe(n);
});
}
function initMicro() {
var raf = 0, ev = null;
document.addEventListener('pointermove', function (e) {
if (e.pointerType === 'touch') return;
ev = e;
if (raf) return;
raf = requestAnimationFrame(function () {
raf = 0;
var c = ev.target.closest && ev.target.closest('.card,.product-card,.feature');
if (!c) return;
var r = c.getBoundingClientRect();
c.style.setProperty('--mx', (ev.clientX - r.left) + 'px');
c.style.setProperty('--my', (ev.clientY - r.top) + 'px');
});
}, { passive: true });
if (REDUCED) return;
document.addEventListener('click', function (e) {
var b = e.target.closest('.btn');
if (!b) return;
var r = b.getBoundingClientRect(), size = Math.max(r.width, r.height);
var s = h('span', 'ripple');
s.style.width = s.style.height = size + 'px';
s.style.left = (e.clientX - r.left - size / 2) + 'px';
s.style.top = (e.clientY - r.top - size / 2) + 'px';
b.appendChild(s);
setTimeout(function () { s.remove(); }, 650);
});
var bg = $('.bg'), ticking = false;
if (!bg) return;
window.addEventListener('scroll', function () {
if (ticking) return;
ticking = true;
requestAnimationFrame(function () { bg.style.setProperty('--py', (window.scrollY * 0.12).toFixed(1)); ticking = false; });
}, { passive: true });
}
var RANGES = { visitors: [100, 1499], orders: [50, 1499], services: [20, 1499], customers: [30, 1499] };
var STORE_KEY = 'ls-demo-stats-v1';
function rnd(min, max) { var a = new Uint32Array(1); crypto.getRandomValues(a); return min + (a[0] % (max - min + 1)); }
function validStats(o) {
if (!o || typeof o !== 'object') return false;
return Object.keys(RANGES).every(function (k) { return Number.isInteger(o[k]) && o[k] >= RANGES[k][0] && o[k] <= RANGES[k][1]; });
}
function demoStats() {
var saved = null;
try { saved = JSON.parse(localStorage.getItem(STORE_KEY)); } catch (e) { saved = null; }
if (validStats(saved)) return saved;
var fresh = {};
Object.keys(RANGES).forEach(function (k) { fresh[k] = rnd(RANGES[k][0], RANGES[k][1]); });
try { localStorage.setItem(STORE_KEY, JSON.stringify(fresh)); } catch (e) {  }
return fresh;
}
function countTo(node, target) {
var fmt = function (n) { return n.toLocaleString('en-US'); };
if (REDUCED) { node.textContent = fmt(target); return; }
var t0 = null, dur = 1400;
var step = function (t) {
if (t0 === null) t0 = t;
var p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3);
node.textContent = fmt(Math.round(target * e));
if (p < 1) requestAnimationFrame(step);
};
requestAnimationFrame(step);
}
function paintStats(values) {
var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
es.forEach(function (en) { if (en.isIntersecting) { countTo(en.target, Number(en.target.dataset.target)); io.unobserve(en.target); } });
}, { threshold: 0.4 }) : null;
$$('[data-stat]').forEach(function (card) {
var key = card.getAttribute('data-stat'), v = $('.stat__value', card);
if (!v || !(key in values)) return;
v.dataset.target = String(values[key]);
v.textContent = '0';
if (io) io.observe(v); else countTo(v, values[key]);
});
}
function initStats() {
var sec = document.getElementById('stats');
if (!sec) return;
var cfg = CFG.stats || {};
if (cfg.enabled === false) { sec.remove(); return; }
if (cfg.source === 'api' && typeof cfg.endpoint === 'string' && cfg.endpoint.charAt(0) === '/' && cfg.endpoint.charAt(1) !== '/') {
var note = $('[data-stats-note]', sec); if (note) note.hidden = true;
fetch(cfg.endpoint, { credentials: 'omit', headers: { Accept: 'application/json' } })
.then(function (r) { if (!r.ok) throw 0; return r.json(); })
.then(function (d) {
var out = {};
Object.keys(RANGES).forEach(function (k) { out[k] = Math.max(0, Math.floor(Number(d && d[k]) || 0)); });
paintStats(out);
})
.catch(function () { sec.remove(); });
return;
}
paintStats(demoStats());
}
function initReviews() {
var sec = document.getElementById('reviews'), host = sec && $('[data-reviews]', sec);
var list = Array.isArray(CFG.reviews) ? CFG.reviews : [];
if (!sec || !host || !list.length) return;
list.slice(0, 12).forEach(function (r) {
if (!r || typeof r.text !== 'string' || typeof r.name !== 'string') return;
var rating = Math.max(1, Math.min(5, Math.round(Number(r.rating) || 5)));
var card = h('figure', 'review m0');
var stars = h('div', 'review__stars');
stars.setAttribute('role', 'img'); stars.setAttribute('aria-label', 'التقييم ' + rating + ' من 5');
for (var i = 0; i < rating; i++) stars.appendChild(icon('star'));
card.appendChild(stars);
card.appendChild(h('blockquote', 'review__text m0', r.text.slice(0, 400)));
card.appendChild(h('figcaption', 'review__who', r.name.slice(0, 60)));
host.appendChild(card);
});
if (host.children.length) sec.hidden = false;
}
document.addEventListener('DOMContentLoaded', function () {
[initTheme, initNavigation, markActiveLink, initWhatsApp, renderProducts, renderDetails, initFaq, initYear, initReviews, initStats, initMicro, initReveal].forEach(safe);
});
})();
