# python3 tools/photo.py art/work/x.jpg client/public/b/k01.jpg 240x300 [left,top,right,bottom in percent]
# Makes the small version that the game shows: cropped to the middle, 256 colors, like a picture from an old CD.
import sys
from PIL import Image, ImageOps
src, out, size = sys.argv[1:4]
image = Image.open(src).convert('RGB')
if len(sys.argv) > 4:
    l, t, r, b = (float(x) / 100 for x in sys.argv[4].split(','))
    image = image.crop((int(l * image.width), int(t * image.height), int(r * image.width), int(b * image.height)))
image = ImageOps.fit(image, tuple(map(int, size.split('x'))), Image.LANCZOS)
image.quantize(256, dither=Image.Dither.FLOYDSTEINBERG).convert('RGB').save(out, quality=88, optimize=True)
