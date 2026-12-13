/* WIG PRICE v2.1 — novidades
   Este arquivo só ACRESCENTA funções; tudo da versão 2.0 continua em app.js.
   - Mensagens prontas para WhatsApp (com os dados do trabalho preenchidos sozinhos)
   - Cobranças pendentes em um lugar só
   - Lembretes no celular (entrega amanhã / hoje, saldo pendente, backup)
   - Modelos de serviço e "Duplicar trabalho"
   - Lista de compras automática
   - Relatórios mês a mês + planilha
   - Post "antes e depois" pronto para o Instagram
   - Adicionar a entrega na agenda do celular
   - Tela de novidades */
'use strict';

const TUTORIAL_URL = 'https://github.com/lucasgameplaysantos2539-alt/Wing-price/releases/latest/download/Tutorial-WIG-PRICE.pdf';
const LN = Plugins.LocalNotifications || null;

/* ================================================================ mensagens prontas */
const MSG_VARS = {
  cliente: 'primeiro nome do cliente', personagem: 'personagem / wig', servico: 'tipo de serviço', valor: 'valor total',
  sinal: 'valor do sinal', recebido: 'quanto já recebeu', falta: 'quanto falta', prazo: 'data de entrega', pix: 'sua chave Pix', marca: 'nome do ateliê'
};
const DEFAULT_MSGS = [
  { id: 'm-confirm', name: 'Confirmar pedido', status: 'Aguardando aprovação',
    text: 'Oi, {cliente}! 💜 Tudo certo com o seu pedido:\n✂️ {personagem} — {servico}\n💰 Valor: {valor}\nPara eu começar, o sinal é de {sinal}.\nPix: {pix}\n📅 Entrega prevista: {prazo}' },
  { id: 'm-deposit', name: 'Sinal recebido', status: 'Em produção',
    text: 'Oi, {cliente}! Recebi o seu pagamento de {recebido}, obrigada! 💜\nSua wig {personagem} já entrou na produção. Previsão de entrega: {prazo}.' },
  { id: 'm-progress', name: 'Andamento', status: '',
    text: 'Oi, {cliente}! Passando para contar que a sua wig {personagem} está ficando linda ✨ Já já te mando fotos!' },
  { id: 'm-ready', name: 'Wig pronta', status: 'Concluído',
    text: 'Oi, {cliente}! A sua wig {personagem} está pronta! 🎉\nFalta acertar {falta}.\nPix: {pix}\nMe conta como prefere receber ou retirar 😊' },
  { id: 'm-charge', name: 'Lembrete de pagamento', status: '', charge: true,
    text: 'Oi, {cliente}! Tudo bem? 💜 Passando para lembrar do saldo de {falta} da wig {personagem}.\nPix: {pix}\nObrigada!' },
  { id: 'm-review', name: 'Pedir avaliação', status: 'Entregue',
    text: 'Oi, {cliente}! Espero que tenha amado a wig {personagem} 💜\nSe puder, me manda uma foto usando e uma avaliação — ajuda muito o meu trabalho! Se postar, me marca 🥰' }
];
const msgTemplates = () => (Array.isArray(db.settings.msgTemplates) && db.settings.msgTemplates.length ? db.settings.msgTemplates : DEFAULT_MSGS);
function ownMsgTemplates() {
  if (!Array.isArray(db.settings.msgTemplates) || !db.settings.msgTemplates.length) db.settings.msgTemplates = DEFAULT_MSGS.map(m => ({ ...m }));
  return db.settings.msgTemplates;
}

function msgValues(j) {
  const s = db.settings, value = valueOf(j), dep = round2(value * (Number(s.depositPct) || 0) / 100);
  const first = String(clientName(j) || '').trim().split(/\s+/)[0] || '';
  return {
    cliente: first, personagem: j.name, servico: j.type || 'estilização', valor: value > 0 ? money(value) : '',
    sinal: dep > 0 ? money(dep) : '', recebido: Number(j.paid) > 0 ? money(j.paid) : '', falta: dueOf(j) > 0.009 ? money(dueOf(j)) : '',
    prazo: j.due ? fmtDate(j.due) : 'a combinar', pix: s.pix || '', marca: s.brand || ''
  };
}
const OPTIONAL_VARS = ['pix', 'falta', 'sinal', 'recebido', 'valor'];
/** Troca {variáveis}. Linhas com uma variável vazia (ex.: sem Pix, nada a receber) somem sozinhas. */
function fillMsg(text, j) {
  const v = msgValues(j);
  return String(text || '').split('\n').filter(line => {
    const keys = [...line.matchAll(/\{(\w+)\}/g)].map(m => m[1]).filter(k => OPTIONAL_VARS.includes(k));
    return keys.every(k => v[k] !== '');
  }).join('\n').replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m)).replace(/Oi, !/g, 'Oi!').trim();
}

async function copyText(t) {
  try { await navigator.clipboard.writeText(t); toast('Copiado! É só colar 📋'); return; } catch (e) { }
  const ta = document.createElement('textarea'); ta.value = t; ta.style.position = 'fixed'; ta.style.opacity = '0';
  document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); toast('Copiado! É só colar 📋'); } catch (e) { toast('Não foi possível copiar.'); } ta.remove();
}

let msgJob = null;
function openMessages(id) {
  const j = db.jobs.find(x => x.id === id); if (!j) return;
  msgJob = id;
  el('msgTitle').textContent = `Mensagens · ${j.name}`;
  const c = clientOf(j);
  const list = msgTemplates().slice().sort((a, b) => (b.status === j.status) - (a.status === j.status));
  el('msgBody').innerHTML = (c?.phone ? '' : `<div class="alert warn">${ic('alert')}<div class="grow">Este cliente não tem WhatsApp cadastrado. Você ainda pode copiar o texto ou escolher o contato no WhatsApp.</div></div>`) +
    list.map(m => `<div class="msg-card ${m.status === j.status ? 'suggested' : ''}">
      <div class="spread"><b>${esc(m.name)}</b>${m.status === j.status ? '<span class="pill s-deliv">Sugerida agora</span>' : ''}</div>
      <p class="msg-text">${esc(fillMsg(m.text, j))}</p>
      <div class="row"><button class="btn wa sm" data-act="msg-send" data-id="${esc(m.id)}">${ic('send')}Enviar</button>
      <button class="btn ghost sm" data-act="msg-copy" data-id="${esc(m.id)}">${ic('copy')}Copiar</button></div></div>`).join('');
  openModal('msgModal');
}
function msgById(id) { return msgTemplates().find(m => m.id === id); }
function sendMsg(tplId, jobId = msgJob) {
  const j = db.jobs.find(x => x.id === jobId), m = msgById(tplId); if (!j || !m) return;
  whatsapp(clientOf(j)?.phone || '', fillMsg(m.text, j));
}

/* ---- editar mensagens (Ajustes) ---- */
function renderMsgSettings() {
  el('msgTplList').innerHTML = msgTemplates().map(m => `<div class="mrow" data-act="msg-tpl-edit" data-id="${esc(m.id)}">
    <div class="grow"><b>${esc(m.name)}</b><span class="muted small">${m.status ? 'Sugerida em “' + esc(m.status) + '”' : m.charge ? 'Usada nas cobranças' : 'Uso livre'}</span></div>${ic('edit')}</div>`).join('');
}
function editMsgTpl(id) {
  const m = id ? msgById(id) : null;
  el('msgEditTitle').textContent = m ? 'Editar mensagem' : 'Nova mensagem';
  el('meId').value = m?.id || ''; el('meName').value = m?.name || ''; el('meText').value = m?.text || 'Oi, {cliente}! ';
  el('meStatus').innerHTML = '<option value="">Nenhum (uso livre)</option>' + STATUSES.map(s => `<option>${esc(s)}</option>`).join('');
  el('meStatus').value = m?.status || '';
  el('meDelete').classList.toggle('hidden', !m);
  el('meVars').innerHTML = Object.entries(MSG_VARS).map(([k, d]) => `<button class="chip var" data-act="msg-var" data-id="${k}" title="${esc(d)}">{${k}}</button>`).join(' ');
  openModal('msgEditModal');
}
function insertVar(k) {
  const t = el('meText'), a = t.selectionStart ?? t.value.length, b = t.selectionEnd ?? a;
  t.value = t.value.slice(0, a) + `{${k}}` + t.value.slice(b); t.focus(); t.selectionStart = t.selectionEnd = a + k.length + 2;
}
function saveMsgTpl() {
  const name = el('meName').value.trim(), text = el('meText').value.trim();
  if (!name || !text) { toast('Preencha o nome e o texto.'); return; }
  const list = ownMsgTemplates(), id = el('meId').value;
  let m = list.find(x => x.id === id);
  if (!m) { m = { id: uid() }; list.push(m); }
  Object.assign(m, { name, text, status: el('meStatus').value });
  persist(); closeModal('msgEditModal'); toast('Mensagem salva!');
}
function deleteMsgTpl() {
  const list = ownMsgTemplates(), id = el('meId').value;
  if (list.length <= 1) { toast('Mantenha pelo menos uma mensagem.'); return; }
  if (!confirm('Excluir esta mensagem?')) return;
  db.settings.msgTemplates = list.filter(x => x.id !== id); persist(); closeModal('msgEditModal');
}

/* ================================================================ cobranças */
function pendingCharges() {
  return db.jobs.filter(j => BILLABLE_STATUSES.includes(j.status) && dueOf(j) > 0.009)
    .sort((a, b) => (DONE_STATUSES.includes(b.status) - DONE_STATUSES.includes(a.status)) || String(a.due || '9').localeCompare(String(b.due || '9')));
}
function renderCharges() {
  const list = pendingCharges(), total = list.reduce((s, j) => s + dueOf(j), 0);
  const charge = msgTemplates().find(m => m.charge) || msgTemplates()[0];
  el('chargesBody').innerHTML = list.length ? `<div class="calc-result" style="margin:0 0 14px"><div><span class="muted small">Total a receber</span><br><strong>${money(total)}</strong></div><span class="muted small">${list.length} trabalho${list.length > 1 ? 's' : ''}</span></div>` +
    list.map(j => {
      const c = clientOf(j), ready = DONE_STATUSES.includes(j.status);
      return `<div class="charge-row"><div class="grow" data-act="open-job" data-id="${j.id}"><b>${esc(j.name)}</b>
        <span class="muted small">${esc(clientName(j) || 'Sem cliente')} · ${ready ? 'Pronta — cobrar saldo' : 'Em produção'}</span>
        <span class="small">Recebido ${money(j.paid)} de ${money(valueOf(j))} · <b class="negative">falta ${money(dueOf(j))}</b></span></div>
        <div class="row" style="flex:none">${charge ? `<button class="btn wa sm" data-act="charge-send" data-id="${j.id}" ${c?.phone ? '' : 'title="Cliente sem WhatsApp cadastrado"'}>${ic('message')}Cobrar</button>` : ''}
        <button class="btn soft sm" data-act="pay-all" data-id="${j.id}">${ic('check')}Recebi</button></div></div>`;
    }).join('')
    : `<div class="empty"><b>Ninguém te devendo 🎉</b>Os trabalhos em produção ou prontos com saldo aparecem aqui.</div>`;
}
function openCharges() { renderCharges(); openModal('chargesModal'); }

/* ================================================================ modelos de serviço e duplicar */
function currentUse(u) {
  const m = db.materials.find(x => x.id === u.materialId);
  return { materialId: u.materialId, name: m ? m.name : u.name, qty: Number(u.qty) || 0, unit: m ? m.unit : u.unit, unitCost: m ? unitCost(m) : Number(u.unitCost) || 0 };
}
function applyPreset(p) {
  if (p.name != null && !el('jobName').value) el('jobName').value = p.name;
  if (p.type != null) el('jobType').value = p.type;
  if (p.difficulty) el('jobDifficulty').value = p.difficulty;
  if (p.hours != null) el('jobHours').value = p.hours;
  if (p.hourly != null) el('jobHourly').value = p.hourly;
  if (p.extra != null) el('jobExtra').value = p.extra;
  if (p.margin != null) el('jobMargin').value = p.margin;
  if (p.payMethod && db.settings.payMethods.some(x => x.name === p.payMethod)) el('jobPay').value = p.payMethod;
  if (p.notes && !el('jobNotes').value) el('jobNotes').value = p.notes;
  if (p.client != null) { el('jobClient').value = p.client; el('jobPhone').value = p.phone || ''; }
  draftUses = (p.uses || []).map(currentUse).filter(u => u.qty > 0);
  renderDraft(); calculateJob();
}
const _openJobV20 = openJob;
openJob = function (j = null, preset = null) {
  _openJobV20(j);
  const show = !j && !preset && db.templates.length > 0;
  el('tplRow').classList.toggle('hidden', !show);
  if (show) el('tplPick').innerHTML = '<option value="">Escolha um modelo…</option>' + db.templates.slice().sort((a, b) => a.name.localeCompare(b.name)).map(t => `<option value="${t.id}">${esc(t.name)} · ${fmtHours(t.hours)}</option>`).join('');
  if (preset) { applyPreset(preset); el('jobTitle').textContent = preset.title || 'Novo trabalho'; }
};
el('tplPick').addEventListener('change', e => {
  const t = db.templates.find(x => x.id === e.target.value); if (!t) return;
  applyPreset({ type: t.type, difficulty: t.difficulty, hours: t.hours, extra: t.extra, margin: t.margin, notes: t.notes, uses: t.uses });
  toast(`Modelo “${t.name}” aplicado ✓`);
});
function duplicateJob(id) {
  const j = db.jobs.find(x => x.id === id); if (!j) return;
  openJob(null, { title: 'Duplicar trabalho', name: j.name + ' (cópia)', type: j.type, difficulty: j.difficulty, hours: j.hours, hourly: j.hourly,
    extra: j.extra, margin: j.margin, payMethod: j.payMethod, notes: j.notes, uses: j.uses, client: '' });
  toast('Cópia pronta: ajuste o que precisar e salve.');
}
function saveAsTemplate(id) {
  const j = db.jobs.find(x => x.id === id); if (!j) return;
  const name = (prompt('Nome do modelo (ex.: Estilização completa, Franja simples):', j.type || j.name) || '').trim();
  if (!name) return;
  let t = db.templates.find(x => norm(x.name) === norm(name));
  if (t && !confirm(`Já existe o modelo “${t.name}”. Substituir?`)) return;
  if (!t) { t = { id: uid(), created: nowISO() }; db.templates.push(t); }
  Object.assign(t, { name, type: j.type, difficulty: j.difficulty, hours: Number(j.hours) || 0, extra: Number(j.extra) || 0, margin: Number(j.margin) || 0,
    notes: j.notes || '', uses: j.uses.map(u => ({ materialId: u.materialId, name: u.name, qty: u.qty, unit: u.unit, unitCost: u.unitCost })) });
  persist(); toast(`Modelo “${name}” salvo! Use em Novo trabalho.`);
}
function renderSvcTemplates() {
  el('svcTplList').innerHTML = db.templates.length ? db.templates.slice().sort((a, b) => a.name.localeCompare(b.name)).map(t => {
    const cost = t.uses.map(currentUse).reduce((s, u) => s + u.qty * u.unitCost, 0);
    return `<div class="mrow"><div class="grow"><b>${esc(t.name)}</b><span class="muted small">${fmtHours(t.hours)} · ${t.uses.length} materia${t.uses.length === 1 ? 'l' : 'is'} (${money(cost)}) · margem ${fmtNum(t.margin)}%</span></div>
      <div class="row" style="flex:none"><button class="btn soft sm" data-act="tpl-use" data-id="${t.id}">Usar</button><button class="icon-btn" data-act="tpl-del" data-id="${t.id}" aria-label="Excluir modelo">×</button></div></div>`;
  }).join('') : '<div class="muted small" style="padding:6px 0">Nenhum modelo ainda.</div>';
}

/* ================================================================ agenda */
function addToCalendar(id) {
  const j = db.jobs.find(x => x.id === id); if (!j || !j.due) { toast('Defina um prazo de entrega primeiro.'); return; }
  const d = parseDay(j.due), n = new Date(d); n.setDate(n.getDate() + 1);
  const f = x => `${x.getFullYear()}${String(x.getMonth() + 1).padStart(2, '0')}${String(x.getDate()).padStart(2, '0')}`;
  const details = [`Cliente: ${clientName(j) || '—'}`, j.type ? `Serviço: ${j.type}` : '', `Valor: ${money(valueOf(j))}`, dueOf(j) > 0.009 ? `Falta receber: ${money(dueOf(j))}` : 'Pago ✔', j.notes ? `\n${j.notes}` : ''].filter(Boolean).join('\n');
  openExternal(`https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent('💜 Entrega: ' + j.name)}&dates=${f(d)}/${f(n)}&details=${encodeURIComponent(details)}`);
}

/* ================================================================ antes e depois (Instagram) */
async function beforeAfterPost(id) {
  const j = db.jobs.find(x => x.id === id); if (!j) return;
  const pick = kind => j.photos.filter(p => p.kind === kind);
  const afterMeta = pick('depois').slice(-1)[0];
  if (!afterMeta) { toast('Adicione pelo menos uma foto “Depois”.'); return; }
  const beforeMeta = pick('antes')[0] || pick('ref')[0] || null;
  toast('Montando o post…');
  const get = async m => { if (!m) return null; const p = await photoDB.get(m.id).catch(() => null); return p ? loadImg(p.data) : null; };
  const [after, before] = await Promise.all([get(afterMeta), get(beforeMeta)]);
  if (!after) { toast('Não encontrei a foto.'); return; }
  const s = db.settings, brand = s.brandColor || '#7651a8', F = 'system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
  const W = 1080, H = 1350, M = 36, G = 18, imgTop = M, imgH = 1050;
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  x.fillStyle = mix(brand, '#ffffff', .88); x.fillRect(0, 0, W, H);
  const rr = (X, Y, w, h, r) => { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); };
  const cover = (img, X, Y, w, h, label) => {
    x.save(); rr(X, Y, w, h, 28); x.clip();
    const k = Math.max(w / img.width, h / img.height); x.drawImage(img, X + (w - img.width * k) / 2, Y + (h - img.height * k) / 2, img.width * k, img.height * k);
    x.restore();
    x.font = `800 30px ${F}`; const tw = x.measureText(label).width;
    rr(X + 22, Y + h - 76, tw + 40, 54, 27); x.fillStyle = label === 'DEPOIS' || label === 'RESULTADO' ? brand : 'rgba(20,14,28,.72)'; x.fill();
    x.fillStyle = '#fff'; x.fillText(label, X + 42, Y + h - 39);
  };
  if (before) { const w = (W - M * 2 - G) / 2; cover(before, M, imgTop, w, imgH, beforeMeta.kind === 'ref' ? 'REFERÊNCIA' : 'ANTES'); cover(after, M + w + G, imgTop, w, imgH, 'DEPOIS'); }
  else cover(after, M, imgTop, W - M * 2, imgH, 'RESULTADO');
  // rodapé com a marca
  const fy = imgTop + imgH + 34, logo = s.logo ? await loadImg(s.logo) : null;
  x.save(); rr(M, fy, 150, 150, 36); x.fillStyle = brand; x.fill(); x.clip();
  if (logo) { const k = Math.max(150 / logo.width, 150 / logo.height); x.drawImage(logo, M + 75 - logo.width * k / 2, fy + 75 - logo.height * k / 2, logo.width * k, logo.height * k); }
  else { x.fillStyle = '#fff'; x.font = `900 76px ${F}`; x.textAlign = 'center'; x.fillText(initials(s.brand || 'W').slice(0, 1), M + 75, fy + 102); x.textAlign = 'left'; }
  x.restore();
  const tx = M + 180, maxW = W - tx - M;
  x.fillStyle = '#2a2233'; x.font = `850 54px ${F}`; x.fillText(j.name, tx, fy + 62, maxW);
  x.fillStyle = mix(brand, '#000000', .25); x.font = `650 32px ${F}`; x.fillText(s.brand || 'WIG PRICE', tx, fy + 108, maxW);
  const handle = s.instagram ? (s.instagram.startsWith('@') ? s.instagram : '@' + s.instagram) : (s.phone ? 'WhatsApp ' + s.phone : '');
  if (handle) { x.fillStyle = '#6f667a'; x.font = `500 28px ${F}`; x.fillText(handle, tx, fy + 146, maxW); }
  c.toBlob(b => { if (b) shareFile(b, `antes-depois-${norm(j.name).replace(/[^a-z0-9]+/g, '-') || 'wig'}.jpg`, `Antes e depois · ${j.name}`); }, 'image/jpeg', .92);
}

/* ================================================================ atalhos na tela do trabalho */
function detailQuick(j) {
  return `<div class="quick-row">
    <button class="btn soft sm" data-act="messages" data-id="${j.id}">${ic('message')}Mensagens prontas</button>
    ${j.due ? `<button class="btn ghost sm" data-act="calendar" data-id="${j.id}">${ic('calendar')}Pôr na agenda</button>` : ''}
  </div>`;
}
function detailExtras(j) {
  const hasAfter = j.photos.some(p => p.kind === 'depois');
  return `<h3 class="sub">Atalhos</h3>
  <div class="quick-row">
    <button class="btn ghost sm" data-act="duplicate" data-id="${j.id}">${ic('copy')}Duplicar</button>
    <button class="btn ghost sm" data-act="save-template" data-id="${j.id}">${ic('file')}Salvar como modelo</button>
    <button class="btn ${hasAfter ? 'soft' : 'ghost'} sm" data-act="post" data-id="${j.id}">${ic('image')}Post antes/depois</button>
  </div>
  ${hasAfter ? '' : '<p class="hint">Para o post do Instagram, adicione uma foto “Depois” (e, se quiser, uma “Antes”).</p>'}`;
}

/* ================================================================ lista de compras */
let shopSkip = new Set();
function shoppingList() {
  const reserved = {};
  db.jobs.filter(j => ['Orçamento', 'Aguardando aprovação'].includes(j.status) && !j.stockApplied)
    .forEach(j => j.uses.forEach(u => { reserved[u.materialId] = (reserved[u.materialId] || 0) + (Number(u.qty) || 0); }));
  return db.materials.map(m => {
    const stock = Number(m.stock) || 0, res = reserved[m.id] || 0, min = Number(m.minStock) || 0, left = stock - res;
    if (!(left < 0 || (min > 0 && left <= min))) return null;
    const deficit = Math.max(min - left, 0) || (Number(m.qty) || 1);
    const packs = m.qty > 0 ? Math.max(1, Math.ceil(deficit / m.qty - 1e-9)) : 1;
    return { m, stock, res, min, left, packs, amount: packs * (Number(m.qty) || 0), cost: packs * (Number(m.price) || 0) };
  }).filter(Boolean).sort((a, b) => a.left - b.left);
}
function renderShopping() {
  const list = shoppingList(), chosen = list.filter(i => !shopSkip.has(i.m.id));
  const total = chosen.reduce((s, i) => s + i.cost, 0);
  el('shopBody').innerHTML = list.length ? `<p class="muted small" style="margin-bottom:12px">Feita sozinha a partir do estoque baixo e dos materiais que os <b>orçamentos em aberto</b> vão precisar. Desmarque o que não quer comprar agora.</p>` +
    list.map(i => `<label class="shop-row"><input type="checkbox" data-shop="${i.m.id}" ${shopSkip.has(i.m.id) ? '' : 'checked'}>
      <div class="grow"><b>${esc(i.m.name)}</b><span class="muted small">Comprar ${i.packs} embalage${i.packs > 1 ? 'ns' : 'm'} de ${fmtNum(i.m.qty)} ${esc(i.m.unit)} · ~${money(i.cost)}</span>
      <span class="small ${i.left < 0 ? 'negative' : 'muted'}">Tem ${fmtNum(i.stock)} ${esc(i.m.unit)}${i.res ? ` · orçamentos vão usar ${fmtNum(i.res)}` : ''}${i.min ? ` · mínimo ${fmtNum(i.min)}` : ''}</span></div>
      <button class="btn soft sm" data-act="restock" data-id="${i.m.id}">${ic('cart')}Comprei</button></label>`).join('') +
    `<div class="calc-result"><div><span class="muted small">Total estimado (${chosen.length} ite${chosen.length === 1 ? 'm' : 'ns'})</span><br><strong>${money(total)}</strong></div></div>`
    : `<div class="empty"><b>Estoque em dia ✔</b>Quando algum material ficar abaixo do mínimo — ou faltar para um orçamento em aberto — ele aparece aqui.<br><br><span class="small">Dica: em cada material, preencha “Avisar quando abaixo de”.</span></div>`;
}
function shoppingText() {
  const chosen = shoppingList().filter(i => !shopSkip.has(i.m.id));
  if (!chosen.length) return '';
  return [`🛒 *Lista de compras${db.settings.brand ? ' — ' + db.settings.brand : ''}*`, '',
    ...chosen.map(i => `▫️ ${i.m.name}: ${i.packs}× ${fmtNum(i.m.qty)} ${i.m.unit} (~${money(i.cost)})`), '',
    `Total estimado: ${money(chosen.reduce((s, i) => s + i.cost, 0))}`].join('\n');
}
function openShopping() { renderShopping(); openModal('shopModal'); }
document.addEventListener('change', e => {
  const t = e.target; if (!t.matches || !t.matches('input[data-shop]')) return;
  if (t.checked) shopSkip.delete(t.dataset.shop); else shopSkip.add(t.dataset.shop);
  renderShopping();
});

/* ================================================================ relatórios */
const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
function reportMonths() {
  const r = el('repRange').value, n = new Date(); let count;
  if (r === 'year') count = n.getMonth() + 1;
  else if (r === 'all') {
    const first = db.jobs.filter(j => j.completedAt).map(j => new Date(j.completedAt)).sort((a, b) => a - b)[0];
    count = first ? Math.min(36, (n.getFullYear() - first.getFullYear()) * 12 + n.getMonth() - first.getMonth() + 1) : 6;
  } else count = Number(r) || 6;
  const out = [];
  for (let i = count - 1; i >= 0; i--) { const d = new Date(n.getFullYear(), n.getMonth() - i, 1); out.push({ y: d.getFullYear(), m: d.getMonth() }); }
  return out;
}
const realEarn = j => valueOf(j) * (1 - (Number(j.fee) || 0) / 100) - (Number(j.materials) || 0) - (Number(j.extra) || 0); // o que sobra para você
function renderReports() {
  if (!el('repChart')) return;
  const months = reportMonths();
  const inMonth = (j, mo) => { const d = new Date(j.completedAt); return d.getFullYear() === mo.y && d.getMonth() === mo.m; };
  const done = db.jobs.filter(j => DONE_STATUSES.includes(j.status) && j.completedAt);
  const rows = months.map(mo => {
    const js = done.filter(j => inMonth(j, mo));
    return { ...mo, label: `${MONTHS[mo.m]}/${String(mo.y).slice(2)}`, n: js.length, revenue: js.reduce((s, j) => s + valueOf(j), 0), profit: js.reduce((s, j) => s + profitOf(j), 0) };
  });
  const period = done.filter(j => months.some(mo => inMonth(j, mo)));
  const revenue = period.reduce((s, j) => s + valueOf(j), 0), profit = period.reduce((s, j) => s + profitOf(j), 0);
  const hours = period.reduce((s, j) => s + (Number(j.hours) || 0), 0), earn = period.reduce((s, j) => s + realEarn(j), 0);
  const perHour = hours > 0 ? earn / hours : 0, goalH = Number(db.settings.hourly) || 0;
  el('repMetrics').innerHTML = `
    <div class="card metric accent"><span>Faturamento</span><strong>${money(revenue)}</strong><em>${period.length} trabalho${period.length === 1 ? '' : 's'} concluído${period.length === 1 ? '' : 's'}</em></div>
    <div class="card metric"><span>Lucro</span><strong class="${profit < 0 ? 'negative' : ''}">${money(profit)}</strong><em>Depois de custos e taxas</em></div>
    <div class="card metric"><span>Valor médio por trabalho</span><strong>${money(period.length ? revenue / period.length : 0)}</strong><em>Ticket médio</em></div>
    <div class="card metric"><span>Você ganhou por hora</span><strong>${hours ? money(perHour) : '—'}</strong><em>${hours ? `${fmtHours(hours)} trabalhadas${goalH ? ` · ${perHour >= goalH ? 'acima' : 'abaixo'} dos ${money(goalH)}/h` : ''}` : 'Use o cronômetro para medir'}</em></div>`;

  // gráfico de barras (uma série: faturamento)
  const max = Math.max(1, ...rows.map(r => r.revenue)), Hc = 190, bw = 100 / rows.length;
  const best = rows.reduce((a, r) => (r.revenue > a.revenue ? r : a), rows[0]);
  el('repChart').innerHTML = `<div class="bars" role="img" aria-label="Faturamento por mês">
    ${rows.map((r, i) => `<button class="bar" style="width:${bw}%" data-act="bar-tip" data-id="${i}" aria-label="${r.label}: ${money(r.revenue)}">
      <span class="bv">${r === best && r.revenue > 0 ? money(r.revenue).replace(',00', '') : ''}</span>
      <span class="bf" style="height:${Math.max(r.revenue > 0 ? 4 : 0, r.revenue / max * Hc)}px"></span><span class="bl">${r.label}</span></button>`).join('')}
    </div><div class="bar-tip muted small" id="barTip">${best.revenue > 0 ? `Melhor mês: <b>${best.label}</b> com ${money(best.revenue)}` : 'Os trabalhos concluídos aparecem aqui, mês a mês.'}</div>`;
  el('repChart').dataset.rows = JSON.stringify(rows);
  el('repTable').innerHTML = `<details class="rep-table"><summary>Ver tabela</summary><table><thead><tr><th>Mês</th><th>Trabalhos</th><th>Faturamento</th><th>Lucro</th></tr></thead><tbody>
    ${rows.slice().reverse().map(r => `<tr><td>${r.label}</td><td>${r.n}</td><td>${money(r.revenue)}</td><td class="${r.profit < 0 ? 'negative' : ''}">${money(r.profit)}</td></tr>`).join('')}</tbody></table></details>`;

  const group = (keyFn) => { const g = {}; period.forEach(j => { const k = keyFn(j) || '—'; (g[k] = g[k] || []).push(j); }); return Object.entries(g); };
  const services = group(j => j.type || 'Sem tipo').map(([k, js]) => ({ k, n: js.length, profit: js.reduce((s, j) => s + profitOf(j), 0), hours: js.reduce((s, j) => s + (Number(j.hours) || 0), 0), avg: js.reduce((s, j) => s + valueOf(j), 0) / js.length }))
    .sort((a, b) => b.profit - a.profit).slice(0, 6);
  el('repServices').innerHTML = services.length ? services.map(s => `<div class="mrow"><div class="grow"><b>${esc(s.k)}</b><span class="muted small">${s.n}× · preço médio ${money(s.avg)}${s.hours ? ' · ' + fmtHours(s.hours / s.n) + ' em média' : ''}</span></div><b class="${s.profit < 0 ? 'negative' : 'positive'}">${money(s.profit)}</b></div>`).join('')
    : '<div class="empty">Sem trabalhos concluídos no período.</div>';
  const clients = group(j => clientName(j) || 'Sem cliente').map(([k, js]) => ({ k, n: js.length, total: js.reduce((s, j) => s + valueOf(j), 0) })).sort((a, b) => b.total - a.total).slice(0, 6);
  el('repClients').innerHTML = clients.length ? clients.map(c => `<div class="mrow"><div class="grow"><b>${esc(c.k)}</b><span class="muted small">${c.n} trabalho${c.n > 1 ? 's' : ''}</span></div><b>${money(c.total)}</b></div>`).join('')
    : '<div class="empty">Sem trabalhos concluídos no período.</div>';
  const mats = {}; period.forEach(j => j.uses.forEach(u => { const k = u.name || 'Material'; mats[k] = mats[k] || { q: 0, cost: 0, unit: u.unit }; mats[k].q += Number(u.qty) || 0; mats[k].cost += (Number(u.qty) || 0) * (Number(u.unitCost) || 0); }));
  const ml = Object.entries(mats).sort((a, b) => b[1].cost - a[1].cost).slice(0, 8);
  el('repMaterials').innerHTML = ml.length ? ml.map(([k, v]) => `<div class="mrow"><div class="grow"><b>${esc(k)}</b><span class="muted small">${fmtNum(v.q)} ${esc(v.unit || '')} usados</span></div><b>${money(v.cost)}</b></div>`).join('')
    : '<div class="empty">Sem materiais lançados nos trabalhos concluídos.</div>';
}
function barTip(i) {
  const rows = JSON.parse(el('repChart').dataset.rows || '[]'), r = rows[Number(i)]; if (!r) return;
  document.querySelectorAll('.bar').forEach((b, k) => b.classList.toggle('on', k === Number(i)));
  el('barTip').innerHTML = `<b>${r.label}</b>: faturamento ${money(r.revenue)} · lucro <span class="${r.profit < 0 ? 'negative' : ''}">${money(r.profit)}</span> · ${r.n} trabalho${r.n === 1 ? '' : 's'}`;
}
el('repRange').addEventListener('change', renderReports);

function exportCSV() {
  const n2 = v => (Math.round((Number(v) || 0) * 100) / 100).toFixed(2).replace('.', ',');
  const d = s => (s ? new Date(s).toLocaleDateString('pt-BR') : '');
  const head = ['Orçamento nº', 'Personagem / wig', 'Cliente', 'Serviço', 'Status', 'Criado em', 'Prazo', 'Concluído em', 'Horas', 'Materiais', 'Mão de obra', 'Despesas extras', 'Custo total', 'Preço sugerido', 'Valor fechado', 'Recebido', 'Falta receber', 'Lucro', 'Pagamento'];
  const rows = db.jobs.slice().sort((a, b) => String(a.created).localeCompare(String(b.created))).map(j => [
    j.quoteNo || '', j.name, clientName(j), j.type, j.status, d(j.created), j.due ? fmtDate(j.due) : '', d(j.completedAt), n2(j.hours), n2(j.materials), n2(j.labor), n2(j.extra), n2(j.cost), n2(j.price),
    n2(valueOf(j)), n2(j.paid), n2(dueOf(j)), n2(profitOf(j)), j.payMethod]);
  const csv = '﻿' + [head, ...rows].map(r => r.map(v => { const s = String(v ?? ''); return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; }).join(';')).join('\r\n');
  const t = new Date(), stamp = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
  shareFile(new Blob([csv], { type: 'text/csv' }), `wig-price-trabalhos-${stamp}.csv`, 'Planilha WIG PRICE');
}

/* ================================================================ lembretes (notificações) */
let lastReminderSig = null, reminderTimer = null, remindersCount = null, notifyPerm = null;
function plannedReminders() {
  const s = db.settings, hour = Math.min(22, Math.max(5, Number(s.notifyHour) || 9)), now = Date.now() + 60000, out = [];
  const at = (day, plus = 0) => { const d = new Date(day); d.setDate(d.getDate() + plus); d.setHours(hour, 0, 0, 0); return d; };
  db.jobs.forEach(j => {
    const who = clientName(j) || 'Sem cliente';
    if (j.due && ACTIVE_STATUSES.includes(j.status)) {
      const day = parseDay(j.due), falta = dueOf(j) > 0.009 && BILLABLE_STATUSES.includes(j.status) ? ` · falta receber ${money(dueOf(j))}` : '';
      out.push({ at: at(day, -1), title: `📅 Entrega amanhã: ${j.name}`, body: `${who} · ${j.status}${falta}`, jobId: j.id });
      out.push({ at: at(day), title: `⏰ Entrega hoje: ${j.name}`, body: `${who}${falta}`, jobId: j.id });
    }
    if (DONE_STATUSES.includes(j.status) && dueOf(j) > 0.009 && j.completedAt) {
      let when = at(new Date(j.completedAt), 2); while (when.getTime() < now) when = at(when, 7); // repete toda semana até receber
      out.push({ at: when, title: `💰 Saldo pendente: ${j.name}`, body: `${who} ainda deve ${money(dueOf(j))}. Toque para cobrar.`, jobId: j.id });
    }
  });
  if (db.jobs.length || db.materials.length) {
    let b = s.lastBackup ? at(new Date(s.lastBackup), 7) : at(new Date(), 1);
    if (b.getTime() < now) b = at(new Date(), 1);
    out.push({ at: b, title: '🛡️ Hora do backup', body: 'Faça um backup do WIG PRICE para não perder nada.', kind: 'backup' });
  }
  return out.filter(n => n.at.getTime() > now).sort((a, b) => a.at - b.at).slice(0, 60);
}
async function scheduleReminders(force = false) {
  if (!isNative || !LN) return;
  try {
    const list = db.settings.notifyOn ? plannedReminders() : [];
    const sig = JSON.stringify(list.map(n => [n.at.getTime(), n.title, n.body]));
    if (!force && sig === lastReminderSig) return;
    const pend = await LN.getPending();
    if (pend && pend.notifications && pend.notifications.length) await LN.cancel({ notifications: pend.notifications.map(n => ({ id: n.id })) });
    lastReminderSig = sig; remindersCount = 0;
    if (!list.length) { renderNotify(); return; }
    const perm = await LN.checkPermissions(); notifyPerm = perm.display;
    if (perm.display !== 'granted') { renderNotify(); return; }
    await LN.schedule({ notifications: list.map((n, i) => ({ id: i + 1, title: n.title, body: n.body, schedule: { at: n.at, allowWhileIdle: true }, extra: { jobId: n.jobId || null, kind: n.kind || 'job' } })) });
    remindersCount = list.length; renderNotify();
  } catch (e) { console.error(e); }
}
function scheduleRemindersSoon() { clearTimeout(reminderTimer); reminderTimer = setTimeout(() => scheduleReminders(), 1200); }
function renderNotify() {
  const box = el('notifyBox'); if (!box) return;
  if (!isNative || !LN) { box.innerHTML = '<p class="hint">Disponível no aplicativo Android (APK). Na versão do navegador, use os alertas da tela Início.</p>'; return; }
  const s = db.settings, hours = []; for (let h = 6; h <= 21; h++) hours.push(h);
  const next = s.notifyOn ? plannedReminders()[0] : null;
  box.innerHTML = `<label class="check" style="margin:10px 0"><input type="checkbox" id="notifyOn" ${s.notifyOn ? 'checked' : ''}> Ativar lembretes</label>
    <div class="formgrid"><div class="field"><label for="notifyHour">Horário dos avisos</label><select id="notifyHour">${hours.map(h => `<option value="${h}" ${Number(s.notifyHour) === h ? 'selected' : ''}>${String(h).padStart(2, '0')}:00</option>`).join('')}</select></div>
    <div class="field"><label>&nbsp;</label><button class="btn ghost" data-act="notify-test">${ic('bell')}Testar agora</button></div></div>
    <p class="hint">${!s.notifyOn ? 'Desligado.' : notifyPerm && notifyPerm !== 'granted' ? '⚠️ As notificações estão bloqueadas. Libere em Configurações do Android → Apps → WIG PRICE → Notificações.' : `${remindersCount ?? '…'} lembrete${remindersCount === 1 ? '' : 's'} agendado${remindersCount === 1 ? '' : 's'}.${next ? ` Próximo: ${next.at.toLocaleDateString('pt-BR')} às ${String(next.at.getHours()).padStart(2, '0')}h — ${esc(next.title)}` : ''}`}</p>`;
  el('notifyOn').onchange = async e => {
    if (e.target.checked) {
      try { const p = await LN.requestPermissions(); notifyPerm = p.display; if (p.display !== 'granted') { e.target.checked = false; toast('Permita as notificações para receber os lembretes.'); renderNotify(); return; } } catch (err) { console.error(err); }
    }
    db.settings.notifyOn = e.target.checked; save(); await scheduleReminders(true); toast(e.target.checked ? 'Lembretes ativados 🔔' : 'Lembretes desligados');
  };
  el('notifyHour').onchange = e => { db.settings.notifyHour = Number(e.target.value); save(); scheduleReminders(true); toast('Horário salvo ✓'); };
}
async function testNotify() {
  try {
    const p = await LN.requestPermissions(); notifyPerm = p.display;
    if (p.display !== 'granted') { toast('As notificações estão bloqueadas no Android.'); renderNotify(); return; }
    await LN.schedule({ notifications: [{ id: 9999, title: '💜 WIG PRICE', body: 'Os lembretes estão funcionando!', schedule: { at: new Date(Date.now() + 5000), allowWhileIdle: true }, extra: { kind: 'test' } }] });
    lastReminderSig = null; toast('Em 5 segundos chega uma notificação de teste.');
  } catch (e) { console.error(e); toast('Não foi possível agendar o teste.'); }
}
if (isNative && LN && LN.addListener) {
  LN.addListener('localNotificationActionPerformed', ev => {
    const x = (ev && ev.notification && ev.notification.extra) || {};
    if (x.jobId && db.jobs.some(j => j.id === x.jobId)) { showPage('jobs'); openDetail(x.jobId); }
    else if (x.kind === 'backup') showPage('settings');
  });
}

/* ================================================================ novidades */
const NEWS = [
  ['message', 'Mensagens prontas', 'Confirmar pedido, sinal recebido, wig pronta, cobrança e pedir avaliação — com nome, valor, prazo e Pix preenchidos sozinhos.'],
  ['bell', 'Lembretes no celular', 'Aviso no dia anterior e no dia da entrega, saldo pendente e backup semanal. Ative em Ajustes.'],
  ['wallet', 'Cobranças', 'Toque em “A receber” para ver quem falta pagar e cobrar com um toque.'],
  ['copy', 'Modelos e duplicar', 'Salve um serviço com horas e materiais e crie o próximo em segundos.'],
  ['cart', 'Lista de compras automática', 'Calcula o que comprar pelo estoque baixo e pelos orçamentos em aberto.'],
  ['chart', 'Relatórios', 'Faturamento mês a mês, quanto você ganha por hora, serviços que mais dão lucro e planilha.'],
  ['image', 'Post antes e depois', 'Imagem pronta para o Instagram com a sua marca.'],
  ['calendar', 'Agenda', 'Coloque a data de entrega na agenda do celular.']
];
function openNews() {
  el('newsVersion').textContent = APP_VERSION;
  el('newsBody').innerHTML = `<div class="news">${NEWS.map(([i, t, d]) => `<div class="news-item"><span class="avatar">${ic(i)}</span><div><b>${t}</b><p class="muted small">${d}</p></div></div>`).join('')}</div>
    <p class="hint">Nada do que você já tinha mudou: trabalhos, clientes, estoque e fotos continuam aqui.</p>`;
  openModal('newsModal');
  if (db.settings.seenVersion !== APP_VERSION) { db.settings.seenVersion = APP_VERSION; save(); }
}

/* ================================================================ ligações com o app */
Object.assign(actions, {
  'messages': id => openMessages(id),
  'msg-send': id => sendMsg(id),
  'msg-copy': id => { const j = db.jobs.find(x => x.id === msgJob), m = msgById(id); if (j && m) copyText(fillMsg(m.text, j)); },
  'go-msg-settings': () => { closeModal('msgModal'); closeModal('detailModal'); showPage('settings'); setTimeout(() => el('msgTplList').scrollIntoView({ behavior: 'smooth', block: 'center' }), 80); },
  'msg-tpl-edit': id => editMsgTpl(id),
  'msg-tpl-new': () => editMsgTpl(null),
  'msg-tpl-save': () => saveMsgTpl(),
  'msg-tpl-del': () => deleteMsgTpl(),
  'msg-tpl-reset': () => { if (confirm('Voltar as mensagens prontas para o texto original?')) { db.settings.msgTemplates = null; persist(); toast('Mensagens restauradas.'); } },
  'msg-var': id => insertVar(id),
  'charges': () => openCharges(),
  'charge-send': id => { const m = msgTemplates().find(x => x.charge) || msgTemplates()[0]; if (m) sendMsg(m.id, id); },
  'duplicate': id => duplicateJob(id),
  'save-template': id => saveAsTemplate(id),
  'tpl-use': id => { const t = db.templates.find(x => x.id === id); if (t) { openJob(null, { title: 'Novo trabalho', type: t.type, difficulty: t.difficulty, hours: t.hours, extra: t.extra, margin: t.margin, notes: t.notes, uses: t.uses }); } },
  'tpl-del': id => { const t = db.templates.find(x => x.id === id); if (t && confirm(`Excluir o modelo “${t.name}”?`)) { db.templates = db.templates.filter(x => x.id !== id); persist(); } },
  'calendar': id => addToCalendar(id),
  'post': id => beforeAfterPost(id),
  'shopping': () => openShopping(),
  'shop-copy': () => { const t = shoppingText(); if (t) copyText(t); else toast('A lista está vazia.'); },
  'shop-wa': () => { const t = shoppingText(); if (t) openExternal('https://wa.me/?text=' + encodeURIComponent(t)); else toast('A lista está vazia.'); },
  'bar-tip': id => barTip(id),
  'export-csv': () => exportCSV(),
  'notify-test': () => testNotify(),
  'whats-new': () => openNews(),
  'open-tutorial': () => openExternal(TUTORIAL_URL)
});
// "A receber" também abre pelo teclado
document.querySelectorAll('.metric.clickable').forEach(c => c.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openCharges(); } }));

/** Chamado por render() em app.js sempre que algo muda. */
function onRenderExtras() {
  renderMsgSettings(); renderSvcTemplates(); renderReports(); renderNotify();
  if (el('chargesModal').open) renderCharges();
  if (el('shopModal').open) renderShopping();
  scheduleRemindersSoon();
}

onRenderExtras();
scheduleReminders(true);
document.addEventListener('visibilitychange', () => { if (!document.hidden) scheduleRemindersSoon(); });
if (db.settings.seenVersion !== APP_VERSION && new URLSearchParams(location.search).get('action') !== 'new') setTimeout(openNews, 600);
