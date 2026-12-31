# luz de la portada: estudio oscuro con ventanas de luz, y el color del fondo que rebota en el metal
from atlas3 import *
d,A,E=dirs(1024,512); D=(A+360)%360-180  # D: 0 = detrás de la cámara ; A: 0 = al fondo
def p(X,a0,a1,e0,e1,s_=3.,g=0.): 
    m=S(a0-s_,a0+s_,X)*(1-S(a1-s_,a1+s_,X))*S(e0-s_,e0+s_,E)*(1-S(e1-s_,e1+s_,E)); return m*(1-g+g*np.clip((E-e0)/(e1-e0),0,1))
def hace(n,glow,piso):
    glow=np.array(glow,'f4'); piso=np.array(piso,'f4'); c=np.ones((512,1024,3),'f4')*(.020+.25*glow.mean()*0)+glow*.055
    ce=np.exp(-((A/62)**2+((E-4)/34)**2)); an=np.arctan2(E-4,A); rayo=.65+.35*np.cos(2*(an-.9))**8*2
    c+=(ce*rayo)[...,None]*glow*1.25                                  # el dial gigante que está detrás
    bl=np.array((1,.965,.92),'f4'); fr=np.array((.93,.965,1.),'f4')
    c+=(p(D,-46,40,34,62,5,.35)*2.7)[...,None]*bl                     # ventana grande arriba, delante
    c+=(p(D,-96,-66,-34,58,2.6)*(.55+.45*np.cos(np.radians((D+81)*6))**2)*6.6)[...,None]*bl   # tira izquierda
    c+=(p(D,72,86,-22,46,2.2)*5.4)[...,None]*fr                       # tira derecha, fina
    c+=(p(D,26,34,-6,26,2.)*1.5)[...,None]*bl
    c+=(p(A,-74,-62,-6,44,2.)*3.0)[...,None]*fr+(p(A,60,72,0,52,2.)*2.4)[...,None]*bl   # contraluces
    c+=(S(66,84,E)*.9)[...,None]*bl
    c+=(p(D,-60,60,-30,-14,7)*.22)[...,None]*bl
    c=c*(1-.70*S(-6,-26,E))[...,None]+(S(-14,-50,E))[...,None]*piso
    atlas(c,n); return ver(c)
V=[hace('oro',(.62,.36,.14),(.050,.030,.014)),hace('acero',(.10,.22,.52),(.010,.020,.045)),hace('negro',(.62,.06,.09),(.045,.006,.010))]
Image.fromarray(np.concatenate(V,0)).resize((900,1350)).save('env/h.jpg')
