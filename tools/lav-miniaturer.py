#!/usr/bin/env python3
"""Laver de små billeder, som Reolen viser på telefoner og i oversigter.

  covers/<id>.jpg              ->  covers/mini/<id>.jpg         (højst 300x480 px)
  billeder/*.jpeg, sommerhus/* ->  hyldefotos/<IMG>.jpg         (højst 1600 px)
                                   hyldefotos/mini/<IMG>.jpg    (højst 640 px)

Kør det fra reolens mappe, hver gang der er kommet nye covers eller hyldefotos:

    python3 tools/lav-miniaturer.py

Kun nye eller ændrede billeder laves om, så det er hurtigt at køre igen.
Siden klarer sig også uden: mangler en miniature, henter den det store billede.
Kræver Pillow (pip install Pillow).
"""
import sys
from pathlib import Path

try:
    from PIL import Image, ImageOps
except ImportError:
    sys.exit("Pillow mangler: pip install Pillow")

ROD = Path(__file__).resolve().parent.parent


def lav(kilde: Path, mål: Path, boks: tuple[int, int], kvalitet: int) -> bool:
    if mål.exists() and mål.stat().st_mtime >= kilde.stat().st_mtime:
        return False
    mål.parent.mkdir(parents=True, exist_ok=True)
    with Image.open(kilde) as im:
        im = ImageOps.exif_transpose(im)
        if im.mode != "RGB":
            im = im.convert("RGB")
        im.thumbnail(boks, Image.LANCZOS)
        im.save(mål, "JPEG", quality=kvalitet, optimize=True, progressive=True)
    return True


def main() -> None:
    nye = 0
    for kilde in sorted((ROD / "covers").glob("*.jpg")):
        nye += lav(kilde, ROD / "covers" / "mini" / kilde.name, (300, 480), 74)
    for mappe in ("billeder", "sommerhus"):
        for kilde in sorted((ROD / mappe).glob("*.jp*g")):
            navn = kilde.stem + ".jpg"
            nye += lav(kilde, ROD / "hyldefotos" / navn, (1600, 1600), 72)
            nye += lav(kilde, ROD / "hyldefotos" / "mini" / navn, (640, 640), 70)
    print(f"{nye} billeder lavet eller opdateret.")


if __name__ == "__main__":
    main()
