import sys;sys.argv=['x']
from PIL import Image,ImageFilter
import numpy as np
from scipy import ndimage as nd
import sr
p1=np.array(Image.open('p1.png'));p2=np.array(Image.open('p2.png'))
T={n:np.load(f't_{n}.npy') for n in('osc','luzd','luzi')}
T['nudo']=sr.sr(p2[303:358,175:335]);T['b']=sr.sr(p2[214:284,222:350]);T['tr']=sr.sr(p1[84:118,14:236])
W,H,N=1400,168,7;rng=np.random.default_rng(5)
def ancho(t,w,x=0,f=0):
    t=t[6:-6];h=t.shape[0];need=int(w*h/H);im=Image.fromarray(t)
    if need<=t.shape[1]-x:im=im.crop((x,0,x+need,h))
    im=im.resize((w,H),Image.LANCZOS);a=np.array(im).astype(float)
    if f&1:a=a[:,::-1]
    if f&2:a=a[::-1]
    # misma luz en toda la tabla: se quita el degradado y se deja la veta
    lo=nd.gaussian_filter(a,(60,150,0),mode='nearest');return a/lo
COL=[(150,103,60),(163,114,68),(143,97,56),(156,108,63),(168,119,72),(147,100,59),(159,111,66)]
fila=[[('luzd',1400,0,0)],[('nudo',620,0,0),('osc',780,900,1)],[('tr',1400,0,2)],[('osc',900,0,0),('b',500,0,0)],[('luzi',1400,300,1)],[('b',560,0,3),('luzd',840,900,2)],[('nudo',700,0,3),('osc',700,1500,2)]]
out=np.zeros((N*H,W,3));cor=[210,0,860,420,1120,640,60]
for i,f in enumerate(fila):
    r=[];x=0;ju=[]
    for n,w,x0,fl in f:
        c=np.array(COL[i],float)*(1+rng.normal()*.035);a=ancho(T[n],w,x0,fl)*c;ju.append(x);x+=w;r.append(a)
    r=np.concatenate(r,1)
    for j in ju:
        xx=np.arange(W);on=j+nd.gaussian_filter1d(rng.normal(size=H),9)*5
        d=(xx[None]-on[:,None]+W/2)%W-W/2
        s=np.clip(1-abs(d)/3.2,0,1)[...,None];sh=np.exp(-np.clip(d,0,None)/16)*(d>0)*.22;sh=sh[...,None]
        r=r*(1-sh);r=r*(1-s)+np.array([58,34,18])*s
        for dx in(-26,26):
            for y in(34,H-34):
                yy=np.arange(H)[:,None];cx=j+dx+rng.normal()*2;ex=(xx[None]-cx+W/2)%W-W/2;q=np.hypot(ex,yy-y)
                m=np.clip(5.6-q,0,1)[...,None];l=np.clip(2.6-np.hypot(ex+1.6,yy-y+1.8),0,1)[...,None];r=r*(1-m)+np.array([70,45,28])*m;r=r*(1-l*.6)+np.array([190,150,105])*l*.6
    out[i*H:(i+1)*H]=np.roll(r,cor[i],1)
# entre tabla y tabla: tinta, sombra debajo y un filo de luz
yy=np.arange(N*H)[:,None]
for i in range(N):
    g=nd.gaussian_filter1d(rng.normal(size=W),26,mode='wrap')*16;gr=2.6+nd.gaussian_filter1d(rng.normal(size=W),30,mode='wrap')*6
    d=(yy-(i*H+g[None])+N*H/2)%(N*H)-N*H/2
    sh=(np.exp(-np.clip(d,0,None)/13)*(d>0)*.34)[...,None];lu=(np.exp(-abs(d+10)/5)*.13)[...,None];s=np.clip(gr[None]-abs(d)+.5,0,1)[...,None]
    out=out*(1-sh);out=out+(np.array([235,190,130])-out)*lu;out=out*(1-s)+np.array([56,32,17])*s
# manchas de acuarela
def ru(sg):g=nd.gaussian_filter(rng.normal(size=(N*H,W)),sg,mode='wrap');return g/g.std()
out*=(1+.045*ru(70)+.03*ru(22)+.018*ru(.8))[...,None]
Image.fromarray(out.clip(0,255).astype('u1')).save('tablas.png')
im=Image.open('tablas.png');im.save('../app/assets/tablas.webp',quality=66,method=6)
import os;L=lambda c:sum(w*((v/255/12.92) if v/255<=.04045 else ((v/255+.055)/1.055)**2.4) for w,v in zip((.2126,.7152,.0722),c))
m=np.array(im.convert('RGB')).reshape(-1,3).mean(0);print(im.size,os.path.getsize('../app/assets/tablas.webp')//1024,'KB',m,'crema',(L((255,247,226))+.05)/(L(m)+.05))
