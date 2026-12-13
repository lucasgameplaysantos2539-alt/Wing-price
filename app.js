/* WIG PRICE v2 — lógica do aplicativo (sem dependências) */
'use strict';

const APP_VERSION = '2.1.0';
const KEY = 'wigprice_v2';
const OLD_KEY = 'wigprice_v1';
const STATUSES = ['Orçamento', 'Aguardando aprovação', 'Em produção', 'Concluído', 'Entregue', 'Cancelado'];
const STATUS_CLASS = { 'Orçamento': 's-quote', 'Aguardando aprovação': 's-wait', 'Em produção': 's-prod', 'Concluído': 's-done', 'Entregue': 's-deliv', 'Cancelado': 's-cancel' };
const STOCK_STATUSES = ['Em produção', 'Concluído', 'Entregue']; // só aqui o material sai do estoque
const DONE_STATUSES = ['Concluído', 'Entregue'];
const ACTIVE_STATUSES = ['Orçamento', 'Aguardando aprovação', 'Em produção'];
const BILLABLE_STATUSES = ['Em produção', 'Concluído', 'Entregue']; // entram no "a receber"
const PHOTO_KINDS = { ref: 'Referência', antes: 'Antes', depois: 'Depois' };
const isNative = !!(window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform());
const Plugins = (window.Capacitor && window.Capacitor.Plugins) || {};

/* ---------------------------------------------------------------- ícones */
const ICONS = {
  home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  scissors: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4 8.12 15.88M14.47 14.48 20 20M8.12 8.12 12 12"/>',
  users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  box: '<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><path d="M3.27 6.96 12 12.01l8.73-5.05M12 22.08V12"/>',
  sliders: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  play: '<path d="M7 4.5v15l12-7.5z" fill="currentColor"/>',
  pause: '<path d="M8 5v14M16 5v14" stroke-width="3"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  edit: '<path d="M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  trash: '<path d="M3 6h18M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>',
  message: '<path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8z"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/>',
  printer: '<path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
  camera: '<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>',
  alert: '<path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0zM12 9v4M12 17h.01"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  columns: '<rect x="3" y="3" width="7" height="18" rx="1.5"/><rect x="14" y="3" width="7" height="12" rx="1.5"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
  file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/>',
  cart: '<circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
  arrow: '<path d="M5 12h14M12 5l7 7-7 7"/>',
  // v2.1
  chart: '<path d="M3 3v18h18"/><path d="M8 17v-5M13 17V8M18 17v-9"/>',
  wallet: '<path d="M20 7H5a2 2 0 0 1 0-4h13v4"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1V8a1 1 0 0 0-1-1"/><path d="M17 14h.01"/>',
  sparkle: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 3v4M17 5h4M5 17v4M3 19h4"/>',
  copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0"/>',
  send: '<path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/>'
};
const ic = (name, cls = '') => `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ''}</svg>`;
function hydrateIcons(root = document) {
  root.querySelectorAll('i[data-icon]').forEach(i => { i.outerHTML = ic(i.dataset.icon); });
}

/* ---------------------------------------------------------------- utilidades */
const el = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = id => { const v = parseFloat(String(el(id).value).replace(',', '.')); return Number.isFinite(v) ? v : 0; };
const optNum = id => { const raw = String(el(id).value).trim(); if (raw === '') return null; const v = parseFloat(raw.replace(',', '.')); return Number.isFinite(v) ? v : null; };
const money = n => (Number(n) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const fmtNum = n => (Math.round((Number(n) || 0) * 1000) / 1000).toLocaleString('pt-BR');
const round2 = n => Math.round((Number(n) || 0) * 100) / 100;
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));
const norm = s => String(s || '').trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const nowISO = () => new Date().toISOString();
const initials = s => (String(s || '?').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('') || '?').toUpperCase();

function parseDay(s) { if (!s) return null; const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); }
function today0() { const d = new Date(); d.setHours(0, 0, 0, 0); return d; }
function daysUntil(s) { const d = parseDay(s); return d ? Math.round((d - today0()) / 86400000) : null; }
function fmtDate(s) { const d = parseDay(s); return d ? d.toLocaleDateString('pt-BR') : ''; }
function fmtHours(h) {
  h = Number(h) || 0; const tot = Math.round(h * 60); const hh = Math.floor(tot / 60), mm = tot % 60;
  return hh && mm ? `${hh}h ${mm}min` : hh ? `${hh}h` : `${mm}min`;
}
function fmtClock(ms) {
  const s = Math.max(0, Math.floor(ms / 1000)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), ss = s % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
}
function isThisMonth(iso) { if (!iso) return false; const d = new Date(iso), n = new Date(); return d.getFullYear() === n.getFullYear() && d.getMonth() === n.getMonth(); }
function phoneDigits(p) {
  let d = String(p || '').replace(/\D/g, '');
  if (!d) return '';
  if (d.length === 10 || d.length === 11) d = '55' + d;
  return d;
}

let toastTimer;
function toast(t) {
  const x = el('toast'); x.textContent = t; x.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => x.classList.remove('show'), 2600);
}

/* ---------------------------------------------------------------- dados */
function defaultSettings() {
  return {
    hourly: 20, margin: 25, overhead: 0, goal: 1000, round: 5, depositPct: 50,
    brand: '', brandColor: '#7651a8', logo: '', phone: '', pix: '',
    terms: '50% de sinal para iniciar e o restante na entrega.', validityDays: 7,
    payMethods: [{ name: 'Pix', fee: 0 }, { name: 'Dinheiro', fee: 0 }, { name: 'Cartão de débito', fee: 2 }, { name: 'Cartão de crédito', fee: 5 }],
    defaultPay: 'Pix', theme: 'auto', desiredIncome: 2000, fixedCosts: 0, hoursMonth: 80,
    lastBackup: null, nextQuote: 1,
    // v2.1
    instagram: '', msgTemplates: null, notifyOn: false, notifyHour: 9, seenVersion: ''
  };
}

/** Converte qualquer versão anterior (v1 ou backups) para o formato v2. */
function migrate(x) {
  const d = { version: 2, materials: [], jobs: [], clients: [], templates: [], settings: defaultSettings() };
  if (!x || typeof x !== 'object') return d;
  const legacy = x.version !== 2;
  const s = x.settings || {};
  Object.keys(d.settings).forEach(k => { if (s[k] !== undefined && s[k] !== null) d.settings[k] = s[k]; });
  if (!Array.isArray(d.settings.payMethods) || !d.settings.payMethods.length) d.settings.payMethods = defaultSettings().payMethods;
  let legacyPay = null;
  if (legacy && Number(s.fee) > 0) {
    legacyPay = `Taxa anterior (${s.fee}%)`;
    d.settings.payMethods.unshift({ name: legacyPay, fee: Number(s.fee) });
    d.settings.defaultPay = legacyPay;
  }
  if (!d.settings.payMethods.some(p => p.name === d.settings.defaultPay)) d.settings.defaultPay = d.settings.payMethods[0].name;

  d.materials = (Array.isArray(x.materials) ? x.materials : []).map(m => ({
    id: m.id || uid(), name: String(m.name || 'Material'), category: m.category || 'Outros',
    price: Number(m.price) || 0, qty: Number(m.qty) || 0, unit: m.unit || 'un',
    stock: Number(m.stock) || 0, minStock: Number(m.minStock) || 0,
    unitCost: m.unitCost != null ? Number(m.unitCost) || 0 : (Number(m.qty) > 0 ? Number(m.price) / Number(m.qty) : 0)
  }));

  // v2.1: modelos de serviço
  d.templates = (Array.isArray(x.templates) ? x.templates : []).filter(t => t && t.name).map(t => ({
    id: t.id || uid(), name: String(t.name), type: t.type || '', difficulty: t.difficulty || 'Médio',
    hours: Number(t.hours) || 0, extra: Number(t.extra) || 0, margin: Number(t.margin) || 0, notes: t.notes || '',
    uses: Array.isArray(t.uses) ? t.uses : [], created: t.created || nowISO()
  }));

  d.clients = (Array.isArray(x.clients) ? x.clients : []).map(c => ({
    id: c.id || uid(), name: String(c.name || ''), phone: c.phone || '', instagram: c.instagram || '', notes: c.notes || '', created: c.created || nowISO()
  })).filter(c => c.name);

  d.jobs = (Array.isArray(x.jobs) ? x.jobs : []).map(j => {
    const job = {
      id: j.id || uid(), name: String(j.name || 'Trabalho'), client: j.client || '', clientId: j.clientId || null,
      type: j.type || '', difficulty: j.difficulty || 'Médio', status: STATUSES.includes(j.status) ? j.status : 'Orçamento',
      due: j.due || '', hours: Number(j.hours) || 0, hourly: Number(j.hourly) || 0, extra: Number(j.extra) || 0,
      margin: Number(j.margin) || 0, fee: Number(j.fee) || 0, payMethod: j.payMethod || '',
      notes: j.notes || '', uses: Array.isArray(j.uses) ? j.uses : [],
      finalPrice: j.finalPrice != null && j.finalPrice !== '' ? Number(j.finalPrice) : null,
      paid: Number(j.paid) || 0, timerStart: j.timerStart || null, photos: Array.isArray(j.photos) ? j.photos : [],
      stockApplied: !!j.stockApplied, completedAt: j.completedAt || null, quoteNo: j.quoteNo || null,
      created: j.created || nowISO(), updated: j.updated || j.created || nowISO()
    };
    if (legacy) {
      job.stockApplied = true; // na v1 o estoque era descontado ao criar o trabalho
      job.payMethod = job.fee > 0 && legacyPay ? legacyPay : d.settings.defaultPay;
      if (DONE_STATUSES.includes(job.status)) { job.completedAt = job.updated; job.paid = Number(j.price) || 0; }
    }
    if (!job.payMethod) job.payMethod = d.settings.defaultPay;
    // liga ao cadastro de clientes
    if (job.client && !d.clients.some(c => c.id === job.clientId)) {
      let c = d.clients.find(c => norm(c.name) === norm(job.client));
      if (!c) { c = { id: uid(), name: job.client.trim(), phone: '', instagram: '', notes: '', created: job.created }; d.clients.push(c); }
      job.clientId = c.id;
    }
    computeJob(job, d.settings);
    if (j.price != null && Number(j.price) > 0) job.price = Number(j.price); // mantém o preço salvo
    return job;
  });
  return d;
}

function load() {
  try {
    const v2 = localStorage.getItem(KEY);
    if (v2) return migrate(JSON.parse(v2));
    const v1 = localStorage.getItem(OLD_KEY);
    if (v1) { const m = migrate(JSON.parse(v1)); localStorage.setItem(KEY, JSON.stringify(m)); return m; } // v1 fica guardado como segurança
  } catch (e) { console.error(e); }
  return migrate(null);
}

let db = load();
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(db)); }
  catch (e) { toast('Não foi possível salvar: armazenamento cheio.'); console.error(e); }
}
function persist() { save(); render(); }

/* ---------------------------------------------------------------- cálculos */
const unitCost = m => Number(m.unitCost) || (m.qty > 0 ? m.price / m.qty : 0);
const feeOf = name => { const p = db.settings.payMethods.find(p => p.name === name); return p ? Number(p.fee) || 0 : 0; };
function roundUp(v, step) { step = Number(step) || 0; return step > 0 ? Math.ceil(v / step - 1e-9) * step : round2(v); }

function pricing({ materials, labor, extra, margin, fee }, settings = db.settings) {
  const cost = materials + labor + extra;
  const f = Math.min(Math.max(fee, 0), 99) / 100, m = Math.min(Math.max(margin, 0), 99) / 100;
  const raw = cost / (1 - m) / (1 - f);
  const price = cost > 0 ? roundUp(raw, settings.round) : 0;
  return { cost, price, profit: price * (1 - f) - cost };
}
function computeJob(j, settings = db.settings) {
  j.materials = j.uses.reduce((s, u) => s + (Number(u.qty) || 0) * (Number(u.unitCost) || 0), 0);
  j.labor = (Number(j.hours) || 0) * (Number(j.hourly) || 0);
  const p = pricing({ materials: j.materials, labor: j.labor, extra: Number(j.extra) || 0, margin: j.margin, fee: j.fee }, settings);
  j.cost = p.cost; j.price = p.price;
  return j;
}
const valueOf = j => (j.finalPrice != null ? Number(j.finalPrice) : Number(j.price)) || 0;
const profitOf = j => valueOf(j) * (1 - (Number(j.fee) || 0) / 100) - (Number(j.cost) || 0);
const dueOf = j => Math.max(0, round2(valueOf(j) - (Number(j.paid) || 0)));
const clientOf = j => db.clients.find(c => c.id === j.clientId) || null;
const clientName = j => clientOf(j)?.name || j.client || '';

function applyStock(job, sign) {
  job.uses.forEach(u => { const m = db.materials.find(x => x.id === u.materialId); if (m) m.stock = (Number(m.stock) || 0) + sign * (Number(u.qty) || 0); });
}
// garante precisão razoável com quantidades decimais
function fixStock() { db.materials.forEach(m => { m.stock = Math.round(m.stock * 1000) / 1000; }); }

/** Muda o status e cuida do estoque e da data de conclusão. */
function transition(job, prev, status) {
  if (prev && prev.stockApplied) applyStock(prev, +1);
  job.status = status;
  job.stockApplied = STOCK_STATUSES.includes(status);
  if (job.stockApplied) applyStock(job, -1);
  fixStock();
  if (DONE_STATUSES.includes(status)) { if (!job.completedAt) job.completedAt = nowISO(); }
  else job.completedAt = null;
}

function upsertClient(name, phone) {
  name = String(name || '').trim(); if (!name) return null;
  let c = db.clients.find(c => norm(c.name) === norm(name));
  if (!c) { c = { id: uid(), name, phone: phone || '', instagram: '', notes: '', created: nowISO() }; db.clients.push(c); }
  else if (phone) c.phone = phone;
  return c;
}

/* ---------------------------------------------------------------- fotos (IndexedDB) */
const photoDB = {
  _db: null,
  open() {
    if (this._db) return Promise.resolve(this._db);
    return new Promise((res, rej) => {
      const r = indexedDB.open('wigprice', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('photos', { keyPath: 'id' });
      r.onsuccess = () => res(this._db = r.result);
      r.onerror = () => rej(r.error);
    });
  },
  async run(mode, fn) {
    const d = await this.open();
    return new Promise((res, rej) => {
      const tx = d.transaction('photos', mode), st = tx.objectStore('photos'); const req = fn(st);
      tx.oncomplete = () => res(req && req.result); tx.onerror = () => rej(tx.error);
    });
  },
  put(p) { return this.run('readwrite', s => s.put(p)); },
  get(id) { return this.run('readonly', s => s.get(id)); },
  del(id) { return this.run('readwrite', s => s.delete(id)); },
  all() { return this.run('readonly', s => s.getAll()); },
  clear() { return this.run('readwrite', s => s.clear()); }
};
function compressImage(file, max = 1280, quality = 0.82, type = 'image/jpeg') {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      const ctx = c.getContext('2d'); if (type === 'image/jpeg') { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height); }
      ctx.drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); res(c.toDataURL(type, quality));
    };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('Imagem inválida')); };
    img.src = url;
  });
}

/* ---------------------------------------------------------------- arquivos e compartilhamento */
function blobToBase64(blob) {
  return new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1]); r.onerror = () => rej(r.error); r.readAsDataURL(blob); });
}
async function shareFile(blob, filename, title) {
  if (isNative && Plugins.Filesystem && Plugins.Share) {
    try {
      const data = await blobToBase64(blob);
      const r = await Plugins.Filesystem.writeFile({ path: filename, data, directory: 'CACHE' });
      await Plugins.Share.share({ title, dialogTitle: title, files: [r.uri] });
      return true;
    } catch (e) { if (/cancel/i.test(String(e && e.message))) return false; console.error(e); toast('Não foi possível compartilhar o arquivo.'); return false; }
  }
  try {
    const file = new File([blob], filename, { type: blob.type });
    if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title }); return true; }
  } catch (e) { if (e && e.name === 'AbortError') return false; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  return true;
}
function openExternal(url) { if (isNative) window.location.href = url; else window.open(url, '_blank', 'noopener'); }
function whatsapp(phone, text) {
  const p = phoneDigits(phone);
  openExternal(`https://wa.me/${p}${text ? '?text=' + encodeURIComponent(text) : ''}`);
}

/* ---------------------------------------------------------------- navegação */
let page = 'dashboard';
function showPage(p) {
  page = p; document.body.dataset.page = p;
  document.querySelectorAll('.page').forEach(x => x.classList.toggle('active', x.id === 'page-' + p));
  document.querySelectorAll('#nav button').forEach(x => x.classList.toggle('active', x.dataset.page === p));
  window.scrollTo({ top: 0 });
}
function openModal(id) { const d = el(id); if (!d.open) d.showModal(); }
function closeModal(id) { const d = el(id); if (d.open) d.close(); }

/* ---------------------------------------------------------------- tema e marca */
function applyBrand() {
  const s = db.settings, root = document.documentElement;
  root.style.setProperty('--brand', s.brandColor || '#7651a8');
  if (s.theme === 'light' || s.theme === 'dark') root.dataset.theme = s.theme; else delete root.dataset.theme;
  document.querySelector('meta[name=theme-color]').setAttribute('content', s.brandColor || '#7651a8');
  el('brandName').textContent = s.brand || 'WIG PRICE';
  el('brandLogo').innerHTML = s.logo ? `<img src="${s.logo}" alt="">` : esc(initials(s.brand || 'W').slice(0, 1));
  el('logoPrev').innerHTML = s.logo ? `<img src="${s.logo}" alt="Logo">` : 'Logo';
}

/* ---------------------------------------------------------------- etiquetas */
const statusPill = s => `<span class="pill ${STATUS_CLASS[s] || ''}">${esc(s)}</span>`;
function duePill(j) {
  if (!j.due || !ACTIVE_STATUSES.includes(j.status)) return '';
  const n = daysUntil(j.due);
  if (n < 0) return `<span class="pill d-late">Atrasado ${-n}d</span>`;
  if (n === 0) return `<span class="pill d-today">Entrega hoje</span>`;
  if (n === 1) return `<span class="pill d-soon">Amanhã</span>`;
  if (n <= 7) return `<span class="pill d-soon">Em ${n} dias</span>`;
  return `<span class="pill d-ok plain">${ic('calendar')} ${fmtDate(j.due)}</span>`.replace('class="i ', 'style="width:13px;height:13px" class="i ');
}
function payPill(j) {
  if (!BILLABLE_STATUSES.includes(j.status) || valueOf(j) <= 0) return '';
  const due = dueOf(j);
  return due <= 0.009 ? `<span class="pill p-ok">Pago</span>` : `<span class="pill p-due">Falta ${money(due)}</span>`;
}
const timerPill = j => j.timerStart ? `<span class="pill t-run" data-timer="${j.id}">${fmtClock(Date.now() - j.timerStart)}</span>` : '';

/* ---------------------------------------------------------------- render geral */
function render() {
  renderDashboard(); renderJobs(); renderClients(); renderMaterials(); renderSettings();
  fillDatalists();
  if (el('detailModal').open && currentDetail) renderDetail(currentDetail);
  if (typeof onRenderExtras === 'function') onRenderExtras(); // v2.1 (novidades.js)
}

function renderDashboard() {
  const n = new Date();
  const h = n.getHours();
  el('hello').textContent = (h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite') + (db.settings.brand ? '!' : '! 👋');
  el('monthLabel').textContent = 'Resumo de ' + n.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });

  const monthDone = db.jobs.filter(j => DONE_STATUSES.includes(j.status) && isThisMonth(j.completedAt));
  const revenue = monthDone.reduce((s, j) => s + valueOf(j), 0);
  const profit = monthDone.reduce((s, j) => s + profitOf(j), 0);
  const mats = monthDone.reduce((s, j) => s + (j.materials || 0), 0);
  const billable = db.jobs.filter(j => BILLABLE_STATUSES.includes(j.status));
  const receivable = billable.reduce((s, j) => s + dueOf(j), 0);
  const recvCount = billable.filter(j => dueOf(j) > 0.009).length;
  const active = db.jobs.filter(j => ACTIVE_STATUSES.includes(j.status));
  el('mRevenue').textContent = money(revenue);
  el('mRevenueSub').textContent = monthDone.length ? `${monthDone.length} trabalho${monthDone.length > 1 ? 's' : ''} concluído${monthDone.length > 1 ? 's' : ''}` : 'Nenhum concluído ainda';
  el('mProfit').textContent = money(profit);
  el('mProfit').className = profit < 0 ? 'negative' : '';
  el('mReceivable').textContent = money(receivable);
  el('mReceivableSub').textContent = recvCount ? `${recvCount} cliente${recvCount > 1 ? 's' : ''} com saldo` : 'Tudo recebido';
  el('mActive').textContent = active.length;
  const prod = active.filter(j => j.status === 'Em produção').length;
  el('mActiveSub').textContent = `${prod} em produção · ${active.length - prod} em orçamento`;

  const goal = Number(db.settings.goal) || 0, pct = goal ? Math.min(100, revenue / goal * 100) : 0;
  el('goalValue').textContent = money(revenue);
  el('goalPct').textContent = goal ? Math.round(revenue / goal * 100) + '%' : '—';
  el('goalBar').style.width = pct + '%';
  el('goalText').textContent = goal ? (revenue >= goal ? `Meta de ${money(goal)} alcançada! 🎉` : `Faltam ${money(goal - revenue)} para a meta de ${money(goal)}.`) : 'Defina uma meta em Ajustes.';
  el('goalMats').textContent = mats ? `Materiais usados nos trabalhos do mês: ${money(mats)}` : '';

  // alertas
  const alerts = [];
  db.jobs.filter(j => j.timerStart).forEach(j => alerts.push(`<div class="alert timer">${ic('clock')}<div class="grow"><b>Cronômetro ligado</b> · ${esc(j.name)} <span data-timer="${j.id}" style="font-variant-numeric:tabular-nums">${fmtClock(Date.now() - j.timerStart)}</span></div><button class="btn primary sm" data-act="timer" data-id="${j.id}">${ic('pause')}Pausar</button></div>`));
  const late = active.filter(j => j.due && daysUntil(j.due) < 0);
  if (late.length) alerts.push(`<div class="alert bad">${ic('alert')}<div class="grow"><b>${late.length} trabalho${late.length > 1 ? 's' : ''} atrasado${late.length > 1 ? 's' : ''}</b> · ${late.slice(0, 3).map(j => esc(j.name)).join(', ')}</div><button class="btn ghost sm" data-act="go" data-id="jobs">Ver</button></div>`);
  const low = db.materials.filter(isLow);
  if (low.length) alerts.push(`<div class="alert warn">${ic('box')}<div class="grow"><b>Estoque baixo:</b> ${low.slice(0, 4).map(m => esc(m.name)).join(', ')}${low.length > 4 ? '…' : ''}</div><button class="btn ghost sm" data-act="go" data-id="materials">Ver</button></div>`);
  const hasData = db.jobs.length || db.materials.length;
  const days = db.settings.lastBackup ? Math.floor((Date.now() - new Date(db.settings.lastBackup)) / 86400000) : null;
  if (hasData && (days === null || days >= 7)) alerts.push(`<div class="alert warn">${ic('shield')}<div class="grow"><b>${days === null ? 'Você ainda não fez backup.' : `Último backup há ${days} dias.`}</b> Guarde uma cópia para não perder seus dados.</div><button class="btn primary sm" data-act="export">Fazer backup</button></div>`);
  el('alerts').innerHTML = alerts.join('');

  // próximas entregas
  const up = active.slice().sort(byDue).slice(0, 6);
  el('upcoming').innerHTML = up.length ? up.map(j => `<div class="mrow" data-act="open-job" data-id="${j.id}"><div class="grow"><b>${esc(j.name)}</b><span class="muted small">${esc(clientName(j) || 'Sem cliente')} · ${esc(j.status)}</span></div><div class="row" style="flex:none">${duePill(j) || '<span class="muted small">Sem prazo</span>'}</div></div>`).join('')
    : `<div class="empty"><b>Nada pendente</b>Os trabalhos ativos aparecem aqui, por ordem de prazo.</div>`;

  // recentes
  const rec = db.jobs.slice().sort((a, b) => String(b.updated).localeCompare(String(a.updated))).slice(0, 5);
  el('recent').innerHTML = rec.length ? rec.map(j => `<div class="mrow" data-act="open-job" data-id="${j.id}"><div class="grow"><b>${esc(j.name)}</b><span class="muted small">${esc(clientName(j) || 'Sem cliente')}</span></div><div class="row" style="flex:none">${statusPill(j.status)}<b>${money(valueOf(j))}</b></div></div>`).join('')
    : `<div class="empty"><b>Comece cadastrando seus materiais</b>Depois crie o primeiro trabalho com o botão +.</div>`;
}
function byDue(a, b) {
  if (a.due && b.due) return a.due.localeCompare(b.due);
  if (a.due) return -1; if (b.due) return 1;
  return String(b.updated).localeCompare(String(a.updated));
}
const isLow = m => (Number(m.stock) || 0) < 0 || (Number(m.minStock) > 0 && Number(m.stock) <= Number(m.minStock));

/* ---------------------------------------------------------------- trabalhos */
let jobFilter = 'active';
let jobView = localStorage.getItem('wigprice_view') || 'list';
const FILTERS = [['active', 'Ativos'], ['all', 'Todos'], ...STATUSES.map(s => [s, s])];

function filteredJobs(ignoreStatus = false) {
  const q = norm(el('jobSearch').value);
  return db.jobs.filter(j => {
    if (q && !norm([j.name, clientName(j), j.type, j.notes].join(' ')).includes(q)) return false;
    if (ignoreStatus || jobFilter === 'all') return true;
    if (jobFilter === 'active') return ACTIVE_STATUSES.includes(j.status);
    return j.status === jobFilter;
  });
}
function sortJobs(list) {
  return list.slice().sort((a, b) => {
    const aa = ACTIVE_STATUSES.includes(a.status), ba = ACTIVE_STATUSES.includes(b.status);
    if (aa !== ba) return aa ? -1 : 1;
    if (aa) return byDue(a, b);
    return String(b.updated).localeCompare(String(a.updated));
  });
}
function renderJobs() {
  document.querySelectorAll('#viewToggle button').forEach(b => b.classList.toggle('active', b.dataset.view === jobView));
  const base = filteredJobs(true);
  const count = k => k === 'all' ? base.length : k === 'active' ? base.filter(j => ACTIVE_STATUSES.includes(j.status)).length : base.filter(j => j.status === k).length;
  el('jobFilters').classList.toggle('hidden', jobView === 'board');
  el('jobFilters').innerHTML = FILTERS.map(([k, label]) => `<button class="chip ${jobFilter === k ? 'active' : ''}" data-act="filter" data-id="${esc(k)}">${esc(label)}<span class="n">${count(k)}</span></button>`).join('');
  el('jobsCount').textContent = db.jobs.length ? `${db.jobs.length} no total · ${db.jobs.filter(j => ACTIVE_STATUSES.includes(j.status)).length} ativos` : 'Cada wig com seus custos, prazo e pagamento.';

  if (!db.jobs.length) {
    el('jobsList').innerHTML = `<div class="card empty"><b>Nenhum trabalho ainda</b>Toque em + para criar o primeiro orçamento.</div>`; return;
  }
  if (jobView === 'board') {
    const cols = STATUSES.map(s => {
      const items = sortJobs(base.filter(j => j.status === s));
      return `<div class="col" data-status="${esc(s)}"><div class="col-head">${statusPill(s)}<span class="n">${items.length}</span></div>${items.map(kanbanCard).join('') || '<div class="muted small" style="padding:8px">Vazio</div>'}</div>`;
    }).join('');
    el('jobsList').innerHTML = `<div class="board">${cols}</div>`;
    return;
  }
  const list = sortJobs(filteredJobs());
  el('jobsList').innerHTML = list.length ? `<div class="list">${list.map(jobItem).join('')}</div>` : `<div class="card empty"><b>Nada encontrado</b>Tente outro filtro ou busca.</div>`;
}
function jobItem(j) {
  return `<button class="item" data-act="open-job" data-id="${j.id}">
    <div class="avatar">${esc(initials(j.name))}</div>
    <div class="grow"><div class="title">${esc(j.name)}</div><div class="sub">${esc(clientName(j) || 'Sem cliente')}${j.type ? ' · ' + esc(j.type) : ''}</div>
      <div class="meta">${statusPill(j.status)}${duePill(j)}${payPill(j)}${timerPill(j)}</div></div>
    <div class="end"><b>${money(valueOf(j))}</b><span class="muted small">${fmtHours(j.hours)}</span></div></button>`;
}
function kanbanCard(j) {
  const i = STATUSES.indexOf(j.status), next = STATUSES[i + 1];
  const adv = next && j.status !== 'Entregue' ? `<button class="adv" data-act="advance" data-id="${j.id}" title="Mover para ${esc(next)}">${esc(next)} →</button>` : '';
  return `<div class="kcard" draggable="true" data-act="open-job" data-id="${j.id}">
    <div class="title">${esc(j.name)}</div><div class="sub">${esc(clientName(j) || 'Sem cliente')}</div>
    <div class="meta row" style="margin-top:6px;gap:5px">${duePill(j)}${payPill(j)}${timerPill(j)}</div>
    <div class="foot"><b>${money(valueOf(j))}</b>${adv}</div></div>`;
}
function setStatus(id, status) {
  const j = db.jobs.find(x => x.id === id); if (!j || j.status === status) return;
  const prev = { ...j, uses: j.uses.map(u => ({ ...u })) };
  transition(j, prev, status); j.updated = nowISO(); persist();
  toast(`Movido para “${status}”`);
}

/* ---------- editar trabalho ---------- */
let draftUses = [];
function fillPaySelect(sel, value) {
  const opts = db.settings.payMethods.map(p => `<option value="${esc(p.name)}">${esc(p.name)}${p.fee ? ` (${fmtNum(p.fee)}%)` : ''}</option>`);
  if (value && !db.settings.payMethods.some(p => p.name === value)) opts.unshift(`<option value="${esc(value)}">${esc(value)}</option>`);
  sel.innerHTML = opts.join(''); sel.value = value || db.settings.defaultPay;
}
function openJob(j = null) {
  draftUses = j ? j.uses.map(u => ({ ...u })) : [];
  const s = db.settings;
  el('jobTitle').textContent = j ? 'Editar trabalho' : 'Novo trabalho';
  el('jobId').value = j?.id || '';
  el('jobName').value = j?.name || '';
  el('jobType').value = j?.type || '';
  el('jobClient').value = j ? clientName(j) : '';
  el('jobPhone').value = j ? (clientOf(j)?.phone || '') : '';
  el('jobStatus').innerHTML = STATUSES.map(x => `<option>${esc(x)}</option>`).join('');
  el('jobStatus').value = j?.status || 'Orçamento';
  el('jobDue').value = j?.due || '';
  el('jobDifficulty').value = j?.difficulty || 'Médio';
  fillPaySelect(el('jobPay'), j?.payMethod);
  el('jobNotes').value = j?.notes || '';
  el('jobHours').value = j ? j.hours : 0;
  el('jobHourly').value = j ? j.hourly : s.hourly;
  el('jobExtra').value = j ? j.extra : s.overhead;
  el('jobMargin').value = j ? j.margin : s.margin;
  el('jobFinal').value = j?.finalPrice ?? '';
  el('jobPaid').value = j?.paid || '';
  el('jobTimerHint').textContent = j?.timerStart ? '⏱ O cronômetro deste trabalho está ligado: as horas serão somadas quando você pausar.' : 'Dica: use o cronômetro na tela do trabalho para contar as horas sozinho.';
  el('useQty').value = '';
  fillMaterialSelect(); renderDraft(); calculateJob();
  closeModal('detailModal');
  openModal('jobModal');
  if (!j) setTimeout(() => el('jobName').focus(), 50);
}
function fillMaterialSelect() {
  el('useMaterial').innerHTML = db.materials.length
    ? '<option value="">Selecione um material</option>' + db.materials.slice().sort((a, b) => a.name.localeCompare(b.name)).map(m => `<option value="${m.id}">${esc(m.name)} — ${money(unitCost(m))}/${esc(m.unit)}</option>`).join('')
    : '<option value="">Cadastre materiais em Estoque</option>';
}
function useHint() {
  const m = db.materials.find(x => x.id === el('useMaterial').value);
  el('useHint').textContent = m ? `Em estoque: ${fmtNum(m.stock)} ${m.unit} · custo ${money(unitCost(m))} por ${m.unit}` : '';
}
function addMaterialUse() {
  const id = el('useMaterial').value, qty = num('useQty'), m = db.materials.find(x => x.id === id);
  if (!m || qty <= 0) { toast('Escolha um material e informe a quantidade.'); return; }
  const existing = draftUses.find(u => u.materialId === id && Math.abs(u.unitCost - unitCost(m)) < 1e-9);
  if (existing) existing.qty = round2(existing.qty + qty); else draftUses.push({ materialId: id, name: m.name, qty, unit: m.unit, unitCost: unitCost(m) });
  el('useQty').value = ''; renderDraft(); calculateJob();
}
function renderDraft() {
  el('jobMaterials').innerHTML = draftUses.length
    ? draftUses.map((u, i) => `<div class="u"><div class="grow"><b>${esc(u.name)}</b><div class="muted small">${fmtNum(u.qty)} ${esc(u.unit)} × ${money(u.unitCost)}</div></div><b>${money(u.qty * u.unitCost)}</b><button class="icon-btn" data-act="remove-use" data-id="${i}" aria-label="Remover">×</button></div>`).join('')
    : '<div class="muted small" style="padding:6px 0">Nenhum material adicionado.</div>';
}
function draftJob() {
  return {
    uses: draftUses, hours: num('jobHours'), hourly: num('jobHourly'), extra: num('jobExtra'),
    margin: num('jobMargin'), fee: feeOf(el('jobPay').value), finalPrice: optNum('jobFinal'), paid: num('jobPaid')
  };
}
function calculateJob() {
  const d = computeJob(draftJob());
  el('calcMaterials').textContent = money(d.materials);
  el('calcLabor').textContent = money(d.labor);
  el('calcExtra').textContent = money(d.extra);
  el('calcCost').textContent = money(d.cost);
  el('calcPrice').textContent = money(d.price);
  el('calcInfo').textContent = `Margem ${fmtNum(d.margin)}% + taxa ${fmtNum(d.fee)}% (${el('jobPay').value || '—'})${Number(db.settings.round) ? ` · arredondado de R$ ${db.settings.round} em R$ ${db.settings.round}` : ''}. Lucro previsto: ${money(profitOf(d))}.`;
  el('jobFinal').placeholder = money(d.price);
  const parts = [];
  if (d.finalPrice != null) {
    const p = profitOf(d);
    parts.push(p < 0 ? `⚠️ Atenção: com ${money(d.finalPrice)} você fica no prejuízo (${money(p)}).` : `Com ${money(d.finalPrice)} o lucro fica em ${money(p)}.`);
  }
  const value = valueOf(d), dep = value * (Number(db.settings.depositPct) || 0) / 100;
  if (value > 0) parts.push(`Sinal de ${fmtNum(db.settings.depositPct)}%: ${money(dep)} · falta receber ${money(dueOf(d))}.`);
  // aviso de estoque
  if (STOCK_STATUSES.includes(el('jobStatus').value)) {
    const short = draftUses.filter(u => { const m = db.materials.find(x => x.id === u.materialId); return m && u.qty > m.stock + (prevUseQty(u.materialId)); });
    if (short.length) parts.push(`⚠️ Estoque insuficiente: ${short.map(u => u.name).join(', ')}.`);
  }
  el('calcFinal').textContent = parts.join(' ');
  return d;
}
function prevUseQty(materialId) {
  const old = db.jobs.find(x => x.id === el('jobId').value);
  if (!old || !old.stockApplied) return 0;
  return old.uses.filter(u => u.materialId === materialId).reduce((s, u) => s + u.qty, 0);
}
function saveJob() {
  const name = el('jobName').value.trim();
  if (!name) { toast('Informe o personagem ou a wig.'); el('jobName').focus(); return; }
  const id = el('jobId').value, old = db.jobs.find(x => x.id === id);
  const prev = old ? { ...old, uses: old.uses.map(u => ({ ...u })) } : null;
  const client = upsertClient(el('jobClient').value, el('jobPhone').value.trim());
  const d = draftJob();
  const job = old || { id: uid(), photos: [], timerStart: null, stockApplied: false, completedAt: null, quoteNo: null, created: nowISO() };
  Object.assign(job, {
    name, type: el('jobType').value.trim(), clientId: client?.id || null, client: client?.name || '',
    difficulty: el('jobDifficulty').value, due: el('jobDue').value, payMethod: el('jobPay').value, notes: el('jobNotes').value.trim(),
    uses: draftUses.map(u => ({ ...u })), hours: d.hours, hourly: d.hourly, extra: d.extra, margin: d.margin, fee: d.fee,
    finalPrice: d.finalPrice, paid: d.paid, updated: nowISO()
  });
  computeJob(job);
  // estoque: devolve o que o trabalho tinha usado e desconta de novo só se o status pedir
  if (prev && prev.stockApplied) applyStock(prev, +1);
  job.stockApplied = false;
  transition(job, null, el('jobStatus').value);
  if (!old) db.jobs.unshift(job);
  persist(); closeModal('jobModal'); toast('Trabalho salvo!');
  openDetail(job.id);
}
function deleteJob(id) {
  const j = db.jobs.find(x => x.id === id); if (!j) return;
  if (!confirm(`Excluir “${j.name}”? ${j.stockApplied ? 'Os materiais voltam para o estoque.' : ''}`)) return;
  if (j.stockApplied) { applyStock(j, +1); fixStock(); }
  j.photos.forEach(p => photoDB.del(p.id).catch(() => { }));
  db.jobs = db.jobs.filter(x => x.id !== id);
  closeModal('detailModal'); persist(); toast('Trabalho excluído.');
}

/* ---------- cronômetro ---------- */
function stopTimer(j) {
  if (!j.timerStart) return 0;
  const h = (Date.now() - j.timerStart) / 3600000;
  j.hours = round2((Number(j.hours) || 0) + h); j.timerStart = null; computeJob(j); j.updated = nowISO();
  return h;
}
function toggleTimer(id) {
  const j = db.jobs.find(x => x.id === id); if (!j) return;
  if (j.timerStart) { const h = stopTimer(j); persist(); toast(`+${fmtHours(h)} somadas · total ${fmtHours(j.hours)}`); return; }
  db.jobs.forEach(o => { if (o.timerStart) stopTimer(o); });
  j.timerStart = Date.now(); j.updated = nowISO(); persist(); toast('Cronômetro iniciado ⏱');
}
setInterval(() => {
  document.querySelectorAll('[data-timer]').forEach(n => {
    const j = db.jobs.find(x => x.id === n.dataset.timer);
    if (j && j.timerStart) n.textContent = (n.dataset.base ? fmtClock((Number(n.dataset.base) * 3600000) + Date.now() - j.timerStart) : fmtClock(Date.now() - j.timerStart));
  });
}, 1000);

/* ---------- detalhe ---------- */
let currentDetail = null;
function openDetail(id) { currentDetail = id; renderDetail(id); openModal('detailModal'); }
function renderDetail(id) {
  const j = db.jobs.find(x => x.id === id); if (!j) { closeModal('detailModal'); return; }
  const c = clientOf(j), value = valueOf(j), due = dueOf(j), dep = value * (Number(db.settings.depositPct) || 0) / 100;
  el('detailTitle').textContent = j.name;
  const running = !!j.timerStart;
  const photos = j.photos.map(p => `<button class="photo" data-act="view-photo" data-id="${p.id}"><img data-photo="${p.id}" alt=""><span>${esc(PHOTO_KINDS[p.kind] || 'Foto')}</span></button>`).join('');
  el('detailBody').innerHTML = `
    <div class="row" style="margin-bottom:12px">${statusPill(j.status)}${duePill(j)}${payPill(j)}</div>
    <div class="field" style="margin-bottom:12px"><label for="detailStatus">Mudar status</label>
      <select id="detailStatus" class="input">${STATUSES.map(s => `<option ${s === j.status ? 'selected' : ''}>${esc(s)}</option>`).join('')}</select></div>
    <div class="kv">
      <div><span>Cliente</span><b>${esc(c?.name || j.client || '—')}</b></div>
      <div><span>Prazo</span><b>${j.due ? fmtDate(j.due) : 'A combinar'}</b></div>
      <div><span>Serviço</span><b>${esc(j.type || '—')}</b></div>
      <div><span>Dificuldade</span><b>${esc(j.difficulty)}</b></div>
    </div>
    ${c?.phone ? `<button class="btn wa sm" style="margin-top:10px" data-act="wa-client" data-id="${c.id}">${ic('message')}Conversar no WhatsApp</button>` : ''}
    ${typeof detailQuick === 'function' ? detailQuick(j) : ''}
    <div class="timer-box">
      <div><span class="muted small">Tempo trabalhado</span><div class="clock" ${running ? `data-timer="${j.id}" data-base="${j.hours}"` : ''}>${running ? fmtClock(j.hours * 3600000 + Date.now() - j.timerStart) : fmtHours(j.hours)}</div></div>
      <button class="btn ${running ? 'primary' : 'soft'}" data-act="timer" data-id="${j.id}">${ic(running ? 'pause' : 'play')}${running ? 'Pausar' : 'Iniciar'}</button>
    </div>
    <div class="pay-box">
      <div class="spread"><span class="muted">Valor ${j.finalPrice != null ? 'fechado' : 'sugerido'}</span><b style="font-size:20px">${money(value)}</b></div>
      <div class="spread small" style="margin-top:4px"><span class="muted">Recebido</span><b class="positive">${money(j.paid)}</b></div>
      <div class="spread small"><span class="muted">Falta receber</span><b class="${due > 0 ? 'negative' : ''}">${money(due)}</b></div>
      <div class="spread small"><span class="muted">Custo total · lucro</span><span>${money(j.cost)} · <b class="${profitOf(j) < 0 ? 'negative' : 'positive'}">${money(profitOf(j))}</b></span></div>
      ${due > 0.009 ? `<div class="row" style="margin-top:10px">
        ${j.paid < dep - 0.009 ? `<button class="btn soft sm" data-act="pay-deposit" data-id="${j.id}">${ic('check')}Recebi o sinal (${money(dep)})</button>` : ''}
        <button class="btn soft sm" data-act="pay-all" data-id="${j.id}">${ic('check')}Recebi tudo</button></div>` : ''}
    </div>
    ${j.notes ? `<h3 class="sub">Observações</h3><p style="white-space:pre-wrap">${esc(j.notes)}</p>` : ''}
    <h3 class="sub">Fotos</h3>
    <div class="row">
      ${Object.entries(PHOTO_KINDS).map(([k, l]) => `<label class="btn soft sm">${ic('camera')}${l}<input type="file" accept="image/*" multiple hidden data-photo-kind="${k}"></label>`).join('')}
    </div>
    ${photos ? `<div class="photos">${photos}</div>` : '<p class="hint">Guarde a referência do personagem e o antes/depois — vira portfólio.</p>'}
    <h3 class="sub">Materiais (${money(j.materials)})</h3>
    ${j.uses.length ? `<div class="uses">${j.uses.map(u => `<div class="u"><div class="grow">${esc(u.name)}<div class="muted small">${fmtNum(u.qty)} ${esc(u.unit)}</div></div><span>${money(u.qty * u.unitCost)}</span></div>`).join('')}</div>` : '<p class="hint">Nenhum material lançado.</p>'}
    <p class="hint">${j.stockApplied ? '✔ Materiais já descontados do estoque.' : 'Os materiais saem do estoque quando o trabalho entra em produção.'}</p>
    ${typeof detailExtras === 'function' ? detailExtras(j) : ''}`;
  el('detailDelete').dataset.id = el('detailEdit').dataset.id = el('detailQuote').dataset.id = j.id;
  el('detailStatus').onchange = e => setStatus(j.id, e.target.value);
  el('detailBody').querySelectorAll('img[data-photo]').forEach(async img => {
    try { const p = await photoDB.get(img.dataset.photo); if (p) img.src = p.data; } catch (e) { }
  });
}
function markPaid(id, kind) {
  const j = db.jobs.find(x => x.id === id); if (!j) return;
  const value = valueOf(j);
  j.paid = kind === 'all' ? round2(value) : round2(Math.max(j.paid, value * (Number(db.settings.depositPct) || 0) / 100));
  if (kind === 'deposit' && ['Orçamento', 'Aguardando aprovação'].includes(j.status)) {
    const prev = { ...j, uses: j.uses.map(u => ({ ...u })) }; transition(j, prev, 'Em produção');
  }
  j.updated = nowISO(); persist(); toast(kind === 'all' ? 'Pagamento completo registrado 💜' : 'Sinal registrado!');
}
async function addPhotos(kind, files) {
  const j = db.jobs.find(x => x.id === currentDetail); if (!j || !files.length) return;
  toast('Salvando foto…');
  for (const f of files) {
    try { const data = await compressImage(f); const id = uid(); await photoDB.put({ id, jobId: j.id, kind, data, created: nowISO() }); j.photos.push({ id, kind }); }
    catch (e) { console.error(e); toast('Não foi possível salvar uma das fotos.'); }
  }
  j.updated = nowISO(); persist(); toast('Foto salva!');
}
let currentPhoto = null;
async function viewPhoto(id) {
  const j = db.jobs.find(x => x.id === currentDetail); const meta = j?.photos.find(p => p.id === id);
  const p = await photoDB.get(id).catch(() => null);
  if (!p) { toast('Foto não encontrada.'); return; }
  currentPhoto = id; el('photoView').src = p.data; el('photoTitle').textContent = `${PHOTO_KINDS[meta?.kind] || 'Foto'} · ${j?.name || ''}`;
  openModal('photoModal');
}
async function deletePhoto() {
  const j = db.jobs.find(x => x.id === currentDetail); if (!j || !currentPhoto) return;
  if (!confirm('Excluir esta foto?')) return;
  await photoDB.del(currentPhoto).catch(() => { });
  j.photos = j.photos.filter(p => p.id !== currentPhoto); currentPhoto = null;
  closeModal('photoModal'); persist();
}

/* ---------- orçamento ---------- */
let currentQuote = null;
function ensureQuoteNo(j) {
  if (!j.quoteNo) { j.quoteNo = Number(db.settings.nextQuote) || 1; db.settings.nextQuote = j.quoteNo + 1; save(); }
  return String(j.quoteNo).padStart(4, '0');
}
function quoteData(j) {
  const s = db.settings, value = valueOf(j), dep = value * (Number(s.depositPct) || 0) / 100;
  const valid = new Date(); valid.setDate(valid.getDate() + (Number(s.validityDays) || 0));
  return {
    brand: s.brand || 'WIG PRICE', no: ensureQuoteNo(j), date: new Date().toLocaleDateString('pt-BR'),
    client: clientName(j) || 'Não informado', service: j.name, type: j.type || 'Estilização de wig',
    due: j.due ? fmtDate(j.due) : 'A combinar', notes: j.notes || 'Serviço de estilização e finalização de wig para cosplay.',
    value, dep, depPct: Number(s.depositPct) || 0, terms: s.terms || 'A combinar.', pix: s.pix || '',
    validity: Number(s.validityDays) > 0 ? valid.toLocaleDateString('pt-BR') : '', phone: s.phone || ''
  };
}
function quoteHTML(q) {
  const s = db.settings;
  return `<div class="quote-doc" style="--q:${esc(s.brandColor || '#7651a8')}">
    <div class="qh"><div class="ql">${s.logo ? `<img src="${s.logo}" alt="">` : esc(initials(q.brand).slice(0, 1))}</div>
      <div><b>${esc(q.brand)}</b><small>Orçamento nº ${q.no} · ${q.date}</small></div></div>
    <div class="qb">
      <div class="qrow"><span>Cliente</span><b>${esc(q.client)}</b></div>
      <div class="qrow"><span>Serviço</span><b>${esc(q.service)}</b></div>
      <div class="qrow"><span>Tipo</span><div>${esc(q.type)}</div></div>
      <div class="qrow"><span>Prazo</span><div>${esc(q.due)}</div></div>
      <div class="qrow"><span>Descrição</span><div style="white-space:pre-wrap">${esc(q.notes)}</div></div>
      <div class="qtotal"><div>VALOR TOTAL DO SERVIÇO</div><strong>${money(q.value)}</strong>
        ${q.depPct ? `<p style="margin:6px 0 0">Sinal para iniciar (${fmtNum(q.depPct)}%): <b>${money(q.dep)}</b></p>` : ''}</div>
      <p><b>Pagamento:</b> ${esc(q.terms)}</p>
      ${q.pix ? `<p><b>Pix:</b> ${esc(q.pix)}</p>` : ''}
      ${q.validity ? `<p style="color:#857c90;font-size:13px">Orçamento válido até ${q.validity}.</p>` : ''}
    </div>
    <div class="qfoot">Obrigada pela preferência! ${q.phone ? '· WhatsApp ' + esc(q.phone) : ''}</div></div>`;
}
function openQuote(id) {
  const j = db.jobs.find(x => x.id === id); if (!j) return;
  currentQuote = id; el('quoteDoc').innerHTML = quoteHTML(quoteData(j));
  el('printBtn').classList.toggle('hidden', isNative);
  openModal('quoteModal');
}
function quoteText(q) {
  return [`*${q.brand}* — Orçamento nº ${q.no}`, '',
    `Olá${q.client !== 'Não informado' ? ', ' + q.client.split(' ')[0] : ''}! Segue o orçamento 💜`, '',
    `✂️ *Serviço:* ${q.service}`, `📌 *Tipo:* ${q.type}`, `📝 ${q.notes}`, `📅 *Prazo:* ${q.due}`, '',
    `💰 *Valor total: ${money(q.value)}*`,
    q.depPct ? `Sinal para iniciar (${fmtNum(q.depPct)}%): ${money(q.dep)}` : null,
    `Pagamento: ${q.terms}`, q.pix ? `Pix: ${q.pix}` : null,
    q.validity ? `\nOrçamento válido até ${q.validity}.` : null].filter(x => x !== null).join('\n');
}
function quoteWhatsApp() {
  const j = db.jobs.find(x => x.id === currentQuote); if (!j) return;
  whatsapp(clientOf(j)?.phone || '', quoteText(quoteData(j)));
}
function printQuote() {
  el('printArea').innerHTML = el('quoteDoc').innerHTML;
  document.body.classList.add('printing'); window.print();
  setTimeout(() => document.body.classList.remove('printing'), 500);
}
function loadImg(src) { return new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; }); }
function hexToRgb(h) { const m = /^#?([0-9a-f]{6})$/i.exec(h || ''); const n = m ? parseInt(m[1], 16) : 0x7651a8; return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function mix(hex, w, t) { const a = hexToRgb(hex), b = hexToRgb(w); return `rgb(${a.map((v, i) => Math.round(v * (1 - t) + b[i] * t)).join(',')})`; }
async function quoteImage() {
  const j = db.jobs.find(x => x.id === currentQuote); if (!j) return;
  const q = quoteData(j), s = db.settings, brand = s.brandColor || '#7651a8';
  const W = 1080, P = 70, F = 'system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
  const c = document.createElement('canvas'); c.width = W; c.height = 3200; const x = c.getContext('2d');
  x.fillStyle = '#fff'; x.fillRect(0, 0, W, c.height);
  const rr = (X, Y, w, h, r) => { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); };
  const wrap = (text, X, Y, maxW, lh) => {
    String(text).split('\n').forEach(par => {
      let line = '';
      par.split(' ').forEach(w => { const t = line ? line + ' ' + w : w; if (x.measureText(t).width > maxW && line) { x.fillText(line, X, Y); Y += lh; line = w; } else line = t; });
      x.fillText(line, X, Y); Y += lh;
    });
    return Y;
  };
  // cabeçalho
  x.fillStyle = brand; x.fillRect(0, 0, W, 230);
  const logo = s.logo ? await loadImg(s.logo) : null;
  x.save(); rr(P, 55, 120, 120, 28); x.fillStyle = 'rgba(255,255,255,.2)'; x.fill(); x.clip();
  if (logo) { const k = Math.max(120 / logo.width, 120 / logo.height); x.drawImage(logo, P + 60 - logo.width * k / 2, 115 - logo.height * k / 2, logo.width * k, logo.height * k); }
  else { x.fillStyle = '#fff'; x.font = `900 60px ${F}`; x.textAlign = 'center'; x.fillText(initials(q.brand).slice(0, 1), P + 60, 137); x.textAlign = 'left'; }
  x.restore();
  x.fillStyle = '#fff'; x.font = `800 50px ${F}`; x.fillText(q.brand, P + 150, 112, W - P * 2 - 150);
  x.font = `500 30px ${F}`; x.globalAlpha = .88; x.fillText(`Orçamento nº ${q.no} · ${q.date}`, P + 150, 160); x.globalAlpha = 1;
  let y = 300;
  const row = (label, value, bold) => {
    x.fillStyle = '#8a8194'; x.font = `600 26px ${F}`; x.fillText(label.toUpperCase(), P, y); y += 44;
    x.fillStyle = '#2a2233'; x.font = `${bold ? 750 : 450} 34px ${F}`; y = wrap(value, P, y, W - P * 2, 46) + 22;
  };
  row('Cliente', q.client, true); row('Serviço', q.service, true); row('Tipo', q.type); row('Prazo', q.due); row('Descrição', q.notes);
  // total
  const boxH = q.depPct ? 230 : 180;
  rr(P, y, W - P * 2, boxH, 26); x.fillStyle = mix(brand, '#ffffff', .9); x.fill();
  x.fillStyle = '#8a8194'; x.font = `700 26px ${F}`; x.fillText('VALOR TOTAL DO SERVIÇO', P + 36, y + 58);
  x.fillStyle = mix(brand, '#000000', .2); x.font = `850 78px ${F}`; x.fillText(money(q.value), P + 36, y + 142);
  if (q.depPct) { x.fillStyle = '#2a2233'; x.font = `500 30px ${F}`; x.fillText(`Sinal para iniciar (${fmtNum(q.depPct)}%): ${money(q.dep)}`, P + 36, y + 196); }
  y += boxH + 60;
  x.fillStyle = '#2a2233'; x.font = `700 30px ${F}`; x.fillText('Pagamento', P, y); y += 42;
  x.font = `400 30px ${F}`; y = wrap(q.terms, P, y, W - P * 2, 42) + 10;
  if (q.pix) { x.font = `700 30px ${F}`; x.fillText('Pix: ', P, y); const w = x.measureText('Pix: ').width; x.font = `400 30px ${F}`; y = wrap(q.pix, P + w, y, W - P * 2 - w, 42) + 10; }
  if (q.validity) { x.fillStyle = '#8a8194'; x.font = `400 27px ${F}`; x.fillText(`Orçamento válido até ${q.validity}.`, P, y + 10); y += 50; }
  y += 30; x.fillStyle = '#eee9f2'; x.fillRect(P, y, W - P * 2, 2); y += 60;
  x.fillStyle = '#8a8194'; x.font = `500 28px ${F}`; x.textAlign = 'center';
  x.fillText(`Obrigada pela preferência!${q.phone ? ' · WhatsApp ' + q.phone : ''}`, W / 2, y); x.textAlign = 'left';
  y += 60;
  const out = document.createElement('canvas'); out.width = W; out.height = y; out.getContext('2d').drawImage(c, 0, 0);
  out.toBlob(b => { if (b) shareFile(b, `orcamento-${q.no}.png`, `Orçamento ${q.no}`); }, 'image/png');
}

/* ---------------------------------------------------------------- clientes */
function renderClients() {
  const q = norm(el('clientSearch').value);
  const list = db.clients.filter(c => !q || norm(c.name + ' ' + c.phone + ' ' + c.instagram).includes(q)).sort((a, b) => a.name.localeCompare(b.name));
  el('clientsCount').textContent = db.clients.length ? `${db.clients.length} cliente${db.clients.length > 1 ? 's' : ''}` : 'Os clientes são criados sozinhos ao salvar um trabalho.';
  el('clientsList').innerHTML = list.length ? list.map(c => {
    const jobs = db.jobs.filter(j => j.clientId === c.id && j.status !== 'Cancelado');
    const total = jobs.filter(j => DONE_STATUSES.includes(j.status)).reduce((s, j) => s + valueOf(j), 0);
    return `<div class="item" data-act="open-client" data-id="${c.id}"><div class="avatar">${esc(initials(c.name))}</div>
      <div class="grow"><div class="title">${esc(c.name)}</div><div class="sub">${jobs.length} trabalho${jobs.length !== 1 ? 's' : ''}${total ? ' · ' + money(total) + ' em serviços' : ''}${c.instagram ? ' · ' + esc(c.instagram) : ''}</div></div>
      ${c.phone ? `<button class="btn wa sm" data-act="wa-client" data-id="${c.id}" aria-label="WhatsApp">${ic('message')}</button>` : ''}</div>`;
  }).join('') : `<div class="card empty"><b>${db.clients.length ? 'Nada encontrado' : 'Nenhum cliente ainda'}</b>${db.clients.length ? '' : 'Ao salvar um trabalho com nome de cliente, ele aparece aqui.'}</div>`;
}
function openClient(c = null) {
  el('clientTitle').textContent = c ? 'Cliente' : 'Novo cliente';
  el('cliId').value = c?.id || ''; el('cliName').value = c?.name || ''; el('cliPhone').value = c?.phone || '';
  el('cliInsta').value = c?.instagram || ''; el('cliNotes').value = c?.notes || '';
  el('clientDelete').classList.toggle('hidden', !c);
  const jobs = c ? db.jobs.filter(j => j.clientId === c.id).sort((a, b) => String(b.created).localeCompare(String(a.created))) : [];
  el('clientHistory').innerHTML = jobs.length ? `<h3 class="sub">Histórico</h3><div class="mini-list">${jobs.map(j => `<div class="mrow" data-act="open-job" data-id="${j.id}"><div class="grow"><b>${esc(j.name)}</b><span class="muted small">${new Date(j.created).toLocaleDateString('pt-BR')}</span></div><div class="row" style="flex:none">${statusPill(j.status)}<b>${money(valueOf(j))}</b></div></div>`).join('')}</div>` : '';
  openModal('clientModal');
}
function saveClient() {
  const name = el('cliName').value.trim(); if (!name) { toast('Informe o nome.'); return; }
  const id = el('cliId').value;
  const dup = db.clients.find(c => norm(c.name) === norm(name) && c.id !== id);
  if (dup) { toast('Já existe um cliente com esse nome.'); return; }
  let c = db.clients.find(x => x.id === id);
  if (!c) { c = { id: uid(), created: nowISO() }; db.clients.push(c); }
  Object.assign(c, { name, phone: el('cliPhone').value.trim(), instagram: el('cliInsta').value.trim(), notes: el('cliNotes').value.trim() });
  db.jobs.forEach(j => { if (j.clientId === c.id) j.client = c.name; });
  persist(); closeModal('clientModal'); toast('Cliente salvo!');
}
function deleteClient() {
  const id = el('cliId').value, c = db.clients.find(x => x.id === id); if (!c) return;
  if (!confirm(`Excluir ${c.name}? Os trabalhos dela continuam salvos.`)) return;
  db.clients = db.clients.filter(x => x.id !== id);
  persist(); closeModal('clientModal');
}

/* ---------------------------------------------------------------- materiais */
function renderMaterials() {
  const q = norm(el('materialSearch').value);
  const list = db.materials.filter(m => !q || norm(m.name + ' ' + m.category).includes(q))
    .sort((a, b) => (isLow(b) - isLow(a)) || a.name.localeCompare(b.name));
  const low = db.materials.filter(isLow).length;
  el('materialsCount').textContent = db.materials.length ? `${db.materials.length} materiais${low ? ` · ${low} com estoque baixo` : ''}` : 'Cadastre uma vez e reutilize nos trabalhos.';
  el('materialsList').innerHTML = list.length ? list.map(m => {
    const pct = m.qty > 0 ? Math.max(0, Math.min(100, m.stock / m.qty * 100)) : 0;
    const lowNow = isLow(m);
    return `<div class="item" data-act="open-material" data-id="${m.id}">
      <div class="grow"><div class="title">${esc(m.name)}</div><div class="sub">${esc(m.category)} · ${money(unitCost(m))} por ${esc(m.unit)}</div>
        <div class="row" style="margin-top:8px;gap:10px"><div class="progress" style="flex:1;max-width:220px;height:8px"><div style="width:${pct}%;${lowNow ? 'background:var(--red)' : ''}"></div></div>
        <span class="small ${lowNow ? 'negative' : 'muted'}"><b>${fmtNum(m.stock)}</b> ${esc(m.unit)}${lowNow ? ' · baixo' : ''}</span></div></div>
      <button class="btn soft sm" data-act="restock" data-id="${m.id}">${ic('cart')}<span class="hide-mobile">Comprei mais</span></button></div>`;
  }).join('') : `<div class="card empty"><b>${db.materials.length ? 'Nada encontrado' : 'Nenhum material cadastrado'}</b>${db.materials.length ? '' : 'Cadastre fixadores, colas, fios… informando o preço e o tamanho da embalagem.'}</div>`;
}
function openMaterial(m = null) {
  el('materialTitle').textContent = m ? 'Editar material' : 'Cadastrar material';
  el('matId').value = m?.id || ''; el('matName').value = m?.name || ''; el('matCategory').value = m?.category || 'Outros';
  el('matPrice').value = m?.price ?? ''; el('matQty').value = m?.qty ?? ''; el('matUnit').value = m?.unit || 'ml';
  el('matStock').value = m?.stock ?? ''; el('matMin').value = m?.minStock || '';
  el('materialModal').querySelector('[data-act="delete-material"]')?.remove();
  if (m) el('materialModal').querySelector('.dfoot').insertAdjacentHTML('afterbegin', `<button class="btn danger" data-act="delete-material" data-id="${m.id}" aria-label="Excluir">${ic('trash')}</button>`);
  matInfo(); openModal('materialModal');
}
function matInfo() {
  const p = num('matPrice'), q = num('matQty');
  el('matUnitInfo').textContent = q > 0 ? `Custo por ${el('matUnit').value}: ${money(p / q)}` : 'Ex.: fixador de 400 ml por R$ 32 → R$ 0,08 por ml.';
}
function saveMaterial() {
  const id = el('matId').value, name = el('matName').value.trim(), price = num('matPrice'), qty = num('matQty');
  if (!name || qty <= 0 || price < 0) { toast('Preencha nome, preço e quantidade.'); return; }
  const stockRaw = optNum('matStock');
  const old = db.materials.find(x => x.id === id);
  const obj = old || { id: uid() };
  const priceChanged = !old || old.price !== price || old.qty !== qty;
  Object.assign(obj, { name, category: el('matCategory').value, price, qty, unit: el('matUnit').value, stock: stockRaw ?? (old ? old.stock : qty), minStock: num('matMin') });
  if (priceChanged) obj.unitCost = qty > 0 ? price / qty : 0;
  if (!old) db.materials.push(obj);
  persist(); closeModal('materialModal'); toast('Material salvo!');
}
function deleteMaterial(id) {
  const m = db.materials.find(x => x.id === id); if (!m) return;
  if (!confirm(`Excluir “${m.name}”? Os trabalhos já feitos mantêm o custo registrado.`)) return;
  db.materials = db.materials.filter(x => x.id !== id); persist(); closeModal('materialModal');
}
function openRestock(id) {
  const m = db.materials.find(x => x.id === id); if (!m) return;
  el('rsId').value = id; el('restockTitle').textContent = `Comprei mais · ${m.name}`;
  el('rsQty').value = m.qty || ''; el('rsPrice').value = m.price || '';
  openModal('restockModal');
}
function saveRestock() {
  const m = db.materials.find(x => x.id === el('rsId').value); if (!m) return;
  const qty = num('rsQty'), price = num('rsPrice'); if (qty <= 0) { toast('Informe a quantidade.'); return; }
  const have = Math.max(0, Number(m.stock) || 0);
  m.unitCost = (have * unitCost(m) + price) / (have + qty);
  m.stock = Math.round(((Number(m.stock) || 0) + qty) * 1000) / 1000; m.price = price; m.qty = qty;
  persist(); closeModal('restockModal'); toast(`Estoque: ${fmtNum(m.stock)} ${m.unit}`);
}

/* ---------------------------------------------------------------- ajustes */
function renderSettings() {
  const s = db.settings;
  document.querySelectorAll('[data-set]').forEach(i => { if (document.activeElement !== i) i.value = s[i.dataset.set] ?? ''; });
  const ideal = (Number(s.desiredIncome) + Number(s.fixedCosts)) / Math.max(1, Number(s.hoursMonth) || 1);
  el('hourlyIdeal').textContent = money(ideal);
  el('pmList').innerHTML = s.payMethods.map((p, i) => `<div class="pm-row">
    <input type="radio" name="pmDefault" data-pm="${i}" data-field="default" ${s.defaultPay === p.name ? 'checked' : ''} aria-label="Padrão">
    <input class="input" data-pm="${i}" data-field="name" value="${esc(p.name)}" aria-label="Nome">
    <input class="input" data-pm="${i}" data-field="fee" type="number" inputmode="decimal" min="0" max="50" step=".1" value="${p.fee}" aria-label="Taxa %">
    <button class="icon-btn" data-act="pm-del" data-id="${i}" aria-label="Remover">×</button></div>`).join('');
  const days = s.lastBackup ? Math.floor((Date.now() - new Date(s.lastBackup)) / 86400000) : null;
  el('backupInfo').innerHTML = s.lastBackup ? `Último backup: <b>${new Date(s.lastBackup).toLocaleDateString('pt-BR')}</b> (${days === 0 ? 'hoje' : days + ' dias atrás'})` : '<b class="negative">Nenhum backup feito ainda.</b>';
  el('versionInfo').textContent = `WIG PRICE versão ${APP_VERSION}${isNative ? ' · app Android' : ''}`;
}
function onSettingChange(i) {
  const k = i.dataset.set; let v = i.value;
  if (i.type === 'number' || k === 'round') v = parseFloat(String(v).replace(',', '.')) || 0;
  db.settings[k] = v; persist(); applyBrand(); toast('Salvo ✓');
}
function onPmChange(i) {
  const s = db.settings, idx = Number(i.dataset.pm), p = s.payMethods[idx]; if (!p) return;
  if (i.dataset.field === 'default') s.defaultPay = p.name;
  else if (i.dataset.field === 'name') {
    const name = i.value.trim(); if (!name) { i.value = p.name; return; }
    if (s.defaultPay === p.name) s.defaultPay = name;
    db.jobs.forEach(j => { if (j.payMethod === p.name) j.payMethod = name; });
    p.name = name;
  } else p.fee = parseFloat(String(i.value).replace(',', '.')) || 0;
  persist(); toast('Salvo ✓');
}
async function checkStorage() {
  try {
    if (!navigator.storage || !navigator.storage.persist) { el('storageInfo').textContent = ''; return; }
    let ok = await navigator.storage.persisted();
    if (!ok) ok = await navigator.storage.persist();
    el('storageInfo').textContent = ok ? '✔ Armazenamento protegido: o navegador não vai apagar seus dados sozinho.' : 'O navegador pode apagar dados se o aparelho ficar sem espaço — mantenha os backups em dia.';
  } catch (e) { }
}

/* ---------------------------------------------------------------- backup */
async function exportBackup() {
  let photos = [];
  try { photos = await photoDB.all(); } catch (e) { }
  db.settings.lastBackup = nowISO(); save();
  const data = { app: 'WIG PRICE', appVersion: APP_VERSION, exportedAt: nowISO(), ...db, photos };
  const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
  const d = new Date(), stamp = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  await shareFile(blob, `wig-price-backup-${stamp}.json`, 'Backup WIG PRICE');
  render(); toast('Backup gerado! Guarde o arquivo em local seguro.');
}
function importBackup(file) {
  if (!file) return;
  const r = new FileReader();
  r.onload = async () => {
    try {
      const x = JSON.parse(r.result);
      if (!Array.isArray(x.materials) || !Array.isArray(x.jobs) || !x.settings) throw new Error('formato');
      if (!confirm(`Restaurar este backup?\n\n${x.jobs.length} trabalhos e ${x.materials.length} materiais.\nOs dados atuais deste aparelho serão substituídos.`)) return;
      const keepBackupDate = x.exportedAt || nowISO();
      db = migrate(x); db.settings.lastBackup = keepBackupDate;
      if (Array.isArray(x.photos)) { await photoDB.clear().catch(() => { }); for (const p of x.photos) if (p && p.id && p.data) await photoDB.put(p).catch(() => { }); }
      persist(); applyBrand(); toast('Backup restaurado!');
    } catch (e) { console.error(e); toast('Arquivo de backup inválido.'); }
  };
  r.readAsText(file);
}

/* ---------------------------------------------------------------- listas auxiliares */
function fillDatalists() {
  el('clientList').innerHTML = db.clients.map(c => `<option value="${esc(c.name)}"></option>`).join('');
}

/* ---------------------------------------------------------------- eventos */
const actions = {
  'go': id => showPage(id),
  'close': (_, t) => t.closest('dialog')?.close(),
  'new-job': () => openJob(),
  'open-job': id => { closeModal('clientModal'); openDetail(id); },
  'edit-job': id => { const j = db.jobs.find(x => x.id === id); if (j) openJob(j); },
  'delete-job': id => deleteJob(id),
  'save-job': () => saveJob(),
  'add-use': () => addMaterialUse(),
  'remove-use': id => { draftUses.splice(Number(id), 1); renderDraft(); calculateJob(); },
  'use-suggested': () => { el('jobFinal').value = computeJob(draftJob()).price.toFixed(2); calculateJob(); },
  'filter': id => { jobFilter = id; renderJobs(); },
  'advance': id => { const j = db.jobs.find(x => x.id === id); if (j) setStatus(id, STATUSES[STATUSES.indexOf(j.status) + 1]); },
  'timer': id => toggleTimer(id),
  'pay-deposit': id => markPaid(id, 'deposit'),
  'pay-all': id => markPaid(id, 'all'),
  'view-photo': id => viewPhoto(id),
  'delete-photo': () => deletePhoto(),
  'quote': id => openQuote(id),
  'quote-wa': () => quoteWhatsApp(),
  'quote-image': () => quoteImage(),
  'print-quote': () => printQuote(),
  'new-client': () => openClient(),
  'open-client': id => openClient(db.clients.find(c => c.id === id)),
  'save-client': () => saveClient(),
  'delete-client': () => deleteClient(),
  'wa-client': id => { const c = db.clients.find(x => x.id === id); if (c) whatsapp(c.phone, `Olá, ${c.name.split(' ')[0]}! `); },
  'new-material': () => openMaterial(),
  'open-material': id => openMaterial(db.materials.find(m => m.id === id)),
  'save-material': () => saveMaterial(),
  'delete-material': id => deleteMaterial(id),
  'restock': id => openRestock(id),
  'save-restock': () => saveRestock(),
  'use-hourly': () => { const s = db.settings; s.hourly = round2((Number(s.desiredIncome) + Number(s.fixedCosts)) / Math.max(1, Number(s.hoursMonth) || 1)); persist(); toast(`Valor da hora: ${money(s.hourly)}`); },
  'pm-add': () => { db.settings.payMethods.push({ name: 'Nova forma ' + (db.settings.payMethods.length + 1), fee: 0 }); persist(); },
  'pm-del': id => {
    const s = db.settings; if (s.payMethods.length <= 1) { toast('Mantenha pelo menos uma forma de pagamento.'); return; }
    const [p] = s.payMethods.splice(Number(id), 1); if (s.defaultPay === p.name) s.defaultPay = s.payMethods[0].name; persist();
  },
  'remove-logo': () => { db.settings.logo = ''; persist(); applyBrand(); },
  'export': () => exportBackup()
};

document.addEventListener('click', e => {
  const t = e.target.closest('[data-act]'); if (!t) return;
  const fn = actions[t.dataset.act]; if (!fn) return;
  if (t.tagName === 'LABEL') return;
  e.preventDefault(); e.stopPropagation();
  fn(t.dataset.id, t);
});
document.querySelectorAll('#nav button').forEach(b => b.addEventListener('click', () => showPage(b.dataset.page)));
el('fab').addEventListener('click', () => ({ clients: openClient, materials: openMaterial }[page] || openJob)());
document.querySelectorAll('#viewToggle button').forEach(b => b.addEventListener('click', () => { jobView = b.dataset.view; localStorage.setItem('wigprice_view', jobView); renderJobs(); }));
el('jobSearch').addEventListener('input', renderJobs);
el('clientSearch').addEventListener('input', renderClients);
el('materialSearch').addEventListener('input', renderMaterials);
document.querySelectorAll('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d) d.close(); }));
el('detailModal').addEventListener('close', () => { currentDetail = null; });

// formulário do trabalho: cálculo ao vivo
el('jobModal').addEventListener('input', e => { if (e.target.id !== 'useQty' && e.target.id !== 'jobClient') calculateJob(); });
el('jobModal').addEventListener('change', e => { if (e.target.id === 'useMaterial') useHint(); else calculateJob(); });
el('jobClient').addEventListener('input', () => { const c = db.clients.find(c => norm(c.name) === norm(el('jobClient').value)); if (c && c.phone && !el('jobPhone').value) el('jobPhone').value = c.phone; });
el('useQty').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); addMaterialUse(); } });
['matPrice', 'matQty', 'matUnit'].forEach(id => el(id).addEventListener('input', matInfo));

// ajustes
document.addEventListener('change', e => {
  const t = e.target;
  if (t.matches('[data-set]')) onSettingChange(t);
  else if (t.matches('[data-pm]')) onPmChange(t);
  else if (t.matches('input[data-photo-kind]')) { addPhotos(t.dataset.photoKind, [...t.files]); t.value = ''; }
});
el('logoInput').addEventListener('change', async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try { db.settings.logo = await compressImage(f, 320, 0.9, 'image/png'); persist(); applyBrand(); toast('Logo salva!'); } catch (err) { toast('Não foi possível usar essa imagem.'); }
});
el('importInput').addEventListener('change', e => { importBackup(e.target.files[0]); e.target.value = ''; });

// arrastar no quadro (computador)
let dragId = null;
document.addEventListener('dragstart', e => { const c = e.target.closest?.('.kcard'); if (c) { dragId = c.dataset.id; e.dataTransfer.effectAllowed = 'move'; } });
document.addEventListener('dragover', e => { const col = e.target.closest?.('.col'); if (col && dragId) { e.preventDefault(); document.querySelectorAll('.col.over').forEach(x => x !== col && x.classList.remove('over')); col.classList.add('over'); } });
document.addEventListener('drop', e => { const col = e.target.closest?.('.col'); if (col && dragId) { e.preventDefault(); const id = dragId; dragId = null; setStatus(id, col.dataset.status); } });
document.addEventListener('dragend', () => { dragId = null; document.querySelectorAll('.col.over').forEach(x => x.classList.remove('over')); });

// botão voltar do Android (app)
if (isNative && Plugins.App && Plugins.App.addListener) {
  Plugins.App.addListener('backButton', () => {
    const open = [...document.querySelectorAll('dialog[open]')].pop();
    if (open) { open.close(); return; }
    if (page !== 'dashboard') { showPage('dashboard'); return; }
    Plugins.App.exitApp();
  });
}

/* ---------------------------------------------------------------- início */
hydrateIcons();
applyBrand();
render();
showPage('dashboard');
checkStorage();
if (new URLSearchParams(location.search).get('action') === 'new') setTimeout(() => openJob(), 300);
document.addEventListener('visibilitychange', () => { if (!document.hidden) renderDashboard(); });

// service worker só na versão web (no APK os arquivos já estão dentro do app)
if ('serviceWorker' in navigator && !isNative && location.protocol.startsWith('http')) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => { }));
}
