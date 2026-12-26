'use strict';
const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('pcApi',{
  quit:()=>ipcRenderer.send('pc:quit'),
  full:()=>ipcRenderer.invoke('pc:full'),
  lock:()=>ipcRenderer.send('pc:lock'),
  onFull:f=>ipcRenderer.on('pc:full',(e,v)=>f(!!v))
});
