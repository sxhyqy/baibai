/* 7/7 settings.js — 竖排设置中心、角色卡、工具权限、生图正负词工坊与启动入口 */
let curSet = 'home', accTarget = 'me', setStkTab = 'mine';

const SET_TITLES = {
  home: '设置',
  prof: '档案与默认设定',
  chars: '角色卡管理',
  perms: '工具与权限',
  lock: '锁屏与双壁纸',
  ava: '头像与 PNG 配饰',
  stk: '表情包管理',
  icons: '自定义桌面图标',
  pro: '主动 · 弹窗 · 保活',
  img: '生图报备工坊',
  voc: 'MiniMax 语音',
  api: 'API 与省钱副模型',
  css: '自定义 CSS',
  bak: '备份与重置'
};

function opSet(p = 'home') {
  curSet = p; go('set');
  $('setTitle').textContent = SET_TITLES[p] || '设置';
  $('setHome').style.display = p === 'home' ? 'flex' : 'none';
  $('setSub').style.display = p === 'home' ? 'none' : 'flex';
  if (p === 'home') renderSetHome(); else renderSetSub(p);
  $('setHome').scrollTop = $('setSub').scrollTop = 0;
}
function setBack() { if (curSet !== 'home') opSet('home'); else go('home'); }

const sRow = (k, ic, lb, val = '') => `<button class="row-item" onclick="opSet('${k}')"><span class="sic">${sv2(SI[ic])}</span><span class="row-main">${lb}</span>${val ? `<span class="hint">${val}</span>` : ''}<span class="hint">›</span></button>`;

function renderSetHome() {
  $('setHome').innerHTML = `
    <div class="grp-lbl">角色与权限</div>
    <div class="list-box">
      ${sRow('prof', 'av', '我的档案与默认口吻', S.pf.me)}
      ${sRow('chars', 'av', '角色卡管理（JSON / PNG）', S.chars.length + ' 张')}
      ${sRow('perms', 'sh', '工具与权限（复刻 Kelivo）')}
    </div>
    <div class="grp-lbl">外观与个性化</div>
    <div class="list-box">
      ${sRow('lock', 'lk', '锁屏与双壁纸', S.sec.on ? '已开启' : '已关闭')}
      ${sRow('ava', 'im', '头像与透明底 PNG 配饰')}
      ${sRow('stk', 'sm', '表情包（我 / TA）', (S.st.mine.length + S.st.ai.length) + ' 张')}
      ${sRow('icons', 'st', '自定义桌面图标')}
      ${sRow('css', 'dy', '自定义 CSS 样式')}
    </div>
    <div class="grp-lbl">连接与自主能力</div>
    <div class="list-box">
      ${sRow('pro', 'bl', '主动互动 · 弹窗通知 · 保活')}
      ${sRow('img', 'cm', '生图报备工坊（正/负词）', S.img.on ? '开' : '关')}
      ${sRow('voc', 'mu', 'MiniMax 情绪语音')}
      ${sRow('api', 'ap', 'API 与省钱副模型', S.api.lk ? '已配置' : '演示')}
    </div>
    <div class="grp-lbl">数据</div>
    <div class="list-box">${sRow('bak', 'bk2', '备份、导入与重置')}</div>`;
}

function renderSetSub(p) {
  const b = $('setSub');
  if (p === 'prof') {
    b.innerHTML = `<div class="g-card">
      <label class="lbl">我的昵称</label><input class="inp" value="${esc(S.pf.me)}" oninput="S.pf.me=this.value||'我';sv();syncHome()" />
      <label class="lbl">拍一拍后缀</label><input class="inp" value="${esc(S.pf.pt)}" oninput="S.pf.pt=this.value;sv()" />
      <label class="lbl">通用系统提示词</label><textarea class="ta" style="min-height:110px" oninput="S.pf.sp=this.value;sv()">${esc(S.pf.sp)}</textarea>
      <div class="hint">具体角色人设建议放进「角色卡」，不断增长的回忆日记放进「世界书」，两边互不打架。</div>
    </div>`;
  } else if (p === 'chars') {
    b.innerHTML = `<div class="row spb">
      <button class="pill" onclick="openCharEditor()">+ 新建角色卡</button>
      <label class="pill dk up">导入 JSON / PNG<input type="file" accept=".json,.png" onchange="importCharCard(event,()=>renderSetSub('chars'))" /></label>
    </div>
    <div class="list-box">${S.chars.map(c => `<div class="row-item" onclick="openCharEditor('${c.id}')">
      <div class="av"><div class="avf sq" style="background:${c.tint}">${c.avatar ? `<img src="${c.avatar}" alt="" />` : esc(c.initial)}</div></div>
      <div class="row-main"><div class="row-t">${esc(c.name)}</div><div class="row-s">${esc(c.desc || '点击编辑人设')}</div></div>
      <span class="hint">›</span>
    </div>`).join('')}</div>`;
  } else if (p === 'perms') {
    b.innerHTML = PERM_GROUPS.map(g => `<div class="grp-lbl">${g.label}</div>
      <div class="list-box">${g.items.map(([k, t, s]) => `<div class="row-item" onclick="S.perms['${k}']=!S.perms['${k}'];sv();renderSetSub('perms');toast('${t}已'+(S.perms['${k}']?'开启':'关闭'))">
        <div class="row-main"><div class="row-t">${t}</div><div class="row-s">${s}</div></div>
        <button class="sw-tog ${S.perms[k] ? 'on' : ''}" type="button"></button>
      </div>`).join('')}</div>`).join('');
  } else if (p === 'lock') {
    b.innerHTML = `<div class="g-card">
      <label class="chk"><span>启动先进入密码锁屏</span><input type="checkbox" ${S.sec.on ? 'checked' : ''} onchange="S.sec.on=this.checked?1:0;sv()" /></label>
      <div class="g2"><input class="inp" maxlength="4" value="${esc(S.sec.pin)}" placeholder="4位密码" oninput="S.sec.pin=this.value.replace(/\\D/g,'').slice(0,4)||'0101';sv()" /><input class="inp" value="${esc(S.sec.w)}" placeholder="天气签" oninput="S.sec.w=this.value;sv()" /></div>
      <label class="chk"><span>昼夜自动切换夜色（23点后）</span><input type="checkbox" ${S.dn ? 'checked' : ''} onchange="S.dn=this.checked?1:0;sv();tick()" /></label>
      <button class="pill" style="align-self:flex-start" onclick="lockNow()">立即预览锁屏</button>
    </div>
    <div class="g-card">
      <b class="lbl">独立双壁纸</b>
      <div class="row">
        <label class="pill up">锁屏壁纸<input type="file" accept="image/*" onchange="upAsset('lwall',event)" /></label>
        <button class="pill" onclick="A.lwall=null;idel('lwall');applyTheme()">清锁屏</button>
        <label class="pill up">主屏壁纸<input type="file" accept="image/*" onchange="upAsset('wall',event)" /></label>
        <button class="pill" onclick="A.wall=null;idel('wall');applyTheme()">清主屏</button>
      </div>
      <div class="rg"><span>锁屏遮罩 (${S.v.ld})</span><input type="range" min="0" max="0.8" step="0.04" value="${S.v.ld}" oninput="S.v.ld=+this.value;sv();applyTheme()" /></div>
      <div class="rg"><span>主屏遮罩 (${S.v.wd})</span><input type="range" min="0" max="0.8" step="0.04" value="${S.v.wd}" oninput="S.v.wd=+this.value;sv();applyTheme()" /></div>
    </div>`;
  } else if (p === 'ava') {
    const g = S.acc[accTarget];
    b.innerHTML = `<div class="g-card">
      <b class="lbl">头像图片</b>
      <div class="row">
        <label class="pill up">我的头像<input type="file" accept="image/*" onchange="upAsset('avM',event)" /></label>
        <button class="pill" onclick="A.avM=null;idel('avM')">清我</button>
        <label class="pill up">TA默认头像<input type="file" accept="image/*" onchange="upAsset('avA',event)" /></label>
        <button class="pill" onclick="A.avA=null;idel('avA')">清TA</button>
      </div>
    </div>
    <div class="g-card">
      <b class="lbl">透明底 PNG 头像配饰</b>
      <div class="row">
        <button class="pill ${accTarget === 'me' ? 'dk' : ''}" onclick="accTarget='me';renderSetSub('ava')">我</button>
        <button class="pill ${accTarget === 'ai' ? 'dk' : ''}" onclick="accTarget='ai';renderSetSub('ava')">TA</button>
        <label class="pill up">上传 PNG<input type="file" accept="image/*" onchange="upAsset(accTarget==='me'?'acM':'acA',event)" /></label>
        <button class="pill" onclick="const k=accTarget==='me'?'acM':'acA';A[k]=null;idel(k);toast('已摘下')">摘下</button>
      </div>
      ${[['s', '缩放', 40, 200], ['x', '左右 X', -60, 60], ['y', '上下 Y', -80, 60], ['r', '旋转角度', -180, 180]].map(([k, l, mn, mx]) => `<div class="rg"><span>${l} (${g[k]})</span><input type="range" min="${mn}" max="${mx}" value="${g[k]}" oninput="S.acc[accTarget]['${k}']=+this.value;sv()" /></div>`).join('')}
      <select class="sel" onchange="S.acc[accTarget].l=this.value;sv()"><option value="front" ${g.l === 'front' ? 'selected' : ''}>叠在头像前方</option><option value="back" ${g.l === 'back' ? 'selected' : ''}>垫在头像后方</option></select>
    </div>`;
  } else if (p === 'stk') {
    b.innerHTML = `<div class="g-card">
      <div class="row spb">
        <div class="seg-mini">
          <button class="${setStkTab === 'mine' ? 'on' : ''}" onclick="setStkTab='mine';stkTab='mine';renderSetSub('stk')">我的</button>
          <button class="${setStkTab === 'ai' ? 'on' : ''}" onclick="setStkTab='ai';stkTab='ai';renderSetSub('stk')">TA 的</button>
        </div>
        <label class="pill dk up">批量上传<input type="file" accept="image/*" multiple onchange="stkTab=setStkTab;uploadStickers(event)" /></label>
      </div>
      <div id="setStkGrid" class="g3"></div>
    </div>`;
    renderSetStickers();
  } else if (p === 'icons') {
    const keys = [['wx', '微信'], ['th', '剧场'], ['ml', '慢邮'], ['pl', '拍立得'], ['dy', '日记'], ['rc', '小票'], ['wb', '世界书'], ['an', '纪念日'], ['cy', '经期'], ['sr', '收藏'], ['cm', '生图'], ['st', '设置']];
    b.innerHTML = `<div class="g-card">
      <select class="sel" id="icKey">${keys.map(([k, l]) => `<option value="${k}">${l}</option>`).join('')}</select>
      <div class="row">
        <label class="pill dk up">替换图标图片<input type="file" accept="image/*" onchange="upCustomIcon(event)" /></label>
        <button class="pill" onclick="clrCustomIcon()">还原默认线条</button>
      </div>
    </div>`;
  } else if (p === 'pro') {
    b.innerHTML = `<div class="g-card">
      <label class="chk"><span>允许角色主动发消息 / 动态</span><input type="checkbox" ${S.pro.on ? 'checked' : ''} onchange="S.pro.on=this.checked?1:0;sv()" /></label>
      <div class="g2"><div class="rg"><span>检查间隔（分钟）</span><input type="number" class="inp" value="${S.pro.min}" onchange="S.pro.min=Math.max(5,+this.value||45);sv()" /></div><div class="rg"><span>每日上限（次）</span><input type="number" class="inp" value="${S.pro.cap}" onchange="S.pro.cap=Math.max(1,+this.value||6);sv()" /></div></div>
      <button class="pill" onclick="triggerProactive('msg')">测试主动发一条消息</button>
    </div>
    <div class="g-card">
      <b class="lbl">弹窗通知与后台保活</b>
      <label class="chk"><span>浏览器系统弹窗（默认关）</span><input type="checkbox" ${S.ntf ? 'checked' : ''} onchange="if(this.checked&&'Notification'in window)Notification.requestPermission();S.ntf=this.checked?1:0;sv()" /></label>
      <label class="chk"><span>静音音频后台保活（默认关，耗电略增）</span><input type="checkbox" ${S.ka ? 'checked' : ''} onchange="setKeepAlive(this.checked)" /></label>
      <button class="pill" onclick="showBanner('微信','这是一条应用内毛玻璃通知测试～')">测试应用内顶部弹窗</button>
      <div class="hint">应用内顶部横幅默认开启；切后台系统弹窗和保活按需开启（iOS 对后台限制较严）。</div>
    </div>`;
  } else if (p === 'img') {
    const im = S.img;
    b.innerHTML = `<div class="g-card">
      <label class="chk"><span>允许 TA 自主拍照报备</span><input type="checkbox" ${im.on ? 'checked' : ''} onchange="S.img.on=this.checked?1:0;sv()" /></label>
      <input class="inp" value="${esc(im.url)}" placeholder="生图 API 地址（如 /v1/images/generations）" oninput="S.img.url=this.value;sv()" />
      <div class="g2"><input class="inp" type="password" value="${esc(im.key)}" placeholder="生图 Key" oninput="S.img.key=this.value;sv()" /><input class="inp" type="number" value="${im.cap}" placeholder="每日上限" oninput="S.img.cap=+this.value||5;sv()" /></div>
      <select class="sel" onchange="S.img.ratio=this.value;sv()"><option value="1024x1024" ${im.ratio === '1024x1024' ? 'selected' : ''}>1:1（1024×1024）</option><option value="768x1024" ${im.ratio === '768x1024' ? 'selected' : ''}>3:4 竖图</option><option value="1024x768" ${im.ratio === '1024x768' ? 'selected' : ''}>4:3 横图</option></select>
    </div>
    <div class="g-card">
      <div class="row" style="flex-wrap:nowrap;align-items:stretch">
        <label class="ref-box up">${A.ref ? `<img src="${A.ref}" alt="" />` : '参考图'}<input type="file" accept="image/*" onchange="upAsset('ref',event,()=>renderSetSub('img'))" /></label>
        <textarea class="ta" style="min-height:70px" placeholder="固定正面底词" oninput="S.img.base=this.value;sv()">${esc(im.base)}</textarea>
      </div>
      <div class="row spb"><span class="lbl">负面提示词</span>
        <select class="sel" style="width:146px;padding:4px 8px;font-size:11px" onchange="S.img.nm=this.value;sv()">
          <option value="native" ${im.nm === 'native' ? 'selected' : ''}>原生 negative_prompt</option>
          <option value="soft" ${im.nm === 'soft' ? 'selected' : ''}>柔和转写规避</option>
          <option value="off" ${im.nm === 'off' ? 'selected' : ''}>不传负面词</option>
        </select>
      </div>
      <input class="inp" value="${esc(im.neg)}" placeholder="粗硬描边，畸形手，多余手指，水印…" oninput="S.img.neg=this.value;sv()" />
      <div class="row spb">
        <button class="pill" onclick="A.ref=null;idel('ref');renderSetSub('img')">清除参考图</button>
        <button class="pill dk" onclick="testImgGen()">测试拍一张</button>
      </div>
    </div>`;
  } else if (p === 'voc') {
    const a = S.api;
    b.innerHTML = `<div class="g-card">
      <input class="inp" value="${esc(a.tu)}" placeholder="MiniMax T2A 地址" oninput="S.api.tu=this.value;sv()" />
      <div class="g2"><input class="inp" type="password" value="${esc(a.tk)}" placeholder="API Key" oninput="S.api.tk=this.value;sv()" /><input class="inp" value="${esc(a.tg)}" placeholder="GroupId（可选）" oninput="S.api.tg=this.value;sv()" /></div>
      <div class="g2"><input class="inp" value="${esc(a.tm)}" placeholder="模型名" oninput="S.api.tm=this.value;sv()" /><input class="inp" value="${esc(a.tv)}" placeholder="voice_id" oninput="S.api.tv=this.value;sv()" /></div>
      <div class="rg"><span>语速 (${(+a.ts).toFixed(2)}x)</span><input type="range" min="0.7" max="1.4" step="0.02" value="${a.ts}" oninput="S.api.ts=+this.value;sv();renderSetSub('voc')" /></div>
      <label class="chk"><span>点播才生成语音（省余额）</span><input type="checkbox" ${a.lz ? 'checked' : ''} onchange="S.api.lz=this.checked?1:0;sv()" /></label>
      <button class="pill dk" onclick="playVoice({id:'test_'+uid(),kind:'voice',emo:'温柔',text:'你好呀，声音已经连好啦。'})">试听语音</button>
    </div>`;
  } else if (p === 'api') {
    const a = S.api;
    b.innerHTML = `<div class="g-card">
      <b class="lbl">主模型（OpenAI 兼容）</b>
      <input class="inp" value="${esc(a.lb)}" placeholder="API Base URL" oninput="S.api.lb=this.value;sv()" />
      <input class="inp" type="password" value="${esc(a.lk)}" placeholder="API Key" oninput="S.api.lk=this.value;sv()" />
      <input class="inp" value="${esc(a.lm)}" placeholder="模型名" oninput="S.api.lm=this.value;sv()" />
      <label class="chk"><span>线上微信与线下剧场记忆互通</span><input type="checkbox" ${a.xm ? 'checked' : ''} onchange="S.api.xm=this.checked?1:0;sv()" /></label>
      <button class="pill" onclick="testLLM()">测试连接</button>
    </div>
    <div class="g-card">
      <b class="lbl">省钱副模型（可选 · 用于主动消息/日记/回信）</b>
      <input class="inp" value="${esc(a.eb)}" placeholder="副模型 URL" oninput="S.api.eb=this.value;sv()" />
      <input class="inp" type="password" value="${esc(a.ek)}" placeholder="副模型 Key" oninput="S.api.ek=this.value;sv()" />
      <input class="inp" value="${esc(a.em)}" placeholder="轻量模型名" oninput="S.api.em=this.value;sv()" />
      <div class="hint">所有 Key 仅保存在你自己设备的浏览器里，不会上传到仓库。</div>
    </div>`;
  } else if (p === 'css') {
    b.innerHTML = `<div class="g-card">
      <b class="lbl">自定义 CSS</b>
      <textarea class="ta" style="min-height:150px;font-family:ui-monospace,monospace;font-size:11.5px" placeholder="/* 例：修改气泡圆角或字体 */" oninput="S.v.cc=this.value;sv();applyTheme()">${esc(S.v.cc)}</textarea>
      <button class="pill" onclick="S.v.cc='';sv();applyTheme();renderSetSub('css')">清空</button>
    </div>`;
  } else {
    b.innerHTML = `<div class="g-card">
      <div class="row">
        <button class="pill dk" onclick="dl('phone-backup.json',JSON.stringify(S,null,2),'application/json')">导出配置备份</button>
        <label class="pill up">导入备份<input type="file" accept=".json" onchange="impBackup(event)" /></label>
      </div>
      <div class="row">
        <button class="pill dg" onclick="if(confirm('清空全部聊天记录？')){S.rooms.forEach(r=>r.msgs=[]);sv();toast('已清空')}">清空聊天</button>
        <button class="pill dg" onclick="if(confirm('恢复初始默认设置？')){localStorage.removeItem(SK);location.reload()}">恢复默认</button>
      </div>
    </div>`;
  }
}

/* Character Editor Modal */
function openCharEditor(id) {
  const c = id ? getChar(id) : { id: '', name: '', desc: '' };
  openModal(`<b style="font-size:15px">${id ? '编辑角色卡' : '新建角色卡'}</b>
    <input class="inp" id="ecName" value="${esc(c.name)}" placeholder="角色名字" />
    <textarea class="ta" id="ecDesc" style="min-height:110px" placeholder="人设描述、说话习惯、喜好…">${esc(c.desc)}</textarea>
    <div class="row spb">
      ${id && S.chars.length > 1 ? `<button class="pill dg" onclick="S.chars=S.chars.filter(x=>x.id!=='${id}');sv();closePop();renderSetSub('chars')">删除</button>` : '<span></span>'}
      <div class="row"><button class="pill" onclick="closePop()">取消</button><button class="pill dk" onclick="saveCharCard('${id || ''}')">保存</button></div>
    </div>`);
}
function saveCharCard(id) {
  const name = $('ecName').value.trim(); if (!name) return toast('请填写名字');
  const desc = $('ecDesc').value.trim();
  if (id) { const c = getChar(id); c.name = name; c.initial = name.slice(0, 1); c.desc = desc; }
  else S.chars.push({ id: uid(), name, initial: name.slice(0, 1), tint: '#e7edf4', desc });
  sv(); closePop(); renderSetSub('chars'); syncHome(); toast('已保存角色卡');
}

async function renderSetStickers() {
  await loadStickers();
  const g = $('setStkGrid'); if (!g) return;
  const list = S.st[setStkTab] || [];
  g.innerHTML = list.length ? list.map(s => `<div class="stk-cell">
    <img src="${sC[s.id] || ''}" alt="" />
    <input value="${esc(s.n)}" onchange="S.st['${setStkTab}'].find(z=>z.id==='${s.id}').n=this.value;sv()" />
    <button class="hint" onclick="S.st['${setStkTab}']=S.st['${setStkTab}'].filter(z=>z.id!=='${s.id}');idel('st_${s.id}');sv();renderSetStickers()">删</button>
  </div>`).join('') : '<div class="hint" style="grid-column:1/-1;text-align:center;padding:18px">当前分类为空</div>';
}

function upCustomIcon(ev) {
  const f = ev.target.files?.[0]; if (!f) return;
  const k = $('icKey').value, r = new FileReader();
  r.onload = async () => { A.ic[k] = r.result; await iset('ic_' + k, r.result); buildCoreUI(); toast('已替换图标'); };
  r.readAsDataURL(f); ev.target.value = '';
}
async function clrCustomIcon() { const k = $('icKey').value; delete A.ic[k]; await idel('ic_' + k); buildCoreUI(); toast('已还原'); }

async function testLLM() {
  toast('连接测试中…');
  try { const r = await callLLM([{ role: 'user', content: '只回复两个字：连上了' }], 0); toast('成功：' + r.trim().slice(0, 16)); }
  catch (e) { toast('失败：' + e.message); }
}
async function testImgGen() {
  if (!S.img.url || !S.img.key) return toast('请先填写生图地址与 Key');
  try {
    const u = await callImageGen('暖灯照在桌上的热茶杯，柔和傍晚光影');
    if (u) { S.rooms[0].msgs.push({ id: uid(), role: 'ai', who: S.rooms[0].members[0], kind: 'img', src: u, time: nt() }); sv(); toast('测试拍照成功，已放进微信'); }
  } catch (e) { toast('生图失败：' + e.message); }
}
function impBackup(ev) {
  const f = ev.target.files?.[0]; if (!f) return;
  const r = new FileReader();
  r.onload = () => {
    try { S = { ...defState(), ...JSON.parse(r.result) }; sv(); applyTheme(); buildCoreUI(); toast('已恢复备份'); }
    catch { toast('备份文件格式错误'); }
  };
  r.readAsText(f); ev.target.value = '';
}

/* === Boot === */
(async () => {
  buildCoreUI();
  setEnv(S.env || 'day');
  tick();
  setInterval(tick, 15000);
  setInterval(checkProactive, 60000);
  for (const k of ['h', 'm', 'p', 'wall', 'lwall', 'avM', 'avA', 'acM', 'acA', 'ref']) {
    const d = await iget(k.length === 1 ? 'ph_' + k : k);
    if (d) A[k] = d;
  }
  for (const k of ['wx', 'th', 'ml', 'pl', 'dy', 'rc', 'wb', 'an', 'cy', 'sr', 'cm', 'st']) {
    const d = await iget('ic_' + k);
    if (d) A.ic[k] = d;
  }
  buildCoreUI();
  applyTheme();
  renderMusic();
  if (S.sec.on) lockNow();
  else checkProactive();
})();
