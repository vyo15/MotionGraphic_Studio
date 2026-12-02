// Standalone offline dependency handoff. No Master source edits, no second renderer.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {spawnSync} from 'node:child_process';
import {resolveNpmCli} from './dependency-integrity.mjs';
const [mode='help', rootArg='.', arg3, arg4]=process.argv.slice(2);
const root=path.resolve(rootArg);
const hash=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const fail=s=>{throw new Error(s)};
function run(exe,args,cwd=root){const r=spawnSync(exe,args,{cwd,stdio:'inherit',windowsHide:true});if(r.error)throw r.error;if(r.status!==0)fail(`${exe} exited ${r.status}`);}
function npm(args,cwd=root){return run(process.execPath,[resolveNpmCli(),...args],cwd);}
function inspect(){
 const pkg=read(path.join(root,'package.json')), lock=read(path.join(root,'package-lock.json'));
 if(pkg.name!=='motiongraphic-studio-master'||lock.lockfileVersion!==3)fail('Bukan Master dengan lockfile v3.');
 const version=pkg.dependencies?.remotion;if(!/^\d+\.\d+\.\d+$/.test(version)||pkg.dependencies['@remotion/cli']!==version)fail('Versi Remotion/CLI harus exact dan sama.');
 const entries=Object.entries(lock.packages||{}).filter(([k])=>k);
 for(const [k,v] of entries){if(!/^https:\/\/registry\.npmjs\.org\//.test(v.resolved||'')||!v.integrity||v.link)fail('Lockfile non-public/non-integrity: '+k);}
 const allows=(list,value)=>!list||(!list.includes('!'+value)&&(list.every(x=>x.startsWith('!'))||list.includes(value)));
 const target=entries.filter(([,v])=>allows(v.os,'linux')&&allows(v.cpu,'x64')&&allows(v.libc,'glibc'));
 return {version,lockSha256:hash(path.join(root,'package-lock.json')),packageSha256:hash(path.join(root,'package.json')),target:'linux-x64-glibc',lockedPackages:entries.length,targetCandidates:target.length};
}
const required=['remotion','@remotion/cli','@remotion/renderer','@remotion/compositor-linux-x64-gnu','@rspack/binding-linux-x64-gnu','@esbuild/linux-x64','react','react-dom'];
function verifyTree(dir){const lock=read(path.join(root,'package-lock.json'));for(const n of required){const p=path.join(dir,'node_modules',n,'package.json'),expected=lock.packages['node_modules/'+n]?.version;if(!expected||!fs.existsSync(p)||read(p).version!==expected)fail('Missing/wrong target dependency: '+n);}}
function receiptCheck(dir,info){const r=read(path.join(dir,'runtime-receipt.json'));for(const key of ['version','lockSha256','packageSha256','target'])if(r[key]!==info[key])fail('Runtime mismatch: '+key);if(r.offlineInstallCheck!==true||!fs.existsSync(path.join(dir,'_cacache')))fail('Cache not verified/absent');}
try{
 if(mode==='help'){console.log('node chatgpt-preview-runtime.mjs plan <Master>\nnode chatgpt-preview-runtime.mjs pack <Master> [output.tar.gz]\nnode chatgpt-preview-runtime.mjs install <candidate-copy> <extracted-runtime-folder>\nnode chatgpt-preview-runtime.mjs render <candidate-copy> <CompositionID> <output.mp4>');process.exit(0);}
 if(Number(process.versions.node.split('.')[0])<22)fail('Node 22+ required');
 const info=inspect();console.log(JSON.stringify(info,null,2));
 if(mode==='plan')process.exit(0);
 if(mode==='pack'){
  const output=path.resolve(arg3||path.join(path.dirname(root),`CHATGPT-PREVIEW-RUNTIME-${info.version}-${info.lockSha256.slice(0,12)}.tar.gz`));
  if(fs.existsSync(output))fail('Output sudah ada; pilih nama baru.');
  if(output===root||output.startsWith(root+path.sep))fail('Simpan runtime di luar folder Master.');
  const temp=fs.mkdtempSync(path.join(os.tmpdir(),'mg-preview-')); const work=path.join(temp,'work'),cache=path.join(temp,'cache');fs.mkdirSync(work);fs.mkdirSync(cache);
  try{
   for(const f of ['package.json','package-lock.json'])fs.copyFileSync(path.join(root,f),path.join(work,f));
   // npm rejects loading the same path as both user and global config.
   const userConfig=path.join(temp,'user.npmrc'),globalConfig=path.join(temp,'global.npmrc');
   fs.writeFileSync(userConfig,'');fs.writeFileSync(globalConfig,'');
   const configFlags=[`--userconfig=${userConfig}`,`--globalconfig=${globalConfig}`];
   const flags=['--ignore-scripts','--include=dev','--include=optional','--include=peer','--os=linux','--cpu=x64','--libc=glibc','--no-audit','--no-fund','--registry=https://registry.npmjs.org/',`--cache=${cache}`,...configFlags];
   npm(['ci',...flags],work);verifyTree(work);
   npm(['ci','--offline',...flags],work);verifyTree(work);
   npm(['cache','verify',`--cache=${cache}`,...configFlags],work);
   fs.writeFileSync(path.join(cache,'runtime-receipt.json'),JSON.stringify({...info,offlineInstallCheck:true,verifiedPackages:required,createdAt:new Date().toISOString()},null,2)+'\n');
   // Relative tar paths also work with Git Bash tar (no Windows drive colon).
   const archiveName='runtime.tar.gz',archivePath=path.join(temp,archiveName);
   run('tar',['-czf',archiveName,'-C','cache','_cacache','runtime-receipt.json'],temp);
   if(!fs.statSync(archivePath).size)fail('Empty archive');
   fs.copyFileSync(archivePath,output,fs.constants.COPYFILE_EXCL);
   console.log('UPLOAD ONLY: '+output+' ('+fs.statSync(output).size+' bytes)');
  }finally{fs.rmSync(temp,{recursive:true,force:true});}
 }else if(mode==='install'){
  if(process.platform!=='linux'||process.arch!=='x64'||!process.report.getReport().header.glibcVersionRuntime)fail('Install target Linux x64 glibc only');
  if(!arg3)fail('Provide extracted cache directory');const cache=path.resolve(arg3);receiptCheck(cache,info);
  if(fs.existsSync(path.join(root,'node_modules')))fail('Use a fresh candidate copy without node_modules');
  npm(['ci','--offline','--ignore-scripts','--include=dev','--include=optional','--include=peer','--no-audit','--no-fund',`--cache=${cache}`]);verifyTree(root);
  // esbuild is the only install script in the audited lock; its JS wrapper can locate the Linux optional binary.
  run(process.execPath,['-e',"require('esbuild').transformSync('const x=1');require('@remotion/renderer');console.log('Runtime module smoke PASS')"]);
  run(process.execPath,[path.join(root,'node_modules','@remotion','cli','remotion-cli.js'),'--version']);
 }else if(mode==='render'){
  if(process.platform!=='linux'||process.arch!=='x64')fail('Cloud diagnostic only');
  if(!arg3||!arg4||!/^[A-Za-z0-9_-]+$/.test(arg3))fail('Provide composition ID and MP4 output');
  const out=path.resolve(arg4);if(!out.endsWith('.mp4')||fs.existsSync(out))fail('Use a new .mp4 output path');
  verifyTree(root);npm(['run','sync']);
  const browser=['/usr/bin/chromium','/usr/bin/google-chrome'].find(p=>fs.existsSync(p));if(!browser)fail('System Chromium/Chrome missing');
  const manifests=fs.readdirSync(path.join(root,'projects')).map(slug=>path.join(root,'projects',slug,'motiongraphic-video.json')).filter(f=>fs.existsSync(f)).map(read);
  const manifest=manifests.find(m=>m.id===arg3);if(!manifest)fail('Full composition ID not found in manifest: '+arg3);
  const {renderVisualProps,encoderFlags}=await import(pathToFileURL(path.join(root,'tools','render-profiles.mjs')).href);
  const temp=fs.mkdtempSync(path.join(os.tmpdir(),'mg-render-props-'));
  try{const props=path.join(temp,'props.json');fs.writeFileSync(props,JSON.stringify(renderVisualProps(manifest.defaultProps,manifest.designContract,'preview',{instrumented:true})));
   run(process.execPath,[path.join(root,'node_modules','@remotion','cli','remotion-cli.js'),'render','src/index.ts',arg3,out,`--browser-executable=${browser}`,`--props=${props}`,'--scale=0.5',...encoderFlags('preview'),'--concurrency=2']);
  }finally{fs.rmSync(temp,{recursive:true,force:true});}
  const probe=spawnSync('ffprobe',['-v','error','-count_frames','-show_streams','-show_format','-of','json',out],{encoding:'utf8',maxBuffer:4*1024*1024,windowsHide:true});
  if(probe.error||probe.status!==0)fail('Output probe failed: '+(probe.error?.message??probe.stderr));
  const metadata=JSON.parse(probe.stdout),video=metadata.streams.find(s=>s.codec_type==='video');
  const ratio=s=>{const [a,b]=String(s).split('/').map(Number);return a/b};
  if(!video||video.width!==Math.round(manifest.width*.5)||video.height!==Math.round(manifest.height*.5)||!Number.isFinite(ratio(video.avg_frame_rate))||Math.abs(ratio(video.avg_frame_rate)-manifest.fps)>.001||Number(video.nb_read_frames)!==manifest.durationInFrames)fail('Output dimensions/FPS/frame count differs from manifest; diagnostic only');
  if(!Number.isFinite(Number(metadata.format?.duration))||Math.abs(Number(metadata.format.duration)-manifest.durationInFrames/manifest.fps)>Math.max(.15,2/manifest.fps))fail('Output duration mismatch; diagnostic only');
  console.log(JSON.stringify({composition:manifest.id,profile:'preview',outputSha256:hash(out),videoFrames:Number(video.nb_read_frames),width:video.width,height:video.height,fps:ratio(video.avg_frame_rate),duration:Number(metadata.format.duration),audioStream:metadata.streams.some(s=>s.codec_type==='audio')},null,2));
  run('ffmpeg',['-v','error','-xerror','-i',out,'-f','null','-']);
  console.log('Native diagnostic output: '+out+'; visual/listening review still required.');
 }else fail('Unknown mode '+mode);
}catch(e){console.error('[FAILED]',e.message);process.exitCode=1;}
