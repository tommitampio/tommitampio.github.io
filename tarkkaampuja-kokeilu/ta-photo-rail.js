/* Exterior rail model. Existing game geometry remains available to the game. */
(function(root){
'use strict';
const cache=new WeakMap();
function kit(T){
 if(cache.has(T))return cache.get(T);
 const mats=new Map();
 function mat(c){if(!mats.has(c))mats.set(c,new T.MeshPhongMaterial({color:c,shininess:38,side:T.DoubleSide}));return mats.get(c);}
 const tex=new T.TextureLoader().load('ta-v3-train-side.webp');
 if(T.sRGBEncoding)tex.encoding=T.sRGBEncoding;tex.anisotropy=4;
 const photo=new T.MeshPhongMaterial({map:tex,alphaTest:.42,side:T.DoubleSide,shininess:28});
 function mesh(g,geo,m,x=0,y=0,z=0){let a=new T.Mesh(geo,m);a.position.set(x,y,z);g.add(a);return a;}
 function box(g,c,x,y,z,a,b,d){return mesh(g,new T.BoxGeometry(a,b,d),mat(c),x,y,z);}
 let k={mat,photo,mesh,box};cache.set(T,k);return k;
}
root.TAPhotoLocomotive=function(T,g,z,y){
 const k=kit(T);
 // Hide only the original exterior meshes. Their original transforms and data remain intact.
 for(const o of g.children){
  if(!o.isMesh||!o.geometry)continue;
  const p=o.geometry.parameters||{},x=o.position.x,dy=o.position.y-y;
  if((o.geometry.type==='BoxGeometry'&&((Math.abs(p.width-11)<.01&&Math.abs(p.height-3.2)<.01)||(Math.abs(p.width-4)<.01&&Math.abs(p.height-1.8)<.01)||(Math.abs(p.width-4.4)<.01&&Math.abs(p.height-.2)<.01)))||
     (o.geometry.type==='CylinderGeometry'&&Math.abs(x-3.4)<.01&&Math.abs(p.height-1.7)<.01)||
     (o.geometry.type==='CylinderGeometry'&&Math.abs(x-5.55)<.01)){o.material=o.material.clone();o.material.visible=false;}
 }
 const profile=[[-5.48,.46],[-5.38,1.52],[-5.03,2.38],[-4.55,3.38],[-3.72,4.59],[-3.12,4.76],[-.65,4.76],[-.30,4.12],[5.50,4.12],[5.50,.46]];
 let shape=new T.Shape();profile.forEach(([x,v],i)=>i?shape.lineTo(x,v):shape.moveTo(x,v));shape.closePath();
 k.mesh(g,new T.ExtrudeGeometry(shape,{depth:2.96,bevelEnabled:false,steps:1}),k.mat(0x92221d),0,y,z-1.48);
 // Dark roof follows the cab slope and the engine hood.
 for(let i=1;i<profile.length-2;i++){
  const [ax,ay]=profile[i-1],[bx,by]=profile[i];
  if(i<4)continue;
  let v=[ax,y+ay+.015,z-1.46,bx,y+by+.015,z-1.46,ax,y+ay+.015,z+1.46,bx,y+by+.015,z+1.46];
  let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setIndex([0,1,2,2,1,3]);geo.computeVertexNormals();k.mesh(g,geo,k.mat(0x41494d));
 }
 for(let s of [-1,1]){
  k.mesh(g,new T.PlaneGeometry(11,4.65),k.photo,0,y+.46+4.65/2,z+s*1.489);
  k.box(g,0x30363a,0,y+.32,z+s*1.26,10.6,.24,.18);
  for(let x of [-3.5,-1.2,1.2,3.5]){
   let hub=k.mesh(g,new T.CylinderGeometry(.19,.19,.075,14),k.mat(0x696b69),x,.95,z+s*1.10);hub.rotation.x=Math.PI/2;
  }
 }
};
})(typeof globalThis!=='undefined'?globalThis:this);
