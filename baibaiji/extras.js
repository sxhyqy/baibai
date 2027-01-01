/* 6/7 extras.js — 磁带播放器（修复歌词自由滑动）、慢邮动画、拍立得、日记、小票、百宝箱、世界书、纪念日、经期 */

/* === 1. Cassette Music Player (Smooth scroll, no snap-back!) === */
const DEMO_TRACK = { id: 'demo', t: '暖灯夜曲（试听）', s: 'demo', dur: 40, l: DEMO_LYR };
const DEMO_MEL = [523.25, 659.25, 783.99, 659.25, 587.33, 659.25, 783.99, 880, 783.99, 659.25, 523.25, 587.33];
let audioEl = new Audio(), trackCache = {}, isPlaying = false, demoSec = 0, demoTimer = null;
let parsedLyr = [], lastLyrIdx = -1, userScrollUntil = 0, lyrBound = false;

function allTracks() { return [DEMO_TRACK, ...(S.tr || [])]; }
function getCurTrack() { const list = allTracks(); return list.find(x => x.id === S.ct) || list[0]; }

function parseLrc(raw) {
  return String(raw || '').split('\n').map(s => s.trim()).filter(Boolean).map(line => {
    const m = line.match(/^\[(\d+):(\d+(?:\.\d+)?)\]\s*(.*)$/);
    return m ? { t: +m[1] * 60 + +m[2], x: m[3] } : { t: null, x: line };
  });
}

function bindLyricEvents() {
  if (lyrBound || !$('lyrBox')) return;
  lyrBound = true;
  ['touchstart', 'wheel', 'pointerdown'].forEach(ev => {
    $('lyrBox').addEventListener(ev, () => {
      userScrollUntil = Date.now() + 4500;
      $('lyrSnap')?.classList.add('show');
    }, { passive: true });
  });
}

function buildLyricsDOM() {
  const box = $('lyrBox'); if (!box) return;
  bindLyricEvents(); lastLyrIdx = -1;
  box.innerHTML = parsedLyr.length
    ? parsedLyr.map((l, i) => `<div class="lyr-line" data-i="${i}" onclick="jumpLyric(${i})">${esc(l.x)}</div>`).join('')
    : '<div class="lyr-line">这盘磁带还没填歌词～</div>';
}

function snapToCurrent() {
  userScrollUntil = 0; $('lyrSnap')?.classList.remove('show');
  const box = $('lyrBox'), el = box?.querySelector('.lyr-line.cur');
  if (el) box.scrollTo({ top: Math.max(0, el.offsetTop - box.clientHeight / 2 + 16), behavior: 'smooth' });
}

function jumpLyric(i) {
  const t = getCurTrack(), line = parsedLyr[i]; if (!line || line.t === null) return;
  if (t.s === 'demo') { demoSec = line.t; syncMusicTime(demoSec, t.dur); }
  else if (audioEl.duration) audioEl.currentTime = line.t;
  userScrollUntil = 0; $('lyrSnap')?.classList.remove('show');
}

function syncMusicTime(cur, dur) {
  const pct = dur > 0 ? Math.min(100, Math.max(0, cur / dur * 100)) : 0;
  if ($('progRange')) { $('progRange').value = pct; $('progRange').style.setProperty('--pct', pct + '%'); }
  if ($('curTxt')) $('curTxt').textContent = fmt(cur);
  if ($('durTxt')) $('durTxt').textContent = fmt(dur);
  if ($('rollL')) $('rollL').style.transform = `scale(${1.18 - pct * 0.0046})`;
  if ($('rollR')) $('rollR').style.transform = `scale(${0.72 + pct * 0.0046})`;
  if (!parsedLyr.length) return;
  let act = 0;
  if (parsedLyr.some(l => l.t !== null)) parsedLyr.forEach((l, i) => { if (l.t !== null && cur >= l.t) act = i; });
  else if (dur > 0) act = Math.min(parsedLyr.length - 1, Math.floor(cur / dur * parsedLyr.length));
  if (act !== lastLyrIdx) {
    lastLyrIdx = act;
    $('lyrBox')?.querySelectorAll('.lyr-line').forEach((el, i) => el.classList.toggle('cur', i === act));
    if ($('wgTrackLyr')) $('wgTrackLyr').textContent = parsedLyr[act]?.x || getCurTrack().t;
    if (Date.now() > userScrollUntil) {
      $('lyrSnap')?.classList.remove('show');
      const box = $('lyrBox'), el = box?.querySelector('.lyr-line.cur');
      if (el && $('v-music')?.classList.contains('active')) {
        box.scrollTo({ top: Math.max(0, el.offsetTop - box.clientHeight / 2 + 16), behavior: 'smooth' });
      }
    }
  } else if (Date.now() > userScrollUntil) {
    $('lyrSnap')?.classList.remove('show');
  }
}

function syncPlayBtns() {
  $('casStage')?.classList.toggle('playing', isPlaying);
  $('homeMusicWg')?.classList.toggle('playing', isPlaying);
  if ($('btnPlay')) $('btnPlay').innerHTML = isPlaying ? PAUSE_SVG : PLAY_SVG;
  if ($('wgPlayBtn')) $('wgPlayBtn').innerHTML = isPlaying ? PAUSE_SVG : PLAY_SVG;
  if ($('btnDemoTop')) $('btnDemoTop').textContent = isPlaying ? '暂停' : '试听';
}

function stopMusic() { clearInterval(demoTimer); demoTimer = null; audioEl.pause(); isPlaying = false; }

async function loadTrackSrc(t) {
  if (t.s === 'demo') return;
  if (t.s === 'url') { audioEl.src = t.url; return; }
  if (!trackCache[t.id]) {
    const rec = await iget('tk_' + t.id);
    if (!rec) return toast('未找到本地音频');
    trackCache[t.id] = URL.createObjectURL(new Blob([rec.bf], { type: rec.tp || 'audio/mpeg' }));
  }
  audioEl.src = trackCache[t.id];
}

async function togTrack() {
  const t = getCurTrack();
  if (isPlaying) { stopMusic(); return syncPlayBtns(); }
  isPlaying = true; syncPlayBtns();
  if (t.s === 'demo') {
    let idx = Math.floor(demoSec / 2) % DEMO_MEL.length;
    tone(DEMO_MEL[idx], 0.95, 0.026);
    demoTimer = setInterval(() => {
      demoSec += 0.5;
      if (Math.round(demoSec * 2) % 2 === 0) { idx = (idx + 1) % DEMO_MEL.length; tone(DEMO_MEL[idx], 0.9, 0.022); }
      if (demoSec >= t.dur) demoSec = 0;
      syncMusicTime(demoSec, t.dur);
    }, 500);
  } else {
    if (!audioEl.src) await loadTrackSrc(t);
    audioEl.play().catch(() => { isPlaying = false; syncPlayBtns(); toast('请再轻点一次播放'); });
  }
}

function playDemoQuick() {
  if (S.ct !== 'demo') { stopMusic(); S.ct = 'demo'; demoSec = 0; sv(); renderMusic(); }
  togTrack();
}

async function selectTrack(id, auto = false) {
  stopMusic(); S.ct = id; sv();
  await renderMusic();
  if (auto) togTrack();
}

function stepTrack(dir) {
  const list = allTracks(), i = list.findIndex(x => x.id === S.ct);
  selectTrack(list[(i + dir + list.length) % list.length].id, true);
}

function onSeek(pct) {
  const t = getCurTrack();
  if (t.s === 'demo') { demoSec = (pct / 100) * t.dur; syncMusicTime(demoSec, t.dur); }
  else if (audioEl.duration) audioEl.currentTime = (pct / 100) * audioEl.duration;
}

async function uploadTrack(ev) {
  const f = ev.target.files?.[0]; if (!f) return;
  const id = uid(), bf = await f.arrayBuffer();
  await iset('tk_' + id, { bf, tp: f.type || 'audio/mpeg' });
  S.tr.push({ id, t: $('inpTrkName').value.trim() || f.name.replace(/\.[^.]+$/, ''), s: 'file', l: $('inpTrkLyr').value });
  $('inpTrkName').value = ''; $('inpTrkLyr').value = '';
  sv(); await selectTrack(id, false); toast('已加入歌单'); ev.target.value = '';
}

async function addUrlTrack() {
  const url = $('inpTrkUrl').value.trim(); if (!url) return toast('请先粘贴直链或上传音频');
  const id = uid();
  S.tr.push({ id, t: $('inpTrkName').value.trim() || '新旋律', s: 'url', url, l: $('inpTrkLyr').value });
  $('inpTrkName').value = ''; $('inpTrkUrl').value = ''; $('inpTrkLyr').value = '';
  sv(); await selectTrack(id, false); toast('已加入歌单');
}

async function delTrack(id) {
  if (S.ct === id) { stopMusic(); S.ct = 'demo'; }
  S.tr = S.tr.filter(x => x.id !== id);
  await idel('tk_' + id); delete trackCache[id];
  sv(); renderMusic();
}

async function renderMusic() {
  const t = getCurTrack();
  if ($('tapeTitle')) $('tapeTitle').textContent = t.t;
  if ($('wgTrackTitle')) $('wgTrackTitle').textContent = t.t;
  parsedLyr = parseLrc(t.l);
  buildLyricsDOM();
  if (t.s === 'demo') syncMusicTime(demoSec, t.dur);
  else { if (!audioEl.src) await loadTrackSrc(t); syncMusicTime(audioEl.currentTime || 0, audioEl.duration || 0); }
  if ($('trkList')) {
    $('trkList').innerHTML = allTracks().map(x =>
      `<div class="g-card" style="padding:10px 13px;flex-direction:row;align-items:center;justify-content:space-between;${x.id === t.id ? 'background:var(--gh)' : ''}">
        <button class="el" style="flex:1;text-align:left;font-size:13px;font-weight:${x.id === t.id ? '600' : '400'}" onclick="selectTrack('${x.id}',true)">${esc(x.t)}</button>
        ${x.s === 'demo' ? '<span class="hint">内置</span>' : `<button class="hint" onclick="delTrack('${x.id}')">删</button>`}
      </div>`).join('');
  }
  syncPlayBtns();
}
audioEl.ontimeupdate = () => syncMusicTime(audioEl.currentTime || 0, audioEl.duration || 0);
audioEl.onended = () => stepTrack(1);

/* === 2. Slow Mail (Fold -> Flap -> Seal -> Fly Animation + Draft) === */
let mailTab = 'w', mailPaper = 'p-cream', mailWax = '#60738a', mailDelay = 5;
const MAIL_DRAFT_KEY = 'pt_glass_mail_draft';

function saveMailDraft() {
  try { localStorage.setItem(MAIL_DRAFT_KEY, JSON.stringify({ t: $('mailTitle')?.value || '', b: $('mailBody')?.value || '' })); } catch {}
}
function loadMailDraft() {
  try { const d = JSON.parse(localStorage.getItem(MAIL_DRAFT_KEY) || 'null'); if (d && $('mailTitle')) { $('mailTitle').value = d.t || ''; $('mailBody').value = d.b || ''; } } catch {}
}
function setMailTab(t) { mailTab = t; renderMail(); }

function chkMails() {
  let hit = false;
  (S.mails || []).forEach(m => {
    if (m.st === 'tr' && Date.now() >= m.et) {
      deliverMail(m.id, true); hit = true;
    }
  });
  if (hit && $('v-mail')?.classList.contains('active')) renderMail();
}

function renderMail() {
  $('mtW')?.classList.toggle('on', mailTab === 'w');
  $('mtB')?.classList.toggle('on', mailTab === 'b');
  if ($('mailCnt')) $('mailCnt').textContent = S.mails.length + ' 封';
  S.bdg.ml = 0; sv(); syncBadge();
  const body = $('mailBody'); if (!body) return;
  if (mailTab === 'w') {
    const ppBg = mailPaper === 'p-grid' ? '#fcfcfc linear-gradient(rgba(123,159,173,0.12) 1px,transparent 1px),linear-gradient(90deg,rgba(123,159,173,0.12) 1px,transparent 1px);background-size:20px 20px' : (mailPaper === 'p-wave' ? 'linear-gradient(180deg,#f8fbfd,#f7eff3)' : '#fffaf2');
    body.innerHTML = `<div class="g-card">
      <div class="row spb">
        <div class="row" style="gap:5px">${[['p-cream', '奶油笺'], ['p-grid', '素格纸'], ['p-wave', '水波纸']].map(([k, l]) => `<button class="pill ${mailPaper === k ? 'dk' : ''}" onclick="mailPaper='${k}';renderMail()">${l}</button>`).join('')}</div>
        <span style="width:26px;height:26px;border-radius:50%;background:${mailWax};color:#fff;font-size:11px;font-weight:700;display:inline-flex;align-items:center;justify-content:center">${esc(S.pf.me.slice(0, 1))}</span>
      </div>
      <div class="row" style="gap:8px"><span class="hint">火漆：</span>${['#60738a', '#c97288', '#c6755e', '#d96b6b'].map(c => `<button onclick="mailWax='${c}';renderMail()" style="width:22px;height:22px;border-radius:50%;background:${c};border:2px solid ${mailWax === c ? 'var(--ink)' : '#fff'}"></button>`).join('')}</div>
      <select class="sel" onchange="mailDelay=+this.value">
        <option value="5" ${mailDelay === 5 ? 'selected' : ''}>体验加急（5 秒送达）</option>
        <option value="1800" ${mailDelay === 1800 ? 'selected' : ''}>短途慢邮（约 20 分~1 小时）</option>
        <option value="21600" ${mailDelay === 21600 ? 'selected' : ''}>温柔慢递（约 6 小时~1 天）</option>
      </select>
      <input class="inp" id="mailTitle" placeholder="信件抬头" oninput="saveMailDraft()" />
      <textarea class="ta" id="mailBodyInp" style="min-height:130px;background:${ppBg};color:#3d3530" placeholder="慢慢写吧，未寄出前会自动存草稿…" oninput="saveMailDraft()"></textarea>
      <button class="pill dk" style="align-self:center;padding:8px 26px" onclick="sendMailAnimated()">盖火漆 · 寄出</button>
    </div>`;
    try { const d = JSON.parse(localStorage.getItem(MAIL_DRAFT_KEY) || 'null'); if (d) { $('mailTitle').value = d.t || ''; $('mailBodyInp').value = d.b || ''; } } catch {}
  } else {
    body.innerHTML = S.mails.map(m => {
      if (m.st === 'tr') {
        const pct = Math.max(12, Math.min(95, Math.round((1 - Math.max(0, m.et - Date.now()) / ((m.dr || 5) * 1000)) * 100)));
        return `<div class="g-card">
          <div class="row spb"><b class="lbl">${esc(m.ti)}</b><span class="hint">邮寄中</span></div>
          <div style="height:6px;border-radius:99px;background:rgba(100,110,130,.15);overflow:hidden"><i style="display:block;height:100%;width:${pct}%;background:#60738a;border-radius:99px"></i></div>
          <div class="hint">正在穿过晚风寄往 ${esc(getChar(S.rooms[0]?.members[0]).name)}</div>
          <button class="pill" style="align-self:flex-start" onclick="deliverMail('${m.id}',false)">邮差加急（立刻拆回信）</button>
        </div>`;
      }
      return `<div class="g-card">
        <div class="row spb"><b class="lbl">${esc(m.ti)}</b><span style="width:24px;height:24px;border-radius:50%;background:${m.wx || '#60738a'};color:#fff;font-size:10.5px;font-weight:700;display:inline-flex;align-items:center;justify-content:center">${esc((m.fr || 'T').slice(0, 1))}</span></div>
        <div style="font-size:13px;line-height:1.75;white-space:pre-wrap">${esc(m.bd)}</div>
        <div class="hint" style="text-align:right">${esc(m.fr)} · ${esc(m.tm)}</div>
        ${(m.rp || []).map(r => `<div style="padding-top:7px;border-top:1px solid var(--ln);font-size:12.5px"><b>${esc(r.w)}：</b>${esc(r.t)}</div>`).join('')}
        <div class="row" style="flex-wrap:nowrap"><input class="inp" id="mrp_${m.id}" placeholder="再写一句…" onkeydown="if(event.key==='Enter')replyMail('${m.id}')" /><button class="pill" onclick="replyMail('${m.id}')">回信</button></div>
      </div>`;
    }).join('');
  }
}

function sendMailAnimated() {
  const title = $('mailTitle')?.value.trim() || '一封慢邮';
  const bd = $('mailBodyInp')?.value.trim();
  if (!bd) return toast('信纸还是空的呀');
  const dr = mailDelay === 5 ? 5 : Math.round(mailDelay * (0.5 + Math.random()));
  const st = $('mailStage');
  $('animMailTitle').textContent = title;
  $('animWax').style.background = mailWax;
  $('animWax').textContent = S.pf.me.slice(0, 1);
  st.className = 'mail-stage open';
  $('mailAnimTxt').textContent = '正在折好信纸…';
  setTimeout(() => st.classList.add('f1'), 120);
  setTimeout(() => { st.classList.add('f2'); $('mailAnimTxt').textContent = '合上信封…'; }, 700);
  setTimeout(() => { st.classList.add('f3'); sealThump(); $('mailAnimTxt').textContent = '盖好火漆印章'; }, 1220);
  setTimeout(() => { st.classList.add('f4'); $('mailAnimTxt').textContent = '乘风飞进邮筒啦'; }, 1820);
  setTimeout(() => {
    st.className = 'mail-stage';
    const id = 'm' + Date.now();
    S.mails.unshift({ id, pp: mailPaper, wx: mailWax, ti: title, bd, st: 'tr', dr, et: Date.now() + dr * 1000, fr: S.pf.me, tm: nt(), rp: [] });
    try { localStorage.removeItem(MAIL_DRAFT_KEY); } catch {}
    sv(); mailTab = 'b'; renderMail();
    if (dr <= 10) setTimeout(() => deliverMail(id, false), dr * 1000);
  }, 2750);
}

async function deliverMail(id, silent) {
  const m = S.mails.find(x => x.id === id); if (!m || m.st === 'ok') return;
  m.st = 'ok';
  const ch = getChar(S.rooms[0]?.members[0]);
  let rp = '收到你的信啦！我已经读完用细绳系好收着了。';
  try {
    if (getEp(1).k) rp = (await callLLM([{ role: 'system', content: buildSys('online', S.rooms[0], m.bd, ch) + '\n以回信口吻温柔回复这封信（2~4句）。' }, { role: 'user', content: `信题：${m.ti}\n${m.bd}` }], 1)).trim() || rp;
  } catch {}
  m.rp = m.rp || []; m.rp.push({ w: ch.name, t: rp });
  S.bdg.ml = (S.bdg.ml || 0) + 1;
  addLockNotif('慢邮信箱', `收到 ${ch.name} 的回信`);
  showBanner('慢邮信箱', `收到 ${ch.name} 的回信`, () => go('mail'));
  sv(); syncBadge();
  if (!silent && $('v-mail')?.classList.contains('active')) renderMail();
}

function replyMail(id) {
  const el = $('mrp_' + id), v = el?.value.trim(); if (!v) return;
  const m = S.mails.find(x => x.id === id); if (!m) return;
  m.rp.push({ w: S.pf.me, t: v }); sv(); renderMail();
}

/* === 3. Polaroid 3D Flip Album === */
let tmpPolImg = null;
function openPolModal() {
  tmpPolImg = null;
  openModal(`<b>新拍一张拍立得</b>
    <label class="pill up" style="align-self:flex-start">选照片<input type="file" accept="image/*" onchange="pickPolFile(event)" /></label>
    <img id="polPre" style="max-width:110px;border-radius:8px;display:none" alt="" />
    <input class="inp" id="polTit" placeholder="标题" />
    <textarea class="ta" id="polBak" placeholder="背面悄悄话…"></textarea>
    <button class="pill dk" onclick="savePol()">冲印收藏</button>`);
}
function pickPolFile(ev) {
  const f = ev.target.files?.[0]; if (!f) return;
  const r = new FileReader();
  r.onload = () => { tmpPolImg = r.result; if ($('polPre')) { $('polPre').src = r.result; $('polPre').style.display = 'block'; } };
  r.readAsDataURL(f); ev.target.value = '';
}
async function savePol() {
  const id = uid(), hi = !!tmpPolImg;
  if (hi) { pC[id] = tmpPolImg; await iset('pl_' + id, tmpPolImg); tmpPolImg = null; }
  S.pols.unshift({ id, d: ti(), ti: $('polTit').value.trim() || '今日瞬间', bk: $('polBak').value.trim() || '想留住这一秒的光影。', hi });
  closePop(); sv(); renderPol();
}
async function renderPol() {
  for (const p of S.pols) if (p.hi && !pC[p.id]) { const d = await iget('pl_' + p.id); if (d) pC[p.id] = d; }
  const g = $('polGrid'); if (!g) return; g.innerHTML = '';
  const ch = getChar(S.rooms[0]?.members[0]);
  S.pols.forEach(p => {
    const w = document.createElement('div'); w.className = 'pls';
    w.onclick = () => w.firstChild.classList.toggle('fl');
    w.innerHTML = `<div class="plc"><div class="plf"><div style="flex:1;border-radius:6px;overflow:hidden;background:#e4eaf1;display:flex;align-items:center;justify-content:center;color:#93a1b5">${pC[p.id] ? `<img src="${pC[p.id]}" style="width:100%;height:100%;object-fit:cover" alt="" />` : 'PHOTO'}</div><div class="el" style="text-align:center;font-size:10.5px;margin-top:5px;font-weight:600">${esc(p.ti)}</div></div><div class="plf plb"><div><span class="hint">${p.d}</span><p style="margin:6px 0 0">${esc(p.bk)}</p></div><span class="hint" style="text-align:right">— ${esc(ch.name)}</span></div></div>`;
    bindLP(w, () => openCtx([{ l: '删除照片', dg: 1, f: () => { S.pols = S.pols.filter(x => x.id !== p.id); idel('pl_' + p.id); sv(); renderPol(); } }]));
    g.appendChild(w);
  });
}

/* === 4. Diary + Sticky Notes === */
function renderDiary() {
  $('diaryList').innerHTML = S.dry.map((x, i) => `<div class="g-card">
    <div class="row spb"><b class="lbl">${esc(x.ti)}</b><span class="hint">${x.d}</span></div>
    <div style="font-size:13px;line-height:1.7;white-space:pre-wrap">${esc(x.bd)}</div>
    ${(x.ns || []).map(n => `<div class="hint" style="padding:5px 9px;border-radius:9px;background:var(--gh)">批注：${esc(n)}</div>`).join('')}
    <div class="row" style="flex-wrap:nowrap"><input class="inp" id="dn_${i}" placeholder="贴一张批注…" onkeydown="if(event.key==='Enter')addDiaryNote(${i})" /><button class="pill" onclick="addDiaryNote(${i})">贴</button></div>
  </div>`).join('');
}
function addDiaryNote(i) {
  const el = $('dn_' + i), v = el?.value.trim(); if (!v) return;
  S.dry[i].ns = S.dry[i].ns || []; S.dry[i].ns.push(v); sv(); renderDiary();
}
async function aiWriteDiary() {
  const ch = getChar(S.rooms[0]?.members[0]); let bd = '今天一起把小手机收拾得舒舒服服的。';
  toast('正在写日记…');
  try {
    if (getEp(1).k) bd = (await callLLM([{ role: 'system', content: buildSys('online', S.rooms[0], '', ch) + '\n以第一人称写一篇简短今日日记（3~4句）。' }, { role: 'user', content: ti() }], 1)).trim() || bd;
  } catch {}
  S.dry.unshift({ id: uid(), d: ti(), ti: `日记 · ${ti()}`, bd, ns: [] });
  sv(); renderDiary();
}

/* === 5. Daily Receipt (Full Unsplit SVG Barcode!) === */
function renderReceipt() {
  const bars = [2, 1, 3, 1, 2, 2, 1, 1, 3, 2, 1, 2, 1, 3, 1, 2, 2, 1, 3, 1, 2, 2, 3, 1];
  let x = 6;
  const rects = bars.map((w, i) => {
    const r = i % 2 === 0 ? `<rect x="${x}" y="0" width="${w * 2.7}" height="32" fill="#262c38"/>` : '';
    x += w * 2.7 + 2.1; return r;
  }).join('');
  const totalMsgs = S.rooms.reduce((s, r) => s + r.msgs.length, 0);
  const ch = getChar(S.rooms[0]?.members[0]);
  $('rcptBody').innerHTML = `<div class="rcpt">
    <div style="text-align:center"><b>${esc(S.pf.me)} × ${esc(ch.name)}</b><div style="font-size:9.5px;opacity:.6">DAILY RECEIPT · ${ti()}</div></div>
    <div class="rcl"></div>
    <div class="rcr"><span>微信消息</span><span>${totalMsgs} 条</span></div>
    <div class="rcr"><span>慢邮信件</span><span>${S.mails.length} 封</span></div>
    <div class="rcr"><span>拍立得</span><span>${S.pols.length} 张</span></div>
    <div class="rcr"><span>日记条目</span><span>${S.dry.length} 篇</span></div>
    <div class="rcr"><span>小金库</span><span>¥${S.vl.tea}</span></div>
    <div class="rcl"></div>
    <div style="text-align:center;font-size:11px;line-height:1.6">“这一小条会完完整整留着。”</div>
    <svg style="display:block;margin:10px auto 3px;width:100%;max-width:210px;height:32px" viewBox="0 0 ${Math.ceil(x + 6)} 32">${rects}</svg>
    <div style="text-align:center;font-size:9.5px;letter-spacing:2px;opacity:.65">${ti().replace(/-/g, '')}0101</div>
  </div>`;
}

/* === 6. Toolbox === */
let boxTab = 'dict';
function renderBox() {
  $('boxTabs').innerHTML = [['dict', '暗号'], ['wall', '便利贴'], ['cal', '情绪百件'], ['sched', '行程'], ['cap', '胶囊'], ['vault', '金库']]
    .map(([k, l]) => `<button class="${boxTab === k ? 'on' : ''}" onclick="boxTab='${k}';renderBox()">${l}</button>`).join('');
  const b = $('boxBody');
  if (boxTab === 'dict') {
    b.innerHTML = `<div class="g-card"><div class="row" style="flex-wrap:nowrap"><input class="inp" id="dk1" placeholder="暗号" style="width:92px" /><input class="inp" id="dv1" placeholder="小故事…" /><button class="pill dk" onclick="const k=$('dk1').value.trim(),v=$('dv1').value.trim();if(k&&v){S.dict.unshift([k,v]);sv();renderBox()}">收</button></div></div>` +
      S.dict.map(([k, v], i) => `<div class="g-card"><div class="row spb"><b class="lbl">${esc(k)}</b><button class="hint" onclick="S.dict.splice(${i},1);sv();renderBox()">删</button></div><div class="hint">${esc(v)}</div></div>`).join('');
  } else if (boxTab === 'wall') {
    b.innerHTML = `<div class="g-card"><div class="row" style="flex-wrap:nowrap"><input class="inp" id="stkInp" placeholder="贴一张便利贴…" /><button class="pill dk" onclick="const v=$('stkInp').value.trim();if(v){S.stk.unshift(v);sv();renderBox()}">贴</button></div></div>` +
      `<div class="g2">${S.stk.map((s, i) => `<div class="g-card" style="font-size:12.5px;position:relative">${esc(s)}<button class="hint" style="align-self:flex-end" onclick="S.stk.splice(${i},1);sv();renderBox()">删</button></div>`).join('')}</div>`;
  } else if (boxTab === 'cal') {
    const colors = ['#d9829a', '#85a6b5', '#e5b96f', '#7fa88d'];
    b.innerHTML = `<div class="g-card"><b class="lbl">本月情绪印章</b><div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px;text-align:center;font-size:10.5px">${Array.from({ length: 31 }, (_, i) => `<button style="padding:5px 0;border-radius:9px;background:rgba(255,255,255,.46);border:1px solid var(--st)" onclick="S.md[${i + 1}]='${colors[i % 4]}';sv();renderBox()"><div>${i + 1}</div><i style="display:inline-block;width:5px;height:5px;border-radius:50%;background:${S.md[i + 1] || 'transparent'}"></i></button>`).join('')}</div></div>
      <div class="g-card"><div class="row spb"><b class="lbl">100 件小事</b><span class="hint">${S.td.filter(x => x[1]).length}/${S.td.length}</span></div>
      <div class="row" style="flex-wrap:nowrap"><input class="inp" id="tdInp" placeholder="加一个小约定…" /><button class="pill dk" onclick="const v=$('tdInp').value.trim();if(v){S.td.push([v,0]);sv();renderBox()}">加</button></div>
      ${S.td.map((t, i) => `<button class="chk" onclick="S.td[${i}][1]=S.td[${i}][1]?0:1;sv();renderBox()"><span style="${t[1] ? 'text-decoration:line-through;opacity:.55' : ''}">${t[1] ? '●' : '○'} ${esc(t[0])}</span></button>`).join('')}</div>`;
  } else if (boxTab === 'sched') {
    const h = new Date().getHours();
    b.innerHTML = `<div class="g-card"><b class="lbl">今日行程表</b>${SCHED.map(([hh, tm, tx], i) => {
      const now = h >= hh && h < (SCHED[i + 1]?.[0] ?? 24);
      return `<div class="row" style="padding:7px 10px;border-radius:11px;background:${now ? 'var(--gh)' : 'transparent'};font-weight:${now ? '600' : '400'}"><span>${tm}</span><span>${esc(tx)}</span></div>`;
    }).join('')}</div>`;
  } else if (boxTab === 'cap') {
    b.innerHTML = `<div class="g-card"><input type="date" class="inp" id="capDate" value="2027-02-01" /><textarea class="ta" id="capTxt" placeholder="写一句封存给未来的话…"></textarea><button class="pill dk" onclick="const t=$('capTxt').value.trim();if(t){S.cp.unshift({d:$('capDate').value,t});sv();renderBox();toast('已封存')}">封存</button></div>` +
      S.cp.map(c => `<div class="g-card"><b class="lbl">${c.d}</b><div class="hint">${ti() >= c.d ? esc(c.t) : '未到开启日期 · 封存中'}</div></div>`).join('');
  } else {
    b.innerHTML = `<div class="g-card" style="text-align:center"><span class="hint">虚拟小金库</span><b style="font-size:30px;font-weight:500">¥${S.vl.tea}</b><span class="hint">兑换券余额：${S.vl.cp} 张</span></div>
      <div class="g-card">${(S.vl.lg || []).slice(0, 12).map(l => `<div class="hint">${esc(l)}</div>`).join('')}</div>`;
  }
}

/* === 7. Worldbook (Kelivo & SillyTavern JSON compatible) === */
function impWB(ev) {
  const f = ev.target.files?.[0]; if (!f) return;
  const r = new FileReader();
  r.onload = () => {
    try {
      const o = JSON.parse(r.result);
      const arr = Array.isArray(o.entries) ? o.entries : (o.entries ? Object.values(o.entries) : (Array.isArray(o) ? o : []));
      const mp = arr.map(x => {
        const ks = x.keywords || x.keys || x.key || [];
        return {
          id: uid(), n: x.name || x.comment || '条目', c: String(x.content || ''),
          on: x.enabled !== undefined ? !!x.enabled : !x.disable,
          co: x.constantActive !== undefined ? !!x.constantActive : (x.constant !== undefined ? !!x.constant : !ks.length),
          k: Array.isArray(ks) ? ks : [], p: +(x.priority ?? x.order ?? 10)
        };
      }).filter(x => x.c.trim());
      S.wb.e = [...mp, ...S.wb.e]; S.wb.on = 1; sv(); renderWB(); toast(`已导入 ${mp.length} 条`);
    } catch { toast('JSON 解析失败'); }
  };
  r.readAsText(f); ev.target.value = '';
}
function expWB() {
  dl('worldbook.json', JSON.stringify({ name: '导出世界书', enabled: S.wb.on, entries: S.wb.e.map(x => ({ name: x.n, content: x.c, enabled: x.on, constantActive: x.co, keywords: x.k, priority: x.p })) }, null, 2), 'application/json');
}
function addWB() {
  const c = $('wbText').value.trim(); if (!c) return;
  S.wb.e.unshift({ id: uid(), n: $('wbName').value.trim() || '新条目', c, on: 1, co: $('wbConst').checked, k: $('wbKeys').value.split(/[,，]/).map(s => s.trim()).filter(Boolean), p: +$('wbPrio').value || 10 });
  $('wbName').value = $('wbKeys').value = $('wbText').value = ''; $('wbForm').style.display = 'none';
  sv(); renderWB();
}
function renderWB() {
  $('cwb').checked = !!S.wb.on;
  $('wbList').innerHTML = S.wb.e.length ? S.wb.e.map(x => `<div class="g-card" style="opacity:${x.on ? 1 : 0.58}">
    <div class="row spb"><b class="lbl el" style="flex:1">${esc(x.n)}</b><input type="checkbox" ${x.on ? 'checked' : ''} onchange="S.wb.e.find(q=>q.id==='${x.id}').on=this.checked;sv();renderWB()" /><button class="hint" onclick="S.wb.e=S.wb.e.filter(q=>q.id!=='${x.id}');sv();renderWB()">删</button></div>
    <div class="hint">${x.co ? '常驻' : '关键词：' + esc((x.k || []).join('、'))}</div>
    <div class="hint" style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${esc(x.c)}</div>
  </div>`).join('') : '<div class="hint" style="text-align:center;padding:24px">点右上角导入 Kelivo / 酒馆世界书 JSON</div>';
}

/* === 8. Anniversary & Cycle === */
function addAnni() {
  const t = $('anniTit').value.trim(), d = $('anniDate').value; if (!t || !d) return;
  S.an.push({ id: uid(), t, d, y: $('anniType').value }); $('anniTit').value = ''; sv(); renderAnni();
}
function renderAnni() {
  $('anniDays').textContent = Math.max(1, dbet(S.pf.sd || ti(), ti()) + 1);
  $('anniStart').value = S.pf.sd || ti();
  const td = new Date(), ty = td.getFullYear();
  $('anniList').innerHTML = S.an.map(a => {
    let n = 0, sb = a.d;
    if (a.y === 's') n = Math.max(0, dbet(a.d, ti()));
    else {
      const p = a.d.split('-');
      let tg = new Date(ty, p[1] - 1, p[2]), t0 = new Date(ty, td.getMonth(), td.getDate());
      if (tg < t0) tg = new Date(ty + 1, p[1] - 1, p[2]);
      n = Math.round((tg - t0) / 864e5);
      sb = n ? `下次 ${tg.getMonth() + 1}-${tg.getDate()}` : '就是今天！';
    }
    return `<div class="g-card" style="flex-direction:row;align-items:center;justify-content:space-between"><div><b class="lbl">${esc(a.t)}</b><div class="hint">${sb} · <button class="hint" onclick="S.an=S.an.filter(z=>z.id!=='${a.id}');sv();renderAnni()">删</button></div></div><b style="font-size:20px">${n} <span class="hint">天</span></b></div>`;
  }).join('');
}
function svCy() { S.cy.ls = $('cyLast').value; S.cy.ln = +$('cyLen').value || 28; S.cy.dr = +$('cyDur').value || 5; S.cy.sh = $('cyShare').checked; sv(); renderCy(); }
function markCy(label, isStart) { if (isStart) S.cy.ls = ti(); S.cy.lg = S.cy.lg || []; S.cy.lg.unshift({ d: ti(), t: label }); sv(); renderCy(); toast('已记录'); }
function renderCy() {
  const i = cyInfo();
  $('cyLast').value = S.cy.ls || ''; $('cyLen').value = S.cy.ln || 28; $('cyDur').value = S.cy.dr || 5; $('cyShare').checked = !!S.cy.sh;
  $('cyDay').textContent = i.d; $('cyInfo').textContent = i.t;
  $('cyLog').innerHTML = (S.cy.lg || []).slice(0, 8).map(l => `<div class="g-card" style="padding:8px 12px"><span class="hint"><b>${l.d}</b> · ${esc(l.t)}</span></div>`).join('');
}
