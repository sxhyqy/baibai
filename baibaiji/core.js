/* 4/7 core.js — 存储、角色卡解析、世界书、工具权限引擎、API / TTS / 生图 / 隐形自主协议 */
const $ = id => document.getElementById(id);
const sv2 = (d, v = 24) => `<svg viewBox="0 0 ${v} ${v}">${d}</svg>`;
const uid = () => makeUid();
const nt = () => nowTime();
const ti = () => todayStr();
const esc = s => String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const dbet = (a, b) => Math.floor((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 864e5);
const slp = ms => new Promise(r => setTimeout(r, ms));
const fmt = s => isFinite(s) && s >= 0 ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}` : '0:00';

function toast(m) {
  const e = $('toast'); if (!e) return;
  e.textContent = m; e.classList.add('on');
  clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 2100);
}
function toolTip(m) { if (S.perms.showCall) toast(m); }
function dl(name, text, mime) {
  try {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: mime }));
    a.download = name; a.click();
    toast('已导出：' + name);
  } catch { toast('请在独立浏览器中导出'); }
}

function loadState() {
  const d = defState();
  try {
    const raw = localStorage.getItem(SK);
    if (!raw) return d;
    const p = JSON.parse(raw);
    return {
      ...d, ...p,
      sec: { ...d.sec, ...p.sec },
      pf: { ...d.pf, ...p.pf },
      v: { ...d.v, ...p.v },
      acc: { me: { ...d.acc.me, ...p.acc?.me }, ai: { ...d.acc.ai, ...p.acc?.ai } },
      perms: { ...d.perms, ...p.perms },
      api: { ...d.api, ...p.api },
      img: { ...d.img, ...p.img },
      pro: { ...d.pro, ...p.pro },
      bdg: { ...d.bdg, ...p.bdg },
      wb: { ...d.wb, ...p.wb },
      cy: { ...d.cy, ...p.cy },
      vl: { ...d.vl, ...p.vl },
      st: { mine: p.st?.mine || [], ai: p.st?.ai || [] },
      chars: p.chars?.length ? p.chars : d.chars,
      rooms: p.rooms?.length ? p.rooms : d.rooms,
      chapters: p.chapters?.length ? p.chapters : d.chapters
    };
  } catch { return d; }
}

let S = loadState();
let A = { h: null, m: null, p: null, wall: null, lwall: null, avM: null, avA: null, acM: null, acA: null, ref: null, ic: {} };
let sC = {}, pC = {}, mC = {}, aC = {};
let pinBuf = '', pendingBannerAction = null, pendingLockJump = null;

const sv = () => { try { localStorage.setItem(SK, JSON.stringify(S)); } catch {} };

/* IndexedDB for media, stickers, voice blobs, tracks */
function odb() {
  return new Promise((res, rej) => {
    try {
      const q = indexedDB.open(DBN, 1);
      q.onupgradeneeded = () => q.result.createObjectStore(STN);
      q.onsuccess = () => res(q.result);
      q.onerror = () => rej();
    } catch { rej(); }
  });
}
async function iset(k, v) {
  try {
    const db = await odb();
    return new Promise(r => { const tx = db.transaction(STN, 'readwrite'); tx.objectStore(STN).put(v, k); tx.oncomplete = () => r(1); tx.onerror = () => r(0); });
  } catch { return 0; }
}
async function iget(k) {
  try {
    const db = await odb();
    return new Promise(r => { const q = db.transaction(STN, 'readonly').objectStore(STN).get(k); q.onsuccess = () => r(q.result || null); q.onerror = () => r(null); });
  } catch { return null; }
}
async function idel(k) {
  try {
    const db = await odb();
    return new Promise(r => { const tx = db.transaction(STN, 'readwrite'); tx.objectStore(STN).delete(k); tx.oncomplete = () => r(1); tx.onerror = () => r(0); });
  } catch { return 0; }
}

/* Soft Audio & Optional Silent Keep-alive */
let actx = null, kaAudio = null;
function ensureAudioCtx() { if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)(); return actx; }
function tone(f, d = 0.25, v = 0.028, type = 'sine') {
  try {
    const c = ensureAudioCtx(), o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0.0008, c.currentTime);
    g.gain.exponentialRampToValueAtTime(v, c.currentTime + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + d);
    o.connect(g); g.connect(c.destination); o.start(); o.stop(c.currentTime + d + 0.02);
  } catch {}
}
function sealThump() { tone(135, 0.16, 0.075, 'triangle'); setTimeout(() => tone(620, 0.22, 0.022, 'sine'), 80); }
function setKeepAlive(on) {
  S.ka = on ? 1 : 0; sv();
  if (on) {
    if (!kaAudio) {
      kaAudio = new Audio('data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA');
      kaAudio.loop = true; kaAudio.volume = 0.01;
    }
    kaAudio.play().catch(() => toast('请轻点页面一次以启动保活'));
  } else if (kaAudio) { kaAudio.pause(); }
}

/* In-app Banner + Optional System Notification */
function showBanner(title, body, onClick) {
  $('banTitle').textContent = title;
  $('banBody').textContent = body;
  pendingBannerAction = onClick || null;
  $('banner').classList.add('on');
  clearTimeout(showBanner.t);
  showBanner.t = setTimeout(() => $('banner').classList.remove('on'), 4200);
  if (S.ntf && 'Notification' in window && Notification.permission === 'granted') {
    try { new Notification(title, { body }); } catch {}
  }
}
function onBannerClick() {
  $('banner').classList.remove('on');
  if (pendingBannerAction) { const fn = pendingBannerAction; pendingBannerAction = null; fn(); }
  else openWx('list');
}
function addLockNotif(app, text) {
  S.lns = [{ a: app, t: nt(), x: text }, ...(S.lns || [])].slice(0, 4);
  sv(); renderLockNotifs();
}

/* Characters & Rooms helpers */
const getChar = id => S.chars.find(c => c.id === id) || S.chars[0];
const getRoom = id => S.rooms.find(r => r.id === id) || S.rooms[0];

/* PNG chara metadata parser (SillyTavern V1/V2 cards) */
function parsePngChara(buf) {
  const bytes = new Uint8Array(buf);
  let pos = 8;
  while (pos + 8 <= bytes.length) {
    const len = ((bytes[pos] << 24) >>> 0) + (bytes[pos + 1] << 16) + (bytes[pos + 2] << 8) + bytes[pos + 3];
    const type = String.fromCharCode(bytes[pos + 4], bytes[pos + 5], bytes[pos + 6], bytes[pos + 7]);
    if (type === 'tEXt') {
      const chunk = bytes.slice(pos + 8, pos + 8 + len);
      const nul = chunk.indexOf(0);
      if (nul > 0) {
        const kw = new TextDecoder().decode(chunk.slice(0, nul));
        if (kw === 'chara') {
          const b64 = new TextDecoder().decode(chunk.slice(nul + 1));
          const bin = atob(b64), u8 = Uint8Array.from(bin, ch => ch.charCodeAt(0));
          return JSON.parse(new TextDecoder().decode(u8));
        }
      }
    }
    pos += 12 + len;
  }
  return null;
}

function importCharCard(ev, cb) {
  const f = ev.target.files?.[0]; if (!f) return;
  const r = new FileReader();
  const finish = (d, avatar) => {
    if (!d?.name) return toast('未识别到角色名');
    const tints = ['#e7edf4', '#f0e7ea', '#f3edd9', '#e5efe9', '#ece6f2'];
    const c = {
      id: uid(), name: String(d.name).trim(),
      initial: String(d.name).trim().slice(0, 1),
      tint: tints[S.chars.length % tints.length],
      desc: [d.description, d.personality, d.scenario, d.system_prompt].filter(Boolean).join('\n').trim(),
      avatar: avatar || ''
    };
    S.chars.push(c); sv();
    if (cb) cb();
    toast(`已导入角色「${c.name}」`);
  };
  if (f.name.toLowerCase().endsWith('.png')) {
    r.onload = () => {
      try {
        const raw = parsePngChara(r.result), d = raw?.data || raw;
        if (!d?.name) return toast('PNG 中未找到 chara 数据');
        const ir = new FileReader();
        ir.onload = () => finish(d, ir.result);
        ir.readAsDataURL(f);
      } catch { toast('PNG 解析失败'); }
    };
    r.readAsArrayBuffer(f);
  } else {
    r.onload = () => {
      try { const raw = JSON.parse(r.result); finish(raw?.data || raw, ''); }
      catch { toast('JSON 解析失败'); }
    };
    r.readAsText(f);
  }
  ev.target.value = '';
}

/* Schedule, Lunar & Cycle */
function getMoodByHour() {
  const h = new Date().getHours(); let m = SCHED[0][2];
  SCHED.forEach(([hh, , tx]) => { if (h >= hh) m = tx; });
  return m;
}
function getLunar(d) {
  try { return '农历' + new Intl.DateTimeFormat('zh-CN-u-ca-chinese', { month: 'short', day: 'numeric' }).format(d).replace(/.*年/, ''); }
  catch { return ''; }
}
function cyInfo() {
  const c = S.cy;
  if (!c.ls) return { p: '未设置', d: '--', t: '先填写上次开始日期', s: '' };
  const df = dbet(c.ls, ti()), ln = Math.max(18, +c.ln || 28), dr = Math.max(2, +c.dr || 5);
  const cd = ((df % ln) + ln) % ln + 1;
  const p = cd <= dr ? '经期中' : cd <= 12 ? '卵泡期' : cd <= 16 ? '排卵期' : '黄体期';
  return { p, d: 'D' + cd, t: cd <= dr ? `经期第 ${cd} 天 · 注意保暖少喝冰` : `周期第 ${cd} 天 · 约 ${ln - cd + 1} 天后`, s: `用户当前处于${p}（第${cd}天），请自然温柔关心。` };
}

/* Environment & Theme */
function setEnv(k) {
  S.env = k; document.body.dataset.env = k;
  const pill = $('envPill'); if (pill) pill.textContent = ENV_META[k] || '晴';
  document.querySelectorAll('#envPop button').forEach(b => b.classList.toggle('on', b.dataset.e === k));
  $('envPop')?.classList.remove('on');
  sv();
}
function toggleEnvPop(e) { e.stopPropagation(); $('envPop')?.classList.toggle('on'); }
document.addEventListener('click', () => $('envPop')?.classList.remove('on'));

function applyTheme() {
  const r = document.documentElement.style, v = S.v;
  r.setProperty('--wd', v.wd);
  r.setProperty('--ld', v.ld);
  r.setProperty('--psz', v.psz + 'px');
  r.setProperty('--plh', v.plh);
  r.setProperty('--pgp', v.pgp + 'px');
  $('wallLayer').style.backgroundImage = A.wall ? `url("${A.wall}")` : 'none';
  $('lockWallLayer').style.backgroundImage = (A.lwall || A.wall) ? `url("${A.lwall || A.wall}")` : 'none';
  $('ucc').textContent = v.cc || '';
  if (A.h) { $('imgHero').src = A.h; $('imgHero').style.display = 'block'; $('artHero').style.display = 'none'; }
  if (A.m) { $('imgMini').src = A.m; $('imgMini').style.display = 'block'; $('artMini').style.display = 'none'; }
  if (A.p) { $('imgPet').src = A.p; $('imgPet').style.display = 'block'; $('petRing').style.display = 'none'; }
  const pa = $('proseArea');
  if (pa) {
    pa.dataset.paper = v.paper || 'glass';
    pa.dataset.me = v.meStyle || 'card';
    pa.classList.toggle('ind', !!v.ind);
    pa.classList.toggle('hl', !!v.dhl);
  }
  syncHome();
}

function tick() {
  const d = new Date(), hm = nt(), wk = '日一二三四五六'[d.getDay()], md = `${d.getMonth() + 1}月${d.getDate()}日`, lu = getLunar(d);
  ['topClk', 'bigClk', 'lockClk'].forEach(id => { if ($(id)) $(id).textContent = hm; });
  if ($('dateTop')) $('dateTop').textContent = `${md} 星期${wk}`;
  if ($('dateSub')) $('dateSub').textContent = lu;
  if ($('lockDate')) $('lockDate').textContent = `${md} 星期${wk}${lu ? ' · ' + lu : ''}`;
  if (S.dn) {
    const h = d.getHours(), tg = (h >= 23 || h < 6) ? 'night' : 'day';
    if ((tg === 'night' && S.env !== 'night') || (tg === 'day' && S.env === 'night')) setEnv(tg);
  }
  if (typeof chkMails === 'function') chkMails();
}

/* Lock Screen */
function renderLockNotifs() {
  $('lockNotifs').innerHTML = (S.lns || []).slice(0, 2).map(n =>
    `<button class="lnf" onclick="pendingLockJump='wx';$('lockTip').textContent='解锁后直达微信'">
      <div class="row spb hint"><b style="color:var(--ink)">${esc(n.a)}</b><span>${esc(n.t)}</span></div>
      <div style="font-size:12px;margin-top:2px">${esc(n.x)}</div>
    </button>`).join('');
}
function lockNow() {
  pinBuf = ''; syncPinDots();
  $('lockWeather').textContent = S.sec.w || ENV_META[S.env];
  $('lockTip').textContent = `输入密码解锁（默认 ${S.sec.pin || '0101'}）`;
  renderLockNotifs();
  $('lockScr').classList.add('on');
}
function syncPinDots() { document.querySelectorAll('#pinDots i').forEach((e, i) => e.classList.toggle('on', i < pinBuf.length)); }
function pinPress(n) {
  if (pinBuf.length >= 4) return;
  pinBuf += n; syncPinDots(); tone(520 + (+n) * 18, 0.04, 0.02);
  if (pinBuf.length === 4) {
    if (pinBuf === (S.sec.pin || '0101').slice(0, 4)) {
      setTimeout(() => {
        $('lockScr').classList.remove('on'); pinBuf = ''; syncPinDots();
        if (pendingLockJump) { pendingLockJump = null; openWx('list'); }
        checkProactive();
      }, 100);
    } else {
      $('pinDots').classList.add('shake'); toast('密码不对');
      setTimeout(() => { $('pinDots').classList.remove('shake'); pinBuf = ''; syncPinDots(); }, 320);
    }
  }
}

/* Navigation & Popups */
function go(v) {
  document.querySelectorAll('.view').forEach(el => el.classList.remove('active'));
  const target = $('v-' + v); if (target) target.classList.add('active');
  closeDrawers(); closePop();
  if (v === 'home') syncHome();
  if (v === 'wx') renderWx();
  if (v === 'room') renderMsgs();
  if (v === 'theater') renderTheater();
  if (v === 'music') renderMusic();
  if (v === 'mail') renderMail();
  if (v === 'pol') renderPol();
  if (v === 'diary') renderDiary();
  if (v === 'rcpt') renderReceipt();
  if (v === 'box') renderBox();
  if (v === 'wb') renderWB();
  if (v === 'anni') renderAnni();
  if (v === 'cycle') renderCy();
  if (v === 'fav') renderFav();
}
function closePop() { $('mask').classList.remove('on'); $('ctx').classList.remove('on'); $('modal').classList.remove('on'); }
function openCtx(items) {
  $('ctx').innerHTML = items.map((x, i) => `<button class="pill ${x.dg ? 'dg' : ''}" id="cx_${i}">${esc(x.l)}</button>`).join('');
  items.forEach((x, i) => { $('cx_' + i).onclick = () => { closePop(); x.f(); }; });
  $('mask').classList.add('on'); $('ctx').classList.add('on');
}
function openModal(html) { $('modal').innerHTML = html; $('mask').classList.add('on'); $('modal').classList.add('on'); }
function bindLP(el, cb) {
  let t, sx = 0, sy = 0;
  el.oncontextmenu = e => { e.preventDefault(); cb(); };
  el.ontouchstart = e => { const q = e.touches[0]; sx = q.clientX; sy = q.clientY; t = setTimeout(() => { t = 0; cb(); }, 420); };
  el.ontouchmove = e => { const q = e.touches[0]; if (t && Math.hypot(q.clientX - sx, q.clientY - sy) > 10) { clearTimeout(t); t = 0; } };
  el.ontouchend = el.ontouchcancel = () => { if (t) clearTimeout(t); };
}

/* Worldbook & System Prompt (strictly respects Tool Permissions!) */
function matchedWB(txt = '') {
  if (!S.perms.wb || !S.wb.on || !S.wb.e.length) return '';
  const hit = S.wb.e.filter(e => e.on && e.c && (e.co || (e.k || []).some(k => k && txt.includes(k))))
    .sort((a, b) => (+b.p || 0) - (+a.p || 0));
  if (hit.length && S.perms.showCall) toolTip(`已检索世界书 ${hit.length} 条`);
  return hit.map(x => `【${x.n}】\n${x.c}`).join('\n\n').slice(0, 6200);
}

function buildSys(mode, room, txt = '', speakerChar = null) {
  const ch = speakerChar || (room ? getChar(room.members[0]) : getChar('c1'));
  const lines = [S.pf.sp];
  if (ch) lines.push(`【当前角色】${ch.name}\n${ch.desc || ''}`);
  if (S.perms.time) { lines.push(`【当前时间】${ti()} ${nt()} 星期${'日一二三四五六'[new Date().getDay()]} ${getLunar(new Date())}`); if (S.perms.showCall && /几点|时间|日期|早|晚/.test(txt)) toolTip(`已读取时间 · ${nt()}`); }
  else lines.push('【注意】当前无读取现实时间权限，如用户问时间请诚实表示不知道。');
  if (S.perms.weather) lines.push(`【窗景天气】${ENV_META[S.env]}`);
  if (S.perms.sched) lines.push(`【此刻行程】${getMoodByHour()}`);
  if (S.perms.cycle && S.cy.sh && S.cy.ls) lines.push(`【经期关怀】${cyInfo().s}`);
  const wb = matchedWB(txt);
  if (wb) lines.push(`【世界书】\n${wb}`);
  if (S.ns.length) lines.push('【备忘】\n' + S.ns.slice(0, 10).map(n => '- ' + n.t).join('\n'));
  if (S.api.xm && mode === 'online') {
    const chp = S.chapters.find(c => c.id === S.activeCh) || S.chapters[0];
    if (chp?.entries.length) lines.push('【近期剧场】\n' + chp.entries.slice(-3).map(e => `${e.role === 'me' ? S.pf.me : ch.name}: ${e.text.slice(0, 90)}`).join('\n'));
  }
  if (mode === 'online') {
    const proto = ['用口语短句，可用 ||| 拆成多条气泡。'];
    if (S.perms.recall) proto.push('害羞/嘴硬时可用 [recall:原本想说又撤回的话] 自行撤回。');
    if (S.perms.photo && S.img.on) proto.push('想拍当下画面报备时可用 [photo:简洁中文画面描述]。');
    if (S.perms.game) proto.push('想主动邀玩小游戏时可用 [game:ttt] 或 [game:quiz] / [game:rps] / [game:guess]。');
    if (S.perms.voice) proto.push('想发语音时用 [voice:情绪]文字[/voice]（情绪仅后台用）。');
    if (S.perms.sticker && S.st.ai.length) proto.push(`可用表情：[${S.st.ai.map(x => x.n).slice(0, 20).join('、')}]，输出 [sticker:名称]。`);
    if (S.perms.redpacket) proto.push('想发红包时可用 [redpacket:祝福语|金额]。');
    lines.push('【互动协议】' + proto.join(' '));
  } else if (mode === 'offline') {
    lines.push('【线下剧场】小说式细腻描写，对白用「」包裹。');
  } else {
    lines.push('【语音通话】回复 1~2 句自然口语短句。');
  }
  return lines.join('\n\n');
}

/* API, TTS & Image Gen */
const getEp = eco => (eco && S.api.ek && S.api.eb)
  ? { b: S.api.eb, k: S.api.ek, m: S.api.em || 'gpt-4o-mini' }
  : { b: S.api.lb, k: S.api.lk, m: S.api.lm || 'gpt-4o-mini' };

async function callLLM(msgs, eco = 0) {
  const ep = getEp(eco);
  if (!ep.k || !ep.b) throw new Error('请先在设置中填写 API 地址与 Key');
  const base = ep.b.trim().replace(/\/$/, '');
  const url = /\/chat\/completions$/i.test(base) ? base : (base.endsWith('/v1') ? base + '/chat/completions' : base + '/v1/chat/completions');
  const r = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + ep.k.trim() },
    body: JSON.stringify({ model: ep.m, messages: msgs, temperature: 0.85 })
  });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return (await r.json()).choices?.[0]?.message?.content || '';
}

async function fetchTTS(text, emo) {
  let u = (S.api.tu || 'https://api.minimaxi.com/v1/t2a_v2').trim();
  if (S.api.tg && !u.includes('GroupId=')) u += (u.includes('?') ? '&' : '?') + 'GroupId=' + encodeURIComponent(S.api.tg);
  const vs = { voice_id: S.api.tv.trim(), speed: +S.api.ts || 1, vol: 1, pitch: +S.api.tp || 0 };
  const emoMap = { 开心: 'happy', 温柔: 'calm', 害羞: 'calm', 难过: 'sad', 生气: 'angry' };
  if (emoMap[emo]) vs.emotion = emoMap[emo];
  const r = await fetch(u, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + S.api.tk.trim() },
    body: JSON.stringify({
      model: S.api.tm || 'speech-2.8-hd',
      text: String(text).replace(/（[^）]*）|\([^)]*\)/g, '') || text,
      stream: false,
      voice_setting: vs,
      audio_setting: { sample_rate: 32000, bitrate: 128000, format: 'mp3', channel: 1 }
    })
  });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  const hex = (await r.json())?.data?.audio;
  if (!hex) throw new Error('未返回音频');
  const bs = new Uint8Array(hex.length / 2);
  for (let i = 0; i < hex.length; i += 2) bs[i / 2] = parseInt(hex.substr(i, 2), 16);
  return new Blob([bs], { type: 'audio/mp3' });
}

async function callImageGen(scene) {
  const im = S.img;
  if (!S.perms.photo || !im.on || !im.url || !im.key) return null;
  if (im.dt !== ti()) { im.dt = ti(); im.cnt = 0; }
  if (im.cnt >= (+im.cap || 5)) { toast('已达今日生图上限'); return null; }
  im.cnt++; sv();
  toolTip('正在拍照报备…');
  const prompt = im.nm === 'soft' && im.neg ? `${im.base}，${scene}（画面避免：${im.neg}）` : `${im.base}，${scene}`;
  const body = { prompt, size: im.ratio || '1024x1024' };
  if (im.nm === 'native' && im.neg) body.negative_prompt = im.neg;
  const r = await fetch(im.url.trim(), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + im.key.trim() },
    body: JSON.stringify(body)
  });
  if (!r.ok) throw new Error('生图 HTTP ' + r.status);
  const d = await r.json();
  return d?.data?.[0]?.url || (d?.data?.[0]?.b64_json ? 'data:image/png;base64,' + d.data[0].b64_json : null);
}

/* Hidden Autonomous Protocol Parser */
async function parseAndDeliver(room, whoId, rawText) {
  const parts = String(rawText || '').split(/\|\|\|/).map(s => s.trim()).filter(Boolean);
  for (let i = 0; i < parts.length; i++) {
    if (i > 0) await slp(320);
    let seg = parts[i];
    const rcM = seg.match(/\[recall:([^\]]+)\]/i);
    if (rcM && S.perms.recall) {
      room.msgs.push({ id: uid(), role: 'ai', who: whoId, kind: 'recall', sec: rcM[1].trim(), time: nt() });
      toolTip('TA 撤回了一条消息');
      seg = seg.replace(rcM[0], '').trim();
      sv(); if (curRoomId === room.id) renderMsgs();
      if (!seg) continue;
    }
    const gmM = seg.match(/\[game:(ttt|quiz|rps|guess)\]/i);
    if (gmM && S.perms.game) {
      if (typeof launchGame === 'function') launchGame(gmM[1]);
      toolTip('TA 邀请你玩小游戏');
      seg = seg.replace(gmM[0], '').trim();
      if (!seg) continue;
    }
    const rpM = seg.match(/\[redpacket:([^|\]]+)(?:\|([0-9.]+))?\]/i);
    if (rpM && S.perms.redpacket) {
      room.msgs.push({
        id: uid(), role: 'ai', who: whoId, kind: 'rp',
        isGroup: room.type === 'group',
        total: +(rpM[2] || (room.type === 'group' ? 66.66 : 52.00)),
        note: rpM[1].trim(), opened: false, claims: [], time: nt()
      });
      seg = seg.replace(rpM[0], '').trim();
      sv(); if (curRoomId === room.id) renderMsgs();
      if (!seg) continue;
    }
    const phM = seg.match(/\[photo:([^\]]+)\]/i);
    if (phM && S.perms.photo && S.img.on) {
      try {
        const u = await callImageGen(phM[1].trim());
        if (u) {
          const mid = uid();
          room.msgs.push({ id: mid, role: 'ai', who: whoId, kind: 'img', src: u, time: nt() });
        }
      } catch (e) { toast('拍照失败：' + e.message); }
      seg = seg.replace(phM[0], '').trim();
      sv(); if (curRoomId === room.id) renderMsgs();
      if (!seg) continue;
    }
    const smM = seg.match(/\[sticker:([^\]]+)\]/i);
    if (smM && S.perms.sticker) {
      const nm = smM[1].trim();
      const fd = S.st.ai.find(x => x.n === nm || x.n.includes(nm) || nm.includes(x.n));
      if (fd) room.msgs.push({ id: uid(), role: 'ai', who: whoId, kind: 'stk', sid: fd.id, text: `[表情:${fd.n}]`, time: nt() });
      seg = seg.replace(smM[0], '').trim();
      sv(); if (curRoomId === room.id) renderMsgs();
      if (!seg) continue;
    }
    const vcM = seg.match(/\[voice(?::([^\]]+))?\]([\s\S]*?)\[\/voice\]/i);
    if (vcM && S.perms.voice) {
      const bf = seg.replace(vcM[0], '').trim();
      if (bf) room.msgs.push({ id: uid(), role: 'ai', who: whoId, kind: 'text', text: bf, time: nt() });
      const vo = { id: uid(), role: 'ai', who: whoId, kind: 'voice', emo: (vcM[1] || '温柔').trim(), text: vcM[2].trim(), unread: true, showText: false, time: nt() };
      room.msgs.push(vo);
      sv(); if (curRoomId === room.id) renderMsgs();
      if (!S.api.lz && S.api.tk && S.api.tv) playVoice(vo, true);
      continue;
    }
    room.msgs.push({ id: uid(), role: 'ai', who: whoId, kind: 'text', text: seg, time: nt() });
    sv(); if (curRoomId === room.id) renderMsgs();
  }
}

/* Proactive Messaging & Moments */
function checkProactive() {
  const p = S.pro;
  if (!p.on || !getEp(1).k) return;
  if (p.dt === ti() && p.cnt >= (+p.cap || 6)) return;
  if ((Date.now() - (p.ts || 0)) / 6e4 >= (+p.min || 45)) triggerProactive(Math.random() < 0.65 ? 'msg' : 'moment');
}
async function triggerProactive(kind) {
  const p = S.pro;
  if (p.dt !== ti()) { p.dt = ti(); p.cnt = 0; }
  p.cnt++; p.ts = Date.now();
  const room = S.rooms[0], ch = getChar(room.members[0]);
  if (kind === 'moment') {
    await aiPostMoment(true);
    S.bdg.m = (S.bdg.m || 0) + 1;
    addLockNotif('朋友圈', `${ch.name} 发了一条新动态`);
    showBanner('朋友圈', `${ch.name} 发了一条新动态`, () => openWx('moments'));
  } else {
    let txt = '抬头看了一眼时间，突然有点想你啦。';
    try {
      if (getEp(1).k) txt = (await callLLM([{ role: 'system', content: buildSys('online', room, '', ch) + '\n现在请你主动发一句消息找对方。' }, { role: 'user', content: '主动开启一句轻松的问候' }], 1)).split('|||')[0].trim() || txt;
    } catch {}
    room.msgs.push({ id: uid(), role: 'ai', who: ch.id, kind: 'text', text: txt, time: nt() });
    const inRoom = $('v-room').classList.contains('active') && curRoomId === room.id;
    if (!inRoom) { S.bdg.c = (S.bdg.c || 0) + 1; showBanner(ch.name, txt, () => openRoom(room.id)); }
    addLockNotif(ch.name, txt);
    if (inRoom) renderMsgs();
  }
  sv(); syncBadge();
}

function upHomePhoto(k, ev) {
  const f = ev.target.files?.[0]; if (!f) return;
  const r = new FileReader();
  r.onload = async () => { A[k] = r.result; await iset('ph_' + k, r.result); applyTheme(); toast('已换上新照片'); };
  r.readAsDataURL(f); ev.target.value = '';
}
function upAsset(k, ev, cb) {
  const f = ev.target.files?.[0]; if (!f) return;
  const r = new FileReader();
  r.onload = async () => { A[k] = r.result; await iset(k, r.result); applyTheme(); if (cb) cb(); toast('已更新'); };
  r.readAsDataURL(f); ev.target.value = '';
}
