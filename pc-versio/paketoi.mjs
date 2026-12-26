// tekee Windows-ohjelmakansion: oma nimi, kuvake ja versiotiedot, peli yhteen pakettiin (ajetaan työkansiossa, katso rakenna.sh)
import fs from 'fs';import path from 'path';import {createPackage} from '@electron/asar';import * as ResEdit from 'resedit';import {flipFuses,FuseVersion,FuseV1Options} from '@electron/fuses';
const W=path.resolve('win'),APP=path.resolve('app'),EXE=path.join(W,'Sharpshooter 3D.exe');
if(fs.existsSync(W+'/electron.exe'))fs.renameSync(W+'/electron.exe',EXE);
for(const f of fs.readdirSync(W+'/locales'))if(!/^(en-US|en-GB|fi|sv|de|fr|es)\.pak$/.test(f))fs.unlinkSync(W+'/locales/'+f);
fs.rmSync(W+'/resources/default_app.asar',{force:true});fs.rmSync(W+'/version',{force:true});
await createPackage(APP,W+'/resources/app.asar');
const pe=ResEdit.NtExecutable.from(fs.readFileSync(EXE),{ignoreCert:true}),res=ResEdit.NtExecutableResource.from(pe);
const ico=ResEdit.Data.IconFile.from(fs.readFileSync('kuvake.ico'));
const g=ResEdit.Resource.IconGroupEntry.fromEntries(res.entries);
ResEdit.Resource.IconGroupEntry.replaceIconsForResource(res.entries,g[0].id,g[0].lang,ico.icons.map(i=>i.data));
const vi=ResEdit.Resource.VersionInfo.fromEntries(res.entries)[0];vi.setFileVersion(0,2,0,0,1033);vi.setProductVersion(0,2,0,0,1033);
for(const l of vi.getAllLanguagesForStringValues())vi.setStringValues(l,{ProductName:'Sharpshooter 3D koeversio',FileDescription:'Sharpshooter 3D',CompanyName:'Tommi Tampio',LegalCopyright:'© 2026 Tommi Tampio',OriginalFilename:'Sharpshooter 3D.exe',InternalName:'Sharpshooter 3D'});
vi.outputToResourceEntries(res.entries);res.outputResource(pe);fs.writeFileSync(EXE,Buffer.from(pe.generate()));
await flipFuses(EXE,{version:FuseVersion.V1,[FuseV1Options.RunAsNode]:false,[FuseV1Options.EnableNodeOptionsEnvironmentVariable]:false,[FuseV1Options.EnableNodeCliInspectArguments]:false,[FuseV1Options.OnlyLoadAppFromAsar]:true});
console.log('valmis',fs.statSync(EXE).size,fs.statSync(W+'/resources/app.asar').size);
