import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {openBrowser} from '@remotion/renderer';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import ts from 'typescript';
import {cinematicLayerSource,POV_PHRASE_CONTRACT,POV_PHRASE_FINAL_CONTRACT} from '../tools/caption-contract.mjs';

function captionMarkup(contract,text){
 const js=ts.transpileModule(cinematicLayerSource(contract),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.React,esModuleInterop:true}}).outputText;
 const modules={react:React,remotion:{Interactive:{withSchema:({Component})=>Component},Sequence:({children})=>children,useCurrentFrame:()=>5,useVideoConfig:()=>({fps:30})},'../config/narration.json':{},'../config/caption-policy.mjs':{captionAtFrame:captions=>captions[0]}};
 const native={};new Function('exports','require',js)(native,id=>{assert.ok(Object.hasOwn(modules,id),id);return modules[id];});
 return renderToStaticMarkup(React.createElement(native.FinalCaptionLayer,{captions:[{text,startMs:0,endMs:1800}],accents:[null],offset:0,fontSize:48,stroke:0,color:'#F8F4EA',strokeColor:'#202020',x:520,y:1505}));
}
function browserPath(){
 const explicit=process.env.MG_TEST_CHROME;
 if(explicit){assert.ok(path.isAbsolute(explicit)&&fs.existsSync(explicit),'MG_TEST_CHROME must point to a browser executable');return explicit;}
 return [process.env.PROGRAMFILES,process.env['PROGRAMFILES(X86)'],process.env.LOCALAPPDATA].filter(Boolean).map(dir=>path.join(dir,'Google','Chrome','Application','chrome.exe')).find(f=>fs.existsSync(f));
}
const line='Aku cuma pengin didengar';
const cases=[[POV_PHRASE_CONTRACT,line],[POV_PHRASE_FINAL_CONTRACT,line+' '+line]];
test('React serializes both generated v2 layers to 52px, not a unitless 52 multiplier',()=>{
 for(const [contract,text] of cases)assert.match(captionMarkup(contract,text),/;line-height:52px;/);
});

test('Chrome measures 52px and 104px in generated v2 native one/two-line caption boxes',async t=>{
 const browser=browserPath();if(!browser){t.skip('Set MG_TEST_CHROME to installed Chrome executable to run computed browser geometry');return;}
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'mg-caption-browser-'));t.after(()=>fs.rmSync(dir,{recursive:true,force:true,maxRetries:4,retryDelay:200}));
 const file=path.join(dir,'measure.html');
 let font='';
 function findFont(d){if(!fs.existsSync(d))return null;for(const p of fs.readdirSync(d,{withFileTypes:true})){const f=path.join(d,p.name);if(p.isFile()&&p.name==='Inter-Variable.ttf')return f;if(p.isDirectory()){const hit=findFont(f);if(hit)return hit;}}return null;}
 const fontPath=findFont(fileURLToPath(new URL('../library/fonts/',import.meta.url)));
 if(fontPath)font="@font-face{font-family:'MG Inter';src:url(data:font/ttf;base64,"+fs.readFileSync(fontPath).toString('base64')+");font-weight:100 900}";
 const content=cases.map(([c,text],i)=>'<section id="case'+i+'" style="position:absolute;inset:0">'+captionMarkup(c,text)+'</section>').join('');
 fs.writeFileSync(file,'<!doctype html><meta charset=utf-8><style>'+font+'</style>'+content);
 const chrome=await openBrowser('chrome',{browserExecutable:browser});let proof;
 try{
  const page=await chrome.newPage({context:()=>null,logLevel:'error',indent:false,pageIndex:0,onBrowserLog:null,onLog:()=>{}});
  await page.goto({url:pathToFileURL(file).href,timeout:15000,options:{waitUntil:'load'}});
  proof=await page.evaluate(async()=>{
   await document.fonts.ready;
   return [...document.querySelectorAll('[data-qa-caption="active"]')].map(e=>{
    const s=getComputedStyle(e),r=e.getBoundingClientRect(),range=document.createRange();
    range.selectNodeContents(e);
    return {fontSize:s.fontSize,weight:s.fontWeight,lineHeight:s.lineHeight,top:r.top,bottom:r.bottom,height:r.height,lines:new Set([...range.getClientRects()].map(x=>x.top)).size};
   });
  });
 }finally{await chrome.close({silent:true});}
 t.diagnostic(JSON.stringify(proof));
 assert.deepEqual(proof,[
  {fontSize:'48px',weight:'700',lineHeight:'52px',top:1479,bottom:1531,height:52,lines:1},
  {fontSize:'48px',weight:'700',lineHeight:'52px',top:1453,bottom:1557,height:104,lines:2}
 ]);
});
