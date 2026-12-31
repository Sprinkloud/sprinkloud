import sys;sys.argv=['x']
from PIL import Image,ImageFilter
import numpy as np,sr
from scipy import ndimage as nd
p=Image.open('/home/claude/iconos/palo.png').convert('RGBA');c=p.crop((148,8,222,190))
f=Image.new('RGB',c.size,(255,255,255));f.paste(c,(0,0),c)
g=Image.fromarray(sr.sr(np.array(f)))
a=np.array(g).astype(int);osc=a.min(2)<205
sil=nd.binary_fill_holes(nd.binary_closing(np.pad(osc,20),iterations=9))[20:-20,20:-20];sil=nd.binary_opening(sil,iterations=3)
l,n=nd.label(sil);t=nd.sum(sil,l,range(1,n+1));sil=l==1+int(np.argmax(t))
al=Image.fromarray((nd.binary_erosion(sil,iterations=2)*255).astype('u1')).filter(ImageFilter.GaussianBlur(1.6))
o=g.convert('RGBA');o.putalpha(al);o=o.crop((0,0,o.width,575));o=o.crop(o.getbbox())
o=o.rotate(-32,expand=True,resample=Image.BICUBIC);o=o.crop(o.getbbox())
def pega(o,r):
    b=Image.new('RGBA',(o.width+4*r,o.height+4*r));b.alpha_composite(o,(2*r,2*r));m=np.array(b.split()[3])>90
    d=nd.distance_transform_edt(~m);h=Image.fromarray((np.clip(r-d+1,0,1)*255).astype('u1')).filter(ImageFilter.GaussianBlur(1))
    w=Image.new('RGBA',b.size,(255,253,246,255));w.putalpha(h);w.alpha_composite(b);return w.crop(w.getbbox())
pega(o,13).save('/home/claude/iconos/malvavisco.png');print(o.size)
