/* Photo detail projected onto the existing curved civilian helicopter exterior. */
(function(root){
'use strict';
const cache=new WeakMap();
root.TAPhotoAir=function(T,g){
 let k=cache.get(T);
 if(!k){
  const tx=new T.TextureLoader().load('ta-v3-heli-body.webp');
  if(T.sRGBEncoding)tx.encoding=T.sRGBEncoding;tx.anisotropy=4;
  k={photo:new T.MeshPhongMaterial({map:tx,alphaTest:.5,side:T.DoubleSide,shininess:30}),
     base:new T.MeshPhongMaterial({color:0x89969b,shininess:48,side:T.DoubleSide}),
     trim:new T.MeshPhongMaterial({color:0xe18630,shininess:38})};cache.set(T,k);
 }
 // Suppress only the old exterior glazing and shell. Retain the original objects.
 for(const o of g.children){
  if(!o.isMesh||!o.geometry)continue;
  const p=o.geometry.parameters||{},q=o.position;
  const shell=o.geometry.type==='SphereGeometry'&&Math.abs(q.x-.2)<.01&&Math.abs(q.y-1.55)<.01;
  const glazing=o.geometry.type==='SphereGeometry'&&Math.abs(q.x-1.45)<.01&&Math.abs(q.y-1.72)<.01;
  const panel=o.geometry.type==='BoxGeometry'&&Math.abs(q.x+.25)<.2&&q.y>1.3&&q.y<1.8&&Math.abs(q.z)>1;
  if(shell||glazing||panel){o.material=o.material.clone();o.material.visible=false;}
 }
 function add(geo,mat,x=0,y=0,z=0){let m=new T.Mesh(geo,mat);m.position.set(x,y,z);g.add(m);return m;}
 for(let sg of [-1,1]){
  let v=[],uv=[],ix=[],N=48,Q=24;
  for(let i=0;i<=N;i++){
   let u=-1+2*i/N,x=.2+2.55*u,ext=Math.sqrt(Math.max(0,1-u*u));
   for(let j=0;j<=Q;j++){
    let f=-1+2*j/Q,y=1.55+1.285*ext*f,z=sg*1.19*ext*Math.sqrt(Math.max(0,1-f*f));
    v.push(x,y,z);uv.push((x+2.35)/5.1,(y-.265)/2.57);
   }
  }
  for(let i=0;i<N;i++)for(let j=0;j<Q;j++){let a=i*(Q+1)+j;ix.push(a,a+Q+1,a+1,a+1,a+Q+1,a+Q+2);}
  let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals();add(geo,k.base);
  let skin=geo.clone(),p=skin.attributes.position;
  for(let i=0;i<p.count;i++)p.setZ(i,p.getZ(i)+sg*.015);
  add(skin,k.photo);
 }
 let tail=add(new T.CylinderGeometry(.18,.445,6.02,24),k.base,-4.6,1.95,0);tail.rotation.z=Math.PI/2;
 let band=add(new T.CylinderGeometry(.23,.24,.31,20),k.trim,-6.65,1.95,0);band.rotation.z=Math.PI/2;
};
})(typeof globalThis!=='undefined'?globalThis:this);
