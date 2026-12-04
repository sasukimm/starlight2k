/* 星光千禧 · 港星經理人 — 靜態資料 */
window.DATA = (function () {
  const SK = ['sing', 'act', 'dance', 'talk', 'charm'];
  const SKN = { sing: '歌藝', act: '演技', dance: '舞蹈', talk: '口才', charm: '魅力', mandarin: '普通話' };

  // ---------- 可簽約藝人 ----------
  // avail: 可簽約的週數 t（0 = 遊戲開始）；company: 之前所屬
  const ARTISTS = [
    { id: 'joey', name: '容祖兒', en: 'Joey', g: 'F', age: 19, color: '#ff7eb3', type: '歌手',
      tag: '倔強嘅新秀', bio: '新秀出身嘅十九歲女仔，外表硬朗其實好怕醜。一開聲就有爆發力，係未經打磨嘅鑽石。',
      st: { sing: 175, act: 65, dance: 115, talk: 75, charm: 135 }, mandarin: 15, fame: 220,
      pot: { sing: 1.35, act: 0.9, dance: 1.1, talk: 0.95, charm: 1.15 },
      avail: 0, fee: 0, pre: 0, company: '自由身', starter: true,
      songs: ['抱抱', '心淡', '明日恩典', '我的驕傲', '怯', '揮著翅膀的女孩', '破相', '烈女'] },
    { id: 'miriam', name: '楊千嬅', en: 'Miriam', g: 'F', age: 25, color: '#5cc8ff', type: '全能',
      tag: '硬頸小鳥', bio: '傻得可愛又硬頸，心口掛個「勇」字。熱愛唱歌、舞台劇同電影，係越挫越勇嘅真性情歌手。',
      st: { sing: 185, act: 165, dance: 95, talk: 155, charm: 140 }, mandarin: 20, fame: 360,
      pot: { sing: 1.18, act: 1.22, dance: 0.9, talk: 1.1, charm: 1.08 },
      avail: 0, fee: 0, pre: 0, company: '自由身', starter: true,
      songs: ['少女的祈禱', '可惜我是水瓶座', '勇', '小城大事', '野孩子', '再見二丁目'] },
    { id: 'eason', name: '陳奕迅', en: 'Eason', g: 'M', age: 25, color: '#ff9f43', type: '歌手',
      tag: '扮傻嘅天才', bio: '新秀冠軍、曾留學英國讀建築。唱功極佳又鬼馬幽默，心底卻渴望憑實力證明自己。',
      st: { sing: 230, act: 110, dance: 70, talk: 185, charm: 125 }, mandarin: 35, fame: 380,
      pot: { sing: 1.32, act: 1.0, dance: 0.8, talk: 1.15, charm: 1.0 },
      avail: 0, fee: 0, pre: 0, company: '自由身', starter: true,
      songs: ['K歌之王', '單車', '人來人往', '明年今日', '夕陽無限好', '浮誇', '葡萄成熟時'] },
    { id: 'charlene', name: '蔡卓妍', en: 'Charlene', g: 'F', age: 18, color: '#ffd23f', type: '全能',
      tag: '鬼馬開心果', bio: '十八歲，笑聲好大、成日甩甩漏漏，但鏡頭感一流。佢話自己嘅目標係「下一站天后」。',
      st: { sing: 115, act: 130, dance: 135, talk: 150, charm: 165 }, mandarin: 20, fame: 320,
      pot: { sing: 1.05, act: 1.15, dance: 1.1, talk: 1.2, charm: 1.25 },
      avail: 6, fee: 120000, pre: 30, company: '自由身',
      songs: ['明愛暗戀補習社', '戀愛大過天', '下一站天后', '女校男生', '眼紅紅'] },
    { id: 'denise', name: '何韻詩', en: 'Denise', g: 'F', age: 23, color: '#a77bff', type: '歌手',
      tag: '型格創作人', bio: '新秀冠軍，曾跟天后師傅學藝。中性打扮、好有主見，想做屬於自己嘅音樂同舞台。',
      st: { sing: 195, act: 80, dance: 145, talk: 105, charm: 130 }, mandarin: 20, fame: 420,
      pot: { sing: 1.25, act: 0.95, dance: 1.2, talk: 1.0, charm: 1.08 },
      avail: 10, fee: 160000, pre: 40, company: '寰宇唱片',
      songs: ['艷光四射', '圓舞曲', '勞斯萊斯', '光明會', '詩情畫意'] },
    { id: 'leo', name: '古巨基', en: 'Leo', g: 'M', age: 27, color: '#6ee7a8', type: '全能',
      tag: '好好先生', bio: '斯文勤力嘅讀書人，唱歌主持樣樣得，但成日俾人話「冇型冇性格」。',
      st: { sing: 260, act: 160, dance: 150, talk: 270, charm: 180 }, mandarin: 30, fame: 1500,
      pot: { sing: 1.1, act: 1.0, dance: 1.0, talk: 1.25, charm: 1.0 },
      avail: 18, fee: 350000, pre: 75, company: '天星製作',
      songs: ['愛得太遲', '大雄', '必殺技', '好戲之人', '勁歌'] },
    { id: 'cecilia', name: '張栢芝', en: 'Cecilia', g: 'F', age: 20, color: '#ff5d6c', type: '演員',
      tag: '率直嘅電影新星', bio: '喜劇電影出道，真性情、衝動、敢愛敢恨。演技有天分，最想證明自己唔係靠樣。',
      st: { sing: 120, act: 260, dance: 100, talk: 130, charm: 330 }, mandarin: 30, fame: 1500,
      pot: { sing: 0.9, act: 1.35, dance: 0.9, talk: 0.95, charm: 1.2 },
      avail: 36, fee: 500000, pre: 120, company: '星皇娛樂',
      songs: ['星語心願', '任何天氣', '願望樹'] },
    { id: 'gigi', name: '梁詠琪', en: 'Gigi', g: 'F', age: 24, color: '#3ee0d0', type: '全能',
      tag: '短髮清新女神', bio: '模特兒出身，一剪短髮全城跟風。清新形象打入台灣，夢想喺華語市場發光。',
      st: { sing: 210, act: 170, dance: 120, talk: 140, charm: 310 }, mandarin: 55, fame: 1800,
      pot: { sing: 1.1, act: 1.05, dance: 1.0, talk: 1.0, charm: 1.25 },
      avail: 46, fee: 580000, pre: 140, company: '寰宇唱片',
      songs: ['短髮', '膽小鬼', '花火', '給自己的情書', '高妹正傳'] },
    { id: 'nicholas', name: '謝霆鋒', en: 'Nicholas', g: 'M', age: 20, color: '#2fb6a6', type: '全能',
      tag: '反叛搖滾仔', bio: '自己作曲彈結他，講嘢直、要求極高。佢想拍動作片親身上陣，用作品證明自己。',
      st: { sing: 290, act: 230, dance: 160, talk: 120, charm: 340 }, mandarin: 45, fame: 2800,
      pot: { sing: 1.15, act: 1.2, dance: 1.0, talk: 0.9, charm: 1.15 },
      avail: 58, fee: 850000, pre: 190, company: '星皇娛樂',
      songs: ['活著Viva', '黃種人', '潛龍勿用', '因為愛所以愛', '玉蝴蝶'] },
    { id: 'louis', name: '古天樂', en: 'Louis', g: 'M', age: 28, color: '#d9a066', type: '演員',
      tag: '曬黑型男', bio: '古裝小生出身，曬黑轉型。講嘢少但重義氣，低調做善事，想由電視轉戰大銀幕。',
      st: { sing: 130, act: 330, dance: 130, talk: 140, charm: 310 }, mandarin: 35, fame: 2500,
      pot: { sing: 0.9, act: 1.25, dance: 1.0, talk: 0.95, charm: 1.15 },
      avail: 68, fee: 800000, pre: 180, company: '無綫藝員',
      songs: ['寶貝', '男人最痛', '我的天'] },
    { id: 'sammi', name: '鄭秀文', en: 'Sammi', g: 'F', age: 27, color: '#ff4fd8', type: '全能',
      tag: '舞台女王', bio: '樂壇舞台女王兼喜劇票房保證。完美主義、對自己好嚴格，壓力大時要有人陪佢喘口氣。',
      st: { sing: 330, act: 300, dance: 370, talk: 230, charm: 320 }, mandarin: 35, fame: 3800,
      pot: { sing: 1.1, act: 1.15, dance: 1.2, talk: 1.0, charm: 1.1 },
      avail: 82, fee: 1200000, pre: 250, company: '星皇娛樂',
      songs: ['眉飛色舞', '插曲', '捨得', '終身美麗', 'Ding Dong', '我們都是這樣長大的'] },
    { id: 'kelly', name: '陳慧琳', en: 'Kelly', g: 'F', age: 27, color: '#c6b6ff', type: '歌手',
      tag: '優雅天后', bio: '讀設計出身，外表高貴其實好隨和搞笑。對舞台要求完美，目標係紅館同年度女歌手。',
      st: { sing: 350, act: 200, dance: 330, talk: 210, charm: 360 }, mandarin: 50, fame: 3600,
      pot: { sing: 1.15, act: 1.0, dance: 1.15, talk: 1.0, charm: 1.15 },
      avail: 92, fee: 1200000, pre: 260, company: '天星製作',
      songs: ['記事本', '花花宇宙', '戀愛情色', '不如跳舞', '最愛'] },
  ];

  // ---------- 純對手（不可簽）----------
  const RIVALS = [
    { id: 'andy', name: '劉德華', g: 'M', color: '#e8c35a', company: '天王', type: '全能', st: { sing: 520, act: 560, dance: 400, talk: 430, charm: 620 }, fame: 8500, songs: ['男人哭吧不是罪', '練習', '今天', '愛你一萬年'], tv: false, film: true },
    { id: 'jacky', name: '張學友', g: 'M', color: '#c9a64b', company: '天王', type: '歌手', st: { sing: 740, act: 400, dance: 300, talk: 380, charm: 450 }, fame: 8000, songs: ['我等到花兒也謝了', '用餘生去愛', '心如刀割'], film: true },
    { id: 'aaron', name: '郭富城', g: 'M', color: '#b6a2e8', company: '天王', type: '全能', st: { sing: 430, act: 420, dance: 680, talk: 360, charm: 560 }, fame: 7400, songs: ['狂野之城', '對你愛不完', '唱這歌'], film: true },
    { id: 'leon', name: '黎明', g: 'M', color: '#9ec7ff', company: '天王', type: '全能', st: { sing: 450, act: 430, dance: 420, talk: 350, charm: 640 }, fame: 7500, songs: ['情深說話未曾講', '那有一天不想你', '夏日傾情'], film: true },
    { id: 'faye', name: '王菲', g: 'F', color: '#e6e6ff', company: '天后', type: '歌手', st: { sing: 720, act: 380, dance: 300, talk: 220, charm: 560 }, fame: 8200, songs: ['笑忘書', '流年', '紅豆', '暗湧'], film: false },
    { id: 'tony', name: '梁朝偉', g: 'M', color: '#a0a0a0', company: '影帝', type: '演員', st: { sing: 200, act: 780, dance: 200, talk: 260, charm: 560 }, fame: 6800, songs: [], film: true, noSing: true },
    { id: 'carina', name: '劉嘉玲', g: 'F', color: '#d29be0', company: '影后', type: '演員', st: { sing: 220, act: 600, dance: 260, talk: 330, charm: 520 }, fame: 5200, songs: [], film: true, noSing: true },
    { id: 'gillian', name: '鍾欣桐', g: 'F', color: '#ffb3c7', company: '星皇娛樂', type: '全能', st: { sing: 120, act: 150, dance: 150, talk: 140, charm: 220 }, fame: 300, songs: ['一時無兩', '我很想愛他', '飛'], debut: 48 },
    { id: 'alex', name: '方力申', g: 'M', color: '#7fd1ff', company: '寰宇唱片', type: '歌手', st: { sing: 190, act: 130, dance: 120, talk: 120, charm: 230 }, fame: 400, songs: ['好好戀愛', '奇洛李維斯回信', '我的最愛'] },
    { id: 'raymond', name: '林峯', g: 'M', color: '#8fbf8f', company: '無綫藝員', type: '演員', st: { sing: 150, act: 300, dance: 160, talk: 150, charm: 340 }, fame: 1200, songs: [], tv: true, noSing: true },
    { id: 'roger', name: '郭晉安', g: 'M', color: '#b0956b', company: '無綫藝員', type: '演員', st: { sing: 160, act: 480, dance: 140, talk: 300, charm: 300 }, fame: 2400, songs: [], tv: true, noSing: true },
    { id: 'jessica', name: '宣萱', g: 'F', color: '#e5a5a5', company: '無綫藝員', type: '演員', st: { sing: 140, act: 470, dance: 160, talk: 280, charm: 330 }, fame: 2600, songs: [], tv: true, noSing: true },
    { id: 'ada', name: '蔡少芬', g: 'F', color: '#e0b0ff', company: '無綫藝員', type: '演員', st: { sing: 130, act: 420, dance: 200, talk: 260, charm: 380 }, fame: 2300, songs: [], tv: true, noSing: true },
  ];

  const NPC = {
    me: { name: '{me}', color: '#ffe08a' },
    may: { name: '阿May', color: '#9fc5ff', img: 'may' },
    boss: { name: '霍老闆', color: '#e3b04b', img: 'boss' },
    narr: { name: '', color: '#ffffff' },
  };

  // ---------- 課程 ----------
  const COURSES = [
    { id: 'vocal', name: '聲樂課', icon: '🎤', bg: 'vocal', cost: 2000, gain: { sing: 1 }, sta: 12, str: 6, desc: '歌藝↑' },
    { id: 'acting', name: '演技班', icon: '🎭', bg: 'studio_tv', cost: 2500, gain: { act: 1 }, sta: 12, str: 7, desc: '演技↑' },
    { id: 'dancec', name: '舞蹈課', icon: '💃', bg: 'dance', cost: 2000, gain: { dance: 1 }, sta: 16, str: 5, desc: '舞蹈↑ 體力消耗大' },
    { id: 'hostc', name: '主持訓練', icon: '🗣', bg: 'radio', cost: 1800, gain: { talk: 1 }, sta: 8, str: 6, desc: '口才↑' },
    { id: 'image', name: '形象設計', icon: '✨', bg: 'photo', cost: 4000, gain: { charm: 1 }, sta: 6, str: 3, desc: '魅力↑' },
    { id: 'gym', name: '健身室', icon: '🏋', bg: 'dance', cost: 1200, gain: { dance: 0.45, charm: 0.45 }, sta: 10, str: -4, desc: '舞蹈·魅力小↑ 減壓' },
    { id: 'mandarin', name: '普通話班', icon: '📖', bg: 'vocal', cost: 1500, gain: { mandarin: 1, talk: 0.3 }, sta: 6, str: 5, desc: '普通話↑ 內地通告需要' },
  ];
  const RESTS = [
    { id: 'rest', name: '休息', icon: '☕', bg: 'rooftop', cost: 0, sta: -30, str: -12, desc: '回復體力' },
    { id: 'holiday', name: '放假', icon: '🛍', bg: 'mall', cost: 3000, sta: -15, str: -28, aff: 2, desc: '大減壓力·好感↑' },
  ];

  // ---------- 通告模板 ----------
  // tier: 0..4；w: 能力權重；days: 需要成功日數；dl: 期限(週)；rel: 關係部門；rec: 成就 key；aud: 需要試鏡
  const JOBS = [
    { k: 'mall', name: '商場騷', tier: 0, w: { sing: .4, dance: .3, charm: .3 }, days: 1, dl: 2, pay: 8000, fame: 18, rel: 'media', bg: 'mall', sta: 10, str: 6, icon: '🎪',
      clients: ['新城市廣場', '時代廣場', '奧海城', '德福廣場', '新港中心'] },
    { k: 'radio', name: '電台訪問', tier: 0, w: { talk: .6, sing: .4 }, days: 1, dl: 2, pay: 5000, fame: 15, rel: 'media', bg: 'radio', sta: 6, str: 5, icon: '📻',
      clients: ['叱咤903', '新城娛樂台', '商台雷霆881', '港台二台'] },
    { k: 'mag', name: '雜誌拍攝', tier: 0, w: { charm: .8, talk: .2 }, days: 1, dl: 2, pay: 7000, fame: 20, rel: 'media', bg: 'photo', sta: 7, str: 4, icon: '📸',
      clients: ['《Yeah!》', '《東周報》', '《明星週刊》', '《3週刊》', '《新Monday》'] },
    { k: 'variety', name: '綜藝嘉賓', tier: 1, w: { talk: .5, charm: .3, dance: .2 }, days: 1, dl: 2, pay: 12000, fame: 40, rel: 'tv', bg: 'studio_tv', sta: 10, str: 8, icon: '📺', rec: 'variety',
      clients: ['《勁歌金曲》', '《獎門人》', '《超級無敵獎門人》', '《一筆OUT消》', '《K-100》'] },
    { k: 'ads', name: '廣告代言', tier: 1, w: { charm: .7, act: .3 }, days: 2, dl: 3, pay: 60000, fame: 70, rel: 'media', bg: 'photo', sta: 10, str: 8, icon: '💄', rec: 'ads', aud: true,
      clients: ['維他檸檬茶', '珍寶珠', '屈臣氏蒸餾水', '寶礦力', '某洗頭水', '電訊盈科', '和記橙'] },
    { k: 'dramaS', name: '電視劇配角', tier: 1, w: { act: .7, charm: .3 }, days: 5, dl: 3, pay: 50000, fame: 90, rel: 'tv', bg: 'studio_tv', sta: 12, str: 8, icon: '🎬', rec: 'drama', drama: 0.6,
      clients: ['《創世紀II》', '《妙手仁心》', '《談判專家》', '《衝上雲霄》', '《戇夫成龍》', '《金裝四大才子》'] },
    { k: 'host', name: '節目主持', tier: 2, w: { talk: .7, charm: .3 }, days: 4, dl: 3, pay: 70000, fame: 110, rel: 'tv', bg: 'studio_tv', sta: 10, str: 9, icon: '🎙', rec: 'host', aud: true,
      clients: ['《星光熠熠勁爆頒獎禮》', '《娛樂直播》', '《至Net小人類》', '《週末任你點》'] },
    { k: 'stage', name: '舞台劇', tier: 2, w: { act: .5, sing: .3, talk: .2 }, days: 6, dl: 4, pay: 60000, fame: 120, rel: 'film', bg: 'stage', sta: 13, str: 10, icon: '🎭', rec: 'stage', aud: true,
      clients: ['《劍雪浮生》', '《我愛萬人迷》', '《煙花之城》', '《一屋寶貝》'] },
    { k: 'filmS', name: '電影配角', tier: 2, w: { act: .7, charm: .3 }, days: 6, dl: 4, pay: 120000, fame: 150, rel: 'film', bg: 'filmset', sta: 14, str: 10, icon: '🎞', rec: 'film', film: 0.6, aud: true,
      clients: ['《少林足球》', '《嚦咕嚦咕新年財》', '《新紮師兄》', '《麥兜故事》', '《向左走向右走》'] },
    { k: 'dramaL', name: '電視劇主角', tier: 3, w: { act: .65, charm: .35 }, days: 8, dl: 4, pay: 180000, fame: 260, rel: 'tv', bg: 'studio_tv', sta: 14, str: 10, icon: '🎬', rec: 'dramaLead', drama: 1, aud: true,
      clients: ['《尋秦記》', '《倚天屠龍記》', '《洛神》', '《天地男兒》', '《帝女花》', '《男親女愛》'] },
    { k: 'adsB', name: '大型代言', tier: 3, w: { charm: .8, act: .2 }, days: 2, dl: 3, pay: 280000, fame: 200, rel: 'media', bg: 'photo', sta: 10, str: 10, icon: '💎', rec: 'ads', aud: true,
      clients: ['某國際化妝品', '某名牌手錶', '某手提電話', '某運動品牌', '某信用卡'] },
    { k: 'filmL', name: '電影主角', tier: 3, w: { act: .7, charm: .3 }, days: 10, dl: 5, pay: 450000, fame: 380, rel: 'film', bg: 'filmset', sta: 15, str: 12, icon: '🎞', rec: 'filmLead', film: 1, aud: true,
      clients: ['《孤男寡女》', '《瘦身男女》', '《無間道》', '《忘不了》', '《大隻佬》', '《龍虎門》', '《新警察故事》'] },
    { k: 'mainland', name: '內地登台', tier: 2, w: { sing: .5, charm: .3, talk: .2 }, days: 3, dl: 3, pay: 160000, fame: 90, rel: 'media', bg: 'airport', sta: 18, str: 12, icon: '✈', rec: 'mainland', mandarin: 40,
      clients: ['上海', '北京', '廣州', '深圳', '成都', '台北', '新加坡'] },
    { k: 'award_show', name: '頒獎禮表演', tier: 3, w: { sing: .5, dance: .5 }, days: 2, dl: 2, pay: 90000, fame: 220, rel: 'tv', bg: 'award', sta: 15, str: 10, icon: '🏆',
      clients: ['《勁歌金曲季選》', '《新城勁爆頒獎禮》', '《台慶》'] },
  ];
  const TIER_FAME = [0, 500, 1300, 2600, 4500];
  const TIER_DIFF = [110, 200, 300, 400, 520];
  const TIER_REL = [0, 10, 25, 40, 55];

  // ---------- 城市地點（精準對應香港立體地圖地標位置） ----------
  const PLACES = [
    { id: 'tv', name: '電視城', x: 28, y: 27, bg: 'tvstation', icon: '📡', desc: '拜訪監製，提升電視台關係' },
    { id: 'record', name: '唱片公司', x: 67, y: 47, bg: 'studio_rec', icon: '💿', desc: '同唱片公司打好關係，接唱片約' },
    { id: 'film', name: '電影公司', x: 74, y: 20, bg: 'filmset', icon: '🎥', desc: '同電影公司打好關係' },
    { id: 'press', name: '報館', x: 52, y: 36, bg: 'press', icon: '📰', desc: '同傳媒打好關係／處理負面新聞' },
    { id: 'cafe', name: '茶餐廳', x: 43, y: 72, bg: 'chachaanteng', icon: '☕', desc: '收風打探行情，偶遇未簽約巨星' },
    { id: 'bar', name: '蘭桂坊', x: 64, y: 76, bg: 'bar', icon: '🍸', desc: '應酬交際，拓展業界人脈' },
    { id: 'mall', name: '商場', x: 86, y: 56, bg: 'mall', icon: '🛍', desc: '買禮物送俾藝人' },
    { id: 'bank', name: '銀行', x: 24, y: 54, bg: 'harbour', icon: '🏦', desc: '借貸／還款' },
    { id: 'coli', name: '紅館', x: 86, y: 30, bg: 'coliseum', icon: '🏟', desc: '預訂演唱會場地' },
    { id: 'airport', name: '機場', x: 11, y: 38, bg: 'airport', icon: '✈', desc: '內地／台灣華語巡迴市場' },
  ];

  const GIFTS = [
    { id: 'flower', name: '花束', price: 500, aff: 3, str: -2 },
    { id: 'cake', name: '芝士蛋糕', price: 300, aff: 2, str: -3 },
    { id: 'cd', name: '外國唱片', price: 800, aff: 3, str: -2, like: ['eason', 'denise', 'nicholas', 'joey'] },
    { id: 'watch', name: '名錶', price: 12000, aff: 10, str: -4 },
    { id: 'bag', name: '名牌手袋', price: 9000, aff: 9, str: -4, like: ['sammi', 'kelly', 'cecilia', 'gigi'] },
    { id: 'game', name: 'PS2 遊戲機', price: 2800, aff: 6, str: -6, like: ['charlene', 'eason', 'louis'] },
    { id: 'spa', name: '水療套票', price: 4000, aff: 4, str: -15 },
  ];

  const OFFICES = [
    { lv: 1, name: '星光海景工作室', slots: 4, rent: 8000, train: 1.0, strCut: 0, bg: 'office_harbour', desc: '最多可簽 4 名藝人｜基本訓練效率' },
    { lv: 2, name: '灣仔商業大廈', slots: 4, rent: 22000, train: 1.18, strCut: 1, bg: 'office2', cost: 350000, pre: 70, desc: '訓練效率 +18%｜每日壓力減輕｜公司形象提升' },
    { lv: 3, name: '中環甲級寫字樓', slots: 4, rent: 50000, train: 1.35, strCut: 2, bg: 'office3', cost: 1100000, pre: 200, studio: true, desc: '訓練效率 +35%｜自設錄音排練室（唱片成本減半）' },
  ];

  const VENUES = [
    { id: 'kitec', name: '九龍灣國際展貿中心', fame: 1800, cost: 250000, seats: 3000, price: 380, prep: 6, rec: 'concert' },
    { id: 'qe', name: '伊利沙伯體育館', fame: 3000, cost: 600000, seats: 3500 * 2, price: 450, prep: 8, rec: 'concert' },
    { id: 'coli', name: '紅磡體育館', fame: 4500, cost: 1500000, seats: 12500 * 3, price: 480, prep: 10, rec: 'coliseum' },
  ];

  const SONG_A = ['午夜', '最後', '寂寞', '快樂', '天使', '少女', '城市', '夏日', '眼淚', '星光', '香港', '第一次', '明日', '紅色', '透明', '霓虹', '雨中', '告別', '傻瓜', '彩虹'];
  const SONG_B = ['之歌', '的祈禱', '情人', '派對', '心事', '旅程', '日記', '戀曲', '煙花', '告白', '街角', '來信', '探戈', '週末', '約定', '童話', '天空', '密碼'];

  const NEWS_HIST = {
    0: '千禧年降臨！全城倒數，千禧蟲並未令電腦大亂。',
    6: '樂壇新人輩出，「新秀」出身歌手備受唱片公司追捧。',
    20: '暑假檔期電影票房火熱，喜劇片大收。',
    46: '年尾各大頒獎禮爭奪戰開始，傳媒猜測今屆大熱。',
    52: '少女組合熱潮席捲全港，校園人人識唱。',
    80: '盜版VCD猖獗，唱片業界聯署要求政府打擊。',
    100: '韓流開始吹到香港，韓劇收視高企。',
    130: '一場罕見嘅非典型肺炎喺香港爆發，全城戴口罩，娛樂圈大量活動取消。',
    140: '疫情受控，世衛將香港從疫區名單剔除，娛樂圈重新起動。',
    150: 'CEPA 簽署、內地自由行開放，內地市場大門打開！',
    186: '年度頒獎禮季節又到，邊位能夠稱霸樂壇？',
  };

  return { SK, SKN, ARTISTS, RIVALS, NPC, COURSES, RESTS, JOBS, TIER_FAME, TIER_DIFF, TIER_REL, PLACES, GIFTS, OFFICES, VENUES, SONG_A, SONG_B, NEWS_HIST };
})();
