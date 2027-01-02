/* =========================================================
   小白机 2.0 · media.js (v3 · Clean UI + Unified Guide)
   ========================================================= */
'use strict';

(function injectMediaStyles() {
  if ($('mediaCss')) return;
  const st = document.createElement('style');
  st.id = 'mediaCss';
  st.textContent = `
    .rd-ov{flex:1;min-height:0;display:flex;flex-direction:column;position:relative;overflow:hidden;font-family:var(--serif)}
    .rd-ov[data-pp="ivory"]{background:#faf6ee;color:#332b24}
    .rd-ov[data-pp="mist"]{background:#eef2f5;color:#2b3640}
    .rd-ov[data-pp="white"]{background:#fff;color:#262626}
    .rd-ov[data-pp="night"]{background:#1c1f26;color:#d6dce6}
    .rd-top{flex-shrink:0;padding:8px 11px;display:flex;align-items:center;justify-content:space-between;gap:6px;font-family:var(--sans);border-bottom:1px solid rgba(90,76,90,.14);background:rgba(255,255,255,.55)}
    .rd-ov[data-pp="night"] .rd-top{background:rgba(26,28,36,.72);border-bottom-color:rgba(255,255,255,.1)}
    .rd-scroll{flex:1;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:18px 20px 36px}
    .rd-ch-tit{font-size:19px;font-weight:700;text-align:center;margin:2px 0 18px;line-height:1.4}
    .rd-p{margin:0 0 var(--rgp,13px);font-size:var(--rsz,15.5px);line-height:var(--rlh,1.95);text-align:justify;padding:3px 6px;border-radius:8px;cursor:pointer;transition:background .15s}
    .rd-ov.ind .rd-p{text-indent:2em}
    .rd-p:active,.rd-p.sel{background:rgba(224,109,146,.14)}
    .rd-p.bm{box-shadow:inset 3px 0 0 #e06d92}
    .rd-note{margin:-6px 8px 12px;padding:7px 10px;border-radius:9px;font-family:var(--sans);font-size:11.5px;line-height:1.55;background:rgba(242,190,92,.18);border-left:2.5px solid #d49a3a}
    .rd-ov[data-pp="night"] .rd-note{background:rgba(242,190,92,.12);color:#e6d8bc}
    .rd-note b{color:var(--acc-dk);margin-right:4px}
    .rd-ov[data-pp="night"] .rd-note b{color:#f0b2c4}
    .rd-foot{flex-shrink:0;padding:8px 12px;display:flex;align-items:center;justify-content:space-between;gap:8px;font-family:var(--sans);border-top:1px solid rgba(90,76,90,.14);background:rgba(255,255,255,.65)}
    .rd-ov[data-pp="night"] .rd-foot{background:rgba(26,28,36,.8);border-top-color:rgba(255,255,255,.1)}
    .rd-bk-card{padding:12px;display:flex;align-items:center;gap:11px;cursor:pointer}
    .rd-spine{width:46px;height:62px;border-radius:6px 9px 9px 6px;border:2px solid var(--line);box-shadow:2px 3px 0 var(--sh);display:flex;align-items:center;justify-content:center;color:#fff;font-family:var(--serif);font-size:18px;font-weight:700;flex-shrink:0}
    .cn-stage{position:relative;width:100%;aspect-ratio:16/9;border-radius:14px;overflow:hidden;border:2.2px solid var(--line);box-shadow:3px 4px 0 var(--sh);background:#1b1a24;display:flex;align-items:center;justify-content:center;color:rgba(255,255,255,.78)}
    .cn-stage video,.cn-stage iframe{width:100%;height:100%;border:0;display:block;background:#000}
    .cn-danmu{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:8}
    .cn-dm-it{position:absolute;left:100%;white-space:nowrap;font-size:12.5px;font-weight:700;color:#fff;padding:2px 9px;border-radius:99px;background:rgba(48,34,46,.62);text-shadow:0 1px 3px rgba(0,0,0,.6);animation:dmFly 7.5s linear forwards}
    @keyframes dmFly{from{transform:translateX(0)}to{transform:translateX(-165vw)}}
    .cn-sub{min-height:24px;text-align:center;font-size:12.5px;font-weight:600;padding:4px 10px;border-radius:9px;background:var(--bar);border:1.5px dashed var(--sh);color:var(--line)}
    .cn-log-it{padding:9px 11px;display:flex;flex-direction:column;gap:5px;font-size:12px;line-height:1.5}
    .cn-log-it img{width:100%;max-height:120px;object-fit:cover;border-radius:8px;border:1.5px solid var(--line)}
    .cn-float{position:absolute;right:12px;top:64px;width:176px;border-radius:12px;overflow:hidden;background:#1b1a24;border:2px solid #fff;box-shadow:0 10px 26px rgba(32,20,32,.38);z-index:46;display:none;flex-direction:column;touch-action:none}
    .cn-float.on{display:flex}
    .cn-f-bar{padding:3px 7px;background:rgba(40,30,40,.92);color:#fff;font-size:9.5px;font-weight:700;display:flex;align-items:center;justify-content:space-between;cursor:move}
    .cn-f-bar button{color:#fff;font-size:11px;font-weight:800;padding:0 3px}
    .cn-f-slot{width:100%;aspect-ratio:16/9;background:#000}
    .cn-f-slot video{width:100%;height:100%;display:block;object-fit:contain}
  `;
  document.head.appendChild(st);
})();

ICON_SVG.reader = '<path d="M3.5 5.5A2.5 2.5 0 0 1 6 3h5.5v18H6a2.5 2.5 0 0 1-2.5-2.5z"/><path d="M20.5 5.5A2.5 2.5 0 0 0 18 3h-6.5v18H18a2.5 2.5 0 0 0 2.5-2.5z"/><path d="M15 8h2.5M15 12h2.5"/>';
ICON_SVG.cinema = '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M10 9.2l5 2.8-5 2.8z"/>';

if (!APP_CATALOG.some(a => a.id === 'reader')) APP_CATALOG.push({ id:'reader', n:'真书房', cat:'core', core:true, bg:'#f4e8f6', fg:'#6c5296', ver:'2.0', size:'内置', rate:'5.0', sub:'TXT / EPUB · 共读批注' });
if (!APP_CATALOG.some(a => a.id === 'cinema')) APP_CATALOG.push({ id:'cinema', n:'放映室', cat:'core', core:true, bg:'#e4edf8', fg:'#3d6f9c', ver:'2.0', size:'内置', rate:'5.0', sub:'本地视频 / B站 · 陪看' });

if (!S.reader || typeof S.reader !== 'object') S.reader = { books:[], openId:null, paper:'ivory', sz:15.5, lh:1.95, gp:13, indent:true };
if (!S.cinema || typeof S.cinema !== 'object') S.cinema = { mode:'local', bvid:'', remoteUrl:'', logs:[] };
if (!S.appPerms || typeof S.appPerms !== 'object') S.appPerms = { music:{ bgPlay:true, floatWin:true }, cinema:{ bgPlay:false, floatWin:false } };
if (!S.appPerms.music)  S.appPerms.music  = { bgPlay:true, floatWin:true };
if (!S.appPerms.cinema) S.appPerms.cinema = { bgPlay:false, floatWin:false };

['reader', 'cinema'].forEach(id => {
  if (!$('v-' + id) && $('appStage')) { const s = document.createElement('section'); s.className = 'view'; s.id = 'v-' + id; $('appStage').insertBefore(s, $('homeZone') || null); }
});

function ensureCnFloatEl() {
  let fw = $('cnFloatBox'); if (fw) return fw;
  fw = document.createElement('div'); fw.id = 'cnFloatBox'; fw.className = 'cn-float';
  fw.innerHTML = `<div class="cn-f-bar" id="cnFBar"><span>小窗</span><div class="row" style="gap:4px"><button type="button" onclick="openApp('cinema')">放大</button><button type="button" onclick="cnStopAndCloseFloat()">×</button></div></div><div class="cn-f-slot" id="cnFloatSlot"></div>`;
  $('shell').appendChild(fw);
  let sx = 0, sy = 0, ox = 0, oy = 0, drag = false; const bar = $('cnFBar');
  bar.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; drag = true; const r = fw.getBoundingClientRect(), pr = $('shell').getBoundingClientRect(); sx = e.clientX; sy = e.clientY; ox = r.left - pr.left; oy = r.top - pr.top; bar.setPointerCapture(e.pointerId); });
  bar.addEventListener('pointermove', e => { if (!drag) return; const pr = $('shell').getBoundingClientRect(); fw.style.right = 'auto'; fw.style.left = Math.max(6, Math.min(pr.width - fw.offsetWidth - 6, ox + (e.clientX - sx))) + 'px'; fw.style.top = Math.max(36, Math.min(pr.height - fw.offsetHeight - 40, oy + (e.clientY - sy))) + 'px'; });
  bar.addEventListener('pointerup', () => { drag = false; });
  return fw;
}
function cnStopAndCloseFloat() {
  const vid = $('cnVideo') || $('cnFloatSlot')?.querySelector('video'); if (vid) { try { vid.pause(); } catch {} }
  const fw = $('cnFloatBox'); if (fw) fw.classList.remove('on');
}
function mdPickFile(accept, cb) {
  let inp = $('mdDynPick');
  if (!inp) { inp = document.createElement('input'); inp.type = 'file'; inp.id = 'mdDynPick'; inp.className = 'sr-file'; document.body.appendChild(inp); }
  inp.accept = accept; inp.value = ''; inp.onchange = () => { const f = inp.files && inp.files[0]; if (f) cb(f); inp.value = ''; }; inp.click();
}

/* ---------- 真书房 ---------- */
let _rdBookCache = {}, _rdShowAa = false;
function rdDecodeText(buf) { try { return new TextDecoder('utf-8', { fatal:true }).decode(buf); } catch { try { return new TextDecoder('gb18030').decode(buf); } catch { return new TextDecoder('utf-8').decode(buf); } } }
function rdSplitTxtChapters(text, fallbackTitle) {
  const clean = String(text || '').replace(/\r\n?/g, '\n').trim(); if (!clean) return [{ title: fallbackTitle || '正文', paras: ['（空）'] }];
  const lines = clean.split('\n'), chRe = /^(第[0-9一二三四五六七八九十百千万零〇两]+[章节回卷部篇][^\n]{0,36}|Chapter\s+\d+[^\n]{0,40}|序[章言幕]?|尾声|番外[^\n]{0,20})$/i;
  const chapters = []; let curTitle = '', curParas = [];
  const flush = () => { const ps = curParas.map(s => s.trim()).filter(Boolean); if (ps.length) chapters.push({ title: curTitle || `第 ${chapters.length + 1} 节`, paras: ps }); curParas = []; };
  for (const raw of lines) {
    const ln = raw.trim(); if (!ln) continue;
    if (ln.length <= 42 && chRe.test(ln)) { if (curParas.length) flush(); curTitle = ln; }
    else { curParas.push(ln); if (!curTitle && curParas.length >= 65) flush(); }
  }
  flush(); return chapters.length ? chapters : [{ title: fallbackTitle || '正文', paras: [clean] }];
}
async function rdUnzipMap(buf) {
  const dv = new DataView(buf), bytes = new Uint8Array(buf); let eocd = -1;
  for (let i = Math.max(0, bytes.length - 65558); i <= bytes.length - 22; i++) if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  if (eocd < 0) throw new Error('EPUB 格式无效');
  const cdCount = dv.getUint16(eocd + 10, true); let pos = dv.getUint32(eocd + 16, true);
  const dec = new TextDecoder('utf-8'), entries = {};
  for (let i = 0; i < cdCount && pos + 46 <= bytes.length; i++) {
    if (dv.getUint32(pos, true) !== 0x02014b50) break;
    const method = dv.getUint16(pos + 10, true), compSize = dv.getUint32(pos + 20, true);
    const fnLen = dv.getUint16(pos + 28, true), exLen = dv.getUint16(pos + 30, true), cmLen = dv.getUint16(pos + 32, true);
    const locOff = dv.getUint32(pos + 42, true), name = dec.decode(bytes.subarray(pos + 46, pos + 46 + fnLen));
    pos += 46 + fnLen + exLen + cmLen; if (name.endsWith('/') || locOff + 30 > bytes.length) continue;
    const lfnLen = dv.getUint16(locOff + 26, true), lexLen = dv.getUint16(locOff + 28, true);
    entries[name] = { method, raw: bytes.subarray(locOff + 30 + lfnLen + lexLen, locOff + 30 + lfnLen + lexLen + compSize) };
  }
  const readText = async name => {
    const e = entries[name]; if (!e) return '';
    if (e.method === 0) return dec.decode(e.raw);
    if (e.method === 8) { if (typeof DecompressionStream === 'undefined') throw new Error('请转 TXT 导入'); return dec.decode(await new Response(new Blob([e.raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()); }
    throw new Error('不支持的压缩格式');
  };
  return { readText };
}
function rdResolvePath(baseDir, rel) { const parts = (baseDir ? baseDir + '/' + rel : rel).split('/'), out = []; for (const p of parts) { if (!p || p === '.') continue; if (p === '..') out.pop(); else out.push(p); } return out.join('/'); }
async function rdParseEpub(buf, fallbackTitle) {
  const zip = await rdUnzipMap(buf), dp = new DOMParser();
  const opfPath = dp.parseFromString(await zip.readText('META-INF/container.xml'), 'application/xml').querySelector('rootfile')?.getAttribute('full-path');
  if (!opfPath) throw new Error('缺少 OPF');
  const opfDir = opfPath.includes('/') ? opfPath.slice(0, opfPath.lastIndexOf('/')) : '';
  const opfDoc = dp.parseFromString(await zip.readText(opfPath), 'application/xml');
  const bookTitle = opfDoc.querySelector('title')?.textContent?.trim() || fallbackTitle, manifest = {};
  opfDoc.querySelectorAll('manifest > item').forEach(it => { manifest[it.getAttribute('id')] = it.getAttribute('href'); });
  const spineIds = [...opfDoc.querySelectorAll('spine > itemref')].map(ir => ir.getAttribute('idref')), chapters = [];
  for (const id of spineIds) {
    const href = manifest[id]; if (!href) continue;
    const html = await zip.readText(rdResolvePath(opfDir, decodeURIComponent(href.split('#')[0]))); if (!html) continue;
    const doc = dp.parseFromString(html, 'text/html'); doc.querySelectorAll('script,style').forEach(n => n.remove());
    const tit = doc.querySelector('h1,h2,h3,title')?.textContent?.trim() || `第 ${chapters.length + 1} 章`;
    let paras = [...doc.querySelectorAll('p,div')].filter(el => el.children.length === 0 || el.tagName === 'P').map(el => el.textContent.replace(/\s+/g, ' ').trim()).filter(s => s.length >= 2);
    if (!paras.length) { const txt = (doc.body?.textContent || '').trim(); if (txt) paras = txt.split(/\n+/).map(s => s.trim()).filter(Boolean); }
    if (paras.length) chapters.push({ title: tit.slice(0, 40), paras });
  }
  if (!chapters.length) throw new Error('未解析出正文');
  return { title: bookTitle, chapters };
}
function rdImportBook() {
  mdPickFile('.txt,.epub,text/plain,application/epub+zip', async f => {
    try {
      const buf = await f.arrayBuffer(), baseName = f.name.replace(/\.(txt|epub)$/i, '');
      let title = baseName, chapters = [];
      if (/\.epub$/i.test(f.name)) { const res = await rdParseEpub(buf, baseName); title = res.title; chapters = res.chapters; }
      else chapters = rdSplitTxtChapters(rdDecodeText(buf), baseName);
      const id = uid('bkf'); await idbPut('book_' + id, chapters); _rdBookCache[id] = chapters;
      const grads = ['linear-gradient(155deg,#b59cc4,#7b6594)','linear-gradient(155deg,#8fb0cf,#5d7c9e)','linear-gradient(155deg,#e4a4ba,#b86f8c)','linear-gradient(155deg,#8fbcab,#5c8a79)'];
      S.reader.books.unshift({ id, title, chapCount:chapters.length, curChap:0, scrollTop:0, bg:grads[S.reader.books.length%grads.length], notes:{}, bookmarks:[], ts:Date.now() });
      saveState(); sfx('win'); renderReader(); toast(`已收入《${title}》`);
    } catch (e) { toast(e.message || '导入失败'); }
  });
}
function rdPasteSnippet() {
  openModal(`<div class="row spb"><b>粘贴正文</b><button class="pill" type="button" onclick="closeModal()">关</button></div><input class="inp" id="rdPtTit" placeholder="标题" /><textarea class="ta" id="rdPtTxt" style="min-height:150px" placeholder="正文…"></textarea><button class="pill acc" type="button" id="rdPtGo">保存</button>`);
  $('rdPtGo').onclick = async () => {
    const tit = $('rdPtTit').value.trim() || '未命名', txt = $('rdPtTxt').value.trim(); if (!txt) return;
    const chapters = rdSplitTxtChapters(txt, tit), id = uid('bkf');
    await idbPut('book_' + id, chapters); _rdBookCache[id] = chapters;
    S.reader.books.unshift({ id, title:tit, chapCount:chapters.length, curChap:0, scrollTop:0, bg:'linear-gradient(155deg,#8fb0cf,#5d7c9e)', notes:{}, bookmarks:[], ts:Date.now() });
    S.reader.openId = id; saveState(); closeModal(); renderReader();
  };
}
async function rdGetChapters(bookId) { if (_rdBookCache[bookId]) return _rdBookCache[bookId]; const chs = await idbGet('book_' + bookId); if (chs) _rdBookCache[bookId] = chs; return chs || []; }
function rdOpenBook(id) { S.reader.openId = id; _rdShowAa = false; saveState(); renderReader(); }
function rdCloseBook() { S.reader.openId = null; _rdShowAa = false; saveState(); renderReader(); }
function rdDeleteBook(id) {
  const b = S.reader.books.find(x => x.id === id); if (!b || !confirm(`移出《${b.title}》？`)) return;
  idbDel('book_' + id); delete _rdBookCache[id]; S.reader.books = S.reader.books.filter(x => x.id !== id);
  if (S.reader.openId === id) S.reader.openId = null; saveState(); renderReader();
}
function rdTapPara(bookId, ci, pi) {
  const b = S.reader.books.find(x => x.id === bookId), ch = (_rdBookCache[bookId] || [])[ci]; if (!b || !ch) return;
  const text = ch.paras[pi] || '', key = `${ci}:${pi}`, isBm = (b.bookmarks || []).includes(key), oldNote = b.notes && b.notes[key];
  openSheet(`<div class="row spb"><b>第 ${ci+1} 章</b><button class="pill" type="button" onclick="closeSheet()">关</button></div><div style="font-family:var(--serif);font-size:13px;line-height:1.6;padding:9px 11px;border-radius:10px;background:var(--bar);border-left:3px solid var(--acc);max-height:110px;overflow-y:auto">${esc(text)}</div><input class="inp" id="rdRemarkInp" placeholder="想法…" /><div class="row spb" style="gap:6px"><button class="pill ${isBm?'gold':''}" type="button" onclick="rdToggleBm('${bookId}','${key}')">${isBm?'★':'☆'} 书签</button><button class="pill soft" type="button" onclick="rdSaveMyNote('${bookId}','${key}')">批注</button><button class="pill acc" style="flex:1" type="button" id="rdAskBtn">和 TA 聊</button></div>${oldNote?`<div style="font-size:11.5px;padding:7px 9px;border-radius:8px;background:var(--gold-soft)"><b>${esc(oldNote.who)}：</b>${esc(oldNote.text)}</div>`:''}`);
  $('rdAskBtn').onclick = () => rdDiscussPara(bookId, ci, pi, text, $('rdRemarkInp').value.trim());
}
function rdToggleBm(bookId, key) { const b = S.reader.books.find(x => x.id === bookId); if (!b) return; if (!Array.isArray(b.bookmarks)) b.bookmarks = []; const i = b.bookmarks.indexOf(key); if (i >= 0) b.bookmarks.splice(i, 1); else b.bookmarks.push(key); saveState(); closeSheet(); renderReader(); }
function rdSaveMyNote(bookId, key) { const t = $('rdRemarkInp')?.value.trim(); if (!t) return; const b = S.reader.books.find(x => x.id === bookId); if (!b) return; if (!b.notes) b.notes = {}; b.notes[key] = { who:S.profile.name||'我', text:t, ts:Date.now() }; saveState(); closeSheet(); renderReader(); }
async function rdDiscussPara(bookId, ci, pi, paraText, remark) {
  if (!S.api.base || !S.api.key || !S.api.model) return toast('请先配置 API');
  const b = S.reader.books.find(x => x.id === bookId); if (!b) return;
  const r = getActiveRoom(), who = r ? r.name : 'TA';
  const sys = r ? buildSystemPrompt(r, 'online', remark || paraText.slice(0, 60)) : '请自然陪用户共读这一段文字。';
  closeSheet(); toast('发送中…');
  try {
    const out = await callLLM([{ role:'system', content:sys }, { role:'user', content:`我正在看《${b.title}》，刚好看到这段：\n「${paraText.slice(0, 420)}」${remark ? `\n我的想法：${remark}` : ''}\n请自然简短地陪我聊聊这一段（80字以内，不要带格式标记）。` }], { timeoutMs: 40000 });
    if (!b.notes) b.notes = {}; b.notes[`${ci}:${pi}`] = { who, text: out.replace(/\|\|\|/g, ' ').trim(), ts: Date.now() };
    saveState(); sfx('msg'); renderReader();
  } catch (e) { toast('失败：' + e.message.slice(0, 26)); }
}
function rdOpenToc(bookId) {
  const b = S.reader.books.find(x => x.id === bookId), chs = _rdBookCache[bookId] || []; if (!b || !chs.length) return;
  openSheet(`<div class="row spb"><b>目录</b><button class="pill" type="button" onclick="closeSheet()">关</button></div><div style="max-height:54vh;overflow-y:auto;display:flex;flex-direction:column;gap:4px">${chs.map((c,i)=>`<button class="pbox row spb" style="padding:9px 11px;text-align:left;${i===b.curChap?'background:var(--acc-soft)':''}" type="button" onclick="S.reader.books.find(x=>x.id==='${bookId}').curChap=${i};S.reader.books.find(x=>x.id==='${bookId}').scrollTop=0;saveState();closeSheet();renderReader()"><span style="font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(c.title)}</span><span style="font-family:var(--mono);font-size:10px;color:var(--mu)">${c.paras.length}</span></button>`).join('')}</div>`);
}
window.renderReader = async function() {
  const v = $('v-reader'); if (!v) return;
  const openBook = S.reader.openId ? S.reader.books.find(x => x.id === S.reader.openId) : null;
  if (!openBook) {
    v.innerHTML = `<div class="hdr"><button class="bk hdr-l" type="button" onclick="openApp('home')">‹ 桌面</button><span class="hdr-c">真书房</span><button class="bk hdr-r" type="button" onclick="rdImportBook()">+ 导书</button></div><div class="scroll"><div class="row spb"><button class="pill acc" style="flex:1" type="button" onclick="rdImportBook()">TXT / EPUB</button><button class="pill gold" style="flex:1" type="button" onclick="rdPasteSnippet()">粘贴</button></div>${S.reader.books.length?S.reader.books.map(b=>`<div class="pbox rd-bk-card" onclick="rdOpenBook('${b.id}')"><div class="rd-spine" style="background:${b.bg}">${esc((b.title||'书').slice(0,1))}</div><div style="flex:1;min-width:0"><b style="display:block;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">《${esc(b.title)}》</b><small style="color:var(--mu);font-size:11px">${(b.curChap||0)+1} / ${b.chapCount} 章</small></div><button class="pill dg" style="padding:3px 8px;font-size:10px" type="button" onclick="event.stopPropagation();rdDeleteBook('${b.id}')">删</button></div>`).join(''):'<div class="pbox" style="padding:26px;text-align:center;color:var(--mu);font-size:12px">书架为空</div>'}</div>`;
    return;
  }
  const chs = await rdGetChapters(openBook.id), ci = Math.max(0, Math.min(chs.length - 1, openBook.curChap || 0));
  openBook.curChap = ci; const ch = chs[ci] || { title:'正文', paras:[] };
  v.innerHTML = `<div class="rd-ov ${S.reader.indent?'ind':''}" data-pp="${S.reader.paper||'ivory'}" style="--rsz:${S.reader.sz||15.5}px;--rlh:${S.reader.lh||1.95};--rgp:${S.reader.gp||13}px"><div class="rd-top"><button class="pill" style="padding:3px 9px;font-size:10.5px" type="button" onclick="rdCloseBook()">‹ 书架</button><span style="font-size:12px;font-weight:700;flex:1;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(openBook.title)}</span><div class="row" style="gap:4px"><button class="pill" style="padding:3px 8px;font-size:10.5px" type="button" onclick="rdOpenToc('${openBook.id}')">目录</button><button class="pill soft" style="padding:3px 8px;font-size:10.5px" type="button" onclick="_rdShowAa=!_rdShowAa;renderReader()">Aa</button></div></div>${_rdShowAa?`<div style="padding:9px 12px;background:var(--bar);border-bottom:1px solid var(--sh);display:flex;flex-direction:column;gap:7px;font-family:var(--sans);font-size:11.5px;color:var(--line)"><div class="row spb"><span>字号 ${S.reader.sz}</span><input type="range" min="12" max="21" step="0.5" value="${S.reader.sz||15.5}" oninput="S.reader.sz=+this.value;saveState();renderReader()" style="flex:1"/></div><div class="row spb"><div class="row" style="gap:5px">${[['ivory','米纸'],['mist','雾蓝'],['white','纯白'],['night','夜读']].map(([k,l])=>`<button class="pill ${S.reader.paper===k?'acc':''}" style="padding:2px 8px;font-size:10px" type="button" onclick="S.reader.paper='${k}';saveState();renderReader()">${l}</button>`).join('')}</div><button class="pill ${S.reader.indent?'gold':''}" style="padding:2px 8px;font-size:10px" type="button" onclick="S.reader.indent=!S.reader.indent;saveState();renderReader()">缩进</button></div></div>`:''}<div class="rd-scroll" id="rdScroll"><div class="rd-ch-tit">${esc(ch.title)}</div>${ch.paras.map((p,pi)=>{const key=`${ci}:${pi}`,nt=openBook.notes&&openBook.notes[key],bm=(openBook.bookmarks||[]).includes(key);return `<p class="rd-p ${bm?'bm':''}" onclick="rdTapPara('${openBook.id}',${ci},${pi})">${esc(p)}</p>${nt?`<div class="rd-note"><b>${esc(nt.who)}：</b>${esc(nt.text)}</div>`:''}`;}).join('')}</div><div class="rd-foot"><button class="pill" style="padding:4px 11px;font-size:11px" ${ci<=0?'disabled':''} type="button" onclick="S.reader.books.find(x=>x.id==='${openBook.id}').curChap=${ci-1};S.reader.books.find(x=>x.id==='${openBook.id}').scrollTop=0;saveState();renderReader()">上一章</button><span style="font-family:var(--mono);font-size:10.5px;opacity:.75">${ci+1} / ${chs.length}</span><button class="pill acc" style="padding:4px 11px;font-size:11px" ${ci>=chs.length-1?'disabled':''} type="button" onclick="S.reader.books.find(x=>x.id==='${openBook.id}').curChap=${ci+1};S.reader.books.find(x=>x.id==='${openBook.id}').scrollTop=0;saveState();renderReader()">下一章</button></div></div>`;
  const sc = $('rdScroll'); if (sc) { sc.scrollTop = openBook.scrollTop || 0; let stT = 0; sc.onscroll = () => { clearTimeout(stT); stT = setTimeout(() => { openBook.scrollTop = sc.scrollTop; saveState(); }, 250); }; }
};

/* ---------- 放映室 ---------- */
let _cnLocalUrl = '', _cnLocalName = '', _cnCues = [], _cnCurSub = '';
function cnParseTs(s) { const m = String(s || '').trim().match(/(?:(\d+):)?(\d+):(\d+)[,.](\d+)/); return m ? (Number(m[1]||0)*3600 + Number(m[2])*60 + Number(m[3]) + Number(m[4])/1000) : 0; }
function cnFmtTs(sec) { const n = Math.max(0, Math.floor(sec || 0)); return `${String(Math.floor(n/60)).padStart(2,'0')}:${String(n%60).padStart(2,'0')}`; }
function cnParseSrt(txt) {
  const blocks = String(txt || '').replace(/^WEBVTT[^\n]*\n?/i, '').replace(/\r\n?/g, '\n').split(/\n\n+/), cues = [];
  for (const b of blocks) {
    const lines = b.split('\n').map(l => l.trim()).filter(Boolean), ti = lines.findIndex(l => l.includes('-->')); if (ti < 0) continue;
    const [a, c] = lines[ti].split('-->'), text = lines.slice(ti + 1).join(' ').replace(/<[^>]+>/g, '').trim();
    if (text) cues.push({ start: cnParseTs(a), end: cnParseTs(c), text });
  }
  return cues;
}
function cnExtractBvid(input) { const m = String(input || '').trim().match(/(BV[0-9A-Za-z]{8,14})/); return m ? m[1] : ''; }
function cnPickLocalVideo() { mdPickFile('video/*,.mp4,.webm,.mov,.mkv', f => { if (_cnLocalUrl) URL.revokeObjectURL(_cnLocalUrl); _cnLocalUrl = URL.createObjectURL(f); _cnLocalName = f.name; cnStopAndCloseFloat(); S.cinema.mode = 'local'; saveState(); renderCinema(); }); }
function cnPickSub() { mdPickFile('.srt,.vtt,text/plain', async f => { _cnCues = cnParseSrt(rdDecodeText(await f.arrayBuffer())); toast(`字幕 ${_cnCues.length} 条`); }); }
function cnLoadBili() { const bv = cnExtractBvid($('cnBiliInp')?.value || ''); if (!bv) return toast('请输入 BV 号'); S.cinema.bvid = bv; S.cinema.mode = 'bili'; saveState(); renderCinema(); }
function cnSpawnDanmaku(text) { const layer = $('cnDanmu'); if (!layer) return; const dm = document.createElement('div'); dm.className = 'cn-dm-it'; dm.style.top = (10 + Math.floor(Math.random() * 62)) + '%'; dm.textContent = text; layer.appendChild(dm); setTimeout(() => dm.remove(), 7800); }
function cnCaptureFrame() { const vid = $('cnVideo'); if (!vid || !vid.videoWidth) return null; try { const cv = document.createElement('canvas'), scale = Math.min(1, 640 / vid.videoWidth); cv.width = Math.round(vid.videoWidth * scale); cv.height = Math.round(vid.videoHeight * scale); cv.getContext('2d').drawImage(vid, 0, 0, cv.width, cv.height); return cv.toDataURL('image/jpeg', 0.78); } catch { return null; } }
function cnOpenWatchTalkModal() {
  const vid = $('cnVideo'), frameUrl = S.cinema.mode === 'local' ? cnCaptureFrame() : null, ts = vid ? cnFmtTs(vid.currentTime) : '', sub = _cnCurSub || '';
  let manualImg = frameUrl;
  openModal(`<div class="row spb"><b>陪看弹幕</b><button class="pill" type="button" onclick="closeModal()">关</button></div>${manualImg?`<img id="cnPrevImg" src="${manualImg}" style="width:100%;max-height:140px;object-fit:cover;border-radius:10px;border:1.8px solid var(--line)" alt=""/>`:'<div id="cnNoImg"></div>'}<div class="row spb"><span style="font-size:11px;color:var(--mu)">${ts}</span><button class="pill gold" style="padding:3px 9px;font-size:10px" type="button" id="cnAddShotBtn">${manualImg?'换图':'+ 截图'}</button></div><input class="inp" id="cnSayInp" placeholder="说点什么…" value="${esc(sub)}" /><button class="pill acc" type="button" id="cnSendMomentBtn">发送</button>`);
  $('cnAddShotBtn').onclick = () => pickFiles('img', false, async f => { const u = await compressImageFile(f, 720, 0.8); if (!u) return; manualImg = u; if ($('cnPrevImg')) $('cnPrevImg').src = u; else if ($('cnNoImg')) $('cnNoImg').outerHTML = `<img id="cnPrevImg" src="${u}" style="width:100%;max-height:140px;object-fit:cover;border-radius:10px;border:1.8px solid var(--line)" alt=""/>`; });
  $('cnSendMomentBtn').onclick = async () => {
    if (!S.api.base || !S.api.key || !S.api.model) return toast('请先配置 API');
    const remark = $('cnSayInp').value.trim(), r = getActiveRoom(), who = r ? r.name : 'TA';
    const sys = r ? buildSystemPrompt(r, 'online', remark || sub) : '请简短自然地发一句弹幕。';
    const title = S.cinema.mode === 'bili' ? `B站 ${S.cinema.bvid}` : (_cnLocalName || '影片');
    closeModal(); toast('发送中…');
    const textPrompt = `我们正在一起看「${title}」${ts?'（'+ts+'）':''}。${sub?'\n当前字幕：「'+sub+'」':''}${remark?'\n我说：'+remark:''}\n请用一句简短鲜活的中文回应（45字以内，适合当弹幕）。`;
    const msgs = manualImg ? [{ role:'system', content:sys }, { role:'user', content:[{ type:'text', text:textPrompt }, { type:'image_url', image_url:{ url:manualImg } }] }] : [{ role:'system', content:sys }, { role:'user', content:textPrompt }];
    try {
      let out;
      try { out = await callLLM(msgs, { timeoutMs: 40000 }); }
      catch (e1) { if (manualImg && /400|422|image|vision|multimodal|content/i.test(e1.message)) out = await callLLM([{ role:'system', content:sys }, { role:'user', content:textPrompt }], { timeoutMs: 40000 }); else throw e1; }
      const reply = out.replace(/\|\|\|/g, ' ').trim(), shotMid = manualImg ? await saveMediaDataUrl(manualImg, 'cns') : null;
      S.cinema.logs.unshift({ id:uid('cl'), title, ts, sub, me:remark, who, reply, shotMid, at:Date.now() });
      if (S.cinema.logs.length > 30) S.cinema.logs.length = 30;
      saveState(); sfx('msg'); renderCinema(); setTimeout(() => cnSpawnDanmaku(`${who}：${reply.slice(0, 42)}`), 120);
    } catch (e) { toast('失败：' + e.message.slice(0, 26)); }
  };
}
window.renderCinema = function() {
  const v = $('v-cinema'); if (!v) return;
  const mode = S.cinema.mode || 'local', floatedVid = $('cnFloatSlot')?.querySelector('video'), fw = $('cnFloatBox');
  if (fw) fw.classList.remove('on');
  let stageHtml = '';
  if (mode === 'bili') stageHtml = S.cinema.bvid ? `<iframe id="cnBiliFrame" src="https://player.bilibili.com/player.html?bvid=${encodeURIComponent(S.cinema.bvid)}&page=1&high_quality=1&danmaku=0&autoplay=0" allowfullscreen="true" allow="fullscreen"></iframe>` : `<div style="font-size:12px;opacity:.6">B站播放器</div>`;
  else if (floatedVid && _cnLocalUrl) stageHtml = `<div id="cnVidMount" style="width:100%;height:100%"></div>`;
  else stageHtml = (_cnLocalUrl || S.cinema.remoteUrl) ? `<video id="cnVideo" src="${esc(_cnLocalUrl || S.cinema.remoteUrl)}" controls playsinline crossorigin="anonymous"></video>` : `<div style="font-size:12px;opacity:.6">未载入视频</div>`;
  v.innerHTML = `<div class="hdr"><button class="bk hdr-l" type="button" onclick="openApp('home')">‹ 桌面</button><span class="hdr-c">放映室</span><button class="bk hdr-r" type="button" onclick="openSetSub('appPerms');openApp('set')">权限</button></div><div class="scroll"><div class="seg"><button type="button" class="${mode==='local'?'on':''}" onclick="S.cinema.mode='local';saveState();renderCinema()">本地</button><button type="button" class="${mode==='bili'?'on':''}" onclick="S.cinema.mode='bili';saveState();renderCinema()">B站</button></div><div class="cn-stage">${stageHtml}<div class="cn-danmu" id="cnDanmu"></div></div>${mode==='local'?`${_cnCues.length?`<div class="cn-sub" id="cnSubBox">……</div>`:''}<div class="row spb" style="gap:6px"><button class="pill gold" style="flex:1" type="button" onclick="cnPickLocalVideo()">选视频</button><button class="pill soft" type="button" onclick="cnPickSub()">字幕</button><button class="pill acc" type="button" onclick="cnOpenWatchTalkModal()">陪看</button></div>`:`<div class="row"><input class="inp" id="cnBiliInp" value="${esc(S.cinema.bvid||'')}" placeholder="BV 号或链接" onkeydown="if(event.key==='Enter')cnLoadBili()" /><button class="pill acc" type="button" onclick="cnLoadBili()">加载</button></div><button class="pill gold" type="button" onclick="cnOpenWatchTalkModal()">弹幕</button>`}<div class="pbox" style="padding:11px 12px;display:flex;flex-direction:column;gap:8px"><div class="row spb"><b style="font-size:12.5px">记录 (${S.cinema.logs.length})</b>${S.cinema.logs.length?`<button style="font-size:10.5px;color:var(--mu)" type="button" onclick="if(confirm('清空记录？')){S.cinema.logs=[];saveState();renderCinema();}">清空</button>`:''}</div>${S.cinema.logs.length?S.cinema.logs.map(lg=>`<div class="pbox cn-log-it" style="box-shadow:none;background:var(--bar)"><div class="row spb" style="font-size:10px;color:var(--mu)"><b>${esc(lg.title)} ${lg.ts?'· '+esc(lg.ts):''}</b><button style="color:var(--acc-dk);font-weight:700" type="button" onclick="cnSpawnDanmaku('${esc(lg.who)}：${esc(lg.reply.slice(0,32)).replace(/'/g,'')}')">飘屏</button></div>${lg.shotMid?`<img id="cnshot_${lg.id}" alt=""/>`:''}${lg.me?`<div style="color:var(--mu)">我：${esc(lg.me)}</div>`:''}<div><b style="color:var(--acc-dk)">${esc(lg.who)}：</b>${esc(lg.reply)}</div></div>`).join(''):'<div style="font-size:11.5px;color:var(--mu)">暂无</div>'}</div></div>`;
  if (floatedVid && $('cnVidMount')) $('cnVidMount').appendChild(floatedVid);
  const vid = $('cnVideo');
  if (vid) vid.ontimeupdate = () => { if (!_cnCues.length) return; const t = vid.currentTime, hit = _cnCues.find(c => t >= c.start && t <= c.end); _cnCurSub = hit ? hit.text : ''; if ($('cnSubBox')) $('cnSubBox').textContent = _cnCurSub || '……'; };
  S.cinema.logs.forEach(lg => { if (lg.shotMid) idbGet(lg.shotMid).then(u => { const el = $('cnshot_' + lg.id); if (el && u) el.src = u; }); });
};

/* ---------- 后台与悬浮窗权限 + 统一使用说明 ---------- */
function mdHandleAppLeave(prevApp, nextApp) {
  if (prevApp === nextApp) return;
  if (prevApp === 'cinema' && nextApp !== 'cinema') {
    const p = S.appPerms.cinema, vid = $('cnVideo'), bili = $('cnBiliFrame');
    if (vid && !vid.paused) {
      if (p.floatWin) { const fw = ensureCnFloatEl(); $('cnFloatSlot').appendChild(vid); fw.classList.add('on'); }
      else if (!p.bgPlay) { try { vid.pause(); } catch {} }
    }
    if (bili && !p.bgPlay) bili.src = 'about:blank';
  }
  if (prevApp === 'music' && nextApp !== 'music') {
    if (!S.appPerms.music.bgPlay && typeof _muPlaying !== 'undefined' && _muPlaying) musicToggle();
  }
}
const _mdOrigSyncFV = typeof syncFloatVinyl === 'function' ? syncFloatVinyl : null;
if (_mdOrigSyncFV) window.syncFloatVinyl = function() { _mdOrigSyncFV(); const fv = $('floatVinyl'); if (fv && !S.appPerms.music.floatWin) fv.classList.remove('on'); };
const _mdOrigClearAll = typeof clearAllApps === 'function' ? clearAllApps : null;
if (_mdOrigClearAll) window.clearAllApps = function() { cnStopAndCloseFloat(); if (typeof _muPlaying !== 'undefined' && _muPlaying && !S.appPerms.music.bgPlay) musicToggle(); _mdOrigClearAll(); };
const _mdOrigOpenApp = openApp;
window.openApp = function(id) { mdHandleAppLeave(curApp, id || 'home'); _mdOrigOpenApp(id); if (typeof syncFloatVinyl === 'function') syncFloatVinyl(); };

const _mdOrigRenderSettings = renderSettings;
window.renderSettings = function() {
  if (_setSub === 'appPerms') {
    const v = $('v-set'); if (!v) return; const pm = S.appPerms;
    v.innerHTML = `<div class="hdr"><button class="bk hdr-l" type="button" onclick="openSetSub('main')">‹ 返回</button><span class="hdr-c">应用与悬浮窗</span><span class="hdr-r"></span></div><div class="scroll"><div class="grp-lbl">唱片</div><div class="pbox s-grp"><div class="s-row"><div class="s-main">后台继续播放</div><button class="sw ${pm.music.bgPlay?'on':''}" type="button" onclick="S.appPerms.music.bgPlay=!S.appPerms.music.bgPlay;this.classList.toggle('on',S.appPerms.music.bgPlay);saveState();syncFloatVinyl()"></button></div><div class="s-row"><div class="s-main">悬浮小黑胶</div><button class="sw ${pm.music.floatWin?'on':''}" type="button" onclick="S.appPerms.music.floatWin=!S.appPerms.music.floatWin;this.classList.toggle('on',S.appPerms.music.floatWin);saveState();syncFloatVinyl()"></button></div></div><div class="grp-lbl">放映室</div><div class="pbox s-grp"><div class="s-row"><div class="s-main">后台继续出声</div><button class="sw ${pm.cinema.bgPlay?'on':''}" type="button" onclick="S.appPerms.cinema.bgPlay=!S.appPerms.cinema.bgPlay;this.classList.toggle('on',S.appPerms.cinema.bgPlay);saveState()"></button></div><div class="s-row"><div class="s-main">视频悬浮小窗（本地）</div><button class="sw ${pm.cinema.floatWin?'on':''}" type="button" onclick="S.appPerms.cinema.floatWin=!S.appPerms.cinema.floatWin;this.classList.toggle('on',S.appPerms.cinema.floatWin);if(!S.appPerms.cinema.floatWin)cnStopAndCloseFloat();saveState()"></button></div></div></div>`;
    return;
  }
  if (_setSub === 'guide') {
    const v = $('v-set'); if (!v) return;
    v.innerHTML = `<div class="hdr"><button class="bk hdr-l" type="button" onclick="openSetSub('main')">‹ 返回</button><span class="hdr-c">使用说明</span><span class="hdr-r"></span></div><div class="scroll"><div class="pbox" style="padding:14px;font-size:12.5px;line-height:1.85">
      <div>• <b>锁屏</b>：底部上滑输密码（默认 <code>0101</code>），右上切深/浅字。</div>
      <div>• <b>桌面整理</b>：长按任意图标进入抖动，可直接拖到别的位置；拖到屏幕最左/最右边缘停半秒自动翻页（拖出末页自动新建）。轻点图标可改名、换图或指定页码。</div>
      <div>• <b>多任务后台</b>：按住最底部横杠上滑打开层叠卡片，上滑关闭单个应用。</div>
      <div>• <b>实时天气</b>：支持直接搜城市或省份（省会优先），可开启自动同步首页窗景。</div>
      <div>• <b>微信链接卡</b>：在「+」面板里打开「链接卡」。普通公开文章可点「抓摘要」；抖音/小红书因登录墙限制，建议贴口令并附 1～2 张截图让多模态模型看图聊。</div>
      <div>• <b>生活软件</b>：淘宝/美团/小红书/微博内置完整本地内容与评论区，点「上新 / 荐店 / 刷一屏」才会调 1 次 API 生成新内容。</div>
      <div>• <b>日记</b>：默认 1 本「我的日记」，点「+ 新本」可建多个本子；列表仅显示标题，点开看全文并编辑或写批注。</div>
      <div>• <b>真书房</b>：导入本地 TXT（自动识别 UTF-8/GBK）或 EPUB，轻点任意段落可夹书签、写批注，或只发送该段给 TA 陪读。</div>
      <div>• <b>放映室</b>：支持本地视频 + SRT/VTT 字幕（可自动截帧飘弹幕）及 B 站 BV 号嵌入；退出后的停播或小窗可在「设置 → 应用与悬浮窗」里自由开关。</div>
      <div>• <b>角色卡 vs 世界书</b>：角色卡在「设置 → 角色卡管理」导入/编辑；薄备忘等设定集请导入到「世界书」。</div>
    </div></div>`;
    return;
  }
  _mdOrigRenderSettings();
  if (_setSub === 'main') {
    const grp = document.querySelectorAll('#setBody .s-grp')[1];
    if (grp && !grp.dataset.mdPerm) {
      grp.dataset.mdPerm = '1';
      grp.insertAdjacentHTML('afterbegin', `<button class="s-row" type="button" onclick="openSetSub('appPerms')"><span class="s-ic" style="background:var(--acc2-soft)">悬</span><div class="s-main">应用与悬浮窗<small>唱片 / 放映室后台与小窗权限</small></div><span class="s-val">›</span></button>`);
    }
  }
};

const _mdOrigOnAppOpened = onAppOpened;
window.onAppOpened = function(id) { if (id === 'reader') return renderReader(); if (id === 'cinema') return renderCinema(); _mdOrigOnAppOpened(id); };
const _mdOrigPreview = getAppPreviewLines;
window.getAppPreviewLines = function(id) {
  if (id === 'reader') { const b = S.reader.books[0]; return b ? [`《${b.title}》`, `${(b.curChap||0)+1}/${b.chapCount} 章`] : ['真书房']; }
  if (id === 'cinema') return [S.cinema.bvid || _cnLocalName || '放映室'];
  return _mdOrigPreview(id);
};

if (typeof p1SyncHomePages === 'function') p1SyncHomePages(false);
if (curApp === 'home') renderHome();
