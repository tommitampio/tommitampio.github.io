/* Exterior paint and glazing for the existing air and water scenery. */
(function(root){
'use strict';
const cache=new WeakMap();
function kit(T){
 if(cache.has(T))return cache.get(T);
 let materials=new Map(),paint=null,door=null;
 function mat(c,shine=45){let key=c+':'+shine;if(!materials.has(key))materials.set(key,new T.MeshPhongMaterial({color:c,shininess:shine,side:T.DoubleSide}));return materials.get(key);}
 function mesh(g,geo,m,x=0,y=0,z=0){let a=new T.Mesh(geo,m);a.position.set(x,y,z);g.add(a);return a;}
 function line(g,ps,r,m){return mesh(g,new T.TubeGeometry(new T.CatmullRomCurve3(ps.map(p=>new T.Vector3(...p))),Math.max(12,ps.length*3),r,6,false),m);}
 function texture(draw){
  let c=document.createElement('canvas');c.width=1024;c.height=512;let p=c.getContext('2d');draw(p);
  let t=new T.CanvasTexture(c);if(T.sRGBEncoding)t.encoding=T.sRGBEncoding;t.anisotropy=4;
  return new T.MeshPhongMaterial({map:t,shininess:55,side:T.DoubleSide});
 }
 function polygon(p,pts,fill,stroke){p.beginPath();p.moveTo(...pts[0]);for(let q of pts.slice(1))p.lineTo(...q);p.closePath();p.fillStyle=fill;p.fill();if(stroke){p.lineWidth=5;p.strokeStyle=stroke;p.stroke();}}
 function glass(p,pts){let g=p.createLinearGradient(0,0,800,400);g.addColorStop(0,'#91a7af');g.addColorStop(.24,'#526976');g.addColorStop(.62,'#273b48');g.addColorStop(1,'#172935');polygon(p,pts,g,'#252e32');}
 paint=texture(p=>{
  let g=p.createLinearGradient(0,0,0,512);for(let [n,c] of [[0,'#879298'],[.17,'#d4d9d8'],[.37,'#a4afb2'],[.62,'#7f8e94'],[.86,'#626e75'],[1,'#444e55']])g.addColorStop(n,c);
  p.fillStyle=g;p.fillRect(0,0,1024,512);
  polygon(p,[[12,324],[350,350],[701,338],[1009,267],[1001,287],[700,359],[350,372],[12,340]],'#e58427');
  polygon(p,[[14,350],[350,379],[700,365],[1002,294],[998,301],[701,375],[350,388],[14,358]],'#4b5559');
  glass(p,[[646,121],[782,106],[904,176],[960,244],[844,242],[718,209]]);
  p.strokeStyle='#38464d';p.lineWidth=5;p.beginPath();p.moveTo(612,113);p.lineTo(667,225);p.lineTo(681,330);p.stroke();
 });
 door=texture(p=>{
  let g=p.createLinearGradient(0,0,0,512);g.addColorStop(0,'#b6bfc0');g.addColorStop(.30,'#89969c');g.addColorStop(.76,'#717f85');g.addColorStop(1,'#515c62');p.fillStyle=g;p.fillRect(0,0,1024,512);
  glass(p,[[47,48],[483,42],[485,277],[48,277]]);
  glass(p,[[524,42],[880,49],[985,270],[526,277]]);
  p.fillStyle='#404b50';p.fillRect(500,12,5,481);
  polygon(p,[[0,365],[1024,345],[1024,371],[0,391]],'#e7892a');
  p.fillStyle='#343d41';p.fillRect(105,309,94,15);p.fillStyle='#c2cacc';p.fillRect(108,309,87,5);
 });
 let k={mat,mesh,line,paint,door};cache.set(T,k);return k;
}
root.TAFinishAir=function(T,g){
 let k=kit(T);
 for(let sg of [-1,1]){
  let v=[],uv=[],ix=[],N=64,Q=24;
  for(let i=0;i<=N;i++){
   let u=-1+2*i/N,x=.2+2.55*u,extent=Math.sqrt(Math.max(0,1-u*u));
   for(let j=0;j<=Q;j++){
    let f=-1+2*j/Q,yy=extent*f,z=sg*1.19*extent*Math.sqrt(Math.max(0,1-f*f));
    let y=1.55+1.285*yy;v.push(x,y,z);uv.push((x+2.35)/5.1,(y-.265)/2.57);
   }
  }
  for(let i=0;i<N;i++)for(let j=0;j<Q;j++){let a=i*(Q+1)+j;ix.push(a,a+Q+1,a+1,a+1,a+Q+1,a+Q+2);}
  let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals();k.mesh(g,geo,k.paint);
  let panel=k.mesh(g,new T.PlaneGeometry(1.73,1.04),k.door,-.25,1.52,sg*1.19);if(sg<0)panel.scale.x=-1;
 }
 // Curved cockpit glazing follows the nose surface.
 let verts=[],idx=[],N=28,Q=20,edges=[[],[],[]];
 for(let i=0;i<=N;i++){
  let f=i/N,x=.78+1.81*f,ext=Math.sqrt(Math.max(0,1-((x-.2)/2.55)**2));
  for(let j=0;j<=Q;j++){
   let a=(-1+2*j/Q)*(1.12-.12*f),y=1.55+1.294*ext*Math.cos(a),z=1.20*ext*Math.sin(a);
   verts.push(x,y,z);
   if(j===0)edges[0].push([x,y,z]);if(j===Q)edges[1].push([x,y,z]);if(j===Q/2)edges[2].push([x,y,z]);
  }
 }
 for(let i=0;i<N;i++)for(let j=0;j<Q;j++){let a=i*(Q+1)+j;idx.push(a,a+Q+1,a+1,a+1,a+Q+1,a+Q+2);}
 let cg=new T.BufferGeometry();cg.setAttribute('position',new T.Float32BufferAttribute(verts,3));cg.setIndex(idx);cg.computeVertexNormals();k.mesh(g,cg,k.mat(0x263e4d,95));
 for(let edge of edges)k.line(g,edge,.016,k.mat(0x5c686d));
 let tail=k.mesh(g,new T.CylinderGeometry(.18,.445,6.02,32),k.mat(0x858f94),-4.6,1.95,0);tail.rotation.z=Math.PI/2;
 let band=k.mesh(g,new T.CylinderGeometry(.23,.24,.31,24),k.mat(0xe58427),-6.65,1.95,0);band.rotation.z=Math.PI/2;
};
root.TAFinishWater=function(T,g){
 let k=kit(T),metal=k.mat(0xa6b1b5,75);
 // Deck rail follows the bow contour.
 for(let sg of [-1,1]){
  let ps=[];
  for(let i=0;i<=12;i++){
   let t=.57+.42*i/12,u=Math.max(0,(t-.5)/.5),x=-3.4+7*t;
   let w=1.15*Math.pow(Math.max(0,1-Math.pow(u,1.7)),.6);
   let y=.70+.30*Math.pow(Math.max(0,(t-.4)/.6),1.8);
   let z=sg*w*.94;ps.push([x,y+.39,z]);
   if(i%4===0)k.line(g,[[x,y,z],[x,y+.39,z]],.022,metal);
  }
  k.line(g,ps,.023,metal);
 }
};
})(typeof globalThis!=='undefined'?globalThis:this);
