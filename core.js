/* =========================================================
   小白机 2.0 · core.js (Fixed: Timeout, Abort, SSE Flush,
   Honest Errors, MiniMax URL Normalize & base_resp Check)
   ========================================================= */
'use strict';

const $ = id => document.getElementById(id);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
const uid = (p='x') => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const todayStr = () => new Date().toISOString().slice(0, 10);
const hmNow = (d = new Date()) => `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;
const fmtMoney = n => '¥' + (Number(n) || 0).toFixed(2);

const SILENT_WAV_URI = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
const SVG_PLAY  = '<svg viewBox="0 0 24 24"><path d="M7.5 4.8c0-.9 1-1.5 1.8-1l10.2 6.8c.7.5.7 1.5 0 2L9.3 19.4c-.8.5-1.8-.1-1.8-1V4.8z"/></svg>';
const SVG_PAUSE = '<svg viewBox="0 0 24 24"><rect x="6" y="4.5" width="4.4" height="15" rx="1.6"/><rect x="13.6" y="4.5" width="4.4" height="15" rx="1.6"/></svg>';

const CF_WORKER_SNIPPET = `export default {
  async fetch(req) {
    const cors = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type,Authorization'
    };
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    const target = new URL(req.url).searchParams.get('url');
    if (!target || !/^https?:\\/\\//i.test(target)) {
      return new Response('Missing ?url=', { status: 400, headers: cors });
    }
    const headers = new Headers();
    const auth = req.headers.get('Authorization');
    const ct = req.headers.get('Content-Type');
    if (auth) headers.set('Authorization', auth);
    if (ct) headers.set('Content-Type', ct);
    const up = await fetch(target, {
      method: req.method,
      headers,
      body: req.method === 'GET' ? undefined : req.body
    });
    const outHeaders = new Headers(up.headers);
    Object.entries(cors).forEach(([k, v]) => outHeaders.set(k, v));
    return new Response(up.body, { status: up.status, headers: outHeaders });
  }
};`;

/* =========================================================
   STATE & PERSISTENCE
   ========================================================= */
let S = loadState();
let _mediaCache = new Map();

function deepMerge(def, raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return raw !== undefined ? raw : def;
  const out = { ...def };
  for (const k of Object.keys(raw)) {
    if (raw[k] && typeof raw[k] === 'object' && !Array.isArray(raw[k]) && def[k] && typeof def[k] === 'object' && !Array.isArray(def[k])) {
      out[k] = deepMerge(def[k], raw[k]);
    } else {
      out[k] = raw[k];
    }
  }
  return out;
}

function loadState() {
  const def = makeDefaultState();
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return def;
    const parsed = JSON.parse(raw);
    const merged = deepMerge(def, parsed);
    if (parsed.wb && Array.isArray(parsed.wb.e) && parsed.wb.e.length && !merged.wb.books.length) {
      merged.wb.books = [{ id: uid('bk'), name: '导入的世界书', on: true, open: true, entries: parsed.wb.e }];
    }
    return merged;
  } catch {
    return def;
  }
}

let _saveTimer = 0;
function saveState(now = false) {
  const flush = () => {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(S)); }
    catch { toast('本地存储空间接近上限'); }
  };
  if (now) { clearTimeout(_saveTimer); flush(); return; }
  clearTimeout(_saveTimer); _saveTimer = setTimeout(flush, 160);
}

/* IndexedDB */
let _idbPromise = null;
function openIDB() {
  if (_idbPromise) return _idbPromise;
  _idbPromise = new Promise((res, rej) => {
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) db.createObjectStore(IDB_STORE);
    };
    req.onsuccess = () => res(req.result);
    req.onerror = () => rej(req.error);
  });
  return _idbPromise;
}
async function idbPut(key, val) {
  try {
    _mediaCache.set(key, val);
    const db = await openIDB();
    return new Promise((res, rej) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).put(val, key);
      tx.oncomplete = () => res(key);
      tx.onerror = () => rej(tx.error);
    });
  } catch { return key; }
}
async function idbGet(key) {
  if (!key) return null;
  if (_mediaCache.has(key)) return _mediaCache.get(key);
  try {
    const db = await openIDB();
    return new Promise(res => {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const r = tx.objectStore(IDB_STORE).get(key);
      r.onsuccess = () => { if (r.result) _mediaCache.set(key, r.result); res(r.result || null); };
      r.onerror = () => res(null);
    });
  } catch { return null; }
}
async function idbDel(key) {
  if (!key) return;
  _mediaCache.delete(key);
  try {
    const db = await openIDB();
    return new Promise(res => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).delete(key);
      tx.oncomplete = () => res();
      tx.onerror = () => res();
    });
  } catch {}
}
async function saveMediaDataUrl(dataUrl, prefix='m') {
  const id = uid(prefix);
  await idbPut(id, dataUrl);
  return id;
}
function fileToDataUrl(file) {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(r.result);
    r.onerror = () => rej(r.error);
    r.readAsDataURL(file);
  });
}
function compressImageFile(file, maxSide = 1080, quality = 0.84) {
  return new Promise(res => {
    const r = new FileReader();
    r.onload = () => {
      const img = new Image();
      img.onload = () => {
        const s = Math.min(1, maxSide / Math.max(img.width, img.height));
        const cv = document.createElement('canvas');
        cv.width = Math.max(1, Math.round(img.width * s));
        cv.height = Math.max(1, Math.round(img.height * s));
        cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
        res(cv.toDataURL('image/jpeg', quality));
      };
      img.onerror = () => res(r.result);
      img.src = r.result;
    };
    r.onerror = () => res(null);
    r.readAsDataURL(file);
  });
}
async function hydrateMediaEl(el, mediaId, fallbackFn) {
  if (!el) return;
  if (!mediaId) { el.style.display = 'none'; if (fallbackFn) fallbackFn(true); return; }
  const url = await idbGet(mediaId);
  if (url) { el.src = url; el.style.display = 'block'; if (fallbackFn) fallbackFn(false); }
  else { el.style.display = 'none'; if (fallbackFn) fallbackFn(true); }
}

/* =========================================================
   3-BUS WEB AUDIO (0%–150%)
   ========================================================= */
let _actx = null;
function ensureAudio() {
  if (!_actx) _actx = new (window.AudioContext || window.webkitAudioContext)();
  if (_actx.state === 'suspended') _actx.resume().catch(() => {});
  return _actx;
}
function busGain(bus, base = 0.12) {
  if (S.vol.muted) return 0;
  const pct = Number(S.vol[bus] != null ? S.vol[bus] : 100);
  if (pct <= 0) return 0;
  return Math.min(0.32, base * (pct / 100));
}
function tone(f1, f2, dur, baseVol = 0.12, type = 'sine', delay = 0, bus = 'sfx') {
  const pk = busGain(bus, baseVol);
  if (pk <= 0) return;
  try {
    const c = ensureAudio(), t = c.currentTime + delay;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f1, t);
    if (f2 !== f1) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0.0008, t);
    g.gain.exponentialRampToValueAtTime(pk, t + 0.009);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(c.destination);
    o.start(t); o.stop(t + dur + 0.02);
  } catch {}
}
function sfx(k) {
  if (k === 'tap')    tone(520, 760, 0.055, 0.11, 'triangle');
  else if (k === 'x') tone(280, 185, 0.055, 0.09, 'sine');
  else if (k === 'pop')    tone(580, 880, 0.07, 0.12, 'sine', 0, 'voc');
  else if (k === 'plop')   tone(340, 660, 0.07, 0.13, 'sine');
  else if (k === 'sizzle') tone(190, 280, 0.1, 0.06, 'sawtooth');
  else if (k === 'flip')   tone(400, 720, 0.1, 0.11, 'triangle');
  else if (k === 'ding')   { tone(1320,1320,0.32,0.11,'sine',0); tone(1980,1980,0.2,0.05,'sine',0.02); }
  else if (k === 'bell')   { tone(1568,1568,0.28,0.1,'sine',0); tone(2349,2349,0.18,0.04,'sine',0.015); }
  else if (k === 'merge')  tone(420, 780, 0.09, 0.13, 'sine');
  else if (k === 'smash')  tone(240, 80, 0.14, 0.15, 'sawtooth');
  else if (k === 'wave')   tone(600, 900, 0.07, 0.09, 'sine');
  else if (k === 'flag')   tone(680, 820, 0.06, 0.1, 'triangle');
  else if (k === 'slice')  tone(920, 300, 0.08, 0.11, 'triangle');
  else if (k === 'card')   tone(740, 560, 0.045, 0.08, 'triangle');
  else if (k === 'boom')   tone(160, 55, 0.28, 0.16, 'sawtooth');
  else if (k === 'err')    tone(220, 130, 0.16, 0.12, 'triangle');
  else if (k === 'water')  { tone(440,680,0.08,0.09,'sine',0); tone(580,860,0.08,0.09,'sine',0.06); tone(700,1040,0.09,0.08,'sine',0.12); }
  else if (k === 'coin')   { tone(988,988,0.08,0.12,'sine',0); tone(1319,1319,0.2,0.13,'sine',0.07); }
  else if (k === 'win')    { [523,659,784,1046].forEach((f,i)=>tone(f,f,0.22,0.11,'triangle',i*0.065,'mus')); }
  else if (k === 'bloom')  { [587,740,880,1175].forEach((f,i)=>tone(f,f,0.24,0.1,'sine',i*0.06,'mus')); }
  else if (k === 'msg')    { tone(660,990,0.08,0.1,'sine',0,'voc'); }
}
function voiceBlip(kind = 0) {
  const base = [580, 720, 460][kind] || 560;
  tone(base + (Math.random() - 0.5) * 100, base * (Math.random() > 0.5 ? 1.12 : 0.9), 0.042, 0.058, kind === 2 ? 'triangle' : 'sine', 0, 'sfx');
}

let _kaAudio = null;
function setKeepAlive(on) {
  try {
    if (on) {
      if (!_kaAudio) { _kaAudio = new Audio(SILENT_WAV_URI); _kaAudio.loop = true; _kaAudio.volume = 0.01; }
      _kaAudio.play().catch(() => {});
    } else if (_kaAudio) _kaAudio.pause();
  } catch {}
}

/* =========================================================
   UI HELPERS
   ========================================================= */
let _toastT = 0;
function toast(msg, ms = 1800) {
  const e = $('toast'); if (!e) return;
  e.textContent = msg; e.classList.add('on');
  clearTimeout(_toastT); _toastT = setTimeout(() => e.classList.remove('on'), ms);
}
let _banAct = null, _banT = 0;
function showBanner(ic, title, sub, onTap) {
  $('banIc').textContent = ic || '♪';
  $('banTitle').textContent = title || '提醒';
  $('banSub').textContent = sub || '';
  _banAct = onTap || null;
  $('banner').classList.add('on');
  clearTimeout(_banT); _banT = setTimeout(() => $('banner').classList.remove('on'), 4400);
  if (S.sysNotif && 'Notification' in window && Notification.permission === 'granted' && document.hidden) {
    try { new Notification(title, { body: sub }); } catch {}
  }
}
function onBannerTap() {
  $('banner').classList.remove('on');
  if (_banAct) { const fn = _banAct; _banAct = null; fn(); }
}
function openModal(html) { $('modalBox').innerHTML = html; $('modalMask').classList.add('on'); }
function closeModal() { $('modalMask').classList.remove('on'); }
function openSheet(html) { $('sheetBox').innerHTML = html; $('sheetMask').classList.add('on'); $('sheetBox').classList.add('on'); }
function closeSheet() { $('sheetMask').classList.remove('on'); $('sheetBox').classList.remove('on'); }

let _lbActs = [];
function openLightbox(src, cap = '', acts = []) {
  $('lbImg').src = src; $('lbCap').textContent = cap; _lbActs = acts;
  $('lbActs').innerHTML = acts.map((a, i) => `<button class="pill ${a.cls || ''}" type="button" onclick="_lbActs[${i}].fn()">${esc(a.label)}</button>`).join('')
    + '<button class="pill" type="button" onclick="closeLightbox()">关闭</button>';
  $('lightbox').classList.add('on');
}
function closeLightbox() { $('lightbox').classList.remove('on'); }

function pickFiles(accept, multi, cb) {
  const el = accept === 'json' ? $('pickJson') : accept === 'card' ? $('pickCard') : accept === 'audio' ? $('pickAudio') : multi ? $('pickImages') : $('pickImage');
  el.value = '';
  el.onchange = () => { const fs = [...(el.files || [])]; if (fs.length) cb(multi ? fs : fs[0]); el.value = ''; };
  el.click();
}

function iconHtml(appId, size = 'md', custom) {
  const a = APP_CATALOG.find(x => x.id === appId) || { id: appId, bg: '#f1e3ea', fg: '#4f3a4a' };
  const c = custom || (S.home.customIcons && S.home.customIcons[appId]) || {};
  const bg = c.bg || a.bg;
  if (c.imgUrl) return `<span class="ic ${size}" style="background:${bg};overflow:hidden"><img src="${c.imgUrl}" alt="" style="width:100%;height:100%;object-fit:cover"/></span>`;
  return `<span class="ic ${size}" style="background:${bg};color:${a.fg}"><svg viewBox="0 0 24 24" stroke="currentColor">${ICON_SVG[appId] || ICON_SVG.store}</svg></span>`;
}

function addBill(dir, title, amt, cat = '日常') {
  const n = Math.max(0, Number(amt) || 0); if (!n) return;
  if (dir === 'in') S.wallet.balance = +(S.wallet.balance + n).toFixed(2);
  else S.wallet.balance = +Math.max(0, S.wallet.balance - n).toFixed(2);
  S.wallet.bills.unshift({ id: uid('bl'), dir, title, amt: n, cat, ts: Date.now() });
  if (S.wallet.bills.length > 120) S.wallet.bills.length = 120;
  saveState();
}

function applyPalette(pal) {
  if (pal) S.pal = pal;
  $('shell').dataset.pal = S.pal || 'berry';
  const meta = document.querySelector('meta[name="theme-color"]');
  const bgMap = { berry:'#faf3f6', peach:'#fdf6ef', soda:'#f2f7fc', meta:'#edf2f6' };
  if (meta) meta.content = bgMap[S.pal] || '#faf3f6';
  saveState();
}
function applyChatCss() { $('userChatCss').textContent = S.chatCss || ''; }
async function applyWallpapers() {
  const lkEl = $('lkWpImg'), hmEl = $('hmWpImg');
  if (S.profile.lockWp) { const u = await idbGet(S.profile.lockWp); lkEl.style.backgroundImage = u ? `url("${u}")` : ''; lkEl.classList.toggle('on', !!u); }
  else { lkEl.style.backgroundImage = ''; lkEl.classList.remove('on'); }
  if (S.profile.homeWp) { const u = await idbGet(S.profile.homeWp); hmEl.style.backgroundImage = u ? `url("${u}")` : ''; hmEl.classList.toggle('on', !!u); }
  else { hmEl.style.backgroundImage = ''; hmEl.classList.remove('on'); }
  $('lockLayer').classList.toggle('light-txt', !!S.lock.lightTxt);
  $('lkToneBtn').textContent = S.lock.lightTxt ? '深字' : '浅字';
}

/* =========================================================
   WORLDBOOK & TAVERN CHARACTER CARD PARSERS
   ========================================================= */
function extractWBEntries(data) {
  const found = [];
  const norm = e => {
    const content = String(e.content || e.value || e.text || e.desc || '').trim();
    if (!content) return null;
    const rawKeys = e.keys || e.key || e.keywords || [];
    const keys = Array.isArray(rawKeys) ? rawKeys.map(String) : String(rawKeys).split(/[,，]/).map(s => s.trim()).filter(Boolean);
    return {
      id: uid('wbe'),
      name: String(e.comment || e.name || e.title || e.key || content.slice(0, 14)),
      keys, content,
      constant: Boolean(e.constant || e.constantActive || e.always || e.enabled === 'always'),
      on: e.enabled !== false && e.disable !== true
    };
  };
  const walk = node => {
    if (!node) return;
    if (Array.isArray(node)) {
      node.forEach(item => {
        if (item && typeof item === 'object') {
          if (item.content != null || item.value != null || item.text != null) { const n = norm(item); if (n) found.push(n); }
          else walk(item);
        }
      });
      return;
    }
    if (typeof node === 'object') {
      if (node.entries && typeof node.entries === 'object') { walk(Array.isArray(node.entries) ? node.entries : Object.values(node.entries)); return; }
      if (node.data && typeof node.data === 'object') { walk(node.data); return; }
      if (node.character_book && node.character_book.entries) { walk(node.character_book.entries); return; }
      const vals = Object.values(node);
      if (vals.some(v => v && typeof v === 'object' && (v.content != null || v.comment != null))) {
        vals.forEach(v => { if (v && typeof v === 'object') { const n = norm(v); if (n) found.push(n); } });
      }
    }
  };
  walk(data);
  return found;
}

function getActiveWorldbookContext(userText = '') {
  if (!S.perms.worldbook || !S.wb.books.length) return '';
  const low = String(userText || '').toLowerCase();
  const out = [];
  for (const bk of S.wb.books) {
    if (!bk.on) continue;
    for (const e of bk.entries) {
      if (!e.on) continue;
      if (e.constant || (e.keys && e.keys.some(k => k && low.includes(k.toLowerCase())))) {
        out.push(`【${e.name}】\n${e.content}`);
      }
    }
  }
  return out.join('\n\n');
}

function looksLikeWorldbookJson(obj) {
  if (!obj || typeof obj !== 'object') return false;
  const hasCharFields = Boolean(obj.first_mes || obj.personality || obj.scenario || (obj.data && (obj.data.first_mes || obj.data.personality || obj.data.description)));
  return !hasCharFields && Boolean(obj.entries && typeof obj.entries === 'object');
}

function normalizeCharCard(obj, fallbackName = '新角色') {
  const d = obj.data && typeof obj.data === 'object' ? obj.data : obj;
  return {
    id: uid('ch'),
    name: String(d.name || obj.name || fallbackName).trim(),
    desc: String(d.description || obj.description || '').trim(),
    personality: String(d.personality || obj.personality || '').trim(),
    scenario: String(d.scenario || obj.scenario || '').trim(),
    firstMes: String(d.first_mes || obj.first_mes || '').trim(),
    sysPrompt: String(d.system_prompt || obj.system_prompt || '').trim(),
    avMedia: null,
    bookEntries: (d.character_book && d.character_book.entries) ? extractWBEntries(d.character_book) : []
  };
}
function parsePngCharaChunk(buf) {
  const bytes = new Uint8Array(buf), dv = new DataView(buf);
  if (bytes[0] !== 137 || bytes[1] !== 80) throw new Error('不是有效的 PNG 文件');
  let off = 8;
  while (off + 8 < bytes.length) {
    const len = dv.getUint32(off);
    const type = String.fromCharCode(bytes[off+4], bytes[off+5], bytes[off+6], bytes[off+7]);
    if (type === 'tEXt' || type === 'iTXt') {
      const chunk = bytes.slice(off + 8, off + 8 + len);
      const nul = chunk.indexOf(0);
      if (nul > 0) {
        const kw = new TextDecoder('latin1').decode(chunk.slice(0, nul));
        if (kw === 'chara' || kw === 'ccv3') {
          let b64 = '';
          if (type === 'tEXt') b64 = new TextDecoder('latin1').decode(chunk.slice(nul + 1));
          else {
            let p = nul + 3;
            while (p < chunk.length && chunk[p] !== 0) p++; p++;
            while (p < chunk.length && chunk[p] !== 0) p++; p++;
            b64 = new TextDecoder('utf-8').decode(chunk.slice(p));
          }
          const bin = atob(b64.trim());
          const arr = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
          return JSON.parse(new TextDecoder('utf-8').decode(arr));
        }
      }
    }
    if (type === 'IEND') break;
    off += 12 + len;
  }
  throw new Error('PNG 中未找到 chara 角色卡数据');
}

/* =========================================================
   API CLIENT (AbortController Timeout + SSE Flush + Honest Errors!)
   ========================================================= */
let _activeAbort = null;
function cancelActiveRequest() {
  if (_activeAbort) {
    try { _activeAbort.abort('user'); } catch {}
    _activeAbort = null;
  }
}

function buildApiUrl(base, path, proxy) {
  let b = String(base || '').trim().replace(/\/+$/, '');
  if (!b) return '';
  if (!/^https?:\/\//i.test(b)) b = 'https://' + b;
  let raw = b;
  if (path === '/models') raw = /\/v1$/i.test(b) ? b + '/models' : b + '/v1/models';
  else if (path === '/chat/completions') {
    if (/\/chat\/completions$/i.test(b)) raw = b;
    else raw = /\/v1$/i.test(b) ? b + '/chat/completions' : b + '/v1/chat/completions';
  } else raw = b + path;
  const px = String(proxy || '').trim();
  return px ? (px + encodeURIComponent(raw)) : raw;
}

function estimateMessagesChars(msgs) {
  return (msgs || []).reduce((s, m) => s + String(m.content || '').length, 0);
}

async function apiFetchModels(cfg, opts = {}) {
  const url = buildApiUrl(cfg.base, '/models', cfg.proxy);
  if (!url || !cfg.key) throw new Error('请先填写 API 地址与 Key');
  cancelActiveRequest();
  const ac = new AbortController(); _activeAbort = ac;
  let timedOut = false;
  const tm = setTimeout(() => { timedOut = true; ac.abort(); }, opts.timeoutMs || 22000);
  let r;
  try {
    r = await fetch(url, { headers: { Authorization: 'Bearer ' + cfg.key.trim() }, signal: ac.signal });
  } catch (e) {
    clearTimeout(tm); if (_activeAbort === ac) _activeAbort = null;
    if (timedOut) throw new Error(`拉取超时（超过 ${Math.round((opts.timeoutMs||22000)/1000)} 秒未响应）：当前网络慢或站点无回应`);
    if (e.name === 'AbortError') throw new Error('已取消拉取');
    const isFile = location.protocol === 'file:';
    throw new Error(`连接被中断或受跨域拦截（${e.message || 'Failed to fetch'}）。\n请求地址：${url.replace(/https?:\/\/[^?]+\?url=/,'[代理] ')}\n${isFile?'提示：本地 APK 对部分站子限制较严，可挂 GitHub Pages 或填写「跨域转发小桥」重试。':'提示：可填写下方「跨域转发小桥」绕过 CORS。'}`);
  }
  clearTimeout(tm); if (_activeAbort === ac) _activeAbort = null;
  if (!r.ok) {
    const raw = await r.text().catch(() => '');
    throw new Error(`HTTP ${r.status}：${raw.slice(0, 360) || '(空响应体)'}`);
  }
  const j = await r.json();
  const list = (j.data || j.models || []).map(x => x.id || x.name || x).filter(Boolean).map(String).sort();
  if (!list.length) throw new Error('接口已通，但模型列表为空，可手动填入模型名');
  return list;
}

function parseSseLine(rawLine, state) {
  const s = rawLine.trim();
  if (!s || s.startsWith(':') || !s.startsWith('data:')) return;
  const p = s.slice(5).trim();
  if (!p || p === '[DONE]') return;
  try {
    const j = JSON.parse(p);
    if (j.error) { state.err = j.error.message || JSON.stringify(j.error); return; }
    const d = j.choices?.[0]?.delta || {};
    if (d.content) state.out += d.content;
    if (d.reasoning_content || d.reasoning) state.thinkLen += (d.reasoning_content || d.reasoning).length;
    if (j.choices?.[0]?.message?.content && !state.out) state.out = j.choices[0].message.content;
  } catch {}
}

async function callLLM(messages, opts = {}) {
  const cfg = opts.useSub && S.api.subBase && S.api.subKey && S.api.subModel
    ? { base: S.api.subBase, key: S.api.subKey, model: S.api.subModel, proxy: S.api.proxy }
    : { base: S.api.base, key: S.api.key, model: S.api.model, proxy: S.api.proxy };

  const url = buildApiUrl(cfg.base, '/chat/completions', cfg.proxy);
  if (!url || !cfg.key || !cfg.model) throw new Error('请先在「设置 → API 配置」填写地址、Key 与模型');

  const wantStream = opts.stream !== undefined ? opts.stream : (S.api.stream !== false);
  const body = { model: cfg.model.trim(), messages, temperature: opts.temperature != null ? opts.temperature : (Number(S.api.temp) || 0.9) };
  if (wantStream) body.stream = true;

  cancelActiveRequest();
  const ac = new AbortController(); _activeAbort = ac;
  let timedOut = false;
  const timeoutMs = opts.timeoutMs || 95000;
  const tm = setTimeout(() => { timedOut = true; ac.abort(); }, timeoutMs);

  let r;
  try {
    r = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + cfg.key.trim() },
      body: JSON.stringify(body),
      signal: ac.signal
    });
  } catch (e) {
    clearTimeout(tm); if (_activeAbort === ac) _activeAbort = null;
    if (timedOut) throw new Error(`等待超时（${Math.round(timeoutMs/1000)}s）：建议开启「流式输出」、减小上下文或临时关掉过长世界书条目`);
    if (e.name === 'AbortError') throw new Error('已手动取消本次请求');
    throw new Error(`连接中断或被拦截（${e.message || 'Failed to fetch'}）。\n当前提示词约 ${estimateMessagesChars(messages)} 字符，${wantStream?'流式':'非流式'}。\n若仅非流式报错，请重新开启「流式输出」；若始终报错，可挂 GitHub Pages 或配 Cloudflare 转发小桥。`);
  }

  if (!r.ok) {
    clearTimeout(tm); if (_activeAbort === ac) _activeAbort = null;
    const errTxt = await r.text().catch(() => '');
    if (wantStream && opts._retry !== false && (r.status === 400 || r.status === 422)) {
      return callLLM(messages, { ...opts, stream: false, _retry: false });
    }
    throw new Error(`HTTP ${r.status}：\n${errTxt.slice(0, 500) || '(空响应体)'}`);
  }

  try {
    if (wantStream && r.body && r.body.getReader) {
      const ct = (r.headers.get('content-type') || '').toLowerCase();
      if (!ct.includes('event-stream')) {
        const raw = await r.text();
        try { const j = JSON.parse(raw); const txt = j.choices?.[0]?.message?.content; if (txt != null) return String(txt); } catch {}
        return raw;
      }
      const reader = r.body.getReader();
      const dec = new TextDecoder('utf-8');
      let buf = '';
      const st = { out:'', thinkLen:0, err:'' };
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        const lines = buf.split('\n'); buf = lines.pop() || '';
        for (const ln of lines) parseSseLine(ln, st);
        if (st.err) throw new Error(st.err);
        if (opts.onDelta) opts.onDelta(st.out, st.thinkLen);
      }
      /* Crucial flush for trailing SSE chunk without ending newline! */
      if (buf.trim()) parseSseLine(buf, st);
      if (st.err) throw new Error(st.err);
      if (!st.out.trim()) throw new Error('流式连接已结束，但返回的正文为空（可能是上游节点波动或思考超限）');
      return st.out;
    }

    const raw = await r.text();
    let j = null;
    try { j = JSON.parse(raw); } catch { return raw; }
    const content = j?.choices?.[0]?.message?.content;
    if (content == null || !String(content).trim()) throw new Error('返回异常/正文为空：' + raw.slice(0, 360));
    return String(content);
  } finally {
    clearTimeout(tm);
    if (_activeAbort === ac) _activeAbort = null;
  }
}

/* MiniMax TTS (Auto-completes /v1 -> /v1/t2a_v2, Timeout, base_resp & CORS diagnostics) */
function buildMiniMaxUrl(rawUrl, groupId) {
  let base = String(rawUrl || '').trim();
  if (!base) base = 'https://api.minimaxi.com/v1/t2a_v2';
  if (!/^https?:\/\//i.test(base)) base = 'https://' + base;
  let query = '';
  const qi = base.indexOf('?');
  if (qi >= 0) { query = base.slice(qi + 1); base = base.slice(0, qi); }
  base = base.replace(/\/+$/, '');
  if (!/\/t2a_v2$/i.test(base)) {
    if (/\/v1$/i.test(base)) base += '/t2a_v2';
    else base += '/v1/t2a_v2';
  }
  const params = new URLSearchParams(query);
  const gid = String(groupId || '').trim();
  if (gid && !params.has('GroupId')) params.set('GroupId', gid);
  const qs = params.toString();
  return qs ? `${base}?${qs}` : base;
}

async function synthesizeMiniMax(text, emotion = '', opts = {}) {
  const cfg = opts.cfg || S.tts;
  if (!opts.force && !cfg.enabled) return null;
  const cleanKey = String(cfg.key || '').trim().replace(/^Bearer\s+/i, '');
  const voiceId = String(cfg.voiceId || '').trim();
  if (!cleanKey || !voiceId) throw new Error('请先填写 MiniMax API Key 和 voice_id');

  const ep = buildMiniMaxUrl(cfg.url, cfg.groupId);
  const payload = {
    model: String(cfg.model || 'speech-2.8-hd').trim(),
    text: String(text || '').slice(0, 480),
    stream: false,
    output_format: 'hex',
    voice_setting: {
      voice_id: voiceId,
      speed: Number(cfg.speed) || 1.0,
      vol: 1.0,
      pitch: 0
    },
    audio_setting: { sample_rate: 32000, bitrate: 128000, format: 'mp3', channel: 1 }
  };
  if (emotion) payload.voice_setting.emotion = emotion;

  const px = String(S.api.proxy || '').trim();
  const url = px ? (px + encodeURIComponent(ep)) : ep;

  const ac = new AbortController();
  let timedOut = false;
  const tm = setTimeout(() => { timedOut = true; ac.abort(); }, opts.timeoutMs || 30000);
  let r;
  try {
    r = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + cleanKey
      },
      body: JSON.stringify(payload),
      signal: ac.signal
    });
  } catch (e) {
    clearTimeout(tm);
    if (timedOut) throw new Error(`语音请求超时（超过 ${Math.round((opts.timeoutMs||30000)/1000)}s）：\n实际地址：${ep}`);
    if (e.name === 'AbortError') throw new Error('已取消语音请求');
    throw new Error(`语音连接被中断或受跨域（CORS）拦截（${e.message || 'Failed to fetch'}）。\n实际请求地址：${ep}\n${px?'已使用跨域小桥但仍失败，请检查小桥地址是否可访问。':'若直连 MiniMax 被 WebView/浏览器拦下，可在「设置 → API 配置 → 跨域转发小桥」填入 Worker 地址后再试。'}`);
  }
  clearTimeout(tm);

  const raw = await r.text().catch(() => '');
  if (!r.ok) throw new Error(`TTS HTTP ${r.status}：\n实际地址：${ep}\n${raw.slice(0, 320) || '(空响应体)'}`);

  let j = null;
  try { j = JSON.parse(raw); } catch { throw new Error(`TTS 返回非 JSON：\n实际地址：${ep}\n${raw.slice(0, 260)}`); }
  if (j?.base_resp && Number(j.base_resp.status_code) !== 0) {
    throw new Error(`MiniMax 错误 ${j.base_resp.status_code}：${j.base_resp.status_msg || '未知错误'}\n实际地址：${ep}`);
  }
  const hex = j?.data?.audio;
  if (!hex || typeof hex !== 'string' || hex.length < 4) {
    throw new Error(`TTS 未返回音频数据：\n实际地址：${ep}\n${raw.slice(0, 260)}`);
  }
  const bytes = new Uint8Array(Math.floor(hex.length / 2));
  for (let i = 0; i < bytes.length; i++) bytes[i] = parseInt(hex.substr(i * 2, 2), 16);
  const dataUrl = await fileToDataUrl(new Blob([bytes], { type: 'audio/mp3' }));
  return saveMediaDataUrl(dataUrl, 'tts');
}

/* Image Generation Workshop */
async function generatePhoto(scenePrompt) {
  const c = S.imgApi;
  if (!c.enabled || !c.base || !c.key) return null;
  const today = todayStr();
  if (c.usedDate !== today) { c.usedDate = today; c.usedToday = 0; }
  if (c.dailyLimit > 0 && c.usedToday >= c.dailyLimit) { toast('已达今日生图上限'); return null; }
  const parts = [c.basePrompt, scenePrompt].filter(Boolean).join(', ');
  const fullPrompt = (c.negMode === 'soft' && c.negPrompt) ? `${parts}. avoid: ${c.negPrompt}` : parts;
  const rawUrl = buildApiUrl(c.base, '/images/generations', '');
  const url = (c.proxy || S.api.proxy) ? ((c.proxy || S.api.proxy) + encodeURIComponent(rawUrl)) : rawUrl;
  const sizeMap = { '1:1':'1024x1024', '3:4':'768x1024', '4:3':'1024x768', '9:16':'576x1024', '16:9':'1024x576' };
  const body = { model: c.model || 'gpt-image-1', prompt: fullPrompt, size: sizeMap[c.aspect] || '1024x1024', n: 1 };
  if (c.negMode === 'native' && c.negPrompt) body.negative_prompt = c.negPrompt;
  const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + c.key.trim() }, body: JSON.stringify(body) });
  if (!r.ok) { const t = await r.text().catch(() => ''); throw new Error(`生图 HTTP ${r.status}: ${t.slice(0, 220)}`); }
  const j = await r.json(), item = j.data?.[0];
  let dataUrl = item?.b64_json ? ('data:image/png;base64,' + item.b64_json) : (item?.url || null);
  if (!dataUrl) throw new Error('未返回图片数据');
  c.usedToday++; saveState();
  const mid = await saveMediaDataUrl(dataUrl, 'img');
  S.gallery.unshift({ id: uid('gl'), cat:'ai', tag:'TA拍的', mediaId: mid, cap: scenePrompt, ts: Date.now() });
  saveState(); return mid;
}

/* =========================================================
   NAVIGATION & 60fps ZERO-FLICKER iOS APP SWITCHER
   ========================================================= */
let curApp = 'home';
let openApps = [];

function openApp(id) {
  if (!id) id = 'home'; curApp = id;
  if (id !== 'home') { openApps = openApps.filter(x => x !== id); openApps.push(id); }
  document.querySelectorAll('.app-stage > .view').forEach(v => v.classList.remove('on'));
  const target = $('v-' + id); if (target) target.classList.add('on');
  closeSwitcher();
  if (typeof onAppOpened === 'function') onAppOpened(id);
  if (typeof syncFloatVinyl === 'function') syncFloatVinyl();
}

let _slotMeta = [], _rafSw = 0;
function cacheSwitcherSlots() {
  const slots = [...$('iosDeck').querySelectorAll('.ios-slot')];
  _slotMeta = slots.map(s => ({ card: s.querySelector('.ios-card'), cx: s.offsetLeft + s.offsetWidth * 0.5 }));
}
function applySwitcherParallax() {
  const deck = $('iosDeck'); if (!deck) return;
  const vc = deck.scrollLeft + deck.clientWidth * 0.5, span = Math.max(1, deck.clientWidth * 0.92);
  for (let i = 0; i < _slotMeta.length; i++) {
    const m = _slotMeta[i], c = m.card; if (!c || c._busy) continue;
    const d = (m.cx - vc) / span, ad = Math.min(1, Math.abs(d));
    c.style.transform = `translate3d(${(-d * 12).toFixed(2)}px,0,0) scale(${(1 - ad * 0.14).toFixed(4)})`;
    c.style.opacity = (1 - ad * 0.26).toFixed(3);
  }
}
function getAppPreviewLines(id) {
  if (id === 'wx') return [S.rooms.length ? `${S.rooms.length} 个会话` : '暂无会话'];
  if (id === 'music') { const t = S.music.tracks.find(x => x.id === S.music.curId) || S.music.tracks[0]; return [t ? t.title : '暂无曲目', t ? t.artist : '']; }
  if (id === 'mail') return [`共 ${S.mail.length} 封信件`];
  if (id === 'wb') return [`${S.wb.books.length} 本书夹`];
  if (id === 'pancake') return [`DAY ${S.saves.pancake.day}`, `¥ ${S.saves.pancake.coins}`];
  const meta = APP_CATALOG.find(a => a.id === id);
  return [meta ? meta.sub : '运行中'];
}
function renderDeck() {
  const inner = $('deckInner');
  $('swLbl').textContent = openApps.length ? `运行中 · ${openApps.length}` : '后台已清空';
  if (!openApps.length) { inner.innerHTML = '<div style="color:#fff;font-size:13px;width:220px;text-align:center;font-weight:600">后台已清空</div>'; _slotMeta = []; return; }
  inner.innerHTML = openApps.map(id => {
    const a = APP_CATALOG.find(x => x.id === id) || { n: id, bg: '#fff', fg: '#4f3a4a' };
    const lines = getAppPreviewLines(id);
    return `<div class="ios-slot" data-id="${id}"><div class="ios-card"><div class="ic-head"><span class="ic-badge" style="background:${a.bg};color:${a.fg}"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.1">${ICON_SVG[id] || ICON_SVG.store}</svg></span><span>${esc(a.n)}</span></div><div class="ic-screen" onclick="openApp('${id}')"><div class="ic-s-bar"><span>${esc(a.n)}</span><span style="opacity:.4">•••</span></div><div class="ic-s-body">${lines.map((l,i)=>`<div class="ic-line" style="${i===0?'background:var(--acc-soft)':''}">${esc(l)}</div>`).join('')}</div></div></div></div>`;
  }).join('');
  inner.querySelectorAll('.ios-slot').forEach(slot => {
    const card = slot.querySelector('.ios-card');
    let sx=0, sy=0, dy=0, t0=0, on=false, lk='';
    slot.addEventListener('touchstart', e => { sx=e.touches[0].clientX; sy=e.touches[0].clientY; dy=0; t0=Date.now(); on=true; lk=''; }, { passive: true });
    slot.addEventListener('touchmove', e => {
      if (!on) return;
      const mx=e.touches[0].clientX-sx, my=e.touches[0].clientY-sy;
      if (!lk && (Math.abs(mx)>8||Math.abs(my)>8)) lk = Math.abs(my)>Math.abs(mx)?'y':'x';
      if (lk!=='y') return; e.preventDefault(); card._busy=true; card.classList.remove('snap-back');
      dy=Math.min(0,my); card.style.transform=`translate3d(0,${dy}px,0) scale(${Math.max(0.82,1+dy/1100)})`; card.style.opacity=Math.max(0.18,1+dy/270);
    }, { passive: false });
    slot.addEventListener('touchend', () => {
      if (!on) return; on=false;
      if (lk==='y') {
        const vel=dy/Math.max(1,Date.now()-t0);
        if (dy<-85||vel<-0.45) {
          const id=slot.dataset.id; card.classList.add('killing');
          setTimeout(()=>{ slot.classList.add('collapsing'); openApps=openApps.filter(x=>x!==id); if(curApp===id)openApp('home'); setTimeout(renderDeck,260); },150);
          return;
        }
        card.classList.add('snap-back'); card._busy=false; applySwitcherParallax(); setTimeout(()=>card.classList.remove('snap-back'),300);
      }
      dy=0; lk='';
    }, { passive: true });
  });
  cacheSwitcherSlots(); applySwitcherParallax();
}
function openSwitcher() { renderDeck(); $('shell').classList.add('sw-open'); requestAnimationFrame(()=>{ $('iosDeck').scrollLeft=$('iosDeck').scrollWidth; cacheSwitcherSlots(); applySwitcherParallax(); }); }
function closeSwitcher() { $('shell').classList.remove('sw-open'); $('appStage').style.transform=''; $('appStage').style.borderRadius=''; $('appStage').style.opacity=''; $('iosSw').style.opacity=''; }
function clearAllApps() {
  if (!openApps.length) return closeSwitcher();
  const cards=[...document.querySelectorAll('.ios-card')];
  cards.forEach((c,i)=>{ c._busy=true; setTimeout(()=>c.classList.add('killing'),i*40); });
  setTimeout(()=>{ openApps=[]; openApp('home'); renderDeck(); setTimeout(closeSwitcher,260); }, 240+cards.length*40);
}
function bindHomeBarGesture() {
  const deck=$('iosDeck');
  deck.addEventListener('scroll',()=>{ if(_rafSw)return; _rafSw=requestAnimationFrame(()=>{_rafSw=0;applySwitcherParallax();}); },{passive:true});
  const hz=$('homeZone'), st=$('appStage'), sw=$('iosSw');
  let sy=0, t0=0, moved=false, tr=false;
  hz.addEventListener('touchstart',e=>{ sy=e.touches[0].clientY; t0=Date.now(); moved=false; tr=true; st.classList.add('dragging'); sw.classList.add('live'); renderDeck(); deck.scrollLeft=deck.scrollWidth; cacheSwitcherSlots(); applySwitcherParallax(); },{passive:true});
  hz.addEventListener('touchmove',e=>{ if(!tr)return; const dy=Math.min(0,e.touches[0].clientY-sy); if(Math.abs(dy)>6)moved=true; const p=Math.min(1,Math.abs(dy)/210); st.style.transform=`translate3d(0,${dy*0.4}px,0) scale(${1-p*0.32})`; st.style.borderRadius=(p*30)+'px'; st.style.opacity=String(1-p*0.52); sw.style.opacity=String(p*0.92); },{passive:true});
  const end=e=>{ if(!tr)return; tr=false; st.classList.remove('dragging'); sw.classList.remove('live'); const dy=(e.changedTouches?.[0]?.clientY??sy)-sy, vel=dy/Math.max(1,Date.now()-t0); st.style.transform=''; st.style.borderRadius=''; st.style.opacity=''; sw.style.opacity=''; if(!moved){ if(curApp==='home')openSwitcher(); else openApp('home'); } else if(dy<-48||vel<-0.32)openSwitcher(); };
  hz.addEventListener('touchend',end,{passive:true}); hz.addEventListener('touchcancel',end,{passive:true});
  hz.addEventListener('click',()=>{ if(!moved){ if(curApp==='home')openSwitcher(); else openApp('home'); } });
}

function exportThemePack() {
  const pack = { type:'warm-lamp-theme-v2', pal:S.pal, chatCss:S.chatCss||'', homePages:S.home.pages, iconColors:Object.fromEntries(Object.entries(S.home.customIcons||{}).map(([k,v])=>[k,{name:v.name,bg:v.bg}])) };
  const blob=new Blob([JSON.stringify(pack,null,2)],{type:'application/json'});
  const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='warm-lamp-theme.json'; a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),2000); toast('主题包已导出');
}
function exportFullBackup() {
  const blob=new Blob([JSON.stringify(S,null,2)],{type:'application/json'});
  const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=`warm-lamp-backup-${todayStr()}.json`; a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),2000); toast('配置备份已导出');
}
