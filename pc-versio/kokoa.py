#!/usr/bin/env python3
# kokoaa tietokoneversion pelin tiedostot live-pelistä: kokoa.py KOHDEKANSIO
import re,os,sys,glob,shutil,json,subprocess
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));out=os.path.abspath(sys.argv[1]);g=os.path.join(out,'game')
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
pc=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'pc.js'),encoding='utf-8').read()
a='})();\n</script>\n<script></script>\n';assert h.count(a)==1
h=h.replace(a,pc+a)
if '--testi' in sys.argv:rep('window.__peli={','window.__ev=s=>eval(s);window.__peli={')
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
# nimet, jotka kootaan koodissa osista: koko kuvakansio mukaan
for s in glob.glob(R+'/kuvat/tarkkaampuja/*'):
    d=os.path.join(g,'kuvat/tarkkaampuja',os.path.basename(s))
    if os.path.isfile(s) and not os.path.exists(d):shutil.copy(s,d);n+=1;sz+=os.path.getsize(s)
S=os.path.dirname(os.path.abspath(__file__))
for f in ('main.js','preload.js'):shutil.copy(os.path.join(S,f),out)
shutil.copy(R+'/ta-kuvake-512.png',out+'/kuvake.png')
json.dump({"name":"sharpshooter-3d-koeversio","productName":"Sharpshooter 3D koeversio","version":"0.1.0","description":"Sharpshooter 3D, PC-koeversio","author":"Tommi Tampio","main":"main.js","private":True},open(out+'/package.json','w'),ensure_ascii=False,indent=1)
print('versio',head,'tiedostoja',n,'Mt %.1f'%(sz/1e6))
