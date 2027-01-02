# El sticker del osito con su sonrisa suave (2-ene-2027). El dibujo es el de siempre: solo cambia la boca.
# Uso: python3 caras.py <sticker original.webp> <carpeta con base-a.png>   (el original: git show c5a8189:assets/arte/amigo-osito.webp)
import sys,numpy as np,cv2
from PIL import Image
A='/home/claude/app/assets/';o=np.array(Image.open(sys.argv[1]).convert('RGBA'));a=np.array(Image.open(sys.argv[2]+'/base-a.png').convert('RGBA'))
CX,CY,K=211.4,118.3,.445                          # dónde está la boca del sticker y su escala frente al lienzo del vestidor (352, 314)
q=o[...,:3].copy();H,W=q.shape[:2]
M=np.float32([[K,0,CX-352*K],[0,K,CY-314*K]])
# se borra la sonrisa vieja, desde la comisura hasta abajo; la rayita de la nariz se queda
yy,xx=np.mgrid[:H,:W];lum=q.astype(float)@[.3,.59,.11];z=(np.abs(xx-CX)<19)&(yy>CY-5.5)&(yy<CY+8)&~((np.abs(xx-CX)<2.6)&(yy<CY-2))
m=cv2.dilate((z&(lum<185)).astype('u1')*255,np.ones((3,3),'u1'));q=cv2.inpaint(q,m,3,cv2.INPAINT_TELEA)
# la boca nueva: la misma de base-a.png, recortada por su tinta y su interior
Y0,Y1,X0,X1=300,345,310,394;c=a[Y0:Y1,X0:X1,:3].astype(float);osc=np.clip((175-(c@[.3,.59,.11]))/60,0,1);rosa=np.clip((c[...,0]-c[...,1]-62)/24,0,1)
al=np.zeros(a.shape[:2],'f');al[Y0:Y1,X0:X1]=np.maximum(osc,rosa);al[:,345:359][:312]=0
S=4;big=lambda im:cv2.resize(cv2.warpAffine(im,M*S,(W*S,H*S),flags=cv2.INTER_CUBIC),(W,H),interpolation=cv2.INTER_AREA)
pre=big(a[...,:3].astype('f')*al[...,None]);k=np.clip(big(al),0,1)[...,None]
o[...,:3]=(q*(1-k)+pre).clip(0,255).astype('u1');Image.fromarray(o).save(A+'arte/amigo-osito.webp',quality=92,method=6)
