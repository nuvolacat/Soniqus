"""Logotipos del paquete MSIX y soniqus.ico a partir de build/icon-1024.png.
Uso: uv run --with pillow python -I tools/msix/assets.py <icono-1024.png> <carpeta assets> <salida.ico>"""
import sys
from pathlib import Path
from PIL import Image

src, out, ico = Image.open(sys.argv[1]).convert('RGBA'), Path(sys.argv[2]), sys.argv[3]
out.mkdir(parents=True, exist_ok=True)

def tile(w, h, frac, name):
    """Icono centrado en un lienzo transparente w×h ocupando frac del lado menor."""
    c = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    s = max(1, round(min(w, h) * frac))
    c.alpha_composite(src.resize((s, s), Image.LANCZOS), ((w - s) // 2, (h - s) // 2))
    c.save(out / name)

for scale in (100, 200):
    k = scale / 100
    tile(round(44 * k), round(44 * k), 1.0, f'Square44x44Logo.scale-{scale}.png')
    tile(round(150 * k), round(150 * k), 0.66, f'Square150x150Logo.scale-{scale}.png')
    tile(round(310 * k), round(150 * k), 0.66, f'Wide310x150Logo.scale-{scale}.png')
    tile(round(310 * k), round(310 * k), 0.66, f'LargeTile.scale-{scale}.png')
    tile(round(71 * k), round(71 * k), 0.8, f'SmallTile.scale-{scale}.png')
    tile(round(50 * k), round(50 * k), 1.0, f'StoreLogo.scale-{scale}.png')
for t in (16, 24, 32, 48, 256):  # barra de tareas y menú Inicio sin placa
    tile(t, t, 1.0, f'Square44x44Logo.targetsize-{t}_altform-unplated.png')
    tile(t, t, 1.0, f'Square44x44Logo.targetsize-{t}.png')
src.save(ico, sizes=[(16, 16), (24, 24), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)])
print('assets MSIX en', out)
