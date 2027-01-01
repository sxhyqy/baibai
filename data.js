/* 3/7 data.js — 图标、常量、权限定义与默认状态（零隐私、零写死Key） */
const SK = 'pt_glass_v1', DBN = 'pt_glass_db', STN = 'a';

const SI = {
  bk: '<path d="M15 18l-6-6 6-6"/>',
  lk: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  wx: '<path d="M20.5 11.8a8.2 8.2 0 0 1-11.8 7.3L3.8 20.3l1.1-4.8A8.2 8.2 0 1 1 20.5 11.8z"/>',
  ph: '<path d="M21 16.5v2.7a1.8 1.8 0 0 1-2 1.8A18 18 0 0 1 3.2 5.2 1.8 1.8 0 0 1 5 3.2h2.7a1.8 1.8 0 0 1 1.8 1.5l.5 2.4a1.8 1.8 0 0 1-.5 1.7L7.9 10.4a14 14 0 0 0 5.7 5.7l1.6-1.6a1.8 1.8 0 0 1 1.7-.5l2.4.5a1.8 1.8 0 0 1 1.7 2z"/>',
  mu: '<path d="M9 18V5.5L20 3.8v12.2"/><circle cx="6.5" cy="18" r="2.6"/><circle cx="17.5" cy="16" r="2.6"/>',
  st: '<circle cx="12" cy="12" r="3"/><path d="M12 2.8v2.2M12 19v2.2M4.8 4.8l1.6 1.6M17.6 17.6l1.6 1.6M2.8 12H5M19 12h2.2M4.8 19.2l1.6-1.6M17.6 6.4l1.6-1.6"/>',
  th: '<path d="M6 4.5h11.5A2 2 0 0 1 19.5 6.5v13a1.5 1.5 0 0 1-1.5 1.5H6a1.5 1.5 0 0 1-1.5-1.5V6A1.5 1.5 0 0 1 6 4.5z"/><path d="M13 4.5v6.5l2-1.5 2 1.5V4.5"/>',
  ml: '<rect x="3.5" y="6" width="17" height="12.5" rx="2.8"/><path d="M4.2 7l7.8 6 7.8-6"/>',
  pl: '<rect x="4.5" y="3.5" width="15" height="17" rx="2.5"/><rect x="7" y="6" width="10" height="9" rx="1"/><path d="M7.5 14l3-2.5 2 1.8 2-1.6 2 2.3"/>',
  dy: '<path d="M12 20h7.5M16 4.2a2.1 2.1 0 0 1 3 3L8.2 18 4.5 19l1-3.7z"/>',
  rc: '<path d="M6 3.5h12v17l-3-2-3 2-3-2-3 2z"/><path d="M9 8.5h6M9 12.5h4"/>',
  wb: '<path d="M3.5 6.5c0-1 .8-1.8 1.8-1.8H10c1.1 0 2 .9 2 2V19c0-.9-.9-1.6-2-1.6H5.3A1.8 1.8 0 0 1 3.5 15.6zM20.5 6.5c0-1-.8-1.8-1.8-1.8H14c-1.1 0-2 .9-2 2V19c0-.9.9-1.6 2-1.6h4.7a1.8 1.8 0 0 0 1.8-1.8z"/>',
  an: '<rect x="4" y="5.5" width="16" height="14.5" rx="3"/><path d="M4.5 9.8h15M8.5 3.8v3M15.5 3.8v3"/>',
  cy: '<path d="M12 3.5C8 8.8 5.8 12 5.8 15a6.2 6.2 0 0 0 12.4 0C18.2 12 16 8.8 12 3.5z"/>',
  gm: '<rect x="3" y="7" width="18" height="11" rx="5"/><path d="M8 12.5h4M10 10.5v4M16 11.5h.01M18 13.5h.01"/>',
  im: '<rect x="3.5" y="5" width="17" height="14" rx="3"/><circle cx="9" cy="10" r="1.5"/><path d="M4.5 16.5l4.8-4.2 3.8 3.2 2.8-2.4 3.6 3.4"/>',
  rp: '<rect x="5" y="3.5" width="14" height="17" rx="2.5"/><path d="M5 8.5l7 4 7-4"/><circle cx="12" cy="13" r="1.7" fill="currentColor" stroke="none"/>',
  tf: '<circle cx="12" cy="12" r="9"/><path d="M9 8.5l3 3.5 3-3.5M8.5 12.5h7M8.5 15h7M12 12v5.5"/>',
  cp: '<path d="M3.5 8.5a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2v1.8a2 2 0 0 0 0 3.4v1.8a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2v-1.8a2 2 0 0 0 0-3.4z"/><path d="M9 6.5v11" stroke-dasharray="2 2"/>',
  av: '<circle cx="12" cy="9" r="3.6"/><path d="M5 20a7 7 0 0 1 14 0"/>',
  sr: '<path d="M12 3l2.6 5.6 6.2.8-4.5 4.3 1.1 6.2L12 17l-5.4 2.9 1.1-6.2-4.5-4.3 6.2-.8z"/>',
  sm: '<circle cx="12" cy="12" r="9"/><path d="M8.5 14.2s1.3 2 3.5 2 3.5-2 3.5-2M9 10h.01M15 10h.01"/>',
  ad: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
  pl2: '<path d="M12 5v14M5 12h14"/>',
  ap: '<path d="M7 7h12l-3-3M17 17H5l3 3"/>',
  bk2: '<path d="M12 4v11m0 0l-4-4m4 4l4-4M5 20h14"/>',
  cm: '<rect x="3.5" y="6.5" width="17" height="12.5" rx="3"/><circle cx="12" cy="12.8" r="3"/>',
  sh: '<path d="M12 3l7 3v6c0 4.5-3 8.2-7 9-4-.8-7-4.5-7-9V6l7-3z"/>',
  ht: '<path d="M12 20s-7-4.5-9-8.6A5.2 5.2 0 0 1 12 6.5a5.2 5.2 0 0 1 9 4.9C19 15.5 12 20 12 20z"/>',
  bl: '<path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0"/>',
  vd: '<rect x="3" y="6" width="13" height="12" rx="3"/><path d="M16 10l5-3v10l-5-3z"/>',
  mc: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'
};

const PLAY_SVG = '<svg viewBox="0 0 24 24"><path d="M8.2 5.6c0-1 1.1-1.6 2-1l9.2 6.4c.7.5.7 1.5 0 2l-9.2 6.4c-.9.6-2 0-2-1V5.6z"/></svg>';
const PAUSE_SVG = '<svg viewBox="0 0 24 24"><rect x="6.5" y="5" width="4" height="14" rx="1.6"/><rect x="13.5" y="5" width="4" height="14" rx="1.6"/></svg>';
const PREV_SVG = '<svg viewBox="0 0 24 24"><rect x="5" y="6" width="2.4" height="12" rx="1.2"/><path d="M18.2 6.8a1 1 0 0 1 0 10.4L10 12.8a1 1 0 0 1 0-1.6l8.2-4.4z"/></svg>';
const NEXT_SVG = '<svg viewBox="0 0 24 24"><rect x="16.6" y="6" width="2.4" height="12" rx="1.2"/><path d="M5.8 6.8a1 1 0 0 0 0 10.4l8.2-4.4a1 1 0 0 0 0-1.6L5.8 6.8z"/></svg>';

const ENV_META = { day: '晴', sunset: '暮', rain: '雨', night: '夜' };

const PERM_GROUPS = [
  { label: '感知读取', items: [
    ['time', '读取当前时间', '关闭后角色不知道真实日期与时刻'],
    ['weather', '读取天气与窗景', '同步晴 / 暮 / 雨 / 夜环境'],
    ['sched', '读取今日行程', '让角色自然提到当下在做什么'],
    ['cycle', '读取经期状态', '经期中温柔提醒保暖与温饮'],
    ['wb', '读取世界书 / 日记', '自动检索常驻与关键词条目']
  ]},
  { label: '自主行为', items: [
    ['recall', '主动撤回消息', '害羞或嘴硬时可自行触发撤回'],
    ['photo', '自主拍照报备', '按每日上限调用生图接口发图'],
    ['game', '主动邀玩小游戏', '呼出聊天顶部可折叠小游戏栏'],
    ['voice', '发送语音消息', '情绪传后台，气泡外不标语气'],
    ['sticker', '发送表情包', '从 TA 的表情库自主挑选名称'],
    ['redpacket', '发 / 领红包', '私聊无手气最佳，群聊拼手气']
  ]},
  { label: '提示反馈', items: [
    ['showCall', '显示调用提示', '工具触发时在顶部轻弹一行提示']
  ]}
];

const SCHED = [
  [0, '00:00', '台灯亮着陪你'],
  [7, '07:00', '起床喝温水'],
  [9, '09:00', '整理桌面与笔记'],
  [12, '12:00', '午饭时间'],
  [14, '14:00', '读书画草图'],
  [18, '18:00', '傍晚散步看晚霞'],
  [21, '21:00', '泡杯热茶读信'],
  [23, '23:00', '暖灯上线等你']
];

const QUIZ_POOL = [
  { q: '更偏爱哪种故事结局？', a: '稳稳 HE', b: '遗憾 BE', ai: 'a' },
  { q: '更喜欢哪种心动节奏？', a: '直球热烈', b: '细水长流', ai: 'a' },
  { q: '两个人相处更像？', a: '安静并肩', b: '热闹斗嘴', ai: 'b' },
  { q: '委屈时更希望？', a: '先抱住哄', b: '先讲道理', ai: 'a' }
];

const GUESS_POOL = [
  { w: '随身听', h: '一人分一只耳机听完整条街' },
  { w: '摩天轮', h: '升到最高处时世界都安静了' },
  { w: '关东煮', h: '冬天晚上热腾腾的一小杯' },
  { w: '烟花', h: '抬头盛开，落下时空气很香' }
];

const JAR_SLIPS = [
  '今天也要偏心你一百零一次。',
  '慢慢来，台灯一直为你留着。',
  '兑换券：下次直接狠狠夸你。',
  '记得多喝温热的东西，照顾好自己。',
  '你认真折腾出来的东西都很独一无二。'
];

const DEMO_LYR = `[00:00] 暖黄台灯轻轻亮着
[00:04] 窗外吹过很软的晚风
[00:08] 现在可以自由上下滑歌词
[00:12] 也不会再被弹回底下了
[00:16] 不用着急，没有谁催着翻页
[00:20] 左边磁带慢慢转薄
[00:24] 把今天的开心绕进右边卷盘
[00:28] 安安静静分你一只耳机
[00:32] 想跟回正在唱的那一句
[00:36] 点一下右下角小胶囊就好`;

function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function nowTime() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}
function makeUid() {
  return 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

function defState() {
  const d = todayStr(), t = nowTime(), ch1 = makeUid();
  return {
    env: 'day',
    dn: 0,
    ntf: 0,
    ka: 0,
    wxTab: 'list',
    sec: { on: 1, pin: '0101', w: '晴 · 暖灯微亮' },
    pf: { me: '我', ai: 'TA', sd: d, pt: '并晃了晃小铃铛', sp: '你在小手机里与用户温柔自然地相处，说话清爽有活人感，不油腻不端架子。' },
    v: { psz: 14, plh: 1.85, pgp: 12, ind: 1, dhl: 1, paper: 'glass', meStyle: 'card', wd: 0.14, ld: 0.12, cc: '' },
    acc: { me: { s: 118, x: 0, y: -20, r: 0, l: 'front' }, ai: { s: 118, x: 0, y: -20, r: 0, l: 'front' } },
    perms: { time: true, weather: true, sched: true, cycle: true, wb: true, recall: true, photo: true, game: true, voice: true, sticker: true, redpacket: true, showCall: true },
    api: { lb: '', lk: '', lm: 'gpt-4o-mini', eb: '', ek: '', em: '', xm: 1, tu: 'https://api.minimaxi.com/v1/t2a_v2', tk: '', tg: '', tm: 'speech-2.8-hd', tv: '', ts: 1.06, tp: 0, lz: 1 },
    img: { on: 1, cap: 5, cnt: 0, dt: d, url: '', key: '', ratio: '1024x1024', base: '柔光质感，自然色调，抓拍氛围', neg: '粗硬描边，畸形手，多余手指，水印，文字', nm: 'native' },
    pro: { on: 1, min: 45, cap: 6, dt: d, cnt: 0, ts: Date.now() },
    bdg: { c: 1, m: 0, ml: 0 },
    lns: [{ a: '微信', t, x: '暖灯亮着，输入密码进来呀' }],
    chars: [
      { id: 'c1', name: 'TA', initial: 'T', tint: '#e7edf4', desc: '你的专属聊天伙伴，温柔清爽、有点小幽默。' },
      { id: 'c2', name: '林砚', initial: '砚', tint: '#f0e7ea', desc: '爱煮热茶的文学系朋友，说话慢条斯理。' },
      { id: 'c3', name: '阿夏', initial: '夏', tint: '#f3edd9', desc: '爱拍照和晚霞的元气朋友。' }
    ],
    rooms: [
      {
        id: 'p1', type: 'private', title: 'TA', members: ['c1'],
        msgs: [
          { id: makeUid(), role: 'ai', who: 'c1', kind: 'text', text: '欢迎来到 B 款玻璃小手机。表情包默认留空方便你自传，点「+」里的小游戏才会弹出顶部可折叠栏～', time: t },
          { id: makeUid(), role: 'ai', who: 'c1', kind: 'voice', emo: '温柔', text: '情绪悄悄留在后台传给语音接口，气泡表面干干净净，长按点「转文字」就能看到。', unread: true, showText: false, time: t }
        ]
      },
      {
        id: 'g1', type: 'group', title: '暖灯小分队', members: ['c1', 'c2', 'c3'],
        msgs: [
          { id: makeUid(), role: 'ai', who: 'c3', kind: 'text', text: '新群开张啦！这里发的拼手气红包会有「手气最佳」哦。', time: t }
        ]
      }
    ],
    activeCh: ch1,
    chapters: [{
      id: ch1, title: '第1章 · 暖灯',
      entries: [
        { id: makeUid(), role: 'ai', text: '窗外的晚风穿过玻璃边缘，留下一层极淡的凉意。\n「右上角 Aa 可以随时调字号（最低 11px）、行距、纸底，还有你自己的段落样式。」' },
        { id: makeUid(), role: 'me', text: '嗯，这样就一眼分得清啦。' }
      ]
    }],
    moments: [{ id: makeUid(), who: 'c1', text: '刚泡好一杯热茶，窗边光线很好。', loc: '窗边', time: t, lk: 0, ls: 1, cm: [] }],
    wb: { on: 1, e: [] },
    st: { mine: [], ai: [] },
    fav: [],
    an: [{ id: makeUid(), t: '第一天', d, y: 'c' }],
    cy: { ls: '', ln: 28, dr: 5, sh: 1, lg: [] },
    mails: [{ id: 'm0', pp: 'p-cream', wx: '#60738a', ti: '第一封慢邮', bd: '慢慢寄来的信，拆开时好像时间也会放轻一点。', st: 'ok', fr: 'TA', tm: t, rp: [] }],
    pols: [{ id: 'p0', d, ti: 'MEMORY · 01', bk: '想把这一秒的光影留下来。' }],
    dry: [{ id: 'd0', d, ti: '开机小记', bd: '把桌面、微信、剧场、点歌台和慢邮都收进这层丝滑玻璃里了。', ns: [] }],
    dict: [['约定暗号', '收进只有我和你懂的小梗。']],
    stk: ['记得多喝温水，照顾好自己。'],
    td: [['摇一次幸运玻璃罐', 0], ['寄一封慢邮信', 0]],
    md: {},
    cp: [{ d: '2027-02-01', t: '一个月后的今天，希望一切都很顺心。' }],
    vl: { tea: 520, cp: 8, lg: [d + ' · 初始小金库 +¥520'] },
    ns: [{ id: makeUid(), t: 'Kelivo / 酒馆世界书可直接导入「世界书」。', tm: t }],
    tr: [],
    ct: 'demo'
  };
}
