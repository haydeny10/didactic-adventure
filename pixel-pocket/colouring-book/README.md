# Wattlebrook Farm colouring book
Printable book for Etsy, made from the Wattlebrook farm models. Nothing here is on the live site.

- `shapes.js` measures the 3D models, `lines.py` turns that into line art, `models.js` has the extra or changed models (wool, smiles, ears, beehive).
- `paper.py` draws backgrounds and words, `scenes.py` the 30 pages, `extras.py` the puzzles, award, answers and cover.
- Needs `pip install scipy opencv-python-headless reportlab`. Set `CB_TMP` to a scratch folder. **Empty it after changing a model.**
- `python3 book.py draft [page numbers]` for a quick look, `python3 make.py us` and `python3 make.py uk` for the PDFs, then `python3 listing.py` for the shop pictures. They land in `out/`, which is not saved in git.
- `LISTING.md` has the words for the shop. Etsy allows 5 files of 20 MB each.
