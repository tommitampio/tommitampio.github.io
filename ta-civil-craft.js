/* Civilian scenery models. Optional factories, in metres approximately. */
(function(root){
'use strict';
const cache=new WeakMap();
function models(T){
 if(cache.has(T))return cache.get(T);
 const white=0xe3e9ec,navy=0x20384e,glass=0x223d50,metal=0xa7b4bd,wood=0xb48c59;
 const mats=new Map(),templates=new Map();
 function mat(c){if(!mats.has(c))mats.set(c,new T.MeshPhongMaterial({color:c,shininess:c===glass?90:40,side:T.DoubleSide}));return mats.get(c);}
 function mesh(g,geo,c){let m=new T.Mesh(geo,mat(c));g.add(m);return m;}
 function box(g,c,x,y,z,a,b,d){let m=mesh(g,new T.BoxGeometry(a,b,d),c);m.position.set(x,y,z);return m;}
 function surface(g,rows,c){
  let v=[],ix=[],n=rows[0].length;for(const row of rows)for(const p of row)v.push(...p);
  for(let i=0;i<rows.length-1;i++)for(let j=0;j<n-1;j++){let a=i*n+j;ix.push(a,a+n,a+1,a+1,a+n,a+n+1);}
  let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setIndex(ix);geo.computeVertexNormals();return mesh(g,geo,c);
 }
 function tube(g,pts,r,c){return mesh(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),Math.max(12,pts.length*3),r,6,false),c);}
 function jet(){
  let g=new T.Group();
  // Smooth fuselage rings, nose at +X.
  let profile=[[-9.2,.06],[-8.3,.46],[-6.3,.88],[-3,1.08],[2.5,1.08],[5.7,.95],[7.5,.69],[8.65,.32],[9.1,.035]];
  let curve=new T.CatmullRomCurve3(profile.map(([x,r])=>new T.Vector3(x,r,0)));
  let rows=[];
  for(let i=0;i<=72;i++){let p=curve.getPoint(i/72),row=[];
   for(let j=0;j<=32;j++){let a=j/32*Math.PI*2;row.push([p.x,1.6+Math.cos(a)*p.y,Math.sin(a)*p.y]);}rows.push(row);}
  surface(g,rows,white);
  // Painted lower fuselage and thin blue stripe.
  for(let sg of [-1,1]){
   let band=[];
   for(let i=0;i<=72;i++){let p=curve.getPoint(i/72),row=[];
    for(let j=0;j<=3;j++){let a=1.79+j/3*.20;row.push([p.x,1.6+Math.cos(a)*p.y,sg*(Math.sin(a)*p.y+.008)]);}band.push(row);}
   surface(g,band,navy);
   // Cabin windows and cockpit panes sit on the rounded shell.
   for(let x=-5.6;x<=4.2;x+=.82){
    let z=sg*1.075;
    let rim=mesh(g,new T.SphereGeometry(1,14,10),metal);rim.scale.set(.23,.29,.035);rim.position.set(x,1.94,z);
    let pane=mesh(g,new T.SphereGeometry(1,14,10),glass);pane.scale.set(.19,.24,.035);pane.position.set(x,1.95,z+sg*.025);
   }
   let cockpit=[];
   for(let i=0;i<=12;i++){
    let x=5.35+2.35*i/12,lo=0,hi=1;
    for(let n=0;n<18;n++){let mid=(lo+hi)/2;if(curve.getPoint(mid).x<x)lo=mid;else hi=mid;}
    let rad=curve.getPoint((lo+hi)/2).y+.018,row=[];
    for(let j=0;j<=5;j++){let a=.18+.04*i/12+(1.0-.12*i/12)*j/5;
     row.push([x,1.6+Math.cos(a)*rad,sg*Math.sin(a)*rad]);}cockpit.push(row);
   }
   surface(g,cockpit,glass);
   // Swept wings and tailplanes with a rounded leading edge.
   function wing(x0,y0,span,chord,sweep,thick){
    let rows=[];
    for(let i=0;i<=12;i++){let t=i/12,xx=x0-sweep*t,yy=y0+.25*t,zz=sg*span*t,cc=chord*(1-.72*t),row=[];
     for(let j=0;j<=12;j++){let a=2*Math.PI*j/12;row.push([xx+Math.cos(a)*cc*.5,yy+Math.sin(a)*thick*(1-.6*t),zz]);}rows.push(row);}
    surface(g,rows,white);
   }
   wing(.1,1.33,8.4,4.0,4.1,.22);wing(-7.3,1.95,3.0,2.2,1.5,.13);
   let eng=mesh(g,new T.CylinderGeometry(.56,.46,2.0,24),white);eng.rotation.z=Math.PI/2;eng.position.set(-.65,.93,sg*3.1);
   let inlet=mesh(g,new T.CylinderGeometry(.44,.44,.035,24),glass);inlet.rotation.z=Math.PI/2;inlet.position.set(.37,.93,sg*3.1);
   let lip=mesh(g,new T.TorusGeometry(.49,.055,8,24),metal);lip.rotation.y=Math.PI/2;lip.position.set(.39,.93,sg*3.1);
  }
  surface(g,[
   [[-8.8,1.9,-.10],[-5.7,1.9,-.10]],[[-8.5,4.7,0],[-7.4,4.7,0]]
  ],navy);
  return g;
 }
 function yacht(){
  let g=new T.Group();
  // Bow at +X, deck and curved hull.
  let c=new T.CatmullRomCurve3([[-12,2.6],[-9,3.05],[-3,3.2],[4,2.8],[9,1.55],[12,.04]].map(([x,w])=>new T.Vector3(x,w,0)));
  let hull=[],deck=[],stripe=[];
  for(let i=0;i<=48;i++){let p=c.getPoint(i/48),x=p.x,w=Math.max(.02,p.y),rise=Math.max(0,(x-4)/8)*.55;
   hull.push([[x,1.55+rise,-w],[x,.25+rise,-w*.82],[x,-.65+rise,0],[x,.25+rise,w*.82],[x,1.55+rise,w]]);
   deck.push([[x,1.58+rise,-w],[x,1.61+rise,0],[x,1.58+rise,w]]);
   stripe.push([[x,.40+rise,-w*.85],[x,.55+rise,-w*.88]]);
  }
  surface(g,hull,navy);surface(g,deck,wood);surface(g,stripe,metal);
  // Rounded and tapered deckhouses with continuous glazing.
  function outline(x,l,w,inset){
   let a=x-l/2+inset*.2,b=x+l/2-inset,hh=w/2-inset*.28;
   return [[a,-hh*.72],[a+.35,-hh],[b-l*.18,-hh],[b-.35,-hh*.6],[b,0],
    [b-.35,hh*.6],[b-l*.18,hh],[a+.35,hh],[a,hh*.72],[a,-hh*.72]];
  }
  function loft(x,l,w,levels,color){
   let rr=levels.map(([y,ins])=>outline(x,l,w,ins).map(([xx,zz])=>[xx,y,zz]));
   surface(g,rr,color);
   let last=rr[rr.length-1],mid=[x,last[0][1],0];
   let v=[],ix=[];for(let p of last)v.push(...p);v.push(...mid);
   for(let i=0;i<last.length-1;i++)ix.push(i,i+1,last.length);
   let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setIndex(ix);geo.computeVertexNormals();mesh(g,geo,color);
  }
  for(const [x,y,l,w,h] of [[-2.0,2.5,16,5.1,1.8],[-3.2,4.25,12.4,4.4,1.65],[-4.2,5.8,8.6,3.55,1.35]]){
   loft(x,l,w,[[y-h/2,0],[y+h/2,.45]],white);
   let low=y-h*.21,high=y+h*.26;
   let a=outline(x,l,w,.18),b=outline(x,l,w,.38);
   surface(g,[a.map(([xx,zz])=>[xx,low,zz*1.012]),b.map(([xx,zz])=>[xx,high,zz*1.012])],glass);
   for(let sg of [-1,1])for(let xx=x-l/2+.8;xx<x+l*.28;xx+=1.55)
    box(g,white,xx,(low+high)/2,sg*(w/2-.055),.055,high-low,.06);
   loft(x,l+.65,w+.34,[[y+h/2,0],[y+h/2+.19,.12]],white);
  }
  box(g,white,-4.8,7.05,0,2.7,.45,2.4);
  tube(g,[[-5,7.1,0],[-5.2,8.5,0],[-5.3,9.3,0]],.085,metal);
  let dome=mesh(g,new T.SphereGeometry(.48,16,12),white);dome.position.set(-4.3,7.5,0);
  for(let sg of [-1,1]){
   let pts=[];
   for(let i=0;i<=24;i++){let p=c.getPoint(i/24),x=p.x,w=Math.max(.02,p.y),yy=2.35+Math.max(0,(x-4)/8)*.55;
    pts.push([x,yy,sg*w*.97]);
    if(i%3===0)tube(g,[[x,yy-.75,sg*w*.97],[x,yy,sg*w*.97]],.035,metal);
   }tube(g,pts,.038,metal);
  }
  return g;
 }
 function z0(){return 0;}
 const out={jet,yacht,templates};cache.set(T,out);return out;
}
root.TACivilCraft=function(T,type){
 const m=models(T);if(type!=='jet'&&type!=='yacht')return null;
 if(!m.templates.has(type))m.templates.set(type,m[type]());
 return m.templates.get(type).clone(true);
};
})(typeof globalThis!=='undefined'?globalThis:this);
