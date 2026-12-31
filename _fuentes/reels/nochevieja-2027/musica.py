# Música 8-bit propia para la Nochevieja Trollacos (17 s): campanadas, fiesta y sonidos de menú
import numpy as np, wave, sys
SR=44100; DUR=17.0; N=int(SR*DUR); L=np.zeros(N); R=np.zeros(N)
f=lambda m:440*2**((m-69)/12)
def onda(fr,d,tipo='sq',duty=.5):
    t=np.arange(int(SR*d))/SR; ph=(t*fr)%1
    if tipo=='sq': return np.where(ph<duty,1.,-1.)*.6
    if tipo=='tri': return (2*np.abs(2*ph-1)-1)
    if tipo=='sin': return np.sin(2*np.pi*fr*t)
def env(x,a=.005,r=.08):
    n=len(x);e=np.ones(n);ai=max(1,int(a*SR));ri=min(n,int(r*SR));e[:ai]=np.linspace(0,1,ai);e[n-ri:]*=np.linspace(1,0,ri);return x*e
def pon(x,t,v,pan=0.):
    i=int(t*SR);j=min(N,i+len(x))
    if 0<=i<N: L[i:j]+=v*(1-pan)*x[:j-i]; R[i:j]+=v*(1+pan)*x[:j-i]
def ruido(d,dec=3): n=int(SR*d); return np.random.uniform(-1,1,n)*np.linspace(1,0,n)**dec
np.random.seed(7)
# 1) espera: arpegio suave en La menor (0–7.3)
neg=60/120
for k in range(int(7.3/(neg/2))):
    t=k*neg/2; ac=[57,60,64,69] if (k//8)%2==0 else [53,57,60,65]
    pon(env(onda(f(ac[k%4]+12),neg/2*.8,'sq',.25),r=.1),t,.05,pan=(-.3,.3)[k%2])
    if k%4==0: pon(env(onda(f(ac[0]-12),neg*1.8,'tri'),r=.2),t,.18)
# 2) campanadas 1.5 + 0.5k
for k in range(12):
    t=1.5+k*.5; tt=np.arange(int(SR*.9))/SR
    b=(np.sin(2*np.pi*988*tt)+.5*np.sin(2*np.pi*988*2.76*tt)+.3*np.sin(2*np.pi*494*tt))*np.exp(-tt*5)
    pon(b,t,.22)
# 3) ¡boom! y fiesta (7.3–13.1) a 150 BPM
pon(ruido(1.2,2),7.3,.5); pon(env(onda(55,.6,'tri'),r=.5)*np.linspace(1,0,int(SR*.6)),7.3,.5)
neg=60/150; t0=7.3
mel=[76,79,84,79,76,79,81,79, 77,81,84,81,77,76,74,72, 76,79,84,86,88,86,84,79, 81,79,77,76,74,76,72,0]
bajo=[48,48,43,43,45,45,41,43]
for k,m in enumerate(mel*2):
    t=t0+k*neg/2
    if t>13.0: break
    if m: pon(env(onda(f(m),neg/2*.85,'sq',.5),r=.05),t,.09,pan=.15)
    if k%2==0: pon(env(onda(f(bajo[(k//4)%8]-12),neg*.9,'tri'),r=.06),t,.22)
    if k%4==0: n=int(SR*.15);pon(np.sin(2*np.pi*np.cumsum(np.linspace(150,45,n))/SR)*np.linspace(1,0,n)**2,t,.45)
    if k%4==2: pon(ruido(.12,3),t,.14)
    if k%2==1: pon(ruido(.03,4),t,.05,pan=-.3)
# fuegos sueltos
for t in [0.6,2.2,4.1,5.6,8.1,8.9,9.8,10.6,11.5,12.4]: pon(ruido(.5,4),t,.10,pan=np.sin(t))
# 4) sonidos de menú
def blip(t): pon(env(onda(f(84),.06,'sq',.25),r=.02),t,.16); pon(env(onda(f(91),.06,'sq',.25),r=.02),t+.06,.16)
for t in [8.0,9.5,11.0,12.6]: blip(t)
for k in range(3): pon(env(onda(f(36+k*0),.12,'sq',.5),r=.02),11.15+k*.15,.22)   # «¡ni hablar!»
for k,m in enumerate([72,76,79,84]): pon(env(onda(f(m),.09,'sq',.5),r=.03),13.1+k*.08,.18)  # confirmar
# 5) fanfarria final (13.6–17)
fan=[(72,.2),(72,.2),(72,.2),(76,.6),(79,.4),(84,1.2)]
t=13.6
for m,d in fan:
    pon(env(onda(f(m),d*.9,'sq',.5),r=.08),t,.13); pon(env(onda(f(m-12),d*.9,'tri'),r=.08),t,.2); pon(env(onda(f(m-5),d*.9,'sq',.25),r=.08),t,.06); t+=d
pon(ruido(1.5,2),15.2,.25)
# eco y salida
d=int(SR*.18)
for X in (L,R): X[d:]+=.25*X[:-d].copy()
fo=int(SR*1.0); L[-fo:]*=np.linspace(1,0,fo); R[-fo:]*=np.linspace(1,0,fo)
st=np.stack([L,R],1); st=st/np.max(np.abs(st))*.89
w=wave.open(sys.argv[1],'w');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((st*32767).astype(np.int16).tobytes());w.close()
