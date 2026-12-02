# YouTube Shorts thumbnails (1080x1920) from real frames of the video + big Anton text (OFL font, youtube/fonts/).
# Text sits in the middle band (Shorts buttons cover the bottom ~22 % and the right edge).
from PIL import Image, ImageDraw, ImageFont, ImageEnhance, ImageFilter
FONT = "youtube/fonts/Anton-Regular.ttf"
def thumb(src, out, lines, y0):
    im = Image.open(src).convert("RGB"); im = ImageEnhance.Contrast(ImageEnhance.Color(im).enhance(1.18)).enhance(1.08)
    W, H = im.size
    shade = Image.new("L", (W, H), 0); d = ImageDraw.Draw(shade)                 # soft dark band behind the text
    hh = sum(s for _, s, _ in lines) * 1.15 + 80; d.rectangle([0, y0 - 40, W, y0 + hh], fill=110)
    im = Image.composite(Image.new("RGB", (W, H), (20, 14, 10)), im, shade.filter(ImageFilter.GaussianBlur(60)))
    d = ImageDraw.Draw(im); y = y0
    for text, size, col in lines:
        f = ImageFont.truetype(FONT, size)
        while d.textlength(text, font=f) > W * 0.9: size -= 4; f = ImageFont.truetype(FONT, size)
        x = (W - d.textlength(text, font=f)) / 2
        d.text((x + 8, y + 10), text, font=f, fill=(0, 0, 0), stroke_width=int(size * 0.08), stroke_fill=(0, 0, 0))   # drop shadow
        d.text((x, y), text, font=f, fill=col, stroke_width=int(size * 0.075), stroke_fill=(0, 0, 0))
        y += size * 1.12
    im.save(out, quality=92)
Y, Wt, R = (255, 214, 40), (255, 255, 255), (255, 70, 60)
thumb("out/thumb/t_2115.jpg", "youtube/miniatura_1_genio_o_idiota.jpg", [("GENIO", 250, Y), ("O IDIOTA?", 190, Wt)], 70)
thumb("out/thumb/t_1020.jpg", "youtube/miniatura_2_ha_zittito_i_professori.jpg", [("HA ZITTITO", 180, Wt), ("UN PROFESSORE", 160, Y)], 90)
thumb("out/thumb/t_0945.jpg", "youtube/miniatura_3_risposta_assurda.jpg", [("LA RISPOSTA", 170, Wt), ("PIÙ ASSURDA", 180, R)], 60)
