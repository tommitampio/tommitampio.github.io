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
 let b=root.TACivilSurfaceBatch(T),red=0x9e3028,light=0xb43c30,roof=0x69757a;
 b.round(dark,0,.40,0,10.95,.36,2.88,.07,'metal');
 b.round(red,0,1.10,0,10.8,.87,2.85,.09);
 b.round(red,-1.7,2.40,0,7.25,2.0,2.2,.10);
 b.round(roof,-1.7,3.43,0,7.22,.19,2.28,.07);
 b.round(light,3.57,2.78,0,3.52,2.96,2.92,.13);
 b.round(roof,3.52,4.30,0,3.76,.22,3.04,.10);
 // Sloped front glazing and framed side windows.
 b.quad(dark,[[5.38,2.70,-1.31],[5.38,2.70,1.31],[5.30,3.98,1.31],[5.30,3.98,-1.31]]);
 for(let s of [-1,1]){
  let lo=s<0?-1.22:.07,hi=s<0?-.07:1.22;
  b.quad(glass,[[5.397,2.81,lo],[5.397,2.81,hi],[5.321,3.88,hi],[5.321,3.88,lo]],'glass');
  b.box(dark,3.77,3.34,s*1.485,2.35,1.16,.045,'rubber');
  b.box(glass,3.77,3.34,s*1.515,2.18,1.00,.035,'glass');
  b.box(dark,3.28,3.34,s*1.54,.06,1.04,.04,'rubber');
  b.box(roof,1.95,2.68,s*1.48,.055,2.30,.04,'metal');
  b.box(edge,2.17,2.53,s*1.53,.29,.05,.07,'metal');
  // Engine access doors and recessed ventilation grilles.
  for(let x of [-4.25,-2.62,-.99,.64]){
   b.box(roof,x,2.43,s*1.13,1.48,1.61,.045,'metal');
   b.box(red,x,2.43,s*1.16,1.40,1.53,.04);
   b.box(dark,x,2.68,s*1.19,1.15,.85,.045,'rubber');
   for(let j=0;j<7;j++)b.box(steel,x,2.33+j*.115,s*1.22,1.07,.027,.035,'metal');
  }
  // Light livery stripe remains visible from the side at game distance.
  b.box(0xd9c69e,0,1.23,s*1.446,10.55,.25,.055);
  b.box(amber,0,1.07,s*1.475,10.55,.055,.035);
  b.box(steel,-1.7,1.42,s*1.38,7.1,.10,.29,'metal');
  for(let x of [-5.0,-3.3,-1.6,.1,1.55]){
   b.rod(steel,[x,1.46,s*1.39],[x,2.19,s*1.39],.035);
  }
  b.rod(steel,[-5,2.19,s*1.39],[1.55,2.19,s*1.39],.035);
  for(let x of [-3.5,-1.2,1.2,3.5])wheel(b,T,x,.05,s*1.10);
  b.box(dark,0,.22,s*1.19,9.7,.16,.12,'metal');
 }
 b.box(dark,5.47,1.22,0,.12,.58,2.8,'metal');
 for(let s of [-1,1])b.box(0xdacb9e,5.55,1.85,s*.88,.06,.24,.31,'glass');
 b.round(roof,-2.0,3.61,0,1.0,.22,.78,.06,'metal');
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
