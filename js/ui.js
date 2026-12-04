/* 《星光千禧 · 港星經理人》 — 畫面互動、日程矩陣與視覺小說演出控制器 */
window.UI = (function () {
  let activeBrush = null; // 日程簿目前選取嘅筆刷代號
  let selCell = { aIdx: 0, day: 0 };
  let selArtistId = null;
  let weekTimer = null;
  let weekSpeed = 1;
  let vnState = null;
  let typeTimer = null;

  // 會議室橢圓桌四個藝人對稱座位座標（對應 office_harbour.png，絕不重疊）
  const SEAT_COORDS = [
    { left: 330, top: 238 }, // 左後席
    { left: 750, top: 238 }, // 右後席
    { left: 295, top: 432 }, // 左前席
    { left: 785, top: 432 }, // 右前席
  ];

  function $(id) { return document.getElementById(id); }
  function sfx(name) { if (window.SFX && SFX.play) SFX.play(name); }
  function bgm(name) { if (window.SFX && SFX.bgm) SFX.bgm(name); }

  let rotateDismissed = false;

  function fitStage() {
    const st = $('stage');
    const vp = $('viewport');
    if (!st || !vp) return;
    const cs = getComputedStyle(vp);
    const padX = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
    const padY = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);
    const vw = ((window.visualViewport && window.visualViewport.width) || window.innerWidth) - padX;
    const vh = ((window.visualViewport && window.visualViewport.height) || window.innerHeight) - padY;
    const scale = Math.min(vw / 1280, vh / 720);
    st.style.transform = `translate(-50%, -50%) scale(${Math.max(0.2, scale).toFixed(4)})`;

    // iPhone 直屏時顯示溫馨橫屏提示（可隨時點「照直屏繼續玩」關閉）
    const rot = $('rotate-overlay');
    if (rot) {
      const isPortraitPhone = (vh > vw) && (vw < 720) && !rotateDismissed;
      rot.style.display = isPortraitPhone ? 'flex' : 'none';
    }
  }

  function toast(msg, ms) {
    const box = $('toast-box');
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    box.appendChild(el);
    setTimeout(() => { el.remove(); }, ms || 3000);
  }

  function setBg(key) {
    $('bg-layer').style.backgroundImage = `url("${ART.bgUrl(key)}")`;
  }

  // ---------- 初始化與標題畫面 ----------
  function init() {
    window.addEventListener('resize', fitStage);
    window.addEventListener('orientationchange', () => setTimeout(fitStage, 120));
    if (window.visualViewport) window.visualViewport.addEventListener('resize', fitStage);
    fitStage();

    // 防止 iOS Safari 雙擊放大與雙指縮放
    document.addEventListener('gesturestart', (e) => e.preventDefault(), { passive: false });
    document.addEventListener('gesturechange', (e) => e.preventDefault(), { passive: false });
    let lastTouchEnd = 0;
    document.addEventListener('touchend', (e) => {
      const tag = e.target && e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      const now = Date.now();
      if (now - lastTouchEnd <= 300) e.preventDefault();
      lastTouchEnd = now;
    }, { passive: false });

    // iOS 觸控即刻解鎖 Web Audio，並在切離 App／鎖屏時自動靜音暫停
    const unlockAudio = () => { if (window.SFX && SFX.init) SFX.init(); };
    document.body.addEventListener('pointerdown', unlockAudio, { once: true });
    document.body.addEventListener('touchstart', unlockAudio, { once: true, passive: true });
    let wasMutedBeforeHide = false;
    document.addEventListener('visibilitychange', () => {
      if (!window.SFX || !SFX.mute) return;
      if (document.hidden) {
        wasMutedBeforeHide = SFX.isMuted();
        if (!wasMutedBeforeHide) SFX.mute(true);
      } else {
        if (!wasMutedBeforeHide) SFX.mute(false);
      }
    });

    if ($('btn-dismiss-rotate')) {
      $('btn-dismiss-rotate').onclick = () => {
        rotateDismissed = true;
        $('rotate-overlay').style.display = 'none';
      };
    }

    // 註冊 PWA Service Worker（僅限 http/https，例如 GitHub Pages）
    if ('serviceWorker' in navigator && /^https?:/.test(location.protocol)) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }

    showTitleScreen();
  }

  function showTitleScreen() {
    setBg('title');
    bgm('title');
    $('hud-top').style.display = 'none';
    $('scene-actors').innerHTML = '';
    $('office-trophies').innerHTML = '';
    $('roster-strip').innerHTML = '';
    $('city-pins').innerHTML = '';
    $('city-pins').classList.remove('active');
    $('cmd-dock').style.display = 'none';
    $('bottom-ticker').style.display = 'none';
    $('week-runner').classList.remove('show');
    $('vn-layer').classList.remove('show');
    closeModal();

    const ts = $('title-screen');
    ts.style.display = 'flex';
    const hasAuto = !ENG.listSaves()[0].empty;
    ts.innerHTML = `
      <div class="title-logo-box">
        <div class="title-era">✦ 2000 – 2003 HONG KONG MILLENNIUM ✦</div>
        <h1 class="title-main">星光千禧</h1>
        <div class="title-sub">港 星 經 理 人 物語</div>
      </div>
      <div class="title-menu">
        <button class="gbtn gold" id="btn-new-game">✨ 創立經紀公司</button>
        ${hasAuto ? `<button class="gbtn rose" id="btn-continue">▶ 繼續上次進度</button>` : ''}
        <button class="gbtn" id="btn-load-title">📂 讀取存檔</button>
        <button class="gbtn" id="btn-sound-title">🔊 音效設定</button>
      </div>
      <div style="margin-top:18px;font-size:12.5px;color:#b8c7e8;opacity:0.85;">
        致敬《明星志願3》單機經營體驗｜簽約最多四名香港千禧藝人・排程培訓・試鏡爭獎・圓夢紅館
      </div>
    `;

    $('btn-new-game').onclick = () => { if (window.SFX) SFX.init(); sfx('confirm'); openNewGameModal(); };
    if ($('btn-continue')) {
      $('btn-continue').onclick = () => {
        if (window.SFX) SFX.init();
        if (ENG.loadGame('auto')) { sfx('confirm'); $('title-screen').style.display = 'none'; renderCurrentPhase(); }
      };
    }
    $('btn-load-title').onclick = () => { if (window.SFX) SFX.init(); sfx('click'); openSaveLoadModal('load'); };
    $('btn-sound-title').onclick = () => { if (window.SFX) SFX.init(); sfx('click'); openAudioModal(); };
  }

  // ---------- 開新遊戲設定視窗 ----------
  function openNewGameModal() {
    const starters = DATA.ARTISTS.filter(a => a.starter);
    let picked = ['joey', 'miriam'];

    function renderModal() {
      openModal('✨ 創立你嘅香港千禧經紀公司', `
        <div style="display:grid;grid-template-columns:330px 1fr;gap:18px;">
          <div class="palette-box">
            <div class="palette-sec-title">經理人與公司資料</div>
            <label style="font-size:13px;color:#cbd5e1;">你嘅稱呼（經理人姓名）：</label>
            <input id="inp-me" value="林生" maxlength="10" style="width:100%;margin:6px 0 12px;padding:8px 12px;border-radius:8px;border:1.5px solid #ffd166;background:#0d152c;color:#fff;font-size:15px;font-weight:700;"/>
            <label style="font-size:13px;color:#cbd5e1;">經紀公司名稱：</label>
            <input id="inp-co" value="星光娛樂" maxlength="12" style="width:100%;margin:6px 0 14px;padding:8px 12px;border-radius:8px;border:1.5px solid #ffd166;background:#0d152c;color:#fff;font-size:15px;font-weight:700;"/>
            <div style="font-size:12.5px;line-height:1.6;color:#dbeafe;background:rgba(255,255,255,0.05);padding:10px;border-radius:8px;">
              📌 <b>千禧開局提示：</b><br/>
              ・開局資金 <b>$520,000</b>，公司最多同時管理 <b>4 名藝人</b>。<br/>
              ・請先揀選 <b>1 至 2 位</b> 新人免簽約金加盟（推薦必選核心角色<b>容祖兒</b>）。<br/>
              ・隨住月份推進，楊千嬅、古巨基、陳奕迅、張栢芝、梁詠琪、謝霆鋒、古天樂、鄭秀文、陳慧琳將陸續約滿開放簽約！
            </div>
          </div>
          <div>
            <div class="palette-sec-title">揀選開山門生（已選 ${picked.length}/2 位，免簽約金）</div>
            <div style="display:flex;flex-direction:column;gap:10px;">
              ${starters.map(a => {
                const on = picked.includes(a.id);
                return `
                <div class="info-card starter-pick" data-id="${a.id}" style="cursor:pointer;border-color:${on ? '#ffd166' : 'rgba(255,255,255,0.18)'};background:${on ? 'rgba(59,91,219,0.36)' : 'rgba(10,16,36,0.72)'}">
                  <img class="portrait-tall" src="${ART.portraitUrl(a.id)}"/>
                  <div style="flex:1">
                    <div style="display:flex;justify-content:space-between;align-items:center;">
                      <span style="font-size:18px;font-weight:900;color:#ffe599;">${a.name} <small style="color:#b8c7e8;font-size:12px;">${a.age}歲・${a.tag}</small></span>
                      <span style="padding:3px 12px;border-radius:12px;font-size:12px;font-weight:800;background:${on ? '#ffd166' : 'rgba(255,255,255,0.12)'};color:${on ? '#1b1612' : '#cbd5e1'};">${on ? '✓ 已揀選簽約' : '點擊揀選'}</span>
                    </div>
                    <div style="font-size:13px;color:#e2e8f0;margin:6px 0;">${a.bio}</div>
                    <div style="font-size:12px;color:#93c5fd;">初始能力：歌藝 ${a.st.sing}｜演技 ${a.st.act}｜舞蹈 ${a.st.dance}｜口才 ${a.st.talk}｜魅力 ${a.st.charm}</div>
                  </div>
                </div>`;
              }).join('')}
            </div>
            <div style="margin-top:14px;display:flex;justify-content:flex-end;gap:12px;">
              <button class="gbtn" id="btn-cancel-ng">返回</button>
              <button class="gbtn gold" id="btn-go-ng">🎬 掛牌開業・進入千禧年！</button>
            </div>
          </div>
        </div>
      `);

      document.querySelectorAll('.starter-pick').forEach(el => {
        el.onclick = () => {
          const id = el.dataset.id;
          const meVal = $('inp-me').value;
          const coVal = $('inp-co').value;
          if (picked.includes(id)) {
            if (picked.length > 1) picked = picked.filter(x => x !== id);
            else toast('最少要簽 1 位開山藝人呀！');
          } else {
            if (picked.length >= 2) picked.shift();
            picked.push(id);
          }
          sfx('click');
          renderModal();
          $('inp-me').value = meVal;
          $('inp-co').value = coVal;
        };
      });

      $('btn-cancel-ng').onclick = () => { sfx('cancel'); closeModal(); };
      $('btn-go-ng').onclick = () => {
        const meName = $('inp-me').value.trim() || '林生';
        const coName = $('inp-co').value.trim() || '星光娛樂';
        ENG.newGame({ meName, coName, starters: picked });
        ENG.saveGame('auto');
        sfx('levelup');
        closeModal();
        $('title-screen').style.display = 'none';
        playOpeningIntro(() => renderCurrentPhase());
      };
    }

    renderModal();
  }

  function playOpeningIntro(done) {
    const S = ENG.getState();
    const introChap = {
      title: '序幕：千禧煙花下嘅唐樓招牌',
      bg: 'office',
      scenes: [
        { s: 'narr', t: '2000 年 1 月，香港。維多利亞港啱啱放完跨年煙花，彌敦道兩旁嘅霓虹燈徹夜未眠。' },
        { s: 'narr', t: '喺星皇娛樂、寰宇唱片等大集團壟斷嘅娛樂圈入面，你用積蓄喺旺角租咗一層舊唐樓，掛起「{co}」嘅招牌。' },
        { s: 'may', t: '老闆 {me}，傳真機同電話線駁好晒喇！雖然張會議枱有啲花，但係坐滿四個紅星絕對夠位！' },
        { s: 'boss', t: '（電話傳來笑聲）喂，{me}？聽講你自己開公司喎！香港娛樂圈咁細，唔好怪我星皇娛樂唔留啖湯俾你飲呀！' },
        { s: 'me', t: '多謝霍老闆特意打嚟賀我開業。四年之後，紅館同金像獎見真章！' },
        { s: 'may', t: '講得好！啱啱簽約嘅藝人已經喺會議室等緊你——我哋即刻開始第一次公司例會啦！' },
      ],
    };
    playVN(introChap, null, done);
  }

  // ---------- 頂部狀態列更新 ----------
  function renderTopHud() {
    const S = ENG.getState();
    if (!S) return;
    const d = ENG.dateOf(S.t);
    const phaseLabel = S.phase === 'sunday_city' ? `☀ 週日外出 (${S.ap}/2)`
                     : S.phase === 'office' ? '🌙 週日晚公司例會'
                     : S.phase === 'week_run' ? '🎬 本週行程執行中' : '🏆 週末結算';
    const hud = $('hud-top');
    hud.style.display = 'flex';
    hud.innerHTML = `
      <div class="hud-group">
        <div class="hud-item"><span class="val" style="font-size:15px;">${S.co}</span></div>
        <span class="hud-divider"></span>
        <div class="hud-item"><span class="lbl">日期</span><span class="val">${d.label}</span></div>
        <span class="hud-phase">${phaseLabel}</span>
        ${S.sarsActive ? `<span class="hud-tag-alert">😷 全城抗疫期</span>` : ''}
        ${S.cepaActive ? `<span class="hud-phase" style="border-color:#8ce99a;color:#b2f2bb;">🚄 自由行開放</span>` : ''}
      </div>
      <div class="hud-group">
        <div class="hud-item"><span class="lbl">資金</span><span class="val" style="color:${S.money < 30000 ? '#ff6b6b' : '#f6d88b'}">$${S.money.toLocaleString()}</span></div>
        <span class="hud-divider"></span>
        <div class="hud-item"><span class="lbl">聲望</span><span class="val">${S.prestige}</span></div>
        <span class="hud-divider"></span>
        <div class="hud-item"><span class="lbl">藝人</span><span class="val">${S.roster.length}/4</span></div>
        <button class="hud-icon-btn" id="hud-btn-audio">${(window.SFX && SFX.isMuted && SFX.isMuted()) ? '🔇 靜音' : '🔊 音效'}</button>
        <button class="hud-icon-btn" id="hud-btn-save">💾 存檔</button>
        <button class="hud-icon-btn" id="hud-btn-help">❓ 指南</button>
      </div>
    `;
    $('hud-btn-audio').onclick = () => { sfx('click'); openAudioModal(); };
    $('hud-btn-save').onclick = () => { sfx('click'); openSaveLoadModal('both'); };
    $('hud-btn-help').onclick = () => { sfx('click'); openHelpModal(); };
  }

  // ---------- 根據當前階段切換主畫面 ----------
  function renderCurrentPhase() {
    const S = ENG.getState();
    if (!S) return;
    if (S.phase === 'ending') {
      // 終局前若有因最後一屆頒獎禮剛解鎖嘅最終章劇情，先演出圓夢劇情！
      const finalTrig = ENG.findTriggeredStory();
      if (finalTrig) {
        playVN(finalTrig.chapter, finalTrig.artist, () => renderCurrentPhase());
        return;
      }
      showFinalEndingScreen();
      return;
    }
    renderTopHud();
    if (S.phase === 'sunday_city') {
      renderCityScene();
    } else if (S.phase === 'office') {
      renderOfficeScene();
    }
  }

  // ---------- 階段一：週日日間香港大地圖 ----------
  function renderCityScene() {
    const S = ENG.getState();
    setBg('citymap');
    bgm('city');
    $('scene-actors').innerHTML = '';
    $('office-trophies').innerHTML = '';
    $('week-runner').classList.remove('show');
    renderRosterStrip();

    const pins = $('city-pins');
    pins.classList.add('active');
    pins.innerHTML = DATA.PLACES.map(p => `
      <div class="city-pin" data-id="${p.id}" style="left:${p.x}%;top:${p.y}%;" title="${p.desc}">
        <div class="pin-circle">${p.icon}</div>
        <div class="pin-label">${p.name}</div>
      </div>
    `).join('');

    pins.querySelectorAll('.city-pin').forEach(el => {
      el.onclick = () => handleCityPinClick(el.dataset.id);
    });

    const dock = $('cmd-dock');
    dock.className = 'city-mode';
    dock.style.display = 'flex';
    dock.innerHTML = `
      <div style="font-size:13.5px;font-weight:800;color:#f6d88b;">
        ☀ 週日自由活動｜剩餘行動力：<b style="font-size:16px;color:#fff;">${S.ap}</b> / 2（商場購物、銀行、紅館訂場唔扣行動力）
      </div>
      <div style="display:flex;gap:10px;">
        <button class="dock-btn" id="city-btn-chart">🏆 香江風雲榜</button>
        <button class="dock-btn go" id="city-btn-return">🌙 返公司開週日晚例會 ➔</button>
      </div>
    `;
    const tk = $('bottom-ticker');
    tk.style.display = 'flex';
    tk.innerHTML = `<span>📍 點選地圖地標拜訪電視城、唱片公司、電影公司或茶餐廳收風，完成後按右下角「返公司開例會」。</span><span style="color:#f6d88b;">🗞 ${S.news[0] || ''}</span>`;

    $('city-btn-chart').onclick = () => { sfx('click'); openChartsModal(); };
    $('city-btn-return').onclick = () => {
      sfx('confirm');
      S.phase = 'office';
      ENG.saveGame('auto');
      $('city-pins').innerHTML = '';
      $('city-pins').classList.remove('active');
      renderCurrentPhase();
    };
  }

  function handleCityPinClick(placeId) {
    sfx('click');
    if (placeId === 'mall') { openMallGiftModal(); return; }
    if (placeId === 'bank') { openCompanyModal('bank'); return; }
    if (placeId === 'coli') { openJobsModal('concert'); return; }

    const res = ENG.visitCityPlace(placeId);
    if (!res.ok) { sfx('fail'); toast(res.msg); return; }
    sfx('event');

    // 以短篇場景對話呈現外出奇遇與拜訪成果
    const sceneObj = {
      title: `📍 外出拜訪：${DATA.PLACES.find(p => p.id === placeId).name}`,
      bg: res.bg,
      scenes: [
        res.speaker === 'npc'
          ? { s: 'npc', n: res.npcName, t: res.msg }
          : { s: res.speaker, t: res.msg },
      ],
    };
    playVN(sceneObj, null, () => renderCurrentPhase());
  }

  function openMallGiftModal() {
    const S = ENG.getState();
    openModal('🛍 時代商場精品店（買禮物唔扣行動力）', `
      <div style="margin-bottom:10px;font-size:13.5px;color:#dbeafe;">買定藝人鍾意嘅禮物，返公司開會時喺「藝人檔案 → 送禮」送出，可大幅提升好感同減壓！</div>
      <div class="cards-grid">
        ${DATA.GIFTS.map(g => `
          <div class="info-card" style="justify-content:space-between;">
            <div>
              <div style="font-size:16px;font-weight:900;color:#ffe599;">🎁 ${g.name} <small style="color:#93c5fd;">（庫存：${S.gifts[g.id] || 0}）</small></div>
              <div style="font-size:12.5px;color:#cbd5e1;margin-top:4px;">好感 +${g.aff}｜壓力 ${g.str} ${g.like ? '｜部分藝人特別喜愛' : ''}</div>
            </div>
            <button class="gbtn sm gold buy-gift-btn" data-id="${g.id}">$${g.price.toLocaleString()} 購買</button>
          </div>
        `).join('')}
      </div>
    `);
    document.querySelectorAll('.buy-gift-btn').forEach(b => {
      b.onclick = () => {
        const r = ENG.buyGift(b.dataset.id);
        if (r.ok) { sfx('money'); toast(r.msg); renderTopHud(); openMallGiftModal(); }
        else { sfx('fail'); toast(r.msg); }
      };
    });
  }

  // ---------- 階段二：週日晚公司會議室主場景 ----------
  function renderOfficeScene() {
    const S = ENG.getState();
    const off = ENG.officeInfo();
    setBg(off.bg);
    bgm('office');
    $('city-pins').innerHTML = '';
    $('city-pins').classList.remove('active');
    $('week-runner').classList.remove('show');

    // 先檢查有冇藝人個人故事章節觸發！
    const trig = ENG.findTriggeredStory();
    if (trig) {
      playVN(trig.chapter, trig.artist, () => {
        ENG.saveGame('auto');
        renderOfficeScene();
      });
      return;
    }

    // 牆上獎盃與白金唱片榮譽展示
    const totalNo1 = S.roster.reduce((s, a) => s + a.record.chartNo1, 0);
    const totalColi = S.roster.reduce((s, a) => s + a.record.coliseum, 0);
    const totalAwards = S.roster.reduce((s, a) => s + a.awards.length, 0);
    const badges = [];
    badges.push(`<div class="trophy-badge">🏢 ${off.name}</div>`);
    if (totalAwards > 0) badges.push(`<div class="trophy-badge">🏆 年度大獎 ×${totalAwards}</div>`);
    if (totalNo1 > 0) badges.push(`<div class="trophy-badge">💿 冠軍金曲 ×${totalNo1}</div>`);
    if (totalColi > 0) badges.push(`<div class="trophy-badge">🏟 紅館個唱 ×${totalColi}</div>`);
    $('office-trophies').innerHTML = badges.join('');

    // 會議桌正中經理人 + 右側秘書阿May + 四個對稱藝人席位
    const bubbles = {
      tired: '有啲攰，想休息下…',
      stressed: '呢排壓力有啲大…',
      contract: '新通告我會全力以赴！',
      happy: '今個禮拜一齊衝！',
    };
    let seatsHtml = `
      <div class="office-seat static-seat" style="left:565px;top:212px;">
        ${ART.sdSvg('me', 'sit', 'normal')}
        <div class="seat-tag">經理人・${S.me}</div>
      </div>
      <div class="office-seat" id="seat-may" style="left:900px;top:272px;">
        ${ART.sdSvg('may', 'idle', 'normal')}
        <div class="seat-tag">秘書・阿May</div>
      </div>
    `;
    for (let i = 0; i < 4; i++) {
      const pos = SEAT_COORDS[i];
      const art = S.roster[i];
      if (art) {
        const mood = art.stamina < 35 || art.stress > 70 ? 'tired' : (art.affection >= 70 ? 'happy' : 'normal');
        const hasCt = S.contracts.some(c => c.artistId === art.id);
        const bText = art.stamina < 35 ? bubbles.tired : (art.stress > 70 ? bubbles.stressed : (hasCt ? bubbles.contract : bubbles.happy));
        seatsHtml += `
          <div class="office-seat artist-seat" data-id="${art.id}" style="left:${pos.left}px;top:${pos.top}px;">
            <div class="seat-bubble">${bText}</div>
            ${ART.sdSvg(art.id, 'sit', mood)}
            <div class="seat-tag" style="border-color:${art.color}">${art.name} · ★${art.fame}</div>
          </div>
        `;
      } else {
        seatsHtml += `
          <div class="office-seat empty-seat" style="left:${pos.left}px;top:${pos.top + 66}px;">
            <div class="empty-seat-pill">＋ 空席 ${i + 1}（點擊物色）</div>
          </div>
        `;
      }
    }
    $('scene-actors').innerHTML = seatsHtml;

    $('seat-may').onclick = () => {
      sfx('click');
      const tip = S.contracts.length === 0
        ? '老闆，藝人而家未接通告喎！快啲打開右側「通告與企劃」幫佢哋接Job、出唱片或者訂演唱會場地啦！'
        : `老闆，目前公司有 ${S.contracts.length} 項進行中合約，記住喺「日程簿・排程」排夠日數同埋揀邊日親自「📌 跟隨」藝人呀！`;
      toast(`阿May：「${tip}」`, 4200);
    };
    document.querySelectorAll('.artist-seat').forEach(el => {
      el.onclick = () => { sfx('click'); selArtistId = el.dataset.id; openArtistModal(selArtistId); };
    });
    document.querySelectorAll('.empty-seat').forEach(el => {
      el.onclick = () => { sfx('click'); openScoutModal(); };
    });

    renderRosterStrip();

    // 右側垂直「公司指令」選單（經典明星志願3版面）
    const canSignNow = ENG.getSignableArtists().some(a => a.unlocked && a.canPrestige && S.money >= a.effFee) && S.roster.length < 4;
    const dock = $('cmd-dock');
    dock.className = '';
    dock.style.display = 'flex';
    dock.innerHTML = `
      <div class="dock-title">公司指令</div>
      <button class="dock-btn go" id="dk-sched">📅 日程簿・排程</button>
      <button class="dock-btn" id="dk-jobs">📋 通告與企劃 ${S.contracts.length ? `<span style="color:#f6d88b">(${S.contracts.length})</span>` : ''}</button>
      <button class="dock-btn" id="dk-artist">💬 藝人溝通檔案</button>
      <button class="dock-btn" id="dk-scout">✒ 物色簽約藝人 ${canSignNow ? '<i class="dock-dot"></i>' : ''}</button>
      <button class="dock-btn" id="dk-chart">🏆 香江風雲榜</button>
      <button class="dock-btn" id="dk-company">🏢 公司與銀行</button>
      <button class="dock-btn go" id="dk-run" style="margin-top:4px;background:linear-gradient(180deg,#c92a49,#8c162e);border-color:#ffc2cf;">▶ 開始本週行程</button>
    `;
    const tk = $('bottom-ticker');
    tk.style.display = 'flex';
    tk.innerHTML = `<span>🌙 週日晚例會｜請先喺右側「通告與企劃」接Job／開碟，再打開「日程簿・排程」安排週一至六行程，或點擊桌上藝人交流。</span><span style="color:#f6d88b;">🗞 ${S.news[0] || ''}</span>`;
    $('dk-sched').onclick = () => { sfx('click'); openScheduleModal(); };
    $('dk-jobs').onclick = () => { sfx('click'); openJobsModal('board'); };
    $('dk-artist').onclick = () => { sfx('click'); openArtistModal(selArtistId || (S.roster[0] && S.roster[0].id)); };
    $('dk-scout').onclick = () => { sfx('click'); openScoutModal(); };
    $('dk-chart').onclick = () => { sfx('click'); openChartsModal('chart'); };
    $('dk-company').onclick = () => { sfx('click'); openCompanyModal('info'); };
    $('dk-run').onclick = () => { sfx('confirm'); startWeekExecution(); };
  }

  function renderRosterStrip() {
    const S = ENG.getState();
    $('roster-strip').innerHTML = S.roster.map(a => {
      const ctCount = S.contracts.filter(c => c.artistId === a.id).length;
      return `
        <div class="mini-card" data-id="${a.id}">
          <img class="mini-ava" src="${ART.portraitUrl(a.id)}"/>
          <div class="mini-info">
            <div class="mini-top">
              <span>${a.name}</span>
              <span style="color:#ffe599;">人氣 ${a.fame} ${ctCount ? `· 📋${ctCount}` : ''}</span>
            </div>
            <div class="mini-bars">
              <div class="mbar" title="體力 ${a.stamina}/100"><i style="width:${a.stamina}%;background:#38d9a9;"></i></div>
              <div class="mbar" title="壓力 ${a.stress}/100"><i style="width:${a.stress}%;background:${a.stress > 70 ? '#ff6b6b' : '#f59f00'};"></i></div>
            </div>
          </div>
        </div>
      `;
    }).join('');
    $('roster-strip').querySelectorAll('.mini-card').forEach(el => {
      el.onclick = () => { sfx('click'); selArtistId = el.dataset.id; openArtistModal(selArtistId); };
    });
  }

  // ---------- 彈窗底層輔助 ----------
  function openModal(title, bodyHtml) {
    const ov = $('modal-overlay');
    ov.classList.add('show');
    ov.innerHTML = `
      <div class="win-panel" id="win-panel-inner">
        <div class="win-head">
          <div class="win-title">${title}</div>
          <button class="win-close" id="win-close-btn">✕</button>
        </div>
        <div class="win-body">${bodyHtml}</div>
      </div>
    `;
    $('win-close-btn').onclick = () => { sfx('cancel'); closeModal(); };
    ov.onclick = (e) => { if (e.target === ov) { sfx('cancel'); closeModal(); } };
  }

  function closeModal() {
    $('modal-overlay').classList.remove('show');
    $('modal-overlay').innerHTML = '';
  }

  // ---------- 1. 明星志願3式 四人六日高密度日程簿 ----------
  function describeSlot(art, code) {
    const S = ENG.getState();
    const r = DATA.RESTS.find(x => x.id === code);
    if (r) return { icon: r.icon, name: r.name, cat: 'cat-rest' };
    const c = DATA.COURSES.find(x => x.id === code);
    if (c) return { icon: c.icon, name: c.name, cat: 'cat-train' };
    const ct = S.contracts.find(x => x.id === code && x.artistId === art.id) || S.contracts.find(x => x.artistId === art.id);
    if (ct && (code === ct.id || code === 'auto_job')) {
      return { icon: ct.icon, name: ct.name, sub: `${ct.daysDone}/${ct.daysReq}`, cat: 'cat-job' };
    }
    return { icon: '☕', name: '休息', cat: 'cat-rest' };
  }

  function openScheduleModal() {
    const S = ENG.getState();
    if (!S.roster.length) { toast('請先簽約藝人！'); return; }
    if (selCell.aIdx >= S.roster.length) selCell.aIdx = 0;
    const curArt = S.roster[selCell.aIdx];
    const artContracts = S.contracts.filter(c => c.artistId === curArt.id);
    if (!activeBrush) activeBrush = artContracts[0] ? artContracts[0].id : 'vocal';

    const matrixRows = S.roster.map((art, aIdx) => {
      const cells = [0, 1, 2, 3, 4, 5].map(d => {
        const info = describeSlot(art, art.sched[d]);
        const isSel = (selCell.aIdx === aIdx && selCell.day === d);
        const isFol = (S.follow[d] === art.id);
        return `
          <td class="sched-slot ${info.cat} ${isSel ? 'selected' : ''}" data-a="${aIdx}" data-d="${d}">
            <div class="slot-ico">${info.icon}</div>
            <div class="slot-nm">${info.name}${info.sub ? `(${info.sub})` : ''}</div>
            <span class="follow-btn ${isFol ? 'on' : ''}" data-fa="${art.id}" data-fd="${d}">
              ${isFol ? '📌跟隨中' : '跟隨'}
            </span>
          </td>
        `;
      }).join('');

      return `
        <tr>
          <td>
            <div class="sched-artist-cell" style="cursor:pointer;border-color:${selCell.aIdx === aIdx ? '#ffd166' : 'rgba(255,255,255,0.12)'}" data-picka="${aIdx}">
              <img src="${ART.portraitUrl(art.id)}"/>
              <div>
                <div style="font-size:14px;font-weight:900;color:#fff;">${art.name}</div>
                <div style="font-size:11px;color:#93c5fd;">體${art.stamina} · 壓${art.stress}</div>
              </div>
            </div>
          </td>
          ${cells}
        </tr>
      `;
    }).join('');

    openModal('📅 旗下藝人每週日程矩陣（點選右側項目後，直接點擊格子排程）', `
      <div class="sched-layout">
        <div>
          <table class="sched-matrix">
            <thead>
              <tr>
                <th>旗下藝人（${S.roster.length}/4）</th>
                <th>週一</th><th>週二</th><th>週三</th><th>週四</th><th>週五</th><th>週六</th>
              </tr>
            </thead>
            <tbody>${matrixRows}</tbody>
          </table>
          <div style="margin-top:12px;display:flex;justify-content:space-between;align-items:center;background:rgba(0,0,0,0.28);padding:10px 14px;border-radius:10px;">
            <div style="font-size:12.5px;color:#cbd5e1;">
              💡 <b>${curArt.name}</b> 快速排程：
              <button class="gbtn sm" id="pre-job" style="margin-left:6px;">🎬 優先趕通告</button>
              <button class="gbtn sm" id="pre-train">🎤 專注培訓</button>
              <button class="gbtn sm" id="pre-relax">☕ 休養減壓</button>
            </div>
            <button class="gbtn gold sm" id="sched-run-now">▶ 確認並開始本週行程</button>
          </div>
        </div>

        <div class="palette-box">
          <div class="palette-sec-title">🎬 ${curArt.name} 進行中合約（${artContracts.length}）</div>
          ${artContracts.length ? `
            <div style="display:flex;flex-direction:column;gap:6px;">
              ${artContracts.map(ct => `
                <div class="pal-item ${activeBrush === ct.id ? 'active' : ''}" data-brush="${ct.id}">
                  <b>${ct.icon} ${ct.title}</b>
                  <span class="sub">進度 ${ct.daysDone}/${ct.daysReq} 日｜餘 ${Math.max(1, ct.deadlineWeek - S.t)} 週期限</span>
                </div>
              `).join('')}
            </div>
          ` : `<div style="font-size:12px;color:#94a3b8;padding:4px 0;">暫無合約（可到「通告企劃」接Job／出碟）</div>`}

          <div class="palette-sec-title">🎓 藝能培訓課程</div>
          <div class="pal-grid">
            ${DATA.COURSES.map(c => `
              <div class="pal-item ${activeBrush === c.id ? 'active' : ''}" data-brush="${c.id}">
                <b>${c.icon} ${c.name}</b>
                <span class="sub">$${c.cost} · ${c.desc}</span>
              </div>
            `).join('')}
          </div>

          <div class="palette-sec-title">☕ 休息與放假</div>
          <div class="pal-grid">
            ${DATA.RESTS.map(r => `
              <div class="pal-item ${activeBrush === r.id ? 'active' : ''}" data-brush="${r.id}">
                <b>${r.icon} ${r.name}</b>
                <span class="sub">${r.cost ? '$' + r.cost + ' · ' : ''}${r.desc}</span>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `);

    document.querySelectorAll('[data-picka]').forEach(el => {
      el.onclick = () => { selCell.aIdx = Number(el.dataset.picka); sfx('click'); openScheduleModal(); };
    });

    document.querySelectorAll('[data-brush]').forEach(el => {
      el.onclick = () => {
        activeBrush = el.dataset.brush;
        sfx('click');
        openScheduleModal();
      };
    });

    document.querySelectorAll('.follow-btn').forEach(btn => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const aid = btn.dataset.fa;
        const d = Number(btn.dataset.fd);
        S.follow[d] = (S.follow[d] === aid) ? null : aid;
        sfx('click');
        openScheduleModal();
      };
    });

    document.querySelectorAll('.sched-slot').forEach(td => {
      td.onclick = () => {
        const aIdx = Number(td.dataset.a);
        const d = Number(td.dataset.d);
        const targetArt = S.roster[aIdx];
        if (selCell.aIdx !== aIdx) {
          selCell = { aIdx, day: d };
          // 若筆刷係另一位藝人嘅合約，自動切換為這位藝人嘅第一個合約或保留課程
          const isOtherCt = S.contracts.some(c => c.id === activeBrush && c.artistId !== targetArt.id);
          if (isOtherCt) {
            const ownCt = S.contracts.find(c => c.artistId === targetArt.id);
            activeBrush = ownCt ? ownCt.id : 'vocal';
          }
        } else {
          selCell = { aIdx, day: d };
        }
        if (activeBrush) targetArt.sched[d] = activeBrush;
        sfx('page');
        openScheduleModal();
      };
    });

    $('pre-job').onclick = () => {
      const ct = artContracts[0];
      if (!ct) { toast('呢位藝人暫時未有進行中通告喎！'); return; }
      const need = Math.max(1, ct.daysReq - ct.daysDone);
      curArt.sched = [0, 1, 2, 3, 4, 5].map(i => (i < need && i !== 3 ? ct.id : (i === 3 || i === 5 ? 'rest' : 'vocal')));
      sfx('confirm'); openScheduleModal();
    };
    $('pre-train').onclick = () => {
      const main = curArt.type === '演員' ? 'acting' : 'vocal';
      curArt.sched = [main, 'dancec', 'rest', main, 'image', 'rest'];
      sfx('confirm'); openScheduleModal();
    };
    $('pre-relax').onclick = () => {
      curArt.sched = ['rest', 'holiday', 'rest', 'gym', 'rest', 'holiday'];
      sfx('confirm'); openScheduleModal();
    };
    $('sched-run-now').onclick = () => {
      sfx('confirm'); closeModal(); startWeekExecution();
    };
  }

  // ---------- 2. 通告板、灌錄唱片與舉辦演唱會 ----------
  function openJobsModal(tab) {
    const S = ENG.getState();
    const curTab = tab || 'board';
    if (!selArtistId || !ENG.getArtist(selArtistId)) selArtistId = S.roster[0] && S.roster[0].id;
    const curArt = ENG.getArtist(selArtistId);

    const artistPicker = `
      <div style="display:flex;align-items:center;gap:8px;margin-bottom:12px;background:rgba(0,0,0,0.28);padding:8px 12px;border-radius:10px;">
        <span style="font-size:13px;color:#ffe599;font-weight:800;">指派藝人：</span>
        ${S.roster.map(a => `
          <button class="tab-btn pick-job-art ${a.id === selArtistId ? 'active' : ''}" data-id="${a.id}" style="padding:5px 14px;font-size:13px;">
            ${a.name}（人氣 ${a.fame}）
          </button>
        `).join('')}
      </div>
    `;

    let content = '';
    if (curTab === 'board') {
      content = `
        <div class="cards-grid">
          ${S.marketJobs.map(j => {
            const weights = Object.entries(j.w).map(([k, v]) => `${DATA.SKN[k]}${Math.round(v * 100)}%`).join('·');
            return `
              <div class="info-card" style="justify-content:space-between;">
                <div style="flex:1;">
                  <div style="font-size:16px;font-weight:900;color:#ffe599;">
                    ${j.icon} ${j.title}
                    ${j.aud ? `<span style="font-size:11px;background:#b5179e;color:#fff;padding:2px 7px;border-radius:8px;margin-left:6px;">需試鏡競爭</span>` : `<span style="font-size:11px;background:#2b8a3e;color:#fff;padding:2px 7px;border-radius:8px;margin-left:6px;">直接簽約</span>`}
                  </div>
                  <div style="font-size:12.5px;color:#e2e8f0;margin:5px 0;">
                    酬勞 <b style="color:#ffd166;">$${j.pay.toLocaleString()}</b> ｜ 人氣 <b>+${j.fame}</b> ｜ 需排程 <b>${j.days} 日</b>（限 ${j.dlWeeks} 週）
                  </div>
                  <div style="font-size:11.5px;color:#93c5fd;">
                    看重：${weights}（建議能力 ${j.diff}）${j.mandarin ? `｜普通話≥${j.mandarin}` : ''}
                  </div>
                </div>
                <button class="gbtn sm gold take-job-btn" data-jid="${j.id}">${j.aud ? '🎭 派去試鏡' : '✒ 接下通告'}</button>
              </div>
            `;
          }).join('')}
        </div>
      `;
    } else if (curTab === 'album') {
      const off = ENG.officeInfo();
      const cost = off.studio ? 65000 : 120000;
      const suggested = (curArt && curArt.songsPool[0]) || '千禧戀曲';
      content = `
        <div class="palette-box" style="max-width:760px;">
          <div style="font-size:17px;font-weight:900;color:#ffe599;margin-bottom:8px;">💿 為 ${curArt ? curArt.name : ''} 開案灌錄全新廣東唱片</div>
          <p style="font-size:13.5px;line-height:1.6;color:#dbeafe;margin:0 0 12px;">
            灌錄唱片需喺日程簿排夠 <b>6 日「灌錄唱片」</b>。完成後主打歌會正式派上<b>香港四台聯頒流行榜</b>同全港歌手爭奪十大及<b>冠軍歌</b>，每週賺取版稅，並計入年底《至尊金曲》及《最受歡迎男/女歌星》評分！
          </p>
          <div style="margin-bottom:12px;">
            <label style="font-size:13px;color:#ffe599;font-weight:700;">主打歌／大碟名稱（可自訂或採用經典名曲）：</label>
            <input id="inp-song-title" value="${suggested}" maxlength="16" style="margin-left:8px;padding:7px 12px;border-radius:8px;border:1.5px solid #ffd166;background:#0d152c;color:#fff;font-size:15px;font-weight:800;width:260px;"/>
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;margin-top:14px;">
            <span style="font-size:14px;color:#ffd166;font-weight:800;">製作費用：$${cost.toLocaleString()} ${off.studio ? '（中環自設錄音室半價優惠！）' : ''}</span>
            <button class="gbtn gold" id="btn-start-album">💿 立即開案錄音</button>
          </div>
        </div>
      `;
    } else {
      content = `
        <div style="margin-bottom:10px;font-size:13.5px;color:#dbeafe;">
          為 <b>${curArt ? curArt.name : ''}</b>（現時人氣：<b>${curArt ? curArt.fame : 0}</b>）預訂個人演唱會場館！訂場後排夠綵排日數即可隆重開騷，賺取豐厚票房同極高人氣（紅館四面台更係多位歌手嘅終極夢想！）：
        </div>
        <div style="display:flex;flex-direction:column;gap:10px;">
          ${DATA.VENUES.map(v => `
            <div class="info-card" style="justify-content:space-between;">
              <div>
                <div style="font-size:17px;font-weight:900;color:#ffe599;">🏟 ${v.name} ${v.id === 'coli' ? '（四面台殿堂！）' : ''}</div>
                <div style="font-size:13px;color:#e2e8f0;margin-top:4px;">
                  門檻：人氣 ≥ <b>${v.fame}</b> ｜ 製作訂金：<b>$${v.cost.toLocaleString()}</b> ｜ 需綵排：<b>${v.prep} 日</b> ｜ 總座位：${v.seats.toLocaleString()} 席
                </div>
              </div>
              <button class="gbtn gold book-venue-btn" data-vid="${v.id}">預訂開騷</button>
            </div>
          `).join('')}
        </div>
      `;
    }

    openModal('📋 通告市場・唱片與演唱會企劃', `
      <div class="tabs-bar">
        <button class="tab-btn ${curTab === 'board' ? 'active' : ''}" data-jtab="board">📋 本週通告市場 (${S.marketJobs.length})</button>
        <button class="tab-btn ${curTab === 'album' ? 'active' : ''}" data-jtab="album">💿 灌錄個人唱片</button>
        <button class="tab-btn ${curTab === 'concert' ? 'active' : ''}" data-jtab="concert">🏟 預訂個人演唱會</button>
      </div>
      ${artistPicker}
      ${content}
    `);

    document.querySelectorAll('[data-jtab]').forEach(b => {
      b.onclick = () => { sfx('click'); openJobsModal(b.dataset.jtab); };
    });
    document.querySelectorAll('.pick-job-art').forEach(b => {
      b.onclick = () => { selArtistId = b.dataset.id; sfx('click'); openJobsModal(curTab); };
    });
    document.querySelectorAll('.take-job-btn').forEach(b => {
      b.onclick = () => {
        const res = ENG.acceptJob(b.dataset.jid, selArtistId);
        sfx(res.ok ? 'success' : 'fail');
        toast(res.msg, 4200);
        renderTopHud();
        renderRosterStrip();
        openJobsModal('board');
      };
    });
    if ($('btn-start-album')) {
      $('btn-start-album').onclick = () => {
        const title = $('inp-song-title').value;
        const res = ENG.startAlbumProject(selArtistId, title, false);
        sfx(res.ok ? 'levelup' : 'fail');
        toast(res.msg, 4200);
        renderTopHud();
        if (res.ok) openScheduleModal();
      };
    }
    document.querySelectorAll('.book-venue-btn').forEach(b => {
      b.onclick = () => {
        const res = ENG.startConcertProject(selArtistId, b.dataset.vid);
        sfx(res.ok ? 'levelup' : 'fail');
        toast(res.msg, 4200);
        renderTopHud();
        if (res.ok) openScheduleModal();
      };
    });
  }

  // ---------- 3. 藝人詳細檔案、溝通與故事線進度 ----------
  function openArtistModal(artistId) {
    const S = ENG.getState();
    if (!S.roster.length) { toast('目前未有旗下藝人！'); return; }
    const art = ENG.getArtist(artistId) || S.roster[0];
    selArtistId = art.id;
    const stObj = window.STORIES && window.STORIES[art.id];
    const dreamText = (stObj && stObj.dream) || '成為獨當一面嘅巨星';
    const nextChap = stObj && stObj.chapters && stObj.chapters[art.chapIdx];

    const giftButtons = DATA.GIFTS.filter(g => (S.gifts[g.id] || 0) > 0).map(g =>
      `<button class="gbtn sm give-gift-btn" data-gid="${g.id}">🎁 送${g.name} (${S.gifts[g.id]})</button>`
    ).join(' ');

    openModal(`💬 藝人檔案與溝通 — ${art.name}（${ENG.fameTitle(art.fame)}）`, `
      <div class="tabs-bar">
        ${S.roster.map(a => `
          <button class="tab-btn pick-art-tab ${a.id === art.id ? 'active' : ''}" data-id="${a.id}">${a.name}</button>
        `).join('')}
      </div>
      <div style="display:grid;grid-template-columns:210px 1fr 330px;gap:18px;">
        <div style="text-align:center;">
          <img src="${ART.portraitUrl(art.id)}" style="width:195px;height:255px;object-fit:cover;object-position:center top;border-radius:14px;border:2.5px solid #ffd166;box-shadow:0 8px 20px rgba(0,0,0,0.6);"/>
          <div style="margin-top:8px;font-size:18px;font-weight:900;color:#ffe599;">${art.name} <small style="font-size:12px;color:#cbd5e1;">${art.age}歲</small></div>
          <div style="font-size:12.5px;color:#93c5fd;">人氣 <b>${art.fame}</b> ｜ 好感 <b>${art.affection}</b>/100</div>
        </div>

        <div class="palette-box">
          <div class="palette-sec-title">📊 演藝實力與身心狀態</div>
          ${DATA.SK.map(k => `
            <div class="stat-row">
              <span class="nm">${DATA.SKN[k]}</span>
              <div class="stat-bar"><b style="width:${Math.min(100, art.st[k] / 7)}%"></b></div>
              <span class="stat-val">${art.st[k]}</span>
            </div>
          `).join('')}
          <div class="stat-row">
            <span class="nm">普通話</span>
            <div class="stat-bar"><b style="width:${art.mandarin}%;background:#38d9a9;"></b></div>
            <span class="stat-val">${art.mandarin}</span>
          </div>
          <div class="stat-row">
            <span class="nm">體力</span>
            <div class="stat-bar"><b style="width:${art.stamina}%;background:#51cf66;"></b></div>
            <span class="stat-val">${art.stamina}</span>
          </div>
          <div class="stat-row">
            <span class="nm">壓力</span>
            <div class="stat-bar"><b style="width:${art.stress}%;background:${art.stress > 70 ? '#ff6b6b' : '#fcc419'};"></b></div>
            <span class="stat-val">${art.stress}</span>
          </div>

          <div class="palette-sec-title" style="margin-top:12px;">💬 每週經理人深談（${art.talkedThisWeek ? '本週已傾談' : '可選一項'}）</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="gbtn sm talk-btn" data-tp="care" ${art.talkedThisWeek ? 'disabled' : ''}>☕ 關心近況減壓</button>
            <button class="gbtn sm talk-btn" data-tp="praise" ${art.talkedThisWeek ? 'disabled' : ''}>👏 稱讚表現鼓舞</button>
            <button class="gbtn sm gold talk-btn" data-tp="dream" ${art.talkedThisWeek ? 'disabled' : ''}>🌟 暢談演藝夢想</button>
          </div>
          <div style="margin-top:10px;display:flex;gap:6px;flex-wrap:wrap;">
            ${giftButtons || `<span style="font-size:12px;color:#94a3b8;">（週日去時代商場買禮物可喺度送俾藝人）</span>`}
          </div>
        </div>

        <div class="palette-box">
          <div class="palette-sec-title">🌟 專屬故事線（進度 ${art.chapIdx} / 5 章）</div>
          <div style="font-size:13px;color:#ffe599;line-height:1.5;margin-bottom:8px;">
            🎯 終極夢想：<b>${dreamText}</b>
          </div>
          <div style="font-size:12px;color:#cbd5e1;background:rgba(255,255,255,0.06);padding:8px 10px;border-radius:8px;margin-bottom:10px;">
            ${nextChap ? `📖 下一章《${nextChap.title}》觸發線索：<br/><span style="color:#93c5fd;">${formatCondHint(nextChap.cond)}</span>` : '🎉 已圓滿達成全部個人專屬劇情！'}
          </div>

          <div class="palette-sec-title">🏅 演藝履歷與代表作</div>
          <div style="font-size:12px;color:#e2e8f0;line-height:1.7;">
            唱片 <b>${art.record.albums}</b> 張（十大 <b>${art.record.top10}</b> 首 · 冠軍歌 <b>${art.record.chartNo1}</b> 首）<br/>
            劇集 <b>${art.record.drama}</b> 部（主角 <b>${art.record.dramaLead}</b>）｜電影 <b>${art.record.film}</b> 部（主角 <b>${art.record.filmLead}</b>）<br/>
            舞台劇 <b>${art.record.stage}</b> 部｜主持 <b>${art.record.host}</b> 檔｜演唱會 <b>${art.record.concert}</b> 場（紅館 <b>${art.record.coliseum}</b>）
          </div>
          <div style="margin-top:8px;max-height:82px;overflow-y:auto;font-size:11.5px;color:#fde68a;">
            ${art.works.length ? art.works.map(w => `<div>・${w}</div>`).join('') : '<div style="color:#94a3b8;">尚待創造首部代表作…</div>'}
          </div>
        </div>
      </div>
    `);

    document.querySelectorAll('.pick-art-tab').forEach(b => {
      b.onclick = () => { sfx('click'); openArtistModal(b.dataset.id); };
    });
    document.querySelectorAll('.talk-btn').forEach(b => {
      b.onclick = () => {
        const r = ENG.talkArtist(art.id, b.dataset.tp);
        sfx(r.ok ? 'confirm' : 'fail');
        toast(r.msg, 4000);
        renderRosterStrip();
        openArtistModal(art.id);
      };
    });
    document.querySelectorAll('.give-gift-btn').forEach(b => {
      b.onclick = () => {
        const r = ENG.giveGift(art.id, b.dataset.gid);
        sfx(r.ok ? 'levelup' : 'fail');
        toast(r.msg, 4000);
        renderRosterStrip();
        openArtistModal(art.id);
      };
    });
  }

  function formatCondHint(cond) {
    if (!cond || !Object.keys(cond).length) return '下一次公司例會自動觸發';
    const parts = [];
    if (cond.weeks) parts.push(`簽約滿 ${cond.weeks} 週`);
    if (cond.fame) parts.push(`人氣達 ${cond.fame}`);
    if (cond.affection) parts.push(`好感達 ${cond.affection}`);
    for (const sk of DATA.SK) if (cond[sk]) parts.push(`${DATA.SKN[sk]}達 ${cond[sk]}`);
    const recNames = { albums: '出版唱片', chartNo1: '奪得流行榜冠軍歌', top10: '歌曲入十大', drama: '參演電視劇', dramaLead: '擔正電視劇主角', film: '參演電影', filmLead: '擔正電影主角', concert: '舉辦個人演唱會', coliseum: '踏上紅館開個唱', mainland: '華語/內地登台', host: '擔任節目主持', stage: '演出舞台劇' };
    if (cond.record) {
      for (const rk in cond.record) parts.push(`${recNames[rk] || rk} ≥ ${cond.record[rk]}`);
    }
    const awNames = { song_male: '奪最受歡迎男歌星', song_female: '奪最受歡迎女歌星', song_gold: '奪至尊金曲大獎', tv_actor: '奪視帝', tv_actress: '奪視后', film_actor: '奪金像獎影帝', film_actress: '奪金像獎影后' };
    if (cond.award) parts.push(awNames[cond.award] || cond.award);
    return parts.join('、') || '持續推進演藝事業';
  }

  // ---------- 4. 物色與簽約千禧香港藝人 ----------
  function openScoutModal() {
    const S = ENG.getState();
    const cands = ENG.getSignableArtists();

    openModal(`✒ 香港娛樂圈藝人轉會市場（公司席位：${S.roster.length} / 4）`, `
      <div style="margin-bottom:10px;font-size:13px;color:#dbeafe;">
        每位可簽約藝人都有完整 <b>5 章廣東話專屬故事線與終極夢想</b>！週日去「茶餐廳」偶遇心儀藝人可獲簽約金 8 折及降低聲望門檻。
      </div>
      <div class="cards-grid">
        ${cands.map(a => {
          const availDate = ENG.dateOf(a.avail);
          const scouted = !!S.scouts[a.id];
          return `
            <div class="info-card">
              <img class="portrait-tall" src="${ART.portraitUrl(a.id)}"/>
              <div style="flex:1;">
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  <span style="font-size:16.5px;font-weight:900;color:#ffe599;">${a.name} <small style="color:#93c5fd;font-size:11.5px;">${a.type} · 原屬${a.company}</small></span>
                  ${scouted ? `<span style="background:#2b8a3e;color:#fff;font-size:11px;padding:2px 7px;border-radius:8px;">☕ 已結識8折</span>` : ''}
                </div>
                <div style="font-size:12px;color:#cbd5e1;margin:4px 0;">${a.bio}</div>
                <div style="font-size:11.5px;color:#fde68a;">
                  人氣 ${a.curFame} ｜ 歌${a.curSt.sing} 演${a.curSt.act} 舞${a.curSt.dance} 口${a.curSt.talk} 魅${a.curSt.charm}
                </div>
                <div style="display:flex;justify-content:space-between;align-items:center;margin-top:7px;">
                  <span style="font-size:12px;color:${a.unlocked ? '#8ce99a' : '#ffa8a8'};">
                    ${a.unlocked ? `簽約金 $${a.effFee.toLocaleString()}｜需聲望 ${Math.max(0, a.pre - (scouted ? 20 : 0))}` : `🔒 ${availDate.year}年${availDate.month}月約滿開放`}
                  </span>
                  <button class="gbtn sm gold sign-art-btn" data-id="${a.id}" ${(!a.unlocked || S.roster.length >= 4) ? 'disabled' : ''}>簽入旗下</button>
                </div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `);

    document.querySelectorAll('.sign-art-btn').forEach(b => {
      b.onclick = () => {
        const res = ENG.signArtist(b.dataset.id);
        if (!res.ok) { sfx('fail'); toast(res.msg); return; }
        sfx('levelup');
        toast(res.msg);
        closeModal();
        renderCurrentPhase(); // 即時觸發新藝人第一章入職劇情！
      };
    });
  }

  // ---------- 5. 香江風雲榜、娛樂週刊與頒獎禮紀錄 ----------
  function openChartsModal(tab) {
    const S = ENG.getState();
    const curTab = tab || 'chart';
    let body = '';

    if (curTab === 'chart') {
      body = `
        <div class="palette-box">
          <div class="palette-sec-title">🎵 本週香港四台聯頒流行榜 Top 10</div>
          <table class="sched-matrix">
            <thead><tr><th>排名</th><th>歌曲名稱</th><th>主唱歌手</th><th>所屬公司</th><th>上榜週數</th><th>最高位置</th></tr></thead>
            <tbody>
              ${S.chart.map(r => `
                <tr style="background:${r.isPlayer ? 'rgba(245,159,0,0.22)' : 'rgba(255,255,255,0.04)'};text-align:center;">
                  <td style="padding:8px;font-weight:900;color:${r.rank === 1 ? '#ffd166' : '#fff'};font-size:15px;">${r.rank === 1 ? '👑 1' : r.rank}</td>
                  <td style="padding:8px;font-weight:800;color:#ffe599;">《${r.title}》</td>
                  <td style="padding:8px;font-weight:700;">${r.artistName}</td>
                  <td style="padding:8px;color:${r.isPlayer ? '#8ce99a' : '#cbd5e1'};">${r.company}</td>
                  <td style="padding:8px;">${r.weeks} 週</td>
                  <td style="padding:8px;">#${r.peak}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
    } else if (curTab === 'news') {
      body = `
        <div class="palette-box">
          <div class="palette-sec-title">🗞《香江娛樂週刊》最新動態剪報</div>
          <div style="display:flex;flex-direction:column;gap:8px;">
            ${S.news.map(n => `<div style="padding:9px 12px;background:rgba(255,255,255,0.06);border-left:3px solid #ffd166;border-radius:6px;font-size:13.5px;">${n}</div>`).join('')}
          </div>
        </div>
      `;
    } else {
      body = S.awardsHistory.length ? S.awardsHistory.slice().reverse().map(yr => `
        <div class="palette-box" style="margin-bottom:12px;">
          <div class="palette-sec-title">🏆 ${yr.year} 年度香港娛樂圈總選得獎名單</div>
          <div class="cards-grid">
            ${yr.winners.map(w => `
              <div style="padding:8px 12px;border-radius:8px;background:${w.isPlayer ? 'rgba(245,159,0,0.22)' : 'rgba(255,255,255,0.05)'};border:1px solid ${w.isPlayer ? '#ffd166' : 'rgba(255,255,255,0.1)'};">
                <div style="font-size:12px;color:#93c5fd;">${w.awardTitle}</div>
                <div style="font-size:15px;font-weight:900;color:#ffe599;margin-top:2px;">🏆 ${w.winnerName} <small style="color:#cbd5e1;">（${w.company}）</small></div>
              </div>
            `).join('')}
          </div>
        </div>
      `).join('') : `<div class="palette-box" style="text-align:center;padding:30px;color:#cbd5e1;">每年 12 月第 4 週將會舉行盛大嘅年度頒獎典禮，敬請期待！</div>`;
    }

    openModal('🏆 香江樂壇風雲榜與娛樂傳媒', `
      <div class="tabs-bar">
        <button class="tab-btn ${curTab === 'chart' ? 'active' : ''}" data-ctab="chart">🎵 流行榜 Top 10</button>
        <button class="tab-btn ${curTab === 'news' ? 'active' : ''}" data-ctab="news">🗞 娛樂週刊動態</button>
        <button class="tab-btn ${curTab === 'awards' ? 'active' : ''}" data-ctab="awards">🏆 歷屆頒獎禮 (${S.awardsHistory.length})</button>
      </div>
      ${body}
    `);

    document.querySelectorAll('[data-ctab]').forEach(b => {
      b.onclick = () => { sfx('click'); openChartsModal(b.dataset.ctab); };
    });
  }

  // ---------- 6. 公司升級、業界人脈與商業銀行 ----------
  function openCompanyModal(tab) {
    const S = ENG.getState();
    const off = ENG.officeInfo();
    const nextOff = DATA.OFFICES.find(o => o.lv === S.officeLv + 1);
    const relLabels = { tv: '📡 電視台關係', record: '💿 唱片界關係', film: '🎥 電影圈關係', media: '📰 傳媒界關係' };

    openModal(`🏢 ${S.co} 經營總覽與香江銀行`, `
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;">
        <div class="palette-box">
          <div class="palette-sec-title">🏢 辦公室規模與業界人脈</div>
          <div style="font-size:16px;font-weight:900;color:#ffe599;margin-bottom:4px;">現址：Lv.${off.lv} ${off.name}</div>
          <div style="font-size:12.5px;color:#cbd5e1;margin-bottom:12px;">每月租金：$${off.rent.toLocaleString()}｜${off.desc}</div>
          ${nextOff ? `
            <div style="padding:10px;background:rgba(245,159,0,0.14);border:1px solid #ffd166;border-radius:10px;margin-bottom:14px;">
              <div style="font-size:14px;font-weight:800;color:#ffe599;">⬆ 擴充搬遷至：${nextOff.name}</div>
              <div style="font-size:12px;color:#e2e8f0;margin:4px 0;">${nextOff.desc}｜需聲望 ${nextOff.pre}・費用 $${nextOff.cost.toLocaleString()}</div>
              <button class="gbtn sm gold" id="btn-up-office" style="margin-top:4px;">喬遷升級</button>
            </div>
          ` : `<div style="color:#8ce99a;font-size:13px;margin-bottom:12px;">✨ 已達最高級中環甲級海景總部！</div>`}

          <div class="palette-sec-title">🤝 四大業界關係（週日外出拜訪可提升）</div>
          ${Object.keys(relLabels).map(k => `
            <div class="stat-row">
              <span class="nm" style="width:115px;">${relLabels[k]}</span>
              <div class="stat-bar"><b style="width:${S.rel[k]}%"></b></div>
              <span class="stat-val">${S.rel[k]}</span>
            </div>
          `).join('')}
        </div>

        <div class="palette-box">
          <div class="palette-sec-title">🏦 香江商業銀行（資金週轉／訂紅館開碟好幫手）</div>
          <div style="font-size:14px;line-height:1.8;color:#e2e8f0;margin-bottom:12px;">
            公司現金：<b style="color:#ffe599;">$${S.money.toLocaleString()}</b><br/>
            現有貸款：<b style="color:${S.loan > 0 ? '#ff8787' : '#8ce99a'};">$${S.loan.toLocaleString()}</b>（週息 0.4%）<br/>
            批核上限：<b>$${(800000 + S.officeLv * 400000).toLocaleString()}</b>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
            <button class="gbtn sm gold bank-btn" data-m="borrow" data-a="100000">借入 $100,000</button>
            <button class="gbtn sm gold bank-btn" data-m="borrow" data-a="300000">借入 $300,000</button>
            <button class="gbtn sm bank-btn" data-m="repay" data-a="100000">償還 $100,000</button>
            <button class="gbtn sm bank-btn" data-m="repay" data-a="9999999">清還全部貸款</button>
          </div>
        </div>
      </div>
    `);

    if ($('btn-up-office')) {
      $('btn-up-office').onclick = () => {
        const r = ENG.upgradeOffice();
        sfx(r.ok ? 'levelup' : 'fail');
        toast(r.msg, 4000);
        if (r.ok) { closeModal(); renderCurrentPhase(); }
      };
    }
    document.querySelectorAll('.bank-btn').forEach(b => {
      b.onclick = () => {
        const r = ENG.bankAction(b.dataset.m, Number(b.dataset.a));
        sfx(r.ok ? 'money' : 'fail');
        toast(r.msg);
        renderTopHud();
        openCompanyModal('bank');
      };
    });
  }

  // ---------- 週一至週六行程逐日動畫演出 ----------
  function startWeekExecution() {
    const S = ENG.getState();
    S.phase = 'week_run';
    bgm('week');
    $('scene-actors').innerHTML = '';
    $('office-trophies').innerHTML = '';
    $('roster-strip').innerHTML = '';
    $('cmd-dock').style.display = 'none';
    $('bottom-ticker').style.display = 'none';

    const wr = $('week-runner');
    wr.classList.add('show');

    let dayIdx = 0;
    let focusIdx = 0;

    function runNextDay() {
      if (dayIdx >= 6) {
        clearTimeout(weekTimer);
        wr.classList.remove('show');
        onWeekFinished();
        return;
      }

      const res = ENG.stepDay(dayIdx);
      renderTopHud();
      sfx('day');
      if (res.some(r => r.status === 'great')) sfx('success');

      // 揀出當日焦點角色（優先經理人跟隨嘅藝人）展示大場景動畫
      const followedRes = res.find(r => r.followed) || res[focusIdx % Math.max(1, res.length)];
      focusIdx++;
      if (followedRes) setBg(followedRes.bg);

      const dInfo = ENG.dateOf(S.t);
      wr.innerHTML = `
        <div id="wr-banner">
          <div style="font-size:13px;color:#93c5fd;">${dInfo.label}</div>
          <div style="font-size:26px;font-weight:900;color:#ffe599;margin-top:2px;">
            📅 ${ENG.DAYS[dayIdx + 1]} — ${followedRes ? `${followedRes.artistName}・${followedRes.actName}` : '行程進行中'}
          </div>
        </div>
        ${followedRes ? `
          <div id="wr-stage-actor">
            ${ART.sdSvg(followedRes.artistId, followedRes.pose, followedRes.mood)}
            <div class="seat-tag" style="font-size:15px;padding:5px 16px;">
              ${followedRes.followed ? '📌 經理人跟隨中 · ' : ''}${followedRes.artistName}
            </div>
          </div>
        ` : ''}
        <div id="wr-cards">
          ${res.map(r => `
            <div class="wr-card ${r.status}">
              <img class="mini-ava" src="${ART.portraitUrl(r.artistId)}"/>
              <div style="flex:1;">
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  <b style="font-size:14.5px;color:#ffe599;">${r.artistName} ${r.followed ? '📌' : ''}</b>
                  <span style="font-size:12px;font-weight:800;padding:2px 8px;border-radius:8px;background:rgba(255,255,255,0.12);">${r.badge}</span>
                </div>
                <div style="font-size:12.5px;color:#e2e8f0;margin-top:4px;line-height:1.4;">${r.detail}</div>
              </div>
            </div>
          `).join('')}
        </div>
        <div id="wr-controls">
          <button class="gbtn sm ${weekSpeed === 1 ? 'gold' : ''}" id="wr-sp1">1× 正常速度</button>
          <button class="gbtn sm ${weekSpeed === 2 ? 'gold' : ''}" id="wr-sp2">2× 快速</button>
          <button class="gbtn sm rose" id="wr-skip">⏭ 直接結算至週末</button>
        </div>
      `;

      $('wr-sp1').onclick = () => { weekSpeed = 1; sfx('click'); };
      $('wr-sp2').onclick = () => { weekSpeed = 2; sfx('click'); };
      $('wr-skip').onclick = () => {
        clearTimeout(weekTimer);
        dayIdx++;
        while (dayIdx < 6) { ENG.stepDay(dayIdx); dayIdx++; }
        wr.classList.remove('show');
        onWeekFinished();
      };

      dayIdx++;
      weekTimer = setTimeout(runNextDay, weekSpeed === 2 ? 680 : 1450);
    }

    runNextDay();
  }

  function onWeekFinished() {
    const sum = ENG.finishWeek();
    ENG.saveGame('auto');
    const S = ENG.getState();

    // 若觸發年度頒獎禮，先隆重演出頒獎典禮！
    if (sum.awardsCeremony) {
      showAwardsCeremony(sum.awardsCeremony, () => showWeekendSummaryModal(sum));
    } else {
      showWeekendSummaryModal(sum);
    }
  }

  function showAwardsCeremony(cer, onDone) {
    setBg('award');
    bgm('award');
    sfx('applause');
    const myWins = cer.winners.filter(w => w.isPlayer);

    openModal(`🏆 ${cer.year} 年度香港娛樂圈四大聯頒總選典禮`, `
      <div style="text-align:center;margin-bottom:12px;">
        <div style="font-size:16px;font-weight:800;color:#ffe599;">
          ✨ 紅磡香港體育館星光熠熠！${myWins.length ? `恭喜「${ENG.getState().co}」今晚勇奪 <b style="font-size:20px;color:#fff;">${myWins.length}</b> 項年度大獎！` : '今年競爭激烈，再接再厲衝擊下屆大獎！'}
        </div>
      </div>
      <div class="cards-grid">
        ${cer.winners.map(w => `
          <div class="info-card" style="background:${w.isPlayer ? 'linear-gradient(90deg,rgba(245,159,0,0.32),rgba(181,23,158,0.28))' : 'rgba(10,16,36,0.72)'};border-color:${w.isPlayer ? '#ffd166' : 'rgba(255,255,255,0.18)'};">
            <img class="mini-ava" style="width:56px;height:56px;" src="${ART.portraitUrl(w.winnerId)}"/>
            <div style="flex:1;">
              <div style="font-size:12px;color:#93c5fd;">${w.awardTitle}</div>
              <div style="font-size:17px;font-weight:900;color:#ffe599;margin:2px 0;">🏆 ${w.winnerName} <small style="font-size:12px;color:#e2e8f0;">（${w.company}）</small></div>
              <div style="font-size:11px;color:#94a3b8;">最後兩強對手：${w.runnerUp}</div>
            </div>
          </div>
        `).join('')}
      </div>
      <div style="margin-top:14px;text-align:right;">
        <button class="gbtn gold" id="btn-after-awards">進入週末結算報表 ➔</button>
      </div>
    `);
    $('btn-after-awards').onclick = () => { sfx('confirm'); closeModal(); onDone(); };
  }

  function showWeekendSummaryModal(sum) {
    const S = ENG.getState();
    renderTopHud();
    setBg('street');
    const net = sum.income - sum.expense;
    const top1 = S.chart[0];

    openModal(`🗞 週末結算與《香江娛樂週刊》（${sum.dateLabel}）`, `
      <div style="display:grid;grid-template-columns:340px 1fr;gap:16px;">
        <div class="palette-box">
          <div class="palette-sec-title">💰 本週公司收支結算</div>
          <div style="font-size:14px;line-height:1.9;">
            通告及版稅收入：<b style="color:#8ce99a;">+$${sum.income.toLocaleString()}</b><br/>
            培訓與營運支出：<b style="color:#ffa8a8;">-$${sum.expense.toLocaleString()}</b>
            ${sum.rentPaid ? `<div style="font-size:12px;color:#cbd5e1;">（含月底寫字樓租金 $${sum.rentPaid.toLocaleString()}）</div>` : ''}
            <hr style="border-color:rgba(255,255,255,0.12);margin:6px 0;"/>
            本週淨結餘：<b style="color:${net >= 0 ? '#ffe599' : '#ff6b6b'};">${net >= 0 ? '+' : ''}$${net.toLocaleString()}</b><br/>
            現有總資金：<b>$${S.money.toLocaleString()}</b>
          </div>
          ${sum.expired.length ? `
            <div style="margin-top:10px;padding:8px;background:rgba(224,49,49,0.25);border:1px solid #ff8787;border-radius:8px;font-size:12px;">
              ⚠ 逾期違約：${sum.expired.map(e => `${e.title} (-$${e.fine.toLocaleString()})`).join('、')}
            </div>
          ` : ''}
        </div>

        <div class="palette-box">
          <div class="palette-sec-title">👑 本週流行榜冠軍歌：${top1 ? `${top1.artistName}《${top1.title}》（${top1.company}）` : '統計中'}</div>
          <div class="palette-sec-title" style="margin-top:10px;">📰 本週香江頭條新聞</div>
          <div style="display:flex;flex-direction:column;gap:7px;max-height:220px;overflow-y:auto;">
            ${S.news.slice(0, 5).map(n => `<div style="padding:8px 10px;background:rgba(255,255,255,0.06);border-radius:6px;font-size:13px;">${n}</div>`).join('')}
          </div>
          <div style="margin-top:14px;text-align:right;">
            <button class="gbtn gold" id="btn-next-week">${sum.gameEnded ? '🌟 迎接 2003 千禧四年終局紀念冊！' : '☀ 踏入新一個星期（週日外出） ➔'}</button>
          </div>
        </div>
      </div>
    `);

    const btnDone = () => { sfx('confirm'); closeModal(); renderCurrentPhase(); };
    $('btn-next-week').onclick = btnDone;
    $('win-close-btn').onclick = btnDone;
  }

  // ---------- 視覺小說劇情對話播放器 ----------
  function speakerMeta(sKey, customName) {
    const S = ENG.getState();
    if (sKey === 'narr') return { name: '', img: null };
    if (sKey === 'me') return { name: S ? S.me : '經理人', img: ART.portraitUrl('me') };
    if (sKey === 'may') return { name: '秘書 阿May', img: ART.portraitUrl('may') };
    if (sKey === 'boss') return { name: '星皇娛樂 霍老闆', img: ART.portraitUrl('boss') };
    if (sKey === 'npc') {
      const isCoach = customName && (customName.includes('老師') || customName.includes('姐') || customName.includes('監製'));
      return { name: customName || '業界人士', img: isCoach ? ART.portraitUrl('coach') : null };
    }
    const tpl = DATA.ARTISTS.find(a => a.id === sKey);
    if (tpl) return { name: tpl.name, img: ART.portraitUrl(tpl.id) };
    return { name: customName || sKey, img: null };
  }

  function playVN(chapter, artistObj, onComplete) {
    const layer = $('vn-layer');
    layer.classList.add('show');
    const isBoss = (chapter.scenes || []).some(sc => sc.s === 'boss');
    bgm(isBoss ? 'tense' : 'story');

    vnState = {
      chapter,
      artist: artistObj,
      lines: [...(chapter.scenes || [])],
      idx: 0,
      inChoicePhase: false,
      chosenIdx: undefined,
      typing: false,
      fullText: '',
      onComplete,
    };

    layer.innerHTML = `
      <div id="vn-bg" style="background-image:url('${ART.bgUrl(chapter.bg || 'office')}')"></div>
      <div id="vn-dim"></div>
      <div id="vn-chapter-tag">📖 ${artistObj ? `${artistObj.name}・` : ''}${chapter.title || '事件'}</div>
      <button class="gbtn sm" id="vn-skip">⏭ 快進劇情</button>
      <div id="vn-portrait-wrap"><img id="vn-portrait" style="display:none;"/></div>
      <div id="vn-choices"></div>
      <div id="vn-box">
        <div id="vn-speaker"></div>
        <div id="vn-text"></div>
        <div id="vn-next-hint">▼ 點擊繼續</div>
      </div>
    `;

    $('vn-box').onclick = advanceVN;
    $('vn-skip').onclick = (e) => {
      e.stopPropagation();
      clearInterval(typeTimer);
      if (chapter.choices && chapter.choices.length && vnState.chosenIdx === undefined) {
        vnState.idx = vnState.lines.length;
        showVNChoices();
      } else {
        finishVN();
      }
    };

    renderVNLine();
  }

  function renderVNLine() {
    if (!vnState) return;
    if (vnState.idx >= vnState.lines.length) {
      if (vnState.chapter.choices && vnState.chapter.choices.length && vnState.chosenIdx === undefined) {
        showVNChoices();
      } else {
        finishVN();
      }
      return;
    }

    const line = vnState.lines[vnState.idx];
    if (line.bg) $('vn-bg').style.backgroundImage = `url('${ART.bgUrl(line.bg)}')`;
    const meta = speakerMeta(line.s, line.n);
    const spEl = $('vn-speaker');
    const ptEl = $('vn-portrait');

    if (meta.name) {
      spEl.style.display = 'block';
      spEl.textContent = meta.name;
    } else {
      spEl.style.display = 'none';
    }

    if (meta.img) {
      ptEl.style.display = 'block';
      ptEl.src = meta.img;
    } else if (line.s === 'narr' && vnState.artist) {
      ptEl.style.display = 'block';
      ptEl.src = ART.portraitUrl(vnState.artist.id);
      ptEl.style.opacity = '0.72';
    } else {
      ptEl.style.display = 'none';
    }
    if (meta.img) ptEl.style.opacity = '1';

    const txt = ENG.formatText(line.t);
    vnState.fullText = txt;
    vnState.typing = true;
    const txEl = $('vn-text');
    txEl.textContent = '';
    clearInterval(typeTimer);
    let pos = 0;
    typeTimer = setInterval(() => {
      pos += 2;
      txEl.textContent = txt.slice(0, pos);
      if (pos % 6 === 2) sfx('type');
      if (pos >= txt.length) {
        txEl.textContent = txt;
        vnState.typing = false;
        clearInterval(typeTimer);
      }
    }, 22);
  }

  function advanceVN() {
    if (!vnState || vnState.inChoicePhase) return;
    if (vnState.typing) {
      clearInterval(typeTimer);
      $('vn-text').textContent = vnState.fullText;
      vnState.typing = false;
      return;
    }
    sfx('click');
    vnState.idx++;
    renderVNLine();
  }

  function showVNChoices() {
    vnState.inChoicePhase = true;
    $('vn-next-hint').style.display = 'none';
    const box = $('vn-choices');
    box.innerHTML = vnState.chapter.choices.map((ch, idx) => `
      <button class="vn-choice-btn" data-cidx="${idx}">👉 ${ENG.formatText(ch.t)}</button>
    `).join('');

    box.querySelectorAll('.vn-choice-btn').forEach(b => {
      b.onclick = (e) => {
        e.stopPropagation();
        const cidx = Number(b.dataset.cidx);
        vnState.chosenIdx = cidx;
        vnState.inChoicePhase = false;
        box.innerHTML = '';
        $('vn-next-hint').style.display = 'block';
        sfx('confirm');
        const chosen = vnState.chapter.choices[cidx];
        if (chosen && chosen.reply && chosen.reply.length) {
          vnState.lines.push(...chosen.reply);
          renderVNLine();
        } else {
          finishVN();
        }
      };
    });
  }

  function finishVN() {
    clearInterval(typeTimer);
    const st = vnState;
    vnState = null;
    $('vn-layer').classList.remove('show');
    $('vn-layer').innerHTML = '';

    if (st && st.artist) {
      const fxLogs = ENG.completeStoryChapter(st.artist.id, st.chosenIdx);
      if (fxLogs.length) {
        sfx('levelup');
        toast(`✨ 劇情成果：${fxLogs.join('｜')}`, 4500);
      }
    }
    if (st && st.onComplete) st.onComplete();
  }

  // ---------- 2003 四年終局大結局畫面 ----------
  function showFinalEndingScreen() {
    setBg('title');
    bgm('ending');
    sfx('applause');
    $('hud-top').style.display = 'none';
    $('scene-actors').innerHTML = '';
    $('cmd-dock').style.display = 'none';

    const rep = ENG.buildEndingReport();
    openModal(`🌟 千禧四年星途紀念冊（2000 – 2003） — ${rep.co}`, `
      <div class="palette-box" style="margin-bottom:14px;text-align:center;background:linear-gradient(90deg,rgba(43,29,82,0.9),rgba(24,42,88,0.9));">
        <div style="font-size:13px;color:#ffd166;letter-spacing:2px;">✦ 經理人最終評價 ✦</div>
        <div style="font-size:30px;font-weight:900;color:#fff;margin:4px 0;">🏆 ${rep.rank}（總評分 ${rep.score}）</div>
        <div style="font-size:14px;color:#dbeafe;max-width:860px;margin:0 auto;">${rep.rankDesc}</div>
        <div style="margin-top:8px;font-size:13px;color:#ffe599;">
          公司淨資產：$${rep.money.toLocaleString()} ｜ 總聲望：${rep.prestige} ｜ 圓夢藝人數：${rep.dreamsCount} 位 ｜ 總獲獎數：${rep.totalAwards} 座
        </div>
      </div>

      <div style="display:flex;flex-direction:column;gap:12px;">
        ${rep.artistEndings.map(e => `
          <div class="info-card" style="align-items:flex-start;">
            <img class="portrait-tall" style="width:105px;height:136px;" src="${ART.portraitUrl(e.id)}"/>
            <div style="flex:1;">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <span style="font-size:19px;font-weight:900;color:#ffe599;">${e.name} — ${e.title}（人氣 ${e.fame}）</span>
                <span style="padding:4px 12px;border-radius:12px;background:rgba(245,159,0,0.28);border:1px solid #ffd166;font-size:12.5px;font-weight:800;">${e.tierLabel}</span>
              </div>
              <p style="font-size:13.5px;line-height:1.68;color:#f1f5f9;margin:8px 0;">${e.text}</p>
              ${e.works.length ? `<div style="font-size:12px;color:#93c5fd;">代表成就：${e.works.join(' · ')}</div>` : ''}
            </div>
          </div>
        `).join('')}
      </div>

      <div style="margin-top:16px;text-align:center;">
        <button class="gbtn gold" id="btn-back-title">返回標題畫面開啟新一輪傳奇</button>
      </div>
    `);
    $('btn-back-title').onclick = () => { sfx('confirm'); closeModal(); showTitleScreen(); };
    $('win-close-btn').onclick = () => { sfx('confirm'); closeModal(); showTitleScreen(); };
  }

  // ---------- 存檔／讀檔、音量與新手指南 ----------
  function openSaveLoadModal(mode) {
    const saves = ENG.listSaves();
    const canSave = (mode !== 'load') && !!ENG.getState();

    openModal('💾 存檔與讀取進度', `
      <div style="display:flex;flex-direction:column;gap:10px;">
        ${saves.map(sv => `
          <div class="info-card" style="justify-content:space-between;">
            <div>
              <div style="font-size:16px;font-weight:900;color:#ffe599;">
                ${sv.slot === 'auto' ? '🔄 自動存檔槽' : `📁 存檔欄位 ${sv.slot}`}
              </div>
              <div style="font-size:13px;color:#cbd5e1;margin-top:3px;">
                ${sv.empty ? '（空白欄位）' : `${sv.co}（${sv.me}）｜${sv.dateLabel}｜資金 $${(sv.money || 0).toLocaleString()}｜旗下：${sv.rosterNames || '無'} <small style="color:#94a3b8;">[${sv.savedAt}]</small>`}
              </div>
            </div>
            <div style="display:flex;gap:8px;">
              ${canSave && sv.slot !== 'auto' ? `<button class="gbtn sm gold do-save-btn" data-sl="${sv.slot}">寫入存檔</button>` : ''}
              ${!sv.empty ? `<button class="gbtn sm do-load-btn" data-sl="${sv.slot}">讀取進度</button>` : ''}
            </div>
          </div>
        `).join('')}
      </div>
    `);

    document.querySelectorAll('.do-save-btn').forEach(b => {
      b.onclick = () => {
        ENG.saveGame(b.dataset.sl);
        sfx('confirm');
        toast(`已儲存至欄位 ${b.dataset.sl}！`);
        openSaveLoadModal(mode);
      };
    });
    document.querySelectorAll('.do-load-btn').forEach(b => {
      b.onclick = () => {
        if (ENG.loadGame(b.dataset.sl)) {
          sfx('confirm');
          closeModal();
          $('title-screen').style.display = 'none';
          renderCurrentPhase();
          toast('進度讀取成功！');
        }
      };
    });
  }

  function openAudioModal() {
    const bgmV = (window.SFX && SFX.getVolume) ? Math.round(SFX.getVolume('bgm') * 100) : 60;
    const sfxV = (window.SFX && SFX.getVolume) ? Math.round(SFX.getVolume('sfx') * 100) : 75;
    const muted = (window.SFX && SFX.isMuted && SFX.isMuted()) || false;

    openModal('🔊 音樂與音效設定', `
      <div class="palette-box" style="max-width:520px;margin:0 auto;">
        <div style="margin-bottom:14px;">
          <label style="font-size:14px;font-weight:800;color:#ffe599;">🎵 背景配樂音量（<span id="lbl-bgm">${bgmV}</span>%）：</label>
          <input type="range" id="rng-bgm" min="0" max="100" value="${bgmV}" style="width:100%;margin-top:6px;"/>
        </div>
        <div style="margin-bottom:16px;">
          <label style="font-size:14px;font-weight:800;color:#ffe599;">🔔 介面音效音量（<span id="lbl-sfx">${sfxV}</span>%）：</label>
          <input type="range" id="rng-sfx" min="0" max="100" value="${sfxV}" style="width:100%;margin-top:6px;"/>
        </div>
        <button class="gbtn ${muted ? 'rose' : ''}" id="btn-toggle-mute">${muted ? '🔇 目前靜音中（點擊開啟聲音）' : '🔊 點擊切換全部靜音'}</button>
      </div>
    `);

    $('rng-bgm').oninput = (e) => {
      const v = Number(e.target.value);
      $('lbl-bgm').textContent = v;
      if (window.SFX && SFX.setVolume) SFX.setVolume('bgm', v / 100);
    };
    $('rng-sfx').oninput = (e) => {
      const v = Number(e.target.value);
      $('lbl-sfx').textContent = v;
      if (window.SFX && SFX.setVolume) SFX.setVolume('sfx', v / 100);
      sfx('click');
    };
    $('btn-toggle-mute').onclick = () => {
      if (window.SFX && SFX.mute) SFX.mute(!SFX.isMuted());
      renderTopHud();
      openAudioModal();
    };
  }

  function openHelpModal() {
    openModal('❓《星光千禧 · 港星經理人》經營指南', `
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;font-size:13.5px;line-height:1.7;color:#e2e8f0;">
        <div class="palette-box">
          <div class="palette-sec-title">1️⃣ 每週標準流程（致敬明星志願3）</div>
          ・<b>週日日間（香港地圖）</b>：經理人有 2 點行動力，可拜訪電視城、唱片公司、電影公司、報館提升關係；去茶餐廳偶遇未簽約巨星攞 8 折優惠；去商場買禮物。<br/>
          ・<b>週日夜晚（公司例會）</b>：觸發藝人專屬劇情、打開<b>通告企劃</b>接Job／開新碟／訂演唱會，再喺<b>日程簿</b>為最多 4 位藝人編排週一至週六行程，並設定每日<b>📌 經理人跟隨</b>。<br/>
          ・<b>週一至週六</b>：逐日執行訓練與通告。注意體力過低或能力未夠會 NG 唔計進度！
        </div>
        <div class="palette-box">
          <div class="palette-sec-title">2️⃣ 爭霸樂壇與圓夢秘訣</div>
          ・<b>試鏡競爭</b>：高報酬劇集、電影同大廣告需同星皇娛樂／寰宇唱片藝人試鏡對決，能力＋人氣＋部門關係越高越易贏！<br/>
          ・<b>出唱片衝冠軍歌</b>：喺「通告企劃 → 灌錄唱片」開案並排 6 日錄音，新歌會打入流行榜賺版稅兼衝擊年度金曲獎！<br/>
          ・<b>年度四大頒獎禮</b>：每年 12 月第 4 週舉行，同全港天王天后爭奪男／女歌星、金曲、視帝視后、金像影帝影后！<br/>
          ・<b>個人故事線</b>：喺「藝人溝通」可查看每位藝人下一章劇情嘅解鎖條件與終極夢想！
        </div>
      </div>
    `);
  }

  return { init, renderCurrentPhase };
})();

window.addEventListener('DOMContentLoaded', () => UI.init());
