/* =========================================================
   小白机 2.0 · settings.js (with Font Mode Switch + MiniMax TTS Diag)
   ========================================================= */
'use strict';

let _setSub = 'main';
let _fetchedModels = [];
let _apiDiagTimer = 0;
let _ttsDiagTimer = 0;

function applyFontMode(mode) {
  const m = mode === 'pixel' ? 'pixel' : 'default';
  S.fontMode = m;
  if ($('shell')) $('shell').dataset.font = m;
  document.body.dataset.font = m;
  saveState();
}

function openSetSub(sub) {
  clearInterval(_apiDiagTimer);
  clearInterval(_ttsDiagTimer);
  _setSub = sub || 'main';
  renderSettings();
}

function openWorkerGuide() {
  openModal(`
    <div class="row spb"><b>20 行 Cloudflare 转发小桥</b><button class="pill" type="button" onclick="closeModal()">关</button></div>
    <div style="font-size:11.5px;color:var(--mu);line-height:1.55">免费注册 Cloudflare Workers → 新建 Worker → 粘入下面代码部署 → 把得到的域名按 <code>https://你的.workers.dev/?url=</code> 填进「跨域转发小桥」。</div>
    <textarea class="ta" id="cfSnippet" style="min-height:150px;font-family:var(--mono);font-size:10.5px" readonly>${esc(CF_WORKER_SNIPPET)}</textarea>
    <button class="pill acc" type="button" onclick="navigator.clipboard?.writeText(CF_WORKER_SNIPPET).finally(()=>toast('已复制 Worker 代码'))">一键复制代码</button>
  `);
}

function saveLockPin(val) {
  const s = String(val || '').trim();
  if (/^\d{4}$/.test(s)) { S.lock.pin = s; saveState(); toast('密码已更新'); }
  else toast('需为 4 位数字');
}

function renderSettings() {
  const v = $('v-set'); if (!v) return;
  const titMap = {
    main:'设置', look:'外观与换肤', api:'API 配置', tts:'语音模型 (MiniMax)',
    img:'生图报备工坊', vol:'声音与音量', chars:'角色卡管理',
    perms:'工具与权限', lock:'锁屏与通知', backup:'备份与主题包', guide:'使用说明'
  };
  v.innerHTML = `
    <div class="hdr">
      <button class="bk hdr-l" type="button" onclick="${_setSub==='main'?'openApp(\'home\')':'openSetSub(\'main\')'}">‹ ${_setSub==='main'?'桌面':'返回'}</button>
      <span class="hdr-c">${titMap[_setSub]||'设置'}</span>
      <span class="hdr-r"></span>
    </div>
    <div class="scroll" id="setBody"></div>`;

  const b = $('setBody');
  if (_setSub === 'main') {
    b.innerHTML = `
      <div class="grp-lbl">连接与角色</div>
      <div class="pbox s-grp">
        <button class="s-row" type="button" onclick="openSetSub('api')"><span class="s-ic" style="background:var(--acc2-soft)">A</span><div class="s-main">API 与拉取模型<small>${S.api.model?esc(S.api.model):'未配置'}</small></div><span class="s-val">›</span></button>
        <button class="s-row" type="button" onclick="openSetSub('chars')"><span class="s-ic" style="background:var(--acc-soft)">卡</span><div class="s-main">角色卡管理<small>新建 / 编辑改名 / 删除 / JSON·PNG 导入</small></div><span class="s-val">${S.chars.length} 张 ›</span></button>
        <button class="s-row" type="button" onclick="openSetSub('tts')"><span class="s-ic" style="background:var(--gold-soft)">音</span><div class="s-main">语音模型 (MiniMax)<small>${S.tts.enabled?'已开启':'未开启'}</small></div><span class="s-val">›</span></button>
        <button class="s-row" type="button" onclick="openSetSub('img')"><span class="s-ic" style="background:#efe6fa">图</span><div class="s-main">生图报备工坊<small>${S.imgApi.enabled?'已开启':'未开启'}</small></div><span class="s-val">›</span></button>
        <button class="s-row" type="button" onclick="openSetSub('perms')"><span class="s-ic" style="background:var(--mint-soft)">权</span><div class="s-main">工具与权限<small>时间 / 天气 / 撤回 / 写信 / 拍照</small></div><span class="s-val">›</span></button>
      </div>
      <div class="grp-lbl">系统与体验</div>
      <div class="pbox s-grp">
        <button class="s-row" type="button" onclick="openSetSub('look')"><span class="s-ic" style="background:var(--acc-soft)">色</span><div class="s-main">外观与整机换肤<small>${esc((PALETTES.find(p=>p.id===S.pal)||PALETTES[0]).name)} · ${S.fontMode==='pixel'?'像素字体':'默认字体'}</small></div><span class="s-val">›</span></button>
        <button class="s-row" type="button" onclick="openSetSub('vol')"><span class="s-ic" style="background:var(--gold-soft)">声</span><div class="s-main">声音与音量<small>音效 / 语音 / 唱片独立 0%–150%</small></div><span class="s-val">›</span></button>
        <button class="s-row" type="button" onclick="openSetSub('lock')"><span class="s-ic" style="background:#e6edf2">锁</span><div class="s-main">锁屏与通知<small>密码 ${esc(S.lock.pin)}</small></div><span class="s-val">›</span></button>
        <button class="s-row" type="button" onclick="openSetSub('backup')"><span class="s-ic" style="background:var(--acc2-soft)">备</span><div class="s-main">备份与主题包<small>更新 APK 前导出配置备份</small></div><span class="s-val">›</span></button>
        <button class="s-row" type="button" onclick="openSetSub('guide')"><span class="s-ic" style="background:#ece4ea">？</span><div class="s-main">使用说明<small>手势、编辑与小技巧</small></div><span class="s-val">›</span></button>
      </div>`;
  } else if (_setSub === 'look') {
    const fm = S.fontMode === 'pixel' ? 'pixel' : 'default';
    b.innerHTML = `
      <div class="pbox" style="padding:13px;display:flex;flex-direction:column;gap:9px">
        <b style="font-size:13px">内置色调</b>
        <div class="row" style="flex-wrap:wrap;gap:7px">${PALETTES.map(p=>`<button type="button" class="pill ${S.pal===p.id?'acc':''}" onclick="applyPalette('${p.id}');renderSettings()"><i style="width:9px;height:9px;border-radius:50%;background:${p.dot};display:block;border:1px solid #fff"></i>${p.name}</button>`).join('')}</div>
      </div>
      <div class="pbox" style="padding:13px;display:flex;flex-direction:column;gap:9px">
        <div class="row spb"><b style="font-size:13px">整机字体</b><span style="font-family:var(--mono);font-size:10px;color:var(--mu)">pixel.ttf</span></div>
        <div class="seg">
          <button type="button" class="${fm==='default'?'on':''}" onclick="applyFontMode('default');renderSettings()">默认字体</button>
          <button type="button" class="${fm==='pixel'?'on':''}" onclick="applyFontMode('pixel');renderSettings()">像素字体</button>
        </div>
      </div>
      <div class="pbox s-grp">
        <button class="s-row" type="button" onclick="pickLockWp()"><div class="s-main">更换锁屏壁纸</div><span class="s-val">›</span></button>
        <button class="s-row" type="button" onclick="pickHomeWp()"><div class="s-main">更换桌面壁纸</div><span class="s-val">›</span></button>
        <button class="s-row" type="button" onclick="S.profile.lockWp=null;S.profile.homeWp=null;saveState();applyWallpapers();toast('已清除壁纸')"><div class="s-main">清除自定义壁纸</div><span class="s-val">›</span></button>
      </div>`;
  } else if (_setSub === 'api') {
    b.innerHTML = `
      <div class="pbox" style="padding:13px;display:flex;flex-direction:column;gap:8px">
        <small style="font-weight:700;color:var(--mu)">主 API 地址（OpenAI 兼容，以 https:// 开头）</small>
        <input class="inp" id="saBase" value="${esc(S.api.base)}" placeholder="https://example.com/v1" onchange="S.api.base=this.value.trim();saveState()" />
        <small style="font-weight:700;color:var(--mu)">API Key（仅存本机）</small>
        <input class="inp" id="saKey" type="password" value="${esc(S.api.key)}" placeholder="sk-..." onchange="S.api.key=this.value.trim();saveState()" />
        <small style="font-weight:700;color:var(--mu)">跨域转发小桥（可选，解决 Failed to fetch / 不稳）</small>
        <div class="row"><input class="inp" id="saProxy" value="${esc(S.api.proxy)}" placeholder="https://worker.workers.dev/?url=" onchange="S.api.proxy=this.value.trim();saveState()" /><button class="pill gold" type="button" onclick="openWorkerGuide()">代码</button></div>
        <small style="font-weight:700;color:var(--mu)">模型名称</small>
        <div class="row"><input class="inp" id="saModel" value="${esc(S.api.model)}" placeholder="拉取选择或手填" onchange="S.api.model=this.value.trim();saveState()" /><button class="pill acc" type="button" onclick="setDoFetchModels()">拉取</button></div>
        <div class="row spb">
          <div class="row" style="gap:6px"><button class="pill soft" type="button" onclick="setDoTestConn()">测试连接</button><button class="pill dg" id="saCancelBtn" style="display:none" type="button" onclick="cancelActiveRequest()">取消</button></div>
          <span style="font-size:10px;color:var(--mu)">22s/95s 超时 · 不限 max_tokens</span>
        </div>
        <div class="diag" id="saDiag" style="white-space:pre-wrap">建议保持开启「流式输出」。若用 本地 APK 易波动，建议挂 GitHub Pages 或配上方 Worker 小桥。</div>
      </div>
      <div class="pbox s-grp">
        <div class="s-row"><div class="s-main">流式输出（stream: true）<small>推荐开启，更稳不易超时</small></div><button class="sw ${S.api.stream?'on':''}" type="button" onclick="S.api.stream=!S.api.stream;this.classList.toggle('on',S.api.stream);saveState()"></button></div>
        <div class="s-row"><div class="s-main">一次调用连发多条（|||）<small>省按次计费额度</small></div><button class="sw ${S.api.burstSplit?'on':''}" type="button" onclick="S.api.burstSplit=!S.api.burstSplit;this.classList.toggle('on',S.api.burstSplit);saveState()"></button></div>
        <div class="s-row"><div class="s-main">语音自动展开转文字</div><button class="sw ${S.api.autoStt?'on':''}" type="button" onclick="S.api.autoStt=!S.api.autoStt;this.classList.toggle('on',S.api.autoStt);saveState()"></button></div>
        <div class="s-row"><div class="s-main">上下文记忆条数<small>越少越快越省流量</small></div><input class="inp" style="width:68px;text-align:center" type="number" min="4" max="60" value="${S.api.maxCtx||24}" onchange="S.api.maxCtx=Math.max(4,Math.min(60,+this.value||24));saveState()" /></div>
      </div>`;
  } else if (_setSub === 'tts') {
    const resolvedEp = typeof buildMiniMaxUrl === 'function' ? buildMiniMaxUrl(S.tts.url, S.tts.groupId) : S.tts.url;
    b.innerHTML = `
      <div class="pbox s-grp">
        <div class="s-row"><div class="s-main">启用 MiniMax 语音合成<small>点播语音条时合成省余额</small></div><button class="sw ${S.tts.enabled?'on':''}" type="button" onclick="S.tts.enabled=!S.tts.enabled;this.classList.toggle('on',S.tts.enabled);saveState()"></button></div>
      </div>
      <div class="pbox" style="padding:13px;display:flex;flex-direction:column;gap:8px">
        <input class="inp" id="ttsUrl" value="${esc(S.tts.url)}" placeholder="https://api.minimaxi.com/v1/t2a_v2" onchange="S.tts.url=this.value.trim();saveState()" />
        <input class="inp" id="ttsKey" type="password" value="${esc(S.tts.key)}" placeholder="MiniMax API Key" onchange="S.tts.key=this.value.trim();saveState()" />
        <input class="inp" id="ttsGid" value="${esc(S.tts.groupId)}" placeholder="GroupId（可选）" onchange="S.tts.groupId=this.value.trim();saveState()" />
        <input class="inp" id="ttsModel" value="${esc(S.tts.model)}" placeholder="speech-2.8-hd / speech-2.8-turbo" onchange="S.tts.model=this.value.trim();saveState()" />
        <input class="inp" id="ttsVid" value="${esc(S.tts.voiceId)}" placeholder="voice_id" onchange="S.tts.voiceId=this.value.trim();saveState()" />
        <div class="row spb"><span>语速 ${S.tts.speed}</span><input id="ttsSpeed" type="range" min="0.7" max="1.4" step="0.02" value="${S.tts.speed}" oninput="S.tts.speed=+this.value;this.previousElementSibling.textContent='语速 '+this.value;saveState()" /></div>
        <button class="pill acc" type="button" onclick="testTtsBtn()">试听测试</button>
        <div class="diag" id="ttsDiag" style="white-space:pre-wrap;word-break:break-all">实际请求地址：${esc(resolvedEp)}</div>
      </div>`;
  } else if (_setSub === 'img') {
    b.innerHTML = `
      <div class="pbox s-grp"><div class="s-row"><div class="s-main">启用生图报备工坊</div><button class="sw ${S.imgApi.enabled?'on':''}" type="button" onclick="S.imgApi.enabled=!S.imgApi.enabled;this.classList.toggle('on',S.imgApi.enabled);saveState()"></button></div></div>
      <div class="pbox" style="padding:13px;display:flex;flex-direction:column;gap:8px">
        <input class="inp" value="${esc(S.imgApi.base)}" placeholder="生图 API 地址" onchange="S.imgApi.base=this.value.trim();saveState()" />
        <input class="inp" type="password" value="${esc(S.imgApi.key)}" placeholder="API Key" onchange="S.imgApi.key=this.value.trim();saveState()" />
        <input class="inp" value="${esc(S.imgApi.model)}" placeholder="模型名" onchange="S.imgApi.model=this.value.trim();saveState()" />
        <small style="font-weight:700;color:var(--mu)">固定正面底词</small>
        <textarea class="ta" style="min-height:60px" onchange="S.imgApi.basePrompt=this.value;saveState()">${esc(S.imgApi.basePrompt)}</textarea>
        <small style="font-weight:700;color:var(--mu)">负面提示词（独立槽）</small>
        <input class="inp" value="${esc(S.imgApi.negPrompt)}" onchange="S.imgApi.negPrompt=this.value;saveState()" />
        <small style="font-weight:700;color:var(--mu)">负面提示词传递方式</small>
        <select class="inp" onchange="S.imgApi.negMode=this.value;saveState()">
          <option value="native" ${S.imgApi.negMode==='native'?'selected':''}>native（negative_prompt）</option>
          <option value="soft" ${S.imgApi.negMode==='soft'?'selected':''}>soft（拼入 avoid）</option>
          <option value="off" ${S.imgApi.negMode==='off'?'selected':''}>不传递</option>
        </select>
        <div class="row spb"><span style="font-size:12px">每日上限（张）</span><input class="inp" style="width:80px;text-align:center" type="number" value="${S.imgApi.dailyLimit}" onchange="S.imgApi.dailyLimit=Math.max(0,+this.value||0);saveState()" /></div>
        <button class="pill soft" type="button" onclick="pickImgRef()">${S.imgApi.refMedia?'已设参考图（点换）':'上传参考图'}</button>
      </div>`;
  } else if (_setSub === 'vol') {
    b.innerHTML = `
      <div class="pbox" style="padding:14px;display:flex;flex-direction:column;gap:14px">
        ${[['sfx','游戏音效','coin'],['voc','语音消息','pop'],['mus','唱片音乐','win']].map(([k,l,s])=>`
          <div>
            <div class="row spb" style="margin-bottom:6px"><b style="font-size:13px">${l}</b><span id="vl_${k}" style="font-family:var(--mono);font-size:11.5px;color:var(--acc-dk);font-weight:700">${S.vol[k]}%</span></div>
            <div class="vol-ctrl"><input type="range" min="0" max="150" value="${S.vol[k]}" style="--pct:${S.vol[k]/150*100}%" oninput="S.vol['${k}']=+this.value;$('vl_${k}').textContent=this.value+'%';this.style.setProperty('--pct',(this.value/150*100)+'%');saveState()" /><button class="pill gold" style="padding:3px 9px;font-size:10.5px" type="button" onclick="sfx('${s}')">试听</button></div>
          </div>`).join('')}
        <div class="row spb" style="padding-top:6px;border-top:1.5px dashed var(--sh)"><b>全部静音</b><button class="sw ${S.vol.muted?'on':''}" type="button" onclick="S.vol.muted=!S.vol.muted;this.classList.toggle('on',S.vol.muted);saveState()"></button></div>
      </div>`;
  } else if (_setSub === 'chars') {
    b.innerHTML = `
      <div class="row spb"><button class="pill acc" style="flex:1" type="button" onclick="openCharEditor(null)">+ 新建角色卡</button><button class="pill gold" style="flex:1" type="button" onclick="importCharCard()">导入 JSON / PNG</button></div>
      ${S.chars.length ? S.chars.map(c => `
        <div class="pbox row" style="padding:11px 12px;gap:10px;cursor:pointer" onclick="openCharEditor('${c.id}')">
          <div class="av" id="chav_${c.id}">${esc(c.name.slice(0,1))}</div>
          <div style="flex:1;min-width:0">
            <b style="display:block;font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(c.name)}</b>
            <small style="color:var(--mu);font-size:10.5px;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc((c.desc||'').slice(0,26))}</small>
          </div>
          <button class="pill soft" style="padding:4px 9px;font-size:10.5px" type="button" onclick="event.stopPropagation();openCharEditor('${c.id}')">编辑</button>
          <button class="pill acc" style="padding:4px 9px;font-size:10.5px" type="button" onclick="event.stopPropagation();chatWithChar('${c.id}')">聊</button>
        </div>`).join('') : '<div class="pbox" style="padding:20px;text-align:center;color:var(--mu);font-size:12px">默认干净空库</div>'}`;
    S.chars.forEach(c => { if (c.avMedia) idbGet(c.avMedia).then(u => { const el=$('chav_'+c.id); if(el&&u) el.innerHTML=`<img src="${u}" alt=""/>`; }); });
  } else if (_setSub === 'perms') {
    const items = [['time','读取当前时间'],['weather','读取窗景天气'],['period','读取经期记录'],['worldbook','挂载世界书'],['recall','允许主动撤回'],['photo','允许主动拍照'],['voice','允许语音条'],['sticker','允许发表情'],['redpacket','允许发红包'],['letter','允许主动来信']];
    b.innerHTML = `<div class="pbox s-grp">${items.map(([k,l])=>`<div class="s-row"><div class="s-main">${l}</div><button class="sw ${S.perms[k]?'on':''}" type="button" onclick="S.perms['${k}']=!S.perms['${k}'];this.classList.toggle('on',S.perms['${k}']);saveState()"></button></div>`).join('')}</div>`;
  } else if (_setSub === 'lock') {
    b.innerHTML = `<div class="pbox s-grp">
      <div class="s-row"><div class="s-main">启动先进入锁屏</div><button class="sw ${S.lock.on?'on':''}" type="button" onclick="S.lock.on=!S.lock.on;this.classList.toggle('on',S.lock.on);saveState()"></button></div>
      <div class="s-row"><div class="s-main">锁屏使用浅色文字<small>配深色写真壁纸</small></div><button class="sw ${S.lock.lightTxt?'on':''}" type="button" onclick="toggleLockTone();this.classList.toggle('on',S.lock.lightTxt)"></button></div>
      <div class="s-row"><div class="s-main">后台静音保活</div><button class="sw ${S.keepAlive?'on':''}" type="button" onclick="S.keepAlive=!S.keepAlive;setKeepAlive(S.keepAlive);this.classList.toggle('on',S.keepAlive);saveState()"></button></div>
    </div>
    <div class="pbox row spb" style="padding:12px 13px"><b>修改锁屏密码（4位）</b><input class="inp" style="width:96px;text-align:center;font-family:var(--mono)" maxlength="4" value="${esc(S.lock.pin)}" onchange="saveLockPin(this.value)" /></div>
    <button class="pill acc" type="button" onclick="showLock()">立即锁屏预览</button>`;
  } else if (_setSub === 'backup') {
    b.innerHTML = `<div class="pbox s-grp">
      <button class="s-row" type="button" onclick="exportFullBackup()"><div class="s-main">导出完整配置备份 JSON</div><span class="s-val">›</span></button>
      <button class="s-row" type="button" onclick="exportThemePack()"><div class="s-main">导出公开主题包（自动去 Key/照片）</div><span class="s-val">›</span></button>
      <button class="s-row" type="button" onclick="importBackupFile()"><div class="s-main">导入配置备份</div><span class="s-val">›</span></button>
      <button class="s-row" type="button" onclick="resetAllData()"><div class="s-main" style="color:#a82e4a">重置全部数据</div><span class="s-val">›</span></button>
    </div>`;
  } else if (_setSub === 'guide') {
    b.innerHTML = `<div class="pbox" style="padding:14px;font-size:12.5px;line-height:1.85">
      <div>• <b>锁屏</b>：底部上滑输密码（默认 <code>0101</code>），右上切深/浅字。</div>
      <div>• <b>桌面</b>：左右滑动多页，长按图标进入抖动即可直接拖拽换位，拖到屏幕边缘自动翻页。</div>
      <div>• <b>多任务后台</b>：按住最底部横杠上滑打开层叠卡片，上滑卡片关闭。</div>
      <div>• <b>自定义字体</b>：将字体命名为 <code>pixel.ttf</code> 放入与 <code>index.html</code> 同目录，在「外观与换肤」里即可随时切换。</div>
    </div>`;
  }
}

function pickLockWp() { pickFiles('img', false, async f => { const u = await compressImageFile(f, 1080, 0.84); if (!u) return; S.profile.lockWp = await saveMediaDataUrl(u, 'lkw'); saveState(); applyWallpapers(); toast('已设锁屏壁纸'); }); }
function pickHomeWp() { pickFiles('img', false, async f => { const u = await compressImageFile(f, 1080, 0.84); if (!u) return; S.profile.homeWp = await saveMediaDataUrl(u, 'hmw'); saveState(); applyWallpapers(); toast('已设桌面壁纸'); }); }
function pickImgRef() { pickFiles('img', false, async f => { const u = await compressImageFile(f, 720, 0.84); if (!u) return; S.imgApi.refMedia = await saveMediaDataUrl(u, 'ref'); saveState(); toast('已上传参考图'); }); }
function importBackupFile() { pickFiles('json', false, async f => { try { const d = JSON.parse(await f.text()); S = deepMerge(makeDefaultState(), d); saveState(true); location.reload(); } catch { toast('备份格式无效'); } }); }
function resetAllData() { if (confirm('清空全部本地数据并还原初始状态？')) { localStorage.removeItem(STORE_KEY); location.reload(); } }

function testTtsBtn() {
  if ($('ttsUrl'))   S.tts.url     = $('ttsUrl').value.trim();
  if ($('ttsKey'))   S.tts.key     = $('ttsKey').value.trim();
  if ($('ttsGid'))   S.tts.groupId = $('ttsGid').value.trim();
  if ($('ttsModel')) S.tts.model   = $('ttsModel').value.trim();
  if ($('ttsVid'))   S.tts.voiceId = $('ttsVid').value.trim();
  if ($('ttsSpeed')) S.tts.speed   = +$('ttsSpeed').value || 1.0;
  saveState();
  const resolvedEp = typeof buildMiniMaxUrl === 'function' ? buildMiniMaxUrl(S.tts.url, S.tts.groupId) : S.tts.url;
  const diag = $('ttsDiag');
  clearInterval(_ttsDiagTimer);
  const t0 = Date.now();
  if (diag) { diag.className = 'diag'; diag.textContent = `正在合成测试语音（0s）…\n实际地址：${resolvedEp}`; }
  _ttsDiagTimer = setInterval(() => {
    const s = Math.floor((Date.now() - t0) / 1000);
    if ($('ttsDiag')) $('ttsDiag').textContent = `正在合成测试语音（${s}s）…\n实际地址：${resolvedEp}`;
  }, 500);
  synthesizeMiniMax('你好，这是一条测试语音。', '', { force: true })
    .then(m => {
      clearInterval(_ttsDiagTimer); _ttsDiagTimer = 0;
      if (!m) { if ($('ttsDiag')) { $('ttsDiag').className = 'diag err'; $('ttsDiag').textContent = '未生成音频'; } return; }
      idbGet(m).then(u => {
        const a = new Audio(u); a.volume = Math.min(1, (S.vol.voc || 100) / 100); a.play().catch(() => {});
        if ($('ttsDiag')) { $('ttsDiag').className = 'diag ok'; $('ttsDiag').textContent = `合成成功！已开始播放。\n实际地址：${resolvedEp}`; }
        toast('合成成功');
      });
    })
    .catch(e => {
      clearInterval(_ttsDiagTimer); _ttsDiagTimer = 0;
      if ($('ttsDiag')) { $('ttsDiag').className = 'diag err'; $('ttsDiag').textContent = e.message; }
      toast('语音连接失败，见下方详情');
    });
}

function chatWithChar(cid) { const ch = S.chars.find(x => x.id === cid); if (!ch) return; const rm = ensureRoomForChar(ch); openApp('wx'); enterRoom(rm.id); }

function startDiagClock(prefix) {
  clearInterval(_apiDiagTimer);
  const t0 = Date.now(), d = $('saDiag'), cb = $('saCancelBtn');
  if (cb) cb.style.display = 'inline-flex';
  if (d) { d.className = 'diag'; d.textContent = `${prefix}（0s）…`; }
  _apiDiagTimer = setInterval(() => {
    const s = Math.floor((Date.now() - t0) / 1000);
    if ($('saDiag')) $('saDiag').textContent = `${prefix}（已等待 ${s}s）…`;
  }, 500);
}
function stopDiagClock() { clearInterval(_apiDiagTimer); _apiDiagTimer = 0; if ($('saCancelBtn')) $('saCancelBtn').style.display = 'none'; }

async function setDoFetchModels() {
  S.api.base = $('saBase').value.trim(); S.api.key = $('saKey').value.trim(); S.api.proxy = $('saProxy').value.trim(); saveState();
  startDiagClock('正在拉取 /v1/models');
  try {
    _fetchedModels = await apiFetchModels(S.api); stopDiagClock();
    if ($('saDiag')) { $('saDiag').className = 'diag ok'; $('saDiag').textContent = `拉取成功，共 ${_fetchedModels.length} 个模型。`; }
    openModal(`<b>选择模型（${_fetchedModels.length}）</b><input class="inp" id="mfQ" placeholder="搜索…" oninput="filterMList()" /><div id="mfList" style="max-height:240px;overflow-y:auto;display:flex;flex-direction:column;gap:5px"></div>`);
    filterMList();
  } catch (e) { stopDiagClock(); if ($('saDiag')) { $('saDiag').className = 'diag err'; $('saDiag').textContent = e.message; } }
}
function filterMList() {
  const q = ($('mfQ')?.value || '').trim().toLowerCase(), box = $('mfList'); if (!box) return;
  box.innerHTML = _fetchedModels.filter(m => !q || m.toLowerCase().includes(q)).slice(0, 100).map(m =>
    `<button class="pill" style="justify-content:flex-start;font-family:var(--mono);font-size:11px" type="button" onclick="pickModelId('${esc(m).replace(/'/g, "\\'")}')">${esc(m)}</button>`).join('');
}
function pickModelId(m) { S.api.model = m; saveState(); if ($('saModel')) $('saModel').value = m; closeModal(); }

async function setDoTestConn() {
  S.api.base = $('saBase').value.trim(); S.api.key = $('saKey').value.trim(); S.api.model = $('saModel').value.trim(); S.api.proxy = $('saProxy').value.trim(); saveState();
  startDiagClock(`正在测试对话（${S.api.stream?'流式':'非流式'}）`);
  try {
    const out = await callLLM([{ role:'user', content:'只回复两个字：连上了' }], { stream: S.api.stream, timeoutMs: 35000 });
    stopDiagClock();
    if ($('saDiag')) { $('saDiag').className = 'diag ok'; $('saDiag').textContent = `连接成功！返回：「${out.trim().slice(0, 40)}」`; }
  } catch (e) { stopDiagClock(); if ($('saDiag')) { $('saDiag').className = 'diag err'; $('saDiag').textContent = e.message; } }
}

function openCharEditor(charId) {
  const existing = charId ? S.chars.find(c => c.id === charId) : null;
  let avMid = existing ? existing.avMedia : null;
  openModal(`
    <div class="row spb"><b>${existing?'编辑角色卡':'新建角色卡'}</b><button class="pill" type="button" onclick="closeModal()">关</button></div>
    <input class="inp" id="ceName" value="${esc(existing?.name||'')}" placeholder="角色名字" />
    <textarea class="ta" id="ceDesc" style="min-height:66px" placeholder="角色设定 / 背景">${esc(existing?.desc||'')}</textarea>
    <input class="inp" id="cePers" value="${esc(existing?.personality||'')}" placeholder="性格关键词（可选）" />
    <input class="inp" id="ceFirst" value="${esc(existing?.firstMes||'')}" placeholder="开场白（可选）" />
    <textarea class="ta" id="ceSys" style="min-height:56px" placeholder="补充系统提示词（可选）">${esc(existing?.sysPrompt||'')}</textarea>
    <div class="row spb">
      <button class="pill soft" type="button" id="ceAvBtn">${avMid?'更换头像':'上传头像'}</button>
      <div class="row" style="gap:6px">
        ${existing?`<button class="pill dg" type="button" id="ceDelBtn">删除</button>`:''}
        <button class="pill acc" type="button" id="ceSaveBtn">保存</button>
      </div>
    </div>`);
  $('ceAvBtn').onclick = () => pickFiles('img', false, async f => {
    const u = await compressImageFile(f, 360, 0.85);
    if (u) { avMid = await saveMediaDataUrl(u, 'cav'); $('ceAvBtn').textContent = '头像已选'; toast('头像已选中，点保存生效'); }
  });
  $('ceSaveBtn').onclick = () => {
    const name = $('ceName').value.trim(); if (!name) return toast('请填写名字');
    if (existing) {
      existing.name = name; existing.desc = $('ceDesc').value.trim();
      existing.personality = $('cePers').value.trim(); existing.firstMes = $('ceFirst').value.trim();
      existing.sysPrompt = $('ceSys').value.trim(); existing.avMedia = avMid;
      S.rooms.forEach(r => { if (!r.isGroup && r.charId === existing.id) r.name = name; });
      toast(`已保存「${name}」`);
    } else {
      const ch = { id:uid('ch'), name, desc:$('ceDesc').value.trim(), personality:$('cePers').value.trim(), scenario:'', firstMes:$('ceFirst').value.trim(), sysPrompt:$('ceSys').value.trim(), avMedia:avMid };
      S.chars.push(ch); ensureRoomForChar(ch); toast(`已创建「${name}」`);
    }
    saveState(); closeModal(); renderSettings();
  };
  if (existing && $('ceDelBtn')) {
    $('ceDelBtn').onclick = () => {
      if (!confirm(`确定删除角色卡「${existing.name}」及其私聊会话吗？`)) return;
      S.chars = S.chars.filter(x => x.id !== existing.id);
      S.rooms = S.rooms.filter(r => r.isGroup || r.charId !== existing.id);
      if (!S.rooms.find(r => r.id === S.activeRoom)) S.activeRoom = S.rooms[0]?.id || null;
      saveState(); closeModal(); renderSettings(); toast('已删除角色卡');
    };
  }
}

function importCharCard() {
  pickFiles('card', false, async f => {
    try {
      let obj = null;
      if (/\.png$/i.test(f.name) || f.type === 'image/png') obj = parsePngCharaChunk(await f.arrayBuffer());
      else obj = JSON.parse(await f.text());
      if (looksLikeWorldbookJson(obj)) {
        openModal(`<b>这是世界书文件哦</b><div style="font-size:12.5px;line-height:1.65;color:var(--mu)">检测到「${esc(f.name)}」是世界书格式，不是角色卡～要帮你直接导入到「世界书架」吗？</div><div class="row spb"><button class="pill" type="button" onclick="closeModal()">取消</button><button class="pill acc" type="button" id="moveWbBtn">导进世界书架</button></div>`);
        $('moveWbBtn').onclick = () => {
          const entries = extractWBEntries(obj);
          S.wb.books.unshift({ id:uid('bk'), name: String(obj.name || f.name.replace(/\.json$/i,'')), on:true, open:false, entries });
          saveState(); closeModal(); toast(`已导入「世界书」(${entries.length}条)`);
        };
        return;
      }
      const ch = normalizeCharCard(obj, f.name.replace(/\.[^.]+$/,''));
      if (/\.png$/i.test(f.name)) { const u = await compressImageFile(f, 420, 0.85); if (u) ch.avMedia = await saveMediaDataUrl(u, 'cav'); }
      S.chars.push(ch);
      if (ch.bookEntries && ch.bookEntries.length) S.wb.books.unshift({ id:uid('bk'), name: ch.name + ' · 附带书', on:true, open:false, entries: ch.bookEntries });
      ensureRoomForChar(ch); saveState(); renderSettings(); toast(`已导入「${ch.name}」`);
    } catch (e) { toast(e.message || '导入失败'); }
  });
}

function onAppOpened(id) {
  if (id === 'home') renderHome();
  else if (id === 'wx') renderWX();
  else if (id === 'music') renderMusicApp();
  else if (id === 'mail') renderMail();
  else if (id === 'store') renderStore();
  else if (id === 'wb') renderWB();
  else if (id === 'gal') renderGal();
  else if (id === 'pol') renderPol();
  else if (id === 'rcpt') renderRcpt();
  else if (id === 'diary') renderDiary();
  else if (id === 'anniv') renderAnniv();
  else if (id === 'period') renderPeriod();
  else if (id === 'wallet') renderWallet();
  else if (id === 'tb') renderTB();
  else if (id === 'mt') renderMT();
  else if (id === 'xhs') renderXHS();
  else if (id === 'wbapp') renderWBApp();
  else if (id === 'pancake') renderPancake();
  else if (id === 'g2048') renderG2048();
  else if (id === 'gms') renderGMS();
  else if (id === 'gsl') renderGSL();
  else if (id === 'gbj') renderGBJ();
  else if (id === 'ghz') renderGHZ();
  else if (id === 'gnono') renderGNon();
  else if (id === 'gmem') renderGMem();
  else if (id === 'gfl') renderGFL();
  else if (id === 'gai') renderGAI();
  else if (id === 'set') renderSettings();
}

(function boot() {
  applyPalette(S.pal);
  applyFontMode(S.fontMode);
  applyChatCss();
  applyWallpapers();
  buildPinPad();
  bindLockSwipe();
  bindHomeBarGesture();
  bindFloatVinylDrag();
  renderHome();
  updateClock();
  setInterval(updateClock, 15000);
  refreshLockNotif();
  syncMusicUI();

  if (!S.lock.on) { $('lockLayer').classList.add('unlocked'); $('shell').classList.remove('is-locked'); }
  if (S.keepAlive) setKeepAlive(true);

  setTimeout(() => {
    const sp = $('splash');
    if (sp) { sp.classList.add('done'); setTimeout(() => sp.remove(), 460); }
  }, 1050);
})();
