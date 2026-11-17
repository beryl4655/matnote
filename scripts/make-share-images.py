# 링크 미리보기 이미지(1200x630)와 둥근 아이콘용(maskable) 아이콘을 만든다.
# 글꼴: Noto Sans KR (SIL OFL 1.1) — 이미지로 만들어 배포하는 것이 허용된다.
# 사용법: Noto Sans KR 글꼴(NotoSansKR.ttf, https://github.com/google/fonts/tree/main/ofl/notosanskr)을 같은 폴더에 두고
#   python make-share-images.py <출력폴더> public/icon-512.png   (글꼴 파일은 저장소에 넣지 않는다)
import sys
from PIL import Image, ImageDraw, ImageFont

FONT = "NotoSansKR.ttf"
OUT = sys.argv[1]
BG = "#171717"
FG = "#ffffff"
MUTED = "#a3a3a3"
ACCENT = "#10b981"
W, H = 1200, 630
PAD = 96


def font(size, weight):
    f = ImageFont.truetype(FONT, size)
    f.set_variation_by_name(weight)
    return f


def og_image():
    img = Image.new("RGBA", (W, H), BG)
    d = ImageDraw.Draw(img)
    d.text((PAD, 120), "주짓수 수련 노트", font=font(40, "SemiBold"), fill=ACCENT)
    d.text((PAD, 170), "매트노트", font=font(140, "Black"), fill=FG)
    d.text((PAD, 360), "배운 기술을 잊지 않게, 다시 보는 노트", font=font(50, "Bold"), fill=FG)
    d.text((PAD, 450), "기술 교본 · 국내 대회 일정 · 내 수련 기록을 한 곳에", font=font(34, "Medium"), fill=MUTED)
    d.text((PAD, 505), "무료 · 회원가입 없음 · 기록은 내 폰에만", font=font(34, "Medium"), fill=MUTED)
    img.convert("RGB").save(f"{OUT}/og-image.png", optimize=True)


def maskable_icon(src):
    # 둥근 모서리 아이콘을 꽉 찬 배경 위에 올려, 안드로이드가 원·물방울 모양으로 잘라도 빈 귀퉁이가 생기지 않게 한다
    icon = Image.open(src).convert("RGBA")
    base = Image.new("RGBA", icon.size, BG)
    base.alpha_composite(icon)
    base.convert("RGB").save(f"{OUT}/icon-maskable-512.png", optimize=True)


og_image()
maskable_icon(sys.argv[2])
print("ok")
