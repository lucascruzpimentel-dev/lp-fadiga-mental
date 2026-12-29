# trilha e efeitos sintetizados, 120 bpm, sincronizados com os cortes
import numpy as np, wave
SR=48000; DUR=18.5; N=int(SR*DUR); rng=np.random.default_rng(7)
mix=np.zeros((N,2)); duck=np.ones(N)
def put(x,t,v=1,pan=0,bus=None):
    i=int(t*SR); x=x[:max(0,N-i)]
    if x.size==0: return
    b=mix if bus is None else bus
    b[i:i+len(x),0]+=x*v*np.sqrt((1-pan)/2)*1.414; b[i:i+len(x),1]+=x*v*np.sqrt((1+pan)/2)*1.414
T=lambda d:np.arange(int(d*SR))/SR
def filt(x,lo,hi):
    X=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/SR);return np.fft.irfft(X*(1/(1+(lo/np.maximum(f,1))**4))*(1/(1+(f/hi)**4)),len(x))
def kick():
    t=T(.42);f=45+130*np.exp(-t*32);return np.tanh(1.8*np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*8.5))
def boom():
    t=T(2.0);f=34+60*np.exp(-t*9);x=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*2.2);return np.tanh(1.7*x)+.35*filt(rng.normal(size=len(t)),60,900)*np.exp(-t*9)
def clap():
    t=T(.25);x=filt(rng.normal(size=len(t)),900,7000);e=sum(np.where(t>d,np.exp(-(t-d)*60),0) for d in(0,.011,.022))+.5*np.exp(-t*20);return x*e*.5
def hat(d=.05): t=T(d);return filt(rng.normal(size=len(t)),7000,16000)*np.exp(-t*80)
def tick(f=2600):
    t=T(.06);return (np.sin(2*np.pi*f*t)*.6+np.sin(2*np.pi*f*2.76*t)*.4)*np.exp(-t*140)+filt(rng.normal(size=len(t)),3000,14000)*np.exp(-t*400)*.5
def whoosh(d=.5,up=True):
    n=int(d*SR);x=rng.normal(size=n);out=np.zeros(n);p=np.linspace(0,1,n);B=10
    for k in range(B):
        c=350*(2**(k*.55));b=filt(x,c*.7,c*1.4);pos=k/(B-1);out+=b*np.exp(-((p if up else 1-p)-pos*.9)**2/.03)
    return out*np.sin(np.pi*p**(1.8 if up else .6))**1.5
def ting(f,d=1.6):
    t=T(d);return sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-t*k) for r,a,k in((1,.6,3),(2.76,.3,5),(5.4,.18,9),(8.9,.08,14)))
def glitch():
    x=np.zeros(int(.42*SR))
    for i in range(14):
        a=rng.integers(0,len(x)-3000);n=rng.integers(500,2600);t=np.arange(n)/SR;x[a:a+n]+=np.sign(np.sin(2*np.pi*rng.choice([90,180,420,1300])*t))*rng.uniform(.2,.5)
    return x*np.linspace(1,.2,len(x))
music=np.zeros((N,2))
# baixo + acorde: Dó menor
m2f=lambda m:440*2**((m-69)/12)
def bass(m,d):
    t=T(d);f=m2f(m);x=sum(np.sin(2*np.pi*f*k*t)/k for k in range(1,9));x=np.tanh(1.3*x)*np.minimum(1,t*200)*np.exp(-t*3.5);return filt(x,30,700)
def pad(ns,d,b=1800):
    t=T(d);x=np.zeros((len(t),2))
    for m in ns:
        for det,c in((-.06,0),(.06,1),(0,0),(.02,1)):
            f=m2f(m+det);x[:,c]+=sum(np.sin(2*np.pi*f*k*t+rng.uniform(0,6))/k for k in range(1,12))
    for c in(0,1):x[:,c]=filt(x[:,c],120,b)
    return x*(np.minimum(1,t/.15)*np.minimum(1,(d-t)/.2))[:,None]*.05
def addpad(ns,a,d,v=1,b=1800):
    x=pad(ns,d,b);i=int(a*SR);x=x[:N-i];music[i:i+len(x)]+=x*v
prog=[([48,55,60,63],36),([44,51,56,60],32),([46,53,58,62],34),([43,50,55,59],31)]
addpad([48,55,60],0,2,.7,900)
for k in range(8):
    a=2+k*2
    if a>=18: break
    if a==4: addpad(prog[1][0],5,1,.8);continue   # 4-5s: silencio da pergunta
    ch,_=prog[(k)%4]; addpad(ch,a,min(2.05,DUR-a),.9,1500+ (900 if a>=11 else 0))
addpad([48,55,60,63,67],14,4.4,.8,2600)
for i in range(int(DUR*4)):               # baixo em semínimas/colcheias
    t=i*.25
    if t<2 or 4<=t<5 or t>=16.5: continue
    if 9.98<=t<11: continue
    if i%4 in(0,3,2): put(bass(prog[int((t-2)//2)%4][1],.26),t,.42 if i%4 else .55,bus=music)
kicks=[b*.5 for b in range(37)]
for t in kicks:
    if t<2 or 4<=t<5 or 10<=t<11 or t>=16.5: continue
    put(kick(),t,.62);i=int(t*SR);n=int(.22*SR);duck[i:i+n]=np.minimum(duck[i:i+n],np.linspace(.35,1,n)[:max(0,N-i)])
for t in np.arange(2.5,16.5,1):
    if t in(4.5,10.5):continue
    put(clap(),t,.34)
for i in range(int(16.5*8)):
    t=i*.125
    if t<2 or 4<=t<5 or 10<=t<11: continue
    put(hat(.09 if i%4==2 else .05),t,.13 if i%2==0 else .07,pan=.3*(-1)**i)
mix+=music*duck[:,None]*.95
# tique-taque do cronômetro: quem conta a história
for i,t in enumerate(np.arange(0,2,.25)): put(tick(2600 if i%2==0 else 2100),t,.5,pan=.25*(-1)**i)
for i,t in enumerate(np.arange(4,5,.25)): put(tick(2600 if i%2==0 else 2100),t,.6,pan=.2*(-1)**i)
for i,t in enumerate([13,13.25,13.5,13.75]): put(tick(3000+i*250),t,.55)
for i,t in enumerate([10.45,10.62,10.85]): put(tick(1400),t,.45)
for i in range(13): put(tick(3600),15.75+i/22,.13)
# cortes
for t,v in((1,.45),(2,.85),(2.5,.5),(4,.6),(4.25,.4),(4.5,.75),(5,.9),(9,.45),(11,.7),(12,.55),(13,.55),(14,.8),(14.8,.6)): put(boom(),t,v*.55)
for t,d,v in((0,.0,0),(1,.4,.5),(2,.7,.8),(5,.6,.8),(9,1.0,.9),(11,.4,.6),(12,.35,.55),(13,.35,.55),(14,.6,.8)):
    if d: put(whoosh(d),t-d*.85,v*.5,pan=-.1); put(whoosh(.45,False),t,v*.32,pan=.2)
for t,f in((6.5,1046),(7,1244),(7.5,1568),(14.8,1046),(16.4,2093)): put(ting(f),t,.13,pan=.2); put(ting(f*.5),t,.06,pan=-.3)
put(glitch(),10,.3)
for i in range(7): put(tick(1800+i*200),5.05+i*.07,.28,pan=-.6+i*.2)   # peças se soltando
for i in range(7): put(tick(3200-i*200),14.3+i*.065,.32,pan=.6-i*.2)  # peças encaixando
# eco curto
wet=np.zeros_like(mix)
for d,v in((.031,.2),(.047,.17),(.071,.13),(.113,.1),(.177,.07),(.263,.045)):
    i=int(d*SR);wet[i:]+=mix[:-i][:,::-1]*v
mix=mix+wet*.6
f=int(1.4*SR);mix[-f:]*=np.linspace(1,0,f)[:,None]**1.3
mix=np.tanh(mix*1.05);mix*=.89/np.abs(mix).max()
w=wave.open('trilha.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((mix*32767).astype('<i2').tobytes());w.close()
