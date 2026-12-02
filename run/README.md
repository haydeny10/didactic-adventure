# Pace Pocket 🏃

A running timer for your phone, for people who don't wear a watch.

## What it does

- **Big timer** you can read at a glance while running.
- **Distance and average pace per km**, plus your pace right now and the time for the current km.
- **Laps**
  - **GPS mode:** laps every km by itself (you can turn that off), and the **Lap** button splits any time you like.
  - **"I tap each km" mode:** no GPS. Tap **+1 km** each time you pass a km marker (track, park run path, marked trail). Pace comes from your taps.
- **Workout programs**: warm-up, a main set repeated as many times as you like, and a cool-down. Steps can be by time (min/sec) or distance (km/m). Comes with 6 ready-made workouts (km repeats, 400s, tempo, run/walk, pyramid, easy run), and you can make your own.
- **Voice and beeps** so you don't have to look: it tells you each km (or every 500 m) with your time and pace, announces each workout step, and beeps 3-2-1 before a step ends.
- **10-second countdown** after you tap Start (with Start now / Cancel), so you can get set.
- **Goal pace** 🎯: set one with the 🎯 button on the Run screen or on any workout (▲/▼ arrows, no typing). It applies to the running parts of a workout, not warm-ups, rests or walks. A coloured bar shows *Speed up* / *Ease off* / *On target*.
- **Off-pace alert**: a 🔔 bell, ⏰ alarm or beep goes off when you're more than 10 seconds per km off your goal (5, 10 or 15 s, your choice). Too slow = two high rings, too fast = one low ring. Repeats every 30 s, every minute or just once while you're off pace, and the voice can say "speed up" / "ease off" too.
- **Personal bests**: fastest 1 km, 5 km and 10 km, and your longest run. The voice tells you the moment you beat one, and the summary shows what you broke.
- **Km per week** chart for the last 8 weeks.
- **Route map** after every GPS run (a street map when you're online, an outline when you're not).
- **Training plans**: *Beginner 5K* (9 weeks), *Faster 5K* (6 weeks) and *10K in 8 weeks*. Today's session shows up on the Run screen and the plan moves on when you finish it.
- **Button lock**: tap 🔒 Lock and Pause / Lap / Finish are covered so bumps can't press them, while your numbers stay on screen. Hold for a second to unlock. Can switch on automatically when a run starts (Settings).
- **Backup**: Settings → *Save backup* makes a file to keep in Files, Google Drive or iCloud (or email to yourself). *Restore* adds the runs, workouts and plan from a backup without removing anything.
- **Pocket mode**: a black, locked screen while GPS and the voice keep going. Hold the lock to get back.
- **Keeps the screen on** while you run.
- **Plays nicely with your music.** The app never stops music, podcasts or YouTube (with Premium) playing in other apps. Its beeps mix in on top, and the voice only dips your music for a moment. (On iPhone, beeps follow the silent switch.)
- **History** of every run with laps, fastest km and weekly total.
- If the page reloads mid-run, the run carries on where it was.

Everything is saved on your phone only.

## Put it on your phone

1. Host it with GitHub Pages (repo **Settings → Pages**, pick the branch and `/ (root)`). The app is then at `https://<your-username>.github.io/didactic-adventure/run/`.
2. Open that link on your phone and allow location when asked.
3. **iPhone:** Safari → Share → *Add to Home Screen*. **Android:** Chrome → ⋮ → *Install app*.

GPS needs the page served over https (GitHub Pages is fine).

## Tips

- Keep the app open on screen while you run. Phones pause GPS for web apps when the screen is locked or you switch apps, so distance can be missed while it's hidden. The timer itself keeps counting either way.
- Wait for "GPS ready" before you tap Start for a more accurate first km.

## Run it on a computer

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000/run/ from the repo folder.
