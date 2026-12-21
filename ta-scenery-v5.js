/* Exterior scenery for the test game. */
(function(root){
'use strict';
const forests=new WeakMap();
function rng(seed){return ()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;};}
function treeGeometry(T,kind,variant){
 const rand=rng(731+variant*191+(kind==='leaf'?300:0)),v=[],c=[],ix=[];
 function vertex(x,y,z,col,shade=1){let cc=new T.Color(col);v.push(x,y,z);c.push(cc.r*shade,cc.g*shade,cc.b*shade);return v.length/3-1;}
 function face(a,b,d){ix.push(a,b,d);}
 function branch(a,b,r0,r1,col){
  let A=new T.Vector3(...a),B=new T.Vector3(...b),dir=B.clone().sub(A).normalize();
  let u=new T.Vector3(1,0,0);if(Math.abs(dir.dot(u))>.9)u.set(0,0,1);
  u.cross(dir).normalize();let w=dir.clone().cross(u).normalize(),base=v.length/3;
  for(let k=0;k<2;k++)for(let j=0;j<7;j++){
   let t=j/7*Math.PI*2,p=(k?B:A).clone().addScaledVector(u,Math.cos(t)*(k?r1:r0)).addScaledVector(w,Math.sin(t)*(k?r1:r0));
   vertex(p.x,p.y,p.z,col,.72+rand()*.28);
  }
  for(let j=0;j<7;j++){let a=base+j,b=base+(j+1)%7;face(a,b,a+7);face(b,b+7,a+7);}
 }
 branch([0,0,0],[.04,kind==='leaf'?3.8:6.5,0],.25,.045,0x684d36);
 if(kind==='leaf'){
  for(let i=0;i<11;i++){
   let a=i*2.399+variant,r=i===10?0:1.05+rand()*.65,y=3.25+rand()*1.4+(i===10?1.1:0);
   let x=Math.cos(a)*r,z=Math.sin(a)*r;
   branch([0,1.9+i*.12,0],[x,y,z],.085,.025,0x705238);
   let geo=new T.IcosahedronGeometry(1,1),p=geo.attributes.position,base=v.length/3;
   let col=[0x527b36,0x678e43,0x426b34,0x769749][(i+variant)%4];
   for(let j=0;j<p.count;j++){let px=p.getX(j),py=p.getY(j),pz=p.getZ(j),q=.86+rand()*.18;
    vertex(x+px*1.10*q,y+py*1.12*q,z+pz*1.10*q,col,.76+rand()*.30);}
   for(let j=0;j<p.count;j+=3)face(base+j,base+j+1,base+j+2);geo.dispose();
  }
 }else{
  let snow=kind==='snow',palette=[0x305239,0x416548,0x375d3e];
  // Small overlapping sprays break up the outline of each canopy.
  for(let k=0;k<8;k++){
   let y=1.35+k*.69,rad=(2.0-k*.235)*(.91+rand()*.16),count=7-(k>4?2:0);
   for(let j=0;j<count;j++){
    let a=j/count*Math.PI*2+k*.79+rand()*.16,dx=Math.cos(a),dz=Math.sin(a);
    let len=rad*(.82+rand()*.26),base=v.length/3,wide=len*.38;
    for(let ring=0;ring<4;ring++)for(let n=0;n<6;n++){
     let t=[0,.37,.73,1][ring],ang=n/6*Math.PI*2;
     let width=[.08,1,.75,.03][ring]*wide,thick=[.07,.23,.16,.025][ring]*Math.min(1,len);
     let along=len*t,side=Math.cos(ang)*width;
     let h=y+.27*(1-t)-.19*t*t+Math.sin(ang)*thick;
     let col=snow&&Math.sin(ang)>.35&&ring>0&&ring<3&&rand()>.32?0xb7c9c7:palette[(k+j+variant)%3];
     vertex(dx*along-dz*side,h,dz*along+dx*side,col,.78+rand()*.24);
    }
    for(let ring=0;ring<3;ring++)for(let n=0;n<6;n++){
     let u=base+ring*6+n,w=base+ring*6+(n+1)%6;face(u,w,u+6);face(w,w+6,u+6);
    }
    if(k<3&&j%2===0)branch([0,y+.24,0],[dx*len*.8,y-.12,dz*len*.8],.038,.009,0x65503a);
   }
  }
 }
 let geo=new T.BufferGeometry();geo.setIndex(ix);geo.setAttribute('position',new T.Float32BufferAttribute(v,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(c,3));geo.computeVertexNormals();geo.computeBoundingSphere();return geo;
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
  let geo=treeGeometry(T,kind,variant),mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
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
