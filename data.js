/* =========================================================
   小白机 2.0 · data.js
   Default schemas, icons, store catalog, presets & lunar helper
   (Zero hardcoded keys, zero preset personal cards, fully sanitized)
   ========================================================= */
'use strict';

const STORE_KEY = 'pt_lamp_v2';
const IDB_NAME  = 'pt_lamp_db2';
const IDB_STORE = 'media';

const PALETTES = [
  { id: 'berry', name: '莓果奶糖+', dot: '#e06d92' },
  { id: 'peach', name: '蜜桃汽水',  dot: '#eb826c' },
  { id: 'soda',  name: '莓蓝苏打',  dot: '#5b9bd5' },
  { id: 'meta',  name: '隔窗雾蓝',  dot: '#4b6c82' }
];

const CHAT_CSS_PRESETS = {
  default: '',
  paper: '.b-ai{background:#fffdf6!important;border:1.8px dashed #b098a8!important;box-shadow:none!important}\n.b-me{background:#f7e4d6!important;border:1.8px solid #9c7a72!important;box-shadow:none!important}',
  glass: '.b-ai{background:rgba(255,255,255,.82)!important;border:1.6px solid #fff!important;border-radius:18px!important}\n.b-me{background:linear-gradient(135deg,#ee9bb6,#9ec4e6)!important;color:#fff!important;border:none!important;border-radius:18px!important}',
  pixel: '.bub{border-radius:4px!important;border:2.4px solid var(--line)!important;box-shadow:3px 3px 0 var(--sh)!important}'
};

/* Crisp unified vector icons (no colorful emoji clutter) */
const ICON_SVG = {
  wx:      '<path d="M20.5 11.8a8.2 8.2 0 0 1-11.8 7.3L3.8 20.3l1.1-4.8A8.2 8.2 0 1 1 20.5 11.8z"/>',
  music:   '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="2.8"/>',
  mail:    '<rect x="3.5" y="6" width="17" height="12.5" rx="2.5"/><path d="M4.2 7l7.8 6 7.8-6"/>',
  store:   '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M9 10a3 3 0 0 0 6 0"/>',
  pol:     '<rect x="4.5" y="3.5" width="15" height="17" rx="2.2"/><rect x="7" y="6" width="10" height="8.5" rx="1"/>',
  gal:     '<rect x="3.5" y="5" width="17" height="14" rx="2.5"/><path d="M4.5 16l4.5-4 3.5 3 2.5-2 4 3.5"/>',
  wb:      '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H12v18H6.5A2.5 2.5 0 0 1 4 18.5zM20 5.5A2.5 2.5 0 0 0 17.5 3H12v18h5.5a2.5 2.5 0 0 0 2.5-2.5z"/>',
  diary:   '<path d="M6 4h11a2 2 0 0 1 2 2v14H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/><path d="M8.5 9h7M8.5 13h5M8.5 17h3"/>',
  rcpt:    '<path d="M6 3h12v18l-2.5-2-2 2-1.5-2-1.5 2-2-2L6 21z"/><path d="M9 8h6M9 12h6M9 16h4"/>',
  anniv:   '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M8 3v4M16 3v4M3.5 10h17"/>',
  period:  '<path d="M12 3s6.5 7.2 6.5 11.5a6.5 6.5 0 0 1-13 0C5.5 10.2 12 3 12 3z"/>',
  wallet:  '<rect x="3" y="6" width="18" height="13" rx="2.5"/><path d="M15.5 12.5h5.5v2.5h-5.5a1.25 1.25 0 0 1 0-2.5z"/>',
  set:     '<circle cx="12" cy="12" r="3"/><path d="M12 3v2M12 19v2M4.8 4.8l1.5 1.5M17.7 17.7l1.5 1.5M3 12h2M19 12h2M4.8 19.2l1.5-1.5M17.7 6.3l1.5-1.5"/>',
  tb:      '<path d="M6 8h12l-1.2 11.5H7.2z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  mt:      '<path d="M5 13h14a6 6 0 0 1-6 6h-2a6 6 0 0 1-6-6z"/><path d="M9 9c0-2 1-2 1-4M14 9c0-2 1-2 1-4"/>',
  xhs:     '<rect x="4.5" y="4" width="15" height="16" rx="3"/><path d="M8.5 9.5h7M8.5 13.5h5"/>',
  wbapp:   '<circle cx="12" cy="12" r="7.5"/><path d="M12 8v4l3 2"/>',
  pancake: '<ellipse cx="12" cy="16" rx="7.5" ry="2.8"/><ellipse cx="12" cy="12.5" rx="7.5" ry="2.8"/><ellipse cx="12" cy="9" rx="7.5" ry="2.8"/><circle cx="12" cy="6.2" r="1.6"/>',
  g2048:   '<rect x="4" y="4" width="7" height="7" rx="1.8"/><rect x="13" y="4" width="7" height="7" rx="1.8"/><rect x="4" y="13" width="7" height="7" rx="1.8"/><rect x="13" y="13" width="7" height="7" rx="1.8"/>',
  gms:     '<circle cx="12" cy="13" r="6"/><path d="M15 7l2.5-2.5M18 3.5v2M20 5.5h-2"/>',
  gsl:     '<path d="M19 5L5 19"/><circle cx="9.5" cy="9.5" r="4"/>',
  gbj:     '<rect x="5" y="3.5" width="11" height="15" rx="2"/><rect x="9" y="5.5" width="10" height="15" rx="2"/>',
  ghz:     '<rect x="4" y="4" width="16" height="16" rx="2.5"/><path d="M12 4v16M4 12h16"/>',
  gnono:   '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 9.5h16M4 14.5h16M9.5 4v16M14.5 4v16"/>',
  gmem:    '<rect x="4" y="5" width="7" height="14" rx="2"/><rect x="13" y="5" width="7" height="14" rx="2"/>',
  gfl:     '<path d="M7 14h10l-1.5 6.5h-7z"/><path d="M12 14V8"/><circle cx="12" cy="6" r="2.6"/>',
  gai:     '<path d="M12 4a6 6 0 0 0-6 6c0 3 2 5 6 5s6-2 6-5a6 6 0 0 0-6-6z"/><path d="M9 19h6"/>',
  home:    '<path d="M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-4v-6h-6v6H5a1 1 0 0 1-1-1z"/>'
};

/* Core apps live on Home; optional apps install cleanly from App Store */
const APP_CATALOG = [
  { id:'wx',     n:'微信',     cat:'core', core:true,  bg:'#dff2ea', fg:'#2d825e', ver:'2.0', size:'内置', rate:'5.0', sub:'私聊 · 群聊 · 朋友圈', desc:'四标签微信首页，进聊天室自动隐藏底栏；支持语音转文字、贴边撤回重编、折叠小游戏、红包转账与全屏线下小说。' },
  { id:'music',  n:'唱片',     cat:'core', core:true,  bg:'#fde2ec', fg:'#bd4d72', ver:'2.0', size:'内置', rate:'5.0', sub:'黑胶播放器 · 离线八音盒', desc:'歌单搜索、全屏旋转黑胶、歌词切换、三态循环图标、分享歌曲卡至聊天，并内置离线八音盒旋律。' },
  { id:'mail',   n:'信箱',     cat:'core', core:true,  bg:'#e2f0fa', fg:'#3d729c', ver:'2.0', size:'内置', rate:'4.9', sub:'精修航空信笺', desc:'横线压线校准（+4.5px）、邮票邮戳与火漆印章，支持主动来信横幅提醒与三款纸底切换。' },
  { id:'store',  n:'商店',     cat:'core', core:true,  bg:'#fff2d4', fg:'#b87a24', ver:'2.0', size:'内置', rate:'5.0', sub:'按需安装应用与游戏', desc:'独立扩展商店，自由安装淘宝、美团、小红书、微博与 10 款精修小游戏，保持桌面干净清爽。' },

  { id:'pol',    n:'拍立得',   cat:'core', core:true,  bg:'#fff2d4', fg:'#b87a24', ver:'2.0', size:'内置', rate:'4.9', sub:'3D 翻面相册' },
  { id:'gal',    n:'图库',     cat:'core', core:true,  bg:'#e0effa', fg:'#3d729c', ver:'2.0', size:'内置', rate:'4.9', sub:'本地写真与壁纸库' },
  { id:'wb',     n:'世界书',   cat:'core', core:true,  bg:'#f8e7e0', fg:'#9c5a46', ver:'2.0', size:'内置', rate:'5.0', sub:'按书折叠的世界书架' },
  { id:'diary',  n:'日记',     cat:'core', core:true,  bg:'#efe6fa', fg:'#6c5296', ver:'2.0', size:'内置', rate:'4.9', sub:'日常随笔与批注' },
  { id:'rcpt',   n:'小票',     cat:'core', core:true,  bg:'#e6edf2', fg:'#4a657a', ver:'2.0', size:'内置', rate:'4.8', sub:'每日热敏账单小票' },
  { id:'anniv',  n:'纪念日',   cat:'core', core:true,  bg:'#fce8e2', fg:'#b55a4a', ver:'2.0', size:'内置', rate:'4.9', sub:'重要日子倒计时' },
  { id:'period', n:'经期',     cat:'core', core:true,  bg:'#fce2ec', fg:'#bd4d72', ver:'2.0', size:'内置', rate:'4.9', sub:'自定义经期小记录' },
  { id:'wallet', n:'钱包',     cat:'core', core:true,  bg:'#fff3d6', fg:'#a87224', ver:'2.0', size:'内置', rate:'4.9', sub:'余额与收支账单' },
  { id:'set',    n:'设置',     cat:'core', core:true,  bg:'#ece4ea', fg:'#4f3a4a', ver:'2.0', size:'内置', rate:'5.0', sub:'API · 语音 · 生图 · 换肤 · 说明' },

  /* Optional Installable Social & Shopping */
  { id:'tb',     n:'淘宝',     cat:'app',  core:false, bg:'#ffece5', fg:'#d94c24', ver:'2.0', size:'16 MB', rate:'4.9', sub:'实物好物 · 规格加购 · 代付', desc:'严格底对齐双列瀑布流，挑选挂件、香薰、手账与杯子，支持自己付或发起代付卡进聊天。' },
  { id:'mt',     n:'美团',     cat:'app',  core:false, bg:'#fff2c4', fg:'#b57b00', ver:'2.0', size:'14 MB', rate:'4.8', sub:'茶饮甜品 · 外卖闪送', desc:'独立吃喝外卖应用，含满减标签、配送倒计时模拟与找 TA 代付。' },
  { id:'xhs',    n:'小红书',   cat:'app',  core:false, bg:'#fde3e9', fg:'#cc3b58', ver:'2.0', size:'15 MB', rate:'4.9', sub:'双列图文 · 穿搭日常', desc:'双列瀑布流种草笔记，可点赞、看详情与发布自己的图文笔记。' },
  { id:'wbapp',  n:'微博',     cat:'app',  core:false, bg:'#fdecd8', fg:'#c26520', ver:'2.0', size:'12 MB', rate:'4.7', sub:'实时热搜 · 转发评论', desc:'独立热搜榜单与关注动态，可点赞、发博与浏览日常碎碎念。' },

  /* Optional Installable Refined Games (All with Local Auto-Save!) */
  { id:'pancake',n:'松饼屋',   cat:'game', core:false, bg:'#fde5ed', fg:'#bd4d72', ver:'2.0', size:'12 MB', rate:'5.0', sub:'像素第一人称手作 · 长期存档', desc:'《可口的披萨》×《老爹煎饼店》灵感：会嘟嘟讲话的像素小动物、小火慢煎翻面叠层、淋酱摆料与装扮升级，天数与金币自动存档。' },
  { id:'g2048',  n:'2048+',    cat:'game', core:false, bg:'#fde2ec', fg:'#c9547b', ver:'2.0', size:'6 MB',  rate:'4.9', sub:'小锤子道具 · 撤回存档', desc:'软糯果冻合并棋盘，带锤子敲碎与撤回道具，自动保存最高分。' },
  { id:'gms',    n:'扫雷+',    cat:'game', core:false, bg:'#e2f5ec', fg:'#2f805c', ver:'2.0', size:'6 MB',  rate:'4.9', sub:'8×8 / 10×10 · 波纹开格', desc:'首击必安全、空白格连锁涟漪波纹与可爱小花旗，记录最佳通关秒数。' },
  { id:'gsl',    n:'切水果+',  cat:'game', core:false, bg:'#fff2d4', fg:'#b87a24', ver:'2.0', size:'8 MB',  rate:'4.9', sub:'立体投影 · 双层亮刃', desc:'带柔和背景投影的果果与炸弹、经典/解压禅双模式、果汁飞溅与连击加分。' },
  { id:'gbj',    n:'21点牌',   cat:'game', core:false, bg:'#e2f5ec', fg:'#276b4a', ver:'2.0', size:'5 MB',  rate:'4.8', sub:'干净矢量牌面 · 筹码存档', desc:'发牌动效与筹码保存，输光自动补救济筹码，随时轻松来一局。' },
  { id:'ghz',    n:'华容道',   cat:'game', core:false, bg:'#e2f0fa', fg:'#3d729c', ver:'2.0', size:'6 MB',  rate:'4.9', sub:'数字 / 切我的图拼图', desc:'3×3 与 4×4 保证 100% 可解洗牌，还可上传相册写真现切成滑动拼图。' },
  { id:'gnono',  n:'数织',     cat:'game', core:false, bg:'#efe6fa', fg:'#6c5296', ver:'2.0', size:'6 MB',  rate:'4.9', sub:'数字推理 · 解锁像素图鉴', desc:'内置小红心、小猫咪与草莓关卡，通关瞬间点亮全彩像素图鉴。' },
  { id:'gmem',   n:'翻翻乐',   cat:'game', core:false, bg:'#e2f5ec', fg:'#2f805c', ver:'2.0', size:'5 MB',  rate:'4.8', sub:'3D 翻牌记忆配对', desc:'矢量小甜点/星空卡牌，步数越少越厉害。' },
  { id:'gfl',    n:'种花',     cat:'game', core:false, bg:'#fce2ec', fg:'#bd4d72', ver:'2.0', size:'6 MB',  rate:'4.9', sub:'随时间成长 · 花束送聊天', desc:'3 只花盆浇水成长、收进花瓶，并可一键将花束送进微信聊天。' },
  { id:'gai',    n:'AI桌游',   cat:'game', core:false, bg:'#efe6fa', fg:'#6c5296', ver:'2.0', size:'4 MB',  rate:'4.8', sub:'海龟汤 / 谁是卧底', desc:'仅在主动点击提问或发言时才调用 API，绝不后台偷跑额度。' }
];

const DEFAULT_HOME_P1 = ['wx', 'music', 'mail', 'store'];
const DEFAULT_HOME_P2 = ['diary', 'rcpt', 'wb', 'anniv', 'period', 'gal', 'pol', 'set'];

const DEFAULT_TRACKS = [
  { id:'t1', title:'暖灯夜曲', artist:'窗边八音盒', dur:40, fav:true,
    cover:'linear-gradient(145deg,#ef9bb5,#f5ce98)',
    notes:[523,659,784,659,587,698,880,698,523,659,784,1046,880,784,659,587],
    lyrics:['暖黄台灯轻轻亮着','窗外吹过很软的晚风','黑胶静静转了一圈','把安静的日子都留好','如果累了就停下来听一会','小灯一直为你亮在这里'] },
  { id:'t2', title:'莓果气泡苏打', artist:'午后电台', dur:36, fav:true,
    cover:'linear-gradient(145deg,#8ab6d9,#e8a6bd)',
    notes:[659,784,880,784,659,587,523,587,659,784,1046,988,880,784,659,523],
    lyrics:['透明玻璃杯轻轻碰响','细碎气泡一路往上跑','午后阳光斜斜落过纱帘','连风都带着一点点甜'] },
  { id:'t3', title:'晚风邮差', artist:'慢递纯音', dur:38, fav:false,
    cover:'linear-gradient(145deg,#a996cf,#e8b4c8)',
    notes:[440,523,659,784,659,523,494,587,698,880,784,659,523,494,440,392],
    lyrics:['折好一张横线信笺','盖上柔粉火漆印章','乘着傍晚微凉的晚风','慢慢寄到你打开的窗'] }
];

const LUCKY_SLIPS = [
  '今天也要偏心你一百零一次。',
  '慢慢来，暖灯一直为你亮着。',
  '记得喝点喜欢的饮料呀。',
  '奖励一颗小星星，明天好运。',
  '把烦恼折叠起来塞进抽屉吧。',
  '晚风很软，你也很棒。'
];

const TB_GOODS = [
  { id:'tb1', cat:'gift', n:'垂耳小奶狗毛绒挂件 · 可挂包钥匙扣', p:48, s:'2000+付款', tg:['包邮','热卖'], bg:'linear-gradient(145deg,#e2c5b8,#f5e4d6)', lbl:'PLUSH', specs:['奶白色','浅咖色','附礼袋'] },
  { id:'tb2', cat:'home', n:'晚风白茶木质调香薰蜡烛', p:62, s:'540+付款', tg:['礼盒','香氛'], bg:'linear-gradient(145deg,#8ab2d4,#c2b4dc)', lbl:'SCENT', specs:['白茶雾蓝','蜜桃乌龙'] },
  { id:'tb3', cat:'book', n:'复古格子精装手账本 · 附送贴纸一卷', p:29, s:'980+付款', tg:['包邮','手账'], bg:'linear-gradient(145deg,#b5c9ba,#ece4d6)', lbl:'BOOK', specs:['A6 奶油','A5 藕粉'] },
  { id:'tb4', cat:'home', n:'雾蓝磨砂保温马克杯', p:56, s:'620+付款', tg:['新品'], bg:'linear-gradient(145deg,#86a8c8,#d6e4f2)', lbl:'MUG', specs:['350ml 雾蓝','350ml 樱粉'] }
];

const MT_STORES = [
  { id:'mt1', n:'莓果茶室 · 现切果肉', tm:'约 24 分钟', fee:'配送 ¥0', prom:['满30减8','支持加冰'], bg:'linear-gradient(145deg,#ef9bb5,#f6d0d8)', lbl:'TEA',
    items:[{id:'m1',n:'莓果奶盖冰饮',p:24},{id:'m2',n:'手打柠檬绿茶',p:18},{id:'m3',n:'温热厚乳乌龙',p:20}] },
  { id:'mt2', n:'奶油小铺 · 动物奶油方盒', tm:'约 32 分钟', fee:'配送 ¥2', prom:['首单立减5'], bg:'linear-gradient(145deg,#f5b8c2,#fae4b8)', lbl:'CAKE',
    items:[{id:'m4',n:'草莓奶油方盒',p:36},{id:'m5',n:'海盐芝士卷',p:22}] },
  { id:'mt3', n:'巷口暖锅 · 关东煮热汤', tm:'约 28 分钟', fee:'配送 ¥0', prom:['夜宵营业'], bg:'linear-gradient(145deg,#f0b67e,#e89668)', lbl:'HOT',
    items:[{id:'m6',n:'暖胃关东煮拼盘',p:28},{id:'m7',n:'萝卜芝士鱼丸碗',p:19}] }
];

const DEFAULT_XHS = [
  { id:'x1', t:'傍晚窗边的像素晚霞，真的看不腻', u:'日常记', h:128, lk:128, on:false, bg:'linear-gradient(145deg,#8ab0d0,#d6b0c8 55%,#f6d2bc)', lbl:'SUNSET', bd:'切到暮色天空，刚好和桌子上的热茶配成一套。' },
  { id:'x2', t:'莓果奶盖冰饮测评！', u:'我', h:102, lk:64, on:false, bg:'linear-gradient(145deg,#f0a6be,#f7e0b8)', lbl:'DRINK', bd:'冰冰凉凉第一口太满足啦。' },
  { id:'x3', t:'把书桌收拾成奶油小窝的 3 件小物', u:'手账控', h:112, lk:215, on:false, bg:'linear-gradient(145deg,#a9c4b8,#e6e2d4)', lbl:'DESK', bd:'暖黄台灯 + 小盆垂藤 + 一本写满备忘的本子。' },
  { id:'x4', t:'睡前八音盒歌单｜安静又好眠', u:'晚风电台', h:136, lk:302, on:false, bg:'linear-gradient(145deg,#4f5b82,#9296bd)', lbl:'MUSIC', bd:'把灯调暗放一首八音盒，整晚都很安静。' }
];

const DEFAULT_WBPOSTS = [
  { id:'wp1', u:'暖灯播报', tm:'12 分钟前', txt:'今天把微信、淘宝、美团外卖、小红书和微博全部拆成独立应用啦，按需安装，桌面一直清爽～', likes:98, on:false, rp:12, cm:6 },
  { id:'wp2', u:'天气小报', tm:'1 小时前', txt:'傍晚微风很软，窗外适合放一首慢一点的八音盒。', likes:42, on:false, rp:3, cm:2 }
];

/* Lightweight approximate Chinese Lunar date display (offline, zero deps) */
function getLunarStr(d = new Date()) {
  try {
    const f = new Intl.DateTimeFormat('zh-CN-u-ca-chinese', { month:'long', day:'numeric' });
    const parts = f.formatToParts(d);
    const m = parts.find(p => p.type === 'month')?.value || '';
    const dy = parts.find(p => p.type === 'day')?.value || '';
    if (m || dy) return `农历 ${m}${dy}`;
  } catch {}
  return '';
}

/* Fresh clean state factory — ZERO personal presets, ZERO API keys */
function makeDefaultState() {
  return {
    ver: 2,
    pal: 'berry',
    env: 'night',
    lampOn: true,
    lock: { on: true, pin: '0101', lightTxt: false },
    profile: { name: '我', wxId: 'warm_lamp_01', status: '', avMedia: null, lockWp: null, homeWp: null, momCover: null },
    home: {
      pages: [DEFAULT_HOME_P1.slice(), DEFAULT_HOME_P2.slice()],
      customIcons: {}, // id -> { name, bg, imgMedia }
      heroMedia: null, m1Media: null, m2Media: null,
      avLMedia: null, avRMedia: null,
      startDate: new Date().toISOString().slice(0, 10),
      bpmTaps: 0,
      luckyIdx: 0
    },
    installed: ['tb', 'mt', 'xhs', 'wbapp', 'pancake', 'g2048', 'gms', 'gsl', 'gbj'],
    vol: { sfx: 95, voc: 100, mus: 80, muted: false },
    chatCss: '',
    keepAlive: false,
    sysNotif: false,
    chars: [],       // Empty by default — create or import JSON/PNG Tavern cards!
    rooms: [],       // Created automatically when adding/importing a card or group
    activeRoom: null,
    stickers: { mine: [], ai: [] }, // { id, name, mediaId }
    perms: {
      time: true, weather: true, schedule: true, period: false, worldbook: true,
      recall: true, photo: true, voice: true, sticker: true, redpacket: true,
      letter: true, game: true, showToolTip: false
    },
    api: {
      base: '', key: '', model: '', proxy: '',
      subBase: '', subKey: '', subModel: '',
      stream: true, temp: 0.9, maxCtx: 24,
      burstSplit: true, autoStt: false
    },
    tts: {
      enabled: false, url: 'https://api.minimaxi.com/v1/t2a_v2',
      key: '', groupId: '', model: 'speech-2.8-hd', voiceId: '', speed: 1.0,
      autoSynth: false
    },
    imgApi: {
      enabled: false, base: '', key: '', model: '', proxy: '',
      aspect: '1:1', basePrompt: '', negPrompt: '', negMode: 'native',
      refMedia: null, dailyLimit: 10, usedToday: 0, usedDate: ''
    },
    wb: { books: [] }, // [{ id, name, on, open, entries:[{id,name,keys,content,constant,on}] }]
    novel: {
      paper: 'ivory', meStyle: 'card', indent: true, hl: true,
      psz: 16, plh: 2.0, pgp: 14,
      chapters: [{ id:'c1', title:'第 1 章 · 初晴', paras:[] }],
      curChap: 'c1'
    },
    music: {
      tracks: DEFAULT_TRACKS.map(t => ({ ...t })),
      curId: 't1', mode: 0, coreMedia: null, synthBgm: true
    },
    mail: [
      { id:'ml1', dir:'in', unread:true, pp:'rule', title:'欢迎来到暖灯小屋',
        from:'暖灯邮局', sal:'展信安：', date:new Date().toISOString().slice(0,10),
        body:'这里没有预设好的台词和角色，你可以随时在「设置 → 角色卡管理」新建或导入卡片，也可以导入世界书 JSON。\n长按桌面图标能自由编辑和删除，按住底部横杠上滑就能体验多任务后台啦。' }
    ],
    moments: [],
    gallery: [],     // { id, cat:'me'|'ai', tag, mediaId, cap, ts }
    polaroids: [],   // { id, title, date, note, from, mediaId, bg }
    diary: [],       // { id, date, title, body, note }
    anniv: [{ id:'an1', title:'启程之日', date:new Date().toISOString().slice(0,10) }],
    period: { cycle: 28, lastStart: '', logs: [], note: '' },
    wallet: { balance: 520.00, bills: [] }, // { id, dir:'in'|'out', title, amt, cat, ts }
    cart: [],        // { app:'tb'|'mt', id, n, p, spec, bg, lbl }
    orders: [],      // { id, app, title, amt, status, ts }
    bag: [],         // { id, name, from, ts }
    xhsPosts: DEFAULT_XHS.map(x => ({ ...x })),
    wbPosts: DEFAULT_WBPOSTS.map(x => ({ ...x })),
    saves: {
      pancake: { day:1, coins:60, ordIdx:0, owned:{}, skyIdx:1 },
      g2048Best: 0, msBest8: null, msBest10: null, slBest: 0,
      bjChips: 100, bjWins: 0, nonoDone: [false,false,false],
      garden: { pots:[{f:0,p:24},{f:1,p:68},{f:2,p:100}], vase:[] }
    }
  };
}
