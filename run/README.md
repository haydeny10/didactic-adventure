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
- **Keeps the screen on** while you run.
- **Plays nicely with your music.** The app never stops music or podcasts playing in other apps. Its beeps mix in on top, and the voice only dips your music for a moment. (On iPhone, beeps follow the silent switch.)
- **YouTube inside the app.** The free YouTube app stops when you switch away from it, so paste a YouTube link (video or playlist) into the *Music & video* box and it plays right under your timer. The video turns down while the voice is talking. A few videos aren't allowed to play outside YouTube; it tells you when that happens.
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
