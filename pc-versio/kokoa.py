#!/usr/bin/env python3
# kokoaa tietokoneversion pelin tiedostot live-pelistä: kokoa.py KOHDEKANSIO
import re,os,sys,glob,shutil,json,subprocess,base64
S=os.path.dirname(os.path.abspath(__file__));R=os.path.dirname(S);out=os.path.abspath(sys.argv[1]);g=os.path.join(out,'game')
shutil.rmtree(out,ignore_errors=True);os.makedirs(g)
head=subprocess.run(['git','-C',R,'rev-parse','--short','HEAD'],capture_output=True,text=True).stdout.strip()
h=open(R+'/tarkkaampuja.html',encoding='utf-8').read()
def rep(a,b):
    global h
    assert h.count(a)==1,(h.count(a),a[:90]);h=h.replace(a,b)
rep('<script data-goatcounter="https://tommitampio.goatcounter.com/count" async src="//gc.zgo.at/count.js"></script>\n','')           # ei kävijälaskuria
rep("""<script>if('serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('ta-sw.js',{scope:'./tarkkaampuja'}).catch(()=>{}));</script>""",'')
rep("const srcs=['ta-three.min.js','https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js','https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js','https://unpkg.com/three@0.128.0/build/three.min.js'];","const srcs=['ta-three.min.js'];")
rep('<link rel="manifest" href="ta-manifest.webmanifest">\n','')
pc=open(S+'/pc.js',encoding='utf-8').read()
a='})();\n</script>\n<script></script>\n';assert h.count(a)==1
h=h.replace(a,pc+a)
if '--testi' in sys.argv:rep('window.__peli={','window.__ev=s=>eval(s);window.__peli={')
# omat kirjasimet mukaan: Windowsissa ei ole lippuja eikä uusimpia hymiöitä, ja otsikot vaihtuisivat Arial Blackiin
def pinot(s):
    s=re.sub(r'"Oswald","Roboto Condensed","Arial Narrow",sans-serif-condensed,(?:system-ui,)?sans-serif(?![\w-])','TkKapea,TkEmoji,sans-serif',s)
    s=re.sub(r'(?<![\w,-])(?:(?:system-ui|-apple-system|Arial|"Segoe UI")\s*,\s*)*sans-serif(?![\w-])','TkSans,TkEmoji,sans-serif',s)
    s=re.sub(r'(Georgia,(?:"Times New Roman",)?)serif(?![\w-])',r'\1TkEmoji,serif',s)
    s=re.sub(r"(px )serif(?=')",r'\1TkEmoji,serif',s)
    return re.sub(r'(?<![\w-])monospace(?![\w-])','monospace,TkEmoji',s)
F=lambda n:base64.b64encode(open(S+'/fontit/'+n,'rb').read()).decode()
rng=open(S+'/fontit/emoji.txt').read().strip()
h=pinot(h)
for x in ('system-ui','"Oswald"','Arial,'):assert x not in h,x
a='<style>';i=h.index(a)
R1=','.join('[%s,%d,"%s"]'%('"TkSans"' if l=='n' else '"TkKapea"',w,F('roboto-%s%d.woff2'%(l,w))) for l in 'nk' for w in (400,500,600,700,800,900))
h=h[:i]+'<style>button,input,select,textarea{font-family:TkSans,TkEmoji,sans-serif}</style>\n<script>/* omat kirjasimet, lisenssit asennuskansiossa */(()=>{const a=(n,s,d)=>document.fonts.add(new FontFace(n,Uint8Array.from(atob(s),c=>c.charCodeAt(0)),d));for(const [n,w,s] of ['+R1+'])a(n,s,{weight:""+w});a("TkEmoji","'+F('emoji.woff2')+'",{unicodeRange:"'+rng+'"});})();</script>\n'+h[i:]
open(g+'/tarkkaampuja.html','w',encoding='utf-8').write(h)
# tiedostot: kaikki, joihin peli viittaa
P=set()
for f in [g+'/tarkkaampuja.html']+[p for p in glob.glob(R+'/ta-*.js')+[R+'/tarkka-finale.js'] if not p.endswith('ta-sw.js')]:
    P|=set(m.group(0) for m in re.finditer(r'[\w./-]+\.(?:webp|png|jpg|jpeg|mp3|mp4|js|svg|woff2)\b',open(f,encoding='utf-8',errors='ignore').read()))
n=0;sz=0
for p in sorted(P):
    s=os.path.join(R,p)
    if p.startswith(('/','.')) or p=='ta-sw.js' or not os.path.isfile(s):continue
    d=os.path.join(g,p);os.makedirs(os.path.dirname(d),exist_ok=True);shutil.copy(s,d);n+=1;sz+=os.path.getsize(s)
# nimet, jotka kootaan koodissa osista: koko kuvakansio ja radiopuheen äänet mukaan
for s in glob.glob(R+'/kuvat/tarkkaampuja/**/*',recursive=True)+glob.glob(R+'/aani/**/*',recursive=True):
    d=os.path.join(g,os.path.relpath(s,R))
    if os.path.isfile(s) and not os.path.exists(d):os.makedirs(os.path.dirname(d),exist_ok=True);shutil.copy(s,d);n+=1;sz+=os.path.getsize(s)
for f in glob.glob(g+'/*.js'):
    t=open(f,encoding='utf-8').read();u=pinot(t)
    if u!=t and 'three' not in f:open(f,'w',encoding='utf-8').write(u)
# uusi hymiö pelissä, jota kirjasimessa ei ole: Windows näyttää silloin omansa, tai laatikon
U=set()
for x in rng.replace('U+','').split(','):
    y=x.split('-');U|=set(range(int(y[0],16),int(y[-1],16)+1))
puu=sorted({c for c in h if ord(c)>=0x1F000 and ord(c) not in U})
if puu:print('HUOM: hymiöt puuttuvat omasta kirjasimesta, aja fontit/tee.py:',' '.join(puu))
for f in ('main.js','preload.js'):shutil.copy(os.path.join(S,f),out)
shutil.copy(R+'/ta-kuvake-512.png',out+'/kuvake.png')
json.dump({"name":"sharpshooter-3d-koeversio","productName":"Sharpshooter 3D koeversio","version":"0.4.0","description":"Sharpshooter 3D, PC-koeversio","author":"Tommi Tampio","main":"main.js","private":True},open(out+'/package.json','w'),ensure_ascii=False,indent=1)
print('versio',head,'tiedostoja',n,'Mt %.1f'%(sz/1e6))
