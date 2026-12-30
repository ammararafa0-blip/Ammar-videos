#!/usr/bin/env python3
"""python make.py episodes/01-....json [--stills] [--voice-only]
لو حطيت تسجيلاتك في voice/<اسم الحلقة>/01.wav, 02.wav ... هتتستخدم بدل الصوت الصناعي."""
import json,sys,time,re,os,subprocess as sp,pathlib,numpy as np,soundfile as sf
R=pathlib.Path(__file__).resolve().parent;SR=48000
ep=pathlib.Path(sys.argv[1]).resolve();E=json.loads(ep.read_text());B=R/'build'/ep.stem;B.mkdir(parents=True,exist_ok=True)
def load(f):
    raw=sp.run(['ffmpeg','-v','error','-i',str(f),'-ac','1','-ar',str(SR),'-f','f32le','-'],check=True,capture_output=True).stdout
    return np.frombuffer(raw,'f4').copy()
def trim(x):
    e=np.convolve(np.abs(x),np.ones(480)/480,'same');k=np.where(e>.012)[0]
    return x[max(0,k[0]-1500):k[-1]+3000] if len(k) else x
_tts=None
def speak(text,out):
    global _tts
    key=out.with_suffix('.txt');sig=f"{E.get('voice',7)}|{E.get('speed',1.15)}|{text}"
    if out.exists() and key.exists() and key.read_text()==sig: return
    if isinstance(E.get('voice'),str):  # صوت Microsoft: بيبعت نص say للخدمة على النت
        mp=out.with_suffix('.mp3');r=E.get('speed',1.15)
        import asyncio,ssl,edge_tts,edge_tts.communicate as ec
        ec.SSL_CTX=ssl.create_default_context(cafile=os.environ.get('SSL_CERT_FILE'))
        go=lambda:edge_tts.Communicate(text,E['voice'],rate=f'{round((r-1)*100):+d}%',proxy=os.environ.get('HTTPS_PROXY')).save(str(mp))
        async def run(): await asyncio.wait_for(go(),40)
        for n in range(4):
            try: asyncio.run(run());break
            except Exception as e:
                if n==3: raise SystemExit(f'خدمة الصوت مش بترد: {type(e).__name__}. جرب بعدين أو حط "voice": 7')
                time.sleep(4*(n+1))
        sp.run(['ffmpeg','-v','error','-y','-i',str(mp),str(out)],check=True);mp.unlink();key.write_text(sig);return
    import sherpa_onnx as s
    if _tts is None:
        d=os.environ.get('SUPERTONIC_DIR',str(R/'models/supertonic'))+'/'
        _tts=s.OfflineTts(s.OfflineTtsConfig(model=s.OfflineTtsModelConfig(num_threads=4,supertonic=s.OfflineTtsSupertonicModelConfig(d+'duration_predictor.int8.onnx',d+'text_encoder.int8.onnx',d+'vector_estimator.int8.onnx',d+'vocoder.int8.onnx',d+'tts.json',d+'unicode_indexer.bin',d+'voice.bin'))))
    g=s.GenerationConfig();g.sid=E.get('voice',7);g.speed=.95;g.num_steps=12;g.extra={'lang':'ar'}
    a=_tts.generate(text,g);raw=out.with_suffix('.raw.wav');sf.write(raw,a.samples,a.sample_rate)
    sp.run(['ffmpeg','-v','error','-y','-i',str(raw),'-af',f"atempo={E.get('speed',1.15)}",str(out)],check=True);raw.unlink();key.write_text(sig)
t=0;tl=[];voice=[];pops=[]
for i,s in enumerate(E['scenes'],1):
    rec=next((R/'voice'/ep.stem).glob(f'{i:02d}.*'),None) if (R/'voice'/ep.stem).exists() else None
    if rec is None:
        rec=B/f'{i:02d}.wav';speak(s.get('say') or re.sub(r'[\[\]]','',' '.join(s['text'])),rec)
    v=trim(load(rec));v*=.12/max(1e-4,np.sqrt((v[np.abs(v)>.01]**2).mean()));vd=len(v)/SR;lead=.12
    dur=round((lead+vd+s.get('hold',.28))*30)/30;lines=[];total=sum(len(re.sub(r'[\[\]\s]','',l)) for l in s['text']);n=0
    for l in s['text']:
        L=[]
        for hi,w in re.findall(r'\[(.+?)\]|([^\s\[\]]+)',l):
            at=lead+vd*.94*n/total-.05;L.append(dict(w=hi or w,hi=bool(hi),t=max(0,at)));n+=len((hi or w).replace(' ',''))
            if hi:pops.append(t+at)
        lines.append(L)
    tl.append(dict(start=t,dur=dur,scene=s['scene'],p=s.get('p',{}),lines=lines));voice.append((t+lead,v));t+=dur
# مزيج الصوت: تعليق + خلفية مولدة هنا + مؤثرات (كلها أصلية بدون حقوق)
N=int(t*SR);mix=np.zeros(N);rng=np.random.default_rng(3)
def add(a,at,x,g=1):
    i=max(0,int(at*SR));x=x[:max(0,N-i)];a[i:i+len(x)]+=x*g
vo=np.zeros(N)
for a,v in voice:add(vo,a,v)
bed=np.zeros(N);beat=60/104
for k in range(int(t/beat)+1):
    f=[55,55,43.65,49][(k//8)%4];q=np.arange(int(.5*SR))/SR
    add(bed,k*beat,np.sin(2*np.pi*(f*q+18*(1-np.exp(-q*28))/28))*np.exp(-q*7),.5)
    for j,m in enumerate((2,3,4)): add(bed,k*beat+beat/2*(j==1),np.sin(2*np.pi*f*m*2*q)*np.exp(-q*9)*np.minimum(1,q*200),.07)
    h=rng.normal(size=2400)*np.exp(-np.arange(2400)/420);add(bed,(k+.5)*beat,np.diff(h,prepend=0),.05)
env=np.convolve(np.abs(vo),np.ones(9600)/9600,'same');bed*=1-.45*np.clip(env/.06,0,1)
fx=np.zeros(N);q=np.arange(int(.09*SR))/SR
for a in pops:add(fx,a,np.sin(2*np.pi*(520*q+2600*q*q))*np.exp(-q*45),.16)
for s in tl[1:]:
    n=int(.34*SR);w=rng.normal(size=n);w=np.convolve(w,np.ones(14)/14,'same')*np.sin(np.pi*np.arange(n)/n)**2;add(fx,s['start']-.17,w,.3)
mix=vo+bed*.13+fx;mix[-int(.4*SR):]*=np.linspace(1,0,int(.4*SR))
sf.write(B/'mix.wav',mix/max(1,np.abs(mix).max()),SR);sf.write(B/'voice.wav',vo/max(1,np.abs(vo).max()),SR)
(B/'timeline.json').write_text(json.dumps(dict(name=E['name'],dur=t,scenes=tl),ensure_ascii=False));print(f'{ep.stem}: {t:.1f}s')
if '--voice-only' in sys.argv: sys.exit()
st='--stills' in sys.argv;sp.run(['node',str(R/'render.mjs'),str(B/'timeline.json'),str(B)]+(['stills'] if st else []),check=True)
if st: sys.exit()
(B/'parts.txt').write_text(''.join(f"file 'part{j}.mp4'\n" for j in range(4)));(R/'out').mkdir(exist_ok=True)
sp.run(['ffmpeg','-v','error','-y','-f','concat','-i',str(B/'parts.txt'),'-i',str(B/'mix.wav'),'-c:v','copy','-af','loudnorm=I=-14:TP=-2.5:LRA=9','-ar','48000','-c:a','aac','-b:a','192k','-movflags','+faststart','-shortest',str(R/'out'/f'{ep.stem}.mp4')],check=True)
print('out/'+ep.stem+'.mp4')
