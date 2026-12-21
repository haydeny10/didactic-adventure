#!/usr/bin/env python3
"""Pixel Pocket game finder.

Searches GitHub for open-source browser games, skips games already in the store
or already turned down, runs the store's house checks on each one and writes a
ranked shortlist to docs/game-finds.md.

Usage:  python3 tools/find_games.py [--pages N] [--limit N]
Needs the `gh` command, logged in.

The checks are a first pass only. Every game on the shortlist is still played,
read and scanned by hand before it goes in the store.
"""
import base64, json, re, subprocess, sys, time, datetime, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
STORE = ROOT / 'site' / 'index.html'
REJECTED = ROOT / 'docs' / 'rejected-games.txt'
OUT = ROOT / 'docs' / 'game-finds.md'

# Where to look. Topics game makers put on their own repositories.
QUERIES = [
    'topic:js13k', 'topic:js13kgames', 'topic:js13k-game',
    'topic:html5-game', 'topic:browser-game', 'topic:canvas-game',
    'topic:pixel-art topic:game', 'topic:pixel-game', 'topic:retro-game language:JavaScript',
    'topic:puzzle-game language:JavaScript', 'topic:platformer language:JavaScript',
    'topic:arcade-game language:JavaScript', 'topic:roguelike language:JavaScript',
    'js13kgames in:readme', 'topic:gamejam language:JavaScript',
]
# Licences that let us show the game with credit. Copyleft is fine too: we ship the source as is.
OK_LICENCES = {'mit', 'bsd-2-clause', 'bsd-3-clause', 'apache-2.0', 'isc', 'unlicense', 'cc0-1.0',
               'zlib', 'mpl-2.0', 'gpl-3.0', 'gpl-2.0', 'agpl-3.0', 'cc-by-4.0', 'wtfpl', '0bsd'}

# Red flags in the code (house rules)
FLAGS = {
    'ads or tracking': r'googletagmanager|google-analytics|gtag\(|adsbygoogle|doubleclick|googlesyndication|'
                       r'gamedistribution|gamemonetize|poki-sdk|PokiSDK|CrazyGames\.SDK|crazygames-sdk|'
                       r'yandex\.ru/games|facebook\.net|hotjar|mixpanel|segment\.com|plausible\.io|umami',
    'crypto or money': r'ethereum|web3|metamask|coinbase|bitcoin|\bnft\b|stripe\.com|paypal',
    'pointer lock': r'requestPointerLock',
    'clone or trademark': r'\b(mario|pok[eé]mon|pikachu|zelda|sonic the|tetris|pac-?man|minecraft|'
                          r'flappy bird|angry birds|candy crush|among us|fortnite|roblox|nintendo|sega)\b',
    'multiplayer server': r'socket\.io|new WebSocket\(|firebase|supabase',
}
EXT = re.compile(r'''<(?:script|link)[^>]+(?:src|href)\s*=\s*["'](https?:)?//(?!localhost)([^"'/]+)''', re.I)
ENGINE = re.compile(r'(phaser|pixi|three|babylon|littlejs|playcanvas|construct|godot|unity)[^/]*\.(min\.)?js$', re.I)
BINARY = re.compile(r'\.(mp3|ogg|wav|m4a|ttf|otf|woff2?|glb|gltf|fbx|wasm|pck|unityweb|data)$', re.I)
PIXEL = re.compile(r'pixel|retro|8-?bit|16-?bit|js13k', re.I)


def gh(path, **params):
    args = ['gh', 'api', '-X', 'GET', path] + sum((['-f', f'{k}={v}'] for k, v in params.items()), [])
    for attempt in range(4):
        r = subprocess.run(args, capture_output=True, text=True)
        if r.returncode == 0:
            return json.loads(r.stdout)
        if 'rate limit' in r.stderr.lower() or 'secondary' in r.stderr.lower():
            time.sleep(20 * (attempt + 1)); continue
        return None
    return None


def known_repos():
    s = STORE.read_text()
    seen = {m.lower() for m in re.findall(r'github\.com/([A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+)', s)}
    if REJECTED.exists():
        for line in REJECTED.read_text().splitlines():
            line = line.split('#')[0].strip()
            if line: seen.add(line.lower())
    names = {n.lower() for n in re.findall(r"name:'([^']+)'", s)}
    return seen, names


def raw(full, branch, path):
    d = gh(f'repos/{full}/contents/{path}', ref=branch)
    if not d or d.get('encoding') != 'base64':
        return ''
    try:
        return base64.b64decode(d['content']).decode('utf-8', 'replace')
    except Exception:
        return ''


CLONE_DIR = pathlib.Path(sys.argv[sys.argv.index('--clone') + 1]) if '--clone' in sys.argv else None


def local_tree(full):
    """Shallow-clone a public repository (when the contents API is not available) and list its files."""
    dst = CLONE_DIR / full.replace('/', '__')
    if not dst.exists():
        r = subprocess.run(['git', 'clone', '-q', '--depth', '1', f'https://github.com/{full}', str(dst)],
                           capture_output=True, text=True, timeout=120)
        if r.returncode:
            return None
    out = []
    for f in dst.rglob('*'):
        if f.is_file() and '.git' not in f.parts:
            out.append({'path': str(f.relative_to(dst)), 'size': f.stat().st_size, 'type': 'blob'})
    return dst, out


def check(repo):
    full, branch = repo['full_name'], repo['default_branch']
    if CLONE_DIR:
        if repo.get('size', 0) > 25_000:
            return None
        lt = local_tree(full)
        if not lt:
            return None
        base, files = lt
        globals()['raw'] = lambda _f, _b, path: (base / path).read_text('utf-8', 'replace') if (base / path).exists() else ''
    else:
        tree = gh(f'repos/{full}/git/trees/{branch}', recursive='1')
        if not tree or 'tree' not in tree:
            return None
        files = [t for t in tree['tree'] if t['type'] == 'blob']
    paths = [f['path'] for f in files]
    size = sum(f.get('size', 0) for f in files)
    idx = [p for p in paths if p.lower().endswith('index.html') and 'node_modules' not in p]
    idx.sort(key=lambda p: (p.count('/'), 'dist' not in p and 'build' not in p and 'docs' not in p))
    notes, bad = [], []
    if not idx:
        notes.append('no index.html (needs a build step)')
    if 'package.json' in paths:
        notes.append('uses npm (may need building)')
    bins = [p for p in paths if BINARY.search(p)]
    if bins:
        notes.append(f'{len(bins)} binary files (audio/fonts/models, would be stripped)')
    engines = [p for p in paths if ENGINE.search(p)]
    if engines:
        bad.append('ships a big engine: ' + ', '.join(sorted({pathlib.Path(p).name for p in engines})[:3]))
    big = [f for f in files if f['path'].endswith('.js') and f.get('size', 0) > 250_000]
    if big:
        bad.append('huge JS file: ' + big[0]['path'])
    if size > 25_000_000:
        bad.append(f'very large repo ({size // 1_000_000} MB)')
    # read the page and up to 6 script files
    code = ''
    if idx:
        code += raw(full, branch, idx[0])
    js = sorted([f for f in files if f['path'].endswith('.js') and 'node_modules' not in f['path']
                 and 'test' not in f['path'].lower() and f.get('size', 0) < 250_000],
                key=lambda f: -f.get('size', 0))[:6]
    for f in js:
        code += '\n' + raw(full, branch, f['path'])
    hosts = sorted({m[1] for m in EXT.findall(code)} - {'fonts.googleapis.com', 'fonts.gstatic.com'})
    if hosts:
        notes.append('loads from outside: ' + ', '.join(hosts[:4]) + ' (must be inlined or removed)')
    text = code + ' ' + (repo.get('description') or '') + ' ' + repo['name']
    for label, rx in FLAGS.items():
        m = re.search(rx, text, re.I)
        if m:
            (notes if label == 'multiplayer server' else bad).append(f'{label} ("{m.group(0)[:30]}")')
    return {'files': len(files), 'size': size, 'index': idx[0] if idx else '', 'notes': notes, 'bad': bad}


def main():
    pages = int(sys.argv[sys.argv.index('--pages') + 1]) if '--pages' in sys.argv else 2
    limit = int(sys.argv[sys.argv.index('--limit') + 1]) if '--limit' in sys.argv else 60
    seen, names = known_repos()
    found = {}
    for q in QUERIES:
        for page in range(1, pages + 1):
            d = gh('search/repositories', q=q + ' fork:false archived:false', sort='stars', order='desc',
                   per_page='50', page=str(page))
            time.sleep(2.5)  # search is limited to a few calls a minute
            if not d:
                break
            for r in d.get('items', []):
                lic = (r.get('license') or {}).get('key')
                if r['full_name'].lower() in seen or lic not in OK_LICENCES:
                    continue
                if r['name'].lower().replace('-', ' ') in names:
                    continue
                found.setdefault(r['full_name'], r)
            if len(d.get('items', [])) < 50:
                break
        print(f'{q}: {len(found)} candidates so far', file=sys.stderr)

    def score(r):
        age = (datetime.datetime.utcnow() - datetime.datetime.strptime(r['pushed_at'], '%Y-%m-%dT%H:%M:%SZ')).days
        s = min(r['stargazers_count'], 400) + (40 if PIXEL.search((r.get('description') or '') + ' ' + ' '.join(r.get('topics', []))) else 0)
        s += 30 if (r.get('homepage') or r.get('has_pages')) else -40   # a playable demo matters
        return s - min(age / 30, 60)

    ranked = sorted(found.values(), key=score, reverse=True)[:limit]
    good, maybe, no = [], [], []
    for i, r in enumerate(ranked):
        print(f'checking {i + 1}/{len(ranked)} {r["full_name"]}', file=sys.stderr)
        c = check(r)
        if c is None:
            continue
        r['check'] = c
        (no if c['bad'] else maybe if c['notes'] else good).append(r)

    def line(r):
        c = r['check']
        demo = r.get('homepage') or (f'https://{r["owner"]["login"]}.github.io/{r["name"]}/' if r.get('has_pages') else '')
        out = [f'### [{r["full_name"]}]({r["html_url"]})',
               f'{(r.get("description") or "No description").strip()}',
               '',
               f'- ⭐ {r["stargazers_count"]} · licence {r["license"]["spdx_id"]} · {c["files"]} files, {c["size"] // 1024} KB · updated {r["pushed_at"][:10]}',
               f'- Play: {demo}' if demo else '- No demo link',
               f'- Start file: `{c["index"]}`' if c['index'] else '']
        out += [f'- ⚠️ {n}' for n in c['notes']] + [f'- ❌ {b}' for b in c['bad']]
        return '\n'.join(x for x in out if x != '' or True) + '\n'

    today = datetime.date.today().isoformat()
    md = [f'# Game finds, {today}\n',
          'Found by `tools/find_games.py`. Games already in the store or listed in `docs/rejected-games.txt` are left out.',
          'These are automatic checks only: play each game and read its code before adding it.\n',
          f'Searched {len(QUERIES)} GitHub topics, kept {len(found)} games with a licence we can use, checked the top {len(ranked)}.\n',
          f'## ✅ Looks clean ({len(good)})\n'] + [line(r) for r in good] + \
         [f'## ⚠️ Fixable ({len(maybe)})\n', 'Needs work first: a build step, files from outside, or sounds and fonts to strip.\n'] + [line(r) for r in maybe] + \
         [f'## ❌ Breaks a house rule ({len(no)})\n'] + [line(r) for r in no]
    OUT.write_text('\n'.join(md))
    print(f'wrote {OUT}: {len(good)} clean, {len(maybe)} fixable, {len(no)} rejected', file=sys.stderr)


if __name__ == '__main__':
    main()
