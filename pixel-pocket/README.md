# Pixel Pocket

A free browser game site, live at **https://pixelpocketgames.com**.
It has 163 games, all free, with no ads and no sign-up.

## What's in this folder

| Folder | What it holds |
| --- | --- |
| `site/` | The whole website, exactly as it goes online. Cloudflare publishes it from GitHub (see `wrangler.jsonc` at the repo root). |
| `site/index.html` | The store itself: the game list (`GAMES`), tags, categories, rankings and the New list. |
| `site/games/<id>/` | One folder per game: the game (`index.html`), its cover (`cover.png`) and its licence (`LICENSE.txt`) where it has one. |
| `site/<id>/` | A page for each game that search engines can find: search title and description, how to play, questions, similar games (made by `tools/build_pages.py`). |
| `site/<category>-games/`, `site/all-games/` | Category pages such as /puzzle-games/ and /cat-games/, and an A–Z list of every game (also made by `tools/build_pages.py`; the list of categories is `HUBS` in that file). |
| `site/thumbs/` | Thumbnail sheets for the store and small images for the game pages. |
| `site/_headers`, `robots.txt`, `sitemap.xml`, `404.html` | Website settings for Cloudflare and search engines. |
| `tools/` | Scripts that rebuild the generated files. |
| `docs/` | Notes: the game submission form, games we turned down and why, and the tag list. |

## The games

- **Our own games**, credited "by Pixel Pocket": Last Bastion, Star Quarry, Space Junk Co, Isle of Ember and Nugget Gully.
- **Open-source games** from other developers, each used under its own licence (MIT, GPL, ISC and others). The author, licence and source link for every game are listed in the store's Credits page and on each game's page.
- Every outside game was read and checked before it went in. Games with ads, tracking, unclear licences or code loaded from other sites were left out (see `docs/rejected-games.txt`).

## How to add or change a game

1. Put the game in `site/games/<id>/index.html`, with a 960×720 `cover.png`.
2. Add an entry for it to the `GAMES` list in `site/index.html`, plus its tags in `TAGS`.
3. Rebuild the generated files:
   ```
   python3 pixel-pocket/tools/build_thumbs.py
   python3 pixel-pocket/tools/build_pages.py
   ```
4. Commit and merge into the main branch. Cloudflare publishes the site by itself a minute or two later.
5. Optional: resubmit `sitemap.xml` in Google Search Console to get new games found sooner. Google also rereads it by itself.

For a new game, add its search words to `KW` in `tools/build_pages.py` (for example `'coup-ahoo': 'Pirate Dice'`), so its page title reads like what people search for.

The tools need Python 3 with Pillow, and Node.js.
