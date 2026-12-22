# Shared bits for the cover scripts (c_race.py): cover size, title font and glowing title text.
from PIL import Image, ImageDraw, ImageFilter
W, H = 960, 720
INTER = '/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf'

def glow_text(im, text, font, cx, y, color, glow, blur):
    """Draw text centred on cx with a soft coloured glow behind it (edits im in place)."""
    x = cx - ImageDraw.Draw(im).textlength(text, font=font) / 2
    halo = Image.new('RGBA', im.size, glow + (0,))
    ImageDraw.Draw(halo).text((x, y), text, font=font, fill=glow + (255,))
    halo = halo.filter(ImageFilter.GaussianBlur(blur))
    im.alpha_composite(halo)
    ImageDraw.Draw(im).text((x, y), text, font=font, fill=color + (255,))
