window.STORIES = window.STORIES || {};
STORIES.kelly = {
  dream: '喺紅館開一場由自己親手設計嘅演唱會，再攞下最受歡迎女歌手。',
  chapters: [
    {
      id: 'kelly_1',
      title: '第一章：高貴？我唔覺喎',
      cond: {},
      bg: 'office',
      scenes: [
        { s: 'narr', t: '會議室門一開，成間房好似突然光咗。陳慧琳着住一套白色套裝，行路好似走 catwalk。' },
        { s: 'may', t: '（細聲）老闆，佢好高貴呀，我哋張梳化有冇窿㗎？' },
        { s: 'kelly', t: '你好，我係 Kelly。呢度好正喎，好有屋企感覺。', face: 'happy' },
        { s: 'narr', t: '佢一坐低，梳化「吱」一聲，彈簧彈咗少少起嚟。' },
        { s: 'kelly', t: '……哈哈哈！佢同我打招呼呀！', face: 'happy' },
        { s: 'may', t: '……原來佢識笑㗎。' },
        { s: 'kelly', t: '人人都以為我好難相處，其實我好鍾意講爛 gag 㗎。你哋知唔知點解企鵝唔怕凍？', face: 'happy' },
        { s: 'me', t: '……點解？' },
        { s: 'kelly', t: '因為佢哋着住禮服呀！好似我咁！', face: 'happy' },
        { s: 'narr', t: '一陣尷尬嘅沉默。阿May推一推眼鏡。' },
        { s: 'may', t: '老闆，我宣佈，呢個藝人我鍾意。' },
        { s: 'kelly', t: '講正經嘢。我讀過設計，我想自己參與舞台、服裝、燈光。我想有一日，喺紅館開一場全部自己設計嘅演唱會。', face: 'normal' },
        { s: 'kelly', t: '我知好難。但係舞台上每一秒，我都想佢係完美嘅。', face: 'normal' }
      ],
      choices: [
        { t: '「你畫草圖，我搵人整出嚟。」', fx: { affection: 8, dance: 10, charm: 5 },
          reply: [ { s: 'kelly', t: '真係？我手袋入面已經有三本草圖簿喇！', face: 'happy' } ] },
        { t: '「先講多個爛 gag 嚟聽吓。」', fx: { affection: 6, talk: 10, stress: -8 },
          reply: [ { s: 'kelly', t: '好！點解電腦會肚餓？因為佢有好多 bytes！', face: 'happy' },
                   { s: 'may', t: '……我收回頭先句說話。' } ] },
        { t: '「紅館要一步步嚟，我哋先由小型騷開始。」', fx: { affection: 3, sing: 10, rel_record: 3 },
          reply: [ { s: 'kelly', t: '腳踏實地，好！我最鍾意有計劃嘅人。', face: 'normal' } ] }
      ],
      fx: { flag: 'kelly_signed' }
    },
    {
      id: 'kelly_2',
      title: '第二章：影樓入面嘅設計師',
      cond: { weeks: 6 },
      bg: 'photo',
      scenes: [
        { s: 'narr', t: '雜誌封面拍攝。造型師拎住一件粉紅色蓬蓬裙行埋嚟。' },
        { s: 'npc', n: '造型師Coco', t: 'Kelly，今期主題係「甜美公主」，呢件好襯你！' },
        { s: 'kelly', t: '件裙好靚……不過可唔可以試吓將條腰帶移高兩吋，再去咗啲蕾絲？', face: 'normal' },
        { s: 'npc', n: '造型師Coco', t: '吓？呢件係名牌嚟㗎……' },
        { s: 'narr', t: 'Kelly 冇再爭，只係由手袋拎出鉛筆，喺張紙巾上面畫咗幾筆。' },
        { s: 'kelly', t: '你睇吓，咁樣線條會長啲，影出嚟冇咁「公主」，多啲「女王」。', face: 'normal' },
        { s: 'npc', n: '造型師Coco', t: '……咦，真係靚咗喎！你點會識？' },
        { s: 'kelly', t: '讀書時候畫到半夜嘅成果呀。不過我最叻嘅其實係畫公仔，我畫埋你個樣畀你！', face: 'happy' },
        { s: 'narr', t: '佢喺紙巾角落畫咗個大眼小人，頭頂有三條毛。' },
        { s: 'npc', n: '造型師Coco', t: '我……我有咁多頭髮㗎！' },
        { s: 'may', t: '老闆，佢喺片場同人打交道嘅能力，比你強。' },
        { s: 'kelly', t: '{me}，你覺得呢？我係咪太多意見？我唔想人覺得我扮嘢。', face: 'normal' }
      ],
      choices: [
        { t: '「有道理嘅意見唔叫扮嘢，叫專業。」', fx: { affection: 8, charm: 15, stress: -5 },
          reply: [ { s: 'kelly', t: '專業……呢個字我鍾意！多謝你撐我。', face: 'happy' } ] },
        { t: '「下次你直接參與造型會議。」', fx: { affection: 6, charm: 10, rel_media: 3 },
          reply: [ { s: 'kelly', t: '真係得？我要帶晒我啲草圖簿去！', face: 'happy' } ] },
        { t: '「你畫埋我個樣睇吓？」', fx: { affection: 5, stress: -10 },
          reply: [ { s: 'kelly', t: '好呀！……你睇，係咪好似？', face: 'happy' },
                   { s: 'narr', t: '紙巾上面係一個拎住計數機、皺晒眉嘅小人。' },
                   { s: 'may', t: '似，好似，似到我想裱起佢。' } ] }
      ]
    },
    {
      id: 'kelly_3',
      title: '第三章：第一首冠軍歌',
      cond: { fame: 2000, record: { top10: 1 } },
      bg: 'radio',
      scenes: [
        { s: 'narr', t: '電台直播室。新歌喺排行榜一直上升，今晚 DJ 請佢上嚟做訪問。' },
        { s: 'npc', n: 'DJ 阿傑', t: 'Kelly，好多聽眾話你首新歌好有氣質，你點睇自己嘅形象？' },
        { s: 'kelly', t: '氣質？我覺得我最大嘅氣質係食完雞翼會舔手指。', face: 'happy' },
        { s: 'npc', n: 'DJ 阿傑', t: '哈哈哈！直播呀！直播呀！' },
        { s: 'narr', t: '電話線即刻爆滿，聽眾一個接一個打嚟。' },
        { s: 'npc', n: '聽眾陳太', t: 'Kelly，我以前覺得你好遙遠，原來你咁好笑！我個女要同你一樣讀設計！' },
        { s: 'kelly', t: '多謝陳太！叫個女畫多啲公仔，唔好學我畫到啲人得三條毛。', face: 'happy' },
        { s: 'narr', t: '訪問完，DJ 拎住一張紙衝入嚟。' },
        { s: 'npc', n: 'DJ 阿傑', t: '啱啱出咗！你首歌入咗十大！' },
        { s: 'kelly', t: '……真係？', face: 'surprised' },
        { s: 'narr', t: '佢冇尖叫，只係捉住 {me} 隻手，捉得好實。' },
        { s: 'kelly', t: '我以為我要好完美先有人鍾意。原來做返自己都得。', face: 'happy' }
      ],
      choices: [
        { t: '「紅館，又近咗一步。」', fx: { affection: 8, sing: 15, fame: 100 },
          reply: [ { s: 'kelly', t: '我今晚返去就開始畫紅館嘅舞台圖！', face: 'happy' } ] },
        { t: '「今晚食雞翼慶祝，你可以舔手指。」', fx: { affection: 8, stress: -12, money: -500 },
          reply: [ { s: 'kelly', t: '哈哈！你要幫我保密呀……啊，頭先已經直播咗。', face: 'happy' } ] },
        { t: '安排更多電台同綜藝節目', fx: { talk: 20, rel_media: 5, stamina: -10 },
          reply: [ { s: 'kelly', t: '好！我要準備多啲爛 gag 先得！', face: 'happy' } ] }
      ]
    },
    {
      id: 'kelly_4',
      title: '第四章：完美嘅代價',
      cond: { fame: 3500, affection: 45 },
      bg: 'dance',
      scenes: [
        { s: 'narr', t: '紅館檔期終於有着落。舞蹈室入面，Kelly 已經同舞蹈員排咗成日。' },
        { s: 'kelly', t: '停一停。第二排左邊數第三位，你個手位高咗。再嚟。', face: 'normal' },
        { s: 'npc', n: '舞蹈員阿Mi', t: '（細聲）今日第十五次……' },
        { s: 'narr', t: '{me} 推門入嚟，見到佢手上嘅草圖簿已經畫到密密麻麻，連燈光角度都計埋。' },
        { s: 'kelly', t: '{me}，升降台嘅速度慢咗半秒，服裝第三套嘅布料太重，煙霧機嘅位置又要改……', face: 'angry' },
        { s: 'narr', t: '電話響起。阿May遞過嚟，面色唔太好。' },
        { s: 'may', t: '星皇娛樂嘅霍老闆，話「好心」提醒你。' },
        { s: 'boss', t: '{me}，你哋細公司開紅館？燈光音響邊樣唔使錢？Kelly 跟我，我畀佢一場更大嘅騷，設計嘢交畀專業人士做就得。' },
        { s: 'me', t: '佢就係專業人士。' },
        { s: 'boss', t: '哈，到時蝕到入肉，唔好話我冇提你。' },
        { s: 'narr', t: '電話收線。Kelly 聽晒，坐喺地上，第一次合埋本草圖簿。' },
        { s: 'kelly', t: '佢講得啱嘅……我係咪太貪心？要咁多細節，搞到大家咁辛苦，又搞到公司蝕錢。', face: 'sad' },
        { s: 'npc', n: '舞蹈員阿Mi', t: 'Kelly……其實我哋唔辛苦。你成日記得我哋邊個鍾意食咩宵夜。' }
      ],
      choices: [
        { t: '「細節係你嘅靈魂，錢嘅問題我嚟頂。」', fx: { affection: 12, stress: -15, money: -8000, flag: 'kelly_trust' },
          reply: [ { s: 'kelly', t: '……好。我唔會令你失望。', face: 'happy' },
                   { s: 'may', t: '老闆，我幫你計過，今個月你食杯麵。' } ] },
        { t: '「揀三樣最重要嘅細節做到盡，其他交畀團隊。」', fx: { affection: 8, stress: -20, dance: 15 },
          reply: [ { s: 'kelly', t: '三樣……燈光、服裝、開場。好，其他我信大家。', face: 'normal' },
                   { s: 'npc', n: '舞蹈員阿Mi', t: '耶！今晚可以早啲收工！' } ] },
        { t: '「今晚唔排喇，大家一齊食宵夜。」', fx: { affection: 6, stress: -25, stamina: 15 },
          reply: [ { s: 'kelly', t: '我請！我記得阿Mi鍾意食咖喱魚蛋！', face: 'happy' } ] }
      ]
    },
    {
      id: 'kelly_5',
      title: '最終章：紅館嘅白色舞台',
      cond: { record: { coliseum: 1 }, award: 'song_female' },
      bg: 'coliseum',
      scenes: [
        { s: 'narr', t: '紅館。全白色嘅四面台，係 Kelly 親手畫咗一百幾張草圖嘅成果。' },
        { s: 'narr', t: '幾個月前，佢喺頒獎禮攞咗最受歡迎女歌手。今晚，係佢紅館演唱會嘅尾場。' },
        { s: 'may', t: '老闆，後台有人送花，卡寫住「設計唔錯。霍」。我考慮緊要唔要燒咗佢。' },
        { s: 'kelly', t: '{me}，開場前我想講個 gag。', face: 'happy' },
        { s: 'me', t: '……你講。' },
        { s: 'kelly', t: '點解紅館咁紅？因為今晚有我呀！', face: 'happy' },
        { s: 'me', t: '……好爛。' },
        { s: 'kelly', t: '我知！不過我唔驚喇。', face: 'happy' },
        { s: 'narr', t: '燈光亮起，佢由升降台緩緩上升，白色長裙喺燈光下好似流動嘅水。升降台嘅速度，啱啱好。' },
        { s: 'narr', t: '唱到中段，佢停低，對住一萬幾千人講嘢。' },
        { s: 'kelly', t: '呢個舞台每一盞燈、每一件衫，都有好多人陪我捱夜。多謝我嘅舞蹈員、工作人員，仲有 {co} 每一個人。', face: 'happy' },
        { s: 'kelly', t: '以前我以為完美係一個人做到一百分。原來完美，係大家一齊做到。', face: 'normal' },
        { s: 'narr', t: '全場燈海亮起。後台，阿May偷偷除低眼鏡抹眼角。' },
        { s: 'may', t: '我冇喊，係煙霧機。位置都係佢改嘅。' }
      ],
      choices: [
        { t: '散場後同全體工作人員影大合照', fx: { affection: 10, charm: 10, stress: -15 },
          reply: [ { s: 'kelly', t: '大家擺 V！唔係，擺企鵝！', face: 'happy' } ] },
        { t: '「下一場，你想設計咩？」', fx: { affection: 8, fame: 200, prestige: 5 },
          reply: [ { s: 'kelly', t: '你問得啱。我已經畫咗第一張草圖喇。', face: 'happy' } ] }
      ],
      fx: { flag: 'kelly_dream', prestige: 20 }
    }
  ],
  endings: {
    dream: '陳慧琳嘅紅館演唱會成為全城話題，報章用咗成版介紹佢親手設計嘅白色舞台同服裝，設計學院請佢返去做講座。手執最受歡迎女歌手獎座，佢喺台上講咗個超級爛嘅 gag，全場笑足一分鐘。記者問佢點樣做到咁高貴又咁親民，佢答：「高貴係件衫嘅，親民係我嘅。」{co} 會議室牆上，掛住一張紙巾畫——一個拎住計數機、皺晒眉嘅小人。',
    good: '陳慧琳成為樂壇最受歡迎嘅女歌手之一，歌迷鍾意佢嘅氣質，更鍾意佢嘅爛 gag。紅館嘅夢想仲差一步，佢笑住揚一揚草圖簿：「我仲有好多張未畫完。」',
    normal: '陳慧琳約滿離開 {co}，臨走留低一本畫滿舞台草圖嘅簿仔。佢話：「呢啲留畀你哋，等我哋下次再一齊整。」'
  }
};
