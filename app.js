/* 5/7 apps.js — 双页丝滑横滑桌面、微信私聊/群聊、精致朋友圈、三款独立金融卡、按需游戏栏、剧场Aa、语音 */
let curRoomId = null, activeRp = null, wxTab = 'list', openDrawerName = null, stkTab = 'mine', quoteTxt = null, playingVoiceId = null, curVoiceAudio = null;
let curGame = 'ttt', tttB = Array(9).fill(''), tttOver = false, tttRes = '你执心先走', qIdx = 0, qPick = null, rpsRes = '出拳吧', guessIdx = 0, guessDone = false;
let curHomePg = 0, momCoverUrl = null, momDraftImgs = [], momOpenMenuId = null, momCmtTarget = null;

function buildCoreUI() {
  document.querySelectorAll('[data-bk]').forEach(b => {
    b.innerHTML = sv2(SI.bk);
    b.onclick = () => b.dataset.bk === 'wxme' ? openWx('me') : go(b.dataset.bk);
  });
  $('topLockBtn').innerHTML = sv2(SI.lk);
  $('rmBack').innerHTML = sv2(SI.bk);
  $('rmCallBtn').innerHTML = sv2(SI.ph);
  $('rmSetBtn').innerHTML = sv2(SI.sh);
  $('btnStk').innerHTML = sv2(SI.sm);
  $('btnPlus').innerHTML = sv2(SI.ad);
  $('setBackBtn').innerHTML = sv2(SI.bk);
  $('btnPrev').innerHTML = PREV_SVG;
  $('btnNext').innerHTML = NEXT_SVG;
  $('petRing').innerHTML = sv2(SI.pl2);
  $('envPop').innerHTML = Object.entries(ENV_META).map(([k, l]) => `<button data-e="${k}" onclick="setEnv('${k}')">${l}</button>`).join('');
  $('pinGrid').innerHTML = [1, 2, 3, 4, 5, 6, 7, 8, 9, '清空', 0, '退格'].map(x =>
    typeof x === 'number' ? `<button class="pk" onclick="pinPress('${x}')">${x}</button>`
      : `<button class="pk tx" onclick="${x === '清空' ? 'pinBuf=\'\';syncPinDots()' : 'pinBuf=pinBuf.slice(0,-1);syncPinDots()'}">${x}</button>`).join('');
  $('rainLayer').innerHTML = Array.from({ length: 16 }, (_, i) => `<span class="drp" style="left:${(i * 19 + 4) % 100}%;animation-duration:${0.75 + (i % 4) * 0.16}s;animation-delay:${-i * 0.2}s"></span>`).join('');
  const mkIco = (k, l, act) => `<button class="app-ico" onclick="${act}"><div class="aiq">${A.ic[k] ? `<img src="${A.ic[k]}">` : sv2(SI[k])}</div>${k === 'wx' || k === 'ml' ? `<span class="bdg" id="bdg-${k}"></span>` : ''}<span>${l}</span></button>`;
  $('homeGrid1').innerHTML = [['wx', '微信', "openWx('list')"], ['th', '剧场', "go('theater')"], ['ml', '慢邮', "go('mail')"], ['pl', '拍立得', "go('pol')"]].map(x => mkIco(...x)).join('');
  $('homeGrid2').innerHTML = [['dy', '日记', "go('diary')"], ['rc', '小票', "go('rcpt')"], ['wb', '世界书', "go('wb')"], ['an', '纪念日', "go('anni')"], ['cy', '经期', "go('cycle')"], ['sr', '收藏', "go('fav')"], ['cm', '生图', "opSet('img')"], ['st', '设置', "opSet('home')"]].map(x => mkIco(...x)).join('');
  $('dock').innerHTML = [['wx', "openWx('list')", 1], ['ph', "startCall('audio')", 0], ['mu', "go('music')", 0], ['st', "opSet('home')", 0]].map(([k, a, o]) => `<button class="dock-b ${o ? 'on' : ''}" onclick="${a}">${sv2(SI[k])}</button>`).join('');
  $('wxTabbar').innerHTML = [['list', '消息', 'wx'], ['moments', '朋友圈', 'sr'], ['me', '我', 'av']].map(([k, l, ic]) => `<button class="wxb" id="wt-${k}" onclick="openWx('${k}')">${sv2(SI[ic])}<span>${l}</span></button>`).join('');
  $('gdTabs').innerHTML = [['ttt', '井字棋'], ['quiz', '默契二选一'], ['rps', '猜拳'], ['guess', '描述猜词']].map(([k, l]) => `<button data-g="${k}" onclick="setGame('${k}')">${l}</button>`).join('');
  $('plusGrid').innerHTML = [
    ['小游戏', SI.gm, "launchGame('ttt')"],
    ['发图片', SI.im, "$('chatImgInput').click()"],
    ['红包', SI.rp, "openSendFin('redpacket')"],
    ['转账', SI.tf, "openSendFin('transfer')"],
    ['兑换券', SI.cp, "openSendFin('coupon')"],
    ['拍一拍', SI.ht, "patCurrent()"],
    ['通话', SI.ph, "startCall('audio')"],
    ['整理记忆', SI.dy, "openSumModal()"]
  ].map(([l, d, a]) => `<button class="pi" onclick="closeDrawers();${a}"><b>${sv2(d)}</b><span>${l}</span></button>`).join('');
  $('paperSw').innerHTML = [['glass', 'linear-gradient(135deg,#d7e3ef,#f3e6db)'], ['ivory', '#faf5ec'], ['mist', '#edf1f4'], ['night', '#1f232c']].map(([k, bg]) => `<button class="bg-sw ${S.v.paper === k ? 'on' : ''}" style="background:${bg}" onclick="setPaper('${k}')"></button>`).join('');
  $('callBtns').innerHTML = `<button class="cbn" id="cmic" onclick="togCallMic()">${sv2(SI.mc)}</button><button class="cbn" onclick="togCallVid()">${sv2(SI.vd)}</button><button class="cbn hu" onclick="endCall()"><svg viewBox="0 0 24 24"><path d="M3 14.5c4.8-4.2 13.2-4.2 18 0l-1.8 3-2.2-.8-2-1.3v-2.7c-1.3-.3-2.7-.3-4 0v2.7L6.8 18z" fill="currentColor" stroke="none"/></svg></button>`;
  initPagerSwipe();
  syncBadge();
}

/* Smooth translate3d horizontal swipe pager (works reliably in mobile browsers) */
function initPagerSwipe() {
  const pager = $('pager');
  if (!pager || pager.querySelector('.pager-track')) return;
  const pages = [...pager.querySelectorAll(':scope > .page')];
  if (pages.length < 2) return;
  const track = document.createElement('div');
  track.className = 'pager-track'; track.id = 'pagerTrack';
  pages.forEach(p => track.appendChild(p));
  pager.appendChild(track);
  let sx = 0, sy = 0, dx = 0, dragging = false, locked = '';
  pager.addEventListener('touchstart', e => {
    if (e.touches.length !== 1) return;
    sx = e.touches[0].clientX; sy = e.touches[0].clientY; dx = 0;
    dragging = true; locked = ''; track.classList.add('dragging');
  }, { passive: true });
  pager.addEventListener('touchmove', e => {
    if (!dragging) return;
    const mx = e.touches[0].clientX - sx, my = e.touches[0].clientY - sy;
    if (!locked && (Math.abs(mx) > 8 || Math.abs(my) > 8)) locked = Math.abs(mx) > Math.abs(my) ? 'x' : 'y';
    if (locked !== 'x') return;
    dx = mx;
    const base = -curHomePg * pager.clientWidth;
    const edge = (curHomePg === 0 && dx > 0) || (curHomePg === pages.length - 1 && dx < 0);
    track.style.transform = `translate3d(${base + (edge ? dx * 0.25 : dx)}px,0,0)`;
  }, { passive: true });
  const endDrag = () => {
    if (!dragging) return;
    dragging = false; track.classList.remove('dragging');
    if (locked === 'x' && Math.abs(dx) > Math.max(38, pager.clientWidth * 0.16)) {
      if (dx < 0 && curHomePg < pages.length - 1) curHomePg++;
      else if (dx > 0 && curHomePg > 0) curHomePg--;
    }
    goHomePage(curHomePg); dx = 0; locked = '';
  };
  pager.addEventListener('touchend', endDrag, { passive: true });
  pager.addEventListener('touchcancel', endDrag, { passive: true });
}
function goHomePage(i) {
  initPagerSwipe();
  curHomePg = Math.max(0, Math.min(1, i));
  const track = $('pagerTrack');
  if (track) track.style.transform = `translate3d(${-curHomePg * 100}%,0,0)`;
  $('pd0')?.classList.toggle('on', curHomePg === 0);
  $('pd1')?.classList.toggle('on', curHomePg === 1);
}
function onPagerScroll() {}

/* Lightbox viewer for images in Chat & Moments */
function openLightbox(src) {
  let lb = $('lightbox');
  if (!lb) {
    lb = document.createElement('div');
    lb.id = 'lightbox'; lb.className = 'lightbox';
    lb.onclick = () => lb.classList.remove('on');
    $('phoneRoot').appendChild(lb);
  }
  lb.innerHTML = `<img src="${src}" alt="" />`;
  lb.classList.add('on');
}

function syncBadge() {
  const f = (id, n) => { const e = $(id); if (e) { e.textContent = n > 99 ? '99+' : n || ''; e.classList.toggle('on', n > 0); } };
  f('bdg-wx', (S.bdg.c || 0) + (S.bdg.m || 0));
  f('bdg-ml', S.bdg.ml || 0);
}
function syncHome() {
  const ch = getChar(S.rooms[0]?.members[0]);
  $('heroNames').textContent = `${S.pf.me} × ${ch?.name || S.pf.ai}`;
  $('heroSince').textContent = S.pf.sd || ti();
  $('heroDays').textContent = Math.max(1, dbet(S.pf.sd || ti(), ti()) + 1);
  syncBadge();
}
function onPetTap() {
  if (!A.p) { $('fPet').click(); return; }
  openCtx([{ l: '更换伴宠图', f: () => $('fPet').click() }, { l: '移除图片', dg: 1, f: async () => { A.p = null; await idel('ph_p'); $('imgPet').style.display = 'none'; $('petRing').style.display = 'flex'; } }]);
}
function openBoxAnimated() {
  const w = $('boxWg'), s = $('boxStage');
  w.classList.add('opening'); tone(587, 0.16);
  [[-22, -26], [0, -34], [22, -24]].forEach(([x, y]) => {
    const p = document.createElement('i'); p.className = 'spk';
    p.style.cssText = `--x:${x}px;--y:${y}px`;
    p.innerHTML = sv2('<path d="M12 2l2.6 6.8L22 12l-7.4 3.2L12 22l-2.6-6.8L2 12l7.4-3.2z" fill="#d9829a"/>');
    s.appendChild(p); setTimeout(() => p.remove(), 820);
  });
  setTimeout(() => { w.classList.remove('opening'); go('box'); }, 260);
}
function shakeJar() {
  const w = $('jarWg'); w.classList.remove('shaking'); void w.offsetWidth; w.classList.add('shaking');
  const txt = JAR_SLIPS[Math.floor(Math.random() * JAR_SLIPS.length)];
  $('jarSub').textContent = txt; toast(txt); tone(784, 0.14);
}

/* Avatar HTML with optional PNG accessory */
function avHtml(role, charObj, sq = false) {
  const isMe = role === 'me';
  const src = isMe ? A.avM : (charObj?.avatar || A.avA);
  const acc = isMe ? A.acM : A.acA;
  const g = S.acc[isMe ? 'me' : 'ai'];
  const lb = isMe ? S.pf.me.slice(0, 1) : (charObj?.initial || 'T');
  const bg = !isMe && charObj?.tint ? `style="background:${charObj.tint}"` : '';
  return `<div class="av ${sq ? '' : 'sm'}">${acc ? `<img class="ava" src="${acc}" style="z-index:${g.l === 'back' ? 0 : 3};transform:translate(calc(-50% + ${g.x}%),calc(-50% + ${g.y}%)) scale(${g.s / 100}) rotate(${g.r}deg)">` : ''}<div class="avf ${sq ? 'sq' : ''}" ${bg} ondblclick="patCurrent()">${src ? `<img src="${src}">` : esc(lb)}</div></div>`;
}

/* WeChat Tabs */
function openWx(tab = 'list') { wxTab = tab; S.wxTab = tab; momOpenMenuId = null; sv(); go('wx'); }
function renderWx() {
  $('wxListPane').style.display = wxTab === 'list' ? 'flex' : 'none';
  $('wxMomPane').style.display = wxTab === 'moments' ? 'flex' : 'none';
  $('wxMePane').style.display = wxTab === 'me' ? 'flex' : 'none';
  ['list', 'moments', 'me'].forEach(k => $('wt-' + k)?.classList.toggle('on', wxTab === k));
  $('wxHeadTit').textContent = { list: '微信', moments: '朋友圈', me: '我' }[wxTab];
  $('wxHeadAct').innerHTML = wxTab === 'list' ? sv2(SI.pl2) : (wxTab === 'moments' ? sv2(SI.cm) : sv2(SI.st));
  if (wxTab === 'list') { S.bdg.c = 0; sv(); syncBadge(); renderRoomList(); }
  else if (wxTab === 'moments') { S.bdg.m = 0; sv(); syncBadge(); renderMoments(); }
  else renderWxMe();
}
function onWxHeadAct() {
  if (wxTab === 'list') openNewGroupModal();
  else if (wxTab === 'moments') openCtx([
    { l: '发一条动态', f: () => openMomComposer() },
    { l: '让 TA 发动态', f: () => aiPostMoment(false) },
    { l: '更换封面图', f: () => pickMomCover() }
  ]);
  else opSet('home');
}

function renderRoomList() {
  $('roomListBox').innerHTML = S.rooms.map(r => {
    const last = r.msgs[r.msgs.length - 1];
    const prev = !last ? '暂无消息' : last.kind === 'rp' ? `[红包] ${last.note}` : last.kind === 'tf' ? `[转账] ¥${last.amt}` : last.kind === 'cp' ? `[兑换券] ${last.title}` : last.kind === 'voice' ? '[语音]' : last.kind === 'img' ? '[图片]' : last.kind === 'recall' ? '撤回了一条消息' : last.text;
    const av = r.type === 'group'
      ? `<div class="av"><div class="avf grid2">${r.members.slice(0, 3).map(m => `<i style="background:${getChar(m).tint}">${esc(getChar(m).initial)}</i>`).join('')}<i>我</i></div></div>`
      : avHtml('ai', getChar(r.members[0]), true);
    return `<button class="row-item" onclick="openRoom('${r.id}')">
      ${av}
      <div class="row-main">
        <div class="row-t">${esc(r.title)} <span class="tag ${r.type === 'group' ? 'grp' : ''}">${r.type === 'group' ? '群聊' : '私聊'}</span></div>
        <div class="row-s">${esc(prev)}</div>
      </div>
      <span class="hint">${last?.time || ''}</span>
    </button>`;
  }).join('');
}
function openRoom(id) {
  curRoomId = id;
  const r = getRoom(id);
  $('roomTitle').textContent = r.title;
  $('roomSub').textContent = r.type === 'group' ? `群聊 · ${r.members.length + 1} 人` : '在线';
  $('rmCallBtn').style.display = r.type === 'group' ? 'none' : 'inline-flex';
  S.bdg.c = 0; sv(); syncBadge(); go('room');
}
function backToWxList() { curRoomId = null; openWx('list'); }

function openNewGroupModal() {
  openModal(`<b style="font-size:15px">新建群聊</b>
    <input class="inp" id="ngName" placeholder="群聊名称，如：午夜茶话会" />
    <div class="hint">选择入群角色（至少 2 位）：</div>
    <div class="cg">${S.chars.map(c => `<label class="chk"><span>${esc(c.name)}</span><input type="checkbox" class="ng-chk" value="${c.id}" checked /></label>`).join('')}</div>
    <div class="row" style="justify-content:flex-end"><button class="pill" onclick="closePop()">取消</button><button class="pill dk" onclick="createGroup()">建群</button></div>`);
}
function createGroup() {
  const mems = [...document.querySelectorAll('.ng-chk:checked')].map(el => el.value);
  if (mems.length < 2) return toast('至少选 2 位角色哦');
  const title = $('ngName').value.trim() || '新建群聊', id = uid();
  S.rooms.unshift({ id, type: 'group', title, members: mems, msgs: [{ id: uid(), role: 'ai', who: mems[0], kind: 'text', text: '新群开张啦～', time: nt() }] });
  sv(); closePop(); openRoom(id);
}

/* ===================================================
   UPGRADED MOMENTS (Cover + Overlap Avatar + 9-grid + Action Pop + Likes + Replies)
   =================================================== */
function pickMomCover() {
  const inp = document.createElement('input');
  inp.type = 'file'; inp.accept = 'image/*';
  inp.onchange = ev => {
    const f = ev.target.files?.[0]; if (!f) return;
    const r = new FileReader();
    r.onload = async () => { momCoverUrl = r.result; await iset('momCover', r.result); renderMoments(); toast('封面已更新'); };
    r.readAsDataURL(f);
  };
  inp.click();
}

function openMomComposer() {
  momDraftImgs = [];
  openModal(`<div class="row spb"><b style="font-size:15px">发朋友圈</b><button class="hint" onclick="closePop()">取消</button></div>
    <textarea class="ta" id="mcText" style="min-height:92px" placeholder="这一刻的想法…"></textarea>
    <div id="mcPreGrid" class="mom-pre-grid" style="display:none"></div>
    <div class="row spb">
      <div class="row" style="gap:6px">
        <label class="pill up">配图 (最多9)<input type="file" accept="image/*" multiple onchange="addMomDraftImgs(event)" /></label>
        <input class="inp" id="mcLoc" placeholder="所在位置" style="width:104px;padding:5px 9px" />
      </div>
      <button class="pill dk" onclick="submitMoment()">发布</button>
    </div>`);
}
function addMomDraftImgs(ev) {
  const files = [...(ev.target.files || [])].slice(0, 9 - momDraftImgs.length);
  files.forEach(f => {
    const r = new FileReader();
    r.onload = () => { momDraftImgs.push(r.result); syncMomDraftPre(); };
    r.readAsDataURL(f);
  });
  ev.target.value = '';
}
function removeMomDraftImg(i) { momDraftImgs.splice(i, 1); syncMomDraftPre(); }
function syncMomDraftPre() {
  const g = $('mcPreGrid'); if (!g) return;
  if (!momDraftImgs.length) { g.style.display = 'none'; g.innerHTML = ''; return; }
  g.style.display = 'grid';
  g.innerHTML = momDraftImgs.map((src, i) => `<div class="mom-pre-it"><img src="${src}" alt="" /><button onclick="removeMomDraftImg(${i})">×</button></div>`).join('');
}
async function submitMoment() {
  const text = $('mcText')?.value.trim() || '';
  if (!text && !momDraftImgs.length) return toast('写点什么或配张图吧');
  const id = uid(), loc = $('mcLoc')?.value.trim() || '';
  const imgs = [...momDraftImgs];
  if (imgs.length) { mC[id] = imgs; await iset('mm_' + id, imgs); }
  S.moments.unshift({ id, who: 'me', text, loc, time: nt(), hi: imgs.length, likes: [], cm: [] });
  momDraftImgs = []; closePop(); sv(); renderMoments(); toast('已发布');
}

async function aiPostMoment(silent) {
  if (!silent) toast('TA 正在写动态…');
  const ch = getChar(S.rooms[0]?.members[0]);
  let text = '抬头看见很温柔的云，想到你啦。';
  try {
    if (getEp(1).k) text = (await callLLM([{ role: 'system', content: buildSys('online', S.rooms[0], '', ch) + '\n发一条简短自然的朋友圈文案（1~2句，不加引号）。' }, { role: 'user', content: '发一条动态' }], 1)).trim() || text;
  } catch {}
  S.moments.unshift({ id: uid(), who: ch.id, text, loc: '', time: nt(), hi: 0, likes: [], cm: [] });
  sv(); if (wxTab === 'moments' && $('v-wx').classList.contains('active')) renderMoments();
}

function toggleMomMenu(id, ev) {
  if (ev) ev.stopPropagation();
  momOpenMenuId = momOpenMenuId === id ? null : id;
  document.querySelectorAll('.mom-act-pop').forEach(el => el.classList.toggle('open', el.id === 'map_' + momOpenMenuId));
}
document.addEventListener('click', () => {
  if (momOpenMenuId) { momOpenMenuId = null; document.querySelectorAll('.mom-act-pop').forEach(el => el.classList.remove('open')); }
});

function toggleMomLike(id) {
  const m = S.moments.find(x => x.id === id); if (!m) return;
  if (!Array.isArray(m.likes)) m.likes = m.lk ? [S.pf.me] : [];
  const idx = m.likes.indexOf(S.pf.me);
  if (idx >= 0) m.likes.splice(idx, 1); else m.likes.push(S.pf.me);
  m.lk = m.likes.includes(S.pf.me) ? 1 : 0; m.ls = m.likes.length;
  momOpenMenuId = null; sv(); renderMoments();
}
function openMomCmtBox(id, replyTo = null) {
  momOpenMenuId = null; momCmtTarget = { id, replyTo };
  renderMoments();
  setTimeout(() => $('mci_' + id)?.focus(), 30);
}
async function submitMomCmt(id) {
  const el = $('mci_' + id), text = el?.value.trim(); if (!text) return;
  const m = S.moments.find(x => x.id === id); if (!m) return;
  const replyTo = (momCmtTarget && momCmtTarget.id === id) ? momCmtTarget.replyTo : null;
  m.cm = m.cm || [];
  m.cm.push({ who: S.pf.me, replyTo, text });
  momCmtTarget = null; sv(); renderMoments();
  if (getEp(1).k) {
    const ch = getChar(m.who === 'me' ? S.rooms[0]?.members[0] : m.who);
    try {
      const rp = (await callLLM([{ role: 'system', content: buildSys('online', S.rooms[0], text, ch) + '\n用一句简短自然的话回复这条朋友圈评论。' }, { role: 'user', content: `动态：${m.text}\n评论：${text}` }], 1)).trim();
      if (rp) { m.cm.push({ who: ch.name, replyTo: S.pf.me, text: rp }); sv(); renderMoments(); }
    } catch {}
  }
}
function delMoment(id) {
  if (!confirm('删除这条动态？')) return;
  S.moments = S.moments.filter(x => x.id !== id);
  idel('mm_' + id); delete mC[id]; momOpenMenuId = null;
  sv(); renderMoments();
}

async function renderMoments() {
  const pane = $('wxMomPane'); if (!pane) return;
  if (momCoverUrl === null) { const saved = await iget('momCover'); momCoverUrl = saved || ''; }
  for (const m of S.moments) {
    if (m.hi && !mC[m.id]) {
      const d = await iget('mm_' + m.id);
      if (d) mC[m.id] = Array.isArray(d) ? d : [d];
    }
  }
  const meAv = A.avM ? `<img src="${A.avM}" alt="" />` : esc(S.pf.me.slice(0, 1));
  const bio = S.pf.st || (S.moments[0]?.who === 'me' ? S.moments[0].text : '晚灯亮着，记下此刻的光影。');

  const feedHtml = S.moments.length ? S.moments.map(m => {
    const isMe = m.who === 'me', ch = isMe ? null : getChar(m.who);
    const authorName = isMe ? S.pf.me : (ch?.name || 'TA');
    const likes = Array.isArray(m.likes) ? m.likes : (m.lk ? [S.pf.me] : []);
    const liked = likes.includes(S.pf.me);
    const imgs = Array.isArray(mC[m.id]) ? mC[m.id] : (typeof mC[m.id] === 'string' ? [mC[m.id]] : []);
    const imgCls = imgs.length === 1 ? 'n1' : (imgs.length === 2 ? 'n2' : (imgs.length === 4 ? 'n4' : (imgs.length === 3 ? 'n3' : 'nm')));
    const cmts = m.cm || [];
    const showTray = likes.length > 0 || cmts.length > 0;
    const showInput = momCmtTarget && momCmtTarget.id === m.id;

    return `<div class="mom-post">
      ${avHtml(isMe ? 'me' : 'ai', ch, true)}
      <div class="mom-body">
        <div class="mom-author">${esc(authorName)}</div>
        ${m.text ? `<div class="mom-txt">${esc(m.text)}</div>` : ''}
        ${imgs.length ? `<div class="mom-imgs ${imgCls}">${imgs.map(src => `<img src="${src}" onclick="openLightbox('${src}')" alt="" />`).join('')}</div>` : ''}
        <div class="mom-meta">
          <span>${esc(m.time)}${m.loc ? ' · ' + esc(m.loc) : ''}</span>
          <button class="mom-more" onclick="toggleMomMenu('${m.id}',event)">··</button>
          <div class="mom-act-pop ${momOpenMenuId === m.id ? 'open' : ''}" id="map_${m.id}" onclick="event.stopPropagation()">
            <button class="${liked ? 'liked' : ''}" onclick="toggleMomLike('${m.id}')">${sv2(SI.ht)}<span>${liked ? '取消' : '赞'}</span></button>
            <button onclick="openMomCmtBox('${m.id}',null)">${sv2(SI.wx)}<span>评论</span></button>
            <button onclick="delMoment('${m.id}')"><span>删</span></button>
          </div>
        </div>
        ${showTray ? `<div class="mom-tray">
          ${likes.length ? `<div class="mom-likes">${sv2(SI.ht)}<span>${likes.map(esc).join('、')}</span></div>` : ''}
          ${cmts.length ? `<div class="mom-cmts ${likes.length ? '' : 'no-like'}">${cmts.map(c => `<div class="mom-cmt" onclick="openMomCmtBox('${m.id}','${esc(c.who)}')"><b>${esc(c.who)}</b>${c.replyTo ? ` 回复 <b>${esc(c.replyTo)}</b>` : ''}：${esc(c.text)}</div>`).join('')}</div>` : ''}
        </div>` : ''}
        ${showInput ? `<div class="mom-cmt-bar">
          <input class="inp" id="mci_${m.id}" placeholder="${momCmtTarget.replyTo ? '回复 ' + esc(momCmtTarget.replyTo) + '…' : '写一条评论…'}" onkeydown="if(event.key==='Enter')submitMomCmt('${m.id}')" />
          <button class="pill dk" style="padding:5px 11px" onclick="submitMomCmt('${m.id}')">发送</button>
        </div>` : ''}
      </div>
    </div>`;
  }).join('') : `<div class="mom-empty">还没有动态呢，点右上角相机发一条吧～</div>`;

  pane.innerHTML = `<div class="mom-cover" onclick="pickMomCover()">
      ${momCoverUrl ? `<img class="mom-cover-img" src="${momCoverUrl}" alt="" />` : ''}
      <div class="mom-cover-scrim"></div>
      <button class="mom-cover-btn" onclick="event.stopPropagation();aiPostMoment(false)">让 TA 发一条</button>
      <div class="mom-me-bar">
        <span class="mom-me-name">${esc(S.pf.me)}</span>
        <div class="mom-me-av">${meAv}</div>
      </div>
    </div>
    <div class="mom-bio">${esc(bio)}</div>
    <div class="mom-feed">${feedHtml}</div>`;
}

/* Chat Drawers & Stickers (empty by default!) */
function toggleDrawer(k) {
  openDrawerName = openDrawerName === k ? null : k;
  $('stkDrawer').classList.toggle('open', openDrawerName === 'stk');
  $('plusDrawer').classList.toggle('open', openDrawerName === 'plus');
  $('btnStk').classList.toggle('on', openDrawerName === 'stk');
  $('btnPlus').classList.toggle('on', openDrawerName === 'plus');
  if (openDrawerName === 'stk') renderStkDrawer();
}
function closeDrawers() {
  openDrawerName = null;
  $('stkDrawer')?.classList.remove('open'); $('plusDrawer')?.classList.remove('open');
  $('btnStk')?.classList.remove('on'); $('btnPlus')?.classList.remove('on');
}
function switchStkTab(t) {
  stkTab = t;
  $('stTabMine').classList.toggle('on', t === 'mine');
  $('stTabAi').classList.toggle('on', t === 'ai');
  renderStkDrawer();
}
async function loadStickers() {
  for (const w of ['mine', 'ai']) for (const s of S.st[w]) if (!sC[s.id]) { const d = await iget('st_' + s.id); if (d) sC[s.id] = d; }
}
async function uploadStickers(ev) {
  const fs = [...(ev.target.files || [])]; if (!fs.length) return;
  for (const f of fs) {
    const d = await new Promise(res => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.readAsDataURL(f); });
    const id = uid(); await iset('st_' + id, d); sC[id] = d;
    S.st[stkTab].push({ id, n: f.name.replace(/\.[^.]+$/, '').slice(0, 8) });
  }
  sv(); renderStkDrawer(); if (typeof renderSetStickers === 'function') renderSetStickers();
  toast(`已导入 ${fs.length} 张表情`); ev.target.value = '';
}
async function renderStkDrawer() {
  await loadStickers();
  const list = S.st[stkTab], box = $('stkContent');
  if (!list.length) {
    box.innerHTML = `<label class="stk-empty up">${stkTab === 'mine' ? '暂无表情包，点此上传' : '暂无 TA 的表情包，点此上传'}<input type="file" accept="image/*" multiple onchange="uploadStickers(event)" /></label>`;
    return;
  }
  box.innerHTML = `<div class="g4" style="max-height:142px;overflow-y:auto">${list.map(s => `<button class="stk-cell" onclick="sendSticker('${stkTab}','${s.id}')"><img src="${sC[s.id] || ''}"><span>${esc(s.n)}</span></button>`).join('')}</div>`;
}
function sendSticker(tab, id) {
  const s = S.st[tab].find(x => x.id === id); if (!s) return;
  if (tab === 'ai') return toast('TA 会在聊天时自己挑着发');
  const r = getRoom(curRoomId); closeDrawers();
  r.msgs.push({ id: uid(), role: 'me', kind: 'stk', sid: id, text: `[表情:${s.n}]`, time: nt(), q: quoteTxt });
  clearQuote(); sv(); renderMsgs(); reqRoomAI(`[表情:${s.n}]`, true);
}
function clearQuote() { quoteTxt = null; $('qbar').classList.remove('on'); }
function onChatImgPicked(ev) {
  const f = ev.target.files?.[0]; if (!f) return;
  const fr = new FileReader();
  fr.onload = () => {
    const r = getRoom(curRoomId);
    r.msgs.push({ id: uid(), role: 'me', kind: 'img', src: fr.result, time: nt() });
    sv(); renderMsgs();
  };
  fr.readAsDataURL(f); ev.target.value = '';
}

/* On-demand Top Collapsible Game Dock */
function launchGame(g = 'ttt') {
  curGame = g;
  if (!$('v-room').classList.contains('active')) openRoom(S.rooms[0].id);
  $('gameDock').classList.add('mounted', 'open');
  renderGameDock();
}
function toggleGameCollapse() { $('gameDock').classList.toggle('open'); }
function exitGameDock() { $('gameDock').classList.remove('mounted', 'open'); toast('已退出小游戏'); }
function setGame(g) { curGame = g; renderGameDock(); }
function ckWin(b, p) { return [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]].some(([a,c,d]) => b[a]===p && b[c]===p && b[d]===p); }
function renderGameDock() {
  document.querySelectorAll('#gdTabs button').forEach(b => b.classList.toggle('on', b.dataset.g === curGame));
  $('gdTitle').textContent = { ttt: '井字棋', quiz: '默契二选一', rps: '猜拳', guess: '描述猜词' }[curGame];
  const c = $('gdContent');
  if (curGame === 'ttt') {
    const h = sv2('<path d="M12 20s-7-4.5-9-8.6A5.2 5.2 0 0 1 12 6.5a5.2 5.2 0 0 1 9 4.9C19 15.5 12 20 12 20z" fill="#d9829a"/>');
    const x = sv2('<path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>');
    $('gdBadge').textContent = tttOver ? '已结束' : '轮到你';
    c.innerHTML = `<div class="row" style="flex-wrap:nowrap;gap:12px"><div class="ttt-g">${tttB.map((v, i) => `<button class="tc" onclick="tttMove(${i})">${v === 'H' ? h : v === 'X' ? x : ''}</button>`).join('')}</div><div style="flex:1"><div class="hint">${esc(tttRes)}</div><button class="pill" style="margin-top:6px" onclick="tttB=Array(9).fill('');tttOver=false;tttRes='你执心先走';renderGameDock()">重开</button></div></div>`;
  } else if (curGame === 'quiz') {
    const q = QUIZ_POOL[qIdx % QUIZ_POOL.length];
    $('gdBadge').textContent = qPick ? '已翻牌' : '盲选';
    c.innerHTML = `<div class="lbl">${esc(q.q)}</div><div class="g2" style="margin-top:6px"><button class="pill ${qPick === 'a' ? 'dk' : ''}" onclick="pickQuiz('a')">${q.a}</button><button class="pill ${qPick === 'b' ? 'dk' : ''}" onclick="pickQuiz('b')">${q.b}</button></div><div class="row spb" style="margin-top:6px"><span class="hint">${qPick ? '对方选：' + q[q.ai] : ''}</span><button class="pill" onclick="qIdx++;qPick=null;renderGameDock()">下一题</button></div>`;
  } else if (curGame === 'rps') {
    $('gdBadge').textContent = '对决';
    c.innerHTML = `<div class="row spb"><div class="row">${['石头', '剪刀', '布'].map(k => `<button class="pill" onclick="doRps('${k}')">${k}</button>`).join('')}</div><span class="hint">${esc(rpsRes)}</span></div>`;
  } else {
    const g = GUESS_POOL[guessIdx % GUESS_POOL.length];
    $('gdBadge').textContent = guessDone ? '猜中' : '聊天框猜';
    c.innerHTML = `<div class="row spb"><span style="font-size:12px">提示：${esc(g.h)}</span><button class="pill" onclick="guessIdx++;guessDone=false;renderGameDock()">换词</button></div>`;
  }
}
function tttMove(i) {
  if (tttOver || tttB[i]) return; tttB[i] = 'H'; let rc = '';
  if (ckWin(tttB, 'H')) { tttOver = true; tttRes = '你赢啦'; rc = '哎呀被你绕进去了，再来～'; }
  else if (tttB.every(Boolean)) { tttOver = true; tttRes = '平局'; rc = '刚好平手！'; }
  else {
    const em = tttB.map((v, k) => v ? -1 : k).filter(k => k >= 0);
    const pk = em.find(k => { const a = [...tttB]; a[k] = 'X'; return ckWin(a, 'X'); }) ?? em.find(k => { const a = [...tttB]; a[k] = 'H'; return ckWin(a, 'H'); }) ?? (!tttB[4] ? 4 : em[Math.floor(Math.random() * em.length)]);
    tttB[pk] = 'X';
    if (ckWin(tttB, 'X')) { tttOver = true; tttRes = '我赢了一小局'; rc = '嘿嘿，小小得意一下。'; }
    else if (tttB.every(Boolean)) { tttOver = true; tttRes = '平局'; rc = '打平啦。'; }
    else tttRes = '轮到你';
  }
  renderGameDock();
  if (rc && curRoomId) { const r = getRoom(curRoomId); setTimeout(() => { r.msgs.push({ id: uid(), role: 'ai', who: r.members[0], kind: 'text', text: rc, time: nt() }); sv(); if (curRoomId === r.id) renderMsgs(); }, 280); }
}
function pickQuiz(k) {
  if (qPick) return; qPick = k; renderGameDock();
  const q = QUIZ_POOL[qIdx % QUIZ_POOL.length], r = getRoom(curRoomId);
  setTimeout(() => { r.msgs.push({ id: uid(), role: 'ai', who: r.members[0], kind: 'text', text: k === q.ai ? '我也选了这个！击掌！' : '哇这题分歧啦，但我听你的。', time: nt() }); sv(); if (curRoomId === r.id) renderMsgs(); }, 280);
}
function doRps(me) {
  const ai = ['石头', '剪刀', '布'][Math.floor(Math.random() * 3)];
  const w = (me === '石头' && ai === '剪刀') || (me === '剪刀' && ai === '布') || (me === '布' && ai === '石头');
  rpsRes = me === ai ? `平(${ai})` : (w ? `我${ai}·你赢` : `我${ai}·我赢`);
  renderGameDock();
}

/* 3 DISTINCT Financial Cards: Red Packet / Transfer / Coupon */
function splitLucky(total, count) {
  let rem = Math.round(total * 100); const res = [];
  for (let i = 0; i < count - 1; i++) {
    const left = count - i;
    const max = Math.max(1, Math.floor((rem - left + 1) / left * 1.9));
    const v = Math.max(1, Math.floor(Math.random() * max) + 1);
    res.push(v); rem -= v;
  }
  res.push(rem); return res.map(c => +(c / 100).toFixed(2));
}
function openSendFin(kind) {
  if (kind === 'redpacket') openModal(`<b>发红包</b><input class="inp" id="fAmt" type="number" step="0.01" placeholder="金额，默认 66.66" /><input class="inp" id="fNote" placeholder="祝福语" /><button class="pill dk" onclick="submitFin('redpacket')">塞钱进红包</button>`);
  else if (kind === 'transfer') openModal(`<b>发起转账</b><input class="inp" id="fAmt" type="number" step="0.01" placeholder="金额，如 520.00" /><input class="inp" id="fNote" placeholder="转账说明" /><button class="pill dk" onclick="submitFin('transfer')">确认转账</button>`);
  else openModal(`<b>发一张心意兑换券</b><input class="inp" id="fTit" placeholder="券名，如：随时抱抱券" /><input class="inp" id="fNote" placeholder="兑现说明" /><button class="pill dk" onclick="submitFin('coupon')">印出票券</button>`);
}
function submitFin(kind) {
  const r = getRoom(curRoomId);
  if (kind === 'redpacket') r.msgs.push({ id: uid(), role: 'me', kind: 'rp', isGroup: r.type === 'group', total: Number($('fAmt').value || 66.66), note: $('fNote').value.trim() || '一点暖暖的心意', opened: false, claims: [], time: nt() });
  else if (kind === 'transfer') r.msgs.push({ id: uid(), role: 'me', kind: 'tf', amt: Number($('fAmt').value || 520).toFixed(2), note: $('fNote').value.trim() || '转账给你', done: false, time: nt() });
  else r.msgs.push({ id: uid(), role: 'me', kind: 'cp', title: $('fTit').value.trim() || '专属兑换券', sub: $('fNote').value.trim() || '凭此券随时兑现', code: 'NO.' + String(r.msgs.length + 1).padStart(3, '0'), used: false, time: nt() });
  closePop(); sv(); renderMsgs();
}
function clickRp(id) {
  const r = getRoom(curRoomId), m = r.msgs.find(x => x.id === id); if (!m) return;
  activeRp = m; if (m.opened) return showRpDetail(m);
  const ch = m.role === 'me' ? null : getChar(m.who);
  $('rpAv').textContent = m.role === 'me' ? S.pf.me.slice(0, 1) : ch.initial;
  $('rpFrom').textContent = `${m.role === 'me' ? S.pf.me : ch.name}发出的${m.isGroup ? '拼手气红包' : '红包'}`;
  $('rpWish').textContent = m.note; $('rpOpenBtn').classList.remove('spin'); $('rpMask').classList.add('open');
}
function spinOpenRp() {
  const btn = $('rpOpenBtn'); if (btn.classList.contains('spin')) return; btn.classList.add('spin');
  setTimeout(() => {
    btn.classList.remove('spin'); $('rpMask').classList.remove('open');
    const r = getRoom(curRoomId), m = activeRp; if (!m) return; m.opened = true;
    if (m.isGroup) {
      const ps = ['me', ...r.members], parts = splitLucky(m.total, ps.length);
      m.claims = ps.map((pid, i) => ({ pid, name: pid === 'me' ? S.pf.me : getChar(pid).name, av: pid === 'me' ? S.pf.me.slice(0, 1) : getChar(pid).initial, tint: pid === 'me' ? '#e6edf4' : getChar(pid).tint, amt: parts[i], time: nt() }));
      const maxA = Math.max(...m.claims.map(c => c.amt)), best = m.claims.find(c => c.amt === maxA); if (best) best.best = true;
    } else {
      const target = m.role === 'me' ? getChar(r.members[0]) : null;
      m.claims = [{ pid: m.role === 'me' ? r.members[0] : 'me', name: target ? target.name : S.pf.me, av: target ? target.initial : S.pf.me.slice(0, 1), tint: target ? target.tint : '#e6edf4', amt: +m.total, time: nt(), best: false }];
    }
    const gain = m.claims.find(c => c.pid === 'me')?.amt || 0;
    if (gain) { S.vl.tea += Math.round(gain); S.vl.lg.unshift(`${nt()} · 红包 +¥${gain.toFixed(2)}`); }
    sv(); renderMsgs(); showRpDetail(m);
  }, 560);
}
function closeRpMask() { $('rpMask').classList.remove('open'); }
function showRpDetail(m) {
  const ch = m.role === 'me' ? null : getChar(m.who);
  $('rpdAv').textContent = m.role === 'me' ? S.pf.me.slice(0, 1) : ch.initial;
  $('rpdFrom').textContent = `${m.role === 'me' ? S.pf.me : ch.name}的红包`;
  $('rpdWish').textContent = m.note;
  const mine = m.claims.find(c => c.pid === 'me') || m.claims[0];
  $('rpdMyAmt').textContent = Number(mine.amt).toFixed(2);
  $('rpdHead').textContent = `${m.claims.length}个红包，共${Number(m.total).toFixed(2)}元`;
  $('rpdClaims').innerHTML = m.claims.map(c => `<div class="rpd-it"><div class="rpd-av" style="background:${c.tint}">${esc(c.av)}</div><div style="flex:1"><b style="font-size:14.5px;font-weight:500">${esc(c.name)}</b><div style="font-size:11.5px;color:#9a9a9a">${c.time}</div></div><div style="text-align:right"><b style="font-size:15px">${Number(c.amt).toFixed(2)}元</b>${(m.isGroup && c.best) ? '<div class="rpd-best">手气最佳</div>' : ''}</div></div>`).join('');
  $('rpDetail').classList.add('open');
}
function closeRpDetail() { $('rpDetail').classList.remove('open'); }
function clickTf(id) {
  const r = getRoom(curRoomId), m = r.msgs.find(x => x.id === id); if (!m) return;
  if (!m.done) { m.done = true; sv(); renderMsgs(); toast(`已确认收款 ¥${m.amt}`); }
  else toast(`转账 ¥${m.amt} · 已收款`);
}
function clickCp(id) {
  const r = getRoom(curRoomId), m = r.msgs.find(x => x.id === id); if (!m) return;
  if (!m.used) { m.used = true; sv(); renderMsgs(); toast(`已核销「${m.title}」`); }
  else toast('这张兑换券已使用');
}

/* Render Messages & Send */
async function renderMsgs() {
  await loadStickers();
  const r = getRoom(curRoomId), b = $('msgBox'); if (!r || !b) return;
  b.innerHTML = ''; let lt = '';
  r.msgs.forEach(m => {
    if (m.time && m.time !== lt) { b.insertAdjacentHTML('beforeend', `<div class="tt">${esc(m.time)}</div>`); lt = m.time; }
    if (m.kind === 'sys') { b.insertAdjacentHTML('beforeend', `<div class="sp"><span>${esc(m.text)}</span></div>`); return; }
    if (m.kind === 'recall') {
      const ch = getChar(m.who);
      b.insertAdjacentHTML('beforeend', `<div class="sp"><span style="cursor:pointer" onclick="$('rs_${m.id}').classList.toggle('on')">${esc(ch.name)} 撤回了一条消息</span><br><span class="rs" id="rs_${m.id}">${esc(m.sec)}</span></div>`);
      return;
    }
    const me = m.role === 'me', ch = me ? null : getChar(m.who);
    const rw = document.createElement('div'); rw.className = 'mr ' + (me ? 'me' : 'ai');
    rw.innerHTML = avHtml(me ? 'me' : 'ai', ch);
    const col = document.createElement('div'); col.className = 'mc';
    if (!me && r.type === 'group') col.insertAdjacentHTML('beforeend', `<div class="sender-lbl">${esc(ch.name)}</div>`);
    if (m.q) col.insertAdjacentHTML('beforeend', `<div class="qc">${esc(m.q)}</div>`);
    const hit = document.createElement('div'); hit.className = 'hit';

    if (m.kind === 'voice') {
      const sec = Math.max(2, Math.min(59, Math.ceil((m.text || '').length / 4)));
      hit.innerHTML = `<div class="vbar ${playingVoiceId === m.id ? 'pl' : ''}" onclick="playVoice(getRoom('${r.id}').msgs.find(x=>x.id==='${m.id}'))"><span class="vw"><i></i><i></i><i></i></span><span style="font-size:12px">0:${String(sec).padStart(2, '0')}"</span>${m.unread ? '<i class="vdot"></i>' : ''}</div>`;
      col.appendChild(hit);
      if (m.showText) col.insertAdjacentHTML('beforeend', `<div class="vt">${esc(m.text)}</div>`);
    } else if (m.kind === 'img') {
      hit.innerHTML = `<div class="imsg" onclick="openLightbox('${m.src}')"><img src="${m.src}" alt="" /></div>`; col.appendChild(hit);
    } else if (m.kind === 'stk') {
      hit.innerHTML = `<div class="smsg"><img src="${sC[m.sid] || ''}" alt="" /></div>`; col.appendChild(hit);
    } else if (m.kind === 'call') {
      hit.innerHTML = `<div class="call-pill">${sv2(SI.ph)}<span>通话时长 ${esc(m.dur)}</span></div>`; col.appendChild(hit);
    } else if (m.kind === 'rp') {
      hit.innerHTML = `<div class="wx-rp ${m.opened ? 'opened' : ''}" onclick="clickRp('${m.id}')"><div class="wx-rp-top"><div class="wx-rp-ico"><i></i></div><div style="min-width:0;flex:1"><div class="el" style="font-size:13.5px;font-weight:500">${esc(m.note)}</div><div style="font-size:10.5px;opacity:.9;margin-top:2px">${m.opened ? '已领取' : (m.isGroup ? '抢拼手气红包' : '领取红包')}</div></div></div><div class="wx-rp-foot"><span>${m.isGroup ? '拼手气红包' : '小红包'}</span><span>${m.opened ? '已查看' : ''}</span></div></div>`;
      col.appendChild(hit);
    } else if (m.kind === 'tf') {
      hit.innerHTML = `<div class="tf-card ${m.done ? 'done' : ''}" onclick="clickTf('${m.id}')"><div class="tf-top"><div class="tf-ico">${sv2(SI.tf)}</div><div><div class="tf-amt">¥${esc(m.amt)}</div><div style="font-size:10.5px;opacity:.92">${esc(m.note)}</div></div></div><div class="tf-foot"><span>转账</span><span>${m.done ? '已收款' : '待收款'}</span></div></div>`;
      col.appendChild(hit);
    } else if (m.kind === 'cp') {
      hit.innerHTML = `<div class="cp-card ${m.used ? 'used' : ''}" onclick="clickCp('${m.id}')"><i class="cp-n cp-nt"></i><i class="cp-n cp-nb"></i><div class="cp-stub">${sv2(SI.ht)}<span>TICKET</span></div><div class="cp-main"><b style="font-size:13px">${esc(m.title)}</b><div class="hint">${esc(m.sub)}</div><div class="row spb" style="font-size:9.5px;color:#8c95a5"><span>${esc(m.code)}</span><span class="cp-stamp">${m.used ? '已使用' : '未使用'}</span></div></div></div>`;
      col.appendChild(hit);
    } else {
      hit.innerHTML = `<div class="bub ${me ? 'b-me' : 'b-ai'}">${esc(m.text)}</div>`; col.appendChild(hit);
    }

    bindLP(hit, () => {
      const its = [];
      if (m.kind === 'text' || m.kind === 'voice') {
        its.push({ l: '引用', f: () => { quoteTxt = m.text; $('qbarTxt').textContent = m.text; $('qbar').classList.add('on'); $('chatInp').focus(); } });
        its.push({ l: '复制', f: () => navigator.clipboard?.writeText(m.text).finally(() => toast('已复制')) });
        its.push({ l: '收藏', f: () => addFav(m) });
      }
      if (m.kind === 'voice') its.push({ l: m.showText ? '收起文字' : '转文字', f: () => { m.showText = !m.showText; sv(); renderMsgs(); } });
      if (m.kind === 'text' && !me) its.push({ l: '重说', f: () => { r.msgs = r.msgs.slice(0, r.msgs.indexOf(m)); sv(); renderMsgs(); reqRoomAI('', false); } });
      if (m.kind === 'text') its.push({ l: '编辑', f: () => { const n = prompt('编辑消息', m.text); if (n?.trim()) { m.text = n.trim(); sv(); renderMsgs(); } } });
      its.push({ l: '删除', dg: 1, f: () => { r.msgs = r.msgs.filter(x => x.id !== m.id); sv(); renderMsgs(); } });
      openCtx(its);
    });
    rw.appendChild(col); b.appendChild(rw);
  });
  b.scrollTop = b.scrollHeight;
}

async function sendRoomMsg() {
  const i = $('chatInp'), t = i.value.trim(); if (!t) return; i.value = '';
  const r = getRoom(curRoomId); S.pro.ts = Date.now();
  r.msgs.push({ id: uid(), role: 'me', kind: 'text', text: t, q: quoteTxt, time: nt() });
  clearQuote(); sv(); renderMsgs();
  if ($('gameDock').classList.contains('mounted') && curGame === 'guess' && !guessDone) {
    const g = GUESS_POOL[guessIdx % GUESS_POOL.length];
    if (t.includes(g.w)) {
      guessDone = true; renderGameDock();
      r.msgs.push({ id: uid(), role: 'ai', who: r.members[0], kind: 'text', text: `猜中啦，就是「${g.w}」！`, time: nt() });
      sv(); return renderMsgs();
    }
  }
  await reqRoomAI(t, false);
}

async function reqRoomAI(latestText, isEco) {
  const r = getRoom(curRoomId), ep = getEp(isEco ? 1 : 0);
  const speakers = r.type === 'group' ? [...r.members].sort(() => Math.random() - 0.5).slice(0, 2) : [r.members[0]];
  if (!ep.k || !ep.b) {
    setTimeout(() => {
      if (!S.perms.time && /几点|时间|早上|晚上/.test(latestText)) {
        toolTip('读取时间权限已关闭');
        r.msgs.push({ id: uid(), role: 'ai', who: speakers[0], kind: 'text', text: '我这边看不到时间诶……真的吗？那你出门别落充电宝和面包呀！', time: nt() });
      } else if (S.perms.time && /几点|时间/.test(latestText)) {
        toolTip(`已读取时间 · ${nt()}`);
        r.msgs.push({ id: uid(), role: 'ai', who: speakers[0], kind: 'text', text: `刚看了眼时间，现在是 ${nt()} 啦。`, time: nt() });
      } else {
        r.msgs.push({ id: uid(), role: 'ai', who: speakers[0], kind: 'text', text: '收到啦～去「设置 → API 接口」填好 Key 即可开启真聊与自主撤回 / 拍照 / 发红包。', time: nt() });
      }
      sv(); if (curRoomId === r.id) renderMsgs();
    }, 340);
    return;
  }
  for (const pid of speakers) {
    const ch = getChar(pid);
    try {
      const hist = r.msgs.filter(m => m.kind === 'text' || m.kind === 'voice').slice(-16).map(m => ({ role: m.role === 'me' ? 'user' : 'assistant', content: m.text || '' }));
      const raw = await callLLM([{ role: 'system', content: buildSys('online', r, latestText, ch) }, ...hist], isEco ? 1 : 0);
      await parseAndDeliver(r, pid, raw);
    } catch (e) { toast('接口错误：' + e.message); break; }
  }
}

function patCurrent() {
  if (!curRoomId) return;
  const r = getRoom(curRoomId), ch = getChar(r.members[0]);
  r.msgs.push({ id: uid(), role: 'ai', who: ch.id, kind: 'sys', text: `你拍了拍 ${ch.name} ${S.pf.pt}`, time: nt() });
  sv(); renderMsgs();
}
function openSumModal() {
  const r = getRoom(curRoomId);
  const rc = r.msgs.filter(m => m.kind === 'text' || m.kind === 'voice').slice(-12).map(m => '- ' + (m.text || '')).join('\n');
  openModal(`<b>整理记忆 → 备忘</b><textarea class="ta" id="sumTxt" style="min-height:110px">${esc(rc)}</textarea><button class="pill dk" onclick="if($('sumTxt').value.trim()){S.ns.unshift({id:uid(),t:$('sumTxt').value.trim(),tm:nt()});sv();closePop();toast('已收进备忘')}">保存进备忘</button>`);
}

/* Voice Playback */
async function playVoice(m, silent = false) {
  if (!m) return; m.unread = false; sv();
  if (curVoiceAudio) { curVoiceAudio.pause(); curVoiceAudio = null; }
  if (playingVoiceId === m.id && !silent) { playingVoiceId = null; return renderMsgs(); }
  if (!aC[m.id]) {
    const blob = await iget('fa_' + m.id);
    if (blob) aC[m.id] = URL.createObjectURL(blob);
    else if (S.api.tk && S.api.tv) {
      try { const bl = await fetchTTS(m.text, m.emo); aC[m.id] = URL.createObjectURL(bl); m._blob = bl; }
      catch (e) { if (!silent) toast('语音合成失败：' + e.message); return; }
    } else {
      if (!silent) {
        toast('演示：填入 MiniMax Key 可播真声音');
        playingVoiceId = m.id; renderMsgs();
        [523, 659, 784].forEach((f, i) => setTimeout(() => tone(f, 0.22, 0.02), i * 130));
        setTimeout(() => { if (playingVoiceId === m.id) { playingVoiceId = null; renderMsgs(); } }, 1000);
      }
      return;
    }
  }
  if (silent) return;
  playingVoiceId = m.id; renderMsgs();
  curVoiceAudio = new Audio(aC[m.id]);
  curVoiceAudio.onended = () => { playingVoiceId = null; renderMsgs(); };
  curVoiceAudio.play().catch(() => { playingVoiceId = null; renderMsgs(); });
}

/* Call Overlay */
let callT = null, callSec = 0, callVid = false, callRec = null, callLis = false;
function startCall(t) {
  const r = curRoomId ? getRoom(curRoomId) : S.rooms[0], ch = getChar(r.members[0]);
  callVid = t === 'video'; callSec = 0;
  $('callOv').classList.add('on'); $('callOv').classList.toggle('vid', callVid);
  $('callName').textContent = ch.name; $('callState').textContent = '呼叫中…'; $('callSub').textContent = '等待接听…';
  $('callAv').innerHTML = `<div class="avf">${ch.avatar || A.avA ? `<img src="${ch.avatar || A.avA}">` : esc(ch.initial)}</div>`;
  $('callBg').src = ch.avatar || A.avA || A.wall || '';
  $('callPip').innerHTML = A.avM ? `<img src="${A.avM}">` : esc(S.pf.me.slice(0, 1));
  $('callInpRow').style.display = 'none'; clearInterval(callT);
  setTimeout(() => {
    $('callState').textContent = '00:00'; $('callSub').textContent = '接通啦，我在听呢。';
    $('callInpRow').style.display = 'flex';
    callT = setInterval(() => { callSec++; $('callState').textContent = fmt(callSec); }, 1000);
  }, 800);
}
function togCallVid() { callVid = !callVid; $('callOv').classList.toggle('vid', callVid); }
function togCallMic() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return toast('请使用下方打字');
  if (callLis && callRec) return callRec.stop();
  callRec = new SR(); callRec.lang = 'zh-CN';
  callRec.onstart = () => { callLis = true; $('cmic').classList.add('on'); };
  callRec.onresult = e => { const t = e.results?.[0]?.[0]?.transcript; if (t) handleCallTxt(t); };
  callRec.onend = () => { callLis = false; $('cmic').classList.remove('on'); };
  try { callRec.start(); } catch {}
}
function sendCallTxt() { const i = $('callTxtInp'), t = i.value.trim(); if (t) { i.value = ''; handleCallTxt(t); } }
async function handleCallTxt(u) {
  $('callSub').textContent = '思考中…'; let rp = '听见啦，今天过得开心吗？';
  try { if (getEp(0).k) rp = (await callLLM([{ role: 'system', content: buildSys('call', S.rooms[0], u) }, { role: 'user', content: u }], 0)).trim() || rp; } catch {}
  $('callSub').textContent = rp;
  if (S.api.tk && S.api.tv) { try { const bl = await fetchTTS(rp, '温柔'); new Audio(URL.createObjectURL(bl)).play().catch(() => {}); } catch {} }
}
function endCall() {
  clearInterval(callT); if (callRec) try { callRec.stop(); } catch {}
  $('callOv').classList.remove('on');
  const r = curRoomId ? getRoom(curRoomId) : S.rooms[0];
  r.msgs.push({ id: uid(), role: 'ai', who: r.members[0], kind: 'call', dur: fmt(callSec), time: nt() });
  sv(); if ($('v-room').classList.contains('active')) renderMsgs();
}

/* Me & Fav */
function renderWxMe() {
  $('wxMePane').innerHTML = `<div class="list-box">
    <button class="row-item" onclick="go('fav')"><span class="sic">${sv2(SI.sr)}</span><span class="row-main">收藏 · 语音博物馆</span><span class="hint">${S.fav.length}</span></button>
    <button class="row-item" onclick="opSet('stk')"><span class="sic">${sv2(SI.sm)}</span><span class="row-main">表情包管理</span></button>
    <button class="row-item" onclick="opSet('chars')"><span class="sic">${sv2(SI.av)}</span><span class="row-main">角色卡管理</span></button>
    <button class="row-item" onclick="opSet('perms')"><span class="sic">${sv2(SI.sh)}</span><span class="row-main">工具与权限</span></button>
    <button class="row-item" onclick="opSet('home')"><span class="sic">${sv2(SI.st)}</span><span class="row-main">全部设置</span></button>
  </div>`;
}
async function addFav(m) {
  if (S.fav.some(x => x.id === m.id)) return toast('已经收藏过啦');
  if (m.kind === 'voice' && m._blob) await iset('fa_' + m.id, m._blob);
  S.fav.unshift({ id: m.id, kind: m.kind, text: m.text, emo: m.emo, d: ti() });
  sv(); toast('已收藏');
}
function renderFav() {
  $('favList').innerHTML = S.fav.length ? S.fav.map(f => `<div class="g-card"><div class="row spb"><span class="hint">${f.d}</span><button class="hint" onclick="S.fav=S.fav.filter(x=>x.id!=='${f.id}');idel('fa_${f.id}');sv();renderFav()">删</button></div><div style="font-size:13px">${esc(f.text)}</div></div>`).join('') : '<div class="hint" style="text-align:center;padding:28px">长按消息点「收藏」～</div>';
}

/* Offline Theater (Fine Aa + 3 User Styles) */
function toggleAa() { $('aaPanel').classList.toggle('open'); $('aaBtn').classList.toggle('on'); }
function setThNum(k, val) { S.v[k] = +val; sv(); applyTheme(); syncAaUI(); }
function stepTh(k, d, mn, mx) { S.v[k] = Math.min(mx, Math.max(mn, +((+S.v[k] + d).toFixed(2)))); sv(); applyTheme(); syncAaUI(); }
function setMeStyle(m) { S.v.meStyle = m; sv(); applyTheme(); syncAaUI(); }
function toggleThOpt(k) { S.v[k] = S.v[k] ? 0 : 1; sv(); applyTheme(); syncAaUI(); }
function setPaper(p) { S.v.paper = p; sv(); applyTheme(); document.querySelectorAll('#paperSw .bg-sw').forEach((b, i) => b.classList.toggle('on', ['glass', 'ivory', 'mist', 'night'][i] === p)); }
function syncAaUI() {
  $('rSz').value = S.v.psz; $('vSz').textContent = (+S.v.psz).toFixed(1) + 'px';
  $('rLh').value = S.v.plh; $('vLh').textContent = (+S.v.plh).toFixed(2);
  $('rGp').value = S.v.pgp; $('vGp').textContent = S.v.pgp + 'px';
  document.querySelectorAll('#meStyleSeg button').forEach(b => b.classList.toggle('on', b.dataset.m === S.v.meStyle));
  $('tgInd').classList.toggle('dk', !!S.v.ind);
  $('tgHl').classList.toggle('dk', !!S.v.dhl);
}
function addChapter() {
  const t = prompt('新章节名称', `第${S.chapters.length + 1}章`); if (!t) return;
  const id = uid(); S.chapters.push({ id, title: t.trim(), entries: [] }); S.activeCh = id; sv(); renderTheater();
}
function renderTheater() {
  syncAaUI();
  $('chBar').innerHTML = S.chapters.map(c => `<button class="ch-pill ${c.id === S.activeCh ? 'on' : ''}" onclick="S.activeCh='${c.id}';sv();renderTheater()">${esc(c.title)}</button>`).join('') + `<button class="ch-pill" onclick="addChapter()">+ 新章</button>`;
  const ch = S.chapters.find(c => c.id === S.activeCh) || S.chapters[0];
  $('thSub').textContent = ch.title;
  const area = $('proseArea');
  area.innerHTML = `<div class="pr-ch"><small>CHAPTER 0${S.chapters.indexOf(ch) + 1}</small><h3>${esc(ch.title)}</h3></div>` +
    ch.entries.map((e, idx) => e.role === 'me'
      ? `<div class="p-me" data-i="${idx}"><div class="who">${esc(S.pf.me)}</div><div>${esc(e.text)}</div></div>`
      : `<div class="p-ai" data-i="${idx}">${String(e.text).split(/\n+/).filter(Boolean).map(p => `<p>${esc(p).replace(/(「[^」]*」|“[^”]*”)/g, '<span class="dlg">$1</span>')}</p>`).join('')}</div>`).join('');
  area.querySelectorAll('[data-i]').forEach(el => {
    const idx = +el.dataset.i, entry = ch.entries[idx];
    bindLP(el, () => openCtx([
      { l: '复制', f: () => navigator.clipboard?.writeText(entry.text).finally(() => toast('已复制')) },
      { l: '编辑', f: () => { const n = prompt('编辑段落', entry.text); if (n?.trim()) { entry.text = n.trim(); sv(); renderTheater(); } } },
      { l: '删除', dg: 1, f: () => { ch.entries.splice(idx, 1); sv(); renderTheater(); } }
    ]));
  });
  area.scrollTop = area.scrollHeight;
}
async function sendTh() {
  const i = $('thInp'), t = i.value.trim(); if (!t) return; i.value = '';
  const ch = S.chapters.find(c => c.id === S.activeCh) || S.chapters[0];
  ch.entries.push({ id: uid(), role: 'me', text: t }); sv(); renderTheater();
  if (getEp(0).k) {
    try {
      const hist = ch.entries.slice(-12).map(e => ({ role: e.role === 'me' ? 'user' : 'assistant', content: e.text }));
      const raw = await callLLM([{ role: 'system', content: buildSys('offline', S.rooms[0], t) }, ...hist], 0);
      ch.entries.push({ id: uid(), role: 'ai', text: raw.trim() });
    } catch (e) { toast('接口错：' + e.message); }
  } else {
    ch.entries.push({ id: uid(), role: 'ai', text: '灯影轻轻落在桌面。对方抬起眼望向你。\n「嗯，我在听呢。」' });
  }
  sv(); renderTheater();
}
