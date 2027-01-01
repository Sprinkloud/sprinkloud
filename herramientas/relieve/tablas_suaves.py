# El fondo de madera de las prácticas y demás páginas, difuminado y de un color más suave (la dueña: «lo que me refería que difumines y
# busques un buen color es el de la madera»): las mismas tablas, sin veta marcada ni clavos; se repite sin costura.
from PIL import Image
import numpy as np,os,sys
from scipy import ndimage as nd
B='/home/claude/app/assets/';a=np.array(Image.open(B+'tablas.webp').convert('RGB')).astype(float)
def tono(nombre,color,bl=9,con=.55,sat=.75):
    g=np.stack([nd.gaussian_filter(a[...,c],(bl*.62,bl*1.5),mode='wrap') for c in range(3)],2)
    m=g.mean((0,1));d=g-m;l=d@[.3,.59,.11];d=l[...,None]+(d-l[...,None])*sat
    o=np.array(color)+d*con
    im=Image.fromarray(o.clip(0,255).astype('u1')).resize((700,588),Image.LANCZOS);im.save(B+nombre,quality=82,method=6);print(nombre,os.path.getsize(B+nombre)//1024,'KB');return im
if __name__=='__main__':
    tono('tablas-suaves.webp',(137,98,60),bl=10,con=.5,sat=.8)   # la elegida: avellana
    op={'avellana':(139,103,72),'miel':(168,127,88),'nuez':(116,84,60),'arena':(205,176,138)}
    t=Image.new('RGB',(1600,620))
    for i,(k,c) in enumerate(op.items()):t.paste(tono(f'../../relieve/tab-{k}.webp',c).crop((0,0,390,588)),(i*400,0))
    t.save('s.png')
