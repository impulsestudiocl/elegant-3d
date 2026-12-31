# El reloj de la casa en Cycles, con la misma coreografía de la portada. Ejes iguales a la web: X derecha, Y arriba, Z hacia la cámara.
import bpy,sys,os,json,zlib,base64,math as Mt,numpy as np
from mathutils import Matrix,Vector as V,Euler
AQUI=os.path.dirname(os.path.abspath(__file__))+'/'
from estudio import mat,nodo,bump,ruido,img,limpia
def lee(p):
    j=json.load(open(p)); b=np.frombuffer(zlib.decompress(base64.b64decode(j['d'])),np.uint8); n=j['v']; K=12
    lo=b[:K*n].reshape(K,n).astype(np.int32); hi=b[K*n:2*K*n].reshape(K,n).astype(np.int32); z=lo|hi<<8; d=np.where(z&1,-((z+1)>>1),z>>1); c=np.cumsum(d,axis=1); c=((c+32768)&65535)-32768
    m=j['i']; o=2*K*n; q=b[o:o+m].astype(np.int64)|b[o+m:o+2*m].astype(np.int64)<<8|b[o+2*m:o+3*m].astype(np.int64)<<16; q=np.where(q&1,-((q+1)>>1),q>>1); I=np.cumsum(q).reshape(-1,3)
    P=c[:3].T*(j['e']/32767); x,y=c[3]/8191.,c[4]/8191.; w=1-abs(x)-abs(y); s=w<0; x2=(1-abs(y))*np.where(x>=0,1,-1); y2=(1-abs(x))*np.where(y>=0,1,-1); x=np.where(s,x2,x); y=np.where(s,y2,y); N=np.c_[x,y,w]; N/=np.linalg.norm(N,axis=1,keepdims=True); return P,N,c[5:7].T*(j['u']/32767),c[11],I
def sol(n,c,r=.24,brillo=1.):  # esfera con brillo de sol: anisotropía alrededor del centro
    a,b,nt=mat(n,c,1,r); b.inputs['Anisotropic'].default_value=.88; tg=nodo(nt,'ShaderNodeTangent',direction_type='RADIAL',axis='Z'); nt.links.new(tg.outputs[0],b.inputs['Tangent']); 
    t=nodo(nt,'ShaderNodeTexCoord'); gr=nodo(nt,'ShaderNodeTexGradient',gradient_type='RADIAL'); nt.links.new(t.outputs['Object'],gr.inputs[0]); ns=nodo(nt,'ShaderNodeTexNoise',noise_dimensions='1D'); ns.inputs['Scale'].default_value=420; ns.inputs['Detail'].default_value=3; nt.links.new(gr.outputs[1],ns.inputs['W']); mr=nodo(nt,'ShaderNodeMapRange'); mr.inputs[3].default_value=r*.75; mr.inputs[4].default_value=r*1.35; nt.links.new(ns.outputs[0],mr.inputs[0]); nt.links.new(mr.outputs[0],b.inputs['Roughness']); return a
def pulido(n,c,r=.05): 
    a,b,nt=mat(n,c,1,r); q=ruido(nt,2.4,6); mr=nodo(nt,'ShaderNodeMapRange'); mr.inputs[3].default_value=r*.7; mr.inputs[4].default_value=r*1.5; nt.links.new(q.outputs[0],mr.inputs[0]); nt.links.new(mr.outputs[0],b.inputs['Roughness']); return a
def cepillado(n,c,r=.2):
    a,b,nt=mat(n,c,1,r); w=ruido(nt,1,3,'UV',(80,1.2,1)); bump(nt,b,w.outputs[0],.006,.35); b.inputs['Anisotropic'].default_value=.55; return a
def perlado(n,c):
    a,b,nt=mat(n,c,1,.22); t=nodo(nt,'ShaderNodeTexCoord'); v=nodo(nt,'ShaderNodeTexVoronoi',feature='F1'); v.inputs['Scale'].default_value=6; v.inputs['Randomness'].default_value=0; nt.links.new(t.outputs['Object'],v.inputs[0]); w=nodo(nt,'ShaderNodeMath',operation='MULTIPLY'); w.inputs[1].default_value=70; nt.links.new(v.outputs[0],w.inputs[0]); s=nodo(nt,'ShaderNodeMath',operation='SINE'); nt.links.new(w.outputs[0],s.inputs[0]); bump(nt,b,s.outputs[0],.004,.5); return a
def cuero(n,c):
    a,b,nt=mat(n,c,0,.50); im=img(nt,AQUI+'cuero.webp','UV',(.7,.7,1),nc=True); sp=nodo(nt,'ShaderNodeSeparateColor'); nt.links.new(im.outputs[0],sp.inputs[0]); bump(nt,b,sp.outputs[2],.035,.9); 
    q=ruido(nt,1.3,5); hs=nodo(nt,'ShaderNodeHueSaturation'); hs.inputs['Color'].default_value=(*c,1); m3=nodo(nt,'ShaderNodeMapRange'); m3.inputs[3].default_value=.7; m3.inputs[4].default_value=1.35; nt.links.new(sp.outputs[2],m3.inputs[0]); nt.links.new(m3.outputs[0],hs.inputs['Value']); nt.links.new(hs.outputs[0],b.inputs['Base Color']); b.inputs['Specular IOR Level'].default_value=.35; return a
def vidrio():
    g=bpy.data.materials.new('m8'); g.use_nodes=True; nt=g.node_tree; nt.nodes.clear(); o=nodo(nt,'ShaderNodeOutputMaterial'); mx=nodo(nt,'ShaderNodeMixShader'); tr=nodo(nt,'ShaderNodeBsdfTransparent'); gl=nodo(nt,'ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value=0; fr=nodo(nt,'ShaderNodeFresnel'); fr.inputs[0].default_value=1.45; mu=nodo(nt,'ShaderNodeMath',operation='MULTIPLY'); mu.inputs[1].default_value=.85; nt.links.new(fr.outputs[0],mu.inputs[0]); nt.links.new(mu.outputs[0],mx.inputs[0]); nt.links.new(tr.outputs[0],mx.inputs[1]); nt.links.new(gl.outputs[0],mx.inputs[2]); nt.links.new(mx.outputs[0],o.inputs[0]); return g
ORO=(1.,.63,.225); ACERO=(.80,.795,.785); CASA=dict(
 oro=dict(m=ORO,dial=(.016,.0135,.0115),cuero=(.036,.0115,.0042),hilo=(.70,.44,.20),glow=(.62,.36,.14),piso=(.050,.030,.014)),
 acero=dict(m=ACERO,dial=(.008,.028,.105),cuero=(.006,.010,.027),hilo=(.62,.66,.74),glow=(.10,.22,.52),piso=(.010,.020,.045)),
 negro=dict(m=(.075,.072,.076),dial=(.090,.004,.009),cuero=(.010,.009,.009),hilo=(.55,.05,.07),glow=(.62,.06,.09),piso=(.045,.006,.010)))
def paleta(k):
    c=CASA[k]; r=.05 if k!='negro' else .09
    return {0:pulido('m0',c['m'],r),1:cepillado('m1',c['m'],r+.15),4:sol('m4',c['dial'],.30),5:perlado('m5',(.97,.66,.30)),6:sol('m6',(.70,.69,.68),.2),7:pulido('m7',(.80,.79,.77),.1),8:vidrio(),9:mat('m9',(.014,.014,.016),0,.3)[0],10:pulido('m10',(1.,.76,.42),.16),11:cuero('m11',c['cuero']),12:mat('m12',c['hilo'],0,.7)[0],13:pulido('m13',(.95,.42,.22),.18),14:pulido('m14',(.05,.11,.5),.1),15:mat('m15',(.5,.01,.05),0,.05,Coat_Weight=1.)[0],16:pulido('m16',(.78,.77,.75),.18),17:pulido('m17',(1.,.72,.36),.22),20:pulido('m20',(1.,.64,.24),.06)}
def carga(P):
    """una pieza = un vacío; cada material de la pieza, una malla"""
    pz={}
    for f in('casa','maquina'):
        p,N,U,c,I=lee(AQUI+f'{f}.json'); t=c[I[:,0]]
        for k in np.unique(t):
            q,m=int(k)//32,int(k)%32
            if m==0 and (q==3 or q>10): m=20
            J=I[t==k]; v,j=np.unique(J,return_inverse=True); j=j.reshape(-1,3); me=bpy.data.meshes.new(f'{f}{k}'); me.from_pydata(p[v].tolist(),[],j.tolist()); uv=me.uv_layers.new(); uv.data.foreach_set('uv',U[v][j.ravel()].ravel()); me.shade_smooth(); me.normals_split_custom_set(N[v][j.ravel()].tolist()); me.materials.append(P.get(m) or P[0]); o=bpy.data.objects.new(f'{f}{k}',me); bpy.context.scene.collection.objects.link(o)
            if q not in pz: e=bpy.data.objects.new(f'pieza{q}',None); bpy.context.scene.collection.objects.link(e); pz[q]=e
            o.parent=pz[q]; 
            if m==8: o.visible_shadow=False
    g=bpy.data.objects.new('grupo',None); bpy.context.scene.collection.objects.link(g)
    for e in pz.values(): e.parent=g
    # el panel grande solo ilumina metal y esfera: en el vidrio se vería como una mancha
    q=bpy.data.collections.new('sin_vidrio')
    for o in bpy.context.scene.collection.objects:
        if o.type=='MESH' and o.data.materials and not o.data.materials[0].name.startswith('m8'): q.objects.link(o)
    for l in LUCES[3:]: l.light_linking.receiver_collection=q
    return g,pz
def mundo(k,fuerza=.80):
    src=open(AQUI+'luzheroe.py').read().split("V=[hace")[0].replace('atlas(c,n); return ver(c)','return c'); ns={}; exec(compile(src,'luz','exec'),ns); c=ns['hace'](k,CASA[k]['glow'],CASA[k]['piso']); g=c.max(-1,keepdims=True); c=c*np.clip(g/.55,0,1)**.28; h,w=c.shape[:2]
    im=bpy.data.images.new('luz',w,h,float_buffer=True); a=np.ones((h,w,4),'f4'); a[...,:3]=c[::-1]; im.colorspace_settings.name='Linear Rec.709'; im.pixels.foreach_set(a.ravel()); im.pack()
    wo=bpy.data.worlds.new('w'); bpy.context.scene.world=wo; wo.use_nodes=True; nt=wo.node_tree; t=nodo(nt,'ShaderNodeTexCoord'); s=nodo(nt,'ShaderNodeSeparateXYZ'); cb=nodo(nt,'ShaderNodeCombineXYZ'); e=nodo(nt,'ShaderNodeTexEnvironment'); e.image=im; nt.links.new(t.outputs['Generated'],s.inputs[0]); nt.links.new(s.outputs[2],cb.inputs[0]); nt.links.new(s.outputs[0],cb.inputs[1]); nt.links.new(s.outputs[1],cb.inputs[2]); nt.links.new(cb.outputs[0],e.inputs[0]); b=nt.nodes['Background']; nt.links.new(e.outputs[0],b.inputs[0]); b.inputs[1].default_value=fuerza; wo.cycles.sampling_method='MANUAL'; wo.cycles.sample_map_resolution=1024
# ───── la coreografía: copia exacta de js/portada.js ─────
def ac(x,a=0.,b=1.): return min(b,max(a,x))
def pista(K):
    n=len(K); d=[(K[i+1][1]-K[i][1])/(K[i+1][0]-K[i][0]) for i in range(n-1)]; m=[0.]+[0. if d[i-1]*d[i]<=0 else 2*d[i-1]*d[i]/(d[i-1]+d[i]) for i in range(1,n-1)]+[0.]
    def f(p):
        if p<=K[0][0]: return K[0][1]
        if p>=K[-1][0]: return K[-1][1]
        i=0
        while p>K[i+1][0]: i+=1
        h=K[i+1][0]-K[i][0]; t=(p-K[i][0])/h; a=t*t*(3-2*t); return K[i][1]*(1-a)+K[i+1][1]*a+h*(t*(1-t)**2*m[i]-t*t*(1-t)*m[i+1])
    return f
LEJOS=[[0,0,4.55],[0,0,3.60],[0,0,2.05],[0,0,1.30],[0,0,-.15],[.95,-.75,-.95],[0,0,-2.05],[0,0,-3.35],[1.05,0,-2.05],[0,1.0,-2.15],[0,-1.0,-2.15],[0,0,2.05],[0,0,2.38],[0,0,2.72]]
LADO={9:[4.4,.5,-3.4],10:[1.7,-1.5,-2.8]}; SITIO={4:-.215,5:-.215}
ENTRA=[[.46,.78],[.52,.82],[.34,.64],[.22,.54],[.06,.38],[.14,.46],[.00,.30],[.00,.34],[.62,.86],[.66,.98],[.66,.98],[.32,.62],[.35,.64],[.38,.66]]; ARMADO=(.03,.54)
PC=dict(s=pista([[0,1.05],[.34,1.22],[.56,1.62],[.70,1.66],[.83,4.05],[1,4.15]]),rx=pista([[0,.27],[.34,.22],[.64,0],[1,0]]),ry=pista([[0,-.90],[.34,-.70],[.52,-.40],[.65,0],[1,0]]),rz=pista([[0,-.15],[.4,-.05],[.64,0],[1,0]]))
CEL=dict(s=pista([[0,.55],[.34,.74],[.60,.98],[.70,1],[.83,2.9],[1,3.0]]),rx=pista([[0,.66],[.34,.46],[.64,0],[1,0]]),ry=pista([[0,-.56],[.34,-.44],[.52,-.28],[.65,0],[1,0]]),rz=pista([[0,.20],[.4,.08],[.64,0],[1,0]]))
def pose(g,pz,p,cel=False,hora=(10,8.5,34),sin_punteros=False,s=None):
    C=CEL if cel else PC; g.scale=(s or C['s'](p),)*3; g.rotation_mode='QUATERNION'; R=Matrix.Rotation(C['rx'](p),3,'X')@Matrix.Rotation(C['ry'](p),3,'Y')@Matrix.Rotation(C['rz'](p),3,'Z'); g.rotation_quaternion=R.to_quaternion(); a=ac((p-ARMADO[0])/(ARMADO[1]-ARMADO[0]))
    for i,e in pz.items():
        b,c=ENTRA[i]; k=ac((a-b)/(c-b)); f=1-k*k*k*(k*(k*6-15)+10); L=LADO[i] if cel and i in LADO else LEJOS[i]; e.location=(L[0]*f,L[1]*f,L[2]*f+SITIO.get(i,0))
        h,m,s=hora; an={11:-(h%12+m/60)/12,12:-m/60,13:-s/60}.get(i,0)*2*Mt.pi; e.rotation_euler=(0,0,an)
        for o in e.children: o.hide_render=sin_punteros and i in(2,11,12,13)
LUCES=[]
def focos(k):
    """dos luces que siguen al reloj: una ventana arriba a la izquierda y un filo a la derecha"""
    from estudio import area
    f=(1,.95,.88) if k!='acero' else (.93,.96,1); LUCES[:]=[area('ventana',(-6.5,9.5,15),(0,0,0),9,5,1,f),area('filo',(9.5,-1.5,10),(0,0,0),1.6,9,1,(1,.90,.76) if k!='acero' else (.80,.90,1)),area('bajo',(-3,-10,9),(0,0,0),7,1.6,1,f),area('panel',(-1.5,4.2,27),(0,0,0),11,7,1,f)]
def alumbra(p,cel=False):
    q=ac((p-.30)/.34); q=q*q*(3-2*q); a=(1.15 if cel else .55)
    for l,e0,e1 in zip(LUCES,(900,240,120,60),(2100,620,520,5600)): l.data.energy=(e0*a)*(1-q)+e1*q
def camara(w,h,cx=0,cy=0,alto=11.082):
    """alto: unidades del reloj que caben en la foto, vistas desde 24 de distancia"""
    c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); sc=bpy.context.scene; sc.collection.objects.link(o); sc.camera=o; o.location=(0,0,24); c.dof.use_dof=True; c.dof.focus_distance=24; c.dof.aperture_fstop=.16; c.dof.aperture_blades=0; c.sensor_fit='VERTICAL'; c.sensor_height=24; c.lens=12/((alto/2)/24); c.shift_x=cx/max(alto*w/h,alto) ; c.shift_y=cy/max(alto*w/h,alto); sc.render.resolution_x=w; sc.render.resolution_y=h; sc.render.film_transparent=True; return o
def prepara(k='oro',spp=40,umbral=.05):
    sc=limpia(); sc.render.use_persistent_data=True; sc.cycles.samples=spp; sc.cycles.use_adaptive_sampling=True; sc.cycles.adaptive_threshold=umbral; sc.cycles.adaptive_min_samples=12; sc.cycles.max_bounces=6; sc.cycles.glossy_bounces=4; sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'; sc.render.image_settings.color_depth='8'; sc.view_settings.look='AgX - Medium High Contrast'; mundo(k); focos(k); return sc
