/* =========================================================
   小白机 2.0 · games2.js (FULL-DETAIL, ZERO CUTS!)
   5. 21点纸牌（矢量花色牌面 · 押注切换 · 筹码/胜场存档）
   6. 照片华容道（3×3 / 4×4 · 可解洗牌 · 切写真拼图）
   7. 像素数织（爱心5×5 / 小猫5×5 / 草莓7×7 · 全彩像素图鉴）
   8. 甜点翻翻乐（3D 翻牌 · 自绘矢量 SVG 图案）
   9. 电子种花（SVG 花盆成长 · 浇水飘字 · 花束送进聊天）
   10. AI 桌游房（海龟汤 / 谁是卧底 · 仅主动点击调 API）
   ========================================================= */
'use strict';

/* =========================================================
   5. 21点纸牌 (FULL VECTOR CARDS + BET SELECTOR + SAVE)
   ========================================================= */
let _bjDeck = [], _bjP = [], _bjD = [], _bjBet = 20, _bjPh = 'bet', _bjMsg = '选好筹码，点发牌开局～';

function bjMakeDeck() {
  const d = [];
  [['♥', 1], ['♦', 1], ['♠', 0], ['♣', 0]].forEach(([s, red]) => {
    ['A','2','3','4','5','6','7','8','9','10','J','Q','K'].forEach(r => d.push({ s, r, red }));
  });
  return d.sort(() => Math.random() - 0.5);
}
function bjHandVal(h) {
  let sum = 0, aces = 0;
  for (const c of h) {
    if (c.r === 'A') { sum += 11; aces++; }
    else if (c.r === 'J' || c.r === 'Q' || c.r === 'K') sum += 10;
    else sum += Number(c.r);
  }
  while (sum > 21 && aces > 0) { sum -= 10; aces--; }
  return sum;
}
function bjCardHtml(c, hide, idx) {
  const ml = idx === 0 ? '0' : '-14px';
  if (hide) {
    return `<div style="width:58px;height:82px;border-radius:9px;border:2px solid var(--line);box-shadow:0 4px 8px rgba(0,0,0,.22);margin-left:${ml};flex-shrink:0;background:repeating-linear-gradient(135deg,#e989a7 0,#e989a7 6px,#fde2ec 6px,#fde2ec 12px);display:flex;align-items:center;justify-content:center;color:#fff;font-size:18px">♡</div>`;
  }
  return `<div style="width:58px;height:82px;border-radius:9px;background:#fffdf9;color:${c.red?'#d94a6c':'var(--line)'};border:2px solid var(--line);box-shadow:0 4px 8px rgba(0,0,0,.22);margin-left:${ml};flex-shrink:0;display:flex;flex-direction:column;justify-content:space-between;padding:5px 6px;font-family:var(--mono);font-weight:800">
    <span style="font-size:12px;line-height:1">${c.r}</span>
    <span style="font-size:21px;text-align:center;line-height:1">${c.s}</span>
    <span style="font-size:12px;line-height:1;align-self:flex-end;transform:rotate(180deg)">${c.r}</span>
  </div>`;
}
function bjSetBet(b) {
  if (b > S.saves.bjChips) return toast('筹码不够啦');
  _bjBet = b; sfx('tap'); renderGBJ();
}
function bjDeal() {
  if ((S.saves.bjChips || 0) < 10) {
    S.saves.bjChips = 50; saveState(); toast('补充了 50 救济筹码～');
  }
  _bjBet = Math.min(_bjBet, S.saves.bjChips);
  S.saves.bjChips -= _bjBet; saveState();
  _bjDeck = bjMakeDeck();
  _bjP = [_bjDeck.pop(), _bjDeck.pop()];
  _bjD = [_bjDeck.pop(), _bjDeck.pop()];
  _bjPh = 'play'; _bjMsg = '要牌还是停牌？';
  sfx('card');
  if (bjHandVal(_bjP) === 21) { bjStand(); return; }
  renderGBJ();
}
function bjHit() {
  if (_bjPh !== 'play') return;
  _bjP.push(_bjDeck.pop()); sfx('card');
  const v = bjHandVal(_bjP);
  if (v > 21) { _bjPh = 'end'; _bjMsg = '爆牌啦！下局加油～'; sfx('boom'); }
  else if (v === 21) { bjStand(); return; }
  renderGBJ();
}
function bjStand() {
  _bjPh = 'end';
  while (bjHandVal(_bjD) < 17) _bjD.push(_bjDeck.pop());
  const pv = bjHandVal(_bjP), dv = bjHandVal(_bjD);
  if (pv > 21) _bjMsg = '爆牌啦';
  else if (dv > 21 || pv > dv) {
    const bonus = (pv === 21 && _bjP.length === 2) ? Math.round(_bjBet * 2.5) : _bjBet * 2;
    S.saves.bjChips += bonus; S.saves.bjWins = (S.saves.bjWins || 0) + 1;
    _bjMsg = (pv === 21 && _bjP.length === 2) ? `BLACKJACK！+${bonus}` : `赢啦！+${bonus}`;
    sfx('win');
  } else if (pv === dv) {
    S.saves.bjChips += _bjBet; _bjMsg = '平局，退回筹码'; sfx('coin');
  } else {
    _bjMsg = `庄家 ${dv} 点略胜一筹`; sfx('tap');
  }
  saveState(); renderGBJ();
}
function renderGBJ() {
  const hide = _bjPh === 'play';
  $('v-gbj').innerHTML = `
    <div class="hdr">
      <button class="bk hdr-l" type="button" onclick="openApp('home')">‹ 桌面</button>
      <span class="hdr-c">21点纸牌</span>
      <span class="hdr-r"></span>
    </div>
    <div class="scroll">
      <div class="row">
        <div class="pbox" style="flex:1;padding:6px;text-align:center"><small style="font-family:var(--mono);font-size:8.5px;color:var(--mu)">筹码</small><b style="display:block;font-family:var(--mono);font-size:16px">${S.saves.bjChips||0}</b></div>
        <div class="pbox" style="flex:1;padding:6px;text-align:center"><small style="font-family:var(--mono);font-size:8.5px;color:var(--mu)">押注</small><b style="display:block;font-family:var(--mono);font-size:16px">${_bjBet}</b></div>
        <div class="pbox" style="flex:1;padding:6px;text-align:center"><small style="font-family:var(--mono);font-size:8.5px;color:var(--mu)">胜场</small><b style="display:block;font-family:var(--mono);font-size:16px">${S.saves.bjWins||0}</b></div>
      </div>
      <div style="position:relative;min-height:290px;border-radius:20px;padding:16px 12px;border:2.4px solid var(--line);box-shadow:3px 4px 0 var(--sh);background:radial-gradient(circle at 50% 42%,#689d86 0%,#4e806b 100%);display:flex;flex-direction:column;justify-content:space-between;align-items:center;color:#fff;overflow:hidden">
        <div style="position:absolute;inset:9px;border-radius:14px;border:1.5px dashed rgba(255,255,255,.26);pointer-events:none"></div>
        <div style="z-index:2;display:flex;flex-direction:column;align-items:center;gap:7px">
          <span style="font-size:11px;font-weight:700;padding:2px 10px;border-radius:99px;background:rgba(0,0,0,.22);font-family:var(--mono)">${_bjD.length?`庄家（${hide?'?':bjHandVal(_bjD)}点）`:'庄家'}</span>
          <div style="display:flex;align-items:center;min-height:84px">${_bjD.map((c,i)=>bjCardHtml(c,hide&&i===1,i)).join('')}</div>
        </div>
        <div style="z-index:2;font-size:12.5px;font-weight:800;padding:4px 12px;border-radius:99px;background:rgba(255,255,255,.18)">${esc(_bjMsg)}</div>
        <div style="z-index:2;display:flex;flex-direction:column;align-items:center;gap:7px">
          <div style="display:flex;align-items:center;min-height:84px">${_bjP.map((c,i)=>bjCardHtml(c,false,i)).join('')}</div>
          <span style="font-size:11px;font-weight:700;padding:2px 10px;border-radius:99px;background:rgba(0,0,0,.22);font-family:var(--mono)">${_bjP.length?`我（${bjHandVal(_bjP)}点）`:'我'}</span>
        </div>
      </div>
      <div class="row spb">
        ${_bjPh==='play'
          ? `<button class="pill gold" style="flex:1;padding:10px" type="button" onclick="bjHit()">要牌</button><button class="pill acc" style="flex:1;padding:10px" type="button" onclick="bjStand()">停牌</button>`
          : `<div class="row" style="gap:5px">${[10,20,50].map(b=>`<button class="pill ${_bjBet===b?'gold':''}" type="button" onclick="bjSetBet(${b})">${b}</button>`).join('')}</div><button class="pill acc" style="flex:1;padding:10px" type="button" onclick="bjDeal()">发牌开局</button>`}
      </div>
    </div>`;
}

/* =========================================================
   6. 照片华容道 (3×3 / 4×4 · 100% Solvable · Photo Slice!)
   ========================================================= */
let _hzN = 3, _hzArr = [], _hzMoves = 0, _hzImg = '', _hzStat = '可解洗牌';

function hzInit() {
  const total = _hzN * _hzN;
  _hzArr = Array.from({ length: total }, (_, i) => i === total - 1 ? 0 : i + 1);
  let last = -1;
  const steps = _hzN === 3 ? 48 : 92;
  for (let s = 0; s < steps; s++) {
    const z = _hzArr.indexOf(0), zr = (z / _hzN) | 0, zc = z % _hzN, nb = [];
    if (zr > 0) nb.push(z - _hzN);
    if (zr < _hzN - 1) nb.push(z + _hzN);
    if (zc > 0) nb.push(z - 1);
    if (zc < _hzN - 1) nb.push(z + 1);
    const pick = nb.filter(k => k !== last);
    const nxt = pick[Math.floor(Math.random() * pick.length)];
    [_hzArr[z], _hzArr[nxt]] = [_hzArr[nxt], _hzArr[z]];
    last = z;
  }
  _hzMoves = 0; _hzStat = '可解洗牌';
}
function hzPickPhoto() {
  pickFiles('img', false, async f => {
    const u = await compressImageFile(f, 720, 0.85);
    if (!u) return;
    _hzImg = u; hzInit(); renderGHZ(); toast('已切成照片华容道！');
  });
}
function hzTap(i) {
  const z = _hzArr.indexOf(0), zr = (z / _hzN) | 0, zc = z % _hzN;
  const r = (i / _hzN) | 0, c = i % _hzN;
  if (Math.abs(zr - r) + Math.abs(zc - c) !== 1) return;
  [_hzArr[z], _hzArr[i]] = [_hzArr[i], _hzArr[z]];
  _hzMoves++; sfx('tap');
  if (_hzArr.every((v, idx) => idx === _hzArr.length - 1 ? v === 0 : v === idx + 1)) {
    _hzStat = `复原啦！${_hzMoves} 步`; sfx('win'); toast(`复原成功！${_hzMoves} 步`);
  }
  renderGHZ();
}
function renderGHZ() {
  if (!_hzArr.length) hzInit();
  $('v-ghz').innerHTML = `
    <div class="hdr">
      <button class="bk hdr-l" type="button" onclick="openApp('home')">‹ 桌面</button>
      <span class="hdr-c">照片华容道</span>
      <button class="bk hdr-r" type="button" onclick="hzPickPhoto()">切图</button>
    </div>
    <div class="scroll">
      <div class="row">
        <div class="pbox" style="flex:1;padding:6px;text-align:center"><small style="font-family:var(--mono);font-size:8.5px;color:var(--mu)">步数</small><b style="display:block;font-family:var(--mono);font-size:17px">${_hzMoves}</b></div>
        <div class="pbox" style="flex:1;padding:6px;text-align:center"><small style="font-family:var(--mono);font-size:8.5px;color:var(--mu)">阶数</small><b style="display:block;font-family:var(--mono);font-size:17px">${_hzN}×${_hzN}</b></div>
        ${_hzImg?`<div style="width:46px;height:46px;border-radius:9px;border:2px solid var(--line);background:url('${_hzImg}') center/cover;flex-shrink:0"></div>`:''}
      </div>
      <div class="row spb">
        <div class="row" style="gap:5px">
          <button class="pill ${_hzN===3?'acc':''}" type="button" onclick="_hzN=3;hzInit();renderGHZ()">3×3</button>
          <button class="pill ${_hzN===4?'acc':''}" type="button" onclick="_hzN=4;hzInit();renderGHZ()">4×4</button>
        </div>
        <div class="row" style="gap:5px">
          ${_hzImg?`<button class="pill" type="button" onclick="_hzImg='';renderGHZ()">数字</button>`:''}
          <button class="pill gold" type="button" onclick="hzInit();renderGHZ()">打乱</button>
        </div>
      </div>
      <div style="width:100%;max-width:348px;aspect-ratio:1;margin:0 auto;padding:9px;border-radius:16px;background:#ecdce4;border:2.4px solid var(--line);box-shadow:3px 4px 0 var(--sh);display:grid;grid-template-columns:repeat(${_hzN},1fr);gap:6px;user-select:none">
        ${_hzArr.map((v, i) => {
          if (!v) return '<div style="border-radius:10px;border:2px dashed rgba(79,58,74,.2)"></div>';
          const isOk = v === i + 1;
          if (_hzImg) {
            const tr = ((v - 1) / _hzN) | 0, tc = (v - 1) % _hzN;
            const px = _hzN > 1 ? (tc / (_hzN - 1)) * 100 : 0, py = _hzN > 1 ? (tr / (_hzN - 1)) * 100 : 0;
            return `<button type="button" onclick="hzTap(${i})" style="border-radius:10px;border:2px solid var(--line);background-image:url('${_hzImg}');background-size:${_hzN*100}% ${_hzN*100}%;background-position:${px}% ${py}%;background-repeat:no-repeat;color:rgba(255,255,255,.92);text-shadow:0 1px 4px rgba(0,0,0,.7);font-family:var(--mono);font-size:12px;font-weight:800;display:flex;align-items:flex-end;justify-content:flex-end;padding:4px 6px">${v}</button>`;
          }
          return `<button type="button" onclick="hzTap(${i})" style="border-radius:10px;border:2px solid var(--line);box-shadow:0 3px 0 var(--sh);background:${isOk?'linear-gradient(145deg,#fff,var(--mint-soft))':'linear-gradient(145deg,#fff,#fdeaf0)'};color:var(--line);font-family:var(--mono);font-size:24px;font-weight:800">${v}</button>`;
        }).join('')}
      </div>
      <div style="text-align:center;font-size:11.5px;color:var(--mu);font-weight:700">${esc(_hzStat)}</div>
    </div>`;
}

/* =========================================================
   7. 像素数织 Nonogram (FULL-COLOR PIXEL ART DEX!)
   ========================================================= */
const NN_PUZZLES = [
  { n:'小红心', s:5, g:['01010','11111','11111','01110','00100'], c:['.p.p.','ppppp','pPppp','.ppp.','..p..'] },
  { n:'小猫咪', s:5, g:['10001','11111','10101','11111','01110'], c:['l...l','llwll','lwlwl','lwpwl','.lll.'] },
  { n:'小草莓', s:7, g:['0010100','0001000','0111110','1111111','1111111','0111110','0011100'], c:['..g.g..','...g...','.ppppp.','pPpppPp','pppPppp','.pPppP.','..ppp..'] }
];
const NN_PAL = { p:'#e06d92', P:'#ffd6e2', g:'#5ab48b', l:'#8c7999', w:'#4f3a4a' };
let _nnIdx = 0, _nnTool = 'fill', _nnBoard = [], _nnDone = false;

function nnClues(arr) {
  const res = []; let run = 0;
  for (const v of arr) { if (v) run++; else if (run) { res.push(run); run = 0; } }
  if (run) res.push(run);
  return res.length ? res : [0];
}
function nnLoad(idx) {
  _nnIdx = idx; _nnDone = false;
  const p = NN_PUZZLES[idx];
  _nnBoard = Array.from({ length: p.s }, () => Array(p.s).fill(0));
  renderGNon();
}
function nnTap(r, c) {
  if (_nnDone) return;
  const cur = _nnBoard[r][c];
  if (_nnTool === 'fill') { _nnBoard[r][c] = cur === 1 ? 0 : 1; sfx(_nnBoard[r][c] ? 'tap' : 'x'); }
  else { _nnBoard[r][c] = cur === 2 ? 0 : 2; sfx('x'); }
  const p = NN_PUZZLES[_nnIdx];
  const won = p.g.every((row, rr) => [...row].every((ch, cc) => (ch === '1') === (_nnBoard[rr][cc] === 1)));
  if (won) {
    _nnDone = true;
    if (!Array.isArray(S.saves.nonoDone)) S.saves.nonoDone = [false, false, false];
    S.saves.nonoDone[_nnIdx] = true; saveState();
    sfx('win'); toast(`解锁像素图鉴「${p.n}」`);
  }
  renderGNon();
}
function renderGNon() {
  if (!_nnBoard.length) nnLoad(0);
  const p = NN_PUZZLES[_nnIdx], N = p.s, cellSz = N === 5 ? 44 : 33;
  let tot = 0, hit = 0;
  p.g.forEach((row, r) => [...row].forEach((ch, c) => { if (ch === '1') { tot++; if (_nnBoard[r][c] === 1) hit++; } }));
  const doneArr = S.saves.nonoDone || [];

  $('v-gnono').innerHTML = `
    <div class="hdr">
      <button class="bk hdr-l" type="button" onclick="openApp('home')">‹ 桌面</button>
      <span class="hdr-c">像素数织</span>
      <button class="bk hdr-r" type="button" onclick="nnLoad(${_nnIdx})">重置</button>
    </div>
    <div class="scroll">
      <div class="row spb">
        <div class="row" style="gap:5px">
          ${NN_PUZZLES.map((z,i)=>`<button class="pill ${_nnIdx===i?'acc':''}" style="padding:4px 9px;font-size:11px" type="button" onclick="nnLoad(${i})">${z.n}</button>`).join('')}
        </div>
        <button class="pill ${_nnTool==='fill'?'gold':'soft'}" type="button" onclick="_nnTool=_nnTool==='fill'?'mark':'fill';sfx('tap');renderGNon()">${_nnTool==='fill'?'涂色':'打叉'}</button>
      </div>
      <div class="pbox" style="padding:12px 10px;display:flex;flex-direction:column;align-items:center;gap:8px">
        <div style="display:grid;grid-template-columns:40px repeat(${N},${cellSz}px);gap:2px;user-select:none">
          <div></div>
          ${Array.from({length:N},(_,c)=>{
            const sol=p.g.map(rw=>rw[c]==='1'?1:0), cur=_nnBoard.map(rw=>rw[c]===1?1:0), ok=sol.join('')===cur.join('');
            return `<div style="display:flex;flex-direction:column;justify-content:flex-end;align-items:center;padding-bottom:3px;font-family:var(--mono);font-size:10px;font-weight:800;color:${ok?'var(--sh)':'var(--line)'};line-height:1.15">${nnClues(sol).map(n=>`<span>${n}</span>`).join('')}</div>`;
          }).join('')}
          ${Array.from({length:N},(_,r)=>{
            const sol=[...p.g[r]].map(ch=>ch==='1'?1:0), cur=_nnBoard[r].map(v=>v===1?1:0), ok=sol.join('')===cur.join('');
            return `<div style="display:flex;justify-content:flex-end;align-items:center;padding-right:5px;gap:3px;font-family:var(--mono);font-size:10px;font-weight:800;color:${ok?'var(--sh)':'var(--line)'}">${nnClues(sol).map(n=>`<span>${n}</span>`).join('')}</div>` +
              Array.from({length:N},(_,c)=>{
                const v=_nnBoard[r][c], cc=p.c[r][c];
                const bg = (_nnDone && cc !== '.') ? NN_PAL[cc] : (v === 1 ? 'var(--acc)' : (v === 2 ? '#f5eef2' : '#fcf7f9'));
                const bd = (_nnDone && cc !== '.') ? 'rgba(79,58,74,.28)' : (v === 1 ? 'var(--line)' : '#d9c2ce');
                return `<button type="button" onclick="nnTap(${r},${c})" style="width:${cellSz}px;height:${cellSz}px;border-radius:4px;border:1.5px solid ${bd};background:${bg};color:#b296a6;font-size:11px;font-weight:800">${v===2&&!_nnDone?'×':''}</button>`;
              }).join('');
          }).join('')}
        </div>
        <div style="font-size:11px;color:var(--mu);font-weight:700">${_nnDone?`已完成 · ${p.n}`:`进度 ${Math.round(hit/tot*100)}%`}</div>
      </div>
      <div class="pbox" style="padding:10px 11px">
        <div style="font-size:11.5px;font-weight:800;margin-bottom:7px">已解锁图鉴</div>
        <div style="display:flex;gap:8px">
          ${NN_PUZZLES.map((z,i)=>`<button type="button" onclick="nnLoad(${i})" style="flex:1;padding:8px 4px;border-radius:12px;border:1.8px ${doneArr[i]?'solid var(--line)':'dashed var(--sh)'};background:${doneArr[i]?'#fff':'var(--bar)'};display:flex;flex-direction:column;align-items:center;gap:4px;font-size:10px;font-weight:700;color:${doneArr[i]?'var(--line)':'var(--mu)'}"><canvas class="px" id="nndx_${i}" width="${z.s}" height="${z.s}" style="width:28px;height:28px"></canvas><span>${doneArr[i]?z.n:'???'}</span></button>`).join('')}
        </div>
      </div>
    </div>`;
  NN_PUZZLES.forEach((z, i) => {
    const cv = $('nndx_' + i); if (!cv) return;
    const c = cv.getContext('2d'); c.clearRect(0, 0, z.s, z.s);
    for (let r = 0; r < z.s; r++) for (let col = 0; col < z.s; col++) {
      const ch = z.c[r][col]; if (ch === '.') continue;
      c.fillStyle = doneArr[i] ? NN_PAL[ch] : '#d8cbd2';
      c.fillRect(col, r, 1, 1);
    }
  });
}

/* =========================================================
   8. 甜点翻翻乐 (3D FLIP + CUSTOM VECTOR SVG ICONS!)
   ========================================================= */
const MEM_SVGS = [
  ['#e06d92', '<path d="M12 20s-7-4.5-9-8.6A5.2 5.2 0 0 1 12 6.5a5.2 5.2 0 0 1 9 4.9C19 15.5 12 20 12 20z"/>'],
  ['#e09f2d', '<path d="M12 3l2.6 5.6 6.2.8-4.5 4.3 1.1 6.2L12 17l-5.4 2.9 1.1-6.2-4.5-4.3 6.2-.8z"/>'],
  ['#5b9bd5', '<path d="M16 4a8 8 0 1 0 4 14 6.5 6.5 0 1 1-4-14z"/>'],
  ['#4fa87e', '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="6.5" r="2.2"/><circle cx="12" cy="17.5" r="2.2"/><circle cx="6.5" cy="12" r="2.2"/><circle cx="17.5" cy="12" r="2.2"/>'],
  ['#9c84cf', '<path d="M7 18h10a4 4 0 0 0 .8-7.9A5.5 5.5 0 0 0 7 11a3.5 3.5 0 0 0 0 7z"/>'],
  ['#e07a60', '<circle cx="9" cy="16" r="3.5"/><circle cx="16" cy="15" r="3.5"/><path d="M9 12.5c1-5 4-7.5 6-8.5M16 11.5c0-3.5-.5-5.5-1-7.5"/>']
];
let _memCards = [], _memOpen = [], _memLock = false, _memMoves = 0, _memPairs = 0;

function memInit() {
  _memOpen = []; _memLock = false; _memMoves = 0; _memPairs = 0;
  _memCards = [...MEM_SVGS, ...MEM_SVGS].map((x, i) => ({ t: i % 6, c: x[0], s: x[1], flip: false, done: false })).sort(() => Math.random() - 0.5);
}
function memTap(i) {
  const k = _memCards[i]; if (_memLock || k.flip || k.done) return;
  k.flip = true; _memOpen.push(i); sfx('tap'); renderGMem();
  if (_memOpen.length === 2) {
    _memMoves++; _memLock = true;
    const [a, b] = _memOpen;
    if (_memCards[a].t === _memCards[b].t) {
      setTimeout(() => {
        _memCards[a].done = _memCards[b].done = true;
        _memOpen = []; _memLock = false; _memPairs++; sfx('coin');
        renderGMem();
        if (_memPairs === 6) { sfx('win'); toast(`通关！共用 ${_memMoves} 步`); }
      }, 280);
    } else {
      setTimeout(() => {
        _memCards[a].flip = _memCards[b].flip = false;
        _memOpen = []; _memLock = false; renderGMem();
      }, 560);
    }
  }
}
function renderGMem() {
  if (!_memCards.length) memInit();
  $('v-gmem').innerHTML = `
    <div class="hdr">
      <button class="bk hdr-l" type="button" onclick="openApp('home')">‹ 桌面</button>
      <span class="hdr-c">甜点翻翻乐</span>
      <button class="bk hdr-r" type="button" onclick="memInit();renderGMem()">重开</button>
    </div>
    <div class="scroll">
      <div class="row">
        <div class="pbox" style="flex:1;padding:6px;text-align:center"><small style="font-family:var(--mono);font-size:8.5px;color:var(--mu)">步数</small><b style="display:block;font-family:var(--mono);font-size:17px">${_memMoves}</b></div>
        <div class="pbox" style="flex:1;padding:6px;text-align:center"><small style="font-family:var(--mono);font-size:8.5px;color:var(--mu)">已配对</small><b style="display:block;font-family:var(--mono);font-size:17px">${_memPairs} / 6</b></div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px">
        ${_memCards.map((k, i) => `
          <div style="perspective:600px;aspect-ratio:1/1.16;cursor:pointer" onclick="memTap(${i})">
            <div style="position:relative;width:100%;height:100%;transition:transform .34s var(--spring);transform-style:preserve-3d;transform:${k.flip||k.done?'rotateY(180deg)':'none'}">
              <div style="position:absolute;inset:0;border-radius:12px;border:2px solid var(--line);box-shadow:2px 3px 0 var(--sh);backface-visibility:hidden;-webkit-backface-visibility:hidden;background:repeating-linear-gradient(135deg,#f8d8e3 0,#f8d8e3 6px,#fceaf0 6px,#fceaf0 12px);display:flex;align-items:center;justify-content:center">
                <i style="width:18px;height:18px;border-radius:50%;border:2px solid var(--acc);background:#fff;display:block"></i>
              </div>
              <div style="position:absolute;inset:0;border-radius:12px;border:2px solid ${k.done?'#3a8a64':'var(--line)'};box-shadow:2px 3px 0 var(--sh);backface-visibility:hidden;-webkit-backface-visibility:hidden;transform:rotateY(180deg);background:${k.done?'var(--mint-soft)':'#fff'};display:flex;align-items:center;justify-content:center">
                <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="${k.c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${k.s}</svg>
              </div>
            </div>
          </div>`).join('')}
      </div>
    </div>`;
}

/* =========================================================
   9. 电子种花 (REAL SVG POTS + GROWTH + WATER + SEND BOUQUET!)
   ========================================================= */
const FL_TYPES = [
  { n:'莓果玫瑰', c:'#e06d92', c2:'#ffd6e2' },
  { n:'晴空雏菊', c:'#6ca0c9', c2:'#fff6d2' },
  { n:'奶油郁金香', c:'#f2be5c', c2:'#ffe8b8' }
];
function flSvg(p, col, col2) {
  if (p < 35) return `<svg viewBox="0 0 76 88" width="74" height="86"><ellipse cx="38" cy="59" rx="14" ry="4" fill="#6b4e42"/><path d="M22 58h32l-4 24a4 4 0 0 1-4 3H30a4 4 0 0 1-4-3z" fill="#e5a998" stroke="#4f3a4a" stroke-width="2.2"/><rect x="19" y="54" width="38" height="7" rx="3" fill="#f0c0b0" stroke="#4f3a4a" stroke-width="2.2"/><circle cx="38" cy="57" r="3" fill="#d9c098" stroke="#4f3a4a" stroke-width="1.5"/></svg>`;
  if (p < 70) return `<svg viewBox="0 0 76 88" width="74" height="86"><path d="M22 58h32l-4 24a4 4 0 0 1-4 3H30a4 4 0 0 1-4-3z" fill="#e5a998" stroke="#4f3a4a" stroke-width="2.2"/><rect x="19" y="54" width="38" height="7" rx="3" fill="#f0c0b0" stroke="#4f3a4a" stroke-width="2.2"/><path d="M38 55V38" stroke="#4f9b7e" stroke-width="3" stroke-linecap="round"/><path d="M38 43c-6-6-13-4-11 2 4 3 11 0 11-2zM38 40c6-6 13-4 11 2-4 3-11 0-11-2z" fill="#6ec29a" stroke="#4f3a4a" stroke-width="1.8"/></svg>`;
  if (p < 100) return `<svg viewBox="0 0 76 88" width="74" height="86"><path d="M22 58h32l-4 24a4 4 0 0 1-4 3H30a4 4 0 0 1-4-3z" fill="#e5a998" stroke="#4f3a4a" stroke-width="2.2"/><rect x="19" y="54" width="38" height="7" rx="3" fill="#f0c0b0" stroke="#4f3a4a" stroke-width="2.2"/><path d="M38 55V26" stroke="#4f9b7e" stroke-width="3" stroke-linecap="round"/><path d="M38 44c-7-5-13-2-10 3 4 2 10-1 10-3zM38 41c7-5 13-2 10 3-4 2-10-1-10-3z" fill="#6ec29a" stroke="#4f3a4a" stroke-width="1.8"/><ellipse cx="38" cy="24" rx="7" ry="9" fill="${col}" stroke="#4f3a4a" stroke-width="2"/></svg>`;
  return `<svg viewBox="0 0 76 88" width="74" height="86"><path d="M22 58h32l-4 24a4 4 0 0 1-4 3H30a4 4 0 0 1-4-3z" fill="#e5a998" stroke="#4f3a4a" stroke-width="2.2"/><rect x="19" y="54" width="38" height="7" rx="3" fill="#f0c0b0" stroke="#4f3a4a" stroke-width="2.2"/><path d="M38 55V25" stroke="#4f9b7e" stroke-width="3" stroke-linecap="round"/><path d="M38 44c-8-5-14-2-10 4 4 2 10-1 10-4zM38 41c8-5 14-2 10 4-4 2-10-1-10-4z" fill="#6ec29a" stroke="#4f3a4a" stroke-width="1.8"/><circle cx="38" cy="14" r="7" fill="${col}" stroke="#4f3a4a" stroke-width="1.8"/><circle cx="29" cy="21" r="7" fill="${col}" stroke="#4f3a4a" stroke-width="1.8"/><circle cx="47" cy="21" r="7" fill="${col}" stroke="#4f3a4a" stroke-width="1.8"/><circle cx="33" cy="29" r="7" fill="${col}" stroke="#4f3a4a" stroke-width="1.8"/><circle cx="43" cy="29" r="7" fill="${col}" stroke="#4f3a4a" stroke-width="1.8"/><circle cx="38" cy="22" r="5.5" fill="${col2}" stroke="#4f3a4a" stroke-width="1.6"/></svg>`;
}
function flWaterAll() {
  const g = S.saves.garden; let hit = false;
  g.pots.forEach(p => { if (p.p < 100) { p.p = Math.min(100, p.p + 28); hit = true; } });
  saveState(); sfx(hit ? 'water' : 'x'); renderGFL();
}
function flTapPot(i) {
  const g = S.saves.garden, p = g.pots[i]; if (!p) return;
  if (p.p >= 100) {
    g.vase.push(p.f); p.p = 0; p.f = (p.f + 1) % 3;
    sfx('bloom'); toast(`收获了一朵${FL_TYPES[g.vase[g.vase.length - 1]].n}`);
  } else {
    p.p = Math.min(100, p.p + 26);
    sfx(p.p >= 100 ? 'bloom' : 'water');
  }
  saveState(); renderGFL();
}
function flSendBouquet() {
  const g = S.saves.garden;
  if (!g.vase.length) { sfx('err'); return toast('先收获至少 1 朵花吧'); }
  const cnt = g.vase.length; g.vase = []; saveState(); sfx('win'); renderGFL();
  pushCrossModeMsg(`送你一束亲手种的 ${cnt} 朵小花～`, S.profile.name || '我');
  toast('花束已送进聊天');
}
function renderGFL() {
  if (!S.saves.garden) S.saves.garden = { pots:[{f:0,p:24},{f:1,p:68},{f:2,p:100}], vase:[] };
  const g = S.saves.garden;
  $('v-gfl').innerHTML = `
    <div class="hdr">
      <button class="bk hdr-l" type="button" onclick="openApp('home')">‹ 桌面</button>
      <span class="hdr-c">电子种花</span>
      <button class="bk hdr-r" type="button" onclick="flWaterAll()">浇水</button>
    </div>
    <div class="scroll">
      <div style="padding:14px 10px 12px;border-radius:16px;border:2.2px solid var(--line);box-shadow:3px 4px 0 var(--sh);background:linear-gradient(180deg,#e9f3fb 0%,#f8eaf0 66%,#d9c0b2 66%,#c8ae9f 100%);display:grid;grid-template-columns:repeat(3,1fr);gap:8px;align-items:end">
        ${g.pots.map((pt, i) => {
          const ft = FL_TYPES[pt.f % 3], ready = pt.p >= 100;
          return `<div style="display:flex;flex-direction:column;align-items:center;gap:6px;cursor:pointer" onclick="flTapPot(${i})">
            ${flSvg(pt.p, ft.c, ft.c2)}
            <div style="width:100%;height:6px;border-radius:99px;background:rgba(255,255,255,.78);border:1.4px solid var(--line);overflow:hidden"><i style="display:block;height:100%;width:${pt.p}%;background:${ready?'#e06d92':'#5ab48b'}"></i></div>
            <span style="font-size:10.5px;font-weight:700">${ready?'可收获':ft.n}</span>
          </div>`;
        }).join('')}
      </div>
      <div class="pbox" style="padding:12px 13px;display:flex;flex-direction:column;gap:8px">
        <div class="row spb"><b style="font-size:13px">我的花瓶</b><span style="font-family:var(--mono);font-size:10.5px;color:var(--mu)">${g.vase.length} 朵</span></div>
        <div class="row" style="flex-wrap:wrap;gap:6px">${g.vase.length ? g.vase.map(idx=>`<span style="padding:4px 10px;border-radius:99px;background:var(--bar);border:1.8px solid var(--line);font-size:11.5px;font-weight:700;display:inline-flex;align-items:center;gap:5px"><i style="width:9px;height:9px;border-radius:50%;background:${FL_TYPES[idx%3].c};border:1.3px solid var(--line);display:block"></i>${FL_TYPES[idx%3].n}</span>`).join('') : '<span style="font-size:11.5px;color:var(--mu)">开花后点花盆收获</span>'}</div>
      </div>
      <button class="pill acc" style="padding:10px" type="button" onclick="flSendBouquet()">把花束送进聊天</button>
    </div>`;
}

/* =========================================================
   10. AI 桌游房 (海龟汤 / 谁是卧底 · 仅主动点击调 API)
   ========================================================= */
let _aiMode = 'soup', _aiLog = [];
function renderGAI() {
  $('v-gai').innerHTML = `
    <div class="hdr">
      <button class="bk hdr-l" type="button" onclick="openApp('home')">‹ 桌面</button>
      <span class="hdr-c">AI 桌游房</span>
      <span class="hdr-r"></span>
    </div>
    <div class="scroll">
      <div class="seg">
        <button type="button" class="${_aiMode==='soup'?'on':''}" onclick="_aiMode='soup';renderGAI()">海龟汤</button>
        <button type="button" class="${_aiMode==='spy'?'on':''}" onclick="_aiMode='spy';renderGAI()">谁是卧底</button>
      </div>
      ${_aiMode === 'soup' ? `
        <div class="pbox" style="padding:13px;background:#fffdf8;border-left:4px solid var(--lav)">
          <small style="font-family:var(--mono);font-size:9.5px;font-weight:800;color:#6c55a3;letter-spacing:1px">SOUP</small>
          <p style="margin:6px 0 0;font-size:13px;line-height:1.6">深夜十二点，便利店店员在柜台放了一杯加满冰的莓果饮，明明没人付钱，她却安心笑了。</p>
        </div>
        <div class="row">
          <input class="inp" id="aiSoupQ" placeholder="输入一个只需答「是/否」的问题…" />
          <button class="pill acc" type="button" onclick="askAISoup()">提问</button>
        </div>
        <div style="display:flex;flex-direction:column;gap:7px">
          ${_aiLog.map(x=>`<div class="pbox" style="padding:9px 11px;font-size:12px;line-height:1.5"><b>Q：</b>${esc(x.q)}<br/><b style="color:var(--acc-dk)">A：</b>${esc(x.a)}</div>`).join('')}
        </div>
      ` : `
        <div class="pbox" style="padding:13px;background:#fffdf8;border-left:4px solid var(--acc)">
          <small style="font-family:var(--mono);font-size:9.5px;font-weight:800;color:var(--acc-dk)">UNDERCOVER</small>
          <div style="font-size:17px;font-weight:800;margin-top:4px">你的词卡：冰淇淋</div>
        </div>
        <div class="pbox" style="padding:12px;font-size:12.5px;color:var(--mu);line-height:1.65">添加角色卡并配好 API 后，可在这里发起一轮发言或投票，仅在点击按钮时调用接口。</div>
      `}
    </div>`;
}
async function askAISoup() {
  const q = $('aiSoupQ')?.value.trim(); if (!q) return;
  if (!S.api.base || !S.api.key || !S.api.model) return toast('请先在设置配置 API');
  toast('主持人思考中…');
  try {
    const a = await callLLM([
      { role:'system', content:'你是海龟汤主持人。汤面：深夜十二点便利店店员放了一杯加满冰的莓果饮，没人付钱却安心笑了。汤底：那是留给刚下班、习惯喝冰饮的夜班恋人/朋友的。请只简短回答「是/否/无关」并带一句温柔提示。' },
      { role:'user', content: q }
    ]);
    _aiLog.unshift({ q, a: a.trim() }); sfx('coin'); renderGAI();
  } catch (e) { toast(e.message.slice(0, 32)); }
}
