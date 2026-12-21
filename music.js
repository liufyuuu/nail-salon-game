// 背景音樂：用 Web Audio 即時合成（原創旋律，無外部音檔），五種電台風格
const STATIONS = [
  { id: 'chill', n: 'Lo-fi 咖啡廳', ic: '☕' },
  { id: 'jazz', n: '爵士 Bossa', ic: '🎷' },
  { id: 'pop', n: '甜甜日韓流行', ic: '🍬' },
  { id: 'edm', n: '電音舞曲', ic: '🪩' },
  { id: 'rock', n: '搖滾龐克', ic: '🎸' }
];
// 客人說的音樂喜好 → 對應電台
const MUSIC_MAP = {
  '搖滾跟龐克': 'rock', '最近很愛聽饒舌': 'edm', '韓團！': 'pop', '甜甜的日系歌': 'pop',
  '聽 Podcast 比較多': 'chill', '輕音樂': 'chill', '古典樂': 'jazz', '爵士': 'jazz',
  '雷鬼、很夏天的那種': 'jazz', 'Bossa nova': 'jazz', '獨立樂團': 'chill', '民謠': 'chill',
  '電音': 'edm', 'K-pop 女團': 'edm', '動漫歌': 'pop', '短影音神曲': 'pop'
};
const BGM = (() => {
  let ctx = null, master = null, tone = null, delay = null, shaper = null, timer = null, on = false;
  let next = 0, step = 0, tier = 0, noiseBuf = null, style = 'chill', vinG = null;
  const f = m => 440 * Math.pow(2, (m - 69) / 12);
  const ST = {
    chill: { bpm: 78, swing: .18, ch: [[53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60], [48, 52, 55, 59]], bass: [41, 40, 38, 36], sc: [60, 62, 64, 67, 69, 72, 74, 76], vin: .5 },
    jazz: { bpm: 100, swing: .33, ch: [[50, 53, 57, 60, 64], [43, 53, 57, 59, 64], [48, 52, 55, 59, 62], [45, 52, 55, 58, 61]], bass: [38, 43, 36, 45], sc: [62, 64, 65, 67, 69, 71, 72, 74], vin: .35 },
    pop: { bpm: 112, swing: 0, ch: [[60, 64, 67, 72], [55, 59, 62, 67], [57, 60, 64, 69], [53, 57, 60, 65]], bass: [36, 43, 45, 41], sc: [72, 74, 76, 79, 81, 84], vin: 0 },
    edm: { bpm: 124, swing: 0, ch: [[57, 60, 64, 69], [53, 57, 60, 65], [48, 52, 55, 60], [55, 59, 62, 67]], bass: [45, 41, 36, 43], sc: [69, 72, 74, 76, 79, 81], vin: 0 },
    rock: { bpm: 140, swing: 0, ch: [[40, 47, 52], [43, 50, 55], [45, 52, 57], [38, 45, 50]], bass: [28, 31, 33, 26], sc: [64, 67, 69, 71, 74, 76], vin: 0 }
  };
  const S16 = () => 60 / ST[style].bpm / 4;

  function init() {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0;
    tone = ctx.createBiquadFilter(); tone.type = 'lowpass'; tone.frequency.value = 5200;
    delay = ctx.createDelay(); delay.delayTime.value = .4;
    const fb = ctx.createGain(); fb.gain.value = .28; const wet = ctx.createGain(); wet.gain.value = .22;
    delay.connect(fb); fb.connect(delay); delay.connect(wet); wet.connect(tone);
    shaper = ctx.createWaveShaper(); const cv = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) { const x = i / 512 - 1; cv[i] = Math.tanh(x * 4); } shaper.curve = cv;
    const sg = ctx.createGain(); sg.gain.value = .22; shaper.connect(sg); sg.connect(tone);
    tone.connect(master); master.connect(ctx.destination);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * .3, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const vin = ctx.createBufferSource(); const vb = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), vd = vb.getChannelData(0);
    for (let i = 0; i < vd.length; i++) vd[i] = Math.random() < .0009 ? (Math.random() - .5) * .8 : (Math.random() - .5) * .012;
    vin.buffer = vb; vin.loop = true; vinG = ctx.createGain(); vinG.gain.value = .5; vin.connect(vinG); vinG.connect(tone); vin.start();
  }
  function note(m, t, dur, vol, type, opt) {
    opt = opt || {};
    const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), lp = ctx.createBiquadFilter();
    o.type = type || 'triangle'; o2.type = 'sine'; o.frequency.value = f(m); o2.frequency.value = f(m) * 2.002;
    lp.type = 'lowpass'; lp.frequency.value = opt.cut || 1800;
    if (opt.sweep) { lp.frequency.setValueAtTime(opt.sweep, t); lp.frequency.exponentialRampToValueAtTime(400, t + dur); }
    const g2 = ctx.createGain(); g2.gain.value = opt.oct === 0 ? 0 : .25;
    o.connect(g); o2.connect(g2); g2.connect(g); g.connect(lp);
    lp.connect(opt.dist ? shaper : tone); if (opt.echo) lp.connect(delay);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + (opt.att || .02)); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
    o.start(t); o2.start(t); o.stop(t + dur + .05); o2.stop(t + dur + .05);
  }
  function kick(t, v) {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(42, t + .18);
    g.gain.setValueAtTime(v || .55, t); g.gain.exponentialRampToValueAtTime(.001, t + .3); o.connect(g); g.connect(tone); o.start(t); o.stop(t + .32);
  }
  function noise(t, type, fq, v, len) {
    const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noiseBuf;
    fl.type = type; fl.frequency.value = fq; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + len);
    s.connect(fl); fl.connect(g); g.connect(tone); s.start(t); s.stop(t + len + .02);
  }
  const hat = (t, v) => noise(t, 'highpass', 7000, v, .05);
  const snare = (t, v) => noise(t, 'bandpass', 1800, v || .16, .16);
  const clap = t => { [0, .012, .024].forEach(d => noise(t + d, 'bandpass', 1300, .12, .1)); };

  function play(s, bar, t, sw) {
    const P = ST[style], c = P.ch[bar], u = S16();
    if (style === 'chill') {
      if (s === 0 || s === 8) c.forEach((m, i) => note(m + (s === 8 && i === 3 ? 2 : 0), t + i * .012, u * 7, .07));
      if (s === 0) note(P.bass[bar], t, u * 6, .2, 'sine'); if (s === 10) note(P.bass[bar] + 7, t, u * 3, .12, 'sine');
      if (s === 0 || s === 7) kick(t); if (s === 4 || s === 12) snare(t);
      if (s % 2 === 0) hat(t + sw, s % 4 ? .025 : .045);
      if (tier >= 1 && [2, 6, 11, 14].includes(s) && Math.random() < (tier >= 2 ? .55 : .35)) note(P.sc[Math.floor(Math.random() * P.sc.length)] + 12, t + sw, u * 3, .045, 'sine', { echo: tier >= 2 });
    } else if (style === 'jazz') {
      if (s === 0 || s === 6 || s === 10) c.slice(1).forEach((m, i) => note(m, t + sw + i * .015, u * (s === 0 ? 5 : 3), .055, 'sine', { cut: 2400 }));
      if (s % 4 === 0) { const walk = [0, 4, 7, 9][s / 4]; note(P.bass[bar] + walk, t, u * 3.5, .2, 'sine', { oct: 0 }); }
      if (s % 2 === 0) noise(t + sw, 'highpass', 5000, s % 4 === 2 ? .03 : .018, .12);
      if (s === 0) kick(t, .25);
      if (tier >= 1 && s % 2 === 1 && Math.random() < (tier >= 2 ? .45 : .3)) note(P.sc[Math.floor(Math.random() * P.sc.length)] + 12, t + sw, u * 2, .04, 'sine', { echo: tier >= 2 });
    } else if (style === 'pop') {
      if (s % 4 === 0) c.forEach((m, i) => note(m, t + i * .008, u * 3, .05, 'triangle', { cut: 3200 }));
      if (s % 4 === 0 || s === 6 || s === 14) note(P.bass[bar], t, u * 2, .18, 'triangle', { oct: 0, cut: 900 });
      if (s % 4 === 0) kick(t, .45); if (s === 4 || s === 12) clap(t);
      if (s % 2 === 0) hat(t, .03);
      if ([0, 3, 6, 8, 10, 13].includes(s) && Math.random() < (tier >= 1 ? .7 : .45)) note(P.sc[Math.floor(Math.random() * P.sc.length)], t, u * 2, .045, 'square', { cut: 2600, oct: 0, echo: tier >= 2 });
    } else if (style === 'edm') {
      if (s % 4 === 2) c.forEach((m, i) => note(m, t, u * 1.6, .05, 'sawtooth', { sweep: 4200, oct: 0 }));
      if (s % 4 === 2) note(P.bass[bar], t, u * 1.8, .2, 'sawtooth', { cut: 600, oct: 0 });
      if (s % 4 === 0) kick(t, .6); if (s === 4 || s === 12) clap(t);
      if (s % 4 === 2) hat(t, .05); else if (s % 2 === 1) hat(t, .015);
      if (tier >= 1 && s % 2 === 0 && Math.random() < .35) note(P.sc[Math.floor(Math.random() * P.sc.length)], t, u, .035, 'square', { cut: 3000, oct: 0, echo: true });
    } else if (style === 'rock') {
      if (s % 2 === 0) c.forEach(m => note(m, t, u * 1.9, .09, 'sawtooth', { dist: 1, cut: 2600, oct: 0, att: .005 }));
      if (s % 2 === 0) note(P.bass[bar], t, u * 1.9, .2, 'sawtooth', { cut: 500, oct: 0 });
      if (s === 0 || s === 6 || s === 8 || s === 10) kick(t, .6); if (s === 4 || s === 12) snare(t, .26);
      hat(t, s % 2 ? .02 : .04);
    }
  }
  function schedule() {
    while (next < ctx.currentTime + .25) {
      const bar = Math.floor(step / 16) % 4, s = step % 16, u = S16(), sw = (s % 2) ? u * ST[style].swing : 0;
      play(s, bar, next, sw);
      next += u; step++;
    }
  }
  function applyTone() {
    if (!ctx) return;
    tone.frequency.setTargetAtTime(tier === 0 ? 2600 : tier === 1 ? 5200 : 9000, ctx.currentTime, .3);
    delay.delayTime.setValueAtTime(S16() * 3, ctx.currentTime);
    vinG.gain.setTargetAtTime(ST[style].vin, ctx.currentTime, .3);
  }
  return {
    get on() { return on },
    get style() { return style },
    start(t, st) {
      if (!ctx) init(); if (ctx.state === 'suspended') ctx.resume();
      tier = t || 0; if (st && ST[st]) style = st; applyTone();
      on = true; next = ctx.currentTime + .1; step = 0;
      master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setTargetAtTime(tier === 0 ? .3 : .4, ctx.currentTime, .6);
      clearInterval(timer); timer = setInterval(schedule, 90);
    },
    stop() { on = false; if (!ctx) return; master.gain.setTargetAtTime(0, ctx.currentTime, .3); clearInterval(timer); },
    setStyle(st) { if (!ST[st]) return; style = st; step = 0; applyTone(); },
    setTier(t) { tier = t || 0; applyTone(); }
  };
})();
