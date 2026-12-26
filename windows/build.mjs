import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {existsSync} from 'node:fs';
import * as fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import * as asar from '@electron/asar';
import {FuseVersion,FuseV1Options as F,flipFuses,getCurrentFuseWire,FuseState} from '@electron/fuses';
import * as PE from 'resedit';
import pngToIco from 'png-to-ico';

process.chdir(path.dirname(fileURLToPath(import.meta.url)));
const python = process.platform==='win32'?'python':'python3';
const version='45.7.0';
const expected='911cf1d9f6f0af55971f53a3e316b5c22706eaba6c54095f976446932c3cfd82';
const url='https://github.com/electron/electron/releases/download/v'+version+'/electron-v'+version+'-win32-x64.zip';
const hash = data => createHash('sha256').update(data).digest('hex');
const cache = path.resolve('.cache');
const original = path.join(cache,'electron.zip');
const target = path.join(cache,'Formset.exe');
const asarFile = path.join(cache,'app.asar');
const source = process.argv.includes('--fixture') ? '.cache/fixture' : '../app';
const isFixture = source !== '../app';
const appMeta = {name:'formset',productName:'Formset',version:'1.6.0',main:'main.cjs'};

await fs.mkdir(cache,{recursive:true});
if(!existsSync(original)){
  execFileSync('curl', ['--retry','2','--fail','-LsS',url,'-o',original+'.tmp'],{stdio:'inherit'});
  assert.equal(hash(await fs.readFile(original+'.tmp')),expected);
  await fs.rename(original+'.tmp',original);
}
assert.equal(hash(await fs.readFile(original)),expected,'Incorrect Electron runtime SHA-256');
console.log('Verified Electron Windows x64 '+version);
execFileSync(python,['-m','zipfile','-t',original],{stdio:'pipe'});
execFileSync(python,['-c','import zipfile; zipfile.ZipFile(".cache/electron.zip").extract("electron.exe", ".cache")']);
const stage = await fs.mkdtemp(path.join(cache,'stage-'));
const assetList = [];
for(const file of await fs.readdir(source,{recursive:true})){
  const from=path.join(source,file);
  const stat=await fs.lstat(from);
  if(stat.isDirectory()) continue;
  if(!stat.isFile() || file.split(path.sep).some(x=>x.startsWith('.'))) throw Error('Unexpected asset '+file);
  assetList.push(file.split(path.sep).join('/'));
  const to = path.join(stage,'web',file);
  await fs.mkdir(path.dirname(to),{recursive:true});
  await fs.copyFile(from,to);
}
assert(assetList.includes('index.html')&&assetList.includes('icon.png'),'App entry or icon missing');
await fs.writeFile(path.join(stage,'assets.json'),JSON.stringify(assetList.sort()));
await fs.writeFile(path.join(stage,'package.json'),JSON.stringify(appMeta));
await fs.copyFile('main.cjs',path.join(stage,'main.cjs'));
await asar.createPackage(stage,asarFile);
for(const file of [...assetList.map(f=>'web/'+f),'main.cjs','package.json','assets.json']){
  const pathName=file.split('/').join(path.sep);
  const entry=asar.extractFile(asarFile,pathName);
  assert.equal(hash(entry),asar.statFile(asarFile,pathName).integrity.hash,'Bad ASAR entry '+file);
  assert(entry.equals(await fs.readFile(path.join(stage,file))),'Mismatched entry '+file);
}
const seal = [{file:'resources\\app.asar',alg:'SHA256',value:hash(asar.getRawHeader(asarFile).headerString)}];
await fs.rm(stage,{recursive:true});
console.log('Verified '+assetList.length+' web assets and their integrity hashes');

async function brandApp() {
  const raw=await fs.readFile(path.join(cache,'electron.exe'));
  const pe=PE.NtExecutable.from(raw);
  const res=PE.NtExecutableResource.from(pe);
  const [group] = PE.Resource.IconGroupEntry.fromEntries(res.entries);
  const ico=PE.Data.IconFile.from(await pngToIco(path.join(source,'icon.png')));
  PE.Resource.IconGroupEntry.replaceIconsForResource(res.entries,group.id,group.lang,ico.icons.map(i=>i.data));
  const [version]=PE.Resource.VersionInfo.fromEntries(res.entries);
  const [lang]=version.getAllLanguagesForStringValues();
  version.setFileVersion(1,6,0,0,lang.lang);
  version.setProductVersion(1,6,0,0,lang.lang);
  version.setStringValues(lang,{
    CompanyName:'Formset',ProductName:'Formset',FileDescription:'Formset',
    OriginalFilename:'Formset.exe',InternalName:'Formset',LegalCopyright:'See the bundled third-party license notices.'
  });
  version.outputToResourceEntries(res.entries);
  res.entries.push({...lang,type:'INTEGRITY',id:'ELECTRONASAR',bin:new TextEncoder().encode(JSON.stringify(seal)).buffer});
  res.outputResource(pe);
  await fs.writeFile(target,new Uint8Array(pe.generate()));
}
await brandApp();
const fuses = {
  [F.RunAsNode]:false, [F.EnableNodeOptionsEnvironmentVariable]:false,
  [F.EnableNodeCliInspectArguments]:false, [F.OnlyLoadAppFromAsar]:true,
  [F.EnableEmbeddedAsarIntegrityValidation]:true,
  [F.GrantFileProtocolExtraPrivileges]:false, [F.EnableCookieEncryption]:true
};
assert.equal(await flipFuses(target,{version:FuseVersion.V1,...fuses}),1);
const flags=await getCurrentFuseWire(target);
for (const [k,v] of Object.entries(fuses)) assert.equal(flags[k],v?FuseState.ENABLE:FuseState.DISABLE);
const binary=await fs.readFile(target);
assert.equal(binary.readUInt16LE(binary.readUInt32LE(0x3C)+4),0x8664);
const resources=PE.NtExecutableResource.from(PE.NtExecutable.from(binary)).entries;
const compiledSeal=resources.find(e=>e.type==='INTEGRITY'&&e.id==='ELECTRONASAR');
assert.deepEqual(JSON.parse(Buffer.from(compiledSeal.bin).toString()),seal);
const [ver]=PE.Resource.VersionInfo.fromEntries(resources);
assert.equal(ver.getStringValues(ver.getAllLanguagesForStringValues()[0]).ProductName,'Formset');
assert.equal(PE.Resource.IconGroupEntry.fromEntries(resources).length,1);
console.log('Verified Windows x64 executable, Formset metadata, icon group, ASAR seal and Electron security flags');
if(!isFixture)execFileSync(python,['package_zip.py'],{stdio:'inherit'});
