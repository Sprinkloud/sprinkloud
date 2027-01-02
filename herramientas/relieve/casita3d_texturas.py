# Materiales de la casita 3D (2-ene-2027): todo en acuarela, sacado de los dibujos de la app o pintado igual que ellos.
import numpy as np,cv2,os
from PIL import Image
A=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','assets')+'/';S=A+'casita3d/';os.makedirs(S,exist_ok=True)
rn=np.random.default_rng(7);INK=np.array([66,42,28.])
def guarda(a,n,q=86):Image.fromarray(np.clip(a,0,255).astype('u1')).save(S+n+'.webp',quality=q,method=6)
def ruido(h,w,s,semilla=None):          # ruido que se repite sin costura
    r=(np.random.default_rng(semilla) if semilla is not None else rn).normal(size=(h,w)).astype('f')
    fy=np.fft.fftfreq(h)[:,None];fx=np.fft.fftfreq(w)[None];k=np.exp(-2*(np.pi*s)**2*(fx*fx+fy*fy))
    o=np.fft.ifft2(np.fft.fft2(r)*k).real;return (o/o.std()).astype('f')
def lava(h,w,base,fuerza=1.,esc=1.):   # lavado de acuarela: manchas grandes, medianas y el grano del papel
    c=np.ones((h,w,3),'f')*np.array(base,'f');m=(ruido(h,w,60*esc)*5+ruido(h,w,22*esc)*3.5+ruido(h,w,7*esc)*1.8)*fuerza;g=ruido(h,w,1.1)*1.6*fuerza
    c+=m[...,None]*np.array([1,1.05,1.15]);c+=g[...,None];b=np.abs(ruido(h,w,16*esc));c-=(np.exp(-(b/.05)**2)*5*fuerza)[...,None]*np.array([.8,1,1.2]);return c
def tinta(c,m,f=1.):m=(m*f)[...,None];return c*(1-m)+INK*m
# ---------- 1. tablas: las de la app, sin su color (el cuarto pone el suyo) ----------
t=np.array(Image.open(A+'tablas.webp').convert('RGB')).astype('f');from scipy import ndimage as nd;lum=nd.gaussian_filter(t,(120,120,0),mode='wrap');t=t-lum+lum.mean((0,1));t=cv2.resize(t,(1024,860),interpolation=cv2.INTER_AREA)
guarda(t,'tablas',84)
# ---------- 2. baldosas de barro de la cocina: 4 x 4 por pieza ----------
N=768;c=np.zeros((N,N,3),'f');k=N//4;yy,xx=np.mgrid[:N,:N].astype('f');ond=ruido(N,N,10)*1.3;ond2=ruido(N,N,10)*1.3
fx=(xx+ond)%k;fy=(yy+ond2)%k;d=np.minimum(np.minimum(fx,k-fx),np.minimum(fy,k-fy));ix=((xx+ond)//k%4).astype(int);iy=((yy+ond2)//k%4).astype(int)
pal=np.array([[203,120,84],[192,106,74],[212,134,98],[198,112,82],[186,100,72],[208,126,88]],'f');el=rn.integers(0,6,(4,4));c=pal[el[iy,ix]]+(lava(N,N,[0,0,0],1.5,.6))
ju=np.clip((7.5-d)/3,0,1)[...,None];c=c*(1-ju)+(np.array([226,200,168.])+ruido(N,N,4)[...,None]*4)*ju;bo=np.exp(-((d-8)/1.5)**2)*.62*(.75+.25*np.clip(ruido(N,N,14),-1,1));c=tinta(c,bo);c+=(np.exp(-((fx-22)/14)**2-((fy-20)/12)**2)*10)[...,None]
guarda(c,'baldosas')
# ---------- 3. paredes: yeso crema y el papel del dormitorio ----------
N=768;y=lava(N,N,[250,236,208],1.15,1.3);guarda(y,'yeso',84)
p=lava(N,N,[247,232,204],.9,1.2);ss=3
def ramito(cx,cy,g,esp):
    global p
    M=np.zeros((N*ss,N*ss),'u1');H=M.copy();F=M.copy();R=lambda x,y:(int((cx+(x*np.cos(g)-y*np.sin(g))*esp)*ss),int((cy+(x*np.sin(g)+y*np.cos(g))*esp)*ss))
    pts=np.array([R(4*np.sin(t*2.2),26-52*t) for t in np.linspace(0,1,24)]);cv2.polylines(M,[pts],False,255,3*ss//2,cv2.LINE_AA)
    for i,t in enumerate((.18,.36,.54,.72)):
        for l in(-1,1):
            b=np.array(R(4*np.sin(t*2.2),26-52*t));e=np.array(R(4*np.sin(t*2.2)+l*13,26-52*t-9));m=(b+e)//2;a=np.degrees(np.arctan2(*(e-b)[::-1]));cv2.ellipse(H,tuple(int(v) for v in m),(int(7.6*ss),int(3.3*ss)),a,0,360,255,-1,cv2.LINE_AA)
    c0=R(4*np.sin(2.2),-30)
    for a in np.arange(5)*2*np.pi/5:cv2.circle(F,(int(c0[0]+np.cos(a)*5*ss),int(c0[1]+np.sin(a)*5*ss)),int(4*ss),255,-1,cv2.LINE_AA)
    for m,col,f in((M,(118,132,84),.75),(H,(142,158,104),.62),(F,(206,120,100),.62)):
        k=cv2.resize(m,(N,N),interpolation=cv2.INTER_AREA).astype('f')/255;k=k*(f+.12*np.clip(ruido(N,N,6,3),-1,1));p=p*(1-k[...,None])+np.array(col,'f')*k[...,None]
    k=np.zeros((N,N),'u1');cv2.circle(k,(c0[0]//ss,c0[1]//ss),3,255,-1,cv2.LINE_AA);p[:]=p*(1-k[...,None]/255*.8)+np.array([232,186,92.])*(k[...,None]/255*.8)
for i in range(4):
    for j in range(4):ramito((i+.5)*N/4,(j+(.27 if i%2 else .73))*N/4,(.14,-.16,.1,-.08)[(i+j)%4],1.15)
guarda(p,'papel')
# ---------- 4. troncos: cuatro distintos, uno sobre otro ----------
W,h=1024,128;L=[]
for k,b in enumerate(([176,122,76],[163,110,68],[184,131,84],[155,104,64])):
    v=(np.mgrid[:h,:W][0]+.5)/h;c=np.ones((h,W,3),'f')*np.array(b,'f');sombra=np.interp(v,[0,.14,.34,.62,.86,1],[.74,1.02,1.16,1.,.78,.5]);c*=sombra[...,None]
    vt=np.fft.ifft2(np.fft.fft2(rn.normal(size=(h,W)))*np.exp(-2*(np.pi)**2*((np.fft.fftfreq(h)[:,None]*2.2)**2+(np.fft.fftfreq(W)[None]*46)**2))).real;vt/=vt.std();c+=(vt*7)[...,None]*np.array([1,.9,.75]);c+=ruido(h,W,1.)[...,None]*2
    c=tinta(c,np.clip((np.abs(vt)-1.75)*1.5,0,1)*(sombra>.7),.45)
    for _ in range(3):
        x,y0=rn.uniform(0,W),rn.uniform(.3,.68)*h;dx=(np.mgrid[:h,:W][1]-x+W/2)%W-W/2;r=np.hypot(dx/1.9,np.mgrid[:h,:W][0]-y0)+ruido(h,W,5)*1.1;c=tinta(c,np.exp(-((r-9)/1.5)**2)*.6+np.exp(-((r-4.6)/1.2)**2)*.45);c=c*(1-.25*np.exp(-(r/6)**2))[...,None]
    fil=np.exp(-((v*h-1.5-ruido(h,W,30)*.8)/2.2)**2)+np.exp(-((h-v*h-1.5-ruido(h,W,30)*.8)/2.6)**2);L.append(tinta(c,np.clip(fil,0,1),.88))
guarda(np.vstack(L),'troncos',84)
N=192;yy,xx=np.mgrid[:N,:N].astype('f');r=np.hypot(xx-N/2,yy-N/2)+ruido(N,N,14)*2.2;c=lava(N,N,[226,188,134],1,.4);c=tinta(c,np.clip(np.cos(r/5.2*np.pi)*.5-.18,0,1),.42);c=np.where((r>80)[...,None],np.array([142,94,58.])+ruido(N,N,3)[...,None]*5,c);c=tinta(c,np.exp(-((r-80)/2)**2),.7);c=tinta(c,np.clip((r-90)/2.5,0,1),.95);guarda(c,'punta')
# ---------- 5. viga (molduras, marcos y el canto de las paredes) ----------
H,W=64,1024;v=(np.mgrid[:H,:W][0]+.5)/H;c=np.ones((H,W,3),'f')*np.array([178,128,82.]);vt=np.fft.ifft2(np.fft.fft2(rn.normal(size=(H,W)))*np.exp(-2*(np.pi)**2*((np.fft.fftfreq(H)[:,None]*1.6)**2+(np.fft.fftfreq(W)[None]*60)**2))).real;vt/=vt.std();c+=(vt*8)[...,None]+ruido(H,W,1)[...,None]*2+ruido(H,W,26)[...,None]*5;c=tinta(c,np.clip((np.abs(vt)-1.7)*1.4,0,1),.4);c=tinta(c,np.clip(np.exp(-(v*H/2.6)**2)+np.exp(-((1-v)*H/2.6)**2),0,1),.85);guarda(c,'viga')
# ---------- 6. ventana con su paisaje y puerta ----------
def rect(m,x0,y0,x1,y1,v=255):cv2.rectangle(m,(int(x0),int(y0)),(int(x1),int(y1)),v,-1)
N=512;m=np.array(Image.open(A+'relieve/primavera-fondo.webp').convert('RGB').crop((1120,150,1620,650)).resize((N,N),Image.LANCZOS)).astype('f');m=cv2.GaussianBlur(m,(0,0),1.6)*.8+np.array([255,252,232.])*.24
mar=np.zeros((N,N),'u1');F=46;rect(mar,0,0,N,N);rect(mar,F,F,N-F,N-F,0);B=11;rect(mar,N/2-B,F,N/2+B,N-F);rect(mar,F,N/2-B,N-F,N/2+B);k=(mar>0)
g=np.exp(-((np.mgrid[:N,:N][1]+np.mgrid[:N,:N][0]-430)/46)**2)*.34+np.exp(-((np.mgrid[:N,:N][1]+np.mgrid[:N,:N][0]-540)/16)**2)*.3;m=m*(1-g[...,None])+255*g[...,None]
ve=np.fft.ifft2(np.fft.fft2(rn.normal(size=(N,N)))*np.exp(-2*(np.pi)**2*((np.fft.fftfreq(N)[:,None]*1.6)**2+(np.fft.fftfreq(N)[None]*40)**2))).real;ve/=ve.std();ho=np.abs(np.mgrid[:N,:N][0]-N/2)>np.abs(np.mgrid[:N,:N][1]-N/2);ve=np.where(ho,ve,ve.T);ma=np.array([186,136,88.])+(ve*8)[...,None]+ruido(N,N,20)[...,None]*5
d=cv2.distanceTransform(mar,cv2.DIST_L2,5);d2=cv2.distanceTransform(255-mar,cv2.DIST_L2,5);so=np.exp(-d2/10)*.42;m=m*(1-so[...,None])+np.array([92,70,48.])*so[...,None];c=np.where(k[...,None],ma,m);bo=np.where(k,np.exp(-(d/2.4)**2),np.exp(-(d2/2.)**2)*.8);ex=np.minimum(np.minimum(np.mgrid[:N,:N][0],N-1-np.mgrid[:N,:N][0]),np.minimum(np.mgrid[:N,:N][1],N-1-np.mgrid[:N,:N][1]));bo=np.maximum(bo,np.exp(-(ex/3.)**2));dg=np.abs(np.abs(np.mgrid[:N,:N][0]-N/2+.5)-np.abs(np.mgrid[:N,:N][1]-N/2+.5));bo=np.maximum(bo,np.exp(-(dg/1.7)**2)*(ex<F)*.7);guarda(tinta(c,np.clip(bo,0,1),.88),'ventana')
W,H=384,704;c=np.ones((H,W,3),'f')*np.array([172,112,66.]);yy,xx=np.mgrid[:H,:W].astype('f');ve=np.fft.ifft2(np.fft.fft2(rn.normal(size=(H,W)))*np.exp(-2*(np.pi)**2*((np.fft.fftfreq(H)[:,None]*60)**2+(np.fft.fftfreq(W)[None]*2.)**2))).real;ve/=ve.std();F=40;an=(W-2*F)/5;tb=((xx-F)//an).astype(int);c+=np.array([0,9,-7,6,-4,3,0,0])[np.clip(tb,0,6)][...,None];c+=(ve*9)[...,None]+ruido(H,W,24)[...,None]*6
c=tinta(c,np.clip((np.abs(ve)-1.8)*1.3,0,1),.4);q=(xx-F)%an;c=tinta(c,np.exp(-(np.minimum(q,an-q)/2.)**2),.8);ma=np.array([146,98,60.])+(ve*7)[...,None];mk=(xx<F)|(xx>W-F)|(yy<F);c=np.where(mk[...,None],ma,c);di=np.minimum(np.minimum(np.abs(xx-F),np.abs(xx-(W-F))),np.where(xx.astype(int)>=0,np.abs(yy-F),99));dentro=(yy>F-3)&(xx>F-3)&(xx<W-F+3);c=tinta(c,np.exp(-(di/2.6)**2)*dentro,.9);ex=np.minimum(np.minimum(xx,W-1-xx),yy);c=tinta(c,np.exp(-(ex/3.)**2),.9)
v=np.zeros((H,W),'u1');cv2.circle(v,(W//2,190),52,255,-1,cv2.LINE_AA);r=np.hypot(xx-W/2,yy-190);vid=np.array([206,226,222.])+ruido(H,W,18)[...,None]*8+(np.exp(-((xx+yy-370)/12)**2)*34)[...,None];c=np.where((r<48)[...,None],vid,np.where((r<64)[...,None],ma+14,c));c=tinta(c,np.exp(-((r-48)/2.2)**2)+np.exp(-((r-64)/2.2)**2)+((np.exp(-((xx-W/2)/3.4)**2)+np.exp(-((yy-190)/3.4)**2))*(r<48)),.85)
for y0 in(330,600):b=np.clip(1-np.abs(yy-y0)/11,0,1)**.3*((xx>F)&(xx<W-F-50));c=c*(1-b[...,None]*.82)+np.array([84,74,66.])*b[...,None]*.82
r=np.hypot(xx-(W-F-34),yy-400);c=np.where((r<14)[...,None],np.array([222,178,88.])+np.clip(8-np.hypot(xx-(W-F-38),yy-395),0,8)[...,None]*6,c);c=tinta(c,np.exp(-((r-14)/2.)**2),.85);guarda(c,'puerta')
# ---------- 7. el mapa del bosque con sus árboles (verde y nevado), debajo de la casa, y la ventana con nieve ----------
for n in('primavera','invierno'):
    m=Image.open(A+f'relieve/{n}-fondo.webp').convert('RGBA');m.alpha_composite(Image.open(A+f'relieve/{n}-arboles.webp').convert('RGBA'));m.convert('RGB').save(S+f'mapa-{n}.webp',quality=78,method=6)
v=np.array(Image.open(S+'ventana.webp').convert('RGB')).astype('f');f=np.array(Image.open(S+'mapa-invierno.webp').convert('RGB').crop((1120,150,1620,650)).resize((512,512),Image.LANCZOS)).astype('f');f=cv2.GaussianBlur(f,(0,0),1.6)*.84+np.array([250,252,255.])*.17
yy,xx=np.mgrid[:512,:512];g=np.exp(-((xx+yy-430)/46)**2)*.3;f=f*(1-g[...,None])+255*g[...,None];d=np.minimum(np.minimum(np.minimum(xx-46,466-xx),np.minimum(yy-46,466-yy)),np.minimum(np.abs(xx-256)-11,np.abs(yy-256)-11));f*=(1-np.exp(-np.maximum(d,0)/10)*.36)[...,None];k=np.clip(d/2.,0,1)[...,None];guarda(v*(1-k)+f*k,'ventana-nieve')
print({f:os.path.getsize(S+f)//1024 for f in sorted(os.listdir(S))})
# hoja para revisar
o=Image.new('RGB',(1640,1100),(255,255,255));x=y=0
for n,(w,h) in(('tablas',(400,336)),('baldosas',(330,330)),('yeso',(330,330)),('papel',(330,330))):o.paste(Image.open(S+n+'.webp').resize((w,h)),(x,0));x+=w+10
o.paste(Image.open(S+'troncos.webp').resize((800,400)),(0,345));o.paste(Image.open(S+'punta.webp').convert('RGB'),(810,345));o.paste(Image.open(S+'viga.webp').resize((620,40)),(1010,345));o.paste(Image.open(S+'ventana.webp').resize((330,330)),(1010,395));o.paste(Image.open(S+'puerta.webp').resize((190,348)),(1350,395))
o.save('/home/claude/banco/m.png')
