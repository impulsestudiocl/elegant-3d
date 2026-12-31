# Estudio de fotos: mundos de color, luz de softbox y materiales. Todo queda a escala: el producto mide ~4.4 de alto.
import bpy,bmesh,os,sys,math as Mt,numpy as np
from mathutils import Vector as V,Matrix
TX='../tex/'; TX0='tx0/'
def limpia():
    bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; sc.render.engine='CYCLES'; c=sc.cycles; c.device='CPU'; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.max_bounces=9; c.diffuse_bounces=3; c.glossy_bounces=5; c.transmission_bounces=8; c.transparent_max_bounces=12; c.sample_clamp_indirect=6; c.caustics_reflective=False; c.caustics_refractive=False; c.blur_glossy=.4
    sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'; sc.render.use_persistent_data=True; return sc
def mat(n,c=(1,1,1),m=0,r=.4,**k):
    a=bpy.data.materials.new(n); a.use_nodes=True; b=a.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*c,1); b.inputs['Metallic'].default_value=m; b.inputs['Roughness'].default_value=r
    for q,v in k.items(): b.inputs[q.replace('_',' ')].default_value=(*v,1) if isinstance(v,tuple) and len(v)==3 else v
    return a,b,a.node_tree
def nodo(nt,t,**k):
    n=nt.nodes.new(t)
    for q,v in k.items():
        if q in n.inputs.keys() if hasattr(n.inputs,'keys') else False: n.inputs[q].default_value=v
        else: setattr(n,q,v)
    return n
def bump(nt,b,sal,dist,fz):
    u=nodo(nt,'ShaderNodeBump'); u.inputs['Distance'].default_value=dist; u.inputs['Strength'].default_value=fz; nt.links.new(sal,u.inputs['Height']); nt.links.new(u.outputs[0],b.inputs['Normal']); return u
def ruido(nt,esc,det=4,co='Object',vec=(1,1,1),rug=.5):
    t=nodo(nt,'ShaderNodeTexCoord'); m=nodo(nt,'ShaderNodeMapping'); m.inputs['Scale'].default_value=vec; n=nodo(nt,'ShaderNodeTexNoise'); n.inputs['Scale'].default_value=esc; n.inputs['Detail'].default_value=det; n.inputs['Roughness'].default_value=rug; nt.links.new(t.outputs[co],m.inputs[0]); nt.links.new(m.outputs[0],n.inputs['Vector']); return n
def img(nt,f,co='UV',esc=(1,1,1),lug=(0,0,0),nc=False,ext='REPEAT'):
    t=nodo(nt,'ShaderNodeTexCoord'); m=nodo(nt,'ShaderNodeMapping'); m.inputs['Scale'].default_value=esc; m.inputs['Location'].default_value=lug; i=nodo(nt,'ShaderNodeTexImage'); i.image=bpy.data.images.load(os.path.abspath(f),check_existing=True); i.extension=ext
    if nc: i.image.colorspace_settings.name='Non-Color'
    i.image.alpha_mode='CHANNEL_PACKED'; nt.links.new(t.outputs[co],m.inputs[0]); nt.links.new(m.outputs[0],i.inputs[0]); return i
METAL=dict(acero=(.72,.715,.70),oro=(1.,.66,.27),rosa=(.96,.55,.38),negro=(.035,.035,.038),azul=(.03,.06,.20),plata=(.90,.895,.88),cobre=(.93,.42,.22))
def metal(n,c,r=.07,cep=False,uv=True):
    a,b,nt=mat(n,c,1,r); 
    # huellas mínimas del uso: rompe el brillo perfecto
    q=ruido(nt,3.2,6); mr=nodo(nt,'ShaderNodeMapRange'); mr.inputs[3].default_value=r*.72; mr.inputs[4].default_value=r*1.45; nt.links.new(q.outputs[0],mr.inputs[0]); nt.links.new(mr.outputs[0],b.inputs['Roughness'])
    if cep: w=ruido(nt,1,3,'UV',(70,1.2,1)); bump(nt,b,w.outputs[0],.006,.35); b.inputs['Anisotropic'].default_value=.6
    return a
def paleta(m='acero',m2=None,i='acero',goma=(.02,.02,.022),acento=(.7,.05,.05),esmalte=(.02,.03,.1),cue=(.3,.12,.045),blanco=(.80,.82,.80),pant=None,tinte=(1,1,1),r=.07,esfera=None,esc=(1,.5),lcd=None,lcdT=(1,1),perla=(.74,.67,.59),piedra=None,hilo=(.78,.72,.60),crudo=True,grano=9):
    m2=m2 or m; A,B,C=METAL[m],METAL[m2],METAL[i]; P={}
    P[0]=metal('m0',A,r); P[1]=metal('m1',A,r+.16,True); P[2]=metal('m2',B,r); P[3]=metal('m3',B,r+.16,True); P[6]=metal('m6',C,.07)
    if esfera:
        a,b,nt=mat('m4',(1,1,1),0,.35); f=(TX0 if crudo and os.path.exists(TX0+esfera+'.webp') else TX)+esfera+'.webp'; im=img(nt,f,'UV',(.5,.5,1),(.5,.5,0),ext='EXTEND'); mx=nodo(nt,'ShaderNodeMix',data_type='RGBA',blend_type='MULTIPLY'); mx.inputs[0].default_value=1; nt.links.new(im.outputs[0],mx.inputs[6]); mx.inputs[7].default_value=(*tinte,1); nt.links.new(mx.outputs[2],b.inputs['Base Color'])
        mr=nodo(nt,'ShaderNodeMapRange'); mr.inputs[1].default_value=.52; mr.inputs[2].default_value=1; mr.inputs[4].default_value=.9; nt.links.new(im.outputs[1],mr.inputs[0]); nt.links.new(mr.outputs[0],b.inputs['Metallic']); b.inputs['Anisotropic'].default_value=.85; b.inputs['Roughness'].default_value=.36; tg=nodo(nt,'ShaderNodeTangent',direction_type='RADIAL',axis='Z'); nt.links.new(tg.outputs[0],b.inputs['Tangent']); P[4]=a
    P[5]=mat('m5',goma,0,.48)[0]; P[7]=mat('m7',blanco,0,.5)[0]; P[9]=mat('m9',(.012,.012,.013),0,.32)[0]; P[10]=mat('m10',acento,0,.35)[0]; P[12]=mat('m12',hilo,0,.75)[0]
    a,b,nt=mat('m11',cue,0,.42); im=img(nt,TX+'cuero.webp','UV',(esc[0],esc[0],1),nc=True); sp=nodo(nt,'ShaderNodeSeparateColor'); nt.links.new(im.outputs[0],sp.inputs[0]); u1=bump(nt,b,sp.outputs[2],.035,min(1,esc[1]*1.5)); vo=nodo(nt,'ShaderNodeTexVoronoi',feature='DISTANCE_TO_EDGE'); vo.inputs['Scale'].default_value=grano; tc=nodo(nt,'ShaderNodeTexCoord'); nt.links.new(tc.outputs['Object'],vo.inputs[0]); m9=nodo(nt,'ShaderNodeMapRange'); m9.inputs[2].default_value=.2; nt.links.new(vo.outputs[0],m9.inputs[0]); u2=bump(nt,b,m9.outputs[0],.012,.35); nt.links.new(u1.outputs[0],u2.inputs['Normal']); mr=nodo(nt,'ShaderNodeMapRange'); mr.inputs[3].default_value=.58; mr.inputs[4].default_value=.34; nt.links.new(sp.outputs[2],mr.inputs[0]); nt.links.new(mr.outputs[0],b.inputs['Roughness'])
    n=ruido(nt,1.3,5); hs=nodo(nt,'ShaderNodeHueSaturation'); hs.inputs['Color'].default_value=(*cue,1); m3=nodo(nt,'ShaderNodeMapRange'); m3.inputs[3].default_value=.70; m3.inputs[4].default_value=1.28; nt.links.new(n.outputs[0],m3.inputs[0]); nt.links.new(m3.outputs[0],hs.inputs['Value']); nt.links.new(hs.outputs[0],b.inputs['Base Color']); P[11]=a
    if lcd:
        a,b,nt=mat('m13',(.4,.44,.37),0,.25); im=img(nt,lcd,'UV',(.5/lcdT[0],.5/lcdT[1],1),(.5,.5,0),ext='EXTEND'); nt.links.new(im.outputs[0],b.inputs['Base Color']); P[13]=a
    a,b,nt=mat('m14',(1,1,1),0,0.,Transmission_Weight=1.,IOR=2.1); P[14]=a
    a,b,nt=mat('m15',perla,0,.17,Subsurface_Weight=.12,Subsurface_Scale=.1,Coat_Weight=1.,Coat_Roughness=.10,Coat_IOR=1.9,Sheen_Weight=.25,Metallic=.0,Specular_IOR_Level=.9); b.inputs['Thin Film Thickness'].default_value=330; b.inputs['Thin Film IOR'].default_value=1.25; P[15]=a
    if piedra=='malaquita':
        a,b,nt=mat('m16',(.02,.18,.09),0,.05,Coat_Weight=1.); w=nodo(nt,'ShaderNodeTexWave',wave_type='RINGS',rings_direction='SPHERICAL'); w.inputs['Scale'].default_value=2.6; w.inputs['Distortion'].default_value=9; w.inputs['Detail'].default_value=4; w.inputs['Detail Scale'].default_value=.55; t=nodo(nt,'ShaderNodeTexCoord'); nt.links.new(t.outputs['Object'],w.inputs[0]); cr=nodo(nt,'ShaderNodeValToRGB'); e=cr.color_ramp.elements; e[0].color=(.003,.036,.020,1); e[1].color=(.018,.165,.085,1); nt.links.new(w.outputs[1],cr.inputs[0]); nt.links.new(cr.outputs[0],b.inputs['Base Color']); P[16]=a
    else: P[16]=mat('m16',{'onix':(.008,.008,.01),'nacar':(.75,.72,.68),'coral':(.55,.06,.04),'ambar':(.45,.16,.02)}.get(piedra,esmalte),0,.05,Coat_Weight=1.)[0]
    a,b,nt=mat('m17',A,1,.16); t=nodo(nt,'ShaderNodeTexCoord'); mp=nodo(nt,'ShaderNodeMapping'); mp.inputs['Scale'].default_value=(11,13,1); bk=nodo(nt,'ShaderNodeTexBrick'); bk.inputs['Scale'].default_value=1; bk.inputs['Mortar Size'].default_value=.12; bk.inputs['Mortar Smooth'].default_value=1; bk.inputs['Brick Width'].default_value=1; bk.inputs['Row Height'].default_value=1; nt.links.new(t.outputs['UV'],mp.inputs[0]); nt.links.new(mp.outputs[0],bk.inputs[0]); inv=nodo(nt,'ShaderNodeMath',operation='SUBTRACT'); inv.inputs[0].default_value=1; nt.links.new(bk.outputs[1],inv.inputs[1]); bump(nt,b,inv.outputs[0],.03,1.); P[17]=a
    P[18]=mat('m18',(.010,.010,.011),0,.06,Coat_Weight=1.)[0]
    # cristal: solo refleja
    g=bpy.data.materials.new('m8'); g.use_nodes=True; nt=g.node_tree; nt.nodes.clear(); o=nodo(nt,'ShaderNodeOutputMaterial'); mx=nodo(nt,'ShaderNodeMixShader'); tr=nodo(nt,'ShaderNodeBsdfTransparent'); gl=nodo(nt,'ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value=0; fr=nodo(nt,'ShaderNodeFresnel'); fr.inputs[0].default_value=1.38; mu=nodo(nt,'ShaderNodeMath',operation='MULTIPLY'); mu.inputs[1].default_value=.55
    nt.links.new(fr.outputs[0],mu.inputs[0]); nt.links.new(mu.outputs[0],mx.inputs[0]); nt.links.new(tr.outputs[0],mx.inputs[1]); nt.links.new(gl.outputs[0],mx.inputs[2]); nt.links.new(mx.outputs[0],o.inputs[0]); P[8]=g
    return P
def modelo(n,P,col=None,hora=(10,9,36),mano=1,solo=None):
    """npz → objetos por material y grupo; punteros en hora"""
    Z=np.load('npz/'+n+'.npz'); p,N,U,C,I=(Z[k] for k in 'PNUCI'); c=C[I[:,0]]; raiz=bpy.data.objects.new(n,None); bpy.context.scene.collection.objects.link(raiz); h,mi,s=hora; ang={mano:-(h%12+mi/60)/12,mano+1:-(mi+s/60)/60,mano+2:-s/60}
    for k in np.unique(c):
        J=I[c==k]; v,j=np.unique(J,return_inverse=True); j=j.reshape(-1,3); me=bpy.data.meshes.new(f'{n}{k}'); me.from_pydata(p[v].tolist(),[],j.tolist()); uv=me.uv_layers.new(); uv.data.foreach_set('uv',U[v][j.ravel()].ravel()); me.shade_smooth(); me.normals_split_custom_set(N[v][j.ravel()].tolist()); m=k%32; me.materials.append(P.get(m) or P[0]); ob=bpy.data.objects.new(f'{n}{k}',me); bpy.context.scene.collection.objects.link(ob); ob.parent=raiz
        if k//32 in ang and mano is not None: ob.rotation_euler=(0,0,ang[k//32]*2*Mt.pi)
        if m==8: ob.visible_shadow=False
    raiz['caja']=[*p.min(0).tolist(),*p.max(0).tolist()]; return raiz
def mira(o,a,b=(0,0,0)): o.location=a; o.rotation_euler=(V(b)-V(a)).to_track_quat('-Z','Y').to_euler()
def area(n,a,b,w,h,e,c=(1,1,1),deg=True,cam=False):
    """softbox con caída suave hacia los bordes: así brillan los relojes en estudio"""
    l=bpy.data.lights.new(n,'AREA'); l.shape='RECTANGLE'; l.size=w; l.size_y=h; l.energy=e; l.color=c; o=bpy.data.objects.new(n,l); bpy.context.scene.collection.objects.link(o); mira(o,a,b); o.visible_camera=cam
    if deg:
        l.use_nodes=True; nt=l.node_tree; em=nt.nodes['Emission']; g=nodo(nt,'ShaderNodeNewGeometry'); s=nodo(nt,'ShaderNodeSeparateXYZ'); nt.links.new(g.outputs['Parametric'],s.inputs[0]); r=None
        for k in(0,1):
            m1=nodo(nt,'ShaderNodeMath',operation='SUBTRACT'); m1.inputs[0].default_value=1; nt.links.new(s.outputs[k],m1.inputs[1]); m2=nodo(nt,'ShaderNodeMath',operation='MULTIPLY'); nt.links.new(s.outputs[k],m2.inputs[0]); nt.links.new(m1.outputs[0],m2.inputs[1]); m3=nodo(nt,'ShaderNodeMath',operation='MULTIPLY'); m3.inputs[1].default_value=4; nt.links.new(m2.outputs[0],m3.inputs[0]); m4=nodo(nt,'ShaderNodeMath',operation='POWER'); m4.inputs[1].default_value=.55; nt.links.new(m3.outputs[0],m4.inputs[0])
            if r is None: r=m4
            else: q=nodo(nt,'ShaderNodeMath',operation='MULTIPLY'); nt.links.new(r.outputs[0],q.inputs[0]); nt.links.new(m4.outputs[0],q.inputs[1]); nt.links.new(q.outputs[0],em.inputs['Strength'])
    return o
# mundo: color del fondo, del piso y del halo
MUNDO=dict(
 grafito=dict(f=(.030,.028,.027),p=(.040,.036,.033),h=(1.,.72,.40),tela=0,eh=520),
 noche=dict(f=(.007,.016,.056),p=(.008,.017,.058),h=(.55,.70,1.),tela=1,eh=900),
 vino=dict(f=(.074,.006,.012),p=(.076,.007,.013),h=(1.,.62,.45),tela=1,eh=760),
 miel=dict(f=(.135,.046,.021),p=(.120,.040,.018),h=(1.,.74,.48),tela=2,eh=620),
 botella=dict(f=(.005,.038,.026),p=(.006,.041,.028),h=(.85,.95,.62),tela=1,eh=820),
 crema=dict(f=(.62,.54,.44),p=(.60,.52,.42),h=(1.,.90,.76),tela=0,eh=130))
def mundo(n,plinto=True,luz=1.):
    w=MUNDO[n]; sc=bpy.context.scene; wo=bpy.data.worlds.new('w'); sc.world=wo; wo.use_nodes=True; wo.node_tree.nodes['Background'].inputs[0].default_value=(*[x*.5+.02 for x in w['f']],1); wo.node_tree.nodes['Background'].inputs[1].default_value=.35
    # fondo infinito
    pr=[(-14,0)]+[(-14+k*3.,0) for k in range(1,6)]+[(4+3.5*Mt.sin(a),3.5-3.5*Mt.cos(a)) for a in np.linspace(0,Mt.pi/2,20)]+[(7.5,8),(7.5,16)]; X=np.linspace(-22,22,45); vs=[(x,y,z) for y,z in pr for x in X]; k=len(X); fs=[(a*k+b,a*k+b+1,(a+1)*k+b+1,(a+1)*k+b) for a in range(len(pr)-1) for b in range(k-1)]; me=bpy.data.meshes.new('ciclo'); me.from_pydata(vs,[],fs); me.shade_smooth(); c=bpy.data.objects.new('ciclo',me); sc.collection.objects.link(c)
    if w['tela']==1: a,b,nt=mat('fondo',w['f'],0,.85,Sheen_Weight=.9,Sheen_Roughness=.35,Specular_IOR_Level=.15); b.inputs['Sheen Tint'].default_value=(*[min(1,x*3+.12) for x in w['f']],1); q=ruido(nt,2.2,8,rug=.62); q2=ruido(nt,150,2); s=nodo(nt,'ShaderNodeMath',operation='MULTIPLY_ADD'); s.inputs[1].default_value=.05; nt.links.new(q2.outputs[0],s.inputs[0]); nt.links.new(q.outputs[0],s.inputs[2]); bump(nt,b,s.outputs[0],.12,.45)
    elif w['tela']==2: a,b,nt=mat('fondo',w['f'],0,.52,Specular_IOR_Level=.4); v=nodo(nt,'ShaderNodeTexVoronoi',feature='DISTANCE_TO_EDGE'); v.inputs['Scale'].default_value=9; q=ruido(nt,5,4); tc=nodo(nt,'ShaderNodeTexCoord'); mxv=nodo(nt,'ShaderNodeMix',data_type='VECTOR'); mxv.inputs[0].default_value=.10; nt.links.new(tc.outputs['Object'],mxv.inputs[4]); nt.links.new(q.outputs[1],mxv.inputs[5]); nt.links.new(mxv.outputs[1],v.inputs[0]); mr=nodo(nt,'ShaderNodeMapRange'); mr.inputs[2].default_value=.16; nt.links.new(v.outputs[0],mr.inputs[0]); bump(nt,b,mr.outputs[0],.022,.42)
    else: a,b,nt=mat('fondo',w['f'],0,.55); q=ruido(nt,1.1,9,rug=.6); bump(nt,b,q.outputs[0],.10,.35)
    me.materials.append(a)
    if plinto:
        r=3.0; pr=[(0,0),(r,0),(r,.03),(r-.05,.05),(r-.05,.56),(r-.02,.60),(r-.07,.66),(0,.66)]; n_=240; vs=[]; fs=[]
        for i in range(n_):
            t=2*Mt.pi*i/n_
            for j,(q,z) in enumerate(pr): e=1-.013*(i//2%2) if j in(3,4) else 1; vs.append((q*e*Mt.cos(t),q*e*Mt.sin(t),z))
        k=len(pr); fs=[(i*k+j,(i+1)%n_*k+j,(i+1)%n_*k+j+1,i*k+j+1) for i in range(n_) for j in range(k-1)]; me=bpy.data.meshes.new('plinto'); me.from_pydata(vs,[],fs); bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); me.shade_smooth(); me.set_sharp_from_angle(angle=.5); o=bpy.data.objects.new('plinto',me); sc.collection.objects.link(o)
        me.materials.append(metal('laton',(.93,.62,.28),.22)); tp,b2,nt2=mat('tapa',tuple(min(1,x*1.15) for x in w['p']),0,.30 if w['tela']==0 else .8,Sheen_Weight=.35*(w['tela']==1),Sheen_Roughness=.35); b2.inputs['Sheen Tint'].default_value=(*[min(1,x*3+.05) for x in w['p']],1); q=ruido(nt2,3,8); bump(nt2,b2,q.outputs[0],.03,.25); me.materials.append(tp)
        for p in me.polygons:
            if p.center.z>.655: p.material_index=1
    # luces
    area('techo',(0,-2.2,9),(0,0,2),9,6.5,900*luz); area('izq',(-7.5,-4,4.5),(0,0,2.2),3.6,8,900*luz,(1,.97,.93)); area('der',(7.4,-2.2,4.2),(0,0,2.2),1.5,8,560*luz,(1,.95,.88)); area('frente',(2.0,-15,8.5),(0,0,2.2),15,6,1500*luz,(1,.98,.95)); area('bajo',(0,-8.5,.5),(0,0,2.2),8,1.0,90*luz)
    l=bpy.data.lights.new('halo','SPOT'); l.energy=w['eh']*9*luz; l.color=w['h']; l.spot_size=1.15; l.spot_blend=1; l.shadow_soft_size=1.2; o=bpy.data.objects.new('halo',l); sc.collection.objects.link(o); mira(o,(0,1.8,9.5),(0,7.4,3.6)); return w
def camara(a=(0,-17.5,5.0),b=(0,0,2.55),mm=100,w=880,h=1100,f=None,foco=None):
    sc=bpy.context.scene; c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); sc.collection.objects.link(o); sc.camera=o; mira(o,a,b); c.lens=mm; c.sensor_width=36; c.sensor_height=36; c.sensor_fit='VERTICAL' if h>w else 'HORIZONTAL'
    if f: c.dof.use_dof=True; c.dof.aperture_fstop=f; c.dof.focus_distance=(V(foco or b)-V(a)).length
    sc.render.resolution_x=w; sc.render.resolution_y=h; sc.render.resolution_percentage=100; return o
def coloca(r,alto=4.4,ancho=4.6,giro=0,incl=0,base=.66,modo='reloj',x=0,y=0,ladeo=0):
    """para el producto parado en la tarima. Los modelos vienen con +Y arriba y +Z al frente"""
    c=np.array(r['caja']); R=Matrix.Rotation(Mt.radians(giro),4,'Z')@Matrix.Rotation(Mt.radians(90-incl),4,'X')@Matrix.Rotation(Mt.radians(ladeo),4,'Z'); r.matrix_world=R; bpy.context.view_layer.update(); lo=np.full(3,1e9); hi=-lo
    for o in r.children:
        q=np.empty(len(o.data.vertices)*3,'f4'); o.data.vertices.foreach_get('co',q); q=q.reshape(-1,3)@np.array((R@o.matrix_basis).to_3x3()).T; lo=np.minimum(lo,q.min(0)); hi=np.maximum(hi,q.max(0))
    e=min(alto/(hi[2]-lo[2]),ancho/(hi[0]-lo[0])); r.matrix_world=Matrix.Translation((x-e*(lo[0]+hi[0])/2,y-e*(lo[1]+hi[1])/2,base-e*lo[2]))@Matrix.Scale(e,4)@R; return e
def dispara(f,spp=96):
    sc=bpy.context.scene; sc.cycles.samples=spp; sc.cycles.use_adaptive_sampling=True; sc.cycles.adaptive_threshold=.035; sc.cycles.adaptive_min_samples=16; sc.render.filepath=os.path.abspath(f); sc.render.image_settings.file_format='PNG'; bpy.ops.render.render(write_still=True)
