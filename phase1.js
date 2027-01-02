/* =========================================================
   小白机 2.0 · phase1.js (v3)
   1. 修复全局穿透幽灵点击（再不会一开放映室就误点「选本地视频」）
   2. 60fps GPU 拖拽换位（缓存矩形坐标 + translate3d + rAF，告别卡顿）
   3. 实时天气智能省份→省会映射（搜「浙江」直接定位杭州，不再跑到广西小村）
   4. 链接分享卡（长按菜单 + 公开网页抓摘要 + 截图多模态）
   ========================================================= */
'use strict';

/* Global ghost-click shield against mobile 300ms delayed click bleed-through */
let _p1GhostGuardUntil = 0;
function p1ArmGhostGuard(ms = 360) {
  _p1GhostGuardUntil = Math.max(_p1GhostGuardUntil, Date.now() + ms);
}
if (!window._p1GhostInstalled) {
  window._p1GhostInstalled = true;
  document.addEventListener('click', e => {
    if (Date.now() < _p1GhostGuardUntil) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);
}

(function injectPhase1Styles() {
  if ($('phase1Css')) return;
  const st = document.createElement('style');
  st.id = 'phase1Css';
  st.textContent = `
    .p3-head{display:flex;align-items:center;justify-content:space-between;padding:4px 4px 2px;font-family:var(--mono);font-size:9.5px;font-weight:700;color:var(--mu)}
    .p3-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:14px 8px;padding:6px 0;align-content:start}
    .p3-empty{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;border:2px dashed var(--sh);border-radius:18px;padding:24px;color:var(--mu);font-size:12px;background:rgba(255,255,255,.52)}
    .k-app.dragging-src{opacity:.18;transform:scale(.9)}
    .k-app.drop-target .k-cap{box-shadow:0 0 0 3px var(--acc),0 4px 10px rgba(224,109,146,.28)!important;transform:scale(1.06)}
    .drag-ghost{position:fixed;left:0;top:0;z-index:200;pointer-events:none;width:68px;display:flex;flex-direction:column;align-items:center;gap:3px;will-change:transform;transform:translate3d(-999px,-999px,0);transition:none!important}
    .drag-ghost .k-cap{animation:none!important;box-shadow:0 10px 22px rgba(72,44,62,.28)!important}
    .drag-ghost .kn{font-size:10.5px;font-weight:800;color:var(--line);background:rgba(255,255,255,.92);padding:1px 6px;border-radius:99px}
    .drag-edge-hint{position:absolute;top:52px;bottom:86px;width:22px;z-index:45;pointer-events:none;opacity:0;transition:opacity .18s}
    .drag-edge-hint.l{left:0;background:linear-gradient(90deg,rgba(224,109,146,.28),transparent)}
    .drag-edge-hint.r{right:0;background:linear-gradient(270deg,rgba(224,109,146,.28),transparent)}
    .drag-edge-hint.on{opacity:1}
    .wx-hero{padding:16px 15px;border-radius:16px;border:2.2px solid var(--line);box-shadow:3px 4px 0 var(--sh);color:#fff;display:flex;flex-direction:column;gap:8px;background:linear-gradient(155deg,#6f9fcb,#9cb2d6 55%,#e0b4c8)}
    .wx-hero.night{background:linear-gradient(155deg,#2d365a,#494d78 58%,#6b5e86)}
    .wx-hero.rain{background:linear-gradient(155deg,#4f677d,#6f869b 58%,#8ea4b5)}
    .wx-hero.sunset{background:linear-gradient(155deg,#786192,#c6889e 58%,#f2c29b)}
    .wx-hr-strip{display:flex;gap:8px;overflow-x:auto;padding:4px 2px}
    .wx-hr-it{flex:0 0 54px;padding:8px 4px;border-radius:12px;background:var(--bar);border:1.8px solid var(--sh);display:flex;flex-direction:column;align-items:center;gap:4px;font-family:var(--mono);font-size:10px}
    .wx-day-row{display:grid;grid-template-columns:46px 26px 32px 1fr 32px;align-items:center;gap:6px;padding:7px 2px;border-bottom:1.4px dashed var(--pill);font-size:11.5px}
    .wx-day-row:last-child{border-bottom:none}
    .wx-bar-bg{height:6px;border-radius:99px;background:var(--pill);position:relative;overflow:hidden;border:1px solid rgba(79,58,74,.14)}
    .wx-bar-fg{position:absolute;top:0;bottom:0;border-radius:99px;background:linear-gradient(90deg,#7caad2,#ec8ca8)}
    .sh-card{width:236px;border-radius:13px;overflow:hidden;background:var(--paper);border:2px solid var(--line);box-shadow:2px 3px 0 var(--sh);display:flex;flex-direction:column;cursor:pointer}
    .sh-hd{padding:6px 10px;display:flex;align-items:center;justify-content:space-between;font-size:10px;font-weight:800;border-bottom:1.5px dashed var(--sh)}
    .sh-bdg{padding:1.5px 7px;border-radius:99px;color:#fff;font-size:9.5px}
    .sh-bdg.dy{background:#3a2d3d}.sh-bdg.xhs{background:#eb546f}.sh-bdg.bili{background:#4f9fd6}.sh-bdg.web{background:#7d8c9e}
    .sh-tx{padding:9px 10px 6px;font-size:12px;line-height:1.5;font-weight:600;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
    .sh-imgs{display:grid;gap:4px;padding:0 10px 8px}
    .sh-imgs.two{grid-template-columns:1fr 1fr}
    .sh-imgs img{width:100%;height:112px;object-fit:cover;border-radius:8px;border:1.5px solid var(--line);cursor:pointer;display:block}
    .sh-imgs.two img{height:84px}
    .sh-url{padding:0 10px 7px;font-family:var(--mono);font-size:9.5px;color:var(--mu);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .sh-ft{padding:6px 10px;background:var(--bar);border-top:1.4px solid var(--pill);display:flex;justify-content:space-between;align-items:center;gap:6px}
    .sh-ft a,.sh-ft button{font-size:10.5px;font-weight:700;color:var(--acc-dk);text-decoration:none}
    .edit-strip{gap:6px;flex-wrap:nowrap}
  `;
  document.head.appendChild(st);
})();

/* ---------- 1. Register Weather & Icons ---------- */
ICON_SVG.weather = '<circle cx="12" cy="11" r="4"/><path d="M12 3.5v1.6M12 17v1.5M4.5 11H6M18 11h1.5M6.7 5.7l1.1 1.1M16.2 15.2l1.1 1.1M17.3 5.7l-1.1 1.1M7.8 15.2l-1.1 1.1"/>';
ICON_SVG.link    = '<path d="M10 13a5 5 0 0 0 7.07 0l2.12-2.12a5 5 0 0 0-7.07-7.07L10.9 5.03"/><path d="M14 11a5 5 0 0 0-7.07 0L4.8 13.12a5 5 0 0 0 7.07 7.07l1.22-1.22"/>';
PLUS_ICO.link    = ICON_SVG.link;
PLUS_ICO.weather = '<path d="M17.5 19H7a4 4 0 0 1-.8-7.9A5.5 5.5 0 0 1 17 10a4 4 0 0 1 .5 9z"/>';

if (!APP_CATALOG.some(a => a.id === 'weather')) {
  APP_CATALOG.push({
    id:'weather', n:'天气', cat:'core', core:true,
    bg:'#e2f0fa', fg:'#3d729c', ver:'2.0', size:'内置', rate:'5.0',
    sub:'实时气象 · 联动窗景 · 温差曲线',
    desc:'接入 Open-Meteo 免费实时气象数据，支持省份/城市搜索、24小时/7日预报、同步首页像素窗景，以及让 TA 按天气叮嘱一句。'
  });
}

if (!S.weather || typeof S.weather !== 'object') {
  S.weather = { city:'', lat:null, lon:null, admin:'', data:null, fetchedAt:0, autoSyncEnv:true, aiTip:'', aiTipTs:0 };
}
if (!$('v-weather') && $('appStage')) {
  const sec = document.createElement('section'); sec.className = 'view'; sec.id = 'v-weather';
  $('appStage').insertBefore(sec, $('homeZone') || null);
}

/* ---------- 2. Dynamic Multi-Page Desktop + Smooth 60fps GPU Drag ---------- */
const P1_PAGE_CAP = [4, 8, 16];
let _p1Dragging = false;
let _p1Drag = null;

function p1PageCap(idx) { return P1_PAGE_CAP[Math.min(idx, P1_PAGE_CAP.length - 1)]; }
function p1ActiveAppIds() {
  const coreIds = APP_CATALOG.filter(a => a.core).map(a => a.id);
  const optIds = (S.installed || []).filter(id => APP_CATALOG.some(a => a.id === id));
  return [...new Set([...coreIds, ...optIds])];
}
function p1SyncHomePages(autoSave = false) {
  if (!Array.isArray(S.home.pages)) S.home.pages = [DEFAULT_HOME_P1.slice(), DEFAULT_HOME_P2.slice()];
  while (S.home.pages.length < 2) S.home.pages.push([]);
  const valid = new Set(p1ActiveAppIds()), placed = new Set();
  S.home.pages = S.home.pages.map(pg => {
    const clean = [];
    (Array.isArray(pg) ? pg : []).forEach(id => {
      if (valid.has(id) && !placed.has(id)) { placed.add(id); clean.push(id); }
    });
    return clean;
  });
  const missing = [...valid].filter(id => !placed.has(id));
  if (missing.length) {
    if (S.home.pages.length < 3) S.home.pages.push([]);
    missing.forEach(id => {
      let targetIdx = -1;
      for (let i = 2; i < S.home.pages.length; i++) {
        if (S.home.pages[i].length < p1PageCap(i)) { targetIdx = i; break; }
      }
      if (targetIdx < 0) { S.home.pages.push([]); targetIdx = S.home.pages.length - 1; }
      S.home.pages[targetIdx].push(id);
    });
  }
  if (_homePg >= S.home.pages.length) _homePg = Math.max(0, S.home.pages.length - 1);
  if (autoSave) saveState();
}
function p1FindAppPage(id) {
  for (let i = 0; i < S.home.pages.length; i++) if (S.home.pages[i].includes(id)) return i;
  return -1;
}
function addHomePage() {
  S.home.pages.push([]); saveState(); _homePg = S.home.pages.length - 1; sfx('tap'); renderHome();
  toast(`已新建第 ${S.home.pages.length} 页桌面`);
}
function deleteEmptyHomePage(idx) {
  if (idx < 2 || S.home.pages.length <= 2) return;
  if (S.home.pages[idx].length > 0) return toast('请先移走这页上的图标');
  S.home.pages.splice(idx, 1);
  if (_homePg >= S.home.pages.length) _homePg = S.home.pages.length - 1;
  saveState(); sfx('x'); renderHome(); toast('已删除空白桌面');
}
function moveHomeAppToPage(id, targetIdx) {
  if (targetIdx === 'new') { S.home.pages.push([]); targetIdx = S.home.pages.length - 1; }
  if (!S.home.pages[targetIdx]) return;
  S.home.pages = S.home.pages.map(pg => pg.filter(x => x !== id));
  S.home.pages[targetIdx].push(id);
  _homePg = targetIdx; saveState(); closeModal(); renderHome();
  toast(`已移到第 ${targetIdx + 1} 页`);
}

function p1CachePageRects(pgIdx) {
  const curPageEl = document.querySelectorAll('#homeTrack > .page')[pgIdx];
  if (!curPageEl) return [];
  const srcId = _p1Drag ? _p1Drag.id : '';
  return [...curPageEl.querySelectorAll('.k-app')].filter(n => n.dataset.app !== srcId).map(el => {
    const r = el.getBoundingClientRect();
    return { id: el.dataset.app, el, l: r.left, r: r.right, t: r.top, b: r.bottom };
  });
}
function p1StopEdgeTimer() {
  if (_p1Drag && _p1Drag.edgeTm) { clearTimeout(_p1Drag.edgeTm); _p1Drag.edgeTm = 0; }
  document.querySelectorAll('.drag-edge-hint').forEach(el => el.classList.remove('on'));
}
function p1ReorderTo(srcId, targetPg, targetId) {
  const oldPg = p1FindAppPage(srcId);
  if (oldPg < 0) return;
  S.home.pages[oldPg] = S.home.pages[oldPg].filter(x => x !== srcId);
  while (S.home.pages.length <= targetPg) S.home.pages.push([]);
  const dstArr = S.home.pages[targetPg];
  if (targetId && targetId !== srcId) {
    const pos = dstArr.indexOf(targetId);
    if (pos >= 0) dstArr.splice(pos, 0, srcId);
    else dstArr.push(srcId);
  } else {
    dstArr.push(srcId);
  }
  saveState();
}

window.bindHomeIcons = function() {
  const v = $('v-home'); if (!v) return;
  v.querySelectorAll('.k-app').forEach(el => {
    const id = el.dataset.app;
    el.oncontextmenu = e => { e.preventDefault(); _homeEdit = true; renderHome(); };

    let lpTimer = 0, sx = 0, sy = 0, moved = false, startedEditNow = false;

    const beginDrag = (cx, cy) => {
      if (_p1Drag) return;
      _p1Dragging = true;
      const g = document.createElement('div');
      g.className = 'drag-ghost';
      const cap = el.querySelector('.k-cap'), lbl = el.querySelector('.kn');
      if (cap) g.appendChild(cap.cloneNode(true));
      if (lbl) g.appendChild(lbl.cloneNode(true));
      document.body.appendChild(g);
      el.classList.add('dragging-src');

      const sr = $('shell').getBoundingClientRect();
      _p1Drag = {
        id, srcEl: el, ghost: g, edgeTm: 0, edgeDir: 0,
        dropId: null, dropEl: null, raf: 0, x: cx, y: cy,
        srLeft: sr.left, srRight: sr.right,
        rects: p1CachePageRects(_homePg),
        lHint: v.querySelector('.drag-edge-hint.l'),
        rHint: v.querySelector('.drag-edge-hint.r')
      };
      g.style.transform = `translate3d(${(cx - 34).toFixed(1)}px,${(cy - 40).toFixed(1)}px,0) scale(1.1)`;
      sfx('tap');
    };

    const paintDrag = () => {
      const d = _p1Drag; if (!d) return;
      d.raf = 0;
      const cx = d.x, cy = d.y;
      d.ghost.style.transform = `translate3d(${(cx - 34).toFixed(1)}px,${(cy - 40).toFixed(1)}px,0) scale(1.1)`;

      // Fast math hit-test against cached rects (zero reflow!)
      let hit = null;
      for (let i = 0; i < d.rects.length; i++) {
        const rc = d.rects[i];
        if (cx >= rc.l && cx <= rc.r && cy >= rc.t && cy <= rc.b) { hit = rc; break; }
      }
      if (d.dropEl !== (hit ? hit.el : null)) {
        if (d.dropEl) d.dropEl.classList.remove('drop-target');
        d.dropEl = hit ? hit.el : null;
        d.dropId = hit ? hit.id : null;
        if (d.dropEl) d.dropEl.classList.add('drop-target');
      }

      const nearL = cx < d.srLeft + 30 && _homePg > 0;
      const nearR = cx > d.srRight - 30;
      const dir = nearL ? -1 : (nearR ? 1 : 0);
      if (d.lHint) d.lHint.classList.toggle('on', nearL);
      if (d.rHint) d.rHint.classList.toggle('on', nearR);

      if (dir !== d.edgeDir) {
        if (d.edgeTm) { clearTimeout(d.edgeTm); d.edgeTm = 0; }
        d.edgeDir = dir;
        if (dir !== 0) {
          d.edgeTm = setTimeout(() => {
            if (!_p1Drag) return;
            if (dir === -1 && _homePg > 0) {
              goHomePage(_homePg - 1);
              setTimeout(() => { if (_p1Drag) _p1Drag.rects = p1CachePageRects(_homePg); }, 290);
            } else if (dir === 1) {
              if (_homePg + 1 >= S.home.pages.length && S.home.pages[_homePg].length > 0 && S.home.pages.length < 6) {
                S.home.pages.push([]); saveState();
                const keep = _p1Drag; renderHome();
                _p1Drag = keep; _p1Dragging = true;
                _p1Drag.lHint = $('v-home').querySelector('.drag-edge-hint.l');
                _p1Drag.rHint = $('v-home').querySelector('.drag-edge-hint.r');
                goHomePage(S.home.pages.length - 1);
                setTimeout(() => { if (_p1Drag) _p1Drag.rects = p1CachePageRects(_homePg); }, 290);
                toast(`已新建第 ${S.home.pages.length} 页`);
              } else if (_homePg + 1 < S.home.pages.length) {
                goHomePage(_homePg + 1);
                setTimeout(() => { if (_p1Drag) _p1Drag.rects = p1CachePageRects(_homePg); }, 290);
              }
            }
            sfx('tap');
            if (_p1Drag) _p1Drag.edgeDir = 0;
          }, 480);
        }
      }
    };

    const onTM = e => {
      const t = e.touches && e.touches[0]; if (!t) return;
      if (!_p1Drag) {
        if (Math.hypot(t.clientX - sx, t.clientY - sy) > 9) {
          moved = true;
          if (lpTimer) { clearTimeout(lpTimer); lpTimer = 0; }
          if (_homeEdit) beginDrag(t.clientX, t.clientY);
        }
        return;
      }
      if (e.cancelable) e.preventDefault();
      moved = true;
      _p1Drag.x = t.clientX;
      _p1Drag.y = t.clientY;
      if (!_p1Drag.raf) _p1Drag.raf = requestAnimationFrame(paintDrag);
    };

    const finish = ev => {
      if (lpTimer) { clearTimeout(lpTimer); lpTimer = 0; }
      window.removeEventListener('touchmove', onTM);
      window.removeEventListener('touchend', onTE);
      window.removeEventListener('touchcancel', onTE);
      if (_p1Drag) {
        const d = _p1Drag;
        if (d.raf) cancelAnimationFrame(d.raf);
        p1StopEdgeTimer();
        if (d.dropEl) d.dropEl.classList.remove('drop-target');
        if (d.ghost && d.ghost.parentNode) d.ghost.remove();
        if (d.srcEl) d.srcEl.classList.remove('dragging-src');
        const dstPg = _homePg, dropId = d.dropId;
        _p1Drag = null;
        p1ArmGhostGuard(360);
        setTimeout(() => { _p1Dragging = false; }, 60);
        if (dropId || p1FindAppPage(d.id) !== dstPg) {
          p1ReorderTo(d.id, dstPg, dropId);
          sfx('plop');
          renderHome();
        }
        if (ev && ev.cancelable) ev.preventDefault();
        return;
      }
      if (!moved && !startedEditNow) {
        if (ev && ev.cancelable) ev.preventDefault();
        p1ArmGhostGuard(380);
        if (_homeEdit) openEditIconModal(id);
        else openApp(id);
      }
    };

    const onTE = e => finish(e);

    el.addEventListener('touchstart', e => {
      if (e.target.closest('.k-del')) return;
      const t = e.touches[0]; if (!t) return;
      sx = t.clientX; sy = t.clientY; moved = false; startedEditNow = false;
      if (!_homeEdit) {
        lpTimer = setTimeout(() => {
          lpTimer = 0; startedEditNow = true; _homeEdit = true;
          v.classList.add('editing');
          beginDrag(sx, sy);
        }, 360);
      }
      window.addEventListener('touchmove', onTM, { passive: false });
      window.addEventListener('touchend', onTE, { passive: false });
      window.addEventListener('touchcancel', onTE, { passive: false });
    }, { passive: true });

    // Mouse desktop fallback
    el.onmouseup = e => {
      if (e.button !== 0 || e.target.closest('.k-del') || _p1Dragging || ('ontouchstart' in window)) return;
      if (_homeEdit) openEditIconModal(id);
      else openApp(id);
    };
  });
};

window.installStoreApp = function(id) {
  if (S.installed.includes(id) || _dlProg[id] !== undefined) return;
  _dlProg[id] = 10; renderStoreList();
  const tm = setInterval(() => {
    _dlProg[id] = Math.min(100, (_dlProg[id] || 0) + 20);
    if (_dlProg[id] >= 100) {
      clearInterval(tm); delete _dlProg[id];
      if (!S.installed.includes(id)) S.installed.push(id);
      p1SyncHomePages(false); saveState(); sfx('coin');
      const pg = p1FindAppPage(id);
      toast(pg >= 0 ? `已安装并放到第 ${pg + 1} 页桌面` : '已安装到桌面');
    }
    renderStoreList();
  }, 130);
};
window.uninstallStoreApp = function(id) {
  S.installed = S.installed.filter(x => x !== id);
  S.home.pages = (S.home.pages || []).map(pg => pg.filter(x => x !== id));
  saveState(); renderStoreList(); toast('已卸载并移出桌面');
};
window.removeHomeApp = function(id) {
  const a = APP_CATALOG.find(x => x.id === id);
  if (a && !a.core) {
    S.installed = S.installed.filter(x => x !== id);
    S.home.pages = S.home.pages.map(pg => pg.filter(x => x !== id));
    toast(`已卸载「${a.n}」`);
  } else {
    S.home.pages = S.home.pages.map(pg => pg.filter(x => x !== id));
    toast('已隐藏图标（可在商店打开）');
  }
  saveState(); renderHome();
};

window.openEditIconModal = function(id) {
  const a = APP_CATALOG.find(x => x.id === id); if (!a) return;
  const cur = S.home.customIcons[id] || {};
  const curPg = p1FindAppPage(id);
  openModal(`
    <div class="row spb"><b>图标设置 · ${esc(a.n)}</b><button class="pill" type="button" onclick="closeModal()">关</button></div>
    <input class="inp" id="eiName" value="${esc(cur.name || a.n)}" placeholder="名称" />
    <div class="row" style="flex-wrap:wrap;gap:6px">${['#dff2ea','#fde2ec','#e2f0fa','#fff2d4','#efe6fa','#e6edf2','#ece4ea'].map(c=>`<button type="button" onclick="S.home.customIcons['${id}']=Object.assign(S.home.customIcons['${id}']||{},{bg:'${c}'});saveState();renderHome()" style="width:28px;height:28px;border-radius:8px;background:${c};border:2px solid var(--line)"></button>`).join('')}</div>
    <div style="font-size:11px;font-weight:700;color:var(--mu);padding-top:2px">移动到桌面页（长按也可直接拖拽）</div>
    <div class="row" style="flex-wrap:wrap;gap:5px">
      ${S.home.pages.map((_, idx) => `<button class="pill ${idx===curPg?'gold':''}" style="padding:4px 10px;font-size:10.5px" type="button" onclick="moveHomeAppToPage('${id}',${idx})">第 ${idx+1} 页</button>`).join('')}
      <button class="pill soft" style="padding:4px 10px;font-size:10.5px" type="button" onclick="moveHomeAppToPage('${id}','new')">+ 新建一页</button>
    </div>
    <div class="row spb">
      <button class="pill soft" type="button" id="eiUpBtn">上传图标图</button>
      <button class="pill" type="button" onclick="delete S.home.customIcons['${id}'];saveState();renderHome();closeModal()">还原默认</button>
    </div>
    <button class="pill acc" type="button" id="eiSaveBtn">保存</button>`);
  $('eiUpBtn').onclick = () => pickFiles('img', false, async f => {
    const u = await compressImageFile(f, 256, 0.85); if (!u) return;
    const m = await saveMediaDataUrl(u, 'ic');
    S.home.customIcons[id] = Object.assign(S.home.customIcons[id] || {}, { imgMedia: m });
    saveState(); renderHome(); toast('已更换图标图');
  });
  $('eiSaveBtn').onclick = () => {
    S.home.customIcons[id] = Object.assign(S.home.customIcons[id] || {}, { name: $('eiName').value.trim() || a.n });
    saveState(); renderHome(); closeModal();
  };
};

window.goHomePage = function(i) {
  const max = Math.max(0, (S.home.pages?.length || 2) - 1);
  _homePg = Math.max(0, Math.min(max, i));
  if ($('homePager')) $('homePager').scrollLeft = 0;
  if ($('homeTrack')) $('homeTrack').style.transform = `translate3d(${-_homePg * 100}%,0,0)`;
  document.querySelectorAll('#v-home .dots button').forEach((b, idx) => b.classList.toggle('on', idx === _homePg));
};
window.bindHomePager = function() {
  const p = $('homePager'), t = $('homeTrack'); if (!p || !t) return;
  let sx = 0, sy = 0, dx = 0, dr = false, lk = '';
  p.addEventListener('touchstart', e => {
    if (_p1Dragging || e.touches.length !== 1) return;
    sx = e.touches[0].clientX; sy = e.touches[0].clientY; dx = 0; dr = true; lk = '';
    t.classList.add('drag');
  }, { passive: true });
  p.addEventListener('touchmove', e => {
    if (_p1Dragging) { dr = false; t.classList.remove('drag'); goHomePage(_homePg); return; }
    if (!dr) return;
    const mx = e.touches[0].clientX - sx, my = e.touches[0].clientY - sy;
    if (!lk && (Math.abs(mx) > 8 || Math.abs(my) > 8)) lk = Math.abs(mx) > Math.abs(my) ? 'x' : 'y';
    if (lk !== 'x') return;
    dx = mx;
    const last = S.home.pages.length - 1;
    const damp = ((_homePg === 0 && dx > 0) || (_homePg === last && dx < 0)) ? dx * 0.25 : dx;
    t.style.transform = `translate3d(${-_homePg * p.clientWidth + damp}px,0,0)`;
  }, { passive: true });
  const end = () => {
    if (!dr) return; dr = false; t.classList.remove('drag');
    const last = S.home.pages.length - 1;
    if (lk === 'x' && Math.abs(dx) > Math.max(36, p.clientWidth * 0.16)) {
      if (dx < 0 && _homePg < last) _homePg++;
      else if (dx > 0 && _homePg > 0) _homePg--;
    }
    goHomePage(_homePg); dx = 0; lk = '';
  };
  p.addEventListener('touchend', end, { passive: true });
  p.addEventListener('touchcancel', end, { passive: true });
};

window.renderHome = function() {
  p1SyncHomePages(false);
  const days = getTogetherDays(), pages = S.home.pages;
  const p1Ids = pages[0] || [], p2Ids = pages[1] || [];
  const unreadRoom = S.rooms[0];
  const lastDock = unreadRoom && unreadRoom.msgs.length ? msgPreviewText(unreadRoom.msgs[unreadRoom.msgs.length - 1]) : '轻点开始聊天';
  const wxLive = S.weather?.data?.current;
  const wxHint = wxLive ? `${S.weather.city} ${Math.round(wxLive.temperature_2m)}°C` : '';

  const extraPagesHtml = pages.slice(2).map((ids, offset) => {
    const pIdx = offset + 2;
    return `
      <div class="page" style="justify-content:flex-start;padding-top:10px;gap:8px">
        <div class="p3-head">
          <span>PAGE ${String(pIdx + 1).padStart(2, '0')} · ${ids.length} 应用</span>
          ${_homeEdit && !ids.length ? `<button class="pill dg" style="padding:2px 8px;font-size:10px" type="button" onclick="deleteEmptyHomePage(${pIdx})">删此页</button>` : `<span>长按拖动可换位</span>`}
        </div>
        ${ids.length
          ? `<div class="p3-grid">${renderHomeKeys(ids)}</div>`
          : `<div class="p3-empty"><span>这是一页新桌面</span><div class="row" style="gap:6px"><button class="pill gold" type="button" onclick="openApp('store')">去商店装应用</button>${pages.length>2?`<button class="pill dg" type="button" onclick="deleteEmptyHomePage(${pIdx})">删除空页</button>`:''}</div></div>`}
      </div>`;
  }).join('');

  const v = $('v-home'); if (!v) return;
  v.classList.toggle('editing', _homeEdit);
  v.innerHTML = `
    <div class="drag-edge-hint l"></div>
    <div class="drag-edge-hint r"></div>
    <div class="top-bar">
      <div class="hearts"><i></i><i></i><i></i><i></i><i class="off"></i><span style="margin-left:4px">DAY ${String(days).padStart(2,'0')}</span></div>
      <div class="row" style="gap:5px">
        <div class="w-pills">${[['day','晴'],['sunset','暮'],['rain','雨'],['night','夜']].map(([k,l])=>`<button type="button" class="${S.env===k?'on':''}" onclick="setEnv('${k}')">${l}</button>`).join('')}</div>
        <button class="lk-tiny" type="button" onclick="showLock()">锁</button>
      </div>
    </div>
    <div class="edit-strip">
      <div class="row" style="gap:5px">
        <button class="pill gold" type="button" onclick="openApp('store')">+ 商店</button>
        <button class="pill soft" type="button" onclick="addHomePage()">+ 新建桌面</button>
      </div>
      <button class="pill acc" type="button" onclick="_homeEdit=false;renderHome()">完成</button>
    </div>
    <div class="pager" id="homePager"><div class="track" id="homeTrack" style="transform:translate3d(${-_homePg*100}%,0,0)">
      <div class="page">
        <div class="win-frame">
          <div class="win-in" onclick="onWindowTap(event)"><canvas class="px" id="winCanvas" width="200" height="86"></canvas><div class="win-hud"><div class="win-clk" id="winClk">00:00</div><div class="win-dt" id="winDt"></div></div><div class="win-bub" id="winBub">喵呜～</div></div>
          <div class="win-tips"><span id="winTipLbl" style="cursor:pointer" onclick="openApp('weather')">${wxHint?esc(wxHint)+' · ':''}${S.profile.status?'状态：'+esc(S.profile.status):'WARM LAMP'}</span><button class="lamp-tag ${S.lampOn?'':'off'}" id="lampBtn" type="button" onclick="toggleLamp()">${S.lampOn?'● 台灯开':'○ 台灯关'}</button></div>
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
      ${extraPagesHtml}
    </div></div>
    <div class="dots">${pages.map((_, idx) => `<button type="button" class="${_homePg===idx?'on':''}" onclick="goHomePage(${idx})" aria-label="第${idx+1}页"></button>`).join('')}</div>
    <div class="rpg-wrap"><div class="rpg-dock" onclick="openApp('wx')"><div class="rpg-av"><canvas class="px" id="rpgCat" width="14" height="12" style="width:22px;height:19px"></canvas></div><div class="rpg-msg"><small>${unreadRoom?'NEW MESSAGE':'WARM LAMP'}</small><span>${esc(lastDock)}</span></div><span class="rpg-go">TALK</span></div></div>
  `;

  updateClock(); drawMiniBun($('cpAvL')); drawMiniCat($('cpAvR')); drawMiniCat($('rpgCat'));
  drawDefaultPostcards(); rebuildSkyCache();
  hydrateMediaEl($('imgAvL'), S.home.avLMedia); hydrateMediaEl($('imgAvR'), S.home.avRMedia);
  hydrateMediaEl($('imgHero'), S.home.heroMedia, s => { if ($('artHero')) $('artHero').style.display = s ? 'block' : 'none'; });
  hydrateMediaEl($('imgM1'), S.home.m1Media, s => { if ($('artM1')) $('artM1').style.display = s ? 'block' : 'none'; });
  hydrateMediaEl($('imgM2'), S.home.m2Media, s => { if ($('artM2')) $('artM2').style.display = s ? 'block' : 'none'; });
  Object.entries(S.home.customIcons || {}).forEach(([id, cfg]) => {
    if (cfg?.imgMedia) idbGet(cfg.imgMedia).then(u => {
      const cap = $('kc_' + id); if (cap && u) cap.innerHTML = `<img src="${u}" alt=""/>`;
    });
  });
  bindHomePager();
  bindHomeIcons();
  if (typeof syncMusicUI === 'function') syncMusicUI();
  if (!_winLoopOn) { _winLoopOn = true; requestAnimationFrame(drawLivingWindow); }
};

/* ---------- 3. Real-Time Weather App (Province -> Capital Map!) ---------- */
const P1_PROV_MAP = {
  '浙江':'杭州','江苏':'南京','广东':'广州','四川':'成都','山东':'济南',
  '湖北':'武汉','湖南':'长沙','福建':'福州','陕西':'西安','河南':'郑州',
  '河北':'石家庄','辽宁':'沈阳','吉林':'长春','黑龙江':'哈尔滨','山西':'太原',
  '安徽':'合肥','江西':'南昌','云南':'昆明','贵州':'贵阳','甘肃':'兰州',
  '青海':'西宁','海南':'海口','广西':'南宁','内蒙古':'呼和浩特','西藏':'拉萨',
  '宁夏':'银川','新疆':'乌鲁木齐','台湾':'台北'
};

function wmoMeta(code, isDay = 1) {
  const c = Number(code);
  if (c === 0) return { label: isDay ? '晴朗' : '晴夜', env: isDay ? 'day' : 'night', icon: isDay ? 'sun' : 'moon' };
  if (c === 1 || c === 2) return { label: '多云', env: isDay ? 'day' : 'night', icon: 'partly' };
  if (c === 3) return { label: '阴天', env: isDay ? 'day' : 'night', icon: 'cloud' };
  if (c === 45 || c === 48) return { label: '轻雾', env: isDay ? 'day' : 'night', icon: 'fog' };
  if ((c >= 51 && c <= 67) || (c >= 80 && c <= 82)) return { label: c >= 63 || c >= 81 ? '中雨' : '小雨', env: 'rain', icon: 'rain' };
  if ((c >= 71 && c <= 77) || c === 85 || c === 86) return { label: '降雪', env: 'rain', icon: 'snow' };
  if (c >= 95) return { label: '雷阵雨', env: 'rain', icon: 'storm' };
  return { label: '微风', env: isDay ? 'day' : 'night', icon: 'cloud' };
}
function wxSvg(kind, sz = 24, col = 'currentColor') {
  const p = {
    sun:    '<circle cx="12" cy="12" r="4.5"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4"/>',
    moon:   '<path d="M17.5 14.5A7.5 7.5 0 0 1 9.5 6.5a7.5 7.5 0 0 1 .4-2.4A8.5 8.5 0 1 0 19.9 14.1a7.5 7.5 0 0 1-2.4.4z"/>',
    partly: '<circle cx="9" cy="8.5" r="3"/><path d="M9 3v1M3.5 8.5h1M15.5 19H9a4 4 0 0 1-.6-7.9A4.5 4.5 0 0 1 17 12a3.5 3.5 0 0 1-1.5 7z"/>',
    cloud:  '<path d="M17.5 18H7a4 4 0 0 1-.8-7.9A5.5 5.5 0 0 1 17 9a4 4 0 0 1 .5 9z"/>',
    fog:    '<path d="M4 11h16M6 15h12M4 19h14M7 7h10"/>',
    rain:   '<path d="M17 14H7a3.5 3.5 0 0 1-.7-6.9A5 5 0 0 1 16.5 6a3.5 3.5 0 0 1 .5 8zM8.5 17.5l-1 3M12.5 17.5l-1 3M16.5 17.5l-1 3"/>',
    snow:   '<path d="M17 14H7a3.5 3.5 0 0 1-.7-6.9A5 5 0 0 1 16.5 6a3.5 3.5 0 0 1 .5 8z"/><circle cx="8.5" cy="18.5" r=".9"/><circle cx="12.5" cy="19.5" r=".9"/><circle cx="16.5" cy="18.5" r=".9"/>',
    storm:  '<path d="M17 13H7a3.5 3.5 0 0 1-.7-6.9A5 5 0 0 1 16.5 5a3.5 3.5 0 0 1 .5 8zM13 13l-3 5h3l-1 4"/>'
  };
  return `<svg viewBox="0 0 24 24" width="${sz}" height="${sz}" fill="none" stroke="${col}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${p[kind]||p.cloud}</svg>`;
}
function wxApplyToWindow(data) {
  if (!data?.current) return;
  const meta = wmoMeta(data.current.weather_code, data.current.is_day);
  const hr = new Date().getHours();
  let env = meta.env;
  if (env !== 'rain' && data.current.is_day && (hr === 17 || hr === 18)) env = 'sunset';
  S.env = env; rebuildSkyCache(); updateClock(); saveState();
}
async function wxFetchForecast(city, lat, lon, admin = '') {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,is_day&hourly=temperature_2m,weather_code,precipitation_probability&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=7`;
  toast('正在获取实时天气…');
  try {
    const r = await fetch(url);
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const j = await r.json();
    S.weather.city = city; S.weather.admin = admin; S.weather.lat = lat; S.weather.lon = lon;
    S.weather.data = j; S.weather.fetchedAt = Date.now();
    if (S.weather.autoSyncEnv) wxApplyToWindow(j);
    saveState(); renderWeather(); sfx('coin'); toast(`${city} 天气已更新`);
  } catch (e) { toast('获取失败：' + (e.message || '网络异常')); }
}
async function wxSearchCity(presetName) {
  const inp = $('wxCityInp');
  const rawQ = String(presetName || (inp ? inp.value : '')).trim();
  if (!rawQ) return toast('先输入城市名哦');

  const stripped = rawQ.replace(/(省|自治区|特别行政区)$/, '');
  let q = rawQ;
  let provHint = '';
  if (P1_PROV_MAP[stripped]) {
    q = P1_PROV_MAP[stripped];
    provHint = stripped;
    toast(`按省会定位：${stripped} · ${q}（也可搜具体城市）`);
  }
  try {
    const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=10&language=zh&format=json`);
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const j = await r.json();
    const list = (j.results || []).slice().sort((a, b) => {
      const capA = a.feature_code === 'PPLC' ? 2 : (a.feature_code === 'PPLA' ? 1 : 0);
      const capB = b.feature_code === 'PPLC' ? 2 : (b.feature_code === 'PPLA' ? 1 : 0);
      if (capA !== capB) return capB - capA;
      return (b.population || 0) - (a.population || 0);
    });
    if (!list.length) return toast('没找到这个城市，试试中文或拼音');
    const top = list[0], second = list[1];
    const autoPick = Boolean(presetName || provHint) || list.length === 1 ||
      ((top.population || 0) >= 800000 && (!second || (top.population || 0) >= (second.population || 1) * 4));
    if (autoPick) return wxFetchForecast(top.name, top.latitude, top.longitude, top.admin1 || top.country || '');

    openSheet(`
      <div class="row spb"><b>选择城市（按主要城市排序）</b><button class="pill" type="button" onclick="closeSheet()">取消</button></div>
      ${list.slice(0, 6).map((c, idx) => `<button class="pbox row spb" style="padding:10px 12px;text-align:left" type="button" id="wxc_${idx}">
        <div><b>${esc(c.name)}</b> ${idx===0?'<span class="pill soft" style="padding:1px 6px;font-size:9px">推荐</span>':''}<div style="font-size:10.5px;color:var(--mu)">${esc([c.admin1, c.country].filter(Boolean).join(' · '))}</div></div>
        <span style="font-family:var(--mono);font-size:10px;color:var(--mu)">${Number(c.latitude).toFixed(1)},${Number(c.longitude).toFixed(1)}</span>
      </button>`).join('')}`);
    list.slice(0, 6).forEach((c, idx) => {
      const btn = $('wxc_' + idx);
      if (btn) btn.onclick = () => { closeSheet(); wxFetchForecast(c.name, c.latitude, c.longitude, c.admin1 || c.country || ''); };
    });
  } catch (e) { toast('搜索失败：' + (e.message || '网络异常')); }
}
async function wxAskAICare() {
  const d = S.weather?.data?.current;
  if (!d) return toast('先查一下城市天气吧');
  if (!S.api.base || !S.api.key || !S.api.model) return toast('请先在设置配置 API');
  const meta = wmoMeta(d.weather_code, d.is_day), r = getActiveRoom();
  const sys = r ? buildSystemPrompt(r, 'online', '') : '请用温柔自然的中文简短叮嘱用户。';
  toast('正在生成今日天气叮嘱…');
  try {
    const out = await callLLM([
      { role: 'system', content: sys },
      { role: 'user', content: `我这边「${S.weather.city}」现在是${meta.label}，${Math.round(d.temperature_2m)}°C（体感 ${Math.round(d.apparent_temperature)}°C），湿度 ${d.relative_humidity_2m}%，风速 ${d.wind_speed_10m} km/h。请用一句简短自然的话叮嘱我（不要带格式标记）。` }
    ], { timeoutMs: 35000 });
    S.weather.aiTip = out.replace(/\|\|\|/g, ' ').trim().slice(0, 120);
    S.weather.aiTipTs = Date.now(); saveState(); renderWeather(); sfx('msg');
  } catch (e) { toast(e.message.slice(0, 34)); }
}
function wxRenderBody() {
  const w = S.weather, d = w.data;
  if (!d || !d.current) {
    return `<div class="pbox" style="padding:18px 14px;text-align:center;display:flex;flex-direction:column;gap:10px;align-items:center">
      ${wxSvg('partly', 44, '#5b9bd5')}<b>查询真实实时天气</b>
      <span style="font-size:11.5px;color:var(--mu);line-height:1.55">免费 Open-Meteo 实时气象（无需 Key），支持城市和省份名，查完可自动联动首页像素窗景。</span>
      <div class="row" style="flex-wrap:wrap;justify-content:center;gap:6px">${['杭州','北京','上海','成都','重庆'].map(c => `<button class="pill soft" type="button" onclick="wxSearchCity('${c}')">${c}</button>`).join('')}</div>
    </div>`;
  }
  const cur = d.current, meta = wmoMeta(cur.weather_code, cur.is_day), hrNow = new Date().getHours();
  const cls = meta.env === 'rain' ? 'rain' : (!cur.is_day ? 'night' : (hrNow === 17 || hrNow === 18 ? 'sunset' : ''));
  const hTimes = d.hourly?.time || [];
  const startIdx = Math.max(0, hTimes.findIndex(t => t.slice(0, 13) === String(cur.time || '').slice(0, 13)));
  const hrs = hTimes.slice(startIdx, startIdx + 18).map((t, k) => ({ tm: k === 0 ? '现在' : t.slice(11, 16), temp: Math.round(d.hourly.temperature_2m[startIdx + k]), code: d.hourly.weather_code[startIdx + k], pop: d.hourly.precipitation_probability?.[startIdx + k] || 0 }));
  const days = (d.daily?.time || []).slice(0, 7).map((t, i) => ({ lbl: i === 0 ? '今天' : ('周' + '日一二三四五六'[new Date(t + 'T12:00:00').getDay()]), code: d.daily.weather_code[i], min: Math.round(d.daily.temperature_2m_min[i]), max: Math.round(d.daily.temperature_2m_max[i]) }));
  const allMin = Math.min(...days.map(x => x.min)), allMax = Math.max(...days.map(x => x.max)), span = Math.max(1, allMax - allMin);
  return `
    <div class="wx-hero ${cls}">
      <div class="row spb"><div><b style="font-size:17px">${esc(w.city)}</b><div style="font-size:10.5px;opacity:.85">${esc(w.admin || '')} · 更新于 ${w.fetchedAt ? hmNow(new Date(w.fetchedAt)) : '--'}</div></div>${wxSvg(meta.icon, 42, '#fff')}</div>
      <div class="row spb" style="align-items:flex-end"><div style="font-family:var(--mono);font-size:44px;font-weight:800;line-height:1">${Math.round(cur.temperature_2m)}°</div><div style="text-align:right;font-size:11.5px;line-height:1.5"><b>${meta.label}</b><br/><span style="opacity:.88">体感 ${Math.round(cur.apparent_temperature)}° · 湿度 ${cur.relative_humidity_2m}% · 风 ${cur.wind_speed_10m}km/h</span></div></div>
    </div>
    <div class="pbox row spb" style="padding:10px 12px"><div style="font-size:12px"><b>自动同步首页窗景</b><div style="font-size:10px;color:var(--mu)">查询后联动晴 / 暮 / 雨 / 夜</div></div><button class="sw sm ${w.autoSyncEnv?'on':''}" type="button" onclick="S.weather.autoSyncEnv=!S.weather.autoSyncEnv;this.classList.toggle('on',S.weather.autoSyncEnv);if(S.weather.autoSyncEnv)wxApplyToWindow(S.weather.data);saveState()"></button></div>
    <div class="pbox" style="padding:10px 11px"><div class="row spb" style="margin-bottom:5px"><b style="font-size:12px">逐小时预报</b><span style="font-size:10px;color:var(--mu)">左右滑</span></div><div class="wx-hr-strip">${hrs.map(h => `<div class="wx-hr-it"><span>${h.tm}</span>${wxSvg(wmoMeta(h.code, 1).icon, 18, '#5b82a8')}<b>${h.temp}°</b>${h.pop>15?`<span style="font-size:8.5px;color:#4a88bd">${h.pop}%</span>`:''}</div>`).join('')}</div></div>
    <div class="pbox" style="padding:10px 12px"><b style="font-size:12px;display:block;margin-bottom:4px">未来 7 天</b>${days.map(dy => { const l = ((dy.min - allMin) / span) * 100, wd = Math.max(8, ((dy.max - dy.min) / span) * 100); return `<div class="wx-day-row"><span style="font-weight:700">${dy.lbl}</span>${wxSvg(wmoMeta(dy.code, 1).icon, 18, '#6f7e9c')}<span style="font-family:var(--mono);color:var(--mu);text-align:right">${dy.min}°</span><div class="wx-bar-bg"><div class="wx-bar-fg" style="left:${l.toFixed(1)}%;width:${wd.toFixed(1)}%"></div></div><span style="font-family:var(--mono);font-weight:700">${dy.max}°</span></div>`; }).join('')}</div>
    <div class="pbox" style="padding:12px;display:flex;flex-direction:column;gap:8px"><div class="row spb"><b style="font-size:12px">TA 的天气小叮嘱</b><button class="pill acc" style="padding:3px 10px;font-size:10.5px" type="button" onclick="wxAskAICare()">生成一句</button></div><div style="font-size:12.5px;line-height:1.6;color:${w.aiTip?'var(--line)':'var(--mu)'}">${w.aiTip ? esc(w.aiTip) : '点右上「生成一句」，按当前真实天气和角色性格说一句（仅点击时调用 API）。'}</div></div>`;
}
window.renderWeather = function() {
  const v = $('v-weather'); if (!v) return;
  v.innerHTML = `<div class="hdr"><button class="bk hdr-l" type="button" onclick="openApp('home')">‹ 桌面</button><span class="hdr-c">实时天气</span><button class="bk hdr-r" type="button" onclick="${S.weather?.lat!=null?'wxFetchForecast(S.weather.city,S.weather.lat,S.weather.lon,S.weather.admin)':'wxSearchCity()'}">刷新</button></div><div class="scroll"><div class="row"><input class="inp" id="wxCityInp" value="${esc(S.weather?.city || '')}" placeholder="输入城市或省份（如 杭州 / 浙江）" onkeydown="if(event.key==='Enter')wxSearchCity()" /><button class="pill acc" type="button" onclick="wxSearchCity()">查询</button></div>${wxRenderBody()}</div>`;
};

/* ---------- 4. Douyin / Xiaohongshu / Public Web Share-Link Card ---------- */
function parseShareText(raw) {
  const txt = String(raw || '').trim();
  const urlMatch = txt.match(/https?:\/\/[^\s<>\"'，。；！？）】」]+/i);
  const url = urlMatch ? urlMatch[0] : '';
  const lower = (txt + ' ' + url).toLowerCase();
  let platform = '链接', badgeCls = 'web';
  if (lower.includes('douyin.com') || lower.includes('iesdouyin') || txt.includes('抖音')) { platform = '抖音'; badgeCls = 'dy'; }
  else if (lower.includes('xiaohongshu.com') || lower.includes('xhslink') || txt.includes('小红书')) { platform = '小红书'; badgeCls = 'xhs'; }
  else if (lower.includes('bilibili.com') || lower.includes('b23.tv') || txt.includes('哔哩哔哩') || txt.includes('B站')) { platform = 'B站'; badgeCls = 'bili'; }
  let clean = txt.replace(url, '').replace(/^\d+(\.\d+)?\s*/g, '')
    .replace(/复制打开(抖音|小红书|哔哩哔哩).*?[！!。:：]?\s*/g, '')
    .replace(/打开(抖音|小红书).*$/g, '')
    .replace(/[【】「」]|长按复制此条消息/g, ' ').replace(/\s+/g, ' ').trim();
  if (!clean && url) { try { clean = new URL(url).hostname.replace(/^www\./, ''); } catch { clean = url; } }
  return { platform, badgeCls, url, title: clean.slice(0, 140) };
}
async function fetchPublicWebSummary(url) {
  const r = await fetch('https://r.jina.ai/' + url, { headers: { Accept: 'text/plain' } });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  const txt = await r.text();
  const titleLine = (txt.match(/^Title:\s*(.+)$/m) || [])[1] || '';
  const bodyIdx = txt.indexOf('Markdown Content:');
  const body = (bodyIdx >= 0 ? txt.slice(bodyIdx + 17) : txt).replace(/[#*_`\[\]()>]/g, '').replace(/\s+/g, ' ').trim();
  return { title: titleLine.trim(), snippet: body.slice(0, 180) };
}
function openShareLinkModal() {
  const r = getActiveRoom(); if (!r) return toast('请先添加角色卡');
  let imgs = [];
  openModal(`
    <div class="row spb"><b>分享抖音 / 小红书 / 网页卡</b><button class="pill" type="button" onclick="closeModal()">关</button></div>
    <div style="font-size:11px;color:var(--mu);line-height:1.5">普通公开文章可点「抓摘要」自动读取正文；抖音/小红书因有登录墙，建议粘贴口令并附 1~2 张截图～</div>
    <textarea class="ta" id="slRawInp" style="min-height:72px" placeholder="粘贴分享口令或网址…"></textarea>
    <div class="row spb">
      <span id="slPlatLbl" class="pill soft" style="font-size:10.5px">等待粘贴</span>
      <div class="row" style="gap:5px">
        <button class="pill" style="padding:4px 9px;font-size:10.5px" type="button" id="slFetchBtn">抓摘要</button>
        <button class="pill gold" style="padding:4px 9px;font-size:10.5px" type="button" id="slPickImgBtn">+ 截图 (0/2)</button>
      </div>
    </div>
    <input class="inp" id="slTitleInp" placeholder="提取的标题 / 文案（可改写）" />
    <input class="inp" id="slUrlInp" placeholder="原链接（自动识别）" />
    <div class="row spb" style="font-size:11.5px"><span>发给多模态模型看截图</span><button class="sw sm on" id="slSendImgSw" type="button" onclick="this.classList.toggle('on')"></button></div>
    <div id="slPrevImgs" class="row" style="gap:6px"></div>
    <button class="pill acc" type="button" id="slSendBtn">发送分享卡片到聊天</button>`);
  const syncParse = () => {
    const p = parseShareText($('slRawInp').value);
    if ($('slPlatLbl')) $('slPlatLbl').textContent = '已识别：' + p.platform;
    if ($('slTitleInp') && p.title) $('slTitleInp').value = p.title;
    if ($('slUrlInp') && p.url) $('slUrlInp').value = p.url;
  };
  $('slRawInp').oninput = syncParse;
  $('slFetchBtn').onclick = async () => {
    const p = parseShareText(($('slRawInp').value || '') + ' ' + ($('slUrlInp').value || ''));
    if (!p.url) return toast('先粘贴一个 http(s) 链接');
    if (p.badgeCls === 'dy' || p.badgeCls === 'xhs') return toast(`${p.platform} 有登录墙，建议直接附 1~2 张截图～`);
    $('slFetchBtn').textContent = '抓取中…';
    try {
      const info = await fetchPublicWebSummary(p.url);
      if (info.title) $('slTitleInp').value = info.title + (info.snippet ? ' · ' + info.snippet.slice(0, 90) : '');
      else if (info.snippet) $('slTitleInp').value = info.snippet.slice(0, 120);
      toast('已抓取公开网页摘要');
    } catch { toast('抓取失败（可能受防爬或跨域限制）'); }
    if ($('slFetchBtn')) $('slFetchBtn').textContent = '抓摘要';
  };
  $('slPickImgBtn').onclick = () => pickFiles('img', true, async fs => {
    for (const f of fs.slice(0, 2 - imgs.length)) {
      const u = await compressImageFile(f, 960, 0.84);
      if (u) imgs.push({ mid: await saveMediaDataUrl(u, 'slk'), url: u });
    }
    if ($('slPickImgBtn')) $('slPickImgBtn').textContent = `+ 截图 (${imgs.length}/2)`;
    if ($('slPrevImgs')) $('slPrevImgs').innerHTML = imgs.map(it => `<img src="${it.url}" style="width:52px;height:52px;object-fit:cover;border-radius:8px;border:1.8px solid var(--line)" alt=""/>`).join('');
  });
  $('slSendBtn').onclick = () => {
    const title = $('slTitleInp').value.trim(), url = $('slUrlInp').value.trim();
    if (!title && !url && !imgs.length) return toast('请至少粘贴链接或附上截图');
    const p = parseShareText(($('slRawInp').value || '') + ' ' + url);
    r.msgs.push({ id: uid('m'), role: 'me', kind: 'sharelink', platform: p.platform, badgeCls: p.badgeCls, title: title || url || '分享的内容', url, mediaIds: imgs.map(x => x.mid), sendImg: $('slSendImgSw').classList.contains('on'), ts: Date.now() });
    saveState(); closeModal(); renderChatMessages(); sfx('msg');
    if (S.api.base && S.api.key && S.api.model) triggerAIReply(false);
  };
}
function openShareCardImg(mid, idx, ev) {
  if (ev) ev.stopPropagation();
  const m = getActiveRoom()?.msgs.find(x => x.id === mid);
  const imgId = m?.mediaIds?.[idx]; if (!imgId) return;
  idbGet(imgId).then(u => { if (u) openLightbox(u, m.title || '', []); });
}
function copyShareCardUrl(mid, ev) {
  if (ev) ev.stopPropagation();
  const m = getActiveRoom()?.msgs.find(x => x.id === mid);
  if (!m?.url) return toast('没有可复制的链接');
  navigator.clipboard?.writeText(m.url).finally(() => toast('已复制原链'));
}

const _origMsgPreviewText = msgPreviewText;
window.msgPreviewText = function(m) {
  if (m && m.kind === 'sharelink') return `[${m.platform || '分享'}] ${m.title || m.url || ''}`;
  return _origMsgPreviewText(m);
};
const _origRenderChatRoom = renderChatRoom;
window.renderChatRoom = function() {
  _origRenderChatRoom();
  const grid = document.querySelector('#wxPlusDrawer .plus-grid');
  if (!grid || grid.dataset.p1 === '1') return;
  grid.dataset.p1 = '1';
  const addTile = (key, label, bg, fg, onclick) => {
    grid.insertAdjacentHTML('beforeend', `<button class="pi" type="button" onclick="${onclick}"><b style="background:${bg};color:${fg}"><svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${PLUS_ICO[key]}</svg></b><span>${label}</span></button>`);
  };
  addTile('link',    '链接卡', '#f0e6fa', '#6c5296', '_wxDrawer=null;openShareLinkModal()');
  addTile('weather', '天气',   '#e2f0fa', '#3d729c', "_wxDrawer=null;openApp('weather')");
};
const _origRenderChatMessages = renderChatMessages;
window.renderChatMessages = function() {
  _origRenderChatMessages();
  const b = $('chBody'), r = getActiveRoom(); if (!b || !r) return;
  r.msgs.forEach(m => {
    if (m.kind !== 'sharelink') return;
    const holder = b.querySelector(`[data-mid="${m.id}"]`); if (!holder) return;
    let host = '';
    if (m.url) { try { host = new URL(m.url).hostname.replace(/^www\./, ''); } catch { host = m.url; } }
    const imgsHtml = (m.mediaIds && m.mediaIds.length)
      ? `<div class="sh-imgs ${m.mediaIds.length > 1 ? 'two' : ''}">${m.mediaIds.map((mid, i) => `<img id="shimg_${m.id}_${i}" onclick="openShareCardImg('${m.id}',${i},event)" alt=""/>`).join('')}</div>`
      : '';
    const card = document.createElement('div'); card.className = 'sh-card'; card.dataset.mid = m.id;
    card.innerHTML = `<div class="sh-hd"><span class="sh-bdg ${esc(m.badgeCls||'web')}">${esc(m.platform||'链接')}</span><span style="color:var(--mu);font-weight:600">${m.mediaIds?.length?'含截图 · ':''}分享卡</span></div><div class="sh-tx">${esc(m.title || '')}</div>${imgsHtml}${host ? `<div class="sh-url">${esc(host)}</div>` : ''}<div class="sh-ft">${m.url ? `<a href="${esc(m.url)}" target="_blank" rel="noopener" onclick="event.stopPropagation()">打开原链 ↗</a><button type="button" onclick="copyShareCardUrl('${m.id}',event)">复制链接</button>` : `<span style="color:var(--mu);font-size:10px">仅文案 / 截图</span>`}</div>`;
    let lp = null;
    card.oncontextmenu = e => { e.preventDefault(); openMsgCtx(m.id, card); };
    card.ontouchstart = e => { if (e.target.closest('a,button,img')) return; lp = setTimeout(() => { lp = null; openMsgCtx(m.id, card); }, 360); };
    card.ontouchmove = card.ontouchend = card.ontouchcancel = () => { if (lp) { clearTimeout(lp); lp = null; } };
    holder.replaceWith(card);
    if (m.mediaIds) m.mediaIds.forEach((mid, i) => idbGet(mid).then(u => { const el = $('shimg_' + m.id + '_' + i); if (el && u) el.src = u; }));
  });
};
window.triggerAIReply = async function(manual) {
  const r = getActiveRoom(); if (!r) return;
  const maxCtx = Number(S.api.maxCtx) || 24;
  const slice = r.msgs.slice(-maxCtx).filter(m => m.kind !== 'recalled');
  const lastShareIdx = (() => {
    for (let i = slice.length - 1; i >= 0; i--) {
      if (slice[i].role === 'me' && slice[i].kind === 'sharelink' && slice[i].sendImg !== false && slice[i].mediaIds?.length) return i;
    }
    return -1;
  })();
  let usedVision = false; const hist = [];
  for (let i = 0; i < slice.length; i++) {
    const m = slice[i];
    if (m.kind === 'sharelink') {
      const txt = `【分享的${m.platform || '链接'}内容】\n文案/标题：${m.title || '（无）'}${m.url ? '\n原链接：' + m.url : ''}`;
      if (i === lastShareIdx) {
        const parts = [{ type: 'text', text: txt + '\n（下面附了截图，请结合画面和文案自然聊一聊）' }];
        for (const mid of m.mediaIds.slice(0, 2)) {
          const u = await idbGet(mid);
          if (u) parts.push({ type: 'image_url', image_url: { url: u } });
        }
        if (parts.length > 1) { usedVision = true; hist.push({ role: 'user', content: parts }); continue; }
      }
      hist.push({ role: m.role === 'me' ? 'user' : 'assistant', content: txt });
    } else hist.push({ role: m.role === 'me' ? 'user' : 'assistant', content: m.kind === 'voice' ? m.text : msgPreviewText(m) });
  }
  const lastUserItem = [...hist].reverse().find(m => m.role === 'user');
  const lastUserText = Array.isArray(lastUserItem?.content) ? (lastUserItem.content[0]?.text || '') : (lastUserItem?.content || '');
  const messages = [{ role: 'system', content: buildSystemPrompt(r, 'online', lastUserText) }, ...hist];
  if (!messages.some(m => m.role === 'user') || manual) messages.push({ role: 'user', content: '（请自然地继续刚才的话题）' });

  clearInterval(_aiThink.tm);
  _aiThink = { on: true, roomId: r.id, t0: Date.now(), text: '', thinkLen: 0, tm: 0 };
  _aiThink.tm = setInterval(() => { const el = $('aiThinkTxt'); if (el && _aiThink.on && !_aiThink.text) el.textContent = `正在思考… ${Math.floor((Date.now() - _aiThink.t0) / 1000)}s`; }, 500);
  renderChatMessages();
  try {
    let raw;
    try {
      raw = await callLLM(messages, { onDelta: out => { _aiThink.text = out; const el = $('aiThinkTxt'); if (el) el.textContent = out.replace(/\|\|\|/g, ' · ').slice(-120); const cb = $('chBody'); if (cb) cb.scrollTop = cb.scrollHeight; } });
    } catch (firstErr) {
      if (usedVision && /400|422|image|vision|multimodal|content/i.test(firstErr.message)) {
        toast('当前模型不支持看图，已按文案回复');
        const textOnly = messages.map(msg => Array.isArray(msg.content) ? { role: msg.role, content: msg.content.filter(p => p.type === 'text').map(p => p.text).join('\n') } : msg);
        raw = await callLLM(textOnly, { onDelta: out => { _aiThink.text = out; const el = $('aiThinkTxt'); if (el) el.textContent = out.replace(/\|\|\|/g, ' · ').slice(-120); const cb = $('chBody'); if (cb) cb.scrollTop = cb.scrollHeight; } });
      } else throw firstErr;
    }
    clearInterval(_aiThink.tm); _aiThink.on = false;
    await deliverAIBurst(r, raw);
  } catch (e) {
    clearInterval(_aiThink.tm); _aiThink.on = false; renderChatMessages();
    openModal(`<b style="color:#a82e4a">请求失败</b><pre style="white-space:pre-wrap;word-break:break-all;font-size:11px;background:var(--bar);padding:9px;border-radius:9px;max-height:220px;overflow:auto">${esc(e.message)}</pre><button class="pill" type="button" onclick="closeModal()">关闭</button>`);
  }
};

/* Global openApp guard so NO ghost click bleeds into newly opened apps */
const _p1OrigOpenApp = openApp;
window.openApp = function(id) {
  p1ArmGhostGuard(320);
  _p1OrigOpenApp(id);
};

const _origOnAppOpened = onAppOpened;
window.onAppOpened = function(id) {
  if (id === 'weather') return renderWeather();
  _origOnAppOpened(id);
};
const _origGetAppPreviewLines = getAppPreviewLines;
window.getAppPreviewLines = function(id) {
  if (id === 'weather') {
    const c = S.weather?.data?.current;
    return c ? [`${S.weather.city} ${Math.round(c.temperature_2m)}°C`, wmoMeta(c.weather_code, c.is_day).label] : ['点击查询城市天气'];
  }
  return _origGetAppPreviewLines(id);
};

p1SyncHomePages(false);
if (curApp === 'home') renderHome();
