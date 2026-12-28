/* Civil rail exterior meshes. Original game objects remain in place. */
(function(root){
'use strict';
const finishes=new WeakMap();
function finishTexture(T){
 if(finishes.has(T))return finishes.get(T);
 let c=document.createElement('canvas');c.width=c.height=256;let ctx=c.getContext('2d'),im=ctx.createImageData(256,256),seed=147;
 function rnd(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;}
 for(let i=0;i<256*256;i++){let v=239+Math.floor(rnd()*16);im.data.set([v,v,v,255],i*4);}ctx.putImageData(im,0,0);
 for(let i=0;i<85;i++){let x=rnd()*256,y=rnd()*256,w=1+rnd()*3,h=4+rnd()*38;
  let gr=ctx.createLinearGradient(x,y,x,y+h);gr.addColorStop(0,'rgba(95,85,72,.10)');gr.addColorStop(1,'rgba(95,85,72,0)');ctx.fillStyle=gr;ctx.fillRect(x,y,w,h);}
 let tx=new T.CanvasTexture(c);tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.anisotropy=4;if(T.sRGBEncoding)tx.encoding=T.sRGBEncoding;
 finishes.set(T,tx);return tx;
}
root.TACivilSurfaceBatch=function(T){
 const g=new T.Group(),bins={paint:[],metal:[],glass:[],rubber:[]};
 function add(geo,c,k='paint',p=[0,0,0],q=null){
  const m=new T.Matrix4().compose(new T.Vector3(...p),q||new T.Quaternion(),new T.Vector3(1,1,1));
  let a=geo.index?geo.toNonIndexed():geo; a.applyMatrix4(m);
  if(!a.attributes.normal)a.computeVertexNormals();
  const v=a.attributes.position.array,n=a.attributes.normal.array,col=new T.Color(c);
  bins[k].push({v:Array.from(v),n:Array.from(n),c:[col.r,col.g,col.b]});
  a.dispose();if(a!==geo)geo.dispose();
 }
 function box(c,x,y,z,a,b,d,k='paint',rot=null){
  let q=rot?new T.Quaternion().setFromEuler(new T.Euler(...rot)):null;
  add(new T.BoxGeometry(a,b,d),c,k,[x,y,z],q);
 }
 function round(c,x,y,z,w,h,d,r=.08,k='paint'){
  r=Math.min(r,w/3,h/3,d/3);let s=new T.Shape(),a=-w/2,b=-h/2;
  s.moveTo(a+r,b);s.lineTo(a+w-r,b);s.quadraticCurveTo(a+w,b,a+w,b+r);
  s.lineTo(a+w,b+h-r);s.quadraticCurveTo(a+w,b+h,a+w-r,b+h);
  s.lineTo(a+r,b+h);s.quadraticCurveTo(a,b+h,a,b+h-r);
  s.lineTo(a,b+r);s.quadraticCurveTo(a,b,a+r,b);
  add(new T.ExtrudeGeometry(s,{depth:d-2*r,bevelEnabled:true,bevelThickness:r,bevelSize:r*.45,bevelSegments:2,steps:1}),c,k,[x,y,z-d/2+r]);
 }
 function rod(c,a,b,r=.035,k='metal'){
  let p=new T.Vector3(...a),v=new T.Vector3(...b).sub(p),len=v.length();
  let q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());
  add(new T.CylinderGeometry(r,r,len,8),c,k,p.addScaledVector(v,len/2).toArray(),q);
 }
 function quad(c,pts,k='paint'){
  let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pts.flat(),3));
  geo.setIndex([0,1,2,0,2,3]);geo.computeVertexNormals();add(geo,c,k);
 }
 function finish(){
  const cfg={paint:45,metal:65,glass:95,rubber:12};
  for(let k in bins){let b=bins[k];if(!b.length)continue;
   let v=[],n=[],c=[];for(let part of b){v.push(...part.v);n.push(...part.n);for(let i=0;i<part.v.length/3;i++)c.push(...part.c);}
   let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));
   geo.setAttribute('normal',new T.Float32BufferAttribute(n,3));geo.setAttribute('color',new T.Float32BufferAttribute(c,3));
   if(k==='paint'){
    let uv=[];for(let i=0;i<v.length;i+=3){let nx=Math.abs(n[i]),ny=Math.abs(n[i+1]),nz=Math.abs(n[i+2]);
     if(ny>nx&&ny>nz)uv.push(v[i]/2.8,v[i+2]/2.8);
     else if(nx>nz)uv.push(v[i+2]/2.8,v[i+1]/2.8);
     else uv.push(v[i]/2.8,v[i+1]/2.8);
    }geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   }
   g.add(new T.Mesh(geo,new T.MeshPhongMaterial({vertexColors:true,map:k==='paint'?finishTexture(T):null,shininess:cfg[k],side:T.DoubleSide})));
  }return g;
 }
 return {g,add,box,round,rod,quad,finish};
};
const dark=0x30363b,steel=0x737d81,edge=0x929b9d,rubber=0x24292c,glass=0x344c5a,amber=0xd2a444;
function hide(o){if(!o.material||Array.isArray(o.material))return;o.material=o.material.clone();o.material.visible=false;}
function wheelDetail(b,x,z){
 const T= b.T; // Wheel rings are made from cylinders aligned with the axle.
}
function wheel(b,T,x,y,z){
 let q=new T.Quaternion().setFromEuler(new T.Euler(Math.PI/2,0,0));
 b.add(new T.CylinderGeometry(.31,.31,.045,20),steel,'metal',[x,y,z],q);
 b.add(new T.CylinderGeometry(.22,.22,.055,16),dark,'metal',[x,y,z+Math.sign(z)*.018],q);
 b.add(new T.CylinderGeometry(.105,.105,.07,12),edge,'metal',[x,y,z+Math.sign(z)*.04],q);
}
function attach(T,g,b,x,y,z){let obj=b.finish();obj.position.set(x,y,z);g.add(obj);}
function ribs(b,x0,x1,y0,y1,z,sg,c,count){
 // Pressed steel panels, with a trapezoidal cross section.
 let step=(x1-x0)/count;
 for(let i=0;i<count;i++){
  let a=x0+i*step,pr=[[a,z],[a+step*.18,z],[a+step*.30,z+sg*.055],[a+step*.70,z+sg*.055],[a+step*.82,z],[a+step,z]];
  for(let j=0;j<pr.length-1;j++){
   let [u,v]=pr[j],[w,t]=pr[j+1];
   b.quad(c,[[u,y0,v],[w,y0,t],[w,y1,t],[u,y1,v]]);
  }
 }
}
root.TAPhotoLocomotive=function(T,g,z,y){
 for(let o of g.children){
  if(!o.isMesh||!o.geometry)continue;
  let p=o.geometry.parameters||{},x=o.position.x;
  if((o.geometry.type==='BoxGeometry'&&((Math.abs(p.width-11)<.01&&Math.abs(p.height-3.2)<.01)||(Math.abs(p.width-4)<.01&&Math.abs(p.height-1.8)<.01)||(Math.abs(p.width-4.4)<.01&&Math.abs(p.height-.2)<.01)))||
   (o.geometry.type==='CylinderGeometry'&&((Math.abs(x-3.4)<.01&&Math.abs(p.height-1.7)<.01)||Math.abs(x-5.55)<.01)))hide(o);
 }
 /* Konehuoneveturi: ohjaamo takana ja pakoputki edessä, samoilla paikoilla kuin osumalaatikot. */
 let b=root.TACivilSurfaceBatch(T),red=0x9e3028,light=0xb43c30,roof=0x5b666b,cream=0xe0cfa4;
 const V=(x,y,z)=>[x,y,z],up=new T.Quaternion(),alongX=new T.Quaternion().setFromEuler(new T.Euler(0,0,Math.PI/2));
 const cyl=(c,p,r0,r1,h,k='metal',q=up,n=16)=>b.add(new T.CylinderGeometry(r0,r1,h,n),c,k,p,q);
 /* kaareva katto x0..x1, puoli leveys w, reunan korkeus y ja kaaren nousu h */
 const arch=(c,x0,x1,w,y,h)=>{const n=12,f=z=>y+h*Math.sqrt(Math.max(0,1-Math.pow(z/w,4)));
  for(let j=0;j<n;j++){const z0=-w+j*2*w/n,z1=-w+(j+1)*2*w/n;b.quad(c,[V(x0,f(z0),z0),V(x0,f(z1),z1),V(x1,f(z1),z1),V(x1,f(z0),z0)]);
   for(const x of [x0,x1])b.quad(c,[V(x,y-.02,z0),V(x,y-.02,z1),V(x,f(z1),z1),V(x,f(z0),z0)]);}};
 /* runko, kävelytaso ja päätypalkit */
 b.round(dark,0,.33,0,10.9,.34,2.92,.07,'metal');
 b.box(steel,0,.52,0,10.9,.05,2.94,'metal');
 for(let s of [-1,1]){b.box(cream,0,.36,s*1.485,10.7,.09,.025);
  b.box(dark,s*5.47,.30,0,.14,.46,2.86,'metal');
  for(let z of [-.95,.95]){cyl(steel,[s*5.6,.32,z],.09,.09,.18,'metal',alongX,10);cyl(dark,[s*5.71,.32,z],.20,.20,.05,'metal',alongX,14);}
  for(let j=0;j<6;j++)b.box(j%2?dark:amber,s*5.55,.53,-1.15+j*.46,.04,.10,.44);}
 /* konehuone */
 b.round(red,1.72,1.66,0,6.42,2.24,2.16,.12);
 arch(roof,-1.49,4.95,1.11,2.76,.34);
 for(let s of [-1,1]){
  b.box(cream,1.72,1.02,s*1.092,6.36,.20,.02);
  b.box(amber,1.72,.87,s*1.094,6.36,.05,.02);
  for(let i=0;i<5;i++){const x=-.80+i*1.18;
   b.box(dark,x,1.98,s*1.085,1.06,1.34,.012,'rubber');
   b.box(light,x,1.98,s*1.096,1.01,1.29,.012);
   b.box(dark,x,2.23,s*1.106,.80,.62,.012,'rubber');
   for(let j=0;j<5;j++)b.box(steel,x,2.02+j*.105,s*1.118,.76,.03,.018,'metal');
   b.box(edge,x+.36,1.62,s*1.115,.05,.18,.03,'metal');}
  /* kaiteet */
  for(let x of [-1.30,.05,1.40,2.75,4.10,5.34])b.rod(cream,[x,.54,s*1.40],[x,1.50,s*1.40],.028);
  b.rod(cream,[-1.30,1.50,s*1.40],[5.34,1.50,s*1.40],.032);
  b.rod(cream,[5.34,1.50,s*1.40],[5.34,1.50,s*.45],.032);
  b.rod(cream,[5.34,.54,s*.45],[5.34,1.50,s*.45],.028);
 }
 /* jäähdytinsäleikkö ja valot keulassa */
 b.box(dark,4.945,1.62,0,.02,1.66,1.74,'rubber');
 for(let j=0;j<11;j++)b.box(steel,4.965,.90+j*.145,0,.03,.045,1.66,'metal');
 b.box(dark,4.95,2.74,0,.06,.26,.72,'metal');
 for(let z of [-.19,.19])cyl(cream,[5.0,2.74,z],.095,.095,.05,'glass',alongX,14);
 /* kattotuulettimet, äänitorvi ja pakoputki */
 for(let x of [.15,1.65]){cyl(dark,[x,3.10,0],.56,.60,.12);cyl(steel,[x,3.17,0],.45,.45,.03);
  for(let a=0;a<4;a++){const t=a*Math.PI/4;b.rod(dark,[x-Math.cos(t)*.45,3.20,-Math.sin(t)*.45],[x+Math.cos(t)*.45,3.20,Math.sin(t)*.45],.02);}}
 cyl(dark,[3.4,3.22,0],.55,.62,.24);
 cyl(roof,[3.4,3.85,0],.30,.40,1.10);
 cyl(dark,[3.4,4.50,0],.40,.34,.24);
 for(let z of [-.14,.14])cyl(edge,[-1.05,3.22,z],.10,.04,.42,'metal',alongX,10);
 /* ohjaamo */
 b.round(light,-3.45,2.55,0,3.96,4.06,2.90,.14);
 arch(roof,-5.66,-1.27,1.56,4.55,.42);
 for(let s of [-1,1]){
  b.box(cream,-3.45,1.02,s*1.455,3.90,.20,.02);
  b.box(amber,-3.45,.87,s*1.457,3.90,.05,.02);
  for(let x of [-4.22,-3.02]){
   b.box(dark,x,3.58,s*1.452,1.06,1.10,.02,'rubber');
   b.box(glass,x,3.58,s*1.468,.90,.94,.02,'glass');
   b.box(edge,x,3.03,s*1.49,1.12,.07,.07,'metal');}
  b.box(dark,-2.02,2.28,s*1.452,.82,3.34,.015,'rubber');
  b.box(red,-2.02,2.28,s*1.466,.75,3.27,.015);
  b.box(glass,-2.02,3.55,s*1.482,.52,.80,.015,'glass');
  b.box(edge,-1.76,2.35,s*1.50,.06,.24,.04,'metal');
  for(let x of [-2.50,-1.54])b.rod(cream,[x,.70,s*1.50],[x,2.90,s*1.50],.028);
  for(let j=0;j<2;j++)b.box(steel,-2.02,.02+j*.24,s*1.46,.72,.05,.22,'metal');
  /* etu- ja takaikkunat */
  for(let x of [-1.45,-5.45]){
   b.box(dark,x,3.72,s*.72,.025,.82,.98,'rubber');
   b.box(glass,x+(x>-3?.018:-.018),3.72,s*.72,.02,.68,.84,'glass');}
 }
 /* telit, akselilaatikot ja polttoainesäiliö */
 for(let s of [-1,1]){
  for(let cx of [-2.35,2.35]){
   b.box(dark,cx,.09,s*1.21,3.30,.17,.10,'metal');
   for(let x of [cx-1.15,cx+1.15]){wheel(b,T,x,.05,s*1.10);cyl(edge,[x,.05,s*1.30],.10,.10,.08,'metal',new T.Quaternion().setFromEuler(new T.Euler(Math.PI/2,0,0)),12);}
   for(let x of [cx-.28,cx+.28])cyl(steel,[x,.02,s*1.24],.09,.09,.22,'rubber',up,10);
  }
 }
 cyl(roof,[0,.02,0],.27,.27,1.30,'metal',alongX,18);
 attach(T,g,b,0,y,z);
};
root.TAFinishWagon=function(T,g,z,y,x,l,type,col){
 for(let o of g.children){
  if(!o.isMesh||o.geometry?.type!=='BoxGeometry')continue;
  let p=o.geometry.parameters||{},q=o.position;
  if(Math.abs(q.x-x)>l/2+.03||Math.abs(q.z-z)>1.35)continue;
  let same=(a,b)=>Math.abs(a-b)<.015;
  if((same(p.width,l)&&((same(p.height,2.8)&&same(p.depth,2.8))||(same(p.height,.3)&&same(p.depth,2.8))||(same(p.height,.9)&&same(p.depth,.2))))||
   (same(p.width,l+.4)&&same(p.height,.25))||(same(p.width,.2)&&same(p.height,.9)&&same(p.depth,2.8)))hide(o);
 }
 let b=root.TACivilSurfaceBatch(T),half=l/2,c=col||0x596568;
 b.round(dark,0,.18,0,l,.30,2.74,.06,'metal');
 for(let s of [-1,1]){
  b.box(steel,0,.34,s*1.32,l-.12,.15,.13,'metal');
  b.box(dark,0,.13,s*1.16,l-.2,.18,.13,'metal');
  for(let dx of [-3.8,-2.3,2.3,3.8])wheel(b,T,dx,.05,s*1.10);
  for(let dx of [-3.05,3.05]){
   b.box(dark,dx,.10,s*1.04,2.23,.23,.17,'metal');
   for(let j=-1;j<=1;j++)b.box(steel,dx+j*.25,.20,s*1.15,.13,.15,.08,'metal');
  }
 }
 if(type==='box'){
  b.round(c,0,1.57,0,l-.05,2.75,2.73,.075);
  for(let s of [-1,1]){
   ribs(b,-half+.10,half-.10,.47,2.82,s*1.38,s,c,22);
   b.box(steel,0,.48,s*1.44,l-.12,.08,.08,'metal');
   b.box(c,0,2.88,s*1.42,l-.12,.12,.12);
   for(let dx of [-.78,.78]){
    b.box(dark,dx,1.64,s*1.46,.045,2.12,.04,'metal');
    b.rod(edge,[dx+.11,1.25,s*1.49],[dx+.11,1.82,s*1.49],.032);
   }
  }
  // Arched roof, with raised longitudinal seams.
  for(let j=0;j<16;j++){
   let z0=-1.49+j*2.98/16,z1=-1.49+(j+1)*2.98/16;
   let h=z=>2.91+.20*(1-(z/1.49)**2);
   b.quad(roofColor(c),[[-half-.08,h(z0),z0],[half+.08,h(z0),z0],[half+.08,h(z1),z1],[-half-.08,h(z1),z1]]);
  }
  for(let dx of [-4,-2,0,2,4])b.rod(steel,[dx,3.09,-.42],[dx,3.09,.42],.018);
 }else if(type==='gon'){
  for(let s of [-1,1]){
   b.box(c,0,.75,s*1.29,l-.06,.90,.15);
   ribs(b,-half+.09,half-.09,.37,1.16,s*1.39,s,c,18);
   b.box(steel,0,1.21,s*1.32,l,.10,.20,'metal');
  }
  for(let dx of [-half+.10,half-.10])b.box(c,dx,.75,0,.19,.90,2.75);
 }else{
  for(let i=0;i<28;i++)b.box(0x75634e,-half+.21+i*(l-.42)/28,.345,0,(l-.42)/28-.025,.045,2.60);
  for(let s of [-1,1])for(let dx of [-5,-3,-1,1,3,5])b.box(steel,dx,.41,s*1.32,.19,.12,.16,'metal');
 }
 attach(T,g,b,x,y,z);
};
function roofColor(c){return THREEColor(c);}
function THREEColor(c){return ((Math.round((c>>16&255)*.69)<<16)|(Math.round((c>>8&255)*.73)<<8)|Math.round((c&255)*.76));}
})(typeof globalThis!=='undefined'?globalThis:this);
