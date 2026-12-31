import numpy as np,cv2
from PIL import Image
from collections import deque
def limpiar(n):
    im=np.array(Image.open(n+'-2x.png').convert('RGB'));A=np.array(Image.open(f'../app/assets/arte/amigo-{n}.webp').convert('RGBA').resize((1050,1050),Image.LANCZOS))[:,:,3]
    # el borde blanco de calcomania: lo casi blanco conectado con el exterior
    mn=im.min(2).astype(int);mx=im.max(2).astype(int);cl=((mn>222)&(mx-mn<16))|(A<128)
    ff=cl.astype('u1');ff=cv2.copyMakeBorder(ff,1,1,1,1,cv2.BORDER_CONSTANT,value=1)
    ff=cv2.erode(ff,np.ones((3,3),'u1')) if n!='conejo' else cv2.erode(ff,np.ones((5,5),'u1'))
    q,l=cv2.connectedComponents(ff,connectivity=4);out=(l==l[0,0]).astype('u1');out=cv2.dilate(out,np.ones((5,5),'u1') if n!='conejo' else np.ones((7,7),'u1'))[1:-1,1:-1]
    m=1-out;q,l,st,_=cv2.connectedComponentsWithStats(m);
    g=st[1:,4].max()
    for j in range(1,q):
        if st[j,4]<g*.02:m[l==j]=0
    a=cv2.GaussianBlur(m*255.,(0,0),1.3);a=np.clip((a-110)*2.2,0,255).astype('u1')
    return im,a
if __name__=='__main__':
    R=[]
    for n in'osito ardilla conejo erizo raton zorro'.split():
        im,a=limpiar(n);b=np.full_like(im,(120,90,150));v=(im*(a[...,None]/255.)+b*(1-a[...,None]/255.)).astype('u1').copy()
        for k in range(0,1050,100):
            cv2.line(v,(k,0),(k,1049),(0,0,0) if k%500==0 else (90,90,90),1);cv2.line(v,(0,k),(1049,k),(0,0,0) if k%500==0 else(90,90,90),1);cv2.putText(v,str(k),(k+2,12),0,.45,(255,255,0),1);cv2.putText(v,str(k),(2,k+14),0,.45,(255,255,0),1)
        R.append(v[:,150:950] if n not in('x',) else v)
    Image.fromarray(np.vstack([np.hstack(R[:3]),np.hstack(R[3:])])).save('anim.png')
