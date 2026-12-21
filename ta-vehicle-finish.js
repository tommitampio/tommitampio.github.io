/* Decorative exterior surfaces. All coordinates are local to the existing model. */
(function(root){
'use strict';
const caches=new WeakMap();
function kit(T){
 if(caches.has(T))return caches.get(T);
 const mats=new Map(),planes=new Map();
 function mat(c){if(!mats.has(c))mats.set(c,new T.MeshPhongMaterial({color:c,shininess:35,side:T.DoubleSide}));return mats.get(c);}
 function add(g,geo,m,x,y,z){const o=new T.Mesh(geo,m);o.position.set(x,y,z);g.add(o);return o;}
 function box(g,c,x,y,z,a,b,d){return add(g,new T.BoxGeometry(a,b,d),mat(c),x,y,z);}
 function panel(kind,color){
  const key=kind+':'+color;if(planes.has(key))return planes.get(key);
  const c=document.createElement('canvas');c.width=1024;c.height=kind==='low'?128:320;
  const h=c.height,p=c.getContext('2d'),r=color>>16&255,g=color>>8&255,b=color&255;
  const rgb=(f)=>'rgb('+[r,g,b].map(v=>Math.max(0,Math.min(255,Math.round(v*f)))).join(',')+')';
  let grad=p.createLinearGradient(0,0,0,h);grad.addColorStop(0,rgb(1.38));grad.addColorStop(.15,rgb(1.13));grad.addColorStop(.48,rgb(.88));grad.addColorStop(.8,rgb(.96));grad.addColorStop(1,rgb(.55));p.fillStyle=grad;p.fillRect(0,0,1024,h);
  const rect=(x,y,w,hh,col)=>{p.fillStyle=col;p.fillRect(x,y,w,hh);};
  rect(0,h*.73,1024,Math.max(3,h*.045),'#d0b67a');rect(0,h*.79,1024,2,'#262c31');
  if(kind==='cab'){
   for(let x=70;x<930;x+=300){
    rect(x,29,235,112,'#242c32');
    let gl=p.createLinearGradient(x,32,x+200,134);gl.addColorStop(0,'#9bafbb');gl.addColorStop(.35,'#425865');gl.addColorStop(1,'#172a38');
    rect(x+7,36,221,97,gl);rect(x+12,39,208,2,'#c2d0d5');
   }
  }else if(kind==='engine'){
   for(let x=35;x<1000;x+=130){
    rect(x,28,112,Math.floor(h*.58),'#343b3c');rect(x+3,31,106,Math.floor(h*.58)-6,rgb(.88));
    for(let y=42;y<h*.56;y+=11){rect(x+9,y,94,4,'#272e31');rect(x+9,y+4,94,1,rgb(1.18));}
   }
  }else{
   const n=kind==='low'?12:10;
   for(let i=0;i<n;i++){let x=i*1024/n+8;rect(x,8,4,h-16,'#333b3d');rect(x+4,8,2,h-16,rgb(1.24));}
  }
  for(let x=14;x<1024;x+=32){rect(x,h*.87,3,3,'#21272b');rect(x,h*.87,2,1,'#b0a9a0');}
  const tex=new T.CanvasTexture(c);if(T.sRGBEncoding)tex.encoding=T.sRGBEncoding;tex.anisotropy=4;
  const m=new T.MeshPhongMaterial({map:tex,shininess:24,side:T.DoubleSide});planes.set(key,m);return m;
 }
 function sides(g,x,y,z,l,h,half,m){
  const geo=new T.PlaneGeometry(l,h);
  for(const s of [-1,1]){let o=add(g,geo,m,x,y,z+s*half);if(s<0)o.scale.x=-1;}
 }
 const k={mat,add,box,panel,sides};caches.set(T,k);return k;
}
root.TAFinishLocomotive=function(T,g,z,y){
 const k=kit(T);
 k.sides(g,0,y+1.7,z,10.98,3.18,1.507,k.panel('engine',0x7a1e1a));
 k.sides(g,-3.5,y+4.1,z,3.98,1.78,1.507,k.panel('cab',0x5a1410));
 // Layered front face and lamps.
 k.box(g,0x353a3d,5.51,y+1.65,z,.08,2.4,2.72);
 k.box(g,0x8e3024,5.56,y+1.72,z,.07,2.15,2.48);
 k.box(g,0x30363a,5.64,y+.38,z,.28,.28,2.95);
 for(const dz of [-.88,.88]){
  let lamp=k.add(g,new T.CylinderGeometry(.23,.23,.09,18),k.mat(0x828784),5.64,y+2.18,z+dz);
  lamp.rotation.z=Math.PI/2;
  let lens=k.add(g,new T.CylinderGeometry(.17,.17,.10,18),k.mat(0xf4dfad),5.69,y+2.18,z+dz);
  lens.rotation.z=Math.PI/2;
 }
 for(let i=0;i<5;i++)k.box(g,0x353a3d,5.61,y+1.05+i*.13,z,.045,.045,1.4);
 // Rounded roof equipment and the wheel assemblies.
 let boiler=k.add(g,new T.CylinderGeometry(.76,.76,5.6,24),k.mat(0x343b40),.95,y+3.27,z);
 boiler.rotation.z=Math.PI/2;
 for(const x of [-1.4,.1,1.6,3.1]){
  let band=k.add(g,new T.CylinderGeometry(.78,.78,.09,24),k.mat(0x858278),x,y+3.27,z);
  band.rotation.z=Math.PI/2;
 }
 for(const s of [-1,1]){
  k.box(g,0x303236,0,y+.34,z+s*1.27,10.6,.24,.18);
  for(const x of [-3.5,-1.2,1.2,3.5]){
   let hub=k.add(g,new T.CylinderGeometry(.19,.19,.075,14),k.mat(0x696b69),x,.95,z+s*1.10);
   hub.rotation.x=Math.PI/2;
  }
 }
 for(const s of [-1,1]){
  k.box(g,0x35383a,-3.5,y+5.23,z+s*1.12,3.9,.05,.06);
  k.box(g,0x9b9b91,-1.45,y+3.75,z+s*1.55,.09,.38,.07);
 }
};
root.TAFinishWagon=function(T,g,z,y,x,l,type,col){
 const k=kit(T);
 for(const s of [-1,1]){
  k.box(g,0x303236,x,y+.31,z+s*1.26,l-.2,.22,.16);
  for(const dx of [-3.8,-2.3,2.3,3.8]){
   let hub=k.add(g,new T.CylinderGeometry(.17,.17,.075,12),k.mat(0x696b69),x+dx,.95,z+s*1.10);
   hub.rotation.x=Math.PI/2;
  }
 }
 if(type==='flat')return;
 if(type==='box'){
  let p=[],ix=[];
  for(let i=0;i<=12;i++){
   let f=-1+2*i/12,yy=y+3.13+.23*(1-f*f);
   p.push(x-l/2-.15,yy,z+f*1.52,x+l/2+.15,yy,z+f*1.52);
  }
  for(let i=0;i<12;i++){let a=2*i;ix.push(a,a+1,a+2,a+1,a+3,a+2);}
  let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setIndex(ix);geo.computeVertexNormals();
  k.add(g,geo,k.mat(0x454a4d),0,0,0);
 }
 const low=type==='gon';
 k.sides(g,x,y+(low?.75:1.5),z,l-.02,low?.87:2.77,low?1.408:1.407,k.panel(low?'low':'box',col));
};
root.TAFinishBoat=function(T,g){
 const k=kit(T);
 let c=document.createElement('canvas');c.width=1024;c.height=192;
 let p=c.getContext('2d'),gr=p.createLinearGradient(0,0,0,192);
 gr.addColorStop(0,'#e5e9e9');gr.addColorStop(.28,'#c7d2d7');gr.addColorStop(.48,'#ecf0ed');
 gr.addColorStop(.53,'#284668');gr.addColorStop(.77,'#163557');gr.addColorStop(.81,'#b4c1c6');gr.addColorStop(.86,'#314a66');gr.addColorStop(1,'#172a43');
 p.fillStyle=gr;p.fillRect(0,0,1024,192);
 for(let x of [115,240,365,490,615]){
  p.beginPath();p.ellipse(x,43,23,17,0,0,Math.PI*2);p.fillStyle='#75838c';p.fill();
  p.beginPath();p.ellipse(x,43,18,12,0,0,Math.PI*2);p.fillStyle='#263f51';p.fill();
  p.fillStyle='#8fa7b4';p.fillRect(x-11,37,20,2);
 }
 let tex=new T.CanvasTexture(c);if(T.sRGBEncoding)tex.encoding=T.sRGBEncoding;
 let m=new T.MeshPhongMaterial({map:tex,shininess:45,side:T.DoubleSide});
 for(let sd of [-1,1]){
  let v=[],uv=[],ix=[];
  for(let i=0;i<=18;i++){
   let t=i/18,u=Math.max(0,(t-.5)/.5),x=-3.4+7*t;
   let w=1.15*Math.pow(Math.max(0,1-Math.pow(u,1.7)),.6);
   let d=.70+.30*Math.pow(Math.max(0,(t-.4)/.6),1.8),q=-.45+.62*Math.pow(t,3.2),chine=q+(d-q)*.42;
   for(let j=0;j<=4;j++){
    let f=j/4,y=chine+(d-chine)*f,z=sd*(w*(.93+.07*f)+.012);
    v.push(x,y,z);uv.push(t,f);
   }
  }
  for(let i=0;i<18;i++)for(let j=0;j<4;j++){let a=i*5+j;ix.push(a,a+5,a+1,a+1,a+5,a+6);}
  let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals();
  k.add(g,geo,m,0,0,0);
 }
};
root.TAFinishHeli=function(T,g){
 const k=kit(T);
 for(const s of [-1,1]){
  // Paint stripe follows the lower curvature of the fuselage.
  let pts=[];
  for(let i=0;i<=18;i++){
   let x=-1.85+3.85*i/18,y=1.02+.08*Math.sin(i/18*Math.PI);
   let z=1.15*Math.sqrt(Math.max(.02,1-((x-.2)/2.5)**2-((y-1.55)/1.25)**2));
   pts.push(new T.Vector3(x,y,s*(z+.012)));
  }
  k.add(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts),24,.026,6,false),k.mat(0xe5a34d),0,0,0);
 }
};
root.TAFinishVan=function(T,g,S){
 const k=kit(T);
 for(const s of [-1,1]){
  const z=s*(S.W/2+.025);
  k.box(g,0x454b50,-.05,.43,z,S.L-.25,.075,.06);
  k.box(g,0xaab3b7,.38,.95,z,.24,.055,.06);
  k.box(g,0x545e64,-.42,.77,z,.018,.55,.035);
  k.box(g,0x40494e,.82,1.13,z+s*.12,.16,.12,.28);
 }
};
})(typeof globalThis!=='undefined'?globalThis:this);
