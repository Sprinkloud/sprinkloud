# Los árboles del mapa alrededor de la casita 3D (2-ene-2027), en verde y con nieve; la nieve del jardín y de las ventanas; y cuánto piso
# ocupa cada calcomanía acostada (js/casita-huellas.js).
import numpy as np,cv2,os,json,re
from PIL import Image
from scipy import ndimage as nd
A=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','assets')+'/';S=A+'casita3d/'
def pol(P,off=(0,0),k=1):m=np.zeros((2048,2048),'u1');cv2.fillPoly(m,[np.array([[x/k+off[0],y/k+off[1]] for x,y in P]).round().astype('i4')],255);return m>0
def comp(al,x,y):l,_=nd.label(nd.binary_erosion(al,iterations=2));return nd.binary_dilation(l==l[y,x],iterations=3)
def abanico(ap,base,medias,tronco):   # silueta de un pino: punta, pie, medios anchos (izq, der) por altura y tronco
    L=[ap]+[(ap[0]+d,ap[1]+h) for h,_,d in medias]+[(tronco[1],medias[-1][0]+ap[1]),(tronco[1],base),(tronco[0],base),(tronco[0],medias[-1][0]+ap[1])]+[(ap[0]-i,ap[1]+h) for h,i,_ in medias[::-1]];return L
def saca(n):
    im=np.array(Image.open(A+f'relieve/{n}-arboles.webp').convert('RGBA'));al=im[...,3]>110;D=(1220,580);V=lambda P:pol(P,(0,180),.628)
    if n=='primavera':
        R=[(pol(abanico((568,20),750,[(70,35,37),(130,68,60),(190,88,84),(250,108,98),(310,130,112),(355,138,118),(410,148,122),(450,140,112),(500,163,148),(536,160,156),(552,40,60)],(536,606)),D)),
           comp(al,500,700),comp(al,600,1400)&~pol([(716,1000),(900,1000),(900,1240),(716,1240)]),
           pol(abanico((657,200),614,[(70,34,34),(130,50,50),(200,64,62),(250,62,64),(290,76,76),(318,76,74),(330,24,24)],(640,678))),
           pol(abanico((272,374),732,[(60,26,28),(120,50,48),(180,60,58),(240,80,76),(300,88,84),(318,40,40)],(254,292)))]
    else:
        R=[(pol(abanico((638,60),845,[(70,44,46),(120,80,76),(165,84,84),(200,76,90),(240,140,116),(300,146,126),(345,140,122),(400,186,132),(450,170,120),(490,186,142),(530,200,172),(572,194,168),(592,80,66)],(590,672)),D)),
           comp(al,500,700),pol([(415,1100),(715,1100),(715,1625),(415,1625)]),comp(al,660,450),
           pol(abanico((165,600),1045,[(60,26,26),(110,54,50),(170,78,72),(230,92,90),(290,110,106),(350,128,124),(382,128,122),(392,30,30)],(146,186)))]
    o=[]
    for m in R:
        m=m&al;l,k=nd.label(m);m=l==(1+np.argmax(nd.sum(m,l,range(1,k+1))));y,x=np.where(m);b=(x.min()-3,y.min()-3,x.max()+4,y.max()+2);b=(max(0,b[0]),max(0,b[1]),min(2048,b[2]),b[3])
        q=im.copy();q[...,3]=np.minimum(im[...,3],(nd.gaussian_filter(m.astype(float),.8)*1.3).clip(0,1)*255);q=q[b[1]:b[3],b[0]:b[2]];
        idx=nd.distance_transform_edt(q[...,3]<200,return_distances=False,return_indices=True);q[...,:3]=q[...,:3][idx[0],idx[1]]   # el color sigue un poco más allá del borde: sin orillas claras
        o.append(Image.fromarray(q))
    return o
W,H=1640,700;rect={}
for n in('primavera','invierno'):
    L=saca(n);t=np.zeros((H,W,4),'u1');t[...,:3]=(90,100,70);x=4;r=[]
    for i,q in enumerate(L):
        k=[690,430,560,420,430][i]/q.height;q=q.resize((round(q.width*k),round(q.height*k)),Image.LANCZOS);t[4:4+q.height,x:x+q.width]=np.array(q);r.append([round(x/W,4),round(1-(4+q.height)/H,4),round((x+q.width)/W,4),round(1-4/H,4),round(q.width/q.height,3)]);x+=q.width+8
    print(n,x);Image.fromarray(t).save(S+f'arboles-{n}.webp',quality=86,method=6,exact=True);rect[n]=r
# ---------- nieve: el jardín y la ventana ----------
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'casita3d_texturas.py')).read().split('# ---------- 1. tablas')[0].split('\n',3)[3])
N=1024;c=np.array([232,238,242.])+ruido(N,N,70,1)[...,None]*np.array([7,5,3.])+ruido(N,N,24,2)[...,None]*np.array([5,4,2.4])+ruido(N,N,1,3)[...,None]*1.6;b=np.abs(ruido(N,N,34,4));c-=(np.exp(-(b/.09)**2)*4.5)[...,None]*np.array([1.3,1,.6]);M=np.zeros((N*2,N*2),'u1');rn=np.random.default_rng(5)
for i in range(70):
    x,y=rn.uniform(0,N,2)
    for j in range(4):
        q=rn.uniform(-.8,.8);l=rn.uniform(6,13)
        for ox in(-N,0,N):
            for oy in(-N,0,N):cv2.line(M,(int((x+ox+q*6)*2),int((y+oy)*2)),(int((x+ox+q*6+np.sin(q)*l)*2),int((y+oy-np.cos(q)*l)*2)),255,2,cv2.LINE_AA)
k=cv2.resize(M,(N,N),interpolation=cv2.INTER_AREA)[...,None]/255*.42;c=c*(1-k)+np.array([136,140,112.])*k;guarda(c,'pasto-nieve',84)
v=np.array(Image.open(S+'ventana.webp').convert('RGB')).astype('f');f=np.array(Image.open(A+'relieve/invierno-fondo.webp').convert('RGB').crop((1120,150,1620,650)).resize((512,512),Image.LANCZOS)).astype('f');a=np.array(Image.open(A+'relieve/invierno-arboles.webp').convert('RGBA').crop((1120,150,1620,650)).resize((512,512),Image.LANCZOS)).astype('f');f=f*(1-a[...,3:]/255)+a[...,:3]*a[...,3:]/255;f=cv2.GaussianBlur(f,(0,0),1.6)*.84+np.array([250,252,255.])*.17
yy,xx=np.mgrid[:512,:512];g=np.exp(-((xx+yy-430)/46)**2)*.3;f=f*(1-g[...,None])+255*g[...,None];d=np.minimum(np.minimum(np.minimum(xx-46,466-xx),np.minimum(yy-46,466-yy)),np.minimum(np.abs(xx-256)-11,np.abs(yy-256)-11));f*=(1-np.exp(-np.maximum(d,0)/10)*.36)[...,None];k=np.clip(d/2.,0,1)[...,None];guarda(v*(1-k)+f*k,'ventana-nieve')
# ---------- huellas: cuánto piso ocupa cada calcomanía (para no meterse en las paredes) ----------
E=1.32;q=2**-.5;B=json.loads(re.search(r'\[.*?\]',open(A+'../js/arte.js').read(),re.S)[0]);hu={}
for b in B:
    f=A+'arte/'+b+'.webp'
    if not os.path.exists(f):continue
    al=np.array(Image.open(f).convert('RGBA').resize((96,96)))[...,3]>150;y,x=np.where(al);u=(x+.5)/96-.5;w=(.5-(y+.5)/96)*E;X=u*q-w*q;Z=-u*q-w*q;hu[b]=[round(float(t),2) for t in(np.percentile(X,1),np.percentile(X,99),np.percentile(Z,1),np.percentile(Z,99))]
open(A+'../js/casita-huellas.js','w').write('/* Cuánto piso ocupa cada calcomanía acostada en la casita 3D: [x0, x1, z0, z1], en partes de su ancho. GENERADO por herramientas/relieve/casita3d_arboles.py, igual que dónde está cada árbol en su lámina. */\nwindow.CASITA_HUELLAS = '+json.dumps(hu,separators=(',',':'))+';\nwindow.CASITA_ARBOLES = '+json.dumps(rect,separators=(',',':'))+';\n')
print({f:os.path.getsize(S+f)//1024 for f in os.listdir(S) if 'nieve' in f or 'arb' in f},hu['cama-parches'],hu['sillon'],os.path.getsize(A+'../js/casita-huellas.js'))
t=Image.new('RGB',(1660,1900),(150,190,110))
for i,n in enumerate(('primavera','invierno')):a=Image.open(S+f'arboles-{n}.webp');t.paste(a,(0,i*710),a)
t.paste(Image.open(S+'pasto-nieve.webp').crop((0,0,900,460)),(0,1430));t.paste(Image.open(S+'ventana-nieve.webp').resize((440,440)),(920,1430));t.save('/home/claude/banco/m.png')
