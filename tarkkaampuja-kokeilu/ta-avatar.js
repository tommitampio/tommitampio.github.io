/* Cosmetic human avatar. Mesh data derived from CC0 MakeHuman/MPFB assets via HumanForge.
   See ta-avatar-assets/THIRD_PARTY_LICENSES.txt. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.TAAvatar=factory();})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const skins=[0xe7ccb3,0xe5c8ab,0x644b43],hairs=[0x302018,0x53311e,0x91663b,0xc3a36b,0x9b4930,0x777777];
  const tops=[0xffffff,0xb4c5b2,0xbfc6d1,0xd7b5a8,0xe6d4bb,0x9ba9bd];
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  function normalize(a){a=a&&typeof a==='object'?a:{};const index=(k,n,d)=>Number.isInteger(a[k])?clamp(a[k],0,n-1):d;
    return {body:a.body==='f'?'f':'m',build:Number.isFinite(a.build)?clamp(Math.round(a.build),0,100):50,face:Number.isFinite(a.face)?clamp(Math.round(a.face),0,100):50,
      skin:index('skin',skins.length,0),hair:index('hair',hairs.length,0),style:index('style',3,0),top:index('top',tops.length,0)};}
  let data=null,dataPromise=null;const textures=new Map();
  const hairFiles=['hair-short','hair-bob','hair-long'];
  function files(a){return ['skin-'+a.body+'-'+a.skin,hairFiles[a.style],'outfit-'+a.body,'shoes','eyes','brows','lashes'];}
  function loadData(){if(data)return Promise.resolve(data);if(!dataPromise)dataPromise=fetch('ta-avatar-assets/model.json').then(r=>{if(!r.ok)throw Error('Avatar data '+r.status);return r.json();}).then(d=>{if(d.version!==1)throw Error('Avatar version');return data=d;}).catch(e=>{dataPromise=null;throw e;});return dataPromise;}
  function texture(T,key){if(!textures.has(key)){const p=new Promise((resolve,reject)=>new T.TextureLoader().load('ta-avatar-assets/'+key+'.webp',t=>{if(T.sRGBEncoding)t.encoding=T.sRGBEncoding;t.flipY=false;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=2;resolve(t);},undefined,reject));textures.set(key,p);p.catch(()=>textures.delete(key));}return textures.get(key);}
  function prepare(T,options){const a=normalize(options);return Promise.all([loadData(),...files(a).map(k=>texture(T,k))]);}
  const decoded=new Map();
  function bytes(s,type){let key=type+':'+s;if(decoded.has(key))return decoded.get(key);const raw=atob(s),b=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)b[i]=raw.charCodeAt(i);
    const out=type==='i16'?new Int16Array(b.buffer):type==='u16'?new Uint16Array(b.buffer):type==='f32'?new Float32Array(b.buffer):type==='i8'?new Int8Array(b.buffer):b;
    decoded.set(key,out);return out;}
  const loadedTextures=new Map();
  // Prepare keeps resolved textures available for synchronous scene creation.
  function readyPrepare(T,options){const a=normalize(options),keys=files(a);return prepare(T,a).then(values=>{keys.forEach((k,i)=>loadedTextures.set(k,values[i+1]));return true;});}
  function create(T,unusedC,unusedMeta,options,clip){const a=normalize(options);if(!data)throw Error('Avatar data not loaded');
    const keys=files(a);if(keys.some(k=>!loadedTextures.has(k)))throw Error('Avatar textures not loaded');
    const vi=a.build<=50?0:1,t=a.build<=50?a.build/50:(a.build-50)/50,lo=data.variants[a.body][vi],hi=data.variants[a.body][vi+1];
    const g=new T.Group(),materials=[],geometries=[],bones=[],restWorld=[],restLocal=[];
    const addMat=(key,color=0xffffff,opts={})=>{const m=new T.MeshStandardMaterial({map:loadedTextures.get(key),color:new T.Color(color).convertSRGBToLinear(),roughness:.72,skinning:true,...opts});materials.push(m);return m;};
    const mat={body:addMat(keys[0]),hair:addMat(keys[1],hairs[a.hair],{side:T.DoubleSide,alphaTest:.45,roughness:.68}),
      outfit:addMat(keys[2],tops[a.top]),shoes:addMat(keys[3]),eyes:addMat(keys[4],0xffffff,{side:T.DoubleSide,alphaTest:.4,roughness:.18}),
      brows:addMat(keys[5],hairs[a.hair],{side:T.DoubleSide,alphaTest:.4}),lashes:addMat(keys[6],hairs[a.hair],{side:T.DoubleSide,alphaTest:.4})};
    const outfit='clothes-'+(a.body==='m'?'male_casualsuit02':'female_casualsuit01');
    const parts=[['body','body'],[outfit,'outfit'],['clothes-shoes01','shoes'],[['hair-short02','hair-bob02','hair-long01'][a.style],'hair'],['eyes-high-poly','eyes'],['eyebrows-eyebrow001','brows'],['eyelashes-eyelashes01','lashes']];
    const headY=lo.bones.find(b=>b.name.endsWith(':Head')).head[1];
    function geometry(part){const st=data.static[part],l=lo.parts[part],h=hi.parts[part],lp=bytes(l.p,'i16'),hp=bytes(h.p,'i16'),ln=bytes(l.n,'i8'),hn=bytes(h.n,'i8');
      const pos=new Float32Array(lp.length),nor=new Float32Array(ln.length),weights=new Float32Array(st.n*4),w=bytes(st.w,'u8');
      for(let i=0;i<st.n;i++){const j=i*3,y=(lp[j+1]*(1-t)+hp[j+1]*t)/10000;
        let u=clamp((y-(headY-.20))/.20,0,1);u=u*u*(3-2*u);const width=1+(a.face-50)/50*.065*u;
        for(let k=0;k<3;k++){pos[j+k]=(lp[j+k]*(1-t)+hp[j+k]*t)/10000; nor[j+k]=(ln[j+k]*(1-t)+hn[j+k]*t)/127;}
        pos[j]*=width;nor[j]/=width;const n=Math.hypot(nor[j],nor[j+1],nor[j+2])||1;for(let k=0;k<3;k++)nor[j+k]/=n;
        const q=i*4,sum=w[q]+w[q+1]+w[q+2]+w[q+3]||1;for(let k=0;k<4;k++)weights[q+k]=w[q+k]/sum;}
      const geo=new T.BufferGeometry();geometries.push(geo);geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('normal',new T.BufferAttribute(nor,3));
      geo.setAttribute('uv',new T.BufferAttribute(bytes(st.uv,'f32'),2));geo.setAttribute('skinIndex',new T.BufferAttribute(bytes(st.j,'u8'),4));geo.setAttribute('skinWeight',new T.BufferAttribute(weights,4));
      geo.setIndex(new T.BufferAttribute(bytes(part==='body'?lo.parts.bodyIndex:st.i,'u16'),1));geo.computeBoundingSphere();return geo;}
    const boneData=lo.bones.map((b,i)=>({name:b.name,parent:b.parent,head:b.head.map((v,k)=>v*(1-t)+hi.bones[i].head[k]*t),tail:b.tail.map((v,k)=>v*(1-t)+hi.bones[i].tail[k]*t)}));
    const world=[];boneData.forEach((b,i)=>{const head=new T.Vector3().fromArray(b.head),dir=new T.Vector3().fromArray(b.tail).sub(head).normalize();
      const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir);world.push({p:head,q,dir});
      const bone=new T.Bone();bone.name=b.name;const parent=b.parent>=0?world[b.parent]:null;
      if(parent){bone.position.copy(head).sub(parent.p).applyQuaternion(parent.q.clone().invert());bone.quaternion.copy(parent.q).invert().multiply(q);bones[b.parent].add(bone);}
      else{bone.position.copy(head);bone.quaternion.copy(q);}bones.push(bone);restLocal.push(bone.quaternion.clone());restWorld.push(q.clone());});
    const meshes=parts.map(([part,slot])=>{const mesh=new T.SkinnedMesh(geometry(part),mat[slot]);mesh.frustumCulled=false;mesh.castShadow=true;g.add(mesh);return mesh;});
    meshes[0].add(bones[0]);g.updateMatrixWorld(true);const skeleton=new T.Skeleton(bones);meshes.forEach(m=>m.bind(skeleton,new T.Matrix4()));
    let elapsed=0,released=false;const mode=clip||'idle',poseQ=boneData.map(()=>new T.Quaternion());
    function update(dt){elapsed+=dt||0;const phase=elapsed*5,walk=['walk','jog','sprint'].includes(mode),sit=['sit','sittalk','drive'].includes(mode),dance=mode==='dance';
      for(let i=0;i<bones.length;i++){const b=boneData[i],bone=bones[i],parent=b.parent>=0?poseQ[b.parent]:null;bone.quaternion.copy(restLocal[i]);
        const match=b.name.match(/:(Left|Right)(Arm|ForeArm|UpLeg|Leg)$/);
        if(match){const side=match[1]==='Left'?1:-1,step=side*Math.sin(phase),part=match[2];let dir;
          if(part==='Arm')dir=new T.Vector3(side*(dance?.55:.18),-1,dance?.28*step:(walk?-.40*step:.07));
          if(part==='ForeArm')dir=new T.Vector3(side*.06,-1,dance?.45:(walk?.19:.14));
          if(part==='UpLeg')dir=sit?new T.Vector3(side*.03,-.12,1):new T.Vector3(side*.04,-1,walk?.36*step:0);
          if(part==='Leg')dir=sit?new T.Vector3(0,-1,.05):new T.Vector3(0,-1,walk?.20*step:0);
          if(dir){const q=new T.Quaternion().setFromUnitVectors(world[i].dir,dir.normalize()).multiply(restWorld[i]);bone.quaternion.copy(parent?parent.clone().invert().multiply(q):q);}}
        poseQ[i].copy(parent||new T.Quaternion()).multiply(bone.quaternion);}
    }
    update(0);const mixer={update,stopAllAction(){},uncacheRoot(){}};
    function releaseMaterials(){if(released)return;released=true;materials.forEach(m=>m.dispose());}
    return {g,hipHeight:boneData[0].head[1],headCenter:headY+.095,mesh:meshes[0],bones,mixer,releaseMaterials,dispose(){releaseMaterials();geometries.forEach(x=>x.dispose());}};
  }
  const words={fi:['Oma hahmo','Vartalo','Mies','Nainen','Vartalon muoto','Iho','Hiukset','Hiustyyli','Lyhyt','Puolipitkä','Pitkä','Yläosa','Kuva','Käännä vetämällä','Kasvot / koko hahmo','Tallenna','Peruuta','Käytä Simoa','3D-esikatselu ei ole käytettävissä.'],en:['My avatar','Body','Male','Female','Body shape','Skin','Hair','Hair style','Short','Medium','Long','Top','Color','Drag to rotate','Face / full body','Save','Cancel','Use Simo','3D preview is unavailable.'],sv:['Min avatar','Kropp','Man','Kvinna','Kroppsform','Hud','Hår','Frisyr','Kort','Halvlångt','Långt','Överdel','Färg','Dra för att rotera','Ansikte / helfigur','Spara','Avbryt','Använd Simo','3D-förhandsvisning saknas.'],de:['Mein Avatar','Körper','Männlich','Weiblich','Körperform','Haut','Haare','Frisur','Kurz','Mittellang','Lang','Oberteil','Farbe','Zum Drehen ziehen','Gesicht / Ganzkörper','Speichern','Abbrechen','Simo verwenden','3D-Vorschau nicht verfügbar.'],fr:['Mon avatar','Corps','Masculin','Féminin','Morphologie','Peau','Cheveux','Coiffure','Courts','Mi-longs','Longs','Haut','Couleur','Glisser pour tourner','Visage / corps','Enregistrer','Annuler','Utiliser Simo','Aperçu 3D indisponible.'],es:['Mi avatar','Cuerpo','Masculino','Femenino','Forma corporal','Piel','Pelo','Peinado','Corto','Medio','Largo','Parte superior','Color','Arrastra para girar','Cara / cuerpo','Guardar','Cancelar','Usar Simo','Vista 3D no disponible.']};
  const extra={fi:['Kasvojen muoto','Ladataan…'],en:['Face shape','Loading…'],sv:['Ansiktsform','Laddar…'],de:['Gesichtsform','Laden…'],fr:['Forme du visage','Chargement…'],es:['Forma del rostro','Cargando…']};
  function open({T,C,meta,initial,lang,onSave,onDefault,onClose}){const w=words[lang]||words.fi,d=document.createElement('div'),previous=document.activeElement;
    let draft=normalize(initial),model=null,renderer=null,scene=null,camera=null,frame=0,last=0,angle=0,closeFlag=false,faceView=false,drag=null,revision=0,ready=false,resizeObserver=null,sliderTimer=0;
    if(!document.getElementById('taAvatarStyle')){const st=document.createElement('style');st.id='taAvatarStyle';st.textContent=`#taAvatarOverlay{position:fixed;inset:0;z-index:90;background:#090e17f5;color:#f4f4f4;display:flex;align-items:center;justify-content:center;padding:12px;box-sizing:border-box;font:16px system-ui,sans-serif;overflow:hidden}
#taAvatarOverlay *{box-sizing:border-box}
#taAvatarPanel{width:min(720px,100%);min-width:0;max-height:100%;overflow:auto;overscroll-behavior:contain;background:#18212e;border:1px solid #495568;border-radius:16px;padding:14px}
#taAvatarPanel h2{margin:0 0 10px;color:#ffad52}
#taAvatarGrid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:14px;align-items:start}
#taAvatarGrid>div{min-width:0}
#taAvatarView{width:100%;height:clamp(210px,42vh,410px);background:radial-gradient(ellipse at 50% 35%,#40566d,#202e40 72%);border-radius:12px;overflow:hidden;position:relative;display:block;isolation:isolate}
#taAvatarView canvas{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;max-width:100%!important;max-height:100%!important;display:block;touch-action:none;filter:none!important}
#taAvatarPanel label{display:block;font-size:15px;margin:8px 0;color:#e3e7ed}
#taAvatarPanel select,#taAvatarPanel input{width:100%;min-height:44px;background:#283548;color:white;border:1px solid #657185;border-radius:6px;padding:5px;font-size:16px}
#taAvatarPanel button{background:#344258;color:white;border:1px solid #657185;border-radius:8px;padding:10px;font:600 15px system-ui;cursor:pointer;min-height:44px}
#taAvatarPanel button[data-act=save]{background:#e87817;border-color:#ffb65c}
#taAvatarPanel button:disabled{opacity:.55;cursor:wait}
#taAvatarActions{display:flex;flex-wrap:wrap;gap:7px;margin-top:12px;position:sticky;bottom:-14px;background:#18212e;padding:10px 0 2px;z-index:2;border-top:1px solid #495568}
#taAvatarTools{display:flex;gap:5px;flex-wrap:wrap;margin-top:6px}
#taAvatarPanel small{color:#c3ccd9}
@media(max-width:520px){#taAvatarOverlay{padding:8px}#taAvatarPanel{padding:10px;border-radius:12px}#taAvatarGrid{grid-template-columns:minmax(0,1fr);gap:5px}#taAvatarView{height:clamp(180px,30dvh,260px)}#taAvatarActions{bottom:-10px}#taAvatarActions button{flex:1 1 auto}}`;document.head.appendChild(st);}
    d.id='taAvatarOverlay';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-label',w[0]);
    d.innerHTML=`<section id="taAvatarPanel"><h2>${w[0]}</h2><div id="taAvatarGrid"><div><div id="taAvatarView"></div><small>${w[13]}</small><div id="taAvatarTools"><button data-act="left" aria-label="Rotate left">↶</button><button data-act="right" aria-label="Rotate right">↷</button><button data-act="view">${w[14]}</button></div></div><div id="taAvatarFields"></div></div><div id="taAvatarActions"><button data-act="save">${w[15]}</button><button data-act="default">${w[17]}</button><button data-act="cancel">${w[16]}</button></div></section>`;
    document.body.appendChild(d);
    for(const ev of ['pointerdown','pointermove','pointerup','touchstart','touchmove','touchend','click'])d.addEventListener(ev,e=>e.stopPropagation());
    const view=d.querySelector('#taAvatarView'),fields=d.querySelector('#taAvatarFields');
    const select=(key,label,values)=>{const l=document.createElement('label');l.textContent=label;const s=document.createElement('select');for(const [v,t] of values){const o=document.createElement('option');o.value=v;o.textContent=t;s.appendChild(o);}s.value=draft[key];s.onchange=()=>{draft[key]=key==='body'?s.value:Number(s.value);rebuild();};l.appendChild(s);fields.appendChild(l);};
    const numbered=n=>Array.from({length:n},(_,i)=>[i,String(i+1)]);
    select('body',w[1],[['m',w[2]],['f',w[3]]]);const bl=document.createElement('label');bl.textContent=w[4];const range=document.createElement('input');range.type='range';range.min=0;range.max=100;range.value=draft.build;range.oninput=()=>{draft.build=Number(range.value);scheduleRebuild();};range.onchange=()=>{draft.build=Number(range.value);scheduleRebuild(0);};bl.appendChild(range);fields.appendChild(bl);
    function colors(key,label,palette){const row=document.createElement('div');row.style.margin='8px 0';const title=document.createElement('div');title.textContent=label;title.style.fontSize='14px';row.appendChild(title);
      const chips=document.createElement('div');chips.style.cssText='display:flex;gap:6px;flex-wrap:wrap;margin-top:4px';
      palette.forEach((c,i)=>{const b=document.createElement('button');b.type='button';b.style.cssText='width:44px;height:44px;min-height:44px;flex:0 0 44px;padding:0;border-radius:50%;background:#'+c.toString(16).padStart(6,'0');b.setAttribute('aria-label',label+' '+(i+1));
        const mark=()=>{for(const el of chips.children){const on=Number(el.dataset.index)===draft[key];el.style.outline=on?'2px solid #ffb456':'none';el.setAttribute('aria-pressed',String(on));}};
        b.dataset.index=i;b.onclick=()=>{draft[key]=i;mark();rebuild();};chips.appendChild(b);});row.appendChild(chips);fields.appendChild(row);for(const b of chips.children){const on=Number(b.dataset.index)===draft[key];b.style.outline=on?'2px solid #ffb456':'none';b.setAttribute('aria-pressed',String(on));}}
    const fl=document.createElement('label');fl.textContent=(extra[lang]||extra.fi)[0];const fr=document.createElement('input');fr.type='range';fr.min=0;fr.max=100;fr.value=draft.face;fr.oninput=()=>{draft.face=Number(fr.value);scheduleRebuild();};fr.onchange=()=>{draft.face=Number(fr.value);scheduleRebuild(0);};fl.appendChild(fr);fields.appendChild(fl);
    colors('skin',w[5],skins);colors('hair',w[6],hairs);select('style',w[7],[[0,w[8]],[1,w[9]],[2,w[10]]]);colors('top',w[11],tops);
    function scheduleRebuild(delay=140){clearTimeout(sliderTimer);sliderTimer=setTimeout(rebuild,delay);}
    const saveButton=d.querySelector('[data-act=save]');
    async function rebuild(){clearTimeout(sliderTimer);if(!scene||closeFlag)return;const id=++revision,settings=normalize(draft);ready=false;saveButton.disabled=true;
      let status=view.querySelector('[data-status]');if(!status){status=document.createElement('span');status.dataset.status='1';status.style.cssText='position:absolute;inset:auto 8px 8px;background:#18212edb;border-radius:6px;padding:5px;font-size:13px;pointer-events:none';view.appendChild(status);}status.textContent=(extra[lang]||extra.fi)[1];
      try{await readyPrepare(T,settings);if(id!==revision||closeFlag)return;
        const next=create(T,C,meta,settings,'idle');if(model){scene.remove(model.g);model.dispose();}model=next;scene.add(model.g);model.g.rotation.y=angle;if(faceView){const y=model.headCenter;camera.position.set(0,y,.65);camera.lookAt(0,y,0);}ready=true;saveButton.disabled=false;status.remove();
      }catch(e){if(id===revision&&!closeFlag){status.textContent=w[18];console.warn('Avatar preview',e);}}}

    function resize(){if(!renderer)return;const x=Math.max(1,view.clientWidth),y=Math.max(1,view.clientHeight);renderer.setSize(x,y,false);camera.aspect=x/y;camera.updateProjectionMatrix();}
    function close(){if(closeFlag)return;closeFlag=true;cancelAnimationFrame(frame);window.removeEventListener('resize',resize);clearTimeout(sliderTimer);revision++;if(resizeObserver)resizeObserver.disconnect();if(model)model.dispose();if(renderer){renderer.dispose();renderer.forceContextLoss();}d.remove();if(previous&&previous.focus)previous.focus();if(onClose)onClose();}
    function key(e){if(e.key==='Escape'){e.preventDefault();close();}}
    saveButton.disabled=true;saveButton.onclick=()=>{if(!ready)return;onSave(normalize(draft));close();};d.querySelector('[data-act=default]').onclick=()=>{onDefault();close();};d.querySelector('[data-act=cancel]').onclick=close;
    function rotate(step){angle+=step;if(model)model.g.rotation.y=angle;}
    d.querySelector('[data-act=left]').onclick=()=>rotate(-Math.PI/8);
    d.querySelector('[data-act=right]').onclick=()=>rotate(Math.PI/8);
    d.querySelector('[data-act=view]').setAttribute('aria-pressed','false');
    d.querySelector('[data-act=view]').onclick=()=>{faceView=!faceView;d.querySelector('[data-act=view]').setAttribute('aria-pressed',String(faceView));if(camera){const y=model?model.headCenter:1.6;camera.position.set(0,faceView?y:1.04,faceView?.65:3.5);camera.lookAt(0,faceView?y:.88,0);}};
    try{renderer=new T.WebGLRenderer({antialias:true,alpha:true});renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));if(T.sRGBEncoding)renderer.outputEncoding=T.sRGBEncoding;
      view.appendChild(renderer.domElement);scene=new T.Scene();scene.add(new T.HemisphereLight(0xfff1de,0x788da9,1.05));const light=new T.DirectionalLight(0xffe6c6,1.45);light.position.set(3,5,4);scene.add(light);const rim=new T.DirectionalLight(0xb9d8ff,.7);rim.position.set(-3,2,-3);scene.add(rim);
      camera=new T.PerspectiveCamera(35,1,.05,30);camera.position.set(0,1.04,3.5);camera.lookAt(0,.88,0);resize();rebuild();
      const cv=renderer.domElement;cv.onpointerdown=e=>{drag=e.clientX;cv.setPointerCapture(e.pointerId);};cv.onpointermove=e=>{if(drag===null)return;angle+=(e.clientX-drag)*.012;drag=e.clientX;if(model)model.g.rotation.y=angle;};cv.onpointerup=cv.onpointercancel=()=>{drag=null;};
      const draw=t=>{if(closeFlag)return;if(t-last>=33){const dt=last?Math.min(.05,(t-last)/1000):0;last=t;if(model)model.mixer.update(dt);renderer.render(scene,camera);}frame=requestAnimationFrame(draw);};frame=requestAnimationFrame(draw);window.addEventListener('resize',resize);
      if(typeof ResizeObserver!=='undefined'){resizeObserver=new ResizeObserver(resize);resizeObserver.observe(view);}
    }catch(e){if(model){model.dispose();model=null;}if(renderer){renderer.dispose();renderer.forceContextLoss();renderer=null;}scene=null;saveButton.disabled=true;view.textContent=w[18];}
    d.addEventListener('keydown',e=>{e.stopPropagation();key(e);});const title=d.querySelector('h2');title.tabIndex=-1;title.focus({preventScroll:true});return close;
  }
  return {normalize,create,open,prepare:readyPrepare};
});
