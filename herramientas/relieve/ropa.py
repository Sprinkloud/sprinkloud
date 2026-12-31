"""Repara las prendas del vestidor: rellena los huecos que dejo el recorte, quita restos de pelaje, suaviza el borde y repasa el contorno.
Uso: python ropa.py [id ...]   Lee del git (HEAD) y escribe en assets/vestidor/."""
import numpy as np,cv2,re,sys,subprocess,io,scipy.ndimage as nd
from PIL import Image
from hacer import rellenar,cerca
R='/home/claude/app/';A=R+'assets/vestidor/'
def orig(f):return Image.open(io.BytesIO(subprocess.check_output(['git','-C',R,'show','HEAD:assets/vestidor/'+f]))).convert('RGBA')
base=np.array(orig('base.webp'));B=base[...,:3].astype('f')
CALIDAS={'chaleco','pantalon-pana','sandalias','sombrero-paja','gorro-lana','zapatos-cafe','camiseta-amarilla'}   # su color se parece al osito: no se les quita pelaje
ABIERTAS={'chaleco','chaqueta-acolchada','chaqueta-jean','impermeable','sandalias','bufanda','bufanda-roja','panuelo','reloj-deportivo','deportivos-azules','deportivos-rojos','zapatos-cafe'}
ROJAS={'boina-roja','bufanda-roja','chaqueta-acolchada','deportivos-rojos','gorra-roja','medias-rayas','shorts-rojo','sueter-rojo','corbatin'}
ABRE={'camiseta-musica':8,'camiseta-amarilla':9,'bufanda-roja':4,'corbatin':3,'sandalias':0,'reloj-deportivo':0,'zapatos-cafe':3,'deportivos-azules':4,'deportivos-rojos':4,'gorro-lana':5,'boina':3}
CIERRA={'chaleco':38,'camiseta-musica':40,'sandalias':3,'reloj-deportivo':3}
el=lambda r:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1))
def repara(n):
    g=np.array(orig(n+'.webp'));c=g[...,:3];a=g[...,3]>90
    hsv=cv2.cvtColor(c,cv2.COLOR_RGB2HSV).astype(int);h,s,v=hsv[...,0],hsv[...,1],hsv[...,2]
    if n not in CALIDAS:
        piel=(h>=5)&(h<=24)&(s>45)&(s<205)&(v>95)&a          # pelaje o barriga pegados a la prenda
        piel&=np.abs(c.astype('f')-B).mean(2)<62
        ori=nd.distance_transform_edt(np.pad(a,1))[1:-1,1:-1]<26
        piel=piel&ori
        if n=='boina':piel|=a&((h<=14)|(h>=168))&(np.arange(700)[None,:]>150)
        if n=='camiseta-musica':piel|=a&(((h<=24)|(h>=172))&(s>55)&(v<170))&(nd.distance_transform_edt(np.pad(a,1))[1:-1,1:-1]<20)&~((h<=6)&(s>130)&(v>110))
        if n=='corbatin':piel=a&(h>=6)&(h<=26)&(s>60)&(v<235)&(s<190)
        if n in('buzo-azul','camiseta-rayas','polo-verde','chompa-verde','panuelo','pantalon-jean','shorts-azul','jogger-gris','medias-azules','medias-verdes','chaqueta-jean','deportivos-azules'):piel|=a&((h<=24)|(h>=172))&(s>70)&(v>45)&(v<190)&(nd.distance_transform_edt(np.pad(a,1))[1:-1,1:-1]<13)
        piel=cv2.morphologyEx((piel).astype('u1'),cv2.MORPH_OPEN,el(1))>0
        q=a&~(cv2.dilate(piel.astype('u1'),el(1))>0)
    else:
        q=a.copy()
        if n=='camiseta-amarilla':q=nd.binary_fill_holes(cv2.morphologyEx(q.astype('u1'),cv2.MORPH_CLOSE,el(9)))
        if n=='camiseta-amarilla':piel=a&(h<=17)&(s>70)&(v<225)&(nd.distance_transform_edt(np.pad(a,1))[1:-1,1:-1]<34);q&=~(cv2.dilate(cv2.morphologyEx(piel.astype('u1'),cv2.MORPH_OPEN,el(1)),el(2))>0)
    q=cv2.morphologyEx(q.astype('u1'),cv2.MORPH_CLOSE,el(CIERRA.get(n,9)))>0
    if ABRE.get(n,6):q=cv2.morphologyEx(q.astype('u1'),cv2.MORPH_OPEN,el(ABRE.get(n,6)))>0
    l,k=nd.label(q);t=nd.sum(q,l,range(1,k+1));q=np.isin(l,[i+1 for i,x in enumerate(t) if x>max(500,.02*max(t))]) if n!='reloj-deportivo' else q
    if n!='sandalias':q=nd.binary_fill_holes(q)
    q=cv2.GaussianBlur(q.astype('f'),(0,0),4)>.5
    falta=q&~(nd.binary_erosion(a,iterations=2))
    if n not in CALIDAS:falta|=q&(cv2.dilate(piel.astype('u1'),el(2))>0)
    # relleno: LaMa para los huecos grandes, usando solo la prenda como contexto
    y,x=np.nonzero(q);y0,y1,x0,x1=max(0,y.min()-24),min(1051,y.max()+24),max(0,x.min()-24),min(700,x.max()+24)
    buena=a&q&~falta;ctx=cerca(c,buena);z=(slice(y0,y1),slice(x0,x1));im=ctx.copy()
    if falta.sum()>300:
        r=rellenar(im[z].astype('u1').copy(),(cv2.dilate(falta.astype('u1'),el(1))&q.astype('u1'))[z]);k=cv2.GaussianBlur(falta[z].astype('f'),(0,0),1.2)[...,None];im=im.astype('f');im[z]=im[z]*(1-k)+r*k
    im=im.astype('f')
    # contorno en tinta, del color de la prenda pero oscuro; solo donde no habia ya una linea
    d=nd.distance_transform_edt(q);med=np.median(c[buena],0);tinta=np.clip(med*.22+np.array([26,16,12]),0,255);k=(1-((d-2.3)/1.7).clip(0,1))[...,None]*.88
    im=im*(1-k)+tinta*k
    al=(cv2.GaussianBlur(q.astype('f'),(0,0),.9)*255).clip(0,255).astype('u1');out=np.dstack([im.clip(0,255).astype('u1'),al]);out[al==0]=0
    return out,int(falta.sum())
if __name__=='__main__':
    ropa=sys.argv[1:] or re.findall(r'"([\w-]+)"',open(R+'js/ropa.js').read());S=[]
    for n in ropa:
        o,f=repara(n);Image.fromarray(o).save(A+n+'.webp',quality=90,method=6);im=Image.fromarray(o);bb=im.getbbox();m=im.crop(bb);m.thumbnail((200,200),Image.LANCZOS);m.save(A+n+'-mini.webp',quality=88,method=6);S.append((n,o));print(n,f,flush=True)
    G=[Image.new('RGB',(9*300,4*300),(205,120,190)) for _ in(0,1)]
    for i,(n,o) in enumerate(S):
        for g,im in((G[0],orig(n+'.webp')),(G[1],Image.fromarray(o))):
            m=im.crop(im.getbbox());m.thumbnail((285,285));g.paste(m,(i%9*300+8,i//9*300+8),m)
    G[0].save('r0.png');G[1].save('r1.png')
