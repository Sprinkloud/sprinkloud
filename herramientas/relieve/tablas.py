# La pared de tablas de la casita: veta sacada de las vigas y el piso de assets/ilustraciones/chimenea.webp, ampliada (sr.py) y armada en un mosaico que se repite
import sys;sys.argv=['x']
from PIL import Image,ImageFilter
import numpy as np,os
from scipy import ndimage as nd
import sr
V=np.array(Image.open('viga.png').convert('RGB'));C=Image.open('../app/assets/ilustraciones/chimenea.webp').convert('RGB');k=C.width/669
tir={'osc':V[81:111,95:690],'luzd':V[118:143,452:735],'luzi':V[122:143,112:384]}
# pared de troncos, encima de la cortina (inclinada) y tablas del piso
p=C.crop([int(v*k) for v in (0,120,235,215)]).rotate(13.5,resample=Image.BICUBIC);p.save('p1.png')
q=C.crop([int(v*k) for v in (420,740,669,900)]).rotate(-52,resample=Image.BICUBIC,expand=True);q.save('p2.png');print(p.size,q.size)
for n,t in tir.items():np.save(f't_{n}.npy',sr.sr(t))
