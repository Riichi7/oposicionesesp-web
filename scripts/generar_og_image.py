#!/usr/bin/env python3
"""
Genera img/og-image.png (1200x630), la imagen que se ve al compartir la web
en WhatsApp, Telegram, X, LinkedIn...

Usa las fuentes locales Geist y Geist Mono (fonts/*.woff2) y los colores de la web:
fondo blanco, texto casi negro, bordes finos y el punto dorado del logo.

Requisitos:  pip install pillow fonttools brotli
Uso:         python3 scripts/generar_og_image.py
"""
import io
from pathlib import Path

from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont

RAIZ = Path(__file__).resolve().parent.parent
GEIST = RAIZ / "fonts" / "geist-latin-wght-normal.woff2"
GEIST_MONO = RAIZ / "fonts" / "geist-mono-latin-wght-normal.woff2"
SALIDA = RAIZ / "img" / "og-image.png"

FONDO = "#FFFFFF"
SUPERFICIE = "#F6F7F9"
TEXTO = "#0E1116"
TEXTO_2 = "#3E4652"
TEXTO_3 = "#5B6472"
BORDE = "#E3E6EB"
DORADO = "#F2B705"
ABIERTO_FONDO, ABIERTO_TEXTO = "#E7F5EC", "#11703D"

ANCHO, ALTO = 1200, 630
SS = 2  # supermuestreo para bordes suaves


def fuente(ruta: Path, peso: int, tam: int) -> ImageFont.FreeTypeFont:
    """Carga una fuente variable woff2 con el peso indicado."""
    tt = TTFont(str(ruta))  # fontTools descomprime woff2 con brotli
    tt.flavor = None
    buf = io.BytesIO()
    tt.save(buf)
    buf.seek(0)
    f = ImageFont.truetype(buf, tam * SS)
    f.set_variation_by_axes([peso])
    return f


def main():
    W, H = ANCHO * SS, ALTO * SS
    px = lambda v: v * SS  # noqa: E731
    img = Image.new("RGB", (W, H), FONDO)
    d = ImageDraw.Draw(img)
    margen = px(80)

    # Cabecera: punto dorado + nombre, y línea fina debajo
    f_logo = fuente(GEIST, 600, 34)
    r = px(8)
    cy = px(84)
    d.ellipse([margen, cy - r, margen + 2 * r, cy + r], fill=DORADO)
    d.text((margen + 2 * r + px(14), cy), "OposicionesESP", font=f_logo, fill=TEXTO, anchor="lm")
    f_url = fuente(GEIST_MONO, 500, 24)
    d.text((W - margen, cy), "oposicionesesp.es", font=f_url, fill=TEXTO_3, anchor="rm")
    d.line([0, px(140), W, px(140)], fill=BORDE, width=px(1))

    # Titular
    f_tit = fuente(GEIST, 600, 66)
    y = px(196)
    for linea in ("Las oposiciones del BOE que", "encajan contigo, cada mañana", "en Telegram."):
        d.text((margen - px(3), y), linea, font=f_tit, fill=TEXTO)
        y += px(76)

    # Pie: fondo de superficie con etiqueta de estado y texto
    d.rectangle([0, px(500), W, H], fill=SUPERFICIE)
    d.line([0, px(500), W, px(500)], fill=BORDE, width=px(1))
    f_eti = fuente(GEIST, 500, 24)
    texto_eti = "Gratis · Sin datos personales"
    ancho_eti = d.textlength(texto_eti, font=f_eti)
    alto_eti = px(46)
    y_eti = px(565) - alto_eti // 2
    d.rounded_rectangle([margen, y_eti, margen + ancho_eti + px(36), y_eti + alto_eti],
                        radius=alto_eti // 2, fill=ABIERTO_FONDO)
    d.text((margen + px(18), px(565)), texto_eti, font=f_eti, fill=ABIERTO_TEXTO, anchor="lm")
    f_sub = fuente(GEIST, 400, 26)
    d.text((W - margen, px(565)), "Avisos del BOE de lunes a sábado", font=f_sub, fill=TEXTO_2, anchor="rm")

    img = img.resize((ANCHO, ALTO), Image.LANCZOS)
    # Paleta de 256 colores con FASTOCTREE: conserva el punto dorado (MEDIANCUT lo perdía)
    img = img.quantize(colors=256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE)
    img.save(SALIDA, optimize=True)
    print(f"Generada {SALIDA.relative_to(RAIZ)} ({SALIDA.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    main()
