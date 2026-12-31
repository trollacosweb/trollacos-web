# Música 8-bit synthwave propia para «La camisa de Tommy» (54 s)
import numpy as np, wave, sys
SR=44100; DUR=54.0; N=int(SR*DUR); L=np.zeros(N); R=np.zeros(N)
f=lambda m:440*2**((m-69)/12)
def onda(fr,d,tipo='sq',duty=.5):
    t=np.arange(int(SR*d))/SR; ph=(t*fr)%1
    if tipo=='sq': return np.where(ph<duty,1.,-1.)*.6
    if tipo=='tri': return 2*np.abs(2*ph-1)-1
    if tipo=='saw': return (2*ph-1)*.6
def env(x,a=.005,r=.08):
    n=len(x);e=np.ones(n);ai=max(1,int(a*SR));ri=min(n,int(r*SR));e[:ai]=np.linspace(0,1,ai);e[n-ri:]*=np.linspace(1,0,ri);return x*e
def pon(x,t,v,pan=0.):
    i=int(t*SR);j=min(N,i+len(x))
    if 0<=i<N: L[i:j]+=v*(1-pan)*x[:j-i]; R[i:j]+=v*(1+pan)*x[:j-i]
def ruido(d,dec=3): n=int(SR*d); return np.random.uniform(-1,1,n)*np.linspace(1,0,n)**dec
np.random.seed(3)
ESC=[0,4.5,10.5,17,28,34.5,42,48.5,54]
BPM=112; neg=60/BPM; comp=4*neg
ac=[(45,[57,60,64]),(41,[53,57,60]),(48,[55,60,64]),(43,[55,59,62])]
mel=[69,72,76,74,72,69,67,69, 65,69,72,74,72,69,67,65, 67,72,76,79,76,74,72,76, 74,71,67,71,74,76,74,71]
c=0
while c*comp<DUR:
    t0=c*comp; raiz,notas=ac[c%4]
    portal=ESC[5]<=t0<ESC[6]
    for k in range(8):
        m=notas[[0,1,2,1,0,1,2,1][k]]+12
        pon(env(onda(f(m),neg/2*.8,'sq',.25),r=.06),t0+k*neg/2,.045,pan=(-.35,.35)[k%2])
    for k in range(8): pon(env(onda(f(raiz-12),neg/2*.85,'tri'),r=.05),t0+k*neg/2,.20)
    if t0>=ESC[1]-.01:
        for k in range(4):
            n=int(SR*.16);pon(np.sin(2*np.pi*np.cumsum(np.linspace(150,45,n))/SR)*np.linspace(1,0,n)**2,t0+k*neg,.42)
            if k%2: pon(ruido(.14,3),t0+k*neg,.12)
            pon(ruido(.03,4),t0+k*neg+neg/2,.05,pan=.3)
    if t0>=ESC[3]-.01 and not portal and t0<ESC[7]:
        for k in range(8):
            m=mel[(c%4)*8+k]
            pon(env(onda(f(m+12),neg/2*.9,'sq',.5),r=.05),t0+k*neg/2,.07,pan=-.1)
    c+=1
# transiciones
for t in ESC[1:-1]:
    pon(env(onda(f(84),.06,'sq',.25),r=.02),t,.14); pon(env(onda(f(91),.07,'sq',.25),r=.02),t+.06,.14)
# tachones de las reglas
for i in range(4): pon(env(onda(f(40),.15,'sq'),r=.03),ESC[1]+.6+i*.9+.4,.15)
# subestaciones: un «clic» cada una
for i in range(12): pon(env(onda(f(72+i),.08,'sq',.5),r=.03),18.0+i*.62,.13)
for k,m in enumerate([72,76,79,84,88]): pon(env(onda(f(m),.1,'sq'),r=.04),18+12*.62+.2+k*.09,.14)
# mensaje
for k in range(2): pon(env(onda(f(88),.08,'sq',.25),r=.02),ESC[4]+.6+k*.14,.16)
# portal: rayos y viaje
for i in range(18): pon(ruido(.25,2),ESC[5]+.3+i*.27,.10,pan=np.sin(i))
sw=np.arange(int(SR*1.2))/SR; pon(np.sin(2*np.pi*np.cumsum(np.linspace(1400,120,len(sw)))/SR)*.4*np.linspace(1,.2,len(sw)),ESC[5]+3.4,.3)
pon(ruido(1.0,1.5),ESC[5]+3.5,.25)
# recompensa
for k,(m,d) in enumerate([(72,.15),(76,.15),(79,.15),(84,.5)]): pon(env(onda(f(m),d,'sq'),r=.06),ESC[6]+.1+k*.15,.15)
for t in [ESC[6]+.5,ESC[6]+1.1]: pon(env(onda(f(96),.12,'sq',.25),r=.04),t,.12)
d=int(SR*.2)
for X in (L,R): X[d:]+=.22*X[:-d].copy()
fo=int(SR*1.5); L[-fo:]*=np.linspace(1,0,fo); R[-fo:]*=np.linspace(1,0,fo)
st=np.stack([L,R],1); st=st/np.max(np.abs(st))*.89
w=wave.open(sys.argv[1],'w');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((st*32767).astype(np.int16).tobytes());w.close()
