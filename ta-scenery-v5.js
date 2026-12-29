/* Exterior scenery for the test game. */
(function(root){
'use strict';
const forests=new WeakMap();
function rng(seed){return ()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;};}
/* Puiden pintakuva: vasemmalla havuoksa, oikealla ylhäällä lehtiterttu, oikealla alhaalla kaarna. Läpinäkyvät kohdat leikataan pois. */
let atlas=null;
function treeAtlas(T){
 if(atlas)return atlas;
 const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d'),r=rng(4711);
 const grey=(l,w)=>'rgb('+Math.round(l*(w||1))+','+Math.round(l)+','+Math.round(l*.93)+')';
 /* havuoksa: tyvi alhaalla, kärki ylhäällä */
 g.lineCap='round';
 g.strokeStyle='rgb(150,125,95)';g.lineWidth=7;g.beginPath();g.moveTo(128,506);g.lineTo(128,40);g.stroke();
 for(let i=0;i<74;i++){
  const t=i/74,y=496-t*470,len=(1-t*.82)*112*(.75+r()*.4);
  for(const sd of [-1,1]){
   const ex=128+sd*len,ey=y-24-r()*22;
   g.strokeStyle=grey(150+r()*50);g.lineWidth=4;g.beginPath();g.moveTo(128,y);g.lineTo(ex,ey);g.stroke();
   for(let k=0;k<11;k++){const u=k/11,px=128+(ex-128)*u,py=y+(ey-y)*u,l=170+r()*85;
    g.strokeStyle=grey(l,.97);g.lineWidth=3.4;
    g.beginPath();g.moveTo(px,py);g.lineTo(px+sd*(6+r()*10),py-13-r()*8);g.stroke();
    g.beginPath();g.moveTo(px,py);g.lineTo(px+sd*(11+r()*10),py+5+r()*9);g.stroke();}
  }
 }
 /* lehtiterttu */
 for(let i=0;i<230;i++){
  const a=r()*6.283,d=Math.pow(r(),.6)*108,x=384+Math.cos(a)*d,y=128+Math.sin(a)*d,l=165+r()*90,rot=r()*6.283,w=10+r()*8;
  g.save();g.translate(x,y);g.rotate(rot);g.fillStyle=grey(l,.98);
  g.beginPath();g.moveTo(-w*1.5,0);g.quadraticCurveTo(0,-w,w*1.5,0);g.quadraticCurveTo(0,w,-w*1.5,0);g.fill();
  g.strokeStyle=grey(l*.72);g.lineWidth=1.6;g.beginPath();g.moveTo(-w*1.3,0);g.lineTo(w*1.2,0);g.stroke();g.restore();
 }
 /* kaarna */
 g.fillStyle='rgb(215,205,195)';g.fillRect(256,256,256,256);
 for(let i=0;i<240;i++){g.strokeStyle=grey(120+r()*135);g.lineWidth=2+r()*4;const x=262+r()*244,y=258+r()*225;
  g.beginPath();g.moveTo(x,y);g.lineTo(x+r()*4-2,y+10+r()*24);g.stroke();}
 /* Pienennetyt tasot itse: alfaa vahvistetaan, ettei puu harvene kaukaa katsottuna. */
 const levels=[c];let prev=c;
 while(prev.width>1){
  const n=document.createElement('canvas');n.width=n.height=prev.width/2;const q=n.getContext('2d');q.drawImage(prev,0,0,n.width,n.height);
  const im=q.getImageData(0,0,n.width,n.height),d=im.data;for(let i=3;i<d.length;i+=4)d[i]=Math.min(255,d[i]*1.28);q.putImageData(im,0,0);
  levels.push(n);prev=n;
 }
 atlas=new T.CanvasTexture(c);atlas.mipmaps=levels;atlas.generateMipmaps=false;atlas.minFilter=T.LinearMipmapLinearFilter;atlas.anisotropy=4;
 return atlas;
}
function treeGeometry(T,kind,variant){
 const rand=rng(731+variant*191+(kind==='leaf'?300:0)),v=[],c=[],nr=[],uv=[],ix=[];
 const V3=T.Vector3,cc=new T.Color(),white=new T.Color(0xe4eef0);
 function vertex(p,n,u,w,col,shade,frost){cc.set(col);if(frost)cc.lerp(white,frost);v.push(p.x,p.y,p.z);nr.push(n.x,n.y,n.z);uv.push(u,w);c.push(cc.r*shade,cc.g*shade,cc.b*shade);return v.length/3-1;}
 /* molemmilta puolilta näkyvä kolmio: sama normaali, jottei taustapuoli mustu */
 function tri(a,b,d){ix.push(a,b,d,a,d,b);}
 function branch(a,b,r0,r1,col){
  const A=new V3(...a),B=new V3(...b),dir=B.clone().sub(A).normalize(),u=new V3(1,0,0);if(Math.abs(dir.dot(u))>.9)u.set(0,0,1);
  u.cross(dir).normalize();const w=dir.clone().cross(u).normalize(),base=v.length/3,N=7;
  for(let k=0;k<2;k++)for(let j=0;j<=N;j++){
   const t=j/N*Math.PI*2,n=u.clone().multiplyScalar(Math.cos(t)).addScaledVector(w,Math.sin(t)),p=(k?B:A).clone().addScaledVector(n,k?r1:r0);
   vertex(p,n,.54+.42*j/N,.04+.42*k,col,.8+rand()*.3);
  }
  for(let j=0;j<N;j++){const q=base+j,s=base+N+1+j;ix.push(q,q+1,s,q+1,s+1,s);}
 }
 branch([0,0,0],[.04,kind==='leaf'?3.8:6.7,0],.26,.05,0x7a5d42);
 if(kind==='leaf'){
  const mid=new V3(0,3.9,0);
  for(let i=0;i<11;i++){
   const a=i*2.399+variant,r=i===10?0:1.05+rand()*.65,y=3.25+rand()*1.4+(i===10?1.1:0),x=Math.cos(a)*r,z=Math.sin(a)*r;
   branch([0,1.9+i*.12,0],[x,y,z],.085,.025,0x80634a);
   const col=[0x628f40,0x7aa64e,0x517f3f,0x8aad56][(i+variant)%4];
   for(let k=0;k<6;k++){
    const ctr=new V3(x+(rand()-.5)*.9,y+(rand()-.5)*.8,z+(rand()-.5)*.9);
    const e=new V3(rand()-.5,rand()-.5,rand()-.5).normalize(),f=new V3(rand()-.5,rand()-.5,rand()-.5).cross(e).normalize();
    const size=.82+rand()*.3,shade=.82+rand()*.34,ids=[];
    for(const [s,t] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
     const p=ctr.clone().addScaledVector(e,s*size).addScaledVector(f,t*size),n=p.clone().sub(mid).normalize();n.y+=.55;n.normalize();
     ids.push(vertex(p,n,.75+s*.235,.75+t*.235,col,shade*(.86+.14*(t+1))));
    }
    tri(ids[0],ids[1],ids[2]);tri(ids[0],ids[2],ids[3]);
   }
  }
 }else{
  const snow=kind==='snow',palette=[0x3f6a42,0x548052,0x46744a];
  /* oksa: taipunut kolmisarakkeinen kaistale, jonka muoto tulee pintakuvasta */
  const bough=(y,a,len,col,lift)=>{
   const d=new V3(Math.cos(a),0,Math.sin(a)),side=new V3(-d.z,0,d.x),rows=[];
   for(const t of [0,.55,1]){
    const row=[],h=y+lift*(1-t)-.55*t*t*Math.min(1,len/1.6),n=new V3(d.x*.6,.8,d.z*.6).normalize();
    for(const s of [-1,0,1]){
     const p=d.clone().multiplyScalar(len*t).addScaledVector(side,s*len*.46);p.y=h+(s?-.06:.14)*len*.5;
     row.push(vertex(p,n,.25+s*.235,.015+.97*t,col,.62+.55*t+rand()*.14,snow&&!s?.55:snow?.2*t:0));
    }
    rows.push(row);
   }
   for(let i=0;i<2;i++)for(let j=0;j<2;j++){tri(rows[i][j],rows[i][j+1],rows[i+1][j+1]);tri(rows[i][j],rows[i+1][j+1],rows[i+1][j]);}
  };
  for(let k=0;k<9;k++){
   const y=1.25+k*.64,rad=(2.25-k*.205)*(.9+rand()*.2),count=k>5?5:6;
   for(let j=0;j<count;j++)bough(y+(rand()-.5)*.25,j/count*Math.PI*2+k*.83+rand()*.3,rad*(.8+rand()*.34),palette[(k+j+variant)%3],.35);
  }
  /* latvus ja rungon ympärys: pystyt kaistaleet ristikkäin, ettei puusta näe läpi */
  for(let j=0;j<3;j++){
   const a=j*Math.PI/3+variant,d=new V3(Math.cos(a),0,Math.sin(a));
   for(const [y0,y1,w] of [[1.5,5.4,1.0],[5.4,7.9,.72]]){
    const ids=[];for(const [s,t] of [[-1,0],[1,0],[1,1],[-1,1]]){
     const p=d.clone().multiplyScalar(s*w);p.y=y0+(y1-y0)*t;const n=new V3(-d.z,.6,d.x).normalize();
     ids.push(vertex(p,n,.25+s*.235,.015+.97*t,palette[(j+variant)%3],.66+.3*t,snow&&t?.25:0));
    }
    tri(ids[0],ids[1],ids[2]);tri(ids[0],ids[2],ids[3]);
   }
  }
 }
 const geo=new T.BufferGeometry();geo.setIndex(ix);geo.setAttribute('position',new T.Float32BufferAttribute(v,3));
 geo.setAttribute('normal',new T.Float32BufferAttribute(nr,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geo.setAttribute('color',new T.Float32BufferAttribute(c,3));geo.computeBoundingSphere();return geo;
}
// Menu-only styling leaves the game canvas and controls unchanged.
function polishMenu(){
 if(document.getElementById('ta-menu-polish'))return;
 const style=document.createElement('style');style.id='ta-menu-polish';
 style.textContent=`
 #menu .card{background-image:linear-gradient(155deg,rgba(100,136,157,.12),transparent 55%);border-color:rgba(157,181,199,.27);box-shadow:0 3px 12px rgba(0,0,0,.24)}
 #menu button:focus-visible,#menu .card:focus-visible{outline:2px solid #ffc278;outline-offset:3px}
 #menu h1{letter-spacing:.025em;text-shadow:0 2px 9px rgba(0,0,0,.55)}
 @media(prefers-reduced-motion:reduce){#menu *,#menu *::before,#menu *::after{animation-duration:.01ms!important;transition-duration:.01ms!important;scroll-behavior:auto!important}}
 `;
 document.head.appendChild(style);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',polishMenu,{once:true});else polishMenu();
root.TASceneryHidden=function(T){if(!root.TASceneryHidden.m)root.TASceneryHidden.m=new T.MeshBasicMaterial({visible:false,side:T.DoubleSide});return root.TASceneryHidden.m;};
root.TAPlant=function(T,scene,x,y,z,s,kind){
 let bins=forests.get(scene);if(!bins){bins={};forests.set(scene,bins);}
 let variant=Math.abs(Math.floor(x*13+z*7))%3,key=kind+variant;
 let bin=bins[key];
 if(!bin){
  let geo=treeGeometry(T,kind,variant),mat=new T.MeshLambertMaterial({vertexColors:true,map:treeAtlas(T),alphaTest:.45});
  let mesh=new T.InstancedMesh(geo,mat,1024);mesh.count=0;mesh.receiveShadow=true;scene.add(mesh);bin=bins[key]=mesh;
 }
 if(bin.count>=1024)return;
 let m=new T.Matrix4(),q=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),(x*1.31+z*.73)%6.283);
 m.compose(new T.Vector3(x,y,z),q,new T.Vector3(s,s,s));bin.setMatrixAt(bin.count++,m);bin.instanceMatrix.needsUpdate=true;bin.frustumCulled=false;
};
root.TARefineHarborBoat=function(T,g){
 // Keep the original surfaces for interaction and replace their visible finish.
 const hidden=root.TASceneryHidden(T);g.traverse(o=>{if(o.isMesh)o.material=hidden;});
 const mats=new Map(),paint=0xe0e4df,navy=0x203e58,glass=0x345768,metal=0xa9b4b8,rubber=0x273136;
 function mat(c){if(!mats.has(c))mats.set(c,new T.MeshPhongMaterial({color:c,side:T.DoubleSide,shininess:c===glass?85:35}));return mats.get(c);}
 const out=new T.Group();g.add(out);
 function mesh(geo,c,x=0,y=0,z=0){let m=new T.Mesh(geo,mat(c));m.position.set(x,y,z);out.add(m);return m;}
 function box(c,x,y,z,a,b,d){return mesh(new T.BoxGeometry(a,b,d),c,x,y,z);}
 function line(c,pts,r){let curve=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)));return mesh(new T.TubeGeometry(curve,Math.max(8,pts.length*3),r,6,false),c);}
 function surf(rows,c){let v=[],ix=[],n=rows[0].length;for(let row of rows)for(let p of row)v.push(...p);
  for(let i=0;i<rows.length-1;i++)for(let j=0;j<n-1;j++){let a=i*n+j;ix.push(a,a+1,a+n,a+1,a+n+1,a+n);}
  let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setIndex(ix);geo.computeVertexNormals();mesh(geo,c);
 }
 let hull=[],deck=[],stripes=[[],[]],rails=[[],[]];
 for(let i=0;i<=40;i++){
  let t=i/40,x=-3.4+7*t,u=Math.max(0,(t-.5)/.5),w=1.15*Math.pow(Math.max(.001,1-Math.pow(u,1.7)),.6);
  let y=.70+.30*Math.pow(Math.max(0,(t-.4)/.6),1.8),keel=-.45+.62*Math.pow(t,3);
  hull.push([[x,y,-w],[x,keel+(y-keel)*.42,-w*.93],[x,keel,0],[x,keel+(y-keel)*.42,w*.93],[x,y,w]]);
  deck.push([[x,y+.01,-w],[x,y+.035,0],[x,y+.01,w]]);
  for(let j=0;j<2;j++){let s=j?1:-1;stripes[j].push([[x,y-.13,s*(w*.99+.008)],[x,y-.22,s*(w*.97+.008)]]);
   if(t>.55){rails[j].push([x,y+.39,s*w*.93]);if(i%6===0)line(metal,[[x,y,s*w*.93],[x,y+.39,s*w*.93]],.02);}
  }
 }
 surf(hull,paint);surf(deck,0x9e7951);for(let r of stripes)surf(r,navy);for(let r of rails)line(metal,r,.024);
 box(paint,.44,1.06,0,.92,.62,1.49);box(navy,.23,1.38,0,.58,.07,1.42);
 let screen=box(glass,.88,1.62,0,.045,.53,1.5);screen.rotation.z=.45;
 line(metal,[[.77,1.86,-.76],[.77,1.86,.76]],.025);
 for(let s of [-1,1]){
  line(metal,[[.99,1.38,s*.76],[.77,1.86,s*.76]],.025);
  box(navy,-.57,.96,s*.48,.62,.22,.59);let back=box(paint,-.9,1.23,s*.48,.14,.53,.58);back.rotation.z=-.12;
  line(metal,[[-1.28,.72,s*.91],[-1.28,1.9,s*.91]],.045);
 }
 line(metal,[[-1.28,1.9,-.91],[-1.28,2.02,0],[-1.28,1.9,.91]],.045);
 box(paint,-2.14,.92,0,.86,.27,1.85);box(navy,-2.52,1.20,0,.15,.46,1.84);
 for(let s of [-1,1]){box(rubber,-3.66,.92,s*.55,.6,.57,.42);box(metal,-3.79,.16,s*.55,.18,.91,.16);}
 box(metal,2.4,.91,0,.43,.045,.4);
};
root.TARefineCargoExterior=function(T,g){
 const b=root.TACivilSurfaceBatch(T),trim=0x465155,steel=0xa7b0ae,amber=0xe0a14b;
 // Reflectors, panel seams and trim on the cargo body.
 for(let s of [-1,1]){
  b.box(trim,-1.10,1.58,s*1.323,4.35,.055,.025,'metal');
  for(let i=0;i<8;i++){
   let x=-3.05+i*.54;
   b.box(i%2?steel:amber,x,1.65,s*1.342,.19,.075,.025,'metal');
  }
  b.box(trim,2.52,1.73,s*1.265,1.77,.035,.038,'metal');
  b.box(steel,2.03,1.91,s*1.30,.26,.055,.065,'metal');
 }
 b.box(trim,-3.39,1.17,0,.13,.20,2.35,'metal');
 for(let s of [-1,1]){
  b.box(0x9f3026,-3.47,1.32,s*.98,.045,.18,.27,'glass');
  b.box(amber,-3.47,1.48,s*.98,.045,.08,.23,'glass');
 }
 g.add(b.finish());
};
})(typeof globalThis!=='undefined'?globalThis:this);
