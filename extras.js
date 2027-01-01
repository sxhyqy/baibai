/* =========================================================
   小白机 2.0 · extras.js (Fixed: ZERO quote escaping bugs,
   Full Worldbook online edit/rename/delete, clean social/shop)
   Games live in standalone games1.js & games2.js (100% full detail!)
   ========================================================= */
'use strict';

/* =========================================================
   1. REFINED AIRMAIL MAILBOX (+4.5px locked ruled lines)
   ========================================================= */
let _mailTab = 'in', _mailOpenId = null;

function renderMail() {
  const v = $('v-mail'); if (!v) return;
  const list = S.mail.filter(m => m.dir === _mailTab);
  const cur = _mailOpenId ? S.mail.find(x => x.id === _mailOpenId) : null;
  v.innerHTML = `
    <div class="hdr">
      <button class="bk hdr-l" type="button" onclick="mailBack()">‹ ${cur?'返回':'桌面'}</button>
      <span class="hdr-c">信箱</span>
      <button class="bk hdr-r" type="button" onclick="mailComposeTab()">写信</button>
    </div>
    <div class="scroll">
      ${!cur ? `<div class="seg">
        <button type="button" class="${_mailTab==='in'?'on':''}" onclick="_mailTab='in';renderMail()">收件箱</button>
        <button type="button" class="${_mailTab==='out'?'on':''}" onclick="_mailTab='out';renderMail()">已寄出</button>
        <button type="button" class="${_mailTab==='wr'?'on':''}" onclick="_mailTab='wr';renderMail()">写新信</button>
      </div>` : ''}
      ${cur ? `
        <div class="row spb">
          <div class="row" style="gap:5px">
            ${[['rule','横线笺'],['grid','素格纸'],['plain','素白笺']].map(([k,l]) =>
              `<button type="button" class="pill ${(cur.pp||'rule')===k?'acc':''}" onclick="setMailPaper('${cur.id}','${k}')">${l}</button>`
            ).join('')}
          </div>
          <button class="pill dg" style="padding:4px 9px;font-size:10.5px" type="button" onclick="deleteMailItem('${cur.id}')">删除</button>
        </div>
        <article class="letter"><div class="lt-in">
          <div class="lt-head">
            <div>
              <div style="font-family:var(--mono);font-size:9px;color:var(--acc-dk);font-weight:700">${cur.dir==='in'?'AIRMAIL · INCOMING':'AIRMAIL · SENT'}</div>
              <h3 style="font-family:var(--serif);font-size:17.5px;margin:3px 0">${esc(cur.title)}</h3>
              <div style="font-family:var(--sans);font-size:10.5px;color:var(--mu)">${cur.dir==='in'?'寄自 '+esc(cur.from):'寄出'} · 收件人 ${cur.dir==='in'?esc(S.profile.name||'我'):esc((S.chars[0]?.name)||'TA')}</div>
            </div>
            <div style="display:flex;align-items:center">
              <div class="postmark"><span>WARM</span><b>${esc((cur.date||'').slice(5)||'01.01')}</b><span>${esc((cur.date||'').slice(0,4)||'2027')}</span></div>
              <div class="stamp"><div class="stamp-art"><svg width="20" height="18" viewBox="0 0 24 24"><path d="M15 4a8 8 0 1 0 5 14 6.5 6.5 0 1 1-5-14z" fill="#fff7d4"/></svg><span>POST</span></div></div>
            </div>
          </div>
          <div class="lt-body-ruled" data-pp="${cur.pp||'rule'}">
            <div class="lt-salut">${esc(cur.sal||'展信安：')}</div>
            ${String(cur.body||'').split(/\n+/).map(p=>`<p class="lt-p">${esc(p)}</p>`).join('')}
          </div>
          <div class="lt-foot">
            <div class="lt-wax">${esc((cur.from||'灯').slice(0,1))}</div>
            <div style="text-align:right;font-size:13px"><div>${esc(cur.from||'我')}</div><small style="font-family:var(--mono);font-size:10px;color:var(--mu)">${esc(cur.date||todayStr())}</small></div>
          </div>
        </div></article>
        <div class="row" style="justify-content:flex-end"><button class="pill acc" type="button" onclick="mailComposeTab()">回一封信</button></div>
      ` : _mailTab==='wr' ? `
        <div class="pbox" style="padding:13px;display:flex;flex-direction:column;gap:9px">
          <input class="inp" id="mlTit" placeholder="信件抬头" />
          <textarea class="ta" id="mlBody" style="min-height:130px;font-family:var(--serif)" placeholder="慢慢写吧…"></textarea>
          <button class="pill acc" style="align-self:center;padding:8px 26px" type="button" onclick="sendNewMail()">投入信箱</button>
        </div>
      ` : (list.length ? list.map(m => `
        <button class="pbox mail-card" type="button" onclick="openMailItem('${m.id}')">
          <span class="m-env"><i></i></span>
          <span style="flex:1;min-width:0"><b style="display:block;font-size:13px">${esc(m.title)}</b><small style="font-size:10.5px;color:var(--mu)">${m.dir==='in'?'来自 '+esc(m.from):'寄出'} · ${esc(m.date||'')}</small></span>
          ${m.unread?'<i style="width:8px;height:8px;border-radius:50%;background:var(--acc);flex-shrink:0"></i>':''}
        </button>`).join('') : '<div class="pbox" style="padding:20px;text-align:center;color:var(--mu);font-size:12px">信箱空空如也</div>')}
    </div>`;
}
function mailBack() { if (_mailOpenId) { _mailOpenId = null; renderMail(); } else openApp('home'); }
function mailComposeTab() { _mailOpenId = null; _mailTab = 'wr'; renderMail(); }
function setMailPaper(id, pp) { const m = S.mail.find(x => x.id === id); if (m) { m.pp = pp; saveState(); renderMail(); } }
function deleteMailItem(id) { S.mail = S.mail.filter(x => x.id !== id); _mailOpenId = null; saveState(); renderMail(); }
function openMailItem(id) { const m = S.mail.find(x => x.id === id); if (!m) return; m.unread = false; _mailOpenId = id; saveState(); renderMail(); }
function sendNewMail() {
  const t = $('mlTit').value.trim() || '一封新信', b = $('mlBody').value.trim();
  if (!b) return toast('信纸还是空的');
  S.mail.unshift({ id:uid('ml'), dir:'out', unread:false, pp:'rule', title:t, from:S.profile.name||'我', sal:'展信安：', date:todayStr(), body:b });
  _mailTab = 'out'; saveState(); sfx('coin'); renderMail(); toast('已投入信箱');
}

/* =========================================================
   2. WORLDBOOK SHELF (FULL ONLINE EDIT / RENAME / DELETE!)
   ========================================================= */
let _wbQ = '';

function renderWB() {
  const v = $('v-wb'); if (!v) return;
  v.innerHTML = `
    <div class="hdr">
      <button class="bk hdr-l" type="button" onclick="openApp('home')">‹ 桌面</button>
      <span class="hdr-c">世界书架</span>
      <button class="bk hdr-r" type="button" onclick="importWBJson()">+ 导入</button>
    </div>
    <div class="scroll">
      <div class="row">
        <input class="inp" value="${esc(_wbQ)}" placeholder="搜索书名或条目…" oninput="_wbQ=this.value;renderWBList()" />
        <button class="pill gold" type="button" onclick="newEmptyWB()">新建</button>
      </div>
      <div id="wbListWrap" style="display:flex;flex-direction:column;gap:10px"></div>
    </div>`;
  renderWBList();
}

function renderWBList() {
  const wrap = $('wbListWrap'); if (!wrap) return;
  const q = _wbQ.trim().toLowerCase();
  const books = S.wb.books.filter(b => !q || b.name.toLowerCase().includes(q) || b.entries.some(e => e.name.toLowerCase().includes(q) || (e.content||'').toLowerCase().includes(q)));
  if (!books.length) {
    wrap.innerHTML = '<div class="pbox" style="padding:20px;text-align:center;color:var(--mu);font-size:12px">暂无世界书 · 点右上「+ 导入」支持 Kelivo / 酒馆 JSON</div>';
    return;
  }
  wrap.innerHTML = books.map(b => `
    <div class="pbox bk ${b.open?'open':''}" id="wbk_${b.id}">
      <div class="bk-h" onclick="togWBOpen('${b.id}')">
        <span class="bk-ic">${esc((b.name||'书').slice(0,1))}</span>
        <div style="flex:1;min-width:0">
          <b style="display:block;font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(b.name)}</b>
          <small id="wbs_${b.id}" style="font-size:10.5px;color:var(--mu)">${b.entries.length} 条 · ${b.on?'启用':'暂停'}</small>
        </div>
        <div class="sw-slot"><button class="sw ${b.on?'on':''}" type="button" onclick="event.stopPropagation();togWBOn(this,'${b.id}')"></button></div>
      </div>
      <div class="bk-wrap"><div class="bk-inner"><div class="bk-b">
        ${b.entries.map((e, i) => `
          <div class="bk-e">
            <div class="row" style="flex:1;min-width:0;cursor:pointer" onclick="editWBEntry('${b.id}',${i})">
              <span class="bk-tag ${e.constant?'':'kw'}">${e.constant?'常驻':'词'}</span>
              <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(e.name)}</span>
            </div>
            <div class="sw-slot"><button class="sw sm ${e.on?'on':''}" type="button" onclick="togWBEnt(this,'${b.id}',${i})"></button></div>
          </div>`).join('')}
        <div class="row spb" style="padding-top:9px;flex-wrap:wrap;gap:6px">
          <div class="row" style="gap:5px">
            <button class="pill soft" style="padding:3px 9px;font-size:10.5px" type="button" onclick="addWBEntry('${b.id}')">+ 加条目</button>
            <button class="pill" style="padding:3px 9px;font-size:10.5px" type="button" onclick="renameWBBook('${b.id}')">改书名</button>
          </div>
          <button class="pill dg" style="padding:3px 9px;font-size:10.5px" type="button" onclick="deleteWBBook('${b.id}')">删除整本</button>
        </div>
      </div></div></div>
    </div>`).join('');
}

function togWBOpen(id) { const b = S.wb.books.find(x => x.id === id); if (!b) return; b.open = !b.open; $('wbk_' + id)?.classList.toggle('open', b.open); saveState(); }
function togWBOn(btn, id) { const b = S.wb.books.find(x => x.id === id); if (!b) return; b.on = !b.on; btn.classList.toggle('on', b.on); const s = $('wbs_' + id); if (s) s.textContent = `${b.entries.length} 条 · ${b.on?'启用':'暂停'}`; saveState(); }
function togWBEnt(btn, id, i) { const b = S.wb.books.find(x => x.id === id); if (!b || !b.entries[i]) return; b.entries[i].on = !b.entries[i].on; btn.classList.toggle('on', b.entries[i].on); saveState(); }
function deleteWBBook(id) {
  const b = S.wb.books.find(x => x.id === id); if (!b) return;
  if (!confirm(`删除整本世界书「${b.name}」吗？`)) return;
  S.wb.books = S.wb.books.filter(x => x.id !== id); saveState(); renderWBList(); toast('已删除书夹');
}
function renameWBBook(id) {
  const b = S.wb.books.find(x => x.id === id); if (!b) return;
  openModal(`
    <div class="row spb"><b>修改书名</b><button class="pill" type="button" onclick="closeModal()">关</button></div>
    <input class="inp" id="wbRenInp" value="${esc(b.name)}" />
    <button class="pill acc" type="button" id="wbRenGo">保存</button>`);
  $('wbRenGo').onclick = () => {
    const n = $('wbRenInp').value.trim(); if (!n) return;
    b.name = n; saveState(); closeModal(); renderWBList(); toast('已改名');
  };
}
function editWBEntry(bookId, idx) {
  const b = S.wb.books.find(x => x.id === bookId);
  const e = b && b.entries[idx]; if (!e) return;
  openModal(`
    <div class="row spb"><b>编辑条目</b><button class="pill" type="button" onclick="closeModal()">关</button></div>
    <input class="inp" id="wbeN" value="${esc(e.name)}" placeholder="条目标题" />
    <input class="inp" id="wbeK" value="${esc((e.keys||[]).join(', '))}" placeholder="触发关键词（逗号分隔）" />
    <div class="row spb" style="font-size:12px"><span>常驻触发（始终挂载）</span><button class="sw sm ${e.constant?'on':''}" id="wbeConst" type="button" onclick="this.classList.toggle('on')"></button></div>
    <textarea class="ta" id="wbeC" style="min-height:140px">${esc(e.content)}</textarea>
    <div class="row spb">
      <button class="pill dg" type="button" id="wbeDel">删除条目</button>
      <button class="pill acc" type="button" id="wbeSave">保存修改</button>
    </div>`);
  $('wbeSave').onclick = () => {
    const c = $('wbeC').value.trim(); if (!c) return toast('内容不能为空');
    const ks = $('wbeK').value.split(/[,，]/).map(s => s.trim()).filter(Boolean);
    e.name = $('wbeN').value.trim() || '未命名条目';
    e.keys = ks;
    e.constant = $('wbeConst').classList.contains('on');
    e.content = c;
    saveState(); closeModal(); renderWBList(); toast('已保存修改');
  };
  $('wbeDel').onclick = () => {
    if (!confirm(`删除条目「${e.name}」吗？`)) return;
    b.entries.splice(idx, 1); saveState(); closeModal(); renderWBList(); toast('已删除条目');
  };
}
function addWBEntry(id) {
  const b = S.wb.books.find(x => x.id === id); if (!b) return;
  openModal(`
    <div class="row spb"><b>新增条目</b><button class="pill" type="button" onclick="closeModal()">关</button></div>
    <input class="inp" id="wbeN" placeholder="标题" />
    <input class="inp" id="wbeK" placeholder="关键词（逗号分隔，留空为常驻）" />
    <textarea class="ta" id="wbeC" style="min-height:110px" placeholder="设定内容…"></textarea>
    <button class="pill acc" type="button" id="wbeAddGo">保存</button>`);
  $('wbeAddGo').onclick = () => {
    const c = $('wbeC').value.trim(); if (!c) return toast('请填写内容');
    const ks = $('wbeK').value.split(/[,，]/).map(s => s.trim()).filter(Boolean);
    b.entries.push({ id:uid('wbe'), name:$('wbeN').value.trim()||'新条目', keys:ks, content:c, constant:!ks.length, on:true });
    saveState(); closeModal(); renderWBList(); toast('已新增条目');
  };
}
function newEmptyWB() {
  openModal(`
    <div class="row spb"><b>新建书夹</b><button class="pill" type="button" onclick="closeModal()">关</button></div>
    <input class="inp" id="nbName" placeholder="书名" />
    <button class="pill acc" type="button" id="nbGo">创建</button>`);
  $('nbGo').onclick = () => {
    const n = $('nbName').value.trim(); if (!n) return;
    S.wb.books.unshift({ id:uid('bk'), name:n, on:true, open:true, entries:[] });
    saveState(); closeModal(); renderWBList();
  };
}
function importWBJson() {
  pickFiles('json', false, async f => {
    try {
      const obj = JSON.parse(await f.text());
      const entries = extractWBEntries(obj);
      if (!entries.length) return toast('未识别到有效条目');
      S.wb.books.unshift({ id:uid('bk'), name:String(obj.name || f.name.replace(/\.json$/i,'')), on:true, open:false, entries });
      saveState(); renderWBList(); toast(`已导入 ${entries.length} 条`);
    } catch { toast('JSON 解析失败'); }
  });
}

/* =========================================================
   3. GALLERY, POLAROID 3D FLIP, RECEIPT, DIARY, ANNIV, PERIOD, WALLET
   ========================================================= */
let _galF = 'all';
function renderGal() {
  const v = $('v-gal'); if (!v) return;
  const list = S.gallery.filter(g => _galF==='all' || g.cat===_galF);
  v.innerHTML = `
    <div class="hdr"><button class="bk hdr-l" type="button" onclick="openApp('home')">‹ 桌面</button><span class="hdr-c">图库</span><button class="bk hdr-r" type="button" onclick="uploadGal()">+ 上传</button></div>
    <div class="scroll">
      <div class="seg">${[['all','全部'],['me','我的'],['ai','TA拍的']].map(([k,l])=>`<button type="button" class="${_galF===k?'on':''}" onclick="_galF='${k}';renderGal()">${l}</button>`).join('')}</div>
      ${list.length?`<div class="gal-grid">${list.map(g=>`<div class="gal-it" style="background:var(--pill)" onclick="openGalLight('${g.id}')"><img id="gl_${g.id}" alt=""/><span class="gal-tag">${esc(g.tag||'图')}</span></div>`).join('')}</div>`:'<div class="pbox" style="padding:22px;text-align:center;color:var(--mu);font-size:12px">图库还是空的</div>'}
    </div>`;
  list.forEach(g => idbGet(g.mediaId).then(u => { const el=$('gl_'+g.id); if(el&&u) el.src=u; }));
}
function uploadGal() {
  pickFiles('img', true, async fs => {
    for (const f of fs) {
      const u = await compressImageFile(f, 1080, 0.84); if (!u) continue;
      const mid = await saveMediaDataUrl(u, 'gl');
      S.gallery.unshift({ id:uid('gl'), cat:'me', tag:'我的', mediaId:mid, cap:f.name.replace(/\.[^.]+$/,''), ts:Date.now() });
    }
    saveState(); renderGal(); toast(`已存入 ${fs.length} 张`);
  });
}
async function openGalLight(id) {
  const g = S.gallery.find(x => x.id === id); if (!g) return;
  const u = await idbGet(g.mediaId); if (!u) return;
  openLightbox(u, g.cap || '', [
    { label:'锁屏壁纸', cls:'soft', fn:()=>{ S.profile.lockWp=g.mediaId; saveState(); applyWallpapers(); closeLightbox(); toast('已设为锁屏壁纸'); } },
    { label:'桌面壁纸', cls:'soft', fn:()=>{ S.profile.homeWp=g.mediaId; saveState(); applyWallpapers(); closeLightbox(); toast('已设为桌面壁纸'); } },
    { label:'主图', cls:'gold', fn:()=>{ S.home.heroMedia=g.mediaId; saveState(); closeLightbox(); toast('已设为桌面主图'); } },
    { label:'删除', cls:'dg', fn:()=>{ S.gallery=S.gallery.filter(x=>x.id!==id); saveState(); closeLightbox(); renderGal(); } }
  ]);
}

function renderPol() {
  const v = $('v-pol'); if (!v) return;
  v.innerHTML = `
    <div class="hdr"><button class="bk hdr-l" type="button" onclick="openApp('home')">‹ 桌面</button><span class="hdr-c">拍立得</span><button class="bk hdr-r" type="button" onclick="addPolaroid()">+ 新增</button></div>
    <div class="scroll">
      ${S.polaroids.length?`<div class="pol-grid">${S.polaroids.map(p=>`
        <div class="pls" onclick="this.firstElementChild.classList.toggle('fl')">
          <div class="plc">
            <div class="plf"><div class="pl-art" style="background:${p.bg||'linear-gradient(145deg,#8aa8c8,#d6b0c8)'}">${p.mediaId?`<img id="pol_${p.id}" alt=""/>`:esc(p.title)}</div><div style="text-align:center;font-size:10.5px;font-weight:700;margin-top:5px">${esc(p.title)}</div></div>
            <div class="plf plb"><span style="font-family:var(--mono);font-size:10px;color:var(--mu)">${esc(p.date)}</span><p style="font-family:var(--serif);font-size:12px;line-height:1.65;margin:6px 0">${esc(p.note||'')}</p><div class="row spb"><button class="pill dg" style="padding:2px 7px;font-size:9.5px" type="button" onclick="event.stopPropagation();delPolaroid('${p.id}')">删</button><span style="font-size:10.5px;color:var(--acc-dk);font-weight:700">${esc(p.from||'')}</span></div></div>
          </div>
        </div>`).join('')}</div>`:'<div class="pbox" style="padding:22px;text-align:center;color:var(--mu);font-size:12px">点右上新增一张翻面拍立得</div>'}
    </div>`;
  S.polaroids.forEach(p => { if (p.mediaId) idbGet(p.mediaId).then(u => { const el=$('pol_'+p.id); if(el&&u) el.src=u; }); });
}
function delPolaroid(id) { S.polaroids = S.polaroids.filter(x => x.id !== id); saveState(); renderPol(); }
function addPolaroid() {
  let mid = null;
  openModal(`
    <div class="row spb"><b>新增拍立得</b><button class="pill" type="button" onclick="closeModal()">关</button></div>
    <input class="inp" id="plT" placeholder="标题" />
    <textarea class="ta" id="plN" placeholder="背面悄悄话…"></textarea>
    <div class="row spb">
      <button class="pill soft" type="button" id="plPickBtn">选照片</button>
      <button class="pill acc" type="button" id="plSaveBtn">保存</button>
    </div>`);
  $('plPickBtn').onclick = () => pickFiles('img', false, async f => { const u = await compressImageFile(f, 720, 0.84); if (u) { mid = await saveMediaDataUrl(u, 'pl'); $('plPickBtn').textContent = '已选照片'; } });
  $('plSaveBtn').onclick = () => {
    S.polaroids.unshift({ id:uid('pl'), title:$('plT').value.trim()||'留念', date:todayStr(), note:$('plN').value.trim(), from:S.profile.name||'我', mediaId:mid });
    saveState(); closeModal(); renderPol();
  };
}

function renderRcpt() {
  const v = $('v-rcpt'); if (!v) return;
  const msgCnt = S.rooms.reduce((s, r) => s + r.msgs.length, 0);
  const bars = [2,1,3,1,2,2,1,1,3,2,1,2,1,3,1,2,2,1,3,1,2,2,3,1];
  let x = 6, rects = '';
  bars.forEach((w, i) => { if (i % 2 === 0) rects += `<rect x="${x}" y="0" width="${w*2.6}" height="36" fill="#4f3a4a"/>`; x += w * 2.6 + 2; });
  v.innerHTML = `
    <div class="hdr"><button class="bk hdr-l" type="button" onclick="openApp('home')">‹ 桌面</button><span class="hdr-c">每日小票</span><span class="hdr-r"></span></div>
    <div class="scroll"><div class="rcpt-sheet">
      <div style="text-align:center;margin-bottom:8px"><b style="font-size:14.5px">我和你 · 暖灯小屋</b><div style="font-size:9.5px;color:var(--mu);margin-top:2px">DAILY RECEIPT · ${todayStr()}</div></div>
      <div class="rc-dash"></div>
      <div class="rc-r"><span>相伴天数</span><span>${getTogetherDays()} 天</span></div>
      <div class="rc-r"><span>累计消息</span><span>${msgCnt} 条</span></div>
      <div class="rc-r"><span>往来信件</span><span>${S.mail.length} 封</span></div>
      <div class="rc-r"><span>拍立得</span><span>${S.polaroids.length} 张</span></div>
      <div class="rc-r"><span>小金库余额</span><span>${fmtMoney(S.wallet.balance)}</span></div>
      <div class="rc-dash"></div>
      <div class="rc-bc-wrap"><svg viewBox="0 0 ${Math.ceil(x+6)} 36">${rects}</svg><div style="font-size:9.5px;letter-spacing:2.4px;color:var(--mu)">${todayStr().replace(/-/g,'')}0101</div></div>
    </div></div>`;
}

function renderDiary() {
  const v = $('v-diary'); if (!v) return;
  v.innerHTML = `
    <div class="hdr"><button class="bk hdr-l" type="button" onclick="openApp('home')">‹ 桌面</button><span class="hdr-c">日记</span><button class="bk hdr-r" type="button" onclick="openNewDiary()">+ 写</button></div>
    <div class="scroll">${S.diary.length ? S.diary.map(d => `
      <div class="pbox" style="padding:13px">
        <div class="row spb"><b>${esc(d.title)}</b><span style="font-family:var(--mono);font-size:10px;color:var(--mu)">${esc(d.date)}</span></div>
        <div style="font-size:13px;line-height:1.65;margin-top:6px;white-space:pre-wrap">${esc(d.body)}</div>
        <div class="row spb" style="margin-top:8px">
          <button class="pill soft" style="padding:2px 8px;font-size:10px" type="button" onclick="addDiaryNote('${d.id}')">批注</button>
          <button class="pill dg" style="padding:2px 8px;font-size:10px" type="button" onclick="delDiary('${d.id}')">删除</button>
        </div>
        ${d.note?`<div style="margin-top:7px;padding:6px 9px;border-radius:8px;background:var(--gold-soft);font-size:11.5px">${esc(d.note)}</div>`:''}
      </div>`).join('') : '<div class="pbox" style="padding:22px;text-align:center;color:var(--mu);font-size:12px">还没有日记</div>'}</div>`;
}
function delDiary(id) { S.diary = S.diary.filter(x => x.id !== id); saveState(); renderDiary(); }
function openNewDiary() {
  openModal(`
    <div class="row spb"><b>写日记</b><button class="pill" type="button" onclick="closeModal()">关</button></div>
    <input class="inp" id="dyT" placeholder="标题" />
    <textarea class="ta" id="dyB" placeholder="今天发生了什么…"></textarea>
    <button class="pill acc" type="button" id="dyGo">保存</button>`);
  $('dyGo').onclick = () => {
    const b = $('dyB').value.trim(); if (!b) return;
    S.diary.unshift({ id:uid('dy'), date:todayStr(), title:$('dyT').value.trim()||'今日碎记', body:b, note:'' });
    saveState(); closeModal(); renderDiary();
  };
}
function addDiaryNote(id) {
  const d = S.diary.find(x => x.id === id); if (!d) return;
  openModal(`
    <div class="row spb"><b>贴批注</b><button class="pill" type="button" onclick="closeModal()">关</button></div>
    <input class="inp" id="dnI" value="${esc(d.note||'')}" />
    <button class="pill acc" type="button" id="dnGo">保存</button>`);
  $('dnGo').onclick = () => { d.note = $('dnI').value; saveState(); closeModal(); renderDiary(); };
}

/* Fixed Anniversary view — ZERO quote bugs! */
function renderAnniv() {
  const v = $('v-anniv'); if (!v) return;
  v.innerHTML = `
    <div class="hdr">
      <button class="bk hdr-l" type="button" onclick="openApp('home')">‹ 桌面</button>
      <span class="hdr-c">纪念日</span>
      <button class="bk hdr-r" type="button" onclick="openNewAnniv()">+ 加</button>
    </div>
    <div class="scroll">
      ${S.anniv.length ? S.anniv.map(a => {
        const diff = Math.floor((new Date(todayStr()+'T00:00:00') - new Date(a.date+'T00:00:00')) / 86400000);
        return `<div class="pbox row spb" style="padding:13px">
          <div>
            <b style="font-size:14px">${esc(a.title)}</b>
            <div style="font-family:var(--mono);font-size:10.5px;color:var(--mu);margin-top:2px">${esc(a.date)}</div>
          </div>
          <div class="row" style="gap:9px">
            <div style="text-align:right">
              <b style="font-family:var(--mono);font-size:18px;color:var(--acc-dk)">${Math.abs(diff)}</b>
              <span style="font-size:10.5px;color:var(--mu)"> ${diff>=0?'天已过':'天后'}</span>
            </div>
            <button class="pill dg" style="padding:3px 7px;font-size:10px" type="button" onclick="delAnniv('${a.id}')">删</button>
          </div>
        </div>`;
      }).join('') : '<div class="pbox" style="padding:20px;text-align:center;color:var(--mu);font-size:12px">还没有纪念日</div>'}
    </div>`;
}
function openNewAnniv() {
  openModal(`
    <div class="row spb"><b>新增纪念日</b><button class="pill" type="button" onclick="closeModal()">关</button></div>
    <input class="inp" id="anT" placeholder="名称" />
    <input class="inp" id="anD" type="date" value="${todayStr()}" />
    <button class="pill acc" type="button" id="anGo">保存</button>`);
  $('anGo').onclick = () => {
    S.anniv.unshift({ id:uid('an'), title:$('anT').value.trim()||'纪念日', date:$('anD').value||todayStr() });
    saveState(); closeModal(); renderAnniv();
  };
}
function delAnniv(id) { S.anniv = S.anniv.filter(x => x.id !== id); saveState(); renderAnniv(); }

function renderPeriod() {
  const v = $('v-period'); if (!v) return;
  let nextStr = '未记录';
  if (S.period.lastStart) {
    const dt = new Date(S.period.lastStart + 'T00:00:00');
    dt.setDate(dt.getDate() + (Number(S.period.cycle) || 28));
    nextStr = dt.toISOString().slice(0, 10);
  }
  v.innerHTML = `
    <div class="hdr"><button class="bk hdr-l" type="button" onclick="openApp('home')">‹ 桌面</button><span class="hdr-c">经期记录</span><span class="hdr-r"></span></div>
    <div class="scroll">
      <div class="pbox" style="padding:14px;display:flex;flex-direction:column;gap:9px">
        <div class="row spb"><span>上次开始</span><b style="font-family:var(--mono)">${S.period.lastStart||'未填'}</b></div>
        <div class="row spb"><span>预计下次</span><b style="font-family:var(--mono);color:var(--acc-dk)">${nextStr}</b></div>
        <div class="row spb"><span>周期（天）</span><input class="inp" style="width:78px;text-align:center" type="number" value="${S.period.cycle||28}" onchange="S.period.cycle=Math.max(15,Math.min(60,+this.value||28));saveState();renderPeriod()" /></div>
        <div class="row spb">
          <button class="pill acc" type="button" onclick="logPeriod('开始')">今天开始</button>
          <button class="pill" type="button" onclick="logPeriod('结束')">今天结束</button>
        </div>
      </div>
      <div class="pbox" style="padding:12px"><b style="font-size:12.5px">记录</b><div style="margin-top:6px;font-size:12px;color:var(--mu)">${S.period.logs.length?S.period.logs.slice(0,10).map(l=>`<div style="padding:4px 0;border-bottom:1px dashed var(--pill)">${l.d} · ${l.t}</div>`).join(''):'暂无记录'}</div></div>
    </div>`;
}
function logPeriod(type) {
  if (type === '开始') S.period.lastStart = todayStr();
  S.period.logs.unshift({ d:todayStr(), t:type });
  saveState(); renderPeriod(); toast(`已记录今天${type}`);
}

function renderWallet() {
  const v = $('v-wallet'); if (!v) return;
  v.innerHTML = `
    <div class="hdr"><button class="bk hdr-l" type="button" onclick="openApp('home')">‹ 桌面</button><span class="hdr-c">钱包与物品</span><button class="bk hdr-r" type="button" onclick="addBill('in','存入小金库',100,'储蓄');renderWallet();sfx('coin')">+¥100</button></div>
    <div class="scroll">
      <div class="pbox" style="padding:18px 15px;background:linear-gradient(135deg,#fff3d6,#fde5ed);text-align:center"><div style="font-size:11px;color:var(--mu);font-weight:700">当前余额</div><b style="font-family:var(--mono);font-size:32px;display:block;margin-top:4px">${fmtMoney(S.wallet.balance)}</b></div>
      ${S.bag.length?`<div class="pbox" style="padding:11px 12px"><b style="font-size:12.5px">我的物品 (${S.bag.length})</b><div class="row" style="flex-wrap:wrap;margin-top:7px">${S.bag.map(it=>`<span class="pill soft" style="font-size:10.5px">${esc(it.name)}</span>`).join('')}</div></div>`:''}
      <div class="pbox" style="padding:11px 12px"><b style="font-size:12.5px">账单流水</b><div style="margin-top:6px">${S.wallet.bills.length?S.wallet.bills.slice(0,25).map(b=>`<div class="row spb" style="padding:6px 0;border-bottom:1px dashed var(--pill);font-size:12px"><span>${esc(b.title)}</span><b style="font-family:var(--mono);color:${b.dir==='in'?'#2f805c':'var(--acc-dk)'}">${b.dir==='in'?'+':'-'}${b.amt.toFixed(2)}</b></div>`).join(''):'<div style="color:var(--mu);font-size:12px;padding:8px 0">暂无账单</div>'}</div></div>
    </div>`;
}

/* =========================================================
   4. APP STORE
   ========================================================= */
let _asTab = 'today', _asQ = '', _dlProg = {};

function renderStore() {
  const v = $('v-store'); if (!v) return;
  const opt = APP_CATALOG.filter(a => !a.core);
  const inst = opt.filter(a => S.installed.includes(a.id)).length;
  v.innerHTML = `
    <div class="hdr"><button class="bk hdr-l" type="button" onclick="openApp('home')">‹ 桌面</button><span class="hdr-c">应用商店</span><span class="hdr-r" style="font-family:var(--mono);font-size:10px;color:var(--mu)">${inst} 扩展</span></div>
    <div style="padding:7px 12px;background:var(--bar);border-bottom:1.5px solid var(--sh)"><div class="seg">${[['today','精选'],['app','应用'],['game','游戏'],['mine','已装']].map(([k,l])=>`<button type="button" class="${_asTab===k?'on':''}" onclick="_asTab='${k}';renderStore()">${l}</button>`).join('')}</div></div>
    <div class="scroll" id="asScroll"></div>`;
  renderStoreList();
}
function storeBtn(a) {
  if (_dlProg[a.id] !== undefined) {
    const d = 75.4 * (1 - _dlProg[a.id] / 100);
    return `<span class="ring-wrap"><svg viewBox="0 0 30 30"><circle class="bg" cx="15" cy="15" r="12"/><circle class="fg" cx="15" cy="15" r="12" stroke-dasharray="75.4" stroke-dashoffset="${d}"/></svg><i></i></span>`;
  }
  const has = a.core || S.installed.includes(a.id);
  return has
    ? `<button class="get-btn open" type="button" onclick="event.stopPropagation();openApp('${a.id}')">打开</button>`
    : `<button class="get-btn get" type="button" onclick="event.stopPropagation();installStoreApp('${a.id}')">获取</button>`;
}
function storeRow(a) {
  return `<div class="as-row" onclick="openStoreDetail('${a.id}')">${iconHtml(a.id,'md')}<div style="flex:1;min-width:0"><b style="display:block;font-size:13px">${esc(a.n)}</b><small style="display:block;font-size:10.5px;color:var(--mu);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(a.sub)}</small></div>${storeBtn(a)}</div>`;
}
function renderStoreList() {
  const box = $('asScroll'); if (!box) return;
  const q = _asQ.trim().toLowerCase(), opt = APP_CATALOG.filter(a => !a.core);
  let html = `<input class="inp" value="${esc(_asQ)}" placeholder="搜索应用或游戏…" oninput="_asQ=this.value;renderStoreList()" />`;
  if (q) {
    const hit = opt.filter(a => a.n.toLowerCase().includes(q) || a.sub.toLowerCase().includes(q));
    html += `<div class="pbox" style="padding:3px 11px">${hit.length?hit.map(storeRow).join(''):'<div style="padding:16px;text-align:center;color:var(--mu);font-size:12px">无匹配</div>'}</div>`;
  } else if (_asTab === 'today') {
    const pk = APP_CATALOG.find(a => a.id === 'pancake');
    html += `<div class="pbox" style="padding:14px;background:linear-gradient(135deg,#fde3ec,#f0e6fa 52%,#deeffa);cursor:pointer" onclick="openStoreDetail('pancake')"><div style="font-family:var(--mono);font-size:9px;font-weight:800;color:var(--acc-dk)">TODAY</div><b style="font-size:17px;display:block;margin:2px 0">暖灯厚松饼屋</b><div style="font-size:11.5px;color:var(--mu);margin-bottom:10px">${esc(pk.sub)}</div><div class="row spb">${iconHtml('pancake','md')}${storeBtn(pk)}</div></div>
      <div class="pbox" style="padding:3px 11px">${opt.filter(a=>a.cat==='app').map(storeRow).join('')}</div>
      <div class="pbox" style="padding:3px 11px">${opt.filter(a=>a.cat==='game').map(storeRow).join('')}</div>`;
  } else if (_asTab === 'app' || _asTab === 'game') {
    html += `<div class="pbox" style="padding:3px 11px">${opt.filter(a=>a.cat===_asTab).map(storeRow).join('')}</div>`;
  } else {
    const list = opt.filter(a => S.installed.includes(a.id));
    html += `<div class="pbox" style="padding:3px 11px">${list.length?list.map(a=>`<div class="as-row" onclick="openStoreDetail('${a.id}')">${iconHtml(a.id,'md')}<div style="flex:1"><b style="display:block;font-size:13px">${esc(a.n)}</b><small style="color:var(--mu);font-size:10.5px">${esc(a.size)}</small></div><button class="get-btn sys" style="color:#c2445c" type="button" onclick="event.stopPropagation();uninstallStoreApp('${a.id}')">卸载</button></div>`).join(''):'<div style="padding:18px;text-align:center;color:var(--mu);font-size:12px">暂未安装扩展</div>'}</div>`;
  }
  box.innerHTML = html;
}
function installStoreApp(id) {
  if (S.installed.includes(id) || _dlProg[id] !== undefined) return;
  _dlProg[id] = 10; renderStoreList();
  const tm = setInterval(() => {
    _dlProg[id] = Math.min(100, (_dlProg[id]||0) + 20);
    if (_dlProg[id] >= 100) { clearInterval(tm); delete _dlProg[id]; S.installed.push(id); saveState(); sfx('coin'); toast('已安装到桌面'); }
    renderStoreList();
  }, 130);
}
function uninstallStoreApp(id) { S.installed = S.installed.filter(x => x !== id); saveState(); renderStoreList(); toast('已卸载'); }
function openStoreDetail(id) {
  const a = APP_CATALOG.find(x => x.id === id); if (!a) return;
  const has = a.core || S.installed.includes(id);
  openSheet(`<div class="row" style="gap:12px">${iconHtml(a.id,'lg')}<div style="flex:1"><b style="font-size:16px">${esc(a.n)}</b><div style="font-size:11px;color:var(--mu)">${esc(a.sub)}</div></div><button class="pill" type="button" onclick="closeSheet()">关</button></div>
    <div style="font-size:12.5px;line-height:1.65">${esc(a.desc||a.sub)}</div>
    <div class="row spb">${has?`<button class="pill acc" style="flex:1" type="button" onclick="closeSheet();openApp('${a.id}')">打开</button>`:`<button class="pill acc" style="flex:1" type="button" onclick="closeSheet();installStoreApp('${a.id}')">获取安装</button>`}${!a.core&&has?`<button class="pill dg" type="button" onclick="closeSheet();uninstallStoreApp('${a.id}')">卸载</button>`:''}</div>`);
}

/* =========================================================
   5. SHOP & SOCIAL: 淘宝 / 美团 / 小红书 / 微博 (ZERO quote bugs!)
   ========================================================= */
let _tbSpec = '';

function renderTB() {
  const v = $('v-tb'); if (!v) return;
  v.innerHTML = `
    <div class="hdr"><button class="bk hdr-l" type="button" onclick="openApp('home')">‹ 桌面</button><span class="hdr-c">淘宝</span><span class="hdr-r" style="font-family:var(--mono);font-size:11px;color:var(--tb);font-weight:800">${fmtMoney(S.wallet.balance)}</span></div>
    <div class="scroll"><div class="tb-grid">${TB_GOODS.map(g=>`
      <div class="tb-item" onclick="openGoodSheet('${g.id}')">
        <div class="tb-cov" style="background:${g.bg}"><span class="tb-badge">淘宝</span>${g.lbl}</div>
        <div class="tb-info">
          <div class="tb-title">${esc(g.n)}</div>
          <div class="tb-bot"><div class="tb-tags">${g.tg.map(t=>`<span>${t}</span>`).join('')}</div><div class="tb-price"><b>¥${g.p}</b><small style="font-size:9.5px;color:var(--mu)">${g.s}</small></div></div>
        </div>
      </div>`).join('')}</div></div>`;
}
function openGoodSheet(id) {
  const g = TB_GOODS.find(x => x.id === id); if (!g) return;
  _tbSpec = g.specs[0];
  openSheet(`
    <div class="row" style="gap:10px">
      <div style="width:66px;height:66px;border-radius:11px;border:2px solid var(--line);background:${g.bg};display:flex;align-items:center;justify-content:center;color:#fff;font-weight:800">${g.lbl}</div>
      <div style="flex:1"><b style="color:#ff4c29;font-size:20px;font-family:var(--mono)">¥${g.p}</b><div style="font-size:12px">${esc(g.n)}</div></div>
    </div>
    <div class="row" style="flex-wrap:wrap" id="tbSpecRow">${g.specs.map((s,i)=>`<button class="pill ${i===0?'gold':''}" type="button" data-sp="${esc(s)}">${esc(s)}</button>`).join('')}</div>
    <div class="row spb">
      <button class="pill" style="flex:1" type="button" id="tbSelfPay">自己付款</button>
      <button class="pill acc" style="flex:1" type="button" id="tbAskPay">找 TA 代付</button>
    </div>`);
  $('tbSpecRow').querySelectorAll('button').forEach(b => {
    b.onclick = () => { _tbSpec = b.dataset.sp; $('tbSpecRow').querySelectorAll('button').forEach(x=>x.classList.remove('gold')); b.classList.add('gold'); };
  });
  $('tbSelfPay').onclick = () => {
    addBill('out', `淘宝 · ${g.n}`, g.p, '购物');
    S.bag.unshift({ id:uid('bg'), name:`${g.n} (${_tbSpec})`, from:'自购', ts:Date.now() });
    saveState(); closeSheet(); sfx('coin'); renderTB(); toast('已购买并收入物品栏');
  };
  $('tbAskPay').onclick = () => { closeSheet(); appendPayForMeCard('tb', `${g.n} (${_tbSpec})`, g.p, g.bg, g.lbl); };
}

function renderMT() {
  const v = $('v-mt'); if (!v) return;
  v.innerHTML = `
    <div class="hdr"><button class="bk hdr-l" type="button" onclick="openApp('home')">‹ 桌面</button><span class="hdr-c">美团外卖</span><span class="hdr-r" style="font-size:10.5px;color:#b57b00;font-weight:700">${fmtMoney(S.wallet.balance)}</span></div>
    <div class="scroll">${MT_STORES.map(st=>`
      <div class="pbox row" style="padding:11px;cursor:pointer" onclick="openMtStore('${st.id}')">
        <div style="width:60px;height:60px;border-radius:11px;border:2px solid var(--line);background:${st.bg};display:flex;align-items:center;justify-content:center;color:#fff;font-weight:800;font-size:11px;flex-shrink:0">${st.lbl}</div>
        <div style="flex:1;min-width:0"><b style="display:block;font-size:13.5px">${esc(st.n)}</b><small style="color:var(--mu);font-size:10.5px">${st.tm} · ${st.fee}</small></div>
        <span class="pill gold" style="padding:4px 10px;font-size:10.5px">点单</span>
      </div>`).join('')}</div>`;
}
function openMtStore(id) {
  const st = MT_STORES.find(x => x.id === id); if (!st) return;
  openSheet(`
    <div class="row spb"><b>${esc(st.n)}</b><button class="pill" type="button" onclick="closeSheet()">关</button></div>
    ${st.items.map(it => `<div class="pbox row spb" style="padding:10px 12px">
      <div><b>${esc(it.n)}</b><div style="font-family:var(--mono);color:#d96c1f;font-weight:700;font-size:12px">¥${it.p}</div></div>
      <div class="row" style="gap:5px">
        <button class="pill" style="padding:4px 9px;font-size:10.5px" type="button" onclick="buyMtItem('${st.id}','${it.id}')">下单</button>
        <button class="pill acc" style="padding:4px 9px;font-size:10.5px" type="button" onclick="pfmMtItem('${st.id}','${it.id}')">代付</button>
      </div>
    </div>`).join('')}`);
}
function buyMtItem(sid, iid) {
  const st = MT_STORES.find(x=>x.id===sid), it = st?.items.find(x=>x.id===iid); if(!st||!it)return;
  addBill('out', `外卖 · ${it.n}`, it.p, '外卖');
  S.orders.unshift({ id:uid('od'), app:'mt', title:it.n, amt:it.p, status:st.tm, ts:Date.now() });
  saveState(); closeSheet(); sfx('coin'); renderMT(); toast(`已下单，预计 ${st.tm}`);
}
function pfmMtItem(sid, iid) {
  const st = MT_STORES.find(x=>x.id===sid), it = st?.items.find(x=>x.id===iid); if(!st||!it)return;
  closeSheet(); appendPayForMeCard('mt', it.n, it.p, st.bg, st.lbl);
}

function renderXHS() {
  const v = $('v-xhs'); if (!v) return;
  v.innerHTML = `
    <div class="hdr">
      <button class="bk hdr-l" type="button" onclick="openApp('home')">‹ 桌面</button>
      <span class="hdr-c">小红书</span>
      <button class="bk hdr-r" style="background:var(--xhs);color:#fff" type="button" onclick="openNewXHS()">+ 发</button>
    </div>
    <div class="scroll"><div class="xhs-cols"><div class="xhs-col" id="xhC0"></div><div class="xhs-col" id="xhC1"></div></div></div>`;
  S.xhsPosts.forEach((n, i) => {
    (i % 2 === 0 ? $('xhC0') : $('xhC1')).insertAdjacentHTML('beforeend', `
      <div class="xhs-c" onclick="openXhsDetail('${n.id}')">
        <div class="xhs-pic" style="height:${n.h}px;background:${n.bg}">${esc(n.lbl)}</div>
        <div style="padding:8px;font-size:12px;font-weight:700">${esc(n.t)}
          <div class="row spb" style="margin-top:5px;font-size:10.5px;color:var(--mu)">
            <span>${esc(n.u)}</span>
            <button type="button" style="color:${n.on?'var(--xhs)':'var(--mu)'};font-weight:700" onclick="event.stopPropagation();toggleXhsLike('${n.id}')">${n.on?'♥':'♡'} ${n.lk}</button>
          </div>
        </div>
      </div>`);
  });
}
function toggleXhsLike(id) {
  const p = S.xhsPosts.find(x => x.id === id); if (!p) return;
  p.on = !p.on; p.lk += p.on ? 1 : -1; saveState(); renderXHS();
}
function openXhsDetail(id) {
  const n = S.xhsPosts.find(x => x.id === id); if (!n) return;
  openModal(`
    <div style="height:140px;border-radius:10px;border:2px solid var(--line);background:${n.bg};display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700">${esc(n.lbl)}</div>
    <b style="font-size:15px">${esc(n.t)}</b>
    <div style="font-size:12.5px;line-height:1.65;color:var(--mu)">${esc(n.bd)}</div>
    <div class="row spb">
      <button class="pill ${n.on?'acc':''}" type="button" onclick="toggleXhsLike('${n.id}');closeModal()">${n.on?'已赞':'点赞'} ${n.lk}</button>
      <button class="pill" type="button" onclick="closeModal()">关闭</button>
    </div>`);
}
function openNewXHS() {
  openModal(`
    <div class="row spb"><b>发布笔记</b><button class="pill" type="button" onclick="closeModal()">关</button></div>
    <input class="inp" id="xhT" placeholder="标题" />
    <textarea class="ta" id="xhB" placeholder="正文…"></textarea>
    <button class="pill acc" style="background:var(--xhs)" type="button" id="xhGo">发布</button>`);
  $('xhGo').onclick = () => {
    const t = $('xhT').value.trim(); if (!t) return toast('请填写标题');
    S.xhsPosts.unshift({ id:uid('x'), t, u:S.profile.name||'我', h:118, lk:1, on:true, bg:'linear-gradient(145deg,#f0a4bc,#a8c6e6)', lbl:'NEW', bd:$('xhB').value.trim()||t });
    saveState(); closeModal(); renderXHS();
  };
}

function renderWBApp() {
  const v = $('v-wbapp'); if (!v) return;
  v.innerHTML = `
    <div class="hdr">
      <button class="bk hdr-l" type="button" onclick="openApp('home')">‹ 桌面</button>
      <span class="hdr-c">微博</span>
      <button class="bk hdr-r" style="background:var(--wb);color:#fff" type="button" onclick="openNewWeibo()">+ 发</button>
    </div>
    <div class="scroll">
      <div class="pbox" style="padding:11px 12px;display:flex;flex-direction:column;gap:6px">
        <b style="color:#d6621c;font-size:12.5px">实时热搜</b>
        <div style="font-size:12.5px">1 · 暖灯小屋 2.0 正式上线</div>
        <div style="font-size:12.5px">2 · 像素松饼屋超治愈</div>
        <div style="font-size:12.5px">3 · 睡前八音盒歌单</div>
      </div>
      ${S.wbPosts.map(p => `
        <div class="pbox" style="padding:12px;display:flex;flex-direction:column;gap:7px">
          <div class="row spb"><b style="font-size:13px">${esc(p.u)}</b><span style="font-size:10px;color:var(--mu)">${esc(p.tm)}</span></div>
          <div style="font-size:13px;line-height:1.55">${esc(p.txt)}</div>
          <div class="row" style="justify-content:space-around;padding-top:6px;border-top:1px dashed var(--sh);font-size:11.5px;color:var(--mu)">
            <button type="button" onclick="pRp('${p.id}')">转发 ${p.rp}</button>
            <button type="button" onclick="toast('评论')">评论 ${p.cm}</button>
            <button type="button" style="color:${p.on?'var(--wb)':'var(--mu)'};font-weight:700" onclick="toggleWbLike('${p.id}')">${p.on?'已赞':'赞'} ${p.likes}</button>
          </div>
        </div>`).join('')}
    </div>`;
}
function pRp(id) { const q = S.wbPosts.find(x => x.id === id); if (!q) return; q.rp++; saveState(); renderWBApp(); toast('已转发'); }
function toggleWbLike(id) { const q = S.wbPosts.find(x => x.id === id); if (!q) return; q.on = !q.on; q.likes += q.on ? 1 : -1; saveState(); renderWBApp(); }
function openNewWeibo() {
  openModal(`
    <div class="row spb"><b>发微博</b><button class="pill" type="button" onclick="closeModal()">关</button></div>
    <textarea class="ta" id="wbpT" placeholder="分享新鲜事…"></textarea>
    <button class="pill acc" style="background:var(--wb)" type="button" id="wbpGo">发送</button>`);
  $('wbpGo').onclick = () => {
    const t = $('wbpT').value.trim(); if (!t) return toast('先写点什么吧');
    S.wbPosts.unshift({ id:uid('wp'), u:S.profile.name||'我', tm:'刚刚', txt:t, likes:0, on:false, rp:0, cm:0 });
    saveState(); closeModal(); renderWBApp();
  };
}
