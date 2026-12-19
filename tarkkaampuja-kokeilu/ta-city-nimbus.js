/* Avaron S8: textured 3D scenery for the daytime city level. */
(function(root){
'use strict';
const profile=[[43,321],[47,317],[51,234],[55,230],[59,225],[63,223],[67,215],[71,206],[75,200],[79,197],[83,193],[87,191],[91,188],[95,186],[99,183],[103,180],[107,178],[111,176],[115,174],[119,172],[123,170],[127,169],[131,167],[135,166],[139,165],[143,164],[147,163],[151,162],[155,161],[159,160],[163,159],[167,158],[171,157],[175,156],[179,156],[183,155],[187,154],[191,154],[195,153],[199,153],[203,152],[207,152],[211,151],[215,151],[219,151],[223,152],[227,147],[231,145],[235,142],[239,140],[243,137],[247,134],[251,132],[255,129],[259,127],[263,124],[267,122],[271,120],[275,117],[279,115],[283,113],[287,110],[291,108],[295,106],[299,106],[303,101],[307,99],[311,97],[315,95],[319,93],[323,91],[327,89],[331,87],[335,85],[339,83],[343,81],[347,79],[351,80],[355,76],[359,74],[363,73],[367,71],[371,70],[375,68],[379,67],[383,66],[387,64],[391,63],[395,62],[399,61],[403,60],[407,59],[411,58],[415,58],[419,57],[423,56],[427,57],[431,55],[435,54],[439,54],[443,53],[447,53],[451,52],[455,52],[459,52],[463,52],[467,51],[471,51],[475,51],[479,50],[483,50],[487,50],[491,50],[495,50],[499,49],[503,49],[507,49],[511,49],[515,49],[519,49],[523,49],[527,49],[531,49],[535,49],[539,49],[543,49],[547,49],[551,49],[555,49],[559,49],[563,49],[567,49],[571,50],[575,50],[579,50],[583,50],[587,50],[591,50],[595,50],[599,51],[603,51],[607,51],[611,51],[615,52],[619,52],[623,52],[627,52],[631,53],[635,53],[639,53],[643,54],[647,54],[651,54],[655,55],[659,52],[663,50],[667,49],[671,47],[675,46],[679,45],[683,43],[687,43],[691,42],[695,55],[699,60],[703,60],[707,61],[711,61],[715,62],[719,62],[723,63],[727,66],[731,64],[735,65],[739,66],[743,66],[747,67],[751,67],[755,68],[759,69],[763,70],[767,70],[771,71],[775,72],[779,73],[783,74],[787,75],[791,76],[795,77],[799,78],[803,109],[807,115],[811,121],[815,127],[819,133],[823,139],[827,143],[831,147],[835,151],[839,155],[843,162],[847,214],[851,220],[855,279]];
const cache=new WeakMap();
root.TACityNimbus=function(T){
 let entry=cache.get(T);
 if(!entry){
  const clamp=x=>Math.max(0,Math.min(1,x)), smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
  const tex=new T.TextureLoader().load('ta-v3-nimbus-side.webp');
  if(T.sRGBEncoding)tex.encoding=T.sRGBEncoding;tex.anisotropy=4;
  const sideMat=new T.MeshBasicMaterial({map:tex,alphaTest:.47,side:T.DoubleSide});
  const paint=new T.MeshPhongMaterial({color:0x55575c,specular:0x0b1321,shininess:18,side:T.DoubleSide});
  const topTex=new T.TextureLoader().load('ta-v3-nimbus-top.webp');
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
  const p0=43,p1=855, scale=4.0/(p1-p0), gy=390;
  const X=p=>2.0-(p-p0)*scale-.18*smooth((145-p)/51)+.12*smooth((p-820)/49), Y=p=>(gy-p)*scale;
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
   return .875-.15*end-.25*roof;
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
     u.push([(p-35)/840,1-(py-35)/357]);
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
  glassPanel(255,410);glassPanel(740,810);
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
   let im=g.getImageData(0,0,c.width,c.height);for(let i=0;i<im.data.length;i+=4){let v=.25*im.data[i]+.55*im.data[i+1]+.2*im.data[i+2];im.data[i]=v*.98;im.data[i+1]=v;im.data[i+2]=v*1.03;}g.putImageData(im,0,0);let t=new T.CanvasTexture(c);if(T.sRGBEncoding)t.encoding=T.sRGBEncoding;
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
  for(let p of [236,756])for(let sg of [-1,1]){
   let o=mesh(new T.CylinderGeometry(.375,.375,.21,32),tire);
   o.rotation.x=Math.PI/2;o.position.set(X(p),.375,sg*.755);
  }
  entry=model;cache.set(T,entry);
 }
 return entry.clone(true);
};
})(typeof globalThis!=='undefined'?globalThis:this);
