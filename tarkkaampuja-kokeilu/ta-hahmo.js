/* Oma hahmo: pelaaja valitsee yhden kymmenestä hahmosta ja pukee hänet kaupasta ostamillaan vaatteilla.
   Hahmo näkyy Omaisuus-näytön yläreunassa kalleimman ajoneuvon vieressä, voitetun tehtävän tulosruudussa, päävalikon kulmassa ja tallennuspaikoissa,
   ja asun hiha näkyy kiväärin vieressä koko tehtävän ajan.
   Ei vaikuta pelaamiseen eikä pakota valitsemaan mitään.
   Kuvat: kuvat/tarkkaampuja/hahmot/<hahmo>-<asu>.webp (410x928, kaikki samassa kehyksessä), <hahmo>-asut.webp (viisi pikkukuvaa rivissä a1-a5), <hahmo>-kasvot.webp.
   Uusi hahmo = nämä kuvat ja yksi rivi CH-listaan. Asu aukeaa, kun pelaaja omistaa FIT-rivin tuotteen (k); ensimmäinen on aina auki.
   Tallennus: SAVE.hc = hahmo, SAVE.ha = asu. */
(function(){'use strict';
const DIR='kuvat/tarkkaampuja/hahmot/',V='?v=1';
/* s: m = mies, f = nainen; järjestys on sama kuin rivikuvassa */
const CH=[{id:'h1',s:'m'},{id:'h4',s:'f'},{id:'h2',s:'m'},{id:'h5',s:'f'},{id:'h3',s:'m'},{id:'h6',s:'f'},{id:'h7',s:'m'},{id:'h8',s:'f'},{id:'h9',s:'m'},{id:'h10',s:'f'}];
/* h: hihan väri kiväärin vieressä tehtävän aikana (arkiasussa pelin oma maastohiha), g: kiilto */
const FIT=[{id:'a1',n:'Arki'},{id:'a2',n:'Ranta',k:'s_shades',h:0xc9bb9d},{id:'a3',n:'Työ',k:'s_suit',h:0x222b48},{id:'a4',n:'Ilta',k:{m:'s_cuffs',f:'l_dress'},h:0x17181c,g:26},{id:'a5',n:'Luksus',k:'s_coat',h:0xa87a45}];
/* pienet kulkupelit oikeassa koossa ihmisen vieressä (pituus metreinä); isommat näkyvät kauempana */
const LEN={bike:1.8,ebike:1.9,scooter:1.25};
const CSS=`
#propHero{position:relative;display:block;width:min(960px,96vw);height:min(250px,43vw,40vh);margin:2px 0 8px;border-radius:12px;overflow:hidden;border:1px solid rgba(255,255,255,.2);cursor:pointer;flex-shrink:0;touch-action:manipulation}
#propHero canvas{position:static;display:block;width:100%;height:100%;touch-action:manipulation}
#propHero span{position:absolute;right:8px;top:8px;padding:6px 13px;border-radius:999px;background:rgba(10,14,20,.78);color:#fff;font-size:14px;font-weight:700}
#propHero.pick span{top:auto;right:auto;left:50%;bottom:9px;transform:translateX(-50%);padding:8px 18px;background:linear-gradient(#ff9a34,#e86c00);white-space:nowrap}
#propHero:focus-visible{outline:3px solid #ff8a1e}
#heroOv{z-index:13;justify-content:flex-start;padding:22px 10px 12px;background:#070a10}
@media (orientation:portrait){body:has(#heroOv:not(.hidden)) #toast{top:auto;bottom:66px}}
#heroOv .hoW{display:flex;flex-direction:column;align-items:stretch;gap:8px;width:min(560px,100%);flex:1 1 auto;min-height:0}
#heroOv .hoS{position:relative;flex:1 1 0;min-height:210px;border-radius:14px;overflow:hidden;background:radial-gradient(ellipse 70% 60% at 50% 38%,#e6ecf1,#b3c0cb 62%,#8494a3)}
#heroOv .hoS::before{content:'';position:absolute;left:0;right:0;bottom:0;height:15%;background:linear-gradient(#a9b5bf,#7d8b98)}
#heroOv .hoS::after{content:'';position:absolute;left:50%;bottom:2.2%;width:46%;height:5%;transform:translateX(-50%);background:radial-gradient(ellipse at center,rgba(15,20,26,.5),rgba(15,20,26,0) 70%)}
#heroOv .hoP{position:absolute;z-index:1;left:50%;bottom:4%;height:92%;transform:translateX(-50%);opacity:0;transition:opacity .25s;pointer-events:none}
#heroOv .hoP.on{opacity:1}
#heroOv .hoC{position:absolute;z-index:2;left:10px;top:10px;bottom:10px;display:flex;flex-direction:column;align-items:flex-start;gap:8px;pointer-events:none}
#heroOv .hoC.r{left:auto;right:10px;align-items:flex-end}
#heroOv .hoC button{pointer-events:auto;flex:0 1 58px;min-height:0;min-width:0;width:auto;aspect-ratio:1;box-sizing:border-box;margin:0;padding:0;border-radius:50%;border:3px solid rgba(255,255,255,.85);background:#93a5b4 center/cover no-repeat;box-shadow:0 2px 6px rgba(0,0,0,.3)}
#heroOv .hoC button.on{border-color:#ff8a1e;box-shadow:0 0 0 3px rgba(255,138,30,.45)}
#heroOv .hoA{display:flex;gap:6px;overflow-x:auto;overscroll-behavior-x:contain;scrollbar-width:none;touch-action:pan-x}
#heroOv .hoA::-webkit-scrollbar{display:none}
#heroOv .hoA button{position:relative;display:flex;flex-direction:column;align-items:center;gap:4px;flex:0 0 calc((100% - 24px)/5);box-sizing:border-box;min-width:0;margin:0;padding:6px 2px 7px;border:2px solid transparent;border-radius:10px;background:rgba(255,255,255,.1);font-size:14px;font-weight:700;letter-spacing:0;text-transform:none}
#heroOv .hoA button.on{border-color:#ff8a1e;background:rgba(255,138,30,.2)}
#heroOv .hoA.many button{flex-basis:calc((100% - 30px)/5.4)}
#heroOv .hoA i{display:block;width:40px;height:91px;background-size:${FIT.length*100}% 100%;border-radius:6px;background-color:rgba(214,224,232,.9)}
#heroOv .hoA .lk i{filter:grayscale(.7) brightness(.62)}
#heroOv .hoA .lk::after{content:'🔒';position:absolute;left:50%;top:36px;transform:translateX(-50%);font-size:22px}
#heroOv .hoI{min-height:50px;display:flex;align-items:center;justify-content:center;gap:10px;font-size:15px;line-height:1.25}
#heroOv .hoI button{margin:0;padding:10px 16px;font-size:15px;flex:none}
#heroOv .hoI button:disabled{background:rgba(255,255,255,.16);color:rgba(255,255,255,.65)}
#heroOv .hoD{margin:0 auto}
@media (orientation:landscape) and (max-height:560px){#heroOv h1{display:none}#heroOv{padding-top:10px}#heroOv .hoW{display:grid;grid-template-columns:minmax(0,1fr) minmax(290px,1.1fr);grid-template-rows:1fr auto auto;gap:8px 12px;width:min(860px,100%)}#heroOv .hoS{grid-row:1/4;min-height:0}#heroOv .hoA{align-self:end}#heroOv .hoP{height:93%}}
@media (max-height:620px) and (orientation:portrait){#heroOv h1{font-size:26px}#heroOv .hoA i{width:31px;height:70px}#heroOv .hoA .lk::after{top:26px;font-size:19px}}
#heroBtn{position:fixed;left:10px;top:max(10px,env(safe-area-inset-top));z-index:5;width:46px;height:46px;min-width:0;margin:0;padding:0;box-sizing:border-box;border:2px solid rgba(255,255,255,.55);border-radius:50%;background:#5d7182 center/cover no-repeat;font-size:22px;line-height:1;box-shadow:0 2px 8px rgba(0,0,0,.45)}
#heroRes{position:absolute;left:0;right:min(340px,50vw);bottom:0;height:94%;background:50% 100%/contain no-repeat;filter:drop-shadow(0 6px 14px rgba(0,0,0,.55));pointer-events:none;animation:heroIn .5s ease-out}
body.kats #heroRes{display:none}
@media (orientation:portrait){#result .rp{flex-shrink:0}#heroRes{position:static;align-self:flex-end;flex:0 1 330px;min-height:0;width:min(62vw,320px);height:auto;background-size:auto 178%;background-position:50% 0}}
@keyframes heroIn{from{opacity:0;transform:translateX(26px)}to{opacity:1;transform:none}}
#slotList .ic i{display:block;width:34px;height:34px;margin:2px auto 0;border-radius:50%;background:#93a5b4 center/cover no-repeat}
@media (prefers-reduced-motion:reduce){#heroOv .hoP{transition:none}#heroRes{animation:none}}`;
window.TAHahmo=function(G){
  const {SAVE,OWN2,$,trF,fmt}=G,TAU=Math.PI*2;
  const css=document.createElement('style');css.textContent=CSS;document.head.appendChild(css);
  const pic=(c,a)=>DIR+c+'-'+a+'.webp'+V,item=k=>OWN2.find(o=>o.k===k);
  const who=id=>CH.find(c=>c.id===id)||null,need=(c,f)=>f.k?(typeof f.k==='string'?f.k:f.k[c.s]):null;
  const has=(c,f)=>{const k=need(c,f);return !k||!!SAVE.own[k];};
  /* valittu asu; jos vaate on myyty, hahmolla on taas arkiasu */
  const fit=c=>{const f=FIT.find(q=>q.id===SAVE.ha);return f&&has(c,f)?f:FIT[0];};

  /* ---------- esittelykuva Omaisuus-näytön yläreunassa ---------- */
  const hero=document.createElement('div');hero.id='propHero';hero.tabIndex=0;hero.setAttribute('role','button');
  const cv=document.createElement('canvas'),lab=document.createElement('span');hero.append(cv,lab);
  const pc=$('propCv');pc.parentNode.insertBefore(hero,pc);
  const IM={},img=s=>{let i=IM[s];if(!i){i=IM[s]=new Image();const f=ok=>()=>{i.ok=ok;i.bad=!ok;if(!$('prop').classList.contains('hidden'))draw();};i.onload=f(true);i.onerror=f(false);i.src=s;}return i;};
  /* kuvan näkyvä osa, jotta renkaat ja köli osuvat lattiaan kaikissa ajoneuvoissa */
  function bounds(i){if(i.bx)return i.bx;const w=220,h=Math.max(1,Math.round(w*i.naturalHeight/i.naturalWidth)),c=document.createElement('canvas');c.width=w;c.height=h;let b=[0,0,1,1,false];
    try{const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(i,0,0,w,h);const d=g.getImageData(0,0,w,h).data;let x0=w,y0=h,x1=-1,y1=-1,n=0;
      for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>110){n++;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}
      if(x1>=0)b=[x0/w,y0/h,(x1+1)/w,(y1+1)/h,n<w*h*0.97];}catch(e){}
    return i.bx=b;}
  function draw(){const W0=hero.clientWidth,H0=hero.clientHeight;if(!W0||!H0)return;const dpr=Math.min(2.5,window.devicePixelRatio||1);
    cv.width=Math.round(W0*dpr);cv.height=Math.round(H0*dpr);const g=cv.getContext('2d'),H=400,W=H*W0/H0,s=cv.height/H;g.setTransform(s,0,0,s,0,0);g.imageSmoothingQuality='high';
    const c=who(SAVE.hc),v=c&&OWN2.filter(o=>o.cat==='Kulkuneuvot'&&o.img&&SAVE.own[o.k]).sort((a,b)=>b.c-a.c)[0],vi=v?img(v.img):null,vb=vi&&vi.ok?bounds(vi):null,photo=vb&&!vb[4];
    const fy=H*0.7;let r=g.createRadialGradient(W/2,H*0.34,20,W/2,H*0.34,Math.max(W*0.62,H));r.addColorStop(0,'#eef2f5');r.addColorStop(.55,'#c3ced7');r.addColorStop(1,'#8796a5');g.fillStyle=r;g.fillRect(0,0,W,fy);
    r=g.createLinearGradient(0,fy,0,H);r.addColorStop(0,'#c4ced6');r.addColorStop(.12,'#b4bfc9');r.addColorStop(1,'#8290a0');g.fillStyle=r;g.fillRect(0,fy,W,H-fy);
    const shade=(x,y,rx,ry,a)=>{g.save();g.translate(x,y);g.scale(rx,ry);const q=g.createRadialGradient(0,0,0,0,0,1);q.addColorStop(0,'rgba(18,24,32,'+a+')');q.addColorStop(.6,'rgba(18,24,32,'+a*0.45+')');q.addColorStop(1,'rgba(18,24,32,0)');g.fillStyle=q;g.beginPath();g.arc(0,0,1,0,TAU);g.fill();g.restore();};
    const man=(id,a,x,k=1,y=0)=>{const i=img(pic(id,a)),h=H*0.92*k,w=h*410/928;shade(x,H*(0.955-y),w*0.62,13*k,.5);if(i.ok)g.drawImage(i,x-w/2,H*(0.965-y)-h,w,h);};
    hero.classList.toggle('pick',!c);
    if(!c&&CH.every(q=>img(pic(q.id,'a1')).bad)){hero.style.display='none';return;}/* ei verkkoa eikä kuvia: ei näytetä tyhjää laatikkoa */
    /* ryhmäkuva: jos hahmoja on paljon, joka toinen seisoo takarivissä */
    if(!c){const N=CH.length,st=Math.min(190,(W-50)/N),two=st<125;CH.forEach((q,n)=>{q.x=(W/2+(n-(N-1)/2)*st)/W;});
      for(const r of two?[1,0]:[0])CH.forEach((q,n)=>{if(!two||n%2===r)man(q.id,'a1',q.x*W,r?.9:1,r?.045:0);});lab.textContent='Valitse hahmosi';hero.setAttribute('aria-label','Valitse hahmosi');return;}
    lab.textContent='Vaihda asu';hero.setAttribute('aria-label','Vaihda asu');
    if(photo){/* valokuva taustoineen täyttää koko kuvan */const k=Math.max(W/vi.naturalWidth,H/vi.naturalHeight),w=vi.naturalWidth*k,h=vi.naturalHeight*k;g.drawImage(vi,(W-w)/2,(H-h)*0.6,w,h);man(c.id,fit(c).id,Math.max(110,W/2-300));return;}
    if(!v){man(c.id,fit(c).id,W/2);return;}
    let x=Math.max(100,W/2-300);
    if(vb){const bw=(vb[2]-vb[0])*vi.naturalWidth,bh=(vb[3]-vb[1])*vi.naturalHeight,k=Math.min(Math.min(W-250,620)/bw,H*0.66/bh,(LEN[v.k]||99)*190/bw),w=bw*k,h=bh*k,by=H*0.865,x0=(W-w-215)/2,cx=x0+215+w/2;x=x0+100;
      shade(cx,by-3,w*0.54,17,.55);g.drawImage(vi,vb[0]*vi.naturalWidth,vb[1]*vi.naturalHeight,bw,bh,cx-w/2,by-h,w,h);}
    man(c.id,fit(c).id,x);}

  /* ---------- pukuhuone ---------- */
  const ov=document.createElement('div');ov.id='heroOv';ov.className='ov hidden cf';
  ov.innerHTML='<h1>Oma hahmo</h1><div class="hoW"><div class="hoS"><img class="hoP" alt=""><img class="hoP" alt=""><div class="hoC"></div><div class="hoC r"></div></div><div class="hoA"></div><div class="hoI"></div><button class="hoD" type="button">Valmis</button></div>';
  const host=$('prop');host.parentNode.insertBefore(ov,host.nextSibling);
  const q=s=>ov.querySelector(s),two=ov.querySelectorAll('.hoP');let cur=0,shown='',look=null;/* look = sovitettava asu, jota ei vielä omisteta */
  function show(src){if(src===shown)return;shown=src;const n=two[1-cur],o=two[cur];n.onload=()=>{if(shown!==src)return;n.classList.add('on');o.classList.remove('on');cur=1-cur;};n.onerror=()=>{shown='';};n.src=src;}
  function paint(){const c=who(SAVE.hc)||CH[0],f=look||fit(c),own=has(c,f);show(pic(c.id,f.id));
    ov.querySelectorAll('.hoC').forEach((d,i)=>{d.innerHTML=CH.filter(x=>x.s===(i?'f':'m')).map((x,n)=>'<button type="button" data-c="'+x.id+'" aria-label="'+(i?'Nainen ':'Mies ')+(n+1)+'" class="'+(x===c?'on':'')+'" style="background-image:url('+DIR+x.id+'-kasvot.webp'+V+')"></button>').join('');});
    const A=q('.hoA'),sl=A.scrollLeft;A.classList.toggle('many',FIT.length>5);A.innerHTML=FIT.map((x,i)=>'<button type="button" data-a="'+x.id+'" class="'+(x===f?'on ':'')+(has(c,x)?'':'lk')+'"><i style="background-image:url('+DIR+c.id+'-asut.webp'+V+');background-position:'+i*100/(FIT.length-1)+'% 0"></i>'+x.n+'</button>').join('');A.scrollLeft=sl;
    const I=q('.hoI');I.textContent='';if(own)return;const o=item(need(c,f));if(!o)return;
    const t=document.createElement('span'),b=document.createElement('button');t.textContent=trF('Asu avautuu, kun ostat: {}',o.n);b.type='button';b.textContent='Osta '+fmt(o.c);b.disabled=SAVE.pts<o.c;
    b.onclick=e=>{e.stopPropagation();if(SAVE.own[o.k]||SAVE.pts<o.c)return;quiet=true;try{G.buyOwn(OWN2.indexOf(o));}finally{quiet=false;}if(SAVE.own[o.k]){SAVE.ha=f.id;look=null;G.saveSave();}paint();};I.append(t,b);}
  let quiet=false;
  /* ensimmäisellä kerralla valitaan se hahmo, jota rivikuvassa napautettiin */
  function open(e){G.initAudio();G.snd.click();look=null;if(!who(SAVE.hc)){let c=CH[0];if(e&&e.clientX){const r=hero.getBoundingClientRect(),x=(e.clientX-r.left)/r.width;c=CH.reduce((a,b)=>Math.abs(b.x-x)<Math.abs(a.x-x)?b:a);}SAVE.hc=c.id;SAVE.ha='a1';G.saveSave();}ov.classList.remove('hidden');ov.scrollTop=0;paint();const A=q('.hoA'),b=A.querySelector('.on');A.scrollLeft=b.offsetLeft-A.offsetLeft-(A.clientWidth-b.offsetWidth)/2;}
  function close(){ov.classList.add('hidden');corner();sleeve();if(!$('prop').classList.contains('hidden'))G.renderProp();}
  hero.addEventListener('click',open);hero.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open();}});
  q('.hoS').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;G.snd.click();SAVE.hc=b.dataset.c;if(look&&has(who(SAVE.hc),look)){SAVE.ha=look.id;look=null;}G.saveSave();paint();});
  q('.hoA').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;G.snd.click();const c=who(SAVE.hc),f=FIT.find(x=>x.id===b.dataset.a);if(has(c,f)){SAVE.ha=f.id;look=null;G.saveSave();}else look=f;paint();});
  q('.hoD').addEventListener('click',()=>{G.snd.click();close();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!ov.classList.contains('hidden')){e.preventDefault();e.stopPropagation();close();}},true);
  /* piirretään myös silloin, kun näyttö avataan tai puhelin käännetään */
  if(window.ResizeObserver)new ResizeObserver(()=>draw()).observe(hero);else addEventListener('resize',draw);
  /* kaupasta ostettu vaate puetaan heti päälle ja siitä kerrotaan */
  function bought(k){if(quiet)return;const c=who(SAVE.hc);if(!c)return;const f=FIT.find(x=>need(c,x)===k);if(!f)return;SAVE.ha=f.id;G.saveSave();draw();sleeve();setTimeout(()=>G.toast('👔 '+trF('Uusi asu: {}',f.n),2000),1900);}
  /* ---------- hahmo muualla pelissä ---------- */
  const face=s=>{const c=who(s&&s.hc);return c?DIR+c.id+'-kasvot.webp'+V:'';};
  /* päävalikon kulma: kasvokuva, josta pääsee pukuhuoneeseen */
  const btn=document.createElement('button');btn.id='heroBtn';btn.type='button';btn.setAttribute('aria-label','Oma hahmo');$('menu').appendChild(btn);btn.addEventListener('click',()=>open());
  function corner(){const f=face(SAVE);btn.style.backgroundImage=f?'url('+f+')':'';btn.textContent=f?'':'👤';}
  corner();new MutationObserver(()=>{if(!$('menu').classList.contains('hidden'))corner();}).observe($('menu'),{attributes:true,attributeFilter:['class']});
  /* tulosruutu: hahmo tulee paikalle, kun pelaaja voitti tehtävän itse */
  const res=document.createElement('div');res.id='heroRes';res.className='hidden';$('result').prepend(res);
  function result(on){const c=on&&who(SAVE.hc);res.classList.toggle('hidden',!c);if(c)res.style.backgroundImage='url('+pic(c.id,fit(c).id)+')';}
  /* tallennuspaikka: tallennetun hahmon kasvot numeron alle */
  const slot=s=>{const f=face(s);return f?'<i style="background-image:url('+f+')"></i>':'';};
  /* asun hiha kiväärin ja pistoolin vieressä */
  let cm=null,weave=null;
  function sleeve(){const M_=G.arm();if(!M_||!M_.cloth)return;const m=M_.cloth;if(!cm)cm={c:m.color.getHex(),map:m.map,s:m.shininess};const c=who(SAVE.hc),f=c?fit(c):FIT[0],o=f.h!=null;
    if(o&&!weave&&M_.glove.map){weave=M_.glove.map.clone();weave.repeat.set(7,7);weave.needsUpdate=true;}
    const map=o?weave:cm.map;if(!!map!==!!m.map)m.needsUpdate=true;m.map=map;m.color.setHex(o?f.h:cm.c);m.shininess=o?(f.g||6):cm.s;}
  return {draw,open,bought,result,slot,corner,sleeve};
};
})();
