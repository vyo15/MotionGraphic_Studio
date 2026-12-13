/** Fast, non-mutating readiness checks for the existing Studio registry.
 * No installs, sync, QA, backup or export. Not a proof of visual quality or asset freshness. */
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';

export function checkProdReady(root){
 const file=p=>path.join(root,p);
 if(fs.existsSync(file('motiongraphic-video.json')))throw Error('Manifest video ditemukan di root Master; periksa lokasi project dan backup.');
 for(const p of ['node_modules/@remotion/cli/remotion-cli.js','src/index.ts','src/Root.tsx','library/catalog.json','library/.studio-generated-state.json']){
  if(!fs.existsSync(file(p)))throw Error('File persiapan belum ada: '+p);
 }
 // Unsaved-to-manifest native Props edits must not be silently treated as synced.
 const state=JSON.parse(fs.readFileSync(file('library/.studio-generated-state.json'),'utf8'));
 const normalize=s=>s.replace(/\r\n/g,'\n');
 if(typeof state.rootText!=='string'||normalize(state.rootText)!==normalize(fs.readFileSync(file('src/Root.tsx'),'utf8')))throw Error('Registrasi Root berubah sejak sync terakhir.');
 for(const [script,args] of [['check-sync-state.mjs',[]],['validate-library.mjs',['--require-mirror']]]){
  const r=spawnSync(process.execPath,[file('tools/'+script),...args],{cwd:root,stdio:'inherit',windowsHide:true});
  if(r.error)throw r.error;
  if(r.status!==0)throw Error('Pemeriksaan kesiapan gagal: '+script);
 }
}

/** Editing-only fallback after a read-only project preflight failure. Last registry is not proof of current scene parity. */
export function assertSafeEditingRegistry(root){
 const file=p=>path.join(root,p);
 if(fs.existsSync(file('motiongraphic-video.json')))throw Error('Manifest video berada di root Master');
 for(const p of ['node_modules/@remotion/cli/remotion-cli.js','src/index.ts','src/Root.tsx','library/catalog.json','library/.studio-generated-state.json']){
  const st=fs.lstatSync(file(p));if(!st.isFile()||st.isSymbolicLink())throw Error('Unsafe editing prerequisite: '+p);
 }
 const state=JSON.parse(fs.readFileSync(file('library/.studio-generated-state.json'),'utf8'));
 const norm=s=>s.replace(/\r\n/g,'\n');
 if(typeof state.rootText!=='string'||norm(state.rootText)!==norm(fs.readFileSync(file('src/Root.tsx'),'utf8')))throw Error('Root memiliki perubahan belum direkonsiliasi; jangan overwrite atau membuka fallback.');
 const catalog=JSON.parse(fs.readFileSync(file('library/catalog.json'),'utf8'));
 if(!Array.isArray(catalog.videos))throw Error('Invalid editing registry');
 const seen=new Set();
 for(const v of catalog.videos){
  if(!/^projects\/(?:minimal-editorial\/|realistic-ui\/|immersive-pov-flat-vector\/)?[a-z][a-z0-9-]{1,48}$/.test(v.projectDir)||v.projectDir.split('/').at(-1)!==v.slug||seen.has(v.slug)||seen.has(v.id))throw Error('Unsafe/duplicate registry project: '+v.slug);
  seen.add(v.slug);seen.add(v.id);
  if(typeof v.source!=='string'||!v.source.startsWith(v.projectDir+'/src/')||v.source.includes('..')||v.source.includes('\\'))throw Error('Unsafe registry entry: '+v.slug);
  for(const rel of [v.projectDir+'/motiongraphic-video.json',v.source]){
   let cur=root;for(const part of rel.split('/')){cur=path.join(cur,part);if(fs.lstatSync(cur).isSymbolicLink())throw Error('Linked registry entry: '+rel);}
   if(!fs.statSync(cur).isFile())throw Error('Missing registry entry: '+rel);
  }
  const manifest=JSON.parse(fs.readFileSync(file(v.projectDir+'/motiongraphic-video.json'),'utf8'));
  if(manifest.slug!==v.slug||manifest.id!==v.id||v.source!==v.projectDir+'/'+manifest.entry)throw Error('Registry identity changed: '+v.slug);
 }
 return true;
}
export function isEditingQualityFailure(result){
 // Only the known editable contract failure emitted before sync mutates anything.
 const output=result?.output??'';
 const lines=output.split(/\r?\n/).filter(l=>l.includes('[FOLDER SYNC ERROR]'));
 return result?.exitCode===65&&lines.length===1&&/^\[FOLDER SYNC ERROR\] Preflight project [a-z0-9-]+ gagal: Native editable: /.test(lines[0])&&lines[0].split(' gagal: ')[1].split('; ').every(x=>x.startsWith('Native editable: Target native hilang:'));
}
