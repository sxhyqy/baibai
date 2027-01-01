/* =========================================================
   小白机 2.0 · music.js
   Standalone FULL NetEase-style Music Player:
   - Search / Daily Mix / Playlists / Track List + Heart Favorites
   - Local MP3 Upload (stored in IndexedDB!)
   - Built-in Offline Web Audio Music-Box Synth (plays immediately!)
   - Full-Screen Rotating Vinyl + Tonearm + Custom Slim Progress Bar
   - Free-scroll Lyrics (pauses auto-follow 4.5s + back-to-current pill)
   - REAL 3-State Play Mode Icon Switch (List / Repeat-1 / Shuffle)
   - Slide-Up Queue Drawer
   - REAL Share-to-Chat Sheet (sends playable song card into WeChat!)
   - Draggable Floating Mini-Vinyl Bubble across apps
   ========================================================= */
'use strict';

let _muPlaying = false;
let _muSec = 0;
let _muDur = 40;
let _muAudio = null;
let _muTickTimer = 0;
let _muSynthTimer = 0;
let _muSynthStep = 0;
let _muFpOpen = false;
let _muShowLyr = false;
let _muLyrManualUntil = 0;
let _muSearchQ = '';
let _muFilterFav = false;
let _muShareTrackId = null;
let _muShareRoomId = null;

const MU_MODES = [
  { name:'列表循环', svg:'<svg viewBox="0 0 24 24" style="fill:none;stroke-width:2"><path d="M17 2l4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/></svg>' },
  { name:'单曲循环', svg:'<svg viewBox="0 0 24 24" style="fill:none;stroke-width:2"><path d="M17 2l4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/><text x="12" y="15.2" text-anchor="middle" font-size="8.6" font-weight="800" fill="currentColor" stroke="none">1</text></svg>' },
  { name:'随机播放', svg:'<svg viewBox="0 0 24 24" style="fill:none;stroke-width:2"><path d="M16 3h5v5"/><path d="M4 20L21 3"/><path d="M21 16v5h-5"/><path d="M15 15l6 6"/><path d="M4 4l5 5"/></svg>' }
];

function curTrack() {
  return S.music.tracks.find(t => t.id === S.music.curId) || S.music.tracks[0] || null;
}

function fmtSec(s) {
  const n = Math.max(0, Math.floor(s || 0));
  return `${Math.floor(n/60)}:${String(n%60).padStart(2,'0')}`;
}

function renderMusicApp() {
  const v = $('v-music'); if (!v) return;
  v.innerHTML = `
    <div class="hdr">
      <button class="bk hdr-l" type="button" onclick="openApp('home')">‹ 桌面</button>
      <span class="hdr-c">唱片</span>
      <button class="bk hdr-r" type="button" onclick="uploadLocalAudio()">+ 导歌</button>
    </div>

    <div class="scroll">
      <div class="mu-search">
        <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>
        <input id="muSearchInp" value="${esc(_muSearchQ)}" placeholder="搜索歌名或歌手…" oninput="_muSearchQ=this.value;renderTrackList()" />
      </div>

      <div class="pbox mu-hero" onclick="if(S.music.tracks[0]){musicPlayById(S.music.tracks[0].id);openFullPlayer();}">
        <div>
          <small style="font-family:var(--mono);font-size:9.5px;font-weight:700;color:var(--acc-dk);letter-spacing:1.1px">DAILY MIX · WARM LAMP</small>
          <b style="display:block;font-size:16.5px;margin:2px 0">今日暖灯歌单</b>
          <span style="font-size:11px;color:var(--mu)">${S.music.tracks.length} 首曲目 · 内置八音盒旋律</span>
        </div>
        <div class="mu-hero-play">${SVG_PLAY}</div>
      </div>

      <div class="mu-pl-row">
        <div class="mu-pl" onclick="_muFilterFav=false;renderTrackList()">
          <div class="mu-pl-cov" style="background:linear-gradient(145deg,#8aa8c8,#b6a4cc)">ALL</div>
          <b style="display:block;font-size:11.5px">全部曲目</b><small style="font-size:9.5px;color:var(--mu)">${S.music.tracks.length} 首</small>
        </div>
        <div class="mu-pl" onclick="_muFilterFav=true;renderTrackList()">
          <div class="mu-pl-cov" style="background:linear-gradient(145deg,#f0a4bc,#f4cf96)">LIKED</div>
          <b style="display:block;font-size:11.5px">心动收藏</b><small style="font-size:9.5px;color:var(--mu)">${S.music.tracks.filter(t=>t.fav).length} 首</small>
        </div>
        <div class="mu-pl" onclick="uploadLocalAudio()">
          <div class="mu-pl-cov" style="background:linear-gradient(145deg,#5a668a,#8a84a8)">LOCAL</div>
          <b style="display:block;font-size:11.5px">导入音频</b><small style="font-size:9.5px;color:var(--mu)">MP3 / M4A</small>
        </div>
      </div>

      <div class="pbox" style="padding:5px 11px">
        <div class="row spb" style="padding:6px 2px 6px;border-bottom:1.5px dashed var(--sh)">
          <b style="font-size:13px">${_muFilterFav?'心动收藏':'播放列表'}</b>
          <span style="font-size:10.5px;color:var(--mu)" id="muTrkCnt"></span>
        </div>
        <div id="muTrkList"></div>
      </div>
    </div>

    <div class="mu-mini" onclick="openFullPlayer()">
      <div class="mm-disc"></div>
      <div style="flex:1;min-width:0"><b style="display:block;font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis" id="mmTit"></b><small style="display:block;font-size:10px;color:var(--mu)" id="mmArt"></small></div>
      <button class="mm-b pl" id="mmPlayBtn" type="button" onclick="event.stopPropagation();musicToggle()" aria-label="播放暂停"></button>
      <button class="mm-b" type="button" onclick="event.stopPropagation();openQueueSheet()" aria-label="队列">
        <svg viewBox="0 0 24 24" style="fill:none;stroke-width:2.2"><path d="M4 7h12M4 12h16M4 17h10"/></svg>
      </button>
    </div>

    <!-- Full-Screen NetEase-Style Vinyl Player -->
    <div class="fp ${_muFpOpen?'open':''} ${_muShowLyr?'show-lyr':''}" id="fp">
      <div class="fp-top">
        <button class="fp-ico" type="button" onclick="closeFullPlayer()" aria-label="收起"><svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg></button>
        <div><b id="fpTit" style="display:block;font-size:15.5px"></b><small id="fpArt" style="opacity:.74;font-size:11px"></small></div>
        <button class="fp-ico" type="button" onclick="openShareSongSheet()" aria-label="分享"><svg viewBox="0 0 24 24"><circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.5 10.7l7-4.4M8.5 13.3l7 4.4"/></svg></button>
      </div>

      <div class="fp-mid" onclick="if(!event.target.closest('#fpBackCurBtn')){_muShowLyr=!_muShowLyr;$('fp').classList.toggle('show-lyr',_muShowLyr);}">
        <div class="fp-disc-zone">
          <div class="fp-halo"></div>
          <div class="fp-disc"><div class="fp-core" id="fpCore" onclick="event.stopPropagation();pickMusicCoreImage()"><img id="fpCoreImg" style="display:none" alt=""/></div></div>
          <svg class="fp-arm" viewBox="0 0 54 86"><circle cx="38" cy="12" r="6.5" fill="#e6dce4" stroke="#fff" stroke-width="1.4"/><path d="M38 12L28 55L15 68" stroke="#f7eff4" stroke-width="3.4" stroke-linecap="round" fill="none"/><rect x="8" y="64" width="11" height="7" rx="2.5" transform="rotate(-40 13 68)" fill="#f0a2ba" stroke="#fff"/></svg>
        </div>
        <div class="fp-lyr" id="fpLyr" onscroll="_muLyrManualUntil=Date.now()+4500;$('fpBackCurBtn').style.display='inline-flex'"></div>
        <button id="fpBackCurBtn" type="button" class="pill" style="display:none;position:absolute;bottom:6px;padding:3px 10px;font-size:10px" onclick="event.stopPropagation();_muLyrManualUntil=0;this.style.display='none';syncLyricsScroll()">回到当前句</button>
      </div>

      <div>
        <div class="fp-acts">
          <button type="button" onclick="musicToggleFav(S.music.curId)"><svg viewBox="0 0 24 24" id="fpFavSvg"><path d="M12 20s-7-4.5-9-8.6A5.2 5.2 0 0 1 12 6.5a5.2 5.2 0 0 1 9 4.9C19 15.5 12 20 12 20z"/></svg><span>心动</span></button>
          <button type="button" onclick="_muShowLyr=!_muShowLyr;$('fp').classList.toggle('show-lyr',_muShowLyr)"><svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h10M4 18h14"/></svg><span>歌词</span></button>
          <button type="button" onclick="openShareSongSheet()"><svg viewBox="0 0 24 24"><path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4 20-7z"/></svg><span>发给TA</span></button>
          <button type="button" onclick="openQueueSheet()"><svg viewBox="0 0 24 24"><path d="M4 7h12M4 12h16M4 17h10"/></svg><span>队列</span></button>
        </div>

        <div class="fp-prg">
          <span id="fpCur">0:00</span>
          <input type="range" id="fpRange" min="0" max="100" value="0" oninput="musicSeekPct(this.value)" />
          <span id="fpDur">0:40</span>
        </div>

        <div class="fp-ctrl">
          <button class="fp-cbtn" id="muModeBtn" type="button" onclick="musicCycleMode()" aria-label="播放模式"></button>
          <button class="fp-cbtn" type="button" onclick="musicStep(-1)" aria-label="上一首"><svg viewBox="0 0 24 24"><rect x="5" y="6" width="2.4" height="12" rx="1.2"/><path d="M18 7a1 1 0 0 1 0 10L10 12.6a1 1 0 0 1 0-1.2z"/></svg></button>
          <button class="fp-main" id="fpPlayBtn" type="button" onclick="musicToggle()" aria-label="播放暂停"></button>
          <button class="fp-cbtn" type="button" onclick="musicStep(1)" aria-label="下一首"><svg viewBox="0 0 24 24"><rect x="16.6" y="6" width="2.4" height="12" rx="1.2"/><path d="M6 7a1 1 0 0 0 0 10l8-4.4a1 1 0 0 0 0-1.2z"/></svg></button>
          <button class="fp-cbtn" type="button" onclick="openQueueSheet()" aria-label="播放队列"><svg viewBox="0 0 24 24" style="fill:none;stroke-width:2.1"><path d="M4 7h12M4 12h16M4 17h10"/></svg></button>
        </div>
      </div>

      <div class="q-mask" id="qMask" onclick="closeQueueSheet()"></div>
      <div class="queue-sheet" id="qSheet">
        <div class="row spb" style="padding-bottom:6px;border-bottom:1.5px dashed var(--sh)">
          <b>当前播放队列</b>
          <button class="pill" type="button" onclick="closeQueueSheet()">收起</button>
        </div>
        <div id="muQList"></div>
      </div>
    </div>
  `;
  hydrateMediaEl($('fpCoreImg'), S.music.coreMedia);
  renderTrackList();
  syncMusicUI();
}

function renderTrackList() {
  const listEl = $('muTrkList'), qEl = $('muQList');
  const q = _muSearchQ.trim().toLowerCase();
  const filtered = S.music.tracks.filter(t => (!_muFilterFav || t.fav) && (!q || t.title.toLowerCase().includes(q) || t.artist.toLowerCase().includes(q)));
  if ($('muTrkCnt')) $('muTrkCnt').textContent = `${filtered.length} 首`;
  if (listEl) {
    listEl.innerHTML = filtered.length ? filtered.map((t, i) => `
      <div class="trk-row ${t.id===S.music.curId?'act':''}" onclick="musicPlayById('${t.id}')">
        <span class="trk-num">${t.id===S.music.curId?'♪':String(i+1).padStart(2,'0')}</span>
        <div class="trk-cov" style="background:${t.cover}">${esc(t.title.slice(0,1))}</div>
        <div style="flex:1;min-width:0"><b style="display:block;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(t.title)}</b><small style="font-size:10.5px;color:var(--mu)">${esc(t.artist)}</small></div>
        <button class="trk-fav ${t.fav?'on':''}" type="button" onclick="event.stopPropagation();musicToggleFav('${t.id}')"><svg viewBox="0 0 24 24"><path d="M12 20s-7-4.5-9-8.6A5.2 5.2 0 0 1 12 6.5a5.2 5.2 0 0 1 9 4.9C19 15.5 12 20 12 20z"/></svg></button>
      </div>`).join('') : '<div style="padding:18px;text-align:center;font-size:12px;color:var(--mu)">暂无匹配曲目</div>';
  }
  if (qEl) {
    qEl.innerHTML = S.music.tracks.map((t, i) => `
      <div class="trk-row ${t.id===S.music.curId?'act':''}" onclick="musicPlayById('${t.id}');closeQueueSheet()">
        <span class="trk-num">${t.id===S.music.curId?'♪':i+1}</span>
        <div style="flex:1;min-width:0"><b style="display:block;font-size:13px">${esc(t.title)}</b><small style="font-size:10.5px;color:var(--mu)">${esc(t.artist)}</small></div>
      </div>`).join('');
  }
}

function stopEngines() {
  clearInterval(_muTickTimer); _muTickTimer = 0;
  clearInterval(_muSynthTimer); _muSynthTimer = 0;
  if (_muAudio) { _muAudio.pause(); }
}

async function startTrackPlayback(tr) {
  stopEngines();
  _muDur = tr.dur || 40;
  if (tr.audioMedia) {
    const url = await idbGet(tr.audioMedia);
    if (url) {
      if (!_muAudio) _muAudio = new Audio();
      _muAudio.src = url;
      _muAudio.currentTime = _muSec;
      _muAudio.volume = Math.min(1, busGain('mus', 0.85) / 0.32 * 0.9);
      _muAudio.onloadedmetadata = () => { if (_muAudio.duration) { _muDur = Math.round(_muAudio.duration); syncMusicUI(); } };
      _muAudio.onended = () => musicStep(1, true);
      _muAudio.play().catch(() => {});
      _muTickTimer = setInterval(() => {
        if (!_muPlaying || !_muAudio) return;
        _muSec = Math.floor(_muAudio.currentTime || 0);
        syncMusicUI();
      }, 400);
      return;
    }
  }
  /* Built-in gentle offline Web Audio music-box melody! */
  _muTickTimer = setInterval(() => {
    if (!_muPlaying) return;
    _muSec++;
    if (_muSec >= _muDur) { _muSec = 0; if (S.music.mode !== 1) { musicStep(1, true); return; } }
    syncMusicUI();
  }, 1000);
  if (S.music.synthBgm !== false && Array.isArray(tr.notes) && tr.notes.length) {
    _muSynthTimer = setInterval(() => {
      if (!_muPlaying) return;
      const f = tr.notes[_muSynthStep % tr.notes.length];
      tone(f, f, 0.42, 0.09, 'sine', 0, 'mus');
      _muSynthStep++;
    }, 520);
  }
}

function musicPlayById(id) {
  const tr = S.music.tracks.find(t => t.id === id); if (!tr) return;
  S.music.curId = tr.id; _muSec = 0; _muPlaying = true; saveState();
  startTrackPlayback(tr); renderTrackList(); syncMusicUI(); syncFloatVinyl();
}
function musicToggleTrack(id) {
  if (S.music.curId === id) musicToggle();
  else musicPlayById(id);
}
function musicToggle() {
  const tr = curTrack(); if (!tr) return;
  _muPlaying = !_muPlaying;
  if (_muPlaying) startTrackPlayback(tr); else stopEngines();
  syncMusicUI(); syncFloatVinyl();
}
function musicStep(dir, autoEnd = false) {
  const list = S.music.tracks; if (!list.length) return;
  const idx = Math.max(0, list.findIndex(t => t.id === S.music.curId));
  let nextIdx = idx;
  if (autoEnd && S.music.mode === 1) nextIdx = idx;
  else if (S.music.mode === 2 && list.length > 1) { while (nextIdx === idx) nextIdx = Math.floor(Math.random() * list.length); }
  else nextIdx = (idx + dir + list.length) % list.length;
  musicPlayById(list[nextIdx].id);
}
function musicSeekPct(pct) {
  _muSec = Math.round((Number(pct) / 100) * _muDur);
  if (_muAudio && _muAudio.duration) _muAudio.currentTime = _muSec;
  syncMusicUI();
}
function musicCycleMode() {
  S.music.mode = ((S.music.mode || 0) + 1) % 3;
  saveState(); syncMusicUI(); toast(MU_MODES[S.music.mode].name);
}
function musicToggleFav(id) {
  const tr = S.music.tracks.find(t => t.id === id); if (!tr) return;
  tr.fav = !tr.fav; saveState(); renderTrackList(); syncMusicUI();
  toast(tr.fav ? '已心动收藏' : '已取消收藏');
}
function openFullPlayer() { _muFpOpen = true; const fp = $('fp'); if (fp) fp.classList.add('open'); }
function closeFullPlayer() { _muFpOpen = false; const fp = $('fp'); if (fp) fp.classList.remove('open'); closeQueueSheet(); }
function openQueueSheet() { $('qMask')?.classList.add('open'); $('qSheet')?.classList.add('open'); renderTrackList(); }
function closeQueueSheet() { $('qMask')?.classList.remove('open'); $('qSheet')?.classList.remove('open'); }

function pickMusicCoreImage() {
  pickFiles('img', false, async f => {
    const u = await compressImageFile(f, 480, 0.85); if (!u) return;
    if (S.music.coreMedia) idbDel(S.music.coreMedia);
    S.music.coreMedia = await saveMediaDataUrl(u, 'mcov');
    saveState(); hydrateMediaEl($('fpCoreImg'), S.music.coreMedia); toast('已更换唱片封面');
  });
}
function uploadLocalAudio() {
  pickFiles('audio', true, async files => {
    for (const f of files) {
      const u = await fileToDataUrl(f);
      const mid = await saveMediaDataUrl(u, 'mp3');
      const title = f.name.replace(/\.[^.]+$/, '');
      S.music.tracks.unshift({ id:uid('t'), title, artist:'本地音频', dur:180, fav:false, audioMedia:mid, cover:'linear-gradient(145deg,#8ab6d9,#e8a6bd)', lyrics:[title,'本地音频播放中'] });
    }
    saveState(); renderTrackList(); toast(`已导入 ${files.length} 首音频`);
  });
}

/* Real Share-to-Chat Sheet */
function openShareSongSheet() {
  const tr = curTrack(); if (!tr) return;
  if (!S.rooms.length) return toast('请先在设置里添加角色卡再分享');
  _muShareTrackId = tr.id; _muShareRoomId = S.rooms[0].id;
  openSheet(`
    <div class="row spb"><b style="font-size:15px">分享歌曲到聊天</b><button class="pill" type="button" onclick="closeSheet()">取消</button></div>
    <div class="pbox row" style="padding:10px 12px;gap:10px">
      <div class="trk-cov" style="background:${tr.cover}">${esc(tr.title.slice(0,1))}</div>
      <div style="flex:1;min-width:0"><b style="display:block;font-size:13.5px">${esc(tr.title)}</b><small style="color:var(--mu)">${esc(tr.artist)}</small></div>
    </div>
    <div class="row" style="flex-wrap:wrap;gap:6px">${S.rooms.map((r,i)=>`<button class="pill ${i===0?'acc':''}" type="button" onclick="_muShareRoomId='${r.id}';this.parentElement.querySelectorAll('button').forEach(b=>b.classList.remove('acc'));this.classList.add('acc')">${esc(r.name)}</button>`).join('')}</div>
    <input class="inp" id="shSongNote" placeholder="带一句话…" />
    <button class="pill acc" type="button" style="width:100%;padding:10px" onclick="if(appendSharedSongCard(_muShareRoomId,_muShareTrackId,$('shSongNote').value.trim())){closeSheet();}">发送音乐卡片</button>
  `);
}

let _lastLyricIdx = -1;
function syncLyricsScroll() {
  const lyrEl = $('fpLyr'), tr = curTrack(); if (!lyrEl || !tr) return;
  const lines = tr.lyrics && tr.lyrics.length ? tr.lyrics : [tr.title];
  const idx = Math.min(lines.length - 1, Math.floor((_muSec / Math.max(1, _muDur)) * lines.length));
  if (lyrEl.dataset.tid !== tr.id) {
    lyrEl.dataset.tid = tr.id;
    lyrEl.innerHTML = lines.map((l, i) => `<div class="lr-ln" data-i="${i}">${esc(l)}</div>`).join('');
  }
  lyrEl.querySelectorAll('.lr-ln').forEach((el, i) => el.classList.toggle('cur', i === idx));
  if (idx !== _lastLyricIdx && Date.now() > _muLyrManualUntil) {
    _lastLyricIdx = idx;
    const curEl = lyrEl.querySelector('.cur');
    if (curEl) lyrEl.scrollTo({ top: Math.max(0, curEl.offsetTop - lyrEl.clientHeight * 0.42), behavior: 'smooth' });
  }
}

function syncMusicUI() {
  const tr = curTrack(); if (!tr) return;
  const pct = Math.min(100, Math.round((_muSec / Math.max(1, _muDur)) * 100));
  const ic = _muPlaying ? SVG_PAUSE : SVG_PLAY;
  $('shell').classList.toggle('is-play', _muPlaying);

  if ($('lkMuTitle')) $('lkMuTitle').textContent = tr.title;
  if ($('lkMuSub')) $('lkMuSub').textContent = `${_muPlaying?'正在播放':'已暂停'} · ${fmtSec(_muSec)} / ${fmtSec(_muDur)}`;
  if ($('lkPlayBtn')) $('lkPlayBtn').innerHTML = ic;
  if ($('lkProg')) $('lkProg').style.width = pct + '%';

  if ($('hmTitle')) $('hmTitle').textContent = tr.title + ' · ' + tr.artist;
  if ($('hmSub')) $('hmSub').textContent = _muPlaying ? 'NOW SPINNING' : 'PAUSED';
  if ($('hmPlayBtn')) $('hmPlayBtn').innerHTML = ic;
  if ($('hmProg')) $('hmProg').style.width = pct + '%';

  if ($('mmTit')) $('mmTit').textContent = tr.title;
  if ($('mmArt')) $('mmArt').textContent = tr.artist;
  if ($('mmPlayBtn')) $('mmPlayBtn').innerHTML = ic;

  if ($('fpTit')) $('fpTit').textContent = tr.title;
  if ($('fpArt')) $('fpArt').textContent = tr.artist;
  if ($('fpPlayBtn')) $('fpPlayBtn').innerHTML = ic;
  if ($('fpCur')) $('fpCur').textContent = fmtSec(_muSec);
  if ($('fpDur')) $('fpDur').textContent = fmtSec(_muDur);
  if ($('fpRange')) { $('fpRange').value = pct; $('fpRange').style.setProperty('--pct', pct + '%'); }
  if ($('fpFavSvg')) { $('fpFavSvg').style.fill = tr.fav ? '#ff9db6' : 'none'; $('fpFavSvg').style.stroke = tr.fav ? '#ff9db6' : 'currentColor'; }
  if ($('muModeBtn')) {
    const m = MU_MODES[S.music.mode || 0];
    $('muModeBtn').innerHTML = `${m.svg}<span class="fp-mode-lbl">${m.name}</span>`;
    $('muModeBtn').classList.toggle('mode-alt', (S.music.mode || 0) !== 0);
  }
  if ($('fvTogBtn')) $('fvTogBtn').innerHTML = ic;
  syncLyricsScroll();
}

/* Draggable Floating Mini-Vinyl Bubble */
function syncFloatVinyl() {
  const fv = $('floatVinyl'); if (!fv) return;
  const locked = $('shell').classList.contains('is-locked');
  fv.classList.toggle('on', _muPlaying && curApp !== 'music' && !locked);
}
function bindFloatVinylDrag() {
  const fv = $('floatVinyl'); if (!fv) return;
  let sx=0, sy=0, ox=0, oy=0, moved=false, dragging=false;
  fv.addEventListener('pointerdown', e => {
    if (e.target.closest('button')) return;
    dragging = true; moved = false;
    const r = fv.getBoundingClientRect(), pr = $('shell').getBoundingClientRect();
    sx = e.clientX; sy = e.clientY; ox = r.left - pr.left; oy = r.top - pr.top;
    fv.setPointerCapture(e.pointerId);
  });
  fv.addEventListener('pointermove', e => {
    if (!dragging) return;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (Math.hypot(dx, dy) > 5) moved = true;
    const pr = $('shell').getBoundingClientRect();
    fv.style.right = 'auto'; fv.style.bottom = 'auto';
    fv.style.left = Math.max(6, Math.min(pr.width - fv.offsetWidth - 6, ox + dx)) + 'px';
    fv.style.top = Math.max(36, Math.min(pr.height - fv.offsetHeight - 36, oy + dy)) + 'px';
  });
  fv.addEventListener('pointerup', () => { dragging = false; if (!moved) openApp('music'); });
}
