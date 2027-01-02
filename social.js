/* =========================================================
   小白机 2.0 · social.js (v3 · Complete Final Polished Edition)
   - 布纹立体日记本（轻快丝滑翻盖 + 1:1 信纸 +4.5px 压线 + 心情标签）
   - 纯现实时间外卖/快递（无测试按钮、快递日期表达、到站取件码、推送通知）
   - 粗体无衬线杂志封面（淘宝/小红书四款版式/美团店标）
   - 微博搜索 + 金银铜 Top3 精致热搜榜
   ========================================================= */
'use strict';

(function injectSocialStyles() {
  if ($('socialCss')) return;
  const st = document.createElement('style');
  st.id = 'socialCss';
  st.textContent = `
    .soc-chips{display:flex;gap:6px;overflow-x:auto;padding:2px 1px;flex-shrink:0}
    .soc-chip{flex-shrink:0;padding:4px 11px;border-radius:99px;font-size:11px;font-weight:700;background:var(--paper);border:1.8px solid var(--sh);color:var(--mu)}
    .soc-chip.on{background:var(--acc);color:#fff;border-color:var(--line)}
    /* Bold Sans Editorial Covers */
    .soc-ed-cov{position:relative;height:118px;padding:10px;display:flex;flex-direction:column;justify-content:space-between;overflow:hidden;border-bottom:1.8px solid var(--line)}
    .soc-ed-cov.tex-dot::before{content:"";position:absolute;inset:0;background-image:radial-gradient(rgba(255,255,255,.42) 1.2px,transparent 1.2px);background-size:10px 10px;pointer-events:none}
    .soc-ed-cov.tex-line::before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(-45deg,rgba(255,255,255,.18) 0,rgba(255,255,255,.18) 6px,transparent 6px,transparent 14px);pointer-events:none}
    .soc-ed-cov.tex-grid::before{content:"";position:absolute;inset:0;background:linear-gradient(rgba(255,255,255,.24) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.24) 1px,transparent 1px);background-size:18px 18px;pointer-events:none}
    .soc-ed-no{position:relative;z-index:2;display:flex;justify-content:space-between;align-items:center;font-family:var(--mono);font-size:8.5px;font-weight:800;color:rgba(79,58,74,.78)}
    .soc-ed-pill{padding:2px 7px;border-radius:99px;background:rgba(255,255,255,.92);color:var(--line);font-family:var(--sans);font-size:8.5px;font-weight:800;border:1px solid rgba(79,58,74,.14)}
    .soc-ed-wm{position:absolute;right:4px;bottom:-6px;font-family:var(--sans);font-size:44px;font-weight:900;letter-spacing:-2px;line-height:1;color:rgba(255,255,255,.36);pointer-events:none}
    .soc-ed-lbl{position:relative;z-index:2;align-self:flex-start;padding:5px 9px;border-radius:8px;background:rgba(255,253,249,.94);border:1.5px solid rgba(79,58,74,.28);box-shadow:0 2px 0 rgba(79,58,74,.08)}
    .soc-ed-lbl small{display:block;font-family:var(--mono);font-size:7px;letter-spacing:1px;color:var(--mu);font-weight:700}
    .soc-ed-lbl b{display:block;font-size:13px;font-weight:800;line-height:1.15;color:var(--line);margin-top:1px}
    .soc-xhs-hl{position:relative;z-index:2;font-family:var(--sans);font-size:14.5px;font-weight:800;line-height:1.38;letter-spacing:-.2px;color:#453240}
    .soc-xhs-hl mark{background:linear-gradient(transparent 58%,rgba(255,255,255,.8) 58%,rgba(255,255,255,.8) 92%,transparent 92%);color:inherit;padding:0 2px;border-radius:2px}
    .soc-xhs-box{position:relative;z-index:2;margin-top:auto;padding:8px 9px;border-radius:9px;background:rgba(255,253,249,.92);border:1.5px solid rgba(79,58,74,.2)}
    .soc-xhs-vert{position:relative;z-index:2;margin-top:auto;padding-left:9px;border-left:3.5px solid rgba(255,255,255,.9)}
    .soc-xhs-band{position:relative;z-index:2;margin:auto -10px -10px;padding:9px 10px 10px;background:rgba(255,253,249,.92);border-top:1.5px solid rgba(79,58,74,.14)}
    .soc-xhs-stk{position:relative;z-index:2;align-self:center;margin:auto 0;text-align:center;padding:8px 10px;border-radius:10px;transform:rotate(-1.8deg);background:rgba(255,253,249,.94);border:1.8px solid rgba(79,58,74,.28)}
    .soc-mt-tile{width:64px;height:64px;border-radius:13px;border:1.8px solid var(--line);display:flex;flex-direction:column;align-items:center;justify-content:center;flex-shrink:0}
    .soc-mt-tile b{font-size:17px;font-weight:800;line-height:1;color:rgba(79,58,74,.92)}
    .soc-mt-tile small{font-family:var(--mono);font-size:6.8px;font-weight:800;letter-spacing:.7px;color:rgba(79,58,74,.72);margin-top:4px;background:rgba(255,255,255,.68);padding:1px 5px;border-radius:99px}
    /* Realistic Progress Bar & Pickup Code */
    .soc-eta{padding:10px 12px;border-radius:12px;background:linear-gradient(135deg,#fff6e8,#fdecf2);border:1.5px solid var(--sh);display:flex;justify-content:space-between;align-items:center;gap:10px}
    .soc-eta b{font-size:16px;font-weight:800;color:var(--acc-dk)}
    .soc-eta b.mono{font-family:var(--mono);font-size:18.5px}
    .soc-eta small{display:block;font-size:10px;color:var(--mu);margin-top:2px}
    .soc-prog{position:relative;padding:6px 4px 2px}
    .soc-p-rail{position:absolute;left:18px;right:18px;top:12px;height:4px;border-radius:99px;background:var(--pill)}
    .soc-p-fill{position:absolute;left:0;top:0;bottom:0;border-radius:99px;background:linear-gradient(90deg,var(--gold),var(--acc));transition:width .4s ease}
    .soc-p-dots{position:relative;z-index:2;display:flex;justify-content:space-between}
    .soc-p-d{display:flex;flex-direction:column;align-items:center;gap:4px;width:44px;text-align:center}
    .soc-p-d i{width:14px;height:14px;border-radius:50%;background:#fff;border:2px solid #d8c2ce;display:block}
    .soc-p-d.done i{background:var(--acc);border-color:var(--line)}
    .soc-p-d.cur i{background:var(--gold);border-color:var(--line);box-shadow:0 0 0 3px rgba(242,190,92,.35)}
    .soc-p-d span{font-size:9px;color:var(--mu);font-weight:700;white-space:nowrap}
    .soc-p-d.done span,.soc-p-d.cur span{color:var(--line)}
    .soc-pickup{padding:10px 12px;border-radius:11px;background:#fffdf6;border:2px dashed var(--acc);display:flex;justify-content:space-between;align-items:center;gap:10px}
    .soc-pk-code{font-family:var(--mono);font-size:20px;font-weight:800;letter-spacing:1.2px;color:var(--acc-dk)}
    .soc-tl-it{display:flex;gap:8px;align-items:flex-start;font-size:11px;line-height:1.45;padding:5px 0;border-bottom:1px dashed var(--pill)}
    .soc-tl-it:last-child{border-bottom:none}
    .soc-tl-dot{width:7px;height:7px;border-radius:50%;background:var(--sh);margin-top:5px;flex-shrink:0}
    .soc-tl-it:first-child .soc-tl-dot{background:var(--acc)}
    .soc-rev{padding:8px 10px;border-radius:10px;background:var(--bar);border:1.4px solid var(--pill);font-size:11.5px;line-height:1.5}
    .soc-cmt-box{background:var(--bar);border-radius:10px;padding:8px 10px;display:flex;flex-direction:column;gap:5px;font-size:11.5px;line-height:1.5}
    /* Weibo Search & Refined Hot List */
    .soc-srch{position:relative;display:flex;align-items:center;flex-shrink:0}
    .soc-srch input{padding-left:32px;padding-right:28px;border-radius:99px;background:#fff;border:2px solid var(--line);box-shadow:0 2px 0 var(--sh)}
    .soc-srch-ic{position:absolute;left:11px;font-size:12px;color:var(--mu);pointer-events:none}
    .soc-srch-x{position:absolute;right:9px;width:18px;height:18px;border-radius:50%;background:var(--pill);font-size:11px;font-weight:700;display:none;align-items:center;justify-content:center}
    .soc-srch-x.on{display:flex}
    .soc-hot-card{padding:11px 13px;background:linear-gradient(180deg,#fffaf6,#fff)}
    .soc-hot-row{display:flex;align-items:center;gap:9px;padding:8px 2px;border-bottom:1px dashed var(--pill);cursor:pointer;text-align:left;width:100%}
    .soc-hot-row:last-child{border-bottom:none}
    .soc-rk{width:22px;height:22px;border-radius:7px;font-family:var(--mono);font-size:11px;font-weight:800;display:flex;align-items:center;justify-content:center;flex-shrink:0;background:var(--pill);color:var(--mu)}
    .soc-rk.r1{background:linear-gradient(135deg,#ff8d6b,#e64b4b);color:#fff}
    .soc-rk.r2{background:linear-gradient(135deg,#f8c26b,#e69242);color:#fff}
    .soc-rk.r3{background:linear-gradient(135deg,#99b8dc,#6c8eb8);color:#fff}
    .soc-hot-bar{height:3.5px;border-radius:99px;background:#f4ecee;margin-top:4px;overflow:hidden}
    .soc-hot-bar i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#f5b090,#eb6a6a)}
    .soc-htag{padding:1.5px 5.5px;border-radius:5px;font-size:9px;font-weight:800;color:#fff;flex-shrink:0}
    .soc-htag.boom{background:#d4425c}.soc-htag.hot{background:#e86a3a}.soc-htag.new{background:#5c9bd0}.soc-htag.rec{background:#66ae8a}
    /* Woven Cloth Diary Bookshelf + Lightweight Smooth Flip + Exact +4.5px Lines */
    .soc-shelf{display:grid;grid-template-columns:1fr 1fr;gap:16px 14px;padding:6px 2px 12px}
    .soc-book{position:relative;aspect-ratio:3/3.9;border-radius:5px 12px 12px 5px;border:2.2px solid var(--line);box-shadow:4px 5px 0 var(--sh),inset 14px 0 0 rgba(79,58,74,.11);padding:14px 13px 14px 23px;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;text-align:left;transition:transform .14s ease}
    .soc-book:active{transform:translateY(2px)}
    .soc-book::before{content:"";position:absolute;inset:0;border-radius:3px 10px 10px 3px;pointer-events:none;background-image:repeating-linear-gradient(45deg,rgba(255,255,255,.11) 0,rgba(255,255,255,.11) 2px,transparent 2px,transparent 5px)}
    .soc-bk-st{position:absolute;left:18px;top:12px;bottom:12px;border-left:1.3px dashed rgba(255,255,255,.68);pointer-events:none}
    .soc-bk-c{position:absolute;right:0;width:12px;height:12px;border:1.8px solid rgba(196,154,84,.7);pointer-events:none}
    .soc-bk-c.t{top:0;border-left:none;border-bottom:none;border-radius:0 9px 0 0}
    .soc-bk-c.b{bottom:0;border-left:none;border-top:none;border-radius:0 0 9px 0}
    .soc-bk-rib{position:absolute;left:30px;bottom:-9px;width:12px;height:18px;border:1.5px solid var(--line);border-top:none;clip-path:polygon(0 0,100% 0,100% 100%,50% 72%,0 100%);z-index:3}
    .soc-bk-lbl{position:relative;z-index:2;background:#fffdf9;border:1.5px solid rgba(79,58,74,.45);border-radius:5px;padding:10px 8px;outline:1px solid rgba(196,154,104,.38);outline-offset:-3px}
    .soc-bk-lbl small{display:block;font-family:var(--mono);font-size:7.5px;letter-spacing:1.2px;color:var(--mu);margin-bottom:4px;font-weight:700}
    .soc-bk-lbl b{display:block;font-size:15px;font-weight:800;line-height:1.28;color:var(--line)}
    .soc-bk-meta{position:relative;z-index:2;font-family:var(--mono);font-size:9px;color:var(--line);font-weight:700;background:rgba(255,255,255,.8);padding:2px 8px;border-radius:99px;align-self:flex-start}
    .soc-bk-add{aspect-ratio:3/3.9;border-radius:5px 12px 12px 5px;border:2.2px dashed #c8aab8;background:rgba(255,255,255,.52);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;color:var(--mu);font-weight:700;font-size:12px}
    /* Ultra-light GPU flip transition (no scale/heavy shadows = zero stutter) */
    .soc-flip-ov{position:fixed;inset:0;z-index:110;display:none;align-items:center;justify-content:center;background:rgba(79,58,74,.24);perspective:900px}
    .soc-flip-ov.on{display:flex}
    .soc-flip-box{position:relative;width:196px;height:260px}
    .soc-flip-pg{position:absolute;inset:0;border-radius:5px 12px 12px 5px;background:#fffdf9;border:2.2px solid var(--line);padding:20px 16px;display:flex;flex-direction:column;justify-content:space-between}
    .soc-flip-cov{position:absolute;inset:0;border-radius:5px 12px 12px 5px;border:2.2px solid var(--line);padding:20px 16px;transform-origin:left center;backface-visibility:hidden;-webkit-backface-visibility:hidden;will-change:transform;animation:socCovOpen .34s cubic-bezier(.28,.82,.32,1) forwards}
    @keyframes socCovOpen{from{transform:rotateY(0deg)}to{transform:rotateY(-120deg);opacity:.2}}
    .soc-pg-in{animation:socPgIn .22s ease}
    @keyframes socPgIn{from{opacity:.45;transform:translateX(8px)}to{opacity:1;transform:none}}
    .soc-nb-paper{background:#fffdf9;border:2.2px solid var(--line);border-radius:8px 14px 14px 8px;box-shadow:4px 5px 0 var(--sh);overflow:hidden}
    .soc-nb-head{padding:12px 16px;border-bottom:1.8px solid rgba(79,58,74,.18);display:flex;justify-content:space-between;align-items:center;gap:8px}
    .soc-nb-line{width:100%;padding:0 16px;height:42px;display:flex;align-items:center;justify-content:space-between;gap:8px;border-bottom:1px solid rgba(196,154,170,.28);text-align:left}
    .soc-nb-line:last-child{border-bottom:none}
    .soc-nb-line:active{background:#fdf2f6}
    .soc-nb-dot{font-size:9px;padding:1px 5px;border-radius:4px;background:var(--gold-soft);color:#9c6e1c;font-weight:700;flex-shrink:0}
    /* EXACT Mailbox +4.5px ruled baseline lock */
    .soc-nb-wrap{padding:6px 18px 16px;background:#fffdf9}
    .soc-nb-ruled{background-image:repeating-linear-gradient(180deg,transparent 0,transparent 29px,rgba(196,154,170,.32) 29px,rgba(196,154,170,.32) 30px);background-size:100% 30px;background-position:0 0;padding:0 1px 12px;min-height:170px}
    .soc-nb-p{font-size:14.5px;line-height:30px;margin:0;transform:translateY(4.5px);text-indent:2em;text-align:justify;color:#42333b}
    .soc-nb-p.blank{text-indent:0}
    .soc-nb-note{position:relative;margin:8px 18px 16px;padding:10px 12px;border-radius:4px 10px 10px 4px;background:#fff7d8;border:1.5px solid #e0c278;font-size:12px;line-height:1.6;color:#5c4a2e;transform:rotate(-.5deg)}
    .soc-nb-note::before{content:"";position:absolute;left:14px;top:-7px;width:36px;height:11px;border-radius:2px;background:rgba(240,178,198,.72)}
    .soc-stamp{padding:2px 8px;border-radius:99px;border:1.4px dashed rgba(79,58,74,.45);font-family:var(--mono);font-size:10px;color:var(--mu);background:rgba(255,255,255,.85)}
  `;
  document.head.appendChild(st);
})();

const SOC_TEX = ['tex-dot', 'tex-grid', 'tex-line'];
const SOC_BOOK_THEMES = [
  { bg:'linear-gradient(155deg,#f6dce6,#e8bcd0)', rib:'#e06d92' },
  { bg:'linear-gradient(155deg,#d8e4f2,#b8cce3)', rib:'#6ca0c9' },
  { bg:'linear-gradient(155deg,#e4e9dc,#c9d8c0)', rib:'#5ab48b' },
  { bg:'linear-gradient(155deg,#efe1d2,#dec4ab)', rib:'#c99162' },
  { bg:'linear-gradient(155deg,#e8dff2,#cdc0e0)', rib:'#9c84cf' }
];
const SOC_DEFAULT_TB = [
  { id:'tb1', cat:'毛绒小物', store:'绵绵手造铺', n:'垂耳小奶狗毛绒挂件 · 可挂包钥匙扣', p:48, s:'2340+付款', tg:['包邮','热卖'], bg:'linear-gradient(145deg,#f2d8ce,#f9efe9)', tex:'tex-dot', sub:'SOFT GOODS', lbl:'毛绒挂件', wm:'01', specs:['奶白色','浅咖色','附礼袋'], revs:[{u:'梨子',t:'摸起来像云朵一样软！'},{u:'小满',t:'挂包上每天看都开心。'}] },
  { id:'tb2', cat:'居家香氛', store:'晚风研香社', n:'晚风白茶木质调香薰蜡烛 180g', p:62, s:'840+付款', tg:['礼盒','香氛'], bg:'linear-gradient(145deg,#c9dcef,#e4dcef)', tex:'tex-grid', sub:'HOME AROMA', lbl:'白茶香氛', wm:'02', specs:['白茶雾蓝','蜜桃乌龙','雪松雨夜'], revs:[{u:'阿榆',t:'点燃后淡淡茶香，一点不腻。'}] },
  { id:'tb3', cat:'文创手账', store:'纸间邮局', n:'复古格子精装手账本 · 附送贴纸一卷', p:29, s:'1680+付款', tg:['包邮','手账'], bg:'linear-gradient(145deg,#d6e4d9,#f2ece0)', tex:'tex-grid', sub:'STATIONERY', lbl:'格子手账', wm:'03', specs:['A6 奶油','A5 藕粉','A5 雾蓝'], revs:[{u:'七七',t:'纸张厚实不透墨，平摊好写！'}] },
  { id:'tb4', cat:'居家香氛', store:'云釉瓷器', n:'雾蓝磨砂保温马克杯 350ml', p:56, s:'920+付款', tg:['新品'], bg:'linear-gradient(145deg,#c0d8ec,#e8f1f8)', tex:'tex-line', sub:'TABLEWARE', lbl:'磨砂杯', wm:'04', specs:['雾蓝','樱粉','奶白'], revs:[{u:'糖霜',t:'冰饮放一整晚杯壁也不出汗。'}] },
  { id:'tb5', cat:'数码影音', store:'声雾音造', n:'奶油复古蓝牙小耳机 · 降噪版', p:189, s:'1120+付款', tg:['立减20','包邮'], bg:'linear-gradient(145deg,#f4d0df,#e8dff4)', tex:'tex-dot', sub:'AUDIO GEAR', lbl:'复古耳机', wm:'05', specs:['莓果粉','月光白','雾银'], revs:[{u:'粥粥',t:'戴着耳朵不疼，听八音盒通透。'}] },
  { id:'tb6', cat:'数码影音', store:'咔嚓胶片屋', n:'入门傻瓜胶片相机 · 送一卷胶卷', p:168, s:'540+付款', tg:['礼盒'], bg:'linear-gradient(145deg,#d8e3f0,#f4dce4)', tex:'tex-line', sub:'ANALOG CAM', lbl:'胶片相机', wm:'35', specs:['奶糖粉','银灰经典'], revs:[{u:'木子',t:'出门扫街轻便，成片有奶油感。'}] },
  { id:'tb7', cat:'穿搭饰品', store:'绒绒织物间', n:'软糯马海毛双面围巾 · 加长款', p:79, s:'3100+付款', tg:['热卖','包邮'], bg:'linear-gradient(145deg,#f5d2de,#faeff3)', tex:'tex-line', sub:'KNITWEAR', lbl:'马海围巾', wm:'07', specs:['干玫瑰','燕麦奶','浅雾灰'], revs:[{u:'安安',t:'不扎脖子，裹两圈超暖。'}] },
  { id:'tb8', cat:'居家香氛', store:'暖灯工坊', n:'床头百褶暖光氛围小台灯', p:94, s:'670+付款', tg:['新品','包邮'], bg:'linear-gradient(145deg,#f8e4be,#f7ebe0)', tex:'tex-dot', sub:'WARM LIGHT', lbl:'百褶台灯', wm:'08', specs:['三档暖光','充电款'], revs:[{u:'小鹿',t:'睡前最低档刚刚好不刺眼。'}] },
  { id:'tb9', cat:'毛绒小物', store:'莓果布偶屋', n:'粉蝴蝶结小奶猫抱枕 · 午睡款', p:68, s:'1450+付款', tg:['热卖'], bg:'linear-gradient(145deg,#f6d6e2,#fcf0f4)', tex:'tex-dot', sub:'PLUSH PILLOW', lbl:'奶猫抱枕', wm:'09', specs:['40cm','60cm 大号'], revs:[{u:'桃桃',t:'午睡靠着好舒服。'}] },
  { id:'tb10', cat:'文创手账', store:'落墨书房', n:'渐变金属书签礼盒（4枚）', p:35, s:'760+付款', tg:['包邮'], bg:'linear-gradient(145deg,#d2d9ec,#ebd8ea)', tex:'tex-grid', sub:'BOOKMARK', lbl:'金属书签', wm:'10', specs:['青绿长卷','霜糖音符'], revs:[{u:'屿白',t:'质感挺高级的。'}] },
  { id:'tb11', cat:'穿搭饰品', store:'月光首饰铺', n:'925银极细月牙锁骨链', p:118, s:'430+付款', tg:['礼盒'], bg:'linear-gradient(145deg,#d9e0f2,#eceaf6)', tex:'tex-line', sub:'JEWELRY', lbl:'月牙项链', wm:'11', specs:['40cm','45cm'], revs:[{u:'晚晚',t:'日常搭毛衣刚好。'}] },
  { id:'tb12', cat:'居家香氛', store:'晴日花艺', n:'永生花迷你玻璃罩夜灯摆件', p:128, s:'390+付款', tg:['礼盒','新品'], bg:'linear-gradient(145deg,#f4d8e8,#e2eaf6)', tex:'tex-dot', sub:'FLORA DOME', lbl:'花艺夜灯', wm:'12', specs:['浅紫雾','香槟白'], revs:[{u:'小葵',t:'放书桌一角像童话八音盒。'}] }
];
const SOC_DEFAULT_MT = [
  { id:'mt1', cat:'奶茶冰饮', zh:'莓果', en:'TEA BAR', n:'莓果茶室 · 现切果肉', tm:'24分钟', eta:24, fee:'配送 ¥0', rate:'4.9', sold:'月售 3240', prom:['满30减8','支持加冰'], bg:'linear-gradient(145deg,#f5c2d4,#fde8ee)',
    items:[{id:'m1',n:'莓果奶盖冰饮（少糖多冰）',p:24,d:'现捣草莓蓝莓'},{id:'m2',n:'手打香水柠檬绿茶',p:18,d:'清爽回甘'},{id:'m3',n:'温热厚乳乌龙',p:20,d:'茶香醇厚'},{id:'m4',n:'杨枝甘露冰沙',p:26,d:'芒果西米'}] },
  { id:'mt2', cat:'甜品烘焙', zh:'奶油', en:'CAKE', n:'奶油小铺 · 动物奶油方盒', tm:'32分钟', eta:32, fee:'配送 ¥2', rate:'4.9', sold:'月售 1890', prom:['首单立减5','当日现做'], bg:'linear-gradient(145deg,#f8d0d6,#fbedcb)',
    items:[{id:'m5',n:'草莓奶油方盒',p:36,d:'新鲜草莓夹心'},{id:'m6',n:'海盐芝士瑞士卷',p:22,d:'蓬松微咸'},{id:'m7',n:'厚松饼双层套餐',p:32,d:'附枫糖黄油'},{id:'m8',n:'开心果巴斯克切件',p:28,d:'绵密流心'}] },
  { id:'mt3', cat:'暖胃正餐', zh:'暖锅', en:'ODEN', n:'巷口暖锅 · 关东煮热汤', tm:'28分钟', eta:28, fee:'配送 ¥0', rate:'4.8', sold:'月售 2150', prom:['夜宵营业','满25减5'], bg:'linear-gradient(145deg,#f6d6b0,#fae9d2)',
    items:[{id:'m9',n:'暖胃关东煮拼盘',p:28,d:'8串含萝卜鸡蛋'},{id:'m10',n:'芝士鱼丸碗',p:19,d:'爆浆拉丝'},{id:'m11',n:'昆布乌冬面',p:24,d:'加溏心蛋'}] },
  { id:'mt4', cat:'暖胃正餐', zh:'阿婆', en:'NOODLE', n:'阿婆小面馆 · 重庆味道', tm:'22分钟', eta:22, fee:'配送 ¥1', rate:'4.9', sold:'月售 4520', prom:['热卖榜1'], bg:'linear-gradient(145deg,#f4cbb8,#f8e4d8)',
    items:[{id:'m12',n:'豌杂小面（微辣）',p:18,d:'肉末炒得超香'},{id:'m13',n:'抄手鲜肉红油',p:22,d:'皮薄馅足'},{id:'m14',n:'冰粉配醪糟圆子',p:12,d:'解辣神器'}] },
  { id:'mt5', cat:'夜宵炸物', zh:'晚星', en:'BURGER', n:'晚星汉堡屋 · 手作牛肉', tm:'30分钟', eta:30, fee:'配送 ¥0', rate:'4.7', sold:'月售 1430', prom:['满40减10'], bg:'linear-gradient(145deg,#f5d6a6,#f7e8ce)',
    items:[{id:'m15',n:'双层芝士安格斯堡',p:34,d:'多汁嫩肉'},{id:'m16',n:'蜂蜜芥末脆鸡翅',p:24,d:'外酥里嫩'},{id:'m17',n:'海盐粗薯条',p:14,d:'配番茄酱'}] },
  { id:'mt6', cat:'奶茶冰饮', zh:'汽水', en:'SODA', n:'薄荷汽水站 · 深夜冰饮', tm:'18分钟', eta:18, fee:'配送 ¥0', rate:'4.8', sold:'月售 980', prom:['极速达'], bg:'linear-gradient(145deg,#b6d8ee,#dfeef9)',
    items:[{id:'m18',n:'青提气泡美式',p:19,d:'醒神果香'},{id:'m19',n:'海盐荔枝苏打冰',p:17,d:'清甜解渴'}] },
  { id:'mt7', cat:'便利店', zh:'24h', en:'MART', n:'暖灯24h便利店 · 闪送', tm:'15分钟', eta:15, fee:'配送 ¥3', rate:'4.9', sold:'月售 5100', prom:['24h营业'], bg:'linear-gradient(145deg,#c2dfd0,#e6f1ea)',
    items:[{id:'m20',n:'盒装冰牛奶 1L',p:15,d:'冷链直达'},{id:'m21',n:'草莓味小熊饼干',p:12,d:'酥脆甜香'},{id:'m22',n:'蒸汽眼罩 5片装',p:22,d:'薰衣草香'}] },
  { id:'mt8', cat:'甜品烘焙', zh:'月光', en:'CANELÉ', n:'月光法甜 · 可露丽专门店', tm:'35分钟', eta:35, fee:'配送 ¥2', rate:'4.9', sold:'月售 640', prom:['礼盒装'], bg:'linear-gradient(145deg,#dfd2eb,#f2e8f2)',
    items:[{id:'m23',n:'焦糖朗姆可露丽×2',p:26,d:'外脆内软'},{id:'m24',n:'伯爵红茶玛德琳×4',p:24,d:'配果酱'}] }
];
const SOC_DEFAULT_XHS = [
  { id:'x1', style:'band', tex:'tex-dot', meta:'SUNSET LOG', tag:'日常', l1:'把傍晚的', hl:'晚霞', l2:'切进小小窗格里', t:'把傍晚的晚霞切进小小窗格里', u:'日常记', h:136, lk:128, fav:34, on:false, fOn:false, bg:'linear-gradient(155deg,#b6cce4,#e2bcd1 58%,#f9d8c6)', bd:'切到暮色天空，刚好和桌子上的热茶配成一套。偶尔放空发呆五分钟，整天都柔和下来了。', cmts:[{w:'七七',t:'这个晚霞配色好治愈！'},{w:'梨子',t:'求问窗帘也是同色系吗～'}] },
  { id:'x2', style:'sticker', tex:'tex-line', meta:'EXTRA ICE', tag:'探店', l1:'冬日绝不妥协', hl:'少糖多冰', l2:'', t:'冬日也绝不妥协的莓果奶盖冰饮！', u:'冰饮爱好者', h:124, lk:86, fav:19, on:false, fOn:false, bg:'linear-gradient(155deg,#f5c8d8,#fae6c8)', bd:'多冰少糖第一口下去很满足，厚奶盖带一点海盐味，不腻口。', cmts:[{w:'小满',t:'冬天喝冰的才爽哈哈哈'}] },
  { id:'x3', style:'box', tex:'tex-dot', meta:'DESK CORNER', tag:'好物', l1:'奶油复古小窝', hl:'三件温柔小物', l2:'', t:'把书桌收拾成奶油小窝的 3 件小物', u:'手账控', h:132, lk:215, fav:92, on:false, fOn:false, bg:'linear-gradient(155deg,#c9ddd0,#ebe7da)', bd:'百褶暖黄台灯 + 平摊格子手账 + 磨砂雾蓝保温杯，坐下来写字更有耐心。', cmts:[{w:'木子',t:'台灯求链接！'}] },
  { id:'x4', style:'vert', tex:'tex-grid', meta:'NIGHT BGM', tag:'歌单', l1:'睡前八音盒', hl:'安静好眠', l2:'歌单', t:'睡前八音盒歌单｜安静又好眠', u:'晚风电台', h:128, lk:302, fav:156, on:false, fOn:false, bg:'linear-gradient(155deg,#c4cde4,#e2d8ea)', bd:'把灯调暗放一首轻轻的八音盒，窗外风吹过去的时候整晚都很安静。', cmts:[{w:'安安',t:'收藏啦，今晚就听！'}] },
  { id:'x5', style:'band', tex:'tex-line', meta:'KNITWEAR', tag:'穿搭', l1:'软糯浅粉围巾', hl:'慵懒系法', l2:'', t:'软糯浅粉围巾的 4 种慵懒系法', u:'织物日记', h:122, lk:174, fav:63, on:false, fOn:false, bg:'linear-gradient(155deg,#f5d0de,#faeff3)', bd:'马海毛软软的不扎脖子，随便搭深灰或奶油大衣都温柔显白。', cmts:[] },
  { id:'x6', style:'sticker', tex:'tex-dot', meta:'PANCAKE', tag:'探店', l1:'巷口藏着的', hl:'现煎厚松饼', l2:'', t:'巷口藏着一家好吃的厚松饼小店', u:'甜食雷达', h:120, lk:241, fav:88, on:false, fOn:false, bg:'linear-gradient(155deg,#f8d8c4,#fcedd6)', bd:'现煎三层厚松饼还会微微抖动，淋上草莓酱配鲜奶油很满足。', cmts:[{w:'桃桃',t:'周末去打卡！'}] },
  { id:'x7', style:'vert', tex:'tex-grid', meta:'PALETTE · 03', tag:'手账', l1:'低饱和霜糖色', hl:'排版灵感', l2:'存档', t:'分享本周排版灵感｜低饱和霜糖色系', u:'墨与纸', h:128, lk:159, fav:74, on:false, fOn:false, bg:'linear-gradient(155deg,#d2dcef,#e8dce9)', bd:'奶霜白 × 淡铃兰蓝 × 浅紫雾，不张扬又耐看。', cmts:[] },
  { id:'x8', style:'box', tex:'tex-line', meta:'DAILY CUT', tag:'日常', l1:'剪完短发后', hl:'吹干只要三分钟', l2:'', t:'剪完短发吹干只需要三分钟！', u:'清爽小记录', h:116, lk:412, fav:12, on:false, fOn:false, bg:'linear-gradient(155deg,#dce6ee,#f2dce6)', bd:'长头发洗起来费胳膊，剪短一点整个人都轻飘飘的。', cmts:[{w:'Koi',t:'确实，省一半时间'}] }
];
const SOC_DEFAULT_WBHOT = [
  { r:1, cat:'生活', t:'冬天喝冰饮到底有多快乐', v:98, h:'248万', tag:'爆', c:'boom' },
  { r:2, cat:'生活', t:'剪完短发吹干真的只要三分钟', v:84, h:'196万', tag:'热', c:'hot' },
  { r:3, cat:'热议', t:'睡前八音盒白噪音歌单', v:70, h:'142万', tag:'新', c:'new' },
  { r:4, cat:'热议', t:'杂志感手账排版灵感存档', v:58, h:'118万', tag:'荐', c:'rec' },
  { r:5, cat:'生活', t:'巷口关东煮热汤神仙搭配', v:46, h:'94万', tag:'', c:'' },
  { r:6, cat:'热议', t:'霜糖浅紫雾色系冬日穿搭', v:38, h:'83万', tag:'新', c:'new' },
  { r:7, cat:'生活', t:'今天你那边降温了吗', v:30, h:'71万', tag:'', c:'' },
  { r:8, cat:'生活', t:'小猫咪晒太阳的标准睡姿', v:25, h:'64万', tag:'', c:'' },
  { r:9, cat:'热议', t:'周末一个人宅家幸福感清单', v:20, h:'58万', tag:'', c:'' },
  { r:10,cat:'生活', t:'窗边发呆五分钟', v:16, h:'49万', tag:'', c:'' }
];
const SOC_DEFAULT_WB = [
  { id:'wp1', cat:'热议', u:'暖灯播报', v:'官方', tm:'8 分钟前', txt:'#日常存档# 晚风轻轻吹过纱帘，桌上的台灯刚亮起来。记得给自己留一点不赶时间的小空隙。', likes:198, on:false, rp:24, cmts:[{w:'小满',t:'今晚打算窝着看部电影'}] },
  { id:'wp2', cat:'生活', u:'天气小报', v:'', tm:'34 分钟前', txt:'#降温# 傍晚的风带一点凉意，出门记得加件外套，回家喝点喜欢的饮料。', likes:96, on:false, rp:11, cmts:[{w:'晚晚',t:'这就去倒冰饮～'}] },
  { id:'wp3', cat:'生活', u:'冰饮爱好者', v:'', tm:'50 分钟前', txt:'#冬天喝冰饮# 刚刚点了一杯莓果奶盖，少糖多冰，第一口下去整个人都清醒了！', likes:184, on:false, rp:16, cmts:[] },
  { id:'wp4', cat:'生活', u:'清爽小记录', v:'', tm:'1 小时前', txt:'#剪完短发# 吹干真的只要三分钟，肩膀一下轻了半斤～', likes:412, on:false, rp:32, cmts:[] },
  { id:'wp5', cat:'热议', u:'睡前电台', v:'博主', tm:'2 小时前', txt:'#睡前八音盒# 睡不着的时候，把灯调暗循环一首轻轻的纯音。', likes:264, on:false, rp:52, cmts:[{w:'桃桃',t:'已加入循环'}] },
  { id:'wp6', cat:'热议', u:'墨与纸', v:'达人', tm:'3 小时前', txt:'#排版灵感# 低饱和杂志感卡片配粗体无衬线标题，真的越看越耐看。', likes:159, on:false, rp:14, cmts:[] },
  { id:'wp7', cat:'生活', u:'一只猫的日常', v:'', tm:'4 小时前', txt:'今天的任务：晒太阳 → 翻个身 → 继续晒太阳。', likes:512, on:false, rp:83, cmts:[{w:'阿榆',t:'羡慕极了'}] }
];

function socDayLabel(ms) {
  const t = new Date(ms), now = new Date();
  t.setHours(0,0,0,0); now.setHours(0,0,0,0);
  const diff = Math.round((t - now) / 86400000);
  if (diff === 0) return '今天';
  if (diff === 1) return '明天';
  if (diff === 2) return '后天';
  if (diff === -1) return '昨天';
  return `${t.getMonth()+1}月${t.getDate()}日`;
}
function socEnsureData() {
  if (!Array.isArray(S.tbGoods) || !S.tbGoods.length || !S.tbGoods[0].lbl) S.tbGoods = JSON.parse(JSON.stringify(SOC_DEFAULT_TB));
  if (!Array.isArray(S.mtStores) || !S.mtStores.length || !S.mtStores[0].zh) S.mtStores = JSON.parse(JSON.stringify(SOC_DEFAULT_MT));
  if (!Array.isArray(S.cart)) S.cart = [];
  if (!Array.isArray(S.orders)) S.orders = [];
  if (!Array.isArray(S.xhsPosts) || !S.xhsPosts.length || !S.xhsPosts.some(x => x.style)) {
    const userPosts = (S.xhsPosts || []).filter(p => p.mediaId || p.u === (S.profile.name || '我'));
    S.xhsPosts = [...userPosts, ...JSON.parse(JSON.stringify(SOC_DEFAULT_XHS))];
  }
  if (!Array.isArray(S.wbPosts) || !S.wbPosts.length || !S.wbPosts.some(x => x.cat)) {
    const userWb = (S.wbPosts || []).filter(p => p.u === (S.profile.name || '我'));
    S.wbPosts = [...userWb, ...JSON.parse(JSON.stringify(SOC_DEFAULT_WB))];
  }
  if (!Array.isArray(S.wbHot) || !S.wbHot.length || S.wbHot[0].r == null) S.wbHot = JSON.parse(JSON.stringify(SOC_DEFAULT_WBHOT));
}
socEnsureData();

/* Real-time progress calculation (strictly follows actual elapsed clock time!) */
const SOC_MT_STEPS = [
  { p:0,    lbl:'已接单', msg:'商家已接单，准备出餐' },
  { p:0.22, lbl:'备餐中', msg:'后厨正在制作餐品' },
  { p:0.48, lbl:'已取餐', msg:'骑手已取餐，正在赶来' },
  { p:0.78, lbl:'骑手来', msg:'骑手距你不足 500m' },
  { p:1,    lbl:'已送达', msg:'餐品已送达，请留意查收' }
];
const SOC_TB_STEPS = [
  { h:0,  lbl:'已下单', msg:'等待仓库打包发货' },
  { h:18, lbl:'已发货', msg:'顺丰速运已揽收，发往转运中心' },
  { h:36, lbl:'运输中', msg:'包裹正在干线运输中' },
  { h:60, lbl:'派送中', msg:'快递员今日派送，请留意来电' },
  { h:72, lbl:'已到站', msg:'已存入菜鸟驿站 3 号货架' }
];
function socMtCurStep(o) {
  const eta = Number(o.etaMin) || 26, elap = Math.max(0, (Date.now() - (o.ts || Date.now())) / 60000);
  let idx = 0; SOC_MT_STEPS.forEach((s, i) => { if (elap >= eta * s.p) idx = i; });
  return idx;
}
function socTbCurStep(o) {
  const elapH = Math.max(0, (Date.now() - (o.ts || Date.now())) / 3600000);
  let idx = 0; SOC_TB_STEPS.forEach((s, i) => { if (elapH >= s.h) idx = i; });
  return idx;
}
function socSyncOrderNotifs() {
  let dirty = false;
  (S.orders || []).forEach(o => {
    if (!Array.isArray(o.logs)) o.logs = [];
    if (o.sentStep == null) o.sentStep = 0;
    const isMt = o.app === 'mt', st = isMt ? socMtCurStep(o) : socTbCurStep(o);
    const steps = isMt ? SOC_MT_STEPS : SOC_TB_STEPS;
    if (st > o.sentStep) {
      o.sentStep = st;
      const who = isMt ? '美团外卖' : '菜鸟驿站';
      const txt = (!isMt && st === steps.length - 1) ? `包裹已到站，取件码 ${o.code || '3-2-1048'}` : steps[st].msg;
      o.logs.unshift({ t: isMt ? hmNow() : '今天', who, txt });
      dirty = true;
      showBanner(isMt ? '餐' : '件', who, txt, () => openApp(isMt ? 'mt' : 'tb'));
    }
  });
  if (dirty) saveState();
}
function socUrgeMt(id) {
  const o = S.orders.find(x => x.id === id); if (!o) return;
  if (socMtCurStep(o) >= SOC_MT_STEPS.length - 1) return toast('已送达');
  if (Date.now() < (o.urgeCoolUntil || 0)) return toast('刚刚催过啦，骑手正在赶路');
  o.urgeCoolUntil = Date.now() + 60000;
  o.urgeCnt = (o.urgeCnt || 0) + 1;
  const replies = ['已提醒骑手 · 当前在等红灯，再等几分钟哦', '骑手留言：汤怕洒骑稳了些，马上就到路口'];
  const txt = replies[(o.urgeCnt - 1) % replies.length];
  if (!Array.isArray(o.logs)) o.logs = [];
  o.logs.unshift({ t: hmNow(), who: '骑手回复', txt });
  saveState(); showBanner('骑', '骑手留言', txt, () => openApp('mt')); renderMT();
}
function socConfirmPickup(id) {
  const o = S.orders.find(x => x.id === id); if (!o) return;
  o.picked = true;
  if (!Array.isArray(o.logs)) o.logs = [];
  o.logs.unshift({ t: '刚刚', who: '菜鸟驿站', txt: '取件成功' });
  saveState(); sfx('coin'); renderTB(); showBanner('件', '菜鸟驿站', '取件成功', () => openApp('tb'));
}
function socShareToWX(platform, badgeCls, title, body) {
  const r = getActiveRoom(); if (!r) return toast('请先添加角色卡');
  r.msgs.push({ id:uid('m'), role:'me', kind:'sharelink', platform, badgeCls, title:title+(body?' · '+body.slice(0,60):''), url:'', mediaIds:[], sendImg:false, ts:Date.now() });
  saveState(); openApp('wx'); enterRoom(r.id); if (S.api.base&&S.api.key&&S.api.model) triggerAIReply(false);
}
function socExtractJson(raw) {
  const s = String(raw||'').replace(/```json/gi,'').replace(/```/g,'').trim();
  const a = s.indexOf('['), b = s.lastIndexOf(']'); if (a>=0 && b>a) return JSON.parse(s.slice(a, b+1));
  const o1 = s.indexOf('{'), o2 = s.lastIndexOf('}'); if (o1>=0 && o2>o1) return JSON.parse(s.slice(o1, o2+1));
  throw new Error('JSON 解析失败');
}
function socRenderProgBar(steps, st) {
  const pct = Math.min(100, (st / (steps.length - 1)) * 100);
  return `<div class="soc-prog"><div class="soc-p-rail"><div class="soc-p-fill" style="width:${pct}%"></div></div><div class="soc-p-dots">${steps.map((s,i)=>`<div class="soc-p-d ${i<st?'done':(i===st?'cur':'')}"><i></i><span>${s.lbl}</span></div>`).join('')}</div></div>`;
}
function socTbCoverHtml(g) {
  if (g.imgUrl) return `<div class="soc-ed-cov" style="padding:0"><img src="${esc(g.imgUrl)}" style="width:100%;height:100%;object-fit:cover" alt=""/></div>`;
  return `<div class="soc-ed-cov ${g.tex||'tex-dot'}" style="background:${g.bg}"><div class="soc-ed-no"><span>${esc(g.wm||'01')}</span><span class="soc-ed-pill">${esc(g.store||'淘宝')}</span></div><div class="soc-ed-wm">${esc(g.wm||'01')}</div><div class="soc-ed-lbl"><small>${esc(g.sub||'GOODS')}</small><b>${esc(g.lbl||g.cat||'好物')}</b></div></div>`;
}

/* =========================================================
   1. 淘宝（杂志封面 + 购物车 + 真实日期快递 + 取件码）
   ========================================================= */
let _socTbTab = 'browse', _socTbCat = '全部', _socTbQ = '', _socTbSpec = '';
window.renderTB = function() {
  socEnsureData(); socSyncOrderNotifs();
  const v = $('v-tb'); if (!v) return;
  const tbCart = S.cart.filter(x => x.app === 'tb');
  const cats = ['全部', '毛绒小物', '居家香氛', '文创手账', '穿搭饰品', '数码影音'];
  let body = '';
  if (_socTbTab === 'browse') {
    const q = _socTbQ.trim().toLowerCase();
    const list = S.tbGoods.filter(g => (_socTbCat==='全部'||g.cat===_socTbCat) && (!q||g.n.toLowerCase().includes(q)||(g.store||'').toLowerCase().includes(q)));
    body = `<div class="row"><input class="inp" value="${esc(_socTbQ)}" placeholder="搜好物 / 店铺…" oninput="_socTbQ=this.value;renderTB()" /><button class="pill gold" type="button" onclick="socTbAiRefresh()">上新</button></div><div class="soc-chips">${cats.map(c=>`<button type="button" class="soc-chip ${_socTbCat===c?'on':''}" onclick="_socTbCat='${c}';renderTB()">${c}</button>`).join('')}</div><div class="tb-grid">${list.map(g=>`<div class="tb-item" onclick="openGoodSheet('${g.id}')">${socTbCoverHtml(g)}<div class="tb-info"><div class="tb-title">${esc(g.n)}</div><div class="tb-bot"><div class="tb-tags">${(g.tg||[]).slice(0,2).map(t=>`<span>${esc(t)}</span>`).join('')}</div><div class="tb-price"><b>¥${g.p}</b><small style="font-size:9.5px;color:var(--mu)">${esc(g.s||'')}</small></div></div></div></div>`).join('')}</div>`;
  } else if (_socTbTab === 'cart') {
    const sum = tbCart.reduce((s,it)=>s+(Number(it.p)||0)*(it.qty||1), 0);
    body = tbCart.length ? `${tbCart.map((it,i)=>`<div class="pbox row" style="padding:10px;gap:9px"><div class="soc-mt-tile" style="width:52px;height:52px;background:${it.bg}"><b style="font-size:12px">${esc((it.lbl||'物').slice(0,2))}</b></div><div style="flex:1;min-width:0"><b style="font-size:12px;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(it.n)}</b><small style="color:var(--mu);font-size:10px">${esc(it.spec||'默认')}</small><div class="row spb" style="margin-top:4px"><b style="color:#ff4c29;font-family:var(--mono)">¥${(it.p*(it.qty||1)).toFixed(0)}</b><div class="row" style="gap:4px"><button class="pill" style="padding:1px 7px;font-size:11px" type="button" onclick="socTbCartQty(${i},-1)">−</button><span style="font-family:var(--mono);font-size:11px;font-weight:700">${it.qty||1}</span><button class="pill" style="padding:1px 7px;font-size:11px" type="button" onclick="socTbCartQty(${i},1)">+</button></div></div></div></div>`).join('')}<div class="pbox row spb" style="padding:12px"><div><small style="color:var(--mu);font-size:10.5px">共 ${tbCart.reduce((s,x)=>s+(x.qty||1),0)} 件</small><div style="color:#ff4c29;font-family:var(--mono);font-size:19px;font-weight:800">¥${sum.toFixed(2)}</div></div><button class="pill acc" style="background:var(--tb)" type="button" onclick="socTbCheckoutCart()">结算</button></div>` : '<div class="pbox" style="padding:26px;text-align:center;color:var(--mu);font-size:12px">购物车是空的</div>';
  } else {
    const ords = S.orders.filter(o => o.app === 'tb');
    body = ords.length ? ords.map(o => {
      const st = socTbCurStep(o), baseTs = o.ts || Date.now();
      const shipLbl = socDayLabel(baseTs + 86400000);
      const arrLbl  = socDayLabel(baseTs + (o.arrDays || 3) * 86400000);
      const logs = Array.isArray(o.logs) ? o.logs : [];
      return `<div class="pbox" style="padding:12px;display:flex;flex-direction:column;gap:9px">
        <div class="row spb"><b style="font-size:12.5px;flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(o.title)}</b><span style="font-family:var(--mono);color:#ff4c29;font-weight:800">¥${Number(o.amt).toFixed(0)}</span></div>
        <div class="soc-eta"><div><small>${st>=1?'已于'+shipLbl+'发货':'预计'+shipLbl+'发货'}</small><b>${st>=SOC_TB_STEPS.length-1?'已到站':'预计'+arrLbl+'达'}</b></div><div style="text-align:right"><b>${o.picked?'已取件':SOC_TB_STEPS[st].lbl}</b><small>${SOC_TB_STEPS[st].msg}</small></div></div>
        ${socRenderProgBar(SOC_TB_STEPS, st)}
        ${st>=SOC_TB_STEPS.length-1?`<div class="soc-pickup"><div><small style="font-size:10px;color:var(--mu)">菜鸟驿站 · 3 号货架</small><div class="soc-pk-code">${o.picked?'已取走':esc(o.code||'3-2-1048')}</div></div>${o.picked?'<span class="pill mint">完成</span>':`<button class="pill acc" type="button" onclick="socConfirmPickup('${o.id}')">确认取件</button>`}</div>`:''}
        ${logs.length?`<div style="padding-top:4px;border-top:1px dashed var(--pill)">${logs.slice(0,3).map(l=>`<div class="soc-tl-it"><i class="soc-tl-dot"></i><div><b style="margin-right:5px">${esc(l.who)}</b><span style="color:var(--mu);font-size:9.5px">${esc(l.t)}</span><div style="color:var(--mu)">${esc(l.txt)}</div></div></div>`).join('')}</div>`:''}
      </div>`;
    }).join('') : '<div class="pbox" style="padding:26px;text-align:center;color:var(--mu);font-size:12px">暂无订单</div>';
  }
  v.innerHTML = `<div class="hdr"><button class="bk hdr-l" type="button" onclick="openApp('home')">‹ 桌面</button><span class="hdr-c">淘宝</span><span class="hdr-r" style="font-family:var(--mono);font-size:10.5px;color:var(--tb);font-weight:800">${fmtMoney(S.wallet.balance)}</span></div><div style="padding:6px 12px;background:var(--bar);border-bottom:1.5px solid var(--sh)"><div class="seg"><button type="button" class="${_socTbTab==='browse'?'on':''}" onclick="_socTbTab='browse';renderTB()">逛好物</button><button type="button" class="${_socTbTab==='cart'?'on':''}" onclick="_socTbTab='cart';renderTB()">购物车${tbCart.length?'('+tbCart.reduce((s,x)=>s+(x.qty||1),0)+')':''}</button><button type="button" class="${_socTbTab==='orders'?'on':''}" onclick="_socTbTab='orders';renderTB()">订单</button></div></div><div class="scroll">${body}</div>`;
};
function socCreateTbOrder(title, amt) {
  const ts = Date.now(), arrDays = 3;
  const arrLbl = socDayLabel(ts + arrDays * 86400000);
  const code = '3-2-' + String(Math.floor(1000 + Math.random() * 8999));
  S.orders.unshift({ id:uid('od'), app:'tb', title, amt, arrDays, code, picked:false, sentStep:0, ts, logs:[{ t:'今天', who:'淘宝物流', txt:`已下单，预计明天发货，预计${arrLbl}送达` }] });
}
function socTbCartQty(idx, d) { const items = S.cart.filter(x=>x.app==='tb'), t = items[idx]; if (!t) return; t.qty = (t.qty||1) + d; if (t.qty<=0) S.cart = S.cart.filter(x=>x!==t); saveState(); renderTB(); }
function socTbCheckoutCart() {
  const items = S.cart.filter(x=>x.app==='tb'); if (!items.length) return;
  const sum = items.reduce((s,it)=>s+it.p*(it.qty||1), 0);
  addBill('out', `淘宝结算 (${items.length}件)`, sum, '购物');
  items.forEach(it => { socCreateTbOrder(`${it.n} (${it.spec}) ×${it.qty||1}`, it.p*(it.qty||1)); S.bag.unshift({ id:uid('bg'), name:`${it.n} (${it.spec})`, from:'淘宝购入', ts:Date.now() }); });
  S.cart = S.cart.filter(x=>x.app!=='tb'); saveState(); sfx('coin'); _socTbTab = 'orders'; renderTB(); toast('下单成功');
}
window.openGoodSheet = function(id) {
  const g = S.tbGoods.find(x=>x.id===id); if (!g) return; _socTbSpec = (g.specs&&g.specs[0])||'默认款';
  openSheet(`<div class="row" style="gap:11px"><div class="soc-mt-tile" style="width:68px;height:68px;background:${g.bg}"><b>${esc((g.lbl||'物').slice(0,2))}</b><small>${esc(g.wm||'01')}</small></div><div style="flex:1;min-width:0"><div style="font-size:10px;color:var(--mu);font-weight:700">${esc(g.store||'暖灯小铺')}</div><b style="color:#ff4c29;font-size:21px;font-family:var(--mono)">¥${g.p}</b><div style="font-size:12.5px;font-weight:700;line-height:1.4">${esc(g.n)}</div></div></div><div class="row" style="flex-wrap:wrap;gap:6px" id="socTbSpecRow">${(g.specs||['默认']).map((s,i)=>`<button class="pill ${i===0?'gold':''}" type="button" data-sp="${esc(s)}">${esc(s)}</button>`).join('')}</div>${g.revs?.length?`<div style="display:flex;flex-direction:column;gap:5px"><small style="font-weight:800;color:var(--mu)">评价 (${g.revs.length})</small>${g.revs.map(rv=>`<div class="soc-rev"><b>${esc(rv.u)}：</b>${esc(rv.t)}</div>`).join('')}</div>`:''}<div class="row spb" style="gap:6px"><button class="pill soft" type="button" id="socTbShare">分享</button><button class="pill gold" type="button" id="socTbCart">加购</button><button class="pill" type="button" id="socTbBuy">买下</button><button class="pill acc" type="button" id="socTbPfm">代付</button></div>`);
  $('socTbSpecRow').querySelectorAll('button').forEach(b => { b.onclick = () => { _socTbSpec = b.dataset.sp; $('socTbSpecRow').querySelectorAll('button').forEach(x=>x.classList.remove('gold')); b.classList.add('gold'); }; });
  $('socTbShare').onclick = () => { closeSheet(); socShareToWX('淘宝好物','web',`${g.n} ¥${g.p}`,_socTbSpec); };
  $('socTbCart').onclick = () => { const ex = S.cart.find(x=>x.app==='tb'&&x.id===g.id&&x.spec===_socTbSpec); if (ex) ex.qty=(ex.qty||1)+1; else S.cart.push({ app:'tb', id:g.id, n:g.n, p:g.p, spec:_socTbSpec, bg:g.bg, lbl:g.lbl, qty:1 }); saveState(); closeSheet(); sfx('plop'); renderTB(); toast('已加购'); };
  $('socTbBuy').onclick = () => { addBill('out',`淘宝 · ${g.n}`,g.p,'购物'); socCreateTbOrder(`${g.n} (${_socTbSpec})`,g.p); S.bag.unshift({ id:uid('bg'), name:`${g.n} (${_socTbSpec})`, from:'自购', ts:Date.now() }); saveState(); closeSheet(); sfx('coin'); _socTbTab='orders'; renderTB(); toast('已下单'); };
  $('socTbPfm').onclick = () => { closeSheet(); appendPayForMeCard('tb',`${g.n} (${_socTbSpec})`,g.p,g.bg,'好物'); };
};
async function socTbAiRefresh() {
  if (!S.api.base||!S.api.key||!S.api.model) return toast('请先配置 API'); toast('上新中…');
  try {
    const raw = await callLLM([{ role:'system', content:'你是淘宝编辑。只返回纯 JSON 数组，含3件日常小物：[{"cat":"毛绒小物/居家香氛/文创手账/穿搭饰品/数码影音","store":"店名","lbl":"4字内封面短词","sub":"英文短标","n":"商品名","p":价格数字,"specs":["规格1","规格2"],"rev":"简短评价"}]' }, { role:'user', content:`今天是 ${todayStr()}，推荐 3 件小物。` }], { timeoutMs:40000 });
    const arr = socExtractJson(raw), bgs = ['linear-gradient(145deg,#f4d4e0,#fbeaf0)','linear-gradient(145deg,#c9dcef,#e4eaf7)','linear-gradient(145deg,#dce6d2,#f3eee2)'];
    arr.slice(0,3).forEach((x,i)=>S.tbGoods.unshift({ id:uid('tb'), cat:String(x.cat||'毛绒小物'), store:String(x.store||'暖灯小铺'), lbl:String(x.lbl||'好物'), sub:String(x.sub||'NEW ARRIVAL'), wm:String(S.tbGoods.length+i+1).padStart(2,'0'), tex:SOC_TEX[i%3], n:String(x.n||'新好物'), p:Math.max(9,Number(x.p)||49), s:'新上', tg:['新品','包邮'], bg:bgs[i%3], specs:Array.isArray(x.specs)&&x.specs.length?x.specs.map(String):['默认'], revs:x.rev?[{u:'买手',t:String(x.rev)}]:[] }));
    saveState(); sfx('win'); renderTB(); toast('已上新');
  } catch (e) { toast('失败：'+e.message.slice(0,22)); }
}

/* =========================================================
   2. 美团外卖（真实分钟倒计时 + 催单不跳格 + 骑手留言通知）
   ========================================================= */
let _socMtTab = 'shops', _socMtCat = '全部';
window.renderMT = function() {
  socEnsureData(); socSyncOrderNotifs();
  const v = $('v-mt'); if (!v) return;
  const cats = ['全部', '奶茶冰饮', '甜品烘焙', '暖胃正餐', '夜宵炸物', '便利店'];
  let body = '';
  if (_socMtTab === 'shops') {
    const list = S.mtStores.filter(st => _socMtCat==='全部'||st.cat===_socMtCat);
    body = `<div class="row spb"><div class="soc-chips" style="flex:1">${cats.map(c=>`<button type="button" class="soc-chip ${_socMtCat===c?'on':''}" onclick="_socMtCat='${c}';renderMT()">${c}</button>`).join('')}</div><button class="pill gold" style="padding:4px 9px;font-size:10.5px" type="button" onclick="socMtAiRefresh()">荐店</button></div>${list.map(st=>`<div class="pbox row" style="padding:11px;gap:11px;cursor:pointer" onclick="openMtStore('${st.id}')"><div class="soc-mt-tile" style="background:${st.bg}"><b>${esc(st.zh||'小店')}</b><small>${esc(st.en||'SHOP')}</small></div><div style="flex:1;min-width:0"><b style="display:block;font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(st.n)}</b><div style="font-size:10.5px;color:#b57b00;font-weight:700;margin:2px 0">★ ${esc(st.rate||'4.8')} · ${esc(st.sold||'热卖中')} · 约${esc(st.tm)}</div><div class="row" style="gap:4px;flex-wrap:wrap">${(st.prom||[]).slice(0,2).map(p=>`<span style="font-size:9px;padding:1px 5px;border-radius:4px;background:#fff5df;border:1px solid #f0c975;color:#b57b00;font-weight:700">${esc(p)}</span>`).join('')}<span style="font-size:9.5px;color:var(--mu)">${esc(st.fee)}</span></div></div></div>`).join('')}`;
  } else {
    const ords = S.orders.filter(o => o.app === 'mt');
    body = ords.length ? ords.map(o => {
      const st = socMtCurStep(o), eta = Number(o.etaMin)||26, ts = o.ts||Date.now();
      const rem = Math.max(0, Math.ceil(eta - (Date.now()-ts)/60000));
      const logs = Array.isArray(o.logs) ? o.logs : [];
      return `<div class="pbox" style="padding:12px;display:flex;flex-direction:column;gap:9px">
        <div class="row spb"><b style="font-size:12.5px">${esc(o.title)}</b><span style="font-family:var(--mono);color:#d96c1f;font-weight:800">¥${Number(o.amt).toFixed(0)}</span></div>
        <div class="soc-eta"><div><small>预计送达</small><b class="mono">${hmNow(new Date(ts+eta*60000))}</b></div><div style="text-align:right"><b>${rem>0?`约剩 ${rem} 分钟`:'已送达'}</b><small>${SOC_MT_STEPS[st].msg}</small></div></div>
        ${socRenderProgBar(SOC_MT_STEPS, st)}
        ${st<SOC_MT_STEPS.length-1?`<div class="row" style="justify-content:flex-end"><button class="pill gold" style="padding:3px 11px;font-size:10.5px" type="button" onclick="socUrgeMt('${o.id}')">催一下</button></div>`:''}
        ${logs.length?`<div style="padding-top:4px;border-top:1px dashed var(--pill)">${logs.slice(0,4).map(l=>`<div class="soc-tl-it"><i class="soc-tl-dot"></i><div><b style="margin-right:5px">${esc(l.who)}</b><span style="font-family:var(--mono);color:var(--mu);font-size:9.5px">${esc(l.t)}</span><div style="color:var(--mu)">${esc(l.txt)}</div></div></div>`).join('')}</div>`:''}
      </div>`;
    }).join('') : '<div class="pbox" style="padding:26px;text-align:center;color:var(--mu);font-size:12px">暂无外卖订单</div>';
  }
  v.innerHTML = `<div class="hdr"><button class="bk hdr-l" type="button" onclick="openApp('home')">‹ 桌面</button><span class="hdr-c">美团外卖</span><span class="hdr-r" style="font-size:10.5px;color:#b57b00;font-weight:700">${fmtMoney(S.wallet.balance)}</span></div><div style="padding:6px 12px;background:var(--bar);border-bottom:1.5px solid var(--sh)"><div class="seg"><button type="button" class="${_socMtTab==='shops'?'on':''}" onclick="_socMtTab='shops';renderMT()">点外卖</button><button type="button" class="${_socMtTab==='orders'?'on':''}" onclick="_socMtTab='orders';renderMT()">订单</button></div></div><div class="scroll">${body}</div>`;
};
window.openMtStore = function(id) {
  const st = S.mtStores.find(x=>x.id===id); if (!st) return;
  openSheet(`<div class="row spb"><div class="row" style="gap:9px"><div class="soc-mt-tile" style="width:46px;height:46px;background:${st.bg}"><b style="font-size:13px">${esc(st.zh||'店')}</b></div><div><b style="font-size:14.5px">${esc(st.n)}</b><div style="font-size:10px;color:var(--mu)">★ ${esc(st.rate||'4.8')} · 约${esc(st.tm)} · ${esc(st.fee)}</div></div></div><button class="pill" type="button" onclick="closeSheet()">关</button></div>${st.items.map(it=>`<div class="pbox row spb" style="padding:10px 12px"><div><b>${esc(it.n)}</b>${it.d?`<div style="font-size:10px;color:var(--mu)">${esc(it.d)}</div>`:''}<div style="font-family:var(--mono);color:#d96c1f;font-weight:800;font-size:12.5px">¥${it.p}</div></div><div class="row" style="gap:5px"><button class="pill" style="padding:4px 9px;font-size:10.5px" type="button" onclick="buyMtItem('${st.id}','${it.id}')">下单</button><button class="pill acc" style="padding:4px 9px;font-size:10.5px" type="button" onclick="pfmMtItem('${st.id}','${it.id}')">代付</button></div></div>`).join('')}<button class="pill soft" type="button" onclick="closeSheet();socShareToWX('美团外卖','web','${esc(st.n).replace(/'/g,'')}','')">分享店铺</button>`);
};
window.buyMtItem = function(sid, iid) {
  const st = S.mtStores.find(x=>x.id===sid), it = st?.items.find(x=>x.id===iid); if (!st||!it) return;
  const ts = Date.now(), etaMin = Number(st.eta) || parseInt(st.tm) || 26;
  addBill('out', `外卖 · ${it.n}`, it.p, '外卖');
  S.orders.unshift({ id:uid('od'), app:'mt', title:`${st.n} · ${it.n}`, amt:it.p, etaMin, sentStep:0, ts, logs:[{ t:hmNow(new Date(ts)), who:'美团通知', txt:`订单已接单，预计 ${hmNow(new Date(ts+etaMin*60000))} 送达` }] });
  saveState(); closeSheet(); sfx('coin'); _socMtTab = 'orders'; renderMT(); toast('已下单');
};
window.pfmMtItem = function(sid, iid) {
  const st = S.mtStores.find(x=>x.id===sid), it = st?.items.find(x=>x.id===iid); if (!st||!it) return;
  closeSheet(); appendPayForMeCard('mt', it.n, it.p, st.bg, st.zh || '外卖');
};
async function socMtAiRefresh() {
  if (!S.api.base||!S.api.key||!S.api.model) return toast('请先配置 API'); toast('搜索新店…');
  try {
    const raw = await callLLM([{ role:'system', content:'你是外卖推荐官。只返回纯 JSON 对象：{"cat":"奶茶冰饮/甜品烘焙/暖胃正餐/夜宵炸物","zh":"2字店标","en":"英文短标","n":"店名","eta":26,"items":[{"n":"菜名1","p":24,"d":"卖点"},{"n":"菜名2","p":18,"d":"卖点"}]}' }, { role:'user', content:`现在是 ${hmNow()}，推荐一家外卖小店。` }], { timeoutMs:35000 });
    const st = socExtractJson(raw), eta = Math.max(15, Math.min(45, Number(st.eta)||26));
    S.mtStores.unshift({ id:uid('mt'), cat:String(st.cat||'奶茶冰饮'), zh:String(st.zh||'小馆'), en:String(st.en||'SHOP'), n:String(st.n||'晚风小铺'), tm:eta+'分钟', eta, fee:'配送 ¥0', rate:'4.9', sold:'新店', prom:['满25减6'], bg:'linear-gradient(145deg,#f5d2bc,#fbe8d4)', items:(st.items||[]).map(it=>({id:uid('mi'),n:String(it.n||'招牌'),p:Math.max(8,Number(it.p)||20),d:String(it.d||'')})) });
    saveState(); sfx('win'); renderMT(); toast('已添加新店');
  } catch (e) { toast('失败：'+e.message.slice(0,22)); }
}

/* =========================================================
   3. 小红书（4 款粗体无衬线杂志封面）
   ========================================================= */
let _socXhsTag = '全部', _socXhsFavOnly = false;
function socXhsInnerHtml(n) {
  if (n.l1 && n.hl) {
    const h = `${esc(n.l1)}<br/><mark>${esc(n.hl)}</mark>${n.l2?esc(n.l2):''}`;
    if (n.style === 'band')    return `<div class="soc-xhs-band"><div class="soc-xhs-hl">${h}</div></div>`;
    if (n.style === 'sticker') return `<div class="soc-xhs-stk"><div class="soc-xhs-hl">${h}</div></div>`;
    if (n.style === 'vert')    return `<div class="soc-xhs-vert"><div class="soc-xhs-hl">${h}</div></div>`;
    return `<div class="soc-xhs-box"><div class="soc-xhs-hl">${h}</div></div>`;
  }
  return `<div class="soc-xhs-box"><div class="soc-xhs-hl"><mark>${esc((n.t||'笔记').slice(0,14))}</mark></div></div>`;
}
window.renderXHS = function() {
  socEnsureData();
  const v = $('v-xhs'); if (!v) return;
  const tags = ['全部', '日常', '探店', '好物', '穿搭', '歌单', '手账'];
  const list = S.xhsPosts.filter(n => (!_socXhsFavOnly||n.fOn) && (_socXhsTag==='全部'||(n.tag||'日常')===_socXhsTag));
  v.innerHTML = `<div class="hdr"><button class="bk hdr-l" type="button" onclick="openApp('home')">‹ 桌面</button><span class="hdr-c">小红书</span><div class="hdr-r" style="gap:4px"><button class="bk" type="button" onclick="socXhsAiRefresh()">刷一屏</button><button class="bk" style="background:var(--xhs);color:#fff" type="button" onclick="openNewXHS()">+ 发</button></div></div><div style="padding:6px 11px;background:var(--bar);border-bottom:1.4px solid var(--sh);display:flex;align-items:center;gap:6px"><div class="soc-chips" style="flex:1">${tags.map(t=>`<button type="button" class="soc-chip ${_socXhsTag===t&&!_socXhsFavOnly?'on':''}" onclick="_socXhsFavOnly=false;_socXhsTag='${t}';renderXHS()">${t}</button>`).join('')}</div><button type="button" class="soc-chip ${_socXhsFavOnly?'on':''}" onclick="_socXhsFavOnly=!_socXhsFavOnly;renderXHS()">收藏</button></div><div class="scroll"><div class="xhs-cols"><div class="xhs-col" id="xhC0"></div><div class="xhs-col" id="xhC1"></div></div></div>`;
  list.forEach((n, i) => {
    const col = i%2===0 ? $('xhC0') : $('xhC1');
    col.insertAdjacentHTML('beforeend', `<div class="xhs-c" onclick="openXhsDetail('${n.id}')">${n.mediaId?`<div class="xhs-pic" style="height:${n.h||126}px;background:${n.bg};overflow:hidden;position:relative"><img id="xhimg_${n.id}" style="width:100%;height:100%;object-fit:cover" alt=""/><span class="soc-ed-pill" style="position:absolute;left:6px;top:6px">${esc(n.tag||'日常')}</span></div>`:`<div class="soc-ed-cov ${n.tex||'tex-dot'}" style="height:${n.h||126}px;background:${n.bg}"><div class="soc-ed-no"><span class="soc-ed-pill">${esc(n.tag||'日常')}</span></div>${socXhsInnerHtml(n)}</div>`}<div class="row spb" style="padding:7px 9px;font-size:10px;color:var(--mu)"><b style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(n.u)}</b><button type="button" style="color:${n.on?'var(--xhs)':'var(--mu)'};font-weight:700;flex-shrink:0" onclick="event.stopPropagation();toggleXhsLike('${n.id}')">${n.on?'♥':'♡'} ${n.lk}</button></div></div>`);
    if (n.mediaId) idbGet(n.mediaId).then(u => { const el=$('xhimg_'+n.id); if (el&&u) el.src=u; });
  });
};
window.openXhsDetail = function(id) {
  const n = S.xhsPosts.find(x=>x.id===id); if (!n) return; if (!Array.isArray(n.cmts)) n.cmts = [];
  openModal(`<div id="xhDetPic" class="soc-ed-cov ${n.tex||'tex-dot'}" style="height:138px;border-radius:12px;border:2px solid var(--line);background:${n.bg}">${n.mediaId?'':socXhsInnerHtml(n)}</div><div class="row spb"><span class="pill soft" style="padding:2px 8px;font-size:10px">${esc(n.u)} · #${esc(n.tag||'日常')}</span><button class="pill" style="padding:2px 9px;font-size:10.5px" type="button" onclick="closeModal()">关</button></div><b style="font-size:15px;line-height:1.4">${esc(n.t)}</b><div style="font-size:12.5px;line-height:1.65;color:var(--mu)">${esc(n.bd)}</div><div class="row spb" style="gap:5px"><button class="pill ${n.on?'acc':''}" style="padding:4px 9px;font-size:10.5px" type="button" onclick="toggleXhsLike('${n.id}');openXhsDetail('${n.id}')">${n.on?'♥':'♡'} ${n.lk}</button><button class="pill ${n.fOn?'gold':''}" style="padding:4px 9px;font-size:10.5px" type="button" onclick="socFavXhs('${n.id}')">${n.fOn?'★':'☆'} ${n.fav||0}</button><button class="pill soft" style="padding:4px 9px;font-size:10.5px" type="button" onclick="closeModal();socShareToWX('小红书','xhs','${esc(n.t).replace(/'/g,'')}','${esc((n.bd||'').slice(0,40)).replace(/'/g,'')}')">发给TA</button></div><div class="soc-cmt-box"><b style="font-size:11px;color:var(--mu)">评论 (${n.cmts.length})</b>${n.cmts.length?n.cmts.map(c=>`<div><b style="color:#4f6b8c">${esc(c.w)}：</b>${esc(c.t)}</div>`).join(''):'<div style="color:var(--mu);font-size:11px">暂无评论</div>'}<div class="row" style="margin-top:4px;gap:5px"><input class="inp" id="xhCmtInp" placeholder="写评论…" style="padding:5px 9px;font-size:11.5px" /><button class="pill acc" style="padding:4px 10px;font-size:10.5px" type="button" onclick="socAddXhsCmt('${n.id}')">发</button></div></div>`);
  if (n.mediaId) idbGet(n.mediaId).then(u => { const el=$('xhDetPic'); if (el&&u) { el.style.padding='0'; el.innerHTML=`<img src="${u}" style="width:100%;height:100%;object-fit:cover" alt=""/>`; } });
};
function socFavXhs(id) { const p = S.xhsPosts.find(x=>x.id===id); if (!p) return; p.fOn=!p.fOn; p.fav=Math.max(0,(p.fav||0)+(p.fOn?1:-1)); saveState(); openXhsDetail(id); }
function socAddXhsCmt(id) { const t=$('xhCmtInp')?.value.trim(); if (!t) return; const p=S.xhsPosts.find(x=>x.id===id); if (!p) return; p.cmts.push({ w:S.profile.name||'我', t }); saveState(); sfx('tap'); openXhsDetail(id); }
window.openNewXHS = function() {
  let mid = null;
  openModal(`<div class="row spb"><b>发布笔记</b><button class="pill" type="button" onclick="closeModal()">关</button></div><input class="inp" id="xhT" placeholder="标题" /><div class="row spb"><select class="inp" id="xhTagSel" style="width:110px">${['日常','探店','好物','穿搭','歌单','手账'].map(t=>`<option value="${t}">${t}</option>`).join('')}</select><button class="pill gold" type="button" id="xhPickBtn">配图</button></div><textarea class="ta" id="xhB" placeholder="正文…"></textarea><button class="pill acc" style="background:var(--xhs)" type="button" id="xhGo">发布</button>`);
  $('xhPickBtn').onclick = () => pickFiles('img', false, async f => { const u=await compressImageFile(f,880,0.84); if (u) { mid=await saveMediaDataUrl(u,'xh'); $('xhPickBtn').textContent='已选'; } });
  $('xhGo').onclick = () => { const t=$('xhT').value.trim(); if (!t) return toast('请填写标题'); const styles=['band','sticker','vert','box']; S.xhsPosts.unshift({ id:uid('x'), style:styles[S.xhsPosts.length%4], tex:SOC_TEX[S.xhsPosts.length%3], tag:$('xhTagSel').value, l1:'', hl:t.slice(0,12), l2:'', t, u:S.profile.name||'我', h:124, lk:1, fav:0, on:true, fOn:false, bg:'linear-gradient(155deg,#f4c8d8,#d8e4f2)', mediaId:mid, bd:$('xhB').value.trim()||t, cmts:[] }); saveState(); closeModal(); renderXHS(); };
};
async function socXhsAiRefresh() {
  if (!S.api.base||!S.api.key||!S.api.model) return toast('请先配置 API'); toast('刷新中…');
  try {
    const raw = await callLLM([{ role:'system', content:'你是小红书博主。只返回纯 JSON 数组，含3篇生活短笔记：[{"tag":"日常/探店/好物/穿搭/歌单/手账","u":"昵称","l1":"前半句4字","hl":"高亮词5字","t":"完整短标题","bd":"50字内正文","cmt":"网友评论"}]' }, { role:'user', content:`现在是 ${todayStr()} ${hmNow()}，生成 3 篇生活笔记。` }], { timeoutMs:40000 });
    const arr = socExtractJson(raw), styles=['band','sticker','vert','box'], bgs=['linear-gradient(155deg,#f3bdd0,#fbe8dc)','linear-gradient(155deg,#b8cfe8,#e4d8ee)','linear-gradient(155deg,#cadcc9,#f0ead9)'];
    arr.slice(0,3).forEach((x,i)=>S.xhsPosts.unshift({ id:uid('x'), style:styles[(S.xhsPosts.length+i)%4], tex:SOC_TEX[i%3], tag:String(x.tag||'日常'), u:String(x.u||'路过的小猫'), l1:String(x.l1||''), hl:String(x.hl||x.t||'新笔记'), l2:'', t:String(x.t||'新笔记'), bd:String(x.bd||''), h:120+(i%3)*8, lk:Math.floor(40+Math.random()*260), fav:Math.floor(8+Math.random()*80), on:false, fOn:false, bg:bgs[i%3], cmts:x.cmt?[{w:'网友',t:String(x.cmt)}]:[] }));
    saveState(); sfx('win'); renderXHS(); toast('已刷新 3 篇');
  } catch (e) { toast('失败：'+e.message.slice(0,22)); }
}

/* =========================================================
   4. 微博（实时搜索 + 分类 + 金银铜 Top3 热搜榜）
   ========================================================= */
let _socWbTab = 'feed', _socWbQ = '', _socWbCat = '全部', _socWbOpenCmts = {};
window.renderWBApp = function() {
  socEnsureData();
  const v = $('v-wbapp'); if (!v) return;
  const q = _socWbQ.trim().toLowerCase();
  const hots = S.wbHot.filter(h => (_socWbCat==='全部'||h.cat===_socWbCat) && (!q||h.t.toLowerCase().includes(q)));
  const posts = S.wbPosts.filter(p => (_socWbCat==='全部'||(p.cat||'生活')===_socWbCat) && (!q||p.txt.toLowerCase().includes(q)||(p.u||'').toLowerCase().includes(q)));

  const hotCardHtml = (items, limit) => `<div class="pbox soc-hot-card">
    <div class="row spb" style="padding-bottom:7px;border-bottom:1.5px dashed var(--sh);margin-bottom:3px"><b style="color:#d65b28;font-size:13px">热搜榜</b><span style="font-family:var(--mono);font-size:10px;color:var(--mu)">${items.length} 条</span></div>
    ${items.length ? items.slice(0, limit).map(h => `<button class="soc-hot-row" type="button" onclick="_socWbQ='${esc(h.t.slice(0,5)).replace(/'/g,'')}';_socWbTab='feed';renderWBApp()"><span class="soc-rk ${h.r<=3?'r'+h.r:''}">${h.r}</span><div style="flex:1;min-width:0"><div style="font-size:12.5px;font-weight:${h.r<=3?700:500};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(h.t)}</div><div class="soc-hot-bar"><i style="width:${h.v||45}%"></i></div></div><span style="font-family:var(--mono);font-size:9.5px;color:var(--mu)">${esc(h.h||'')}</span>${h.tag?`<span class="soc-htag ${esc(h.c||'hot')}">${esc(h.tag)}</span>`:''}</button>`).join('') : '<div style="padding:12px;text-align:center;color:var(--mu);font-size:11.5px">无匹配热搜</div>'}
  </div>`;

  const body = _socWbTab === 'hot' ? hotCardHtml(hots, 15) : `
    ${hotCardHtml(hots, q ? 6 : 3)}
    ${posts.map(p => {
      const cmts = Array.isArray(p.cmts)?p.cmts:[], isOpen = !!_socWbOpenCmts[p.id];
      return `<div class="pbox" style="padding:12px;display:flex;flex-direction:column;gap:7px"><div class="row spb"><div class="row" style="gap:7px"><span style="width:28px;height:28px;border-radius:50%;background:var(--gold-soft);border:1.6px solid var(--line);display:inline-flex;align-items:center;justify-content:center;font-size:11px;font-weight:800">${esc((p.u||'我').slice(0,1))}</span><div><b style="font-size:13px">${esc(p.u)}</b>${p.v?` <span style="font-size:9px;color:#d6621c;background:#fff0e2;padding:0 4px;border-radius:4px">${esc(p.v)}</span>`:''}<div style="font-size:9.5px;color:var(--mu)">${esc(p.tm)}</div></div></div><button style="font-size:10px;color:var(--acc-dk);font-weight:700" type="button" onclick="socShareToWX('微博','web','${esc(p.u).replace(/'/g,'')}的微博','${esc((p.txt||'').slice(0,50)).replace(/'/g,'')}')">发给TA</button></div><div style="font-size:13px;line-height:1.58">${esc(p.txt).replace(/(#[^#\s]+#)/g,'<span style="color:#4a7eb5">$1</span>')}</div><div class="row" style="justify-content:space-around;padding-top:6px;border-top:1px dashed var(--sh);font-size:11.5px;color:var(--mu)"><button type="button" onclick="pRp('${p.id}')">转发 ${p.rp||0}</button><button type="button" onclick="_socWbOpenCmts['${p.id}']=!_socWbOpenCmts['${p.id}'];renderWBApp()">评论 ${cmts.length}</button><button type="button" style="color:${p.on?'var(--wb)':'var(--mu)'};font-weight:700" onclick="toggleWbLike('${p.id}')">${p.on?'已赞':'赞'} ${p.likes||0}</button></div>${isOpen?`<div class="soc-cmt-box">${cmts.length?cmts.map(c=>`<div><b style="color:#4a7eb5">${esc(c.w)}：</b>${esc(c.t)}</div>`).join(''):'<div style="color:var(--mu)">暂无评论</div>'}<div class="row" style="gap:5px;margin-top:3px"><input class="inp" id="wbc_${p.id}" placeholder="写评论…" style="padding:4px 8px;font-size:11px"/><button class="pill acc" style="background:var(--wb);padding:3px 9px;font-size:10px" type="button" onclick="socAddWbCmt('${p.id}')">发</button></div></div>`:''}</div>`;
    }).join('')}`;

  v.innerHTML = `<div class="hdr"><button class="bk hdr-l" type="button" onclick="openApp('home')">‹ 桌面</button><span class="hdr-c">微博</span><div class="hdr-r" style="gap:4px"><button class="bk" type="button" onclick="socWbAiRefresh()">刷一屏</button><button class="bk" style="background:var(--wb);color:#fff" type="button" onclick="openNewWeibo()">+ 发</button></div></div><div style="padding:6px 12px;background:var(--bar);border-bottom:1.5px solid var(--sh)"><div class="seg"><button type="button" class="${_socWbTab==='feed'?'on':''}" onclick="_socWbTab='feed';renderWBApp()">动态</button><button type="button" class="${_socWbTab==='hot'?'on':''}" onclick="_socWbTab='hot';renderWBApp()">热搜</button></div></div><div class="scroll"><div class="soc-srch"><span class="soc-srch-ic">⌕</span><input class="inp" id="socWbSrch" value="${esc(_socWbQ)}" placeholder="搜热搜 / 微博 / 博主…" oninput="_socWbQ=this.value;renderWBApp()" /><button class="soc-srch-x ${_socWbQ?'on':''}" type="button" onclick="_socWbQ='';renderWBApp()">×</button></div><div class="soc-chips">${['全部','热议','生活'].map(c=>`<button type="button" class="soc-chip ${_socWbCat===c?'on':''}" onclick="_socWbCat='${c}';renderWBApp()">${c}</button>`).join('')}</div>${body}</div>`;
  const inp = $('socWbSrch'); if (inp && _socWbQ) { inp.focus(); inp.setSelectionRange(_socWbQ.length, _socWbQ.length); }
};
window.pRp = function(id) { const q = S.wbPosts.find(x=>x.id===id); if (!q) return; q.rp=(q.rp||0)+1; S.wbPosts.unshift({ id:uid('wp'), cat:q.cat||'生活', u:S.profile.name||'我', v:'', tm:'刚刚', txt:`转发 @${q.u}：${q.txt}`, likes:0, on:false, rp:0, cmts:[] }); saveState(); sfx('tap'); renderWBApp(); toast('已转发'); };
function socAddWbCmt(id) { const t = $('wbc_'+id)?.value.trim(); if (!t) return; const q = S.wbPosts.find(x=>x.id===id); if (!q) return; if (!Array.isArray(q.cmts)) q.cmts = []; q.cmts.push({ w:S.profile.name||'我', t }); saveState(); sfx('tap'); renderWBApp(); }
async function socWbAiRefresh() {
  if (!S.api.base||!S.api.key||!S.api.model) return toast('请先配置 API'); toast('刷新中…');
  try {
    const raw = await callLLM([{ role:'system', content:'你是微博编辑。只返回纯 JSON 对象：{"hot":["热搜1","热搜2","热搜3"],"posts":[{"u":"昵称","cat":"热议/生活","txt":"带#话题#的自然微博短文","cmt":"一条热评"}]}' }, { role:'user', content:`现在是 ${todayStr()} ${hmNow()}，生成 3 条轻松热搜和 2 条动态。` }], { timeoutMs:40000 });
    const data = socExtractJson(raw);
    if (Array.isArray(data.hot)) {
      data.hot.slice(0,3).forEach((t,i)=>S.wbHot.unshift({ r:1, cat:i===0?'热议':'生活', t:String(t), v:98-i*10, h:`${220-i*38}万`, tag:i===0?'爆':'新', c:i===0?'boom':'new' }));
      S.wbHot = S.wbHot.slice(0,10).map((h,i)=>({ ...h, r:i+1 }));
    }
    if (Array.isArray(data.posts)) {
      data.posts.slice(0,3).forEach(p=>S.wbPosts.unshift({ id:uid('wp'), cat:String(p.cat||'生活'), u:String(p.u||'晚风路人'), v:'', tm:'刚刚', txt:String(p.txt||''), likes:Math.floor(15+Math.random()*220), on:false, rp:Math.floor(Math.random()*30), cmts:p.cmt?[{w:'路人',t:String(p.cmt)}]:[] }));
    }
    saveState(); sfx('win'); renderWBApp(); toast('已刷新');
  } catch (e) { toast('失败：'+e.message.slice(0,22)); }
}

/* =========================================================
   5. 布纹立体日记本（默认 1 本 + 轻快翻盖 + 1:1 信纸 +4.5px 压线）
   ========================================================= */
let _socDiaryView = 'shelf'; // 'shelf' | 'book' | 'read'
let _socDiaryOpenId = null;

function socEnsureDiary() {
  if (!Array.isArray(S.diaryBooks) || !S.diaryBooks.length) {
    S.diaryBooks = [{ id:'db_default', name:'我的日记', en:'VOL.01 · DAILY', bg:SOC_BOOK_THEMES[0].bg, rib:SOC_BOOK_THEMES[0].rib }];
  }
  S.diaryBooks.forEach((b, i) => {
    const th = SOC_BOOK_THEMES[i % SOC_BOOK_THEMES.length];
    if (!b.en) b.en = `VOL.${String(i+1).padStart(2,'0')} · NOTE`;
    if (!b.bg) b.bg = th.bg;
    if (!b.rib) b.rib = th.rib;
  });
  if (!S.curDiaryBook || !S.diaryBooks.some(b => b.id === S.curDiaryBook)) S.curDiaryBook = S.diaryBooks[0].id;
  if (!Array.isArray(S.diary)) S.diary = [];
  S.diary.forEach(d => {
    if (!d.bookId || !S.diaryBooks.some(b => b.id === d.bookId)) d.bookId = S.diaryBooks[0].id;
  });
}

function socEnsureFlipOv() {
  let ov = $('socFlipOv');
  if (ov) return ov;
  ov = document.createElement('div');
  ov.id = 'socFlipOv';
  ov.className = 'soc-flip-ov';
  ov.innerHTML = `<div class="soc-flip-box"><div class="soc-flip-pg"><small id="socFlipEn" style="font-family:var(--mono);font-size:9px;color:var(--mu)"></small><b id="socFlipTit" style="font-size:17px;color:var(--line)"></b><small style="opacity:.45;font-family:var(--mono);font-size:8.5px">WARM LAMP</small></div><div class="soc-flip-cov" id="socFlipCov"><div class="soc-bk-lbl"><small id="socFlipCEn"></small><b id="socFlipCTit"></b></div></div></div>`;
  document.body.appendChild(ov);
  return ov;
}

function socOpenBookAnim(bookId) {
  socEnsureDiary();
  const bk = S.diaryBooks.find(b => b.id === bookId); if (!bk) return;
  const ov = socEnsureFlipOv();
  $('socFlipEn').textContent = bk.en;
  $('socFlipTit').textContent = bk.name;
  $('socFlipCEn').textContent = bk.en;
  $('socFlipCTit').textContent = bk.name;
  const cov = $('socFlipCov');
  cov.style.background = bk.bg;
  cov.style.animation = 'none';
  cov.offsetHeight;
  cov.style.animation = '';
  ov.classList.add('on');
  sfx('flip');
  setTimeout(() => {
    S.curDiaryBook = bookId;
    _socDiaryView = 'book';
    _socDiaryOpenId = null;
    saveState();
    renderDiary();
    ov.classList.remove('on');
  }, 340);
}

function socNewDiaryBook() {
  socEnsureDiary();
  openModal(`<div class="row spb"><b>新建日记本</b><button class="pill" type="button" onclick="closeModal()">关</button></div><input class="inp" id="dbNewName" placeholder="本子名称" /><div class="row" style="flex-wrap:wrap;gap:6px" id="dbColRow">${SOC_BOOK_THEMES.map((th,i)=>`<button type="button" data-i="${i}" style="width:28px;height:28px;border-radius:8px;background:${th.bg};border:2px solid ${i===1?'var(--line)':'var(--sh)'}"></button>`).join('')}</div><button class="pill acc" type="button" id="dbNewGo">创建</button>`);
  let pickIdx = S.diaryBooks.length % SOC_BOOK_THEMES.length;
  const syncPick = () => $('dbColRow').querySelectorAll('button').forEach((b,i)=>{ b.style.borderColor = i===pickIdx?'var(--line)':'var(--sh)'; });
  syncPick();
  $('dbColRow').querySelectorAll('button').forEach(b => { b.onclick = () => { pickIdx = +b.dataset.i; syncPick(); }; });
  $('dbNewGo').onclick = () => {
    const name = $('dbNewName').value.trim(); if (!name) return toast('请填本子名称');
    const th = SOC_BOOK_THEMES[pickIdx % SOC_BOOK_THEMES.length];
    const nb = { id:uid('db'), name, en:`VOL.${String(S.diaryBooks.length+1).padStart(2,'0')} · NOTE`, bg:th.bg, rib:th.rib };
    S.diaryBooks.push(nb); S.curDiaryBook = nb.id; _socDiaryView = 'shelf'; _socDiaryOpenId = null;
    saveState(); closeModal(); renderDiary(); toast(`已新建《${name}》`);
  };
}

function socManageDiaryBook() {
  socEnsureDiary();
  const bk = S.diaryBooks.find(b => b.id === S.curDiaryBook); if (!bk) return;
  openSheet(`<div class="row spb"><b>${esc(bk.name)}</b><button class="pill" type="button" onclick="closeSheet()">关</button></div><button class="pill soft" type="button" id="dbRenBtn">重命名</button>${S.diaryBooks.length>1?`<button class="pill dg" type="button" id="dbDelBtn">删除此本</button>`:''}`);
  $('dbRenBtn').onclick = () => {
    closeSheet();
    openModal(`<div class="row spb"><b>重命名日记本</b><button class="pill" type="button" onclick="closeModal()">关</button></div><input class="inp" id="dbRenInp" value="${esc(bk.name)}" /><button class="pill acc" type="button" id="dbRenGo">保存</button>`);
    $('dbRenGo').onclick = () => { const n = $('dbRenInp').value.trim(); if (!n) return; bk.name = n; saveState(); closeModal(); renderDiary(); };
  };
  if ($('dbDelBtn')) $('dbDelBtn').onclick = () => {
    if (!confirm(`删除《${bk.name}》及里面全部日记？`)) return;
    S.diary = S.diary.filter(d => d.bookId !== bk.id);
    S.diaryBooks = S.diaryBooks.filter(b => b.id !== bk.id);
    S.curDiaryBook = S.diaryBooks[0].id;
    _socDiaryView = 'shelf'; _socDiaryOpenId = null;
    saveState(); closeSheet(); renderDiary();
  };
}

function socEditDiary(id) {
  const d = S.diary.find(x => x.id === id); if (!d) return;
  openModal(`<div class="row spb"><b>编辑日记</b><button class="pill" type="button" onclick="closeModal()">关</button></div><input class="inp" id="dyEdT" value="${esc(d.title)}" placeholder="标题" /><div class="row spb"><select class="inp" id="dyEdBk" style="flex:1">${S.diaryBooks.map(b=>`<option value="${b.id}" ${b.id===d.bookId?'selected':''}>${esc(b.name)}</option>`).join('')}</select><select class="inp" id="dyEdMood" style="width:76px">${['暖','晴','甜','雾','静','累'].map(m=>`<option value="${m}" ${(d.mood||'暖')===m?'selected':''}>${m}</option>`).join('')}</select></div><textarea class="ta" id="dyEdB" style="min-height:130px">${esc(d.body)}</textarea><button class="pill acc" type="button" id="dyEdGo">保存</button>`);
  $('dyEdGo').onclick = () => {
    d.title = $('dyEdT').value.trim() || '无题';
    d.bookId = $('dyEdBk').value;
    d.mood = $('dyEdMood').value;
    d.body = $('dyEdB').value;
    S.curDiaryBook = d.bookId;
    saveState(); closeModal(); renderDiary();
  };
}

window.openNewDiary = function() {
  socEnsureDiary();
  openModal(`<div class="row spb"><b>写日记</b><button class="pill" type="button" onclick="closeModal()">关</button></div><input class="inp" id="dyT" placeholder="标题" /><div class="row spb"><select class="inp" id="dyBk" style="flex:1">${S.diaryBooks.map(b=>`<option value="${b.id}" ${b.id===S.curDiaryBook?'selected':''}>${esc(b.name)}</option>`).join('')}</select><select class="inp" id="dyMood" style="width:76px">${['暖','晴','甜','雾','静','累'].map(m=>`<option value="${m}">${m}</option>`).join('')}</select></div><textarea class="ta" id="dyB" style="min-height:130px" placeholder="写点什么…"></textarea><button class="pill acc" type="button" id="dyGo">保存</button>`);
  $('dyGo').onclick = () => {
    const body = $('dyB').value.trim(); if (!body) return;
    const bookId = $('dyBk').value || S.curDiaryBook;
    const item = { id:uid('dy'), bookId, date:todayStr(), mood:$('dyMood').value, title:$('dyT').value.trim()||'今日碎记', body, note:'' };
    S.diary.unshift(item);
    S.curDiaryBook = bookId;
    _socDiaryView = 'book';
    saveState(); closeModal(); renderDiary();
  };
};

window.delDiary = function(id) {
  if (!confirm('删除这篇日记？')) return;
  S.diary = S.diary.filter(x => x.id !== id);
  if (_socDiaryOpenId === id) { _socDiaryOpenId = null; _socDiaryView = 'book'; }
  saveState(); renderDiary();
};

window.renderDiary = function() {
  socEnsureDiary();
  const v = $('v-diary'); if (!v) return;

  if (_socDiaryView === 'read' && _socDiaryOpenId) {
    const item = S.diary.find(x => x.id === _socDiaryOpenId);
    if (!item) { _socDiaryView = 'book'; return renderDiary(); }
    const bk = S.diaryBooks.find(b => b.id === item.bookId) || S.diaryBooks[0];
    const lines = String(item.body || '').split('\n');
    v.innerHTML = `
      <div class="hdr">
        <button class="bk hdr-l" type="button" onclick="_socDiaryView='book';_socDiaryOpenId=null;renderDiary()">‹ 目录</button>
        <span class="hdr-c">${esc(bk.name)}</span>
        <button class="bk hdr-r" type="button" onclick="socEditDiary('${item.id}')">编辑</button>
      </div>
      <div class="scroll">
        <div class="row spb">
          <span class="soc-stamp">${esc(item.date)}</span>
          <span class="pill gold" style="padding:2px 9px;font-size:10.5px">${esc(item.mood||'暖')}</span>
        </div>
        <div class="soc-nb-paper soc-pg-in">
          <div class="soc-nb-head" style="background:${bk.bg}">
            <b style="font-size:16px;font-weight:800">${esc(item.title)}</b>
            <span style="font-family:var(--mono);font-size:9px;opacity:.7">${esc(bk.name)}</span>
          </div>
          <div class="soc-nb-wrap">
            <div class="soc-nb-ruled">
              ${lines.map(ln => ln.trim()==='' ? '<p class="soc-nb-p blank">&nbsp;</p>' : `<p class="soc-nb-p">${esc(ln)}</p>`).join('')}
            </div>
          </div>
          ${item.note ? `<div class="soc-nb-note">便利贴：${esc(item.note)}</div>` : ''}
          <div class="row spb" style="padding:10px 16px;border-top:1.4px dashed var(--pill)">
            <button class="pill soft" style="padding:3px 10px;font-size:11px" type="button" onclick="addDiaryNote('${item.id}')">便利贴</button>
            <button class="pill dg" style="padding:3px 10px;font-size:11px" type="button" onclick="delDiary('${item.id}')">删除</button>
          </div>
        </div>
      </div>`;
    return;
  }

  if (_socDiaryView === 'book') {
    const bk = S.diaryBooks.find(b => b.id === S.curDiaryBook) || S.diaryBooks[0];
    const list = S.diary.filter(d => d.bookId === bk.id);
    v.innerHTML = `
      <div class="hdr">
        <button class="bk hdr-l" type="button" onclick="_socDiaryView='shelf';_socDiaryOpenId=null;renderDiary()">‹ 书架</button>
        <span class="hdr-c">${esc(bk.name)}</span>
        <div class="hdr-r" style="gap:4px">
          <button class="bk" type="button" onclick="socManageDiaryBook()">···</button>
          <button class="bk" style="background:var(--acc);color:#fff" type="button" onclick="openNewDiary()">+ 写</button>
        </div>
      </div>
      <div class="scroll">
        <div class="soc-nb-paper soc-pg-in">
          <div class="soc-nb-head" style="background:${bk.bg}">
            <b style="font-size:15.5px;font-weight:800">${esc(bk.name)}</b>
            <span class="soc-stamp">${list.length} 篇</span>
          </div>
          ${list.length ? list.map(d => `
            <button class="soc-nb-line" type="button" onclick="_socDiaryOpenId='${d.id}';_socDiaryView='read';renderDiary()">
              <div class="row" style="min-width:0;gap:6px">
                <b style="font-size:13.5px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(d.title)}</b>
                ${d.note ? '<span class="soc-nb-dot">注</span>' : ''}
              </div>
              <span style="font-family:var(--mono);font-size:10px;color:var(--mu);flex-shrink:0">${esc(d.date)} ›</span>
            </button>`).join('') : '<div style="padding:28px;text-align:center;color:var(--mu);font-size:12px">空空如也</div>'}
        </div>
      </div>`;
    return;
  }

  /* Default: Woven Cloth Bookshelf */
  v.innerHTML = `
    <div class="hdr">
      <button class="bk hdr-l" type="button" onclick="openApp('home')">‹ 桌面</button>
      <span class="hdr-c">日记本</span>
      <button class="bk hdr-r" type="button" onclick="openNewDiary()">+ 写</button>
    </div>
    <div class="scroll">
      <div class="soc-shelf">
        ${S.diaryBooks.map(bk => {
          const cnt = S.diary.filter(d => d.bookId === bk.id).length;
          return `<button class="soc-book" style="background:${bk.bg}" type="button" onclick="socOpenBookAnim('${bk.id}')">
            <span class="soc-bk-st"></span>
            <span class="soc-bk-c t"></span><span class="soc-bk-c b"></span>
            <span class="soc-bk-rib" style="background:${bk.rib}"></span>
            <div class="soc-bk-lbl"><small>${esc(bk.en)}</small><b>${esc(bk.name)}</b></div>
            <span class="soc-bk-meta">${cnt} 篇</span>
          </button>`;
        }).join('')}
        <button class="soc-bk-add" type="button" onclick="socNewDiaryBook()">+ 新日记本</button>
      </div>
    </div>`;
};

/* Gentle real-time order tracker (checks once per minute, zero fake fast-forward) */
if (!window._socOrdTimer) {
  window._socOrdTimer = setInterval(() => {
    if (S.orders && S.orders.length) socSyncOrderNotifs();
  }, 60000);
}
