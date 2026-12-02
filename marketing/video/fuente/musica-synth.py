import numpy as np, wave, sys
SR=44100
rng=np.random.default_rng(7)
def note(n): return 440*2**((n-69)/12)
def env(L,a=0.005,d=0.2,s=0.6,r=0.05):
    t=np.arange(L)/SR; e=np.ones(L)
    A=int(a*SR); e[:A]=np.linspace(0,1,A) if A else 1
    e*= np.where(t>a, s+(1-s)*np.exp(-(t-a)/d), 1)
    R=int(r*SR); e[-R:]*=np.linspace(1,0,R)
    return e
def saw(f,L):
    t=np.arange(L)/SR; out=np.zeros(L)
    for k in range(1,14):
        if f*k>SR/2.5: break
        out+=np.sin(2*np.pi*f*k*t)/k
    return out
def pluck(f,L):  # marimba/pluck
    t=np.arange(L)/SR
    return (np.sin(2*np.pi*f*t)+0.5*np.sin(2*np.pi*f*4*t)*np.exp(-t*30)+0.3*np.sin(2*np.pi*f*2*t))*np.exp(-t*9)
def kick(L):
    t=np.arange(L)/SR; f=50+120*np.exp(-t*35)
    return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*7)
def clap(L):
    t=np.arange(L)/SR; n=rng.standard_normal(L)
    n=np.convolve(n,[1,-0.9],'same')
    return n*np.exp(-t*22)*0.5
def hat(L):
    t=np.arange(L)/SR; n=rng.standard_normal(L); n=np.diff(np.r_[0,n])
    return n*np.exp(-t*90)*0.25
def shaker(L):
    t=np.arange(L)/SR; n=np.diff(np.r_[0,rng.standard_normal(L)])
    e=np.minimum(t/0.02,1)*np.exp(-t*40)
    return n*e*0.18

def make(dur,bpm=112):
    N=int(dur*SR)+SR; mix=np.zeros((N,2))
    beat=60/bpm; s16=beat/4
    def add(sig,start,gain=1,pan=0.0):
        i=int(start*SR)
        if i>=N: return
        sig=sig[:N-i]; l=gain*np.sqrt((1-pan)/2); r=gain*np.sqrt((1+pan)/2)
        mix[i:i+len(sig),0]+=sig*l; mix[i:i+len(sig),1]+=sig*r
    prog=[(60,[60,64,67]),(55,[55,59,62,67]),(57,[57,60,64]),(53,[53,57,60,65])]  # C G Am F
    bar=4*beat; end=dur-0.55  # stinger time
    nb=int(np.ceil(end/bar))+1
    for b in range(nb):
        t0=b*bar; root,ch=prog[b%4]
        # pads (soft saw chords)
        L=int(bar*SR)
        pad=sum(saw(note(n),L) for n in ch)*env(L,0.05,1.5,0.7,0.1)
        add(pad*0.035,t0,1,0)
        for st in range(16):
            t=t0+st*s16
            if t>=end: break
            if st%4==0: add(kick(int(0.35*SR)),t,0.9)
            if st in (4,12): add(clap(int(0.25*SR)),t,0.55)
            if st%2==1: add(hat(int(0.08*SR)),t,0.5,0.3)
            add(shaker(int(0.1*SR)),t,0.35 if st%2 else 0.2,-0.3)
            # cumbia-style bass: root-fifth
            if st in (0,6,8,14):
                bn=root-24 if st in (0,8) else root-17
                L2=int(s16*2*SR); add(np.tanh(1.5*saw(note(bn),L2))*env(L2,0.003,0.15,0.3,0.03),t,0.22)
            # pluck arpeggio
            if st%2==0:
                pat=[0,1,2,1,2,0,1,2]; n=ch[pat[(st//2)%8]%len(ch)]+12
                add(pluck(note(n),int(0.4*SR)),t,0.16,0.25*((st//2)%2*2-1))
    # riser before stinger
    rl=1.0; L=int(rl*SR); t=np.arange(L)/SR
    noise=np.diff(np.r_[0,rng.standard_normal(L)])*(t/rl)**2*0.15
    add(noise,end-rl,1)
    # stinger: big C chord hit + kick + crash
    L=int(0.9*SR)
    hit=sum(saw(note(n),L) for n in [48,60,64,67,72])*env(L,0.002,0.25,0.15,0.2)*0.06
    add(hit,end); add(kick(int(0.5*SR)),end,1.0); add(clap(int(0.3*SR)),end,0.6)
    tt=np.arange(int(1.0*SR))/SR
    add(np.diff(np.r_[0,rng.standard_normal(len(tt))])*np.exp(-tt*4)*0.12,end,1)
    for k,n in enumerate([72,76,79,84]):
        add(pluck(note(n),int(0.5*SR)),end+0.0+k*0.0,0.12)
    mix=mix[:int(dur*SR)]
    fade=int(0.15*SR); mix[-fade:]*=np.linspace(1,0,fade)[:,None]
    mix=np.tanh(mix*1.2); mix/=np.abs(mix).max()*1.12
    return mix
def save(m,fn):
    d=(m*32767).astype(np.int16)
    with wave.open(fn,'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(d.tobytes())
dur=float(sys.argv[1]); save(make(dur),sys.argv[2])
