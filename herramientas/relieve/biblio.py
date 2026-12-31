from PIL import Image,ImageOps,ImageFilter
import numpy as np,os
A='/home/claude/app/assets/';c=Image.open(A+'ilustraciones/chimenea.webp').convert('RGB');k=c.width/669
z=c.crop([int(v*k) for v in (0,0,560,200)]).rotate(-14.9,resample=Image.BICUBIC);z.save('viga.png');print(z.size)
for i in range(1,8):
    t=Image.open(f'tapa{i}.png').convert('RGB').resize((330,440),Image.LANCZOS);t.save(A+f'biblioteca/tapa{i}.webp',quality=80,method=6)
print(sum(os.path.getsize(A+'biblioteca/'+f) for f in os.listdir(A+'biblioteca'))//1024,'KB')
# la repisa: la cara clara de la viga pintada (arriba) y la oscura (al frente)
luz=z.crop((110,121,385,143));luz=Image.fromarray(np.hstack([np.array(luz),np.array(ImageOps.mirror(luz))]*1)).resize((900,18),Image.LANCZOS)
fr=z.crop((80,80,690,112)).resize((900,40),Image.LANCZOS);fr=Image.fromarray(np.clip(np.array(fr).astype(float)*1.22+6,0,255).astype('u1'))
r=Image.new('RGBA',(900,64));r.paste(luz,(0,2));r.paste(fr,(0,20))
a=np.array(r).astype(float);a[...,3]=0;rng=np.random.default_rng(1)
from scipy.ndimage import gaussian_filter1d as g
s=lambda e:g(rng.normal(size=900),14)*e
t,m,b=2+s(6),20+s(3),59+s(7)
yy=np.arange(64)[:,None]
a[...,3]=255*np.clip(yy-t+.5,0,1)*np.clip(b-yy+.5,0,1)
for l,w in((t,1.6),(m,1.1),(b,1.8)):
    q=np.clip(1-abs(yy-l-(1 if l is t else -1 if l is b else 0))/w,0,1)[...,None];a[...,:3]=a[...,:3]*(1-q*.85)+np.array([62,38,22])*q*.85
for x0 in(0,899):
    q=np.clip(1-abs(np.arange(900)-x0)/3,0,1)[None,:,None];a[...,:3]=a[...,:3]*(1-q*.85)+np.array([62,38,22])*q*.85
Image.fromarray(a.clip(0,255).astype('u1')).save(A+'biblioteca/repisa.webp',quality=86,method=6)
