import numpy as np,cv2,json,scipy.ndimage as nd,sys
from PIL import Image
from hacer import cerca,muestrear,b64
A='/home/claude/app/assets/vestidor/';W,H=700,1051
from pathlib import Path
import os
if not os.path.exists('vest.npy'):
    from prof import prof
    im=None;
    bl=Image.new('RGBA',(1051,1051),'white');bl.alpha_composite(Image.open(A+'base.webp').convert('RGBA'),(175,0));np.save('vest.npy',prof(np.array(bl.convert('RGB'))[:,:,::-1],770))
d=np.load('vest.npy').astype('f')[:,175:875]
b=np.array(Image.open(A+'base.webp').convert('RGBA'));im=b[...,:3];s=b[...,3]>127;q,l,t,_=cv2.connectedComponentsWithStats(s.astype('u1'));s=l==1+t[1:,4].argmax()
un=s.copy();cu=np.zeros_like(s)
import re
ropa=re.findall(r'"([\w-]+)"',open('/home/claude/app/js/ropa.js').read());api=open('/home/claude/app/js/api.js').read()
for r in ropa:
    a=np.array(Image.open(A+r+'.webp').convert('RGBA'))[...,3]>40;un|=a
    m=re.search(r"id: '"+r+r"'[^}]*ranura: '(\w+)'",api);assert m,r
    if m[1]=='cuello':cu|=a
yy,xx=np.mgrid[:H,:W].astype('f')
g=im.max(2).astype(int);osc=((g<75)&s&(yy>190)&(yy<280)&(xx>240)&(xx<440)).astype('u1');q,l,t,c=cv2.connectedComponentsWithStats(osc);L=sorted([(t[j,4],c[j].tolist(),t[j,2:4].tolist()) for j in range(1,q)],reverse=True)[:5];print(L)
h=np.array([503,438.]);m=np.array([562,705.]);R=25;eje=(m-h)/np.hypot(*(m-h));lar=float(np.hypot(*(m-h)))
P=[(503,438),(515,405),(560,420),(650,560),(650,760),(560,745),(538,728),(531,700),(530,660),(527,628),(520,596),(510,560),(498,520),(487,480),(478,440)]
pm=cv2.fillPoly(np.zeros((H,W),'u1'),[np.array(P,'i4')],1)>0;pro=(xx-h[0])*eje[0]+(yy-h[1])*eje[1]
brazo=(pm&(pro>-6)|(np.hypot(xx-h[0],yy-h[1])<R))&un
inn=cv2.erode(s.astype('u1'),np.ones((17,17),'u1'))>0;v=cv2.GaussianBlur(cerca(d,inn),(0,0),5);lo,hi=np.percentile(v[s],[2,99.7]);v=((v-lo)/(hi-lo)).clip(-.2,1.1)
dt=nd.distance_transform_edt(un if 0 else s);q=(dt/65).clip(0,1);red=np.sqrt(1-(1-q)**2);z=cv2.GaussianBlur((v*140+cv2.GaussianBlur(red.astype('f'),(0,0),4)*54).astype('f'),(0,0),3)
neck=(349,362);cab=1/(1+np.exp((yy-neck[1])/15));orejas=[(206,150),(494,150)];OR=[]
for k,(ex,ey) in enumerate(orejas):
    w=((xx<ex+28) if k==0 else (xx>ex-28))&(yy<ey);w=w*((ey-yy)/(ey-80)).clip(0,1);OR.append(cv2.GaussianBlur(w.astype('f'),(0,0),11)*.0+cv2.GaussianBlur(w.astype('f'),(0,0),11))
partes=[]
for k,(sil,st) in enumerate([(un,12.5),(brazo,10.5),(cu,12.5)]):
    ys,xs=np.nonzero(sil);x0,x1,y0,y1=max(xs.min()-8,0),min(xs.max()+8,W-1),max(ys.min()-8,0),min(ys.max()+8,H-1);nx,ny=int((x1-x0)/st)+2,int((y1-y0)/st)+2;Xs=np.linspace(x0,x1,nx);Ys=np.linspace(y0,y1,ny)
    ra=cv2.dilate(sil.astype('u1'),np.ones((9,9),'u1'));cel=np.array([[ra[int(Ys[j]):int(Ys[j+1])+1,int(Xs[i]):int(Xs[i+1])+1].any() for i in range(nx-1)] for j in range(ny-1)])
    pes=np.stack([(muestrear(w.astype('f'),Xs,Ys).clip(0,1)*255) for w in(cab,OR[0],OR[1],np.zeros_like(yy))],-1).astype('u1')
    partes.append({'caja':[int(x0),int(y0),int(x1),int(y1)],'nx':nx,'ny':ny,'z':b64(muestrear(z+[0,13,1][k],Xs,Ys).round().astype('<i2')),'w':b64(pes),'c':b64(np.packbits(cel))});print(k,partes[-1]['caja'],nx,ny)
ojos=[L[i][1] for i in range(len(L)) if L[i][2][1]>16 and abs(L[i][1][1]-L[0][1][1])<200][:3];ojos=sorted([o for o in ojos if abs(o[0]-349)>30],key=lambda o:o[0])[:2];r_=[11,15];piel=[]
for ex,ey in ojos:
    an=np.hypot((xx-ex)/r_[0],(yy-ey)/r_[1]);piel.append(np.median(im[(an>1.7)&(an<2.4)&(yy>ey-18)],0).tolist())
print('ojos',ojos,piel)
pie=int(np.nonzero(s)[0].max());o=dict(n='osito',viste=1,partes=partes,ojos=ojos,r=r_,piel=piel,cuello=list(neck),orejas=orejas,hombro=h.tolist(),largo=lar,eje=eje.tolist(),R=R,rc=36,delante=1,gordo=[.52,.16,.20],alza=2.02,codo=.42,sube=6,cola=None,pie=pie,cx=float(np.nonzero(s[pie-40:pie].any(0))[0].mean()),brazo=P,
 corte=[(503,438),(530,395),(560,420),(650,560),(650,760),(560,745),(543,728),(536,700),(535,660),(532,628),(525,596),(515,560),(503,520),(492,480)])
R,M=json.load(open('amigos2.json'));D=[o]+list(R.values())
os.makedirs('/home/claude/app/assets/relieve',exist_ok=True);open('/home/claude/app/assets/relieve/animales.json','w').write(json.dumps(D,default=float,separators=(',',':')))

P0=o['partes'];M0={'osito':dict(cuerpo=P0[0]['caja'],brazo=P0[1]['caja'],hombro=h.tolist(),eje=[round(float(x),4) for x in eje],R=R_ if 0 else 25,cuello=list(neck),ojos=[[round(v,1) for v in e] for e in ojos],r=r_,piel=['#%02x%02x%02x'%tuple(int(v) for v in p) for p in piel],pie=pie,cx=round(o['cx'],1),delante=1,viste=1,cuellera=P0[2]['caja'],rc=36,pb=[list(p) for p in P],pc=[list(p) for p in o['corte']])};M0.update(M)
open('/home/claude/app/js/muneco-datos.js','w').write('/* Medidas de cada personaje para js/muneco.js. GENERADO por herramientas/relieve/vestir.py (el osito) y amigos2.py (los demás) */\nwindow.BOSQUE_MUNECOS = '+json.dumps(M0,separators=(',',':'),default=float)+';\n')
