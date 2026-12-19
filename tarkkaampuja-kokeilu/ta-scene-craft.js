/* Civilian models used in the game's life scenes. */
(function(root){
'use strict';
const kits=new WeakMap();
root.TASceneCraft=function(T,key){
 let k=kits.get(T);if(!k){k=makeKit(T);kits.set(T,k);}
 return k.get(key);
};
function makeKit(T){
 const mats=new Map(),templates=new Map(),pi=Math.PI;
 function mat(c,shine=42){let id=c+':'+shine;if(!mats.has(id))mats.set(id,new T.MeshPhongMaterial({color:c,shininess:shine,side:T.DoubleSide}));return mats.get(id);}
 function mesh(g,geo,c,x=0,y=0,z=0,shine=42){let m=new T.Mesh(geo,mat(c,shine));m.position.set(x,y,z);g.add(m);return m;}
 function box(g,c,x,y,z,a,b,d){return mesh(g,new T.BoxGeometry(a,b,d),c,x,y,z);}
 function oval(g,c,x,y,z,a,b,d){let m=mesh(g,new T.SphereGeometry(1,28,16),c,x,y,z);m.scale.set(a,b,d);return m;}
 function rod(g,c,a,b,r=.025,r2=r){let p=new T.Vector3(...a),q=new T.Vector3(...b),v=q.clone().sub(p);let m=mesh(g,new T.CylinderGeometry(r2,r,v.length(),10),c);m.position.copy(p).addScaledVector(v,.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return m;}
 function tube(g,c,pts,r=.025){return mesh(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),Math.max(14,pts.length*4),r,7,false),c);}
 function tor(g,c,x,y,z,r,t){return mesh(g,new T.TorusGeometry(r,t,8,36),c,x,y,z);}
 function surface(g,rows,c){let v=[],idx=[],n=rows[0].length;for(let row of rows)for(let p of row)v.push(...p);for(let i=0;i<rows.length-1;i++)for(let j=0;j<n-1;j++){let a=i*n+j;idx.push(a,a+n,a+1,a+1,a+n,a+n+1);}let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setIndex(idx);geo.computeVertexNormals();return mesh(g,geo,c);}
 function poly(g,pts,c){let v=[];for(let p of pts)v.push(...p);let idx=[];for(let i=1;i<pts.length-1;i++)idx.push(0,i,i+1);let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setIndex(idx);geo.computeVertexNormals();return mesh(g,geo,c);}
 const rubber=0x202528,metal=0xa9b4ba,glass=0x263e4d,seat=0x473c35,white=0xe0e5e3,navy=0x203b57,wood=0xb58a5b;
 function wheel(g,x,y,z,r,w,spokes=false){
  let tire=mesh(g,new T.CylinderGeometry(r,r,w,28),rubber,x,y,z);tire.rotation.x=pi/2;
  for(let sg of [-1,1]){
   let zz=z+sg*(w/2+.005),rim=mesh(g,new T.CylinderGeometry(r*.66,r*.66,.018,24),metal,x,y,zz);rim.rotation.x=pi/2;
   let inset=mesh(g,new T.CylinderGeometry(r*.49,r*.49,.02,20),0x434d52,x,y,zz+sg*.012);inset.rotation.x=pi/2;
   if(spokes)for(let i=0;i<5;i++){let a=2*pi*i/5,m=box(g,metal,x+Math.cos(a)*r*.34,y+Math.sin(a)*r*.34,zz+sg*.026,r*.53,r*.095,.018);m.rotation.z=a;}
   let hub=mesh(g,new T.CylinderGeometry(r*.17,r*.17,.026,14),metal,x,y,zz+sg*.025);hub.rotation.x=pi/2;
  }
 }
 function hull(g,sections,top,depth,base,stripe){
  let c=new T.CatmullRomCurve3(sections.map(([x,w])=>new T.Vector3(x,w,0))),rows=[],deck=[],bands=[[],[]];
  for(let i=0;i<=48;i++){
   let p=c.getPoint(i/48),x=p.x,w=Math.max(.012,p.y),rise=Math.max(0,(i/48-.68)/.32)*top*.24,y=top+rise;
   rows.push([[x,y,-w],[x,y-depth*.55,-w*.94],[x,y-depth,-w*.45],[x,y-depth*1.12,0],[x,y-depth,w*.45],[x,y-depth*.55,w*.94],[x,y,w]]);
   deck.push([[x,y+.012,-w],[x,y+.035,0],[x,y+.012,w]]);
   for(let j=0;j<2;j++){let sg=j?1:-1;bands[j].push([[x,y-depth*.27,sg*(w*.974+.006)],[x,y-depth*.37,sg*(w*.96+.006)]]);}
  }
  surface(g,rows,base);surface(g,deck,white);for(let b of bands)surface(g,b,stripe);
  let [x,w]=sections[0];poly(g,[[x,top,-w],[x,top,w],[x,top-depth*.6,w*.9],[x,top-depth*1.12,0],[x,top-depth*.6,-w*.9]],base);
  return c;
 }
 function rail(g,curve,top,sideScale=1){
  for(let sg of [-1,1]){let pts=[];for(let i=0;i<=16;i++){let p=curve.getPoint(i/16),y=top+Math.max(0,(i/16-.68)/.32)*top*.24,z=sg*p.y*.94*sideScale;
   pts.push([p.x,y+.38,z]);if(i%3===0)rod(g,metal,[p.x,y,z],[p.x,y+.38,z],.018);}
   tube(g,metal,pts,.019);
  }
 }
 function bike(){
  let g=new T.Group(),red=0xb8372d;
  for(let x of [-.55,.55]){
   tor(g,rubber,x,.37,0,.33,.034);tor(g,metal,x,.37,0,.302,.013);
   rod(g,metal,[x,.37,-.065],[x,.37,.065],.035);
   for(let i=0;i<18;i++){let a=i*2*pi/18;rod(g,metal,[x,.37,(i%2?.035:-.035)],[x+.292*Math.cos(a),.37+.292*Math.sin(a),0],.0045);}
   let f=mesh(g,new T.TorusGeometry(.36,.018,6,26,pi*.76),red,x,.37,0);f.rotation.z=pi*.14;
  }
  let A=[-.55,.37,0],B=[0,.37,0],C=[-.14,.86,0],D=[.39,.86,0];
  for(let [a,b,r] of [[A,B,.022],[A,C,.023],[B,C,.028],[B,D,.03],[C,D,.028],[D,[.55,.37,0],.023]])rod(g,red,a,b,r);
  rod(g,metal,C,[-.17,.97,0],.017);oval(g,seat,-.2,.98,0,.15,.035,.075);
  rod(g,metal,D,[.46,1.05,0],.018);tube(g,metal,[[.42,1.02,-.26],[.46,1.05,-.15],[.46,1.05,.15],[.42,1.02,.26]],.017);
  for(let z of [-.23,.23])rod(g,rubber,[.42,1.02,z-.05],[.42,1.02,z+.05],.026);
  tor(g,metal,0,.37,.07,.105,.018);rod(g,metal,[0,.37,.09],[.12,.28,.1],.018);box(g,rubber,.12,.28,.15,.11,.035,.13);
  tube(g,0x353a3b,[[.44,1.03,.04],[.58,.85,.07],[.48,.65,.06]],.007);return g;
 }
 function scooter(){
  let g=new T.Group(),green=0x288b68;
  box(g,0x394147,0,.15,0,.94,.085,.20);box(g,green,0,.20,0,.84,.025,.17);
  for(let x of [-.45,.48]){wheel(g,x,.11,0,.105,.065);let f=mesh(g,new T.TorusGeometry(.13,.022,6,24,pi*.8),green,x,.11,0);f.rotation.z=.3;}
  rod(g,0x39444a,[.46,.14,0],[.40,1.04,0],.035,.025);
  rod(g,metal,[.42,.84,0],[.40,1.04,0],.027);
  rod(g,rubber,[.40,1.04,-.24],[.40,1.04,.24],.025);
  oval(g,0xffe6aa,.46,.88,0,.065,.045,.055);box(g,0x9e2c26,-.49,.18,0,.065,.035,.1);
  tube(g,rubber,[[.39,1.02,.03],[.35,.8,.06],[.44,.35,.04]],.009);return g;
 }
 function kayak(){
  let g=new T.Group(),c=hull(g,[[-2.1,.015],[-1.55,.23],[0,.32],[1.55,.22],[2.1,.012]],.18,.19,0xe4a42c,0x815b24);
  let ring=tor(g,rubber,0,.225,0,.25,.035);ring.rotation.x=pi/2;ring.scale.set(1.65,1,1);
  oval(g,0x303436,0,.22,0,.36,.025,.20);box(g,seat,-.22,.27,0,.13,.09,.31);
  rod(g,0x373c3d,[-.9,.45,.5],[.9,.55,-.5],.022);
  for(let sg of [-1,1]){let p=oval(g,0xb9372c,sg*1.02,.5+sg*.05,-sg*.57,.28,.025,.105);p.rotation.y=.5;}
  return g;
 }
 function jetski(){
  let g=new T.Group();hull(g,[[-1.4,.33],[-.9,.54],[.25,.55],[1.08,.32],[1.42,.015]],.43,.34,0xe5a92a,0x303d45);
  oval(g,0x34434a,.48,.48,0,.72,.26,.40);oval(g,0xe4ad30,.60,.59,0,.53,.18,.33);
  oval(g,seat,-.49,.59,0,.61,.16,.22);rod(g,metal,[.26,.59,0],[.34,.92,0],.036);
  rod(g,rubber,[.34,.92,-.31],[.34,.92,.31],.026);
  for(let s of [-1,1])box(g,0x3e474b,-.53,.45,s*.40,1.35,.06,.17);return g;
 }
 function openCar(classic){
  let g=new T.Group(),paint=classic?0x2d61a0:0xb62b28;
  // Lower body, shaped longitudinal sections and a recessed open cabin.
  let sections=[[-2.18,.68,.71],[-2.08,.84,.83],[-1.5,.91,.94],[-.9,.92,.94],[.30,.92,.92],[1.22,.89,.86],[1.93,.79,.78],[2.18,.66,.67]];
  let curve=new T.CatmullRomCurve3(sections.map(([x,w,h])=>new T.Vector3(x,w,h))),rows=[];
  for(let i=0;i<=72;i++){let p=curve.getPoint(i/72),x=p.x,w=p.y,y=p.z;
   rows.push([[x,y,-w*.86],[x,y-.08,-w],[x,.43,-w*.97],[x,.29,-w*.76],[x,.28,0],[x,.29,w*.76],[x,.43,w*.97],[x,y-.08,w],[x,y,w*.86]]);
  }surface(g,rows,paint);
  for(let sg of [-1,1]){
   let pts=[];for(let i=0;i<=28;i++){let p=curve.getPoint(i/28);pts.push([p.x,p.z-.15,sg*(p.y+.008)]);}tube(g,metal,pts,.014);
   for(let x of [-1.40,1.37]){
    wheel(g,x,.35,sg*.86,.34,.21,true);
    let arch=mesh(g,new T.TorusGeometry(.367,.026,7,30,pi),paint,x,.35,sg*.91);
   }
   box(g,metal,-.46,.85,sg*.917,.22,.036,.035);
  }
  // Bonnet, boot and narrow cockpit sills.
  for(let range of [[0,18],[45,72]]){let rr=rows.slice(range[0],range[1]+1).map(row=>{
   let a=row[0],b=row[row.length-1];return [a,[(a[0]),a[1]+.028,0],b];
  });surface(g,rr,paint);}
  for(let sg of [-1,1]){
   let rr=rows.slice(18,46).map(row=>{let a=sg<0?row[0]:row[row.length-1];return [a,[a[0],a[1]-.02,sg*.74]];});
   surface(g,rr,paint);
  }
  for(let row of [rows[0],rows[rows.length-1]])poly(g,row,paint);
  if(classic){
   for(let sg of [-1,1]){oval(g,metal,2.14,.66,sg*.51,.07,.16,.17);oval(g,0xd7e3df,2.19,.66,sg*.51,.055,.12,.13);}
  }
  box(g,0x262d30,-.45,.79,0,1.56,.10,1.54);
  for(let sg of [-1,1]){
   oval(g,seat,-.62,.88,sg*.36,.32,.11,.24);
   let back=oval(g,seat,-.91,1.05,sg*.36,.10,.26,.24);back.rotation.z=.14;
   oval(g,seat,-.93,1.25,sg*.36,.085,.10,.17);
  }
  poly(g,[[.48,.91,-.76],[.48,.91,.76],[.18,1.34,.69],[.18,1.34,-.69]],glass);
  tube(g,metal,[[.48,.92,-.77],[.18,1.35,-.69],[.18,1.35,.69],[.48,.92,.77]],.028);
  let steering=tor(g,rubber,.04,1.03,.35,.135,.021);steering.rotation.y=pi/2-.35;
  for(let sg of [-1,1]){
   oval(g,0xd4e1df,2.13,.63,sg*.48,.055,.10,.22);
   box(g,0xa6362c,-2.16,.65,sg*.48,.045,.10,.29);
  }
  box(g,metal,2.18,.42,0,.08,.08,1.32);box(g,metal,-2.18,.43,0,.08,.08,1.4);
  return g;
 }
 function motorboat(){
  let g=new T.Group(),c=hull(g,[[-3.4,1.02],[-2,1.15],[.3,1.15],[2,.75],[3.6,.02]],.70,.96,white,navy);
  rail(g,c,.70);
  box(g,wood,-1.2,.74,0,3.8,.06,1.8);
  box(g,white,.38,1.04,0,.92,.61,1.45);
  poly(g,[[.91,1.35,-.76],[.91,1.35,.76],[.67,1.87,.69],[.67,1.87,-.69]],glass);
  tube(g,metal,[[.91,1.34,-.78],[.67,1.88,-.71],[.67,1.88,.71],[.91,1.34,.78]],.027);
  for(let sg of [-1,1]){oval(g,seat,-1.35,.94,sg*.5,.34,.12,.28);oval(g,seat,-1.62,1.16,sg*.5,.10,.24,.28);}
  box(g,0x343b40,-3.50,.66,0,.48,.67,.47);box(g,0x343b40,-3.57,.14,0,.18,.60,.16);
  return g;
 }
 function sailboat(){
  let g=new T.Group(),c=hull(g,[[-6,1.25],[-4,1.68],[0,1.7],[3.6,1.12],[6.8,.02]],1.52,1.6,white,navy);
  rail(g,c,1.52);box(g,wood,-1,1.56,0,8.5,.08,2.65);
  box(g,white,-1.55,1.91,0,3.65,.68,2.18);
  for(let sg of [-1,1])box(g,glass,-1.55,2.02,sg*1.105,3.1,.23,.035);
  rod(g,metal,[.6,1.56,0],[.6,13,0],.09,.045);rod(g,metal,[.6,3.15,0],[-4.7,3.15,0],.06);
  function sail(a,b,c,bulge){
   let rows=[];for(let i=0;i<=22;i++){let f=i/22,row=[];for(let j=0;j<=12;j++){let v=j/12;
    let x=(1-f)*((1-v)*a[0]+v*b[0])+f*c[0],y=(1-f)*((1-v)*a[1]+v*b[1])+f*c[1];
    row.push([x,y,bulge*Math.sin(pi*v)*Math.sin(pi*f)]);}rows.push(row);}surface(g,rows,0xf1eee1);
  }
  sail([.48,3.27],[-4.65,3.27],[.48,12.7],.42);sail([.91,2.15],[5.9,1.89],[.76,12.0],.32);
  // Subtle sewn panels on both sails.
  for(let f of [.18,.36,.54,.72,.86]){
   for(let [a,b,c,bulge] of [[[.48,3.27],[-4.65,3.27],[.48,12.7],.42],[[.91,2.15],[5.9,1.89],[.76,12.0],.32]]){
    let pts=[];for(let j=0;j<=10;j++){let v=j/10;
     let x=(1-f)*((1-v)*a[0]+v*b[0])+f*c[0],y=(1-f)*((1-v)*a[1]+v*b[1])+f*c[1];
     pts.push([x,y,bulge*Math.sin(pi*v)*Math.sin(pi*f)+.008]);
    }tube(g,0xd4d0c3,pts,.009);
   }
  }
  rod(g,metal,[.6,12.9,0],[6.7,1.8,0],.012);rod(g,metal,[.6,12.9,0],[-5.7,1.7,0],.012);
  for(let sg of [-1,1])rod(g,metal,[.6,10,0],[.1,1.6,sg*1.58],.012);return g;
 }
 function heli(){
  let g=new T.Group();
  oval(g,0x9aa5a9,.2,1.55,0,2.50,1.25,1.15);
  rod(g,0x929da2,[-1.7,1.95,0],[-7.55,1.95,0],.43,.16);
  poly(g,[[-7.65,1.95,-.07],[-6.85,2.05,-.07],[-7.2,3.55,-.07],[-7.7,3.4,-.07]],0xe58427);
  box(g,0x9ba5a8,-6.8,1.98,0,1.2,.075,1.6);
  for(let sg of [-1,1]){
   tube(g,metal,[[-1.5,.13,sg*1.08],[1.55,.13,sg*1.08],[2.16,.29,sg*1.08]],.055);
   for(let x of [-.9,1.1])rod(g,0x4b5559,[x,.15,sg*1.08],[x,.69,sg*.83],.04);
  }
  rod(g,metal,[0,2.65,0],[0,3.18,0],.11);
  for(let i=0;i<4;i++){let a=i*pi/2+.24,m=box(g,0x42494d,2.7*Math.cos(a),3.18,2.7*Math.sin(a),5.4,.045,.22);m.position.set(0,3.18,0);m.rotation.y=a; m.translateX(2.7);}
  let hub=mesh(g,new T.CylinderGeometry(.13,.13,.12,16),metal,0,3.22,0);
  let vent=oval(g,0x657277,-.55,2.72,0,1.13,.28,.55);
  for(let sg of [-1,1]){let outlet=mesh(g,new T.CylinderGeometry(.13,.15,.3,18),rubber,-1.34,2.75,sg*.38);outlet.rotation.z=pi/2;}
  tor(g,metal,-7.35,2.52,.12,.46,.035);
  for(let i=0;i<4;i++){let a=i*pi/2+.2,m=box(g,0x454e52,-7.35+.23*Math.cos(a),2.52+.23*Math.sin(a),.13,.47,.055,.045);m.rotation.z=a;}
  root.TAPhotoAir(T,g);return g;
 }
 function jet(){let g=root.TACivilCraft(T,'jet');g.scale.set(.65,.70,.65);g.position.y=.48;
  for(let x of [-.7,3.0]){rod(g,metal,[x,1.1,0],[x,.25,0],.04);wheel(g,x,.17,0,.17,.13);}
  let wrapper=new T.Group();wrapper.add(g);return wrapper;
 }
 function superyacht(){let g=root.TACivilCraft(T,'yacht');g.scale.set(1.08,1.15,.84);return g;}
 const builders={bike,scooter,kayak,jetski,car:()=>openCar(false),classic:()=>openCar(true),mboat:motorboat,yacht:sailboat,heli,jet,superyacht};
 return {get(key){if(!builders[key])return null;if(!templates.has(key))templates.set(key,builders[key]());return templates.get(key).clone(true);}};
}
})(typeof globalThis!=='undefined'?globalThis:this);
