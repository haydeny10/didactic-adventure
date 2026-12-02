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

let workouts = load("workouts", null);
if (!workouts) { workouts = PRESETS; save("workouts", workouts); }

function describeStep(s) {
  const amt = s.by === "time" ? fmtTime(s.amount * 1000) : fmtDist(s.amount);
  return `${KINDS[s.kind] || s.kind} · ${amt}`;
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
  return `${steps.length} steps · ${bits.join(" + ")}`;
}

/* ---------------- Settings ---------------- */

const settings = Object.assign(
  { voice: true, beep: true, autolap: true, wake: true, duck: true, every: "km", mode: "gps", workoutId: "free" },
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
let speakId = 0;
function speak(text) {
  if (!settings.voice || !("speechSynthesis" in window)) return;
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 1.05;
    const id = ++speakId;
    duckVideo(true);
    u.onend = u.onerror = () => { if (id === speakId) duckVideo(false); };
    speechSynthesis.speak(u);
  } catch {}
}

/* ---------------- Screen wake lock ---------------- */

let wakeLock = null;
async function keepAwake(on) {
  try {
    if (on && settings.wake && "wakeLock" in navigator) {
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
  if (!last) { run.last = pt; return; }
  const d = haversine(last, pt);
  const dt = (pt.t - last.t) / 1000;
  if (dt > 0 && d / dt > 10) { run.last = pt; return; } // a GPS jump, not you (over 36 km/h)
  if (d < 4) return; // standing still / GPS wobble

  run.dist += d;
  run.last = pt;
  const now = elapsed();
  run.recent.push({ t: now, d: run.dist });
  while (run.recent.length > 2 && now - run.recent[0].t > 40000) run.recent.shift();

  // Auto-lap at every full km
  if (settings.autolap) {
    while (run.dist - run.lapStartM >= 1000) addLap(true, 1000);
  }
  afterDistanceChange();
}

/* ---------------- The run ---------------- */

let run = load("active", null); // survives a page reload mid-run

function elapsed() {
  if (!run) return 0;
  return run.accMs + (run.resumedAt ? Date.now() - run.resumedAt : 0);
}

function startRun() {
  unlockAudio();
  const w = workouts.find(x => x.id === settings.workoutId);
  run = {
    id: uid(),
    startedAt: Date.now(),
    mode: settings.mode,
    workoutName: w ? w.name : "",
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
  while (run.dist >= (run.kmMarks.length + 1) * 1000) run.kmMarks.push(now);

  if (run.dist >= run.nextVoiceM) {
    const step = settings.every === "half" ? 500 : 1000;
    while (run.nextVoiceM <= run.dist) run.nextVoiceM += step;
    const km = run.kmMarks.length;
    const lastKm = km ? run.kmMarks[km - 1] - (km > 1 ? run.kmMarks[km - 2] : 0) : 0;
    const whole = Math.floor(run.dist / step) * step;
    let msg = `${sayDist(whole)}. Time ${sayDuration(now / 1000)}.`;
    if (km && whole % 1000 === 0) msg += ` Last kilometre ${sayPace(lastKm / 1000)}.`;
    msg += ` Average pace ${sayPace(paceOf(now, run.dist))}.`;
    if (!currentStep() || currentStep().by !== "dist") speak(msg);
  }

  const s = currentStep();
  if (s && s.by === "dist" && (run.dist - run.stepStartM >= s.amount - 0.5 || (fromTap && run.mode === "manual"))) nextStep();
}

function currentStep() {
  return run && run.steps[run.stepIdx];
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
  };
  const hist = load("history", []);
  if (total > 5000) { hist.unshift(record); save("history", hist); }
  run = null;
  save("active", null);
  stopGps();
  keepAwake(false);
  speak(`Run saved. ${sayDist(record.m)} in ${sayDuration(record.ms / 1000)}.`);
  $("#summary-body").innerHTML = runDetailsHtml(record);
  show("summary");
  render();
}

function persist() { if (run) save("active", run); }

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
  $("#s-dist").textContent = fmtKm(run.dist);
  $("#s-avg").textContent = fmtPace(paceOf(now, run.dist));
  $("#s-lap").textContent = fmtTime(now - run.lapStartMs);
  $("#s-lap-unit").textContent = run.mode === "gps" ? `${fmtDist(run.dist - run.lapStartM)} this lap` : "since last tap";
  $("#s-now-label").textContent = run.mode === "gps" ? "Pace now" : "Last km pace";
  $("#s-now").textContent = fmtPace(currentPace());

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
    ${r.laps.length ? `<h3>Laps</h3><table class="laps"><thead><tr><th>#</th><th>Dist</th><th>Time</th><th>Pace</th></tr></thead><tbody>${lapRows(r.laps)}</tbody></table>` : ""}`;
}

/* ---------------- Setup screen ---------------- */

function renderSetup() {
  $$("#mode-seg button").forEach(b => b.classList.toggle("on", b.dataset.mode === settings.mode));
  $("#mode-help").textContent = settings.mode === "gps"
    ? "Your phone's GPS measures the distance. It laps every km by itself, and you can tap Lap any time."
    : "No GPS. Tap +1 km each time you pass a kilometre marker (great for a track or a marked path). Your pace comes from your taps.";

  const pick = $("#workout-pick");
  if (!workouts.some(w => w.id === settings.workoutId)) settings.workoutId = "free";
  pick.innerHTML = `<option value="free">Free run (just time me)</option>` +
    workouts.map(w => `<option value="${w.id}">${esc(w.name)}</option>`).join("");
  pick.value = settings.workoutId;

  const w = workouts.find(x => x.id === settings.workoutId);
  $("#workout-preview").innerHTML = w ? flattenGrouped(w).map(t => `<li>${esc(t)}</li>`).join("") : "";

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

function renderWorkouts() {
  $("#workout-list").innerHTML = workouts.map(w => `
    <button class="item" data-id="${w.id}">
      <div class="main"><div class="title">${esc(w.name)}</div><div class="sub">${esc(workoutSummary(w))}</div></div>
      <div class="side">✏️</div>
    </button>`).join("") || `<p class="muted">No workouts yet.</p>`;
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
  return `<div class="step-row" data-fixed="${fixedKind || ""}">
    ${kindSel}
    <input class="a" type="number" inputmode="decimal" min="0" step="any" value="${amt}" placeholder="0">
    <select class="u">${allowOff ? `<option value="off" ${unit === "off" ? "selected" : ""}>off</option>` : ""}${UNITS.map(u => `<option ${u[0] === unit ? "selected" : ""}>${u[0]}</option>`).join("")}</select>
    ${allowOff ? "<span></span>" : `<button type="button" class="x" aria-label="Remove step">×</button>`}
  </div>`;
}

function readRow(row) {
  const unit = row.querySelector(".u").value;
  const amount = parseFloat(row.querySelector(".a").value);
  if (unit === "off" || !(amount > 0)) return null;
  const [, by, factor] = UNITS.find(u => u[0] === unit);
  const kind = row.dataset.fixed || row.querySelector(".k").value;
  return { kind, by, amount: Math.round(amount * factor) };
}

function readEditor() {
  return {
    id: editing ? editing.id : uid(),
    name: $("#ed-name").value.trim() || "My workout",
    warm: readRow($("#ed-warm .step-row")),
    main: $$("#ed-main .step-row").map(readRow).filter(Boolean),
    reps: Math.max(1, Math.min(50, parseInt($("#ed-reps").value, 10) || 1)),
    cool: readRow($("#ed-cool .step-row")),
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
  $("#history-list").innerHTML = hist.map(r => {
    const d = new Date(r.date);
    return `<button class="item" data-id="${r.id}">
      <div class="main"><div class="title">${fmtKm(r.m)} km · ${fmtTime(r.ms)}</div>
      <div class="sub">${d.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" })}${r.workout ? " · " + esc(r.workout) : ""}</div></div>
      <div class="side">${fmtPace(paceOf(r.ms, r.m))}<div class="sub">/km</div></div>
    </button>`;
  }).join("") || `<p class="muted">Your runs will show up here.</p>`;
}

let viewing = null;

/* ---------------- YouTube player ---------------- */

// Plays YouTube inside the app, so it keeps going while you look at your run.
let yt = null, ytApi = null, ytVol = null;

function parseYouTube(link) {
  let u;
  try { u = new URL(link.trim().startsWith("http") ? link.trim() : "https://" + link.trim()); } catch { return null; }
  if (!/(^|\.)(youtube\.com|youtu\.be|youtube-nocookie\.com)$/.test(u.hostname)) return null;
  let id = u.searchParams.get("v");
  if (u.hostname.endsWith("youtu.be")) id = u.pathname.slice(1).split("/")[0];
  const m = u.pathname.match(/^\/(shorts|live|embed)\/([\w-]{6,})/);
  if (m && m[2] !== "videoseries") id = m[2];
  const list = u.searchParams.get("list");
  if (id && !/^[\w-]{6,20}$/.test(id)) id = null;
  if (!id && !list) return null;
  return { id, list: list && /^[\w-]+$/.test(list) ? list : null };
}

function loadYouTubeApi() {
  if (ytApi) return ytApi;
  ytApi = new Promise((resolve, reject) => {
    if (window.YT && window.YT.Player) return resolve();
    window.onYouTubeIframeAPIReady = resolve;
    const s = document.createElement("script");
    s.src = "https://www.youtube.com/iframe_api";
    s.onerror = () => { ytApi = null; reject(); };
    document.head.append(s);
  });
  return ytApi;
}

function ytMessage(text) {
  $("#yt-msg").textContent = text || "";
  $("#yt-msg").classList.toggle("hidden", !text);
}

async function playYouTube(link) {
  const v = parseYouTube(link);
  if (!v) { ytMessage("That doesn't look like a YouTube link. Copy it from YouTube's Share button."); return; }
  ytMessage("Loading…");
  try { await loadYouTubeApi(); } catch { ytMessage("Couldn't reach YouTube. Check your internet connection."); return; }
  ytMessage("");
  if (yt) { try { yt.destroy(); } catch {} }
  $("#yt-wrap").innerHTML = '<div id="yt-player"></div>';
  $("#yt-wrap").classList.remove("hidden");
  $("#media-size").classList.remove("hidden");
  const vars = { playsinline: 1, rel: 0, modestbranding: 1 };
  if (v.list) { vars.list = v.list; vars.listType = "playlist"; }
  yt = new YT.Player("yt-player", {
    host: "https://www.youtube-nocookie.com",
    videoId: v.id || undefined,
    playerVars: vars,
    events: {
      onReady: e => { try { e.target.playVideo(); } catch {} },
      onError: e => ytMessage(e.data === 101 || e.data === 150
        ? "The owner of this video doesn't allow it to play outside YouTube. Try another video or a playlist."
        : "This video couldn't play. Try another link."),
    },
  });
  // Remember it for next time
  const recent = load("ytRecent", []).filter(r => r.link !== link.trim());
  recent.unshift({ link: link.trim(), at: Date.now() });
  save("ytRecent", recent.slice(0, 5));
  renderRecent();
}

function renderRecent() {
  const recent = load("ytRecent", []);
  $("#yt-recent").innerHTML = recent.map((r, i) => {
    const v = parseYouTube(r.link) || {};
    const label = v.list && !v.id ? "Playlist" : "Video";
    return `<button type="button" data-i="${i}">▶ ${label} ${i + 1} · ${new Date(r.at).toLocaleDateString(undefined, { day: "numeric", month: "short" })}</button>`;
  }).join("");
}

// Turn the video down while the voice is talking, then back up.
function duckVideo(down) {
  if (!yt || !settings.duck || typeof yt.getVolume !== "function") return;
  try {
    if (down) {
      if (ytVol === null) ytVol = yt.getVolume();
      yt.setVolume(Math.round(ytVol * 0.25));
    } else if (ytVol !== null) {
      yt.setVolume(ytVol);
      ytVol = null;
    }
  } catch {}
}

$("#yt-form").addEventListener("submit", e => {
  e.preventDefault();
  const link = $("#yt-link").value;
  if (link.trim()) { playYouTube(link); $("#yt-link").value = ""; }
});
$("#yt-recent").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  const r = load("ytRecent", [])[+b.dataset.i];
  if (r) playYouTube(r.link);
});
$("#media-size").addEventListener("click", () => {
  const small = $("#yt-wrap").classList.toggle("small");
  $("#media-size").textContent = small ? "Bigger" : "Smaller";
});
renderRecent();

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

$("#start-btn").addEventListener("click", startRun);
$("#pause-btn").addEventListener("click", pauseResume);
$("#lap-btn").addEventListener("click", lapPressed);
$("#finish-btn").addEventListener("click", finishRun);
$("#done-btn").addEventListener("click", () => { show("setup"); renderSetup(); });

$("#workout-list").addEventListener("click", e => {
  const b = e.target.closest(".item"); if (b) openEditor(workouts.find(w => w.id === b.dataset.id));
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
for (const k of ["voice", "beep", "autolap", "wake", "duck"]) {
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
  render();
}, 250);
setInterval(persist, 3000);
window.addEventListener("pagehide", persist);

if (run) {
  // Came back to a run in progress (page reloaded or phone closed the tab)
  if (run.mode === "gps") startGps();
  run.last = null;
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
