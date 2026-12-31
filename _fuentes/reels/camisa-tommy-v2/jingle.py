# Sintonía final 8-bit de 3 s (propia)
import numpy as np, wave, sys
SR=44100;N=SR*3;L=np.zeros(N)
f=lambda m:440*2**((m-69)/12)
def sq(fr,d,du=.5):t=np.arange(int(SR*d))/SR;return np.where((t*fr)%1<du,1.,-1.)*.6
def pon(x,t,v):i=int(t*SR);j=min(N,i+len(x));L[i:j]+=v*x[:j-i]*np.linspace(1,.3,len(x))[:j-i]
t=.1
for m,d in [(72,.15),(76,.15),(79,.15),(84,.6)]:pon(sq(f(m),d),t,.3);pon(sq(f(m-12),d,.25),t,.15);t+=d
pon(sq(f(88),.8,.25),t,.18);pon(sq(f(91),.8,.25),t+.1,.12)
L[-SR:]*=np.linspace(1,0,SR);L=L/np.max(np.abs(L))*.8;st=np.stack([L,L],1)
w=wave.open(sys.argv[1],'w');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((st*32767).astype(np.int16).tobytes());w.close()
