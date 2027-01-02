/* =========================================================
   小白机 2.0 · social.js (v2 · Fixed _tbSpec collision + Diary notebooks)
   ========================================================= */
'use strict';

(function injectSocialStyles() {
  if ($('socialCss')) return;
  const st = document.createElement('style');
  st.id = 'socialCss';
  st.textContent = `
    .soc-chips{display:flex;gap:6px;overflow-x:auto;padding:2px 1px}
    .soc-chip{flex-shrink:0;padding:4px 11px;border-radius:99px;font-size:11px;font-weight:700;background:var(--paper);border:1.8px solid var(--sh);color:var(--mu)}
    .soc-chip.on{background:var(--acc);color:#fff;border-color:var(--line)}
    .soc-tb-cov{height:112px;display:flex;align-items:center;justify-content:center;position:relative;overflow:hidden}
    .soc-tb-cov svg{width:68px;height:68px;filter:drop-shadow(0 4px 8px rgba(79,58,74,.18))}
    .soc-rev{padding:8px 10px;border-radius:10px;background:var(--bar);border:1.4px solid var(--pill);font-size:11.5px;line-height:1.5}
    .soc-ord-steps{display:flex;justify-content:space-between;position:relative;margin:8px 0 4px;padding:0 2px}
    .soc-ord-steps::before{content:"";position:absolute;left:14px;right:14px;top:6px;height:2px;background:var(--pill)}
    .soc-step{position:relative;z-index:2;display:flex;flex-direction:column;align-items:center;gap:3px;font-size:9px;color:var(--mu);font-weight:700}
    .soc-step i{width:13px;height:13px;border-radius:50%;background:var(--pill);border:1.8px solid var(--line);display:block}
    .soc-step.on{color:var(--acc-dk)}.soc-step.on i{background:var(--acc)}
    .soc-mt-cov{width:66px;height:66px;border-radius:12px;border:2px solid var(--line);display:flex;align-items:center;justify-content:center;flex-shrink:0;overflow:hidden}
    .soc-mt-cov svg{width:42px;height:42px}
    .soc-hot-row{display:flex;align-items:center;gap:8px;padding:6px 0;border-bottom:1px dashed var(--pill);font-size:12px;cursor:pointer}
    .soc-hot-row:last-child{border-bottom:none}
    .soc-hot-num{width:18px;text-align:center;font-family:var(--mono);font-weight:800;font-size:11.5px;color:var(--mu)}
    .soc-hot-num.top{color:#e6552e}
    .soc-hot-tag{padding:1px 5px;border-radius:4px;font-size:9px;font-weight:800;color:#fff;flex-shrink:0}
    .soc-hot-tag.hot{background:#e85d3a}.soc-hot-tag.new{background:#4f9fd6}.soc-hot-tag.boom{background:#c93d5a}
    .soc-cmt-box{background:var(--bar);border-radius:10px;padding:8px 10px;display:flex;flex-direction:column;gap:5px;font-size:11.5px;line-height:1.5}
    .dy-row{width:100%;padding:13px 14px;display:flex;align-items:center;justify-content:space-between;gap:10px;text-align:left;cursor:pointer}
    .dy-row:active{background:var(--bar)}
    .dy-dot{font-size:9px;padding:1px 5px;border-radius:4px;background:var(--gold-soft);color:#9c6e1c;font-weight:700;flex-shrink:0}
    .dy-read{padding:16px 15px;display:flex;flex-direction:column;gap:12px}
    .dy-read-body{font-size:14px;line-height:1.85;white-space:pre-wrap;min-height:120px}
  `;
  document.head.appendChild(st);
})();

function socArtSvg(art) {
  const m = {
    plush:  '<circle cx="24" cy="36" r="14" fill="#fff7f0" stroke="#4f3a4a" stroke-width="2.2"/><circle cx="40" cy="36" r="14" fill="#fff7f0" stroke="#4f3a4a" stroke-width="2.2"/><ellipse cx="32" cy="34" rx="16" ry="15" fill="#fffaf5" stroke="#4f3a4a" stroke-width="2.2"/><ellipse cx="14" cy="32" rx="6" ry="12" transform="rotate(-14 14 32)" fill="#e8c8b0" stroke="#4f3a4a" stroke-width="2"/><ellipse cx="50" cy="32" rx="6" ry="12" transform="rotate(14 50 32)" fill="#e8c8b0" stroke="#4f3a4a" stroke-width="2"/><circle cx="26" cy="33" r="2.2" fill="#4f3a4a"/><circle cx="38" cy="33" r="2.2" fill="#4f3a4a"/><ellipse cx="32" cy="39" rx="2.6" ry="1.8" fill="#4f3a4a"/><circle cx="22" cy="38" r="3" fill="#f7b2c6" opacity=".75"/><circle cx="42" cy="38" r="3" fill="#f7b2c6" opacity=".75"/>',
    candle: '<rect x="18" y="24" width="28" height="28" rx="6" fill="#fffdf8" stroke="#4f3a4a" stroke-width="2.2"/><rect x="18" y="34" width="28" height="10" fill="#dbe6f4" opacity=".8"/><path d="M32 23v-4" stroke="#4f3a4a" stroke-width="2"/><path d="M32 9c4 5 5 8 0 11-5-3-4-6 0-11z" fill="#ffd16b" stroke="#4f3a4a" stroke-width="1.8"/>',
    book:   '<rect x="16" y="12" width="32" height="40" rx="5" fill="#fffaf2" stroke="#4f3a4a" stroke-width="2.2"/><rect x="16" y="12" width="8" height="40" rx="3" fill="#c7d8cb" stroke="#4f3a4a" stroke-width="2.2"/><path d="M29 24h13M29 31h13M29 38h9" stroke="#8a9f8e" stroke-width="2" stroke-linecap="round"/><circle cx="40" cy="44" r="3.5" fill="#f29cb8"/>',
    mug:    '<path d="M16 20h26v24a8 8 0 0 1-8 8H24a8 8 0 0 1-8-8z" fill="#e8f2fa" stroke="#4f3a4a" stroke-width="2.2"/><path d="M42 25h5a5 5 0 0 1 0 10h-5" fill="none" stroke="#4f3a4a" stroke-width="2.2"/><path d="M24 14c0-2 2-2 2-4M32 14c0-2 2-2 2-4" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>',
    cam:    '<rect x="10" y="20" width="44" height="30" rx="7" fill="#fffdf8" stroke="#4f3a4a" stroke-width="2.2"/><rect x="10" y="27" width="44" height="8" fill="#f5cbd8"/><circle cx="32" cy="35" r="9.5" fill="#6f7c94" stroke="#4f3a4a" stroke-width="2.2"/><circle cx="32" cy="35" r="4.5" fill="#b7d2eb"/><circle cx="46" cy="24" r="2.2" fill="#ffd16b"/>',
    hp:     '<path d="M15 36v-6a17 17 0 0 1 34 0v6" fill="none" stroke="#4f3a4a" stroke-width="3" stroke-linecap="round"/><rect x="11" y="32" width="9" height="17" rx="4.5" fill="#f4b8cc" stroke="#4f3a4a" stroke-width="2"/><rect x="44" y="32" width="9" height="17" rx="4.5" fill="#f4b8cc" stroke="#4f3a4a" stroke-width="2"/>',
    scarf:  '<path d="M16 18h32a6 6 0 0 1 0 12H16a6 6 0 0 1 0-12z" fill="#f8d8e2" stroke="#4f3a4a" stroke-width="2.2"/><rect x="34" y="28" width="12" height="24" rx="3" fill="#f2b8cb" stroke="#4f3a4a" stroke-width="2.2"/><path d="M36 52v4M40 52v4M44 52v4" stroke="#4f3a4a" stroke-width="1.8" stroke-linecap="round"/>',
    lamp:   '<path d="M22 28h20l-4-14H26z" fill="#ffe6a8" stroke="#4f3a4a" stroke-width="2.2" stroke-linejoin="round"/><path d="M32 28v18M23 48h18" stroke="#4f3a4a" stroke-width="2.6" stroke-linecap="round"/>',
    tea:    '<path d="M20 22h24l-3 28H23z" fill="#fde5ed" stroke="#4f3a4a" stroke-width="2.2"/><rect x="18" y="18" width="28" height="5" rx="2.5" fill="#fffdf8" stroke="#4f3a4a" stroke-width="2"/><path d="M35 18l4-9" stroke="#e06d92" stroke-width="3" stroke-linecap="round"/><circle cx="27" cy="43" r="2.2" fill="#6b4a56"/><circle cx="34" cy="44" r="2.2" fill="#6b4a56"/><circle cx="37" cy="39" r="2.2" fill="#6b4a56"/>',
    cake:   '<rect x="14" y="28" width="36" height="20" rx="5" fill="#fff4e6" stroke="#4f3a4a" stroke-width="2.2"/><path d="M14 36q9 5 18 0t18 0" fill="none" stroke="#f08aa9" stroke-width="3"/><circle cx="32" cy="23" r="5" fill="#e8587a" stroke="#4f3a4a" stroke-width="2"/><path d="M32 18c1-4 4-5 6-5" fill="none" stroke="#5ab48b" stroke-width="2" stroke-linecap="round"/>',
    hot:    '<path d="M14 30h36a14 14 0 0 1-14 16h-8a14 14 0 0 1-14-16z" fill="#f7c89a" stroke="#4f3a4a" stroke-width="2.2"/><path d="M12 30h40" stroke="#4f3a4a" stroke-width="2.4" stroke-linecap="round"/><path d="M24 22c0-3 2-3 2-6M32 21c0-3 2-3 2-6M40 22c0-3 2-3 2-6" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>',
    bowl:   '<path d="M13 30h38c-1 12-9 18-19 18S14 42 13 30z" fill="#fffdf8" stroke="#4f3a4a" stroke-width="2.2"/><path d="M22 25c2-4 6-4 8 0s6 4 8 0" fill="none" stroke="#e8a45c" stroke-width="2.5" stroke-linecap="round"/><path d="M38 14l10 12" stroke="#9e6d52" stroke-width="2.6" stroke-linecap="round"/>',
    burger: '<path d="M15 28c0-9 8-13 17-13s17 4 17 13z" fill="#f0b672" stroke="#4f3a4a" stroke-width="2.2"/><path d="M14 33q9 3 18 0t18 0" stroke="#66bb8a" stroke-width="3.2" fill="none" stroke-linecap="round"/><rect x="15" y="36" width="34" height="5" rx="2.5" fill="#8d5544" stroke="#4f3a4a" stroke-width="1.8"/><rect x="15" y="42" width="34" height="6" rx="3" fill="#f0b672" stroke="#4f3a4a" stroke-width="2"/>',
    sunset: '<circle cx="32" cy="36" r="11" fill="#fff2b8" stroke="#fff" stroke-width="3" opacity=".95"/><path d="M8 42h48v10H8z" fill="#706290" opacity=".6"/><path d="M12 46h40" stroke="#ffe4b0" stroke-width="2" stroke-dasharray="6 4"/>',
    music:  '<circle cx="32" cy="32" r="18" fill="#2d2638" stroke="#fff" stroke-width="2"/><circle cx="32" cy="32" r="6" fill="#f29ab6" stroke="#fff" stroke-width="1.8"/><path d="M32 14a18 18 0 0 1 16 10" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="2.5"/>',
    drink:  '<path d="M22 18h20l-2 30H24z" fill="rgba(255,255,255,.78)" stroke="#4f3a4a" stroke-width="2.2"/><path d="M23 30h18l-1.5 17h-15z" fill="#f29cb8" opacity=".88"/><circle cx="29" cy="24" r="3" fill="#fff" opacity=".8"/><path d="M36 18l5-8" stroke="#6ca0c9" stroke-width="3" stroke-linecap="round"/>',
    flower: '<circle cx="32" cy="22" r="6" fill="#f5a4be"/><circle cx="24" cy="28" r="6" fill="#f5a4be"/><circle cx="40" cy="28" r="6" fill="#f5a4be"/><circle cx="27" cy="36" r="6" fill="#f5a4be"/><circle cx="37" cy="36" r="6" fill="#f5a4be"/><circle cx="32" cy="29" r="5" fill="#fff2a8" stroke="#4f3a4a" stroke-width="1.6"/><path d="M32 39v14" stroke="#5ab48b" stroke-width="3" stroke-linecap="round"/>'
  };
  return `<svg viewBox="0 0 64 64" fill="none">${m[art] || m.plush}</svg>`;
}

const SOC_DEFAULT_TB = [
  { id:'tb1', cat:'毛绒小物', store:'绵绵手造铺', n:'垂耳小奶狗毛绒挂件 · 可挂包钥匙扣', p:48, s:'2340+付款', tg:['包邮','热卖'], bg:'linear-gradient(145deg,#eed3c6,#f8ece2)', art:'plush', specs:['奶白色','浅咖色','附礼袋'], revs:[{u:'梨子',t:'摸起来像云朵一样软，挂书包每天都开心！'},{u:'小满',t:'做工挺细的，耳朵垂垂的好呆萌。'}] },
  { id:'tb2', cat:'居家香氛', store:'晚风研香社', n:'晚风白茶木质调香薰蜡烛 180g', p:62, s:'840+付款', tg:['礼盒','香氛'], bg:'linear-gradient(145deg,#b8cfe6,#d9d0ea)', art:'candle', specs:['白茶雾蓝','蜜桃乌龙','雪松雨夜'], revs:[{u:'阿榆',t:'点燃后房间淡淡茶香，一点不腻。'},{u:'Koi',t:'杯身颜值好高，烧完还能当小花瓶。'}] },
  { id:'tb3', cat:'文创手账', store:'纸间邮局', n:'复古格子精装手账本 · 附送贴纸一卷', p:29, s:'1680+付款', tg:['包邮','手账'], bg:'linear-gradient(145deg,#c9ddcf,#f0eadc)', art:'book', specs:['A6 奶油','A5 藕粉','A5 雾蓝'], revs:[{u:'七七',t:'纸张厚实不透墨，平摊很好写！'}] },
  { id:'tb4', cat:'居家香氛', store:'云釉瓷器', n:'雾蓝磨砂保温马克杯 350ml', p:56, s:'920+付款', tg:['新品'], bg:'linear-gradient(145deg,#aac6e0,#e2edf7)', art:'mug', specs:['雾蓝','樱粉','奶白'], revs:[{u:'糖霜',t:'冰饮放一整晚杯壁也不怎么出汗。'}] },
  { id:'tb5', cat:'数码影音', store:'声雾音造', n:'奶油复古蓝牙小耳机 · 降噪版', p:189, s:'1120+付款', tg:['立减20','包邮'], bg:'linear-gradient(145deg,#f4c7da,#e3d8f2)', art:'hp', specs:['莓果粉','月光白','雾银'], revs:[{u:'粥粥',t:'戴着耳朵不疼，听八音盒很通透。'}] },
  { id:'tb6', cat:'数码影音', store:'咔嚓胶片屋', n:'入门傻瓜胶片相机 · 送一卷胶卷', p:168, s:'540+付款', tg:['礼盒'], bg:'linear-gradient(145deg,#d8e4f0,#f6dbe4)', art:'cam', specs:['奶糖粉','银灰经典'], revs:[{u:'木子',t:'出门扫街很轻便，成片有奶油颗粒感。'}] },
  { id:'tb7', cat:'穿搭饰品', store:'绒绒织物间', n:'软糯马海毛双面围巾 · 加长款', p:79, s:'3100+付款', tg:['热卖','包邮'], bg:'linear-gradient(145deg,#f5d0de,#faecf0)', art:'scarf', specs:['干玫瑰','燕麦奶','浅雾灰'], revs:[{u:'安安',t:'不扎脖子，裹两圈整个人都是暖的。'}] },
  { id:'tb8', cat:'居家香氛', store:'暖灯工坊', n:'床头百褶暖光氛围小台灯', p:94, s:'670+付款', tg:['新品','包邮'], bg:'linear-gradient(145deg,#f8e3b8,#f6e9dc)', art:'lamp', specs:['三档暖光','充电款'], revs:[{u:'小鹿',t:'睡前开最低档刚刚好，不刺眼。'}] },
  { id:'tb9', cat:'毛绒小物', store:'莓果布偶屋', n:'粉蝴蝶结小奶猫抱枕 · 午睡款', p:68, s:'1450+付款', tg:['热卖'], bg:'linear-gradient(145deg,#f5d6e2,#fceef3)', art:'plush', specs:['40cm','60cm 大号'], revs:[{u:'桃桃',t:'抱起来刚刚好，午睡靠着很舒服。'}] },
  { id:'tb10', cat:'文创手账', store:'落墨书房', n:'莫兰迪渐变金属书签礼盒（4枚）', p:35, s:'760+付款', tg:['包邮'], bg:'linear-gradient(145deg,#d2d9ec,#ebd8ea)', art:'book', specs:['青绿长卷','霜糖音符'], revs:[{u:'屿白',t:'质感很好，夹书里每次翻开心情都好。'}] },
  { id:'tb11', cat:'穿搭饰品', store:'月光首饰铺', n:'925银极细月牙锁骨链', p:118, s:'430+付款', tg:['礼盒'], bg:'linear-gradient(145deg,#d9e0f2,#eceaf6)', art:'candle', specs:['40cm','45cm'], revs:[{u:'晚晚',t:'小巧精致，日常搭毛衣刚好。'}] },
  { id:'tb12', cat:'居家香氛', store:'晴日花艺', n:'永生花迷你玻璃罩夜灯摆件', p:128, s:'390+付款', tg:['礼盒','新品'], bg:'linear-gradient(145deg,#f4d8e8,#e2eaf6)', art:'flower', specs:['浅紫雾','香槟白'], revs:[{u:'小葵',t:'放书桌一角像童话里的八音盒。'}] }
];

const SOC_DEFAULT_MT = [
  { id:'mt1', cat:'奶茶冰饮', n:'莓果茶室 · 现切果肉', tm:'约 24 分钟', fee:'配送 ¥0', rate:'4.9', sold:'月售 3240', prom:['满30减8','支持加冰'], bg:'linear-gradient(145deg,#f2b4c8,#fae0e6)', art:'tea',
    items:[{id:'m1',n:'莓果奶盖冰饮（少糖多冰）',p:24,d:'现捣草莓蓝莓'},{id:'m2',n:'手打香水柠檬绿茶',p:18,d:'清爽回甘'},{id:'m3',n:'温热厚乳乌龙',p:20,d:'茶香醇厚'},{id:'m4',n:'杨枝甘露冰沙',p:26,d:'芒果西米'}] },
  { id:'mt2', cat:'甜品烘焙', n:'奶油小铺 · 动物奶油方盒', tm:'约 32 分钟', fee:'配送 ¥2', rate:'4.9', sold:'月售 1890', prom:['首单立减5','当日现做'], bg:'linear-gradient(145deg,#f8cbd2,#fbe8c4)', art:'cake',
    items:[{id:'m5',n:'草莓奶油方盒',p:36,d:'新鲜草莓夹心'},{id:'m6',n:'海盐芝士瑞士卷',p:22,d:'蓬松微咸'},{id:'m7',n:'厚松饼双层套餐',p:32,d:'附枫糖黄油'},{id:'m8',n:'开心果巴斯克切件',p:28,d:'绵密流心'}] },
  { id:'mt3', cat:'暖胃正餐', n:'巷口暖锅 · 关东煮热汤', tm:'约 28 分钟', fee:'配送 ¥0', rate:'4.8', sold:'月售 2150', prom:['夜宵营业','满25减5'], bg:'linear-gradient(145deg,#f2c696,#ebb08a)', art:'hot',
    items:[{id:'m9',n:'暖胃关东煮拼盘',p:28,d:'8串含萝卜鸡蛋'},{id:'m10',n:'芝士鱼丸碗',p:19,d:'爆浆拉丝'},{id:'m11',n:'昆布乌冬面',p:24,d:'加溏心蛋'}] },
  { id:'mt4', cat:'暖胃正餐', n:'阿婆小面馆 · 重庆味道', tm:'约 22 分钟', fee:'配送 ¥1', rate:'4.9', sold:'月售 4520', prom:['热卖榜1'], bg:'linear-gradient(145deg,#f0b6a0,#e89a86)', art:'bowl',
    items:[{id:'m12',n:'豌杂小面（微辣）',p:18,d:'肉末炒得超香'},{id:'m13',n:'抄手鲜肉红油',p:22,d:'皮薄馅足'},{id:'m14',n:'冰粉配醪糟圆子',p:12,d:'解辣神器'}] },
  { id:'mt5', cat:'夜宵炸物', n:'晚星汉堡屋 · 手作牛肉', tm:'约 30 分钟', fee:'配送 ¥0', rate:'4.7', sold:'月售 1430', prom:['满40减10'], bg:'linear-gradient(145deg,#f5d09c,#ecc08a)', art:'burger',
    items:[{id:'m15',n:'双层芝士安格斯堡',p:34,d:'多汁嫩肉'},{id:'m16',n:'蜂蜜芥末脆鸡翅',p:24,d:'外酥里嫩'},{id:'m17',n:'海盐粗薯条',p:14,d:'配番茄酱'}] },
  { id:'mt6', cat:'奶茶冰饮', n:'薄荷汽水站 · 深夜冰饮', tm:'约 18 分钟', fee:'配送 ¥0', rate:'4.8', sold:'月售 980', prom:['极速达'], bg:'linear-gradient(145deg,#a8d0ea,#d8ebf8)', art:'drink',
    items:[{id:'m18',n:'青提气泡美式',p:19,d:'醒神果香'},{id:'m19',n:'海盐荔枝苏打冰',p:17,d:'清甜解渴'}] },
  { id:'mt7', cat:'便利店', n:'暖灯24h便利店 · 闪送', tm:'约 15 分钟', fee:'配送 ¥3', rate:'4.9', sold:'月售 5100', prom:['24h营业'], bg:'linear-gradient(145deg,#b8d8c8,#e2efe6)', art:'mug',
    items:[{id:'m20',n:'盒装冰牛奶 1L',p:15,d:'冷链直达'},{id:'m21',n:'草莓味小熊饼干',p:12,d:'酥脆甜香'},{id:'m22',n:'蒸汽眼罩 5片装',p:22,d:'薰衣草香'}] },
  { id:'mt8', cat:'甜品烘焙', n:'月光法甜 · 可露丽专门店', tm:'约 35 分钟', fee:'配送 ¥2', rate:'4.9', sold:'月售 640', prom:['礼盒装'], bg:'linear-gradient(145deg,#dccae8,#f2e4ee)', art:'cake',
    items:[{id:'m23',n:'焦糖朗姆可露丽×2',p:26,d:'外脆内软'},{id:'m24',n:'伯爵红茶玛德琳×4',p:24,d:'配果酱'}] }
];

const SOC_DEFAULT_XHS = [
  { id:'x1', tag:'日常', t:'傍晚窗边的像素晚霞，真的看不腻', u:'日常记', h:132, lk:128, fav:34, on:false, fOn:false, bg:'linear-gradient(145deg,#8ab0d0,#d6b0c8 55%,#f6d2bc)', art:'sunset', bd:'切到暮色天空，刚好和桌子上的热茶配成一套。偶尔放空发呆五分钟，整天都柔和下来了。', cmts:[{w:'七七',t:'这个晚霞配色好治愈！'},{w:'梨子',t:'求问窗帘也是同色系吗～'}] },
  { id:'x2', tag:'探店', t:'冬日也绝不妥协的莓果奶盖冰饮测评！', u:'冰饮爱好者', h:108, lk:86, fav:19, on:false, fOn:false, bg:'linear-gradient(145deg,#f0a6be,#f7e0b8)', art:'drink', bd:'多冰少糖第一口下去很满足，厚奶盖带一点海盐味，不腻口。', cmts:[{w:'小满',t:'冬天喝冰的才爽哈哈哈'}] },
  { id:'x3', tag:'好物', t:'把书桌收拾成奶油小窝的 3 件小物', u:'手账控', h:120, lk:215, fav:92, on:false, fOn:false, bg:'linear-gradient(145deg,#a9c4b8,#e6e2d4)', art:'lamp', bd:'百褶暖黄台灯 + 平摊格子手账 + 磨砂雾蓝保温杯，坐下来写字更有耐心。', cmts:[{w:'木子',t:'台灯求链接！'}] },
  { id:'x4', tag:'歌单', t:'睡前八音盒歌单｜安静又好眠', u:'晚风电台', h:136, lk:302, fav:156, on:false, fOn:false, bg:'linear-gradient(145deg,#4f5b82,#9296bd)', art:'music', bd:'把灯调暗放一首轻轻的八音盒，窗外风吹过去的时候整晚都很安静。', cmts:[{w:'安安',t:'收藏啦，今晚就听！'}] },
  { id:'x5', tag:'穿搭', t:'软糯浅粉围巾的 4 种慵懒系法', u:'织物日记', h:124, lk:174, fav:63, on:false, fOn:false, bg:'linear-gradient(145deg,#f4c8d6,#f9eaf0)', art:'scarf', bd:'马海毛软软的不扎脖子，随便搭深灰或奶油大衣都温柔显白。', cmts:[] },
  { id:'x6', tag:'探店', t:'巷口藏着一家好吃的厚松饼小店', u:'甜食雷达', h:114, lk:241, fav:88, on:false, fOn:false, bg:'linear-gradient(145deg,#f6d2c0,#fbe9d0)', art:'cake', bd:'现煎三层厚松饼还会微微抖动，淋上草莓酱配鲜奶油很满足。', cmts:[{w:'桃桃',t:'周末去打卡！'}] },
  { id:'x7', tag:'手账', t:'分享本周排版灵感｜低饱和霜糖色系', u:'墨与纸', h:128, lk:159, fav:74, on:false, fOn:false, bg:'linear-gradient(145deg,#cad5ea,#e8dae8)', art:'book', bd:'奶霜白 × 淡铃兰蓝 × 浅紫雾，不张扬又耐看。', cmts:[] },
  { id:'x8', tag:'好物', t:'新入的奶油复古胶片机试拍', u:'胶片拾光', h:122, lk:198, fav:41, on:false, fOn:false, bg:'linear-gradient(145deg,#d8e6f2,#f4dce4)', art:'cam', bd:'阳光好的午后拍了两张街景和花束，自带柔和雾感。', cmts:[{w:'屿白',t:'色偏太舒服了'}] },
  { id:'x9', tag:'日常', t:'剪完短发吹干只需要三分钟！', u:'清爽小记录', h:106, lk:412, fav:12, on:false, fOn:false, bg:'linear-gradient(145deg,#dce6ee,#f2dce6)', art:'flower', bd:'长头发洗起来费胳膊，剪短一点整个人都轻飘飘的。', cmts:[{w:'Koi',t:'确实，省一半时间'}] },
  { id:'x10', tag:'好物', t:'挂包小奶狗毛绒挂件合集', u:'毛绒控', h:118, lk:287, fav:105, on:false, fOn:false, bg:'linear-gradient(145deg,#ebd5c6,#f7ebe0)', art:'plush', bd:'出门包上挂一只软乎乎的小东西，捏一下耳朵很解压。', cmts:[] }
];

const SOC_DEFAULT_WBHOT = [
  { rank:1, tag:'爆', cls:'boom', title:'剪完头发吹干只需要三分钟', heat:'248万' },
  { rank:2, tag:'热', cls:'hot',  title:'冬天喝冰饮到底有多快乐', heat:'196万' },
  { rank:3, tag:'新', cls:'new',  title:'睡前八音盒白噪音推荐', heat:'142万' },
  { rank:4, tag:'',   cls:'',     title:'像素厚松饼屋为什么这么上头', heat:'118万' },
  { rank:5, tag:'热', cls:'hot',  title:'今天你那边降温了吗', heat:'94万' },
  { rank:6, tag:'',   cls:'',     title:'霜糖浅紫雾色系穿搭', heat:'83万' },
  { rank:7, tag:'新', cls:'new',  title:'小猫咪晒太阳的标准睡姿', heat:'71万' },
  { rank:8, tag:'',   cls:'',     title:'周末一个人宅家幸福感清单', heat:'64万' },
  { rank:9, tag:'',   cls:'',     title:'深夜关东煮热汤神仙吃法', heat:'58万' },
  { rank:10,tag:'',   cls:'',     title:'窗边发呆五分钟', heat:'49万' }
];

const SOC_DEFAULT_WB = [
  { id:'wp1', u:'暖灯播报', v:'官方', tm:'8 分钟前', txt:'#日常存档# 晚风轻轻吹过纱帘，桌上的台灯刚亮起来。记得给自己留一点不赶时间的小空隙。', likes:198, on:false, rp:24, cmts:[{w:'小满',t:'今晚打算窝着看部电影'},{w:'梨子',t:'点赞收到～'}] },
  { id:'wp2', u:'天气小报', v:'', tm:'34 分钟前', txt:'傍晚的风带一点凉意，出门记得加件外套，回家喝点喜欢的饮料。', likes:96, on:false, rp:11, cmts:[{w:'晚晚',t:'这就去倒冰饮～'}] },
  { id:'wp3', u:'甜品观察员', v:'博主', tm:'1 小时前', txt:'刚买了一盒草莓奶油方盒和两串关东煮萝卜，咸甜交替真能治愈小疲惫。', likes:143, on:false, rp:19, cmts:[] },
  { id:'wp4', u:'睡前电台', v:'', tm:'2 小时前', txt:'#睡前歌单# 睡不着的时候，把灯调暗循环一首轻轻的八音盒纯音。', likes:264, on:false, rp:52, cmts:[{w:'桃桃',t:'已加入循环'}] },
  { id:'wp5', u:'纸间手账', v:'达人', tm:'3 小时前', txt:'新收了一卷低饱和度的细线胶带和格子本，贴出来像旧绘本的一页。', likes:88, on:false, rp:7, cmts:[] },
  { id:'wp6', u:'一只猫的日常', v:'', tm:'4 小时前', txt:'今天的任务：晒太阳 → 翻个身 → 继续晒太阳。', likes:512, on:false, rp:83, cmts:[{w:'阿榆',t:'羡慕极了'}] },
  { id:'wp7', u:'复古胶片社', v:'', tm:'5 小时前', txt:'午后四点半的光线斜斜落过纱帘，是整天里最温柔的拍照时间。', likes:179, on:false, rp:29, cmts:[] },
  { id:'wp8', u:'深夜书桌', v:'', tm:'昨天', txt:'把屏幕调暗、安静听了一会儿雨声，觉得明天又可以重新开始。', likes:321, on:false, rp:41, cmts:[] }
];

function socEnsureData() {
  if (!Array.isArray(S.tbGoods) || !S.tbGoods.length) S.tbGoods = JSON.parse(JSON.stringify(SOC_DEFAULT_TB));
  if (!Array.isArray(S.mtStores) || !S.mtStores.length) S.mtStores = JSON.parse(JSON.stringify(SOC_DEFAULT_MT));
  if (!Array.isArray(S.cart)) S.cart = [];
  if (!Array.isArray(S.orders)) S.orders = [];
  if (!Array.isArray(S.xhsPosts) || S.xhsPosts.length <= 4) {
    const mine = (S.xhsPosts || []).filter(p => !['x1','x2','x3','x4'].includes(p.id));
    S.xhsPosts = [...mine, ...JSON.parse(JSON.stringify(SOC_DEFAULT_XHS))];
  }
  if (!Array.isArray(S.wbPosts) || S.wbPosts.length <= 2) {
    const mine = (S.wbPosts || []).filter(p => !['wp1','wp2'].includes(p.id));
    S.wbPosts = [...mine, ...JSON.parse(JSON.stringify(SOC_DEFAULT_WB))];
  }
  if (!Array.isArray(S.wbHot) || !S.wbHot.length) S.wbHot = JSON.parse(JSON.stringify(SOC_DEFAULT_WBHOT));
}
socEnsureData();

function socShareToWX(platform, badgeCls, title, body) {
  const r = getActiveRoom(); if (!r) return toast('请先添加角色卡');
  r.msgs.push({
    id: uid('m'), role: 'me', kind: 'sharelink',
    platform, badgeCls, title: title + (body ? ' · ' + body.slice(0, 60) : ''),
    url: '', mediaIds: [], sendImg: false, ts: Date.now()
  });
  saveState(); openApp('wx'); enterRoom(r.id); toast('已分享到聊天');
  if (S.api.base && S.api.key && S.api.model) triggerAIReply(false);
}
function socExtractJson(raw) {
  const s = String(raw || '').replace(/```json/gi, '').replace(/```/g, '').trim();
  const a = s.indexOf('['), b = s.lastIndexOf(']');
  if (a >= 0 && b > a) return JSON.parse(s.slice(a, b + 1));
  const o1 = s.indexOf('{'), o2 = s.lastIndexOf('}');
  if (o1 >= 0 && o2 > o1) return JSON.parse(s.slice(o1, o2 + 1));
  throw new Error('未返回有效 JSON');
}

/* =========================================================
   1. 淘宝（前缀 _soc 隔离，彻底修复与 extras.js _tbSpec 重名报错！）
   ========================================================= */
let _socTbTab = 'browse', _socTbCat = '全部', _socTbQ = '', _socTbSpec = '';
const SOC_TB_FLOW = ['已下单', '商家备货', '已揽收', '运输中', '派送中', '已签收'];

window.renderTB = function() {
  socEnsureData();
  const v = $('v-tb'); if (!v) return;
  const tbCart = S.cart.filter(x => x.app === 'tb');
  const cats = ['全部', '毛绒小物', '居家香氛', '文创手账', '穿搭饰品', '数码影音'];

  let body = '';
  if (_socTbTab === 'browse') {
    const q = _socTbQ.trim().toLowerCase();
    const list = S.tbGoods.filter(g => (_socTbCat === '全部' || g.cat === _socTbCat) && (!q || g.n.toLowerCase().includes(q) || (g.store||'').toLowerCase().includes(q)));
    body = `
      <div class="row">
        <input class="inp" value="${esc(_socTbQ)}" placeholder="搜好物 / 店铺…" oninput="_socTbQ=this.value;renderTB()" />
        <button class="pill gold" type="button" onclick="socTbAiRefresh()">上新</button>
      </div>
      <div class="soc-chips">${cats.map(c => `<button type="button" class="soc-chip ${_socTbCat===c?'on':''}" onclick="_socTbCat='${c}';renderTB()">${c}</button>`).join('')}</div>
      <div class="tb-grid">${list.map(g => `
        <div class="tb-item" onclick="openGoodSheet('${g.id}')">
          <div class="soc-tb-cov" style="background:${g.bg}"><span class="tb-badge">${esc(g.store||'淘宝')}</span>${socArtSvg(g.art)}</div>
          <div class="tb-info">
            <div class="tb-title">${esc(g.n)}</div>
            <div class="tb-bot">
              <div class="tb-tags">${(g.tg||[]).slice(0,2).map(t=>`<span>${esc(t)}</span>`).join('')}</div>
              <div class="tb-price"><b>¥${g.p}</b><small style="font-size:9.5px;color:var(--mu)">${esc(g.s||'')}</small></div>
            </div>
          </div>
        </div>`).join('')}</div>`;
  } else if (_socTbTab === 'cart') {
    const sum = tbCart.reduce((s, it) => s + (Number(it.p)||0) * (it.qty||1), 0);
    body = tbCart.length ? `
      ${tbCart.map((it, i) => `<div class="pbox row" style="padding:10px;gap:9px">
        <div class="soc-mt-cov" style="width:54px;height:54px;background:${it.bg}">${socArtSvg(it.art||'plush')}</div>
        <div style="flex:1;min-width:0">
          <b style="font-size:12px;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(it.n)}</b>
          <small style="color:var(--mu);font-size:10px">${esc(it.spec||'默认')}</small>
          <div class="row spb" style="margin-top:4px">
            <b style="color:#ff4c29;font-family:var(--mono)">¥${(it.p * (it.qty||1)).toFixed(0)}</b>
            <div class="row" style="gap:4px">
              <button class="pill" style="padding:1px 7px;font-size:11px" type="button" onclick="socTbCartQty(${i},-1)">−</button>
              <span style="font-family:var(--mono);font-size:11px;font-weight:700">${it.qty||1}</span>
              <button class="pill" style="padding:1px 7px;font-size:11px" type="button" onclick="socTbCartQty(${i},1)">+</button>
            </div>
          </div>
        </div>
      </div>`).join('')}
      <div class="pbox row spb" style="padding:12px">
        <div><small style="color:var(--mu);font-size:10.5px">共 ${tbCart.reduce((s,x)=>s+(x.qty||1),0)} 件</small><div style="color:#ff4c29;font-family:var(--mono);font-size:19px;font-weight:800">¥${sum.toFixed(2)}</div></div>
        <button class="pill acc" style="background:var(--tb)" type="button" onclick="socTbCheckoutCart()">结算</button>
      </div>` : '<div class="pbox" style="padding:26px;text-align:center;color:var(--mu);font-size:12px">购物车是空的</div>';
  } else {
    const ords = S.orders.filter(o => o.app === 'tb');
    body = ords.length ? ords.map(o => {
      const step = Math.min(SOC_TB_FLOW.length - 1, o.step != null ? o.step : Math.floor((Date.now() - (o.ts||Date.now())) / 180000));
      return `<div class="pbox" style="padding:12px;display:flex;flex-direction:column;gap:6px">
        <div class="row spb"><b style="font-size:12.5px;flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(o.title)}</b><span style="font-family:var(--mono);color:#ff4c29;font-weight:800">¥${Number(o.amt).toFixed(0)}</span></div>
        <div class="soc-ord-steps">${SOC_TB_FLOW.map((lb, i) => `<span class="soc-step ${i<=step?'on':''}"><i></i>${lb.slice(0,2)}</span>`).join('')}</div>
        <div class="row spb" style="font-size:10.5px;color:var(--mu)"><span>${SOC_TB_FLOW[step]}</span>${step<SOC_TB_FLOW.length-1?`<button class="pill soft" style="padding:2px 9px;font-size:10px" type="button" onclick="socTbAdvanceOrder('${o.id}')">推进物流</button>`:'<span style="color:#2f805c;font-weight:700">✓ 已收货</span>'}</div>
      </div>`;
    }).join('') : '<div class="pbox" style="padding:26px;text-align:center;color:var(--mu);font-size:12px">暂无订单</div>';
  }

  v.innerHTML = `
    <div class="hdr"><button class="bk hdr-l" type="button" onclick="openApp('home')">‹ 桌面</button><span class="hdr-c">淘宝</span><span class="hdr-r" style="font-family:var(--mono);font-size:10.5px;color:var(--tb);font-weight:800">${fmtMoney(S.wallet.balance)}</span></div>
    <div style="padding:6px 12px;background:var(--bar);border-bottom:1.5px solid var(--sh)">
      <div class="seg">
        <button type="button" class="${_socTbTab==='browse'?'on':''}" onclick="_socTbTab='browse';renderTB()">逛好物</button>
        <button type="button" class="${_socTbTab==='cart'?'on':''}" onclick="_socTbTab='cart';renderTB()">购物车${tbCart.length?'('+tbCart.reduce((s,x)=>s+(x.qty||1),0)+')':''}</button>
        <button type="button" class="${_socTbTab==='orders'?'on':''}" onclick="_socTbTab='orders';renderTB()">订单</button>
      </div>
    </div>
    <div class="scroll">${body}</div>`;
};

function socTbCartQty(idx, d) {
  const tbItems = S.cart.filter(x => x.app === 'tb');
  const target = tbItems[idx]; if (!target) return;
  target.qty = (target.qty || 1) + d;
  if (target.qty <= 0) S.cart = S.cart.filter(x => x !== target);
  saveState(); renderTB();
}
function socTbCheckoutCart() {
  const tbItems = S.cart.filter(x => x.app === 'tb'); if (!tbItems.length) return;
  const sum = tbItems.reduce((s, it) => s + it.p * (it.qty||1), 0);
  addBill('out', `淘宝合并结算 (${tbItems.length}件)`, sum, '购物');
  tbItems.forEach(it => {
    S.orders.unshift({ id: uid('od'), app: 'tb', title: `${it.n} (${it.spec}) ×${it.qty||1}`, amt: it.p * (it.qty||1), step: 1, status: '商家备货', ts: Date.now() });
    S.bag.unshift({ id: uid('bg'), name: `${it.n} (${it.spec})`, from: '淘宝购入', ts: Date.now() });
  });
  S.cart = S.cart.filter(x => x.app !== 'tb');
  saveState(); sfx('coin'); _socTbTab = 'orders'; renderTB(); toast('下单成功');
}
function socTbAdvanceOrder(id) {
  const o = S.orders.find(x => x.id === id); if (!o) return;
  o.step = Math.min(SOC_TB_FLOW.length - 1, (o.step || 0) + 1);
  o.status = SOC_TB_FLOW[o.step];
  saveState(); sfx('tap'); renderTB(); toast(o.status);
}
window.openGoodSheet = function(id) {
  const g = S.tbGoods.find(x => x.id === id); if (!g) return;
  _socTbSpec = (g.specs && g.specs[0]) || '默认款';
  openSheet(`
    <div class="row" style="gap:11px">
      <div class="soc-mt-cov" style="width:74px;height:74px;background:${g.bg}">${socArtSvg(g.art)}</div>
      <div style="flex:1;min-width:0"><div style="font-size:10px;color:var(--mu);font-weight:700">${esc(g.store||'暖灯小铺')}</div><b style="color:#ff4c29;font-size:21px;font-family:var(--mono)">¥${g.p}</b><div style="font-size:12.5px;font-weight:700;line-height:1.4">${esc(g.n)}</div></div>
    </div>
    <div class="row" style="flex-wrap:wrap;gap:6px" id="socTbSpecRow">${(g.specs||['默认']).map((s,i)=>`<button class="pill ${i===0?'gold':''}" type="button" data-sp="${esc(s)}">${esc(s)}</button>`).join('')}</div>
    ${g.revs?.length ? `<div style="display:flex;flex-direction:column;gap:5px"><small style="font-weight:800;color:var(--mu)">评价 (${g.revs.length})</small>${g.revs.map(rv=>`<div class="soc-rev"><b>${esc(rv.u)}：</b>${esc(rv.t)}</div>`).join('')}</div>` : ''}
    <div class="row spb" style="gap:6px">
      <button class="pill soft" type="button" id="socTbShare">分享</button>
      <button class="pill gold" type="button" id="socTbCart">加购</button>
      <button class="pill" type="button" id="socTbBuy">买下</button>
      <button class="pill acc" type="button" id="socTbPfm">代付</button>
    </div>`);
  $('socTbSpecRow').querySelectorAll('button').forEach(b => {
    b.onclick = () => { _socTbSpec = b.dataset.sp; $('socTbSpecRow').querySelectorAll('button').forEach(x=>x.classList.remove('gold')); b.classList.add('gold'); };
  });
  $('socTbShare').onclick = () => { closeSheet(); socShareToWX('淘宝好物', 'web', `${g.n} ¥${g.p}`, _socTbSpec); };
  $('socTbCart').onclick = () => {
    const ex = S.cart.find(x => x.app === 'tb' && x.id === g.id && x.spec === _socTbSpec);
    if (ex) ex.qty = (ex.qty || 1) + 1; else S.cart.push({ app:'tb', id:g.id, n:g.n, p:g.p, spec:_socTbSpec, bg:g.bg, art:g.art, qty:1 });
    saveState(); closeSheet(); sfx('plop'); renderTB(); toast('已加购');
  };
  $('socTbBuy').onclick = () => {
    addBill('out', `淘宝 · ${g.n}`, g.p, '购物');
    S.orders.unshift({ id:uid('od'), app:'tb', title:`${g.n} (${_socTbSpec})`, amt:g.p, step:1, status:'商家备货', ts:Date.now() });
    S.bag.unshift({ id:uid('bg'), name:`${g.n} (${_socTbSpec})`, from:'自购', ts:Date.now() });
    saveState(); closeSheet(); sfx('coin'); renderTB(); toast('已下单');
  };
  $('socTbPfm').onclick = () => { closeSheet(); appendPayForMeCard('tb', `${g.n} (${_socTbSpec})`, g.p, g.bg, '好物'); };
};
async function socTbAiRefresh() {
  if (!S.api.base || !S.api.key || !S.api.model) return toast('请先配置 API');
  toast('上新中…');
  try {
    const raw = await callLLM([
      { role:'system', content:'你是淘宝好物编辑。只返回一个纯 JSON 数组，含3个温柔可爱又真实的日常小物：[{"cat":"毛绒小物/居家香氛/文创手账/穿搭饰品/数码影音","store":"店名","n":"商品名","p":价格数字,"art":"plush/candle/book/mug/cam/hp/scarf/lamp/flower","specs":["规格1","规格2"],"rev":"一条简短买家评价"}]' },
      { role:'user', content:`今天是 ${todayStr()}，推荐 3 件日常小物。` }
    ], { timeoutMs: 40000 });
    const arr = socExtractJson(raw);
    const bgs = ['linear-gradient(145deg,#f4d4e0,#fbeaf0)','linear-gradient(145deg,#c9dcef,#e4eaf7)','linear-gradient(145deg,#dce6d2,#f3eee2)'];
    arr.slice(0, 4).forEach((x, i) => {
      S.tbGoods.unshift({ id:uid('tb'), cat:String(x.cat||'毛绒小物'), store:String(x.store||'暖灯小铺'), n:String(x.n||'新好物'), p:Math.max(9,Number(x.p)||49), s:'新上', tg:['新品','包邮'], bg:bgs[i%bgs.length], art:String(x.art||'plush'), specs:Array.isArray(x.specs)&&x.specs.length?x.specs.map(String):['默认'], revs:x.rev?[{u:'买手',t:String(x.rev)}]:[] });
    });
    saveState(); sfx('win'); renderTB(); toast(`已上新 ${arr.slice(0,4).length} 件`);
  } catch (e) { toast('失败：' + e.message.slice(0, 24)); }
}

/* =========================================================
   2. 美团外卖
   ========================================================= */
let _socMtTab = 'shops', _socMtCat = '全部';
const SOC_MT_FLOW = ['已接单', '备餐中', '已取餐', '骑手赶来', '已送达'];

window.renderMT = function() {
  socEnsureData();
  const v = $('v-mt'); if (!v) return;
  const cats = ['全部', '奶茶冰饮', '甜品烘焙', '暖胃正餐', '夜宵炸物', '便利店'];
  let body = '';
  if (_socMtTab === 'shops') {
    const list = S.mtStores.filter(st => _socMtCat === '全部' || st.cat === _socMtCat);
    body = `
      <div class="row spb">
        <div class="soc-chips" style="flex:1">${cats.map(c => `<button type="button" class="soc-chip ${_socMtCat===c?'on':''}" onclick="_socMtCat='${c}';renderMT()">${c}</button>`).join('')}</div>
        <button class="pill gold" style="padding:4px 9px;font-size:10.5px" type="button" onclick="socMtAiRefresh()">荐店</button>
      </div>
      ${list.map(st => `
        <div class="pbox row" style="padding:11px;gap:11px;cursor:pointer" onclick="openMtStore('${st.id}')">
          <div class="soc-mt-cov" style="background:${st.bg}">${socArtSvg(st.art)}</div>
          <div style="flex:1;min-width:0">
            <b style="display:block;font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(st.n)}</b>
            <div style="font-size:10.5px;color:#b57b00;font-weight:700;margin:2px 0">★ ${esc(st.rate||'4.8')} · ${esc(st.sold||'热卖中')} · ${esc(st.tm)}</div>
            <div class="row" style="gap:4px;flex-wrap:wrap">${(st.prom||[]).slice(0,2).map(p=>`<span style="font-size:9px;padding:1px 5px;border-radius:4px;background:#fff5df;border:1px solid #f0c975;color:#b57b00;font-weight:700">${esc(p)}</span>`).join('')}<span style="font-size:9.5px;color:var(--mu)">${esc(st.fee)}</span></div>
          </div>
        </div>`).join('')}`;
  } else {
    const ords = S.orders.filter(o => o.app === 'mt');
    body = ords.length ? ords.map(o => {
      const step = Math.min(SOC_MT_FLOW.length - 1, o.step != null ? o.step : Math.floor((Date.now() - (o.ts||Date.now())) / 120000));
      return `<div class="pbox" style="padding:12px;display:flex;flex-direction:column;gap:6px">
        <div class="row spb"><b style="font-size:12.5px">${esc(o.title)}</b><span style="font-family:var(--mono);color:#d96c1f;font-weight:800">¥${Number(o.amt).toFixed(0)}</span></div>
        <div class="soc-ord-steps">${SOC_MT_FLOW.map((lb, i) => `<span class="soc-step ${i<=step?'on':''}"><i></i>${lb.slice(0,2)}</span>`).join('')}</div>
        <div class="row spb" style="font-size:10.5px;color:var(--mu)"><span>${SOC_MT_FLOW[step]}</span>${step<SOC_MT_FLOW.length-1?`<button class="pill gold" style="padding:2px 9px;font-size:10px" type="button" onclick="socTbAdvanceOrder('${o.id}');renderMT()">催一下</button>`:'<span style="color:#2f805c;font-weight:700">✓ 已送达</span>'}</div>
      </div>`;
    }).join('') : '<div class="pbox" style="padding:26px;text-align:center;color:var(--mu);font-size:12px">暂无外卖订单</div>';
  }
  v.innerHTML = `<div class="hdr"><button class="bk hdr-l" type="button" onclick="openApp('home')">‹ 桌面</button><span class="hdr-c">美团外卖</span><span class="hdr-r" style="font-size:10.5px;color:#b57b00;font-weight:700">${fmtMoney(S.wallet.balance)}</span></div><div style="padding:6px 12px;background:var(--bar);border-bottom:1.5px solid var(--sh)"><div class="seg"><button type="button" class="${_socMtTab==='shops'?'on':''}" onclick="_socMtTab='shops';renderMT()">点外卖</button><button type="button" class="${_socMtTab==='orders'?'on':''}" onclick="_socMtTab='orders';renderMT()">订单</button></div></div><div class="scroll">${body}</div>`;
};
window.openMtStore = function(id) {
  const st = S.mtStores.find(x => x.id === id); if (!st) return;
  openSheet(`<div class="row spb"><div class="row" style="gap:9px"><div class="soc-mt-cov" style="width:46px;height:46px;background:${st.bg}">${socArtSvg(st.art)}</div><div><b style="font-size:14.5px">${esc(st.n)}</b><div style="font-size:10px;color:var(--mu)">★ ${esc(st.rate||'4.8')} · ${esc(st.tm)} · ${esc(st.fee)}</div></div></div><button class="pill" type="button" onclick="closeSheet()">关</button></div>${st.items.map(it=>`<div class="pbox row spb" style="padding:10px 12px"><div><b>${esc(it.n)}</b>${it.d?`<div style="font-size:10px;color:var(--mu)">${esc(it.d)}</div>`:''}<div style="font-family:var(--mono);color:#d96c1f;font-weight:800;font-size:12.5px">¥${it.p}</div></div><div class="row" style="gap:5px"><button class="pill" style="padding:4px 9px;font-size:10.5px" type="button" onclick="buyMtItem('${st.id}','${it.id}')">下单</button><button class="pill acc" style="padding:4px 9px;font-size:10.5px" type="button" onclick="pfmMtItem('${st.id}','${it.id}')">代付</button></div></div>`).join('')}<button class="pill soft" type="button" onclick="closeSheet();socShareToWX('美团外卖','web','${esc(st.n)}','')">分享店铺</button>`);
};
window.buyMtItem = function(sid, iid) {
  const st = S.mtStores.find(x => x.id === sid), it = st?.items.find(x => x.id === iid); if (!st || !it) return;
  addBill('out', `外卖 · ${it.n}`, it.p, '外卖');
  S.orders.unshift({ id:uid('od'), app:'mt', title:`${st.n} · ${it.n}`, amt:it.p, step:0, status:st.tm, ts:Date.now() });
  saveState(); closeSheet(); sfx('coin'); _socMtTab = 'orders'; renderMT(); toast('已下单');
};
async function socMtAiRefresh() {
  if (!S.api.base || !S.api.key || !S.api.model) return toast('请先配置 API');
  toast('搜索新店…');
  try {
    const raw = await callLLM([
      { role:'system', content:'你是外卖推荐官。只返回一个纯 JSON 对象：{"cat":"奶茶冰饮/甜品烘焙/暖胃正餐/夜宵炸物","n":"店名","tm":"约 26 分钟","art":"tea/cake/hot/bowl/burger/drink","items":[{"n":"菜名1","p":24,"d":"卖点"},{"n":"菜名2","p":18,"d":"卖点"}]}' },
      { role:'user', content:`现在是 ${hmNow()}，推荐一家外卖小店。` }
    ], { timeoutMs: 35000 });
    const st = socExtractJson(raw);
    S.mtStores.unshift({ id:uid('mt'), cat:String(st.cat||'奶茶冰饮'), n:String(st.n||'晚风小铺'), tm:String(st.tm||'约 26 分钟'), fee:'配送 ¥0', rate:'4.9', sold:'新店', prom:['满25减6'], bg:'linear-gradient(145deg,#f5d2bc,#fbe8d4)', art:String(st.art||'hot'), items:(st.items||[]).map(it=>({id:uid('mi'),n:String(it.n||'招牌'),p:Math.max(8,Number(it.p)||20),d:String(it.d||'')})) });
    saveState(); sfx('win'); renderMT(); toast('已添加新店');
  } catch (e) { toast('失败：' + e.message.slice(0, 24)); }
}

/* =========================================================
   3. 小红书
   ========================================================= */
let _socXhsTag = '全部', _socXhsFavOnly = false;

window.renderXHS = function() {
  socEnsureData();
  const v = $('v-xhs'); if (!v) return;
  const tags = ['全部', '日常', '探店', '好物', '穿搭', '歌单', '手账'];
  const list = S.xhsPosts.filter(n => (!_socXhsFavOnly || n.fOn) && (_socXhsTag === '全部' || (n.tag||'日常') === _socXhsTag));
  v.innerHTML = `<div class="hdr"><button class="bk hdr-l" type="button" onclick="openApp('home')">‹ 桌面</button><span class="hdr-c">小红书</span><div class="hdr-r" style="gap:4px"><button class="bk" type="button" onclick="socXhsAiRefresh()">刷一屏</button><button class="bk" style="background:var(--xhs);color:#fff" type="button" onclick="openNewXHS()">+ 发</button></div></div><div style="padding:6px 11px;background:var(--bar);border-bottom:1.4px solid var(--sh);display:flex;align-items:center;gap:6px"><div class="soc-chips" style="flex:1">${tags.map(t=>`<button type="button" class="soc-chip ${_socXhsTag===t&&!_socXhsFavOnly?'on':''}" onclick="_socXhsFavOnly=false;_socXhsTag='${t}';renderXHS()">${t}</button>`).join('')}</div><button type="button" class="soc-chip ${_socXhsFavOnly?'on':''}" onclick="_socXhsFavOnly=!_socXhsFavOnly;renderXHS()">收藏</button></div><div class="scroll"><div class="xhs-cols"><div class="xhs-col" id="xhC0"></div><div class="xhs-col" id="xhC1"></div></div></div>`;
  list.forEach((n, i) => {
    const col = i % 2 === 0 ? $('xhC0') : $('xhC1');
    col.insertAdjacentHTML('beforeend', `<div class="xhs-c" onclick="openXhsDetail('${n.id}')"><div class="xhs-pic" style="height:${n.h||120}px;background:${n.bg};overflow:hidden;position:relative">${n.mediaId?`<img id="xhimg_${n.id}" style="width:100%;height:100%;object-fit:cover" alt=""/>`:socArtSvg(n.art||'sunset')}<span style="position:absolute;left:6px;top:6px;padding:1px 6px;border-radius:99px;background:rgba(255,255,255,.82);color:var(--line);font-size:8.5px;font-weight:700">${esc(n.tag||'日常')}</span></div><div style="padding:8px;font-size:12px;font-weight:700;line-height:1.4"><div style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${esc(n.t)}</div><div class="row spb" style="margin-top:5px;font-size:10px;color:var(--mu)"><span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(n.u)}</span><button type="button" style="color:${n.on?'var(--xhs)':'var(--mu)'};font-weight:700;flex-shrink:0" onclick="event.stopPropagation();toggleXhsLike('${n.id}')">${n.on?'♥':'♡'} ${n.lk}</button></div></div></div>`);
    if (n.mediaId) idbGet(n.mediaId).then(u => { const el = $('xhimg_' + n.id); if (el && u) el.src = u; });
  });
};
window.openXhsDetail = function(id) {
  const n = S.xhsPosts.find(x => x.id === id); if (!n) return;
  if (!Array.isArray(n.cmts)) n.cmts = [];
  openModal(`<div style="height:148px;border-radius:12px;border:2px solid var(--line);background:${n.bg};display:flex;align-items:center;justify-content:center;overflow:hidden" id="xhDetPic">${n.mediaId?'':socArtSvg(n.art||'sunset')}</div><div class="row spb"><span class="pill soft" style="padding:2px 8px;font-size:10px">${esc(n.u)} · #${esc(n.tag||'日常')}</span><button class="pill" style="padding:2px 9px;font-size:10.5px" type="button" onclick="closeModal()">关</button></div><b style="font-size:15px;line-height:1.4">${esc(n.t)}</b><div style="font-size:12.5px;line-height:1.65;color:var(--mu)">${esc(n.bd)}</div><div class="row spb" style="gap:5px"><button class="pill ${n.on?'acc':''}" style="padding:4px 9px;font-size:10.5px" type="button" onclick="toggleXhsLike('${n.id}');openXhsDetail('${n.id}')">${n.on?'♥':'♡'} ${n.lk}</button><button class="pill ${n.fOn?'gold':''}" style="padding:4px 9px;font-size:10.5px" type="button" onclick="socFavXhs('${n.id}')">${n.fOn?'★':'☆'} ${n.fav||0}</button><button class="pill soft" style="padding:4px 9px;font-size:10.5px" type="button" onclick="closeModal();socShareToWX('小红书','xhs','${esc(n.t)}','${esc((n.bd||'').slice(0,40))}')">发给TA</button></div><div class="soc-cmt-box"><b style="font-size:11px;color:var(--mu)">评论 (${n.cmts.length})</b>${n.cmts.length?n.cmts.map(c=>`<div><b style="color:#4f6b8c">${esc(c.w)}：</b>${esc(c.t)}</div>`).join(''):'<div style="color:var(--mu);font-size:11px">暂无评论</div>'}<div class="row" style="margin-top:4px;gap:5px"><input class="inp" id="xhCmtInp" placeholder="写评论…" style="padding:5px 9px;font-size:11.5px" /><button class="pill acc" style="padding:4px 10px;font-size:10.5px" type="button" onclick="socAddXhsCmt('${n.id}')">发</button></div></div>`);
  if (n.mediaId) idbGet(n.mediaId).then(u => { const el = $('xhDetPic'); if (el && u) el.innerHTML = `<img src="${u}" style="width:100%;height:100%;object-fit:cover" alt=""/>`; });
};
function socFavXhs(id) { const p = S.xhsPosts.find(x => x.id === id); if (!p) return; p.fOn = !p.fOn; p.fav = Math.max(0, (p.fav||0) + (p.fOn ? 1 : -1)); saveState(); openXhsDetail(id); }
function socAddXhsCmt(id) { const t = $('xhCmtInp')?.value.trim(); if (!t) return; const p = S.xhsPosts.find(x => x.id === id); if (!p) return; p.cmts.push({ w: S.profile.name || '我', t }); saveState(); sfx('tap'); openXhsDetail(id); }
window.openNewXHS = function() {
  let mid = null;
  openModal(`<div class="row spb"><b>发布笔记</b><button class="pill" type="button" onclick="closeModal()">关</button></div><input class="inp" id="xhT" placeholder="标题" /><div class="row spb"><select class="inp" id="xhTagSel" style="width:110px">${['日常','探店','好物','穿搭','歌单','手账'].map(t=>`<option value="${t}">${t}</option>`).join('')}</select><button class="pill gold" type="button" id="xhPickBtn">配图</button></div><textarea class="ta" id="xhB" placeholder="正文…"></textarea><button class="pill acc" style="background:var(--xhs)" type="button" id="xhGo">发布</button>`);
  $('xhPickBtn').onclick = () => pickFiles('img', false, async f => { const u = await compressImageFile(f, 880, 0.84); if (u) { mid = await saveMediaDataUrl(u, 'xh'); $('xhPickBtn').textContent = '已选'; } });
  $('xhGo').onclick = () => { const t = $('xhT').value.trim(); if (!t) return toast('请填写标题'); S.xhsPosts.unshift({ id:uid('x'), tag:$('xhTagSel').value, t, u:S.profile.name||'我', h:124, lk:1, fav:0, on:true, fOn:false, bg:'linear-gradient(145deg,#f0a4bc,#a8c6e6)', art:'flower', mediaId:mid, bd:$('xhB').value.trim()||t, cmts:[] }); saveState(); closeModal(); renderXHS(); };
};
async function socXhsAiRefresh() {
  if (!S.api.base || !S.api.key || !S.api.model) return toast('请先配置 API');
  toast('刷新中…');
  try {
    const raw = await callLLM([
      { role:'system', content:'你是小红书博主。只返回一个纯 JSON 数组，含3篇自然日常短笔记：[{"tag":"日常/探店/好物/穿搭/歌单/手账","u":"昵称","t":"短标题","bd":"50字内正文","art":"sunset/drink/lamp/music/scarf/cake/book/cam/flower/plush","cmt":"网友评论"}]' },
      { role:'user', content:`现在是 ${todayStr()} ${hmNow()}，生成 3 篇生活笔记。` }
    ], { timeoutMs: 40000 });
    const arr = socExtractJson(raw);
    const bgs = ['linear-gradient(145deg,#f3bdd0,#fbe8dc)','linear-gradient(145deg,#b8cfe8,#e4d8ee)','linear-gradient(145deg,#cadcc9,#f0ead9)'];
    arr.slice(0, 3).forEach((x, i) => {
      S.xhsPosts.unshift({ id:uid('x'), tag:String(x.tag||'日常'), u:String(x.u||'路过的小猫'), t:String(x.t||'新笔记'), bd:String(x.bd||''), h:112+(i%3)*12, lk:Math.floor(40+Math.random()*260), fav:Math.floor(8+Math.random()*80), on:false, fOn:false, bg:bgs[i%bgs.length], art:String(x.art||'sunset'), cmts:x.cmt?[{w:'网友',t:String(x.cmt)}]:[] });
    });
    saveState(); sfx('win'); renderXHS(); toast('已刷新 3 篇');
  } catch (e) { toast('失败：' + e.message.slice(0, 24)); }
}

/* =========================================================
   4. 微博
   ========================================================= */
let _socWbTab = 'feed', _socWbOpenCmts = {};

window.renderWBApp = function() {
  socEnsureData();
  const v = $('v-wbapp'); if (!v) return;
  let body = '';
  if (_socWbTab === 'hot') {
    body = `<div class="pbox" style="padding:10px 13px"><div class="row spb" style="margin-bottom:6px"><b style="color:#d6621c;font-size:13px">实时热搜</b><button class="pill gold" style="padding:2px 9px;font-size:10px" type="button" onclick="socWbAiRefresh()">刷新</button></div>${S.wbHot.map(h=>`<div class="soc-hot-row" onclick="toast('${esc(h.title).replace(/'/g,'')}')"><span class="soc-hot-num ${h.rank<=3?'top':''}">${h.rank}</span><span style="flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:${h.rank<=3?700:500}">${esc(h.title)}</span><span style="font-family:var(--mono);font-size:9.5px;color:var(--mu)">${esc(h.heat||'')}</span>${h.tag?`<span class="soc-hot-tag ${esc(h.cls||'hot')}">${esc(h.tag)}</span>`:''}</div>`).join('')}</div>`;
  } else {
    body = `<div class="pbox" style="padding:10px 12px" onclick="_socWbTab='hot';renderWBApp()"><div class="row spb" style="margin-bottom:4px"><b style="color:#d6621c;font-size:12px">热搜榜</b><span style="font-size:10px;color:var(--mu)">10 ›</span></div>${S.wbHot.slice(0,3).map(h=>`<div style="font-size:12px;line-height:1.7">${h.rank} · ${esc(h.title)} ${h.tag?`<span class="soc-hot-tag ${esc(h.cls||'hot')}">${esc(h.tag)}</span>`:''}</div>`).join('')}</div>${S.wbPosts.map(p=>{
      const cmts = Array.isArray(p.cmts) ? p.cmts : [], isOpen = !!_socWbOpenCmts[p.id];
      return `<div class="pbox" style="padding:12px;display:flex;flex-direction:column;gap:7px"><div class="row spb"><div class="row" style="gap:7px"><span style="width:28px;height:28px;border-radius:50%;background:var(--gold-soft);border:1.6px solid var(--line);display:inline-flex;align-items:center;justify-content:center;font-size:11px;font-weight:800">${esc((p.u||'我').slice(0,1))}</span><div><b style="font-size:13px">${esc(p.u)}</b>${p.v?` <span style="font-size:9px;color:#d6621c;background:#fff0e2;padding:0 4px;border-radius:4px">${esc(p.v)}</span>`:''}<div style="font-size:9.5px;color:var(--mu)">${esc(p.tm)}</div></div></div><button style="font-size:10px;color:var(--acc-dk);font-weight:700" type="button" onclick="socShareToWX('微博','web','${esc(p.u)}的微博','${esc((p.txt||'').slice(0,50))}')">发给TA</button></div><div style="font-size:13px;line-height:1.58">${esc(p.txt).replace(/(#[^#\s]+#)/g,'<span style="color:#4a7eb5">$1</span>')}</div><div class="row" style="justify-content:space-around;padding-top:6px;border-top:1px dashed var(--sh);font-size:11.5px;color:var(--mu)"><button type="button" onclick="pRp('${p.id}')">转发 ${p.rp||0}</button><button type="button" onclick="_socWbOpenCmts['${p.id}']=!_socWbOpenCmts['${p.id}'];renderWBApp()">评论 ${cmts.length}</button><button type="button" style="color:${p.on?'var(--wb)':'var(--mu)'};font-weight:700" onclick="toggleWbLike('${p.id}')">${p.on?'已赞':'赞'} ${p.likes||0}</button></div>${isOpen?`<div class="soc-cmt-box">${cmts.length?cmts.map(c=>`<div><b style="color:#4a7eb5">${esc(c.w)}：</b>${esc(c.t)}</div>`).join(''):'<div style="color:var(--mu)">暂无评论</div>'}<div class="row" style="gap:5px;margin-top:3px"><input class="inp" id="wbc_${p.id}" placeholder="写评论…" style="padding:4px 8px;font-size:11px"/><button class="pill acc" style="background:var(--wb);padding:3px 9px;font-size:10px" type="button" onclick="socAddWbCmt('${p.id}')">发</button></div></div>`:''}</div>`;
    }).join('')}`;
  }
  v.innerHTML = `<div class="hdr"><button class="bk hdr-l" type="button" onclick="openApp('home')">‹ 桌面</button><span class="hdr-c">微博</span><div class="hdr-r" style="gap:4px"><button class="bk" type="button" onclick="socWbAiRefresh()">刷一屏</button><button class="bk" style="background:var(--wb);color:#fff" type="button" onclick="openNewWeibo()">+ 发</button></div></div><div style="padding:6px 12px;background:var(--bar);border-bottom:1.5px solid var(--sh)"><div class="seg"><button type="button" class="${_socWbTab==='feed'?'on':''}" onclick="_socWbTab='feed';renderWBApp()">动态</button><button type="button" class="${_socWbTab==='hot'?'on':''}" onclick="_socWbTab='hot';renderWBApp()">热搜</button></div></div><div class="scroll">${body}</div>`;
};
window.pRp = function(id) {
  const q = S.wbPosts.find(x => x.id === id); if (!q) return;
  q.rp = (q.rp || 0) + 1;
  S.wbPosts.unshift({ id:uid('wp'), u:S.profile.name||'我', v:'', tm:'刚刚', txt:`转发 @${q.u}：${q.txt}`, likes:0, on:false, rp:0, cmts:[] });
  saveState(); sfx('tap'); renderWBApp(); toast('已转发');
};
function socAddWbCmt(id) {
  const t = $('wbc_' + id)?.value.trim(); if (!t) return;
  const q = S.wbPosts.find(x => x.id === id); if (!q) return;
  if (!Array.isArray(q.cmts)) q.cmts = []; q.cmts.push({ w: S.profile.name || '我', t });
  saveState(); sfx('tap'); renderWBApp();
}
async function socWbAiRefresh() {
  if (!S.api.base || !S.api.key || !S.api.model) return toast('请先配置 API');
  toast('刷新中…');
  try {
    const raw = await callLLM([
      { role:'system', content:'你是微博编辑。只返回一个纯 JSON 对象：{"hot":["热搜1","热搜2","热搜3"],"posts":[{"u":"昵称","txt":"带#话题#的自然微博短文","cmt":"一条热评"}]}' },
      { role:'user', content:`现在是 ${todayStr()} ${hmNow()}，生成 3 条轻松热搜和 2 条动态。` }
    ], { timeoutMs: 40000 });
    const data = socExtractJson(raw);
    if (Array.isArray(data.hot)) {
      data.hot.slice(0, 3).forEach((t, i) => S.wbHot.unshift({ rank:1, tag:i===0?'爆':'新', cls:i===0?'boom':'new', title:String(t), heat:`${180-i*34}万` }));
      S.wbHot = S.wbHot.slice(0, 10).map((h, i) => ({ ...h, rank: i + 1 }));
    }
    if (Array.isArray(data.posts)) {
      data.posts.slice(0, 3).forEach(p => S.wbPosts.unshift({ id:uid('wp'), u:String(p.u||'晚风路人'), v:'', tm:'刚刚', txt:String(p.txt||''), likes:Math.floor(15+Math.random()*220), on:false, rp:Math.floor(Math.random()*30), cmts:p.cmt?[{w:'路人',t:String(p.cmt)}]:[] }));
    }
    saveState(); sfx('win'); renderWBApp(); toast('已刷新');
  } catch (e) { toast('失败：' + e.message.slice(0, 24)); }
}

/* =========================================================
   5. 日记升级（默认 1 本 + 自建多本 + 列表仅显标题点开阅读）
   ========================================================= */
let _socDiaryOpenId = null;

function socEnsureDiary() {
  if (!Array.isArray(S.diaryBooks) || !S.diaryBooks.length) {
    S.diaryBooks = [{ id: 'db_default', name: '我的日记' }];
  }
  if (!S.curDiaryBook || !S.diaryBooks.some(b => b.id === S.curDiaryBook)) {
    S.curDiaryBook = S.diaryBooks[0].id;
  }
  if (!Array.isArray(S.diary)) S.diary = [];
  S.diary.forEach(d => {
    if (!d.bookId || !S.diaryBooks.some(b => b.id === d.bookId)) d.bookId = S.diaryBooks[0].id;
  });
}
function socNewDiaryBook() {
  openModal(`<div class="row spb"><b>新建日记本</b><button class="pill" type="button" onclick="closeModal()">关</button></div><input class="inp" id="dbNewName" placeholder="本子名称" /><button class="pill acc" type="button" id="dbNewGo">创建</button>`);
  $('dbNewGo').onclick = () => {
    const name = $('dbNewName').value.trim(); if (!name) return;
    const nb = { id: uid('db'), name };
    S.diaryBooks.push(nb); S.curDiaryBook = nb.id; _socDiaryOpenId = null;
    saveState(); closeModal(); renderDiary(); toast(`已新建「${name}」`);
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
    if (!confirm(`删除「${bk.name}」及里面全部日记？`)) return;
    S.diary = S.diary.filter(d => d.bookId !== bk.id);
    S.diaryBooks = S.diaryBooks.filter(b => b.id !== bk.id);
    S.curDiaryBook = S.diaryBooks[0].id;
    _socDiaryOpenId = null;
    saveState(); closeSheet(); renderDiary();
  };
}
function socEditDiary(id) {
  const d = S.diary.find(x => x.id === id); if (!d) return;
  openModal(`<div class="row spb"><b>编辑日记</b><button class="pill" type="button" onclick="closeModal()">关</button></div><input class="inp" id="dyEdT" value="${esc(d.title)}" placeholder="标题" /><select class="inp" id="dyEdBk">${S.diaryBooks.map(b=>`<option value="${b.id}" ${b.id===d.bookId?'selected':''}>${esc(b.name)}</option>`).join('')}</select><textarea class="ta" id="dyEdB" style="min-height:130px">${esc(d.body)}</textarea><button class="pill acc" type="button" id="dyEdGo">保存</button>`);
  $('dyEdGo').onclick = () => {
    d.title = $('dyEdT').value.trim() || '无题';
    d.bookId = $('dyEdBk').value;
    d.body = $('dyEdB').value;
    S.curDiaryBook = d.bookId;
    saveState(); closeModal(); renderDiary();
  };
}
window.openNewDiary = function() {
  socEnsureDiary();
  openModal(`<div class="row spb"><b>写日记</b><button class="pill" type="button" onclick="closeModal()">关</button></div><input class="inp" id="dyT" placeholder="标题" /><select class="inp" id="dyBk">${S.diaryBooks.map(b=>`<option value="${b.id}" ${b.id===S.curDiaryBook?'selected':''}>${esc(b.name)}</option>`).join('')}</select><textarea class="ta" id="dyB" style="min-height:130px" placeholder="写点什么…"></textarea><button class="pill acc" type="button" id="dyGo">保存</button>`);
  $('dyGo').onclick = () => {
    const body = $('dyB').value.trim(); if (!body) return;
    const bookId = $('dyBk').value || S.curDiaryBook;
    S.diary.unshift({ id: uid('dy'), bookId, date: todayStr(), title: $('dyT').value.trim() || '今日碎记', body, note: '' });
    S.curDiaryBook = bookId;
    saveState(); closeModal(); renderDiary();
  };
};
window.delDiary = function(id) {
  if (!confirm('删除这篇日记？')) return;
  S.diary = S.diary.filter(x => x.id !== id);
  if (_socDiaryOpenId === id) _socDiaryOpenId = null;
  saveState(); renderDiary();
};
window.renderDiary = function() {
  socEnsureDiary();
  const v = $('v-diary'); if (!v) return;
  const openItem = _socDiaryOpenId ? S.diary.find(x => x.id === _socDiaryOpenId) : null;

  if (openItem) {
    const bk = S.diaryBooks.find(b => b.id === openItem.bookId);
    v.innerHTML = `
      <div class="hdr">
        <button class="bk hdr-l" type="button" onclick="_socDiaryOpenId=null;renderDiary()">‹ 列表</button>
        <span class="hdr-c">${esc(bk?.name || '日记')}</span>
        <button class="bk hdr-r" type="button" onclick="socEditDiary('${openItem.id}')">编辑</button>
      </div>
      <div class="scroll">
        <div class="pbox dy-read">
          <div class="row spb" style="border-bottom:1.5px dashed var(--sh);padding-bottom:8px">
            <b style="font-size:16.5px">${esc(openItem.title)}</b>
            <span style="font-family:var(--mono);font-size:10.5px;color:var(--mu);flex-shrink:0">${esc(openItem.date)}</span>
          </div>
          <div class="dy-read-body">${esc(openItem.body)}</div>
          ${openItem.note ? `<div style="padding:8px 10px;border-radius:9px;background:var(--gold-soft);font-size:12px;line-height:1.55">${esc(openItem.note)}</div>` : ''}
          <div class="row spb" style="padding-top:6px;border-top:1.5px dashed var(--pill)">
            <button class="pill soft" style="padding:3px 10px;font-size:11px" type="button" onclick="addDiaryNote('${openItem.id}')">批注</button>
            <button class="pill dg" style="padding:3px 10px;font-size:11px" type="button" onclick="delDiary('${openItem.id}')">删除</button>
          </div>
        </div>
      </div>`;
    return;
  }

  const list = S.diary.filter(d => d.bookId === S.curDiaryBook);
  v.innerHTML = `
    <div class="hdr">
      <button class="bk hdr-l" type="button" onclick="openApp('home')">‹ 桌面</button>
      <span class="hdr-c">日记</span>
      <button class="bk hdr-r" type="button" onclick="openNewDiary()">+ 写</button>
    </div>
    <div style="padding:6px 12px;background:var(--bar);border-bottom:1.5px solid var(--sh);display:flex;align-items:center;gap:6px">
      <div class="soc-chips" style="flex:1">
        ${S.diaryBooks.map(b => `<button type="button" class="soc-chip ${b.id===S.curDiaryBook?'on':''}" onclick="S.curDiaryBook='${b.id}';saveState();renderDiary()">${esc(b.name)}</button>`).join('')}
      </div>
      <button class="soc-chip" type="button" onclick="socNewDiaryBook()">+ 新本</button>
      <button class="soc-chip" type="button" onclick="socManageDiaryBook()">···</button>
    </div>
    <div class="scroll">
      ${list.length ? `<div class="pbox" style="overflow:hidden">${list.map((d, i) => `
        <button class="dy-row" type="button" style="${i<list.length-1?'border-bottom:1.4px dashed var(--pill)':''}" onclick="_socDiaryOpenId='${d.id}';renderDiary()">
          <div class="row" style="min-width:0;gap:6px">
            <b style="font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(d.title)}</b>
            ${d.note?'<span class="dy-dot">注</span>':''}
          </div>
          <span style="font-family:var(--mono);font-size:10px;color:var(--mu);flex-shrink:0">${esc(d.date)} ›</span>
        </button>`).join('')}</div>` : '<div class="pbox" style="padding:26px;text-align:center;color:var(--mu);font-size:12px">空空如也</div>'}
    </div>`;
};
