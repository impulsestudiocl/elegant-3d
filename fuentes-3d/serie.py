# Todos los cuadros de una terminación. python serie.py oro pc|cel|frente [cuántos]
import sys,time; from escena import *
k,modo,N=sys.argv[1],sys.argv[2],int(sys.argv[3]) if len(sys.argv)>3 else 56; FIN=.655; os.makedirs('png',exist_ok=True)
sc=prepara(k,(40 if k=='oro' else 22) if modo!='frente' else 64); P=paleta(k); g,pz=carga(P); T0=time.time()
def tira(f): sc.render.filepath=os.path.abspath(f'png/{k}-{modo}-{f}.png'); bpy.ops.render.render(write_still=True)
if modo in('pc','cel'):
    c=modo=='cel'; W,H=(600,960) if c else ((1100,880) if k=='oro' else (990,792)); camara(W,H)
    for i in range(N):
        if os.path.exists(f'png/{k}-{modo}-{i:02d}.png'): continue
        p=FIN*i/(N-1); pose(g,pz,p,c); alumbra(p,c); tira(f'{i:02d}')
    sc.render.resolution_x=1000 if c else 1760; sc.render.resolution_y=1600 if c else 1408; sc.cycles.samples=72; pose(g,pz,0,c); alumbra(0,c); tira('inicio')
else:
    camara(1700,1700,alto=5.6*1.66); pose(g,pz,FIN,s=1.66,sin_punteros=True); alumbra(1)
    tira('caja')
    # cada puntero solo, apuntando a las 12
    for n,q in(('hora',11),('min',12),('seg',13)):
        pose(g,pz,FIN,s=1.66,hora=(12,0,0))
        for i,e in pz.items():
            for o in e.children: o.hide_render=i!=q and not(q==13 and i==2)
        tira(n)
print('LISTO',k,modo,round(time.time()-T0))
