import json,os,numpy as np
from PIL import Image
A='/home/claude/app/assets/';S=A+'iconos/';os.makedirs(S,exist_ok=True)
ar=lambda n:Image.open(A+f'arte/{n}.webp').convert('RGBA')
# de tu acuarela: icono -> dibujo (y recorte)
D={'casita':'casa5','canasta':'compras5','tienda':'compras5','libros':'libros','biblioteca':'libros','estrella':'perfecta','piano':'aciertos2500','violin':'aciertos5000','musica':'aciertos50','acorde':'aciertos1000','altavoz':'picnic-gramofono','brujula':'mapa1','arcoiris':'dias200','libro':'etapa4','fuego':'racha14','tronco':'racha7','regalo':'regalo1','fiesta':'compras15','arena':'extra','brote':'primera','corazon':'regalos10','pino':'dias20','navidad':'tnavidad','foco':'racha21','chispas':'racha200','hojita':'dias5','globo':'tsanvalentin','taza':'tazas','hoja':'lunes','saxo':'perfectas100','partitura':'aciertos10000','oido':'picnic-gramofono','ave':'huerto-casita-pajaros','clave':'aciertos10000'}
C={'estrella':None,}
def cuadro(im,t=132):
    im=im.crop(im.getbbox());k=t/max(im.size);im=im.resize((max(1,round(im.width*k)),max(1,round(im.height*k))),Image.LANCZOS);o=Image.new('RGBA',(t,t));o.alpha_composite(im,((t-im.width)//2,(t-im.height)//2));return o
O={}
for f in sorted(os.listdir('png')):O[f[:-4]]=Image.open('png/'+f).convert('RGBA')
for k,v in D.items():
    im=ar(v) if os.path.exists(A+f'arte/{v}.webp') else None
    if im is None:print('falta',v);continue
    if C.get(k):s=im.width/360;im=im.crop([round(x*s) for x in C[k]])
    if k=='estrella-no':s=im.width/360;im=im.crop((round(40*s),round(140*s),round(320*s),round(360*s)))
    O[k]=im
from scipy import ndimage as nd
from PIL import ImageFilter
def poli(im,P,borde=5):
    e=im.width/360;m=Image.new('L',im.size);__import__('PIL.ImageDraw',fromlist=['x']).Draw(m).polygon([(x*e,y*e) for x,y in P],fill=255);m=np.array(m)>0
    o=np.array(im);o[...,3]=np.where(m,o[...,3],0);dd=nd.distance_transform_edt(~m);h=np.clip(borde*e-dd+1,0,1)*255
    w=Image.fromarray(np.dstack([np.full(m.shape,255),np.full(m.shape,253),np.full(m.shape,246),h]).astype('u1'));w.alpha_composite(Image.fromarray(o));return w.filter(ImageFilter.GaussianBlur(.4))
LB=[(98,52),(172,19),(263,69),(262,82),(266,96),(262,108),(275,132),(276,150),(192,204),(83,143),(83,124),(88,108),(86,86),(98,76)]
O['libros']=O['biblioteca']=poli(ar('libros'),LB)
import math
def est(cx,cy,R,r,g=0):return [(cx+(R if i%2==0 else r)*math.sin(math.radians(36*i+g)),cy-(R if i%2==0 else r)*math.cos(math.radians(36*i+g))) for i in range(10)]
O['estrella']=poli(ar('perfecta'),[(x*.9,y*.9) for x,y in [(200,163),(224,233),(313,240),(245,295),(274,377),(200,338),(128,378),(156,297),(86,240),(176,232)]],9)
O['vestidor']=Image.open(A+'vestidor/sueter-rojo-mini.webp').convert('RGBA')
O['malvavisco']=Image.open('malvavisco.png')
for k,im in O.items():
    cuadro(im,340 if k=='tambor' else 132).save(S+k+'.webp',quality=84,method=6)
print(len(O),sum(os.path.getsize(S+f) for f in os.listdir(S))//1024,'KB')
N=sorted(f[:-5] for f in os.listdir(S));R=Image.new('RGB',(14*150,-(-len(N)//14)*165),(196,214,170))
from PIL import ImageDraw
d=ImageDraw.Draw(R)
for i,n in enumerate(N):
    im=Image.open(S+n+'.webp').convert('RGBA');R.paste(im,(i%14*150+8,i//14*165+4),im);d.text((i%14*150+8,i//14*165+140),n,fill=(40,30,20))
R.save('hoja.png')
