# Las tres caras del osito (2-ene-2027): la de siempre, sonrisa suave y sonrisa grande. No toca assets/vestidor/base.webp:
# saca solo el pedacito de la boca (mismo lugar, 285,280–420,370 del lienzo de 700 × 1051) para ponerlo encima.
# Antes: python3 sonrisa.py en esta carpeta (pinta base-a.png y base-b.png a partir de base.webp).
import os,sys,re,json
import numpy as np
from PIL import Image
from scipy import ndimage as nd
A=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','assets') if 'herramientas' in os.path.abspath(__file__) else '/home/claude/app/assets'
AQ=sys.argv[1] if len(sys.argv)>1 else '.';X0,Y0,X1,Y1=285,280,420,370
L=[np.array(Image.open(f).convert('RGBA')).astype(int)[Y0:Y1,X0:X1] for f in(A+'/vestidor/base.webp',AQ+'/base-a.png',AQ+'/base-b.png')]
d=np.max([np.abs(L[i][...,:3]-L[j][...,:3]).max(-1) for i,j in((0,1),(0,2),(1,2))],0)>20   # lo que de verdad cambia…
e,_=nd.label(nd.binary_dilation(d,iterations=2));m=e==e[326-Y0,352-X0];m=nd.binary_fill_holes(nd.binary_closing(np.pad(m,20),iterations=12)[20:-20,20:-20])   # …solo la boca, sin el borde del hocico
al=np.clip(nd.gaussian_filter(nd.binary_dilation(m,iterations=2).astype(float),1.4)*1.15,0,1);al[[0,-1]]=0;al[:,[0,-1]]=0
for n,q in zip(('seria','suave','grande'),L):
    Image.fromarray(np.dstack([q[...,:3],al*255]).astype('u1')).save(f'{A}/muneco/osito-boca-{n}.webp',quality=94,method=6,exact=True)
ys,xs=np.where(al>.02);print('zona',xs.min()+X0,ys.min()+Y0,xs.max()+X0,ys.max()+Y0)
for f in sorted(os.listdir(A+'/vestidor')):
    if f.endswith('.webp') and f!='base.webp' and Image.open(A+'/vestidor/'+f).size==(700,1051):
        n=int(((np.array(Image.open(A+'/vestidor/'+f).convert('RGBA'))[Y0:Y1,X0:X1,3]>60)&(al>.3)).sum())
        if n:print('tapa la boca:',f,n)
