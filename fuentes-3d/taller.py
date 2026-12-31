# El reloj sobre la mesa: por cada arreglo, 14 cuadros de cómo se abre y una foto final más grande
import sys,time; from escena import *
Z=lambda o,x={}:{**{k:(0,0,a) for k,a in o.items()},**x}; F=(-.60,-.40,-.10); PI=Mt.pi
POSE=dict(nada=dict(d={},r=(-.50,-.30,-.08),y=0,s=1.10),
 vidrio=dict(d=Z({0:3.1,1:1.7}),r=F,y=.075,s=1.),
 punteros=dict(d=Z({2:.75,11:.38,12:.58,13:.82},{0:(2.5,1.9,2.5),1:(2.35,1.75,1.9)}),r=(-.46,-.34,-.08),y=.085,s=.96),
 aplicaciones=dict(d=Z({2:2.5,11:2.15,12:2.3,13:2.55,3:1.15},{0:(2.7,1.7,3.3),1:(2.55,1.55,2.7)}),r=(-.50,-.34,-.08),y=.10,s=.94),
 maquina=dict(d=Z({0:5.4,1:4.6,2:3.7,11:3.4,12:3.6,13:3.8,3:2.6,4:1.15,5:1.0}),r=F,y=.135,s=.92),
 modulo=dict(d=Z({0:3.6,1:3.0,2:2.3,11:2.0,12:2.2,13:2.4,3:1.4},{4:(2.5,-1.5,1.0),5:(2.5,-1.5,.9)}),r=(-.55,-.24,-.06),y=.08,s=.92),
 pila=dict(d=Z({5:-1.35},{7:(-2.3,1.75,-2.3)}),r=(-.52,PI-.36,.10),y=.085,s=.97),
 correas=dict(d={9:(0,1.55,.5),10:(0,-1.55,.5)},r=(-.42,-.26,-.10),y=.01,s=.92))
A=11.082; N=14
def pon(g,pz,k,t):
    P,Q=POSE['nada'],POSE[k]; e=lambda x:ac(x)*ac(x)*(3-2*ac(x)); u=e(t); m=lambda a,b:a+(b-a)*u; g.rotation_mode='QUATERNION'; r=[m(a,b) for a,b in zip(P['r'],Q['r'])]; g.rotation_quaternion=(Matrix.Rotation(r[0],3,'X')@Matrix.Rotation(r[1],3,'Y')@Matrix.Rotation(r[2],3,'Z')).to_quaternion(); g.scale=(m(P['s'],Q['s']),)*3; g.location=(0,-m(P['y'],Q['y'])*A,0)
    for i,o in pz.items():
        D=Q['d'].get(i,(0,0,0)); f=e((t-.10*(1-min(1,abs(D[2])/4)))/.86); an={11:-(10+9.3/60)/12,12:-9.3/60,13:-.6}.get(i,0)*2*PI; o.location=(D[0]*f,D[1]*f,D[2]*f+SITIO.get(i,0)); o.rotation_euler=(0,0,an)
if __name__=='__main__':
    sc=prepara('oro',40); P=paleta('oro'); g,pz=carga(P); alumbra(.52); os.makedirs('png',exist_ok=True)
    c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); sc.collection.objects.link(o); sc.camera=o; o.location=(0,0,24); c.sensor_width=24; c.lens=12/((A/2)/24); c.dof.use_dof=True; c.dof.focus_distance=23.4; c.dof.aperture_fstop=.2; sc.render.film_transparent=True
    def tira(f,w,spp): sc.render.resolution_x=sc.render.resolution_y=w; sc.cycles.samples=spp; sc.render.filepath=os.path.abspath(f'png/taller-{f}.png'); bpy.ops.render.render(write_still=True)
    for k in sys.argv[1:] or POSE:
        if k!='nada':
            for i in range(N):
                if not os.path.exists(f'png/taller-{k}-{i:02d}.png'): pon(g,pz,k,i/(N-1)); tira(f'{k}-{i:02d}',820,24)
        pon(g,pz,k,1); tira(k,1300,48)
    print('LISTO taller')
