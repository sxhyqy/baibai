/* =========================================================
   小白机 2.0 · apps.js (Fixed: SVG + panel icons, live thinking
   bubble with timer/cancel, room menu, clean modals)
   ========================================================= */
'use strict';

function updateClock() {
  const d = new Date();
  const hm = hmNow(d);
  const wk = '日一二三四五六'[d.getDay()];
  const wkEn = ['SUN','MON','TUE','WED','THU','FRI','SAT'][d.getDay()];
  const envZh = { day:'晴', sunset:'暮', rain:'雨', night:'夜' }[S.env] || '夜';
  const envEn = { day:'CLEAR', sunset:'SUNSET', rain:'RAINY', night:'STARRY' }[S.env] || 'STARRY';

  if ($('lkClk')) $('lkClk').textContent = hm;
  if ($('lkDate')) $('lkDate').textContent = `${d.getMonth()+1}月${d.getDate()}日 星期${wk}`;
  if ($('lkLunar')) $('lkLunar').textContent = getLunarStr(d);
  if ($('lkChipTx')) $('lkChipTx').textContent = (S.profile.status ? `${S.profile.status} · ` : '暖灯在线 · ') + envZh;
  if ($('winClk')) $('winClk').textContent = hm;
  if ($('winDt')) $('winDt').textContent = `${wkEn} · ${String(d.getMonth()+1).padStart(2,'0')}.${String(d.getDate()).padStart(2,'0')} · ${envEn}`;
}

function getTogetherDays() {
  const st = new Date((S.home.startDate || todayStr()) + 'T00:00:00');
  const now = new Date(); now.setHours(0,0,0,0);
  return Math.max(1, Math.floor((now - st) / 86400000) + 1);
}

/* =========================================================
   LOCK SCREEN
   ========================================================= */
let _pinBuf = '', _pinTarget = null, _lockBusy = false;

function buildPinPad() {
  const sub = ['','','ABC','DEF','GHI','JKL','MNO','PQRS','TUV','WXYZ'];
  $('pinPad').innerHTML = [1,2,3,4,5,6,7,8,9,'',0,''].map(n =>
    n === '' ? '<span></span>' :
    `<button class="pkey" type="button" onclick="pressPin('${n}')"><b>${n}</b><small>${sub[n]}</small></button>`
  ).join('');
}
function syncPinDots() {
  document.querySelectorAll('#pinDots i').forEach((el, i) => el.classList.toggle('on', i < _pinBuf.length));
}
function openPin(jumpApp = null) {
  if (_lockBusy) return;
  _pinTarget = jumpApp; _pinBuf = ''; syncPinDots();
  $('pinTitle').textContent = '输入密码';
  $('pinDots').classList.remove('ok','shake');
  $('pinLayer').classList.remove('passed');
  $('pinLayer').classList.add('open');
}
function closePin() { $('pinLayer').classList.remove('open'); _pinBuf = ''; }
function pinBackspace() { _pinBuf = _pinBuf.slice(0,-1); syncPinDots(); sfx('x'); }
function openAppFromLock(id) { if (S.lock.on) openPin(id); else openApp(id); }
function showLock() {
  _lockBusy = false; _pinBuf = ''; syncPinDots();
  $('lockLayer').classList.remove('unlocked');
  $('pinLayer').classList.remove('open','passed');
  $('shell').classList.add('is-locked');
  refreshLockNotif();
  if (typeof syncFloatVinyl === 'function') syncFloatVinyl();
}
function toggleLockTone() { S.lock.lightTxt = !S.lock.lightTxt; applyWallpapers(); saveState(); }
function pressPin(d) {
  if (_lockBusy || _pinBuf.length >= 4) return;
  _pinBuf += d; syncPinDots(); sfx('tap');
  if (_pinBuf.length === 4) {
    if (_pinBuf === String(S.lock.pin || '0101')) {
      _lockBusy = true;
      $('pinDots').classList.add('ok');
      $('pinTitle').textContent = '欢迎回来';
      sfx('win');
      setTimeout(() => {
        $('pinLayer').classList.add('passed');
        $('lockLayer').classList.add('unlocked');
        $('shell').classList.remove('is-locked');
        if (_pinTarget) { const t = _pinTarget; _pinTarget = null; openApp(t); }
        if (typeof syncFloatVinyl === 'function') syncFloatVinyl();
        setTimeout(() => { $('pinLayer').classList.remove('open'); _lockBusy = false; }, 420);
      }, 140);
    } else {
      sfx('err'); $('pinDots').classList.add('shake');
      setTimeout(() => { $('pinDots').classList.remove('shake'); _pinBuf = ''; syncPinDots(); }, 300);
    }
  }
}
function refreshLockNotif() {
  const box = $('lkNotif'); if (!box) return;
  const unreadRoom = S.rooms.find(r => r.unread > 0) || S.rooms[0];
  if (!unreadRoom || !unreadRoom.msgs.length) { box.style.display = 'none'; return; }
  const last = unreadRoom.msgs[unreadRoom.msgs.length - 1];
  if (!last) { box.style.display = 'none'; return; }
  box.style.display = 'flex';
  $('lkNotifWho').textContent = unreadRoom.name || '新消息';
  $('lkNotifTime').textContent = last.ts ? hmNow(new Date(last.ts)) : '刚刚';
  $('lkNotifMsg').textContent = msgPreviewText(last);
  const av = $('lkNotifAv'), ch = S.chars.find(c => c.id === unreadRoom.charId);
  if (ch && ch.avMedia) idbGet(ch.avMedia).then(u => { av.innerHTML = u ? `<img src="${u}" alt=""/>` : esc((unreadRoom.name||'Ta').slice(0,1)); });
  else av.textContent = (unreadRoom.name || 'Ta').slice(0, 1);
}
function bindLockSwipe() {
  const lk = $('lockLayer'), pin = $('pinLayer');
  let sy = 0, t0 = 0, on = false, moved = false;
  lk.addEventListener('touchstart', e => {
    if (e.target.closest('button,.lk-now,.lk-notif')) return;
    sy = e.touches[0].clientY; t0 = Date.now(); on = true; moved = false;
    lk.classList.add('dragging'); pin.classList.add('dragging');
  }, { passive: true });
  lk.addEventListener('touchmove', e => {
    if (!on) return;
    const dy = Math.min(0, e.touches[0].clientY - sy);
    if (Math.abs(dy) > 5) moved = true;
    const p = Math.min(1, Math.abs(dy) / 260);
    pin.style.transform = `translate3d(0,${(1-p)*100}%,0)`; pin.style.opacity = String(p);
    lk.style.transform = `translate3d(0,${dy*0.2}px,0) scale(${1-p*0.03})`; lk.style.opacity = String(1 - p * 0.35);
  }, { passive: true });
  const end = e => {
    if (!on) return; on = false;
    lk.classList.remove('dragging'); pin.classList.remove('dragging');
    pin.style.transform = ''; pin.style.opacity = ''; lk.style.transform = ''; lk.style.opacity = '';
    const dy = (e.changedTouches?.[0]?.clientY ?? sy) - sy, vel = dy / Math.max(1, Date.now() - t0);
    if (moved && (dy < -55 || vel < -0.32)) openPin();
  };
  lk.addEventListener('touchend', end, { passive: true });
  lk.addEventListener('touchcancel', end, { passive: true });
}

/* =========================================================
   HOME: 2-PAGE SOFT-PIXEL OS
   ========================================================= */
let _homePg = 0, _homeEdit = false, _winFrame = 0, _winHeart = 0, _winShoot = { on:false,x:0,y:0,life:0 };
let _skyCache = null, _winLoopOn = false;
const WIN_W = 200, WIN_H = 86;
const WIN_RAIN = Array.from({length:32},(_,i)=>({x:(i*19)%WIN_W,y:(i*13)%64,s:1.6+(i%3)*0.5}));
const WIN_STARS = Array.from({length:24},(_,i)=>({x:(i*37+17)%184+8,y:(i*23+9)%34+5,p:i%5,big:i%7===0}));
const WIN_CLOUDS = [{x:22,y:15,w:28},{x:108,y:21,w:34},{x:164,y:12,w:22}];

const hex2rgb = h => [parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const BAYER2 = [[0,2],[3,1]];
function ditherRect(ctx,x0,y0,w,h,cols){
  const rgbs=cols.map(hex2rgb), b=rgbs.length-1;
  for(let y=0;y<h;y++){
    const t=(y/Math.max(1,h-1))*b, i=Math.min(b-1,Math.floor(t)), f=t-i;
    for(let x=0;x<w;x++){
      const p=f>(BAYER2[(y0+y)&1][(x0+x)&1]+0.5)/4?rgbs[i+1]:rgbs[i];
      ctx.fillStyle=`rgb(${p[0]},${p[1]},${p[2]})`; ctx.fillRect(x0+x,y0+y,1,1);
    }
  }
}
function drawCrescent(ctx,cx,cy,r,dx,dy,cr,col){
  ctx.fillStyle=col;
  for(let y=Math.floor(cy-r-1);y<=Math.ceil(cy+r+1);y++)
    for(let x=Math.floor(cx-r-1);x<=Math.ceil(cx+r+1);x++)
      if(Math.hypot(x-cx,y-cy)<=r&&Math.hypot(x-(cx+dx),y-(cy+dy))>cr) ctx.fillRect(x,y,1,1);
}
function drawDisk(ctx,cx,cy,r,col){
  ctx.fillStyle=col;
  for(let y=Math.floor(cy-r);y<=Math.ceil(cy+r);y++)
    for(let x=Math.floor(cx-r);x<=Math.ceil(cx+r);x++)
      if(Math.hypot(x-cx,y-cy)<=r) ctx.fillRect(x,y,1,1);
}
function drawMiniCat(cv){
  if(!cv)return; const c=cv.getContext('2d'); c.clearRect(0,0,14,12);
  c.fillStyle='#fffdf8'; c.fillRect(2,3,10,8); c.fillRect(2,1,3,3); c.fillRect(9,1,3,3);
  c.fillStyle='#f4b4c6'; c.fillRect(3,2,1,2); c.fillRect(10,2,1,2);
  c.fillStyle='#4f3a4a'; c.fillRect(4,6,2,2); c.fillRect(8,6,2,2);
  c.fillStyle='#ec9cb4'; c.fillRect(3,8,2,1); c.fillRect(9,8,2,1);
}
function drawMiniBun(cv){
  if(!cv)return; const c=cv.getContext('2d'); c.clearRect(0,0,14,12);
  c.fillStyle='#fffdf8'; c.fillRect(3,5,8,6); c.fillRect(3,0,2,6); c.fillRect(9,0,2,6);
  c.fillStyle='#f4b4c6'; c.fillRect(4,1,1,4); c.fillRect(9,1,1,4);
  c.fillStyle='#4f3a4a'; c.fillRect(4,7,2,2); c.fillRect(8,7,2,2);
  c.fillStyle='#ec9cb4'; c.fillRect(3,9,2,1); c.fillRect(9,9,2,1);
}

function rebuildSkyCache() {
  if (!_skyCache) { _skyCache = document.createElement('canvas'); _skyCache.width = WIN_W; _skyCache.height = WIN_H; }
  const c = _skyCache.getContext('2d'), env = S.env || 'night';
  const pals = { day:['#78b2de','#a4cef0','#d0e6f5','#f7f2e4'], sunset:['#5d5682','#a4789c','#e39aa6','#f8cfa8'], rain:['#425468','#5b6f84','#788ca0','#9ab0be'], night:['#262c48','#383f64','#515780','#75749c'] };
  ditherRect(c,0,0,WIN_W,53,pals[env]||pals.night);
  ditherRect(c,0,53,WIN_W,13,[env==='night'?'#343c5e':env==='sunset'?'#8a6d8e':env==='rain'?'#5c7286':'#75afd6',env==='night'?'#242b47':env==='sunset'?'#5f4d70':env==='rain'?'#455b6f':'#5a92bc']);
  c.fillStyle = env==='night'?'#242a46':env==='rain'?'#455b6f':env==='sunset'?'#635072':'#82a6be';
  for(let x=0;x<WIN_W;x++){ const hh=Math.floor(44+Math.sin(x*0.048)*5+Math.cos(x*0.023)*3.5); c.fillRect(x,hh,1,54-hh); }
  if(env==='day'){ drawDisk(c,150,18,10,'rgba(255,248,204,.35)'); drawDisk(c,150,18,7,'#fff9d6'); }
  else if(env==='sunset'){ drawDisk(c,146,38,15,'rgba(255,224,168,.3)'); drawDisk(c,146,38,9,'#ffe9b2'); }
  else if(env==='night'){ drawCrescent(c,152,19,8,3.4,-2.4,6.8,'#fff4c8'); }
}

function drawLivingWindow() {
  const cv = $('winCanvas');
  if (!cv || curApp !== 'home' || _homePg !== 0 || $('shell').classList.contains('is-locked')) {
    if (_winLoopOn) requestAnimationFrame(drawLivingWindow);
    return;
  }
  const c = cv.getContext('2d'), env = S.env || 'night';
  if (!_skyCache) rebuildSkyCache();
  c.drawImage(_skyCache, 0, 0);
  if (env === 'night') {
    WIN_STARS.forEach(s => { const tw=((Math.floor(_winFrame/18)+s.p)%4)!==0; c.fillStyle=tw?'#fff8dc':'rgba(255,248,220,.32)'; c.fillRect(s.x,s.y,1,1); if(s.big&&tw){c.fillStyle='rgba(255,248,220,.6)';c.fillRect(s.x-1,s.y,3,1);c.fillRect(s.x,s.y-1,1,3);} });
    if (!_winShoot.on && _winFrame % 155 === 35) _winShoot = { on:true, x:172, y:10, life:22 };
    if (_winShoot.on) { c.fillStyle='#fffce8'; c.fillRect(Math.floor(_winShoot.x),Math.floor(_winShoot.y),2,2); c.fillStyle='rgba(255,250,216,.55)'; c.fillRect(Math.floor(_winShoot.x+3),Math.floor(_winShoot.y-1),3,1); _winShoot.x-=3.2; _winShoot.y+=1.4; if(--_winShoot.life<=0) _winShoot.on=false; }
  } else {
    WIN_CLOUDS.forEach((cl, idx) => { const cx=Math.floor((cl.x+_winFrame*0.07*(idx%2?0.75:1))%(WIN_W+44))-28; c.fillStyle=env==='sunset'?'#f3bab6':env==='rain'?'#6b8296':'#fff'; c.fillRect(cx,cl.y,cl.w,5); c.fillRect(cx+5,cl.y-3,cl.w-10,4); });
  }
  if (env==='night'||env==='sunset') { c.fillStyle='#ffe29e'; [[26,47],[29,47],[58,48],[76,47],[112,46],[162,48],[168,47]].forEach(([x,y],i)=>{ if((_winFrame>>5)%6!==i) c.fillRect(x,y,2,2); }); }
  if (env==='rain') WIN_RAIN.forEach(r => { r.x-=0.6; r.y+=r.s; if(r.y>63){r.y=-4;r.x=Math.random()*210;} c.fillStyle='rgba(226,242,255,.6)'; c.fillRect(Math.floor(r.x),Math.floor(r.y),1,5); });
  const css = getComputedStyle($('shell'));
  const wf=css.getPropertyValue('--win-frame').trim()||'#5c4558', ws=css.getPropertyValue('--win-sill').trim()||'#866d80', wsh=css.getPropertyValue('--win-sill-hi').trim()||'#b39ab0', ww=css.getPropertyValue('--win-wall').trim()||'#463442', acc=css.getPropertyValue('--acc').trim()||'#e06d92', gold=css.getPropertyValue('--gold').trim()||'#f2be5c';
  if (S.lampOn) for(let y=24;y<65;y++) for(let x=6;x<72;x++){ const d=Math.hypot(x-36,y-52); if(d<31&&((x+y)&1)===0){ c.fillStyle=d<14?'rgba(255,232,162,.34)':'rgba(255,222,148,.16)'; c.fillRect(x,y,1,1); } }
  const sway=Math.round(Math.sin(_winFrame*0.04)); c.fillStyle='rgba(255,252,248,.52)'; c.fillRect(5,4,8,58); c.fillRect(13,4,3+Math.max(0,sway),26); c.fillRect(WIN_W-13,4,8,58); c.fillRect(WIN_W-16-Math.max(0,-sway),4,3,26);
  c.fillStyle=wf; c.fillRect(0,0,WIN_W,4); c.fillRect(0,0,5,62); c.fillRect(WIN_W-5,0,5,62); c.fillRect(98,0,4,62);
  c.fillStyle='#72a288'; const iv=Math.round(Math.sin(_winFrame*0.055)); [[16,4],[17,8],[16,12],[179,4],[178,8],[181,12]].forEach(([x,y],i)=>c.fillRect(x+(i>2?iv:0),y,3,3));
  c.fillStyle=ws; c.fillRect(0,60,WIN_W,6); c.fillStyle=wsh; c.fillRect(0,60,WIN_W,2); c.fillStyle=ww; c.fillRect(0,66,WIN_W,20);
  c.fillStyle=acc; c.fillRect(154,55,20,5); c.fillStyle='#f8ece2'; c.fillRect(156,56,16,3); c.fillStyle='#7da5ba'; c.fillRect(157,50,16,5);
  c.fillStyle='#fffdf8'; c.fillRect(126,53,10,8); c.fillStyle=acc; c.fillRect(126,56,10,2); const st=Math.floor(_winFrame/13)%4; c.fillStyle='rgba(255,255,255,.72)'; c.fillRect(128+(st%2),49-st,1,3);
  c.fillStyle=wf; c.fillRect(29,58,14,3); c.fillRect(35,50,2,8); c.fillStyle=S.lampOn?gold:'#d8cfd6'; c.fillRect(27,44,18,7); c.fillRect(29,42,14,3);
  const kx=72,ky=48,tx=Math.sin(_winFrame*0.12)>0?1:0; c.fillStyle='#fffdf8'; c.fillRect(kx-3+tx,ky+9,4,2); c.fillRect(kx-4+tx,ky+6,2,4); c.fillRect(kx,ky+5,14,8); c.fillRect(kx+1,ky+1,12,6); c.fillRect(kx+1,ky-2,3,3); c.fillRect(kx+10,ky-2,3,3);
  c.fillStyle='#f4b4c6'; c.fillRect(kx+2,ky-1,1,2); c.fillRect(kx+11,ky-1,1,2); c.fillStyle='#4f3a4a';
  if((_winFrame%110)<=102){ c.fillRect(kx+3,ky+3,2,2); c.fillRect(kx+9,ky+3,2,2); } else { c.fillRect(kx+3,ky+4,2,1); c.fillRect(kx+9,ky+4,2,1); }
  c.fillStyle=acc; c.fillRect(kx+2,ky+7,10,2); c.fillStyle=gold; c.fillRect(kx+6,ky+8,2,2);
  if (_winHeart > 0) { const hy=ky-5-(24-_winHeart)*0.45; c.fillStyle=acc; c.fillRect(kx+5,hy,2,2); c.fillRect(kx+8,hy,2,2); c.fillRect(kx+4,hy+1,7,2); c.fillRect(kx+5,hy+3,5,1); c.fillRect(kx+6,hy+4,3,1); _winHeart--; }
  _winFrame++; requestAnimationFrame(drawLivingWindow);
}

function drawDefaultPostcards() {
  const h = $('artHero');
  if (h) { const c=h.getContext('2d'); ditherRect(c,0,0,180,46,['#6a74a8','#c98ca6','#f5bea8','#ffe6b8']); drawDisk(c,126,28,13,'rgba(255,240,192,.35)'); drawDisk(c,126,28,8,'#fff7d8'); ditherRect(c,0,46,180,26,['#8a6d98','#5a4e7c','#40385e']); c.fillStyle='#ffe6b0'; for(let y=0;y<11;y++) c.fillRect(118+Math.round(Math.sin(y)*3),47+y*2,Math.max(4,22-y*1.6),1); c.fillStyle='#3b3048'; c.fillRect(14,41,30,6); c.fillRect(20,36,18,6); c.fillRect(26,26,5,11); c.fillStyle='#fff2bc'; c.fillRect(27,26,3,3); }
  const m1 = $('artM1');
  if (m1) { const c=m1.getContext('2d'); ditherRect(c,0,0,96,42,['#fae0e9','#f8eae2','#e0eef7']); ditherRect(c,0,42,96,16,['#f5e4d8','#e8d5ca']); c.fillStyle='#72a88c'; c.fillRect(46,24,2,18); c.fillRect(38,26,2,16); c.fillRect(54,27,2,15); c.fillStyle='#e06d92'; c.fillRect(43,15,8,9); c.fillStyle='#f2be5c'; c.fillRect(35,19,8,8); c.fillStyle='#a894d2'; c.fillRect(51,20,8,7); c.fillStyle='#fff'; c.fillRect(38,34,18,12); c.fillStyle='#f0d0dc'; c.fillRect(38,40,18,4); }
  const m2 = $('artM2');
  if (m2) { const c=m2.getContext('2d'); ditherRect(c,0,0,96,42,['#323f68','#5b6f9c','#a8aecf']); drawCrescent(c,70,15,7.5,3,-2.2,6.4,'#fff4c8'); c.fillStyle='#fff8dc'; [[14,10],[28,16],[46,9],[18,24]].forEach(([x,y])=>c.fillRect(x,y,1,1)); c.fillStyle='#2a2c44'; c.fillRect(0,40,96,18); c.fillStyle='#fff'; c.fillRect(28,31,12,11); c.fillRect(28,27,3,4); c.fillRect(37,27,3,4); c.fillStyle='#4f3a4a'; c.fillRect(31,34,2,2); c.fillRect(36,34,2,2); c.fillStyle='#fde5ed'; c.fillRect(46,32,11,10); c.fillRect(47,25,3,7); c.fillRect(53,25,3,7); c.fillStyle='#4f3a4a'; c.fillRect(49,35,2,2); c.fillRect(53,35,2,2); }
}

function getAllInstalledHomeExtra() {
  const used = new Set([...S.home.pages[0], ...S.home.pages[1]]);
  return (S.installed || []).filter(id => !used.has(id));
}
function renderHomeKeys(arr) {
  return arr.map(id => {
    const a = APP_CATALOG.find(x => x.id === id); if (!a) return '';
    const custom = S.home.customIcons[id] || {}, name = custom.name || a.n;
    const bdg = id === 'wx' ? S.rooms.reduce((s,r)=>s+(r.unread||0),0) : (id === 'mail' ? S.mail.filter(m=>m.unread).length : 0);
    return `<div class="k-app" data-app="${id}"><button class="k-del" type="button" onclick="event.stopPropagation();removeHomeApp('${id}')">×</button><div class="k-cap" id="kc_${id}" style="--kbg:${custom.bg||a.bg}"><svg viewBox="0 0 24 24" stroke="${a.fg}">${ICON_SVG[id]||ICON_SVG.store}</svg></div>${bdg?`<span class="k-bdg">${bdg}</span>`:''}<span class="kn">${esc(name)}</span></div>`;
  }).join('');
}

function renderHome() {
  const days = getTogetherDays();
  const p1Ids = S.home.pages[0] || DEFAULT_HOME_P1;
  const p2Ids = [...(S.home.pages[1] || DEFAULT_HOME_P2), ...getAllInstalledHomeExtra()].slice(0, 12);
  const unreadRoom = S.rooms[0];
  const lastDock = unreadRoom && unreadRoom.msgs.length ? msgPreviewText(unreadRoom.msgs[unreadRoom.msgs.length-1]) : '轻点开始聊天';

  const v = $('v-home');
  v.classList.toggle('editing', _homeEdit);
  v.innerHTML = `
    <div class="top-bar">
      <div class="hearts"><i></i><i></i><i></i><i></i><i class="off"></i><span style="margin-left:4px">DAY ${String(days).padStart(2,'0')}</span></div>
      <div class="row" style="gap:5px">
        <div class="w-pills">${[['day','晴'],['sunset','暮'],['rain','雨'],['night','夜']].map(([k,l])=>`<button type="button" class="${S.env===k?'on':''}" onclick="setEnv('${k}')">${l}</button>`).join('')}</div>
        <button class="lk-tiny" type="button" onclick="showLock()">锁</button>
      </div>
    </div>
    <div class="edit-strip"><button class="pill gold" type="button" onclick="openApp('store')">+ 商店</button><button class="pill acc" type="button" onclick="_homeEdit=false;renderHome()">完成</button></div>
    <div class="pager" id="homePager"><div class="track" id="homeTrack" style="transform:translate3d(${-_homePg*100}%,0,0)">
      <div class="page">
        <div class="win-frame">
          <div class="win-in" onclick="onWindowTap(event)"><canvas class="px" id="winCanvas" width="200" height="86"></canvas><div class="win-hud"><div class="win-clk" id="winClk">00:00</div><div class="win-dt" id="winDt"></div></div><div class="win-bub" id="winBub">喵呜～</div></div>
          <div class="win-tips"><span id="winTipLbl">${S.profile.status?'状态：'+esc(S.profile.status):'WARM LAMP'}</span><button class="lamp-tag ${S.lampOn?'':'off'}" id="lampBtn" type="button" onclick="toggleLamp()">${S.lampOn?'● 台灯开':'○ 台灯关'}</button></div>
        </div>
        <div class="couple-free">
          <span class="cf-stamp" id="cfStamp">♡ ${String(days).padStart(2,'0')} DAYS${S.home.bpmTaps?' · '+S.home.bpmTaps+' BPM+':''}</span>
          <div class="pol-card left" onclick="pickHomeSlot('avLMedia')"><div class="pol-tape"></div><div class="pol-pic"><canvas class="px" id="cpAvL" width="14" height="12" style="width:56%;height:48%"></canvas><img id="imgAvL" style="display:none" alt="" /><span class="pol-add"><svg class="crisp" width="9" height="9" viewBox="0 0 9 9"><rect x="4" y="1" width="1" height="7" fill="currentColor"/><rect x="1" y="4" width="7" height="1" fill="currentColor"/></svg></span></div><span class="pol-label">${esc(S.profile.name||'我')}</span></div>
          <div class="ecg-bridge" id="ecgBridge" onclick="tapHeart()"><svg class="ecg-svg" viewBox="0 0 100 60"><path class="ecg-glow" d="M-4,32 L15,32 L19,25 L23,39 L27,32 L33,32"/><path class="ecg-glow" d="M67,32 L73,32 L77,25 L81,39 L85,32 L104,32"/><path class="ecg-ln" d="M-4,32 L15,32 L19,25 L23,39 L27,32 L33,32"/><path class="ecg-ln" d="M67,32 L73,32 L77,25 L81,39 L85,32 L104,32"/><g class="ecg-hg"><path class="ecg-hf" d="M50,24 C42,12 31,19 33,32 C35,41 43,46 50,51 C57,46 65,41 67,32 C69,19 58,12 50,24 Z"/><path d="M39,23 C38,26 38,28 39,29" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></g><path class="ecg-pulse" d="M-4,32 L15,32 L19,25 L23,39 L27,32 L33,32 C31,20 42,13 50,24 C58,13 69,20 67,32 L73,32 L77,25 L81,39 L85,32 L104,32"/></svg></div>
          <div class="pol-card right" onclick="pickHomeSlot('avRMedia')"><div class="pol-tape"></div><div class="pol-pic"><canvas class="px" id="cpAvR" width="14" height="12" style="width:56%;height:48%"></canvas><img id="imgAvR" style="display:none" alt="" /><span class="pol-add"><svg class="crisp" width="9" height="9" viewBox="0 0 9 9"><rect x="4" y="1" width="1" height="7" fill="currentColor"/><rect x="1" y="4" width="7" height="1" fill="currentColor"/></svg></span></div><span class="pol-label">${esc((S.chars[0]&&S.chars[0].name)||'TA')}</span></div>
        </div>
        <div class="pbox mus-bar" id="homeMusBar" onclick="openApp('music')"><div class="mus-disc"></div><div class="mus-tx"><b id="hmTitle">暖灯夜曲</b><small id="hmSub">TAP TO OPEN</small><div class="mus-prog"><i id="hmProg"></i></div></div><button class="mus-btn" id="hmPlayBtn" type="button" onclick="event.stopPropagation();musicToggle()"></button></div>
        <div class="key-grid">${renderHomeKeys(p1Ids)}</div>
      </div>
      <div class="page">
        <div class="collage-wall">
          <svg class="wall-string" viewBox="0 0 380 26" preserveAspectRatio="none"><path d="M0,4 Q190,24 380,6" fill="none" stroke="rgba(79,58,74,.28)" stroke-width="1.6" stroke-dasharray="4 3"/></svg>
          <div class="snap snap-hero" onclick="pickHomeSlot('heroMedia')"><div class="s-tape mint"></div><div class="s-pin gold"></div><div class="snap-in"><canvas class="px" id="artHero" width="180" height="72"></canvas><img id="imgHero" style="display:none" alt="" /></div><div class="snap-cap"><b>我和你 · 存档</b><span>NO.01</span></div></div>
          <div class="snap snap-comp" onclick="pickHomeSlot('m2Media')"><div class="s-tape sky"></div><div class="snap-in" style="background:#2b385c"><canvas class="px" id="artM2" width="96" height="58"></canvas><img id="imgM2" style="display:none" alt="" /></div><div class="snap-cap"><b>COMPANION</b></div></div>
          <div class="snap snap-mem" onclick="pickHomeSlot('m1Media')"><div class="s-pin"></div><div class="snap-in" style="background:#f5d8e2"><canvas class="px" id="artM1" width="96" height="58"></canvas><img id="imgM1" style="display:none" alt="" /></div><div class="snap-cap"><b>MEMORY 01</b></div></div>
          <button class="wall-stamp" type="button" onclick="onStampTap()"><b>${S.pal==='meta'?'MEM_DUMP':"'27 · JAN"}</b>${S.pal==='meta'?'PEEK':String(days).padStart(2,'0')+' DAYS'}</button>
        </div>
        <div class="key-grid">${renderHomeKeys(p2Ids)}</div>
        <div class="p2-dual">
          <button class="pbox p2-mini" type="button" onclick="openApp('wallet')"><small>● WALLET</small><b>${fmtMoney(S.wallet.balance)}</b><span>${S.orders.length?S.orders.length+' 笔订单':'收支账单'}</span></button>
          <button class="pbox p2-mini blue" type="button" onclick="shakeLuckyJar()"><small>✦ LUCKY JAR</small><b>幸运玻璃罐</b><span id="slipTxt">${esc(LUCKY_SLIPS[S.home.luckyIdx%LUCKY_SLIPS.length])}</span></button>
        </div>
      </div>
    </div></div>
    <div class="dots"><button type="button" class="${_homePg===0?'on':''}" onclick="goHomePage(0)"></button><button type="button" class="${_homePg===1?'on':''}" onclick="goHomePage(1)"></button></div>
    <div class="rpg-wrap"><div class="rpg-dock" onclick="openApp('wx')"><div class="rpg-av"><canvas class="px" id="rpgCat" width="14" height="12" style="width:22px;height:19px"></canvas></div><div class="rpg-msg"><small>${unreadRoom?'NEW MESSAGE':'WARM LAMP'}</small><span>${esc(lastDock)}</span></div><span class="rpg-go">TALK</span></div></div>
  `;

  updateClock(); drawMiniBun($('cpAvL')); drawMiniCat($('cpAvR')); drawMiniCat($('rpgCat'));
  drawDefaultPostcards(); rebuildSkyCache();
  hydrateMediaEl($('imgAvL'), S.home.avLMedia); hydrateMediaEl($('imgAvR'), S.home.avRMedia);
  hydrateMediaEl($('imgHero'), S.home.heroMedia, s => { if($('artHero')) $('artHero').style.display=s?'block':'none'; });
  hydrateMediaEl($('imgM1'), S.home.m1Media, s => { if($('artM1')) $('artM1').style.display=s?'block':'none'; });
  hydrateMediaEl($('imgM2'), S.home.m2Media, s => { if($('artM2')) $('artM2').style.display=s?'block':'none'; });
  Object.entries(S.home.customIcons||{}).forEach(([id,cfg])=>{ if(cfg?.imgMedia) idbGet(cfg.imgMedia).then(u=>{ const cap=$('kc_'+id); if(cap&&u) cap.innerHTML=`<img src="${u}" alt=""/>`; }); });
  bindHomePager(); bindHomeIcons();
  if (typeof syncMusicUI === 'function') syncMusicUI();
  if (!_winLoopOn) { _winLoopOn = true; requestAnimationFrame(drawLivingWindow); }
}

function goHomePage(i) {
  _homePg = Math.max(0, Math.min(1, i));
  if ($('homePager')) $('homePager').scrollLeft = 0;
  if ($('homeTrack')) $('homeTrack').style.transform = `translate3d(${-_homePg*100}%,0,0)`;
  document.querySelectorAll('#v-home .dots button').forEach((b,idx)=>b.classList.toggle('on',idx===_homePg));
}
function bindHomePager() {
  const p=$('homePager'), t=$('homeTrack'); if(!p||!t)return;
  let sx=0, sy=0, dx=0, dr=false, lk='';
  p.addEventListener('touchstart',e=>{ if(e.touches.length!==1)return; sx=e.touches[0].clientX; sy=e.touches[0].clientY; dx=0; dr=true; lk=''; t.classList.add('drag'); },{passive:true});
  p.addEventListener('touchmove',e=>{ if(!dr)return; const mx=e.touches[0].clientX-sx, my=e.touches[0].clientY-sy; if(!lk&&(Math.abs(mx)>8||Math.abs(my)>8)) lk=Math.abs(mx)>Math.abs(my)?'x':'y'; if(lk!=='x')return; dx=mx; t.style.transform=`translate3d(${-_homePg*p.clientWidth+(((_homePg===0&&dx>0)||(_homePg===1&&dx<0))?dx*0.25:dx)}px,0,0)`; },{passive:true});
  const end=()=>{ if(!dr)return; dr=false; t.classList.remove('drag'); if(lk==='x'&&Math.abs(dx)>Math.max(36,p.clientWidth*0.16)){ if(dx<0&&_homePg<1)_homePg++; else if(dx>0&&_homePg>0)_homePg--; } goHomePage(_homePg); dx=0; lk=''; };
  p.addEventListener('touchend',end,{passive:true}); p.addEventListener('touchcancel',end,{passive:true});
}
function bindHomeIcons() {
  document.querySelectorAll('#v-home .k-app').forEach(el => {
    const id=el.dataset.app; let lp=null, fired=false;
    el.oncontextmenu=e=>{e.preventDefault();_homeEdit=true;renderHome();};
    el.ontouchstart=()=>{fired=false;lp=setTimeout(()=>{lp=null;fired=true;_homeEdit=true;sfx('tap');renderHome();},440);};
    el.ontouchmove=el.ontouchend=()=>{if(lp){clearTimeout(lp);lp=null;}};
    el.onclick=()=>{ if(fired){fired=false;return;} if(_homeEdit) openEditIconModal(id); else openApp(id); };
  });
}
function removeHomeApp(id) {
  const a=APP_CATALOG.find(x=>x.id===id);
  if(a&&!a.core){ S.installed=S.installed.filter(x=>x!==id); toast(`已卸载「${a.n}」`); }
  else { S.home.pages=S.home.pages.map(pg=>pg.filter(x=>x!==id)); toast('已从桌面移除'); }
  saveState(); renderHome();
}
function openEditIconModal(id) {
  const a=APP_CATALOG.find(x=>x.id===id); if(!a)return;
  const cur=S.home.customIcons[id]||{};
  openModal(`<div class="row spb"><b>图标设置 · ${esc(a.n)}</b><button class="pill" type="button" onclick="closeModal()">关</button></div>
    <input class="inp" id="eiName" value="${esc(cur.name||a.n)}" placeholder="名称" />
    <div class="row" style="flex-wrap:wrap;gap:6px">${['#dff2ea','#fde2ec','#e2f0fa','#fff2d4','#efe6fa','#e6edf2','#ece4ea'].map(c=>`<button type="button" onclick="S.home.customIcons['${id}']=Object.assign(S.home.customIcons['${id}']||{},{bg:'${c}'});saveState();renderHome()" style="width:28px;height:28px;border-radius:8px;background:${c};border:2px solid var(--line)"></button>`).join('')}</div>
    <div class="row spb"><button class="pill soft" type="button" id="eiUpBtn">上传图标图</button><button class="pill" type="button" onclick="delete S.home.customIcons['${id}'];saveState();renderHome();closeModal()">还原默认</button></div>
    <button class="pill acc" type="button" id="eiSaveBtn">保存</button>`);
  $('eiUpBtn').onclick=()=>pickFiles('img',false,async f=>{ const u=await compressImageFile(f,256,0.85); if(!u)return; const m=await saveMediaDataUrl(u,'ic'); S.home.customIcons[id]=Object.assign(S.home.customIcons[id]||{},{imgMedia:m}); saveState(); renderHome(); toast('已更换图标图'); });
  $('eiSaveBtn').onclick=()=>{ S.home.customIcons[id]=Object.assign(S.home.customIcons[id]||{},{name:$('eiName').value.trim()||a.n}); saveState(); renderHome(); closeModal(); };
}
function setEnv(e){ S.env=e; saveState(); rebuildSkyCache(); updateClock(); document.querySelectorAll('#v-home .w-pills button').forEach(b=>b.classList.toggle('on',b.textContent==={day:'晴',sunset:'暮',rain:'雨',night:'夜'}[e])); }
function toggleLamp(){ S.lampOn=!S.lampOn; saveState(); sfx('tap'); const b=$('lampBtn'); if(b){b.textContent=S.lampOn?'● 台灯开':'○ 台灯关';b.classList.toggle('off',!S.lampOn);} }
function onWindowTap(ev){
  const cv=$('winCanvas'); if(!cv)return; const x=(ev.clientX-cv.getBoundingClientRect().left)/cv.getBoundingClientRect().width*WIN_W, bub=$('winBub');
  if(x<56){ toggleLamp(); if(bub)bub.textContent=S.lampOn?'灯亮起啦':'关灯看星星'; }
  else if(x>118&&x<146){ if(bub)bub.textContent='热腾腾的茶～'; }
  else { _winHeart=24; sfx('plop'); if(bub)bub.textContent=['喵呜～','一直在陪你','今晚风很软'][_winFrame%3]; }
  if(bub){ bub.classList.add('show'); clearTimeout(onWindowTap._t); onWindowTap._t=setTimeout(()=>bub.classList.remove('show'),1600); }
}
function pickHomeSlot(key){ pickFiles('img',false,async f=>{ const u=await compressImageFile(f,960,0.84); if(!u)return; const mid=await saveMediaDataUrl(u,'hm'); if(S.home[key])idbDel(S.home[key]); S.home[key]=mid; saveState(); renderHome(); toast('已更新图片'); }); }
function tapHeart(){ S.home.bpmTaps=(S.home.bpmTaps||0)+1; saveState(); sfx('pop'); const b=$('ecgBridge'); if(!b)return; if($('cfStamp'))$('cfStamp').textContent=`♡ ${String(getTogetherDays()).padStart(2,'0')} DAYS · ${S.home.bpmTaps} BPM+`; ['♥','♡','✦'].forEach((s,i)=>{const el=document.createElement('span');el.className='ecg-pop';el.textContent=s;el.style.left=(36+i*14)+'%';el.style.animationDelay=(i*0.06)+'s';b.appendChild(el);setTimeout(()=>el.remove(),1050);}); }
function shakeLuckyJar(){ S.home.luckyIdx=(S.home.luckyIdx+1)%LUCKY_SLIPS.length; saveState(); sfx('coin'); if($('slipTxt'))$('slipTxt').textContent=LUCKY_SLIPS[S.home.luckyIdx]; toast('摇出了一张新纸条'); }
function onStampTap(){ if(S.pal==='meta') openModal('<b style="font-family:var(--mono);color:var(--acc-dk)">[MEM_DUMP · 隔窗低语]</b><div style="font-size:12.5px;line-height:1.7">每次点亮屏幕的时候，这扇雾蓝小窗后面也正亮着一盏灯。</div><button class="pill" style="align-self:flex-end" type="button" onclick="closeModal()">收好</button>'); else toast(`相伴第 ${getTogetherDays()} 天`); }

/* =========================================================
   WECHAT (Crisp SVG + Panel Icons + Live Thinking Bubble!)
   ========================================================= */
let _wxTab='list', _wxInRoom=false, _wxQuote=null, _wxDrawer=null, _wxStkTab='mine', _wxVoiceMode=false;
let _ctxMsg=null, _ctxEl=null, _activeRp=null, _curPlayingVoice=null, _voiceAudio=null;
let _chatGame='ttt', _ttt=Array(9).fill(''), _tttMsg='你执 ♥ 先走';
let _aiThink = { on:false, roomId:null, t0:0, text:'', thinkLen:0, tm:0 };

const PLUS_ICO = {
  game: '<svg viewBox="0 0 24 24"><rect x="3" y="7" width="18" height="10" rx="4"/><path d="M7.5 10v4M5.5 12h4M15.5 11h.01M17.5 13h.01"/></svg>',
  pic:  '<svg viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="14" rx="2.5"/><circle cx="9" cy="10" r="1.5"/><path d="M4.5 16.5l4.5-4.5 3.5 3.5 2.5-2.5 4.5 3.5"/></svg>',
  rp:   '<svg viewBox="0 0 24 24"><rect x="5" y="3.5" width="14" height="17" rx="2.5"/><path d="M5 9.5q7 4 14 0"/><circle cx="12" cy="12" r="2"/></svg>',
  tf:   '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M9.5 8.5L12 12l2.5-3.5M8.5 12.5h7M8.5 15h7M12 12v5"/></svg>',
  shop: '<svg viewBox="0 0 24 24"><path d="M6 8h12l-1.2 11.5H7.2z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
  mem:  '<svg viewBox="0 0 24 24"><path d="M6 4h11a2 2 0 0 1 2 2v14H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/><path d="M8.5 9h7M8.5 13h5"/></svg>',
  call: '<svg viewBox="0 0 24 24"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/></svg>',
  book: '<svg viewBox="0 0 24 24"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H12v18H6.5A2.5 2.5 0 0 1 4 18.5zM20 5.5A2.5 2.5 0 0 0 17.5 3H12v18h5.5a2.5 2.5 0 0 0 2.5-2.5z"/></svg>'
};

function ensureRoomForChar(ch) {
  let r = S.rooms.find(x => !x.isGroup && x.charId === ch.id);
  if (!r) {
    r = { id: uid('rm'), isGroup:false, charId:ch.id, name:ch.name, unread:0, msgs:[] };
    if (ch.firstMes) r.msgs.push({ id:uid('m'), role:'ai', kind:'text', text:ch.firstMes, ts:Date.now() });
    S.rooms.push(r); saveState();
  }
  return r;
}
function getActiveRoom() {
  let r = S.rooms.find(x => x.id === S.activeRoom);
  if (!r && S.rooms.length) { r = S.rooms[0]; S.activeRoom = r.id; }
  return r || null;
}
function msgPreviewText(m) {
  if (!m) return '';
  if (m.kind==='recalled') return '撤回了一条消息';
  if (m.kind==='voice') return '[语音] '+(m.dur||3)+'"';
  if (m.kind==='photo') return '[图片]';
  if (m.kind==='stk') return '[表情]';
  if (m.kind==='song') return '[分享歌曲] '+(m.title||'');
  if (m.kind==='rp') return '[红包] '+(m.note||'');
  if (m.kind==='tf') return '[转账] ¥'+m.amt;
  if (m.kind==='pfm') return '[代付] '+m.title;
  return String(m.text||'');
}

function renderWX() {
  const unreadSum = S.rooms.reduce((s,r)=>s+(r.unread||0),0);
  $('v-wx').innerHTML = `
    <div class="hdr" id="wxHdr" style="${_wxTab==='me'?'display:none':''}">
      <button class="bk hdr-l" type="button" onclick="openApp('home')">‹ 桌面</button>
      <span class="hdr-c">${{list:'微信',ct:'通讯录',fd:'发现',me:'我'}[_wxTab]}</span>
      <span class="hdr-r">${_wxTab==='ct'||_wxTab==='list'?`<button class="pill" style="padding:3px 9px;font-size:10.5px" type="button" onclick="openNewGroupModal()">建群</button>`:''}</span>
    </div>
    <div class="wx-pane ${_wxTab==='list'?'on':''}" id="wp-list" style="overflow-y:auto">
      ${S.rooms.length ? `<div class="wx-sess-list">${S.rooms.map(r=>{
        const last=r.msgs[r.msgs.length-1];
        return `<button class="wx-sess" type="button" onclick="enterRoom('${r.id}')"><span class="sav" id="rsav_${r.id}">${esc((r.name||'群').slice(0,1))}</span><span class="wx-s-mid"><b>${esc(r.name)}</b><small>${esc(last?msgPreviewText(last):'还没有消息')}</small></span><span style="font-size:10px;color:var(--mu);align-self:flex-start;padding-top:2px">${last&&last.ts?hmNow(new Date(last.ts)):''}</span>${r.unread?`<span class="wx-s-bdg">${r.unread}</span>`:''}</button>`;
      }).join('')}</div>` : `<div class="scroll"><div class="pbox" style="padding:20px 14px;text-align:center;display:flex;flex-direction:column;gap:9px;align-items:center"><b>还没有角色会话</b><span style="font-size:12px;color:var(--mu)">新建或导入角色卡即可开聊</span><button class="pill acc" type="button" onclick="openApp('set');openSetSub('chars')">去添加角色卡</button></div></div>`}
    </div>
    <div class="wx-pane ${_wxTab==='ct'?'on':''}" id="wp-ct" style="overflow-y:auto">
      <div class="wx-grp">
        <button class="wx-row" type="button" onclick="openApp('set');openSetSub('chars')"><span style="width:26px;height:26px;border-radius:7px;background:var(--gold-soft);border:1.5px solid var(--line);display:inline-flex;align-items:center;justify-content:center;font-weight:700">+</span><span>管理 / 导入角色卡</span><span class="wx-chev">›</span></button>
        <button class="wx-row" type="button" onclick="openNewGroupModal()"><span style="width:26px;height:26px;border-radius:7px;background:var(--acc-soft);border:1.5px solid var(--line);display:inline-flex;align-items:center;justify-content:center;font-weight:700">群</span><span>发起群聊</span><span class="wx-chev">›</span></button>
      </div>
      ${S.chars.length?`<div class="wx-grp">${S.chars.map(ch=>`<button class="wx-row" type="button" onclick="enterRoom(ensureRoomForChar(S.chars.find(x=>x.id==='${ch.id}')).id)"><span style="width:28px;height:28px;border-radius:8px;background:var(--acc-soft);border:1.5px solid var(--line);display:inline-flex;align-items:center;justify-content:center;font-weight:700">${esc(ch.name.slice(0,1))}</span><span>${esc(ch.name)}</span><span class="wx-chev">›</span></button>`).join('')}</div>`:''}
    </div>
    <div class="wx-pane ${_wxTab==='fd'?'on':''}" id="wp-fd" style="overflow-y:auto">
      <div class="wx-grp"><button class="wx-row" type="button" onclick="openMomentsView()"><svg viewBox="0 0 24 24" stroke="#6ca0c9"><circle cx="12" cy="12" r="9"/><path d="M12 3l3 9-3 9-3-9z"/></svg><span>朋友圈</span><span class="wx-chev">›</span></button></div>
    </div>
    <div class="wx-pane ${_wxTab==='me'?'on':''}" id="wp-me" style="overflow-y:auto;padding-bottom:16px">
      <div class="me-hero">
        <div class="row" style="gap:12px" onclick="editProfileModal()"><div class="me-av" id="meAvBox">${esc((S.profile.name||'我').slice(0,1))}</div><div style="flex:1;min-width:0"><b style="display:block;font-size:17px">${esc(S.profile.name||'我')}</b><small style="font-family:var(--mono);font-size:11px;color:var(--mu)">ID: ${esc(S.profile.wxId||'warm_lamp_01')}</small></div><span style="color:var(--mu);font-size:18px">›</span></div>
        <div class="row" style="padding-left:72px"><button class="me-st" type="button" onclick="openStatusModal()">${S.profile.status?'● '+esc(S.profile.status):'+ 设个状态'}</button></div>
      </div>
      <div class="wx-grp"><button class="wx-row" type="button" onclick="openApp('wallet')"><svg viewBox="0 0 24 24" stroke="#3bb66b"><circle cx="12" cy="12" r="9"/><path d="M8.5 12l2.5 2.5 4.8-5"/></svg><span>服务</span><span class="wx-rval">${fmtMoney(S.wallet.balance)}</span><span class="wx-chev">›</span></button></div>
      <div class="wx-grp">
        <button class="wx-row" type="button" onclick="openMomentsView()"><svg viewBox="0 0 24 24" stroke="#5b9bd5"><rect x="3.5" y="5" width="17" height="14" rx="2.5"/><path d="M4.5 16l4.5-4 3.5 3 2.5-2 4 3.5"/></svg><span>朋友圈</span><span class="wx-chev">›</span></button>
        <button class="wx-row" type="button" onclick="openApp('store')"><svg viewBox="0 0 24 24" stroke="#e86a4c"><path d="M5 9a7 7 0 0 0 14 0"/><rect x="3.5" y="6" width="17" height="3.5" rx="1.5"/></svg><span>小店与卡包</span><span class="wx-chev">›</span></button>
        <button class="wx-row" type="button" onclick="openApp('gal')"><svg viewBox="0 0 24 24" stroke="#e5b842"><circle cx="12" cy="12" r="9"/><path d="M8.5 14s1.3 2 3.5 2 3.5-2 3.5-2"/></svg><span>相册与表情</span><span class="wx-chev">›</span></button>
      </div>
      <div class="wx-grp"><button class="wx-row" type="button" onclick="openApp('set')"><svg viewBox="0 0 24 24" stroke="#6c8fa8"><circle cx="12" cy="12" r="3"/><path d="M12 3v2M12 19v2M4.8 4.8l1.5 1.5M17.7 17.7l1.5 1.5M3 12h2M19 12h2"/></svg><span>设置</span><span class="wx-chev">›</span></button></div>
    </div>
    <div class="wx-tabbar">
      <button class="wtb ${_wxTab==='list'?'on':''}" type="button" onclick="_wxTab='list';renderWX()"><svg viewBox="0 0 24 24"><path d="M20.5 11.8a8.2 8.2 0 0 1-11.8 7.3L3.8 20.3l1.1-4.8A8.2 8.2 0 1 1 20.5 11.8z"/></svg><span>微信</span>${unreadSum?`<i class="w-pill">${unreadSum}</i>`:''}</button>
      <button class="wtb ${_wxTab==='ct'?'on':''}" type="button" onclick="_wxTab='ct';renderWX()"><svg viewBox="0 0 24 24"><circle cx="10" cy="8" r="3.5"/><path d="M3.5 19a6.5 6.5 0 0 1 13 0M16 7h4M16 11h4"/></svg><span>通讯录</span></button>
      <button class="wtb ${_wxTab==='fd'?'on':''}" type="button" onclick="_wxTab='fd';renderWX()"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M14.8 9.2l-2 5.6-5.6 2 2-5.6z"/></svg><span>发现</span></button>
      <button class="wtb ${_wxTab==='me'?'on':''}" type="button" onclick="_wxTab='me';renderWX()"><svg viewBox="0 0 24 24"><circle cx="12" cy="8.5" r="3.6"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/></svg><span>我</span></button>
    </div>
    <div class="wx-room ${_wxInRoom?'on':''}" id="wxRoom"></div>
    <div class="wx-room" id="wxMoments"></div>
  `;
  S.rooms.forEach(r => { const ch=S.chars.find(c=>c.id===r.charId); if(ch?.avMedia) idbGet(ch.avMedia).then(u=>{const el=$('rsav_'+r.id);if(el&&u)el.innerHTML=`<img src="${u}" alt=""/>`;}); });
  if (S.profile.avMedia) idbGet(S.profile.avMedia).then(u=>{const el=$('meAvBox');if(el&&u)el.innerHTML=`<img src="${u}" alt=""/>`;});
  if (_wxInRoom) renderChatRoom();
}

function enterRoom(roomId) { const r=S.rooms.find(x=>x.id===roomId); if(!r)return; S.activeRoom=r.id; r.unread=0; saveState(); _wxInRoom=true; _wxQuote=null; _wxDrawer=null; renderWX(); }
function leaveRoom() { _wxInRoom=false; _wxDrawer=null; closeCtx(); renderWX(); }
function openRoomMenu() {
  const r = getActiveRoom(); if (!r) return;
  openSheet(`<b>${esc(r.name)}</b>
    <button class="pill soft" type="button" onclick="closeSheet();openChatCssModal()">自定义气泡 CSS</button>
    <button class="pill gold" type="button" onclick="closeSheet();summarizeRoomToWB()">保存聊天记忆到世界书</button>
    ${!r.isGroup&&r.charId?`<button class="pill" type="button" onclick="closeSheet();openApp('set');openSetSub('chars');openCharEditor('${r.charId}')">编辑 / 改名角色卡</button>`:''}
    <button class="pill dg" type="button" onclick="if(confirm('清空该会话消息？')){getActiveRoom().msgs=[];saveState();closeSheet();renderChatMessages();}">清空聊天记录</button>
    <button class="pill dg" type="button" onclick="if(confirm('删除这个会话？')){S.rooms=S.rooms.filter(x=>x.id!=='${r.id}');S.activeRoom=S.rooms[0]?.id||null;saveState();closeSheet();leaveRoom();}">删除会话</button>
    <button class="pill" type="button" onclick="closeSheet()">取消</button>`);
}

function waveBarsHtml(dur) {
  const n=Math.max(5,Math.min(10,(Number(dur)||3)+2)), hs=[7,13,9,15,11,8,12,9,6];
  return Array.from({length:n},(_,i)=>`<i style="--h:${hs[i%hs.length]}px;--d:${(i*0.09).toFixed(2)}s"></i>`).join('');
}

function renderChatRoom() {
  const box=$('wxRoom'), r=getActiveRoom(); if(!box||!r)return;
  const plusTile = (key, label, bg, fg, onclick) =>
    `<button class="pi" type="button" onclick="${onclick}"><b style="background:${bg};color:${fg}"><svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${PLUS_ICO[key]}</svg></b><span>${label}</span></button>`;

  box.innerHTML = `
    <div class="hdr">
      <button class="bk hdr-l" type="button" onclick="leaveRoom()">‹</button>
      <div class="ch-sw hdr-c"><button class="on" type="button">线上</button><button type="button" onclick="openNovel()">线下</button></div>
      <button class="bk hdr-r" type="button" onclick="openRoomMenu()">···</button>
    </div>
    <div class="game-dock" id="chatGameDock">
      <div class="gd-bar" onclick="$('chatGameDock').classList.toggle('open')"><span id="gdLbl">● 井字棋</span><div class="row" style="gap:8px"><span>▾</span><button type="button" onclick="event.stopPropagation();$('chatGameDock').classList.remove('mounted','open')" style="font-size:15px;font-weight:700">×</button></div></div>
      <div class="gd-body" id="gdBody"></div>
    </div>
    <div class="ch-body" id="chBody"></div>
    <div class="cmw">
      <div class="qbar ${_wxQuote?'on':''}" id="wxQbar"><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1">${_wxQuote?'引用：'+esc(_wxQuote):''}</span><button type="button" onclick="_wxQuote=null;renderChatRoom()" style="font-weight:700;padding-left:8px">×</button></div>
      <div class="drawer ${_wxDrawer==='stk'?'open':''}" id="wxStkDrawer">
        <div class="row spb" style="margin-bottom:6px"><div class="seg" style="width:128px"><button type="button" class="${_wxStkTab==='mine'?'on':''}" onclick="_wxStkTab='mine';renderStickerDrawer()">我的</button><button type="button" class="${_wxStkTab==='ai'?'on':''}" onclick="_wxStkTab='ai';renderStickerDrawer()">TA</button></div><button class="pill acc" style="padding:3px 10px;font-size:10.5px" type="button" onclick="uploadStickers()">+ 上传</button></div>
        <div id="wxStkBox"></div>
      </div>
      <div class="drawer ${_wxDrawer==='plus'?'open':''}" id="wxPlusDrawer">
        <div class="plus-grid">
          ${plusTile('game','小游戏','#fff3d6','#b87a24','_wxDrawer=null;launchChatGame()')}
          ${plusTile('pic', '照片',  '#e2f0fa','#3d729c','_wxDrawer=null;sendChatPhoto()')}
          ${plusTile('rp',  '红包',  '#ffe7e5','#c9443a',"_wxDrawer=null;openSendFin('rp')")}
          ${plusTile('tf',  '转账',  '#ffefd9','#c77522',"_wxDrawer=null;openSendFin('tf')")}
          ${plusTile('shop','淘宝',  '#ffece5','#d94c24',"_wxDrawer=null;openApp('tb')")}
          ${plusTile('mem', '存记忆','#efe6fa','#6c5296','_wxDrawer=null;summarizeRoomToWB()')}
          ${plusTile('call','让TA说','#fde5ed','#bd4d72','_wxDrawer=null;triggerAIReply(true)')}
          ${plusTile('book','线下',  '#e2f5ec','#2d825e','_wxDrawer=null;openNovel()')}
        </div>
      </div>
      <div class="wx-cmp" id="wxCmp">
        <button class="wx-cbtn" type="button" onclick="_wxVoiceMode=!_wxVoiceMode;renderChatRoom()" aria-label="语音"><svg viewBox="0 0 24 24"><path d="M5 10.5a3 3 0 0 1 0 3"/><path d="M8.5 7.5a7 7 0 0 1 0 9"/><path d="M12.5 5a10.5 10.5 0 0 1 0 14"/></svg></button>
        ${_wxVoiceMode
          ? `<button class="wx-cinp" type="button" style="font-weight:700" onclick="sendMyVoiceModal()">点击发送语音</button>`
          : `<input class="wx-cinp" id="wxInp" placeholder="发送消息" oninput="$('wxCmp').classList.toggle('has-txt',!!this.value.trim())" onkeydown="if(event.key==='Enter')sendWxMessage()" />`}
        <button class="wx-cbtn" type="button" onclick="_wxDrawer=_wxDrawer==='stk'?null:'stk';renderChatRoom()" aria-label="表情"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M8.5 14s1.3 2 3.5 2 3.5-2 3.5-2M9 9.5h.01M15 9.5h.01"/></svg></button>
        <button class="wx-cbtn wx-plus" type="button" onclick="_wxDrawer=_wxDrawer==='plus'?null:'plus';renderChatRoom()" aria-label="更多"><svg viewBox="0 0 24 24"><path d="M12 6v12M6 12h12"/></svg></button>
        <button class="wx-send" type="button" onclick="sendWxMessage()">发送</button>
      </div>
    </div>`;
  renderChatMessages();
  if (_wxDrawer === 'stk') renderStickerDrawer();
}

function renderChatMessages() {
  const b=$('chBody'), r=getActiveRoom(); if(!b||!r)return;
  const ch=S.chars.find(c=>c.id===r.charId);
  let html = `<div class="ch-ts">${esc(r.name)}</div>` + r.msgs.map(m => {
    if (m.kind==='recalled') {
      return `<div class="sys-tip"><span>${m.role==='me'?'你':esc(m.sender||r.name)} 撤回了一条消息</span>${m.role==='me'&&m.raw?`<button type="button" onclick="reEditMsg('${m.id}')">重新编辑</button>`:''}${m.role==='ai'&&m.raw?`<button type="button" onclick="peekRecall('${m.id}')">偷看</button>`:''}</div>`;
    }
    const me=m.role==='me';
    const avHtml=`<div class="av ${me?'me':''}" id="mav_${m.id}">${esc((me?S.profile.name:m.sender||r.name).slice(0,1))}</div>`;
    const qHtml=m.quote?`<div class="q-tag">${esc(m.quote)}</div>`:'';
    let inner='';
    if (m.kind==='voice') {
      const playing=_curPlayingVoice===m.id, showT=m.showText||S.api.autoStt;
      inner=`<div class="v-row"><button class="v-bub ${playing?'playing':''}" data-mid="${m.id}" type="button" onclick="playVoiceMsg('${m.id}')"><span class="v-ico">${playing?SVG_PAUSE:SVG_PLAY}</span><span class="v-wave">${waveBarsHtml(m.dur)}</span><span class="v-dur">${m.dur||3}"</span></button>${m.unread&&!me?'<i class="v-dot"></i>':''}<button class="v-stt-btn" type="button" onclick="toggleVoiceSTT('${m.id}')">${showT?'收起':'转文字'}</button></div>${showT?`<div class="v-stt-box">${esc(m.text)}</div>`:''}`;
    } else if (m.kind==='stk') {
      inner=`<div class="smsg" data-mid="${m.id}"><img id="stkimg_${m.id}" alt=""/></div>`;
    } else if (m.kind==='photo') {
      inner=`<div class="ph-msg" data-mid="${m.id}" onclick="openChatPhoto('${m.mediaId||''}','${esc(m.caption||'').replace(/'/g,'')}')">${m.mediaId?`<img id="phimg_${m.id}" alt=""/>`:`<div style="height:110px;background:linear-gradient(145deg,#9eb8d6,#dfc2d8 58%,#f7d6be);display:flex;align-items:center;justify-content:center;color:#fff;font-size:11px;padding:8px;text-align:center">${esc(m.caption||'照片')}</div>`}${m.caption&&m.mediaId?`<div class="ph-msg-cap">${esc(m.caption)}</div>`:''}</div>`;
    } else if (m.kind==='song') {
      const tr=S.music.tracks.find(t=>t.id===m.trackId)||S.music.tracks[0];
      const isCur=tr&&S.music.curId===tr.id&&(typeof _muPlaying!=='undefined'&&_muPlaying);
      inner=`<div class="song-card" data-mid="${m.id}" onclick="if(typeof musicPlayById==='function')musicPlayById('${m.trackId}')"><div class="sc-top"><div class="sc-disc" style="background:${tr?tr.cover:'var(--acc-soft)'}"></div><div style="flex:1;min-width:0"><b style="display:block;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(m.title||(tr&&tr.title)||'曲目')}</b><small style="color:var(--mu);font-size:10.5px">${esc(m.artist||(tr&&tr.artist)||'')}</small></div><button class="sc-play" type="button" onclick="event.stopPropagation();if(typeof musicToggleTrack==='function')musicToggleTrack('${m.trackId}')">${isCur?SVG_PAUSE:SVG_PLAY}</button></div>${m.note?`<div class="sc-note">${esc(m.note)}</div>`:''}</div>`;
    } else if (m.kind==='rp') {
      inner=`<div class="wx-rp ${m.opened?'opened':''}" data-mid="${m.id}" onclick="clickRedPacket('${m.id}')"><div class="wx-rp-top"><div class="wx-rp-ico"><i></i></div><div style="min-width:0;flex:1"><b style="display:block;font-size:13px">${esc(m.note||'一点心意')}</b><small style="font-size:10px;opacity:.9">${m.opened?'已领取':'领取红包'}</small></div></div><div class="wx-rp-foot"><span>${m.isGroup?'拼手气红包':'微信红包'}</span></div></div>`;
    } else if (m.kind==='tf') {
      inner=`<div class="tf-card ${m.done?'done':''}" data-mid="${m.id}" onclick="clickTransfer('${m.id}')"><div class="tf-top"><div class="tf-ico">¥</div><div><div style="font-size:18px;font-weight:700;font-family:var(--mono)">¥${esc(m.amt)}</div><div style="font-size:10.5px">${esc(m.note||'转账')}</div></div></div><div class="tf-foot"><span>转账</span><span>${m.done?'已收款':'点确认收款'}</span></div></div>`;
    } else if (m.kind==='pfm') {
      inner=`<div class="pfm-card" data-mid="${m.id}"><div class="pfm-hd"><span>代付请求</span><span>${m.paid?'已付款':'待付款'}</span></div><div class="pfm-bd"><div style="width:40px;height:40px;border-radius:9px;border:1.8px solid var(--line);background:${m.bg||'var(--acc-soft)'};display:flex;align-items:center;justify-content:center;color:#fff;font-size:10px;font-weight:800;flex-shrink:0">${esc(m.lbl||'ITEM')}</div><div style="flex:1;min-width:0"><b style="display:block;font-size:12.5px">${esc(m.title)}</b><small style="font-family:var(--mono);color:var(--acc-dk);font-weight:700">¥${Number(m.amt).toFixed(2)}</small></div></div><div class="pfm-ft"><span style="font-size:10px;color:var(--mu)">${m.paid?'备货配送中':'等待付款'}</span>${m.paid?'':`<button class="pill acc" style="padding:3px 9px;font-size:10.5px" type="button" onclick="confirmPayForMe('${m.id}')">代付</button>`}</div></div>`;
    } else {
      inner=`<div class="bub ${me?'b-me':'b-ai'}" data-mid="${m.id}">${esc(m.text)}</div>`;
    }
    return `<div class="msg ${me?'me':''}">${avHtml}<div class="mc">${!me&&r.isGroup?`<div class="mn">${esc(m.sender||r.name)}</div>`:''}${qHtml}${inner}</div></div>`;
  }).join('');

  /* Live persistent thinking bubble with elapsed seconds & Cancel button! */
  if (_aiThink.on && _aiThink.roomId === r.id) {
    const sec = Math.floor((Date.now() - _aiThink.t0) / 1000);
    const preview = _aiThink.text ? esc(_aiThink.text.replace(/\|\|\|/g, ' · ').slice(-120)) : `正在思考… ${sec}s`;
    html += `<div class="msg" id="aiThinkRow"><div class="av">${esc((r.name||'T').slice(0,1))}</div><div class="mc"><div class="bub b-ai" style="border-style:dashed;opacity:.88;display:flex;align-items:center;gap:8px"><span id="aiThinkTxt">${preview}</span><button class="pill dg" style="padding:2px 7px;font-size:10px" type="button" onclick="cancelActiveRequest()">取消</button></div></div></div>`;
  }

  b.innerHTML = html;
  r.msgs.forEach(m => {
    if (m.role==='me'&&S.profile.avMedia) idbGet(S.profile.avMedia).then(u=>{const el=$('mav_'+m.id);if(el&&u)el.innerHTML=`<img src="${u}" alt=""/>`;});
    else if (ch?.avMedia) idbGet(ch.avMedia).then(u=>{const el=$('mav_'+m.id);if(el&&u)el.innerHTML=`<img src="${u}" alt=""/>`;});
    if (m.kind==='stk'&&m.mediaId) idbGet(m.mediaId).then(u=>{const el=$('stkimg_'+m.id);if(el&&u)el.src=u;});
    if (m.kind==='photo'&&m.mediaId) idbGet(m.mediaId).then(u=>{const el=$('phimg_'+m.id);if(el&&u)el.src=u;});
  });
  b.querySelectorAll('[data-mid]').forEach(el => {
    const mid=el.dataset.mid; let lp=null;
    el.oncontextmenu=e=>{e.preventDefault();openMsgCtx(mid,el);};
    el.ontouchstart=()=>{lp=setTimeout(()=>{lp=null;openMsgCtx(mid,el);},360);};
    el.ontouchmove=el.ontouchend=el.ontouchcancel=()=>{if(lp){clearTimeout(lp);lp=null;}};
  });
  b.scrollTop = b.scrollHeight;
}
function peekRecall(mid){ const m=getActiveRoom()?.msgs.find(x=>x.id===mid); if(m?.raw) toast(m.raw, 3400); }

function openMsgCtx(mid, el) {
  const r=getActiveRoom(), m=r?.msgs.find(x=>x.id===mid); if(!m||m.kind==='recalled')return;
  if(_ctxEl) _ctxEl.classList.remove('picked'); _ctxEl=el; el.classList.add('picked'); _ctxMsg=m;
  const pop=$('ctxPop');
  pop.innerHTML=`<button class="ctx-b" type="button" onclick="_wxQuote=_ctxMsg.text||msgPreviewText(_ctxMsg);closeCtx();renderChatRoom()"><svg viewBox="0 0 24 24"><path d="M9 14L4 9l5-5"/><path d="M20 20v-7a4 4 0 0 0-4-4H4"/></svg><span>引用</span></button><button class="ctx-b" type="button" onclick="navigator.clipboard?.writeText(_ctxMsg.text||msgPreviewText(_ctxMsg)).finally(()=>toast('已复制'));closeCtx()"><svg viewBox="0 0 24 24"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg><span>复制</span></button><button class="ctx-b" type="button" onclick="recallMsg('${m.id}')"><svg viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg><span>撤回</span></button><button class="ctx-b dg" type="button" onclick="deleteMsg('${m.id}')"><svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg><span>删除</span></button>`;
  pop.className='ctx-pop on above'; $('ctxMask').classList.add('on');
  const vr=$('shell').getBoundingClientRect(), br=el.getBoundingClientRect(), pw=pop.offsetWidth, ph=pop.offsetHeight;
  let top=br.top-vr.top-ph-10, cls='above'; if(top<54){top=br.bottom-vr.top+10;cls='below';}
  const bCtr=(br.left+br.right)/2-vr.left, left=Math.max(10,Math.min(vr.width-pw-10,bCtr-pw/2));
  pop.className='ctx-pop on '+cls; pop.style.left=left+'px'; pop.style.top=top+'px'; pop.style.setProperty('--ax',Math.max(18,Math.min(pw-18,bCtr-left))+'px');
}
function closeCtx(){ $('ctxMask').classList.remove('on'); $('ctxPop').classList.remove('on'); if(_ctxEl){_ctxEl.classList.remove('picked');_ctxEl=null;} }
function recallMsg(mid){ const m=getActiveRoom()?.msgs.find(x=>x.id===mid); if(!m)return; m.raw=m.text||msgPreviewText(m); m.kind='recalled'; m.text=''; closeCtx(); saveState(); renderChatMessages(); }
function reEditMsg(mid){ const m=getActiveRoom()?.msgs.find(x=>x.id===mid); if(!m?.raw)return; _wxVoiceMode=false; renderChatRoom(); const inp=$('wxInp'); if(inp){inp.value=m.raw;$('wxCmp').classList.add('has-txt');inp.focus();} }
function deleteMsg(mid){ const r=getActiveRoom(); if(!r)return; r.msgs=r.msgs.filter(x=>x.id!==mid); closeCtx(); saveState(); renderChatMessages(); }

function toggleVoiceSTT(mid){ const m=getActiveRoom()?.msgs.find(x=>x.id===mid); if(!m)return; m.showText=!m.showText; saveState(); renderChatMessages(); }
async function playVoiceMsg(mid){
  const m=getActiveRoom()?.msgs.find(x=>x.id===mid); if(!m)return;
  if(_voiceAudio){_voiceAudio.pause();_voiceAudio=null;}
  if(_curPlayingVoice===mid){_curPlayingVoice=null;renderChatMessages();return;}
  m.unread=false; _curPlayingVoice=mid; renderChatMessages();
  try{
    if(!m.audioMedia&&S.tts.enabled&&S.tts.key&&S.tts.voiceId){ toast('正在合成语音…'); m.audioMedia=await synthesizeMiniMax(m.text,m.emotion||''); saveState(); }
    if(m.audioMedia){ const url=await idbGet(m.audioMedia); if(url){ _voiceAudio=new Audio(url); _voiceAudio.volume=Math.min(1,S.vol.muted?0:(S.vol.voc||100)/100); _voiceAudio.onended=()=>{_curPlayingVoice=null;renderChatMessages();}; await _voiceAudio.play(); return; } }
  }catch(e){ toast(e.message.slice(0,32)); }
  sfx('pop'); setTimeout(()=>{ if(_curPlayingVoice===mid){_curPlayingVoice=null;renderChatMessages();} }, Math.max(900,(m.dur||3)*500));
}

function renderStickerDrawer(){
  const list=S.stickers[_wxStkTab]||[], box=$('wxStkBox'); if(!box)return;
  if(!list.length){ box.innerHTML='<div class="stk-empty">空空如也</div>'; return; }
  box.innerHTML=`<div class="stk-grid">${list.map((s,i)=>`<button class="stk-it" type="button" onclick="sendSticker(${i})"><img id="stkd_${s.id}" alt=""/><span>${esc(s.name)}</span></button>`).join('')}</div>`;
  list.forEach(s=>idbGet(s.mediaId).then(u=>{const el=$('stkd_'+s.id);if(el&&u)el.src=u;}));
}
function uploadStickers(){ pickFiles('img',true,async fs=>{ for(const f of fs){const u=await compressImageFile(f,320,0.86);if(!u)continue;const mid=await saveMediaDataUrl(u,'stk');S.stickers[_wxStkTab].push({id:uid('s'),name:f.name.replace(/\.[^.]+$/,'').slice(0,8),mediaId:mid});} saveState(); renderStickerDrawer(); toast(`已上传 ${fs.length} 个表情`); }); }
function sendSticker(idx){ const s=(S.stickers[_wxStkTab]||[])[idx], r=getActiveRoom(); if(!s||!r)return; r.msgs.push({id:uid('m'),role:_wxStkTab==='mine'?'me':'ai',kind:'stk',mediaId:s.mediaId,text:`[表情:${s.name}]`,ts:Date.now()}); _wxDrawer=null; saveState(); renderChatRoom(); }
function sendChatPhoto(){ pickFiles('img',false,async f=>{ const r=getActiveRoom(); if(!r)return; const u=await compressImageFile(f,960,0.84); if(!u)return; const mid=await saveMediaDataUrl(u,'ph'); r.msgs.push({id:uid('m'),role:'me',kind:'photo',mediaId:mid,caption:'',text:'[图片]',ts:Date.now()}); S.gallery.unshift({id:uid('gl'),cat:'me',tag:'我的',mediaId:mid,cap:'',ts:Date.now()}); saveState(); renderChatMessages(); }); }
async function openChatPhoto(mid,cap){ if(!mid)return; const u=await idbGet(mid); if(!u)return; openLightbox(u,cap,[]); }
function sendMyVoiceModal(){ openModal('<b>发送语音</b><input class="inp" id="mvTxt" placeholder="想说的话…" /><button class="pill acc" type="button" id="mvGo">发送</button>'); $('mvGo').onclick=()=>{const t=$('mvTxt').value.trim();if(!t)return;const r=getActiveRoom();if(!r)return;r.msgs.push({id:uid('m'),role:'me',kind:'voice',dur:Math.max(2,Math.min(15,Math.ceil(t.length/3))),text:t,ts:Date.now()});saveState();closeModal();renderChatMessages();}; }

function openSendFin(kind){
  openModal(`<b>${kind==='rp'?'发红包':'发起转账'}</b><input class="inp" id="finAmt" type="number" value="${kind==='rp'?52:100}" /><input class="inp" id="finNote" placeholder="${kind==='rp'?'祝福语':'说明'}" /><button class="pill acc" type="button" id="finGo">${kind==='rp'?'塞进红包':'确认转账'}</button>`);
  $('finGo').onclick=()=>{
    const r=getActiveRoom(); if(!r)return; const amt=Math.max(0.01,Number($('finAmt').value)||52);
    if(kind==='rp'){ addBill('out',`发出红包 · ${r.name}`,amt,'红包'); r.msgs.push({id:uid('m'),role:'me',kind:'rp',isGroup:!!r.isGroup,total:amt,note:$('finNote').value.trim()||'一点心意',opened:false,claims:[],ts:Date.now()}); }
    else { addBill('out',`转账 · ${r.name}`,amt,'转账'); r.msgs.push({id:uid('m'),role:'me',kind:'tf',amt:amt.toFixed(2),note:$('finNote').value.trim()||'转账给你',done:false,ts:Date.now()}); }
    closeModal(); saveState(); renderChatMessages();
  };
}
function clickRedPacket(mid){ const r=getActiveRoom(), m=r?.msgs.find(x=>x.id===mid); if(!m)return; _activeRp=m; if(m.opened)return showRpDetail(m); $('rpFrom').textContent=`${m.role==='me'?S.profile.name:(m.sender||r.name)}的${m.isGroup?'拼手气红包':'红包'}`; $('rpEnvAv').textContent=(m.role==='me'?S.profile.name:(m.sender||r.name)).slice(0,1); $('rpWish').textContent=m.note||'一点暖暖心意'; $('rpMask').classList.add('open'); }
function confirmOpenRp(){
  const b=$('rpOpenBtn'); b.classList.add('spin');
  setTimeout(()=>{ b.classList.remove('spin'); $('rpMask').classList.remove('open'); const m=_activeRp; if(!m)return; m.opened=true; const r=getActiveRoom();
    if(m.isGroup){ const names=[S.profile.name||'我',...(r.memberNames||['成员'])]; let left=Number(m.total); const claims=[]; names.forEach((nm,i)=>{ const amt=i===names.length-1?+left.toFixed(2):+Math.max(0.01,left*(0.25+Math.random()*0.5)).toFixed(2); left=Math.max(0,left-amt); claims.push({name:nm,amt,best:false}); }); const mx=Math.max(...claims.map(c=>c.amt)); claims.forEach(c=>c.best=(c.amt===mx)); m.claims=claims; const mine=claims.find(c=>c.name===(S.profile.name||'我')); if(mine&&m.role!=='me')addBill('in','群红包',mine.amt,'红包'); }
    else { m.claims=[{name:m.role==='me'?(r.name||'TA'):(S.profile.name||'我'),amt:Number(m.total),best:false}]; if(m.role!=='me')addBill('in',`红包 · ${r.name}`,Number(m.total),'红包'); }
    sfx('coin'); saveState(); renderChatMessages(); showRpDetail(m);
  },480);
}
function showRpDetail(m){ const r=getActiveRoom(); $('rpdFrom').textContent=`${m.role==='me'?S.profile.name:(m.sender||r?.name||'TA')}的红包`; $('rpdWish').textContent=m.note||''; const mine=m.claims.find(c=>c.name===(S.profile.name||'我'))||m.claims[0]; $('rpdAmt').textContent=Number(mine?.amt||0).toFixed(2); $('rpdList').innerHTML=m.claims.map(c=>`<div class="rpd-it"><div style="flex:1"><b>${esc(c.name)}</b></div><div style="text-align:right"><b>${Number(c.amt).toFixed(2)} 元</b>${(m.isGroup&&c.best)?'<div class="rpd-best">手气最佳</div>':''}</div></div>`).join(''); $('rpDetail').classList.add('open'); }
function clickTransfer(mid){ const r=getActiveRoom(), m=r?.msgs.find(x=>x.id===mid); if(!m||m.done)return; m.done=true; if(m.role!=='me')addBill('in',`收款 · ${r.name}`,Number(m.amt),'转账'); sfx('coin'); saveState(); renderChatMessages(); toast(`已收款 ¥${m.amt}`); }
function confirmPayForMe(mid){ const r=getActiveRoom(), m=r?.msgs.find(x=>x.id===mid); if(!m||m.paid)return; m.paid=true; S.orders.unshift({id:uid('od'),app:m.app||'tb',title:m.title,amt:m.amt,status:'备货配送中',ts:Date.now()}); S.bag.unshift({id:uid('bg'),name:m.title,from:r.name,ts:Date.now()}); sfx('coin'); saveState(); renderChatMessages(); toast('已代付完成'); }

function appendSharedSongCard(roomId,trackId,note){ const r=S.rooms.find(x=>x.id===roomId)||getActiveRoom(), tr=S.music.tracks.find(t=>t.id===trackId); if(!r||!tr)return false; r.msgs.push({id:uid('m'),role:'me',kind:'song',trackId:tr.id,title:tr.title,artist:tr.artist,note:note||'分享给你听～',ts:Date.now()}); saveState(); showBanner('♪',`已分享给 ${r.name}`,tr.title,()=>{openApp('wx');enterRoom(r.id);}); return true; }
function appendPayForMeCard(app,title,amt,bg,lbl){ const r=getActiveRoom(); if(!r){toast('请先添加角色卡');return false;} r.msgs.push({id:uid('m'),role:'me',kind:'pfm',app,title,amt,bg,lbl,paid:false,ts:Date.now()}); saveState(); openApp('wx'); enterRoom(r.id); toast('已发出代付卡片'); return true; }
function pushCrossModeMsg(text,sender){ const r=getActiveRoom(); if(!r)return; r.msgs.push({id:uid('m'),role:'ai',kind:'text',sender:sender||r.name,text,ts:Date.now()}); if(curApp!=='wx'||!_wxInRoom||$('novelOv').classList.contains('on')){r.unread=(r.unread||0)+1;showBanner('聊',r.name,text,()=>{closeNovel();openApp('wx');enterRoom(r.id);});} saveState(); if(_wxInRoom)renderChatMessages(); refreshLockNotif(); }

function launchChatGame(){ $('chatGameDock').classList.add('mounted','open'); renderChatGame(); }
function renderChatGame(){
  $('gdLbl').textContent='● '+({ttt:'井字棋',quiz:'默契二选一',rps:'猜拳'}[_chatGame]);
  const b=$('gdBody'); let html=`<div class="seg" style="margin-bottom:8px">${[['ttt','井字棋'],['quiz','二选一'],['rps','猜拳']].map(([k,l])=>`<button type="button" class="${_chatGame===k?'on':''}" onclick="_chatGame='${k}';renderChatGame()">${l}</button>`).join('')}</div>`;
  if(_chatGame==='ttt') html+=`<div class="row" style="gap:12px"><div class="ttt-g">${_ttt.map((v,i)=>`<button class="tc" type="button" onclick="mvChatTTT(${i})">${v}</button>`).join('')}</div><div style="font-size:12px"><div>${_tttMsg}</div><button class="pill" style="margin-top:6px" type="button" onclick="_ttt=Array(9).fill('');_tttMsg='你执 ♥ 先走';renderChatGame()">重开</button></div></div>`;
  else if(_chatGame==='quiz') html+=`<div class="row" style="flex-wrap:wrap"><button class="pill soft" type="button" onclick="sfx('tap');toast('记下你的选择')">冰饮</button><button class="pill" type="button" onclick="sfx('tap');toast('记下你的选择')">温热</button></div>`;
  else html+=`<div class="row">${['石头','剪刀','布'].map(x=>`<button class="pill" type="button" onclick="sfx('tap');toast('你:${x} · TA:${['石头','剪刀','布'][Math.floor(Math.random()*3)]}')">${x}</button>`).join('')}</div>`;
  b.innerHTML=html;
}
function mvChatTTT(i){ if(_ttt[i])return; _ttt[i]='♥'; sfx('tap'); const em=_ttt.map((v,k)=>v?-1:k).filter(k=>k>=0); if(em.length)_ttt[em[Math.floor(Math.random()*em.length)]]='×'; renderChatGame(); }

/* AI Prompt + Live Thinking Bubble + ||| Burst Parser */
function buildSystemPrompt(room,mode='online',userText=''){
  const ch=S.chars.find(c=>c.id===room.charId), parts=[];
  if(ch){ parts.push(`你是「${ch.name}」。`); if(ch.sysPrompt)parts.push(ch.sysPrompt); if(ch.desc)parts.push(ch.desc); if(ch.personality)parts.push('性格：'+ch.personality); if(ch.scenario)parts.push('情境：'+ch.scenario); }
  else if(room.isGroup){ parts.push(`这是一个群聊「${room.name}」，成员：${(room.memberNames||[]).join('、')}。`); }
  if(S.perms.time) parts.push(`当前本地时间：${todayStr()} ${hmNow()}`);
  if(S.perms.weather) parts.push(`当前窗景天气：${{day:'晴',sunset:'暮',rain:'雨',night:'夜'}[S.env]}`);
  if(S.perms.period&&S.period.lastStart) parts.push(`经期记录：上次开始于 ${S.period.lastStart}`);
  const wb=getActiveWorldbookContext(userText); if(wb) parts.push('【世界书设定】\n'+wb);
  if(mode==='online'){
    const pr=[];
    if(S.api.burstSplit) pr.push('想连发多条短消息时用 ||| 分隔（只算一次调用）');
    if(S.perms.voice) pr.push('[voice:情绪]说话内容[/voice]');
    if(S.perms.photo) pr.push('[photo:画面描述]');
    if(S.perms.recall) pr.push('[recall:假装撤回的原文]');
    if(S.perms.letter) pr.push('[letter:标题|正文]');
    if(S.perms.redpacket) pr.push('[redpacket:金额|祝福语]');
    if(S.perms.sticker&&S.stickers.ai.length) pr.push('[sticker:'+S.stickers.ai.map(s=>s.name).slice(0,8).join('/')+']');
    if(pr.length) parts.push('可选标记：\n- '+pr.join('\n- '));
  } else {
    parts.push('当前是线下沉浸小说模式，请用细腻中文叙事描写。若要突然发一条线上消息，可附 [msg:内容]。');
  }
  return parts.join('\n\n');
}

async function sendWxMessage(){
  const inp=$('wxInp'); if(!inp)return; const txt=inp.value.trim(); if(!txt)return;
  const r=getActiveRoom(); if(!r)return toast('请先添加角色卡');
  inp.value=''; $('wxCmp').classList.remove('has-txt');
  r.msgs.push({id:uid('m'),role:'me',kind:'text',text:txt,quote:_wxQuote,ts:Date.now()});
  _wxQuote=null; saveState(); renderChatMessages();
  if(S.api.base&&S.api.key&&S.api.model) triggerAIReply(false);
}

async function triggerAIReply(manual){
  const r=getActiveRoom(); if(!r)return;
  const maxCtx=Number(S.api.maxCtx)||24;
  const hist=r.msgs.slice(-maxCtx).filter(m=>m.kind!=='recalled').map(m=>({role:m.role==='me'?'user':'assistant',content:m.kind==='voice'?m.text:msgPreviewText(m)}));
  const lastUser=[...hist].reverse().find(m=>m.role==='user')?.content||'';
  const messages=[{role:'system',content:buildSystemPrompt(r,'online',lastUser)},...hist];
  if(!messages.some(m=>m.role==='user')||manual) messages.push({role:'user',content:'（请自然地继续刚才的话题）'});

  clearInterval(_aiThink.tm);
  _aiThink={ on:true, roomId:r.id, t0:Date.now(), text:'', thinkLen:0, tm:0 };
  _aiThink.tm=setInterval(()=>{ const el=$('aiThinkTxt'); if(el&&_aiThink.on&&!_aiThink.text) el.textContent=`正在思考… ${Math.floor((Date.now()-_aiThink.t0)/1000)}s`; },500);
  renderChatMessages();

  try {
    const raw = await callLLM(messages, {
      onDelta: (out) => {
        _aiThink.text = out;
        const el=$('aiThinkTxt'); if(el) el.textContent = out.replace(/\|\|\|/g,' · ').slice(-120);
        const cb=$('chBody'); if(cb) cb.scrollTop=cb.scrollHeight;
      }
    });
    clearInterval(_aiThink.tm); _aiThink.on=false;
    await deliverAIBurst(r, raw);
  } catch (e) {
    clearInterval(_aiThink.tm); _aiThink.on=false; renderChatMessages();
    openModal(`<b style="color:#a82e4a">请求失败</b><pre style="white-space:pre-wrap;word-break:break-all;font-size:11px;background:var(--bar);padding:9px;border-radius:9px;max-height:220px;overflow:auto">${esc(e.message)}</pre><button class="pill" type="button" onclick="closeModal()">关闭</button>`);
  }
}

async function deliverAIBurst(room, raw){
  const parts=S.api.burstSplit?String(raw).split('|||').map(s=>s.trim()).filter(Boolean):[String(raw).trim()];
  if(!parts.length){ renderChatMessages(); toast('收到空回复'); return; }
  for(let i=0;i<parts.length;i++){
    if(i>0) await new Promise(res=>setTimeout(res,720));
    const seg=parts[i];
    const lt=seg.match(/\[letter:([^\]|]+)\|([\s\S]*?)\]/i);
    if(lt&&S.perms.letter){ const m={id:uid('ml'),dir:'in',unread:true,pp:'rule',title:lt[1].trim(),from:room.name,sal:'展信安：',date:todayStr(),body:lt[2].trim()}; S.mail.unshift(m); saveState(); showBanner('✉',`${room.name} 寄来一封信`,m.title,()=>openApp('mail')); sfx('msg'); continue; }
    const vc=seg.match(/\[voice(?::([^\]]+))?\]([\s\S]*?)\[\/voice\]/i);
    if(vc&&S.perms.voice){ const txt=vc[2].trim(); room.msgs.push({id:uid('m'),role:'ai',kind:'voice',emotion:(vc[1]||'').trim(),text:txt,dur:Math.max(2,Math.min(15,Math.ceil(txt.length/3))),unread:true,showText:false,ts:Date.now()}); saveState(); if(_wxInRoom)renderChatMessages(); sfx('msg'); continue; }
    const rc=seg.match(/\[recall:([^\]]+)\]/i);
    if(rc&&S.perms.recall){ room.msgs.push({id:uid('m'),role:'ai',kind:'recalled',raw:rc[1].trim(),sender:room.name,ts:Date.now()}); saveState(); if(_wxInRoom)renderChatMessages(); continue; }
    const rp=seg.match(/\[redpacket:([\d.]+)(?:\|([^\]]*))?\]/i);
    if(rp&&S.perms.redpacket){ room.msgs.push({id:uid('m'),role:'ai',kind:'rp',isGroup:!!room.isGroup,total:Number(rp[1])||6.66,note:(rp[2]||'给你').trim(),opened:false,claims:[],ts:Date.now()}); saveState(); if(_wxInRoom)renderChatMessages(); sfx('msg'); continue; }
    const st=seg.match(/\[sticker:([^\]]+)\]/i);
    if(st&&S.perms.sticker){ const found=S.stickers.ai.find(s=>s.name.includes(st[1].trim()))||S.stickers.ai[0]; if(found){ room.msgs.push({id:uid('m'),role:'ai',kind:'stk',mediaId:found.mediaId,text:`[表情:${found.name}]`,ts:Date.now()}); saveState(); if(_wxInRoom)renderChatMessages(); sfx('msg'); continue; } }
    const ph=seg.match(/\[photo:([^\]]+)\]/i);
    if(ph&&S.perms.photo){ const cap=ph[1].trim(), msg={id:uid('m'),role:'ai',kind:'photo',mediaId:null,caption:cap,text:'[图片]',ts:Date.now()}; room.msgs.push(msg); saveState(); if(_wxInRoom)renderChatMessages(); sfx('msg'); if(S.imgApi.enabled&&S.imgApi.key)generatePhoto(cap).then(mid=>{if(mid){msg.mediaId=mid;saveState();if(_wxInRoom)renderChatMessages();}}).catch(e=>toast(e.message.slice(0,28))); continue; }
    if(seg){ room.msgs.push({id:uid('m'),role:'ai',kind:'text',sender:room.name,text:seg,ts:Date.now()}); saveState(); if(_wxInRoom)renderChatMessages(); sfx('msg'); }
  }
  refreshLockNotif();
}

/* =========================================================
   MOMENTS, PROFILE, GROUP, CSS & MEMORY
   ========================================================= */
function openMomentsView(){ $('wxMoments')?.classList.add('on'); renderMoments(); }
function closeMomentsView(){ $('wxMoments')?.classList.remove('on'); }
function renderMoments(){
  const el=$('wxMoments'); if(!el)return;
  el.innerHTML=`<div class="hdr"><button class="bk hdr-l" type="button" onclick="closeMomentsView()">‹</button><span class="hdr-c">朋友圈</span><button class="bk hdr-r" type="button" onclick="openMomMenu()">相机</button></div>
    <div style="flex:1;overflow-y:auto;padding-bottom:24px"><div class="mom-cover" id="momCoverBox"><div class="mom-me"><b>${esc(S.profile.name||'我')}</b><div class="mom-me-av" id="momMeAv">${esc((S.profile.name||'我').slice(0,1))}</div></div></div>
    <div style="padding:0 12px;display:flex;flex-direction:column;gap:10px">${S.moments.length?S.moments.map(m=>`<div class="pbox" style="padding:12px;display:flex;align-items:flex-start;gap:10px"><div class="av ${m.who==='me'?'me':''}">${esc((m.author||'我').slice(0,1))}</div><div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:6px"><b style="font-size:13px;color:#4f6b8c">${esc(m.author||'我')}</b><div style="font-size:13px;line-height:1.55">${esc(m.text)}</div>${m.imgs?.length?`<div class="mom-imgs ${m.imgs.length===1?'one':m.imgs.length===2?'two':''}">${m.imgs.map(mid=>`<div class="mom-ph" onclick="openChatPhoto('${mid}','')"><img id="mimg_${m.id}_${mid}" alt=""/></div>`).join('')}</div>`:''}<div class="row spb" style="font-size:10.5px;color:var(--mu);position:relative"><span>${m.ts?hmNow(new Date(m.ts)):''}</span><button type="button" style="padding:1px 8px;border-radius:7px;background:var(--pill);border:1.5px solid var(--line);font-weight:700;color:var(--line)" onclick="$('ma_${m.id}').classList.toggle('open')">··</button><div class="mom-act" id="ma_${m.id}"><button type="button" onclick="toggleMomLike('${m.id}')">${(m.likes||[]).includes(S.profile.name||'我')?'取消':'赞'}</button><button type="button" onclick="commentMom('${m.id}')">评论</button><button type="button" onclick="S.moments=S.moments.filter(x=>x.id!=='${m.id}');saveState();renderMoments()">删</button></div></div>${(m.likes?.length||m.comments?.length)?`<div class="mom-tray">${m.likes?.length?`<div style="color:var(--acc-dk);font-weight:600">♥ ${esc(m.likes.join('、'))}</div>`:''}${(m.comments||[]).map(c=>`<div><b style="color:#4f6b8c">${esc(c.w)}</b>：${esc(c.t)}</div>`).join('')}</div>`:''}</div></div>`).join(''):'<div class="pbox" style="padding:20px;text-align:center;color:var(--mu);font-size:12.5px">还没有动态</div>'}</div></div>`;
  if(S.profile.momCover) idbGet(S.profile.momCover).then(u=>{const b=$('momCoverBox');if(b&&u)b.style.backgroundImage=`url("${u}")`;});
  if(S.profile.avMedia) idbGet(S.profile.avMedia).then(u=>{const b=$('momMeAv');if(b&&u)b.innerHTML=`<img src="${u}" alt=""/>`;});
  S.moments.forEach(m=>(m.imgs||[]).forEach(mid=>idbGet(mid).then(u=>{const img=$('mimg_'+m.id+'_'+mid);if(img&&u)img.src=u;})));
}
function openMomMenu(){ openSheet('<b>朋友圈</b><button class="pill acc" type="button" onclick="closeSheet();openPostMoment()">发图文动态</button><button class="pill soft" type="button" id="chgMomCov">更换封面</button><button class="pill" type="button" onclick="closeSheet()">取消</button>'); $('chgMomCov').onclick=()=>{closeSheet();pickFiles('img',false,async f=>{const u=await compressImageFile(f,960,0.84);if(!u)return;S.profile.momCover=await saveMediaDataUrl(u,'mc');saveState();renderMoments();});}; }
function openPostMoment(){ let picked=[]; openModal('<b>发动态</b><textarea class="ta" id="momTxt" placeholder="这一刻的想法…"></textarea><div class="row spb"><button class="pill soft" type="button" id="momPickBtn">选图片</button><button class="pill acc" type="button" id="momPubBtn">发布</button></div>'); $('momPickBtn').onclick=()=>pickFiles('img',true,async fs=>{for(const f of fs.slice(0,9)){const u=await compressImageFile(f,800,0.82);if(u)picked.push(await saveMediaDataUrl(u,'mp'));}toast('已选 '+picked.length+' 张图');}); $('momPubBtn').onclick=()=>{const t=$('momTxt').value.trim();if(!t&&!picked.length)return;S.moments.unshift({id:uid('mm'),who:'me',author:S.profile.name||'我',text:t,imgs:picked,likes:[],comments:[],ts:Date.now()});saveState();closeModal();renderMoments();}; }
function toggleMomLike(id){ const m=S.moments.find(x=>x.id===id); if(!m)return; const me=S.profile.name||'我'; m.likes=m.likes||[]; const i=m.likes.indexOf(me); if(i>=0)m.likes.splice(i,1); else m.likes.push(me); saveState(); renderMoments(); }
function commentMom(id){ openModal('<b>写评论</b><input class="inp" id="cmTxt" placeholder="说点什么…" /><button class="pill acc" type="button" id="cmGo">发送</button>'); $('cmGo').onclick=()=>{const t=$('cmTxt').value.trim();if(!t)return;const m=S.moments.find(x=>x.id===id);m.comments=m.comments||[];m.comments.push({w:S.profile.name||'我',t});saveState();closeModal();renderMoments();}; }
function openStatusModal(){ openModal(`<b>状态</b><div class="row" style="flex-wrap:wrap">${['喝冰饮','听歌中','写手账','散步中','发呆中',''].map(s=>`<button class="pill" type="button" onclick="S.profile.status='${s}';saveState();closeModal();renderWX();updateClock()">${s||'清除'}</button>`).join('')}</div>`); }
function editProfileModal(){ openModal(`<b>个人资料</b><input class="inp" id="pfName" value="${esc(S.profile.name)}" placeholder="昵称" /><input class="inp" id="pfId" value="${esc(S.profile.wxId)}" placeholder="ID" /><div class="row spb"><button class="pill soft" type="button" id="pfAvBtn">换头像</button><button class="pill acc" type="button" id="pfSaveBtn">保存</button></div>`); $('pfAvBtn').onclick=()=>pickFiles('img',false,async f=>{const u=await compressImageFile(f,360,0.85);if(!u)return;S.profile.avMedia=await saveMediaDataUrl(u,'av');saveState();renderWX();toast('头像已更新');}); $('pfSaveBtn').onclick=()=>{S.profile.name=$('pfName').value.trim()||'我';S.profile.wxId=$('pfId').value.trim();saveState();closeModal();renderWX();}; }
function openNewGroupModal(){ if(S.chars.length<2)return toast('先添加至少 2 张角色卡再建群'); openModal(`<b>新建群聊</b><input class="inp" id="ngName" placeholder="群聊名称" /><div>${S.chars.map(c=>`<label class="row" style="padding:5px 0"><input type="checkbox" class="ng-chk" value="${c.id}" checked/><span>${esc(c.name)}</span></label>`).join('')}</div><button class="pill acc" type="button" id="ngGo">创建群聊</button>`); $('ngGo').onclick=()=>{const ids=[...document.querySelectorAll('.ng-chk:checked')].map(x=>x.value);if(ids.length<2)return toast('至少选 2 人');const rm={id:uid('rm'),isGroup:true,charId:ids[0],memberIds:ids,memberNames:ids.map(i=>S.chars.find(c=>c.id===i).name),name:$('ngName').value.trim()||'茶话会',unread:0,msgs:[]};S.rooms.push(rm);saveState();closeModal();enterRoom(rm.id);}; }
function openChatCssModal(){ openModal(`<div class="row spb"><b>气泡 CSS</b><button class="pill" type="button" onclick="closeModal()">关</button></div><div class="row" style="flex-wrap:wrap">${[['default','默认'],['paper','虚线信笺'],['glass','柔雾渐变'],['pixel','硬边像素']].map(([k,l])=>`<button class="pill soft" type="button" onclick="$('ccTa').value=CHAT_CSS_PRESETS['${k}']">${l}</button>`).join('')}</div><textarea class="ta" id="ccTa" style="font-family:var(--mono);font-size:11px">${esc(S.chatCss||'')}</textarea><div class="row spb"><button class="pill" type="button" onclick="S.chatCss='';applyChatCss();saveState();closeModal()">还原</button><button class="pill acc" type="button" onclick="S.chatCss=$('ccTa').value;applyChatCss();saveState();closeModal();toast('已生效')">应用</button></div>`); }
function summarizeRoomToWB(){ const r=getActiveRoom(); if(!r||!r.msgs.length)return toast('还没有聊天内容'); const txt=r.msgs.slice(-20).map(m=>`${m.role==='me'?'我':r.name}: ${msgPreviewText(m)}`).join('\n'); let bk=S.wb.books.find(b=>b.name==='聊天记忆'); if(!bk){bk={id:uid('bk'),name:'聊天记忆',on:true,open:true,entries:[]};S.wb.books.unshift(bk);} bk.entries.unshift({id:uid('wbe'),name:`${r.name} · ${todayStr()}`,keys:[r.name],content:txt,constant:false,on:true}); saveState(); toast('已收入「世界书 → 聊天记忆」'); }

/* =========================================================
   100% FULL-SCREEN OFFLINE NOVEL MODE
   ========================================================= */
function openNovel(){ const nv=$('novelOv'); nv.classList.add('on'); nv.classList.remove('chrome'); $('nvAa').classList.remove('on'); applyNovelPrefs(); renderNovel(); }
function closeNovel(to){ $('novelOv').classList.remove('on'); if(to==='home')openApp('home'); else if(to==='chat'){openApp('wx');_wxInRoom=true;renderWX();} }
function applyNovelPrefs(){
  const nv=$('novelOv'), p=S.novel; nv.dataset.paper=p.paper||'ivory'; nv.dataset.me=p.meStyle||'card';
  nv.classList.toggle('ind',!!p.indent); nv.classList.toggle('hl',!!p.hl);
  nv.style.setProperty('--psz',(p.psz||16)+'px'); nv.style.setProperty('--plh',String(p.plh||2)); nv.style.setProperty('--pgp',(p.pgp||14)+'px');
  $('nvRangeSz').value=p.psz||16; $('nvValSz').textContent=(p.psz||16).toFixed(1)+'px';
  $('nvRangeLh').value=p.plh||2; $('nvValLh').textContent=(p.plh||2).toFixed(2);
  $('nvRangeGp').value=p.pgp||14; $('nvValGp').textContent=(p.pgp||14)+'px';
  $('nvBtnInd').classList.toggle('dk',!!p.indent); $('nvBtnHl').classList.toggle('dk',!!p.hl);
  document.querySelectorAll('#nvMeSeg button').forEach(b=>b.classList.toggle('on',b.dataset.m===p.meStyle));
  document.querySelectorAll('#nvPaperSw button').forEach(b=>b.classList.toggle('on',b.dataset.p===p.paper));
}
function setNovelStyle(k,v){ S.novel[k]=Number(v); saveState(); applyNovelPrefs(); }
function stepNovel(k,d,mn,mx){ setNovelStyle(k,Math.min(mx,Math.max(mn,+((S.novel[k]+d).toFixed(2))))); }
function setNovelMeStyle(m){ S.novel.meStyle=m; saveState(); applyNovelPrefs(); }
function setNovelPaper(p){ S.novel.paper=p; saveState(); applyNovelPrefs(); }
function toggleNovelFlag(k){ S.novel[k]=!S.novel[k]; saveState(); applyNovelPrefs(); }
function renderNovel(){
  const chaps=S.novel.chapters, ch=chaps.find(c=>c.id===S.novel.curChap)||chaps[0]; S.novel.curChap=ch.id;
  $('nvTopTitle').textContent=ch.title; $('nvChapWhisper').textContent=ch.title;
  const wordCnt=ch.paras.reduce((s,p)=>s+(p.text||'').length,0); $('nvCountWhisper').textContent=wordCnt?`${wordCnt} 字`:'';
  $('nvChaps').innerHTML=chaps.map(c=>`<button type="button" class="nv-pill ${c.id===ch.id?'dk':''}" onclick="S.novel.curChap='${c.id}';saveState();renderNovel()">${esc(c.title)}</button>`).join('')+`<button type="button" class="nv-pill" onclick="const nc={id:uid('c'),title:'第 '+(S.novel.chapters.length+1)+' 章',paras:[]};S.novel.chapters.push(nc);S.novel.curChap=nc.id;saveState();renderNovel()">+ 新章</button>`;
  const sc=$('nvScroll'), fmtDlg=t=>esc(t).replace(/(「[^」]*」|“[^”]*”)/g,'<span class="dlg">$1</span>');
  sc.innerHTML=`<div class="nv-eyebrow">CHAPTER ${String(chaps.indexOf(ch)+1).padStart(2,'0')}</div><h2 class="nv-title">${esc(ch.title)}</h2>`+(ch.paras.length?ch.paras.map(p=>p.role==='me'?`<div class="nv-me"><small>${esc(S.profile.name||'我')}</small>${esc(p.text)}</div>`:`<div class="nv-ai">${String(p.text).split(/\n+/).map(ln=>`<p>${fmtDlg(ln)}</p>`).join('')}</div>`).join(''):'<div class="nv-ai"><p style="opacity:.45;text-align:center;text-indent:0">轻点屏幕中央唤出菜单与续写栏</p></div>');
  sc.onclick=()=>{$('novelOv').classList.toggle('chrome');if(!$('novelOv').classList.contains('chrome'))$('nvAa').classList.remove('on');};
  sc.scrollTop=sc.scrollHeight;
}
async function sendNovel(){
  const inp=$('nvInp'), t=inp.value.trim(); if(!t)return; inp.value='';
  const ch=S.novel.chapters.find(c=>c.id===S.novel.curChap)||S.novel.chapters[0];
  ch.paras.push({id:uid('p'),role:'me',text:t}); saveState(); $('novelOv').classList.remove('chrome'); $('nvAa').classList.remove('on'); renderNovel();
  const r=getActiveRoom(); if(!r||!S.api.base||!S.api.key||!S.api.model)return;
  try{
    const reply=await callLLM([{role:'system',content:buildSystemPrompt(r,'offline',t)},...ch.paras.slice(-14).map(p=>({role:p.role==='me'?'user':'assistant',content:p.text}))]);
    const ms=reply.match(/\[msg:([^\]]+)\]/i); if(ms) pushCrossModeMsg(ms[1].trim(),r.name);
    const clean=reply.replace(/\[msg:[^\]]+\]/gi,'').trim(); if(clean) ch.paras.push({id:uid('p'),role:'ai',text:clean});
    saveState(); renderNovel();
  }catch(e){ toast(e.message.slice(0,32)); }
}
