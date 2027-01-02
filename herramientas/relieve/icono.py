# El ícono de la app (celular, PC y Google Play): el osito de la app con su bufanda, asomado en el bosque del mapa
from PIL import Image,ImageDraw,ImageFilter
import numpy as np
from scipy import ndimage as nd
B='/home/claude/app/assets/';N=1024
def fondo():
    m=Image.open(B+'tapiz/mapa-ancho-primavera.webp').convert('RGB');m=m.crop((212,20,812,620)).resize((N,N),Image.LANCZOS).filter(ImageFilter.GaussianBlur(5))
    a=np.array(m).astype(float);yy,xx=np.mgrid[:N,:N]/N;g=(a@[.3,.59,.11])[...,None];a=g+(a-g)*1.25
    d=np.hypot(xx-.5,yy-.42);lz=np.exp(-(d/.36)**2)[...,None];a=a*(1-.5*lz)+np.array((255,246,208))*.5*lz
    a*=(1-.38*np.clip((d-.36)/.42,0,1)**1.2)[...,None];return Image.fromarray(a.clip(0,255).astype('u1')).convert('RGBA')
def oso(ancho,cy,borde=11):
    o=Image.open(B+'vestidor/base.webp').convert('RGBA');o.alpha_composite(Image.open(B+'muneco/osito-boca-suave.webp').convert('RGBA'),(285,280));o.alpha_composite(Image.open(B+'vestidor/bufanda.webp').convert('RGBA'))
    k=ancho/375;o=o.resize((round(o.width*k),round(o.height*k)),Image.LANCZOS);c=Image.new('RGBA',(N,N));x=round(N/2-345*k);y=round(cy-235*k)
    t=Image.new('RGBA',(N*2,N*2));t.paste(o,(N//2+x,N//2+y));o=t.crop((N//2,N//2,N//2+N,N//2+N));al=np.array(o)[...,3]/255.
    # el borde de calcomanía, como los demás dibujos
    d=nd.distance_transform_edt(al<.5);b=np.clip(borde+1-d,0,1);w=np.zeros((N,N,4),'u1');w[...,:3]=(255,252,242);w[...,3]=(b*255).astype('u1')
    s=np.zeros((N,N,4),'u1');s[...,:3]=(52,44,20);s[...,3]=(nd.gaussian_filter(np.roll(b,14,0),16)*120).astype('u1')
    for q in(s,w):c.alpha_composite(Image.fromarray(q))
    c.alpha_composite(o);return c
def arma(ancho,cy):
    f=fondo();f.alpha_composite(oso(ancho,cy));return f
lleno=arma(760,478);mask=arma(600,500)          # mask: la cara entera dentro del círculo que recorta Android
r=Image.new('L',(N*2,N*2));ImageDraw.Draw(r).rounded_rectangle((16,16,2*N-17,2*N-17),460,fill=255);red=lleno.copy();red.putalpha(r.resize((N,N),Image.LANCZOS))
S=lambda i,n,f:i.resize((n,n),Image.LANCZOS).save(B+f,optimize=True)
for n in(192,512):S(red,n,f'icono-osito-{n}.png');S(mask.convert('RGB'),n,f'icono-osito-mascara-{n}.png')
S(lleno.convert('RGB'),180,'icono-osito-180.png');S(red,48,'icono-osito-48.png')
S(mask.convert('RGB'),512,'icono-512.png');S(mask.convert('RGB'),192,'icono-192.png')
t=Image.new('RGB',(1300,560),(238,238,240));t.paste(red.resize((420,420)),(20,20),red.resize((420,420)));c=Image.new('L',(840,840));ImageDraw.Draw(c).ellipse((0,0,839,839),fill=255);c=c.resize((420,420));t.paste(mask.convert('RGB').resize((420,420)),(460,20),c)
x=900
for n in(128,72,48,32):q=red.resize((n,n),Image.LANCZOS);t.paste(q,(x,20),q);q=mask.convert('RGB').resize((n,n),Image.LANCZOS);t.paste(q,(x,200),c.resize((n,n)));x+=n+12
t.save('s.png')
