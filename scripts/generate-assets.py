from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont

OUT = Path("docs/screenshots")
desk_path = OUT / "desktop-homepage.png"
mob_path = OUT / "mobile-homepage.png"

def load_font(size, bold=False):
    candidates = [
        "C:/Windows/Fonts/segoeuib.ttf" if bold else "C:/Windows/Fonts/segoeui.ttf",
        "C:/Windows/Fonts/arialbd.ttf" if bold else "C:/Windows/Fonts/arial.ttf",
    ]
    for c in candidates:
        if Path(c).exists():
            return ImageFont.truetype(c, size)
    return ImageFont.load_default()

def make_banner(width, height, out_name):
    bg = Image.new("RGBA", (width, height), (8, 8, 8, 255))
    # Subtle radial crimson glow
    glow = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    gdraw = ImageDraw.Draw(glow)
    gdraw.ellipse([int(width*0.42), -int(height*0.35), int(width*1.12), int(height*1.1)], fill=(229, 9, 20, 90))
    glow = glow.filter(ImageFilter.GaussianBlur(radius=int(min(width, height)*0.18)))
    bg = Image.alpha_composite(bg, glow)
    draw = ImageDraw.Draw(bg)

    # Left typography column
    pad_x = int(width * 0.055)
    title_y = int(height * 0.25)
    f_kicker = load_font(int(height * 0.028), bold=True)
    f_title = load_font(int(height * 0.105), bold=True)
    f_sub = load_font(int(height * 0.034), bold=True)
    f_tags = load_font(int(height * 0.026), bold=False)
    f_foot = load_font(int(height * 0.022), bold=False)

    draw.rectangle([pad_x, title_y - int(height*0.055), pad_x + int(width*0.036), title_y - int(height*0.048)], fill=(229, 9, 20, 255))
    draw.text((pad_x + int(width*0.046), title_y - int(height*0.068)), "INTELLIGENT OTT STREAMING", font=f_kicker, fill=(229, 9, 20, 255))

    draw.text((pad_x, title_y), "CINE", font=f_title, fill=(229, 9, 20, 255))
    cine_w = draw.textbbox((pad_x, title_y), "CINE", font=f_title)[2]
    draw.text((cine_w, title_y), "VERSE", font=f_title, fill=(255, 255, 255, 255))

    draw.text((pad_x, title_y + int(height*0.145)), "Your World. Your Stories. Your Screen.", font=f_sub, fill=(235, 235, 235, 255))
    draw.text((pad_x, title_y + int(height*0.225)), "Full Stack  |  TF-IDF Recommendations  |  HLS Streaming", font=f_tags, fill=(179, 179, 179, 255))

    # Tech pills
    pills = ["Next.js 16", "TypeScript", "HLS.js", "PostgreSQL", "RLS"]
    px = pad_x
    py = title_y + int(height * 0.305)
    f_pill = load_font(int(height * 0.021), bold=True)
    for p in pills:
        bw = draw.textbbox((0, 0), p, font=f_pill)[2] + 28
        bh = int(height * 0.048)
        draw.rounded_rectangle([px, py, px + bw, py + bh], radius=6, fill=(24, 24, 24, 235), outline=(255, 255, 255, 45), width=1)
        draw.text((px + 14, py + int(bh*0.22)), p, font=f_pill, fill=(230, 230, 230, 255))
        px += bw + 10

    draw.text((pad_x, height - int(height*0.095)), "Built by Ayush Bhushan  •  github.com/Codewizard1312/CineVerse", font=f_foot, fill=(130, 130, 130, 255))

    # Right desktop mockup frame from actual screenshot
    if desk_path.exists():
        desk = Image.open(desk_path).convert("RGBA")
        dw = int(width * 0.49)
        dh = int(dw * 9 / 14.4)
        desk = desk.resize((dw, dh), Image.Resampling.LANCZOS)
        dx = width - dw - int(width * 0.045)
        dy = (height - dh) // 2 - int(height * 0.02)
        draw.rounded_rectangle([dx - 6, dy - 6, dx + dw + 6, dy + dh + 6], radius=14, fill=(22, 22, 22, 255), outline=(255, 255, 255, 55), width=2)
        mask = Image.new("L", (dw, dh), 0)
        ImageDraw.Draw(mask).rounded_rectangle([0, 0, dw, dh], radius=10, fill=255)
        bg.paste(desk, (dx, dy), mask)

    # Secondary mobile mockup overlay
    if mob_path.exists():
        mob = Image.open(mob_path).convert("RGBA")
        mw = int(width * 0.13)
        mh = int(mw * 844 / 390)
        mob = mob.resize((mw, mh), Image.Resampling.LANCZOS)
        mx = width - mw - int(width * 0.025)
        my = height - mh - int(height * 0.055)
        draw.rounded_rectangle([mx - 5, my - 5, mx + mw + 5, my + mh + 5], radius=18, fill=(16, 16, 16, 255), outline=(229, 9, 20, 160), width=2)
        mmask = Image.new("L", (mw, mh), 0)
        ImageDraw.Draw(mmask).rounded_rectangle([0, 0, mw, mh], radius=14, fill=255)
        bg.paste(mob, (mx, my), mmask)

    bg.convert("RGB").save(OUT / out_name, "PNG", optimize=True)
    print(f"ASSET_OK {out_name} ({width}x{height})")

make_banner(1200, 627, "linkedin-thumbnail.png")
make_banner(1920, 1080, "github-banner.png")
