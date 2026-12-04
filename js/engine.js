/* 星光千禧 · 港星經理人 — 核心經營與競爭模擬引擎 */
window.ENG = (function () {
  const TOTAL_WEEKS = 192; // 2000..2003 共 4 年 × 48 週
  const DAYS = ['週日', '週一', '週二', '週三', '週四', '週五', '週六'];
  const SAVE_PREFIX = 'starlight2000_save_';

  let S = null; // 當前遊戲存檔狀態

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function uid(p) { return (p || 'id') + '_' + Math.random().toString(36).slice(2, 8); }

  // 時間換算：t = 0..191
  function dateOf(t) {
    const yr = 2000 + Math.floor(t / 48);
    const rem = t % 48;
    const mo = Math.floor(rem / 4) + 1;
    const wk = (rem % 4) + 1;
    return { year: yr, month: mo, week: wk, label: `${yr}年${mo}月 第${wk}週` };
  }

  function fameTitle(f) {
    if (f >= 6500) return '天王天后';
    if (f >= 4200) return '超級巨星';
    if (f >= 2400) return '當紅偶像';
    if (f >= 1000) return '人氣新星';
    if (f >= 400) return '矚目新人';
    return '樂壇新人';
  }

  function newRecord() {
    return {
      albums: 0, chartNo1: 0, top10: 0,
      drama: 0, dramaLead: 0, film: 0, filmLead: 0,
      concert: 0, coliseum: 0, mainland: 0,
      ads: 0, host: 0, stage: 0, variety: 0,
    };
  }

  function createArtistInstance(tpl, signedWeek) {
    return {
      id: tpl.id,
      name: tpl.name,
      en: tpl.en,
      g: tpl.g,
      age: tpl.age,
      color: tpl.color,
      type: tpl.type,
      tag: tpl.tag,
      bio: tpl.bio,
      st: { ...tpl.st },
      mandarin: tpl.mandarin || 15,
      pot: { ...tpl.pot },
      fame: tpl.fame,
      stamina: 100,
      stress: 10,
      affection: 55,
      signedWeek: signedWeek,
      contractWeeksLeft: 192, // 長約至千禧四年結算
      talkedThisWeek: false,
      lastAlbumWeek: -20,
      lastConcertWeek: -30,
      chapIdx: 0,        // 已完成章節數（0..5）
      lastChapWeek: -99, // 上一章觸發週
      record: newRecord(),
      awards: [],
      works: [],
      songsPool: [...(tpl.songs || [])],
      sched: ['vocal', 'vocal', 'rest', 'dancec', 'vocal', 'rest'], // 週一至週六預設
      yearStats: { songs: 0, songScore: 0, dramaScore: 0, filmScore: 0, isNewcomer: tpl.fame < 500 },
    };
  }

  // 建立新遊戲
  function newGame(opts) {
    const meName = (opts && opts.meName && opts.meName.trim()) || '林生';
    const coName = (opts && opts.coName && opts.coName.trim()) || '星光娛樂';
    const starters = (opts && opts.starters && opts.starters.length) ? opts.starters : ['joey', 'charlene'];

    S = {
      ver: 1,
      me: meName,
      co: coName,
      t: 0,
      phase: 'office', // 開局先喺公司簽約同觸發第一章，之後每週：sunday_city -> office -> week_run -> weekend
      ap: 2,
      money: 520000,
      loan: 0,
      prestige: 25,
      officeLv: 1,
      rel: { tv: 15, record: 15, film: 10, media: 18 },
      flags: {},
      gifts: { cake: 1, flower: 1 },
      scouts: {}, // 結識折扣/好感 { artistId: bonus }
      roster: [],
      contracts: [], // 已接進行中通告/唱片/演唱會
      marketJobs: [],
      chart: [],     // 香港流行榜 Top 10
      activeSingles: [], // 市場上打緊榜嘅歌
      news: ['千禧年元旦！維港煙花照亮夜空，「' + coName + '」喺旺角唐樓正式掛牌開業！'],
      awardsHistory: [],
      everSigned: [],
      follow: [null, null, null, null, null, null], // 週一..週六跟隨 artistId
      weekFinance: { income: 0, expense: 0 },
      sarsActive: false,
      cepaActive: false,
    };

    // 簽入初始藝人
    starters.slice(0, 4).forEach(id => {
      const tpl = DATA.ARTISTS.find(a => a.id === id);
      if (tpl) {
        S.roster.push(createArtistInstance(tpl, 0));
        S.everSigned.push(id);
        if (S.follow[0] === null) S.follow = [id, id, null, id, null, null];
      }
    });

    // 初始化市場對手進度與流行榜
    S.marketState = {};
    DATA.ARTISTS.forEach(a => {
      S.marketState[a.id] = {
        fame: a.fame,
        st: { ...a.st },
        yearSongs: 0, songScore: 0, dramaScore: 0, filmScore: 0,
        newcomerYear: a.avail < 48 ? 2000 : (a.avail < 96 ? 2001 : 2002),
      };
    });
    DATA.RIVALS.forEach(r => {
      S.marketState[r.id] = {
        fame: r.fame,
        st: { ...r.st },
        yearSongs: 0, songScore: 0, dramaScore: 0, filmScore: 0,
        newcomerYear: r.debut ? 2001 : 1995,
      };
    });

    seedInitialChart();
    refreshMarketJobs();
    return S;
  }

  function getState() { return S; }
  function officeInfo() { return DATA.OFFICES.find(o => o.lv === S.officeLv) || DATA.OFFICES[0]; }
  function getArtist(id) { return S.roster.find(a => a.id === id); }
  function isSigned(id) { return S.roster.some(a => a.id === id); }

  function formatText(str) {
    if (!str) return '';
    return String(str).replace(/\{me\}/g, S ? S.me : '經理人').replace(/\{co\}/g, S ? S.co : '星光娛樂');
  }

  // ---------- 流行榜模擬 ----------
  function seedInitialChart() {
    S.activeSingles = [];
    const pool = [...DATA.RIVALS.filter(r => !r.noSing && r.songs && r.songs.length), ...DATA.ARTISTS.filter(a => !isSigned(a.id) && a.fame >= 900)];
    pool.slice(0, 10).forEach((p, idx) => {
      const title = (p.songs && p.songs[0]) || (pick(DATA.SONG_A) + pick(DATA.SONG_B));
      S.activeSingles.push({
        id: uid('sg'),
        artistId: p.id,
        artistName: p.name,
        company: p.company || '其他唱片',
        isPlayer: false,
        title: title,
        power: Math.round((p.st.sing * 0.9 + p.st.charm * 0.5 + p.fame * 0.12) * (0.85 + Math.random() * 0.3)),
        weeks: idx % 4,
        peak: 99,
      });
    });
    updateChart();
  }

  function updateChart() {
    // 市場對手每週有機會派新歌上榜
    const candidates = [
      ...DATA.RIVALS.filter(r => !r.noSing && (!r.debut || S.t >= r.debut)),
      ...DATA.ARTISTS.filter(a => !isSigned(a.id) && S.t >= Math.max(0, a.avail - 8)),
    ];
    if (candidates.length && Math.random() < 0.65) {
      const c = pick(candidates);
      const ms = S.marketState[c.id];
      const songTitle = (c.songs && c.songs.length) ? pick(c.songs) : (pick(DATA.SONG_A) + pick(DATA.SONG_B));
      if (!S.activeSingles.some(s => s.artistId === c.id && s.weeks < 3)) {
        const pwr = Math.round((ms.st.sing * 0.95 + ms.st.charm * 0.45 + ms.fame * 0.11) * (0.85 + Math.random() * 0.32));
        S.activeSingles.push({
          id: uid('sg'),
          artistId: c.id,
          artistName: c.name,
          company: c.company || '星皇娛樂',
          isPlayer: false,
          title: songTitle,
          power: pwr,
          weeks: 0,
          peak: 99,
        });
        ms.yearSongs++;
        ms.songScore = Math.max(ms.songScore, pwr);
      }
    }

    // 計算當週分數（首3週衝榜加成，之後自然回落）
    S.activeSingles.forEach(sg => {
      sg.weeks++;
      const curve = sg.weeks <= 2 ? 1.12 : (sg.weeks <= 4 ? 1.0 : Math.pow(0.86, sg.weeks - 4));
      sg.weekScore = Math.round(sg.power * curve * (0.94 + Math.random() * 0.12));
    });
    S.activeSingles = S.activeSingles.filter(sg => sg.weeks <= 8);
    S.activeSingles.sort((a, b) => b.weekScore - a.weekScore);

    S.chart = S.activeSingles.slice(0, 10).map((sg, idx) => {
      const rank = idx + 1;
      if (rank < sg.peak) {
        const prevPeak = sg.peak;
        sg.peak = rank;
        if (sg.isPlayer) {
          const art = getArtist(sg.artistId);
          if (art) {
            if (rank <= 10 && prevPeak > 10) {
              art.record.top10++;
              S.news.unshift(`🎵 捷報！${art.name} 新歌《${sg.title}》殺入香港流行榜十大（第 ${rank} 位）！`);
            }
            if (rank === 1 && !sg.gotNo1) {
              sg.gotNo1 = true;
              art.record.chartNo1++;
              art.fame = clamp(art.fame + 220, 0, 10000);
              S.prestige += 15;
              S.news.unshift(`👑 冠軍歌誕生！${art.name}《${sg.title}》榮登本週四台聯頒流行榜冠軍！`);
            }
          }
        }
      }
      return { rank, title: sg.title, artistId: sg.artistId, artistName: sg.artistName, company: sg.company, isPlayer: sg.isPlayer, weeks: sg.weeks, peak: sg.peak };
    });

    // 玩家在榜單曲版稅收入
    let royalty = 0;
    S.activeSingles.filter(sg => sg.isPlayer).forEach(sg => {
      const r = Math.round(sg.weekScore * 7);
      royalty += r;
    });
    if (royalty > 0) {
      S.money += royalty;
      S.weekFinance.income += royalty;
    }
  }

  // ---------- 通告市場生成與接洽 ----------
  function refreshMarketJobs() {
    const maxFame = S.roster.reduce((m, a) => Math.max(m, a.fame), 200);
    const list = [];
    const count = 9;
    const usedKeys = new Set();

    for (let i = 0; i < count * 4 && list.length < count; i++) {
      const tpl = DATA.JOBS[(i < DATA.JOBS.length && i % 2 === 0) ? ((S.t + i) % DATA.JOBS.length) : Math.floor(Math.random() * DATA.JOBS.length)];
      if (list.length < 6 && usedKeys.has(tpl.k)) continue;
      // 非典期間暫停商場騷與內地登台
      if (S.sarsActive && (tpl.k === 'mall' || tpl.k === 'mainland')) continue;
      // 根據旗下最高人氣與關係篩選合理難度（亦保留1-2個高一階挑戰）
      const reqFame = DATA.TIER_FAME[tpl.tier] || 0;
      if (reqFame > maxFame + 1500) continue;
      usedKeys.add(tpl.k);

      const client = pick(tpl.clients);
      const cepaBoost = (S.cepaActive && tpl.k === 'mainland') ? 1.45 : 1.0;
      const mult = (0.9 + Math.random() * 0.28) * cepaBoost;
      const pay = Math.round((tpl.pay * mult) / 500) * 500;
      const diff = Math.round(DATA.TIER_DIFF[tpl.tier] * (0.85 + Math.random() * 0.25));

      list.push({
        id: uid('job'),
        k: tpl.k,
        name: tpl.name,
        title: `${client}・${tpl.name}`,
        client: client,
        icon: tpl.icon,
        bg: tpl.bg,
        tier: tpl.tier,
        w: tpl.w,
        days: tpl.days,
        dlWeeks: tpl.dl,
        pay: pay,
        fame: Math.round(tpl.fame * cepaBoost),
        relKey: tpl.rel,
        reqRel: DATA.TIER_REL[tpl.tier] || 0,
        reqFame: Math.round(reqFame * 0.75),
        mandarin: tpl.mandarin || 0,
        diff: diff,
        sta: tpl.sta,
        str: tpl.str,
        rec: tpl.rec || null,
        aud: !!tpl.aud,
        drama: tpl.drama || 0,
        film: tpl.film || 0,
      });
    }

    // 非典特別公益通告
    if (S.sarsActive) {
      list.unshift({
        id: uid('job'),
        k: 'charity',
        name: '抗疫公益合唱',
        title: '《茁壯香港》抗疫籌款義演',
        client: '演藝人協會',
        icon: '💛',
        bg: 'studio_rec',
        tier: 0,
        w: { sing: 0.6, charm: 0.4 },
        days: 2,
        dlWeeks: 2,
        pay: 5000,
        fame: 110,
        relKey: 'media',
        reqRel: 0,
        reqFame: 0,
        mandarin: 0,
        diff: 100,
        sta: 9,
        str: 3,
        rec: 'variety',
        aud: false,
      });
    }

    S.marketJobs = list;
  }

  function calcWeightedSkill(art, w) {
    let sum = 0;
    for (const k in w) sum += (art.st[k] || 0) * w[k];
    return sum;
  }

  // 申請／接通告（含試鏡競爭機制）
  function acceptJob(jobId, artistId) {
    const jobIdx = S.marketJobs.findIndex(j => j.id === jobId);
    if (jobIdx < 0) return { ok: false, msg: '呢份通告已經俾其他公司搶走咗！' };
    const job = S.marketJobs[jobIdx];
    const art = getArtist(artistId);
    if (!art) return { ok: false, msg: '請先揀選藝人。' };

    if (S.contracts.filter(c => c.artistId === artistId).length >= 3) {
      return { ok: false, msg: `${art.name} 手頭上已經有 3 個進行中工作，做唔切喇！` };
    }
    if (job.mandarin && art.mandarin < job.mandarin) {
      return { ok: false, msg: `${art.name} 普通話未達標（需要 ${job.mandarin}，現時 ${Math.floor(art.mandarin)}），先上普通話班啦！` };
    }
    const relVal = S.rel[job.relKey] || 0;
    if (relVal < job.reqRel && art.fame < job.reqFame + 600) {
      return { ok: false, msg: `同相關部門關係未夠（需要 ${job.reqRel}，現時 ${relVal}），星期日多啲出去拜訪打好關係先！` };
    }

    let auditionInfo = null;
    if (job.aud) {
      // 搵一位市場競爭對手同場試鏡！
      const rivalsPool = [
        ...DATA.ARTISTS.filter(a => !isSigned(a.id) && Math.abs(a.fame - Math.max(800, job.reqFame)) < 2600),
        ...DATA.RIVALS.filter(r => r.fame < 6500 && (!r.debut || S.t >= r.debut)),
      ];
      const foe = rivalsPool.length ? pick(rivalsPool) : { name: '星皇新人', company: '星皇娛樂', st: { sing: 180, act: 180, dance: 160, talk: 160, charm: 200 }, fame: 900 };
      const myScore = Math.round(calcWeightedSkill(art, job.w) + art.fame * 0.05 + relVal * 1.8 + (Math.random() * 35));
      const foeSt = (S.marketState[foe.id] && S.marketState[foe.id].st) || foe.st;
      const foeFame = (S.marketState[foe.id] && S.marketState[foe.id].fame) || foe.fame;
      let foeWeighted = 0;
      for (const k in job.w) foeWeighted += (foeSt[k] || 180) * job.w[k];
      const foeScore = Math.round(foeWeighted * 0.88 + foeFame * 0.04 + 25 + Math.random() * 40);

      auditionInfo = { foeName: foe.name, foeCo: foe.company || '星皇娛樂', myScore, foeScore, win: myScore >= foeScore };
      if (!auditionInfo.win) {
        S.marketJobs.splice(jobIdx, 1);
        art.stress = clamp(art.stress + 5, 0, 100);
        S.news.unshift(`📰 試鏡消息：${job.title} 最終由 ${auditionInfo.foeCo} 嘅 ${foe.name} 奪得，${art.name} 飲恨落選。`);
        return {
          ok: false,
          audition: auditionInfo,
          msg: `試鏡落敗！對手係 ${auditionInfo.foeCo} 嘅 ${foe.name}（表現 ${foeScore} vs ${art.name} ${myScore}）。再培訓實力或者提升人脈再戰！`,
        };
      }
    }

    // 成功簽下通告合約
    S.marketJobs.splice(jobIdx, 1);
    const contract = {
      id: uid('ct'),
      kind: 'job',
      artistId: art.id,
      title: job.title,
      name: job.name,
      icon: job.icon,
      bg: job.bg,
      w: job.w,
      daysReq: job.days,
      daysDone: 0,
      qualitySum: 0,
      deadlineWeek: S.t + job.dlWeeks,
      pay: job.pay,
      fame: job.fame,
      relKey: job.relKey,
      diff: job.diff,
      sta: job.sta,
      str: job.str,
      rec: job.rec,
      drama: job.drama || 0,
      film: job.film || 0,
    };
    S.contracts.push(contract);
    return {
      ok: true,
      contract,
      audition: auditionInfo,
      msg: auditionInfo
        ? `🎉 試鏡勝出！${art.name}（${auditionInfo.myScore}分）擊敗咗 ${auditionInfo.foeCo} 嘅 ${auditionInfo.foeName}（${auditionInfo.foeScore}分），成功奪得《${job.title}》！記住喺日程簿排夠 ${job.days} 日完成。`
        : `已為 ${art.name} 接下《${job.title}》（需排程完成 ${job.days} 日，期限 ${job.dlWeeks} 週）。`,
    };
  }

  // ---------- 自資／合作灌錄唱片企劃 ----------
  function startAlbumProject(artistId, customTitle, subsidized) {
    const art = getArtist(artistId);
    if (!art) return { ok: false, msg: '找不到藝人。' };
    if (S.contracts.some(c => c.artistId === artistId && c.kind === 'album')) {
      return { ok: false, msg: `${art.name} 已經灌錄緊一張唱片喇！` };
    }
    const waitAlb = 10 - (S.t - (art.lastAlbumWeek ?? -20));
    if (waitAlb > 0) {
      return { ok: false, msg: `${art.name} 上一張碟宣傳期未過，再隔 ${waitAlb} 週先開新碟會更賣座！` };
    }
    const off = officeInfo();
    const baseCost = subsidized ? 40000 : (off.studio ? 65000 : 120000);
    if (!subsidized && S.rel.record < 12 && S.money < baseCost) {
      return { ok: false, msg: '資金不足！' };
    }
    if (S.money < baseCost) return { ok: false, msg: `製作唱片需要 $${baseCost.toLocaleString()}，公司現金唔夠！` };

    const defaultSong = art.songsPool.length ? art.songsPool.shift() : (pick(DATA.SONG_A) + pick(DATA.SONG_B));
    const songTitle = (customTitle && customTitle.trim()) || defaultSong;

    S.money -= baseCost;
    S.weekFinance.expense += baseCost;

    const ct = {
      id: uid('alb'),
      kind: 'album',
      artistId: art.id,
      title: `灌錄新碟《${songTitle}》`,
      songTitle: songTitle,
      name: '灌錄唱片',
      icon: '💿',
      bg: 'studio_rec',
      w: { sing: 0.7, charm: 0.2, dance: 0.1 },
      daysReq: 6,
      daysDone: 0,
      qualitySum: 0,
      deadlineWeek: S.t + 5,
      pay: 0,
      fame: 160,
      relKey: 'record',
      diff: 150,
      sta: 13,
      str: 8,
      rec: 'albums',
    };
    S.contracts.push(ct);
    return { ok: true, contract: ct, msg: `💿 已開案為 ${art.name} 製作主打碟《${songTitle}》！請喺日程簿排夠 6 日「灌錄唱片」入錄音室完成。` };
  }

  // ---------- 舉辦個人演唱會企劃 ----------
  function startConcertProject(artistId, venueId) {
    const art = getArtist(artistId);
    const v = DATA.VENUES.find(x => x.id === venueId);
    if (!art || !v) return { ok: false, msg: '資料錯誤。' };
    if (art.fame < v.fame) return { ok: false, msg: `${art.name} 人氣未夠開 ${v.name}（需要人氣 ${v.fame}，現時 ${art.fame}）！` };
    if (S.contracts.some(c => c.artistId === artistId && c.kind === 'concert')) {
      return { ok: false, msg: `${art.name} 已經籌備緊演唱會喇！` };
    }
    const waitCon = 16 - (S.t - (art.lastConcertWeek ?? -30));
    if (waitCon > 0) {
      return { ok: false, msg: `${art.name} 啱啱開完個唱無耐，休養儲氣再隔 ${waitCon} 週先再開騷啦！` };
    }
    if (S.money < v.cost) return { ok: false, msg: `預訂 ${v.name} 及舞台製作需預付 $${v.cost.toLocaleString()}，現金不足（可去銀行週轉）！` };

    S.money -= v.cost;
    S.weekFinance.expense += v.cost;

    const ct = {
      id: uid('con'),
      kind: 'concert',
      venueId: v.id,
      venueName: v.name,
      seats: v.seats,
      ticketPrice: v.price,
      artistId: art.id,
      title: `${art.name}・${v.name}個唱綵排`,
      name: '個唱綵排',
      icon: '🏟',
      bg: v.id === 'coli' ? 'coliseum' : 'stage',
      w: { sing: 0.5, dance: 0.3, charm: 0.2 },
      daysReq: v.prep,
      daysDone: 0,
      qualitySum: 0,
      deadlineWeek: S.t + 5,
      pay: 0,
      fame: v.id === 'coli' ? 650 : 320,
      relKey: 'media',
      diff: v.id === 'coli' ? 320 : 210,
      sta: 16,
      str: 10,
      rec: v.rec,
    };
    S.contracts.push(ct);
    return { ok: true, contract: ct, msg: `🏟 已成功訂場！《${art.name} ${v.name}個人演唱會》正式啟動，請喺 5 週內排夠 ${v.prep} 日綵排！` };
  }

  // ---------- 簽約新藝人與解約 ----------
  function getSignableArtists() {
    return DATA.ARTISTS.filter(a => !isSigned(a.id)).map(a => {
      const ms = S.marketState[a.id];
      const discount = S.scouts[a.id] ? 0.8 : 1.0;
      return {
        ...a,
        curFame: ms ? ms.fame : a.fame,
        curSt: ms ? ms.st : a.st,
        effFee: Math.round(a.fee * discount),
        unlocked: S.t >= a.avail,
        canPrestige: S.prestige >= a.pre - (S.scouts[a.id] ? 20 : 0),
      };
    });
  }

  function signArtist(id) {
    const off = officeInfo();
    if (S.roster.length >= off.slots) {
      return { ok: false, msg: `公司目前最多同時管理 ${off.slots} 名藝人！` };
    }
    const cand = getSignableArtists().find(a => a.id === id);
    if (!cand) return { ok: false, msg: '找不到該藝人。' };
    if (!cand.unlocked) {
      const d = dateOf(cand.avail);
      return { ok: false, msg: `${cand.name} 同原公司合約到 ${d.year}年${d.month}月 先至約滿開放洽談！` };
    }
    if (!cand.canPrestige) {
      return { ok: false, msg: `公司聲望未夠（需要 ${cand.pre}，現時 ${S.prestige}），多接大Job或攞獎提升聲望先！` };
    }
    if (S.money < cand.effFee) {
      return { ok: false, msg: `簽約金需要 $${cand.effFee.toLocaleString()}，現金不足！` };
    }

    S.money -= cand.effFee;
    S.weekFinance.expense += cand.effFee;
    const tpl = DATA.ARTISTS.find(a => a.id === id);
    const inst = createArtistInstance(tpl, S.t);
    if (S.marketState[id]) {
      inst.fame = S.marketState[id].fame;
      inst.st = { ...S.marketState[id].st };
    }
    if (S.scouts[id]) inst.affection = clamp(inst.affection + 10, 0, 100);
    S.roster.push(inst);
    if (!S.everSigned.includes(id)) S.everSigned.push(id);
    S.news.unshift(`✨ 重磅轉會！${inst.name} 正式簽約加盟「${S.co}」！`);
    return { ok: true, artist: inst, msg: `🎉 歡迎 ${inst.name} 正式加盟 ${S.co}！` };
  }

  // ---------- 藝人溝通與送禮 ----------
  function talkArtist(artistId, topic) {
    const art = getArtist(artistId);
    if (!art) return { ok: false, msg: '找不到藝人。' };
    if (art.talkedThisWeek) return { ok: false, msg: `今個星期已經同 ${art.name} 深入傾過偈喇，留返下週再傾啦。` };
    art.talkedThisWeek = false; // set true below
    art.talkedThisWeek = true;

    let reply = '';
    if (topic === 'care') {
      art.affection = clamp(art.affection + 5, 0, 100);
      art.stress = clamp(art.stress - 10, 0, 100);
      reply = `${art.name} 笑住話：「多謝你呀 ${S.me}，有你關心我，成個人即刻輕鬆晒！」（好感 +5，壓力 -10）`;
    } else if (topic === 'praise') {
      art.affection = clamp(art.affection + 4, 0, 100);
      art.stamina = clamp(art.stamina + 8, 0, 100);
      art.st.charm = clamp(art.st.charm + 3, 0, 999);
      reply = `${art.name} 眼仔發光：「真係㗎？我下個禮拜一定會做得更加好！」（好感 +4，體力 +8，魅力 +3）`;
    } else if (topic === 'dream') {
      art.affection = clamp(art.affection + 6, 0, 100);
      const stObj = window.STORIES && window.STORIES[art.id];
      const dm = (stObj && stObj.dream) || '站上最高舞台';
      reply = `${art.name} 認真望住你：「我一直記住我嘅目標——『${dm}』，我哋一齊衝過去！」（好感 +6）`;
    }
    return { ok: true, msg: reply };
  }

  function giveGift(artistId, giftId) {
    const art = getArtist(artistId);
    const g = DATA.GIFTS.find(x => x.id === giftId);
    if (!art || !g || !(S.gifts[giftId] > 0)) return { ok: false, msg: '冇呢份禮物喎。' };
    S.gifts[giftId]--;
    const liked = g.like && g.like.includes(art.id);
    const aff = g.aff + (liked ? 5 : 0);
    const str = g.str - (liked ? 5 : 0);
    art.affection = clamp(art.affection + aff, 0, 100);
    art.stress = clamp(art.stress + str, 0, 100);
    return {
      ok: true,
      msg: liked
        ? `💝 正中紅心！${art.name} 超鍾意呢份【${g.name}】！（好感 +${aff}，壓力 ${str}）`
        : `🎁 將【${g.name}】送咗俾 ${art.name}！（好感 +${aff}，壓力 ${str}）`,
    };
  }

  // ---------- 週日城市外出行動 ----------
  function visitCityPlace(placeId, extra) {
    if (S.ap <= 0 && extra !== 'free_sub') return { ok: false, msg: '今日嘅外出行動力已經用完，返公司開週會啦！' };
    const pl = DATA.PLACES.find(p => p.id === placeId);
    if (!pl) return { ok: false, msg: '地點不存在。' };

    if (placeId === 'tv') {
      S.ap--;
      S.rel.tv = clamp(S.rel.tv + 7, 0, 100);
      S.prestige += 2;
      return { ok: true, bg: pl.bg, speaker: 'npc', npcName: '電視城綜藝科陳監製',
        msg: '「嚟得正好！呢排台慶同新劇籌備緊，得閒叫你啲藝人多啲上嚟試鏡，熟人好辦事！」（電視台關係 +7，聲望 +2）' };
    }
    if (placeId === 'record') {
      S.ap--;
      S.rel.record = clamp(S.rel.record + 7, 0, 100);
      S.prestige += 2;
      return { ok: true, bg: pl.bg, speaker: 'npc', npcName: '唱片部A&R總監雷生',
        msg: '「而家雖然話翻版猖獗，但係好歌一樣有人買單！你哋幾時開新碟，我幫你留定最好嘅錄音室檔期！」（唱片關係 +7，聲望 +2）' };
    }
    if (placeId === 'film') {
      S.ap--;
      S.rel.film = clamp(S.rel.film + 7, 0, 100);
      S.prestige += 2;
      return { ok: true, bg: pl.bg, speaker: 'npc', npcName: '著名導演杜Sir',
        msg: '「香港電影最緊要有火！你有邊個演員肯捱夜、肯素顏入戲嘅，帶過嚟俾我睇吓！」（電影關係 +7，聲望 +2）' };
    }
    if (placeId === 'press') {
      S.ap--;
      S.rel.media = clamp(S.rel.media + 7, 0, 100);
      S.roster.forEach(a => { a.stress = clamp(a.stress - 4, 0, 100); a.fame = clamp(a.fame + 15, 0, 10000); });
      return { ok: true, bg: pl.bg, speaker: 'npc', npcName: '《香江娛樂週刊》總編老總',
        msg: `「${S.me} 咁有心請飲下午茶呀！放心，下期封面內頁幫你公司幾位藝人寫篇靚專訪！」（傳媒關係 +7，全員人氣 +15、壓力 -4）` };
    }
    if (placeId === 'cafe') {
      S.ap--;
      const unsigned = DATA.ARTISTS.filter(a => !isSigned(a.id) && S.t + 12 >= a.avail);
      if (unsigned.length) {
        const target = pick(unsigned);
        S.scouts[target.id] = (S.scouts[target.id] || 0) + 1;
        return { ok: true, bg: pl.bg, speaker: target.id,
          msg: `喺茶餐廳撞見剛收工買凍檸茶嘅 ${target.name}！你請佢食咗件鮮油菠蘿油傾咗陣音樂同電影，彼此印象大好！（日後簽約 ${target.name} 簽約金 8 折、聲望門檻降低、初始好感提升！）` };
      }
      S.prestige += 4;
      return { ok: true, bg: pl.bg, speaker: 'may',
        msg: '嘆咗杯靚絲襪奶茶同夥計收風，摸清晒近期各大唱片公司嘅派台動向！（公司聲望 +4）' };
    }
    if (placeId === 'bar') {
      if (S.money < 4000) return { ok: false, msg: '去蘭桂坊應酬最少要 $4,000！' };
      S.ap--;
      S.money -= 4000;
      S.weekFinance.expense += 4000;
      const keys = ['tv', 'record', 'film', 'media'];
      const k1 = pick(keys), k2 = pick(keys);
      S.rel[k1] = clamp(S.rel[k1] + 5, 0, 100);
      S.rel[k2] = clamp(S.rel[k2] + 5, 0, 100);
      S.prestige += 5;
      return { ok: true, bg: pl.bg, speaker: 'boss',
        msg: `喺蘭桂坊撞見星皇娛樂霍老闆同班廣告商飲緊紅酒！你大方埋單敬酒，成功搶走唔少人脈風頭！（花費 $4,000，業界人脈提升，聲望 +5）` };
    }
    if (placeId === 'airport') {
      S.ap--;
      S.rel.media = clamp(S.rel.media + 5, 0, 100);
      S.prestige += 5;
      // 即時刷新一個高薪內地/華語通告放入通告板
      const tpl = DATA.JOBS.find(j => j.k === 'mainland');
      if (tpl && !S.sarsActive) {
        const city = pick(tpl.clients);
        S.marketJobs.unshift({
          id: uid('job'), k: 'mainland', name: '華語巡迴登台', title: `${city}・星光華語音樂會`, client: city,
          icon: '✈', bg: 'airport', tier: 2, w: tpl.w, days: 3, dlWeeks: 4,
          pay: S.cepaActive ? 240000 : 175000, fame: 130, relKey: 'media', reqRel: 15, reqFame: 600,
          mandarin: 35, diff: 240, sta: 16, str: 10, rec: 'mainland', aud: false,
        });
      }
      return { ok: true, bg: pl.bg, speaker: 'npc', npcName: '華語演出主辦商王總',
        msg: '「香港歌手喺台北、上海同廣州都好受歡迎！我即刻傳真咗份海外登台邀請去你公司通告板！」（傳媒關係 +5、聲望 +5、新增華語登台通告）' };
    }
    return { ok: false, msg: '請喺分頁內揀選具體項目。' };
  }

  function buyGift(giftId) {
    const g = DATA.GIFTS.find(x => x.id === giftId);
    if (!g) return { ok: false, msg: '商品不存在。' };
    if (S.money < g.price) return { ok: false, msg: '現金不足！' };
    S.money -= g.price;
    S.weekFinance.expense += g.price;
    S.gifts[giftId] = (S.gifts[giftId] || 0) + 1;
    return { ok: true, msg: `已購買【${g.name}】（-$${g.price.toLocaleString()}），可喺公司會議「藝人溝通」送俾藝人！` };
  }

  function bankAction(mode, amount) {
    const amt = Math.round(Number(amount) || 0);
    if (amt <= 0) return { ok: false, msg: '金額無效。' };
    if (mode === 'borrow') {
      const maxLoan = 800000 + S.officeLv * 400000;
      if (S.loan + amt > maxLoan) return { ok: false, msg: `銀行批核上限為 $${maxLoan.toLocaleString()}（現欠 $${S.loan.toLocaleString()}）！` };
      S.loan += amt;
      S.money += amt;
      return { ok: true, msg: `已向香江商業銀行借入週轉資金 $${amt.toLocaleString()}（週息 0.4%）。` };
    } else {
      const pay = Math.min(amt, S.loan, S.money);
      if (pay <= 0) return { ok: false, msg: '冇欠款或現金不足。' };
      S.loan -= pay;
      S.money -= pay;
      return { ok: true, msg: `已償還銀行貸款 $${pay.toLocaleString()}（尚欠 $${S.loan.toLocaleString()}）。` };
    }
  }

  function upgradeOffice() {
    const next = DATA.OFFICES.find(o => o.lv === S.officeLv + 1);
    if (!next) return { ok: false, msg: '公司已經係中環最高級甲級寫字樓喇！' };
    if (S.prestige < next.pre) return { ok: false, msg: `升級需要公司聲望 ${next.pre}（現時 ${S.prestige}）！` };
    if (S.money < next.cost) return { ok: false, msg: `搬遷裝修需要 $${next.cost.toLocaleString()}！` };
    S.money -= next.cost;
    S.weekFinance.expense += next.cost;
    S.officeLv = next.lv;
    S.prestige += 30;
    S.news.unshift(`🏢 擴充業務！「${S.co}」正式喬遷至${next.name}，氣派非凡！`);
    return { ok: true, msg: `🎉 恭喜喬遷至【${next.name}】！訓練效率提升至 ${Math.round(next.train * 100)}%，公司聲望 +30！` };
  }

  // ---------- 故事章節條件檢查與套用 ----------
  function checkCond(art, cond) {
    if (!cond) return true;
    const weeksSigned = S.t - art.signedWeek;
    if (cond.weeks !== undefined && weeksSigned < cond.weeks) return false;
    if (cond.fame !== undefined && art.fame < cond.fame) return false;
    if (cond.affection !== undefined && art.affection < cond.affection) return false;
    if (cond.stress !== undefined && art.stress < cond.stress) return false;
    if (cond.year !== undefined && dateOf(S.t).year < cond.year) return false;
    for (const sk of DATA.SK) {
      if (cond[sk] !== undefined && (art.st[sk] || 0) < cond[sk]) return false;
    }
    if (cond.flag && !S.flags[cond.flag]) return false;
    if (cond.award && !art.awards.includes(cond.award)) return false;
    if (cond.record) {
      for (const rk in cond.record) {
        if ((art.record[rk] || 0) < cond.record[rk]) return false;
      }
    }
    return true;
  }

  function findTriggeredStory() {
    if (!window.STORIES) return null;
    for (const art of S.roster) {
      const st = window.STORIES[art.id];
      if (!st || !st.chapters) continue;
      const idx = art.chapIdx;
      if (idx >= st.chapters.length) continue;
      // 章節之間最少相隔 3 週（第一章及終局週除外）
      if (idx > 0 && S.t < TOTAL_WEEKS - 1 && (S.t - art.lastChapWeek) < 3) continue;
      const chap = st.chapters[idx];
      if (checkCond(art, chap.cond)) {
        return { artist: art, chapter: chap, chapNum: idx + 1 };
      }
    }
    return null;
  }

  function applyStoryFx(art, fx) {
    if (!fx) return [];
    const logs = [];
    const mapNames = {
      affection: '好感', stress: '壓力', stamina: '體力',
      sing: '歌藝', act: '演技', dance: '舞蹈', talk: '口才', charm: '魅力',
      fame: '人氣', money: '資金', prestige: '聲望',
      rel_tv: '電視台關係', rel_record: '唱片關係', rel_film: '電影關係', rel_media: '傳媒關係',
    };
    for (const k in fx) {
      const v = fx[k];
      if (k === 'flag') {
        const arr = Array.isArray(v) ? v : [v];
        arr.forEach(f => { S.flags[f] = true; });
        continue;
      }
      if (typeof v !== 'number' || v === 0) continue;
      if (k === 'affection' && art) art.affection = clamp(art.affection + v, 0, 100);
      else if (k === 'stress' && art) art.stress = clamp(art.stress + v, 0, 100);
      else if (k === 'stamina' && art) art.stamina = clamp(art.stamina + v, 0, 100);
      else if (DATA.SK.includes(k) && art) art.st[k] = clamp(art.st[k] + v, 0, 999);
      else if (k === 'fame' && art) art.fame = clamp(art.fame + v, 0, 10000);
      else if (k === 'money') { S.money += v; if (v > 0) S.weekFinance.income += v; else S.weekFinance.expense += (-v); }
      else if (k === 'prestige') S.prestige = Math.max(0, S.prestige + v);
      else if (k.startsWith('rel_')) {
        const rk = k.slice(4);
        if (S.rel[rk] !== undefined) S.rel[rk] = clamp(S.rel[rk] + v, 0, 100);
      }
      const sign = v > 0 ? '+' : '';
      logs.push(`${mapNames[k] || k} ${sign}${k === 'money' ? '$' + v.toLocaleString() : v}`);
    }
    return logs;
  }

  function completeStoryChapter(artistId, choiceIdx) {
    const art = getArtist(artistId);
    const st = window.STORIES && window.STORIES[artistId];
    if (!art || !st) return [];
    const chap = st.chapters[art.chapIdx];
    if (!chap) return [];

    const logs = [];
    if (chap.choices && choiceIdx !== undefined && chap.choices[choiceIdx]) {
      logs.push(...applyStoryFx(art, chap.choices[choiceIdx].fx));
    }
    if (chap.fx) {
      logs.push(...applyStoryFx(art, chap.fx));
    }
    art.chapIdx++;
    art.lastChapWeek = S.t;
    return logs;
  }

  // ---------- 週一至週六每日行程執行 ----------
  // dayIdx: 0..5 對應週一至週六
  function stepDay(dayIdx) {
    const off = officeInfo();
    const followId = S.follow[dayIdx];
    const results = [];

    S.roster.forEach(art => {
      const actKey = art.sched[dayIdx] || 'rest';
      const followed = (followId === art.id);
      if (followed) art.affection = clamp(art.affection + 1, 0, 100);

      // 體力透支或壓力爆煲強制病假休息
      if (art.stamina <= 5 || (art.stress >= 92 && actKey !== 'rest' && actKey !== 'holiday')) {
        art.stamina = clamp(art.stamina + 25, 0, 100);
        art.stress = clamp(art.stress - 10, 0, 100);
        results.push({
          artistId: art.id, artistName: art.name, followed,
          actName: '體力不支休息', bg: 'office', pose: 'rest', mood: 'tired',
          status: 'fail', badge: '⚠ 過勞休息',
          detail: `${art.name} 太攰頂唔順，阿May 強制安排佢留喺休息室瞓覺（體力 +25，壓力 -10）。`,
        });
        return;
      }

      // 1. 休息 / 放假
      const restTpl = DATA.RESTS.find(r => r.id === actKey);
      if (restTpl) {
        if (restTpl.cost > 0 && S.money >= restTpl.cost) {
          S.money -= restTpl.cost;
          S.weekFinance.expense += restTpl.cost;
        }
        art.stamina = clamp(art.stamina - restTpl.sta, 0, 100);
        art.stress = clamp(art.stress + restTpl.str, 0, 100);
        if (restTpl.aff) art.affection = clamp(art.affection + restTpl.aff, 0, 100);
        results.push({
          artistId: art.id, artistName: art.name, followed,
          actName: restTpl.name, bg: restTpl.bg, pose: 'rest', mood: 'happy',
          status: 'ok', badge: `${restTpl.icon} ${restTpl.name}`,
          detail: `${art.name} 好好放鬆充電（體力 ${art.stamina}/100，壓力 ${art.stress}/100）。`,
        });
        return;
      }

      // 2. 培訓課程
      const course = DATA.COURSES.find(c => c.id === actKey);
      if (course) {
        if (S.money < course.cost) {
          art.stamina = clamp(art.stamina + 18, 0, 100);
          results.push({
            artistId: art.id, artistName: art.name, followed,
            actName: course.name, bg: 'office', pose: 'rest', mood: 'normal',
            status: 'fail', badge: '💸 學費不足改自修',
            detail: `公司現金唔夠交 $${course.cost} 學費，${art.name} 改喺公司自己練功。`,
          });
          return;
        }
        S.money -= course.cost;
        S.weekFinance.expense += course.cost;
        const great = Math.random() < (0.18 + (followed ? 0.22 : 0) + (art.affection - 50) * 0.002);
        const mult = off.train * (followed ? 1.28 : 1.0) * (great ? 1.5 : 1.0) * (art.stamina < 30 ? 0.7 : 1.0);
        const gainParts = [];
        for (const gk in course.gain) {
          const pot = art.pot[gk] || 1.0;
          const base = 4.2 * course.gain[gk] * pot * mult;
          const delta = Math.max(1, Math.round(base));
          if (gk === 'mandarin') {
            art.mandarin = clamp(art.mandarin + delta, 0, 100);
          } else {
            art.st[gk] = clamp(art.st[gk] + delta, 0, 999);
          }
          gainParts.push(`${DATA.SKN[gk]}+${delta}`);
        }
        art.stamina = clamp(art.stamina - course.sta, 0, 100);
        art.stress = clamp(art.stress + Math.max(-10, course.str - (off.strCut || 0)), 0, 100);

        const pose = course.id === 'vocal' || course.id === 'mandarin' || course.id === 'hostc' ? 'sing'
                   : (course.id === 'dancec' || course.id === 'gym' ? 'dance' : 'act');
        results.push({
          artistId: art.id, artistName: art.name, followed,
          actName: course.name, bg: course.bg, pose, mood: great ? 'happy' : 'normal',
          status: great ? 'great' : 'ok',
          badge: `${course.icon} ${great ? '超常領悟！' : '完成訓練'}`,
          detail: `${art.name} 完成${course.name}（${gainParts.join('、')}）${followed ? '【經理人陪練加成】' : ''}`,
        });
        return;
      }

      // 3. 合約通告 / 灌錄唱片 / 個唱綵排（actKey = contract.id 或 'auto_job'）
      let ct = S.contracts.find(c => c.id === actKey && c.artistId === art.id);
      if (!ct && actKey.startsWith('ct_')) {
        // 合約已完成，自動轉休息
        art.stamina = clamp(art.stamina + 22, 0, 100);
        art.stress = clamp(art.stress - 8, 0, 100);
        results.push({
          artistId: art.id, artistName: art.name, followed,
          actName: '通告已殺青休息', bg: 'chachaanteng', pose: 'rest', mood: 'happy',
          status: 'ok', badge: '☕ 提早收工',
          detail: `${art.name} 原定通告已順利完成，今日去嘆下午茶休息！`,
        });
        return;
      }
      if (!ct) {
        // 若揀咗通用工作或找不到，搵第一個該藝人未完成合約
        ct = S.contracts.find(c => c.artistId === art.id);
      }
      if (!ct) {
        art.stamina = clamp(art.stamina + 20, 0, 100);
        results.push({
          artistId: art.id, artistName: art.name, followed,
          actName: '自由時間', bg: 'office', pose: 'rest', mood: 'normal',
          status: 'ok', badge: '☕ 待命休息',
          detail: `${art.name} 今日未有通告，留喺公司睇劇本練歌。`,
        });
        return;
      }

      // 計算當日工作表現成功率（仿明3：失敗當日唔計入完成日數！）
      const skillVal = calcWeightedSkill(art, ct.w);
      const staPenalty = art.stamina < 25 ? -0.18 : 0;
      const strPenalty = art.stress > 75 ? -0.15 : 0;
      const followBonus = followed ? 0.22 : 0;
      const rate = clamp(0.68 + (skillVal - ct.diff) / 420 + followBonus + staPenalty + strPenalty, 0.28, 0.98);
      const ok = Math.random() < rate;
      const great = ok && Math.random() < (0.22 + (followed ? 0.18 : 0));

      art.stamina = clamp(art.stamina - ct.sta, 0, 100);
      art.stress = clamp(art.stress + Math.max(1, ct.str - (off.strCut || 0) - (followed ? 2 : 0)), 0, 100);

      // 實戰亦會微升對應技能
      const mainSk = Object.keys(ct.w).sort((a, b) => ct.w[b] - ct.w[a])[0] || 'charm';
      art.st[mainSk] = clamp(art.st[mainSk] + (great ? 3 : 2), 0, 999);

      const pose = (ct.bg === 'studio_rec' || ct.bg === 'radio' || ct.bg === 'coliseum' || ct.bg === 'stage') ? 'sing'
                 : (ct.bg === 'filmset' || ct.bg === 'studio_tv') ? 'act' : 'dance';

      if (!ok) {
        results.push({
          artistId: art.id, artistName: art.name, followed,
          actName: ct.title, bg: ct.bg, pose, mood: 'tired',
          status: 'fail', badge: `❌ NG 重拍 (${ct.daysDone}/${ct.daysReq})`,
          detail: `${art.name} 喺《${ct.title}》狀態失準頻頻 NG，今日進度唔計數！（跟隨或培訓${DATA.SKN[mainSk]}可提升表現）`,
        });
        return;
      }

      ct.daysDone++;
      ct.qualitySum += Math.round(skillVal * (great ? 1.25 : 1.0) + (followed ? 35 : 0));

      let finishText = '';
      if (ct.daysDone >= ct.daysReq) {
        finishText = settleCompletedContract(art, ct);
      }

      results.push({
        artistId: art.id, artistName: art.name, followed,
        actName: ct.title, bg: ct.bg, pose, mood: 'happy',
        status: great ? 'great' : 'ok',
        badge: ct.daysDone >= ct.daysReq ? '🎉 圓滿完成！' : `✅ 進度 ${ct.daysDone}/${ct.daysReq}`,
        detail: finishText || `${art.name} 喺《${ct.title}》表現${great ? '驚艷全場' : '穩定出色'}！（進度 ${ct.daysDone}/${ct.daysReq}，${DATA.SKN[mainSk]}+${great ? 3 : 2}）`,
      });
    });

    return results;
  }

  function settleCompletedContract(art, ct) {
    S.contracts = S.contracts.filter(c => c.id !== ct.id);
    // 將藝人剩餘日程中指向此合約嘅格改為休息，避免浪費
    art.sched = art.sched.map(x => (x === ct.id ? 'rest' : x));

    const avgQ = ct.qualitySum / Math.max(1, ct.daysReq);
    if (ct.rec && art.record[ct.rec] !== undefined) {
      art.record[ct.rec]++;
      // 主角亦計入參演次數，紅館亦計入演唱會次數
      if (ct.rec === 'dramaLead') art.record.drama++;
      if (ct.rec === 'filmLead') art.record.film++;
      if (ct.rec === 'coliseum') art.record.concert++;
    }

    if (ct.kind === 'album') {
      art.lastAlbumWeek = S.t;
      const pwr = Math.round(avgQ * 1.18 + art.st.charm * 0.4 + art.fame * 0.11 + S.rel.record * 2.2);
      S.activeSingles.push({
        id: uid('sg'),
        artistId: art.id,
        artistName: art.name,
        company: S.co,
        isPlayer: true,
        title: ct.songTitle,
        power: pwr,
        weeks: 0,
        peak: 99,
      });
      const firstSales = Math.round((38000 + pwr * 145 + art.fame * 12) / 100) * 100;
      S.money += firstSales;
      S.weekFinance.income += firstSales;
      const fGain = art.fame >= 5500 ? Math.round(ct.fame * 0.65) : ct.fame;
      art.fame = clamp(art.fame + fGain, 0, 10000);
      S.rel.record = clamp(S.rel.record + 5, 0, 100);
      S.prestige += 10;
      art.yearStats.songs++;
      art.yearStats.songScore = Math.max(art.yearStats.songScore, pwr);
      art.works.unshift(`${dateOf(S.t).year} 唱片《${ct.songTitle}》`);
      S.news.unshift(`💿 新碟面世！${art.name} 全新廣東碟《${ct.songTitle}》正式派台，首批銷量分紅 $${firstSales.toLocaleString()}！`);
      return `💿《${ct.songTitle}》正式推出派台！首批分紅 +$${firstSales.toLocaleString()}，人氣 +${fGain}！`;
    }

    if (ct.kind === 'concert') {
      art.lastConcertWeek = S.t;
      const fillRate = clamp(0.65 + (avgQ / 900) + (art.fame / 14000), 0.68, 1.0);
      const boxOffice = Math.round((ct.seats * ct.ticketPrice * fillRate * 0.28) / 1000) * 1000; // 扣除場租製作與藝人拆帳淨收益
      S.money += boxOffice;
      S.weekFinance.income += boxOffice;
      const fGain = art.fame >= 6000 ? Math.round(ct.fame * 0.7) : ct.fame;
      art.fame = clamp(art.fame + fGain, 0, 10000);
      S.prestige += (ct.venueId === 'coli' ? 40 : 20);
      art.affection = clamp(art.affection + 8, 0, 100);
      art.works.unshift(`${dateOf(S.t).year} ${ct.venueName}個人演唱會`);
      S.news.unshift(`🏟 全城轟動！${art.name} 於${ct.venueName}舉行個人演唱會，入座率 ${Math.round(fillRate * 100)}%，公司淨分帳 $${boxOffice.toLocaleString()}！`);
      return `🏟《${ct.venueName}演唱會》全場爆滿（入座率 ${Math.round(fillRate * 100)}%）！票房淨分帳 +$${boxOffice.toLocaleString()}，人氣 +${fGain}！`;
    }

    // 一般通告結算（扣除藝人拆帳後公司實收 65%）
    const netPay = Math.round((ct.pay * 0.65) / 100) * 100;
    S.money += netPay;
    S.weekFinance.income += netPay;
    const fGain = art.fame >= 5500 ? Math.round(ct.fame * 0.6) : ct.fame;
    art.fame = clamp(art.fame + fGain, 0, 10000);
    if (ct.relKey && S.rel[ct.relKey] !== undefined) S.rel[ct.relKey] = clamp(S.rel[ct.relKey] + 4, 0, 100);
    S.prestige += (1 + Math.floor(ct.pay / 100000));
    if (ct.drama) art.yearStats.dramaScore = Math.max(art.yearStats.dramaScore, Math.round((avgQ + art.fame * 0.1) * ct.drama));
    if (ct.film) art.yearStats.filmScore = Math.max(art.yearStats.filmScore, Math.round((avgQ + art.fame * 0.1) * ct.film));
    if (ct.pay >= 80000) art.works.unshift(`${dateOf(S.t).year} ${ct.title}`);
    S.news.unshift(`🎬 ${art.name} 圓滿完成《${ct.title}》，表現獲客戶高度讚賞！`);
    return `🎉《${ct.title}》順利殺青！公司佣金分帳 +$${netPay.toLocaleString()}，人氣 +${fGain}！`;
  }

  // ---------- 週末結算與推進下一週 ----------
  function finishWeek() {
    const summary = {
      dateLabel: dateOf(S.t).label,
      income: S.weekFinance.income,
      expense: S.weekFinance.expense,
      expired: [],
      rentPaid: 0,
      loanInterest: 0,
      awardsCeremony: null,
      gameEnded: false,
    };

    // 1. 逾期違約檢查
    const stillActive = [];
    S.contracts.forEach(ct => {
      if (S.t >= ct.deadlineWeek) {
        const art = getArtist(ct.artistId);
        const fine = Math.max(15000, Math.round((ct.pay || 80000) * 0.4));
        S.money -= fine;
        S.weekFinance.expense += fine;
        S.prestige = Math.max(0, S.prestige - 12);
        if (ct.relKey && S.rel[ct.relKey] !== undefined) S.rel[ct.relKey] = clamp(S.rel[ct.relKey] - 8, 0, 100);
        if (art) art.fame = Math.max(0, art.fame - 60);
        summary.expired.push({ title: ct.title, artistName: art ? art.name : '', fine });
        S.news.unshift(`⚠ 違約賠償：${S.co} 未能如期完成《${ct.title}》，賠償違約金 $${fine.toLocaleString()}！`);
      } else {
        stillActive.push(ct);
      }
    });
    S.contracts = stillActive;

    // 2. 每月第4週扣租金及秘書薪水；銀行貸款週息
    const off = officeInfo();
    if ((S.t % 4) === 3) {
      const rent = S.sarsActive ? Math.round(off.rent * 0.5) : off.rent;
      S.money -= rent;
      summary.rentPaid = rent;
      summary.expense += rent;
    }
    if (S.loan > 0) {
      const interest = Math.round(S.loan * 0.004);
      S.money -= interest;
      summary.loanInterest = interest;
      summary.expense += interest;
    }

    // 3. 市場對手成長與影視作品模擬
    growMarketRivals();

    // 4. 更新香港流行榜
    updateChart();

    // 5. 每年第 48 週（t = 47, 95, 143, 191）：年度四大頒獎禮！
    if ((S.t % 48) === 47) {
      summary.awardsCeremony = runAnnualAwards(dateOf(S.t).year);
    }

    // 6. 推進週數
    S.t++;
    if (S.t >= TOTAL_WEEKS) {
      S.phase = 'ending';
      summary.gameEnded = true;
      return summary;
    }

    // 歷史事件檢查（SARS、CEPA、時代新聞）
    if (DATA.NEWS_HIST[S.t]) S.news.unshift(`🗞 香江大事：${DATA.NEWS_HIST[S.t]}`);
    if (S.t === 152) {
      S.sarsActive = true;
      S.news.unshift('😷 非典型肺炎襲港，商場活動暫停，政府宣布娛樂場所加強防疫、租金寬減一半。');
    } else if (S.t === 160) {
      S.sarsActive = false;
      S.news.unshift('🌤 世衛宣布香港從疫區除名！全城除低口罩重新出發，娛樂市道強勁反彈！');
    }
    if (S.t === 164) {
      S.cepaActive = true;
      S.news.unshift('🚄 CEPA 正式簽署及個人遊開放！內地巡迴演出及合拍片酬勞大幅上升 45%！');
    }

    S.news = S.news.slice(0, 24);
    S.roster.forEach(a => { a.talkedThisWeek = false; });
    S.weekFinance = { income: 0, expense: 0 };
    S.ap = 2;
    refreshMarketJobs();
    S.phase = 'sunday_city';
    return summary;
  }

  function growMarketRivals() {
    DATA.ARTISTS.filter(a => !isSigned(a.id) && S.t >= Math.max(0, a.avail - 16)).forEach(a => {
      const ms = S.marketState[a.id];
      if (!ms) return;
      ms.fame = clamp(ms.fame + Math.round(6 + Math.random() * 14), 0, 9200);
      const sk = pick(DATA.SK);
      ms.st[sk] = clamp(ms.st[sk] + 2, 0, 900);
      if (Math.random() < 0.08) ms.dramaScore = Math.max(ms.dramaScore, Math.round(ms.st.act * 1.1 + ms.fame * 0.08));
      if (Math.random() < 0.08) ms.filmScore = Math.max(ms.filmScore, Math.round(ms.st.act * 1.15 + ms.fame * 0.09));
    });
    DATA.RIVALS.forEach(r => {
      if (r.debut && S.t < r.debut) return;
      const ms = S.marketState[r.id];
      if (!ms) return;
      if (r.tv && Math.random() < 0.12) ms.dramaScore = Math.max(ms.dramaScore, Math.round(ms.st.act * 1.15 + ms.fame * 0.08));
      if (r.film && Math.random() < 0.12) ms.filmScore = Math.max(ms.filmScore, Math.round(ms.st.act * 1.2 + ms.fame * 0.09));
    });
  }

  // ---------- 年度頒獎禮結算 ----------
  function runAnnualAwards(year) {
    const allContenders = [];
    S.roster.forEach(a => {
      allContenders.push({
        id: a.id, name: a.name, g: a.g, company: S.co, isPlayer: true,
        fame: a.fame, st: a.st,
        songScore: a.yearStats.songScore + (a.record.chartNo1 > 0 ? 140 : 0),
        singerScore: a.st.sing * 1.15 + a.st.charm * 0.45 + a.fame * 0.14 + a.yearStats.songs * 70,
        dramaScore: a.yearStats.dramaScore,
        filmScore: a.yearStats.filmScore,
        isNewcomer: a.yearStats.isNewcomer,
      });
    });

    // 加入市場對手（適度平衡，等玩家努力培訓後可以真正擊敗天王天后！）
    [...DATA.ARTISTS.filter(a => !isSigned(a.id) && S.t >= a.avail), ...DATA.RIVALS.filter(r => !r.debut || S.t >= r.debut)].forEach(p => {
      const ms = S.marketState[p.id];
      if (!ms) return;
      allContenders.push({
        id: p.id, name: p.name, g: p.g, company: p.company || '星皇娛樂', isPlayer: false,
        fame: ms.fame, st: ms.st,
        songScore: p.noSing ? 0 : Math.round(ms.songScore * 0.85),
        singerScore: p.noSing ? 0 : Math.round((ms.st.sing * 0.92 + ms.st.charm * 0.35 + ms.fame * 0.10) * (0.86 + Math.random() * 0.16)),
        dramaScore: Math.round(ms.dramaScore * 0.88),
        filmScore: Math.round(ms.filmScore * 0.86),
        isNewcomer: ms.newcomerYear === year,
      });
    });

    const categories = [
      { id: 'song_newcomer', title: '最有前途新人金獎', pickFn: c => c.isNewcomer ? (c.singerScore + c.dramaScore * 0.4 + c.filmScore * 0.4) : -1 },
      { id: 'song_gold', title: '四台聯頒至尊金曲大獎', pickFn: c => c.songScore > 0 ? c.songScore : -1 },
      { id: 'song_female', title: '最受歡迎女歌星', pickFn: c => (c.g === 'F' && c.singerScore > 200) ? c.singerScore : -1 },
      { id: 'song_male', title: '最受歡迎男歌星', pickFn: c => (c.g === 'M' && c.singerScore > 200) ? c.singerScore : -1 },
      { id: 'tv_actress', title: '本年度我最喜愛電視女主角（視后）', pickFn: c => (c.g === 'F' && c.dramaScore > 120) ? c.dramaScore : -1 },
      { id: 'tv_actor', title: '本年度我最喜愛電視男主角（視帝）', pickFn: c => (c.g === 'M' && c.dramaScore > 120) ? c.dramaScore : -1 },
      { id: 'film_actress', title: '香港電影金像獎最佳女主角（影后）', pickFn: c => (c.g === 'F' && c.filmScore > 150) ? c.filmScore : -1 },
      { id: 'film_actor', title: '香港電影金像獎最佳男主角（影帝）', pickFn: c => (c.g === 'M' && c.filmScore > 150) ? c.filmScore : -1 },
    ];

    const winners = [];
    categories.forEach(cat => {
      const scored = allContenders.map(c => ({ c, val: cat.pickFn(c) })).filter(x => x.val > 0);
      scored.sort((a, b) => b.val - a.val);
      if (scored.length) {
        const w = scored[0].c;
        const runnerUp = scored[1] ? scored[1].c.name : '從缺';
        winners.push({ awardId: cat.id, awardTitle: cat.title, winnerId: w.id, winnerName: w.name, company: w.company, isPlayer: w.isPlayer, runnerUp });
        if (w.isPlayer) {
          const art = getArtist(w.id);
          if (art) {
            if (!art.awards.includes(cat.id)) art.awards.push(cat.id);
            art.fame = clamp(art.fame + 380, 0, 10000);
            art.affection = clamp(art.affection + 8, 0, 100);
            art.works.unshift(`🏆 ${year} ${cat.title}`);
            S.prestige += 35;
            S.money += 100000; // 廣告商獎金花紅
            S.weekFinance.income += 100000;
            S.news.unshift(`🏆 榮耀時刻！「${S.co}」${art.name} 勇奪 ${year} 年度【${cat.title}】！`);
          }
        }
      }
    });

    // 重置年度累計並取消舊人新人資格
    S.roster.forEach(a => {
      a.yearStats = { songs: 0, songScore: 0, dramaScore: 0, filmScore: 0, isNewcomer: false };
    });
    Object.values(S.marketState).forEach(ms => {
      ms.yearSongs = 0; ms.songScore = 0; ms.dramaScore = 0; ms.filmScore = 0;
    });

    const record = { year, winners };
    S.awardsHistory.push(record);
    return record;
  }

  // ---------- 2003 終局評價生成 ----------
  function buildEndingReport() {
    const artistEndings = S.roster.map(art => {
      const st = window.STORIES && window.STORIES[art.id];
      const dreamDone = !!S.flags[art.id + '_dream'];
      const tier = dreamDone ? 'dream' : (art.fame >= 3200 || art.awards.length > 0 ? 'good' : 'normal');
      const rawText = (st && st.endings && st.endings[tier]) || `${art.name} 喺 ${S.co} 度過咗難忘嘅千禧四年，成為香港觀眾心中獨一無二嘅星光。`;
      return {
        id: art.id,
        name: art.name,
        fame: art.fame,
        title: fameTitle(art.fame),
        tier,
        tierLabel: tier === 'dream' ? '🌟 夢想成真結局' : (tier === 'good' ? '✨ 星光熠熠結局' : '🌱 平穩成長結局'),
        awardsCount: art.awards.length,
        works: art.works.slice(0, 5),
        text: formatText(rawText),
      };
    });

    const dreamsCount = artistEndings.filter(e => e.tier === 'dream').length;
    const totalAwards = S.roster.reduce((s, a) => s + a.awards.length, 0);
    const score = Math.round(S.prestige * 1.5 + Math.min(3000, Math.max(0, S.money - S.loan) / 10000) + dreamsCount * 600 + totalAwards * 180);
    let rank = 'B 級新晉經理人';
    let rankDesc = `「${S.co}」喺競爭激烈嘅千禧香港娛樂圈成功企穩陣腳，贏得業界尊重。`;
    if (score >= 4200 && dreamsCount >= 3) {
      rank = 'SSS 級傳奇金牌經理人';
      rankDesc = `由旺角唐樓一張木枱開始，「${S.co}」打破咗星皇娛樂嘅壟斷，締造出屬於香港千禧年代最輝煌嘅娛樂神話！連霍老闆見到你都要恭恭敬敬叫聲「${S.me}」！`;
    } else if (score >= 2600 || dreamsCount >= 2) {
      rank = 'S 級皇牌經理人';
      rankDesc = `「${S.co}」已經成為全港頂尖藝人夢寐以求嘅殿堂級公司，紅館與金像獎都留下咗你哋嘅名字！`;
    } else if (score >= 1400 || dreamsCount >= 1) {
      rank = 'A 級實力經理人';
      rankDesc = `四年風雨同路，你親手陪住旗下藝人實現夢想，喺廣東歌壇同影壇寫下亮麗一頁。`;
    }

    return { co: S.co, me: S.me, money: S.money - S.loan, prestige: S.prestige, totalAwards, dreamsCount, score, rank, rankDesc, artistEndings };
  }

  // ---------- 存檔與讀檔（支援 4 個存檔槽 + 自動存檔） ----------
  function listSaves() {
    const slots = ['auto', '1', '2', '3'];
    return slots.map(sl => {
      try {
        const raw = localStorage.getItem(SAVE_PREFIX + sl);
        if (!raw) return { slot: sl, empty: true };
        const d = JSON.parse(raw);
        return {
          slot: sl,
          empty: false,
          co: d.co,
          me: d.me,
          dateLabel: dateOf(d.t || 0).label,
          money: d.money,
          rosterNames: (d.roster || []).map(a => a.name).join('、'),
          savedAt: d.savedAt || '',
        };
      } catch (e) {
        return { slot: sl, empty: true };
      }
    });
  }

  function saveGame(slot) {
    if (!S) return false;
    const sl = slot || 'auto';
    S.savedAt = new Date().toLocaleString('zh-HK', { hour12: false });
    try {
      localStorage.setItem(SAVE_PREFIX + sl, JSON.stringify(S));
      return true;
    } catch (e) {
      return false;
    }
  }

  function loadGame(slot) {
    try {
      const raw = localStorage.getItem(SAVE_PREFIX + (slot || 'auto'));
      if (!raw) return false;
      S = JSON.parse(raw);
      return true;
    } catch (e) {
      return false;
    }
  }

  return {
    DAYS, TOTAL_WEEKS, dateOf, fameTitle, formatText,
    newGame, getState, officeInfo, getArtist, isSigned,
    acceptJob, startAlbumProject, startConcertProject,
    getSignableArtists, signArtist, talkArtist, giveGift,
    visitCityPlace, buyGift, bankAction, upgradeOffice,
    findTriggeredStory, completeStoryChapter,
    stepDay, finishWeek, buildEndingReport,
    listSaves, saveGame, loadGame,
  };
})();
