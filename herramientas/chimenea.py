"""Los dibujos de la chimenea del osito (etapa 27 de Libro_Sprinkloud/herramientas/ilustraciones) a la app (21-dic-2026):
- el escenario que eligió la dueña, chimenea-escena.jpg, a assets/ilustraciones/chimenea.webp (sin el borde gastado del papel);
- las piezas sueltas a assets/arte/<id>.webp, recortadas y SIN el borde blanco de calcomanía: van dentro de la escena.
Al final suma las piezas a js/arte.js. Si se cambia el escenario, hay que medir otra vez CHIMENEA en js/app.js:
los lugares van en % del recorte CAJA.
Uso: py -3.12 herramientas/chimenea.py   (el Python 3.12 es el que tiene rembg; hace lo que falte o haya cambiado)"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage
from rembg import remove, new_session

RAIZ = Path(__file__).resolve().parent.parent
ORIGEN = RAIZ.parent / 'Libro_Sprinkloud' / 'img' / 'gemini'
CAJA = (16, 16, 848, 1136)
PIEZAS = {'chimenea-fuego': 420, 'chimenea-brasas': 420, 'lena-tronco': 160, 'osito-echa-lena': 520, 'conejo-cafe': 420,
          'ardilla-cafe': 420, 'zorro-cafe': 420, 'erizo-cafe': 420, 'raton-cafe': 420, 'buho-cafe': 420}


# dónde está el vapor o el humo de cada dibujo: [izquierda, arriba, derecha, abajo], de 0 a 1
VAPOR = {'conejo-cafe': (.6, .3, .8, .61), 'ardilla-cafe': (.64, .32, .8, .52), 'zorro-cafe': (.24, .3, .385, .52), 'chimenea-brasas': (.3, 0, .8, .32)}


def viejo(salida, origen):
    return not salida.exists() or salida.stat().st_mtime < origen.stat().st_mtime


def recorte(im, sesion, vapor=None):
    """rembg más «balde de pintura»: fondo es solo el blanco que se alcanza desde la orilla, así no se borra lo blanco de
    adentro (panzas, tazas) ni queda papel entre las patas."""
    a = np.asarray(im).astype(float)
    papel = np.median(np.concatenate([a[:6].reshape(-1, 3), a[-6:].reshape(-1, 3)]), axis=0)
    dist = np.sqrt(((a - papel) ** 2).sum(axis=2))
    zonas, _ = ndimage.label(dist < 26)
    orilla = set(np.unique(np.concatenate([zonas[0], zonas[-1], zonas[:, 0], zonas[:, -1]]))) - {0}
    balde = 1 - np.isin(zonas, list(orilla)).astype(float)
    red = np.asarray(remove(im, session=sesion).getchannel('A')).astype(float) / 255
    # lo pintado que la red también cree del dibujo (o que está pegado a él)
    cerca = ndimage.binary_dilation(red > .5, iterations=14)
    alfa = np.where(cerca, balde, 0)
    marcas, n = ndimage.label(alfa > .5)
    if n > 1:   # fuera las motas del papel; se quedan las chispitas cercanas
        tam = ndimage.sum(alfa > .5, marcas, range(1, n + 1))
        alfa[np.isin(marcas, [i + 1 for i, t in enumerate(tam) if t < 40])] = 0
    alfa = ndimage.gaussian_filter(ndimage.binary_erosion(alfa > .5, iterations=1).astype(float), .9)
    # el vapor y el humo (casi blancos, fuera del cuerpo) quedan traslúcidos, no como un parche de papel
    claro = (a.min(axis=2) > 190) & ((a.max(axis=2) - a.min(axis=2)) < 40)
    if vapor is not None:
        x0, y0, x1, y1 = [round(v * n) for v, n in zip(vapor, (im.width, im.height) * 2)]
        zona = np.zeros(claro.shape, bool); zona[y0:y1, x0:x1] = True
        suave = ndimage.gaussian_filter((claro & zona).astype(float), 1.5)
        alfa = alfa * (1 - .62 * np.clip(suave, 0, 1))
    con = np.clip((a - papel * (1 - alfa[..., None])) / np.maximum(alfa[..., None], .25), 0, 255)
    con = np.where(alfa[..., None] > .98, a, con)
    sal = Image.fromarray(np.dstack([con, alfa * 255]).astype('uint8'), 'RGBA')
    return sal.crop(sal.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox())


fondo, destino = ORIGEN / 'chimenea-escena.jpg', RAIZ / 'assets' / 'ilustraciones' / 'chimenea.webp'
if viejo(destino, fondo):
    im = Image.open(fondo).convert('RGB').crop(CAJA)
    im.resize((1000, round(1000 * im.height / im.width)), Image.LANCZOS).save(destino, quality=86, method=6)
    print('lista la escena')

sesion = None
for nombre, lado in PIEZAS.items():
    origen, salida = ORIGEN / (nombre + '.jpg'), RAIZ / 'assets' / 'arte' / (nombre + '.webp')
    if not origen.exists():
        print('falta', nombre); continue
    if not viejo(salida, origen):
        continue
    sesion = sesion or new_session('isnet-general-use')
    r = recorte(Image.open(origen).convert('RGB'), sesion, VAPOR.get(nombre))
    r.thumbnail((lado, lado), Image.LANCZOS)
    r.save(salida, 'WEBP', quality=88, method=6)
    print('lista', nombre, r.size)

# js/arte.js: se suman las piezas a la lista, sin correr arte.py (que podría rehacer otros dibujos)
import json, re
lista = RAIZ / 'js' / 'arte.js'
texto = lista.read_text(encoding='utf-8')
ids = sorted(p.stem for p in (RAIZ / 'assets' / 'arte').glob('*.webp'))
lista.write_text(re.sub(r'(window\.BOSQUE_ARTE = )\[.*?\];', lambda m: m.group(1) + json.dumps(ids) + ';', texto, count=1, flags=re.S), encoding='utf-8', newline='\n')
print(len(ids), 'dibujos en la app')
