/* Keikat: päämajan lyhyet lisätyöt. Voiton ja häviön jälkeen tarjolla on aina kaksi, ja pelaaja valitsee toisen (Tommi 28.12.2026: uuden tehtävän pitää olla aina saatavilla).
   Keikka kootaan pelin omista kentistä: paikka + sää + ehto. Ehdot:
     id   = Etsi oikea: yksi ihminen väkijoukosta kolmen tuntomerkin perusteella, väärä laukaus päättää keikan
     mag  = Yksi lipas: lipasta ei voi vaihtaa
     head = Luotiliivit: vain pääosuma kaataa
     time = Kiire: aika loppuu
   Parissa on aina yksi "Etsi oikea" ja yksi ampumakeikka. Palkkio on selvästi pienempi kuin tarinatehtävässä, eikä keikka merkitse tehtäviä läpäistyiksi.
   Tallennus: SAVE.gigs = {o: tarjolla olevat, c: käynnissä oleva, k: sen paikka parissa, n: hoidetut, s: putki, h: viimeisimmät}.
   Peli kutsuu: prep (ennen kentän rakennusta), dress (rakennuksen jälkeen), hud, won, last, armor, wrong, panic, empty, end. */
(function(){'use strict';
const PL={
 field:{n:'Niitty',p:1,wx:['','sumu','ilta','sade']},
 snow:{n:'Lumivuori',p:1,wx:['','sumu']},
 harbor:{n:'Satama',p:2,wx:['','sumu','ilta','sade']},
 night:{n:'Yökaupunki',p:2,wx:['yö']},
 heli:{n:'Aavikko',p:2,wx:['','pöly','ilta']},
 bank:{n:'Pankkikatu',p:3,wx:['','sade']},
 harbor2:{n:'Yösatama',p:3,wx:['yö']},
 storm:{n:'Lumimyrsky',p:3,wx:['']},
 forest:{n:'Talvimetsä',p:4,wx:['','sumu','ilta']}};
/* väkijoukon paikat: box = alue [x0,x1,z0,z1] (z enintään -35,6, muuten oman katon reuna peittää ihmisen) ja ob = esteet [x,z,säde], tai rows = jalkakäytävät. see = mihin väki katselee */
const CR={
 guard:{n:'Tori',p:1,wx:['','ilta','sade'],box:[-14,14,-52,-35.6],ob:[],see:[0,-57]},
 city:{n:'Suihkukaivo',p:1,wx:['','ilta','sade'],box:[-20,20,-49.4,-35.6],ob:[[-1,-39.5,4.2],[-22,-49,4.4],[22,-49,4.4],[-24,-34,4.8],[24,-34,4.8],[-8.4,-33.4,2.6],[7.2,-33.4,2.6],[-6.6,-38,1.4],[4.6,-38,1.4]],see:[-1,-39.5]},
 parade:{n:'Paraatikatu',p:2,wx:['','sade'],rows:[-62.4,-81.2],w:22,see:[0,-72]},
 summit:{n:'Kokouskatu',p:3,wx:[''],rows:[-62.4,-81.2],w:22,see:[0,-72]}};
const TY={
 id:{n:'Etsi oikea',pay:900,r:'Yksi ihminen väkijoukosta. Väärä laukaus päättää keikan.'},
 mag:{n:'Yksi lipas',pay:900,r:'Lisää patruunoita ei ole.'},
 head:{n:'Luotiliivit',pay:1000,r:'Kaikilla on liivit. Vain pääosuma kaataa.'},
 time:{n:'Kiire',pay:900,r:'Apujoukot ovat jo matkalla.'}};
/* taivas, sumu ja valo. n/f = sumun alku ja loppu metreinä, dl/hl = auringon ja taivaan valon kerroin */
const WX={
 sumu:{top:0xb2bdc4,bot:0xc8cfd3,fog:0xc4ccd1,n:10,f:210,dl:0.35,hl:1.12,dc:0xf0f2f4},
 'pöly':{top:0xc49e6a,bot:0xdcc096,fog:0xd8bb8c,n:12,f:240,dl:0.6,hl:1.0,dc:0xffe2b0},
 ilta:{top:0x414f92,bot:0xffb27a,fog:0xe6ad88,n:120,f:640,sun:[-0.72,0.27,0.40],sc:0xffa860,dl:1.0,hl:1.28,dc:0xffbe84,hs:0xffeadd,hg:0x8a7a76},
 sade:{top:0x5f6f80,bot:0xb4bcc2,fog:0xa9b2b8,n:70,f:420,dl:0.55,hl:1.12,dc:0xe6ecf2,rain:1}};
/* suomi: englanti, ruotsi, saksa, ranska, espanja */
const TX={
 'Keikka':['Gig','Extrajobb','Auftrag','Contrat','Encargo'],
 'Keikat':['Gigs','Extrajobb','Aufträge','Contrats','Encargos'],
 'Tai ota keikka':['Or take a gig','Eller ta ett extrajobb','Oder nimm einen Auftrag','Ou prends un contrat','O acepta un encargo'],
 'Lyhyt työ, palkkio heti':['Short job, paid at once','Kort jobb, betalt direkt','Kurz und sofort bezahlt','Court et payé de suite','Breve y pagado al momento'],
 'Lyhyitä töitä päämajalta. Palkkion saat heti.':['Short jobs from headquarters. You get paid at once.','Korta jobb från högkvarteret. Du får betalt direkt.','Kurze Aufträge aus dem Hauptquartier. Den Lohn gibt es sofort.','De petits contrats du QG. Tu es payé tout de suite.','Trabajos cortos del cuartel general. Cobras al momento.'],
 'Putki #':['Streak #','# i rad','Serie #','Série #','Racha #'],
 'hoidettu':['done','klart','erledigt','rempli','cumplido'],
 'meni pieleen':['went wrong','gick snett','ging schief','a mal tourné','salió mal'],
 'Keikka hoidettu!':['Gig done!','Jobbet är klart!','Auftrag erledigt!','Contrat rempli !','¡Encargo cumplido!'],
 'Etsi oikea':['Find the target','Hitta rätt','Zielperson','Trouve la cible','Busca al objetivo'],
 'Yksi lipas':['One magazine','Ett magasin','Ein Magazin','Un seul chargeur','Un solo cargador'],
 'Luotiliivit':['Body armour','Skottvästar','Schutzwesten','Pare-balles','Antibalas'],
 'Kiire':['In a hurry','Bråttom','Zeitdruck','Contre la montre','Contrarreloj'],
 'Yksi ihminen väkijoukosta. Väärä laukaus päättää keikan.':['One person in a crowd. A wrong shot ends the gig.','En person i folkmassan. Ett felskott avslutar jobbet.','Eine Person in der Menge. Ein falscher Schuss beendet den Auftrag.','Une personne dans la foule. Un mauvais tir met fin au contrat.','Una persona entre la multitud. Un disparo equivocado acaba con el encargo.'],
 'Lisää patruunoita ei ole.':['There are no more rounds.','Det finns inga fler patroner.','Mehr Patronen gibt es nicht.','Il n\'y a pas d\'autres cartouches.','No hay más balas.'],
 'Kaikilla on liivit. Vain pääosuma kaataa.':['They all wear vests. Only a headshot takes them down.','Alla har väst. Bara ett huvudskott fäller dem.','Alle tragen Westen. Nur ein Kopfschuss wirkt.','Ils ont tous un gilet. Seul un tir à la tête les arrête.','Todos llevan chaleco. Solo sirve un disparo a la cabeza.'],
 'Apujoukot ovat jo matkalla.':['Reinforcements are already on the way.','Förstärkningen är redan på väg.','Die Verstärkung ist schon unterwegs.','Les renforts sont déjà en route.','Los refuerzos ya están en camino.'],
 'Ammu vain se, joka sopii kuvaukseen.':['Shoot only the one who fits the description.','Skjut bara den som stämmer med beskrivningen.','Schieß nur auf die Person, auf die alles passt.','Ne tire que sur la personne décrite.','Dispara solo a quien encaje con la descripción.'],
 'Väärä ihminen':['Wrong person','Fel person','Falsche Person','Mauvaise personne','Persona equivocada'],
 'Kohde ehti poistua':['The target got away','Målet hann försvinna','Die Zielperson ist weg','La cible a filé','El objetivo se ha ido'],
 'Lipas on tyhjä':['The magazine is empty','Magasinet är tomt','Das Magazin ist leer','Le chargeur est vide','El cargador está vacío'],
 'Apujoukot ehtivät paikalle':['The reinforcements arrived','Förstärkningen hann fram','Die Verstärkung ist da','Les renforts sont arrivés','Llegaron los refuerzos'],
 'Liivit kestivät. Tähtää päähän.':['The vest held. Aim for the head.','Västen höll. Sikta på huvudet.','Die Weste hat gehalten. Ziel auf den Kopf.','Le gilet a tenu. Vise la tête.','El chaleco aguantó. Apunta a la cabeza.'],
 'Oikea oli tässä':['This was the right one','Här var rätt person','Das war die richtige Person','La bonne personne était ici','La persona correcta estaba aquí'],
 'Hän säikähti laukausta!':['The shot scared the target!','Målet blev skrämt av skottet!','Der Schuss hat die Zielperson gewarnt!','Le tir a alerté la cible !','¡El disparo ha asustado al objetivo!'],
 'Kohteita #/#':['Targets #/#','Mål #/#','Ziele #/#','Cibles #/#','Objetivos #/#'],
 'Luoteja #':['Rounds #','Patroner #','Patronen #','Cartouches #','Balas #'],
 'vain pääosumat':['headshots only','bara huvudskott','nur Kopfschüsse','tirs à la tête seulement','solo a la cabeza'],
 'Nainen':['Woman','Kvinna','Frau','Femme','Mujer'],'Mies':['Man','Man','Mann','Homme','Hombre'],
 'Niitty':['The meadow','Ängen','Die Wiese','La prairie','El prado'],'Yökaupunki':['City by night','Staden om natten','Stadt bei Nacht','La ville la nuit','La ciudad de noche'],
 'Aavikko':['The desert','Öknen','Die Wüste','Le désert','El desierto'],'Pankkikatu':['Bank Street','Bankgatan','Bankstraße','Rue de la Banque','Calle del Banco'],
 'Tori':['The square','Torget','Der Platz','La place','La plaza'],'Suihkukaivo':['The fountain','Fontänen','Der Brunnen','La fontaine','La fuente'],
 'Paraatikatu':['Parade route','Paradgatan','Paradestraße','Rue du défilé','Calle del desfile'],'Kokouskatu':['Summit Street','Mötesgatan','Gipfelstraße','Rue du sommet','Calle de la cumbre'],
 'sumu':['fog','dimma','Nebel','brouillard','niebla'],'pöly':['dust','damm','Staub','poussière','polvo'],'ilta':['evening','kväll','Abend','soir','tarde'],'sade':['rain','regn','Regen','pluie','lluvia'],'yö':['night','natt','Nacht','nuit','noche'],
 'vaaleat hiukset':['blond hair','blont hår','blonde Haare','cheveux blonds','pelo rubio'],'punaiset hiukset':['red hair','rött hår','rote Haare','cheveux roux','pelo pelirrojo'],
 'mustat hiukset':['black hair','svart hår','schwarze Haare','cheveux noirs','pelo negro'],'harmaat hiukset':['grey hair','grått hår','graue Haare','cheveux gris','pelo canoso'],
 'olkihattu':['straw hat','stråhatt','Strohhut','chapeau de paille','sombrero de paja'],'täysparta':['full beard','helskägg','Vollbart','barbe fournie','barba poblada'],
 'silmälasit':['glasses','glasögon','Brille','lunettes','gafas'],'aurinkolasit':['sunglasses','solglasögon','Sonnenbrille','lunettes de soleil','gafas de sol'],
 'kassi kädessä':['carrying a bag','kasse i handen','Tasche in der Hand','sac à la main','bolsa en la mano'],'salkku kädessä':['carrying a briefcase','portfölj i handen','Aktenkoffer in der Hand','mallette à la main','maletín en la mano'],
 'puhelin korvalla':['phone at the ear','telefon vid örat','Handy am Ohr','téléphone à l\'oreille','teléfono al oído']};

/* ---------- tuntomerkit ---------- */
const CL={punainen:0xb62f38,sininen:0x2d62b8,'vihreä':0x2c8a4c,keltainen:0xdcb436,valkoinen:0xe8e7e0,musta:0x232429,oranssi:0xd46a2a,violetti:0x7b479c},CN=Object.keys(CL),NEAR={punainen:'oranssi',oranssi:'punainen',valkoinen:'keltainen',keltainen:'valkoinen'};/* NEAR = iltavalossa lähekkäiset värit */
/* väri: en, sv, de-vartalo, fr m, fr f, es m, es f */
const CF={punainen:['red','röd','rot','rouge','rouge','rojo','roja'],sininen:['blue','blå','blau','bleu','bleue','azul','azul'],'vihreä':['green','grön','grün','vert','verte','verde','verde'],keltainen:['yellow','gul','gelb','jaune','jaune','amarillo','amarilla'],
 valkoinen:['white','vit','weiß','blanc','blanche','blanco','blanca'],musta:['black','svart','schwarz','noir','noire','negro','negra'],oranssi:['orange','orange','orangefarben','orange','orange','naranja','naranja'],violetti:['purple','lila','violett','violet','violette','morado','morada']};
/* vaate: en, sv, de, de-suku, fr, fr-suku, es, es-suku */
const GF={paita:['shirt','tröja','Shirt','n','haut','m','camiseta','f'],takki:['jacket','jacka','Jacke','f','veste','f','chaqueta','f'],huppari:['hoodie','huvtröja','Kapuzenpulli','m','sweat à capuche','m','sudadera','f'],mekko:['dress','klänning','Kleid','n','robe','f','vestido','m'],
 hame:['skirt','kjol','Rock','m','jupe','f','falda','f'],lippalakki:['cap','keps','Kappe','f','casquette','f','gorra','f'],pipo:['beanie','mössa','Mütze','f','bonnet','m','gorro','m']};
const wear=(c,g)=>{const C=CF[c],N=GF[g];return [c+' '+g,[C[0]+' '+N[0],C[1]+' '+N[1],C[2]+{m:'er',f:'e',n:'es'}[N[3]]+' '+N[2],N[4]+' '+C[N[5]==='m'?3:4],N[6]+' '+C[N[7]==='m'?5:6]]];};
/* asun nimi pelin vaatekerroissa */
const KIT={paita:{m:['tee','shirt'],f:['tee','long','blouse']},takki:{m:['jacket'],f:['jacket']},huppari:{m:['hoodie']},mekko:{f:['dress']},hame:{f:['skirt']}};
const PROP={bag:'kassi kädessä',case:'salkku kädessä',phone:'puhelin korvalla'},GLASS={glass:'silmälasit',sun:'aurinkolasit'},HAIR={vaalea:'vaaleat hiukset',punainen:'punaiset hiukset',musta:'mustat hiukset',harmaa:'harmaat hiukset'};
const hairOf=p=>({vaalea:'vaalea',tummavaalea:'vaalea',punainen:'punainen',musta:'musta',tummanruskea:'musta',harmaa:'harmaa',valkoinen:'harmaa'})[p.c]||'ruskea';

const CSS=`
.gkR{display:block;flex:none}
.gkH{display:flex;justify-content:space-between;align-items:baseline;gap:10px;margin:1px 0 6px;font-size:14px;color:#c9ccd1}
.gkH b{font-weight:600;font-size:15px;color:#fff}
.gkH .hot{color:#ffcc33;font-weight:700;white-space:nowrap}
.gkP{display:grid;grid-template-columns:1fr 1fr;gap:9px}
#result button.gk,button.gk{all:unset;box-sizing:border-box;position:relative;display:flex;flex-direction:column;justify-content:flex-end;min-width:0;height:88px;padding:8px 10px;border-radius:11px;overflow:hidden;background:#1b1d20;border:1px solid rgba(255,255,255,.16);cursor:pointer;text-align:left;touch-action:manipulation;-webkit-tap-highlight-color:transparent;color:#fff;text-transform:none;letter-spacing:0;font-weight:400}
button.gk:focus-visible{outline:2px solid #ff8a1e}
button.gk:active{border-color:#ff8a1e}
.gk i{position:absolute;inset:0;background:#14161a 50% 40%/cover no-repeat}
.gk i.sumu{filter:saturate(.45) contrast(.7) brightness(1.12)}.gk i.p{filter:sepia(.5) contrast(.8)}.gk i.ilta{filter:sepia(.35) saturate(1.5) hue-rotate(-14deg)}.gk i.sade{filter:saturate(.55) brightness(.82)}
.gk::before{content:'';position:absolute;inset:0;z-index:1;background:linear-gradient(rgba(10,12,15,.12),rgba(10,12,15,.62) 52%,rgba(10,12,15,.95))}
.gk>b,.gk>small,.gk>em,.gk>span{position:relative;z-index:2}
.gk>b{font-size:17px;line-height:1.15;font-weight:700;overflow-wrap:anywhere}
.gk>small{font-size:13px;line-height:1.3;color:#d3d7dc;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.gk>em{position:absolute;z-index:2;top:6px;right:7px;font-style:normal;font-weight:700;font-size:14px;color:#ffdc5c;background:rgba(12,14,18,.78);border-radius:7px;padding:2px 7px;font-variant-numeric:tabular-nums}
#gkO .gkP{width:min(430px,92vw);grid-template-columns:1fr;gap:12px;margin:14px 0 6px}
#gkO .gk{height:150px;padding:12px 14px}
#gkO .gk>b{font-size:22px}#gkO .gk>small{font-size:15px}#gkO .gk>em{top:10px;right:10px;font-size:17px;padding:3px 9px}
#gkO .gk>span{font-size:15px;line-height:1.35;color:#e9ebee;margin-top:3px}
#gkO{background:rgba(9,12,18,.97)}
#gkO p{margin:6px 0 0;font-size:16px;color:#d3d7dc;max-width:min(430px,90vw)}
#gkO .hot{color:#ffcc33;font-weight:700}
#bGigs{display:none;margin:6px auto 10px;padding:12px 26px;font-size:18px;font-weight:800;border:1px solid rgba(255,154,46,.75);border-radius:14px;color:#fff;background:rgba(24,27,33,.86);cursor:pointer}
@media (orientation:landscape){#gkO .gkP{width:min(760px,92vw);grid-template-columns:1fr 1fr}#gkO .gk{height:136px}}
@media (orientation:portrait) and (max-height:760px){#result button.gk{height:68px;padding:6px 9px}#result .gk>b{font-size:16px}#result .gk>small{font-size:12.5px}#result .gkH{margin-bottom:4px}#result .gk>em{top:3px;right:4px;font-size:13px;padding:1px 6px}}
@media (max-height:460px){#result button.gk{height:50px;padding:5px 9px}#result .gk>b{font-size:14.5px}#result .gk>small{font-size:12px}#result .gk>em{font-size:12.5px;top:4px;right:5px;padding:1px 6px}#result .gkH{display:none}}
`;

window.TAKeikat=function(G){
  const {SAVE,MISSIONS,TRD,$,fmt,snd}=G,GI=MISSIONS.findIndex(m=>m.id==='gig'),CAMP=MISSIONS.filter(m=>[1,2,3,4,6].includes(m.part)),R=Math.random;
  if(GI<0)return null;
  const css=document.createElement('style');css.textContent=CSS;document.head.appendChild(css);
  for(const k in TX)if(!TRD[k])TRD[k]=TX[k];
  const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;};
  const any=a=>a[Math.floor(R()*a.length)],rnd=(a,b)=>a+R()*(b-a),mix=a=>{const b=a.slice();for(let i=b.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;};
  const st=()=>{const S=SAVE.gigs||(SAVE.gigs={n:0,s:0});if(!S.h)S.h=[];return S;};
  const place=g=>(g.t==='id'?CR:PL)[g.p],key=g=>g.t+g.p;
  const okGig=g=>!!(g&&TY[g.t]&&place(g)&&place(g).wx.includes(g.w));

  /* ---------- tarjonta ---------- */
  /* vain paikkoja, joiden osa on auki, jotta keikka ei paljasta tulevia kenttiä */
  const open=t=>{const B=t==='id'?CR:PL;return Object.keys(B).filter(k=>B[k].p===1||G.partOpen(B[k].p)||SAVE.god);};
  function make(types,not){const S=st(),L=[];for(const t of types)for(const p of open(t))if(!not||p!==not.p)L.push({t,p});
    /* viimeksi pelatut jäävät pois, kunhan jotain jää jäljelle */
    let F=L;for(let n=S.h.length;n>0;n--){const q=L.filter(g=>!S.h.slice(0,n).includes(key(g)));if(q.length>=2){F=q;break;}}
    const g=any(F);g.w=any(place(g).wx);return g;}
  function offers(){const S=st();if(!S.o||S.o.length!==2||!S.o.every(okGig)){const a=make(['id']),b=make(['mag','head','time'],a);S.o=R()<0.5?[a,b]:[b,a];G.saveSave();}return S.o;}
  const passed=()=>CAMP.filter(m=>(SAVE.done||{})[m.id]>0).length;
  const ready=()=>!(window.__kats&&window.__kats.on)&&(SAVE.god||Object.values(SAVE.done||{}).some(v=>v>0)||Object.values(SAVE.fails||{}).some(v=>v>0));
  /* palkkio kasvaa tarinan mukana ja putken aikana 10 % kerralta, enintään puolitoistakertaiseksi */
  function pay(g){const w={'':1,ilta:1,sade:1.1,sumu:1.2,'pöly':1.2,'yö':1.1}[g.w]||1;return Math.round(TY[g.t].pay*w*(1+passed()*0.055)*(1+0.1*Math.min(5,st().s||0))/50)*50;}
  const lvl=()=>Math.min(1,(st().n||0)/14+(G.partOpen(3)?0.2:0));

  /* ---------- kortit ---------- */
  function card(k,big){const g=offers()[k],P=place(g),b=el('button','gk'),i=el('i',g.w==='pöly'?'p':g.w==='yö'?'':g.w),s=el('small');b.type='button';
    i.style.backgroundImage='url(kuvat/tarkkaampuja/seuraava/'+g.p+'.webp?v=1)';s.append(el('span','',P.n));if(g.w&&g.w!=='yö')s.append(' · ',el('span','',g.w));
    b.append(i,el('b','',TY[g.t].n),s);if(big)b.append(el('span','',TY[g.t].r));b.append(el('em','','+'+fmt(pay(g))));
    const t0=performance.now();b.addEventListener('click',()=>{if(performance.now()-t0<700)return;G.initAudio();go(k);});return b;}
  function pair(big){const p=el('nav','gkP');p.append(card(0,big),card(1,big));return p;}
  /* rivi tulosruutuun. Ensimmäisellä kerralla otsikon vieressä lukee, mikä keikka on */
  function row(){if(!ready())return null;const S=st(),r=el('section','gkR'),h=el('header','gkH');h.append(el('b','','Tai ota keikka'));
    if(S.s>1)h.append(el('span','hot','🔥 Putki '+S.s));else if(!S.n)h.append(el('span','','Lyhyt työ, palkkio heti'));r.append(h,pair());return r;}
  function menu(){let o=$('gkO');if(o)o.remove();const S=st();o=el('div','ov cf');o.id='gkO';o.append(el('h1','','Keikat'),el('p','','Lyhyitä töitä päämajalta. Palkkion saat heti.'));if(S.s>1)o.append(el('p','hot','🔥 Putki '+S.s));
    const b=el('button','alt','Takaisin');b.type='button';b.addEventListener('click',()=>{snd.click();o.remove();});o.append(pair(true),b);document.body.appendChild(o);}
  function btn(){const b=$('bGigs');if(b)b.style.display=ready()?'block':'none';}
  function go(k){const S=st();S.c=Object.assign({},offers()[k]);S.k=k;G.saveSave();const o=$('gkO');if(o)o.remove();MISSIONS[GI].name=TY[S.c.t].n;G.goMission(GI);}

  /* ---------- kentän rakennus ---------- */
  function prep(){const M=G.M(),S=st();if(!okGig(S.c))S.c=Object.assign({},offers()[0]);const c=S.c;
    M.gig={t:c.t,p:c.p,w:c.w,cr:c.t==='id',one:c.t==='mag',pay:pay(c),T:0,q:-1};
    M.def=Object.assign({},MISSIONS[GI],{id:c.p,name:TY[c.t].n,tgt:'Vartijat'});return c.p;}
  function dress(){const M=G.M(),g=M.gig;M.rd=0;M.mult=1;M.hard=M.p3=M.p4=false;if(WX[g.w])weather(g.w,g.p);
    if(g.cr)crowd();else troops();
    const u=M.upd;M.upd=dt=>{if(u)u(dt);tick();};}

  /* ampumakeikka: osa kentän omista vartijoista jää, pomo, saattajat ja muut erikoiset poistuvat */
  function troops(){const M=G.M(),g=M.gig,all=M.soldiers.slice(),L=lvl(),mag=G.magSize();
    const n=g.t==='mag'?Math.max(3,Math.min(8,mag-(L<0.5?2:1))):g.t==='head'?4+Math.round(L*2):5+Math.round(L*2);
    const P=mix(all.filter(s=>s.alive&&!s.boss&&!s.kind&&!s.custom&&s.mode!=='escort'&&s.mode!=='snipe')),see=s=>G.seenAt(s.g.position,1.55)&&G.seenAt(s.g.position,1.1);
    const keep=P.filter(see).concat(P.filter(s=>!see(s))).slice(0,n),out=new Set(all.filter(s=>!keep.includes(s)));
    for(const s of out){s.alive=false;for(const o of [s.g,s.arrow])if(o&&o.parent)o.parent.remove(o);}
    M.hitList=M.hitList.filter(m=>!(m.userData&&out.has(m.userData.sol)));M.soldiers=keep;M.boss=null;M.bossName='';M.sniper=null;
    if(M.tank){const a=M.tank.arrow;if(a&&a.parent)a.parent.remove(a);M.tank.arrow=null;M.tank=null;}
    if(g.t==='head')for(const s of keep)s.arm=true;
    if(g.t==='time')g.T=Math.round(keep.length*(9-2.5*L)+8);
    M.goal=TY[g.t].r;}

  /* ---------- sää ---------- */
  function weather(k,p){const M=G.M(),T=G.T,s=G.scene,W=WX[k],lum=p==='snow'||p==='forest',fog=lum&&k==='sumu'?0xdbe3ea:W.fog,far=p==='forest'?1.9:1,thick=k==='sumu'||k==='pöly';
    for(const o of s.children.slice()){const m=o.material;if(!m)continue;
      if(o.isMesh&&m.side===T.BackSide&&m.vertexColors&&m.fog===false){s.remove(o);o.geometry.dispose();m.dispose();}
      else if(o.isSprite&&m.map===G.tex.smoke&&o.position.length()>1100)s.remove(o);
      else if(o.isSprite&&m.map===G.tex.cloud){if(thick)m.opacity*=0.2;else m.color.setHex(k==='ilta'?0xffc9a0:0x9aa4ac);}}
    const sun=W.sun?new T.Vector3(W.sun[0],W.sun[1],W.sun[2]).normalize():null;G.skyDome(lum&&k==='sumu'?0xc6d0da:W.top,lum&&k==='sumu'?fog:W.bot,sun,W.sc);M.sunDir=sun;
    s.fog.color.setHex(fog);s.fog.near=W.n*far;s.fog.far=W.f*far;
    s.traverse(o=>{if(o.isDirectionalLight){o.intensity*=W.dl;o.color.setHex(W.dc);if(sun)o.position.set(sun.x*150,sun.y*150,o.target.position.z+sun.z*150);}
      else if(o.isHemisphereLight){o.intensity*=W.hl;if(W.hs){o.color.setHex(W.hs);o.groundColor.setHex(W.hg);}}
      /* vuoret ja muu, johon sumu ei yllä: värit sumun sekaan */
      else if(thick&&o.isMesh&&o.material&&o.material.fog===false&&o.material.side!==T.BackSide&&o.geometry.attributes.color){const a=o.geometry.attributes.color,c=new T.Color(fog);for(let i=0;i<a.count;i++)a.setXYZ(i,a.getX(i)+(c.r-a.getX(i))*0.88,a.getY(i)+(c.g-a.getY(i))*0.88,a.getZ(i)+(c.b-a.getZ(i))*0.88);a.needsUpdate=true;}});
    if(M.waterM){const u=M.waterM.uniforms;u.uFog.value.setHex(fog);u.uFogN.value=s.fog.near;u.uFogF.value=s.fog.far;u.uHor.value.setHex(W.bot);u.uSky.value.setHex(W.top);if(!sun)u.uSunC.value.setHex(0);else u.uSun.value.copy(sun);}
    if(W.rain)G.rainStart(1300);}

  /* ---------- väkijoukko ---------- */
  /* ihminen toiveiden mukaan. w: top {g,c}, hat {t,c}, hair, prop, beard, glass; not = värit, joita paidassa ei saa olla */
  function person(g,w){const Q=G.people(),L=g==='f'?Q.WOMEN:Q.MEN;let I=L.map((p,i)=>i);
    if(w.hair)I=I.filter(i=>hairOf(L[i])===w.hair&&!L[i].c.startsWith('tumma')&&!['siili','kalju','kaljuna'].includes(L[i].h));
    if(w.noHair)I=I.filter(i=>hairOf(L[i])!==w.noHair);
    if(g==='m'&&w.beard!=null)I=I.filter(i=>(L[i].b===2)===w.beard);
    const i=any(I.length?I:L.map((p,i)=>i)),s=Q.pick({kind:'civ',i,g,prop:w.prop||null});
    const top=w.top||{g:any(Object.keys(KIT).filter(k=>KIT[k][g])),c:any(CN.filter(c=>!w.noTop||!near(c,w.noTop)))};
    s.kit=any(KIT[top.g][g]);s.pat='plain';s.inner=0x9a9da0;s.x=w.glass||null;let top2=null;
    if(top.g==='hame'){s.bot=CL[top.c];s.den=false;top2=any(CN.filter(c=>c!==top.c&&!(w.noTop&&near(c,w.noTop))));s.top=CL[top2];}else s.top=CL[top.c];
    s.hat=w.hat?{lippalakki:'cap',pipo:'beanie',olkihattu:'straw'}[w.hat.t]:null;s.hatc=w.hat&&w.hat.c?CL[w.hat.c]:null;
    s.F={g,cols:[top.c].concat(top2||[]),top,hat:w.hat||null,hair:w.hat&&!['long','pony'].includes(s.p.h)?null:['siili','kalju','kaljuna'].includes(s.p.h)?null:hairOf(s.p),prop:w.prop||null,beard:g==='m'&&s.p.b===2,glass:w.glass||null};return s;}
  /* täsmääkö henkilö yhteen tuntomerkkiin. Epäselvät tapaukset lasketaan täsmääviksi, jotta kuvaus ei koskaan sovi kahteen */
  const near=(a,b)=>a===b||NEAR[a]===b;
  const same=(p,k,v)=>k==='top'?p.cols.some(c=>near(c,v.c)):k==='hat'?!!p.hat&&(v.c?!!p.hat.c&&near(p.hat.c,v.c):p.hat.t===v.t):k==='hair'?p.hair===v:k==='glass'?!!p.glass:p[k]===v;
  const match=(p,F)=>Object.keys(F).every(k=>same(p,k,F[k]));
  const anyHat=no=>{const t=any(['lippalakki','lippalakki','pipo','olkihattu']);return t==='olkihattu'?(no&&no.t===t?{t:'pipo',c:'sininen'}:{t}):{t,c:any(CN.filter(c=>c!=='oranssi'&&c!=='violetti'&&!(no&&no.c&&near(no.c,c))))};};
  function traits(g){const F={top:{g:any(g==='f'?['paita','takki','mekko','mekko','hame']:['paita','takki','huppari']),c:any(CN)}};
    if(R()<0.5){F.hat=anyHat();if(g==='m'&&F.hat.t==='pipo'&&R()<0.4)F.beard=true;else F.prop=any(Object.keys(PROP));}
    else{F.hair=any(g==='f'?['vaalea','vaalea','punainen','musta','harmaa']:['musta','harmaa','punainen']);if(R()<0.4)F.glass=any(Object.keys(GLASS));else F.prop=any(Object.keys(PROP));}
    return F;}
  function lines(F){const L=[],put=(fi,tr)=>{if(tr&&!TRD[fi])TRD[fi]=tr;L.push(fi);};put(...wear(F.top.c,F.top.g));
    if(F.hat){if(F.hat.c)put(...wear(F.hat.c,F.hat.t));else put(F.hat.t);}if(F.hair)put(HAIR[F.hair]);if(F.beard)put('täysparta');if(F.glass)put(GLASS[F.glass]);if(F.prop)put(PROP[F.prop]);return L;}
  /* sama kuvaus, mutta tuntomerkki k on toinen */
  function twist(F,k){const w=Object.assign({},F);if(k==='top'){delete w.top;w.noTop=F.top.c;}else if(k==='hat')w.hat=R()<0.6?anyHat(F.hat):null;else if(k==='hair'){delete w.hair;w.noHair=F.hair;}else if(k==='prop')w.prop=any([null].concat(Object.keys(PROP).filter(p=>p!==F.prop)));else if(k==='beard')w.beard=false;else if(k==='glass')w.glass=null;return w;}
  function stranger(){const g=R()<0.5?'f':'m',w={};if(R()<0.34)w.hat=anyHat();if(R()<0.34)w.prop=any(Object.keys(PROP));if(R()<0.16&&!w.hat)w.glass=any(Object.keys(GLASS));return [g,w];}
  function crowd(){const M=G.M(),g=M.gig,A=CR[g.p],T=G.T,L=lvl(),sx=R()<0.5?'f':'m',F=traits(sx),ks=Object.keys(F);
    /* 1 kohde, muutama lähes samanlainen, muutama yhteen kohtaan sopiva ja loput ketä tahansa */
    const looks=[],add=(s,w)=>{for(let i=0;i<30;i++){const p=person(s,w());if(!match(p.F,F)){looks.push(p);return;}}};
    for(const k of ks)for(let i=0;i<(L>0.45?2:1);i++)add(sx,()=>twist(F,k));
    for(const k of ks)add(R()<0.7?sx:sx==='f'?'m':'f',()=>{const w={};if(k==='beard'||(k==='top'&&F.top.g!=='paita'&&F.top.g!=='takki'))return w;w[k]=F[k];return w;});
    const n=13+Math.round(L*4);while(looks.length<n-1){const [s,w]=stranger();add(s,()=>w);}
    const me=person(sx,F),pos=[],spot=()=>{let q=null;for(let i=0;i<60;i++){q=free(A);if(pos.every(p=>Math.hypot(p[0]-q[0],p[1]-q[1])>1.7))break;}pos.push(q);return q;};
    M.crowd={pt:s=>walk(A,s),flee:s=>A.rows?[Math.max(-60,Math.min(60,s.g.position.x+(R()<0.5?-1:1)*rnd(16,28))),s.sz<-72?rnd(-82.6,-79.4):rnd(-58,-46)]:[(Math.sign(s.g.position.x)||1)*rnd(28,40),rnd(-62,-28)],waitK:1.25,vip:{alive:true,g:{position:new T.Vector3(A.see[0],0,A.see[1])}}};
    const put=(p,kind)=>{const q=spot(),s=G.makePerson(q[0],q[1],{kind,look:p,prop:p.F.prop,ry:rnd(-3,3)});s.sz=q[2]||0;s.wait=rnd(0,5);s.spd=rnd(0.95,1.3);s.F=p.F;return s;};
    for(const p of mix(looks))put(p,'civ');
    const t=put(me,'terror');t.kind='mark';t.noArrow=true;t.custom=()=>false;g.m=t;g.F=F;g.L=lines(F);g.T=Math.round(80-24*L);
    M.def.tgt=sx==='f'?'Nainen':'Mies';M.goal='Ammu vain se, joka sopii kuvaukseen.';}
  const inOb=(A,x,z,m)=>A.ob.some(o=>Math.hypot(o[0]-x,o[1]-z)<o[2]+m);
  function free(A){if(A.rows){const z=any(A.rows);return [rnd(-A.w,A.w),z+rnd(-0.6,0.6),z];}
    for(let i=0;i<40;i++){const x=rnd(A.box[0],A.box[1]),z=rnd(A.box[2],A.box[3]);if(!inOb(A,x,z,0.5))return [x,z];}return [A.box[0]+1,A.box[2]+1];}
  /* uusi määränpää niin, ettei kukaan kävele suihkukaivon tai istutusten läpi */
  function walk(A,s){const p=s.g.position;if(A.rows)return [Math.max(-A.w,Math.min(A.w,p.x+rnd(-5,5))),s.sz+rnd(-0.6,0.6)];
    for(let i=0;i<16;i++){const q=free(A),dx=q[0]-p.x,dz=q[1]-p.z,l=Math.hypot(dx,dz)||1;if(l>16)continue;
      if(!A.ob.some(o=>{const u=Math.max(0,Math.min(1,((o[0]-p.x)*dx+(o[1]-p.z)*dz)/(l*l)));return Math.hypot(o[0]-p.x-dx*u,o[1]-p.z-dz*u)<o[2]+0.25;}))return q;}
    return [p.x+rnd(-0.6,0.6),p.z+rnd(-0.6,0.6)];}

  /* ---------- pelin aikana ---------- */
  const left=()=>{const M=G.M();return Math.max(0,M.gig.T-M.time);},at=s=>s.g.position.clone().setY(s.g.position.y+1.3);
  function fail(why){const M=G.M(),g=M.gig;if(M.state!=='play'||M.endT>=0)return;if(g.m&&g.m.alive)M.failAt=at(g.m);G.endMission(false,why);}
  function tick(){const M=G.M(),g=M.gig;if(M.state!=='play'||M.endT>=0)return;
    if(g.T){const q=Math.ceil(left());if(q!==g.q){g.q=q;G.updHud();if(q>0&&q<=5)snd.zoomTick();}if(q<=0){fail(g.cr?'Kohde ehti poistua':'Apujoukot ehtivät paikalle');return;}}
    if(g.dry!=null&&M.time>g.dry)fail('Lipas on tyhjä');}
  function hud(){const M=G.M(),g=M.gig,al=M.soldiers.filter(s=>s.alive).length,L=[];
    if(g.cr)L.push(...g.L);else L.push('Kohteita '+(M.total-al)+'/'+(M.total||al)+(g.t==='head'?' · vain pääosumat':g.t==='mag'?' · Luoteja '+Math.max(0,M.mag):''));
    if(g.T){const q=Math.ceil(left());L.push('⏱ '+Math.floor(q/60)+':'+String(q%60).padStart(2,'0'));}return L.join('\n');}
  const won=()=>{const M=G.M();return M.total>0&&!M.soldiers.some(s=>s.alive);};
  const last=s=>!G.M().soldiers.some(x=>x.alive&&x!==s);
  /* liivit: osuma vartaloon ei kaada. Niukasti päätä hipova laukaus lasketaan pääosumaksi */
  function armor(s,dir){const T=G.T,o=G.camera.position,h=new T.Vector3();s.hm.getWorldPosition(h);const t=h.clone().sub(o).dot(dir);return h.distanceTo(o.clone().addScaledVector(dir,t))<0.16;}
  function held(s,p){G.puff(p,0xffd080,0.4,0.2,0,1,1);snd.ping&&snd.ping(p);G.sub('Liivit kestivät. Tähtää päähän.',1500);}
  function wrong(c,p,dir){const M=G.M(),m0=M;if(!c.alive||M.gig.bad)return;M.gig.bad=1;G.killSoldier(c,false,dir,null,true);G.blood(p,dir);snd.hit();setTimeout(()=>{if(G.M()===m0)fail('Väärä ihminen');},500);}
  function panic(){const M=G.M(),g=M.gig;for(const c of M.civs)if(c.alive){c.mode='flee';c.dst=null;c.spd2=rnd(3.2,4.2);}
    const t=g.m;if(t&&t.alive){t.mode='flee';t.dst=null;t.spd2=3.1;g.T=Math.min(g.T,M.time+8);setTimeout(()=>{if(G.M()===M&&M.state==='play'&&!g.bad&&t.alive)G.msg('Hän säikähti laukausta!',1600);},350);}}
  /* lipas tyhjä: annetaan hetki aikaa, jos viimeinen osuma tai räjähdys on vielä kesken */
  function empty(){const g=G.M().gig;if(g.dry==null)g.dry=G.M().time+1.6;}

  /* ---------- loppu ---------- */
  function end(win,why){const M=G.M();if(M.state!=='play')return;const g=M.gig,S=st();M.state='over';M.zt=1;
    ['btnFire','btnZoom','hint','zoomBar','btnReload','btnMG','btnRkt','btnTh','vfPad'].forEach(id=>$(id).classList.add('hidden'));
    S.h=[key(g)].concat(S.h||[]).slice(0,5);if(win){S.n=(S.n||0)+1;S.s=(S.s||0)+1;S.b=Math.max(S.b||0,S.s);M.score=g.pay;SAVE.pts+=g.pay;S.o=null;}
    else{g.lost=S.s||0;S.s=0;M.score=0;const o=offers(),k=S.k===1?1:0,x=o[1-k];o[k]=make(g.cr?['id']:['mag','head','time'],x);}
    offers();try{G.dailyProg(win);}catch(e){}G.saveSave();G.refreshShopBtn();
    setTimeout(()=>{if(G.M()!==M)return;$('hud').classList.add('hidden');G.show(win,{gig:g,name:TY[g.t].n,place:place(g).n,why});if(win)try{snd.buy&&snd.buy();}catch(e){}},win?(M.bc?250:600):(M.failAt?1900:1200));}

  const mb=$('bGigs');if(mb)mb.addEventListener('click',()=>{G.initAudio();snd.click();menu();});
  return {GI,prep,dress,hud,won,last,armor,held,wrong,panic,empty,end,row,menu,btn,go,offers,pay,title:()=>TY[G.M().gig.t].n,PL,CR,TY};
};
})();
