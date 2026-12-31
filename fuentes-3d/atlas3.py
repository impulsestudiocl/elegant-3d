# equirectangular → atlas webp 1024×1024 con 7 niveles de desenfoque
import os,numpy as np,cv2; from PIL import Image
O='../luz/'
S=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def dirs(w,h): u=((np.arange(w)+.5)/w-.5)*2*np.pi; v=(.5-(np.arange(h)+.5)/h)*np.pi; A,E=np.meshgrid(u,v); return np.stack([np.sin(A)*np.cos(E),np.sin(E),-np.cos(A)*np.cos(E)],-1).astype('f4'),np.degrees(A),np.degrees(E)
def atlas(c,n,q=92,tope=14.):
    c=np.nan_to_num(c.astype('f4')); c=np.minimum(c,40.); L=[np.minimum(c,tope)]
    for W,sg in [(512,1.5),(256,3.2),(128,7.5),(64,16),(32,32),(16,62)]:
        Wi=512 if sg<3 else 256 if sg<10 else 128; ci=cv2.resize(c,(Wi,Wi//2),interpolation=cv2.INTER_AREA)
        if sg<3: L.append(np.minimum(cv2.GaussianBlur(np.concatenate([ci,ci,ci],1),(0,0),sg/360*Wi*.75)[:,Wi:2*Wi],tope)); continue
        di,_,Ei=dirs(Wi,Wi//2); di=di.reshape(-1,3); wi=np.cos(np.radians(Ei)).ravel(); do,_,_=dirs(W,W//2); do=do.reshape(-1,3); o=np.empty((len(do),3),'f4'); k=1/np.radians(sg)**2; cc=ci.reshape(-1,3)
        for i in range(0,len(do),1024): t=do[i:i+1024]@di.T; w_=np.exp(k*(t-1))*wi; o[i:i+1024]=(w_@cc)/w_.sum(1,keepdims=True)
        L.append(o.reshape(W//2,W,3))
    A=np.zeros((1024,1024,3),'f4'); y=0
    for l in L: A[y:y+l.shape[0],:l.shape[1]]=l; y+=l.shape[0]
    x=np.minimum(A,tope); v=np.sqrt(x/(x+1)); Image.fromarray(np.uint8(np.round(v*255))).save(O+n+'.webp',quality=q,method=6); print(n,os.path.getsize(O+n+'.webp')//1024,'KB media',[round(float(l.mean()),3) for l in L],'max',round(float(L[0].max()),1))
def ver(c): x=np.maximum(c,0)*1.0; y=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14); return np.uint8(np.clip(y,0,1)**(1/2.2)*255)
if __name__=='__main__':
    V=[]
    for n in sys.argv[1:]: c,_=lee(f'env/{n}.exr'); atlas(c,n); V.append(ver(c))
    Image.fromarray(np.concatenate([np.concatenate(V[i:i+2],1) for i in range(0,len(V),2)],0)).resize((1400,350*((len(V)+1)//2))).save('env/v.jpg')
