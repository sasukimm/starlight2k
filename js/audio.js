/* 《星光千禧 · 港星經理人》 — 程序式 Web Audio 廣東流行曲／City-Pop 配樂與音效引擎 */
window.SFX = (function () {
  const STORE_KEY = 'starlight_audio';
  let ctx = null;
  let master = null, bgmGain = null, sfxGain = null, delaySend = null;
  let noiseBuf = null;
  let curTrack = null;
  let timerId = null;
  let stepIdx = 0;
  let nextTime = 0;

  let cfg = { bgm: 0.55, sfx: 0.72, muted: false };
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY) || 'null');
    if (saved) cfg = { ...cfg, ...saved };
  } catch (e) {}

  function saveCfg() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(cfg)); } catch (e) {}
  }

  function m2f(midi) { return 440 * Math.pow(2, (midi - 69) / 12); }

  // 8 首多段落千禧港樂／模擬經營風格配樂（每首 16 小節 = 64 個八分/十六分步進循環）
  // chords: 每個和弦佔 4 拍（8 個八分音符步進），共 16 小節
  const TRACKS = {
    // 標題：千禧維港抒情慢歌（F大調 76 BPM）
    title: {
      bpm: 76, feel: 'ballad',
      chords: [
        [53, 60, 64, 69], [52, 60, 64, 67], [50, 57, 60, 65], [48, 55, 60, 64],
        [46, 53, 58, 62], [45, 53, 57, 60], [50, 55, 58, 62], [48, 55, 58, 64],
        [53, 60, 65, 69], [52, 59, 64, 68], [57, 60, 64, 69], [55, 58, 62, 67],
        [46, 53, 57, 62], [46, 53, 56, 62], [50, 55, 60, 64], [48, 55, 58, 64],
      ],
      melody: [
        72,0,74,76, 77,0,76,72, 76,0,74,72, 69,0,0,0,
        70,0,72,74, 72,0,69,65, 67,0,69,70, 72,0,0,0,
        77,0,79,81, 80,0,76,74, 76,0,72,69, 74,0,72,70,
        69,0,70,72, 68,0,72,74, 72,0,69,67, 65,0,0,0,
      ],
    },
    // 公司例會：輕鬆溫暖台灣/香港模擬經營 Bossa City-Pop（G大調 98 BPM）
    office: {
      bpm: 98, feel: 'bossa',
      chords: [
        [55, 62, 66, 71], [52, 59, 62, 67], [57, 60, 64, 69], [50, 57, 60, 66],
        [59, 62, 66, 69], [52, 59, 64, 67], [57, 61, 64, 69], [50, 57, 62, 66],
        [48, 55, 60, 64], [48, 54, 60, 63], [55, 59, 62, 66], [52, 56, 59, 64],
        [57, 60, 64, 67], [50, 57, 60, 66], [55, 60, 62, 67], [55, 59, 62, 66],
      ],
      melody: [
        74,0,71,74, 76,74,71,67, 69,0,72,71, 69,0,66,0,
        71,0,74,76, 79,0,76,74, 73,0,76,74, 74,0,0,0,
        76,0,74,72, 75,0,72,69, 74,0,71,67, 68,0,71,74,
        72,0,69,67, 66,69,72,74, 71,0,67,69, 67,0,0,0,
      ],
    },
    // 週日香港地圖：陽光活力漫步曲（C大調 114 BPM）
    city: {
      bpm: 114, feel: 'pop',
      chords: [
        [48, 55, 59, 64], [55, 59, 62, 67], [57, 60, 64, 69], [52, 55, 59, 64],
        [53, 57, 60, 65], [48, 55, 60, 64], [50, 57, 60, 65], [55, 59, 62, 65],
        [53, 57, 60, 64], [55, 59, 62, 67], [52, 55, 59, 64], [57, 60, 64, 67],
        [50, 57, 60, 65], [55, 59, 62, 67], [48, 55, 60, 64], [48, 55, 59, 64],
      ],
      melody: [
        72,74,76,0, 79,0,76,74, 72,0,69,72, 67,0,0,0,
        69,72,77,76, 74,72,67,0, 69,71,72,76, 74,0,0,0,
        77,0,76,74, 79,0,76,74, 76,0,74,72, 69,0,72,0,
        74,76,77,74, 79,0,74,71, 72,0,0,0, 0,0,0,0,
      ],
    },
    // 週一至週六行程執行：輕快衝刺節奏（D大調 124 BPM）
    week: {
      bpm: 124, feel: 'upbeat',
      chords: [
        [50, 57, 62, 66], [57, 61, 64, 69], [59, 62, 66, 71], [54, 57, 61, 66],
        [55, 59, 62, 67], [50, 57, 62, 66], [52, 59, 62, 67], [57, 62, 64, 69],
        [55, 59, 62, 66], [57, 61, 64, 69], [54, 57, 62, 66], [59, 62, 66, 69],
        [52, 55, 59, 64], [57, 61, 64, 67], [50, 57, 62, 66], [50, 57, 62, 66],
      ],
      melody: [
        74,76,78,74, 81,0,78,76, 74,78,83,81, 78,0,0,0,
        79,78,76,74, 78,76,74,69, 71,74,76,79, 81,0,0,0,
        83,0,81,79, 81,0,78,76, 78,0,76,74, 71,0,74,78,
        76,78,79,76, 81,0,76,73, 74,0,0,0, 0,0,0,0,
      ],
    },
    // 溫情劇情：鋼琴弦樂心事曲（Eb大調 70 BPM）
    story: {
      bpm: 70, feel: 'ballad',
      chords: [
        [51, 58, 63, 67], [50, 58, 62, 65], [48, 55, 60, 63], [46, 55, 58, 63],
        [56, 60, 63, 68], [55, 58, 63, 67], [53, 56, 60, 65], [58, 62, 65, 70],
        [51, 58, 63, 67], [55, 59, 62, 67], [48, 55, 60, 63], [53, 57, 60, 63],
        [56, 60, 63, 68], [58, 63, 65, 70], [51, 58, 63, 67], [51, 58, 62, 67],
      ],
      melody: [
        75,0,74,75, 79,0,77,74, 75,0,72,67, 70,0,0,0,
        68,0,72,75, 74,0,70,67, 68,0,70,72, 74,0,0,0,
        79,0,77,75, 79,0,83,79, 80,0,75,72, 75,0,72,70,
        68,0,72,75, 74,0,75,77, 75,0,0,0, 0,0,0,0,
      ],
    },
    // 危機與霍老闆對峙：小調懸疑張力（C小調 94 BPM）
    tense: {
      bpm: 94, feel: 'tense',
      chords: [
        [48, 55, 60, 63], [56, 60, 63, 68], [53, 56, 60, 65], [55, 59, 62, 68],
        [48, 55, 60, 63], [51, 55, 58, 63], [54, 57, 60, 66], [55, 59, 62, 67],
        [53, 56, 60, 65], [55, 59, 62, 67], [48, 55, 60, 63], [56, 60, 63, 67],
        [50, 56, 60, 65], [55, 59, 62, 68], [48, 55, 60, 63], [48, 55, 60, 63],
      ],
      melody: [
        72,0,75,74, 72,0,68,0, 65,0,68,67, 67,0,0,0,
        72,0,75,79, 77,75,74,72, 78,0,75,72, 74,0,0,0,
        77,0,75,72, 74,0,71,67, 72,0,75,74, 72,0,68,0,
        68,72,74,68, 71,0,74,71, 72,0,0,0, 0,0,0,0,
      ],
    },
    // 年度頒獎禮與紅館：華麗慶典進行曲（Bb大調 104 BPM）
    award: {
      bpm: 104, feel: 'pop',
      chords: [
        [46, 53, 58, 62], [53, 57, 60, 65], [55, 58, 62, 67], [50, 53, 58, 62],
        [51, 55, 58, 63], [46, 53, 58, 62], [48, 55, 60, 63], [53, 57, 60, 65],
        [51, 55, 58, 62], [53, 57, 60, 65], [50, 53, 57, 62], [55, 58, 62, 67],
        [51, 55, 58, 63], [53, 58, 60, 65], [46, 53, 58, 62], [46, 53, 58, 62],
      ],
      melody: [
        70,0,74,77, 81,0,79,77, 79,0,74,70, 74,0,0,0,
        75,0,77,79, 77,0,74,70, 72,0,74,76, 77,0,0,0,
        79,0,81,82, 81,0,77,74, 78,0,79,81, 79,0,74,0,
        75,77,79,75, 81,0,79,77, 74,0,82,0, 82,0,0,0,
      ],
    },
    // 2003 終局紀念冊：感人圓夢大合唱曲（A大調 84 BPM）
    ending: {
      bpm: 84, feel: 'ballad',
      chords: [
        [45, 52, 57, 61], [52, 56, 59, 64], [54, 57, 61, 66], [49, 52, 57, 61],
        [50, 54, 57, 62], [45, 52, 57, 61], [47, 54, 59, 62], [52, 56, 59, 64],
        [50, 54, 57, 61], [52, 56, 59, 64], [49, 53, 56, 61], [54, 57, 61, 66],
        [50, 54, 57, 62], [52, 57, 59, 64], [45, 52, 57, 61], [45, 52, 57, 61],
      ],
      melody: [
        73,0,74,76, 76,0,71,73, 74,0,73,69, 73,0,0,0,
        74,0,76,78, 76,0,73,69, 71,0,73,74, 76,0,0,0,
        78,0,80,81, 80,0,76,71, 77,0,78,80, 78,0,73,0,
        74,76,78,74, 76,0,74,73, 69,0,81,0, 81,0,0,0,
      ],
    },
  };

  function init() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();

      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -16;
      comp.ratio.value = 4;
      comp.connect(ctx.destination);

      master = ctx.createGain();
      master.connect(comp);

      bgmGain = ctx.createGain();
      sfxGain = ctx.createGain();
      bgmGain.connect(master);
      sfxGain.connect(master);

      // 立體溫暖回音效果線
      const dly = ctx.createDelay();
      dly.delayTime.value = 0.23;
      const fb = ctx.createGain();
      fb.gain.value = 0.28;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 2400;
      delaySend = ctx.createGain();
      delaySend.gain.value = 0.24;
      delaySend.connect(dly);
      dly.connect(lp);
      lp.connect(fb);
      fb.connect(dly);
      lp.connect(bgmGain);

      // 雜訊緩衝（用於鼓聲與掌聲）
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

      syncGains();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
  }

  function syncGains() {
    if (!ctx) return;
    const t = ctx.currentTime;
    master.gain.setTargetAtTime(cfg.muted ? 0 : 0.9, t, 0.04);
    bgmGain.gain.setTargetAtTime(cfg.bgm * 0.55, t, 0.08);
    sfxGain.gain.setTargetAtTime(cfg.sfx * 0.85, t, 0.04);
  }

  // ---------- 樂器合成器 ----------
  function playEPiano(midi, when, dur, vel) {
    const osc = ctx.createOscillator();
    const bell = ctx.createOscillator();
    const g = ctx.createGain();
    const bg = ctx.createGain();
    osc.type = 'triangle';
    bell.type = 'sine';
    osc.frequency.setValueAtTime(m2f(midi), when);
    bell.frequency.setValueAtTime(m2f(midi) * 2, when);

    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(vel, when + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0008, when + dur);

    bg.gain.setValueAtTime(vel * 0.28, when);
    bg.gain.exponentialRampToValueAtTime(0.0005, when + Math.min(0.22, dur));

    osc.connect(g);
    bell.connect(bg);
    bg.connect(g);
    g.connect(bgmGain);
    g.connect(delaySend);
    osc.start(when); bell.start(when);
    osc.stop(when + dur + 0.05); bell.stop(when + dur + 0.05);
  }

  function playLead(midi, when, dur, vel, feel) {
    const osc = ctx.createOscillator();
    const flt = ctx.createBiquadFilter();
    const g = ctx.createGain();
    osc.type = (feel === 'tense') ? 'sawtooth' : 'triangle';
    osc.frequency.setValueAtTime(m2f(midi), when);
    flt.type = 'lowpass';
    flt.frequency.setValueAtTime(feel === 'ballad' ? 2200 : 3200, when);

    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(vel, when + 0.02);
    g.gain.setTargetAtTime(vel * 0.65, when + 0.06, 0.12);
    g.gain.exponentialRampToValueAtTime(0.0008, when + dur);

    osc.connect(flt); flt.connect(g);
    g.connect(bgmGain); g.connect(delaySend);
    osc.start(when); osc.stop(when + dur + 0.05);
  }

  function playBass(midi, when, dur, vel) {
    const osc = ctx.createOscillator();
    const flt = ctx.createBiquadFilter();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(m2f(midi - 12), when);
    flt.type = 'lowpass';
    flt.frequency.setValueAtTime(420, when);

    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(vel, when + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, when + dur);

    osc.connect(flt); flt.connect(g); g.connect(bgmGain);
    osc.start(when); osc.stop(when + dur + 0.04);
  }

  function playDrum(kind, when, vel) {
    if (!noiseBuf) return;
    if (kind === 'kick') {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(125, when);
      o.frequency.exponentialRampToValueAtTime(42, when + 0.11);
      g.gain.setValueAtTime(vel, when);
      g.gain.exponentialRampToValueAtTime(0.001, when + 0.16);
      o.connect(g); g.connect(bgmGain);
      o.start(when); o.stop(when + 0.18);
    } else {
      const src = ctx.createBufferSource();
      src.buffer = noiseBuf;
      const flt = ctx.createBiquadFilter();
      flt.type = kind === 'hat' ? 'highpass' : 'bandpass';
      flt.frequency.value = kind === 'hat' ? 6800 : 1800;
      const g = ctx.createGain();
      const d = kind === 'hat' ? 0.045 : 0.13;
      g.gain.setValueAtTime(vel, when);
      g.gain.exponentialRampToValueAtTime(0.001, when + d);
      src.connect(flt); flt.connect(g); g.connect(bgmGain);
      src.start(when); src.stop(when + d + 0.02);
    }
  }

  function scheduleStep(trk, idx, t) {
    const stepDur = (60 / trk.bpm) / 2; // 八分音符步進
    const bar = Math.floor(idx / 8) % trk.chords.length;
    const sub = idx % 8;
    const ch = trk.chords[bar];

    // 和弦伴奏
    if (sub === 0) {
      ch.forEach((n, i) => playEPiano(n, t + i * 0.018, stepDur * (trk.feel === 'ballad' ? 7.2 : 3.8), 0.075));
      playBass(ch[0], t, stepDur * 3.6, 0.15);
    } else if (sub === 3 && trk.feel === 'bossa') {
      ch.slice(1).forEach(n => playEPiano(n, t, stepDur * 2.2, 0.055));
    } else if (sub === 4) {
      if (trk.feel !== 'ballad') ch.slice(1).forEach(n => playEPiano(n, t, stepDur * 2.8, 0.055));
      playBass(ch[0] + 7, t, stepDur * 3.2, 0.12);
    } else if (sub === 6 && trk.feel === 'ballad') {
      playEPiano(ch[2] + 12, t, stepDur * 2.0, 0.045);
    }

    // 鼓組律動
    if (trk.feel === 'pop' || trk.feel === 'upbeat') {
      if (sub === 0 || sub === 4) playDrum('kick', t, 0.16);
      if (sub === 2 || sub === 6) playDrum('snare', t, 0.09);
      playDrum('hat', t, sub % 2 === 0 ? 0.04 : 0.025);
    } else if (trk.feel === 'bossa') {
      if (sub === 0 || sub === 3 || sub === 6) playDrum('kick', t, 0.1);
      playDrum('hat', t, 0.03);
    } else if (trk.feel === 'tense') {
      if (sub === 0 || sub === 3) playDrum('kick', t, 0.13);
      if (sub === 4) playDrum('snare', t, 0.07);
    }

    // 主旋律
    const mel = trk.melody[idx % trk.melody.length];
    if (mel > 0) {
      let hold = 1;
      while (hold < 6 && trk.melody[(idx + hold) % trk.melody.length] === 0) hold++;
      playLead(mel, t, stepDur * hold * 0.94, 0.13, trk.feel);
    }
  }

  function bgm(name) {
    if (name === curTrack) return;
    curTrack = name;
    if (timerId) { clearInterval(timerId); timerId = null; }
    if (!name || !TRACKS[name]) return;
    init();
    if (!ctx) return;

    const trk = TRACKS[name];
    stepIdx = 0;
    nextTime = ctx.currentTime + 0.06;
    const stepDur = (60 / trk.bpm) / 2;

    timerId = setInterval(() => {
      if (!ctx || curTrack !== name) return;
      if (ctx.state === 'suspended') return;
      while (nextTime < ctx.currentTime + 0.14) {
        scheduleStep(trk, stepIdx, nextTime);
        nextTime += stepDur;
        stepIdx = (stepIdx + 1) % (trk.chords.length * 8);
      }
    }, 35);
  }

  // ---------- 16 種介面與事件即時音效 ----------
  function tone(freq, freqEnd, dur, type, vol, delay) {
    if (!ctx) return;
    const t = ctx.currentTime + (delay || 0);
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t);
    if (freqEnd) o.frequency.exponentialRampToValueAtTime(freqEnd, t + dur);
    g.gain.setValueAtTime(vol || 0.18, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(sfxGain);
    o.start(t); o.stop(t + dur + 0.02);
  }

  function play(name) {
    init();
    if (!ctx || cfg.muted) return;
    switch (name) {
      case 'click':   tone(780, 520, 0.045, 'triangle', 0.15); break;
      case 'hover':   tone(620, 660, 0.03, 'sine', 0.06); break;
      case 'type':    tone(920, 760, 0.022, 'sine', 0.035); break;
      case 'page':    tone(520, 880, 0.065, 'triangle', 0.13); break;
      case 'confirm': tone(587, 587, 0.08, 'triangle', 0.16, 0); tone(880, 880, 0.14, 'triangle', 0.18, 0.07); break;
      case 'cancel':  tone(480, 310, 0.12, 'triangle', 0.15); break;
      case 'day':     tone(659, 784, 0.09, 'sine', 0.12); break;
      case 'notice':  tone(740, 988, 0.15, 'triangle', 0.16); break;
      case 'event':   [523, 659, 784, 1046].forEach((f, i) => tone(f, f, 0.18, 'triangle', 0.15, i * 0.06)); break;
      case 'success': [587, 740, 880, 1175].forEach((f, i) => tone(f, f, 0.16, 'triangle', 0.17, i * 0.065)); break;
      case 'levelup': [523, 659, 784, 988, 1046, 1318].forEach((f, i) => tone(f, f, 0.22, 'triangle', 0.18, i * 0.07)); break;
      case 'fail':    tone(330, 247, 0.18, 'sawtooth', 0.12, 0); tone(247, 185, 0.26, 'sawtooth', 0.12, 0.15); break;
      case 'money':   tone(1318, 1318, 0.08, 'sine', 0.18, 0); tone(1760, 1760, 0.22, 'sine', 0.2, 0.075); break;
      case 'camera':
        if (noiseBuf) {
          const src = ctx.createBufferSource(); src.buffer = noiseBuf;
          const g = ctx.createGain(); const t = ctx.currentTime;
          g.gain.setValueAtTime(0.25, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
          src.connect(g); g.connect(sfxGain); src.start(t); src.stop(t + 0.08);
        }
        tone(1800, 3200, 0.25, 'sine', 0.06, 0.05);
        break;
      case 'applause':
        if (noiseBuf) {
          const src = ctx.createBufferSource(); src.buffer = noiseBuf;
          const flt = ctx.createBiquadFilter(); flt.type = 'bandpass'; flt.frequency.value = 1400;
          const g = ctx.createGain(); const t = ctx.currentTime;
          g.gain.setValueAtTime(0.001, t);
          g.gain.linearRampToValueAtTime(0.26, t + 0.18);
          g.gain.exponentialRampToValueAtTime(0.001, t + 1.55);
          src.connect(flt); flt.connect(g); g.connect(sfxGain);
          src.start(t); src.stop(t + 1.6);
        }
        break;
    }
  }

  function setVolume(kind, v) {
    const val = Math.max(0, Math.min(1, Number(v) || 0));
    if (kind === 'bgm') cfg.bgm = val;
    if (kind === 'sfx') cfg.sfx = val;
    saveCfg(); syncGains();
  }
  function getVolume(kind) { return kind === 'bgm' ? cfg.bgm : cfg.sfx; }
  function mute(b) { cfg.muted = !!b; saveCfg(); syncGains(); }
  function isMuted() { return !!cfg.muted; }

  return { init, bgm, play, setVolume, getVolume, mute, isMuted };
})();
