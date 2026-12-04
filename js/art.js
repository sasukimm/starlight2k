/* 星光千禧 · 港星經理人 — 美術資源、插畫場景與 Q 版人物渲染器 */
window.ART = (function () {
  const BG_FILES = {
    title: 'assets/bg/title.jpg',
    office: 'assets/bg/office.jpg',
    office_harbour: 'assets/bg/office_harbour.jpg',
    office2: 'assets/bg/office2.jpg',
    office3: 'assets/bg/office3.jpg',
    citymap: 'assets/bg/citymap.jpg',
    chachaanteng: 'assets/bg/chachaanteng.jpg',
    studio_rec: 'assets/bg/studio_rec.jpg',
    studio_tv: 'assets/bg/studio_tv.jpg',
    filmset: 'assets/bg/filmset.jpg',
    stage: 'assets/bg/stage.jpg',
    coliseum: 'assets/bg/coliseum.jpg',
    mall: 'assets/bg/mall.jpg',
    radio: 'assets/bg/radio.jpg',
    award: 'assets/bg/award.jpg',
    vocal: 'assets/bg/studio_rec.jpg',
    dance: 'assets/bg/stage.jpg',
    photo: 'assets/bg/studio_tv.jpg',
    rooftop: 'assets/bg/chachaanteng.jpg',
    harbour: 'assets/bg/title.jpg',
    street: 'assets/bg/filmset.jpg',
    press: 'assets/bg/studio_tv.jpg',
    bar: 'assets/bg/chachaanteng.jpg',
    airport: 'assets/bg/mall.jpg',
    tvstation: 'assets/bg/studio_tv.jpg',
  };

  const PORTRAIT_FILES = {
    joey: 'assets/portraits/joey.jpg',
    charlene: 'assets/portraits/charlene_alt.png',
    denise: 'assets/portraits/denise_alt.png',
    miriam: 'assets/portraits/miriam.jpg',
    eason: 'assets/portraits/eason.jpg',
    leo: 'assets/portraits/leo.png',
    gigi: 'assets/portraits/gigi.jpg',
    cecilia: 'assets/portraits/cecilia.jpg',
    nicholas: 'assets/portraits/nicholas.jpg',
    sammi: 'assets/portraits/sammi.jpg',
    kelly: 'assets/portraits/kelly.jpg',
    louis: 'assets/portraits/louis.jpg',
    may: 'assets/portraits/may.png',
    me: 'assets/portraits/me.png',
    coach: 'assets/portraits/coach.png',
  };

  const SD_FILES = {
    joey: { sit: 'assets/sd/sd_joey_sit.png', work: 'assets/sd/sd_joey_idle.png', idle: 'assets/sd/sd_joey_idle.png' },
    miriam: { sit: 'assets/sd/sd_miriam_sit.png', work: 'assets/sd/sd_miriam_idle.png', idle: 'assets/sd/sd_miriam_idle.png' },
    me: { sit: 'assets/sd/sd_manager_sit.png', work: 'assets/sd/sd_manager_idle.png', idle: 'assets/sd/sd_manager_idle.png' },
    may: { sit: 'assets/sd/sd_assistant_sit.png', work: 'assets/sd/sd_assistant_idle.png', idle: 'assets/sd/sd_assistant_idle.png' },
  };

  // 角色外觀設定（用於 Q 版人物及未有位圖立繪嘅角色）
  const LOOKS = {
    joey:     { skin: '#ffe0cc', hair: '#6b3e26', hairStyle: 'bob_side', top: '#f5d061', jacket: '#ffffff', acc: 'mic', blush: true },
    charlene: { skin: '#ffe4d4', hair: '#23191e', hairStyle: 'long_bangs', top: '#ffe066', jacket: '#ff8fab', acc: 'star', blush: true },
    denise:   { skin: '#f9d8c4', hair: '#1d1d28', hairStyle: 'short_cool', top: '#f4f4f8', jacket: '#232438', acc: 'guitar', blush: false },
    miriam:   { skin: '#ffe2d0', hair: '#2e1c38', hairStyle: 'med_wave', top: '#7bdff2', jacket: '#5390d9', acc: 'bird', blush: true },
    eason:    { skin: '#f5cfb3', hair: '#241c18', hairStyle: 'curly_messy', top: '#ff9f43', jacket: '#3d348b', acc: 'glasses', blush: false },
    leo:      { skin: '#fbe0ce', hair: '#22262e', hairStyle: 'neat_part', top: '#e8f1f5', jacket: '#4a7c9b', acc: 'headphones', blush: false },
    gigi:     { skin: '#ffe6d8', hair: '#262028', hairStyle: 'pixie', top: '#ffffff', jacket: '#64dfdf', acc: 'note', blush: true },
    cecilia:  { skin: '#ffe6da', hair: '#1f181b', hairStyle: 'long_wave', top: '#e63946', jacket: '#9d0208', acc: 'clapper', blush: true },
    nicholas: { skin: '#f3ccb0', hair: '#1b1d24', hairStyle: 'spiky', top: '#2b2d42', jacket: '#14151c', acc: 'guitar', blush: false },
    sammi:    { skin: '#ffe3d3', hair: '#3b1e36', hairStyle: 'sleek_bob', top: '#ff4fd8', jacket: '#7209b7', acc: 'sparkle', blush: true },
    kelly:    { skin: '#ffe6d8', hair: '#1f1c24', hairStyle: 'long_straight', top: '#e2d9ff', jacket: '#9d8df1', acc: 'crown', blush: true },
    louis:    { skin: '#c68b59', hair: '#171717', hairStyle: 'crop', top: '#ffffff', jacket: '#3a5a78', acc: 'sunglasses', blush: false },
    me:       { skin: '#f6d2b8', hair: '#1e2028', hairStyle: 'neat_part', top: '#ffffff', jacket: '#2c3345', acc: 'tie', blush: false },
    may:      { skin: '#ffe3d2', hair: '#1d222b', hairStyle: 'ponytail', top: '#ccf2e3', jacket: '#222834', acc: 'glasses_clip', blush: true },
    boss:     { skin: '#ecc1a1', hair: '#555863', hairStyle: 'slick', top: '#2b2118', jacket: '#1b1612', acc: 'gold_glasses', blush: false },
  };

  const bgCache = {};
  const portraitCache = {};

  function svgUri(svg) {
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg.replace(/\s+/g, ' ').trim());
  }

  // ---------- 精緻動畫背景 SVG（補足千禧香港特色場景） ----------
  function buildSceneSvg(key) {
    const defs = `
      <defs>
        <linearGradient id="skyNight" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#0b1026"/><stop offset="55%" stop-color="#1c254b"/><stop offset="100%" stop-color="#3a2952"/>
        </linearGradient>
        <linearGradient id="skySunset" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#2b1e4a"/><stop offset="45%" stop-color="#9e3d64"/><stop offset="80%" stop-color="#f2845c"/><stop offset="100%" stop-color="#ffd166"/>
        </linearGradient>
        <linearGradient id="skyDay" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#3a86ff"/><stop offset="60%" stop-color="#8ecae6"/><stop offset="100%" stop-color="#e0fbfc"/>
        </linearGradient>
        <linearGradient id="woodFloor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#8d5b3c"/><stop offset="100%" stop-color="#563420"/>
        </linearGradient>
        <filter id="glow"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>`;

    let body = '';
    if (key === 'street') {
      // 旺角彌敦道霓虹夜景
      body = `<rect width="1280" height="720" fill="url(#skyNight)"/>
        <g fill="#12162e">
          <rect x="0" y="60" width="260" height="520"/><rect x="250" y="110" width="180" height="470"/>
          <rect x="850" y="80" width="200" height="500"/><rect x="1030" y="40" width="250" height="540"/>
          <rect x="430" y="180" width="420" height="400" fill="#171d3a"/>
        </g>
        <polygon points="0,560 1280,560 1280,720 0,720" fill="#141322"/>
        <polygon points="480,560 800,560 1120,720 160,720" fill="#1e1c30"/>
        <g filter="url(#glow)" stroke-width="4" fill="none">
          <rect x="190" y="150" width="220" height="70" rx="8" stroke="#ff2e93" fill="#ff2e9322"/>
          <rect x="280" y="250" width="190" height="60" rx="8" stroke="#00f5d4" fill="#00f5d422"/>
          <rect x="780" y="130" width="250" height="78" rx="8" stroke="#ffd166" fill="#ffd16622"/>
          <rect x="740" y="240" width="210" height="64" rx="8" stroke="#ff5d8f" fill="#ff5d8f22"/>
          <rect x="330" y="340" width="170" height="54" rx="6" stroke="#fee440" fill="#fee44022"/>
          <rect x="790" y="335" width="190" height="56" rx="6" stroke="#72efdd" fill="#72efdd22"/>
          <circle cx="640" cy="260" r="46" stroke="#ff70a6" fill="#ff70a622"/>
        </g>
        <g opacity="0.38" filter="url(#glow)">
          <ellipse cx="420" cy="650" rx="140" ry="16" fill="#ff2e93"/>
          <ellipse cx="830" cy="665" rx="160" ry="18" fill="#ffd166"/>
          <ellipse cx="640" cy="635" rx="120" ry="14" fill="#00f5d4"/>
        </g>
        <!-- 紅色小巴シルエット -->
        <g transform="translate(520,495)">
          <rect x="0" y="20" width="170" height="62" rx="12" fill="#e63946"/>
          <rect x="4" y="6" width="162" height="24" rx="8" fill="#f4e285"/>
          <rect x="14" y="26" width="142" height="24" rx="4" fill="#1d3557"/>
          <circle cx="32" cy="82" r="14" fill="#111"/><circle cx="138" cy="82" r="14" fill="#111"/>
          <circle cx="14" cy="64" r="6" fill="#fff3b0" filter="url(#glow)"/>
          <circle cx="156" cy="64" r="6" fill="#fff3b0" filter="url(#glow)"/>
        </g>`;
    } else if (key === 'harbour') {
      // 尖沙咀海旁鐘樓維港夜景
      body = `<rect width="1280" height="720" fill="url(#skyNight)"/>
        <circle cx="1020" cy="110" r="38" fill="#fff3c4" opacity="0.85" filter="url(#glow)"/>
        <!-- 對岸港島天際線 -->
        <g fill="#162044" stroke="#ffd16655" stroke-width="1">
          <rect x="60" y="250" width="55" height="170"/><rect x="130" y="210" width="65" height="210"/>
          <polygon points="230,420 230,170 265,120 265,420" fill="#1d2d5c" stroke="#72efdd88"/>
          <line x1="255" y1="85" x2="255" y2="125" stroke="#72efdd" stroke-width="3"/>
          <rect x="290" y="230" width="70" height="190"/><rect x="380" y="140" width="76" height="280" rx="6" fill="#22356b"/>
          <rect x="480" y="240" width="60" height="180"/><rect x="560" y="195" width="80" height="225"/>
          <rect x="660" y="220" width="65" height="200"/><rect x="750" y="175" width="70" height="245"/>
          <rect x="840" y="250" width="90" height="170"/>
        </g>
        <!-- 海面與倒影 -->
        <rect x="0" y="420" width="1280" height="175" fill="#0d1b3a"/>
        <g opacity="0.45" filter="url(#glow)">
          <rect x="220" y="435" width="50" height="120" fill="#72efdd"/>
          <rect x="385" y="435" width="68" height="135" fill="#ffd166"/>
          <rect x="570" y="440" width="70" height="110" fill="#ff70a6"/>
          <rect x="755" y="440" width="60" height="115" fill="#90e0ef"/>
        </g>
        <!-- 天星小輪 -->
        <g transform="translate(520,455)">
          <polygon points="0,36 130,36 118,54 12,54" fill="#1b4332"/>
          <rect x="18" y="14" width="94" height="22" rx="4" fill="#f8f9fa"/>
          <rect x="24" y="20" width="82" height="8" fill="#ffd166"/>
          <rect x="58" y="2" width="14" height="14" fill="#d4a373"/>
        </g>
        <!-- 尖沙咀鐘樓 -->
        <g transform="translate(1030,130)">
          <rect x="0" y="90" width="86" height="360" fill="#9c4a35"/>
          <rect x="8" y="100" width="70" height="340" fill="#b55941"/>
          <polygon points="0,90 43,20 86,90" fill="#e9d8a6"/>
          <circle cx="43" cy="145" r="24" fill="#fff8d6" stroke="#3d2618" stroke-width="4" filter="url(#glow)"/>
          <line x1="43" y1="145" x2="43" y2="130" stroke="#3d2618" stroke-width="3"/>
          <line x1="43" y1="145" x2="55" y2="148" stroke="#3d2618" stroke-width="3"/>
        </g>
        <!-- 海濱長廊欄杆 -->
        <rect x="0" y="585" width="1280" height="135" fill="#2a2438"/>
        <line x1="0" y1="585" x2="1280" y2="585" stroke="#d8c3a5" stroke-width="8"/>`;
    } else if (key === 'rooftop') {
      // 唐樓天台日落
      body = `<rect width="1280" height="720" fill="url(#skySunset)"/>
        <circle cx="640" cy="340" r="85" fill="#ffe699" opacity="0.85" filter="url(#glow)"/>
        <g fill="#352245">
          <rect x="40" y="260" width="110" height="240"/><rect x="170" y="210" width="130" height="290"/>
          <rect x="330" y="280" width="95" height="220"/><rect x="820" y="230" width="135" height="270"/>
          <rect x="980" y="190" width="120" height="310"/><rect x="1120" y="250" width="130" height="250"/>
        </g>
        <polygon points="0,470 1280,470 1280,720 0,720" fill="#4a3b4e"/>
        <rect x="0" y="452" width="1280" height="24" fill="#6b566e"/>
        <!-- 魚骨天線與水箱 -->
        <g stroke="#24162b" stroke-width="4" fill="none">
          <line x1="210" y1="130" x2="210" y2="452"/><line x1="175" y1="155" x2="245" y2="155"/><line x1="185" y1="180" x2="235" y2="180"/>
          <line x1="1030" y1="110" x2="1030" y2="452"/><line x1="995" y1="140" x2="1065" y2="140"/><line x1="1005" y1="165" x2="1055" y2="165"/>
        </g>
        <rect x="80" y="360" width="110" height="92" rx="8" fill="#5e6472"/>
        <!-- 摺凳同汽水罐 -->
        <rect x="560" y="560" width="160" height="16" rx="4" fill="#c97b4b"/>
        <line x1="585" y1="576" x2="565" y2="650" stroke="#2f2533" stroke-width="6"/>
        <line x1="695" y1="576" x2="715" y2="650" stroke="#2f2533" stroke-width="6"/>`;
    } else if (key === 'dance') {
      // 舞蹈排練室
      body = `<rect width="1280" height="480" fill="#f3e9dc"/>
        <polygon points="0,480 1280,480 1280,720 0,720" fill="url(#woodFloor)"/>
        <!-- 全幅落地鏡 -->
        <rect x="90" y="70" width="820" height="380" fill="#d8e8f2" stroke="#8c6d53" stroke-width="10"/>
        <polygon points="130,70 290,70 150,450 90,450" fill="#ffffff" opacity="0.45"/>
        <polygon points="520,70 620,70 460,450 360,450" fill="#ffffff" opacity="0.3"/>
        <!-- 扶手把桿 -->
        <line x1="70" y1="310" x2="930" y2="310" stroke="#b07d52" stroke-width="12" stroke-linecap="round"/>
        <!-- 陽光窗戶與音響 -->
        <rect x="980" y="80" width="220" height="320" fill="#fff6d6" stroke="#8c6d53" stroke-width="8"/>
        <polygon points="980,400 1200,400 1280,680 830,680" fill="#fff3b0" opacity="0.22"/>
        <rect x="955" y="410" width="76" height="110" rx="8" fill="#222831"/>
        <circle cx="993" cy="445" r="16" fill="#393e46"/><circle cx="993" cy="488" r="22" fill="#393e46"/>`;
    } else if (key === 'vocal') {
      // 聲樂室（直立鋼琴＋吸音牆＋麥克風）
      body = `<rect width="1280" height="490" fill="#3d2c2e"/>
        <g fill="#4f393c">
          ${Array.from({ length: 10 }, (_, i) => `<rect x="${60 + i * 118}" y="60" width="96" height="360" rx="8"/>`).join('')}
        </g>
        <polygon points="0,490 1280,490 1280,720 0,720" fill="url(#woodFloor)"/>
        <!-- 直立鋼琴 -->
        <g transform="translate(170,210)">
          <rect x="0" y="0" width="340" height="290" rx="10" fill="#1e1518" stroke="#4a3338" stroke-width="4"/>
          <rect x="20" y="145" width="300" height="32" fill="#fffff0"/>
          <rect x="120" y="80" width="100" height="58" fill="#fffdf5" stroke="#d4a373" stroke-width="3"/>
        </g>
        <!-- 立麥與暖燈 -->
        <circle cx="830" cy="130" r="110" fill="#ffb703" opacity="0.2" filter="url(#glow)"/>
        <line x1="780" y1="260" x2="780" y2="590" stroke="#adb5bd" stroke-width="7"/>
        <ellipse cx="780" cy="590" rx="46" ry="12" fill="#495057"/>
        <rect x="766" y="228" width="28" height="44" rx="14" fill="#dee2e6"/>`;
    } else if (key === 'photo') {
      // 雜誌影樓
      body = `<rect width="1280" height="720" fill="#dfe7ef"/>
        <path d="M290,40 L990,40 L990,520 Q990,630 1090,680 L190,680 Q290,630 290,520 Z" fill="#ffffff"/>
        <!-- 柔光箱與腳架 -->
        <g stroke="#2b2d42" stroke-width="6">
          <line x1="180" y1="260" x2="180" y2="620"/><line x1="180" y1="560" x2="120" y2="650"/><line x1="180" y1="560" x2="240" y2="650"/>
          <line x1="1100" y1="260" x2="1100" y2="620"/><line x1="1100" y1="560" x2="1040" y2="650"/><line x1="1100" y1="560" x2="1160" y2="650"/>
        </g>
        <polygon points="110,160 250,190 230,320 95,290" fill="#fffdf7" stroke="#2b2d42" stroke-width="6" filter="url(#glow)"/>
        <polygon points="1170,160 1030,190 1050,320 1185,290" fill="#fffdf7" stroke="#2b2d42" stroke-width="6" filter="url(#glow)"/>
        <!-- 相機腳架 -->
        <g transform="translate(600,420)">
          <rect x="14" y="0" width="52" height="38" rx="6" fill="#1d1e2c"/>
          <circle cx="40" cy="19" r="14" fill="#4cc9f0"/>
          <line x1="40" y1="38" x2="5" y2="230" stroke="#2b2d42" stroke-width="6"/>
          <line x1="40" y1="38" x2="75" y2="230" stroke="#2b2d42" stroke-width="6"/>
        </g>`;
    } else if (key === 'airport') {
      // 赤鱲角機場離境大堂
      body = `<rect width="1280" height="720" fill="url(#skyDay)"/>
        <!-- 弧形天幕與玻璃幕牆 -->
        <path d="M0,140 Q640,10 1280,140 L1280,0 L0,0 Z" fill="#e5ecf4"/>
        <g stroke="#9fb3c8" stroke-width="4">
          ${Array.from({ length: 9 }, (_, i) => `<line x1="${120 + i * 130}" y1="60" x2="${120 + i * 130}" y2="470"/>`).join('')}
          <line x1="0" y1="260" x2="1280" y2="260"/><line x1="0" y1="390" x2="1280" y2="390"/>
        </g>
        <!-- 窗外客機 -->
        <g transform="translate(470,310)">
          <ellipse cx="170" cy="36" rx="150" ry="22" fill="#ffffff"/>
          <polygon points="280,32 330,0 342,0 315,36" fill="#1d3557"/>
          <polygon points="130,40 210,40 165,68 115,68" fill="#457b9d"/>
        </g>
        <polygon points="0,470 1280,470 1280,720 0,720" fill="#d8e2ec"/>
        <polygon points="100,520 1180,520 1260,680 20,680" fill="#ffffff" opacity="0.45"/>`;
    } else if (key === 'bar') {
      // 蘭桂坊酒吧
      body = `<rect width="1280" height="720" fill="#160f1d"/>
        <circle cx="340" cy="180" r="140" fill="#9d4edd" opacity="0.18" filter="url(#glow)"/>
        <circle cx="920" cy="200" r="160" fill="#f77f00" opacity="0.18" filter="url(#glow)"/>
        <!-- 酒架 -->
        <rect x="140" y="90" width="680" height="290" rx="10" fill="#261829" stroke="#d4a373" stroke-width="4"/>
        <line x1="150" y1="185" x2="810" y2="185" stroke="#d4a373" stroke-width="5"/>
        <line x1="150" y1="280" x2="810" y2="280" stroke="#d4a373" stroke-width="5"/>
        <g>
          ${Array.from({ length: 14 }, (_, i) => `<rect x="${175 + i * 44}" y="${125 + (i % 2) * 10}" width="18" height="${55 - (i % 2) * 10}" rx="4" fill="${['#4cc9f0', '#f72585', '#ffd166', '#52b788'][i % 4]}" opacity="0.85"/>`).join('')}
          ${Array.from({ length: 14 }, (_, i) => `<rect x="${180 + i * 44}" y="220" width="20" height="56" rx="4" fill="${['#ff9f1c', '#7209b7', '#2ec4b6', '#e71d36'][i % 4]}" opacity="0.85"/>`).join('')}
        </g>
        <!-- 吧枱 -->
        <rect x="80" y="420" width="900" height="28" rx="6" fill="#b07d4f"/>
        <rect x="100" y="448" width="860" height="210" fill="#4a2c1d"/>
        <!-- 小舞台霓虹 -->
        <rect x="980" y="150" width="210" height="86" rx="14" fill="none" stroke="#ff4fd8" stroke-width="5" filter="url(#glow)"/>`;
    } else if (key === 'press') {
      // 記者會現場
      body = `<rect width="1280" height="720" fill="#1e2738"/>
        <rect x="160" y="60" width="960" height="360" rx="12" fill="#2b4570" stroke="#e0c068" stroke-width="6"/>
        <g fill="#ffffff" opacity="0.12">
          ${Array.from({ length: 24 }, (_, i) => `<circle cx="${230 + (i % 6) * 160}" cy="${120 + Math.floor(i / 6) * 78}" r="18"/>`).join('')}
        </g>
        <!-- 長枱與咪牌 -->
        <polygon points="180,430 1100,430 1160,610 120,610" fill="#f8f9fa"/>
        <rect x="120" y="455" width="1040" height="165" fill="#1d3557"/>
        <g>
          ${Array.from({ length: 7 }, (_, i) => `<g transform="translate(${330 + i * 95},380)">
            <line x1="20" y1="24" x2="20" y2="62" stroke="#adb5bd" stroke-width="4"/>
            <rect x="6" y="4" width="28" height="24" rx="6" fill="${['#e63946', '#457b9d', '#ffb703', '#2a9d8f'][i % 4]}"/>
          </g>`).join('')}
        </g>
        <!-- 閃光燈效果 -->
        <circle cx="240" cy="640" r="55" fill="#ffffff" opacity="0.35" filter="url(#glow)"/>
        <circle cx="980" cy="650" r="65" fill="#ffffff" opacity="0.35" filter="url(#glow)"/>`;
    } else {
      // tvstation 電視城外觀黃昏
      body = `<rect width="1280" height="720" fill="url(#skySunset)"/>
        <path d="M0,450 Q320,310 680,420 T1280,380 L1280,720 L0,720 Z" fill="#2d4739"/>
        <!-- 訊號發射塔與衛星碟 -->
        <g stroke="#dce4ec" stroke-width="4" fill="none">
          <polygon points="270,410 310,90 350,410"/>
          <line x1="282" y1="290" x2="338" y2="290"/><line x1="292" y1="200" x2="328" y2="200"/>
        </g>
        <circle cx="310" cy="84" r="8" fill="#ff4d6d" filter="url(#glow)"/>
        <!-- 電視大樓 -->
        <rect x="410" y="230" width="520" height="250" rx="8" fill="#3a506b"/>
        <g fill="#ffd166" opacity="0.78">
          ${Array.from({ length: 32 }, (_, i) => `<rect x="${440 + (i % 8) * 60}" y="${260 + Math.floor(i / 8) * 52}" width="38" height="28" rx="3"/>`).join('')}
        </g>
        <ellipse cx="520" cy="215" rx="34" ry="18" fill="#e0fbfc"/><ellipse cx="620" cy="215" rx="28" ry="15" fill="#e0fbfc"/>
        <polygon points="0,480 1280,480 1280,720 0,720" fill="#2b2d42"/>`;
    }

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice">${defs}${body}</svg>`;
  }

  function bgUrl(key) {
    const k = key || 'office';
    if (BG_FILES[k]) return BG_FILES[k];
    if (!bgCache[k]) bgCache[k] = svgUri(buildSceneSvg(k));
    return bgCache[k];
  }

  // ---------- 精緻日系動漫立繪 SVG（用於蔡卓妍、何韻詩、霍老闆及動態 NPC） ----------
  function buildPortraitSvg(id) {
    const L = LOOKS[id] || { skin: '#f6d5be', hair: '#2a2430', hairStyle: 'neat_part', top: '#f0f0f5', jacket: '#495057', acc: 'none', blush: false };
    const bgCols = {
      charlene: ['#fff4b8', '#ff9ebb'],
      denise: ['#dcd0ff', '#6c5ce7'],
      boss: ['#ffe599', '#5c4318'],
    }[id] || ['#dbeafe', '#64748b'];

    let hairBack = '', hairFront = '', acc = '', mouth = `<path d="M180,226 Q200,242 220,226" stroke="#8a3b3b" stroke-width="3.5" fill="#ff8fa3"/>`;
    let brow = `<path d="M146,162 Q166,154 182,160 M218,160 Q234,154 254,162" stroke="${L.hair}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    let eyes = `
      <ellipse cx="166" cy="182" rx="15" ry="16" fill="#fff"/><circle cx="167" cy="183" r="10" fill="#2d1e2f"/><circle cx="163" cy="178" r="4" fill="#fff"/>
      <ellipse cx="234" cy="182" rx="15" ry="16" fill="#fff"/><circle cx="233" cy="183" r="10" fill="#2d1e2f"/><circle cx="229" cy="178" r="4" fill="#fff"/>`;

    if (id === 'charlene') {
      // 18歲鬼馬長直髮齊陰＋星星髮夾＋單眼笑
      hairBack = `<path d="M105,150 Q100,320 112,440 L288,440 Q300,320 295,150 Z" fill="${L.hair}"/>`;
      hairFront = `<path d="M112,160 Q118,82 200,82 Q282,82 288,160 L272,165 L258,138 L248,164 L152,164 L142,138 L128,165 Z" fill="${L.hair}"/>
        <polygon points="262,126 268,138 281,140 271,149 274,162 262,155 250,162 253,149 243,140 256,138" fill="#ffd166" stroke="#e09f3e" stroke-width="2"/>`;
      eyes = `
        <ellipse cx="166" cy="182" rx="15" ry="16" fill="#fff"/><circle cx="167" cy="183" r="10" fill="#3a2318"/><circle cx="163" cy="178" r="4.5" fill="#fff"/>
        <path d="M218,183 Q234,169 250,183" stroke="#23191e" stroke-width="5" fill="none" stroke-linecap="round"/>`;
      mouth = `<path d="M178,223 Q200,248 222,223 Z" fill="#ff758f" stroke="#8a2d3b" stroke-width="3"/>`;
    } else if (id === 'denise') {
      // 中性型格層次短髮＋黑色修身西裝＋結他帶
      hairBack = `<path d="M116,155 Q110,210 128,242 L272,242 Q290,210 284,155 Z" fill="${L.hair}"/>`;
      hairFront = `<path d="M116,168 Q118,78 202,78 Q282,80 284,168 L268,140 L242,170 L214,134 L172,172 L152,138 L130,174 Z" fill="${L.hair}"/>`;
      mouth = `<path d="M183,228 Q202,235 219,225" stroke="#7f3b4a" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
      acc = `<polygon points="145,300 175,300 255,520 225,520" fill="#3c2a4d" stroke="#ffd166" stroke-width="2"/>`;
    } else if (id === 'boss') {
      // 霍老闆：灰白背頭＋金絲茶色眼鏡＋西裝金領呔＋奸笑
      hairFront = `<path d="M120,162 Q118,82 200,80 Q282,82 280,162 Q255,118 200,116 Q145,118 120,162 Z" fill="#5e6472"/>`;
      brow = `<path d="M142,154 L184,164 M258,154 L216,164" stroke="#3a3d45" stroke-width="5" stroke-linecap="round"/>`;
      eyes = `
        <rect x="140" y="168" width="50" height="28" rx="6" fill="#b07d3b66" stroke="#ffd166" stroke-width="3.5"/>
        <rect x="210" y="168" width="50" height="28" rx="6" fill="#b07d3b66" stroke="#ffd166" stroke-width="3.5"/>
        <line x1="190" y1="180" x2="210" y2="180" stroke="#ffd166" stroke-width="3.5"/>
        <circle cx="166" cy="182" r="6" fill="#1b1b1e"/><circle cx="234" cy="182" r="6" fill="#1b1b1e"/>`;
      mouth = `<path d="M174,230 Q204,242 228,222" stroke="#6b3b3b" stroke-width="4" fill="none" stroke-linecap="round"/>`;
      acc = `<polygon points="192,315 208,315 214,445 200,468 186,445" fill="#e0a938"/>`;
    } else {
      hairFront = `<path d="M118,166 Q120,82 200,82 Q280,82 282,166 Q246,125 196,126 Q150,128 118,166 Z" fill="${L.hair}"/>`;
    }

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 520">
      <defs>
        <radialGradient id="pbg" cx="50%" cy="38%" r="65%">
          <stop offset="0%" stop-color="${bgCols[0]}"/><stop offset="100%" stop-color="${bgCols[1]}"/>
        </radialGradient>
      </defs>
      <rect width="400" height="520" fill="url(#pbg)"/>
      <circle cx="80" cy="100" r="36" fill="#fff" opacity="0.22"/><circle cx="330" cy="140" r="24" fill="#fff" opacity="0.22"/>
      ${hairBack}
      <!-- 頸與衣服 -->
      <rect x="176" y="255" width="48" height="58" rx="14" fill="${L.skin}"/>
      <path d="M78,520 Q86,332 148,304 L200,326 L252,304 Q314,332 322,520 Z" fill="${L.jacket}"/>
      <polygon points="154,304 200,415 246,304" fill="${L.top}"/>
      ${acc}
      <!-- 臉龐 -->
      <path d="M124,158 Q124,268 200,274 Q276,268 276,158 Q276,96 200,96 Q124,96 124,158 Z" fill="${L.skin}" stroke="#bfa08e" stroke-width="2"/>
      ${L.blush ? `<ellipse cx="148" cy="206" rx="16" ry="8" fill="#ff8fab" opacity="0.45"/><ellipse cx="252" cy="206" rx="16" ry="8" fill="#ff8fab" opacity="0.45"/>` : ''}
      ${brow}${eyes}
      <path d="M198,192 L195,208 L203,210" stroke="#c0907a" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      ${mouth}
      ${hairFront}
    </svg>`;
  }

  function portraitUrl(id) {
    if (PORTRAIT_FILES[id]) return PORTRAIT_FILES[id];
    if (!portraitCache[id]) portraitCache[id] = svgUri(buildPortraitSvg(id));
    return portraitCache[id];
  }

  // ---------- 場景角色立體呈現（優先用實繪 Q 版 PNG，其餘藝人用精緻金框立繪立牌） ----------
  function sdSvg(id, pose, mood) {
    const p = pose || 'sit';
    const sd = SD_FILES[id];
    if (sd) {
      const src = (p === 'sit' && sd.sit) ? sd.sit : ((p === 'sing' || p === 'dance' || p === 'act') && sd.work ? sd.work : (sd.idle || sd.sit));
      return `<img class="sd-sprite sd-${p}" src="${src}" alt="${id}" />`;
    }
    const pUrl = portraitUrl(id);
    const aura = (DATA && DATA.ARTISTS && (DATA.ARTISTS.find(a => a.id === id) || {}).color) || '#e2bd6b';
    return `<div class="actor-standee sd-${p}" style="--aura:${aura}">
      <img src="${pUrl}" alt="${id}" />
    </div>`;
  }

  return { bgUrl, portraitUrl, sdSvg, LOOKS };
})();
