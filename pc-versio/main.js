'use strict';
// Sharpshooter 3D, Windows-koeversio: peli omassa ikkunassaan ilman selainta ja ilman nettiä
const {app,BrowserWindow,protocol,session,ipcMain,shell,Menu}=require('electron');
const fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'game');
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.webmanifest':'application/manifest+json','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.mp3':'audio/mpeg','.mp4':'video/mp4','.woff2':'font/woff2'};

app.setAppUserModelId('io.github.tommitampio.sharpshooter3d.koe');
app.commandLine.appendSwitch('force_high_performance_gpu');           // läppärin nopeampi näytönohjain, jos niitä on kaksi
app.commandLine.appendSwitch('autoplay-policy','no-user-gesture-required');
protocol.registerSchemesAsPrivileged([{scheme:'game',privileges:{standard:true,secure:true,supportFetchAPI:true,stream:true}}]);
Menu.setApplicationMenu(null);

let win=null;
if(!app.requestSingleInstanceLock())app.quit();
else app.on('second-instance',()=>{if(win){if(win.isMinimized())win.restore();win.focus();}});

function serve(req){
  let p;try{p=decodeURIComponent(new URL(req.url).pathname);}catch(e){return new Response('',{status:400});}
  if(p==='/'||!p)p='/tarkkaampuja.html';
  const f=path.normalize(path.join(ROOT,p));
  if(!f.startsWith(ROOT+path.sep))return new Response('',{status:403});
  let b;try{b=fs.readFileSync(f);}catch(e){return new Response('',{status:404});}
  const h={'content-type':MIME[path.extname(f).toLowerCase()]||'application/octet-stream','accept-ranges':'bytes','cache-control':'no-cache'};
  const r=/^bytes=(\d*)-(\d*)$/.exec(req.headers.get('range')||'');
  if(r&&(r[1]||r[2])){                                                  // musiikin ja videon kelaus
    const n=b.length,a=r[1]?+r[1]:Math.max(0,n-+r[2]),z=r[1]&&r[2]?Math.min(+r[2],n-1):n-1;
    if(a>z||a>=n)return new Response('',{status:416,headers:{'content-range':'bytes */'+n}});
    return new Response(b.subarray(a,z+1),{status:206,headers:{...h,'content-range':`bytes ${a}-${z}/${n}`,'content-length':String(z-a+1)}});
  }
  return new Response(b,{headers:{...h,'content-length':String(b.length)}});
}

function toggleFull(){if(!win)return false;win.setFullScreen(!win.isFullScreen());return win.isFullScreen();}

function open(){
  win=new BrowserWindow({width:1280,height:720,minWidth:800,minHeight:450,show:false,fullscreen:!process.argv.includes('--ikkuna'),backgroundColor:'#0b0f14',
    autoHideMenuBar:true,title:'Sharpshooter 3D',icon:path.join(__dirname,'kuvake.png'),
    webPreferences:{preload:path.join(__dirname,'preload.js'),contextIsolation:true,nodeIntegration:false,sandbox:true,spellcheck:false}});
  win.once('ready-to-show',()=>{win.show();win.focus();});
  win.on('page-title-updated',e=>e.preventDefault());
  const wc=win.webContents;
  wc.setWindowOpenHandler(({url})=>{if(/^https:\/\//.test(url))shell.openExternal(url);return {action:'deny'};});
  wc.on('will-navigate',(e,url)=>{if(!url.startsWith('game://'))e.preventDefault();});
  wc.on('before-input-event',(e,i)=>{if(i.type!=='keyDown'||i.isAutoRepeat)return;
    if(i.key==='F11'||(i.key==='Enter'&&i.alt)){toggleFull();e.preventDefault();}});
  wc.on('render-process-gone',(e,d)=>{if(d.reason!=='clean-exit'&&win&&!win.isDestroyed())win.reload();});
  for(const v of ['enter-full-screen','leave-full-screen'])win.on(v,()=>wc.send('pc:full',win.isFullScreen()));
  win.on('closed',()=>{win=null;});
  win.loadURL('game://app/tarkkaampuja.html');
}

app.whenReady().then(()=>{
  protocol.handle('game',serve);
  const s=session.defaultSession;try{s.setSpellCheckerLanguages([]);s.setSpellCheckerEnabled(false);}catch(e){}                         // ei oikolukusanastojen latausta netistä
  session.defaultSession.webRequest.onBeforeRequest((d,cb)=>cb({cancel:!/^(game|data|blob|devtools|chrome-extension):/.test(d.url)})); // peli ei ota yhteyttä nettiin
  session.defaultSession.setPermissionRequestHandler((wc,p,cb)=>cb(p==='pointerLock'||p==='fullscreen'||p==='clipboard-sanitized-write'));
  ipcMain.on('pc:quit',()=>app.quit());
  ipcMain.handle('pc:full',()=>toggleFull());
  ipcMain.on('pc:lock',e=>{e.sender.executeJavaScript('window.__pcLock&&window.__pcLock();0',true).catch(()=>{});});
  open();
});
app.on('before-quit',()=>{try{session.defaultSession.flushStorageData();}catch(e){}});
app.on('window-all-closed',()=>app.quit());
