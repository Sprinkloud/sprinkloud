# repisas con cositas para la pared de la práctica: los dibujos de la tienda sin su borde blanco de calcomanía
from PIL import Image,ImageFilter,ImageDraw
import numpy as np,os
from scipy import ndimage as nd
A='/home/claude/app/assets/'
def pelado(n,poli=None):
    im=Image.open(A+f'arte/{n}.webp').convert('RGBA');a=np.array(im).astype(float)
    if poli:
        m=Image.new('L',im.size);e=im.width/360;ImageDraw.Draw(m).polygon([(x*e,y*e) for x,y in poli],fill=255);a[...,3]*=np.array(m)/255
    rgb=a[...,:3];cl=(rgb.min(2)>205)&(rgb.max(2)-rgb.min(2)<34);fu=np.pad(a[...,3]<140,1,constant_values=True)
    sem=fu;paso=np.pad(cl,1,constant_values=True)|fu
    l,k=nd.label(paso);ok=np.unique(l[sem]);f=np.isin(l,ok[ok>0])[1:-1,1:-1]
    # no comerse más de lo que mide el borde
    d=nd.distance_transform_edt(a[...,3]>=140);f&=d<im.width*.045
    f=nd.binary_opening(~f,iterations=1);al=np.clip(nd.gaussian_filter(f.astype(float),.9)*2.2-.75,0,1)*255
    a[...,3]=np.minimum(a[...,3],al);o=Image.fromarray(a.astype('u1'));return o.crop(o.getbbox())
LB=[(98,52),(172,19),(263,69),(262,82),(266,96),(262,108),(275,132),(276,150),(192,204),(83,143),(83,124),(88,108),(86,86),(98,76)]
REP=Image.open(A+'biblioteca/repisa.webp').convert('RGBA')
S={'a':[('huerto-macetas-hierbas',.23,190),('libros',.50,170),('farolito',.77,262)],'b':[('frascos-mermelada',.24,205),('metronomo',.52,250),('picnic-ramo-frasco',.79,240)],'c':[('tetera',.24,215),('tarro-miel',.50,165),('picnic-gramofono',.77,270)],'d':[('aciertos100',.24,190),('cuadro-osito',.51,238),('lampara',.79,0)]}
S['d'][2]=('pastel-miel',.79,170)
os.makedirs(A+'casita',exist_ok=True)
for k,L in S.items():
    W,H=900,346;c=Image.new('RGBA',(W,H));pie=H-64+12;im=[]
    for n,x,h in L:
        p=pelado(n,LB if n=='libros' else None);r=h/p.height;p=p.resize((round(p.width*r),h),Image.LANCZOS)
        if p.width>270:p=p.resize((270,round(p.height*270/p.width)),Image.LANCZOS)
        im.append((p,round(W*x-p.width/2),pie-p.height))
    so=Image.new('RGBA',(W,H))
    for p,x,y in im:
        s=Image.new('RGBA',p.size,(48,24,8,255));s.putalpha(p.split()[3].point(lambda v:v*.42));so.alpha_composite(s,(x+13,min(y+7,H-p.height)))
    so=so.filter(ImageFilter.GaussianBlur(8));q=np.array(so);q[H-60:,:,3]=0;c.alpha_composite(Image.fromarray(q));c.alpha_composite(REP,(0,H-64))
    for p,x,y in im:c.alpha_composite(p,(x,y))
    c.save(A+f'casita/repisa-{k}.webp',quality=84,method=6);print(k,os.path.getsize(A+f'casita/repisa-{k}.webp')//1024)
t=Image.open('tablas.png').convert('RGB').resize((1000,840));t=t.crop((0,0,1000,840))
for i,k in enumerate(S):
    m=Image.open(A+f'casita/repisa-{k}.webp').resize((480,184));t.paste(m,(10+i%2*500,40+i//2*300),m)
t.save('s.png')
# las cositas de la biblioteca, sin borde blanco
for n in('huerto-macetas-hierbas','farolito','alfombra-redonda'):
    p=pelado(n);p.thumbnail((620,620) if n[0]=='a' else (260,260));p.save(A+f'casita/{n}.webp',quality=84,method=6)
# ramitos de las esquinas de la hoja: sacados de la tapa pintada del libro 7
a=np.array(Image.open('tapa7.png').convert('RGB')).astype(float)
bg=np.stack([nd.median_filter(a[::4,::4,c],size=41) for c in range(3)],2);bg=np.stack([np.array(Image.fromarray(bg[...,c].astype('f')).resize((600,800),Image.BICUBIC)) for c in range(3)],2)
di=np.sqrt(((a-bg)**2).sum(2));al=np.clip((di-20)/30,0,1);bl=(a.min(2)>bg.min(2)+14)&((a.max(2)-a.min(2))<46);al[nd.binary_dilation(bl,iterations=2)]=0
l,k=nd.label(al>.3);s=nd.sum(al>.3,l,range(1,k+1));al*=np.isin(l,1+np.where(s>60)[0])|(nd.binary_dilation(np.isin(l,1+np.where(s>60)[0]),iterations=2))
c=np.clip((a-(1-al[...,None])*bg)/np.maximum(al[...,None],.05),0,255);o=np.dstack([c,al*255]).astype('u1')
for n,b in(('izq',(24,512,252,780)),('der',(352,512,592,780))):
    m=Image.fromarray(o).crop(b);m=m.crop(m.getbbox());m.save(A+f'casita/ramo-{n}.webp',quality=86,method=6);print(n,m.size)
r=Image.new('RGB',(560,300),(255,252,242));[r.paste(Image.open(A+f'casita/ramo-{n}.webp'),(i*280,10),Image.open(A+f'casita/ramo-{n}.webp')) for i,n in enumerate(('izq','der'))];r.save('s.png')
from PIL import ImageOps
ImageOps.mirror(Image.open(A+'casita/ramo-der.webp')).save(A+'casita/ramo-izq.webp',quality=86,method=6)
