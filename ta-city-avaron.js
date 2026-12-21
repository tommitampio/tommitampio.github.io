/* Avaron S8: textured 3D scenery for the daytime city level. */
(function(root){
'use strict';
const profile=[[37,301],[41,257],[45,216],[49,210],[53,206],[57,203],[61,201],[65,199],[69,196],[73,194],[77,193],[81,191],[85,189],[89,187],[93,186],[97,185],[101,184],[105,182],[109,181],[113,180],[117,179],[121,178],[125,177],[129,176],[133,176],[137,175],[141,174],[145,173],[149,173],[153,172],[157,171],[161,170],[165,170],[169,169],[173,169],[177,168],[181,168],[185,167],[189,167],[193,166],[197,166],[201,165],[205,165],[209,165],[213,164],[217,164],[221,163],[225,163],[229,163],[233,162],[237,162],[241,162],[245,162],[249,161],[253,161],[257,161],[261,161],[265,160],[269,160],[273,160],[277,160],[281,160],[285,160],[289,160],[293,160],[297,159],[301,157],[305,154],[309,152],[313,149],[317,147],[321,144],[325,142],[329,139],[333,137],[337,135],[341,132],[345,130],[349,128],[353,126],[357,124],[361,124],[365,119],[369,117],[373,115],[377,113],[381,111],[385,110],[389,108],[393,106],[397,104],[401,103],[405,101],[409,100],[413,99],[417,98],[421,97],[425,96],[429,95],[433,94],[437,94],[441,93],[445,92],[449,92],[453,91],[457,91],[461,90],[465,90],[469,90],[473,89],[477,89],[481,89],[485,89],[489,88],[493,88],[497,88],[501,88],[505,88],[509,88],[513,88],[517,88],[521,88],[525,88],[529,88],[533,88],[537,88],[541,88],[545,88],[549,88],[553,88],[557,88],[561,89],[565,89],[569,89],[573,89],[577,90],[581,90],[585,90],[589,91],[593,91],[597,91],[601,92],[605,92],[609,92],[613,93],[617,93],[621,94],[625,94],[629,95],[633,95],[637,96],[641,96],[645,94],[649,92],[653,90],[657,89],[661,89],[665,89],[669,89],[673,103],[677,104],[681,105],[685,106],[689,107],[693,109],[697,110],[701,112],[705,113],[709,115],[713,117],[717,118],[721,120],[725,122],[729,124],[733,125],[737,127],[741,129],[745,131],[749,133],[753,135],[757,137],[761,139],[765,141],[769,143],[773,145],[777,147],[781,149],[785,152],[789,154],[793,155],[797,157],[801,157],[805,158],[809,159],[813,159],[817,159],[821,160],[825,160],[829,160],[833,161],[837,161],[841,161],[845,161],[849,162],[853,162],[857,163],[861,164],[865,174],[869,184],[873,230],[877,265]];
const cache=new WeakMap();
root.TACityAvaron=function(T){
 let entry=cache.get(T);
 if(!entry){
  const clamp=x=>Math.max(0,Math.min(1,x)), smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
  const tex=new T.TextureLoader().load('ta-v3-avaron-side.webp');
  if(T.sRGBEncoding)tex.encoding=T.sRGBEncoding;tex.anisotropy=4;
  const sideMat=new T.MeshBasicMaterial({map:tex,alphaTest:.47,side:T.DoubleSide});
  const paint=new T.MeshPhongMaterial({color:0x172b52,specular:0x0b1321,shininess:18,side:T.DoubleSide});
  const topTex=new T.TextureLoader().load('ta-v3-avaron-top.webp');
  if(T.sRGBEncoding)topTex.encoding=T.sRGBEncoding;
  const topPaint=new T.MeshBasicMaterial({map:topTex,side:T.DoubleSide});
  const glass=new T.MeshPhongMaterial({color:0x182b3b,specular:0x101c28,shininess:20,side:T.DoubleSide});
  const seal=new T.MeshPhongMaterial({color:0x101b2c,shininess:30,side:T.DoubleSide});
  const chrome=new T.MeshPhongMaterial({color:0xa7b6c8,specular:0xffffff,shininess:95,side:T.DoubleSide});
  const dark=new T.MeshPhongMaterial({color:0x17202b,shininess:28,side:T.DoubleSide});
  const tire=new T.MeshPhongMaterial({color:0x25272a,shininess:12});
  const white=new T.MeshPhongMaterial({color:0xd9edff,emissive:0x344c66,shininess:70,side:T.DoubleSide});
  const red=new T.MeshPhongMaterial({color:0xa81720,emissive:0x310509,shininess:65,side:T.DoubleSide});
  const model=new T.Group();
  function mesh(g,m,shadow=true){let o=new T.Mesh(g,m);o.castShadow=shadow;o.receiveShadow=false;model.add(o);return o;}
  function grid(rows,mat,uvs){
   let p=[],uv=[],ix=[],n=rows[0].length;
   rows.forEach((r,i)=>r.forEach((v,j)=>{p.push(...v);if(uvs)uv.push(...uvs[i][j]);}));
   for(let i=0;i<rows.length-1;i++)for(let j=0;j<n-1;j++){
    let a=i*n+j;ix.push(a,a+n,a+1,a+1,a+n,a+n+1);
   }
   let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));
   if(uvs)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return mesh(g,mat);
  }
  const p0=94,p1=869, scale=4.8/(p1-p0), gy=350;
  const X=p=>2.4-(p-p0)*scale-.18*smooth((145-p)/51)+.12*smooth((p-820)/49), Y=p=>(gy-p)*scale;
  // Smooth subpixel steps in the sampled roofline before computing normals.
  const heights=profile.map((q,i)=>{
   let sum=0,w=0;for(let j=Math.max(0,i-4);j<=Math.min(profile.length-1,i+4);j++){
    let k=Math.exp(-.5*((j-i)/1.8)**2);sum+=profile[j][1]*k;w+=k;
   }return sum/w;
  });
  function top(p){
   let i=0;while(i<profile.length-2&&profile[i+1][0]<p)i++;
   let a=profile[i],b=profile[i+1],t=clamp((p-a[0])/(b[0]-a[0]));
   let l=heights[Math.max(0,i-1)],r=heights[Math.min(heights.length-1,i+2)];
   let m=heights[i],n=heights[i+1];
   return Y(.5*((2*m)+(-l+n)*t+(2*l-5*m+4*n-r)*t*t+(-l+3*m-3*n+r)*t*t*t));
  }
  function width(x,y){
   let end=smooth((Math.abs(x)-1.96)/.44);
   let roof=smooth((y-.94)/.55);
   return .95-.17*end-.29*roof;
  }
  // The shop illustration is projected onto curved side surfaces.
  let ps=[];for(let i=0;i<=150;i++)ps.push(p0+(p1-p0)*i/150);
  for(let sg of [-1,1]){
   let rows=[],uv=[];
   for(let p of ps){
    let x=X(p),h=top(p),r=[],u=[];
    for(let j=0;j<=12;j++){
     let y=h*j/12,py=gy-y/scale;
     r.push([x,y,sg*width(x,y)]);
     u.push([(p-35)/846,1-(py-84)/267]);
    }
    rows.push(r);uv.push(u);
   }grid(rows,sideMat,uv);
  }
  function topPt(p,f,off=0){let x=X(p),y=top(p),w=width(x,y);
   let curve=.18*smooth((145-p)/51)-.12*smooth((p-820)/49);
   return [x+curve*(1-f*f),y+.025*(1-f*f)+off,w*f];}
  let fs=[-1,-.66,-.33,0,.33,.66,1];
  grid(ps.map(p=>fs.map(f=>topPt(p,f))),topPaint,
   ps.map(p=>fs.map(f=>[(p-p0)/(p1-p0),(f+1)/2])));
  function glassPanel(a,b){
   let rr=[];for(let i=0;i<=20;i++){let p=a+(b-a)*i/20;
    rr.push([-.88,-.65,0,.65,.88].map(f=>topPt(p,f,.007)));}
   grid(rr,seal);
   rr=[];for(let i=0;i<=20;i++){let p=a+3+(b-a-6)*i/20;
    rr.push([-.83,-.55,0,.55,.83].map(f=>topPt(p,f,.012)));}
   grid(rr,glass);
  }
  glassPanel(310,446);glassPanel(682,801);
  function faceX(sg,z,y){
   let p=sg>0?p0:p1,edge=X(p),w=width(edge,y),f=clamp(Math.abs(z)/w);
   return edge+sg*(sg>0?.18:.12)*(1-f*f);
  }
  function fasciaTexture(rear){
   let c=document.createElement('canvas');c.width=768;c.height=384;let g=c.getContext('2d');
   g.scale(1.5,1.5);
   function grad(y0,y1,stops){let d=g.createLinearGradient(0,y0,0,y1);
    stops.forEach(([p,col])=>d.addColorStop(p,col));return d;}
   function shape(points,fill){g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=fill;g.fill();}
   g.fillStyle=grad(0,256,[[0,'#2d4d85'],[.12,'#233e70'],[.38,'#172d55'],[.60,'#294577'],[.76,'#172847'],[1,'#0d1729']]);g.fillRect(0,0,512,256);
   g.fillStyle=grad(0,27,[[0,'rgba(155,189,228,.45)'],[1,'rgba(70,102,150,0)']]);g.fillRect(0,0,512,27);
   const chromeG=grad(25,190,[[0,'#d7e5f1'],[.13,'#6d8199'],[.27,'#c7d6e4'],[.52,'#54697d'],[.74,'#b4c6d6'],[1,'#58697b']]);
   if(!rear){
    shape([[174,34],[338,34],[353,49],[342,163],[327,183],[185,183],[170,164],[159,50]],chromeG);
    shape([[178,42],[334,42],[344,52],[334,159],[322,173],[190,173],[178,157],[168,53]],'#101823');
    g.save();g.clip(); // The vertical fins are inset within the chrome surround.
    for(let x=184;x<333;x+=9){g.fillStyle=grad(46,170,[[0,'#63798f'],[.20,'#b6c7d8'],[.54,'#43566c'],[1,'#77899d']]);g.fillRect(x,47,2.4,121);}
    g.restore();
    for(let flip of [false,true]){g.save();if(flip){g.translate(512,0);g.scale(-1,1);}
     shape([[6,40],[154,32],[160,45],[142,76],[19,85],[8,70]],chromeG);
     shape([[10,44],[150,36],[152,45],[138,70],[22,78],[13,66]],'#152638');
     shape([[17,49],[142,41],[134,52],[28,62]],'#7898b7');
     shape([[21,53],[140,45],[132,50],[30,60]],'#e0f3ff');
     shape([[30,68],[125,59],[136,53],[132,64],[32,74]],'#b6dfff');
     shape([[19,133],[111,127],[148,154],[143,202],[22,208],[10,189]],'#101a29');
     shape([[24,141],[35,143],[39,193],[132,190],[139,198],[24,203]],chromeG);
     for(let y=150;y<190;y+=7){g.fillStyle='#344357';g.fillRect(43,y,82,2);}
     g.restore();
    }
    shape([[166,199],[346,199],[335,229],[177,229]],'#0c1421');
    for(let y=204;y<225;y+=5){g.fillStyle='#40516a';g.fillRect(181,y,150,1.5);}
   }else{
    for(let flip of [false,true]){g.save();if(flip){g.translate(512,0);g.scale(-1,1);}
     shape([[6,41],[150,48],[171,69],[151,87],[10,79]],'#300f1b');
     shape([[12,47],[143,54],[157,66],[21,61]],'#d93037');
     shape([[18,51],[139,58],[147,63],[22,57]],'#ff8975');
     shape([[20,68],[151,73],[139,79],[22,74]],'#f33c36');g.restore();
    }
    shape([[196,102],[316,102],[307,141],[205,141]],'#18243a');
    shape([[10,195],[502,195],[487,236],[25,236]],'#111c2c');
   }
   g.fillStyle=grad(230,246,[[0,'#71869d'],[.45,'#adbdcb'],[1,'#2c3b50']]);g.fillRect(24,234,464,3);
   let t=new T.CanvasTexture(c);if(T.sRGBEncoding)t.encoding=T.sRGBEncoding;
   return new T.MeshBasicMaterial({map:t,side:T.DoubleSide});
  }
  function endFace(sg){
   let p=sg>0?p0:p1,h=top(p),edge=X(p),rows=[],uv=[];
   for(let i=0;i<=32;i++){let f=-1+2*i/32,r=[],u=[];
    for(let j=0;j<=12;j++){let v=j/12,y=.23+(h-.23)*v+.025*(1-f*f)*v,
      z=width(edge,y)*f,x=faceX(sg,z,y);r.push([x,y,z]);u.push([sg>0?i/32:1-i/32,v]);}
    rows.push(r);uv.push(u);
   }grid(rows,fasciaTexture(sg<0),uv);
  }endFace(1);endFace(-1);
  // Tire tread gives the textured wheel silhouettes real depth.
  for(let p of [238,733])for(let sg of [-1,1]){
   let o=mesh(new T.CylinderGeometry(.365,.365,.21,32),tire);
   o.rotation.x=Math.PI/2;o.position.set(X(p),.365,sg*.827);
  }
  entry=model;cache.set(T,entry);
 }
 return entry.clone(true);
};
})(typeof globalThis!=='undefined'?globalThis:this);
