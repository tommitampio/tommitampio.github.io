#!/usr/bin/env python3
# Tekee tietokoneversion kirjasimet pelissä käytetyistä merkeistä: fontit/tee.py  (tarvitsee: pip install fonttools brotli)
# Lähteet haetaan osoitteesta github.com/google/fonts (ofl/roboto ja ofl/notocoloremoji)
import os,re,glob,urllib.request
from fontTools import subset
from fontTools.ttLib import TTFont
K=os.path.dirname(os.path.abspath(__file__));R=os.path.dirname(os.path.dirname(K));L=os.environ.get('TYO','/tmp/pc-versio-tyo');os.makedirs(L,exist_ok=True)
for n,u in (('roboto.ttf','roboto/Roboto%5Bwdth%2Cwght%5D.ttf'),('emoji.ttf','notocoloremoji/NotoColorEmoji-Regular.ttf')):
    if not os.path.exists(L+'/'+n):urllib.request.urlretrieve('https://raw.githubusercontent.com/google/fonts/main/ofl/'+u,L+'/'+n)
def unesc(s):
    s=re.sub(r'\\u\{([0-9a-fA-F]+)\}',lambda m:chr(int(m[1],16)),s)
    s=re.sub(r'\\u([dD][89abAB][0-9a-fA-F]{2})\\u([dD][c-fC-F][0-9a-fA-F]{2})',lambda m:chr(0x10000+((int(m[1],16)-0xd800)<<10)+(int(m[2],16)-0xdc00)),s)
    return re.sub(r'\\u([0-9a-fA-F]{4})',lambda m:m[0] if 0xd800<=int(m[1],16)<=0xdfff else chr(int(m[1],16)),s)
F=[R+'/tarkkaampuja.html',R+'/tarkkaampuja-kokeilu/index.html',R+'/pc-versio/pc.js']+[f for f in glob.glob(R+'/ta-*.js') if 'three' not in f]
t=unesc(''.join(open(f,encoding='utf8').read() for f in F))
# väriset merkit: kaikki U+1F000:sta ylöspäin sekä ne vanhat merkit, joilla on perässä VS16 tai jotka ovat oletuksena värillisiä
VARI=set(map(ord,'⌚⏭⏮⏱⏸⚓⚡⚫⚽⚾⛄⛅⛎⛔⛪⛲⛳⛵⛺⛽✅✊✋✨❌❎❓❔❕❗➕➖➗➰➿⬛⬜⭐⭕'))
E={ord(c) for c in t if ord(c)>=0x1F000}|{ord(m[0][0]) for m in re.finditer('[\u2000-\u2fff]\ufe0f',t)}|{ord(c) for c in t if ord(c) in VARI}
E-={0x1F3FB,0x1F3FC,0x1F3FD,0x1F3FE,0x1F3FF,0x2B06}   # nuoli ⬆ jää Windowsin omaksi: laatikoiden kyljessä se piirretään yksivärisenä
o=subset.Options();o.flavor='woff2';o.layout_features=['*'];o.name_IDs=['*'];o.notdef_outline=True;o.glyph_names=False
f=subset.load_font(L+'/emoji.ttf',o)
for x in ('SVG ','DSIG'):
    if x in f:del f[x]
puu=E-set(f.getBestCmap());assert not puu,[hex(x) for x in puu]
s=subset.Subsetter(o);s.populate(unicodes=E|{0xFE0F,0x200D});s.subset(f);subset.save_font(f,K+'/emoji.woff2',o)
g=TTFont(K+'/emoji.woff2');print('emoji',len(E),'merkkiä',os.path.getsize(K+'/emoji.woff2'),'t',[x for x in g.keys()])
# Roboto: kiinteät paksuudet ja kaksi leveyttä erillisinä. Säädettävää kirjasinta (yksi tiedosto, akselit) ei käytetä, koska Windows-versio ei aina noudata sen akseleita
from fontTools.varLib import instancer
U=set(range(0x20,0x250))|set(range(0x2000,0x2070))|{0x20AC,0x2122,0x2190,0x2191,0x2192,0x2193,0x2212,0x221E,0x2260,0x2264,0x2265}
o=subset.Options();o.flavor='woff2';o.layout_features=['kern','liga','mark','mkmk','ccmp','locl','lnum','tnum','case'];o.name_IDs=['*']
for f in glob.glob(K+'/roboto*.woff2'):os.remove(f)
sz=0
for lev,d in (('n',100),('k',75)):
    for w in (400,500,600,700,800,900):
        f=instancer.instantiateVariableFont(TTFont(L+'/roboto.ttf'),{'wght':w,'wdth':d});s=subset.Subsetter(o);s.populate(unicodes=U);s.subset(f)
        n=K+'/roboto-%s%d.woff2'%(lev,w);subset.save_font(f,n,o);sz+=os.path.getsize(n)
print('roboto 12 tiedostoa',sz,'t')
def rng(S):
    S=sorted(S);r=[];
    for x in S:
        if r and x==r[-1][1]+1:r[-1][1]=x
        else:r.append([x,x])
    return ','.join('U+%X'%a if a==b else 'U+%X-%X'%(a,b) for a,b in r)
open(K+'/emoji.txt','w').write(rng(E|{0xFE0F,0x200D})+'\n');print(open(K+'/emoji.txt').read()[:300])
