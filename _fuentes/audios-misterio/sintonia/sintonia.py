# Sintonía de los Archivos Secretos (propia, hecha por código). Uso: python3 sintonia.py salida.wav
import numpy as np, sys, wave
SR=44100; D=22.0; N=int(SR*D); t=np.arange(N)/SR
def nota(n): return 440*2**((n-69)/12)
def env(t0,dur,a=0.01,r=0.5):
    e=np.zeros(N); i0=int(t0*SR); i1=min(N,int((t0+dur+r)*SR)); tt=np.arange(i1-i0)/SR
    v=np.clip(tt/a,0,1)*np.where(tt<dur,1,np.exp(-(tt-dur)/max(r,1e-3)*4)); e[i0:i1]=v; return e
def lp(x,k):  # paso bajo sencillo
    y=np.zeros_like(x); a=k
    for i in range(1,len(x)): y[i]=y[i-1]+a*(x[i]-y[i-1])
    return y
rng=np.random.default_rng(7)
mix=np.zeros(N)
# 1) Viento: ruido filtrado que sube y baja
ruido=rng.standard_normal(N); viento=lp(ruido,0.02)*(0.5+0.5*np.sin(2*np.pi*0.13*t))*np.clip(t/3,0,1)
mix+=0.35*viento/np.abs(viento).max()
# 2) «Ding» de correo que llega (la firma del doctor: escribe cada 15 días)
for k,(f,d0) in enumerate([(nota(88),0.6),(nota(83),0.75)]):
    e=env(d0,0.02,0.002,1.2); mix+=0.22*np.sin(2*np.pi*f*t)*e+0.08*np.sin(2*np.pi*f*2.01*t)*e
# 3) Dron grave en re menor (pad oscuro, entra a los 2 s)
pad=sum(np.sin(2*np.pi*nota(n)*t+0.3*np.sin(2*np.pi*0.2*t)) for n in (38,45,50,53))
mix+=0.10*pad*np.clip((t-2)/4,0,1)*np.clip((D-t)/2,0,1)
# 4) Caja de música: el tema (re menor, lento e inquietante)
tema=[(74,0),(77,1),(76,2),(69,3),(74,4.5),(72,5.5),(70,6.5),(69,7.5),(74,9),(77,10),(81,11),(80,12.5)]
for n,b in tema:
    t0=4+b*0.62; e=env(t0,0.05,0.003,1.6); f=nota(n)
    mix+=0.16*(np.sin(2*np.pi*f*t)+0.35*np.sin(2*np.pi*f*3.01*t)+0.15*np.sin(2*np.pi*f*5.2*t))*e
# 5) Pulso de latido grave en la segunda mitad
for k in range(8):
    t0=12+k*0.9
    for dt in (0,0.22):
        e=env(t0+dt,0.05,0.005,0.25); mix+=0.35*np.sin(2*np.pi*48*t*(1+0.2*e))*e
# 6) Golpe final (cuando el doctor dice «Archivo Secreto»)
e=env(19.6,0.1,0.005,2.2); mix+=0.5*np.sin(2*np.pi*36*t)*e+0.15*lp(rng.standard_normal(N),0.05)*e
mix=np.tanh(mix*1.3); mix/=np.abs(mix).max()*1.12
# eco
eco=np.zeros(N); dly=int(0.33*SR); eco[dly:]=mix[:-dly]*0.28; mix=(mix+eco)/1.2
out=(np.stack([mix,np.roll(mix,180)],1)*32767).astype(np.int16)
w=wave.open(sys.argv[1],'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(out.tobytes()); w.close()
