window.STORIES = window.STORIES || {};
STORIES.louis = {
  dream: '擺脫古裝小生框框，攞下視帝，再喺大銀幕擔正男主角。',
  chapters: [
    {
      id: 'louis_1',
      title: '第一章：曬黑咗嘅小生',
      cond: {},
      bg: 'office',
      scenes: [
        { s: 'narr', t: '會議室門口，企住一個曬到古銅色嘅男人，戴住鴨舌帽，手上拎住一袋橙。' },
        { s: 'may', t: '……送貨？後樓梯呀。' },
        { s: 'louis', t: '我係古天樂。', face: 'normal' },
        { s: 'may', t: '……！對唔住！你以前唔係好白㗎咩？電視入面嗰個書生呢？' },
        { s: 'louis', t: '曬黑咗。', face: 'normal' },
        { s: 'narr', t: '佢將袋橙放喺枱面，推到阿May面前。' },
        { s: 'louis', t: '畀大家食。', face: 'happy' },
        { s: 'me', t: '多謝。你今日嚟，有冇乜想講？' },
        { s: 'louis', t: '……我唔想再做書生。', face: 'normal' },
        { s: 'narr', t: '一陣沉默。佢好似諗緊點講落去。' },
        { s: 'louis', t: '啲人見到我就諗起長頭髮、搖扇。我想拍時裝劇、拍電影，做啲有血有肉嘅角色。', face: 'normal' },
        { s: 'louis', t: '大公司話我呢個樣唔好浪費。我覺得，個樣唔係我。', face: 'normal' },
        { s: 'may', t: '老闆，佢講咗六句說話，我估佢今個月嘅額度已經用晒。' }
      ],
      choices: [
        { t: '「好，由今日起，我幫你推掉所有古裝劇。」', fx: { affection: 8, act: 10, money: -2000 },
          reply: [ { s: 'louis', t: '……多謝。', face: 'happy' },
                   { s: 'may', t: '佢笑咗！佢識笑㗎！' } ] },
        { t: '「先接一套時裝劇試水溫，慢慢轉型。」', fx: { affection: 5, act: 8, rel_tv: 5 },
          reply: [ { s: 'louis', t: '好。慢慢嚟。', face: 'normal' } ] },
        { t: '剝個橙同佢一齊食', fx: { affection: 6, stress: -8 },
          reply: [ { s: 'louis', t: '……甜唔甜？', face: 'normal' },
                   { s: 'me', t: '甜。' },
                   { s: 'louis', t: '我揀㗎。', face: 'happy' } ] }
      ],
      fx: { flag: 'louis_signed' }
    },
    {
      id: 'louis_2',
      title: '第二章：茶餐廳嘅匿名人',
      cond: { weeks: 8 },
      bg: 'chachaanteng',
      scenes: [
        { s: 'narr', t: '下晝三點半，深水埗一間茶餐廳。{me} 約咗 Louis 傾劇本。' },
        { s: 'npc', n: '伙記發哥', t: '古生！照舊？凍檸茶少甜，菠蘿油？' },
        { s: 'louis', t: '照舊。', face: 'happy' },
        { s: 'me', t: '你成日嚟？' },
        { s: 'louis', t: '近。', face: 'normal' },
        { s: 'npc', n: '伙記發哥', t: '近乜嘢呀，佢住港島喎！佢每個月都嚟，幫街坊老人家埋單，仲唔畀我講。' },
        { s: 'louis', t: '發哥。', face: 'angry' },
        { s: 'npc', n: '伙記發哥', t: '好好好，我乜都冇講過。菠蘿油嚟喇！' },
        { s: 'narr', t: '隔籬枱一個婆婆行過嚟，塞咗兩個利是畀 Louis。' },
        { s: 'npc', n: '陳婆婆', t: '後生仔，多謝你上次幫我買藥。食多啲，你瘦咗喇。' },
        { s: 'louis', t: '婆婆，唔使……你留返自己用。', face: 'normal' },
        { s: 'narr', t: '婆婆走咗，Louis 低頭攪住杯凍檸茶，耳仔有啲紅。' },
        { s: 'louis', t: '……唔好話畀記者聽。做善事，唔係做騷。', face: 'normal' }
      ],
      choices: [
        { t: '「放心，我乜都冇見過。」', fx: { affection: 10, stress: -5, flag: 'louis_secret' },
          reply: [ { s: 'louis', t: '……夠義氣。菠蘿油分你一半。', face: 'happy' } ] },
        { t: '「下次叫埋我，我都想幫手。」', fx: { affection: 8, charm: 10 },
          reply: [ { s: 'louis', t: '好。下個月，帶米。', face: 'happy' } ] },
        { t: '「其實低調啲宣傳，可以感染多啲人做善事。」', fx: { affection: -3, fame: 80, rel_media: 3 },
          reply: [ { s: 'louis', t: '……唔好。我唔想。', face: 'normal' },
                   { s: 'may', t: '老闆，你頭先差少少被人趕出茶餐廳。' } ] }
      ]
    },
    {
      id: 'louis_3',
      title: '第三章：警察，唔係書生',
      cond: { fame: 2000, record: { dramaLead: 1 } },
      bg: 'studio_tv',
      scenes: [
        { s: 'narr', t: '時裝警匪劇擔正男主角，播出之後收視節節上升。今日拍大結局。' },
        { s: 'npc', n: '監製黃生', t: 'Louis，呢場你要喊。唔係書生嗰種流一滴淚，係真係心痛嗰種。' },
        { s: 'louis', t: '明白。', face: 'normal' },
        { s: 'narr', t: '第一 take，佢眼眶紅咗，但冇眼淚。' },
        { s: 'npc', n: '監製黃生', t: '唔夠！你仲喺度做緊靚仔！' },
        { s: 'louis', t: '……再畀我五分鐘。', face: 'normal' },
        { s: 'narr', t: '佢行去後樓梯，坐喺梯級上。{me} 跟住出去，遞咗支水畀佢。' },
        { s: 'louis', t: '我驚。驚一喊，啲人又話「書生喊得好靚」。', face: 'sad' },
        { s: 'me', t: '咁就唔好諗靚唔靚。諗吓呢個角色失去咗啲乜。' },
        { s: 'louis', t: '……佢失去咗佢最好嘅兄弟。', face: 'normal' },
        { s: 'narr', t: '第二 take。佢跪喺地上，一句對白都講唔出，只係揸實拳頭，眼淚一滴一滴跌落地。' },
        { s: 'npc', n: '監製黃生', t: '……Cut。好。好到我都想喊。' },
        { s: 'may', t: '老闆，片場啲阿姐已經開始傳紙巾。' }
      ],
      choices: [
        { t: '「今日之後，冇人再叫你書生。」', fx: { affection: 8, act: 25, stress: -5 },
          reply: [ { s: 'louis', t: '……希望啦。', face: 'happy' } ] },
        { t: '請全組人食宵夜慶祝殺青', fx: { affection: 6, rel_tv: 8, money: -3000 },
          reply: [ { s: 'louis', t: '我出一半。兄弟嘛。', face: 'happy' } ] },
        { t: '安排佢見電影公司嘅監製', fx: { affection: 5, rel_film: 8, fame: 80 },
          reply: [ { s: 'louis', t: '電影……好。我準備。', face: 'normal' } ] }
      ],
      fx: { fame: 100 }
    },
    {
      id: 'louis_4',
      title: '第四章：兄弟同框框',
      cond: { fame: 3500, act: 450 },
      bg: 'harbour',
      scenes: [
        { s: 'narr', t: '尖沙咀海旁，夜晚嘅風好涼。Louis 約 {me} 出嚟，手上拎住兩份劇本。' },
        { s: 'louis', t: '兩份。', face: 'normal' },
        { s: 'narr', t: '第一份，係電視台大製作古裝劇，片酬係平時三倍。第二份，係一套細成本電影，角色係個落魄拳手，要曬得更黑、增肌十磅。' },
        { s: 'louis', t: '電視台話，呢套古裝係為我度身訂造。監製係以前好照顧我嘅大哥。', face: 'normal' },
        { s: 'narr', t: '這時一架黑色房車停喺附近，車窗落下。' },
        { s: 'boss', t: '古生，咁啱呀。嚟我星皇，古裝劇、電影我全包，你唔使揀。' },
        { s: 'boss', t: '當然，電影就等你個書生形象再賣多幾年先講。' },
        { s: 'louis', t: '……多謝，唔使。', face: 'normal' },
        { s: 'boss', t: '{me}，你個藝人好有性格喎。可惜性格唔可以當飯食。' },
        { s: 'narr', t: '房車開走。Louis 望住海，好耐都冇出聲。' },
        { s: 'louis', t: '大哥對我好。唔接，我驚佢失望。接，我又返去框框入面。', face: 'sad' },
        { s: 'louis', t: '你點睇？', face: 'normal' }
      ],
      choices: [
        { t: '「同大哥坦白講，佢會明白你。接電影。」', fx: { affection: 12, act: 20, rel_tv: -3, rel_film: 8, flag: 'louis_film' },
          reply: [ { s: 'louis', t: '……我自己同佢講。當面講。', face: 'normal' },
                   { s: 'louis', t: '聽日開始，增肌。', face: 'happy' } ] },
        { t: '「兩套都接，古裝劇做最後一套，電影排喺後面。」', fx: { affection: 6, money: 8000, stress: 15, stamina: -10 },
          reply: [ { s: 'louis', t: '最後一套……好，為大哥。之後，唔再回頭。', face: 'normal' } ] },
        { t: '「你心入面已經有答案，我撐你。」', fx: { affection: 8, stress: -10, charm: 10 },
          reply: [ { s: 'louis', t: '……拳手。我要做拳手。', face: 'happy' } ] }
      ]
    },
    {
      id: 'louis_5',
      title: '最終章：視帝與拳手',
      cond: { award: 'tv_actor', record: { filmLead: 1 } },
      bg: 'press',
      scenes: [
        { s: 'narr', t: '電影首映記者會。台下閃光燈閃個不停。幾個月前，佢憑時裝劇攞咗視帝；今日，佢擔正嘅拳手電影首映。' },
        { s: 'may', t: '老闆，佢準備咗講稿，總共三行。我覺得已經係佢人生最長嘅演講。' },
        { s: 'npc', n: '記者', t: '古生，由古裝小生到視帝，再到電影男主角，你有冇嘢想講？' },
        { s: 'louis', t: '……多謝大家。', face: 'normal' },
        { s: 'narr', t: '全場靜咗。佢望咗一眼台側嘅 {me}，深呼吸。' },
        { s: 'louis', t: '以前人哋話我靚仔。我唔鍾意。我想人哋記得我嘅角色，唔係我塊面。', face: 'normal' },
        { s: 'louis', t: '多謝我嘅大哥，佢叫我放膽去飛。多謝 {co}，幫我推咗好多套古裝劇。', face: 'happy' },
        { s: 'narr', t: '台下笑聲一片。坐喺第一排嘅電視台監製大哥，舉起手比咗個讚。' },
        { s: 'npc', n: '記者', t: '聽講你私下做好多善事，可唔可以講吓？' },
        { s: 'louis', t: '冇。我冇做過。', face: 'normal' },
        { s: 'narr', t: '人群後面，茶餐廳嘅發哥同陳婆婆擠喺度，婆婆揮住一袋橙。' },
        { s: 'louis', t: '……講完。去食菠蘿油。', face: 'happy' },
        { s: 'may', t: '三行講稿，佢講咗兩行半。老闆，算超額完成。' }
      ],
      choices: [
        { t: '「菠蘿油我請。」', fx: { affection: 10, stress: -15 },
          reply: [ { s: 'louis', t: '凍檸茶少甜。仲有，婆婆嗰份都要。', face: 'happy' } ] },
        { t: '「下一套電影，你想做咩角色？」', fx: { affection: 8, act: 15, fame: 200 },
          reply: [ { s: 'louis', t: '……殺手。或者廚師。總之，唔係書生。', face: 'happy' } ] }
      ],
      fx: { flag: 'louis_dream', prestige: 20 }
    }
  ],
  endings: {
    dream: '古天樂憑時裝劇登上視帝寶座，再以落魄拳手一角喺大銀幕擔正，影評話佢「用一身黝黑皮膚，打破咗觀眾對小生嘅想像」。之後佢接拍嘅角色越嚟越闊：殺手、警察、廚師，就係冇再做書生。記者成日問佢點解咁低調，佢永遠只答兩個字：「冇嘢。」不過深水埗嗰間茶餐廳嘅牆上，一直貼住張相——佢同 {me}、阿May同一班街坊，圍住一大枱菠蘿油。',
    good: '古天樂成功擺脫小生形象，成為收視同人氣都好高嘅實力派。視帝同電影主角嘅夢想仲未齊全，佢話：「唔急。慢慢嚟。」然後又去咗曬太陽。',
    normal: '古天樂約滿離開 {co}，臨走留低一袋橙。阿May話佢講咗成段說話：「多謝。再見。保重。」對佢嚟講，已經係長篇告別。'
  }
};
