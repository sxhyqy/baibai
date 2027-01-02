/* =========================================================
   咔哒机 · living.js
   1. 真·代付联动（请求触发回复 + [payok]/[payno] 改卡状态记订单）
      & 互相送礼（[gift:物品|店名|tb或mt|价格] + 微信 + 面板送礼物）
   2. 非秒回 · 真人感延迟回复 + 连发合并省钱 + 临送达「正在输入…」
   3. 主动陪读（真书房翻章）& 主动陪看（本地视频播满 N 分钟截帧/字幕）
      可分别开关弹幕 / 批注评论 / 微信消息，并设每场上限防烧额度
   ========================================================= */
'use strict';

(function injectLivingStyles() {
  if ($('livingCss')) return;
  const st = document.createElement('style');
  st.id = 'livingCss';
  st.textContent = `
    .lv-typing{display:none;align-items:center;justify-content:center;gap:5px;padding:3px 10px;background:rgba(255,255,255,.88);border-bottom:1.4px solid var(--sh);font-size:10.5px;color:var(--mu);font-weight:700;flex-shrink:0}
    .lv-typing.on{display:flex}
    .lv-typing i{width:4px;height:4px;border-radius:50%;background:var(--acc);display:block;animation:lvDot 1s ease-in-out infinite}
    .lv-typing i:nth-child(2){animation-delay:.18s}
    .lv-typing i:nth-child(3){animation-delay:.36s}
    @keyframes lvDot{0%,100%{opacity:.28;transform:translateY(0)}50%{opacity:1;transform:translateY(-2px)}}
    .lv-gift{width:232px;border-radius:13px;overflow:hidden;background:var(--paper);border:2px solid var(--line);box-shadow:2px 3px 0 var(--sh);cursor:pointer}
    .lv-g-hd{padding:6px 10px;background:linear-gradient(135deg,#fde5ed,#fff3d6);font-size:10px;font-weight:800;color:var(--acc-dk);display:flex;justify-content:space-between;border-bottom:1.5px dashed var(--sh)}
    .lv-g-bd{padding:10px;display:flex;align-items:center;gap:10px}
    .lv-g-ic{width:42px;height:42px;border-radius:11px;border:1.8px solid var(--line);display:flex;align-items:center;justify-content:center;font-weight:800;font-size:12px;color:var(--line);flex-shrink:0}
    .lv-g-ft{padding:5px 10px;background:var(--bar);border-top:1.4px solid var(--pill);display:flex;justify-content:space-between;align-items:center;font-size:10px;color:var(--mu)}
    .lv-g-ft button{font-size:10.5px;font-weight:700;color:var(--acc-dk)}
    .lv-pill-on{background:var(--acc-soft)!important;color:var(--acc-dk)!important;border-color:var(--acc)!important}
    .pfm-card.declined .pfm-hd{background:#f2ecee;color:var(--mu)}
    .pfm-card.paid .pfm-hd{background:var(--mint-soft);color:#276b4a}
  `;
  document.head.appendChild(st);
})();

ICON_SVG.gift = '<rect x="3.5" y="8" width="17" height="4" rx="1.2"/><path d="M5.5 12v7a1.5 1.5 0 0 0 1.5 1.5h10a1.5 1.5 0 0 0 1.5-1.5v-7M12 8v12.5M12 8C10 8 7.5 7 7.5 5.2A1.8 1.8 0 0 1 11 4.5C11.7 5.2 12 8 12 8zm0 0c2 0 4.5-1 4.5-2.8a1.8 1.8 0 0 0-3.5-.7C12.3 5.2 12 8 12 8z"/>';
PLUS_ICO.gift = ICON_SVG.gift;

/* ---------- Default State ---------- */
function lvEnsureState() {
  if (!S.living || typeof S.living !== 'object') S.living = {};
  const d = S.living;
  if (!d.delayMode) d.delayMode = 'casual';   // instant | casual | busy | custom
  if (d.delayMin == null) d.delayMin = 4;
  if (d.delayMax == null) d.delayMax = 15;
  if (d.typingLeadSec == null) d.typingLeadSec = 3;
  if (d.mergeOn == null) d.mergeOn = true;
  if (d.giftOn == null) d.giftOn = true;
  if (!d.coRead || typeof d.coRead !== 'object') {
    d.coRead = { on:false, toNote:true, toWx:true, maxPerSession:3 };
  }
  if (!d.coWatch || typeof d.coWatch !== 'object') {
    d.coWatch = { on:false, intervalMin:8, toDanmu:true, toLog:true, toWx:false, sendFrame:true, maxPerSession:4 };
  }
}
lvEnsureState();

/* ---------- Runtime Helpers ---------- */
function lvDelayRange() {
  lvEnsureState();
  const l = S.living;
  if (l.delayMode === 'instant') return [0, 0];
  if (l.delayMode === 'casual')  return [4, 15];
  if (l.delayMode === 'busy')    return [20, 90];
  const mn = Math.max(0, Number(l.delayMin) || 0);
  const mx = Math.max(mn, Number(l.delayMax) || mn);
  return [mn, mx];
}
function lvDelayLabel() {
  const [mn, mx] = lvDelayRange();
  return mx === 0 ? '秒回' : `${mn}–${mx}s`;
}
function lvIsViewingRoom(roomId) {
  return curApp === 'wx' && _wxInRoom && S.activeRoom === roomId && !$('novelOv')?.classList.contains('on');
}
function lvCreateOrderFromGift(app, title, store, amt) {
  const ts = Date.now(), nAmt = Math.max(0, Number(amt) || 0);
  if (app === 'mt') {
    const etaMin = 20 + Math.floor(Math.random() * 14);
    S.orders.unshift({
      id: uid('od'), app: 'mt', title: (store ? store + ' · ' : '') + title,
      amt: nAmt, etaMin, sentStep: 0, ts,
      logs: [{ t: hmNow(new Date(ts)), who: '美团通知', txt: `对方已下单，预计 ${hmNow(new Date(ts + etaMin * 60000))} 送达` }]
    });
  } else {
    if (typeof socCreateTbOrder === 'function') {
      socCreateTbOrder((store ? store + ' · ' : '') + title, nAmt);
    } else {
      const code = '3-2-' + String(Math.floor(1000 + Math.random() * 8999));
      S.orders.unshift({ id: uid('od'), app: 'tb', title: (store ? store + ' · ' : '') + title, amt: nAmt, arrDays: 3, code, picked: false, sentStep: 0, ts, logs: [{ t: '今天', who: '淘宝物流', txt: '已下单，预计明天发货' }] });
    }
  }
}

/* ---------- 1. Real Pay-for-me + Mutual Gift Protocol ---------- */
const _lvOrigMsgPreviewText = msgPreviewText;
window.msgPreviewText = function(m) {
  if (!m) return '';
  if (m.kind === 'pfm') {
    const st = m.paid ? '已付款' : (m.declined ? '暂未付' : '待付款');
    return `[代付请求] ${m.title} ¥${Number(m.amt || 0).toFixed(2)}（${st}）`;
  }
  if (m.kind === 'gift') {
    return `[${m.role === 'me' ? '送给TA的礼物' : '送你的礼物'}] ${m.title}${m.store ? '（' + m.store + '）' : ''}`;
  }
  return _lvOrigMsgPreviewText(m);
};

const _lvOrigBuildSysPrompt = buildSystemPrompt;
window.buildSystemPrompt = function(room, mode = 'online', userText = '') {
  let base = _lvOrigBuildSysPrompt(room, mode, userText);
  lvEnsureState();
  if (mode === 'online' && S.living.giftOn !== false) {
    const hasPendingPfm = (room?.msgs || []).some(m => m.kind === 'pfm' && m.role === 'me' && !m.paid && !m.declined);
    const extras = [];
    if (hasPendingPfm) {
      extras.push('用户有一张待付款的代付卡片：若你决定帮 TA 付款，回复里附带 [payok]；若你想先逗逗 TA 或暂时婉拒，附带 [payno]。');
    }
    extras.push('想主动给用户点外卖或买小物送惊喜时，可附带 [gift:物品名|店名|tb或mt|价格数字]（tb 走快递送达出取件码，mt 走外卖分钟倒计时）。');
    base += '\n\n' + extras.join('\n');
  }
  return base;
};

/* Override appendPayForMeCard so it immediately notifies TA and triggers a reply! */
window.appendPayForMeCard = function(app, title, amt, bg, lbl) {
  const r = getActiveRoom();
  if (!r) { toast('请先添加角色卡'); return false; }
  r.msgs.push({
    id: uid('m'), role: 'me', kind: 'pfm',
    app, title, amt: Number(amt) || 0, bg, lbl,
    paid: false, declined: false, ts: Date.now()
  });
  saveState();
  openApp('wx');
  enterRoom(r.id);
  toast('已发出代付卡片');
  if (S.api.base && S.api.key && S.api.model) triggerAIReply(false);
  return true;
};

/* Allow user to send a gift to TA from WeChat + panel */
function lvOpenSendGiftModal() {
  const r = getActiveRoom(); if (!r) return toast('请先添加角色卡');
  const goods = (S.tbGoods || []).slice(0, 6);
  const foods = (S.mtStores || []).slice(0, 3).map(st => ({ store: st.n, n: st.items[0]?.n || '招牌小吃', p: st.items[0]?.p || 24, app: 'mt', bg: st.bg, lbl: st.zh || '餐' }));
  openModal(`
    <div class="row spb"><b>送 ${esc(r.name)} 一份礼物</b><button class="pill" type="button" onclick="closeModal()">关</button></div>
    <div class="row" style="gap:6px"><input class="inp" id="lvGiftName" placeholder="礼物名称" /><input class="inp" id="lvGiftAmt" type="number" style="width:78px" value="38" placeholder="¥" /></div>
    <input class="inp" id="lvGiftNote" placeholder="带一句话（可选）" />
    <div class="row spb" style="gap:6px">
      <button class="pill acc" style="flex:1" type="button" id="lvGiftSendCustom">送出</button>
    </div>
    <div style="max-height:190px;overflow-y:auto;display:flex;flex-direction:column;gap:6px;padding-top:4px;border-top:1.5px dashed var(--pill)">
      ${foods.map((it, i) => `<button class="pbox row spb" style="padding:8px 10px;text-align:left" type="button" data-gf="mt_${i}"><div style="min-width:0;flex:1"><b style="font-size:12px;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(it.n)}</b><small style="color:var(--mu);font-size:10px">${esc(it.store)}</small></div><span style="font-family:var(--mono);color:#d96c1f;font-weight:800">¥${it.p}</span></button>`).join('')}
      ${goods.map((g, i) => `<button class="pbox row spb" style="padding:8px 10px;text-align:left" type="button" data-gf="tb_${i}"><div style="min-width:0;flex:1"><b style="font-size:12px;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(g.n)}</b><small style="color:var(--mu);font-size:10px">${esc(g.store||'淘宝')}</small></div><span style="font-family:var(--mono);color:#ff4c29;font-weight:800">¥${g.p}</span></button>`).join('')}
    </div>`);

  const doSend = (app, title, store, amt, bg, lbl) => {
    const note = $('lvGiftNote')?.value.trim() || '';
    addBill('out', `送给${r.name} · ${title}`, amt, '礼物');
    r.msgs.push({ id:uid('m'), role:'me', kind:'gift', app, title, store, amt:Number(amt)||0, bg, lbl, note, ts:Date.now() });
    saveState(); closeModal(); sfx('coin'); renderChatMessages(); toast('已送出礼物');
    if (S.api.base && S.api.key && S.api.model) triggerAIReply(false);
  };
  $('lvGiftSendCustom').onclick = () => {
    const title = $('lvGiftName').value.trim(); if (!title) return toast('先写礼物名');
    doSend('tb', title, '心意小铺', Number($('lvGiftAmt').value) || 0, 'linear-gradient(145deg,#fde5ed,#fff3d6)', '礼');
  };
  document.querySelectorAll('[data-gf]').forEach(btn => {
    btn.onclick = () => {
      const [kind, idx] = btn.dataset.gf.split('_');
      if (kind === 'mt') { const f = foods[+idx]; doSend('mt', f.n, f.store, f.p, f.bg, f.lbl); }
      else { const g = goods[+idx]; doSend('tb', g.n, g.store||'淘宝', g.p, g.bg, g.lbl||'礼'); }
    };
  });
}

/* Override deliverAIBurst to execute [payok] / [payno] / [gift:...] tags cleanly */
const _lvOrigDeliverAIBurst = deliverAIBurst;
window.deliverAIBurst = async function(room, raw) {
  let text = String(raw || '');
  let dirty = false;

  // Handle [payok]
  if (/\[payok\]/i.test(text)) {
    text = text.replace(/\[payok\]/gi, '').trim();
    const pending = [...room.msgs].reverse().find(m => m.kind === 'pfm' && m.role === 'me' && !m.paid && !m.declined);
    if (pending) {
      pending.paid = true;
      lvCreateOrderFromGift(pending.app || 'tb', pending.title, room.name + '代付', pending.amt);
      S.bag.unshift({ id:uid('bg'), name:pending.title, from:room.name+'代付', ts:Date.now() });
      sfx('coin');
      dirty = true;
      if (lvIsViewingRoom(room.id)) toast(`${room.name} 已帮你付款`);
      else showBanner('付', room.name, `已帮你代付：${pending.title}`, () => { openApp('wx'); enterRoom(room.id); });
    }
  }

  // Handle [payno]
  if (/\[payno\]/i.test(text)) {
    text = text.replace(/\[payno\]/gi, '').trim();
    const pending = [...room.msgs].reverse().find(m => m.kind === 'pfm' && m.role === 'me' && !m.paid && !m.declined);
    if (pending) { pending.declined = true; dirty = true; }
  }

  // Handle [gift:物品|店名|tb或mt|价格]
  const giftMatches = [...text.matchAll(/\[gift:([^\]|]+)(?:\|([^\]|]*))?(?:\|([^\]|]*))?(?:\|([^\]]*))?\]/gi)];
  if (giftMatches.length) {
    text = text.replace(/\[gift:[^\]]*\]/gi, '').trim();
    for (const gm of giftMatches) {
      const title = (gm[1] || '一份心意').trim();
      const store = (gm[2] || '').trim();
      const rawApp = (gm[3] || 'tb').trim().toLowerCase();
      const app = (rawApp === 'mt' || rawApp.includes('外卖') || rawApp.includes('吃') || rawApp.includes('茶')) ? 'mt' : 'tb';
      const amt = Math.max(0, Number(String(gm[4] || '').replace(/[^\d.]/g, '')) || (app === 'mt' ? 28 : 48));
      const bg = app === 'mt' ? 'linear-gradient(145deg,#f8d0d6,#fbedcb)' : 'linear-gradient(145deg,#f4d4e0,#e4eaf7)';
      room.msgs.push({
        id: uid('m'), role: 'ai', kind: 'gift', sender: room.name,
        app, title, store: store || (app === 'mt' ? '暖灯外卖' : '心意好物'),
        amt, bg, lbl: app === 'mt' ? '餐' : '礼', ts: Date.now()
      });
      lvCreateOrderFromGift(app, title, store || (app === 'mt' ? '外卖' : '快递'), amt);
      S.bag.unshift({ id:uid('bg'), name:title, from:room.name+'赠送', ts:Date.now() });
      sfx('coin');
      dirty = true;
      if (!lvIsViewingRoom(room.id)) {
        showBanner('礼', `${room.name} 送你礼物`, title, () => { openApp('wx'); enterRoom(room.id); });
      }
    }
  }

  // Strip stray empty separators after tag removal
  text = text.replace(/(?:\|\|\|\s*){2,}/g, '|||').replace(/^\s*\|\|\|\s*|\s*\|\|\|\s*$/g, '').trim();
  if (dirty) { saveState(); if (lvIsViewingRoom(room.id)) renderChatMessages(); }

  if (text) {
    await _lvOrigDeliverAIBurst(room, text);
  } else if (dirty) {
    refreshLockNotif();
  }
};

/* ---------- 2. Delayed Human-like Reply + Merge Consecutive Messages ---------- */
let _lvReply = { active:false, roomId:null, mergeTm:0, tickTm:0, llmDone:false, llmRaw:'', llmErr:null, readyAt:0, typingOn:false, gen:0 };

function lvClearReplyTimers() {
  clearTimeout(_lvReply.mergeTm); _lvReply.mergeTm = 0;
  clearInterval(_lvReply.tickTm); _lvReply.tickTm = 0;
}
function lvSyncTypingBar() {
  const bar = $('lvTypingBar');
  if (!bar) return;
  const show = _lvReply.active && _lvReply.typingOn && _lvReply.roomId === S.activeRoom;
  bar.classList.toggle('on', show);
}
function lvFinishDelivery(gen) {
  if (!_lvReply.active || _lvReply.gen !== gen) return;
  if (!_lvReply.llmDone || Date.now() < _lvReply.readyAt) return;
  const room = S.rooms.find(x => x.id === _lvReply.roomId);
  const raw = _lvReply.llmRaw, err = _lvReply.llmErr;
  lvClearReplyTimers();
  _lvReply = { active:false, roomId:null, mergeTm:0, tickTm:0, llmDone:false, llmRaw:'', llmErr:null, readyAt:0, typingOn:false, gen:_lvReply.gen+1 };
  lvSyncTypingBar();
  if (!room) return;
  if (err) {
    if (lvIsViewingRoom(room.id)) {
      renderChatMessages();
      openModal(`<b style="color:#a82e4a">请求失败</b><pre style="white-space:pre-wrap;word-break:break-all;font-size:11px;background:var(--bar);padding:9px;border-radius:9px;max-height:220px;overflow:auto">${esc(err.message)}</pre><button class="pill" type="button" onclick="closeModal()">关闭</button>`);
    } else {
      toast('回复失败：' + (err.message || '').slice(0, 24));
    }
    return;
  }
  const viewing = lvIsViewingRoom(room.id);
  deliverAIBurst(room, raw).then(() => {
    if (!viewing) {
      room.unread = (room.unread || 0) + 1;
      const last = room.msgs[room.msgs.length - 1];
      saveState();
      refreshLockNotif();
      showBanner('聊', room.name, last ? msgPreviewText(last) : '发来新消息', () => { openApp('wx'); enterRoom(room.id); });
    }
  });
}

async function lvFetchReplyRaw(room, manual) {
  const maxCtx = Number(S.api.maxCtx) || 24;
  const slice = room.msgs.slice(-maxCtx).filter(m => m.kind !== 'recalled');
  const lastShareIdx = (() => {
    for (let i = slice.length - 1; i >= 0; i--) {
      if (slice[i].role === 'me' && slice[i].kind === 'sharelink' && slice[i].sendImg !== false && slice[i].mediaIds?.length) return i;
    }
    return -1;
  })();
  let usedVision = false;
  const hist = [];
  for (let i = 0; i < slice.length; i++) {
    const m = slice[i];
    if (m.kind === 'sharelink') {
      const txt = `【分享的${m.platform||'链接'}内容】\n${m.title||'（无）'}${m.url?'\n'+m.url:''}`;
      if (i === lastShareIdx) {
        const parts = [{ type:'text', text:txt }];
        for (const mid of m.mediaIds.slice(0, 2)) { const u = await idbGet(mid); if (u) parts.push({ type:'image_url', image_url:{ url:u } }); }
        if (parts.length > 1) { usedVision = true; hist.push({ role:'user', content:parts }); continue; }
      }
      hist.push({ role:m.role==='me'?'user':'assistant', content:txt });
    } else {
      hist.push({ role:m.role==='me'?'user':'assistant', content:m.kind==='voice'?m.text:msgPreviewText(m) });
    }
  }
  const lastUserItem = [...hist].reverse().find(m => m.role === 'user');
  const lastUserText = Array.isArray(lastUserItem?.content) ? (lastUserItem.content[0]?.text || '') : (lastUserItem?.content || '');
  const messages = [{ role:'system', content:buildSystemPrompt(room, 'online', lastUserText) }, ...hist];
  if (!messages.some(m => m.role === 'user') || manual) messages.push({ role:'user', content:'（请自然地继续刚才的话题）' });

  try {
    return await callLLM(messages, {
      onDelta: out => {
        if (_aiThink.on && _aiThink.roomId === room.id) {
          _aiThink.text = out;
          const el = $('aiThinkTxt'); if (el) el.textContent = out.replace(/\|\|\|/g, ' · ').slice(-120);
          const cb = $('chBody'); if (cb) cb.scrollTop = cb.scrollHeight;
        }
      }
    });
  } catch (firstErr) {
    if (usedVision && /400|422|image|vision|multimodal|content/i.test(firstErr.message)) {
      const textOnly = messages.map(msg => Array.isArray(msg.content) ? { role:msg.role, content:msg.content.filter(p=>p.type==='text').map(p=>p.text).join('\n') } : msg);
      return await callLLM(textOnly);
    }
    throw firstErr;
  }
}

window.triggerAIReply = async function(manual) {
  lvEnsureState();
  const r = getActiveRoom(); if (!r) return;
  const [minS, maxS] = lvDelayRange();

  // Instant mode or explicit manual "让TA说" -> immediate with live thinking bubble
  if (manual || maxS === 0) {
    lvClearReplyTimers();
    _lvReply = { active:false, roomId:null, mergeTm:0, tickTm:0, llmDone:false, llmRaw:'', llmErr:null, readyAt:0, typingOn:false, gen:_lvReply.gen+1 };
    lvSyncTypingBar();
    clearInterval(_aiThink.tm);
    _aiThink = { on:true, roomId:r.id, t0:Date.now(), text:'', thinkLen:0, tm:0 };
    _aiThink.tm = setInterval(() => { const el=$('aiThinkTxt'); if (el&&_aiThink.on&&!_aiThink.text) el.textContent=`正在思考… ${Math.floor((Date.now()-_aiThink.t0)/1000)}s`; }, 500);
    if (lvIsViewingRoom(r.id)) renderChatMessages();
    try {
      const raw = await lvFetchReplyRaw(r, manual);
      clearInterval(_aiThink.tm); _aiThink.on = false;
      await deliverAIBurst(r, raw);
    } catch (e) {
      clearInterval(_aiThink.tm); _aiThink.on = false;
      if (lvIsViewingRoom(r.id)) {
        renderChatMessages();
        openModal(`<b style="color:#a82e4a">请求失败</b><pre style="white-space:pre-wrap;word-break:break-all;font-size:11px;background:var(--bar);padding:9px;border-radius:9px;max-height:220px;overflow:auto">${esc(e.message)}</pre><button class="pill" type="button" onclick="closeModal()">关闭</button>`);
      }
    }
    return;
  }

  // Delayed human-like mode with optional consecutive-message merge (saves per-call billing!)
  lvClearReplyTimers();
  const myGen = _lvReply.gen + 1;
  _lvReply = { active:true, roomId:r.id, mergeTm:0, tickTm:0, llmDone:false, llmRaw:'', llmErr:null, readyAt:0, typingOn:false, gen:myGen };
  lvSyncTypingBar();

  const waitMerge = S.living.mergeOn ? 2200 : 0;
  _lvReply.mergeTm = setTimeout(() => {
    if (!_lvReply.active || _lvReply.gen !== myGen) return;
    const delaySec = minS + Math.random() * (maxS - minS);
    _lvReply.readyAt = Date.now() + delaySec * 1000;
    const leadMs = (Number(S.living.typingLeadSec) || 3) * 1000;

    _lvReply.tickTm = setInterval(() => {
      if (!_lvReply.active || _lvReply.gen !== myGen) return;
      const rem = _lvReply.readyAt - Date.now();
      const shouldType = rem <= leadMs || (rem <= 0 && !_lvReply.llmDone);
      if (_lvReply.typingOn !== shouldType) { _lvReply.typingOn = shouldType; lvSyncTypingBar(); }
      if (rem <= 0 && _lvReply.llmDone) lvFinishDelivery(myGen);
    }, 300);

    // Fetch API in parallel so delay & API latency don't stack needlessly
    lvFetchReplyRaw(r, false).then(raw => {
      if (!_lvReply.active || _lvReply.gen !== myGen) return;
      _lvReply.llmDone = true; _lvReply.llmRaw = raw;
      if (Date.now() >= _lvReply.readyAt) lvFinishDelivery(myGen);
    }).catch(err => {
      if (!_lvReply.active || _lvReply.gen !== myGen) return;
      _lvReply.llmDone = true; _lvReply.llmErr = err;
      if (Date.now() >= _lvReply.readyAt) lvFinishDelivery(myGen);
    });
  }, waitMerge);
};

/* ---------- Enhance Chat Room & Message Rendering ---------- */
const _lvOrigRenderChatRoom = renderChatRoom;
window.renderChatRoom = function() {
  _lvOrigRenderChatRoom();
  const room = $('wxRoom'), hdr = room?.querySelector('.hdr');
  if (hdr && !$('lvTypingBar')) {
    const tb = document.createElement('div');
    tb.id = 'lvTypingBar';
    tb.className = 'lv-typing';
    tb.innerHTML = '<span>对方正在输入</span><i></i><i></i><i></i>';
    hdr.insertAdjacentElement('afterend', tb);
  }
  lvSyncTypingBar();

  const grid = document.querySelector('#wxPlusDrawer .plus-grid');
  if (grid && !grid.dataset.lv) {
    grid.dataset.lv = '1';
    grid.insertAdjacentHTML('beforeend', `<button class="pi" type="button" onclick="_wxDrawer=null;lvOpenSendGiftModal()"><b style="background:#fde5ed;color:#bd4d72"><svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${PLUS_ICO.gift}</svg></b><span>送礼物</span></button>`);
  }
};

const _lvOrigRenderChatMessages = renderChatMessages;
window.renderChatMessages = function() {
  _lvOrigRenderChatMessages();
  const b = $('chBody'), r = getActiveRoom(); if (!b || !r) return;
  r.msgs.forEach(m => {
    const holder = b.querySelector(`[data-mid="${m.id}"]`);
    if (!holder) return;

    if (m.kind === 'pfm') {
      if (m.paid) {
        holder.classList.add('paid');
        const hdR = holder.querySelector('.pfm-hd span:last-child'); if (hdR) hdR.textContent = '已付款';
        const ftL = holder.querySelector('.pfm-ft span'); if (ftL) ftL.textContent = '已加入订单';
      } else if (m.declined) {
        holder.classList.add('declined');
        const hdR = holder.querySelector('.pfm-hd span:last-child'); if (hdR) hdR.textContent = '暂未付';
        const ft = holder.querySelector('.pfm-ft');
        if (ft) ft.innerHTML = `<span style="font-size:10px;color:var(--mu)">对方暂未付款</span><button class="pill" style="padding:3px 9px;font-size:10.5px" type="button" onclick="confirmPayForMe('${m.id}')">自己付</button>`;
      }
    }

    if (m.kind === 'gift') {
      const card = document.createElement('div');
      card.className = 'lv-gift';
      card.dataset.mid = m.id;
      const isMe = m.role === 'me';
      card.innerHTML = `
        <div class="lv-g-hd"><span>${isMe ? '送给 TA 的礼物' : '送你的惊喜礼物'}</span><span>${m.app==='mt'?'外卖':'快递'}</span></div>
        <div class="lv-g-bd">
          <div class="lv-g-ic" style="background:${m.bg||'var(--acc-soft)'}">${esc(m.lbl||'礼')}</div>
          <div style="flex:1;min-width:0">
            <b style="display:block;font-size:12.5px;line-height:1.35">${esc(m.title)}</b>
            <small style="color:var(--mu);font-size:10.5px">${esc(m.store||'')}${m.amt?' · ¥'+Number(m.amt).toFixed(0):''}</small>
          </div>
        </div>
        <div class="lv-g-ft"><span>${isMe?(m.note?esc(m.note):'已送出心意'):'已同步进订单与物品栏'}</span>${!isMe?`<button type="button" onclick="event.stopPropagation();openApp('${m.app==='mt'?'mt':'tb'}')">去看看 ›</button>`:''}</div>`;
      let lp = null;
      card.oncontextmenu = e => { e.preventDefault(); openMsgCtx(m.id, card); };
      card.ontouchstart = e => { if (e.target.closest('button')) return; lp = setTimeout(() => { lp = null; openMsgCtx(m.id, card); }, 360); };
      card.ontouchmove = card.ontouchend = card.ontouchcancel = () => { if (lp) { clearTimeout(lp); lp = null; } };
      holder.replaceWith(card);
    }
  });
};

/* ---------- 3. Proactive Co-Reading (真书房翻章) & Co-Watching (放映室播放计时) ---------- */
let _lvRdLastBook = null, _lvRdLastChap = -1, _lvRdDone = new Set(), _lvRdSent = 0;
let _lvCnPlaySec = 0, _lvCnSent = 0, _lvCnSubs = [];

function lvPushProactiveWx(room, text, bannerIc, onTap) {
  room.msgs.push({ id:uid('m'), role:'ai', kind:'text', sender:room.name, text, ts:Date.now() });
  if (!lvIsViewingRoom(room.id)) {
    room.unread = (room.unread || 0) + 1;
    showBanner(bannerIc, room.name, text, onTap || (() => { openApp('wx'); enterRoom(room.id); }));
  }
  saveState(); refreshLockNotif();
  if (lvIsViewingRoom(room.id)) renderChatMessages();
}

function lvOpenCoReadSheet() {
  lvEnsureState(); const cr = S.living.coRead;
  openSheet(`
    <div class="row spb"><b>主动陪读</b><button class="pill" type="button" onclick="closeSheet()">关</button></div>
    <div class="pbox s-grp">
      <div class="s-row"><div class="s-main">翻章时主动聊聊</div><button class="sw sm ${cr.on?'on':''}" type="button" onclick="S.living.coRead.on=!S.living.coRead.on;this.classList.toggle('on',S.living.coRead.on);saveState();lvMountReaderPill()"></button></div>
      <div class="s-row"><div class="s-main">夹成段下批注</div><button class="sw sm ${cr.toNote?'on':''}" type="button" onclick="S.living.coRead.toNote=!S.living.coRead.toNote;this.classList.toggle('on',S.living.coRead.toNote);saveState()"></button></div>
      <div class="s-row"><div class="s-main">推到微信聊天</div><button class="sw sm ${cr.toWx?'on':''}" type="button" onclick="S.living.coRead.toWx=!S.living.coRead.toWx;this.classList.toggle('on',S.living.coRead.toWx);saveState()"></button></div>
      <div class="s-row"><div class="s-main">本场上限（次）</div><input class="inp" style="width:68px;text-align:center" type="number" min="1" max="15" value="${cr.maxPerSession||3}" onchange="S.living.coRead.maxPerSession=Math.max(1,Math.min(15,+this.value||3));saveState()" /></div>
    </div>`);
}
function lvOpenCoWatchSheet() {
  lvEnsureState(); const cw = S.living.coWatch;
  openSheet(`
    <div class="row spb"><b>主动陪看（本地视频）</b><button class="pill" type="button" onclick="closeSheet()">关</button></div>
    <div class="pbox s-grp">
      <div class="s-row"><div class="s-main">播放时定时吐槽</div><button class="sw sm ${cw.on?'on':''}" type="button" onclick="S.living.coWatch.on=!S.living.coWatch.on;this.classList.toggle('on',S.living.coWatch.on);saveState();lvMountCinemaPill()"></button></div>
      <div class="s-row"><div class="s-main">触发间隔（分钟）</div><div class="row" style="gap:4px">${[2,5,8,12].map(n=>`<button class="pill ${cw.intervalMin===n?'acc':''}" style="padding:2px 8px;font-size:10px" type="button" onclick="S.living.coWatch.intervalMin=${n};_lvCnPlaySec=0;saveState();lvOpenCoWatchSheet()">${n}</button>`).join('')}</div></div>
      <div class="s-row"><div class="s-main">飘屏弹幕</div><button class="sw sm ${cw.toDanmu?'on':''}" type="button" onclick="S.living.coWatch.toDanmu=!S.living.coWatch.toDanmu;this.classList.toggle('on',S.living.coWatch.toDanmu);saveState()"></button></div>
      <div class="s-row"><div class="s-main">存进陪看记录</div><button class="sw sm ${cw.toLog?'on':''}" type="button" onclick="S.living.coWatch.toLog=!S.living.coWatch.toLog;this.classList.toggle('on',S.living.coWatch.toLog);saveState()"></button></div>
      <div class="s-row"><div class="s-main">同步发微信</div><button class="sw sm ${cw.toWx?'on':''}" type="button" onclick="S.living.coWatch.toWx=!S.living.coWatch.toWx;this.classList.toggle('on',S.living.coWatch.toWx);saveState()"></button></div>
      <div class="s-row"><div class="s-main">附当前画面帧</div><button class="sw sm ${cw.sendFrame?'on':''}" type="button" onclick="S.living.coWatch.sendFrame=!S.living.coWatch.sendFrame;this.classList.toggle('on',S.living.coWatch.sendFrame);saveState()"></button></div>
      <div class="s-row"><div class="s-main">本场上限（次）</div><input class="inp" style="width:68px;text-align:center" type="number" min="1" max="15" value="${cw.maxPerSession||4}" onchange="S.living.coWatch.maxPerSession=Math.max(1,Math.min(15,+this.value||4));saveState()" /></div>
    </div>`);
}

function lvMountReaderPill() {
  const topRow = document.querySelector('#v-reader .rd-top .row');
  if (!topRow) return;
  let btn = $('lvRdBtn');
  if (!btn) {
    btn = document.createElement('button');
    btn.id = 'lvRdBtn'; btn.type = 'button'; btn.className = 'pill';
    btn.style.cssText = 'padding:3px 8px;font-size:10.5px';
    btn.onclick = lvOpenCoReadSheet;
    topRow.insertBefore(btn, topRow.firstChild);
  }
  btn.textContent = S.living.coRead.on ? '陪读●' : '陪读';
  btn.classList.toggle('lv-pill-on', !!S.living.coRead.on);
}
function lvMountCinemaPill() {
  const hdr = document.querySelector('#v-cinema .hdr');
  if (!hdr) return;
  const right = hdr.querySelector('.hdr-r'); if (!right) return;
  let btn = $('lvCnBtn');
  if (!btn) {
    btn = document.createElement('button');
    btn.id = 'lvCnBtn'; btn.type = 'button'; btn.className = 'bk';
    btn.onclick = lvOpenCoWatchSheet;
    right.parentElement && (right.style.gap = '4px');
    right.insertBefore(btn, right.firstChild);
  }
  btn.textContent = S.living.coWatch.on ? '陪看●' : '陪看';
  btn.classList.toggle('lv-pill-on', !!S.living.coWatch.on);
}

async function lvMaybeAutoCoRead(bookId, prevChapIdx) {
  lvEnsureState(); const cr = S.living.coRead;
  if (!cr.on || _lvRdSent >= (cr.maxPerSession || 3)) return;
  if (!S.api.base || !S.api.key || !S.api.model) return;
  const doneKey = `${bookId}:${prevChapIdx}`;
  if (_lvRdDone.has(doneKey)) return;
  const bk = S.reader.books.find(x => x.id === bookId);
  const chs = _rdBookCache[bookId] || [];
  const ch = chs[prevChapIdx]; if (!bk || !ch || !ch.paras?.length) return;
  const r = getActiveRoom(); if (!r) return;

  _lvRdDone.add(doneKey); _lvRdSent++;
  const snippet = ch.paras.slice(-3).join('\n').slice(0, 380);
  try {
    const sys = buildSystemPrompt(r, 'online', snippet);
    const out = await callLLM([
      { role:'system', content:sys },
      { role:'user', content:`我刚读完《${bk.title}》的「${ch.title}」，末尾是：\n${snippet}\n请像一起看书一样主动发一句简短感受或吐槽（55字以内，不带格式标记）。` }
    ], { timeoutMs: 35000 });
    const reply = out.replace(/\|\|\|/g, ' ').trim();
    if (!reply) return;
    if (cr.toNote) {
      if (!bk.notes) bk.notes = {};
      bk.notes[`${prevChapIdx}:${ch.paras.length - 1}`] = { who: r.name, text: reply, ts: Date.now() };
      saveState();
    }
    if (cr.toWx) lvPushProactiveWx(r, `刚才读《${bk.title}》那一章：${reply}`, '书');
    else showBanner('书', `${r.name} · 陪读批注`, reply, () => { openApp('reader'); S.reader.openId = bookId; S.reader.books.find(x=>x.id===bookId).curChap = prevChapIdx; saveState(); renderReader(); });
  } catch {}
}

async function lvTriggerAutoCoWatch() {
  lvEnsureState(); const cw = S.living.coWatch;
  if (!cw.on || _lvCnSent >= (cw.maxPerSession || 4)) return;
  if (!S.api.base || !S.api.key || !S.api.model) return;
  const r = getActiveRoom(); if (!r) return;
  const vid = $('cnVideo'); if (!vid || vid.paused) return;

  _lvCnSent++;
  const ts = typeof cnFmtTs === 'function' ? cnFmtTs(vid.currentTime) : '';
  const subText = _lvCnSubs.slice(-5).join(' / ') || _cnCurSub || '';
  const frameUrl = (cw.sendFrame && typeof cnCaptureFrame === 'function') ? cnCaptureFrame() : null;
  const title = _cnLocalName || '正在看的影片';
  const textPrompt = `我们正窝在一起看「${title}」（${ts}）。${subText ? '\n刚播过的字幕：' + subText : ''}\n请顺着剧情主动发一句简短鲜活的弹幕或吐槽（42字以内）。`;
  const sys = buildSystemPrompt(r, 'online', subText);
  const msgs = frameUrl ? [{ role:'system', content:sys }, { role:'user', content:[{ type:'text', text:textPrompt }, { type:'image_url', image_url:{ url:frameUrl } }] }] : [{ role:'system', content:sys }, { role:'user', content:textPrompt }];

  try {
    let out;
    try { out = await callLLM(msgs, { timeoutMs: 35000 }); }
    catch (e1) {
      if (frameUrl && /400|422|image|vision|multimodal|content/i.test(e1.message)) {
        out = await callLLM([{ role:'system', content:sys }, { role:'user', content:textPrompt }], { timeoutMs: 35000 });
      } else return;
    }
    const reply = out.replace(/\|\|\|/g, ' ').trim(); if (!reply) return;
    if (cw.toDanmu && curApp === 'cinema' && typeof cnSpawnDanmaku === 'function') cnSpawnDanmaku(`${r.name}：${reply.slice(0, 42)}`);
    if (cw.toLog) {
      const shotMid = frameUrl ? await saveMediaDataUrl(frameUrl, 'cns') : null;
      S.cinema.logs.unshift({ id:uid('cl'), title, ts, sub:subText.slice(0,80), me:'', who:r.name, reply, shotMid, at:Date.now() });
      if (S.cinema.logs.length > 30) S.cinema.logs.length = 30;
      saveState();
      if (curApp === 'cinema' && typeof renderCinema === 'function') renderCinema();
    }
    if (cw.toWx) lvPushProactiveWx(r, `看《${title}》${ts}：${reply}`, '影');
  } catch {}
}

/* Wrap renderReader & renderCinema cleanly */
const _lvOrigRenderReader = window.renderReader;
if (_lvOrigRenderReader) {
  window.renderReader = async function() {
    const openId = S.reader?.openId || null;
    const bk = openId ? S.reader.books.find(x => x.id === openId) : null;
    const nextChap = bk ? (bk.curChap || 0) : -1;
    await _lvOrigRenderReader();
    if (openId && _lvRdLastBook === openId && _lvRdLastChap >= 0 && nextChap > _lvRdLastChap) {
      lvMaybeAutoCoRead(openId, _lvRdLastChap);
    }
    _lvRdLastBook = openId;
    _lvRdLastChap = bk ? (bk.curChap || 0) : -1;
    lvMountReaderPill();
  };
}
const _lvOrigRenderCinema = window.renderCinema;
if (_lvOrigRenderCinema) {
  window.renderCinema = function() {
    _lvOrigRenderCinema();
    lvMountCinemaPill();
    const vid = $('cnVideo');
    if (vid && !vid.dataset.lvHook) {
      vid.dataset.lvHook = '1';
      vid.addEventListener('timeupdate', () => {
        const s = (_cnCurSub || '').trim();
        if (s && _lvCnSubs[_lvCnSubs.length - 1] !== s) {
          _lvCnSubs.push(s);
          if (_lvCnSubs.length > 8) _lvCnSubs.shift();
        }
      });
    }
  };
}

if (!window._lvWatchTimer) {
  window._lvWatchTimer = setInterval(() => {
    if (!S.living?.coWatch?.on) return;
    if (curApp !== 'cinema' || S.cinema?.mode !== 'local') return;
    const vid = $('cnVideo');
    if (!vid || vid.paused || vid.ended) return;
    _lvCnPlaySec++;
    if (_lvCnPlaySec >= (Number(S.living.coWatch.intervalMin) || 8) * 60) {
      _lvCnPlaySec = 0;
      lvTriggerAutoCoWatch();
    }
  }, 1000);
}

/* ---------- 4. Inject「活人感互动」into 设置 ---------- */
const _lvOrigRenderSettings = window.renderSettings;
window.renderSettings = function() {
  lvEnsureState();
  if (_setSub === 'living') {
    const l = S.living, v = $('v-set'); if (!v) return;
    v.innerHTML = `
      <div class="hdr"><button class="bk hdr-l" type="button" onclick="openSetSub('main')">‹ 返回</button><span class="hdr-c">活人感互动</span><span class="hdr-r"></span></div>
      <div class="scroll">
        <div class="grp-lbl">回复节奏</div>
        <div class="pbox" style="padding:13px;display:flex;flex-direction:column;gap:9px">
          <div class="row" style="flex-wrap:wrap;gap:6px">
            ${[['instant','秒回 (0s)'],['casual','随性 (4–15s)'],['busy','忙线 (20–90s)'],['custom','自定义']].map(([k,lb])=>`<button class="pill ${l.delayMode===k?'acc':''}" type="button" onclick="S.living.delayMode='${k}';saveState();renderSettings()">${lb}</button>`).join('')}
          </div>
          ${l.delayMode==='custom'?`<div class="row spb"><span style="font-size:12px">区间（秒）</span><div class="row" style="gap:5px"><input class="inp" style="width:62px;text-align:center" type="number" min="0" value="${l.delayMin}" onchange="S.living.delayMin=Math.max(0,+this.value||0);saveState()"/><span>~</span><input class="inp" style="width:62px;text-align:center" type="number" min="0" value="${l.delayMax}" onchange="S.living.delayMax=Math.max(S.living.delayMin,+this.value||0);saveState()"/></div></div>`:''}
          <div class="row spb" style="padding-top:4px;border-top:1.4px dashed var(--pill)"><span style="font-size:12.5px">连发合并回复（省额度）</span><button class="sw sm ${l.mergeOn?'on':''}" type="button" onclick="S.living.mergeOn=!S.living.mergeOn;this.classList.toggle('on',S.living.mergeOn);saveState()"></button></div>
        </div>
        <div class="grp-lbl">代付 & 互送礼物</div>
        <div class="pbox s-grp">
          <div class="s-row"><div class="s-main">允许代付决策与主动送礼</div><button class="sw sm ${l.giftOn?'on':''}" type="button" onclick="S.living.giftOn=!S.living.giftOn;this.classList.toggle('on',S.living.giftOn);saveState()"></button></div>
        </div>
        <div class="grp-lbl">共读 & 陪看</div>
        <div class="pbox s-grp">
          <button class="s-row" type="button" onclick="lvOpenCoReadSheet()"><div class="s-main">真书房 · 主动陪读<small>${l.coRead.on?'开启':'关闭'} · 上限 ${l.coRead.maxPerSession} 次</small></div><span class="s-val">›</span></button>
          <button class="s-row" type="button" onclick="lvOpenCoWatchSheet()"><div class="s-main">放映室 · 主动陪看<small>${l.coWatch.on?'开启':'关闭'} · 每 ${l.coWatch.intervalMin} 分钟</small></div><span class="s-val">›</span></button>
        </div>
      </div>`;
    return;
  }
  _lvOrigRenderSettings();
  if (_setSub === 'main') {
    const grp0 = document.querySelector('#setBody .s-grp');
    if (grp0 && !grp0.dataset.lvRow) {
      grp0.dataset.lvRow = '1';
      grp0.insertAdjacentHTML('beforeend', `<button class="s-row" type="button" onclick="openSetSub('living')"><span class="s-ic" style="background:var(--acc-soft)">活</span><div class="s-main">活人感互动<small>回复延迟 ${lvDelayLabel()} · 代付送礼 · 陪读陪看</small></div><span class="s-val">›</span></button>`);
    }
  }
};
