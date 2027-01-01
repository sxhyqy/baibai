/* =========================================================
   小白机 2.0 · games1.js (FULL-DETAIL, ZERO CUTS!)
   1. 暖灯厚松饼屋（精修软像素 · 会嘟嘟讲话 · 小火慢煎 · 长期存档）
   2. 切水果+（柔和投影 · 双层亮刃 · 一分为二 · 果汁飞溅 · 连击）
   3. 2048+（果冻弹簧合并 · 小锤子敲碎 · 撤回 · 最高分存档）
   4. 扫雷+（8×8/10×10 · 首击必安全 · 涟漪波纹 · 小花旗 · 最佳存档）
   ========================================================= */
'use strict';

/* =========================================================
   1. 暖灯厚松饼屋 (FULL REFINED SOFT-PIXEL EDITION)
   ========================================================= */
const PK_SAUCES = [
  { id:'maple', n:'枫糖',   top:'#d9863b', hi:'#f4ba6c', dr:'#a85f24' },
  { id:'jam',   n:'草莓酱', top:'#ec6f92', hi:'#ffb8cc', dr:'#c4496c' },
  { id:'cream', n:'鲜奶油', top:'#fffaf8', hi:'#ffffff', dr:'#e8d6df' }
];
const PK_TOPS = [
  { id:'butter', n:'黄油' },
  { id:'berry',  n:'草莓' },
  { id:'blue',   n:'蓝莓' },
  { id:'cherry', n:'樱桃' }
];
const PK_TOOLS = [...PK_SAUCES, ...PK_TOPS];
const PK_ORDERS = [
  { who:'小猫', kind:0, say:'喵～来两层金黄厚松饼，淋草莓酱，放 2 颗草莓和 1 颗樱桃～',
    hint:'2层 + 草莓酱 + 草莓×2 + 樱桃×1', layers:2, sauce:'jam', tops:{berry:2,cherry:1}, pay:24 },
  { who:'垂耳兔', kind:1, say:'下午好！三层蓬松松饼，配枫糖、一块黄油和 2 颗蓝莓吧～',
    hint:'3层 + 枫糖 + 黄油×1 + 蓝莓×2', layers:3, sauce:'maple', tops:{butter:1,blue:2}, pay:28 },
  { who:'小奶狗', kind:2, say:'汪！要两层松饼、厚鲜奶油，加 2 颗草莓和 1 块黄油！',
    hint:'2层 + 鲜奶油 + 草莓×2 + 黄油×1', layers:2, sauce:'cream', tops:{berry:2,butter:1}, pay:26 },
  { who:'小猫', kind:0, say:'三层全都要！草莓酱打底，草莓、蓝莓、樱桃各 1 颗～',
    hint:'3层 + 草莓酱 + 草莓/蓝莓/樱桃各1', layers:3, sauce:'jam', tops:{berry:1,blue:1,cherry:1}, pay:34 }
];
const PK_DECORS = [
  { id:'lamp', n:'暖灯挂饰', sub:'每单 +4 · 可开关', cost:35 },
  { id:'vase', n:'窗台花箱', sub:'每单 +5 · 绿植鲜花', cost:45 },
  { id:'case', n:'甜品展柜', sub:'每单 +6 · 吧台蛋糕', cost:60 },
  { id:'cat',  n:'招财小猫', sub:'每单 +8 · 可撸冒心', cost:75 }
];
const PK_SKIES = ['day', 'sunset', 'night'];
const PK_SKY_LBL = { day:'晴日', sunset:'暮色', night:'夜灯' };
const PK_FRONT_RATE = 13; // ~3.5s to golden
const PK_BACK_RATE  = 15; // ~3.0s to golden

let _pkScreen = 'front', _pkPhase = 'cook', _pkTool = 'jam';
let _pkStack = [], _pkSauce = null, _pkPlaced = [];
let _pkGrid = { on:false, heat:0, flipped:false, backHeat:0, flipAnim:0, ding:false, bDing:false };
let _pkLampOn = true, _pkFrame = 0, _pkCatHeart = 0, _pkCustHop = 0, _pkLastTs = performance.now(), _pkRAF = 0;
let _pkFW = 168, _pkFH = 210, _pkPW = 160, _pkPH = 160;
let _pkTalkTxt = '', _pkTalkIdx = 0, _pkTalkOn = false, _pkTalkTm = 0, _pkMouth = false;
let _pkReceipt = null;

function pkSave() {
  if (!S.saves.pancake) S.saves.pancake = { day:1, coins:60, ordIdx:0, owned:{}, skyIdx:1 };
  if (!S.saves.pancake.owned) S.saves.pancake.owned = {};
  return S.saves.pancake;
}
function pkOrd() { const sv = pkSave(); return PK_ORDERS[sv.ordIdx % PK_ORDERS.length]; }
function pkBonus() { const o = pkSave().owned; return (o.lamp?4:0)+(o.vase?5:0)+(o.case?6:0)+(o.cat?8:0); }

function pkFillGradY(c, x, y, w, h, topHex, botHex) {
  const a = hex2rgb(topHex), b = hex2rgb(botHex);
  const bands = Math.max(4, Math.min(18, h)), bh = h / bands;
  for (let i = 0; i < bands; i++) {
    const t = i / Math.max(1, bands - 1);
    c.fillStyle = `rgb(${Math.round(a[0]+(b[0]-a[0])*t)},${Math.round(a[1]+(b[1]-a[1])*t)},${Math.round(a[2]+(b[2]-a[2])*t)})`;
    c.fillRect(x, Math.round(y + i * bh), w, Math.ceil(bh) + 1);
  }
}

function pkSpeak(text) {
  clearInterval(_pkTalkTm);
  _pkTalkTxt = text; _pkTalkIdx = 0; _pkTalkOn = true; _pkMouth = true;
  if ($('pkSay')) $('pkSay').textContent = '';
  if ($('pkSpName')) $('pkSpName').style.opacity = '1';
  _pkTalkTm = setInterval(() => {
    _pkTalkIdx++;
    if ($('pkSay')) $('pkSay').textContent = _pkTalkTxt.slice(0, _pkTalkIdx);
    const ch = _pkTalkTxt[_pkTalkIdx - 1];
    _pkMouth = (_pkTalkIdx % 2 === 1);
    if (ch && _pkTalkIdx % 2 === 1 && !/[，。！？～、\s]/.test(ch)) voiceBlip(pkOrd().kind);
    if (_pkTalkIdx >= _pkTalkTxt.length) pkFinishSpeech();
  }, 22);
}
function pkFinishSpeech() {
  clearInterval(_pkTalkTm); _pkTalkOn = false; _pkMouth = false;
  if ($('pkSay')) $('pkSay').textContent = _pkTalkTxt;
}

function pkSyncSizes() {
  const sc = $('pkSceneCard');
  if (sc) {
    const r = sc.getBoundingClientRect();
    if (r.width && r.height) {
      _pkFW = 168; _pkFH = Math.max(175, Math.min(270, Math.round(_pkFW * (r.height / r.width))));
      const fc = $('pkFrontCv');
      if (fc && (fc.width !== _pkFW || fc.height !== _pkFH)) { fc.width = _pkFW; fc.height = _pkFH; }
      const bub = $('pkSpeechBox');
      if (bub) {
        const counterY = Math.round(_pkFH * 0.72), earsTop = counterY - 44;
        bub.style.bottom = (((_pkFH - earsTop + 8) / _pkFH) * 100).toFixed(1) + '%';
      }
    }
  }
  const wf = $('pkWsFrame');
  if (wf) {
    const r = wf.getBoundingClientRect();
    if (r.width && r.height) {
      _pkPW = 160; _pkPH = Math.max(130, Math.min(210, Math.round(_pkPW * (r.height / r.width))));
      const pc = $('pkPrepCv');
      if (pc && (pc.width !== _pkPW || pc.height !== _pkPH)) { pc.width = _pkPW; pc.height = _pkPH; }
    }
  }
}

function pkDrawCritter(c, cx, baseY, kind, talking, isHappy) {
  const bob = Math.round(Math.sin(_pkFrame * 0.09) * 0.8);
  const hop = _pkCustHop > 0 ? Math.round(Math.sin((_pkCustHop / 14) * Math.PI) * 7) : 0;
  const x = Math.round(cx), y = Math.round(baseY - bob - hop);
  const P = (dx, dy, w, h, col) => { c.fillStyle = col; c.fillRect(x+dx, y+dy, w, h); };

  const sw = kind===0?'#f29ab6':kind===1?'#b4a0dc':'#6ea8d4';
  const swHi = kind===0?'#f8bfd0':kind===1?'#cfc0ec':'#9ac4e6';
  const swDk = kind===0?'#d46e8e':kind===1?'#8f7ab8':'#4d85b0';
  P(-13,-16,26,16,'#4f3a4a'); P(-12,-15,24,15,sw); P(-11,-15,4,13,swHi); P(-12,-2,24,2,swDk);
  for (let kx = -9; kx <= 8; kx += 4) P(kx,-7,1,3,swDk);
  P(-7,-15,14,2,'#fffdf9'); P(-5,-13,10,1,'#eed6de');
  if (kind===0) { P(-2,-13,4,4,'#4f3a4a'); P(-1,-12,2,2,'#f2be5c'); P(-1,-12,1,1,'#fff9d6'); }
  if (kind===2) { P(-12,-14,24,3,'#fffdf9'); [-9,-3,3,9].forEach(sx=>P(sx,-14,2,3,'#e06d92')); }

  if (kind===0) {
    P(-12,-37,6,8,'#4f3a4a'); P(-11,-36,4,7,'#fffdf8'); P(-10,-34,2,4,'#f5b2c4');
    P(6,-37,6,8,'#4f3a4a');   P(7,-36,4,7,'#fffdf8');  P(8,-34,2,4,'#f5b2c4');
  } else if (kind===1) {
    const dip = talking && _pkMouth ? 1 : 0;
    P(-11,-44+dip,6,15-dip,'#4f3a4a'); P(-10,-43+dip,4,14-dip,'#fffdf8'); P(-9,-41+dip,2,9-dip,'#f5b2c4');
    P(5,-44,6,15,'#4f3a4a');           P(6,-43,4,14,'#fffdf8');           P(7,-41,2,9,'#f5b2c4');
  } else {
    P(-17,-29,6,11,'#4f3a4a'); P(-16,-28,4,9,'#d9ad8c'); P(-15,-27,2,6,'#e8c6aa');
    P(11,-29,6,11,'#4f3a4a');  P(12,-28,4,9,'#d9ad8c');  P(13,-27,2,6,'#e8c6aa');
  }
  P(-12,-32,24,17,'#4f3a4a'); P(-13,-30,26,13,'#4f3a4a'); P(-14,-28,28,9,'#4f3a4a');
  P(-11,-31,22,15,'#fffdf8'); P(-12,-29,24,11,'#fffdf8'); P(-13,-27,26,7,'#fffdf8');
  P(-10,-17,20,1,'#f2e2e8');
  if (kind===0) { P(-2,-33,4,2,'#4f3a4a'); P(-2,-32,4,2,'#fffdf8'); }
  if (kind===1) { P(-6,-31,4,3,'#4f3a4a'); P(-5,-30,2,1,'#f2be5c'); P(-4,-30,1,1,'#fff'); }
  if (kind===2) { P(-8,-30,4,2,'#e6c4a8'); P(4,-30,4,2,'#e6c4a8'); }

  const blink = (_pkFrame % 115) > 108;
  if (isHappy) {
    P(-8,-24,4,1,'#4f3a4a'); P(-9,-23,1,1,'#4f3a4a'); P(-4,-23,1,1,'#4f3a4a');
    P(4,-24,4,1,'#4f3a4a');  P(3,-23,1,1,'#4f3a4a');  P(8,-23,1,1,'#4f3a4a');
  } else if (blink) {
    P(-9,-23,5,1,'#4f3a4a'); P(4,-23,5,1,'#4f3a4a');
  } else {
    P(-8,-25,4,4,'#4f3a4a'); P(-8,-25,2,2,'#fff'); P(-5,-22,1,1,'#8c7484');
    P(4,-25,4,4,'#4f3a4a');  P(4,-25,2,2,'#fff');  P(7,-22,1,1,'#8c7484');
  }
  P(-11,-21,3,2,'#f7adc2'); P(8,-21,3,2,'#f7adc2');
  if (talking && _pkMouth) { P(-2,-21,4,3,'#4f3a4a'); P(-1,-20,2,2,'#eb7d98'); }
  else { P(-1,-21,2,1,'#d4768c'); P(-3,-20,2,1,'#4f3a4a'); P(1,-20,2,1,'#4f3a4a'); P(-1,-19,2,1,'#4f3a4a'); }
  const py = Math.round(baseY);
  c.fillStyle='#4f3a4a'; c.fillRect(x-12,py-2,6,4); c.fillRect(x+6,py-2,6,4);
  c.fillStyle='#fffdf8'; c.fillRect(x-11,py-1,4,2); c.fillRect(x+7,py-1,4,2);
  if (_pkCustHop > 0) _pkCustHop--;
}

function pkDrawFrontScene() {
  const cv = $('pkFrontCv'); if (!cv) return;
  const c = cv.getContext('2d'), W = _pkFW, H = _pkFH, sv = pkSave();
  const sky = PK_SKIES[sv.skyIdx % 3], owned = sv.owned;
  const counterY = Math.round(H * 0.72), cx = Math.round(W / 2);

  if (sky === 'night') pkFillGradY(c,0,0,W,counterY,'#3e3652','#574b68');
  else pkFillGradY(c,0,0,W,counterY,'#fff4f6','#f6dee4');
  c.fillStyle = sky==='night'?'rgba(255,255,255,0.04)':'rgba(255,255,255,0.38)';
  for (let x = 4; x < W; x += 12) c.fillRect(x, 12, 4, counterY - 12);

  const wainY = counterY - 26;
  c.fillStyle = sky==='night'?'#4e4054':'#e8c5b4'; c.fillRect(0,wainY,W,26);
  c.fillStyle = sky==='night'?'#69566e':'#fff3e8'; c.fillRect(0,wainY-2,W,2);
  c.fillStyle = 'rgba(79,58,74,0.12)';
  for (let x = 8; x < W; x += 16) c.fillRect(x, wainY+2, 1, 24);

  c.fillStyle = 'rgba(79,58,74,0.12)'; c.fillRect(0,13,W,3);
  for (let x = 0; x < W; x += 16) {
    c.fillStyle = ((x/16)%2===0)?'#ec8fae':'#fffdf9';
    c.fillRect(x,0,16,10); c.fillRect(x+1,10,14,2); c.fillRect(x+3,12,10,1);
  }
  c.fillStyle = '#4f3a4a'; c.fillRect(0,13,W,1);

  const bCols = ['#f08aa9','#fffdf9','#f2be5c','#9fd2f0'];
  for (let i = 0; i < 9; i++) {
    const bx = 10 + i * 18, dip = Math.round(Math.sin((i/8)*Math.PI)*6);
    c.fillStyle='#8c7080'; c.fillRect(bx-6,17+dip,16,1);
    c.fillStyle=bCols[i%4]; c.fillRect(bx-3,18+dip,7,3); c.fillRect(bx-2,21+dip,5,2); c.fillRect(bx-1,23+dip,3,1);
  }

  const winW=46, winH=52, winX=10, winY=counterY-62;
  c.fillStyle='#4f3a4a'; c.fillRect(winX-1,winY-1,winW+2,winH+2);
  c.fillStyle='#fffdf9'; c.fillRect(winX,winY,winW,winH);
  const wx=winX+2, wy=winY+2, ww=winW-4, wh=winH-4;
  if (sky==='day') pkFillGradY(c,wx,wy,ww,wh,'#6cb0e0','#d8f0fc');
  else if (sky==='sunset') pkFillGradY(c,wx,wy,ww,wh,'#5c5484','#f9caa2');
  else pkFillGradY(c,wx,wy,ww,wh,'#1e2646','#4c5984');
  if (sky==='night') {
    c.fillStyle='#fff6c8'; c.fillRect(wx+29,wy+6,7,7);
    c.fillStyle='#2a3358'; c.fillRect(wx+32,wy+5,6,6);
    [[8,8],[16,15],[22,6],[9,22]].forEach(([sx,sy],i)=>{ if((Math.floor(_pkFrame/18)+i)%3!==0){ c.fillStyle='#fff8d6'; c.fillRect(wx+sx,wy+sy,1,1); } });
  } else {
    const sy = sky==='sunset'?wy+26:wy+8;
    c.fillStyle='rgba(255,244,192,0.4)'; c.fillRect(wx+26,sy-2,10,10);
    c.fillStyle='#fff8d4'; c.fillRect(wx+28,sy,6,6);
    const clX = wx + ((Math.floor(_pkFrame/26))%30);
    c.fillStyle=sky==='sunset'?'rgba(255,216,204,0.85)':'rgba(255,255,255,0.9)';
    c.fillRect(clX,wy+11,11,3); c.fillRect(clX+2,wy+9,7,2);
  }
  c.fillStyle = sky==='night'?'#283054':(sky==='sunset'?'#7c6282':'#8ebad4');
  for (let i = 0; i < ww; i++) { const hh=Math.round(9+Math.sin(i*0.16)*3); c.fillRect(wx+i,wy+wh-hh,1,hh); }
  c.fillStyle='rgba(255,250,252,0.55)'; c.fillRect(wx,wy,5,wh); c.fillRect(wx+ww-5,wy,5,wh);
  c.fillStyle='#fffdf9'; c.fillRect(wx+Math.floor(ww/2)-1,wy,2,wh); c.fillRect(wx,wy+Math.floor(wh/2)-1,ww,2);
  c.fillStyle='#4f3a4a'; c.fillRect(winX-3,winY+winH,winW+6,4);
  c.fillStyle='#e5c2ab'; c.fillRect(winX-2,winY+winH+1,winW+4,2);

  if (owned.vase) {
    c.fillStyle='#4f3a4a'; c.fillRect(winX+6,winY+winH-6,34,7);
    c.fillStyle='#d98f7a'; c.fillRect(winX+7,winY+winH-5,32,5);
    [[11,'#e06d92'],[20,'#f2be5c'],[29,'#6ca0c9']].forEach(([dx,fc])=>{
      c.fillStyle='#5ab48b'; c.fillRect(winX+dx,winY+winH-9,5,4);
      c.fillStyle=fc; c.fillRect(winX+dx,winY+winH-13,5,4);
      c.fillStyle='#fff'; c.fillRect(winX+dx+2,winY+winH-12,1,1);
    });
  }

  const mbX=W-56, mbY=counterY-60;
  c.fillStyle='#4f3a4a'; c.fillRect(mbX,mbY,46,30);
  c.fillStyle='#78554a'; c.fillRect(mbX+1,mbY+1,44,28);
  c.fillStyle='#3b524e'; c.fillRect(mbX+3,mbY+3,40,24);
  c.fillStyle='#f2be5c'; c.fillRect(mbX+6,mbY+9,9,3); c.fillRect(mbX+6,mbY+13,9,3);
  c.fillStyle='#fde5ed'; c.fillRect(mbX+18,mbY+8,20,2);
  c.fillStyle='#fff3d6'; c.fillRect(mbX+18,mbY+13,22,2);
  c.fillStyle='#e6f2fb'; c.fillRect(mbX+18,mbY+18,16,2);
  c.fillStyle='#f4b8c8'; c.fillRect(mbX+6,mbY+21,32,2);
  c.fillStyle='#4f3a4a'; c.fillRect(mbX+2,mbY+37,42,4);
  c.fillStyle='#dfbc9e'; c.fillRect(mbX+3,mbY+38,40,2);
  c.fillStyle='#4f3a4a'; c.fillRect(mbX+7,mbY+30,7,8); c.fillStyle='#f08aa9'; c.fillRect(mbX+8,mbY+32,5,5);
  c.fillStyle='#4f3a4a'; c.fillRect(mbX+18,mbY+29,7,9); c.fillStyle='#9fd2f0'; c.fillRect(mbX+19,mbY+31,5,6);
  c.fillStyle='#4f3a4a'; c.fillRect(mbX+29,mbY+32,8,6); c.fillStyle='#fffdf9'; c.fillRect(mbX+30,mbY+33,6,4);

  if (owned.lamp) {
    c.fillStyle='#4f3a4a'; c.fillRect(cx-1,13,2,14);
    c.fillStyle='#4f3a4a'; c.fillRect(cx-9,26,18,6); c.fillRect(cx-6,24,12,3);
    c.fillStyle=_pkLampOn?'#ffe08e':'#d4c8d0'; c.fillRect(cx-8,27,16,4); c.fillRect(cx-5,25,10,2);
    if (_pkLampOn) {
      c.fillStyle='#fffbe2'; c.fillRect(cx-4,31,8,1);
      const a = sky==='night'?0.24:0.1;
      for (let y = 32; y < counterY + 4; y += 2) {
        const hw = 6 + (y - 32) * 0.45;
        c.fillStyle = `rgba(255,230,158,${a})`;
        c.fillRect(Math.floor(cx - hw), y, Math.ceil(hw * 2), 1);
      }
    }
  }

  pkDrawCritter(c, cx, counterY+1, pkOrd().kind, _pkTalkOn, !!_pkReceipt);

  c.fillStyle='#4f3a4a'; c.fillRect(0,counterY,W,2);
  c.fillStyle='#fff6ec'; c.fillRect(0,counterY+2,W,6);
  c.fillStyle='#edd8c8'; c.fillRect(0,counterY+7,W,1);
  c.fillStyle='#4f3a4a'; c.fillRect(0,counterY+8,W,2);
  pkFillGradY(c,0,counterY+10,W,H-(counterY+10),'#e0b89c','#be9078');
  c.fillStyle='rgba(79,58,74,0.16)';
  for (let x = 14; x < W; x += 20) c.fillRect(x,counterY+12,1,H-counterY);
  c.fillStyle='#f0b6c8'; c.fillRect(0,H-14,W,6);
  c.fillStyle='rgba(79,58,74,0.22)'; c.fillRect(0,H-15,W,1); c.fillRect(0,H-8,W,1);

  const bellX=cx-36, bellY=counterY-5;
  c.fillStyle='#4f3a4a'; c.fillRect(bellX,bellY+3,10,3); c.fillRect(bellX+1,bellY,8,4); c.fillRect(bellX+4,bellY-2,2,2);
  c.fillStyle='#f2be5c'; c.fillRect(bellX+2,bellY+1,6,3); c.fillStyle='#fff7d2'; c.fillRect(bellX+2,bellY+1,2,2);

  if (!owned.case) {
    const mx=W-34, my=counterY-8;
    c.fillStyle='#4f3a4a'; c.fillRect(mx,my,11,9); c.fillStyle='#fffdf9'; c.fillRect(mx+1,my+1,9,7);
    c.fillStyle='#e06d92'; c.fillRect(mx+1,my+4,9,2);
    const st=Math.floor(_pkFrame/12)%4; c.fillStyle='rgba(255,255,255,0.75)';
    c.fillRect(mx+3,my-3-st,1,3); c.fillRect(mx+7,my-2-((st+2)%4),1,3);
  } else {
    const gx=W-48, gy=counterY-20;
    c.fillStyle='#4f3a4a'; c.fillRect(gx,gy,40,21);
    c.fillStyle='#cce8f8'; c.fillRect(gx+1,gy+1,38,14);
    c.fillStyle='#fff'; c.fillRect(gx+3,gy+2,6,2); c.fillRect(gx+3,gy+4,2,5);
    c.fillStyle='#f08aa9'; c.fillRect(gx+6,gy+8,9,6); c.fillStyle='#ffd4e2'; c.fillRect(gx+6,gy+8,9,2);
    c.fillStyle='#f2be5c'; c.fillRect(gx+22,gy+7,10,7); c.fillStyle='#fff'; c.fillRect(gx+22,gy+7,10,2);
    c.fillStyle='#e5c2ab'; c.fillRect(gx+1,gy+15,38,5);
  }

  if (owned.cat) {
    const kx=10, ky=counterY-14, tx=Math.sin(_pkFrame*0.14)>0?1:0;
    c.fillStyle='#4f3a4a'; c.fillRect(kx-2,ky+8,28,8); c.fillStyle='#f5b0c4'; c.fillRect(kx-1,ky+9,26,6);
    c.fillStyle='#4f3a4a'; c.fillRect(kx+4,ky,16,11); c.fillRect(kx+4,ky-3,4,3); c.fillRect(kx+16,ky-3,4,3);
    c.fillStyle='#fffdf8'; c.fillRect(kx+5,ky+1,14,9); c.fillRect(kx+5,ky-2,2,3); c.fillRect(kx+17,ky-2,2,3);
    c.fillStyle='#fffdf8'; c.fillRect(kx+19+tx,ky+7,3,2);
    c.fillStyle='#4f3a4a';
    if ((_pkFrame%95)<=88) { c.fillRect(kx+8,ky+4,2,2); c.fillRect(kx+14,ky+4,2,2); }
    else { c.fillRect(kx+8,ky+5,2,1); c.fillRect(kx+14,ky+5,2,1); }
    c.fillStyle='#f29eb4'; c.fillRect(kx+6,ky+7,2,1); c.fillRect(kx+16,ky+7,2,1);
    if (_pkCatHeart > 0) {
      const hy=ky-9-Math.floor((22-_pkCatHeart)*0.4);
      c.fillStyle='#e06d92'; c.fillRect(kx+9,hy,2,2); c.fillRect(kx+13,hy,2,2); c.fillRect(kx+8,hy+1,8,2); c.fillRect(kx+9,hy+3,6,1); c.fillRect(kx+11,hy+4,2,1);
      _pkCatHeart--;
    }
  }
}

function pkDrawPancake(c, cx, by, rx, ry, thickness, cookVal) {
  const b = Math.min(1, cookVal / 100);
  const topC = b<0.42?'#fce9be':(b<0.78?'#f0b868':'#8c5840');
  const rimC = b<0.42?'#f2cf94':(b<0.78?'#d48d44':'#5e382b');
  const hiC  = b<0.42?'#fff6dc':(b<0.78?'#fae09c':'#b0785a');
  for (let y = by-thickness; y <= by; y++) {
    for (let x = cx-rx-1; x <= cx+rx+1; x++) {
      const nx=(x-cx)/rx, ny=(y-by)/ry;
      if (nx*nx+ny*ny<=1 || (y>=by-thickness&&y<=by&&Math.abs(nx)<=1)) {
        const edge = Math.abs(nx)>0.94 || (y===by&&ny>=0.75);
        c.fillStyle = edge?'#4f3a4a':(nx>0.38?rimC:'#f2d4a6');
        c.fillRect(x,y,1,1);
      }
    }
  }
  const ty = by - thickness;
  for (let y = ty-ry-1; y <= ty+ry+1; y++) {
    for (let x = cx-rx-1; x <= cx+rx+1; x++) {
      const nx=(x-cx)/rx, ny=(y-ty)/ry, d=nx*nx+ny*ny;
      if (d<=1.08&&d>=0.9) { c.fillStyle='#4f3a4a'; c.fillRect(x,y,1,1); }
      else if (d<0.9) { c.fillStyle=(d<0.42&&ny<0)?hiC:(d<0.78?topC:rimC); c.fillRect(x,y,1,1); }
    }
  }
}

function pkDrawSauce(c, cx, ty, rx, ry, sId) {
  const s = PK_SAUCES.find(z=>z.id===sId); if (!s) return;
  const srx = rx-4, sry = ry-2;
  for (let y = ty-sry; y <= ty+sry; y++) for (let x = cx-srx; x <= cx+srx; x++) {
    const nx=(x-cx)/srx, ny=(y-ty)/sry;
    if (nx*nx+ny*ny<=0.95) { c.fillStyle=(ny<-0.25&&nx<0.15)?s.hi:s.top; c.fillRect(x,y,1,1); }
  }
  [[-16,5],[-8,8],[0,6],[9,9],[16,4]].forEach(([dx,len])=>{
    const startY = ty + Math.round(Math.sqrt(Math.max(0,1-(dx/srx)*(dx/srx)))*sry) - 1;
    c.fillStyle=s.dr; c.fillRect(cx+dx-2,startY,5,len+1);
    c.fillStyle=s.top; c.fillRect(cx+dx-1,startY,3,len);
    c.fillStyle=s.hi; c.fillRect(cx+dx-1,startY,1,Math.max(1,len-2));
  });
}

function pkDrawTop(c, x, y, id) {
  const P = (dx,dy,w,h,col) => { c.fillStyle=col; c.fillRect(Math.round(x+dx),Math.round(y+dy),w,h); };
  P(-4,1,8,2,'rgba(79,58,74,0.28)');
  if (id==='butter') { P(-5,-4,10,6,'#4f3a4a'); P(-4,-3,8,4,'#ffe485'); P(-4,-3,8,1,'#fff7cc'); P(-4,0,8,1,'#e6be4c'); }
  else if (id==='berry') { P(-4,-5,8,7,'#4f3a4a'); P(-3,-4,6,5,'#eb5e7d'); P(-2,-3,4,3,'#ffd6e0'); P(-1,-2,2,1,'#fff'); P(-3,-6,6,2,'#5ab48b'); P(-1,-7,2,1,'#4f3a4a'); P(-2,0,1,1,'#ffe89e'); P(1,0,1,1,'#ffe89e'); }
  else if (id==='blue') { P(-3,-4,6,6,'#4f3a4a'); P(-2,-3,4,4,'#5b88c4'); P(-2,-3,2,2,'#b6d4f4'); P(0,-1,1,1,'#364f7c'); }
  else if (id==='cherry') { P(0,-7,1,3,'#4f9b7e'); P(1,-8,2,1,'#4f9b7e'); P(-3,-5,6,6,'#4f3a4a'); P(-2,-4,4,4,'#de4b6e'); P(-2,-4,2,1,'#ffc2d2'); }
}

function pkDrawToolIcon(cv, id) {
  if (!cv) return; const c = cv.getContext('2d'); c.clearRect(0,0,16,16);
  const s = PK_SAUCES.find(z=>z.id===id);
  if (s) { c.fillStyle='#4f3a4a'; c.fillRect(3,6,10,6); c.fillRect(4,5,8,8); c.fillStyle=s.top; c.fillRect(4,6,8,5); c.fillStyle=s.hi; c.fillRect(5,7,3,2); c.fillStyle=s.dr; c.fillRect(5,11,2,2); c.fillRect(9,11,2,1); }
  else pkDrawTop(c, 8, 11, id);
}

function pkDrawPrepScene(dt) {
  const cv = $('pkPrepCv'); if (!cv) return;
  const c = cv.getContext('2d'), W = _pkPW, H = _pkPH, wallH = 32;
  c.fillStyle='#fff6f2'; c.fillRect(0,0,W,wallH); c.fillStyle='#eed4da';
  for (let y=12;y<wallH;y+=12) c.fillRect(0,y,W,1);
  for (let y=0;y<wallH;y+=12) { const off=((y/12)%2)*8; for(let x=off;x<W;x+=16) c.fillRect(x,y,1,12); }
  c.fillStyle='#4f3a4a'; c.fillRect(0,wallH,W,2);
  c.fillStyle='#78554a'; c.fillRect(14,8,W-28,2);
  c.fillStyle='#4f3a4a'; c.fillRect(34,10,2,8); c.fillRect(32,18,6,5); c.fillStyle='#c4d0da'; c.fillRect(33,19,4,3);
  c.fillStyle='#4f3a4a'; c.fillRect(54,10,2,7); c.fillRect(51,17,8,6); c.fillStyle='#f08aa9'; c.fillRect(52,18,6,4);
  c.fillStyle='#4f3a4a'; c.fillRect(W-44,12,10,9); c.fillStyle='#fffdf9'; c.fillRect(W-43,13,8,7); c.fillStyle='#6ca0c9'; c.fillRect(W-43,16,8,2);
  pkFillGradY(c,0,wallH+2,W,H-wallH-2,'#f6e3d4','#e2bea6');
  c.fillStyle='rgba(79,58,74,0.1)'; for(let y=wallH+18;y<H;y+=20) c.fillRect(0,y,W,1);

  if (_pkPhase === 'cook') {
    const panY = Math.round(H * 0.52) - 28;
    const plX = 112, plY = panY + 18;
    c.fillStyle='#4f3a4a'; c.fillRect(plX,plY,40,26); c.fillStyle='#fffdf8'; c.fillRect(plX+2,plY+2,36,22); c.fillStyle='#f5e0e8'; c.fillRect(plX+6,plY+6,28,14);
    _pkStack.forEach((v,i)=>pkDrawPancake(c,plX+20,plY+14-i*6,13,5,4,v));
    c.fillStyle='rgba(79,58,74,0.2)'; c.fillRect(12,panY+62,94,5);
    c.fillStyle='#4f3a4a'; c.fillRect(10,panY,94,62); c.fillStyle='#3b3340'; c.fillRect(13,panY+3,88,56); c.fillStyle='#564a5e'; c.fillRect(15,panY+5,84,3);
    c.fillStyle='#4f3a4a'; c.fillRect(0,panY+26,11,10); c.fillStyle='#cf9668'; c.fillRect(0,panY+28,9,6);

    if (_pkGrid.on) {
      const bounce = _pkGrid.flipAnim>0 ? Math.round(Math.sin((_pkGrid.flipAnim/12)*Math.PI)*13) : 0;
      const shownH = _pkGrid.flipped ? _pkGrid.backHeat : _pkGrid.heat;
      pkDrawPancake(c, 57, panY+38-bounce, 25, 11, 5, shownH);
      if (!_pkGrid.flipped && shownH>10 && shownH<84) {
        [[46,panY+30],[61,panY+35],[69,panY+27],[52,panY+39]].forEach(([bx,by],i)=>{ if((Math.floor(_pkFrame/10)+i)%3!==0){ c.fillStyle='#fff6dc'; c.fillRect(bx,by-bounce,2,2); } });
      }
      const st = Math.floor(_pkFrame/9)%6; c.fillStyle='rgba(255,255,255,0.68)';
      c.fillRect(42,panY+18-st,2,3); c.fillRect(72,panY+16-((st+2)%6),2,3);
      if (!_pkGrid.flipped) {
        _pkGrid.heat = Math.min(100, _pkGrid.heat + dt * PK_FRONT_RATE);
        pkSyncHeatPin(_pkGrid.heat);
        if (!_pkGrid.ding && _pkGrid.heat >= 45) { _pkGrid.ding = true; sfx('ding'); toast('金黄啦，点一下翻面～'); }
      } else {
        _pkGrid.backHeat = Math.min(100, _pkGrid.backHeat + dt * PK_BACK_RATE);
        pkSyncHeatPin(_pkGrid.backHeat);
        if (!_pkGrid.bDing && _pkGrid.backHeat >= 45) { _pkGrid.bDing = true; sfx('ding'); toast('两面金黄，快叠盘吧～'); }
      }
      if (_pkGrid.flipAnim > 0) _pkGrid.flipAnim--;
    } else {
      c.fillStyle='rgba(255,255,255,0.12)'; c.fillRect(41,panY+26,32,14);
    }
  } else {
    const cx = Math.round(W/2), plateY = Math.round(H*0.74);
    c.fillStyle='#fde5ed'; c.fillRect(cx-58,plateY-18,116,36);
    c.fillStyle='rgba(224,109,146,0.22)'; for(let x=cx-54;x<cx+58;x+=12) c.fillRect(x,plateY-18,4,36);
    c.fillStyle='rgba(79,58,74,0.2)'; c.fillRect(cx-52,plateY+5,104,10);
    for (let y=plateY-24;y<=plateY+14;y++) for(let x=cx-56;x<=cx+56;x++) {
      const nx=(x-cx)/54, ny=(y-(plateY-5))/20, d=nx*nx+ny*ny;
      if(d<=1.06&&d>=0.9){ c.fillStyle='#4f3a4a'; c.fillRect(x,y,1,1); }
      else if(d<0.9){ c.fillStyle=d<0.62?'#f7edf2':'#fffdf9'; c.fillRect(x,y,1,1); }
    }
    const eff = _pkStack.length ? _pkStack : [60];
    const baseY = plateY - 2; let topY = baseY;
    eff.forEach((v,i)=>{ const by=baseY-i*9; pkDrawPancake(c,cx,by,30,11,7,v); topY=by-7; });
    if (_pkSauce) pkDrawSauce(c, cx, topY, 30, 11, _pkSauce);
    _pkPlaced.forEach(t => {
      if (t.pop > 0) t.pop = Math.max(0, t.pop - 0.2);
      const lift = Math.round(Math.sin(t.pop * Math.PI) * 5);
      pkDrawTop(c, cx + t.ox, topY + t.oy - lift, t.id);
    });
  }
}

function pkSyncHeatPin(val) {
  const pin = $('pkHbPin'), lbl = $('pkHbMid'); if (!pin || !lbl) return;
  pin.style.left = val + '%';
  pin.style.background = val > 80 ? '#ef6b82' : (val >= 44 ? '#ffd873' : '#fff');
  lbl.textContent = val > 80 ? '快焦啦！' : (val >= 44 ? (_pkGrid.flipped?'金黄！快叠盘':'金黄！快翻面') : '金黄（小火慢煎）');
}

function pkLoop(ts) {
  if (curApp !== 'pancake') { _pkRAF = 0; return; }
  const dt = Math.min(0.05, Math.max(0.004, (ts - _pkLastTs) / 1000));
  _pkLastTs = ts; _pkFrame++;
  if (_pkScreen === 'front') pkDrawFrontScene();
  else pkDrawPrepScene(dt);
  _pkRAF = requestAnimationFrame(pkLoop);
}

function renderPancake() {
  const sv = pkSave(), o = pkOrd(), v = $('v-pancake'); if (!v) return;
  v.innerHTML = `
    <div class="hdr">
      <button class="bk hdr-l" type="button" onclick="pkFinishSpeech();openApp('home')">‹ 桌面</button>
      <span class="hdr-c">DAY ${sv.day} · ¥${sv.coins}</span>
      <div class="hdr-r">
        <button class="bk" type="button" onclick="pkCycleSky()">${PK_SKY_LBL[PK_SKIES[sv.skyIdx%3]]}</button>
        <button class="bk" type="button" onclick="pkOpenDecor()">装扮</button>
      </div>
    </div>
    ${_pkScreen==='front' ? `
      <div style="flex:1;min-height:0;padding:8px 10px;display:flex;flex-direction:column;overflow:hidden;position:relative">
        <div id="pkSceneCard" style="position:relative;flex:1;min-height:0;border-radius:18px;overflow:hidden;border:2.4px solid var(--line);box-shadow:0 4px 0 #cbbdbe;background:#f8e4e8">
          <canvas class="px" id="pkFrontCv" width="168" height="210" style="width:100%;height:100%;cursor:pointer"></canvas>
          <div id="pkSpeechBox" onclick="pkFinishSpeech()" style="position:absolute;left:12px;right:12px;bottom:56%;z-index:10;padding:10px 13px;border-radius:16px;background:rgba(255,254,251,.96);border:2.2px solid var(--line);box-shadow:0 4px 0 rgba(79,58,74,.18);cursor:pointer">
            <div class="row spb" style="margin-bottom:2px"><b id="pkSpName" style="font-size:11px;color:var(--acc-dk)">${esc(o.who)}</b><span style="font-family:var(--mono);font-size:9px;color:var(--mu);font-weight:700">ORDER #${String(sv.ordIdx+1).padStart(2,'0')}</span></div>
            <div id="pkSay" style="font-size:13px;line-height:1.5;font-weight:600;min-height:20px"></div>
            <div id="pkHint" style="display:none;font-size:11px;color:#5c4856;padding-top:4px;margin-top:3px;border-top:1.5px dashed var(--sh)"></div>
          </div>
          ${_pkReceipt ? `
            <div style="position:absolute;inset:0;z-index:18;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(79,58,74,.28)">
              <div style="width:100%;max-width:288px;background:#fffdf8;border:2.4px solid var(--line);border-radius:16px;box-shadow:4px 6px 0 rgba(79,58,74,.28);padding:15px;display:flex;flex-direction:column;gap:7px">
                <div style="text-align:center;border-bottom:1.8px dashed var(--sh);padding-bottom:7px"><b style="font-size:16px">${_pkReceipt.pct>=90?'超好吃！':(_pkReceipt.pct>=70?'很不错呀～':'下次会更香')}</b><div style="font-family:var(--mono);font-size:28px;font-weight:800;color:var(--acc-dk)">${_pkReceipt.pct}%</div></div>
                <div class="row spb" style="font-size:12.5px"><span>松饼层数 (${_pkReceipt.lCnt}/${_pkReceipt.lWant})</span><b style="color:var(--acc-dk)">${_pkReceipt.lS}%</b></div>
                <div class="row spb" style="font-size:12.5px"><span>煎烤火候</span><b style="color:var(--acc-dk)">${_pkReceipt.cS}%</b></div>
                <div class="row spb" style="font-size:12.5px"><span>淋酱搭配</span><b style="color:var(--acc-dk)">${_pkReceipt.sS}%</b></div>
                <div class="row spb" style="font-size:12.5px"><span>配料摆放</span><b style="color:var(--acc-dk)">${_pkReceipt.tS}%</b></div>
                <div class="row spb" style="border-top:1.8px dashed var(--sh);padding-top:7px;font-weight:800"><span>本单入账</span><span style="color:var(--acc-dk);font-family:var(--mono)">+¥${_pkReceipt.earn}</span></div>
                <button class="pill acc" style="width:100%;padding:9px;margin-top:3px" type="button" onclick="pkNextCustomer()">下一位客人</button>
              </div>
            </div>` : ''}
        </div>
      </div>
      <div class="row" style="flex-shrink:0;padding:8px 11px 10px;background:var(--bar);border-top:2px solid var(--line);gap:8px">
        <button class="pill soft" style="flex:1;padding:10px" type="button" onclick="pkAskClarify()">什么意思？</button>
        <button class="pill acc" style="flex:1;padding:10px" type="button" onclick="pkGoPrep()">好，我去煎饼 ›</button>
      </div>
    ` : `
      <div class="row spb" style="flex-shrink:0;padding:7px 10px;background:#f7ebe2;border-bottom:2px solid var(--line)">
        <div class="seg" style="width:168px">
          <button type="button" class="${_pkPhase==='cook'?'on':''}" onclick="pkSetPhase('cook')">① 煎松饼</button>
          <button type="button" class="${_pkPhase==='top'?'on':''}" onclick="pkSetPhase('top')">② 淋酱摆料</button>
        </div>
        <span class="pill gold" style="padding:3px 9px;font-size:10px;max-width:190px;overflow:hidden;text-overflow:ellipsis">${esc(o.hint)}</span>
      </div>
      <div style="flex:1;min-height:0;padding:9px 10px 8px;display:flex;flex-direction:column;gap:8px;overflow:hidden">
        <div id="pkWsFrame" style="position:relative;flex:1;min-height:190px;border-radius:16px;overflow:hidden;border:2.4px solid var(--line);box-shadow:3px 4px 0 var(--sh);background:#f5e4da;touch-action:none">
          <canvas class="px" id="pkPrepCv" width="160" height="160" style="width:100%;height:100%;cursor:pointer"></canvas>
          <span style="position:absolute;left:9px;top:8px;padding:2px 9px;border-radius:99px;background:rgba(255,255,255,.92);border:1.8px solid var(--line);font-family:var(--mono);font-size:10px;font-weight:800">${_pkPhase==='cook'?`已叠 ${_pkStack.length}/${o.layers} 层`:`已放 ${_pkPlaced.length} 颗`}</span>
          ${_pkPhase==='cook'&&_pkGrid.on?`<div style="position:absolute;left:12px;right:12px;bottom:10px;padding:7px 10px;border-radius:12px;background:rgba(255,255,255,.94);border:2px solid var(--line)"><div class="row spb" style="font-size:9.5px;font-weight:800;color:var(--mu);margin-bottom:3px"><span>生</span><span id="pkHbMid" style="color:#c2781e">金黄（小火慢煎）</span><span>焦</span></div><div style="position:relative;height:12px;border-radius:99px;overflow:hidden;border:1.8px solid var(--line);background:linear-gradient(90deg,#f8ead4 0%,#f8ead4 42%,#f2be5c 45%,#e09142 78%,#6b4238 84%,#462c28 100%)"><div id="pkHbPin" style="position:absolute;top:-2px;bottom:-2px;width:6px;border-radius:3px;background:#fff;border:1.8px solid var(--line);transform:translateX(-50%)"></div></div></div>`:''}
        </div>
        ${_pkPhase==='top'?`<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;flex-shrink:0">${PK_TOOLS.map(t=>`<button type="button" onclick="_pkTool='${t.id}';sfx('tap');renderPancake()" style="padding:6px 2px 5px;border-radius:11px;background:${_pkTool===t.id?'var(--acc-soft)':'#fff'};border:2px solid ${_pkTool===t.id?'var(--acc-dk)':'var(--line)'};box-shadow:0 2px 0 var(--sh);display:flex;flex-direction:column;align-items:center;gap:2px;font-size:10px;font-weight:700"><canvas class="px" id="pkti_${t.id}" width="16" height="16" style="width:28px;height:28px"></canvas><span>${t.n}</span></button>`).join('')}</div>`:''}
      </div>
      <div class="row" style="flex-shrink:0;padding:8px 11px 10px;background:var(--bar);border-top:2px solid var(--line);gap:7px">
        ${_pkPhase==='cook' ? (
          !_pkGrid.on
            ? `<button class="pill gold" style="flex:1;padding:9px" type="button" onclick="pkPourBatter()">倒入面糊</button><button class="pill acc" style="flex:1;padding:9px" ${_pkStack.length?'':'disabled'} type="button" onclick="pkSetPhase('top')">去淋酱 ›</button>`
            : (!_pkGrid.flipped
              ? `<button class="pill soft" style="flex:1;padding:9px" type="button" onclick="pkFlipCake()">翻面煎另一边</button>`
              : `<button class="pill mint" style="flex:1;padding:9px" type="button" onclick="pkStackCake()">叠上餐盘 (${_pkStack.length+1}层)</button>`)
        ) : `
          <button class="pill" style="padding:9px" type="button" onclick="_pkPlaced.pop();sfx('x');renderPancake()">撤回</button>
          <button class="pill" style="padding:9px" type="button" onclick="_pkSauce=null;_pkPlaced=[];sfx('x');renderPancake()">清空</button>
          <button class="pill acc" style="flex:1;padding:9px" type="button" onclick="pkServe()">端给${esc(o.who)} ›</button>`}
      </div>
    `}`;

  requestAnimationFrame(() => { pkSyncSizes(); if (_pkScreen === 'front') pkDrawFrontScene(); else pkDrawPrepScene(0.016); });
  if (_pkPhase === 'top') PK_TOOLS.forEach(t => pkDrawToolIcon($('pkti_' + t.id), t.id));
  if (_pkScreen === 'front' && !_pkReceipt) pkSpeak(o.say);

  if ($('pkFrontCv')) {
    $('pkFrontCv').onclick = e => {
      const r = $('pkFrontCv').getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width * _pkFW, y = (e.clientY - r.top) / r.height * _pkFH;
      const cy = Math.round(_pkFH * 0.72), ow = pkSave().owned;
      if (ow.lamp && x>_pkFW/2-18 && x<_pkFW/2+18 && y<40) { _pkLampOn=!_pkLampOn; sfx('tap'); }
      else if (ow.cat && x<44 && y>cy-26 && y<cy+10) { _pkCatHeart=22; sfx('plop'); toast('喵呜～'); }
      else if (x>_pkFW/2-44 && x<_pkFW/2-22 && y>cy-14 && y<cy+6) { sfx('bell'); _pkCustHop=12; }
      else if (x>_pkFW/2-22 && x<_pkFW/2+22 && y>cy-46 && y<cy+4) { _pkCustHop=14; pkSpeak(pkOrd().say); }
    };
  }
  if ($('pkPrepCv')) {
    $('pkPrepCv').onpointerdown = e => {
      if (_pkPhase === 'cook') {
        if (!_pkGrid.on) pkPourBatter();
        else if (!_pkGrid.flipped) pkFlipCake();
        else pkStackCake();
        return;
      }
      if (PK_SAUCES.some(s => s.id === _pkTool)) { _pkSauce = _pkTool; sfx('plop'); return; }
      const r = $('pkPrepCv').getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width * _pkPW, y = (e.clientY - r.top) / r.height * _pkPH;
      const cx = Math.round(_pkPW / 2), topY = (Math.round(_pkPH * 0.74) - 2) - ((_pkStack.length||1)-1)*9 - 7;
      let ox = x - cx, oy = y - topY;
      const nm = Math.hypot(ox / 22, oy / 7.5);
      if (nm > 1) { ox /= nm; oy /= nm; }
      _pkPlaced.push({ id:_pkTool, ox:Math.round(ox), oy:Math.round(oy), pop:1 });
      sfx('plop');
    };
  }
  if (!_pkRAF) { _pkLastTs = performance.now(); _pkRAF = requestAnimationFrame(pkLoop); }
}

function pkCycleSky() { const sv = pkSave(); sv.skyIdx = (sv.skyIdx + 1) % 3; saveState(); sfx('tap'); renderPancake(); }
function pkAskClarify() { const o = pkOrd(), h = $('pkHint'); if (h) { h.textContent = '小贴士：' + o.hint; h.style.display = 'block'; } _pkCustHop = 14; pkSpeak(o.hint + '～'); }
function pkGoPrep() { pkFinishSpeech(); _pkReceipt = null; _pkScreen = 'prep'; _pkPhase = 'cook'; _pkStack = []; _pkSauce = null; _pkPlaced = []; _pkGrid = { on:false,heat:0,flipped:false,backHeat:0,flipAnim:0,ding:false,bDing:false }; renderPancake(); sfx('tap'); }
function pkSetPhase(ph) { if (ph==='top' && !_pkStack.length) { toast('先煎 1 层松饼～'); return; } _pkPhase = ph; renderPancake(); sfx('tap'); }
function pkPourBatter() { if (_pkStack.length >= 3) return toast('最多叠 3 层～'); _pkGrid = { on:true,heat:0,flipped:false,backHeat:0,flipAnim:0,ding:false,bDing:false }; sfx('sizzle'); renderPancake(); }
function pkFlipCake() { if (!_pkGrid.on || _pkGrid.flipped) return; _pkGrid.flipped = true; _pkGrid.flipAnim = 12; sfx('flip'); renderPancake(); }
function pkStackCake() { if (!_pkGrid.on) return; const sc = _pkGrid.flipped ? Math.round((_pkGrid.heat+_pkGrid.backHeat)/2) : _pkGrid.heat; _pkStack.push(sc); _pkGrid = { on:false,heat:0,flipped:false,backHeat:0,flipAnim:0,ding:false,bDing:false }; sfx('plop'); toast(`第 ${_pkStack.length} 层叠好！`); renderPancake(); }
function pkServe() {
  const o = pkOrd(), sv = pkSave();
  const lS = _pkStack.length===o.layers?100:Math.max(40,100-Math.abs(_pkStack.length-o.layers)*35);
  const avg = _pkStack.reduce((a,b)=>a+b,0)/Math.max(1,_pkStack.length);
  const cS = (avg>=42&&avg<=82)?100:((avg>=28&&avg<=92)?75:45);
  const sS = _pkSauce===o.sauce?100:(_pkSauce?50:25);
  let hit=0, want=0, extra=0;
  for (const [id,need] of Object.entries(o.tops)) { want+=need; const got=_pkPlaced.filter(t=>t.id===id).length; hit+=Math.min(need,got); if(got>need)extra+=(got-need); }
  const wrong = _pkPlaced.filter(t=>!o.tops[t.id]).length;
  const tS = Math.max(20, Math.round(hit/Math.max(1,want)*100) - wrong*15 - extra*6);
  const pct = Math.round(lS*0.25 + cS*0.25 + sS*0.2 + tS*0.3);
  const earn = o.pay + Math.round(o.pay*(pct/100)*0.45) + pkBonus();
  sv.coins += earn; saveState();
  _pkReceipt = { pct, lS, cS, sS, tS, lCnt:_pkStack.length, lWant:o.layers, earn };
  _pkScreen = 'front'; _pkCustHop = 16; renderPancake();
  pkSpeak(pct>=85?'呜哇好香呀，谢谢你！':'味道不错，下次再来～');
  sfx(pct>=80?'win':'coin');
}
function pkNextCustomer() { const sv = pkSave(); sv.ordIdx++; if (sv.ordIdx % PK_ORDERS.length === 0) sv.day++; _pkReceipt = null; saveState(); renderPancake(); sfx('tap'); }
function pkOpenDecor() {
  const sv = pkSave();
  openSheet(`
    <div class="row spb"><b>小店装扮（¥${sv.coins}）</b><button class="pill" type="button" onclick="closeSheet()">关</button></div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
      ${PK_DECORS.map(d=>`<button class="pbox" style="padding:10px;text-align:left;${sv.owned[d.id]?'background:var(--mint-soft);border-color:#3a8462':''}" type="button" onclick="pkBuyDecor('${d.id}')">
        <div class="row spb"><b>${d.n}</b><span style="font-family:var(--mono);font-size:10.5px;color:${sv.owned[d.id]?'#276b4a':'var(--acc-dk)'};font-weight:800">${sv.owned[d.id]?'已摆':'¥'+d.cost}</span></div>
        <div style="font-size:10px;color:var(--mu);margin-top:2px">${d.sub}</div>
      </button>`).join('')}
    </div>`);
}
function pkBuyDecor(id) {
  const d = PK_DECORS.find(x=>x.id===id), sv = pkSave(); if (!d || sv.owned[id]) return;
  if (sv.coins < d.cost) return toast(`还差 ¥${d.cost - sv.coins}`);
  sv.coins -= d.cost; sv.owned[id] = true; saveState(); sfx('win'); pkOpenDecor(); renderPancake(); toast(`「${d.n}」已摆进店里！`);
}

/* =========================================================
   2. 甜品切水果+ (FULL DROP SHADOWS + SPLIT HALVES + JUICE + DUAL BLADE!)
   ========================================================= */
let _slRun=false, _slMode='classic', _slSc=0, _slLives=3, _slFruits=[], _slHalves=[], _slDrops=[], _slTrail=[], _slPops=[];
let _slRAF=0, _slDown=false, _slLast=null, _slSpawnT=0, _slCombo=0, _slComboT=0;
const SL_TYPES = [
  { c1:'#f26d8a', c2:'#ffc2cf', in:'#ffe8ee', leaf:'#5ab48b' },
  { c1:'#f59a86', c2:'#ffe0be', in:'#fff3df', leaf:'#68b58f' },
  { c1:'#5b8ec4', c2:'#b4d4f2', in:'#e6f2fc', leaf:'#4f9b7e' },
  { c1:'#f2c55c', c2:'#fff0b5', in:'#fffbe6', leaf:'#6ab37c' }
];

function renderGSL() {
  $('v-gsl').innerHTML = `
    <div class="hdr">
      <button class="bk hdr-l" type="button" onclick="_slRun=false;cancelAnimationFrame(_slRAF);openApp('home')">‹ 桌面</button>
      <span class="hdr-c">切水果+</span>
      <span class="hdr-r" style="font-family:var(--mono);font-size:10.5px;color:var(--mu);font-weight:800" id="slBestLbl">BEST ${S.saves.slBest||0}</span>
    </div>
    <div style="flex:1;min-height:0;padding:10px 12px 14px;display:flex;flex-direction:column;gap:9px">
      <div class="row spb">
        <div class="row" style="gap:5px">
          <button class="pill ${_slMode==='classic'?'acc':''}" id="slMCls" type="button" onclick="_slMode='classic';startSL()">经典</button>
          <button class="pill ${_slMode==='zen'?'acc':''}" id="slMZen" type="button" onclick="_slMode='zen';startSL()">解压禅</button>
        </div>
        <button class="pill" type="button" onclick="startSL()">重开</button>
      </div>
      <div id="slStage" style="position:relative;flex:1;min-height:300px;border-radius:18px;overflow:hidden;border:2.4px solid var(--line);box-shadow:3px 4px 0 var(--sh);background:radial-gradient(circle at 22% 16%,rgba(255,244,248,.9),transparent 46%),radial-gradient(circle at 82% 84%,rgba(218,238,252,.82),transparent 48%),linear-gradient(168deg,#fff8fa 0%,#f6e7ee 56%,#eadde9 100%);touch-action:none;user-select:none">
        <canvas id="slCv" style="width:100%;height:100%;display:block"></canvas>
        <div style="position:absolute;left:11px;right:11px;top:9px;pointer-events:none;display:flex;justify-content:space-between;align-items:center">
          <div id="slScore" style="padding:2px 12px;border-radius:99px;background:rgba(255,255,255,.92);border:2px solid var(--line);font-family:var(--mono);font-size:18px;font-weight:800">0</div>
          <div id="slLives" style="display:flex;gap:4px"></div>
        </div>
        <div id="slOv" style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:11px;background:rgba(250,243,246,.82)">
          <b id="slOvTit" style="font-size:21px">甜品切水果+</b>
          <span id="slOvSub" style="font-size:12px;color:var(--mu)">投影果果 · 一分为二 · 双层亮刃连击</span>
          <button class="pill acc" style="padding:9px 26px;font-size:13.5px" type="button" onclick="startSL()">开始切切</button>
        </div>
      </div>
    </div>`;
  slSyncLives();
}
function slSyncLives() {
  const el = $('slLives'); if (!el) return;
  el.style.visibility = _slMode==='zen' ? 'hidden' : 'visible';
  el.innerHTML = [0,1,2].map(i=>`<i style="width:15px;height:14px;display:block;background:${i<_slLives?'var(--acc)':'#dbc8d2'};clip-path:polygon(0 24%,20% 0,40% 0,50% 24%,60% 0,80% 0,100% 24%,100% 56%,50% 100%,0 56%)"></i>`).join('');
}
function slSegHit(ax,ay,bx,by,cx,cy,r){
  const dx=bx-ax, dy=by-ay, l2=dx*dx+dy*dy;
  let t = l2 ? ((cx-ax)*dx+(cy-ay)*dy)/l2 : 0;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(cx-(ax+t*dx), cy-(ay+t*dy)) <= r;
}
function startSL() {
  const cv = $('slCv'), stage = $('slStage'); if (!cv || !stage) return;
  const r = stage.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
  const W = r.width, H = r.height;
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  const ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  $('slMCls')?.classList.toggle('acc', _slMode==='classic');
  $('slMZen')?.classList.toggle('acc', _slMode==='zen');
  _slFruits=[]; _slHalves=[]; _slDrops=[]; _slTrail=[]; _slPops=[];
  _slSc=0; _slLives=3; _slSpawnT=16; _slCombo=0; _slComboT=0; _slRun=true;
  $('slScore').textContent='0'; $('slOv').style.display='none'; slSyncLives();

  const sliceAt = (ax, ay, bx, by) => {
    if (!_slRun) return; let hit = 0;
    for (const o of _slFruits) {
      if (o.sliced || !slSegHit(ax,ay,bx,by,o.x,o.y,o.r+7)) continue;
      o.sliced = true;
      if (o.bomb) {
        _slRun = false; sfx('boom');
        for (let i=0;i<22;i++){ const a=Math.random()*6.28,sp=2+Math.random()*4; _slDrops.push({x:o.x,y:o.y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,r:3+Math.random()*4,c:i%2?'#4f3a4a':'#f2be5c',life:36}); }
        $('slOvTit').textContent='砰！切到黑炸弹啦'; $('slOvSub').textContent=`得分 ${_slSc} · 最高 ${S.saves.slBest||0}`; $('slOv').style.display='flex'; return;
      }
      hit++; _slSc++;
      if (_slSc > (S.saves.slBest||0)) { S.saves.slBest = _slSc; saveState(); if ($('slBestLbl')) $('slBestLbl').textContent='BEST '+_slSc; }
      $('slScore').textContent = _slSc; sfx('slice');
      [-1, 1].forEach(dir => _slHalves.push({ x:o.x+dir*4, y:o.y, vx:o.vx+dir*2.2, vy:o.vy-1.2, r:o.r, c1:o.f.c1, in:o.f.in, rot:o.rot, vr:dir*0.12, dir, life:68 }));
      for (let i=0;i<11;i++){ const a=Math.random()*6.28,sp=1.5+Math.random()*3.8; _slDrops.push({x:o.x,y:o.y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-1,r:2+Math.random()*3.4,c:i%2?o.f.c1:o.f.c2,life:32}); }
      _slPops.push({ x:o.x, y:o.y-10, txt:'+1', c:o.f.c1, life:28 });
    }
    if (hit > 0) {
      _slCombo = _slComboT > 0 ? _slCombo + hit : hit; _slComboT = 28;
      if (_slCombo >= 3) { _slSc++; $('slScore').textContent=_slSc; _slPops.push({x:bx,y:by-18,txt:`COMBO ×${_slCombo}!`,c:'#bd4d72',life:38}); sfx('coin'); }
    }
  };
  const pt = e => { const b = cv.getBoundingClientRect(); return { x:e.clientX-b.left, y:e.clientY-b.top }; };
  cv.onpointerdown = e => { _slDown=true; _slLast=pt(e); _slTrail.push({..._slLast,l:10}); };
  cv.onpointermove = e => { if(!_slDown)return; const p=pt(e); if(_slLast)sliceAt(_slLast.x,_slLast.y,p.x,p.y); _slLast=p; _slTrail.push({...p,l:10}); if(_slTrail.length>14)_slTrail.shift(); };
  window.addEventListener('pointerup', () => { _slDown=false; _slLast=null; });

  cancelAnimationFrame(_slRAF);
  const loop = () => {
    if (curApp !== 'gsl' || !$('slCv')) return;
    ctx.clearRect(0, 0, W, H);
    if (_slRun) {
      if (--_slSpawnT <= 0) {
        const isB = _slMode==='classic' && Math.random()<0.18, cnt = Math.random()<0.42 ? 2 : 1;
        for (let k=0;k<cnt;k++) {
          const f = (isB&&k===0) ? null : SL_TYPES[Math.floor(Math.random()*SL_TYPES.length)];
          const x = W*(0.18+Math.random()*0.64);
          _slFruits.push({ bomb:isB&&k===0, f, x, y:H+26, vx:(W*0.5-x)*0.01+(Math.random()-0.5)*1.4, vy:-(Math.sqrt(H*0.68)*0.6+2.1+Math.random()*1.2), r:(isB&&k===0)?22:24, rot:Math.random()*6, vr:(Math.random()-0.5)*0.08, sliced:false });
        }
        _slSpawnT = Math.max(40, 72 - Math.floor(_slSc * 0.4));
      }
      if (_slComboT > 0) _slComboT--;
    }
    for (const o of _slFruits) {
      if (o.sliced) continue; o.x+=o.vx; o.y+=o.vy; o.vy+=0.22; o.rot+=o.vr;
      ctx.fillStyle='rgba(79,58,74,0.12)'; ctx.beginPath(); ctx.arc(o.x+7,o.y+10,o.r,0,Math.PI*2); ctx.fill();
      ctx.save(); ctx.translate(o.x,o.y); ctx.rotate(o.rot);
      if (o.bomb) {
        ctx.fillStyle='#4f3a4a'; ctx.beginPath(); ctx.arc(0,2,o.r-2,0,Math.PI*2); ctx.fill();
        ctx.fillStyle='rgba(255,255,255,.35)'; ctx.beginPath(); ctx.arc(-6,-4,4.5,0,Math.PI*2); ctx.fill();
        ctx.strokeStyle='#e06d92'; ctx.lineWidth=2.5; ctx.beginPath(); ctx.moveTo(6,-14); ctx.quadraticCurveTo(12,-22,18,-18); ctx.stroke();
        ctx.fillStyle='#f2be5c'; ctx.beginPath(); ctx.arc(19,-18,4,0,Math.PI*2); ctx.fill();
      } else {
        const g = ctx.createRadialGradient(-7,-8,4,0,0,o.r); g.addColorStop(0,o.f.c2); g.addColorStop(1,o.f.c1);
        ctx.fillStyle=g; ctx.strokeStyle='#4f3a4a'; ctx.lineWidth=2.2; ctx.beginPath(); ctx.arc(0,0,o.r,0,Math.PI*2); ctx.fill(); ctx.stroke();
        ctx.fillStyle='rgba(255,255,255,.48)'; ctx.beginPath(); ctx.ellipse(-8,-8,6,3.5,-0.6,0,Math.PI*2); ctx.fill();
        ctx.fillStyle=o.f.leaf; ctx.beginPath(); ctx.ellipse(4,-o.r+1,7,4,-0.4,0,Math.PI*2); ctx.fill(); ctx.stroke();
      }
      ctx.restore();
      if (_slRun && o.vy>0 && o.y>H+34) {
        o.sliced=true;
        if (!o.bomb && _slMode==='classic') {
          _slLives--; slSyncLives();
          if (_slLives<=0) { _slRun=false; $('slOvTit').textContent='本局结束'; $('slOvSub').textContent=`得分 ${_slSc} · 最高 ${S.saves.slBest||0}`; $('slOv').style.display='flex'; }
        }
      }
    }
    _slFruits = _slFruits.filter(o=>!o.sliced);
    for (const h of _slHalves) {
      h.x+=h.vx; h.y+=h.vy; h.vy+=0.28; h.rot+=h.vr; h.life--;
      ctx.save(); ctx.translate(h.x,h.y); ctx.rotate(h.rot); ctx.globalAlpha=Math.max(0,h.life/68);
      ctx.fillStyle=h.c1; ctx.strokeStyle='#4f3a4a'; ctx.lineWidth=2;
      ctx.beginPath(); ctx.arc(0,0,h.r,h.dir<0?Math.PI/2:-Math.PI/2,h.dir<0?Math.PI*1.5:Math.PI/2); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle=h.in; ctx.beginPath(); ctx.arc(0,0,h.r-5,h.dir<0?Math.PI/2:-Math.PI/2,h.dir<0?Math.PI*1.5:Math.PI/2); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    _slHalves = _slHalves.filter(h=>h.life>0);
    for (const d of _slDrops) { d.x+=d.vx; d.y+=d.vy; d.vy+=0.22; d.life--; ctx.globalAlpha=Math.max(0,d.life/32); ctx.fillStyle=d.c; ctx.beginPath(); ctx.arc(d.x,d.y,d.r,0,Math.PI*2); ctx.fill(); }
    ctx.globalAlpha = 1; _slDrops = _slDrops.filter(d=>d.life>0);
    if (_slTrail.length > 1) {
      for (let i=1;i<_slTrail.length;i++) {
        const p0=_slTrail[i-1], p1=_slTrail[i], a=i/_slTrail.length;
        ctx.strokeStyle=`rgba(224,109,146,${a*0.88})`; ctx.lineWidth=a*8+1; ctx.lineCap='round';
        ctx.beginPath(); ctx.moveTo(p0.x,p0.y); ctx.lineTo(p1.x,p1.y); ctx.stroke();
        ctx.strokeStyle=`rgba(255,255,255,${a})`; ctx.lineWidth=a*3.2;
        ctx.beginPath(); ctx.moveTo(p0.x,p0.y); ctx.lineTo(p1.x,p1.y); ctx.stroke();
      }
    }
    _slTrail.forEach(p=>p.l--); _slTrail = _slTrail.filter(p=>p.l>0);
    for (const p of _slPops) { p.y-=1.1; p.life--; ctx.globalAlpha=Math.max(0,p.life/28); ctx.fillStyle=p.c; ctx.font='800 16px -apple-system,sans-serif'; ctx.textAlign='center'; ctx.fillText(p.txt,p.x,p.y); }
    ctx.globalAlpha = 1; _slPops = _slPops.filter(p=>p.life>0);
    if (_slRun || _slHalves.length || _slDrops.length) _slRAF = requestAnimationFrame(loop);
  };
  _slRAF = requestAnimationFrame(loop);
}

/* =========================================================
   3. 2048+ (FULL HAMMER + UNDO + SPRING MERGE + BEST SAVE)
   ========================================================= */
let _b2048=[], _sc2048=0, _prev2048=null, _ham2k=2, _ham2kOn=false, _lastNew2k=-1, _merged2k=new Set();
const TC2K={2:['#fff5f8','#5c3f50'],4:['#fde2ec','#5c3f50'],8:['#f7b8cc','#4f3a4a'],16:['#ee8fae','#fff'],32:['#e06d92','#fff'],64:['#c9547b','#fff'],128:['#9bc0e0','#fff'],256:['#6ca0c9','#fff'],512:['#f2be5c','#4f3a4a'],1024:['#9c84cf','#fff'],2048:['#5ab48b','#fff']};
function sp2k(){ const em=[]; _b2048.forEach((v,i)=>{if(!v)em.push(i);}); if(em.length){_lastNew2k=em[Math.floor(Math.random()*em.length)];_b2048[_lastNew2k]=Math.random()<.85?2:4;} }
function init2048(){ _b2048=Array(16).fill(0); _sc2048=0; _prev2048=null; _ham2k=2; _ham2kOn=false; _merged2k.clear(); _lastNew2k=-1; sp2k(); sp2k(); draw2048(); }
function mv2048(dir){
  if(_ham2kOn) _ham2kOn=false;
  const snap={b:[..._b2048],s:_sc2048,h:_ham2k}, nb=[..._b2048]; let gain=0; const nm=new Set();
  for(let i=0;i<4;i++){
    const idx=(dir==='L'||dir==='R')?[i*4,i*4+1,i*4+2,i*4+3]:[i,i+4,i+8,i+12], rev=(dir==='R'||dir==='D');
    let line=idx.map(k=>nb[k]); if(rev) line.reverse();
    let a=line.filter(Boolean); const mi=[];
    for(let j=0;j<a.length-1;j++){ if(a[j]===a[j+1]){ a[j]*=2; gain+=a[j]; mi.push(j); a.splice(j+1,1); } }
    while(a.length<4) a.push(0); if(rev) a.reverse();
    mi.forEach(m=>nm.add(idx[rev?3-m:m]));
    idx.forEach((k,j)=>nb[k]=a[j]);
  }
  if(nb.join(',')===_b2048.join(',')) return;
  _prev2048=snap; _b2048=nb; _sc2048+=gain; _merged2k=nm;
  if(_sc2048>(S.saves.g2048Best||0)){ S.saves.g2048Best=_sc2048; saveState(); }
  sfx(gain?'merge':'tap'); sp2k(); draw2048();
}
function renderG2048(){
  if(!_b2048.length) init2048();
  $('v-g2048').innerHTML=`<div class="hdr"><button class="bk hdr-l" type="button" onclick="openApp('home')">‹ 桌面</button><span class="hdr-c">2048+</span><button class="bk hdr-r" type="button" onclick="init2048()">重开</button></div>
    <div class="scroll"><div class="row"><div class="pbox" style="flex:1;padding:6px;text-align:center"><small style="font-family:var(--mono);font-size:8.5px;color:var(--mu)">SCORE</small><b id="s2k" style="display:block;font-family:var(--mono);font-size:17px"></b></div><div class="pbox" style="flex:1;padding:6px;text-align:center"><small style="font-family:var(--mono);font-size:8.5px;color:var(--mu)">BEST</small><b id="b2k" style="display:block;font-family:var(--mono);font-size:17px"></b></div><button class="pill gold" style="height:44px" id="hm2k" type="button" onclick="if(_ham2k>0){_ham2kOn=!_ham2kOn;sfx('tap');draw2048();}">锤 ×2</button><button class="pill" style="height:44px" type="button" onclick="if(_prev2048){_b2048=[..._prev2048.b];_sc2048=_prev2048.s;_ham2k=_prev2048.h;_prev2048=null;_ham2kOn=false;sfx('tap');draw2048();}">撤回</button></div>
    <div id="g2kBoard" style="background:#ebd8e2;border:2.4px solid var(--line);border-radius:16px;padding:8px;display:grid;grid-template-columns:repeat(4,1fr);gap:8px;box-shadow:3px 4px 0 var(--sh);touch-action:none;width:100%;max-width:348px;margin:0 auto"></div>
    <div class="row" style="justify-content:center;gap:8px">${[['L','←'],['U','↑'],['D','↓'],['R','→']].map(([d,l])=>`<button class="pill" style="width:52px;height:40px" type="button" onclick="mv2048('${d}')">${l}</button>`).join('')}</div></div>`;
  const bd=$('g2kBoard'); let sx=0,sy=0;
  bd.addEventListener('touchstart',e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY;},{passive:true});
  bd.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;if(Math.max(Math.abs(dx),Math.abs(dy))<22)return;mv2048(Math.abs(dx)>Math.abs(dy)?(dx>0?'R':'L'):(dy>0?'D':'U'));},{passive:true});
  draw2048();
}
function draw2048(){
  const bd=$('g2kBoard'); if(!bd)return;
  $('s2k').textContent=_sc2048; $('b2k').textContent=S.saves.g2048Best||0;
  $('hm2k').textContent=`锤 ×${_ham2k}`; $('hm2k').classList.toggle('acc',_ham2kOn); $('hm2k').classList.toggle('gold',!_ham2kOn);
  bd.style.borderColor=_ham2kOn?'var(--acc-dk)':'var(--line)';
  bd.innerHTML=_b2048.map((v,i)=>{
    const [bg,fg]=TC2K[v]||['#4f3a4a','#fff'];
    const anim=_merged2k.has(i)?'transform:scale(1.04);':(i===_lastNew2k?'':'');
    return `<button type="button" onclick="tap2kTile(${i})" style="${anim}aspect-ratio:1;border-radius:11px;font-family:var(--mono);font-weight:800;font-size:${v>=1024?14:v>=128?17:21}px;border:1.8px solid ${v?'var(--line)':'rgba(79,58,74,.14)'};box-shadow:${v?'0 3px 0 rgba(79,58,74,.16)':'none'};background:${v?bg:'#f8eff3'};color:${fg}">${v||''}</button>`;
  }).join('');
}
function tap2kTile(i){ if(!_ham2kOn||!_b2048[i])return; _prev2048={b:[..._b2048],s:_sc2048,h:_ham2k}; _b2048[i]=0; _ham2k--; _ham2kOn=false; sfx('smash'); toast('咚！已敲碎方块'); draw2048(); }

/* =========================================================
   4. 扫雷+ (FULL SVG FLOWER FLAGS + BOMB + RIPPLE + 8×8/10×10)
   ========================================================= */
const MS_FLW='<svg viewBox="0 0 24 24" style="width:72%;height:72%"><circle cx="12" cy="11" r="3" fill="#f2be5c" stroke="#4f3a4a" stroke-width="1.6"/><circle cx="12" cy="6.2" r="2.6" fill="#e06d92" stroke="#4f3a4a" stroke-width="1.5"/><circle cx="16.5" cy="9.5" r="2.6" fill="#e06d92" stroke="#4f3a4a" stroke-width="1.5"/><circle cx="7.5" cy="9.5" r="2.6" fill="#e06d92" stroke="#4f3a4a" stroke-width="1.5"/><circle cx="9.2" cy="14.6" r="2.6" fill="#e06d92" stroke="#4f3a4a" stroke-width="1.5"/><circle cx="14.8" cy="14.6" r="2.6" fill="#e06d92" stroke="#4f3a4a" stroke-width="1.5"/><path d="M12 17v4" stroke="#5ab48b" stroke-width="2.2" stroke-linecap="round"/></svg>';
const MS_BMB='<svg viewBox="0 0 24 24" style="width:72%;height:72%"><circle cx="11" cy="14" r="6.5" fill="#4f3a4a"/><circle cx="9" cy="12" r="1.8" fill="#fff" opacity=".6"/><path d="M14.5 8.5l2.5-2.5M18 4v2M20 6h-2" stroke="#e06d92" stroke-width="2" stroke-linecap="round"/></svg>';
let _msN=8, _msM=10, _msG=[], _msFirst=true, _msOver=false, _msFlag=false, _msSec=0, _msTm=0, _msOrig=-1;

function initMs(){ clearInterval(_msTm); _msSec=0; _msFirst=true; _msOver=false; _msOrig=-1; _msG=Array.from({length:_msN*_msN},()=>({m:false,o:false,f:false,c:0})); drawMs(); }
function renderGMS(){
  if(!_msG.length) initMs();
  const bk='msBest'+_msN;
  $('v-gms').innerHTML=`<div class="hdr"><button class="bk hdr-l" type="button" onclick="openApp('home')">‹ 桌面</button><span class="hdr-c">扫雷+</span><button class="bk hdr-r" type="button" onclick="initMs()">重开</button></div>
    <div class="scroll"><div class="row"><div class="pbox" style="flex:1;padding:6px;text-align:center"><small style="font-family:var(--mono);font-size:8.5px;color:var(--mu)">剩余雷</small><b id="msLeftT" style="display:block;font-family:var(--mono);font-size:16px">${_msM}</b></div><div class="pbox" style="flex:1;padding:6px;text-align:center"><small style="font-family:var(--mono);font-size:8.5px;color:var(--mu)">用时</small><b id="msSecT" style="display:block;font-family:var(--mono);font-size:16px">0s</b></div><div class="pbox" style="flex:1;padding:6px;text-align:center"><small style="font-family:var(--mono);font-size:8.5px;color:var(--mu)">最佳</small><b id="msBestT" style="display:block;font-family:var(--mono);font-size:16px">${S.saves[bk]!=null?S.saves[bk]+'s':'--'}</b></div></div>
    <div class="row spb"><div class="row" style="gap:5px"><button class="pill ${_msN===8?'acc':''}" type="button" onclick="_msN=8;_msM=10;initMs();renderGMS()">8×8</button><button class="pill ${_msN===10?'acc':''}" type="button" onclick="_msN=10;_msM=16;initMs();renderGMS()">10×10</button></div><button class="pill ${_msFlag?'acc':'gold'}" id="msFBtn" type="button" onclick="_msFlag=!_msFlag;sfx('tap');this.textContent=_msFlag?'插花':'挖开';this.classList.toggle('acc',_msFlag);this.classList.toggle('gold',!_msFlag)">${_msFlag?'插花':'挖开'}</button></div>
    <div id="msBd" style="padding:7px;border-radius:16px;background:#ebd8e2;border:2.4px solid var(--line);box-shadow:3px 4px 0 var(--sh);display:grid;gap:3.5px;max-width:358px;width:100%;margin:0 auto"></div></div>`;
  drawMs();
}
function msRev(i){ const c=_msG[i]; if(c.o||c.f)return; c.o=true; if(!c.c&&!c.m){const r=(i/_msN)|0,col=i%_msN;for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){const nr=r+dr,nc=col+dc;if(nr>=0&&nr<_msN&&nc>=0&&nc<_msN)msRev(nr*_msN+nc);}} }
function tapMsCell(i, forceFlag=false){
  if(_msOver)return; const cell=_msG[i];
  if(forceFlag||_msFlag){ if(!cell.o){cell.f=!cell.f;sfx('flag');drawMs();} return; }
  if(cell.o||cell.f)return;
  if(_msFirst){ _msFirst=false; const sr=(i/_msN)|0,sc=i%_msN; let p=0; while(p<_msM){const k=Math.floor(Math.random()*_msN*_msN),r=(k/_msN)|0,c=k%_msN;if(_msG[k].m||(Math.abs(r-sr)<=1&&Math.abs(c-sc)<=1))continue;_msG[k].m=true;p++;} for(let k=0;k<_msN*_msN;k++){const r=(k/_msN)|0,c=k%_msN;let cnt=0;for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){const nr=r+dr,nc=c+dc;if(nr>=0&&nr<_msN&&nc>=0&&nc<_msN&&_msG[nr*_msN+nc].m)cnt++;}_msG[k].c=cnt;} _msTm=setInterval(()=>{_msSec++;if($('msSecT'))$('msSecT').textContent=_msSec+'s';},1000); }
  if(cell.m){ cell.boom=true; _msOver=true; clearInterval(_msTm); _msG.forEach(x=>{if(x.m)x.o=true;}); sfx('boom'); toast('炸开啦，再来一局～'); drawMs(); return; }
  _msOrig=i; msRev(i); sfx('wave');
  if(!_msG.some(x=>!x.m&&!x.o)){ _msOver=true; clearInterval(_msTm); const bk='msBest'+_msN; if(S.saves[bk]==null||_msSec<S.saves[bk]){S.saves[bk]=_msSec;saveState();if($('msBestT'))$('msBestT').textContent=_msSec+'s';} sfx('win'); toast(`排雷成功！${_msSec}s`); }
  drawMs();
}
function drawMs(){
  const bd=$('msBd'); if(!bd)return; bd.style.gridTemplateColumns=`repeat(${_msN},1fr)`;
  if($('msLeftT')) $('msLeftT').textContent=Math.max(0,_msM-_msG.filter(x=>x.f).length);
  const nc={1:'#4d82b5',2:'#3c946b',3:'#d95b76',4:'#7c63ad',5:'#c97236'};
  bd.innerHTML=_msG.map((x,i)=>`<button type="button" data-i="${i}" style="aspect-ratio:1;border-radius:6px;font-family:var(--mono);font-size:14px;font-weight:800;display:flex;align-items:center;justify-content:center;border:1.6px solid ${x.o?(x.boom?'#a82e46':'rgba(79,58,74,.16)'):'var(--line)'};box-shadow:${x.o?'none':'0 2px 0 #cbb0be'};background:${x.o?(x.boom?'#ff9db0':'#f7eff3'):(x.f?'var(--acc-soft)':'#fff')};color:${nc[x.c]||'var(--line)'}">${x.o?(x.m?MS_BMB:(x.c||'')):(x.f?MS_FLW:'')}</button>`).join('');
  bd.querySelectorAll('button').forEach(el=>{
    const i=+el.dataset.i; let lp=null, fired=false;
    el.oncontextmenu=e=>{e.preventDefault();tapMsCell(i,true);};
    el.ontouchstart=()=>{fired=false;lp=setTimeout(()=>{lp=null;fired=true;tapMsCell(i,true);},340);};
    el.ontouchmove=()=>{if(lp){clearTimeout(lp);lp=null;}};
    el.ontouchend=()=>{if(lp){clearTimeout(lp);lp=null;}};
    el.onclick=()=>{if(!fired)tapMsCell(i,false);fired=false;};
  });
}
