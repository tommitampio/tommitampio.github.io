/* Exterior scenery for road vehicles. */
(function(root){
'use strict';
const kits=new WeakMap();
function kit(T){
 if(kits.has(T))return kits.get(T);
 const materials=new Map(),templates=new Map(),skins=new Map();
 function mat(c,shine=35){let key=c+':'+shine;if(!materials.has(key))materials.set(key,new T.MeshPhongMaterial({color:c,shininess:shine,side:T.DoubleSide}));return materials.get(key);}
 function mesh(g,geo,m,x=0,y=0,z=0){let a=new T.Mesh(geo,m);a.position.set(x,y,z);g.add(a);return a;}
 function box(g,c,x,y,z,a,b,d){return mesh(g,new T.BoxGeometry(a,b,d),mat(c),x,y,z);}
 function line(g,points,r,c){return mesh(g,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),Math.max(8,points.length*3),r,6,false),mat(c));}
 function canvasMat(c,draw){
  let cv=document.createElement('canvas');cv.width=768;cv.height=384;let p=cv.getContext('2d');
  let r=c>>16&255,g=c>>8&255,b=c&255, rgb=f=>'rgb('+[r,g,b].map(n=>Math.min(255,Math.round(n*f))).join(',')+')';
  let gr=p.createLinearGradient(0,0,0,384);for(let [n,f] of [[0,1.3],[.13,1.12],[.45,.95],[.78,.87],[1,.59]])gr.addColorStop(n,rgb(f));p.fillStyle=gr;p.fillRect(0,0,768,384);
  draw(p,rgb);
  let tex=new T.CanvasTexture(cv);if(T.sRGBEncoding)tex.encoding=T.sRGBEncoding;tex.anisotropy=4;
  return new T.MeshPhongMaterial({map:tex,shininess:38,side:T.DoubleSide});
 }
 function polygon(p,pts,fill,stroke){p.beginPath();p.moveTo(...pts[0]);for(let q of pts.slice(1))p.lineTo(...q);p.closePath();p.fillStyle=fill;p.fill();if(stroke){p.lineWidth=3;p.strokeStyle=stroke;p.stroke();}}
 function glass(p,pts){
  let gr=p.createLinearGradient(100,0,580,230);gr.addColorStop(0,'#738e9b');gr.addColorStop(.38,'#304956');gr.addColorStop(1,'#182a34');
  polygon(p,pts,gr,'#263039');
 }
 function skin(kind,col){
  let key=kind+':'+col;if(skins.has(key))return skins.get(key);
  let m=canvasMat(col,(p,rgb)=>{
   if(kind==='cab'){
    glass(p,[[305,30],[611,30],[674,159],[304,159]]);
    polygon(p,[[310,172],[674,172],[680,317],[307,317]],'rgba(20,28,34,.10)','#404a50');
    p.fillStyle='#242d32';p.fillRect(328,193,85,13);p.fillStyle='#a5adb0';p.fillRect(330,193,79,5);
    p.fillStyle=rgb(1.13);p.fillRect(0,236,768,5);p.fillStyle='#3b4347';p.fillRect(0,335,768,12);
   }else if(kind==='jeep'){
    glass(p,[[111,29],[595,29],[661,136],[106,136]]);
    p.fillStyle='#303c43';p.fillRect(355,30,9,108);
    polygon(p,[[106,150],[662,150],[651,303],[113,303]],'rgba(20,28,34,.08)','#3a4345');
    p.fillStyle='#b4b8b2';p.fillRect(152,175,65,6);p.fillRect(420,175,65,6);
    p.fillStyle='#505955';p.fillRect(0,325,768,12);
   }else{
    for(let x=14;x<768;x+=113){
     p.fillStyle='#42484a';p.fillRect(x,0,5,384);p.fillStyle=rgb(1.15);p.fillRect(x+5,0,3,384);
     p.fillStyle='#242e32';p.fillRect(x+1,331,8,11);
    }
    p.fillStyle=rgb(1.14);p.fillRect(0,290,768,6);
   }
  });skins.set(key,m);return m;
 }
 function sidePoly(g,pts,z,m,bounds){
  let shape=new T.Shape();shape.moveTo(...pts[0]);for(let p of pts.slice(1))shape.lineTo(...p);shape.closePath();
  let geo=new T.ShapeGeometry(shape),pos=geo.attributes.position,uv=geo.attributes.uv;
  let [x0,y0,x1,y1]=bounds;
  for(let i=0;i<pos.count;i++)uv.setXY(i,(pos.getX(i)-x0)/(x1-x0),(pos.getY(i)-y0)/(y1-y0));
  for(let s of [-1,1])mesh(g,geo,m,0,0,s*z);
 }
 function van(col){
  let key='van:'+col;if(templates.has(key))return templates.get(key).clone(true);
  let g=new T.Group(),paint=mat(col,55),dark=mat(0x283137),chrome=0x9ca9af;
  // Cross sections follow the roof, bonnet and rounded corners.
  const sec=[[-2.30,1.70,.82],[-2.24,1.91,.91],[-1.95,1.99,.95],[.30,1.99,.95],[.72,1.88,.94],[1.30,1.26,.93],[1.95,1.11,.88],[2.22,1.00,.77],[2.30,.83,.62]];
  function sample(x){
   let i=0;while(i<sec.length-2&&x>sec[i+1][0])i++;
   let a=sec[i],b=sec[i+1],f=Math.max(0,Math.min(1,(x-a[0])/(b[0]-a[0])));
   // Linear roof slopes with smoothed section transitions in the mesh.
   return [a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f];
  }
  const bottom=.31,pow=.32;
  function sideZ(x,y){let [h,w]=sample(x),mid=(h+bottom)/2,v=Math.min(.99999,Math.abs((y-mid)/((h-bottom)/2)));return w*Math.pow(Math.max(0,1-Math.pow(v,2/pow)),pow/2);}
  function surf(rows,m,uvs){
   let v=[],uv=[],ix=[],n=rows[0].length;
   rows.forEach((row,i)=>row.forEach((p,j)=>{v.push(...p);uv.push(...(uvs?uvs[i][j]:[i/(rows.length-1),j/(n-1)]));}));
   for(let i=0;i<rows.length-1;i++)for(let j=0;j<n-1;j++){let a=i*n+j;ix.push(a,a+n,a+1,a+1,a+n,a+n+1);}
   let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals();return mesh(g,geo,m);
  }
  let rows=[];
  for(let i=0;i<=100;i++){let x=-2.3+4.6*i/100,[h,w]=sample(x),mid=(h+bottom)/2,hh=(h-bottom)/2,row=[];
   for(let j=0;j<=48;j++){let a=2*Math.PI*j/48,si=Math.sin(a),co=Math.cos(a);row.push([x,mid+hh*Math.sign(si)*Math.pow(Math.abs(si),pow),w*Math.sign(co)*Math.pow(Math.abs(co),pow)]);}rows.push(row);}
  surf(rows,paint);
  for(let i of [0,100]){
   let row=rows[i],x=row[0][0],h=sample(x)[0],v=[],ix=[];for(let p of row)v.push(...p);v.push(x,(h+bottom)/2,0);
   for(let j=0;j<48;j++)ix.push(j,j+1,49);
   let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setIndex(ix);geo.computeVertexNormals();mesh(g,geo,paint);
  }
  let glass=canvasMat(0x304756,(p)=>{
   let grad=p.createLinearGradient(0,0,680,360);grad.addColorStop(0,'#8fa6b1');grad.addColorStop(.27,'#435c6a');grad.addColorStop(.62,'#293c47');grad.addColorStop(1,'#182a35');p.fillStyle=grad;p.fillRect(0,0,768,384);
   p.fillStyle='rgba(190,213,225,.12)';p.beginPath();p.moveTo(0,40);p.lineTo(768,0);p.lineTo(768,35);p.lineTo(0,112);p.fill();
  });glass.shininess=90;
  for(let sg of [-1,1]){
   function windowPanel(x0,x1,lo,hi){
    let rr=[];for(let i=0;i<=18;i++){let f=i/18,x=x0+(x1-x0)*f,[h]=sample(x),low=lo(f,h),high=hi(f,h),row=[];
     for(let j=0;j<=5;j++){let y=low+(high-low)*j/5;row.push([x,y,sg*(sideZ(x,y)+.012)]);}rr.push(row);}
    surf(rr,glass);
   }
   windowPanel(.04,.96,(f,h)=>1.22,(f,h)=>Math.max(1.24,h-.13));
   windowPanel(-1.92,-.10,(f,h)=>1.25,(f,h)=>h-.14);
   for(let x of [-1.98,-.05,1.07]){
    let pts=[];for(let j=0;j<=8;j++){let y=.55+j*.085;pts.push([x,y,sg*(sideZ(x,y)+.014)]);}line(g,pts,.009,0x41494d);
   }
   for(let x of [.03,-.57])box(g,chrome,x,1.14,sg*(sideZ(x,1.14)+.025),.20,.045,.045);
   line(g,[[-2.12,.62,sg*.91],[-.7,.62,sg*.96],[.8,.62,sg*.95],[2.1,.62,sg*.82]],.036,0x343b40);
   box(g,0x41484a,.91,1.35,sg*1.04,.11,.08,.23);
   let mirror=mesh(g,new T.SphereGeometry(1,18,12),mat(0x434d52),.93,1.38,sg*1.16);mirror.scale.set(.145,.115,.115);
   let mg=mesh(g,new T.SphereGeometry(1,16,10),mat(0x869ca6,90),.805,1.38,sg*1.16);mg.scale.set(.018,.083,.086);
   for(let x of [-1.46,1.43]){
    let tire=mesh(g,new T.CylinderGeometry(.35,.35,.23,28),mat(0x24272a,12),x,.35,sg*.88);tire.rotation.x=Math.PI/2;
    let rim=mesh(g,new T.CylinderGeometry(.23,.23,.035,24),mat(0x667178,65),x,.35,sg*1.006);rim.rotation.x=Math.PI/2;
    for(let j=0;j<5;j++){let a=j*Math.PI*2/5,o=box(g,chrome,x+.12*Math.cos(a),.35+.12*Math.sin(a),sg*1.03,.22,.038,.025);o.rotation.z=a;}
    let arch=mesh(g,new T.TorusGeometry(.387,.025,6,24,Math.PI),mat(0x42494d),x,.35,sg*.966);
   }
  }
  let windshield=[];for(let i=0;i<=18;i++){let x=.72+.68*i/18,[h,w]=sample(x),mid=(h+bottom)/2,hh=(h-bottom)/2,row=[];
   for(let j=0;j<=12;j++){let z=w*(-.82+1.64*j/12),y=mid+hh*Math.pow(1-Math.pow(Math.abs(z/w),2/pow),pow/2);row.push([x,y+.015,z]);}windshield.push(row);}
  surf(windshield,glass);
  function piHalf(){return Math.PI/2;}
  function fascia(rear){
   let cv=document.createElement('canvas');cv.width=768;cv.height=rear?640:320;let p=cv.getContext('2d'),h=cv.height;
   function rect(x,y,w,hh,c){p.fillStyle=c;p.fillRect(x,y,w,hh);}
   function poly(pts,c){p.beginPath();p.moveTo(...pts[0]);for(let q of pts.slice(1))p.lineTo(...q);p.closePath();p.fillStyle=c;p.fill();}
   let gr=p.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#a5afb3');gr.addColorStop(.38,'#778389');gr.addColorStop(1,'#41494d');p.fillStyle=gr;p.fillRect(0,0,768,h);
   if(!rear){
    poly([[14,52],[220,77],[204,143],[18,125]],'#35454f');poly([[754,52],[548,77],[564,143],[750,125]],'#35454f');
    for(let s of [0,1]){p.save();if(s){p.translate(768,0);p.scale(-1,1);}poly([[24,64],[207,84],[197,98],[28,83]],'#d5e6e9');poly([[28,99],[192,113],[180,126],[28,117]],'#899da6');p.restore();}
    poly([[222,68],[546,68],[523,211],[245,211]],'#30383d');
    for(let y=87;y<200;y+=19){rect(248,y,272,4,'#59656a');rect(249,y+4,270,2,'#242a2d');}
    poly([[0,230],[768,230],[754,290],[14,290]],'#333b40');rect(264,247,240,30,'#89969c');
   }else{
    rect(378,0,5,h,'#4b565b');rect(18,34,61,420,'#452e2c');rect(689,34,61,420,'#452e2c');
    rect(25,49,46,360,'#a53b30');rect(697,49,46,360,'#a53b30');
    for(let x of [25,697])for(let y=64;y<400;y+=32)rect(x+4,y,38,5,'#c55d48');
    rect(30,515,708,58,'#343c40');rect(270,390,228,48,'#465156');rect(279,399,210,29,'#9aa6aa');
   }
   let tex=new T.CanvasTexture(cv);if(T.sRGBEncoding)tex.encoding=T.sRGBEncoding;return new T.MeshPhongMaterial({map:tex,shininess:35,side:T.DoubleSide});
  }
  let front=mesh(g,new T.PlaneGeometry(1.24,.49),fascia(false),2.345,.65,0);front.rotation.y=piHalf();
  let back=mesh(g,new T.PlaneGeometry(1.56,1.31),fascia(true),-2.315,1.02,0);back.rotation.y=-piHalf();
  for(let z of [-.57,.57])box(g,col,-.8,2.0,z,2.1,.035,.045);
  templates.set(key,g);return g.clone(true);
 }
 const k={mat,mesh,box,line,skin,sidePoly,van,canvasMat};kits.set(T,k);return k;
}
root.TACivilVan=function(T){return kit(T).van;};
root.TAFinishRoad=function(T,g,type,col,tarp){
 const k=kit(T);col=col||0x55603f;
 if(type==='truck'||type==='tanker'){
  k.sidePoly(g,[[1.55,1],[3.68,1],[3.76,1.55],[3.62,2.05],[3.45,2.92],[1.55,2.95]],1.197,k.skin('cab',col),[1.55,1,3.76,2.95]);
  for(let s of [-1,1]){
   k.box(g,0x32383c,2.54,.99,s*1.16,1.60,.12,.24);
   k.box(g,0x8c969a,1.88,1.94,s*1.23,.27,.055,.05);
   k.box(g,0x465158,3.55,2.25,s*1.39,.14,.32,.19);
   k.box(g,0x87969d,3.44,2.25,s*1.39,.025,.25,.16);
  }
  k.box(g,col,2.50,2.97,0,1.97,.09,2.42);
  if(type==='truck'){
   k.sidePoly(g,[[-3.34,1.33],[1.15,1.33],[1.15,3.09],[-3.34,3.09]],1.204,k.skin('cargo',tarp||0x5c6544),[-3.34,1.33,1.15,3.09]);
  }else{
   for(let x of [-3.1,-1.7,-.3,1.0]){
    let band=k.mesh(g,new T.CylinderGeometry(1.162,1.162,.055,32),k.mat(0x899597,60),x,2.35,0);band.rotation.z=Math.PI/2;
   }
   for(let s of [-1,1])k.line(g,[[-3.2,2.10,s*1.14],[-1.1,2.10,s*1.14],[1.0,2.10,s*1.14]],.035,0xaab3b4);
  }
 }else if(type==='jeep'){
  k.sidePoly(g,[[-2.2,.55],[2.2,.55],[2.25,.95],[2.05,1.28],[.7,1.36],[.5,1.98],[-1.45,2],[-1.55,1.4],[-2.2,1.35]],1.072,k.skin('jeep',col),[-2.2,.55,2.25,2]);
  for(let s of [-1,1])k.box(g,0x3c474c,0,.56,s*1.07,3.95,.09,.07);
 }
};
root.TAMakeCivilVan=function(T,col){return kit(T).van(col);};
})(typeof globalThis!=='undefined'?globalThis:this);
/* Civil cargo vehicle exterior. Other vehicle types keep their previous finish. */
(function(root){
'use strict';
const previous=root.TAFinishRoad;
root.TAFinishRoad=function(T,g,type,col,tarp){
 if(type!=='truck'){return previous(T,g,type,col,tarp);}
 const b=root.TACivilSurfaceBatch(T);
 const body=col||0x68725d, cargo=tarp||0x626e61, trim=0x343b3e, steel=0x899597, glass=0x344c5a;
 // The exterior shells overlap the original panels by a few centimetres.
 b.round(body,2.64,1.98,0,2.18,1.94,2.44,.12);
 b.round(body,2.53,2.96,0,2.13,.14,2.46,.06);
 b.round(trim,3.82,1.22,0,.18,.28,2.46,.05,'metal');
 b.box(trim,3.84,1.74,0,.06,.65,1.36,'rubber');
 for(let i=0;i<5;i++)b.box(steel,3.88,1.49+i*.115,0,.04,.027,1.24,'metal');
 b.quad(trim,[[3.85,2.06,-1.13],[3.85,2.06,1.13],[3.85,2.83,1.10],[3.85,2.83,-1.10]],'rubber');
 for(let s of [-1,1]){
  let lo=s<0?-1.04:.055,hi=s<0?-.055:1.04;
  b.quad(glass,[[3.87,2.15,lo],[3.87,2.15,hi],[3.87,2.76,hi],[3.87,2.76,lo]],'glass');
  b.box(0xd0d5c6,3.90,1.70,s*.91,.06,.25,.34,'glass');
  b.box(trim,2.60,2.48,s*1.235,1.75,.79,.05,'rubber');
  b.box(glass,2.60,2.49,s*1.265,1.60,.65,.035,'glass');
  b.box(body,2.80,2.48,s*1.29,.055,.72,.035);
  b.box(trim,2.62,1.85,s*1.235,1.88,.025,.035,'metal');
  b.box(steel,2.00,1.96,s*1.26,.27,.055,.065,'metal');
  b.box(trim,2.38,1.02,s*1.25,1.55,.13,.28,'metal');
  b.rod(steel,[3.53,2.42,s*1.22],[3.57,2.40,s*1.48],.035);
  b.round(trim,3.57,2.39,s*1.49,.18,.39,.19,.04,'rubber');
  b.box(glass,3.47,2.39,s*1.49,.03,.30,.15,'glass');
 }
 // Pressed cargo panels and a raised rim give the bed depth from oblique views.
 b.round(cargo,-1.095,2.20,0,4.49,1.79,2.44,.09);
 for(let s of [-1,1]){
  b.box(trim,-1.095,1.38,s*1.24,4.45,.13,.10,'metal');
  b.box(cargo,-1.095,3.10,s*1.23,4.52,.12,.13);
  for(let i=0;i<9;i++){
   let x=-3.22+i*.53;
   b.box(cargo,x,2.23,s*1.24,.095,1.60,.115);
   b.box(steel,x,1.49,s*1.31,.10,.08,.04,'metal');
  }
  for(let x of [-2.9,-1.5,0,.9])b.box(0xb9a367,x,1.57,s*1.31,.24,.055,.025);
 }
 b.box(0x596257,-1.095,3.125,0,4.22,.025,2.18);
 b.box(trim,-3.36,1.34,0,.12,.17,2.45,'metal');
 let shell=b.finish();g.add(shell);
};
})(typeof globalThis!=='undefined'?globalThis:this);
