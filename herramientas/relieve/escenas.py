# Las escenas de la casita a pantalla llena, NÍTIDAS y a todo color (la dueña: «los escenarios están perfectos… pero no los difumines»).
# casa-bosque.webp: la casita (su dibujo trae papel blanco alrededor) parada en el bosque. <lugar>-ancho.webp: el mismo dibujo con más
# paisaje alrededor (EX de la página a cada lado, EY arriba y abajo); va debajo de la página, para que nunca se vea una orilla.
from PIL import Image
import numpy as np,os
from scipy import ndimage as nd
A='/home/claude/app/assets/ilustraciones/';N=1024;S=lambda t:(lambda d:d*d*(3-2*d))(np.clip(t,0,1))
def guarda(a,n,k=1,q=82):
    im=Image.fromarray(a.clip(0,255).astype('u1'));im=im.resize((round(im.width*k),round(im.height*k)),Image.LANCZOS) if k!=1 else im
    im.save(A+n+'.webp',quality=q,method=6);print(n,im.size,os.path.getsize(A+n+'.webp')//1024,'KB');return im
def ancho(n,EX=.6,EY=.35,cielo=.1):
    a=np.array(Image.open(A+n+'.webp').convert('RGB')).astype(float);x,y=round(EX*N),round(EY*N)
    o=np.pad(a,((y,y),(x,x),(0,0)),mode='symmetric')
    # el cielo sigue hacia arriba sin repetir las puntas de los pinos
    top=o[y:y+40].reshape(-1,3);az=top[:,2]-top[:,0]>45;f=np.repeat(top[az].mean(0)[None],o.shape[1],0)   # solo el azul, sin las nubes
    d=(y-np.arange(y))/N;vd=nd.gaussian_filter(nd.binary_dilation(nd.binary_opening((o[:y,:,1]>o[:y,:,0]+4)&(o[:y,:,1]>o[:y,:,2]+4)|(o[:y].mean(2)<95),iterations=1),iterations=5).astype(float),2);t=np.maximum(S(d/cielo)[:,None],vd)[...,None]   # vd: las copas, que no salgan de cabeza
    t=t;hondo=f[None]*(1-.10*np.clip(d/EY,0,1)[:,None,None]*np.array([1.5,.8,.2]))
    g=np.random.default_rng(1).normal(size=(y,o.shape[1]));g=nd.gaussian_filter(g,1.1);g=g/g.std()*2.2
    o[:y]=o[:y]*(1-t)+(hondo+g[...,None])*t;return guarda(o,n+'-ancho',.82,78)
for n in('escenario-lago','escenario-picnic','escenario-huerto'):ancho(n)
# --- la casita en el bosque
c=np.array(Image.open(A+'casa-vacia.webp').convert('RGB')).astype(float)
cl=(c.min(2)>226)&(c.max(2)-c.min(2)<16);l,k=nd.label(cl);ids=np.unique(np.concatenate([l[0],l[-1],l[:,0],l[:,-1]]));fu=nd.binary_closing(np.isin(l,ids[ids>0]),iterations=2);
# y los huequitos de papel que quedan entre los pinos (las ventanas de la casa, no)
for i,(py,px) in enumerate(nd.center_of_mass(cl,l,range(1,k+1)),1):
    if px<425 and py<430 and not(225<px<310 and py>370):fu|=nd.binary_dilation(l==i,iterations=2)
den=nd.distance_transform_edt(~fu)
yy,xx=np.mgrid[:N,:N];suelo=np.clip((yy-(640+abs(xx-512)*-.28))/70,0,1);suelo=np.maximum(suelo,((yy>470)&((xx<135)|(xx>905))).astype(float));suelo=nd.gaussian_filter(suelo,14)
ru=nd.gaussian_filter(np.random.default_rng(2).normal(size=den.shape),9);ru/=ru.std()
duro=np.clip((den-2.2)/2.2,0,1);blando=S((den-4+ru*9)/46);m=nd.gaussian_filter(duro*(1-suelo)+np.minimum(duro,blando)*suelo,.8)[...,None]
b=np.array(Image.open('bosque-solo-2x.png').convert('RGB')).astype(float)[215:1600,250:1850]
EX,EY=.6,.8;x0,y0=(b.shape[1]-N)//2,275          # la página cae aquí dentro del bosque
x,y=round(EX*N),round(EY*N);W,H=N+2*x,N+2*y
ref=lambda i,n:(lambda j:np.where(j<n,j,2*n-1-j))(np.mod(i,2*n))
iy=ref(np.arange(H)-y+y0,b.shape[0]);ix=ref(np.arange(W)-x+x0,b.shape[1]);o=b[iy][:,ix]
g=(o@[.3,.59,.11])[...,None];o=(g+(o-g)*1.18);o=o*np.array([.965,.985,.93])   # del mismo verde que el pasto de la casita
# el claro del medio, con pasto: el del mismo dibujo
p=o[y:y+N,x:x+N];o[y:y+N,x:x+N]=p*(1-m)+c*m
im=guarda(o[y:y+N,x:x+N],'casa-bosque',1,84);an=guarda(o,'casa-bosque-ancho',.66,78)
t=Image.new('RGB',(2000,1500))
for i,n in enumerate(('casa-bosque','escenario-lago','escenario-picnic','escenario-huerto')):
    q=Image.open(A+n+'-ancho.webp').convert('RGB');q.thumbnail((990,740));t.paste(q,(i%2*1000,i//2*750))
t.save('s.png')
