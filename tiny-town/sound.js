// Original score + sound effects, synthesised live. No samples, nothing to license.
const Sound = (() => {
  let ac, out, mus, fx, rev, muted = false, timer = 0, cur = "", step = 0, next = 0, file = null, noiseB;
  const f = n => 440 * 2 ** ((n - 69) / 12);
  function init() {
    if (ac) { if (ac.state !== "running") ac.resume(); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    ac = new A(); out = ac.createDynamicsCompressor(); out.threshold.value = -16; out.ratio.value = 5; const m = ac.createGain(); out.connect(m); m.connect(ac.destination); Sound.master = m; m.gain.value = muted ? 0 : .9;
    mus = ac.createGain(); mus.gain.value = .5; fx = ac.createGain(); fx.gain.value = .8; mus.connect(out); fx.connect(out);
    noiseB = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noiseB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const len = ac.sampleRate * 2.4, ir = ac.createBuffer(2, len, ac.sampleRate); for (let c = 0; c < 2; c++) { const x = ir.getChannelData(c); for (let i = 0; i < len; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3; }
    rev = ac.createConvolver(); rev.buffer = ir; const rg = ac.createGain(); rg.gain.value = .34; rev.connect(rg); rg.connect(out);
    ac.resume(); if (cur) { const c = cur; cur = ""; music(c); }
  }
  // tone: {t type, f from, to, a attack, d decay, g gain, w when, lp lowpass, wet, det}
  function tone(o) {
    if (!ac) return; const w = (o.w || 0) + ac.currentTime, os = ac.createOscillator(), g = ac.createGain(); os.type = o.t || "sine"; os.frequency.setValueAtTime(Math.max(20, o.f), w); if (o.to) os.frequency.exponentialRampToValueAtTime(Math.max(20, o.to), w + (o.a || .005) + o.d); if (o.det) os.detune.value = o.det;
    g.gain.setValueAtTime(.0001, w); g.gain.linearRampToValueAtTime(o.g, w + (o.a || .005)); g.gain.exponentialRampToValueAtTime(.0001, w + (o.a || .005) + o.d);
    let n = os; if (o.lp) { const l = ac.createBiquadFilter(); l.frequency.value = o.lp; l.Q.value = o.q || .7; n.connect(l); n = l; } n.connect(g); g.connect(o.bus || fx); if (o.wet) { const s = ac.createGain(); s.gain.value = o.wet; g.connect(s); s.connect(rev); } os.start(w); os.stop(w + (o.a || .005) + o.d + .05);
  }
  function noise(o) {
    if (!ac) return; const w = (o.w || 0) + ac.currentTime, s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noiseB; s.loop = true; b.type = o.t || "bandpass"; b.Q.value = o.q || 1; b.frequency.setValueAtTime(o.f, w); if (o.to) b.frequency.exponentialRampToValueAtTime(o.to, w + (o.a || .005) + o.d);
    g.gain.setValueAtTime(.0001, w); g.gain.linearRampToValueAtTime(o.g, w + (o.a || .005)); g.gain.exponentialRampToValueAtTime(.0001, w + (o.a || .005) + o.d); s.connect(b); b.connect(g); g.connect(o.bus || fx); if (o.wet) { const q = ac.createGain(); q.gain.value = o.wet; g.connect(q); q.connect(rev); } s.start(w, Math.random()); s.stop(w + (o.a || .005) + o.d + .05);
  }
  const bell = (n, g, d = 1.8, w = 0, bus) => { tone({ f: f(n), d, g, w, wet: .5, bus }); tone({ f: f(n) * 2.76, d: d * .5, g: g * .35, w, bus }); tone({ f: f(n) * 5.4, d: d * .22, g: g * .18, w, bus }); };
  const box = (n, g, w = 0) => { tone({ t: "triangle", f: f(n), d: .9, g, w, wet: .6, bus: mus }); tone({ f: f(n) * 4, d: .25, g: g * .3, w, bus: mus }); };
  const S = {
    heart: v => { tone({ f: 62, to: 38, d: .16, g: .7 * v }); tone({ f: 55, to: 34, d: .2, g: .5 * v, w: .17 }); },
    bell: v => bell(57, .22 * v, 1.6), midnight: v => { for (let i = 0; i < 4; i++) bell(45, .4 * v, 2.6, i * .62); },
    roar: v => { tone({ t: "sawtooth", f: 95, to: 42, a: .12, d: 1.3, g: .5 * v, lp: 620, q: 3, wet: .5 }); tone({ t: "square", f: 63, to: 31, a: .1, d: 1.4, g: .3 * v, lp: 380 }); noise({ f: 500, to: 160, a: .1, d: 1.2, g: .5 * v, q: .8, wet: .4 }); },
    growl: v => { for (let i = 0; i < 9; i++) tone({ t: "sawtooth", f: 58 + Math.random() * 14, d: .07, g: .3 * v, w: i * .055, lp: 460, q: 4 }); }, snap: v => { noise({ f: 2600, to: 500, d: .1, g: .8 * v }); tone({ t: "square", f: 190, to: 50, d: .14, g: .45 * v, lp: 900 }); },
    slam: v => { tone({ f: 110, to: 28, d: .5, g: .95 * v }); noise({ t: "lowpass", f: 900, to: 90, d: .55, g: .8 * v, wet: .3 }); }, boom: v => { tone({ f: 80, to: 24, d: 1.6, g: .9 * v, wet: .5 }); noise({ t: "lowpass", f: 400, to: 60, d: 1.4, g: .5 * v }); },
    whoosh: v => noise({ f: 500, to: 1900, a: .04, d: .16, g: .4 * v, q: 1.4 }), jump: v => tone({ t: "triangle", f: 260, to: 560, d: .16, g: .28 * v }), step: v => noise({ t: "lowpass", f: 420, to: 160, d: .06, g: .5 * v }),
    pip: v => { const n = 76 + [0, 3, 5, 7, 10, 12][(Sound.k = (Sound.k || 0) + 1) % 6]; tone({ f: f(n), d: .22, g: .2 * v, wet: .4 }); }, ding: v => { tone({ f: f(79), d: .3, g: .28 * v, wet: .3 }); tone({ f: f(86), d: .4, g: .2 * v, w: .06, wet: .3 }); },
    hit: v => { noise({ f: 1200, to: 200, d: .2, g: .8 * v }); tone({ t: "square", f: 140, to: 45, d: .24, g: .4 * v, lp: 700 }); }, crack: v => { for (let i = 0; i < 5; i++) noise({ f: 1800 + Math.random() * 2600, d: .035, g: .7 * v, w: i * .03 * (1 + Math.random()), q: 2.5 }); tone({ f: 170, to: 60, d: .12, g: .4 * v }); },
    clay: v => { noise({ f: 340, to: 180, a: .03, d: .22, g: .6 * v, q: 2 }); }, scrape: v => noise({ f: 700, to: 420, a: .1, d: .4, g: .3 * v, q: 3 }), rumble: v => { noise({ t: "lowpass", f: 150, to: 60, a: .15, d: .9, g: .9 * v }); tone({ f: 46, to: 32, a: .1, d: .8, g: .5 * v }); },
    win: v => [60, 64, 67, 72, 76, 79].forEach((n, i) => { bell(n, .15 * v, 1.6, i * .085); }), lose: v => [55, 54, 51, 46].forEach((n, i) => tone({ t: "triangle", f: f(n), d: .8, g: .26 * v, w: i * .2, wet: .6 })), wrong: v => { tone({ t: "square", f: 155, d: .2, g: .22 * v, lp: 800 }); tone({ t: "square", f: 116, d: .4, g: .25 * v, w: .16, lp: 700 }); },
    sting: v => [60, 61, 66, 67].forEach(n => tone({ t: "sawtooth", f: f(n), a: .01, d: .8, g: .13 * v, lp: 2600, wet: .6 })), scream: v => { [70, 71, 76, 77, 83].forEach(n => tone({ t: "sawtooth", f: f(n), to: f(n) * 1.07, a: .01, d: .75, g: .14 * v, lp: 4200, wet: .5 })); S.boom(v * .8); },
    tag: v => { tone({ f: 900, to: 180, d: .22, g: .4 * v }); noise({ f: 1600, d: .06, g: .4 * v }); }, shadow: v => { tone({ t: "sine", f: 200, to: 42, a: .05, d: 1.2, g: .5 * v, wet: .7 }); }, hush: v => noise({ f: 1400, to: 280, a: .25, d: .9, g: .3 * v, q: .7, wet: .5 }), ghost: v => { [69, 72.3].forEach(n => tone({ f: f(n), to: f(n) * .94, a: .5, d: 1.6, g: .12 * v, wet: 1 })); noise({ f: 1900, to: 900, a: .5, d: 1.4, g: .12 * v, q: 6, wet: .6 }); },
    dust: v => { noise({ t: "highpass", f: 2400, to: 5200, a: .04, d: .6, g: .2 * v }); bell(84 + Math.random() * 8 | 0, .07 * v, .9); }, bark: v => [0, .17].forEach(w => { tone({ t: "sawtooth", f: 520, to: 260, d: .08, g: .35 * v, w, lp: 1800 }); noise({ f: 1100, d: .05, g: .3 * v, w }); }), baa: v => { for (let i = 0; i < 7; i++) tone({ t: "sawtooth", f: 330 + (i % 2) * 28, d: .08, g: .2 * v, w: i * .07, lp: 1500, q: 3 }); },
    laugh: v => { for (let i = 0; i < 4; i++) for (const p of [0, 4, 9]) tone({ t: "sawtooth", f: f(57 + p) * (1 - i * .03), d: .08, g: .09 * v, w: i * .13, lp: 1300, q: 3, wet: .3 }); }, voices: v => { for (const p of [0, 5, 7, 11]) tone({ t: "sawtooth", f: f(52 + p), to: f(50 + p), a: .08, d: .55, g: .1 * v, lp: 1100, q: 4, wet: .5 }); }, cry: v => [0, .24].forEach(w => tone({ t: "triangle", f: 640, to: 480, a: .04, d: .2, g: .18 * v, w, wet: .4 })),
    buzz: v => tone({ t: "sawtooth", f: 210 + Math.random() * 40, d: .12, g: .1 * v, lp: 1400 }), tick: v => tone({ t: "square", f: 1200, d: .03, g: .14 * v }), pop: v => tone({ f: 420, to: 760, d: .08, g: .3 * v }), radio: v => { noise({ f: 1700, a: .05, d: 1.4, g: .16 * v, q: 3 }); tone({ f: 980, d: .1, g: .12 * v }); tone({ f: 1320, d: .1, g: .12 * v, w: .13 }); }, thump: v => { S.heart(v); tone({ t: "square", f: 98, to: 60, d: .2, g: .3 * v, lp: 500 }); }, door: v => { noise({ f: 900, to: 300, a: .1, d: .4, g: .4 * v }); }, melt: v => { tone({ t: "sawtooth", f: 330, to: 50, a: .1, d: 1.7, g: .26 * v, lp: 900, wet: .5 }); noise({ t: "lowpass", f: 600, to: 120, a: .2, d: 1.4, g: .5 * v }); }
  };
  // step sequencer: bpm, root, scale-degree melody (. = rest), bass, drums
  const M = {
    menu: { b: 72, m: "0..3..7...2..3..", l: "0.......5.......", r: 57, sc: [0, 2, 3, 5, 7, 8, 11, 12, 14, 15], d: "" , pad: 1 },
    hunt: { b: 148, m: "0.02.03.0.05.32.", l: "0.0.0.0.5.5.4.4.", r: 45, sc: [0, 1, 3, 5, 6, 8, 10, 12], d: "x..xx.x.x..xx.xx", pad: 1, hat: 1 },
    cave: { b: 60, m: "7.....4.....6...", l: "0...............", r: 50, sc: [0, 2, 3, 5, 7, 8, 10, 12], d: "", pad: 1 },
    home: { b: 92, m: "0.2.4.7.5.4.2.4.", l: "0...4...5...4...", r: 60, sc: [0, 2, 4, 5, 7, 9, 11, 12], d: "x.......x.......", pad: 1 },
    chase: { b: 158, m: "0..0.3.0..5.4.3.", l: "0.00.00.3.33.22.", r: 43, sc: [0, 2, 3, 5, 6, 8, 10, 12], d: "x.x.x.x.x.x.xxx.", pad: 1, hat: 1 },
    toy: { b: 104, m: "0.4.7.4.1.5.8.5.", l: "0...4...1...4...", r: 60, sc: [0, 2, 4, 6, 7, 9, 10, 12, 13], d: "x...x...x...x...", pad: 0, oom: 1 },
    bus: { b: 66, m: "4...3...0...1...", l: "0.......0.......", r: 52, sc: [0, 1, 3, 5, 7, 8, 10, 12], d: "", pad: 1 },
    feast: { b: 96, m: "0...3.2.0...6.5.", l: "0...0...0...0...", r: 50, sc: [0, 1, 4, 5, 7, 8, 10, 12], d: "x..x..x.x..x..x.", pad: 1 }
  };
  function tick() {
    const s = M[cur]; if (!s || !ac) return; if (next < ac.currentTime - .5) next = ac.currentTime + .05;
    while (next < ac.currentTime + .2) {
      const w = next - ac.currentTime, i = step % 16, bar = step >> 4, sh = [0, 0, 5, 3][bar % 4]; const mc = s.m[i], lc = s.l[i], d15 = 60 / s.b / 4;
      if (mc && mc !== "." && !(bar % 4 === 3 && i > 10)) box(s.r + 24 + s.sc[+mc] - (s.r > 55 ? 12 : 0) + (bar % 8 > 3 ? 0 : 0), s.hat ? .07 : .11, w);
      if (lc && lc !== ".") tone({ t: s.hat ? "sawtooth" : "triangle", f: f(s.r - (s.r > 55 ? 24 : 12) + s.sc[+lc] + (s.hat ? 0 : sh)), d: d15 * (s.hat ? 1.6 : 6), g: s.hat ? .2 : .26, w, lp: s.hat ? 420 : 600, q: 3, bus: mus });
      if (s.d[i] === "x") { tone({ f: 120, to: 40, d: .14, g: .5, w, bus: mus }); } if (s.hat && i % 4 === 2) noise({ t: "highpass", f: 7000, d: .04, g: .09, w, bus: mus }); if (s.oom && i % 4 === 2) [4, 7].forEach(p => tone({ t: "triangle", f: f(s.r - 12 + p), d: .12, g: .1, w, bus: mus }));
      if (s.pad && i === 0) [0, 2, 4].forEach((p, k) => { for (const dt of [-7, 7]) tone({ t: "sawtooth", f: f(s.r - (s.r > 55 ? 12 : 0) + s.sc[p] + sh * (k !== 2 ? 1 : 0)), a: d15 * 5, d: d15 * 13, g: .028, w, lp: 520 + 160 * Math.sin(bar), det: dt, wet: .5, bus: mus }); });
      step++; next += d15;
    }
  }
  function music(n, url) { if (file) { file.pause(); file = null; } if (url) { cur = ""; file = new Audio(url); file.loop = true; file.volume = muted ? 0 : .55; file.play().catch(() => {}); return; } if (n === cur) return; cur = n; step = 0; if (ac) next = ac.currentTime + .08; clearInterval(timer); if (n) timer = setInterval(tick, 60); }
  return { init, music, sfx: (n, v = 1) => { if (ac && ac.state === "running" && S[n]) S[n](v); }, mute(m) { muted = m; if (Sound.master) Sound.master.gain.value = m ? 0 : .9; if (file) file.volume = m ? 0 : .55; }, hold(h) { if (ac) h ? ac.suspend() : ac.resume(); } };
})();
