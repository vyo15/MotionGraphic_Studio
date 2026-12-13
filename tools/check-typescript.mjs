#!/usr/bin/env node
/** Shared strict source gate; never changes files, suppresses diagnostics or emits JS. */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {spawnSync} from 'node:child_process';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
export function checkTypescript(root=ROOT,{spawn=spawnSync}={}){
 const config=JSON.parse(fs.readFileSync(path.join(root,'tsconfig.json'),'utf8'));
 if(config.compilerOptions?.strict!==true||!['src','projects','templates/addon-starter/src','templates/production-toolkit/src'].every(p=>config.include?.includes(p)))throw Error('Strict TypeScript scope incomplete (Master/projects/starter/toolkit).');
 const tsc=path.join(root,'node_modules','typescript','bin','tsc');
 if(!fs.existsSync(tsc))throw Error('TypeScript missing; run npm run dev for locked repair.');
 const result=spawn(process.execPath,[tsc,'--noEmit','--pretty','false'],{cwd:root,encoding:'utf8',windowsHide:true,shell:false,timeout:120000,maxBuffer:16*1024*1024});
 const diagnostics=[result.stdout,result.stderr,result.error?.message,result.signal].filter(Boolean).join('\n').trim();
 if(result.error||result.status!==0)throw Error('Strict TypeScript failed (manifest/component contract or source):\n'+(diagnostics||'exit '+result.status));
 return {ok:true,diagnostics};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){
 try{checkTypescript();console.log('[PASS] Strict TypeScript — active projects, starter, toolkit; no emit.');}
 catch(e){console.error('[FAIL] '+e.message);process.exitCode=1;}
}
