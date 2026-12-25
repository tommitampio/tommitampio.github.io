/* Alusten mallit: rahtilaivat, pikaveneet, kalaveneet, kumiveneet, tykkivene, lautta ja purjeveneet.
   Kaikki osat yhdistetään muutamaan verkkoon, joissa väri on kärkipisteissä: tarkempi malli, vähemmän piirtokutsuja.
   Keula +x, vesiraja y=0 (pienissä veneissä sama kuin vanhoissa malleissa). Osumapinnat ovat pelin puolella, nämä ovat vain näkyviä pintoja. */
(function(root){
'use strict';
const TAU=Math.PI*2,cl=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,k)=>a+(b-a)*k,sm=(a,b,x)=>{const t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t);};
const cache=new Map(),mats=new Map();
function rng(s){return ()=>{s=(s*16807)%2147483647;return (s-1)/2147483646;};}
function M(T,k){if(mats.has(k))return mats.get(k);const o={vertexColors:true,side:T.DoubleSide};let m;
  if(k==='matt')m=new T.MeshLambertMaterial(o);
  else if(k==='glass')m=new T.MeshPhongMaterial(Object.assign(o,{shininess:160,specular:0xbcd4e0}));
  else if(k==='metal')m=new T.MeshPhongMaterial(Object.assign(o,{shininess:120,specular:0x99a4aa}));
  else m=new T.MeshPhongMaterial(Object.assign(o,{shininess:55,specular:0x4a5358}));
  mats.set(k,m);return m;}
/* kokoaja: jokainen osa lisätään kerrokseen (paint, matt, metal, glass) ja kerros yhdistetään yhdeksi verkoksi */
function Kit(T){
  const lay={},c=new T.Color(),E=new T.Euler(),M4=new T.Matrix4(),N3=new T.Matrix3(),Q=new T.Quaternion(),P=new T.Vector3(),S=new T.Vector3(),V=new T.Vector3(),K={};
  const unit=Kit.unit||(Kit.unit=new T.BoxGeometry(1,1,1).toNonIndexed());let cur='paint';
  K.on=k=>{cur=k;return K;};
  K.geo=(geo,hex,x,y,z,o)=>{o=o||{};const g=geo.index?geo.toNonIndexed():geo;if(!g.attributes.normal)g.computeVertexNormals();const L=lay[cur]||(lay[cur]={v:[],n:[],c:[]}),p=g.attributes.position,n=g.attributes.normal,s=o.s||[1,1,1];
    M4.compose(P.set(x||0,y||0,z||0),Q.setFromEuler(E.set(o.rx||0,o.ry||0,o.rz||0)),S.set(s[0],s[1],s[2]));N3.getNormalMatrix(M4);const fn=typeof hex==='function';if(!fn)c.set(hex);
    for(let i=0;i<p.count;i++){if(fn&&i%3===0)c.set(hex(i/3|0));V.set(p.getX(i),p.getY(i),p.getZ(i)).applyMatrix4(M4);L.v.push(V.x,V.y,V.z);V.set(n.getX(i),n.getY(i),n.getZ(i)).applyMatrix3(N3).normalize();L.n.push(V.x,V.y,V.z);L.c.push(c.r,c.g,c.b);}return K;};
  K.box=(hex,x,y,z,w,h,d,o)=>K.geo(unit,hex,x,y,z,Object.assign({},o,{s:[w,h,d]}));
  K.cyl=(hex,x,y,z,a,b,h,n,o)=>K.geo(new T.CylinderGeometry(a,b,h,n||12),hex,x,y,z,o);
  K.ball=(hex,x,y,z,r,o)=>K.geo(new T.SphereGeometry(r,14,10),hex,x,y,z,o);
  K.ring=(hex,x,y,z,r,t,o)=>K.geo(new T.TorusGeometry(r,t,7,18),hex,x,y,z,o);
  K.tube=(hex,pts,r,n,k)=>K.geo(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(p[0],p[1],p[2]))),n||Math.max(6,pts.length*3),r,k||6,false),hex,0,0,0);
  /* suora tanko kahden pisteen välissä */
  K.rod=(hex,a,b,w)=>{const d=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),l=d.length();const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(1,0,0),d.divideScalar(l||1)),e=new T.Euler().setFromQuaternion(q);return K.geo(unit,hex,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,{rx:e.x,ry:e.y,rz:e.z,s:[l,w,w]});};
  /* pinta pisteriveistä; väri voi olla funktio (rivi, sarake) */
  K.surf=(rows,hex)=>{const n=rows[0].length,v=[],ix=[],at=[];for(const r of rows)for(const p of r)v.push(p[0],p[1],p[2]);for(let i=0;i<rows.length-1;i++)for(let j=0;j<n-1;j++){const a=i*n+j;ix.push(a,a+1,a+n,a+1,a+n+1,a+n);at.push([i,j],[i,j]);}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();return K.geo(g,typeof hex==='function'?t=>hex(at[t][0],at[t][1]):hex,0,0,0);};
  /* pyöristetty kappale: poikkileikkaukset [keskipiste, puolikoot, säde] akselia pitkin */
  K.loft=(hex,secs,ax,cap)=>{const rows=secs.map(q=>{const [p,a,b,r]=q,o=[];for(const [sx,sy,t0] of [[1,1,0],[-1,1,1],[-1,-1,2],[1,-1,3]])for(let k=0;k<=3;k++){const t=(t0+k/3)*Math.PI/2,u=sx*(a-r)+Math.cos(t)*r,w=sy*(b-r)+Math.sin(t)*r;o.push(ax==='y'?[p[0]+u,p[1],p[2]+w]:ax==='z'?[p[0]+u,p[1]+w,p[2]]:[p[0],p[1]+u,p[2]+w]);}o.push(o[0].slice());return o;});
    if(cap!==false)for(const i of [0,rows.length-1]){const p=secs[i][0],r=[rows[i],rows[i].map(()=>p.slice())];K.surf(r,hex);}return K.surf(rows,hex);};
  /* kaide: pisteet kannella, pylväät ja vaakaputket */
  K.rail=(hex,pts,h,n,w)=>{w=w||0.05;for(let i=0;i<pts.length;i++){const p=pts[i];K.box(hex,p[0],p[1]+h/2,p[2],w,h,w);if(i<pts.length-1)for(let k=1;k<=n;k++){const y=h*k/n;K.rod(hex,[p[0],p[1]+y,p[2]],[pts[i+1][0],pts[i+1][1]+y,pts[i+1][2]],w*0.8);}}return K;};
  K.parts=()=>Object.keys(lay).map(k=>{const L=lay[k],g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(L.v,3));g.setAttribute('normal',new T.Float32BufferAttribute(L.n,3));g.setAttribute('color',new T.Float32BufferAttribute(L.c,3));g.computeBoundingSphere();return [k,g];});
  return K;}
/* sama malli rakennetaan vain kerran: geometria jaetaan kaikkien samanlaisten alusten kesken */
function put(T,g,key,build,shadow){let P=cache.get(key);if(!P){const K=Kit(T);build(K);P=K.parts();cache.set(key,P);}const out=new T.Group();for(const [k,geo] of P){const m=new T.Mesh(geo,M(T,k));m.castShadow=shadow!==false&&k==='paint';m.receiveShadow=true;out.add(m);}g.add(out);return out;}

/* ---------- pienveneen runko ---------- */
function form(o){const x0=o.x0==null?-3.4:o.x0,L=o.L||7,B=o.B||1.15,q=L/7,sA=o.sA,sB=o.sB,dk=o.dk==null?0.72:o.dk,F={x0,L,B,q};
  F.u=t=>Math.max(0,(t-0.45)/0.55);F.w=t=>B*Math.pow(Math.max(0,1-Math.pow(F.u(t),o.full||2.2)),0.62)*(1-0.09*Math.pow(Math.max(0,(0.22-t)/0.22),2));
  F.sy=t=>sA+sB*Math.pow(Math.max(0,(t-0.28)/0.72),1.9)+(o.sS||0)*Math.pow(Math.max(0,(0.35-t)/0.35),1.7);
  F.cy=t=>q*(-0.04+0.52*Math.pow(F.u(t),2.4));F.cw=t=>F.w(t)*(0.90-0.40*F.u(t)*F.u(t));F.ky=t=>q*(-0.44+0.98*Math.pow(F.u(t),3));
  F.rk=(t,v)=>F.u(t)*F.u(t)*q*mix(-0.12,0.34,v);
  /* kyljen piste: v 0 = palle, 1 = parras */
  F.side=(t,v,s,out)=>{const u=F.u(t);return [x0+L*t+F.rk(t,v),mix(F.cy(t),F.sy(t),v),s*(mix(F.cw(t),F.w(t),Math.pow(v,1+0.9*u))+(out||0))];};
  F.dy=t=>dk+(o.dB==null?0.2:o.dB)*Math.pow(F.u(t),1.5);
  /* rungon kohta tietyllä korkeudella: sisälaita ja kansi eivät saa puhkaista levenevää keulaa */
  F.at=(t,y,s,in_)=>{const v=cl((y-F.cy(t))/(F.sy(t)-F.cy(t)),0,1),p=F.side(t,v,s);return [p[0],y,s*Math.max(0,Math.abs(p[2])-in_)];};return F;}
function hull(K,F,o){const N=o.N||30,VS=[0,0.1,0.22,0.36,0.5,0.62,0.72,0.8,0.9,1];K.on('paint');
  for(const s of [-1,1]){const rows=[],bot=[];for(let i=0;i<=N;i++){const t=i/N;rows.push(VS.map(v=>F.side(t,v,s)));const c=F.side(t,0,s);bot.push([[F.x0+F.L*t+F.rk(t,0)*1.4,F.ky(t),0],[mix(F.x0+F.L*t,c[0],0.6),mix(F.ky(t),c[1],0.62),c[2]*0.55],c]);}
    K.surf(rows,(i,j)=>j<1?o.boot:(o.stripe!=null&&j===6)?o.stripe:(o.stripe2!=null&&j===7)?o.stripe2:j>=8&&o.top!=null?o.top:o.paint);K.surf(bot,o.bottom);
    /* palleripa ja törmäyslista */
    const ch=[],ru=[];for(let i=0;i<=N;i+=1){const t=i/N*0.985;ch.push(F.side(t,0,s,0.03));ru.push(F.side(t,0.93,s,0.02));}
    K.on('matt');K.tube(o.rub==null?0x1c2226:o.rub,ru,0.036*F.q,N,5);K.on('paint');K.tube(o.boot,ch,0.022*F.q,N,4);}
  /* peräpeili */
  const tr=VS.map(v=>[F.side(0,v,-1),F.side(0,v,1)]);K.surf([[[F.x0,F.ky(0),0],[F.x0,F.ky(0),0]]].concat(tr),(i)=>i<2?o.boot:i>=9&&o.top!=null?o.top:o.paint);}
/* partaan reunalista, sisälaita ja lankkukansi */
function inside(K,F,o,t0,t1){const N=26,cap=o.cap||0.13*F.q;K.on('paint');for(const s of [-1,1]){const a=[],b=[];for(let i=0;i<=N;i++){const t=mix(t0,t1,i/N),p=F.side(t,1,s),z=Math.max(0,Math.abs(p[2])-cap);a.push([p,[p[0],p[1]+0.025,s*Math.max(0,Math.abs(p[2])-cap*0.4)],[p[0],p[1]+0.01,s*z]]);const e=F.at(t,F.dy(t),s,cap);b.push([[p[0],p[1]+0.01,s*z],[mix(p[0],e[0],0.6),mix(p[1],e[1],0.5),s*Math.min(z,Math.abs(F.at(t,mix(p[1],e[1],0.5),s,cap*0.8)[2]))],e]);}K.surf(a,o.trim);K.surf(b,o.inner);}
  deck(K,F,o,t0,t1,t=>F.dy(t),cap-0.01);}
function deck(K,F,o,t0,t1,fy,inset,lay){const N=22,W=10;K.on(lay||'matt');const rows=[];for(let i=0;i<=N;i++){const t=mix(t0,t1,i/N),p=F.at(t,fy(t),1,inset),z=p[2],r=[];for(let j=0;j<=W;j++)r.push([p[0],fy(t),mix(-z,z,j/W)]);rows.push(r);}const D=o.deck;K.surf(rows,(i,j)=>Array.isArray(D)?D[(j*7+((i+j*5)>>4)*3)%D.length]:D);}
function outboard(K,x,y,z,c,band){K.on('paint');K.loft(c,[[[x+0.02,y-0.36,z],0.17,0.12,0.06],[[x-0.02,y-0.24,z],0.29,0.19,0.09],[[x-0.04,y+0.06,z],0.33,0.215,0.10],[[x-0.02,y+0.28,z],0.30,0.20,0.10],[[x+0.02,y+0.40,z],0.20,0.13,0.08]],'y');
  K.loft(band,[[[x-0.04,y+0.02,z],0.335,0.22,0.10],[[x-0.04,y+0.10,z],0.335,0.22,0.10]],'y',false);K.on('matt');K.loft(0x3a4147,[[[x+0.04,y-0.34,z],0.10,0.07,0.03],[[x-0.02,y-0.95,z],0.08,0.05,0.03]],'y');K.box(0x2c3338,x+0.30,y-0.22,z,0.22,0.30,0.22);}
const TEAK=[0xa87c4e,0x9d7347,0xb18756,0x946b41,0xa47848],GREY=[0x8d9598,0x868e91,0x949c9f],WOOD=[0x8b6a45,0x7f5f3c,0x97744c,0x74563a,0x866542];

/* ---------- veneet ---------- */
const BOAT={
 /* urheiluvene: katettu etukansi, kaareva tuulilasi, tutkakaari */
 sport(K,o){const F=form({sA:0.94,sB:0.36}),p=o.paint||0xeef0ec,n=o.stripe||0x1d3a5c;hull(K,F,{paint:p,boot:0x20303c,bottom:0x7c2a22,stripe:n,stripe2:o.stripe2||0xc9a24a,rub:0x222a30});
  const tb=0.60;inside(K,F,{trim:p,inner:0xdfe2de,deck:TEAK},0,tb);K.on('paint');
  /* etukansi kupera, luukku ja ankkurikaukalo */
  {const rows=[];for(let i=0;i<=16;i++){const t=mix(tb,1,i/16),q=F.side(t,1,1),r=[];for(let j=0;j<=10;j++){const k=j/5-1;r.push([q[0],q[1]+0.02+0.10*(1-k*k)*(1-F.u(t)*0.7),k*q[2]]);}rows.push(r);}K.surf(rows,(i,j)=>i>1&&i<13&&(j>1&&j<8)?0xe3e5df:p);const x=F.side(tb,1,1);K.surf([[[x[0],F.dy(tb),-x[2]+0.1],[x[0],F.dy(tb),x[2]-0.1]],[[x[0],x[1]+0.1,-x[2]],[x[0],x[1]+0.1,x[2]]]],0xd5d9d6);}
  K.loft(0xf6f7f4,[[[1.75,1.16,0],0.30,0.28,0.08],[[1.75,1.20,0],0.27,0.25,0.08]],'y');K.on('glass').box(0x23323c,1.75,1.206,0,0.42,0.012,0.38);
  /* kojelauta, ratti, mittarit */
  K.on('paint').loft(0xe9ebe7,[[[0.42,0.74,0],0.24,0.86,0.06],[[0.46,1.18,0],0.22,0.84,0.08],[[0.54,1.30,0],0.14,0.80,0.06]],'y');K.on('matt').box(0x1b2329,0.33,1.22,-0.36,0.20,0.04,0.56,{rz:0.45});K.ring(0x14191d,0.12,1.18,-0.36,0.17,0.02,{ry:Math.PI/2,rx:0});
  /* tuulilasi kolmessa kaaressa */
  {const b=[],t=[];for(let i=0;i<=14;i++){const a=i/7-1,x=0.92-0.62*Math.pow(Math.abs(a),2.6),y=1.30-0.02*Math.abs(a);b.push([x,y,a*0.93]);t.push([x-0.30,y+0.46-0.10*Math.pow(Math.abs(a),3),a*0.82]);}K.on('glass').surf([b,t],0x2c4656);K.on('metal').tube(0xcfd6da,t,0.022,20);K.tube(0xcfd6da,b,0.018,20);for(const i of [4,10])K.rod(0xcfd6da,b[i],t[i],0.03);}
  /* istuimet ja takapenkki */
  for(const z of [-0.46,0.46]){K.on('matt').loft(n,[[[-0.60,0.74,z],0.24,0.22,0.06],[[-0.60,0.93,z],0.27,0.25,0.08],[[-0.60,0.99,z],0.24,0.22,0.08]],'y');K.loft(0xf0efe8,[[[-0.88,0.98,z],0.07,0.24,0.05],[[-0.96,1.32,z],0.07,0.22,0.06],[[-0.98,1.38,z],0.04,0.18,0.03]],'y');}
  K.loft(0xf0efe8,[[[-2.25,0.74,0],0.36,0.84,0.06],[[-2.25,1.0,0],0.38,0.86,0.09],[[-2.25,1.04,0],0.33,0.82,0.09]],'y');K.loft(n,[[[-2.62,0.98,0],0.08,0.86,0.06],[[-2.70,1.34,0],0.08,0.84,0.07],[[-2.71,1.40,0],0.04,0.80,0.03]],'y');for(const z of [-0.28,0.28])K.box(0x9fa7a6,-2.25,1.06,z,0.62,0.02,0.015);
  /* kaari, tutka, valot */
  K.on('metal').tube(0xdfe4e6,[[-1.34,0.98,-1.02],[-1.42,1.7,-0.96],[-1.46,1.98,-0.6],[-1.47,2.05,0],[-1.46,1.98,0.6],[-1.42,1.7,0.96],[-1.34,0.98,1.02]],0.05,30,8);K.on('paint').loft(0xf4f5f2,[[[-1.47,2.10,0],0.22,0.22,0.21],[[-1.47,2.18,0],0.24,0.24,0.23],[[-1.47,2.25,0],0.15,0.15,0.14]],'y');K.on('metal').cyl(0xe8ecee,-1.5,2.5,0.5,0.008,0.012,0.9,5);K.box(0xffe9b0,-1.36,2.03,0.42,0.08,0.06,0.12);K.box(0xffe9b0,-1.36,2.03,-0.42,0.08,0.06,0.12);
  /* keulakaide */
  for(const s of [-1,1]){const r=[];for(let i=0;i<=8;i++){const t=mix(0.62,0.99,i/8),q=F.side(t,1,s);const y=q[1]+0.42*sm(0,0.2,i/8);r.push([q[0]-0.04,y,q[2]*0.92]);if(i%2===0&&i)K.rod(0xd6dcdf,[q[0]-0.04,q[1],q[2]*0.92],[q[0]-0.04,y,q[2]*0.92],0.026);}K.tube(0xd6dcdf,r,0.022,22);K.box(0xc6cdd1,-3.0,1.0,s*1.0,0.16,0.05,0.05);K.box(0xc6cdd1,1.5,F.side(0.7,1,1)[1]+0.05,s*0.82,0.16,0.05,0.05);}
  K.box(0xffb648,2.95,1.36,0,0.06,0.05,0.06);outboard(K,-3.72,1.02,-0.40,0x1a2025,n);outboard(K,-3.72,1.02,0.40,0x1a2025,n);},
 /* avovene salakuljettajille ja kapinallisille: korkea keula, keskiohjaamo, polttoainekannut */
 panga(K,o){const F=form({sA:0.98,sB:0.52}),p=o.paint||0xaab4b8;hull(K,F,{paint:p,boot:0x2a3238,bottom:0x3a2a26,stripe:o.stripe||0x39434a,top:o.top==null?null:o.top,rub:0x181d21});
  inside(K,F,{trim:o.trim||0x59636a,inner:o.inner||0x7d878b,deck:GREY},0,0.965);
  /* kaaret ja tuhdot */
  K.on('paint');for(const t of [0.12,0.30,0.70,0.84]){const q=F.side(t,1,1),z=q[2]-0.14,y=F.dy(t);K.box(o.trim||0x59636a,q[0],y+0.10,0,0.10,0.18,z*2);}K.box(o.inner||0x7d878b,-3.05,0.95,0,0.5,0.46,1.7);
  K.loft(o.con||0x4c565c,[[[0.38,0.74,0],0.24,0.36,0.06],[[0.40,1.22,0],0.24,0.36,0.08],[[0.46,1.44,0],0.16,0.33,0.06]],'y');K.on('glass').surf([[[0.60,1.40,-0.33],[0.68,1.42,0],[0.60,1.40,0.33]],[[0.44,1.74,-0.28],[0.50,1.78,0],[0.44,1.74,0.28]]],0x31464f);K.on('matt').ring(0x14191d,0.10,1.28,0,0.17,0.02,{ry:Math.PI/2});K.box(0x20272c,0.24,1.36,0,0.18,0.03,0.46,{rz:0.5});
  /* köysikieppi, kannut, ankkuri ja tuet */
  for(const [r,y] of [[0.24,0.96],[0.20,1.02],[0.15,1.07]])K.ring(0xc7b184,2.72,y,-0.12,r,0.035,{rx:Math.PI/2});for(const [x,z] of [[-0.95,0.72],[-0.95,0.44]])K.loft(0xb5382a,[[[x,0.74,z],0.15,0.10,0.04],[[x,1.06,z],0.15,0.10,0.04],[[x,1.11,z],0.08,0.06,0.03]],'y');
  K.on('metal');K.rod(0x8b9498,[2.55,1.02,0.18],[2.10,0.86,0.30],0.05);K.box(0x8b9498,2.08,0.86,0.30,0.07,0.07,0.36);for(const s of [-1,1])for(const t of [0.05,0.52,0.9]){const q=F.side(t,1,s);K.box(0xaab3b7,q[0],q[1]+0.05,q[2]*0.93,0.2,0.05,0.05);}
  outboard(K,-3.72,1.05,-0.40,0x15191d,0x9c2f24);outboard(K,-3.72,1.05,0.40,0x15191d,0x9c2f24);},
 /* kumivene: ilmatäytteiset laidat, teline, penkit */
 rib(K,o){const F=form({sA:0.62,sB:0.32,B:0.98}),G=form({sA:0.80,sB:0.40,B:1.16}),p=o.paint||0x3d464c;hull(K,F,{paint:0x59636a,boot:0x2c3439,bottom:0x23292d,N:24});K.on('paint');
  for(const s of [-1,1]){const pts=[];for(let i=0;i<=24;i++){const t=mix(-0.03,1.0,i/24),q=G.side(cl(t,0,1),0.92,s);pts.push([q[0]+(t<0?G.L*t:0)-0.05,q[1]-0.02,t>0.985?s*0.02:q[2]*0.94]);}K.tube(p,pts,0.285,40,12);K.ball(0x2b3237,pts[0][0]-0.02,pts[0][1],pts[0][2],0.275,{s:[1.5,1,1]});
   for(const k of [4,9,14,19]){const a=pts[k],b=pts[k+1];K.tube(0x20262a,[a,[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2],b].map(q=>[mix(a[0],q[0],0.5),q[1],q[2]]),0.297,4,12);}
   K.on('matt').tube(0xb8a67c,pts.slice(3,21).map((q,i)=>[q[0],q[1]+0.24+(i%2?0.03:0),q[2]+s*0.13]),0.016,34,4);K.on('paint');K.tube(o.stripe||0xa83226,pts.slice(6,12).map(q=>[q[0],q[1],q[2]+s*0.012]),0.288,12,12);}
  deck(K,F,{deck:GREY},0,0.95,t=>0.735+0.12*Math.pow(F.u(t),1.6),0.02);
  K.loft(0x2a3136,[[[0.34,0.74,-0.05],0.24,0.38,0.06],[[0.36,1.20,-0.05],0.24,0.38,0.08],[[0.44,1.42,-0.05],0.15,0.34,0.06]],'y');K.on('glass').surf([[[0.58,1.38,-0.38],[0.66,1.40,-0.05],[0.58,1.38,0.28]],[[0.42,1.76,-0.33],[0.48,1.80,-0.05],[0.42,1.76,0.23]]],0x33505c);K.on('matt').ring(0x101417,0.06,1.24,-0.2,0.17,0.02,{ry:Math.PI/2});
  for(const x of [-1.25,-2.75])K.loft(0x1c2226,[[[x,0.74,0],0.24,0.26,0.05],[[x,1.02,0],0.27,0.24,0.10],[[x,1.08,0],0.20,0.18,0.09]],'y');
  K.on('metal').tube(0x9aa3a8,[[-3.0,0.9,-0.86],[-3.12,1.7,-0.80],[-3.15,1.95,-0.5],[-3.16,1.99,0],[-3.15,1.95,0.5],[-3.12,1.7,0.80],[-3.0,0.9,0.86]],0.042,28,8);K.cyl(0xdfe4e6,-3.16,2.4,0.3,0.008,0.012,0.8,5);K.ball(0xf1f3f1,-3.16,2.1,-0.1,0.13,{s:[1,0.7,1]});
  outboard(K,-3.66,1.0,-0.36,0x15191d,0x7d868b);outboard(K,-3.66,1.0,0.36,0x15191d,0x7d868b);},
 /* pelkkä avoin puurunko: katos, miehet ja lasti tulevat kentän omista osista */
 skiff(K,o){const F=form({sA:0.94,sB:0.62,sS:0.10}),p=o.paint||0x2a6fb5;hull(K,F,{paint:p,boot:0x7a2a22,bottom:0x6a241e,stripe:0xf0ece0,stripe2:o.stripe2||0xe0b23c,top:p,rub:0x5a4430});
  inside(K,F,{trim:0xf0ece0,inner:0xc9c2ae,deck:WOOD},0,0.965);K.on('matt');for(const t of [0.08,0.16,0.62,0.72]){const q=F.side(t,1,1),z=q[2]-0.12;K.box(0x8b6a45,q[0],F.dy(t)+0.03,0,0.09,0.06,z*2);}K.box(0xa9835a,2.55,F.side(0.86,1,1)[1]-0.05,0,0.30,0.05,0.9);
  for(const s of [-1,1]){for(const t of [0.25,0.55]){const q=F.side(t,0.62,s,0.10);K.ring(0x1a1e21,q[0],q[1],q[2],0.17,0.065);K.rod(0xc7b184,[q[0],q[1]+0.16,q[2]],F.side(t,1,s),0.02);}const e=F.side(0.86,0.8,s,0.012);K.on('paint').ball(0xf6f3ea,e[0],e[1],e[2],0.085,{s:[1,0.8,0.25]});K.ball(0x1b2a3a,e[0]+0.01,e[1],e[2]+s*0.012,0.045,{s:[1,1,0.3]});K.on('matt');}
  for(const [r,y] of [[0.20,0.80],[0.15,0.86]])K.ring(0xc7b184,-3.0,y,0.45,r,0.032,{rx:Math.PI/2});if(o.motor)outboard(K,-3.72,1.08,0,0x1a2025,0x8b9498);},
 /* kalavene: hytti, masto, puomi ja takila, verkkorumpu */
 fisher(K,o){const F=form({sA:0.98,sB:0.80,sS:0.16,full:2.5}),p=o.paint||0x2a6fb5;hull(K,F,{paint:p,boot:0x7a2a22,bottom:0x6a241e,stripe:0xf0ece0,stripe2:0xe0b23c,top:0xf0ece0,rub:0x5a4430});
  inside(K,F,{trim:0xf0ece0,inner:0xd8d2c0,deck:WOOD},0,0.965);K.on('paint');
  /* ohjaushytti */
  K.loft(0xf4f1e6,[[[-1.05,0.74,0],0.74,0.64,0.08],[[-1.05,1.40,0],0.74,0.64,0.08],[[-1.08,2.12,0],0.70,0.60,0.10]],'y');K.loft(o.roof||0xc8502c,[[[-1.02,2.12,0],0.90,0.76,0.12],[[-1.02,2.20,0],0.92,0.78,0.12],[[-1.05,2.27,0],0.74,0.62,0.12]],'y');
  K.on('glass');for(const z of [-0.33,0,0.33])K.box(0x27424f,-0.335,1.74,z,0.04,0.44,0.27,{rz:0.03});for(const s of [-1,1]){K.box(0x27424f,-0.78,1.74,s*0.625,0.36,0.42,0.04);K.box(0x27424f,-1.28,1.74,s*0.625,0.36,0.42,0.04);}K.on('paint').box(0x7a5636,-1.79,1.40,0.22,0.04,1.20,0.50);K.on('glass').box(0x27424f,-1.815,1.72,0.22,0.03,0.34,0.30);
  /* masto, puomi, vantit */
  K.on('matt').cyl(0x7a5a38,0.55,2.55,0,0.045,0.07,3.7,9);K.rod(0x7a5a38,[0.62,1.75,0],[2.55,2.85,0],0.075);K.rod(0x2a2e30,[0.55,4.3,0],[2.55,2.85,0],0.018);K.rod(0x2a2e30,[0.55,4.35,0],[3.5,1.78,0],0.018);K.rod(0x2a2e30,[0.55,4.35,0],[-3.3,1.15,0],0.018);for(const s of [-1,1])K.rod(0x2a2e30,[0.55,4.2,0],[0.30,1.08,s*1.05],0.016);K.on('metal').cyl(0xe8ecee,-1.4,2.75,0.35,0.008,0.012,1.0,5);K.ball(0xffe6a8,0.55,4.45,0,0.07);
  /* verkkokasa, kohot, rumpu, kalalaatikot */
  K.on('matt');const R=rng(41);for(let i=0;i<9;i++)K.ball([0x3f7f63,0x356d55,0x4a8c6e][i%3],1.55+(R()-0.5)*0.7,0.92+R()*0.12,(R()-0.5)*0.8,0.30+R()*0.12,{s:[1.2,0.6,1]});for(let i=0;i<9;i++)K.ball(0xe87a2c,1.55+(R()-0.5)*1.0,1.10+R()*0.12,(R()-0.5)*0.9,0.075);K.cyl(0x6b7478,-2.55,1.15,0,0.26,0.26,1.3,14,{rx:Math.PI/2});for(const z of [-0.66,0.66])K.cyl(0x4a5256,-2.55,1.15,z,0.40,0.40,0.05,16,{rx:Math.PI/2});K.cyl(0x3f7f63,-2.55,1.15,0,0.33,0.33,1.2,14,{rx:Math.PI/2});
  for(const [x,y,z,c] of [[2.5,1.02,0.25,0x7fb4cc],[2.5,1.02,-0.28,0xc8d6da],[2.5,1.22,0.0,0x7fb4cc]]){K.box(c,x,y,z,0.5,0.19,0.46);K.box(0xe9eef0,x,y+0.08,z,0.42,0.05,0.38);}
  for(const s of [-1,1]){for(const t of [0.2,0.45,0.66]){const q=F.side(t,0.60,s,0.10);K.ring(0x1a1e21,q[0],q[1],q[2],0.19,0.07);K.rod(0xc7b184,[q[0],q[1]+0.18,q[2]],F.side(t,1,s),0.02);}}K.on('paint').ring(0xe4572e,-1.06,1.16,0.67,0.19,0.05);K.ring(0xe4572e,-1.06,1.16,-0.67,0.19,0.05);},
 /* laituriin kiinnitetty pieni matkavene */
 cabin(K,o){const F=form({sA:0.96,sB:0.44}),p=o.paint||0xf1f0ea;hull(K,F,{paint:p,boot:0x20303c,bottom:0x7c2a22,stripe:o.stripe||0x1d3a5c,rub:0x3a3f42});inside(K,F,{trim:0xf4f3ec,inner:0xe2e1d8,deck:TEAK},0,0.42);deck(K,F,{deck:0xeceae2},0.42,1,t=>F.sy(t)+0.03,0.01,'paint');
  K.on('paint').loft(0xf6f5ef,[[[0.55,1.0,0],1.25,0.80,0.16],[[0.45,1.55,0],1.05,0.72,0.16],[[0.35,1.62,0],0.85,0.60,0.16]],'y');K.on('glass');for(const s of [-1,1])K.box(0x263d49,0.45,1.34,s*0.755,1.5,0.22,0.03,{rx:s*-0.14});K.surf([[[1.72,1.18,-0.62],[1.80,1.18,0.62]],[[1.50,1.52,-0.58],[1.52,1.52,0.58]]],0x263d49);
  K.on('metal');for(const s of [-1,1]){const r=[];for(let i=0;i<=8;i++){const t=mix(0.5,0.99,i/8),q=F.side(t,1,s),y=q[1]+0.40*sm(0,0.2,i/8);r.push([q[0],y,q[2]*0.92]);if(i%2===0&&i)K.rod(0xd6dcdf,[q[0],q[1],q[2]*0.92],r[i],0.026);}K.tube(0xd6dcdf,r,0.02,20);}K.on('matt').loft(o.tarp||0x2c5a7a,[[[-1.6,1.02,0],1.0,0.92,0.1],[[-1.5,1.30,0],0.8,0.55,0.2],[[-1.45,1.36,0],0.6,0.2,0.15]],'y');outboard(K,-3.66,1.02,0,0x1a2025,0x8b9498);}
};
/* näkyvä malli vanhojen osumapintojen päälle: vanhat verkot piilotetaan, mutta luoti osuu niihin yhä */
function boat(T,g,kind,o,hide){o=o||{};if(hide){const h=root.TASceneryHidden(T);g.traverse(m=>{if(m.isMesh)m.material=h;});}return put(T,g,kind+JSON.stringify(o),K=>BOAT[kind](K,o));}
/* puulaatikko: lankut ja reunalistat */
const crates=new Map();
function crate(T,hex){if(crates.has(hex))return crates.get(hex);const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),q=new T.Color(hex),R=rng(hex%9973+7),k=f=>'rgb('+[q.r,q.g,q.b].map(v=>cl(v*255*f,0,255)|0).join(',')+')';
  for(let i=0;i<6;i++){g.fillStyle=k(1.02+R()*0.30);g.fillRect(0,i*21.4,128,20);for(let j=0;j<7;j++){g.fillStyle='rgba(40,24,10,'+(0.06+R()*0.12)+')';g.fillRect(R()*100,i*21.4+R()*18,20+R()*60,1);}g.fillStyle='rgba(20,12,6,.55)';g.fillRect(0,i*21.4+20,128,1.6);}
  g.fillStyle=k(1.42);for(const r of [[0,0,128,13],[0,115,128,13],[0,0,13,128],[115,0,13,128]])g.fillRect(...r);g.strokeStyle='rgba(20,12,6,.5)';g.lineWidth=2;g.strokeRect(13,13,102,102);g.fillStyle='#2a2018';for(const x of [6,122])for(const y of [6,40,88,122])g.fillRect(x-1.5,y-1.5,3,3);g.font='800 20px Arial,sans-serif';g.fillStyle='rgba(30,20,12,.62)';g.textAlign='center';g.fillText('⬆ ⬆',64,56);g.fillRect(38,66,52,4);
  const t=new T.CanvasTexture(c);const m=new T.MeshLambertMaterial({map:t});crates.set(hex,m);return m;}

/* ---------- tykkivene (16 m): entiset paikat miehistölle, tynnyreille ja tykille ---------- */
function gunboat(T,g){return put(T,g,'gunboat',K=>{const F=form({x0:-7.6,L:15.4,B:2.12,sA:1.62,sB:0.62,dk:1.6,dB:0.0,full:2.4}),gr=0x7b8a94,dg=0x47535b;hull(K,F,{paint:gr,boot:0x20272c,bottom:0x6e2620,rub:0x2f383e,N:40});
  deck(K,F,{deck:[0x59646b,0x555f66,0x5d686f]},0,0.995,t=>1.615+Math.max(0,F.sy(t)-1.62)*0.12,0.05);K.on('paint');for(const s of [-1,1]){const a=[];for(let i=0;i<=20;i++){const t=mix(0.55,1,i/20),p=F.side(t,1,s);a.push([[p[0],p[1],s*Math.max(0,Math.abs(p[2])-0.05)],F.at(t,1.62,s,0.07)]);}K.surf(a,gr);}
  /* hytti kahdessa kerroksessa, viistetty etuseinä */
  K.loft(gr,[[[1.55,1.6,0],1.95,1.34,0.12],[[1.6,2.4,0],1.80,1.32,0.12],[[1.35,3.48,0],1.42,1.24,0.14]],'y');K.loft(dg,[[[1.40,3.50,0],1.62,1.42,0.14],[[1.40,3.60,0],1.62,1.42,0.14]],'y');K.on('glass');for(const z of [-0.78,-0.26,0.26,0.78])K.box(0x1f3340,2.93,3.02,z,0.05,0.52,0.42,{rz:0.22});for(const s of [-1,1])for(const x of [0.45,1.25,2.05])K.box(0x1f3340,x,3.0,s*1.285,0.58,0.46,0.04,{rx:-s*0.075});
  K.on('matt');K.box(dg,-0.24,2.4,0.7,0.06,1.5,0.72);for(const s of [-1,1]){K.box(dg,1.4,2.05,s*1.35,2.2,0.05,0.05);K.ring(0xd9642e,0.3,2.25,s*1.37,0.24,0.06);}
  /* savupiiput, lautat, ammuslaatikot, tuuletin */
  for(const s of [-1,1]){K.loft(dg,[[[-0.95,1.6,s*0.95],0.42,0.24,0.08],[[-1.05,2.35,s*0.95],0.34,0.20,0.08]],'y');K.box(0x15191c,-1.05,2.37,s*0.95,0.5,0.03,0.28);K.on('paint').cyl(0xf0efe9,-2.65,1.92,s*1.45,0.26,0.26,0.95,12,{rz:Math.PI/2});K.on('matt');K.box(0x3f4c36,-6.6,1.82,s*0.85,0.9,0.42,0.5);K.box(0x354130,-6.6,2.04,s*0.85,0.94,0.05,0.54);}
  /* ristikkomasto */
  K.on('metal');const mz=[[2.35,-0.32],[2.35,0.32],[2.95,0]];mz.forEach(([x,z])=>K.rod(0x5b6870,[x,3.6,z],[2.55+(x-2.55)*0.35,5.75,z*0.35],0.06));for(let i=0;i<4;i++){const y=3.95+i*0.45,k=1-0.65*(y-3.6)/2.15,q=mz.map(([x,z])=>[2.55+(x-2.55)*k,y,z*k]);for(let j=0;j<3;j++)K.rod(0x5b6870,q[j],q[(j+1)%3],0.035);}K.rod(0x5b6870,[2.55,5.1,-0.9],[2.55,5.1,0.9],0.05);for(const z of [-0.85,0.85]){K.cyl(0xdfe4e6,2.55,5.7,z,0.01,0.015,1.2,5);}K.ball(0xe9ecea,2.05,3.92,0.75,0.26);K.cyl(0x6a767d,2.05,3.68,0.75,0.12,0.14,0.2,10);
  /* kaiteet */
  for(const s of [-1,1]){const r=[];for(let i=0;i<=9;i++){const t=mix(0.01,0.56,i/9),p=F.side(t,1,s);r.push([p[0],1.62,p[2]*0.95]);}K.rail(0xb6c0c5,r,0.72,3,0.045);}{const r=[];for(let i=0;i<=5;i++)r.push([-7.5,1.62,mix(-1.8,1.8,i/5)]);K.rail(0xb6c0c5,r,0.72,3,0.045);}
  /* keula: vintturi, ketju, pollarit, ankkuri kyljessä */
  K.on('matt');K.cyl(0x39444b,4.1,1.85,0,0.28,0.34,0.45,12);for(const s of [-1,1]){K.cyl(0x39444b,5.9,1.80,s*0.55,0.09,0.11,0.35,8);K.cyl(0x39444b,-6.9,1.80,s*1.5,0.09,0.11,0.35,8);const a=F.side(0.90,0.62,s,0.05);K.rod(0x23292d,a,[a[0]-0.12,a[1]-0.5,a[2]],0.10);K.box(0x23292d,a[0]-0.13,a[1]-0.52,a[2],0.55,0.10,0.09);}K.box(0x39444b,5.0,1.67,0,1.5,0.05,0.10);});}

/* ---------- purjevene: kaareutuvat purjeet, saumat, hytti ---------- */
function sail(T,parent,o){o=o||{};const g=new T.Group();parent.add(g);put(T,g,'sail'+JSON.stringify(o),K=>{const F=form({x0:-4.1,L:8.2,B:1.25,sA:0.92,sB:0.34,sS:0.05,full:2.0}),p=o.hull||0xf4f3ec;hull(K,F,{paint:p,boot:o.stripe||0x1d3a5c,bottom:0x7c2a22,stripe:o.stripe||0x1d3a5c,rub:0x8a6a44,N:24});deck(K,F,{deck:TEAK},0,0.995,t=>F.sy(t)-0.02,0.02);
  K.on('paint').loft(0xf6f5ef,[[[0.2,0.95,0],1.5,0.62,0.16],[[0.15,1.36,0],1.3,0.52,0.16],[[0.12,1.40,0],1.1,0.42,0.16]],'y');K.on('glass');for(const s of [-1,1])for(const x of [-0.6,0.1,0.8])K.box(0x263d49,x,1.18,s*0.585,0.44,0.15,0.03);K.on('matt');K.cyl(0xd9dee0,0.9,6.0,0,0.05,0.07,10.4,8);K.rod(0xd9dee0,[0.85,1.75,0],[-3.4,1.80,0.62],0.09);
  const tri=(a,b,c,bulge,col)=>{const n=12,rows=[];for(let i=0;i<=n;i++){const v=i/n,r=[];for(let j=0;j<=8;j++){const u=j/8,l=[mix(a[0],b[0],v),mix(a[1],b[1],v),mix(a[2],b[2],v)],m=[mix(c[0],b[0],v),mix(c[1],b[1],v),mix(c[2],b[2],v)];r.push([mix(l[0],m[0],u),mix(l[1],m[1],u)-0.18*Math.sin(u*Math.PI)*(1-v),mix(l[2],m[2],u)+bulge*Math.sin(u*Math.PI)*Math.pow(1-v,0.7)]);}rows.push(r);}K.surf(rows,(i,j)=>i%3===2?new T.Color(col).multiplyScalar(0.90).getHex():col);};
  const sc=o.sail||0xf7f5ee;tri([0.85,1.95,0],[0.88,10.9,0],[-3.35,1.95,0.62],0.55,sc);tri([4.05,1.45,0],[0.98,10.2,0],[0.55,1.75,0.72],0.50,o.jib||sc);for(const s of [-1,1])K.rod(0x6a7074,[0.9,10.6,0],[0.6,1.0,s*1.15],0.018);K.rod(0x6a7074,[0.9,11.1,0],[-4.05,1.0,0],0.018);K.rod(0x6a7074,[0.95,10.9,0],[4.25,1.35,0],0.018);
  K.on('paint').ball(0x2f5a86,-2.6,1.55,-0.35,0.17);K.box(0xc8402c,-2.6,1.25,-0.35,0.26,0.42,0.34);},false);return g;}

/* ---------- laivan runko: levitetty keula, bulbi, aallonrikkoja ja kylkikuva ---------- */
function shipForm(L,B,D,o){const F={L,B,D};F.bow=t=>Math.max(0,(t-0.70)/0.30);F.st=t=>Math.max(0,(0.10-t)/0.10);F.top=o.top;F.w=(t,v)=>{const b=F.bow(t),s=F.st(t);return B*Math.pow(Math.max(0,1-Math.pow(b,2.25-0.85*v)),0.62-0.12*v)*(1-0.34*s*(1-v)-0.06*s);};F.x=(t,v)=>{const b=F.bow(t);return -L/2+L*t+b*b*(v*5.6-1.4)*(L/125)-F.st(t)*v*1.7;};
  F.vv=y=>cl((y+2.5)/14.4,0,1);F.edge=(t,s,in_,y)=>{const v=F.vv(y==null?D:y);return [F.x(t,v),y==null?D:y,s*Math.max(0,F.w(t,v)-(in_||0))];};F.tAt=x=>cl((x+L/2)/L,0,1);return F;}
function shipHull(T,G,F,tex,lo,opt){const N=64,LV=[0,0.10,0.24,0.32,0.45,0.6,0.75,0.88,1],pos=[],uv=[],ix=[],H=opt.hi;for(let i=0;i<=N;i++){const t=i<8?i/8*0.12:0.12+(i-8)/(N-8)*0.88;for(const s of [-1,1])for(let j=0;j<LV.length;j++){const v=LV[j],y=mix(lo,F.top(t),v),vv=cl((y-lo)/(H-lo),0,1);pos.push(F.x(t,vv),y,s*F.w(t,vv));const u=(F.x(t,vv)+F.L/2+2)/(F.L+8);uv.push(u,vv);}}
  const n=LV.length;for(let i=0;i<N;i++)for(let k=0;k<2;k++)for(let j=0;j<n-1;j++){const a=i*2*n+k*n+j,b=a+1,c=a+2*n+1,d=a+2*n;ix.push(a,b,c,a,c,d);}for(let j=0;j<n-1;j++)ix.push(j,j+1,n+j+1,j,n+j+1,n+j);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
  const m=new T.Mesh(g,new T.MeshPhongMaterial(Object.assign({map:tex,side:T.DoubleSide,shininess:26,specular:0x2a3238},opt.em?{emissive:0xffffff,emissiveMap:tex,emissiveIntensity:opt.em}:{})));m.castShadow=opt.cast!==false;m.receiveShadow=true;G.add(m);return m;}
/* kylkikuva: levysaumat, kaaret, ruoste, plimsollmerkki, syväysmerkit, nimi */
/* kuvat piirretään vain kerran, vaikka kenttä aloitettaisiin monta kertaa uudelleen */
const pics=new Map();
function hullTex(T,o){const id='h'+JSON.stringify(o);if(!pics.has(id))pics.set(id,hullPic(T,o));return pics.get(id);}
function wallTex(T,n,fl,lit,seed,o){const id='w'+[n,fl,lit,seed];if(!pics.has(id))pics.set(id,wallPic(T,n,fl,lit,seed,o));return pics.get(id);}
function hullPic(T,o){const W=2048,H=256,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),R=rng(o.seed||11),y=v=>H*(1-v),wl=y(o.wl),q=g.createLinearGradient(0,0,0,H);q.addColorStop(0,o.c0);q.addColorStop(1,o.c1);g.fillStyle=q;g.fillRect(0,0,W,H);
  /* laikukas maali ja paikkamaalaukset */
  for(let i=0;i<90;i++){g.fillStyle=R()<0.5?'rgba(255,255,255,'+0.03*R()+')':'rgba(0,0,0,'+0.07*R()+')';g.fillRect(R()*W,R()*wl,20+R()*120,8+R()*40);}for(let i=0;i<o.rust*10;i++){g.fillStyle=o.patch||'rgba(255,255,255,.05)';g.fillRect(R()*W,R()*wl*0.9,18+R()*50,10+R()*18);}
  /* levysaumat ja kaarien varjot */
  g.strokeStyle='rgba(0,0,0,.30)';g.lineWidth=1;for(let i=1;i<44;i++){const x=i*W/44;g.beginPath();g.moveTo(x,0);g.lineTo(x,H);g.stroke();g.fillStyle='rgba(255,255,255,.045)';g.fillRect(x+1,0,2,H);}for(const v of [0.36,0.52,0.67,0.82]){g.beginPath();g.moveTo(0,y(v));g.lineTo(W,y(v));g.stroke();g.fillStyle='rgba(255,255,255,.05)';g.fillRect(0,y(v)+1,W,1.5);}for(let i=0;i<W;i+=15.5){g.fillStyle='rgba(0,0,0,.05)';g.fillRect(i,0,6,wl);}
  /* pohjamaali ja vesiraja */
  g.fillStyle=o.boot;g.fillRect(0,wl,W,H-wl);g.fillStyle='rgba(20,30,20,.35)';for(let i=0;i<220;i++)g.fillRect(R()*W,wl+R()*(H-wl),4+R()*22,2+R()*7);g.fillStyle=o.line||'rgba(235,236,230,.92)';g.fillRect(0,wl-4,W,4);
  /* yläraita */
  if(o.band){g.fillStyle=o.band;g.fillRect(0,y(o.dk)+3,W,7);}
  /* valuma-aukot ja ruostevalumat */
  for(let i=0;i<o.rust*26;i++){const x=R()*W,y0=i%3?y(o.dk)+14:R()*wl*0.8,l=20+R()*90,w=1.5+R()*5,s=g.createLinearGradient(0,y0,0,y0+l),a=0.25+R()*0.45;s.addColorStop(0,'rgba(142,74,34,'+a+')');s.addColorStop(1,'rgba(142,74,34,0)');g.fillStyle=s;g.fillRect(x,y0,w,l);if(i%3){g.fillStyle='rgba(8,10,12,.8)';g.fillRect(x-2,y0-3,w+4,3);}}
  for(let i=0;i<o.rust*10;i++){g.fillStyle='rgba(120,60,30,'+(0.12+R()*0.25)+')';g.beginPath();g.ellipse(R()*W,wl-6+R()*16,10+R()*34,2+R()*6,0,0,TAU);g.fill();}
  /* syväysmerkit keulassa, keskellä ja perässä, lastiviiva */
  g.fillStyle='rgba(240,242,240,.9)';g.font='700 9px Arial,sans-serif';for(const f of [0.055,0.50,0.925])for(let i=0;i<7;i++)g.fillText(String(9-i),W*f,wl-52+i*10);g.strokeStyle='rgba(240,242,240,.9)';g.lineWidth=2;g.beginPath();g.arc(W*0.47,wl-26,8,0,TAU);g.moveTo(W*0.47-13,wl-26);g.lineTo(W*0.47+13,wl-26);g.stroke();
  /* pullealla nuolella merkitty hinauspaikka */
  for(const f of [0.23,0.74]){g.fillStyle='rgba(240,242,240,.85)';g.beginPath();g.moveTo(W*f-7,wl-44);g.lineTo(W*f+7,wl-44);g.lineTo(W*f,wl-32);g.fill();g.fillRect(W*f-3,wl-56,6,12);}
  if(o.name){g.fillStyle='#f3f4f1';g.textBaseline='middle';g.textAlign='center';g.font='800 '+(o.nameS||30)+'px Arial,sans-serif';g.save();g.translate(W*(o.nameX||0.885),y(o.nameY||0.80));g.scale(1.15,1);g.fillText(o.name,0,0);g.restore();}
  if(o.line2){g.fillStyle='rgba(243,244,241,.92)';g.textAlign='center';g.textBaseline='middle';g.font='800 58px Arial,sans-serif';g.save();g.translate(W*0.47,y(0.475));g.scale(1.7,1);g.fillText(o.line2,0,0);g.restore();}
  const t=new T.CanvasTexture(c);t.anisotropy=4;return t;}
/* kontit: kylki, ovipääty ja katto samassa kuvassa, väri annetaan konttikohtaisesti */
const LINES=['NORDSEA','AURELIA','CORALLA'];
function boxTex(T,k){const c=document.createElement('canvas');c.width=1024;c.height=512;const g=c.getContext('2d'),R=rng(100+k*17),rib=(x,y,w,h,n)=>{for(let i=0;i<n;i++){const X=x+i*w/n,q=g.createLinearGradient(X,0,X+w/n,0);q.addColorStop(0,'#bdbdbd');q.addColorStop(0.28,'#f4f4f4');q.addColorStop(0.55,'#e2e2e2');q.addColorStop(0.8,'#9c9c9c');q.addColorStop(1,'#bdbdbd');g.fillStyle=q;g.fillRect(X,y,w/n+0.6,h);}},frame=(x,y,w,h,t)=>{g.fillStyle='#cfcfcf';g.fillRect(x,y,w,t);g.fillRect(x,y+h-t,w,t);g.fillRect(x,y,t,h);g.fillRect(x+w-t,y,t,h);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(x+t,y+t,w-2*t,2);g.fillRect(x+t,y+h-t-2,w-2*t,2);g.fillStyle='#777';for(const [a,b] of [[x,y],[x+w-t-3,y],[x,y+h-t-3],[x+w-t-3,y+h-t-3]])g.fillRect(a,b,t+3,t+3);};
  rib(0,0,1024,220,54);frame(0,0,1024,220,9);g.fillStyle='rgba(255,255,255,.92)';g.font='800 92px Arial,sans-serif';g.textAlign='left';g.textBaseline='middle';g.globalAlpha=0.95;g.fillText(LINES[k],70,108);g.globalAlpha=1;g.font='700 20px Arial,sans-serif';g.fillText('NSCU '+(204000+k*7313)+' '+k,800,36);g.fillText('45G1',900,60);
  /* ovet */
  g.fillStyle='#e0e0e0';g.fillRect(0,220,256,292);for(const x of [6,130]){g.fillStyle='#ececec';g.fillRect(x,232,120,268);for(const y of [300,366,432]){g.fillStyle='rgba(0,0,0,.18)';g.fillRect(x+4,y,112,3);}for(const d of [30,86]){g.fillStyle='#a8a8a8';g.fillRect(x+d,230,6,274);g.fillStyle='#6e6e6e';g.fillRect(x+d-7,392,22,7);g.fillRect(x+d-2,246,10,8);g.fillRect(x+d-2,480,10,8);}}frame(0,220,256,292,9);g.fillStyle='rgba(0,0,0,.6)';g.fillRect(126,232,3,268);g.fillStyle='rgba(255,255,255,.9)';g.font='700 13px Arial,sans-serif';g.fillText('NSCU '+(204000+k*7313),146,262);
  /* katto */
  g.save();g.translate(256,220);rib(0,0,768,292,40);g.restore();frame(256,220,768,292,8);
  for(let i=0;i<70;i++){const x=R()*1024,y=R()*200,l=10+R()*50;g.fillStyle='rgba(96,52,26,'+(0.10+R()*0.30)+')';g.fillRect(x,y,1.5+R()*3,l);}for(let i=0;i<40;i++){g.fillStyle='rgba(60,50,40,'+0.13*R()+')';g.fillRect(R()*1024,R()*512,10+R()*70,4+R()*18);}
  const t=new T.CanvasTexture(c);t.anisotropy=4;return t;}
function boxGeo(T,l){const g=new T.BoxGeometry(l,2.59,2.44),u=g.attributes.uv;/* sivut: +x,-x,+y,-y,+z,-z */const R=[[0,0,0.25,0.57],[0,0,0.25,0.57],[0.25,0,1,0.57],[0.25,0,1,0.57],[0,0.57,1,1],[0,0.57,1,1]];for(let f=0;f<6;f++)for(let i=0;i<4;i++){const k=f*4+i;u.setXY(k,mix(R[f][0],R[f][2],u.getX(k)),mix(R[f][1],R[f][3],u.getY(k)));}return g;}
const boxM=new Map();
function boxMat(T,k,em){const id=k+':'+(em||0);if(boxM.has(id))return boxM.get(id);let t=boxM.get('t'+k);if(!t){t=boxTex(T,k);boxM.set('t'+k,t);}const m=new T.MeshLambertMaterial({map:t});boxM.set(id,m);return m;}
const PAL=[0xb4452f,0x2f5f8c,0x3d7a48,0xc48f24,0x8d9499,0x7a3a35,0x2a6d70,0xb5b2a4,0x44506b,0xa8622c];
/* L_: [x,y,z,väri]; kolme eri tunnusta, yksi piirtokutsu kutakin kohden */
function boxes(T,G,L_,len,dim){const M4=new T.Matrix4(),q=new T.Color();for(let k=0;k<3;k++){const S=L_.filter((b,i)=>i%3===k);if(!S.length)continue;const im=new T.InstancedMesh(boxGeo(T,len),boxMat(T,k),S.length);S.forEach((b,i)=>{M4.makeTranslation(b[0],b[1],b[2]);im.setMatrixAt(i,M4);q.set(b[3]);if(dim)q.multiplyScalar(dim);im.setColorAt(i,q);});im.instanceColor.needsUpdate=true;im.castShadow=true;im.receiveShadow=true;im.frustumCulled=false;G.add(im);}}
/* kansirakennuksen seinä: ikkunat, ovet, valumat. lit = valaistujen osuus */
function wallPic(T,n,fl,lit,seed,o){o=o||{};const W=1024,H=512,mk=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c;},c=mk(),e=mk(),g=c.getContext('2d'),h=e.getContext('2d'),R=rng(seed);g.fillStyle=o.base||'#eceae2';g.fillRect(0,0,W,H);h.fillStyle='#000';h.fillRect(0,0,W,H);
  for(let i=0;i<60;i++){g.fillStyle='rgba(120,110,96,'+0.06*R()+')';g.fillRect(R()*W,R()*H,30+R()*140,10+R()*50);}const fh=H/fl;for(let f=0;f<fl;f++){const y=f*fh;g.fillStyle='rgba(0,0,0,.20)';g.fillRect(0,y,W,fh*0.12);g.fillStyle='rgba(0,0,0,.10)';g.fillRect(0,y+fh*0.95,W,fh*0.05);const s=W/n;for(let i=0;i<n;i++){const X=i*s,door=(i+f*2)%7===3,L=R()<lit;if(door){g.fillStyle='#8f959a';g.fillRect(X+s*0.26,y+fh*0.26,s*0.48,fh*0.66);g.fillStyle='#d8d8d0';g.fillRect(X+s*0.30,y+fh*0.30,s*0.40,fh*0.60);g.fillStyle='#22303a';g.beginPath();g.arc(X+s*0.5,y+fh*0.46,s*0.09,0,TAU);g.fill();continue;}
    g.fillStyle='#9da3a6';g.fillRect(X+s*0.20,y+fh*0.28,s*0.60,fh*0.40);const q=g.createLinearGradient(0,y+fh*0.3,0,y+fh*0.66);q.addColorStop(0,L?'#ffe6ac':'#48606e');q.addColorStop(1,L?'#f3bf66':'#1c2a34');g.fillStyle=q;g.fillRect(X+s*0.25,y+fh*0.32,s*0.50,fh*0.32);if(L){h.fillStyle='#ffd48a';h.fillRect(X+s*0.25,y+fh*0.32,s*0.50,fh*0.32);}else{g.fillStyle='rgba(255,255,255,.22)';g.beginPath();g.moveTo(X+s*0.27,y+fh*0.62);g.lineTo(X+s*0.45,y+fh*0.33);g.lineTo(X+s*0.55,y+fh*0.33);g.lineTo(X+s*0.37,y+fh*0.62);g.fill();}
    if(R()<0.35){const z=g.createLinearGradient(0,y+fh*0.68,0,y+fh);z.addColorStop(0,'rgba(140,84,44,.42)');z.addColorStop(1,'rgba(140,84,44,0)');g.fillStyle=z;g.fillRect(X+s*(0.24+R()*0.4),y+fh*0.68,2+R()*4,fh*0.3);}}}
  const t=new T.CanvasTexture(c),m=new T.CanvasTexture(e);t.anisotropy=4;return new T.MeshLambertMaterial({map:t,emissive:lit>0.3?0xffffff:0x000000,emissiveMap:m,emissiveIntensity:0.9});}
/* konttilaiva laiturissa. Palauttaa ryhmän, konttipinot (osumapintoja varten) ja kansien korkeudet */
function cargo(T,scene,o){const G=new T.Group();scene.add(G);const L=125,B=7,D=6.8,FC=9.1,R=rng(o.seed||5),night=!!o.night,step=t=>sm(0.838,0.848,t),F=shipForm(L,B,D,{top:t=>D+0.12+step(t)*(FC-D+0.95)+1.0*sm(0.90,1,t)*step(t)});F.D=D;
  const P=o.pal||{c0:'#24405e',c1:'#1a2f47',boot:'#8a2f24'};shipHull(T,G,F,hullTex(T,Object.assign({seed:o.seed||5,rust:1.6,wl:(0.95+2.5)/14.4,dk:(D+2.5)/14.4,band:'rgba(238,238,230,.95)',name:o.name,nameX:0.885,nameY:0.70,nameS:34,line2:o.line2},P)),-2.5,{hi:11.9});
  /* kannet */
  {const dg=(t0,t1,y,col)=>{const v=[],ix=[],n=40;for(let i=0;i<=n;i++){const t=mix(t0,t1,i/n),e=F.edge(t,1,0.22,y);v.push(e[0],y,-e[2],e[0],y,e[2]);if(i<n){const a=i*2;ix.push(a,a+1,a+3,a,a+3,a+2);}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();const m=new T.Mesh(g,new T.MeshLambertMaterial({color:col,side:T.DoubleSide}));m.receiveShadow=true;G.add(m);};dg(0,0.846,D,0x7a4136);dg(0.842,0.995,FC,0x7a4136);}
  /* lastiruumat, konttipinot */
  const LEN=12.19,bays=[-30.4,-17.2,-4.0,9.2,22.4,35.6].slice(0,o.bays||6),stacks=[],cells=[];const K=Kit(T);
  for(const bx of bays){const base=1+Math.floor(R()*3);K.on('paint').box(0x8a8f8c,bx,D+0.5,0,LEN+0.3,1.0,12.7);K.box(0x6b716f,bx,D+1.02,0,LEN+0.5,0.08,12.9);for(let r=0;r<5;r++){const h=cl(base+(R()<0.35?-1:0)+(R()<0.25?1:0),1,3),z=(r-2)*2.52;stacks.push([bx,h,z]);for(let k=0;k<h;k++)cells.push([bx+(R()-0.5)*0.05,D+1.08+1.3+k*2.61,z,PAL[Math.floor(R()*PAL.length)]]);}}
  for(let i=0;i<=bays.length;i++){const x=(bays[0]-LEN/2-0.5)+i*13.2;K.on('paint');for(const z of [-6.45,-3.9,-1.3,1.3,3.9,6.45])K.box(0xc9ccc4,x,D+2.6,z,0.28,5.2,0.18);for(const y of [2.7,5.2]){K.box(0xb9bdb5,x,D+y,0,0.72,0.12,13.1);}K.on('matt');for(const s of [-1,1])K.rail(0xd9dcd4,[[x,D+5.25,s*6.5],[x,D+5.25,s*3.2],[x,D+5.25,0.02*s]],0.95,2,0.05);for(let j=0;j<5;j++){const z=-5.1+j*2.55;K.rod(0x9aa09c,[x,D+0.3,z-0.9],[x,D+2.6,z+0.9],0.05);K.rod(0x9aa09c,[x,D+0.3,z+0.9],[x,D+2.6,z-0.9],0.05);}}
  boxes(T,G,cells,LEN,night?0.95:0);
  /* laidan kaiteet, pollarit, tuuletuspiiput */
  K.on('matt');for(const s of [-1,1]){const p=[];for(let x=-45;x<=42;x+=2.4){const e=F.edge(F.tAt(x),s,0.12);p.push([x,D,e[2]]);}K.rail(0xe6e6de,p,1.05,3,0.06);for(let x=-40;x<=40;x+=16)K.cyl(0xd2a93a,x,D+0.75,s*6.55,0.22,0.22,1.5,8);for(const x of [-58,-41,44,57])for(const d of [-0.35,0.35]){const w=F.w(F.tAt(x),1);K.cyl(0x23292d,x+d,(x>43?FC:D)+0.32,s*Math.max(0.8,w-0.75),0.17,0.19,0.64,9);}}
  /* keulakansi: ankkurivinssit, luukku, masto, ankkurit kyljissä */
  for(const s of [-1,1]){K.on('paint');K.loft(0x5f7a4c,[[[55.3,FC,s*1.35],0.9,0.55,0.12],[[55.3,FC+0.5,s*1.35],0.8,0.5,0.12]],'y');K.cyl(0x4f6840,55.3,FC+0.85,s*1.35,0.52,0.52,0.9,14,{rx:Math.PI/2});for(const d of [-0.5,0.5])K.cyl(0x6d8a58,55.3,FC+0.85,s*1.35+d,0.72,0.72,0.08,16,{rx:Math.PI/2});K.on('matt').rod(0x2a2622,[56,FC+0.6,s*1.35],[59.2,FC+0.2,s*1.0],0.22);
   const a=[F.x(0.93,0.62)+0.2,D-0.6,s*(F.w(0.93,0.60)+0.10)];K.on('paint').cyl(0x20262b,a[0],a[1],a[2]-s*0.05,0.62,0.62,0.2,16,{rx:Math.PI/2});K.on('matt').rod(0x1a1e21,[a[0],a[1]+0.3,a[2]+s*0.1],[a[0],a[1]-1.5,a[2]+s*0.05],0.28);K.box(0x1a1e21,a[0],a[1]-1.6,a[2]+s*0.05,1.7,0.3,0.32);for(const d of [-0.8,0.8])K.box(0x1a1e21,a[0]+d,a[1]-1.25,a[2]+s*0.07,0.26,0.8,0.28,{rz:-d*0.35});}
  K.on('paint').cyl(0xe8e6dc,60.2,FC+3.6,0,0.11,0.2,7.2,10);K.box(0xe8e6dc,60.2,FC+5.6,0,0.12,0.12,2.0);K.box(0xfff0c8,60.2,FC+7.3,0,0.3,0.3,0.3);K.box(0x8a8f8c,46.6,FC+0.3,2.6,1.4,0.6,1.4);K.cyl(0xe8e6dc,52.0,FC+0.7,-2.6,0.25,0.25,1.4,10);K.ball(0xe8e6dc,52.0,FC+1.45,-2.6,0.42,{s:[1,0.7,1]});
  /* kansirakennus: viisi kerrosta, ulkotasot ja kaiteet */
  const X0=-50.4,wa=9.0,H1=2.75,n=5,y0=D,top=y0+n*H1;const side=wallTex(T,14,n,night?0.62:0.06,31),front=wallTex(T,12,n,night?0.55:0.05,57);const mm=(w,h,d,ms,x,y,z)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),ms);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;G.add(m);return m;};const wh=new T.MeshLambertMaterial({color:0xe9e7de});mm(11.6,n*H1,12.4,[front,front,wh,wh,side,side],X0,y0+n*H1/2,0);
  K.on('paint');for(let f=1;f<=n;f++){const y=y0+f*H1,e=f===n?1.5:1.05;K.box(0xdedcd2,X0,y,0,11.6+e*2,0.16,12.4+e*2);K.box(0x9aa0a2,X0,y-0.10,0,11.6+e*2-0.2,0.05,12.4+e*2-0.2);const a=5.8+e-0.1,b=6.2+e-0.1;for(const s of [-1,1]){const p=[];for(let i=0;i<=8;i++)p.push([X0+mix(-a,a,i/8),y+0.08,s*b]);K.on('matt').rail(0xf0efe6,p,1.0,3,0.055);const q=[];for(let i=0;i<=8;i++)q.push([X0+s*a,y+0.08,mix(-b,b,i/8)]);K.rail(0xf0efe6,q,1.0,3,0.055);K.on('paint');}
   /* ulkoportaat laiturin puolella */
   const d=f%2?1:-1;K.on('matt').rod(0xb9bdb5,[X0+5.0*d-1,y-H1+0.1,6.75],[X0+1.4*d-1,y+0.05,6.75],0.34);K.rod(0xf0efe6,[X0+5.0*d-1,y-H1+1.1,7.05],[X0+1.4*d-1,y+1.05,7.05],0.05);K.on('paint');}
  /* komentosilta siipineen */
  const by=top+0.1;K.loft(0xece9e0,[[[X0+0.8,by,0],4.6,8.7,0.5],[[X0+0.8,by+1.05,0],4.6,8.7,0.5]],'y');K.on('glass').loft(night?0x5a6a52:0x1d2d37,[[[X0+0.85,by+1.05,0],4.55,8.62,0.5],[[X0+0.65,by+2.15,0],4.75,8.72,0.5]],'y',false);K.on('paint');for(let i=0;i<=15;i++){const z=mix(-8.4,8.4,i/15);K.box(0xf2f0e8,X0+5.42,by+1.6,z,0.10,1.12,0.13,{rz:-0.0});}for(let i=0;i<=5;i++)for(const s of [-1,1])K.box(0xf2f0e8,X0-3.4+i*1.72,by+1.6,s*8.68,0.13,1.12,0.10);K.loft(0xe6e3d9,[[[X0+0.7,by+2.15,0],5.1,9.1,0.5],[[X0+0.7,by+2.4,0],5.1,9.1,0.5]],'y');
  {const p=[],a=4.8,b=8.8;for(let i=0;i<=8;i++)p.push([X0+0.7+a,by+2.4,mix(-b,b,i/8)]);K.on('matt').rail(0xf0efe6,p,0.95,2,0.05);}
  /* masto, tutkat, satelliittikupu, valonheittimet */
  const my=by+2.4;K.on('metal');for(const [dx,dz] of [[-0.5,-0.5],[-0.5,0.5],[0.5,0]])K.rod(0xe4e2d8,[X0+dx,my,dz],[X0+dx*0.35,my+6.2,dz*0.35],0.14);for(let i=0;i<5;i++)K.box(0xe4e2d8,X0,my+0.9+i*1.15,0,1.0-i*0.12,0.07,1.0-i*0.12);K.box(0xe4e2d8,X0+0.5,my+4.0,0,1.8,0.12,1.2);K.box(0xf4f3ec,X0+0.9,my+4.35,0,0.28,0.3,3.6,{ry:0.5});K.box(0xf4f3ec,X0+0.6,my+5.7,0,0.22,0.24,2.4,{ry:-0.7});K.box(0xe4e2d8,X0,my+3.0,0,0.1,0.1,5.4);K.on('paint').ball(0xf4f3ec,X0-2.6,my+1.35,4.6,0.95);K.cyl(0xd9d7cc,X0-2.6,my+0.4,4.6,0.45,0.6,0.9,12);K.ball(0xf4f3ec,X0-2.6,my+0.9,-4.6,0.6);for(const z of [-7.8,7.8]){K.cyl(0x3a4146,X0+4.6,my+0.35,z,0.10,0.14,0.7,8);K.ball(0x3a4146,X0+4.7,my+0.85,z,0.32);K.ball(0xfff3d0,X0+4.92,my+0.85,z,0.24);}for(const z of [-3,2.2])K.cyl(0xe8ecee,X0-1,my+1.9,z,0.02,0.04,3.8,5);
  /* savupiippu: varustamon värit ja tunnus */
  const fx=X0-3.6,fc=o.funnel||[0x1f3a58,0xd9772c];K.loft(fc[0],[[[fx,top+0.1,0],2.0,1.7,0.7],[[fx-0.25,top+7.6,0],1.75,1.45,0.65]],'y');K.loft(fc[1],[[[fx-0.17,top+4.4,0],1.89,1.59,0.7],[[fx-0.22,top+6.4,0],1.81,1.51,0.67]],'y',false);K.loft(0x15191c,[[[fx-0.25,top+7.6,0],1.80,1.50,0.65],[[fx-0.30,top+8.2,0],1.72,1.42,0.6]],'y');for(const [a,b] of [[-0.6,-0.4],[-0.6,0.4],[0.35,0]])K.cyl(0x2a2e30,fx-0.3+a,top+8.9,b,0.24,0.24,1.6,10);K.on('paint');for(const s of [-1,1]){K.ball(0xf4f3ec,fx-0.2,top+5.4,s*1.46,0.62,{s:[1,1,0.25]});K.box(fc[0],fx-0.2,top+5.4,s*1.62,0.72,0.16,0.05);K.box(fc[0],fx-0.2,top+5.4,s*1.62,0.16,0.72,0.05);}
  /* pelastusveneet taaveteissa */
  for(const s of [-1,1]){const lx=X0+0.6,ly=y0+H1*2+1.75,lz=s*8.05;K.on('paint');K.loft(0xe2641c,[[[lx-3.4,ly+0.1,lz],0.30,0.35,0.2],[[lx-2.8,ly,lz],0.95,0.95,0.5],[[lx,ly,lz],1.10,1.10,0.6],[[lx+2.5,ly,lz],0.95,0.95,0.5],[[lx+3.4,ly+0.25,lz],0.22,0.25,0.15]],'x');K.box(0xf2f0e8,lx,ly-0.32,lz,6.1,0.10,2.24);K.on('glass');for(const d of [-1.6,-0.6,0.4])K.box(0x1d2d37,lx+d,ly+0.45,lz+s*0.98,0.5,0.28,0.05);K.on('paint');K.loft(0xe2641c,[[[lx-1.7,ly+0.95,lz],0.55,0.5,0.2],[[lx-1.7,ly+1.45,lz],0.45,0.42,0.18]],'y');for(const d of [-2.3,2.3]){K.rod(0xd9d7cc,[lx+d,ly-1.7,s*6.6],[lx+d,ly+1.9,s*7.2],0.30);K.rod(0xd9d7cc,[lx+d,ly+1.9,s*7.2],[lx+d,ly+2.1,s*8.3],0.26);K.rod(0x2a2e30,[lx+d,ly+2.1,s*8.2],[lx+d,ly+0.8,s*8.1],0.05);}}
  /* laskuportaat laiturille, köydet */
  if(o.quay!==false){const z=B+0.95;K.on('matt');K.rod(0xc3c7c0,[-39,D+0.1,z],[-27.5,1.35,z],0.5);for(const d of [-0.42,0.42])K.rod(0xf0efe6,[-39,D+1.1,z+d],[-27.5,2.35,z+d],0.06);for(let i=0;i<=8;i++){const k=i/8;for(const d of [-0.42,0.42])K.box(0xf0efe6,mix(-39,-27.5,k),mix(D,1.35,k)+0.55,z+d,0.05,1.1,0.05);}K.box(0xc3c7c0,-39.8,D+0.05,z-0.2,1.8,0.12,1.3);K.box(0xc3c7c0,-26.8,1.2,z+0.4,1.8,0.12,1.6);
    const rope=(a,b,sag)=>{const p=[];for(let i=0;i<=10;i++){const k=i/10;p.push([mix(a[0],b[0],k),mix(a[1],b[1],k)-sag*4*k*(1-k),mix(a[2],b[2],k)]);}K.tube(0xc9b98e,p,0.055,14,5);};const bz=9.9,yq=1.45,nb=x=>(o.b0||0)+Math.round((x-(o.b0||0))/14)*14;rope([57,FC+0.5,2.2],[nb(64),yq,bz],0.7);rope([57,FC+0.5,2.2],[nb(50),yq,bz],0.4);rope([44,FC+0.4,5.6],[nb(34),yq,bz],0.4);rope([-58,D+0.5,5.4],[nb(-66),yq,bz],0.5);rope([-58,D+0.5,5.4],[nb(-50),yq,bz],0.4);
    for(let x=-40;x<=40;x+=16)K.cyl(0x14181b,x,1.4,B+0.75,0.75,0.75,2.6,12,{rz:Math.PI/2});}
  for(const [k,g] of K.parts()){const m=new T.Mesh(g,M(T,k));m.castShadow=k==='paint';m.receiveShadow=true;G.add(m);}
  /* rungon varjo ja vaahtoviiva veden pinnassa */
  {const v=[],cc=[],ix=[],n=50;for(let i=0;i<=n;i++){const t=i/n,x=F.x(t,0.2),w=F.w(t,0.2);for(const s of [-1,1])for(const [d,a] of [[-0.1,0.62],[1.4,0.30],[4.2,0]]){v.push(x+(t>0.97?d*0.6:t<0.03?-d*0.6:0),0.04,s*(w+d));cc.push(0.02,0.05,0.08,a);}}for(let i=0;i<n;i++)for(const k of [0,3])for(let j=0;j<2;j++){const a=i*6+k+j;ix.push(a,a+1,a+7,a,a+7,a+6);}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('color',new T.Float32BufferAttribute(cc,4));g.setIndex(ix);const m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide}));m.renderOrder=1;G.add(m);}
  return {g:G,F,stacks,D,FC,LEN,X0,top,house:[X0,11.6,12.4,n*H1]};}

/* ---------- lautta: 32 m, kaksi ikkunakantta, komentosilta ---------- */
function ferry(T,G,o){o=o||{};const night=!!o.night;return put(T,G,'ferry'+night,K=>{const F=form({x0:-15.2,L:31.4,B:3.5,sA:3.25,sB:1.0,dk:3.2,dB:0,full:2.6});hull(K,F,{paint:0x24507f,boot:0xf0efe8,bottom:0x9a3428,stripe:0xf0efe8,top:0xf4f2ea,rub:0xe8e5da,N:44});deck(K,F,{deck:TEAK},0,0.99,t=>F.sy(t)-0.04,0.05);K.on('paint');
  const W=(x,y,z,w,h,lit)=>{K.on(lit&&night?'matt':'glass').box(lit&&night?0xffdf9c:0x24394a,x,y,z,w,h,0.06);K.on('paint');};
  K.loft(0xf6f4ec,[[[-2.6,3.2,0],10.4,2.85,0.5],[[-2.7,5.75,0],10.2,2.80,0.5]],'y');K.loft(0xe6e3d8,[[[-2.4,5.75,0],11.0,3.25,0.5],[[-2.4,5.92,0],11.0,3.25,0.5]],'y');for(const s of [-1,1])for(let i=0;i<13;i++)W(-11.6+i*1.52,4.6,s*2.86,1.12,0.92,i%3!==1);
  K.loft(0xf6f4ec,[[[-1.6,5.92,0],7.4,2.35,0.5],[[-1.7,8.1,0],7.1,2.3,0.5]],'y');K.loft(0xe6e3d8,[[[-1.4,8.1,0],7.8,2.7,0.5],[[-1.4,8.26,0],7.8,2.7,0.5]],'y');for(const s of [-1,1])for(let i=0;i<9;i++)W(-7.6+i*1.5,7.1,s*2.36,1.1,0.86,i%4!==2);
  K.loft(0xf6f4ec,[[[3.4,8.26,0],2.0,2.2,0.4],[[3.3,9.1,0],1.95,2.2,0.4]],'y');K.on(night?'matt':'glass').loft(night?0xcfe0b8:0x24394a,[[[3.3,9.1,0],1.93,2.18,0.4],[[3.15,9.85,0],2.05,2.25,0.4]],'y',false);K.on('paint').loft(0xe6e3d8,[[[3.3,9.85,0],2.4,2.6,0.4],[[3.3,10.02,0],2.4,2.6,0.4]],'y');
  K.loft(0x24507f,[[[-4.6,8.26,0],1.3,1.1,0.5],[[-5.0,11.0,0],1.1,0.95,0.45]],'y');K.loft(0xe08a2a,[[[-4.766,9.4,0],1.25,1.07,0.49],[[-4.883,10.2,0],1.19,1.02,0.48]],'y',false);K.loft(0x181d20,[[[-5.0,11.0,0],1.12,0.97,0.45],[[-5.03,11.25,0],1.05,0.9,0.4]],'y');
  K.on('metal').cyl(0xe4e2d8,2.6,11.7,0,0.06,0.12,3.4,8);K.box(0xf4f3ec,2.6,11.6,0,0.16,0.18,1.8);K.box(0xe4e2d8,2.6,12.4,0,0.07,0.07,1.6);
  for(const s of [-1,1]){K.on('matt');const a=[];for(let i=0;i<=12;i++)a.push([mix(-13,8.3,i/12),5.92,s*3.15]);K.rail(0xf0efe6,a,0.95,3,0.05);const b=[];for(let i=0;i<=8;i++)b.push([mix(-9,6,i/8),8.26,s*2.6]);K.rail(0xf0efe6,b,0.95,3,0.05);const c=[];for(let i=0;i<=8;i++){const t=mix(0.76,0.985,i/8),q=F.side(t,1,s);c.push([q[0],q[1],q[2]*0.95]);}K.rail(0xf0efe6,c,0.95,3,0.05);K.on('paint');for(const x of [-7.2,-3.2])K.loft(0xe2641c,[[[x-1.5,9.0,s*2.55],0.15,0.2,0.1],[[x-1.0,8.95,s*2.55],0.45,0.5,0.25],[[x+1.0,8.95,s*2.55],0.45,0.5,0.25],[[x+1.5,9.05,s*2.55],0.12,0.15,0.08]],'x');const e=F.side(0.9,0.6,s,0.06);K.on('matt').rod(0x1a1e21,[e[0],e[1]+0.2,e[2]],[e[0]-0.1,e[1]-0.7,e[2]],0.14);K.box(0x1a1e21,e[0]-0.1,e[1]-0.72,e[2],0.8,0.14,0.14);}
 });}
root.TAShips={Kit,put,boat,crate,gunboat,sail,cargo,ferry,shipForm,shipHull,hullTex,boxes,PAL,M,form,rng};
})(typeof globalThis!=='undefined'?globalThis:this);
