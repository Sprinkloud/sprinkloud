# La chimenea a pantalla llena: el mismo dibujo, nítido y a todo color, con más techo arriba (T) y más piso abajo (B):
# las tablas de las orillas se estiran poco a poco, como si siguieran hacia quien mira
from PIL import Image
import numpy as np
from scipy import ndimage as nd
A='/home/claude/app/assets/ilustraciones/';a=np.array(Image.open(A+'chimenea.webp').convert('RGB')).astype(float);H,W=a.shape[:2];T,B=.20,.20
def mapa(n,f):   # n filas nuevas a partir de las f filas del borde: derivada 1 en la unión y cada vez más lenta
    u=np.arange(n+f)/(n+f);r=(n+f)/f;p=1/r  # y(u): y(0)=0, y(1)=1 (en f), y'(0)=r·(1)…
    k=r-1;y=(1+k)*u/(1+k*u);return y*f
fb,ft=int(.032*H),int(.07*H);nb,nt=int(B*H),int(T*H)
yb=(H-fb)+mapa(nb,fb);yt=ft-mapa(nt,ft)[::-1]
ys=np.concatenate([yt,np.arange(ft,H-fb),yb]).clip(0,H-1);xx=np.arange(W)
cx=.56*W;X=np.repeat(xx[None].astype(float),len(ys),0)
for i,o in enumerate(np.arange(len(ys))-nt):   # la perspectiva: lo que sigue hacia abajo (y hacia arriba) se abre un poco
    d=max(0,o-(H-fb))/H if o>H/2 else max(0,ft-o)/H;X[i]=cx+(xx-cx)*(1-d*.9)
o=np.stack([nd.map_coordinates(a[...,c],[np.repeat(ys[:,None],W,1),X],order=1,mode='reflect') for c in range(3)],2)
y=(np.arange(len(ys))-nt)/H;v=1-.5*np.clip((y-.97)/B,0,1)**1.1-.38*np.clip(-y/T,0,1);o*=v[:,None,None]
im=Image.fromarray(o.clip(0,255).astype('u1'));im.save(A+'chimenea-alta.webp',quality=84,method=6);print(im.size,T,B)
im.resize((700,round(700*im.height/im.width))).save('s.png')
# La versión ancha (computadora): la habitación sigue a los lados, igual de nítida: a la izquierda otra ventana con su sillón y a la
# derecha más repisas (en espejo, de a tramos que no repiten la chimenea); solo baja la luz hacia las orillas
o=np.array(im.convert('RGB')).astype(float);h,w=o.shape[:2];PI,PD,L=.325,.175,.4   # tramo que se repite a cada lado y cuánto se agrega
def tramo(n,p):
    j=np.mod(np.arange(n),2*p);return np.where(j<p,j,2*p-1-j)
n=round(L*w);iz=tramo(n,round(PI*w))[::-1];de=w-1-tramo(n,round(PD*w))
an=np.concatenate([o[:,iz],o,o[:,de]],1);d=np.clip(np.maximum(n-np.arange(w+2*n),np.arange(w+2*n)-n-w+1)/n,0,1);an*=(1-.45*d**1.2)[None,:,None]
im=Image.fromarray(an.clip(0,255).astype('u1'));im.save(A+'chimenea-ancha.webp',quality=80,method=6);print(im.size);im.resize((1050,round(1050*im.height/im.width))).save('s2.png')
