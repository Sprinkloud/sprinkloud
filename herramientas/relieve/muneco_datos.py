import json,numpy as np,cv2,os
from PIL import Image
A='/home/claude/app/assets/relieve/';D=json.load(open(A+'animales.json'));O={};S='/home/claude/app/assets/muneco/';os.makedirs(S,exist_ok=True)
for d in D:
    n=d['n'];c0=d['partes'][0]['caja'];c1=d['partes'][1]['caja'];o=dict(cuerpo=c0,brazo=c1,hombro=d['hombro'],eje=[round(x,4) for x in d['eje']],R=d['R'],cuello=[round(x,1) for x in d['cuello']],ojos=[[round(x,1) for x in e] for e in d['ojos']],r=d['r'],piel=['#%02x%02x%02x'%tuple(int(v) for v in p) for p in d['piel']],pie=d['pie'],cx=round(d['cx'],1),delante=d['delante'])
    if d.get('viste'):o.update(viste=1,cuellera=d['partes'][2]['caja'],rc=d['rc'],pb=d['brazo'],pc=d['corte'])
    else:
        im=Image.open(A+n+'-0.webp').convert('RGBA');h=520;im.resize((round(im.width*h/im.height),h),Image.LANCZOS).save(S+n+'.webp',quality=86,method=6)
        b=np.array(Image.open(A+n+'-1.webp').convert('RGBA'));H,W=b.shape[:2];k=(c1[2]-c1[0])/W;yy,xx=np.mgrid[:H,:W];pro=(xx*k+c1[0]-d['hombro'][0])*d['eje'][0]+(yy*k+c1[1]-d['hombro'][1])*d['eje'][1]
        a=b[...,3].astype('f')
        if d['delante']:t=((pro+d['R']*.95)/(d['R']*.95)).clip(0,1);a*=t*t*(3-2*t)
        b[...,3]=a.clip(0,255).astype('u1');im2=Image.fromarray(b);z=h/im.height;im2.resize((round(W*z),round(H*z)),Image.LANCZOS).save(S+n+'-brazo.webp',quality=86,method=6)
    O[n]=o
open('/home/claude/app/js/muneco-datos.js','w').write('/* Medidas de cada personaje para js/muneco.js. GENERADO por herramientas/relieve/muneco_datos.py */\nwindow.BOSQUE_MUNECOS = '+json.dumps(O,separators=(',',':'),default=float)+';\n')
