# Sintonía de los Archivos Secretos v2 (propia, hecha por código). Uso: python3 sintonia.py salida.wav
# Más grave, sin golpes, con un motivo silbado tipo theremin fácil de reconocer:
#   re-la-sib-la · re-fa-mi  (dos veces; la segunda acaba en do# y se queda sin resolver)
import numpy as np, sys, wave
SR=44100; D=24.0; N=int(SR*D); t=np.arange(N)/SR
def hz(n): return 440*2**((n-69)/12)
def lp(x,a):
    y=np.zeros_like(x)
    for i in range(1,len(x)): y[i]=y[i-1]+a*(x[i]-y[i-1])
    return y
def env(t0,dur,a=0.01,r=0.5):
    e=np.zeros(N); i0=int(t0*SR); i1=min(N,int((t0+dur+r)*SR)); tt=np.arange(i1-i0)/SR
    e[i0:i1]=np.clip(tt/a,0,1)*np.where(tt<dur,1,np.exp(-(tt-dur)/max(r,1e-3)*4)); return e
rng=np.random.default_rng(3); mix=np.zeros(N)
# viento muy grave
v=lp(lp(rng.standard_normal(N),0.01),0.05); v*=(0.6+0.4*np.sin(2*np.pi*0.09*t))*np.clip(t/3,0,1)*np.clip((D-t)/3,0,1)
mix+=0.45*v/np.abs(v).max()
# «ding» de correo, suave y más grave
for f,d0 in [(hz(76),0.5),(hz(71),0.68)]:
    e=env(d0,0.02,0.003,1.4); mix+=0.13*(np.sin(2*np.pi*f*t)+0.3*np.sin(2*np.pi*f*2.0*t))*e
# dron muy grave en re (re1-la1-re2) con batido lento
dr=sum(np.sin(2*np.pi*hz(n)*t*(1+0.0015*k)) for k,n in enumerate((26,33,38,38)))
mix+=0.20*dr*np.clip((t-1.5)/4,0,1)*np.clip((D-t)/3,0,1)
# órgano oscuro acompañando (re menor → sib → la, sin golpes)
acordes=[((50,53,57),3),((46,50,53),9.4),((45,49,52),15.8)]
for notas,t0 in acordes:
    e=env(t0,5.6,1.2,2.5)
    for n in notas: mix+=0.05*(np.sin(2*np.pi*hz(n)*t)+0.4*np.sin(2*np.pi*hz(n)*2*t))*e
# theremin: frecuencia continua con portamento y vibrato
motivo=[(62,0,.9),(69,1,.9),(70,2,.6),(69,2.6,1.6),(62,4.6,.9),(65,5.6,.9),(64,6.6,2.2)]
segunda=[(62,0,.9),(69,1,.9),(70,2,.6),(69,2.6,1.6),(62,4.6,.9),(65,5.6,.9),(61,6.6,3.0)]
seq=[(n,3.4+b*0.8,d*0.8) for n,b,d in motivo]+[(n,3.4+(b+9)*0.8,d*0.8) for n,b,d in segunda]
f=np.full(N,np.nan); amp=np.zeros(N)
for n,t0,d in seq:
    i0=int(t0*SR); i1=int((t0+d)*SR); f[i0:i1]=hz(n-12)  # una octava más grave
    amp+=env(t0,d,0.06,0.35)
# rellenar huecos con la última nota (portamento)
last=hz(50)
for i in range(N):
    if np.isnan(f[i]): f[i]=last
    else: last=f[i]
f=lp(f,0.0009)  # deslizamiento entre notas
vib=1+0.012*np.sin(2*np.pi*5.2*t)*np.clip(amp,0,1)
ph=2*np.pi*np.cumsum(f*vib)/SR
ther=(np.sin(ph)+0.25*np.sin(2*ph)+0.08*np.sin(3*ph))*np.clip(amp,0,1)
mix+=0.36*ther
# eco largo (cueva)
for dly,g in ((0.38,0.32),(0.76,0.16)):
    k=int(dly*SR); e=np.zeros(N); e[k:]=mix[:-k]*g; mix=mix+e
mix=np.tanh(mix*1.2); mix/=np.abs(mix).max()*1.12
out=(np.stack([mix,np.roll(mix,240)],1)*32767).astype(np.int16)
w=wave.open(sys.argv[1],'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(out.tobytes()); w.close()
