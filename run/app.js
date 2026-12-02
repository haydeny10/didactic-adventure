// Pace Pocket: a running timer for your phone.
// Time, GPS distance, km laps, average pace, workout programs and voice cues.

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const KEY = "pacepocket.";
const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(KEY + k)); return v ?? d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem(KEY + k, JSON.stringify(v)); } catch {} };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const uid = () => Math.random().toString(36).slice(2, 10);

/* ---------------- Formatting ---------------- */

function fmtTime(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, sec = s % 60;
  return h ? `${h}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}` : `${m}:${String(sec).padStart(2, "0")}`;
}
// Pace in seconds per km -> "5:12"
function fmtPace(secPerKm) {
  if (!isFinite(secPerKm) || secPerKm <= 0 || secPerKm > 3600) return "–:––";
  const s = Math.round(secPerKm);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}
const paceOf = (ms, m) => (m > 0 ? (ms / 1000) / (m / 1000) : NaN);
const fmtKm = m => (m / 1000).toFixed(2);
function fmtDist(m) {
  if (m >= 1000) return `${+(m / 1000).toFixed(2)} km`;
  return `${Math.round(m)} m`;
}
// "5:00", "5.30" or "5" -> seconds per km
function parsePace(str) {
  const m = String(str || "").trim().match(/^(\d{1,2})(?:[:.,](\d{1,2}))?$/);
  if (!m) return null;
  const sec = +m[1] * 60 + (m[2] ? +m[2].padEnd(2, "0") : 0);
  return sec >= 120 && sec <= 1200 ? sec : null;
}
function sayPace(secPerKm) {
  if (!isFinite(secPerKm) || secPerKm <= 0) return "";
  const s = Math.round(secPerKm), m = Math.floor(s / 60), r = s % 60;
  return `${m} ${m === 1 ? "minute" : "minutes"}${r ? ` ${r}` : ""}`;
}
function sayDuration(sec) {
  const m = Math.floor(sec / 60), s = Math.round(sec % 60);
  const parts = [];
  if (m) parts.push(`${m} ${m === 1 ? "minute" : "minutes"}`);
  if (s) parts.push(`${s} seconds`);
  return parts.join(" ") || "0 seconds";
}
function sayDist(m) {
  if (m >= 1000) { const k = +(m / 1000).toFixed(2); return `${k} ${k === 1 ? "kilometre" : "kilometres"}`; }
  return `${Math.round(m)} metres`;
}

/* ---------------- Workouts ---------------- */

const KINDS = {
  run: "Run hard",
  steady: "Steady run",
  easy: "Easy jog",
  walk: "Walk",
  rest: "Rest",
  warmup: "Warm-up",
  cooldown: "Cool-down",
};
const CALM = new Set(["easy", "walk", "rest", "warmup", "cooldown"]);

// A step is { kind, by: "time" | "dist", amount } (seconds or metres).
const step = (kind, by, amount) => ({ kind, by, amount });
const min = n => n * 60;

const PRESETS = [
  { id: "easy30", name: "Easy 30 minutes", warm: null, main: [step("steady", "time", min(30))], reps: 1, cool: null },
  { id: "km5", name: "5 × 1 km repeats", warm: step("warmup", "time", min(10)), main: [step("run", "dist", 1000), step("rest", "time", 120)], reps: 5, cool: step("cooldown", "time", min(10)) },
  { id: "400s", name: "8 × 400 m", warm: step("warmup", "time", min(10)), main: [step("run", "dist", 400), step("easy", "time", 90)], reps: 8, cool: step("cooldown", "time", min(10)) },
  { id: "tempo", name: "Tempo 20 minutes", warm: step("warmup", "time", min(10)), main: [step("steady", "time", min(20))], reps: 1, cool: step("cooldown", "time", min(10)) },
  { id: "runwalk", name: "Run / walk (beginner)", warm: step("warmup", "time", min(5)), main: [step("run", "time", 60), step("walk", "time", 90)], reps: 8, cool: step("cooldown", "time", min(5)) },
  { id: "pyramid", name: "Pyramid 1-2-3-2-1 min", warm: step("warmup", "time", min(10)), main: [
      step("run", "time", 60), step("easy", "time", 60), step("run", "time", 120), step("easy", "time", 60),
      step("run", "time", 180), step("easy", "time", 90), step("run", "time", 120), step("easy", "time", 60), step("run", "time", 60)],
    reps: 1, cool: step("cooldown", "time", min(10)) },
];

/* ---------------- Training plans ---------------- */

const T = (kind, sec) => step(kind, "time", sec);
const D = (kind, m) => step(kind, "dist", m);
const wk = (main, reps = 1, warm = T("warmup", min(5)), cool = T("cooldown", min(5))) => ({ warm, main, reps, cool });

function makePlan(id, name, blurb, weeks) {
  const sessions = [];
  weeks.forEach((runs, i) => runs.forEach((r, n) => sessions.push({
    week: i + 1, n: n + 1, perWeek: runs.length, title: r.title || `Run ${n + 1}`,
    w: { id: "plan", name: `${name} · Week ${i + 1} · ${r.title || "Run " + (n + 1)}`, ...r.w },
  })));
  return { id, name, blurb, weeks: weeks.length, sessions };
}

const PLANS = [
  makePlan("b5k", "Beginner 5K", "From walking to running 30 minutes non-stop. 9 weeks, 3 runs a week.", [
    [[T("steady", 60), T("walk", 90)], 8], [[T("steady", 90), T("walk", 120)], 6],
    [[T("steady", 90), T("walk", 90), T("steady", 180), T("walk", 180)], 2],
    [[T("steady", 180), T("walk", 90), T("steady", 300), T("walk", 150)], 2],
    [[T("steady", 300), T("walk", 180)], 3], [[T("steady", 480), T("walk", 180)], 2],
    [[T("steady", min(25))], 1], [[T("steady", min(28))], 1], [[T("steady", min(30))], 1],
  ].map(([main, reps]) => [1, 2, 3].map(() => ({ w: wk(main, reps) })))),

  makePlan("f5k", "Faster 5K", "Already running 5 km? Get quicker with km repeats and tempo runs. 6 weeks, 3 runs a week.",
    [0, 1, 2, 3, 4, 5].map(i => i < 5 ? [
      { title: "Km repeats", w: wk([D("run", 1000), T("rest", 120)], [3, 4, 4, 5, 5][i], T("warmup", min(10)), T("cooldown", min(5))) },
      { title: "Tempo", w: wk([T("steady", min(15 + 2 * i))], 1, T("warmup", min(10)), T("cooldown", min(5))) },
      { title: "Easy run", w: wk([T("easy", min(30))], 1, null, null) },
    ] : [
      { title: "Km repeats", w: wk([D("run", 1000), T("rest", 120)], 3, T("warmup", min(10)), T("cooldown", min(5))) },
      { title: "Easy run", w: wk([T("easy", min(20))], 1, null, null) },
      { title: "5 km time trial", w: wk([D("run", 5000)], 1, T("warmup", min(10)), T("cooldown", min(5))) },
    ])),

  makePlan("10k", "10K in 8 weeks", "For when you can run 5 km. Builds up to 10 km with easy runs, intervals, tempo runs and a weekly long run.",
    [0, 1, 2, 3, 4, 5, 6, 7].map(i => i < 7 ? [
      { title: "Easy run", w: wk([T("easy", min(25 + 2 * i))], 1, null, null) },
      i % 2 === 0
        ? { title: "Intervals", w: wk([T("run", 180), T("easy", 120)], 4 + Math.floor(i / 2), T("warmup", min(10)), T("cooldown", min(5))) }
        : { title: "Tempo", w: wk([T("steady", min(12 + 2 * i))], 1, T("warmup", min(10)), T("cooldown", min(5))) },
      { title: "Long run", w: wk([D("steady", [5, 6, 6, 7, 8, 8, 9][i] * 1000)], 1, null, null) },
    ] : [
      { title: "Easy run", w: wk([T("easy", min(20))], 1, null, null) },
      { title: "Intervals", w: wk([T("run", 180), T("easy", 120)], 4, T("warmup", min(10)), T("cooldown", min(5))) },
      { title: "10 km race day!", w: wk([D("steady", 10000)], 1, T("warmup", min(5)), null) },
    ])),
];

let plan = load("plan", null); // { id, next }
const savePlan = () => save("plan", plan);
function planSession() {
  const p = plan && PLANS.find(x => x.id === plan.id);
  const ses = p && p.sessions[plan.next];
  return ses ? { ...ses, planId: p.id, planName: p.name, idx: plan.next, total: p.sessions.length } : null;
}

let workouts = load("workouts", null);
if (!workouts) { workouts = PRESETS; save("workouts", workouts); }

function describeStep(s) {
  const amt = s.by === "time" ? fmtTime(s.amount * 1000) : fmtDist(s.amount);
  return `${KINDS[s.kind] || s.kind} · ${amt}${s.pace ? ` @ ${fmtPace(s.pace)}/km` : ""}`;
}

// Turn a workout into a flat list of steps with labels like "Rep 2 of 5".
function flatten(w) {
  const out = [];
  if (w.warm) out.push({ ...w.warm, label: "" });
  for (let r = 1; r <= w.reps; r++) {
    for (const s of w.main) out.push({ ...s, label: w.reps > 1 ? `Rep ${r} of ${w.reps}` : "" });
  }
  if (w.cool) out.push({ ...w.cool, label: "" });
  return out;
}

function workoutSummary(w) {
  const steps = flatten(w);
  let sec = 0, m = 0;
  for (const s of steps) s.by === "time" ? (sec += s.amount) : (m += s.amount);
  const bits = [];
  if (sec) bits.push(fmtTime(sec * 1000));
  if (m) bits.push(fmtDist(m));
  return `${steps.length} ${steps.length === 1 ? "step" : "steps"} · ${bits.join(" + ")}`;
}

/* ---------------- Settings ---------------- */

const settings = Object.assign(
  { voice: true, beep: true, autolap: true, wake: true, autolock: false, alertSound: "bell", paceTol: 10, alertRepeat: "30", alertVoice: true, every: "km", mode: "gps", workoutId: "free", freeTarget: null },
  load("settings", {})
);
const saveSettings = () => save("settings", settings);

/* ---------------- Sound, voice, vibration ---------------- */

// iPhone: mix our beeps with your music instead of stopping it.
try { if (navigator.audioSession) navigator.audioSession.type = "ambient"; } catch {}

let audio = null, audioIdle = null;
function unlockAudio() {
  try {
    if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === "suspended") audio.resume();
    idleAudioSoon();
  } catch {}
}
// Let go of the phone's audio between beeps so music apps are never cut off.
function idleAudioSoon() {
  clearTimeout(audioIdle);
  audioIdle = setTimeout(() => { try { audio && audio.state === "running" && audio.suspend(); } catch {} }, 2500);
}
function beep(freq = 880, ms = 150, times = 1) {
  if (!settings.beep) return;
  if (navigator.vibrate) navigator.vibrate(times > 1 ? Array(times * 2 - 1).fill(120) : ms * 2);
  if (!audio) return;
  try {
    if (audio.state === "suspended") audio.resume();
    idleAudioSoon();
    for (let i = 0; i < times; i++) {
      const o = audio.createOscillator(), g = audio.createGain();
      const t = audio.currentTime + i * (ms / 1000 + 0.08);
      o.frequency.value = freq;
      g.gain.setValueAtTime(0.25, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + ms / 1000);
      o.connect(g).connect(audio.destination);
      o.start(t); o.stop(t + ms / 1000 + 0.02);
    }
  } catch {}
}
// A bell: a few decaying sine partials, like a small hand bell.
function bell(times = 1, base = 1046) {
  if (navigator.vibrate) navigator.vibrate(times > 1 ? [300, 150, 300] : 300);
  if (!audio) return;
  try {
    if (audio.state === "suspended") audio.resume();
    idleAudioSoon();
    for (let i = 0; i < times; i++) {
      const t0 = audio.currentTime + 0.02 + i * 0.45;
      for (const [ratio, vol, decay] of [[1, 0.35, 1.5], [2.76, 0.12, 0.9], [5.4, 0.06, 0.5], [8.93, 0.03, 0.3]]) {
        const o = audio.createOscillator(), g = audio.createGain();
        o.frequency.value = base * ratio;
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.linearRampToValueAtTime(vol, t0 + 0.005);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + decay);
        o.connect(g).connect(audio.destination);
        o.start(t0); o.stop(t0 + decay + 0.05);
      }
    }
  } catch {}
}
// An alarm-clock style burst of quick beeps.
function alarm(high = true) {
  if (navigator.vibrate) navigator.vibrate([100, 60, 100, 60, 100, 200, 100, 60, 100, 60, 100]);
  if (!audio) return;
  try {
    if (audio.state === "suspended") audio.resume();
    idleAudioSoon();
    for (let i = 0; i < 8; i++) {
      const t = audio.currentTime + 0.02 + i * 0.13 + (i >= 4 ? 0.25 : 0);
      const o = audio.createOscillator(), g = audio.createGain();
      o.type = "square";
      o.frequency.value = high ? 1250 : 800;
      g.gain.setValueAtTime(0.12, t);
      g.gain.setValueAtTime(0.0001, t + 0.08);
      o.connect(g).connect(audio.destination);
      o.start(t); o.stop(t + 0.09);
    }
  } catch {}
}
// Off-pace alert. Too slow: two rings / high alarm. Too fast: one low ring / low alarm.
function playAlert(status) {
  const slow = status === "slow";
  switch (settings.alertSound) {
    case "bell": bell(slow ? 2 : 1, slow ? 1046 : 784); break;
    case "alarm": alarm(slow); break;
    case "beep": {
      const was = settings.beep; settings.beep = true;
      beep(slow ? 990 : 440, 150, slow ? 3 : 2);
      settings.beep = was; break;
    }
  }
}

function speak(text) {
  if (!settings.voice || !("speechSynthesis" in window)) return;
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 1.05;
    speechSynthesis.speak(u);
  } catch {}
}

/* ---------------- Screen wake lock ---------------- */

let wakeLock = null;
let pocketOn = false;
async function keepAwake(on) {
  try {
    if (on && (settings.wake || pocketOn) && "wakeLock" in navigator) {
      if (!wakeLock) { wakeLock = await navigator.wakeLock.request("screen"); wakeLock.addEventListener("release", () => (wakeLock = null)); }
    } else if (!on && wakeLock) { await wakeLock.release(); wakeLock = null; }
  } catch {}
}
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible" && run && run.resumedAt) keepAwake(true);
  render();
});

/* ---------------- GPS ---------------- */

let watchId = null;
let gpsInfo = { acc: null, err: null };

function haversine(a, b) {
  const R = 6371000, rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad, dLon = (b.lon - a.lon) * rad;
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}

function startGps() {
  if (watchId !== null || !("geolocation" in navigator)) {
    if (!("geolocation" in navigator)) gpsInfo.err = "This phone's browser has no GPS access.";
    return;
  }
  watchId = navigator.geolocation.watchPosition(onPosition, e => {
    gpsInfo.err = e.code === 1 ? "Location is blocked. Allow it in your browser settings." : "Looking for GPS…";
    render();
  }, { enableHighAccuracy: true, maximumAge: 0, timeout: 20000 });
}
function stopGps() {
  if (watchId !== null) navigator.geolocation.clearWatch(watchId);
  watchId = null;
}

function onPosition(p) {
  gpsInfo = { acc: Math.round(p.coords.accuracy), err: null };
  if (!run) { renderGpsStatus(); return; }
  if (run.mode !== "gps" || !run.resumedAt) { render(); return; }
  if (p.coords.accuracy > 35) { render(); return; } // too fuzzy to trust

  const pt = { lat: p.coords.latitude, lon: p.coords.longitude, t: p.timestamp };
  const last = run.last;
  if (!last) { run.last = pt; addPath(pt); return; }
  const d = haversine(last, pt);
  const dt = (pt.t - last.t) / 1000;
  if (dt > 0 && d / dt > 10) { run.last = pt; return; } // a GPS jump, not you (over 36 km/h)
  if (d < 4) return; // standing still / GPS wobble

  run.dist += d;
  run.last = pt;
  addPath(pt);
  const now = elapsed();
  run.recent.push({ t: now, d: run.dist });
  while (run.recent.length > 2 && now - run.recent[0].t > 40000) run.recent.shift();

  // Auto-lap at every full km
  if (settings.autolap) {
    while (run.dist - run.lapStartM >= 1000) addLap(true, 1000);
  }
  afterDistanceChange();
}

// Keep a light copy of the route for the map (a point every 10 m or so).
function addPath(pt) {
  const path = run.path || (run.path = []);
  const prev = path[path.length - 1];
  if (prev && haversine({ lat: prev[0], lon: prev[1] }, pt) < 10) return;
  path.push([+pt.lat.toFixed(5), +pt.lon.toFixed(5)]);
}

/* ---------------- The run ---------------- */

let run = load("active", null); // survives a page reload mid-run

function elapsed() {
  if (!run) return 0;
  return run.accMs + (run.resumedAt ? Date.now() - run.resumedAt : 0);
}

function startRun() {
  unlockAudio();
  let w = workouts.find(x => x.id === settings.workoutId), planRef = null, wname = w ? w.name : "";
  if (settings.workoutId === "plan") {
    const ps = planSession();
    if (ps) { w = ps.w; planRef = { id: ps.planId, idx: ps.idx }; wname = ps.w.name; }
  }
  const hist = load("history", []);
  run = {
    id: uid(),
    startedAt: Date.now(),
    mode: settings.mode,
    workoutName: wname,
    plan: planRef,
    target: w ? null : settings.freeTarget || null,
    wPace: settings.workoutId === "plan" ? (plan && plan.pace) || null : (w && w.pace) || null,
    path: [],
    pbBefore: bestTimes(hist),
    longestBefore: Math.max(0, ...hist.map(r => r.m)),
    pbSaid: {},
    accMs: 0,
    resumedAt: Date.now(),
    dist: 0,
    last: null,
    recent: [{ t: 0, d: 0 }],
    laps: [],
    lapStartMs: 0,
    lapStartM: 0,
    kmMarks: [], // elapsed ms each time a full km is passed
    nextVoiceM: settings.every === "half" ? 500 : 1000,
    steps: w ? flatten(w) : [],
    stepIdx: 0,
    stepStartMs: 0,
    stepStartM: 0,
  };
  if (run.mode === "gps") startGps();
  keepAwake(true);
  beep(660, 200);
  if (run.steps.length) announceStep(); else speak("Go!");
  setLock(!!settings.autolock);
  show("live");
  persist();
  render();
}

function pauseResume() {
  if (!run) return;
  unlockAudio();
  if (run.resumedAt) {
    run.accMs += Date.now() - run.resumedAt;
    run.resumedAt = null;
    run.last = null; // don't count distance moved while paused
    if (run.path && run.path.length && run.path[run.path.length - 1]) run.path.push(null);
    speak("Paused");
    keepAwake(false);
  } else {
    run.resumedAt = Date.now();
    speak("Resumed");
    keepAwake(true);
  }
  persist();
  render();
}

// Lap button.
// GPS mode: split here (any distance).
// "I tap each km" mode: you just passed a km marker (or finished a distance step).
function lapPressed() {
  if (!run || !run.resumedAt) return;
  unlockAudio();
  if (run.mode === "manual") {
    const s = currentStep();
    const add = s && s.by === "dist" ? s.amount : 1000;
    run.dist += add;
    addLap(false, add);
    afterDistanceChange(true);
  } else {
    addLap(false, run.dist - run.lapStartM);
  }
  persist();
  render();
}

function addLap(auto, metres) {
  const now = elapsed();
  const lap = { ms: now - run.lapStartMs, m: Math.round(metres), auto };
  run.laps.push(lap);
  run.lapStartMs = now;
  run.lapStartM += metres;
  beep(1046, 120, 2);
  if (!auto && run.mode === "gps") {
    speak(`Lap ${run.laps.length}. ${fmtTime(lap.ms).replace(":", " ")}. ${lap.m >= 50 ? "Pace " + sayPace(paceOf(lap.ms, lap.m)) : ""}`);
  }
}

// Called whenever distance grows: km voice updates and distance-based workout steps.
function afterDistanceChange(fromTap = false) {
  const now = elapsed();
  let extra = "";
  while (run.dist >= (run.kmMarks.length + 1) * 1000) {
    run.kmMarks.push(now);
    extra += pbCheck();
  }
  if (!run.pbSaid.longest && run.longestBefore >= 2000 && run.dist > run.longestBefore) {
    run.pbSaid.longest = true;
    extra += " You've just gone past your longest run ever!";
  }

  if (run.dist >= run.nextVoiceM) {
    const step = settings.every === "half" ? 500 : 1000;
    while (run.nextVoiceM <= run.dist) run.nextVoiceM += step;
    const km = run.kmMarks.length;
    const lastKm = km ? run.kmMarks[km - 1] - (km > 1 ? run.kmMarks[km - 2] : 0) : 0;
    const whole = Math.floor(run.dist / step) * step;
    let msg = `${sayDist(whole)}. Time ${sayDuration(now / 1000)}.`;
    if (km && whole % 1000 === 0) msg += ` Last kilometre ${sayPace(lastKm / 1000)}.`;
    msg += ` Average pace ${sayPace(paceOf(now, run.dist))}.`;
    const t = targetNow();
    if (t && km && whole % 1000 === 0) {
      const diff = Math.round(lastKm / 1000 - t);
      msg += Math.abs(diff) <= 5 ? " Right on target." : ` ${Math.abs(diff)} seconds ${diff > 0 ? "slower" : "faster"} than target.`;
      if (run.mode === "manual") {
        const tol = +settings.paceTol || 10;
        run.paceStatus = diff > tol ? "slow" : diff < -tol ? "fast" : "ok";
        if (run.paceStatus !== "ok") playAlert(run.paceStatus);
      }
    }
    if (!currentStep() || currentStep().by !== "dist") { speak(msg + extra); extra = ""; }
  }
  if (extra) speak(extra.trim());

  const s = currentStep();
  if (s && s.by === "dist" && (run.dist - run.stepStartM >= s.amount - 0.5 || (fromTap && run.mode === "manual"))) nextStep();
}

function currentStep() {
  return run && run.steps[run.stepIdx];
}

/* ---------------- Target pace ---------------- */

function targetNow() {
  if (!run) return null;
  if (run.steps.length) {
    const s = currentStep();
    if (!s) return null;
    return s.pace || (CALM.has(s.kind) ? null : run.wPace || null); // goal pace skips warm-ups, rests and walks
  }
  return run.target || null;
}

// GPS mode: compare your pace now with the target, and nudge you (at most every 45 s).
function checkPace() {
  const t = targetNow();
  if (!t || run.mode !== "gps" || !run.resumedAt) { if (run.mode === "gps") run.paceStatus = null; return; }
  const now = elapsed();
  if (now - (run.steps.length ? run.stepStartMs : 0) < 30000) { run.paceStatus = "settling"; return; }
  const p = currentPace();
  if (!isFinite(p)) { run.paceStatus = "settling"; return; }
  const diff = p - t, tol = +settings.paceTol || 10;
  const st = diff > tol ? "slow" : diff < -tol ? "fast" : "ok";
  run.paceStatus = st;
  const talking = "speechSynthesis" in window && speechSynthesis.speaking;
  // Off pace for 5 s in a row: alert. Then repeat (every 30 s / minute, or just once) until you're back on pace.
  if (st === "ok") {
    if (run.alertedStatus && settings.alertVoice && !talking) speak("Nice, on target.");
    run.offSince = null; run.alertedStatus = null;
    return;
  }
  if (run.offSinceStatus !== st) { run.offSince = now; run.offSinceStatus = st; }
  if (now - run.offSince < 5000) return;
  const gap = settings.alertRepeat === "once" ? Infinity : (+settings.alertRepeat || 30) * 1000;
  if (run.alertedStatus !== st || now - run.lastPaceAlert >= gap) {
    run.alertedStatus = st;
    run.lastPaceAlert = now;
    playAlert(st);
    if (settings.alertVoice && !talking) {
      setTimeout(() => speak(`${st === "slow" ? "Speed up" : "Ease off"}. Pace ${sayPace(p)}. Goal ${sayPace(t)}.`), 900);
    }
  }
}

/* ---------------- Personal bests ---------------- */

const PB_KM = [1, 5, 10];
// Fastest time over k whole kilometres in a row, from the time stamps at each km.
function bestWindow(marks, k) {
  let best = Infinity;
  for (let i = k - 1; i < (marks || []).length; i++) best = Math.min(best, marks[i] - (i - k >= 0 ? marks[i - k] : 0));
  return best;
}
function bestTimes(hist) {
  const out = {};
  for (const k of PB_KM) {
    const t = Math.min(Infinity, ...hist.map(r => bestWindow(r.kmMarks, k)));
    out[k] = isFinite(t) ? t : null;
  }
  return out;
}
function bestRecords(hist) {
  const out = {};
  for (const k of PB_KM) {
    for (const r of hist) {
      const t = bestWindow(r.kmMarks, k);
      if (isFinite(t) && (!out[k] || t < out[k].ms)) out[k] = { ms: t, date: r.date };
    }
  }
  for (const r of hist) if (!out.longest || r.m > out.longest.m) out.longest = { m: r.m, date: r.date };
  return out;
}
// Called at each new km: did the last 1, 5 or 10 km beat your best?
function pbCheck() {
  let msg = "";
  const marks = run.kmMarks, n = marks.length;
  for (const k of PB_KM) {
    if (n < k || run.pbSaid[k] || !run.pbBefore[k]) continue;
    const t = marks[n - 1] - (n - 1 - k >= 0 ? marks[n - 1 - k] : 0);
    if (t < run.pbBefore[k]) {
      run.pbSaid[k] = true;
      msg += ` New personal best for ${k === 1 ? "1 kilometre" : k + " kilometres"}! ${sayDuration(t / 1000)}.`;
    }
  }
  return msg;
}

function announceStep() {
  const s = currentStep();
  if (!s) return;
  const amt = s.by === "time" ? sayDuration(s.amount) : sayDist(s.amount);
  const extra = run.mode === "manual" && s.by === "dist" ? " Tap lap when you finish." : "";
  speak(`${KINDS[s.kind]}. ${amt}.${s.label ? " " + s.label + "." : ""}${extra}`);
}

function nextStep() {
  run.stepIdx++;
  run.stepStartMs = elapsed();
  run.stepStartM = run.dist;
  run.countdown = null;
  if (currentStep()) {
    beep(CALM.has(currentStep().kind) ? 520 : 880, 450);
    announceStep();
  } else {
    beep(1046, 200, 3);
    speak(`Workout complete! Total ${sayDist(run.dist)} in ${sayDuration(elapsed() / 1000)}. Keep going, or pause and finish.`);
  }
  persist();
}

// Time-based steps are checked every tick.
function checkTimeStep() {
  const s = currentStep();
  if (!s || s.by !== "time" || !run.resumedAt) return;
  const left = s.amount * 1000 - (elapsed() - run.stepStartMs);
  const secLeft = Math.ceil(left / 1000);
  if (secLeft <= 3 && secLeft >= 1 && run.countdown !== secLeft) {
    run.countdown = secLeft;
    beep(660, 120);
  }
  if (left <= 0) nextStep();
}

function finishRun() {
  if (!run) return;
  if (pocketOn) setPocket(false);
  setLock(false);
  if (run.resumedAt) pauseResume();
  const total = elapsed();
  // Count the leftover bit as a final lap
  const rest = run.dist - run.lapStartM;
  if (total - run.lapStartMs > 1000 && rest > 10) {
    run.laps.push({ ms: total - run.lapStartMs, m: Math.round(rest), auto: false });
  }
  const record = {
    id: run.id, date: run.startedAt, mode: run.mode, workout: run.workoutName,
    ms: total, m: Math.round(run.dist), laps: run.laps, kmMarks: run.kmMarks,
    path: run.path && run.path.filter(Boolean).length > 1 ? run.path : undefined,
  };
  const hist = load("history", []);
  const before = bestRecords(hist);
  const saved = total > 5000;
  if (saved) { hist.unshift(record); save("history", hist); }

  // New personal bests
  const mine = bestRecords([record]);
  const wins = [];
  for (const k of PB_KM) {
    if (mine[k] && (!before[k] || mine[k].ms < before[k].ms)) {
      wins.push(`🏆 ${before[k] ? "New best" : "First"} ${k} km: <b>${fmtTime(mine[k].ms)}</b>${before[k] ? ` <span class="muted">(was ${fmtTime(before[k].ms)})</span>` : ""}`);
    }
  }
  if (saved && hist.length > 1 && before.longest && record.m > before.longest.m) wins.push(`🏆 Longest run ever: <b>${fmtKm(record.m)} km</b>`);

  // Training plan progress
  let planMsg = "";
  if (saved && run.plan && plan && plan.id === run.plan.id && plan.next === run.plan.idx) {
    plan.next++;
    savePlan();
    const nxt = planSession();
    const p = PLANS.find(x => x.id === plan.id);
    planMsg = nxt
      ? `📅 ${esc(p.name)}: done ${plan.next} of ${p.sessions.length}. Next up: <b>Week ${nxt.week} · ${esc(nxt.title)}</b>`
      : `🎉 You finished the whole <b>${esc(p.name)}</b> plan. Amazing work!`;
  }
  run = null;
  save("active", null);
  stopGps();
  keepAwake(false);
  speak(`Run saved. ${sayDist(record.m)} in ${sayDuration(record.ms / 1000)}.`);
  $("#summary-body").innerHTML =
    (wins.length || planMsg ? `<div class="card wins">${[...wins, planMsg].filter(Boolean).map(x => `<p>${x}</p>`).join("")}</div>` : "") +
    runDetailsHtml(record);
  mountMap($("#summary-body"), record);
  show("summary");
  render();
}

function persist() { if (run) save("active", run); }

/* ---------------- 10-second countdown ---------------- */

let cdTimer = null, cdEnd = 0, cdLast = null;
function beginCountdown() {
  unlockAudio();
  if (settings.mode === "gps") startGps(); // warm up the GPS meanwhile
  keepAwake(true);
  cdEnd = Date.now() + 10000;
  cdLast = null;
  $("#countdown").classList.remove("hidden");
  speak("Starting in 10 seconds.");
  cdTick();
  cdTimer = setInterval(cdTick, 100);
}
function cdTick() {
  const n = Math.ceil((cdEnd - Date.now()) / 1000);
  if (n <= 0) return endCountdown(true);
  if (n !== cdLast) {
    cdLast = n;
    $("#cd-num").textContent = n;
    if (n <= 3) beep(660, 150);
  }
}
function endCountdown(go) {
  clearInterval(cdTimer); cdTimer = null;
  $("#countdown").classList.add("hidden");
  if (go) startRun();
  else { keepAwake(false); speak("Cancelled."); }
}

/* ---------------- Pocket mode ---------------- */

// A black, locked screen: stops pocket taps, saves battery, and the run (GPS, voice) keeps going.
function setPocket(on) {
  pocketOn = on;
  $("#pocket").classList.toggle("hidden", !on);
  if (on) { keepAwake(true); speak("Pocket mode. Hold the bottom of the screen to unlock."); }
  else if (!settings.wake) keepAwake(false);
  render();
}

// Press and hold `el` for about a second to run `done`. A quick tap does nothing.
function makeHold(el, fill, done) {
  let raf = null, start = 0;
  const stop = () => { cancelAnimationFrame(raf); raf = null; fill.style.width = "0"; };
  const tick = () => {
    const f = Math.min(1, (Date.now() - start) / 1000);
    fill.style.width = `${f * 100}%`;
    if (f >= 1) { stop(); beep(880, 100); done(); } else raf = requestAnimationFrame(tick);
  };
  el.addEventListener("pointerdown", e => { e.preventDefault(); stop(); start = Date.now(); raf = requestAnimationFrame(tick); });
  for (const ev of ["pointerup", "pointercancel", "pointerleave"]) el.addEventListener(ev, stop);
  el.addEventListener("contextmenu", e => e.preventDefault());
}
makeHold($("#p-hold"), $("#p-fill"), () => setPocket(false));
$("#pocket").addEventListener("contextmenu", e => e.preventDefault());

/* ---------------- Button lock ---------------- */

// Covers Pause / Lap / Finish so bumps can't press them. The numbers stay on screen.
let locked = false;
function setLock(on) {
  locked = on;
  $("#lock-cover").classList.toggle("hidden", !on);
}
makeHold($("#lock-cover"), $("#lock-fill"), () => setLock(false));
$("#lock-btn").addEventListener("click", () => { unlockAudio(); beep(660, 80); setLock(true); });
$("#pocket-btn").addEventListener("click", () => { unlockAudio(); setPocket(true); });
// Nudge the dim numbers around now and then so they don't sit on one spot of the screen.
setInterval(() => { if (pocketOn) $(".p-info").style.transform = `translate(${Math.round(Math.random() * 40 - 20)}px, ${Math.round(Math.random() * 60)}px)`; }, 30000);

/* ---------------- Rendering ---------------- */

function show(which) {
  for (const id of ["setup", "live", "summary"]) $("#" + id).classList.toggle("hidden", id !== which);
  document.body.classList.toggle("running", which === "live");
  $("#lap-table").classList.toggle("hidden", which !== "live" || !run || !run.laps.length);
}

function currentPace() {
  if (!run) return NaN;
  if (run.mode === "manual") {
    const l = run.laps[run.laps.length - 1];
    return l ? paceOf(l.ms, l.m) : NaN;
  }
  const now = elapsed();
  // Speed over roughly the last 20 seconds
  let ref = run.recent[0];
  for (const r of run.recent) { if (now - r.t >= 20000) ref = r; else break; }
  // Measure up to the latest GPS fix (if it's fresh) so the gap between fixes doesn't skew it
  const end = run.recent[run.recent.length - 1];
  const to = now - end.t < 5000 ? end : { t: now, d: run.dist };
  const dm = to.d - ref.d, dt = to.t - ref.t;
  if (dt < 5000 || dm < 15) return NaN;
  return paceOf(dt, dm);
}

function render() {
  if (!run) return;
  const now = elapsed();
  document.body.classList.toggle("paused", !run.resumedAt);
  $("#clock").textContent = fmtTime(now);
  if (pocketOn) {
    $("#p-time").textContent = fmtTime(now);
    const s0 = currentStep();
    const ic = { slow: " · ⬆ speed up", fast: " · ⬇ ease off", ok: " · ✓ on target" }[run.paceStatus] || "";
    $("#p-sub").textContent = `${fmtKm(run.dist)} km · ${fmtPace(paceOf(now, run.dist))} /km${s0 ? " · " + KINDS[s0.kind] : ""}${ic}`;
  }
  $("#s-dist").textContent = fmtKm(run.dist);
  $("#s-avg").textContent = fmtPace(paceOf(now, run.dist));
  $("#s-lap").textContent = fmtTime(now - run.lapStartMs);
  $("#s-lap-unit").textContent = run.mode === "gps" ? `${fmtDist(run.dist - run.lapStartM)} this lap` : "since last tap";
  $("#s-now-label").textContent = run.mode === "gps" ? "Pace now" : "Last km pace";
  $("#s-now").textContent = fmtPace(currentPace());

  const tg = targetNow();
  $("#target-line").classList.toggle("hidden", !tg);
  if (tg) {
    const st = run.paceStatus;
    $("#target-line").className = "target-line " + (st || "");
    $("#target-line").textContent = `Goal ${fmtPace(tg)} /km  ·  ` + ({
      slow: "⬆ Speed up", fast: "⬇ Ease off", ok: "✓ On target",
    }[st] || (run.mode === "gps" ? "Settling in…" : "Checked at each km"));
  }

  $("#pause-btn").textContent = run.resumedAt ? "Pause" : "Resume";
  $("#pause-btn").classList.toggle("go", !run.resumedAt);
  $("#finish-btn").classList.toggle("hidden", !!run.resumedAt);
  $("#lap-btn").classList.toggle("hidden", !run.resumedAt);
  const s = currentStep();
  $("#lap-btn").textContent = run.mode === "manual" ? (s && s.by === "dist" ? "Done ✓" : "+1 km") : "Lap";

  if (run.mode === "gps") {
    $("#gps-line").textContent = gpsInfo.err ? gpsInfo.err
      : gpsInfo.acc == null ? "Finding GPS…"
      : gpsInfo.acc > 35 ? `Weak GPS (±${gpsInfo.acc} m), not counting distance` : `GPS good (±${gpsInfo.acc} m)`;
  } else {
    $("#gps-line").textContent = run.resumedAt ? "Tap +1 km at each kilometre marker." : "Paused. Tap Resume, or Finish to save.";
  }
  if (run.mode === "gps" && !run.resumedAt) $("#gps-line").textContent = "Paused. Tap Resume, or Finish to save.";

  // Workout banner
  const banner = $("#step-banner");
  banner.classList.toggle("hidden", !run.steps.length);
  if (run.steps.length) {
    banner.classList.toggle("rest", !!s && CALM.has(s.kind));
    banner.classList.toggle("done", !s);
    if (s) {
      $("#step-name").textContent = KINDS[s.kind];
      $("#step-count").textContent = s.label || `Step ${run.stepIdx + 1} of ${run.steps.length}`;
      let frac;
      if (s.by === "time") {
        const left = s.amount * 1000 - (now - run.stepStartMs);
        $("#step-left").textContent = fmtTime(left + 999);
        frac = 1 - left / (s.amount * 1000);
      } else if (run.mode === "gps") {
        const left = s.amount - (run.dist - run.stepStartM);
        $("#step-left").textContent = `${Math.max(0, Math.round(left))} m to go`;
        frac = 1 - left / s.amount;
      } else {
        $("#step-left").textContent = `${fmtDist(s.amount)} · ${fmtTime(now - run.stepStartMs)}`;
        frac = 0;
      }
      $("#step-bar").style.width = `${Math.min(100, Math.max(0, frac * 100))}%`;
      const n = run.steps[run.stepIdx + 1];
      $("#step-next").textContent = n ? `Next: ${describeStep(n)}` : "Last step!";
    } else {
      $("#step-name").textContent = "Workout complete";
      $("#step-count").textContent = "";
      $("#step-left").textContent = "🎉";
      $("#step-bar").style.width = "100%";
      $("#step-next").textContent = "Keep running, or pause and finish.";
    }
  }

  // Lap table, newest first
  const tbody = $("#lap-table tbody");
  const key = run.laps.length;
  if (tbody.dataset.key !== String(key)) {
    tbody.dataset.key = key;
    tbody.innerHTML = lapRows(run.laps);
  }
  $("#lap-table").classList.toggle("hidden", !run.laps.length);
}

function lapRows(laps) {
  let best = -1, bestPace = Infinity;
  laps.forEach((l, i) => { const p = paceOf(l.ms, l.m); if (l.m >= 200 && p < bestPace) { bestPace = p; best = i; } });
  return laps.map((l, i) => `<tr class="${i === best && laps.length > 1 ? "best" : ""}">
      <td>${i + 1}</td><td>${fmtDist(l.m)}</td><td>${fmtTime(l.ms)}</td><td>${fmtPace(paceOf(l.ms, l.m))}</td></tr>`)
    .reverse().join("");
}

function runDetailsHtml(r) {
  const d = new Date(r.date);
  const kms = (r.kmMarks || []).map((t, i, a) => t - (i ? a[i - 1] : 0));
  return `
    <p class="muted">${d.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" })} · ${d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}${r.workout ? " · " + esc(r.workout) : ""}</p>
    <div class="big-numbers">
      <div><b>${fmtKm(r.m)}</b><span>km</span></div>
      <div><b>${fmtTime(r.ms)}</b><span>time</span></div>
      <div><b>${fmtPace(paceOf(r.ms, r.m))}</b><span>avg pace /km</span></div>
      <div><b>${kms.length ? fmtPace(Math.min(...kms) / 1000) : "–:––"}</b><span>fastest km</span></div>
    </div>
    ${r.path ? `<h3>Route</h3><div class="map"></div>` : ""}
    ${r.laps.length ? `<h3>Laps</h3><table class="laps"><thead><tr><th>#</th><th>Dist</th><th>Time</th><th>Pace</th></tr></thead><tbody>${lapRows(r.laps)}</tbody></table>` : ""}`;
}

/* ---------------- Route map ---------------- */

// Draws the route as a simple line straight away (works offline),
// then swaps in a real street map when the map library loads.
function mountMap(root, r) {
  const box = root.querySelector(".map");
  if (!box || !r.path) return;
  const pts = r.path.filter(Boolean);
  const lat0 = pts.reduce((a, p) => a + p[0], 0) / pts.length;
  const kx = Math.cos(lat0 * Math.PI / 180);
  const xs = pts.map(p => p[1] * kx), ys = pts.map(p => -p[0]);
  const minX = Math.min(...xs), minY = Math.min(...ys);
  const span = Math.max(Math.max(...xs) - minX, Math.max(...ys) - minY) || 1e-6;
  const W = 300, H = 200, pad = 14, sc = Math.min((W - 2 * pad) / span, (H - 2 * pad) / span);
  const ox = (W - (Math.max(...xs) - minX) * sc) / 2, oy = (H - (Math.max(...ys) - minY) * sc) / 2;
  const P = p => [(p[1] * kx - minX) * sc + ox, (-p[0] - minY) * sc + oy].map(v => v.toFixed(1));
  let d = "", pen = false;
  for (const p of r.path) { if (!p) { pen = false; continue; } d += (pen ? "L" : "M") + P(p).join(","); pen = true; }
  const [sx, sy] = P(pts[0]), [ex, ey] = P(pts[pts.length - 1]);
  box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Route of this run">
    <path d="${d}" fill="none" stroke="var(--accent)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="${sx}" cy="${sy}" r="6" fill="var(--go)" stroke="var(--card)" stroke-width="2"/>
    <circle cx="${ex}" cy="${ey}" r="6" fill="var(--stop)" stroke="var(--card)" stroke-width="2"/></svg>`;

  loadLeaflet().then(L => {
    if (!box.isConnected) return;
    box.innerHTML = "";
    const map = L.map(box, { zoomControl: false, attributionControl: true });
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "© OpenStreetMap" }).addTo(map);
    const segs = [[]];
    for (const p of r.path) p ? segs[segs.length - 1].push(p) : segs.push([]);
    const line = L.polyline(segs.filter(x => x.length > 1), { color: "#ff6a2b", weight: 5 }).addTo(map);
    L.circleMarker(pts[0], { radius: 7, color: "#fff", weight: 2, fillColor: "#1fae5b", fillOpacity: 1 }).addTo(map);
    L.circleMarker(pts[pts.length - 1], { radius: 7, color: "#fff", weight: 2, fillColor: "#e5484d", fillOpacity: 1 }).addTo(map);
    map.fitBounds(line.getBounds(), { padding: [20, 20] });
  }).catch(() => {});
}

let leaflet = null;
function loadLeaflet() {
  if (leaflet) return leaflet;
  leaflet = new Promise((resolve, reject) => {
    const css = document.createElement("link");
    css.rel = "stylesheet";
    css.href = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css";
    document.head.append(css);
    const js = document.createElement("script");
    js.src = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js";
    js.onload = () => (window.L ? resolve(window.L) : reject());
    js.onerror = () => { leaflet = null; reject(); };
    document.head.append(js);
  });
  return leaflet;
}

/* ---------------- Goal pace picker ---------------- */

// The goal pace for whatever is picked on the Run screen.
function goalNow() {
  if (settings.workoutId === "plan") return (plan && plan.pace) || null;
  const w = workouts.find(x => x.id === settings.workoutId);
  return w ? w.pace || null : settings.freeTarget || null;
}
function setGoalNow(v) {
  if (settings.workoutId === "plan") { if (plan) { plan.pace = v || undefined; savePlan(); } }
  else {
    const w = workouts.find(x => x.id === settings.workoutId);
    if (w) { if (v) w.pace = v; else delete w.pace; save("workouts", workouts); }
    else { settings.freeTarget = v; saveSettings(); }
  }
  renderSetup();
}

let ppVal = 360, ppDone = null;
function renderPicker() {
  $("#pp-min").textContent = Math.floor(ppVal / 60);
  $("#pp-sec").textContent = String(ppVal % 60).padStart(2, "0");
  const kmh = 3600 / ppVal;
  $("#pp-hint").textContent = `${kmh.toFixed(1)} km/h · 5 km in ${fmtTime(ppVal * 5000)} · 10 km in ${fmtTime(ppVal * 10000)}`;
}
function openPacePicker(current, note, done) {
  ppVal = current || 360;
  ppDone = done;
  $("#pp-for").textContent = note || "";
  $("#pp-clear").classList.toggle("hidden", !current);
  renderPicker();
  $("#pace-dlg").showModal();
}
$("#pace-dlg").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.dataset.d) { ppVal = Math.min(900, Math.max(150, ppVal + +b.dataset.d)); renderPicker(); return; }
  if (b.id === "pp-ok") { $("#pace-dlg").close(); ppDone && ppDone(ppVal); }
  if (b.id === "pp-clear") { $("#pace-dlg").close(); ppDone && ppDone(null); }
  if (b.id === "pp-cancel") $("#pace-dlg").close();
});

/* ---------------- Setup screen ---------------- */

function renderSetup() {
  const h = new Date().getHours();
  const part = h < 5 ? "night" : h < 12 ? "morning" : h < 17 ? "afternoon" : h < 21 ? "evening" : "night";
  const ws = new Date(); ws.setHours(0, 0, 0, 0); ws.setDate(ws.getDate() - ((ws.getDay() + 6) % 7));
  const weekKm = load("history", []).filter(r => r.date >= ws.getTime()).reduce((t, r) => t + r.m, 0) / 1000;
  $("#greeting").textContent = `${new Date().toLocaleDateString(undefined, { weekday: "long" })} ${part}. ` +
    (weekKm ? `${weekKm.toFixed(1)} km so far this week.` : "First run of the week.");
  $$("#mode-seg button").forEach(b => b.classList.toggle("on", b.dataset.mode === settings.mode));
  $("#mode-help").textContent = settings.mode === "gps"
    ? "Your phone's GPS measures the distance. It laps every km by itself, and you can tap Lap any time."
    : "No GPS. Tap +1 km each time you pass a kilometre marker (great for a track or a marked path). Your pace comes from your taps.";

  const pick = $("#workout-pick");
  const ps = planSession();
  if (settings.workoutId === "plan" ? !ps : !workouts.some(w => w.id === settings.workoutId)) settings.workoutId = "free";
  pick.innerHTML = (ps ? `<option value="plan">Plan: ${esc(ps.planName)}: Week ${ps.week} · ${esc(ps.title)}</option>` : "") +
    `<option value="free">Free run (just time me)</option>` +
    workouts.map(w => `<option value="${w.id}">${esc(w.name)}</option>`).join("");
  pick.value = settings.workoutId;

  const w = settings.workoutId === "plan" ? ps.w : workouts.find(x => x.id === settings.workoutId);
  $("#workout-preview").innerHTML = w ? flattenGrouped(w).map(t => `<li>${esc(t)}</li>`).join("") : "";
  const g = goalNow();
  $("#goal-val").textContent = g ? `${fmtPace(g)} /km` : "none";
  $("#goal-note").textContent = !g ? "Tap to set a pace and get an alert when you drift off it."
    : w ? "For the running parts. Warm-ups, rests and walks are left out." : "";

  if (settings.mode === "gps") startGps(); else stopGps();
  renderGpsStatus();
}

function renderGpsStatus() {
  $("#gps-status").textContent = settings.mode !== "gps" ? ""
    : gpsInfo.err ? gpsInfo.err
    : gpsInfo.acc == null ? "Finding GPS…"
    : gpsInfo.acc > 35 ? `GPS is weak (±${gpsInfo.acc} m). Head outside for a better signal.`
    : `GPS ready (±${gpsInfo.acc} m)`;
}

function flattenGrouped(w) {
  const out = [];
  if (w.warm) out.push(describeStep(w.warm));
  const main = w.main.map(describeStep).join(", then ");
  out.push(w.reps > 1 ? `${w.reps} × (${main})` : main);
  if (w.cool) out.push(describeStep(w.cool));
  return out;
}

/* ---------------- Workouts tab ---------------- */

function renderPlans() {
  const ps = planSession();
  const active = plan && PLANS.find(x => x.id === plan.id);
  let html = "";
  if (active) {
    const pct = Math.round(plan.next / active.sessions.length * 100);
    html += `<div class="card plan-card">
      <div class="plan-top"><b>${esc(active.name)}</b><span class="muted small">${plan.next} of ${active.sessions.length} runs</span></div>
      <div class="bar"><div style="width:${pct}%"></div></div>
      ${ps ? `<p class="plan-next">Week ${ps.week} of ${active.weeks} · ${esc(ps.title)} <span class="muted small">(run ${ps.n} of ${ps.perWeek} this week)</span></p>
        <ol class="step-preview">${flattenGrouped(ps.w).map(t => `<li>${esc(t)}</li>`).join("")}</ol>
        <div class="row end"><button type="button" class="small-btn primary" id="plan-go">Do it now</button>
        <button type="button" class="small-btn" id="plan-skip">Skip</button><span class="grow"></span>
        <button type="button" class="small-btn danger" id="plan-stop">Stop plan</button></div>`
      : `<p>🎉 Plan finished. Well done!</p><div class="row end"><button type="button" class="small-btn" id="plan-stop">Close plan</button></div>`}
    </div>`;
  }
  html += `<h3>${active ? "Other plans" : "Training plans"}</h3>` + PLANS.filter(p => !active || p.id !== active.id).map(p => `
    <div class="item plan-item">
      <div class="main"><div class="title">${esc(p.name)}</div><div class="sub">${esc(p.blurb)}</div></div>
      <button type="button" class="small-btn" data-plan="${p.id}">Start</button>
    </div>`).join("");
  $("#plans").innerHTML = html;
}

function renderWorkouts() {
  renderPlans();
  $("#workout-list").innerHTML = workouts.map(w => `
    <div class="item" data-id="${w.id}">
      <button type="button" class="edit">
        <div class="main"><div class="title">${esc(w.name)}</div><div class="sub">${esc(workoutSummary(w))}</div></div>
        <span class="side small">Edit</span>
      </button>
      <button type="button" class="pace-chip${w.pace ? " set" : ""}" aria-label="Goal pace">${w.pace ? fmtPace(w.pace) + " /km" : "Set pace"}</button>
    </div>`).join("") || `<p class="muted">No workouts yet.</p>`;
}

let editing = null;
const UNITS = [["min", "time", 60], ["sec", "time", 1], ["km", "dist", 1000], ["m", "dist", 1]];

function stepRow(s, { fixedKind, allowOff } = {}) {
  const unit = !s ? "off" : s.by === "time" ? (s.amount % 60 === 0 ? "min" : "sec") : (s.amount % 1000 === 0 || s.amount > 1000 ? "km" : "m");
  const factor = (UNITS.find(u => u[0] === unit) || [0, 0, 1])[2];
  const amt = s ? +(s.amount / factor).toFixed(2) : "";
  const kindSel = fixedKind
    ? `<select disabled><option>${KINDS[fixedKind]}</option></select>`
    : `<select class="k">${Object.entries(KINDS).filter(([k]) => k !== "warmup" && k !== "cooldown").map(([k, v]) => `<option value="${k}" ${s && s.kind === k ? "selected" : ""}>${v}</option>`).join("")}</select>`;
  const pace = fixedKind ? "" : `<input class="p" inputmode="decimal" placeholder="Target pace, e.g. 5:00 (optional)" value="${s && s.pace ? fmtPace(s.pace) : ""}">`;
  return `<div class="step-row" data-fixed="${fixedKind || ""}">
    ${kindSel}
    <input class="a" type="number" inputmode="decimal" min="0" step="any" value="${amt}" placeholder="0">
    <select class="u">${allowOff ? `<option value="off" ${unit === "off" ? "selected" : ""}>off</option>` : ""}${UNITS.map(u => `<option ${u[0] === unit ? "selected" : ""}>${u[0]}</option>`).join("")}</select>
    ${allowOff ? "<span></span>" : `<button type="button" class="x" aria-label="Remove step">×</button>`}
    ${pace}
  </div>`;
}

function readRow(row) {
  const unit = row.querySelector(".u").value;
  const amount = parseFloat(row.querySelector(".a").value);
  if (unit === "off" || !(amount > 0)) return null;
  const [, by, factor] = UNITS.find(u => u[0] === unit);
  const kind = row.dataset.fixed || row.querySelector(".k").value;
  const out = { kind, by, amount: Math.round(amount * factor) };
  const pe = row.querySelector(".p");
  const pace = pe && parsePace(pe.value);
  if (pace) out.pace = pace;
  return out;
}

function readEditor() {
  return {
    id: editing ? editing.id : uid(),
    name: $("#ed-name").value.trim() || "My workout",
    warm: readRow($("#ed-warm .step-row")),
    main: $$("#ed-main .step-row").map(readRow).filter(Boolean),
    reps: Math.max(1, Math.min(50, parseInt($("#ed-reps").value, 10) || 1)),
    cool: readRow($("#ed-cool .step-row")),
    ...(editing && editing.pace ? { pace: editing.pace } : {}),
  };
}

function updateEditorTotal() {
  const w = readEditor();
  $("#ed-total").textContent = w.main.length ? `Total: ${workoutSummary(w)}` : "Add at least one step to the main set.";
}

function openEditor(w) {
  editing = w || null;
  $("#editor-title").textContent = w ? "Edit workout" : "New workout";
  $("#ed-name").value = w ? w.name : "";
  $("#ed-warm").innerHTML = stepRow(w ? w.warm : step("warmup", "time", 600), { fixedKind: "warmup", allowOff: true });
  $("#ed-main").innerHTML = (w ? w.main : [step("run", "dist", 1000), step("rest", "time", 120)]).map(s => stepRow(s)).join("");
  $("#ed-reps").value = w ? w.reps : 4;
  $("#ed-cool").innerHTML = stepRow(w ? w.cool : step("cooldown", "time", 600), { fixedKind: "cooldown", allowOff: true });
  $("#ed-delete").classList.toggle("hidden", !w);
  updateEditorTotal();
  $("#editor").showModal();
}

/* ---------------- History tab ---------------- */

function renderHistory() {
  const hist = load("history", []);
  const weekStart = new Date(); weekStart.setHours(0, 0, 0, 0);
  weekStart.setDate(weekStart.getDate() - ((weekStart.getDay() + 6) % 7)); // Monday
  const week = hist.filter(r => r.date >= weekStart.getTime());
  const sum = a => a.reduce((t, r) => t + r.m, 0);
  $("#totals").innerHTML = `
    <div><b>${fmtKm(sum(week))}</b><span>km this week</span></div>
    <div><b>${hist.length}</b><span>runs</span></div>
    <div><b>${Math.round(sum(hist) / 1000)}</b><span>km total</span></div>`;
  const pb = bestRecords(hist);
  const tile = (label, val, date) => `<div><b>${val}</b><span>${label}</span>${date ? `<small>${new Date(date).toLocaleDateString(undefined, { day: "numeric", month: "short" })}</small>` : ""}</div>`;
  $("#pbs").innerHTML = hist.length ? `<h3>Personal bests</h3><div class="pb-grid">
    ${tile("Fastest 1 km", pb[1] ? fmtTime(pb[1].ms) : "–", pb[1] && pb[1].date)}
    ${tile("Fastest 5 km", pb[5] ? fmtTime(pb[5].ms) : "–", pb[5] && pb[5].date)}
    ${tile("Fastest 10 km", pb[10] ? fmtTime(pb[10].ms) : "–", pb[10] && pb[10].date)}
    ${tile("Longest run", pb.longest ? fmtKm(pb.longest.m) + " km" : "–", pb.longest && pb.longest.date)}
  </div>` : "";
  $("#pbs").classList.toggle("hidden", !hist.length);
  renderWeekly(hist, weekStart);

  $("#history-list").innerHTML = hist.map(r => {
    const d = new Date(r.date);
    return `<button class="item" data-id="${r.id}">
      <div class="main"><div class="title">${fmtKm(r.m)} km · ${fmtTime(r.ms)}</div>
      <div class="sub">${d.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" })}${r.workout ? " · " + esc(r.workout) : ""}</div></div>
      <div class="side">${fmtPace(paceOf(r.ms, r.m))}<div class="sub">/km</div></div>
    </button>`;
  }).join("") || `<p class="muted">Your runs will show up here.</p>`;
}

// Bar chart of km per week, last 8 weeks. Tap a bar to see its number.
function renderWeekly(hist, weekStart) {
  const DAY = 86400000, weeks = [];
  for (let i = 7; i >= 0; i--) {
    const start = new Date(weekStart); start.setDate(start.getDate() - 7 * i);
    const end = new Date(start); end.setDate(end.getDate() + 7);
    weeks.push({ start, km: hist.filter(r => r.date >= start && r.date < end).reduce((t, r) => t + r.m, 0) / 1000 });
  }
  const max = Math.max(1, ...weeks.map(w => w.km));
  const lbl = d => d.toLocaleDateString(undefined, { day: "numeric", month: "short" });
  $("#weekly").innerHTML = `<h3>Km per week</h3>
    <p class="muted small" id="week-cap">This week: <b>${weeks[7].km.toFixed(1)} km</b></p>
    <div class="chart" role="img" aria-label="Kilometres per week for the last 8 weeks">
      ${weeks.map((w, i) => `<button type="button" class="col${i === 7 ? " now" : ""}" data-cap="Week of ${lbl(w.start)}: ${w.km.toFixed(1)} km" title="${lbl(w.start)}: ${w.km.toFixed(1)} km">
        <span class="bar-v" style="height:${w.km ? Math.max(3, w.km / max * 100) : 0}%"></span></button>`).join("")}
    </div>
    <div class="chart-x"><span>${lbl(weeks[0].start)}</span><span>This week</span></div>
    <table class="sr-only"><tr><th>Week of</th><th>km</th></tr>${weeks.map(w => `<tr><td>${lbl(w.start)}</td><td>${w.km.toFixed(1)}</td></tr>`).join("")}</table>`;
  $("#weekly").classList.toggle("hidden", !hist.length);
}

let viewing = null;

/* ---------------- Events ---------------- */

$("#tabs").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  $$("#tabs button").forEach(x => x.classList.toggle("on", x === b));
  $$(".tab").forEach(t => t.classList.toggle("hidden", t.id !== "tab-" + b.dataset.tab));
  if (b.dataset.tab === "run") renderSetup();
  if (b.dataset.tab === "workouts") renderWorkouts();
  if (b.dataset.tab === "history") renderHistory();
  if (b.dataset.tab !== "run" && !run) stopGps();
});

$("#mode-seg").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  settings.mode = b.dataset.mode; saveSettings(); renderSetup();
});
$("#workout-pick").addEventListener("change", e => { settings.workoutId = e.target.value; saveSettings(); renderSetup(); });

$("#start-btn").addEventListener("click", beginCountdown);
$("#cd-skip").addEventListener("click", () => endCountdown(true));
$("#cd-cancel").addEventListener("click", () => endCountdown(false));
$("#goal-btn").addEventListener("click", () => {
  const ps = settings.workoutId === "plan" && planSession();
  const w = workouts.find(x => x.id === settings.workoutId);
  openPacePicker(goalNow(), ps ? `For your ${ps.planName} plan runs.` : w ? `For "${w.name}".` : "For your free runs.", setGoalNow);
});
$("#plans").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.dataset.plan) {
    if (plan && planSession() && !confirm("Start this plan instead? Your progress on the current plan will be lost.")) return;
    plan = { id: b.dataset.plan, next: 0 }; savePlan();
    settings.workoutId = "plan"; saveSettings();
  } else if (b.id === "plan-go") {
    settings.workoutId = "plan"; saveSettings();
    $('#tabs [data-tab="run"]').click();
    return;
  } else if (b.id === "plan-skip") {
    plan.next++; savePlan();
  } else if (b.id === "plan-stop") {
    if (planSession() && !confirm("Stop this plan? Your progress will be lost.")) return;
    plan = null; savePlan();
    if (settings.workoutId === "plan") { settings.workoutId = "free"; saveSettings(); }
  }
  renderPlans();
});
$("#weekly").addEventListener("click", e => {
  const b = e.target.closest(".col"); if (!b) return;
  $$("#weekly .col").forEach(x => x.classList.toggle("sel", x === b));
  $("#week-cap").textContent = b.dataset.cap;
});
$("#pause-btn").addEventListener("click", () => { if (!locked) pauseResume(); });
$("#lap-btn").addEventListener("click", () => { if (!locked) lapPressed(); });
$("#finish-btn").addEventListener("click", () => { if (!locked) finishRun(); });
$("#done-btn").addEventListener("click", () => { show("setup"); renderSetup(); });

$("#workout-list").addEventListener("click", e => {
  const item = e.target.closest(".item"); if (!item) return;
  const w = workouts.find(x => x.id === item.dataset.id); if (!w) return;
  if (e.target.closest(".pace-chip")) {
    openPacePicker(w.pace, `For "${w.name}". Used for the running parts; warm-ups, rests and walks are left out.`, v => {
      if (v) w.pace = v; else delete w.pace;
      save("workouts", workouts);
      renderWorkouts();
    });
  } else if (e.target.closest(".edit")) openEditor(w);
});
$("#new-workout-btn").addEventListener("click", () => openEditor(null));
$("#ed-add").addEventListener("click", () => {
  $("#ed-main").insertAdjacentHTML("beforeend", stepRow(step("easy", "time", 60)));
  updateEditorTotal();
});
$("#ed-main").addEventListener("click", e => {
  if (e.target.closest(".x")) { e.target.closest(".step-row").remove(); updateEditorTotal(); }
});
$("#editor").addEventListener("input", updateEditorTotal);
$("#editor").addEventListener("change", updateEditorTotal);
$("#ed-cancel").addEventListener("click", () => $("#editor").close());
$("#ed-delete").addEventListener("click", () => {
  if (!editing || !confirm(`Delete "${editing.name}"?`)) return;
  workouts = workouts.filter(w => w.id !== editing.id);
  save("workouts", workouts);
  $("#editor").close();
  renderWorkouts();
});
$("#editor-form").addEventListener("submit", e => {
  const w = readEditor();
  if (!w.main.length) { e.preventDefault(); updateEditorTotal(); return; }
  const i = workouts.findIndex(x => x.id === w.id);
  if (i >= 0) workouts[i] = w; else workouts.push(w);
  save("workouts", workouts);
  renderWorkouts();
});

$("#history-list").addEventListener("click", e => {
  const b = e.target.closest(".item"); if (!b) return;
  viewing = load("history", []).find(r => r.id === b.dataset.id);
  if (!viewing) return;
  $("#details-body").innerHTML = runDetailsHtml(viewing);
  mountMap($("#details-body"), viewing);
  $("#details").showModal();
});
$("#details-close").addEventListener("click", () => $("#details").close());
$("#details-delete").addEventListener("click", () => {
  if (!viewing || !confirm("Delete this run?")) return;
  save("history", load("history", []).filter(r => r.id !== viewing.id));
  $("#details").close();
  renderHistory();
});

// Settings
$$(".seg[data-key]").forEach(seg => {
  const k = seg.dataset.key;
  const mark = () => {
    seg.querySelectorAll("button").forEach(b => b.classList.toggle("on", b.dataset.v === String(settings[k])));
    $("#tol-lbl").textContent = settings.paceTol;
  };
  mark();
  seg.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    settings[k] = k === "paceTol" ? +b.dataset.v : b.dataset.v;
    saveSettings(); mark();
    if (k === "alertSound") { unlockAudio(); playAlert("slow"); }
  });
});
$("#test-slow").addEventListener("click", () => {
  unlockAudio(); playAlert("slow");
  if (settings.alertVoice) setTimeout(() => speak("Speed up. Pace 5 minutes 20. Goal 5 minutes."), 900);
});
$("#test-fast").addEventListener("click", () => {
  unlockAudio(); playAlert("fast");
  if (settings.alertVoice) setTimeout(() => speak("Ease off. Pace 4 minutes 40. Goal 5 minutes."), 900);
});
for (const k of ["voice", "beep", "autolap", "wake", "autolock", "alertVoice"]) {
  const el = $("#set-" + k);
  el.checked = settings[k];
  el.addEventListener("change", () => { settings[k] = el.checked; saveSettings(); });
}
$$("#voice-every button").forEach(b => b.classList.toggle("on", b.dataset.v === settings.every));
$("#voice-every").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  settings.every = b.dataset.v; saveSettings();
  $$("#voice-every button").forEach(x => x.classList.toggle("on", x === b));
});
/* ---------------- Backup ---------------- */

function renderBackupInfo() {
  const n = load("history", []).length, last = load("lastBackup", null);
  $("#backup-info").textContent = `${n} ${n === 1 ? "run" : "runs"} saved on this phone. ` + (last
    ? `Last backup: ${new Date(last).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })}.`
    : "No backup yet. Save one now and then, so a new phone or cleared browser doesn't wipe your runs.");
}

async function saveBackup() {
  const data = {
    app: "pace-pocket", version: 1, savedAt: Date.now(),
    history: load("history", []), workouts, plan, settings,
  };
  const name = `pace-pocket-backup-${new Date().toISOString().slice(0, 10)}.json`;
  const file = new File([JSON.stringify(data)], name, { type: "application/json" });
  const done = how => { save("lastBackup", Date.now()); renderBackupInfo(); $("#backup-msg").textContent = how; };
  try {
    // Phones: open the share sheet so you can save it to Files / Drive / iCloud or email it to yourself.
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], title: "Pace Pocket backup" });
      return done("✅ Backup shared. Keep it somewhere safe, like Files, Google Drive, iCloud or an email to yourself.");
    }
  } catch (e) {
    if (e && e.name === "AbortError") { $("#backup-msg").textContent = "Backup cancelled."; return; }
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(file);
  a.download = name;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  done(`✅ Saved ${name} to your downloads.`);
}

async function restoreBackup(file) {
  const msg = $("#backup-msg");
  let data;
  try { data = JSON.parse(await file.text()); } catch { msg.textContent = "❌ That file isn't a Pace Pocket backup."; return; }
  if (!data || data.app !== "pace-pocket" || !Array.isArray(data.history)) { msg.textContent = "❌ That file isn't a Pace Pocket backup."; return; }

  const hist = load("history", []);
  const have = new Set(hist.map(r => r.id));
  const newRuns = data.history.filter(r => r && r.id && typeof r.ms === "number" && typeof r.m === "number" && !have.has(r.id));
  const haveW = new Set(workouts.map(w => w.id));
  const newW = (Array.isArray(data.workouts) ? data.workouts : []).filter(w => w && w.id && Array.isArray(w.main) && !haveW.has(w.id));
  const takePlan = !plan && data.plan && PLANS.some(p => p.id === data.plan.id);

  if (!newRuns.length && !newW.length && !takePlan) { msg.textContent = "Nothing new in that backup. Everything in it is already here."; return; }
  const parts = [];
  if (newRuns.length) parts.push(`${newRuns.length} ${newRuns.length === 1 ? "run" : "runs"}`);
  if (newW.length) parts.push(`${newW.length} ${newW.length === 1 ? "workout" : "workouts"}`);
  if (takePlan) parts.push("your training plan");
  if (!confirm(`Add ${parts.join(", ")} from this backup? Nothing already on this phone will be removed.`)) return;

  save("history", [...hist, ...newRuns].sort((a, b) => b.date - a.date));
  if (newW.length) { workouts = [...workouts, ...newW]; save("workouts", workouts); }
  if (takePlan) { plan = { id: data.plan.id, next: Math.max(0, data.plan.next | 0) }; savePlan(); }
  msg.textContent = `✅ Added ${parts.join(", ")}.`;
  renderBackupInfo();
}

$("#backup-save").addEventListener("click", saveBackup);
$("#backup-load").addEventListener("click", () => $("#backup-file").click());
$("#backup-file").addEventListener("change", e => {
  const f = e.target.files[0];
  e.target.value = "";
  if (f) restoreBackup(f);
});
$('#tabs [data-tab="settings"]').addEventListener("click", () => { $("#backup-msg").textContent = ""; renderBackupInfo(); });
renderBackupInfo();

$("#test-voice").addEventListener("click", () => {
  unlockAudio(); beep(880, 150, 2);
  const was = settings.voice; settings.voice = true;
  speak("1 kilometre. Time 5 minutes 12 seconds. Average pace 5 minutes 12.");
  settings.voice = was;
});

/* ---------------- Start up ---------------- */

setInterval(() => {
  if (!run) return;
  checkTimeStep();
  checkPace();
  render();
}, 250);
setInterval(persist, 3000);
window.addEventListener("pagehide", persist);

if (run) {
  // Came back to a run in progress (page reloaded or phone closed the tab)
  if (run.mode === "gps") startGps();
  run.last = null;
  run.path = run.path || [];
  run.pbSaid = run.pbSaid || {};
  run.pbBefore = run.pbBefore || {};
  run.longestBefore = run.longestBefore || 0;
  show("live");
  if (run.resumedAt) keepAwake(true);
  render();
} else {
  show("setup");
  renderSetup();
}

if ("serviceWorker" in navigator && location.protocol !== "file:") {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}
