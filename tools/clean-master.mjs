#!/usr/bin/env node
/** Cleanup is explicit and conservative. Only disposable logs are applyable; no backup or source deletion. */
import {enterWorkspace} from './production-lock.mjs';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const obsoleteTool='tools/check-master-no-code.mjs';
const obsoleteHash='881f1c4f6279200205db1f99beeee9bc79a2b1a5ea278907d7d4be0087477110';
const sha=f=>createHash('sha256').update(fs.readFileSync(f)).digest('hex');
function safePath(root,file){
 const rel=path.relative(root,file);if(!rel||rel.startsWith('..')||path.isAbsolute(rel))throw Error('Path keluar Master: '+file);
 let current=root;if(fs.lstatSync(root).isSymbolicLink())throw Error('Symlink root dilarang');
 for(const part of rel.split(path.sep)){current=path.join(current,part);if(fs.lstatSync(current).isSymbolicLink())throw Error('Symlink dilarang: '+current);}
 return fs.lstatSync(file);
}
export function cleanupPlan(root,{logs=false,history=false}={}){
 const entries=[],retained=[];
 const add=f=>{const st=safePath(root,f);if(!st.isFile())throw Error('Bukan file reguler: '+f);entries.push({path:path.relative(root,f).replaceAll('\\','/'),bytes:st.size,sha256:sha(f)});};
 if(logs)for(const dir of [root,path.join(root,'logs')]){
  if(!fs.existsSync(dir))continue;if(dir!==root&&!safePath(root,dir).isDirectory())throw Error('Bukan folder log');
  for(const e of fs.readdirSync(dir,{withFileTypes:true}))if(/\.(?:log|tmp|partial)$/i.test(e.name)){const f=path.join(dir,e.name);if(e.isSymbolicLink())throw Error('Symlink log dilarang: '+f);if(e.isFile())add(f);}
 }
 const docs=path.join(root,'docs');if(fs.existsSync(docs)&&safePath(root,docs).isDirectory())for(const e of fs.readdirSync(docs,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name))){if(e.isFile()&&e.name!=='README.md'){const f=path.join(docs,e.name);safePath(root,f);retained.push({path:'docs/'+e.name,reason:'flat docs legacy candidate; SHA-256 '+sha(f)+'; compare canonical owner and backup before manual removal'});}}
 // No name-only legacy allowlist. Exact old hash remains a review hint, never auto-delete.
 const old=path.join(root,obsoleteTool);if(fs.existsSync(old)){safePath(root,old);retained.push({path:obsoleteTool,reason:sha(old)===obsoleteHash?'legacy exact hash; separate reviewed removal after backup':'local modification; retain'});}
 if(history&&fs.existsSync(path.join(root,'library','backups'))){safePath(root,path.join(root,'library','backups'));retained.push({path:'library/backups/',reason:'recovery history protected; use verified archive workflow'});}
 return {entries,retained};
}
export function applyCleanup(root,plan){
 const seen=new Set();
 for(const e of plan.entries){if(!/^(?:logs\/)?[^/\\:]+\.(?:log|tmp|partial)$/i.test(e.path)||seen.has(e.path.toLowerCase()))throw Error('Path bukan log disposable: '+e.path);seen.add(e.path.toLowerCase());const f=path.join(root,e.path);if(!safePath(root,f).isFile()||sha(f)!==e.sha256)throw Error('Hash berubah; cleanup dibatalkan: '+e.path);}
 for(const e of plan.entries){const f=path.join(root,e.path);if(!safePath(root,f).isFile()||sha(f)!==e.sha256)throw Error('Hash berubah: '+e.path);fs.unlinkSync(f);}
}
function main(){const args=new Set(process.argv.slice(2));const usage='Pakai: npm run clean [-- --logs [--apply] | --history]';
 if([...args].some(a=>!['--apply','--history','--logs','--help'].includes(a))){console.error(usage);return 2;}
 if(args.has('--help')){console.log(usage+'\nDefault read-only. --history hanya review; tidak menghapus backup.');return 0;}
 const apply=args.has('--apply');if(apply&&(!args.has('--logs')||args.has('--history'))){console.error('Apply hanya --logs; source legacy dan backup wajib prosedur review terpisah.');return 2;}
 if(apply)enterWorkspace(ROOT);
 const plan=cleanupPlan(ROOT,{logs:args.has('--logs'),history:args.has('--history')});console.log(`[CLEAN ${apply?'APPLY':'PREVIEW'}] ${plan.entries.length} file, ${(plan.entries.reduce((n,e)=>n+e.bytes,0)/1024).toFixed(1)} KiB`);
 for(const e of plan.entries)console.log(`  ${e.path} ${e.sha256}`);for(const e of plan.retained)console.log(`  RETAIN ${e.path}: ${e.reason}`);
 if(apply){applyCleanup(ROOT,plan);console.log('[CLEAN] Berhasil; hanya log eksplisit.');}else console.log('[CLEAN] Tidak ada file diubah.');return 0;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){try{process.exitCode=main();}catch(e){console.error('[CLEAN FAIL] '+e.message);process.exitCode=1;}}
