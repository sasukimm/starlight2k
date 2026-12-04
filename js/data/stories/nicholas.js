window.STORIES = window.STORIES || {};
STORIES.nicholas = {
  dream: '出一張百分百自己寫、自己彈嘅搖滾唱片，再喺動作片入面親身上陣做主角。',
  chapters: [
    {
      id: 'nicholas_1',
      title: '第一章：揹住結他嘅少年',
      cond: {},
      bg: 'office',
      scenes: [
        { s: 'narr', t: '星期日夜晚，{co} 會議室。門口突然傳嚟一下「嘭」，原來係結他盒撞到門框。' },
        { s: 'nicholas', t: '唔好意思，個門窄咗啲。……你就係 {me}？', face: 'normal' },
        { s: 'may', t: '門窄？我哋間公司細就直講啦。坐啦，大明星，茶定咖啡？' },
        { s: 'nicholas', t: '水得喇。我唔係嚟飲嘢，我係嚟講清楚條件。', face: 'normal' },
        { s: 'me', t: '好，你講，我聽。' },
        { s: 'nicholas', t: '第一，我啲歌我自己寫，編曲我要有份。唔好塞啲芭樂情歌俾我唱。', face: 'angry' },
        { s: 'nicholas', t: '第二，我想拍動作片。唔要替身，打得就自己打。', face: 'normal' },
        { s: 'may', t: '嘩，未簽約先開兩個條件，好在唔係開十個。' },
        { s: 'nicholas', t: '十個都有，不過其餘八個我諗住睇你表現先講。', face: 'happy' },
        { s: 'narr', t: '佢講完自己都忍唔住笑咗一笑，個樣即刻冇咁硬。' },
        { s: 'nicholas', t: '外面啲人話我反叛、話我寸。我唔理。我只係唔想做一個俾人砌出嚟嘅公仔。', face: 'normal' },
        { s: 'me', t: '咁你點解揀我哋呢間細公司？' },
        { s: 'nicholas', t: '因為大公司會話「得，冇問題」，然後乜都唔做。你呢？你會點答我？', face: 'normal' }
      ],
      choices: [
        { t: '「你寫歌，我幫你搵最好嘅樂手同錄音室。」', fx: { affection: 8, sing: 10, rel_record: 3 },
          reply: [ { s: 'nicholas', t: '好。講得出就要做得到，我會盯實你。', face: 'happy' } ] },
        { t: '「動作片可以，不過安全第一，我會請最好嘅武術指導。」', fx: { affection: 6, act: 10, stress: -3 },
          reply: [ { s: 'nicholas', t: '武術指導？……得，最好係會鬧人嗰種，我學得快啲。', face: 'happy' } ] },
        { t: '「條件可以傾，但市場都要顧，你要信我。」', fx: { affection: -2, charm: 5, money: 2000 },
          reply: [ { s: 'nicholas', t: '市場……又係市場。算啦，畀你一次機會證明。', face: 'normal' },
                   { s: 'may', t: '恭喜老闆，第一日就被人打咗分數。' } ] }
      ],
      fx: { flag: 'nicholas_signed' }
    },
    {
      id: 'nicholas_2',
      title: '第二章：凌晨三點嘅錄音室',
      cond: { weeks: 7 },
      bg: 'studio_rec',
      scenes: [
        { s: 'narr', t: '凌晨三點，錄音室燈仲着。{me} 拎住兩盒叉燒飯推門入去。' },
        { s: 'nicholas', t: '……再嚟一次。唔啱，個 riff 太乾淨，唔夠痛。', face: 'angry' },
        { s: 'npc', n: '錄音師阿Ben', t: '霆仔，第廿七 take 喇，我對耳仔都快過勞死。' },
        { s: 'nicholas', t: '你可以瞓，我自己錄。', face: 'normal' },
        { s: 'me', t: '食咗飯先啦，叉燒飯凍咗就唔好食。' },
        { s: 'nicholas', t: '你……點知我未食？', face: 'surprised' },
        { s: 'me', t: '阿May話你由下晝兩點入嚟到而家都冇出過門口。' },
        { s: 'nicholas', t: '佢監視我？', face: 'surprised' },
        { s: 'npc', n: '錄音師阿Ben', t: '佢打咗六次電話嚟問我你有冇食嘢，我都想報警。' },
        { s: 'narr', t: '佢扒咗兩啖飯，突然停低，望住牆上一張舊海報。' },
        { s: 'nicholas', t: '我細個成日聽 Band 嘅卡帶，聽到條帶都拉長。嗰陣覺得，結他一響，全世界都要靜。', face: 'normal' },
        { s: 'nicholas', t: '而家人人都話我靠樣。我偏要佢哋閂埋眼聽，聽完先講。', face: 'angry' },
        { s: 'me', t: '咁你聽唔聽到自己嘅聲，定係淨係聽到啲人把口？' },
        { s: 'nicholas', t: '……你有時講嘢都幾難聽。不過，係啱嘅。', face: 'normal' }
      ],
      choices: [
        { t: '陪佢錄到天光，一齊揀最好嘅 take', fx: { affection: 8, sing: 15, stamina: -10 },
          reply: [ { s: 'nicholas', t: '第廿八 take……就係佢喇！你都聽到㗎？', face: 'happy' },
                   { s: 'npc', n: '錄音師阿Ben', t: '聽到，聽到我收工嘅聲音。' } ] },
        { t: '叫佢收工瞓覺，聽日精神啲再錄', fx: { affection: 3, stress: -10, stamina: 10 },
          reply: [ { s: 'nicholas', t: '……好啦。不過聽日十點，你唔准遲到。', face: 'normal' } ] },
        { t: '提議佢試吓將段旋律放慢一半', fx: { affection: 5, sing: 8, charm: 5 },
          reply: [ { s: 'nicholas', t: '放慢？……咦，痛咗喎！你識音樂㗎？', face: 'surprised' },
                   { s: 'me', t: '唔識，我淨係識聽你皺眉頭。' } ] }
      ]
    },
    {
      id: 'nicholas_3',
      title: '第三章：唔用替身',
      cond: { fame: 2000, record: { albums: 1 } },
      bg: 'filmset',
      scenes: [
        { s: 'narr', t: '第一張專輯推出之後，電影公司終於打嚟。今日係動作片試鏡兼試打。' },
        { s: 'npc', n: '武術指導強哥', t: '你就係嗰個唱歌嘅？跳過兩張枱、翻一個身落地，做唔到就返去錄音室。' },
        { s: 'nicholas', t: '做得到。', face: 'normal' },
        { s: 'may', t: '老闆，保險文件我帶齊三份，你自己揀邊份簽先。' },
        { s: 'narr', t: '第一次，佢跌咗落軟墊。第二次，個膊頭撞到枱邊。' },
        { s: 'me', t: '休息一陣先！' },
        { s: 'nicholas', t: '唔使。強哥，我腳步係咪早咗半拍？', face: 'angry' },
        { s: 'npc', n: '武術指導強哥', t: '……係。你點知？' },
        { s: 'nicholas', t: '同彈結他一樣，節奏唔啱，全首歌都散。', face: 'normal' },
        { s: 'narr', t: '第三次，佢跳過兩張枱，翻身，落地，企得穩穩陣陣。成個片場靜咗兩秒。' },
        { s: 'npc', n: '武術指導強哥', t: '……收貨。小子，你下個月跟我晨操。' },
        { s: 'nicholas', t: '{me}，我得咗！你見唔見到？', face: 'happy' },
        { s: 'may', t: '見到見到，我見到保險公司鬆咗一口氣。' }
      ],
      choices: [
        { t: '「好型！不過收工之後一定要搵跌打師傅睇吓個膊頭。」', fx: { affection: 6, stamina: 10, stress: -5 },
          reply: [ { s: 'nicholas', t: '囉唆……不過，多謝。', face: 'happy' } ] },
        { t: '「我同監製傾，加多場打戲畀你。」', fx: { affection: 5, act: 20, rel_film: 5, stamina: -5 },
          reply: [ { s: 'nicholas', t: '真係？咁我要加多兩堂晨操。', face: 'happy' } ] },
        { t: '請記者拍晒花絮做宣傳', fx: { fame: 150, rel_media: 5, affection: -3 },
          reply: [ { s: 'nicholas', t: '我係嚟拍戲，唔係嚟做騷……算啦，你鍾意就拍啦。', face: 'normal' } ] }
      ],
      fx: { act: 10 }
    },
    {
      id: 'nicholas_4',
      title: '第四章：霍老闆嘅支票',
      cond: { fame: 3500, weeks: 40 },
      bg: 'bar',
      scenes: [
        { s: 'narr', t: '蘭桂坊酒吧，音樂好大聲。{me} 收到阿May短訊：「霍老闆約咗霆仔，快啲去！」' },
        { s: 'boss', t: '後生仔，跟住間細公司有乜前途？嚟我星皇，一年三套大片，宣傳費任你用。' },
        { s: 'boss', t: '條件就一個：你啲搖滾嘢收埋先，唱多啲情歌。市場要乜，我哋就畀乜。' },
        { s: 'nicholas', t: '……', face: 'normal' },
        { s: 'me', t: '霍老闆，咁夜仲出嚟搵人，真係好勤力。' },
        { s: 'boss', t: '{me}？嚟得啱，等你個藝人親口話畀你聽佢點揀。' },
        { s: 'narr', t: '霆鋒望住張支票好耐，手指喺枱面輕輕打住拍子。' },
        { s: 'nicholas', t: '霍老闆，你知唔知我上一首歌寫咗幾耐？', face: 'normal' },
        { s: 'boss', t: '幾耐都好，賣得先係歌。' },
        { s: 'nicholas', t: '四個月。改咗卅幾次。我老闆陪我聽咗卅幾次，冇叫過我改做情歌。', face: 'angry' },
        { s: 'nicholas', t: '不過……我都唔係冇諗過。成日拗，成日撞板，係咪我太硬頸？', face: 'sad' },
        { s: 'boss', t: '聽到未？佢自己都識諗。張支票我留低，諗清楚打畀我。' },
        { s: 'narr', t: '霍老闆揚長而去。霆鋒冇掂過張支票，但佢都冇撕。' }
      ],
      choices: [
        { t: '「你唔係硬頸，你係有骨。我會頂住啲壓力，你專心寫。」', fx: { affection: 12, stress: -15, flag: 'nicholas_loyal' },
          reply: [ { s: 'nicholas', t: '……好。張支票，你幫我還返畀佢。', face: 'happy' },
                   { s: 'nicholas', t: '仲有，下一張碟，我要全部自己嚟。', face: 'normal' } ] },
        { t: '「不如試吓一半搖滾一半抒情，兩邊都贏？」', fx: { affection: 4, sing: 15, fame: 100, stress: -5 },
          reply: [ { s: 'nicholas', t: '一半一半……用搖滾嘅骨，唱抒情嘅肉？有啲意思。', face: 'normal' } ] },
        { t: '「你自己決定，我尊重你。」', fx: { affection: 6, stress: 5, charm: 5 },
          reply: [ { s: 'nicholas', t: '你咁講，我反而唔捨得走。狡猾。', face: 'happy' } ] }
      ]
    },
    {
      id: 'nicholas_5',
      title: '最終章：結他同拳頭',
      cond: { record: { albums: 2, filmLead: 2 } },
      bg: 'stage',
      scenes: [
        { s: 'narr', t: '新唱片發佈騷，台下坐滿樂迷。第二套擔正嘅動作片，啱啱喺戲院破咗票房紀錄。' },
        { s: 'may', t: '老闆，霍老闆送咗花籃嚟，卡上寫住「後生可畏」。我放咗喺洗手間門口。' },
        { s: 'nicholas', t: '{me}，你知唔知我而家最驚咩？', face: 'normal' },
        { s: 'me', t: '驚啲人唔鍾意新歌？' },
        { s: 'nicholas', t: '唔係。驚佢哋鍾意，但係唔知點解鍾意。所以我要親口講。', face: 'normal' },
        { s: 'narr', t: '燈光一暗，佢一個人行出台，揹住嗰把同佢入過 {co} 門口嘅結他。' },
        { s: 'nicholas', t: '呢張碟每一粒音，都係我自己寫、自己彈。如果唔好聽，鬧我一個就得。', face: 'happy' },
        { s: 'narr', t: '第一個和弦響起，全場尖叫，跟住慢慢靜落嚟，靜到聽得見結他弦嘅震動。' },
        { s: 'npc', n: '樂評人老鄧', t: '……呢個後生，終於唔使靠樣喇。' },
        { s: 'narr', t: '唱完最後一首，佢冇鞠躬，而係望住後台嘅 {me}，舉起拳頭。' },
        { s: 'nicholas', t: '兩年前我話我有十個條件。其實剩低嗰八個，你早就做晒。', face: 'happy' },
        { s: 'me', t: '咁第十一個呢？' },
        { s: 'nicholas', t: '第十一個——下一張碟，下一套戲，你都要喺度。', face: 'happy' },
        { s: 'may', t: '我先講定，下次凌晨三點錄音，叉燒飯你哋自己買。' }
      ],
      choices: [
        { t: '「一言為定。」', fx: { affection: 10, fame: 300 },
          reply: [ { s: 'nicholas', t: '一言為定。搖滾嘅人，講得出做得到。', face: 'happy' } ] },
        { t: '「先去開慶功宴，今晚我請！」', fx: { affection: 6, stress: -20, money: -5000 },
          reply: [ { s: 'nicholas', t: '請食叉燒飯就算數？哈，我同意。', face: 'happy' } ] }
      ],
      fx: { flag: 'nicholas_dream', prestige: 20 }
    }
  ],
  endings: {
    dream: '2003 年尾，謝霆鋒嘅全創作搖滾大碟橫掃各大台，樂評一致話佢「用結他寫出咗一代人嘅不甘心」。同年，佢親身上陣嘅動作片喺亞洲多地上映，武術指導強哥喺訪問講：「呢個細路，係我見過最唔怕痛、最肯學嘅演員。」記者問佢點解唔轉投大公司，佢只係笑笑：「有個人陪我錄過卅幾次同一首歌，你話我走去邊？」{co} 會議室牆上，從此掛住一把簽滿名嘅結他。',
    good: '謝霆鋒成為樂壇同影壇都炙手可熱嘅巨星，唱片好賣，電影好收。不過佢心入面仲有一首未寫完嘅搖滾歌、一套未拍嘅真正動作片。佢同 {me} 講：「下次，我哋做到盡。」',
    normal: '合約期滿，謝霆鋒揹住結他繼續佢自己嘅路。佢話喺 {co} 嘅日子學識咗一樣嘢：硬頸唔緊要，最緊要有人肯聽你講完。'
  }
};
