(() => {
"use strict";
// Menu, HUD and touch. The 3D games themselves are Rust + Bevy (game_bg.wasm).
const C = window.CREATOR, $ = i => document.getElementById(i), W = window;
let api = null, cur = null, ready = false, want = null, seed = (Date.now() ^ (Math.random() * 1e9)) >>> 0, hudT = {}, first = true;
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem("ttad:" + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem("ttad:" + k, JSON.stringify(v)); } catch {} } };
const save = store.get("save", {}); const S = id => save[id] ??= { plays: 0, best: 0, ends: [] };
// ending id -> [title, line, win?]
const ENDS = {
  pick: { sunrise: ["Sunrise", "You outran a whole night. Nobody has ever done that.", 1], self: ["It picked itself", "The one thing it could never catch was its own tail.", 1], caught: ["Caught", "It could have done that at any time. It just liked the run.", 0], nopick: ["Too slow", "Ten seconds is longer than it feels. Pick something. Anything alive.", 0], flinch: ["You flinched", "One inch from its teeth. So close to the cleverest win in town.", 0] },
  still: { perfect: ["Perfect copy", "Not one crack. The town will never come looking for you.", 1], village: ["The warm village", "It was never a monster. It was a hiding place.", 1], cracked: ["Cracked", "Breathe when it turns away. Freeze when its eyes glow.", 0] },
  tag: { pact: ["Promise kept", "Three midnights, and you never once tagged Odo.", 1], odo: ["Odo's midnight", "He had it. He didn't tell you. The ground knew.", 1], broke: ["Promise broken", "You lived. You tagged your best friend to do it.", 1], betrayed: ["Betrayed", "He hugged you at one minute to midnight.", 0], taken: ["Midnight took you", "All they found was a bobble hat.", 0] },
  normal: { wink: ["The wink", "A perfect shift. And across the square, somebody winked back.", 1], normal: ["Still normal", "You kept walking. It went to look at someone else.", 1], helped: ["You helped", "Kindness is how it finds you.", 0], noticed: ["Noticed", "Three slips. Real people are so easy to spot.", 0] },
  seat: { driver: ["The driver", "Everyone counted the kids. Nobody counted him.", 1], rider: ["Caught staring", "You followed his eyes all the way to the right seat.", 1], mirror: ["In the mirror", "He was never staring at the seats. Look higher.", 0], missed: ["Wrong stop", "The real one waved as the doors closed.", 0] },
  heart: { lied: ["The long way round", "A whole town is still marching to the wrong road.", 1], silent: ["Said nothing", "He heard your heart. He never heard the way home.", 1], told: ["You told him", "He asked so nicely. The gate was open by morning.", 0], heard: ["They heard it", "Match them fast, and your heart slows down.", 0], grabbed: ["Grabbed", "So many hands. All of them wearing gloves of someone else.", 0] }
};
const HEART = '<svg viewBox="0 0 24 24"><path d="M12 21C3 14 2 9 4.5 6 7 3 10.5 4 12 7c1.5-3 5-4 7.5-1C22 9 21 14 12 21z" fill="#ff5c7a" stroke="#fff" stroke-width="1.6"/></svg>';
$("ttl").textContent = C.arcade; $("tl").textContent = C.tagline; $("note").textContent = C.note; $("chan").href = C.channel;
function menu() {
  $("grid").innerHTML = C.games.map(g => `<button class="card" id="g-${g.id}" style="--k:${g.color}"><img src="posters/${g.id}.jpg" alt=""><div class="pips">${Object.values(ENDS[g.id]).map((_, i) => `<i class="${S(g.id).ends.length > i ? "y" : ""}"></i>`).join("")}</div><div><h2></h2><p></p></div></button>`).join("");
  C.games.forEach(g => { const b = $("g-" + g.id); b.querySelector("h2").textContent = g.title; b.querySelector("p").textContent = g.tag; b.onclick = () => { Sound.init(); play(g.id); }; });
}
let muted = store.get("mute", false); const drawMute = () => $("mute").innerHTML = `<svg width="24" height="24" viewBox="0 0 24 24" fill="#fff"><path d="M3 9v6h4l6 5V4L7 9z"/>${muted ? '<path d="m16 9 5 6m0-6-5 6" stroke="#fff" stroke-width="2.4"/>' : '<path d="M16 8c2 2 2 6 0 8m2.500-10.5c4 4 4 9 0 13" stroke="#fff" fill="none" stroke-width="2.2"/>'}</svg>`;
$("mute").onclick = () => { muted = !muted; Sound.init(); Sound.mute(muted); store.set("mute", muted); drawMute(); }; Sound.mute(muted); drawMute(); menu();

function resetHud() { for (const i of ["say", "big", "count", "clock", "hearts", "tags", "btns", "ask"]) $(i).innerHTML = ""; $("bar").style.opacity = 0; $("prog").classList.add("hide"); $("ring").classList.add("hide"); $("timer").classList.add("hide"); $("dot").style.opacity = 0; $("arrow").style.opacity = 0; $("ice").style.opacity = 0; $("hint").classList.remove("on"); $("flash").style.opacity = 0; heartsN = ""; tagEls = {}; }
function play(id) {
  if (!ready) { want = id; $("load").firstChild.textContent = "Almost there… "; return; }
  cur = C.games.find(g => g.id === id); $("app").style.setProperty("--c", cur.color); $("menu").classList.add("hide"); $("end").classList.add("hide"); $("hud").classList.remove("hide"); resetHud(); W.location.hash = id;
  seed = (seed * 1664525 + 1013904223) >>> 0; api.start(id, S(id).plays, seed); if (cur.music) Sound.music("", cur.music);
}
function home() { cur = null; $("hud").classList.add("hide"); $("end").classList.add("hide"); $("menu").classList.remove("hide"); $("app").style.removeProperty("--c"); menu(); if (ready) api.start("menu", 0, 1); Sound.music("menu"); history.replaceState(null, "", "#"); }
$("quit").onclick = home; $("home").onclick = home; $("again").onclick = () => play(cur.id); $("nextg").onclick = () => play(C.games[(C.games.indexOf(cur) + 1) % C.games.length].id);
function finish(e, v) {
  if (!cur) return; $("flash").style.transition = "opacity .5s"; $("flash").style.opacity = 0; const id = cur.id, d = ENDS[id][e] || ["The end", "", 0], win = v > 0, sc = Math.max(0, Math.round((Math.abs(v) - 1) * 10)), s = S(id), isNew = !s.ends.includes(e), rec = sc > s.best; s.plays++; if (isNew) s.ends.push(e); if (rec) s.best = sc; store.set("save", save);
  if (!win) Sound.sfx("lose"); Sound.music(cur.music ? "" : "menu"); $("et").textContent = d[0]; $("ep").textContent = d[1];
  $("stats").innerHTML = `<div><b>${sc}</b>score</div><div><b>${s.best}</b>${rec && s.plays > 1 ? "new best" : "best"}</div><div><b>${s.ends.length}/${Object.keys(ENDS[id]).length}</b>endings found</div>`;
  $("ends").innerHTML = Object.entries(ENDS[id]).map(([k, x]) => { const y = s.ends.includes(k); return `<span class="${y ? "y" : ""} ${k === e ? "n" : ""}">${y ? x[0] : "???"}</span>`; }).join("");
  $("watch").href = "https://www.youtube.com/shorts/" + cur.short; $("again").textContent = win ? "Play again" : "Try again"; $("dare").textContent = "Copy a dare"; $("hud").classList.add("hide"); $("end").classList.remove("hide");
  $("dare").onclick = async () => { const t = `I got "${d[0]}" in ${cur.title} with ${sc} points. Bet you can't find all ${Object.keys(ENDS[id]).length} endings. ${location.href.split("#")[0]}#${id}`; try { await navigator.clipboard.writeText(t); $("dare").textContent = "Copied"; } catch { $("ep").textContent = t; } };
}
let heartsN = "", tagEls = {}; const R = 2 * Math.PI * 56;
const anim = (el, cl) => { el.classList.remove(cl); void el.offsetWidth; el.classList.add(cl); };
const H = {
  ready() { ready = true; clearTimeout(watch); $("load").classList.add("hide"); const h = want || C.games.find(g => "#" + g.id === location.hash)?.id || window.FIRST; want = null; if (h) play(h); },
  // captions pop a few words at a time, in step with the scene
  say(a, v) { const e = $("say"), w = a.split(" "), g = []; clearTimeout(hudT.say); let c = []; for (const x of w) { c.push(x); if (c.length >= 4 || /[.!?:]"?$/.test(x) || c.join(" ").length > 17) { g.push(c.join(" ")); c = []; } } if (c.length) g.push(c.join(" ")); const total = g.join("").length, ms = Math.max(v * 1000, total * 48); let i = 0; const next = () => { e.innerHTML = ""; if (i >= g.length) return; const s = document.createElement("span"); s.textContent = g[i]; e.append(s); hudT.say = setTimeout(next, Math.max(430, ms * g[i].length / total)); i++; }; next(); },
  big(a) { $("big").textContent = a; $("big").style.fontSize = a.length > 11 ? "clamp(32px,5.6vh,50px)" : ""; anim($("big"), "go"); }, count(a) { $("count").textContent = a; if (a) anim($("count"), "go"); },
  hint(a, v) { $("hint").textContent = a; $("hint").classList.add("on"); clearTimeout(hudT.h); hudT.h = setTimeout(() => $("hint").classList.remove("on"), v * 1000); },
  clock(a) { $("clock").textContent = a; },
  bar(a, v) { const b = $("bar"); if (v < 0) { b.style.opacity = 0; $("clock").textContent = ""; $("hearts").innerHTML = ""; heartsN = ""; return; } b.style.opacity = 1; const l = b.firstChild; if (l.textContent !== a) l.textContent = a; b.querySelector("u").style.transform = `scaleX(${Math.min(1, v)})`; b.classList.toggle("low", (a === "Heartbeat" || a === "Last stop") ? v > .7 : a !== "Shift" && v < .32); },
  hearts(a, v) { if (heartsN === a) return; heartsN = a; $("hearts").innerHTML = Array.from({ length: v }, (_, i) => HEART.replace("<svg", `<svg class="${i < +a ? "" : "off"}"`)).join(""); },
  prog(a, v) { $("prog").classList.toggle("hide", !a); $("prog").firstChild.style.width = v * 100 + "%"; },
  tags(a) { const l = JSON.parse(a), seen = {}; const w = $("app").clientWidth, h = $("app").clientHeight; for (const t of l) { let e = tagEls[t.i]; if (!e) { e = tagEls[t.i] = document.createElement("div"); $("tags").append(e); } const c = "tag " + t.c; if (e.className !== c) e.className = c; if (e.textContent !== t.t) e.textContent = t.t; const ew = e.offsetWidth, eh = e.offsetHeight; let x = t.x * w - ew / 2; if (t.c !== "talk") x = Math.max(6, Math.min(w - ew - 6, x)); e.style.transform = `translate(${x | 0}px,${(t.y * h - eh) | 0}px)`; seen[t.i] = 1; } for (const k in tagEls) if (!seen[k]) { tagEls[k].remove(); delete tagEls[k]; } },
  arrow(a) { const e = $("arrow"); if (!a) { e.style.opacity = 0; return; } const [x, y] = a.split(",").map(Number); const w = $("app").clientWidth * .4, h = $("app").clientHeight * .33, k = Math.min(w / Math.max(.01, Math.abs(x)), h / Math.max(.01, Math.abs(y))); e.style.opacity = 1; e.style.transform = `translate(${x * k}px,${y * k}px) rotate(${Math.atan2(x, -y)}rad)`; },
  ice(a, v) { $("ice").style.opacity = v * .75; }, dash() {},
  ring(a, v) { const e = $("ring"); if (!a) { e.classList.add("hide"); return; } const [k, t] = a.split("|"); e.className = k; const c = e.querySelector(".rim"); const tap = k === "tap"; c.setAttribute("r", tap ? 56 + Math.max(-20, v * 74) : 62); c.style.strokeDasharray = tap ? "" : `${Math.max(0, v) * R * 1.107} 999`; c.style.transform = tap ? "" : "rotate(-90deg)"; c.style.transformOrigin = "74px 74px"; if (tap && v < .22) e.classList.add("hot"); if (k === "mash") e.classList.add("hot"); if (/left|right|up|down/.test(k)) e.classList.add("dir"); const b = e.querySelector("b"); if (b.textContent !== t) b.textContent = t; },
  dot(a) { const e = $("dot"); if (!a) { e.style.opacity = 0; return; } const [x, y, o] = a.split(","); e.style.opacity = 1; e.style.left = x * 100 + "%"; e.style.top = y * 100 + "%"; e.classList.toggle("on", o === "1"); },
  btns(a) { const l = JSON.parse(a); if (l.length) $("hint").classList.remove("on"); $("btns").innerHTML = ""; for (const b of l) { const e = document.createElement("button"); e.className = "btn " + b.c; e.textContent = b.t; e.onclick = () => { Sound.sfx("pop"); api.button(b.id); }; $("btns").append(e); } if (l.length) $("btns").firstChild.id = "b0"; },
  ask(a) { $("ask").textContent = a ? a + "?" : ""; }, timer(a, v) { const e = $("timer"); e.classList.toggle("hide", !v); const u = e.firstChild; u.style.transition = "none"; u.style.transform = "scaleX(1)"; void u.offsetWidth; if (v) { u.style.transition = `transform ${v}s linear`; u.style.transform = "scaleX(0)"; } },
  flash(a, v) { const e = $("flash"); e.style.background = a; e.style.transition = "none"; e.style.opacity = a === "#000" ? 1 : .5; void e.offsetWidth; e.style.transition = `opacity ${v}s ${a === "#000" ? "steps(1)" : "ease-out"}`; e.style.opacity = 0; },
  sfx(a, v) { Sound.sfx(a, v); }, music(a) { if (!cur?.music) Sound.music(a); }, buzz(a, v) { try { navigator.vibrate?.(v | 0); } catch {} }, eye() {}, pulse() {}, end(a, v) { finish(a, v); }
};
W.arcMsg = (k, a, v) => { try { if (cur || k === "ready" || k === "music") H[k]?.(a, v); else if (k === "say") return; } catch (e) { console.error(k, e); } };
// ---- touch
const pad = $("pad"), at = e => { const r = pad.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; }; let pid = null;
pad.addEventListener("pointerdown", e => { e.preventDefault(); Sound.init(); if (!cur || pid !== null) { if (cur && pid !== null) api.button("two"); return; } pid = e.pointerId; if (cur.id === "tag") { const j = $("joy"), [x, y] = at(e); j.style.left = x * 100 + "%"; j.style.top = y * 100 + "%"; j.style.opacity = 1; j.o = [e.clientX, e.clientY]; j.firstChild.style.transform = ""; } try { pad.setPointerCapture(pid); } catch {} api.ptr(0, ...at(e)); });
pad.addEventListener("pointermove", e => { if (e.pointerId !== pid) return; api.ptr(1, ...at(e)); const j = $("joy"); if (j.o) { let x = e.clientX - j.o[0], y = e.clientY - j.o[1]; const l = Math.hypot(x, y), k = l > 50 ? 50 / l : 1; j.firstChild.style.transform = `translate(${x * k}px,${y * k}px)`; } }); const up = e => { if (e.pointerId === pid) { pid = null; $("joy").style.opacity = 0; $("joy").o = null; api.ptr(2, ...at(e)); } }; pad.addEventListener("pointerup", up); pad.addEventListener("pointercancel", up);
const KEY = { ArrowLeft: [-.3, 0], ArrowRight: [.3, 0], ArrowUp: [0, -.3], ArrowDown: [0, .3], a: [-.3, 0], d: [.3, 0], w: [0, -.3], s: [0, .3] }; const held = new Set();
const joy = () => { let x = 0, y = 0; held.forEach(k => { x += KEY[k][0]; y += KEY[k][1]; }); if (held.size) { api.ptr(1, .5 + x, .5 + y); } };
addEventListener("keydown", e => { if (!cur || e.repeat || !api) return; const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; if (KEY[k]) { e.preventDefault(); if (cur.id === "tag") { if (!held.size) api.ptr(0, .5, .5); held.add(k); joy(); } else { api.ptr(0, .5, .5); api.ptr(1, .5 + KEY[k][0], .5 + KEY[k][1]); api.ptr(2, .5, .5); } } else if (k === " ") { e.preventDefault(); api.ptr(0, .5, .6); } });
addEventListener("keyup", e => { if (!cur || !api) return; const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; if (held.delete(k)) { held.size ? joy() : api.ptr(2, .5, .5); } else if (k === " ") api.ptr(2, .5, .6); });
document.addEventListener("visibilitychange", () => { api?.pause(document.hidden); Sound.hold(document.hidden); }); document.addEventListener("contextmenu", e => e.preventDefault());
// ---- load with real progress; every step is named so a failure says what went wrong
let stage = "starting", watch = 0;
function trouble(e) {
  console.error(stage, e); clearTimeout(watch); const l = $("load"); l.classList.remove("hide"); l.textContent = "The town didn't wake up."; const s = document.createElement("small"); s.textContent = `Stopped at: ${stage}. ${e && e.message || e || ""}`.slice(0, 220); const b = document.createElement("button"); b.className = "btn"; b.textContent = "Try again"; b.onclick = () => location.reload(); l.append(s, b);
}
function getWasm(url, bytes) { return new Promise((ok, no) => { const x = new XMLHttpRequest(); x.open("GET", url); x.responseType = "arraybuffer"; x.onprogress = e => { const p = Math.min(99, e.loaded / bytes * 100 | 0); $("lp").textContent = p + "%"; $("lb").style.width = p + "%"; }; x.onload = () => x.status && x.status !== 200 ? no(Error("server said " + x.status)) : ok(x.response); x.onerror = () => no(Error("network")); x.send(); }); }
async function boot() {
  try {
    stage = "graphics check"; const t = document.createElement("canvas").getContext("webgl2"); if (!t) throw Error("WebGL 2 is off in this browser"); t.getExtension("WEBGL_lose_context")?.loseContext(); if (typeof WebAssembly !== "object") throw Error("WebAssembly is off (Lockdown Mode turns it off)");
    stage = "download"; let buf; try { buf = await getWasm("game_bg.wasm", C.bytes || 21293047); } catch { buf = await getWasm("game_bg.wasm?retry", C.bytes || 21293047); }
    stage = "building the game"; $("lp").textContent = "almost ready"; const mod = typeof wasm_bindgen === "undefined" ? null : wasm_bindgen; if (!mod) throw Error("game script missing"); await mod({ module_or_path: buf }); buf = null; api = mod; W.game = mod;
    stage = "starting the 3D view"; watch = setTimeout(() => ready || trouble(Error("no picture after 25 seconds")), 25000);
    try { mod.boot("#c"); } catch (e) { if (!/control flow|don't mind me/i.test(String(e && e.message || e))) throw e; }
    const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1); let res = Math.min(ios ? 1.6 : 2, devicePixelRatio || 1), slow = 0, last = performance.now(), n2 = 0; if (W.__res) res = W.__res; mod.quality(res); const loop = t => { const d = t - last; last = t; if (d < 200) slow += (d - slow) * .03; if (++n2 > 90 && ready && !W.__res) { n2 = 0; if (slow > 26 && res > .8) mod.quality(res = Math.max(.8, res * .82)); } requestAnimationFrame(loop); }; requestAnimationFrame(loop);
  } catch (e) { trouble(e); }
}
$("c").addEventListener("webglcontextlost", () => { stage = "drawing (the phone ran low on graphics memory)"; trouble(Error("tap Try again")); });
Sound.music("menu"); requestAnimationFrame(() => setTimeout(boot, 30));

})();
