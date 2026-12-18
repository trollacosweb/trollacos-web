# Música propia para «No pares»: synthwave tranquilo que va creciendo (84 BPM)
import numpy as np, wave
import sys
SR=44100; DUR=float(sys.argv[1]); KICK=float(sys.argv[2]); MEL=float(sys.argv[3]); FADE=float(sys.argv[4]); N=int(SR*DUR); L=np.zeros(N); R=np.zeros(N)
BPM=80; neg=60/BPM; comp=4*neg
f=lambda m:440*2**((m-69)/12)
def tono(fr,d,tipo='saw',det=0.0):
    t=np.arange(int(SR*d))/SR
    if tipo=='tri': return 2*np.abs(2*((t*fr)%1)-1)-1
    if tipo=='sin': return np.sin(2*np.pi*fr*t)
    s=sum(np.sin(2*np.pi*fr*k*t)/k for k in range(1,7))  # sierra suave
    if det: s+=sum(np.sin(2*np.pi*fr*(1+det)*k*t)/k for k in range(1,7))
    return s/2
def env(x,a=.01,r=.1):
    n=len(x);e=np.ones(n);ai=max(1,int(a*SR));ri=min(n,int(r*SR));e[:ai]=np.linspace(0,1,ai);e[n-ri:]*=np.linspace(1,0,ri);return x*e
def pon(x,t,v,pan=0.):
    i=int(t*SR);j=min(N,i+len(x))
    if i<N: L[i:j]+=v*(1-pan)*x[:j-i]; R[i:j]+=v*(1+pan)*x[:j-i]
ac=[(45,[57,60,64,69]),(41,[53,57,60,65]),(48,[55,60,64,67]),(43,[55,59,62,67])]  # Am F C G
nc=int(DUR/comp)+1
for c in range(nc):
    t0=c*comp; raiz,notas=ac[c%4]
    if t0>FADE+1: break
    for i,m in enumerate(notas):  # colchón
        pon(env(tono(f(m),comp,'saw',.004),a=.6,r=.8),t0,.045,pan=(-.4,.4,-.2,.2)[i])
    for k in range(8):  # arpegio suave
        m=notas[[0,1,2,3,2,1,2,3][k]]+12
        pon(env(tono(f(m),neg/2*.9,'tri'),a=.005,r=.25),t0+k*neg/2,.05,pan=.5*np.sin(k))
    if t0>=KICK:  # bajo y batería desde «no pares»
        for k in range(4): pon(env(tono(f(raiz-12),neg*.9,'saw'),a=.01,r=.2),t0+k*neg,.10)
        for k in range(4):
            n=int(SR*.25);kick=np.sin(2*np.pi*np.cumsum(np.linspace(120,40,n))/SR)*np.linspace(1,0,n)**2
            pon(kick,t0+k*neg,.45)
            if k%2: pon(np.random.uniform(-1,1,int(SR*.18))*np.linspace(1,0,int(SR*.18))**3,t0+k*neg,.10)
    if t0>=MEL and t0<FADE:  # melodía al final
        mel=[76,74,72,74,76,79,76,74]
        for k,m in enumerate(mel): pon(env(tono(f(m+(0 if c%2 else 0)),neg*.95,'sin'),a=.02,r=.3),t0+k*neg/2,.10,pan=.1)
# eco sencillo
d=int(SR*neg*.75)
for X in (L,R): X[d:]+=.3*X[:-d].copy()
fade=np.ones(N);a=int(FADE*SR);fade[a:]=np.linspace(1,0,N-a);fade[:int(SR*.8)]=np.linspace(0,1,int(SR*.8))
L*=fade;R*=fade;m=max(abs(L).max(),abs(R).max());L/=m/0.8;R/=m/0.8
st=(np.stack([L,R],1)*32767).astype(np.int16)
w=wave.open('musica.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes(st.tobytes());w.close()
