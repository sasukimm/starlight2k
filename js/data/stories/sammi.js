window.STORIES = window.STORIES || {};
STORIES.sammi = {
  dream: '喺電影同樂壇兩條路同時行到最高峰——叫座喜劇女主角，同時首首都係金曲。',
  chapters: [
    {
      id: 'sammi_1',
      title: '第一章：準時到嘅天后',
      cond: {},
      bg: 'office',
      scenes: [
        { s: 'narr', t: '會議定咗七點。六點四十五分，門鐘已經響。' },
        { s: 'may', t: '……鄭小姐？你早咗十五分鐘喎，我連杯都未洗。' },
        { s: 'sammi', t: '唔緊要唔緊要！我習慣早到，遲到我會成晚瞓唔着㗎。', face: 'happy' },
        { s: 'narr', t: '佢一坐低，就由手袋拎出一本厚厚嘅筆記簿，貼滿顏色標籤。' },
        { s: 'sammi', t: '{me}，我做咗少少功課。呢度係我未來兩年想做嘅嘢：唱片、演唱會、電影……', face: 'normal' },
        { s: 'me', t: '少少？呢本嘢厚過電話簿喎。' },
        { s: 'sammi', t: '哈哈，我就係咁㗎喇，乜都想做到一百分。人哋話我舞台女王，我驚自己做唔返嗰個女王咋。', face: 'happy' },
        { s: 'may', t: '老闆，終於有個藝人比你更有計劃，我好感動。' },
        { s: 'sammi', t: '仲有呀，我好想拍多啲喜劇！觀眾笑嘅時候，我覺得自己好有用。', face: 'happy' },
        { s: 'sammi', t: '不過……我有時會逼得自己太緊。如果見到我唔妥，你可唔可以提我一聲？', face: 'normal' },
        { s: 'me', t: '你想我點提你？' },
        { s: 'sammi', t: '唔知呀，你自己諗啦，你係經理人嘛！', face: 'happy' }
      ],
      choices: [
        { t: '「每個月我請你飲一次糖水，唔准傾工作。」', fx: { affection: 8, stress: -10 },
          reply: [ { s: 'sammi', t: '糖水！我要楊枝甘露！一言為定！', face: 'happy' } ] },
        { t: '「你本筆記簿，我逐頁同你傾。」', fx: { affection: 5, talk: 10, charm: 5 },
          reply: [ { s: 'sammi', t: '真係？好多人睇兩頁就話好忙喎！你係好人！', face: 'happy' } ] },
        { t: '「首先，演唱會要再大啲。」', fx: { affection: 3, dance: 10, stress: 5 },
          reply: [ { s: 'sammi', t: '再大啲？……好！我今晚返去即刻再寫多十頁！', face: 'surprised' },
                   { s: 'may', t: '老闆，你闖禍喇。' } ] }
      ],
      fx: { flag: 'sammi_signed' }
    },
    {
      id: 'sammi_2',
      title: '第二章：笑到肚痛嘅片場',
      cond: { weeks: 8 },
      bg: 'filmset',
      scenes: [
        { s: 'narr', t: '喜劇片場。劇本寫住女主角要喺婚宴上跌入蛋糕。' },
        { s: 'npc', n: '導演杜生', t: 'Sammi，呢場一 take 過，蛋糕得一個咋，整多個要等兩個鐘。' },
        { s: 'sammi', t: '放心！我喺屋企用枕頭練咗五十次！', face: 'happy' },
        { s: 'may', t: '老闆，佢對住枕頭跌五十次……我唔知應該讚定應該驚。' },
        { s: 'narr', t: 'Action！佢一個轉身、一腳踩空，成個人插入蛋糕，淨係露出兩隻手仲擺緊 V 字。' },
        { s: 'npc', n: '導演杜生', t: '……哈哈哈哈！Cut！收貨！我笑到個監視器都震！' },
        { s: 'sammi', t: '{me}！有冇效果呀？好唔好笑呀？我個樣係咪好核突？', face: 'happy' },
        { s: 'me', t: '你成塊面都係忌廉，我睇唔到你個樣。' },
        { s: 'sammi', t: '哈哈哈！咁就最好喇！', face: 'happy' },
        { s: 'narr', t: '收工後，佢坐喺化妝間一邊抹忌廉，一邊靜咗落嚟。' },
        { s: 'sammi', t: '其實我好鍾意拍喜劇。但每次觀眾笑完，我都會諗：下一套仲好唔好笑呢？', face: 'normal' },
        { s: 'sammi', t: '唱歌又係咁，上一首入咗十大，下一首就驚冇。我係咪好傻？', face: 'sad' }
      ],
      choices: [
        { t: '「今日你令成個片場笑咗，呢一刻已經好成功。」', fx: { affection: 8, stress: -12 },
          reply: [ { s: 'sammi', t: '……係喎，我都笑咗好多次。多謝你，我開心返喇！', face: 'happy' } ] },
        { t: '「驚就代表你在乎，我哋一齊準備好啲。」', fx: { affection: 5, act: 15, stress: -5 },
          reply: [ { s: 'sammi', t: '一齊準備！我最鍾意聽呢四個字！', face: 'happy' } ] },
        { t: '帶佢去食甜品，獎勵今日嘅蛋糕犧牲', fx: { affection: 6, stamina: 10, money: -500 },
          reply: [ { s: 'sammi', t: '又食蛋糕？……好呀！今次係入口，唔係入面！', face: 'happy' } ] }
      ]
    },
    {
      id: 'sammi_3',
      title: '第三章：雙線開火',
      cond: { fame: 3000, record: { film: 1, top10: 1 } },
      bg: 'studio_tv',
      scenes: [
        { s: 'narr', t: '喜劇電影票房大收，新歌又打入十大。今日電視台頒獎前嘅綵排，Sammi 已經企喺舞台中間。' },
        { s: 'npc', n: '編舞師Kenny', t: 'Sammi，第三段轉身遲咗零點一秒。' },
        { s: 'sammi', t: '再嚟！唔該再嚟！', face: 'normal' },
        { s: 'may', t: '老闆，佢今日排咗九次，舞蹈員已經開始用眼神求救。' },
        { s: 'me', t: 'Sammi，休息十分鐘啦。' },
        { s: 'sammi', t: '唔得呀！聽日記者會講電影，後日拍廣告，今晚唔排好，我冇時間再排！', face: 'angry' },
        { s: 'narr', t: '佢講完自己都愣咗一愣，然後深深吸咗一口氣。' },
        { s: 'sammi', t: '……對唔住，我唔係嬲你。我嬲自己個轉身。', face: 'sad' },
        { s: 'npc', n: '編舞師Kenny', t: '其實零點一秒，觀眾睇唔出㗎。' },
        { s: 'sammi', t: '觀眾睇唔出，但我知。', face: 'normal' },
        { s: 'me', t: '咁你知唔知，你而家個樣好攰？' },
        { s: 'sammi', t: '……知。但係雙線一齊上，係我一直想要嘅嘢，我唔想錯過。', face: 'normal' }
      ],
      choices: [
        { t: '幫佢重新編排行程，每日預留兩個鐘休息', fx: { affection: 8, stress: -15, stamina: 15 },
          reply: [ { s: 'sammi', t: '兩個鐘……可以用嚟敷面膜同瞓覺？你係天使！', face: 'happy' } ] },
        { t: '「零點一秒，我陪你排到準為止。」', fx: { affection: 5, dance: 20, stress: 8 },
          reply: [ { s: 'sammi', t: '好！最後一次！……真係最後一次！', face: 'happy' },
                   { s: 'npc', n: '編舞師Kenny', t: '佢頭先都係咁講。' } ] },
        { t: '推咗聽日個廣告，保留體力', fx: { affection: 6, stress: -10, money: -3000, rel_media: -2 },
          reply: [ { s: 'sammi', t: '推咗？咁……好，我信你。聽日我會好精神咁出現！', face: 'happy' } ] }
      ],
      fx: { fame: 100 }
    },
    {
      id: 'sammi_4',
      title: '第四章：唔使做女王嘅一日',
      cond: { weeks: 18, fame: 4500 },
      bg: 'rooftop',
      scenes: [
        { s: 'narr', t: '一連幾個月嘅通告之後，Sammi 喺記者會上講錯咗新片嘅名。佢笑住補救，但 {me} 睇到佢隻手喺度震。' },
        { s: 'narr', t: '收工之後，{me} 喺公司天台搵到佢。夕陽好紅，佢抱住膝頭坐喺度。' },
        { s: 'sammi', t: '你嚟啦。我冇事呀，吹吓風啫。', face: 'normal' },
        { s: 'me', t: '你本筆記簿呢？' },
        { s: 'sammi', t: '……我今日冇帶。第一次冇帶。', face: 'sad' },
        { s: 'sammi', t: '我好怕。怕停一停，啲人就唔記得我；怕唔夠好，就對唔住支持我嘅人。', face: 'sad' },
        { s: 'narr', t: '樓梯口有腳步聲，阿May拎住兩碗楊枝甘露上嚟。' },
        { s: 'may', t: '老闆話每個月請一次，今個月佢未請，我代佢請，記佢數。' },
        { s: 'sammi', t: '……哈，你哋真係……', face: 'happy' },
        { s: 'narr', t: '同一時間，{me} 嘅電話響起，係霍老闆。' },
        { s: 'boss', t: '聽講鄭小姐好攰喎？嚟我星皇，我安排專人照顧，你間細公司搞唔掂天后嘅。' },
        { s: 'me', t: '多謝關心，佢而家食緊糖水，冇時間聽電話。' },
        { s: 'sammi', t: '{me}……我想停一停。唔係唔做，係想休息吓，記返我點解鍾意唱歌。', face: 'normal' }
      ],
      choices: [
        { t: '「好，放兩星期假，所有通告我嚟搞。」', fx: { affection: 12, stress: -30, money: -5000, flag: 'sammi_rest' },
          reply: [ { s: 'sammi', t: '兩星期！我要去行山、煲劇、學整蛋糕！', face: 'happy' },
                   { s: 'may', t: '學整蛋糕？上次唔係插過入去咩？' } ] },
        { t: '「我哋一齊減一半通告，揀你最想做嘅。」', fx: { affection: 8, stress: -20, fame: -50 },
          reply: [ { s: 'sammi', t: '揀最想做嘅……咁我揀喜劇同演唱會！其他可以等。', face: 'happy' } ] },
        { t: '「休息唔係退步，係為咗行更遠。」', fx: { affection: 6, stress: -15, charm: 10 },
          reply: [ { s: 'sammi', t: '呢句我要寫入筆記簿第一頁。', face: 'happy' } ] }
      ]
    },
    {
      id: 'sammi_5',
      title: '最終章：雙線天后',
      cond: { record: { filmLead: 2, top10: 3 }, fame: 6000 },
      bg: 'award',
      scenes: [
        { s: 'narr', t: '頒獎禮後台。佢擔正嘅第二套喜劇剛剛成為年度票房冠軍，三首歌打入十大。' },
        { s: 'may', t: '老闆，佢已經換咗三套衫，第四套準備緊。我建議下年買件會自己換嘅。' },
        { s: 'sammi', t: '{me}！快啲睇吓，我今晚呢條裙得唔得？會唔會太閃？', face: 'happy' },
        { s: 'me', t: '你今晚就算着睡衣都閃。' },
        { s: 'sammi', t: '哈哈，你學壞咗！', face: 'happy' },
        { s: 'narr', t: '佢由手袋拎出嗰本筆記簿，翻到最後一頁，上面只寫咗一行字。' },
        { s: 'sammi', t: '「休息唔係退步，係為咗行更遠。」我日日都睇。', face: 'normal' },
        { s: 'npc', n: '司儀', t: '下一位表演嘉賓——電影同樂壇雙料天后，鄭秀文！' },
        { s: 'narr', t: '音樂響起，佢衝出台，轉身、跳躍、落地，每一個動作都準到零點一秒。' },
        { s: 'narr', t: '唱到一半，佢突然對住鏡頭扮咗個跌入蛋糕嘅鬼臉，全場大笑，跟住掌聲如雷。' },
        { s: 'sammi', t: '多謝大家！多謝我屋企人！仲有……多謝成日請我食糖水嘅 {co}！', face: 'happy' },
        { s: 'may', t: '佢喺全港直播講糖水……下個月我哋可能要開糖水舖。' },
        { s: 'sammi', t: '{me}，聽日放假一日好唔好？我想同大家去飲茶，唔傾工作！', face: 'happy' }
      ],
      choices: [
        { t: '「好！飲茶我請！」', fx: { affection: 10, stress: -20, money: -2000 },
          reply: [ { s: 'sammi', t: '耶！我要叫晒成枱點心！', face: 'happy' } ] },
        { t: '「放一日？我畀你放三日！」', fx: { affection: 8, stress: -30, stamina: 20 },
          reply: [ { s: 'sammi', t: '三日？你係咪發燒？……我收貨！', face: 'happy' } ] }
      ],
      fx: { flag: 'sammi_dream', prestige: 20, fame: 200 }
    }
  ],
  endings: {
    dream: '2003 年，鄭秀文同時攞下年度票房冠軍女主角同樂壇多項大獎，報紙頭條寫住「雙線天后」。不過佢喺訪問入面講得最多嘅唔係獎座，而係「學識休息」。佢話以前覺得要做到一百分先值得被愛，後來先明白，觀眾同身邊嘅人，係愛緊嗰個肯笑、肯跌、肯停一停再出發嘅自己。{co} 會議室多咗一個雪櫃，入面長期有楊枝甘露。',
    good: '鄭秀文成為家傳戶曉嘅天后，電影同唱片都好成功，只係雙線頂峰仲差少少。佢合埋筆記簿，笑住同 {me} 講：「唔緊要，留啲嘢畀下一本寫。」',
    normal: '鄭秀文喺 {co} 嘅日子穩穩陣陣，演出依然精彩。約滿嗰日佢送咗本空白筆記簿畀 {me}：「記住，你都要休息呀。」'
  }
};
