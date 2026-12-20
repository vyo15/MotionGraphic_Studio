import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {fileURLToPath,pathToFileURL} from 'node:url';import {createRequire} from 'node:module';import {buildSync} from 'esbuild';import React from 'react';import {renderToStaticMarkup} from 'react-dom/server';import {openBrowser} from '@remotion/renderer';
function load(rel){const source=buildSync({entryPoints:[fileURLToPath(new URL(rel,import.meta.url))],bundle:true,platform:'node',format:'cjs',packages:'external',write:false}).outputFiles[0].text;const m={exports:{}};new Function('require','module','exports',source)(createRequire(import.meta.url),m,m.exports);return m.exports;}
const {OrganicDirectedCharacter:C}=load('../templates/production-toolkit/src/pov/OrganicFemaleCharacter.tsx'),{characterBody,characterShape}=load('../templates/production-toolkit/src/pov/character-art-direction.ts');
const browserPath=()=>process.env.MG_TEST_CHROME??[process.env.PROGRAMFILES,process.env['PROGRAMFILES(X86)'],process.env.LOCALAPPDATA].filter(Boolean).map(d=>path.join(d,'Google','Chrome','Application','chrome.exe')).find(f=>fs.existsSync(f));
test('real Chrome rasterized sleeve clipping keeps shoulders elbow cuff and ankle opaque in both pose modes',async t=>{
 const browser=browserPath();if(!browser){t.skip('Chrome unavailable');return;}assert.ok(path.isAbsolute(browser)&&fs.existsSync(browser));
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'mg-actor-browser-'));t.after(()=>fs.rmSync(dir,{recursive:true,force:true,maxRetries:4,retryDelay:200}));
 const cases=['standing','seated'].map((mode,i)=>({id:'actor'+i,person:i?'aunt':'brother',headwear:i?'hijab':'none',posture:{mode}}));
 const html=cases.map(props=>renderToStaticMarkup(React.createElement('svg',{xmlns:'http://www.w3.org/2000/svg',viewBox:'0 0 400 740',width:400,height:740},React.createElement(C,props)))).join('');
 const points=cases.map(props=>{const b=characterBody(characterShape(props.person),props.posture);return [...b.arms.flatMap(a=>[a.root,a.joint,{x:a.end.x+(a.joint.x-a.end.x)*.13,y:a.end.y+(a.joint.y-a.end.y)*.13}]),...b.legs.map(a=>({x:a.end.x,y:a.end.y-4}))]});
 const file=path.join(dir,'test.html');fs.writeFileSync(file,'<!doctype html><meta charset=utf-8>'+html);
 const chrome=await openBrowser('chrome',{browserExecutable:browser});let alpha;
 try{const page=await chrome.newPage({context:()=>null,logLevel:'error',indent:false,pageIndex:0,onBrowserLog:null,onLog:()=>{}});await page.goto({url:pathToFileURL(file).href,timeout:15000,options:{waitUntil:'load'}});
 alpha=await page.evaluate(async points=>{const result=[];for(const [i,svg] of [...document.querySelectorAll('body>svg')].entries()){const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)],{type:'image/svg+xml'})),img=new Image();img.src=url;await img.decode();const c=document.createElement('canvas');c.width=400;c.height=740;const ctx=c.getContext('2d');ctx.drawImage(img,0,0);result.push(points[i].map(p=>ctx.getImageData(Math.round(p.x),Math.round(p.y),1,1).data[3]));URL.revokeObjectURL(url);}return result;},points);
 }finally{await chrome.close({silent:true})}
 t.diagnostic(JSON.stringify(alpha));assert.equal(alpha.length,2);assert.ok(alpha.every(a=>a.length===8&&a.every(v=>v>=240)),JSON.stringify(alpha));
});
