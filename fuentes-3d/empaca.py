# png de Blender → cuadros/ de la página. python empaca.py oro pc cel frente
import sys,os,json,base64,io,numpy as np,cv2; from PIL import Image
D='png/'; S='../cuadros/'; os.makedirs(S,exist_ok=True); k=sys.argv[1]
def sm(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def limpia(im,z=1.):
    """alisa el grano del vidrio (zonas casi transparentes) y achica"""
    if z!=1: im=im.resize((round(im.width*z),round(im.height*z)),Image.LANCZOS)
    a=np.asarray(im).astype('f4'); al=a[...,3]; k=2*int(im.height/220)+1; P=a[...,:3]*al[...,None]/255; b=cv2.GaussianBlur(al,(k,k),0); PB=cv2.GaussianBlur(P,(k,k),0); m=cv2.GaussianBlur((cv2.dilate(al,np.ones((5,5),'u1'))<105).astype('f4'),(5,5),0); A=al*(1-m)+b*m; P=P*(1-m[...,None])+PB*m[...,None]; A[A<3]=0; C=np.where(A[...,None]>0,P*255/np.maximum(A,1)[...,None],0); return Image.fromarray(np.dstack([C,A]).clip(0,255).round().astype('u1'))
def webp(im,q,aq=60): b=io.BytesIO(); im.save(b,'WEBP',quality=q,alpha_quality=aq,method=6); return b.getvalue()
def orden(n):
    L=[0,n-1]; p=n//2
    while p>=1: L+=[i for i in range(0,n,p) if i not in L]; p//=2
    return L+[i for i in range(n) if i not in L]
def con_sombra(im):
    """la sombra del reloj sobre el cuero: una pegada y corta, otra larga y suave"""
    e=im.width/1300; al=np.asarray(im)[...,3].astype('f4')/255; so=np.where(al>.35,al,0); h,w=so.shape
    def corre(dx,dy,r,f): k=2*int(r*e*1.5)+1; b=cv2.GaussianBlur(so,(k,k),r*e*.5); return f*cv2.warpAffine(b,np.float32([[1,0,dx*e],[0,1,dy*e]]),(w,h))
    s=1-(1-corre(8,16,26,.62))*(1-corre(20,52,110,.5)); y=np.arange(h)[:,None]/h; x=np.arange(w)[None]/w; s=s*np.clip((1-x)*18,0,1)*np.clip(x*18,0,1); A=al+s*(1-al); P=np.asarray(im)[...,:3].astype('f4')*(al/np.maximum(A,1e-4))[...,None]; A[A<.012]=0
    return Image.fromarray(np.dstack([P,A*255]).clip(0,255).round().astype('u1'))
if k=='taller':
    for n in sys.argv[2:]:
        im=con_sombra(limpia(Image.open(f'{D}taller-{n}.png').convert('RGBA'))); open(f'{S}taller-{n}.webp','wb').write(webp(im,80,70)); F=[i for i in range(14) if os.path.exists(f'{D}taller-{n}-{i:02d}.png')]
        if F: assert len(F)==14,(n,F); L=[json.dumps([i,base64.b64encode(webp(con_sombra(limpia(Image.open(f'{D}taller-{n}-{i:02d}.png').convert('RGBA'))),60,50)).decode()],separators=(',',':')) for i in orden(14)]; open(f'{S}taller-{n}.json','w').write('[\n'+',\n'.join(L)+'\n]\n')
        print(n,[os.path.getsize(f'{S}taller-{n}.{e}')//1024 for e in('webp','json') if os.path.exists(f'{S}taller-{n}.{e}')],'KB')
    sys.exit()
def faceta(im,n):
    """los punteros son de dos caras: una toma la luz y la otra queda en sombra, como en un reloj de verdad"""
    izq,der,sat={'oro':(1.75,1.12,.92),'acero':(3.0,1.75,.45),'negro':(1.75,1.12,.92)}[k]; a=np.asarray(im).astype('f4')/255; h,w=a.shape[:2]; x=np.arange(w)[None,:,None]
    g=np.where(x<w/2,izq,der) if n!='seg' else (izq+der)/2; c=a[...,:3]; l=c.max(-1,keepdims=True); g=1+(g-1)*np.clip((.92-l)/.5,0,1); m=c.mean(-1,keepdims=True); c=(m+(c-m)*sat)*g; return Image.fromarray((np.dstack([c.clip(0,1),a[...,3:]])*255).round().astype('u1'),'RGBA')
for modo in sys.argv[2:]:
    if modo=='frente':  # el negro lleva punteros dorados, los mismos del dorado
        im=Image.open(f'{D}{k}-frente-caja.png').convert('RGBA'); open(S+k+'-caja.webp','wb').write(webp(im,84,80))
        for n in('hora','min','seg'): h=Image.open(f"{D}{'oro' if k=='negro' else k}-frente-{n}.png").convert('RGBA'); assert h.getbbox()[0]>=815 and h.getbbox()[2]<=885 and h.getbbox()[1]>=380,h.getbbox(); open(f'{S}{k}-{n}.webp','wb').write(webp(faceta(h.crop((815,380,885,990)),n),88,90))
    else:
        F=[i for i in range(56) if os.path.exists(f'{D}{k}-{modo}-{i:02d}.png')]; O=[i for i in orden(56) if i in F]; L=[]; t=0
        for i in O: b=webp(limpia(im:=Image.open(f'{D}{k}-{modo}-{i:02d}.png').convert('RGBA'),990/im.width if modo=='pc' else 1),58,45); t+=len(b); L.append(json.dumps([i,base64.b64encode(b).decode()],separators=(',',':')))
        open(f'{S}{k}-{modo}.json','w').write('[\n'+',\n'.join(L)+'\n]\n'); f=f'{D}{k}-{modo}-inicio.png'; 
        if os.path.exists(f): open(f'{S}{k}-{modo}.webp','wb').write(webp(limpia(Image.open(f).convert('RGBA')),78,60))
        elif not os.path.exists(f'{S}{k}-{modo}.webp'): open(f'{S}{k}-{modo}.webp','wb').write(webp(limpia(Image.open(f'{D}{k}-{modo}-00.png').convert('RGBA')),78,60))
        print(k,modo,len(L),'cuadros',t//len(L)//1024,'KB c/u',t//1024,'KB')
for f in sorted(os.listdir(S)): 
    if f.startswith(k): print(f,os.path.getsize(S+f)//1024,'KB')
