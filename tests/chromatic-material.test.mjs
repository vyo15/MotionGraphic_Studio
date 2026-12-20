import test from 'node:test';import assert from 'node:assert/strict';import React from 'react';import {renderToStaticMarkup} from 'react-dom/server';import {buildSync} from 'esbuild';import {createRequire} from 'node:module';import {fileURLToPath} from 'node:url';
import {chromaticMaterialTones,chromaticMaterialStops,worldLight,receiverShadow} from '../templates/production-toolkit/src/pov/shading.mjs';
const load=rel=>{const s=buildSync({entryPoints:[fileURLToPath(new URL(rel,import.meta.url))],bundle:true,platform:'node',format:'cjs',packages:'external',write:false}).outputFiles[0].text,m={exports:{}};new Function('require','module','exports',s)(createRequire(import.meta.url),m,m.exports);return m.exports};
const {MaterialField}=load('../templates/production-toolkit/src/pov/MaterialField.tsx');
const {OrganicVectorArm}=load('../templates/production-toolkit/src/pov/OrganicVectorArm.tsx');
const rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
const luma=c=>rgb(c).map((v,i)=>v*[.2126,.7152,.0722][i]).reduce((a,b)=>a+b,0);
const hue=c=>{const [r,g,b]=rgb(c),hi=Math.max(r,g,b),lo=Math.min(r,g,b),d=hi-lo;return d<2?null:((hi===r?(g-b)/d:hi===g?(b-r)/d+2:(r-g)/d+4)*60+360)%360};
const hueDistance=(x,y)=>Math.min(Math.abs(x-y),360-Math.abs(x-y));
test('chromatic family preserves material hue, ordered depth and base; no shared muddy overlay',()=>{
 const w=worldLight({key:'#f5daba',shade:'#54443c',bounce:'#bba677',strength:.8,fill:.2});
 for(const base of ['#828d76','#6895b5','#94859e','#bc936b','#9b7464','#ca987d','#4b3d35'])for(const m of ['fabric','skin','hair','wood','paper','ceramic','glass','metal','plastic','rubber','cardboard']){
  const p=chromaticMaterialTones(base,m,w),s=chromaticMaterialStops(p);assert.equal(p.base,base);assert.deepEqual(s.map(x=>x.offset),[0,.26,.54,.8,1]);assert.equal(s[2].color,base);assert.equal(s[4].color,p.form);assert.ok(p.contactOpacity<=.21);
  for(const c of [p.highlight,p.light,p.midShadow,p.form,p.occlusion,p.bounce]){assert.match(c,/^#[a-f0-9]{6}$/);if(hue(c)!==null)assert.ok(hueDistance(hue(base),hue(c))<25,[base,m,c,hueDistance(hue(base),hue(c))].join(' '));}
  assert.ok(luma(p.highlight)>=luma(p.light)&&luma(p.light)>=luma(base)&&luma(base)>=luma(p.midShadow)&&luma(p.midShadow)>=luma(p.form)&&luma(p.form)>=luma(p.occlusion),JSON.stringify(p));
  const z=chromaticMaterialTones(base,m,{...w,strength:0});assert.ok(Object.entries(z).filter(([k])=>k!=='contactOpacity').every(([,c])=>c===base));assert.equal(z.contactOpacity,0);
 }
 assert.notEqual(chromaticMaterialTones('#6895b5','fabric',w).form,chromaticMaterialTones('#94859e','fabric',w).form);
 assert.throws(()=>chromaticMaterialTones('#828d76','fabric',w,{saturation:NaN}),/invalid/);
});
test('contact color follows receiver plane, not object, legacy direction geometry unchanged',()=>{
 const world=worldLight(),a=receiverShadow({world,height:20,referenceDistance:70,receiverBase:'#b99772',receiverMaterial:'wood'}),b=receiverShadow({world,height:20,referenceDistance:70,receiverBase:'#6895b5',receiverMaterial:'fabric'});
 assert.notEqual(a.color,b.color);assert.equal(a.dx,b.dx);assert.equal(a.dy,b.dy);assert.equal(a.blur,b.blur);assert.ok(hueDistance(hue(a.color),hue('#b99772'))<25);
});
test('native material field uses shared user-space bounds and explicit legacy option; arm references torso gradient rather than duplicate',()=>{
 const world=worldLight(),bounds={x:10,y:20,w:200,h:150},mk=props=>renderToStaticMarkup(React.createElement('svg',null,React.createElement(MaterialField,{id:'cloth',base:'#6895b5',material:'fabric',world,bounds,...props})));
 const radial=mk({form:'radial'});assert.match(radial,/gradientUnits="userSpaceOnUse"/);assert.equal((radial.match(/<stop/g)||[]).length,5);assert.equal((mk({family:'legacy'}).match(/<stop/g)||[]).length,3);
 const arm=renderToStaticMarkup(React.createElement('svg',null,React.createElement(OrganicVectorArm,{id:'arm',limb:{root:{x:30,y:45},joint:{x:20,y:80},end:{x:35,y:110}},radii:[12,9,6],sleeve:'#6895b5',skin:'#ca987d',handAngle:180,handScale:.2,world,sharedFieldId:'cloth'})));
 assert.match(arm,/url\(#cloth\)/);assert.doesNotMatch(arm,/id="arm-sleeve"/);
});
test('hand world hue is derived from skin material family, legacy vector hand remains available',()=>{
 const {VectorHand}=load('../templates/production-toolkit/src/pov/HumanVector.tsx'),world=worldLight(),props={id:'hand',wrist:{x:100,y:100},angle:0,scale:1,skin:'#ca987d'};
 const native=renderToStaticMarkup(React.createElement('svg',null,React.createElement(VectorHand,{...props,world})));
 const legacy=renderToStaticMarkup(React.createElement('svg',null,React.createElement(VectorHand,props)));
 assert.equal((native.match(/<stop/g)||[]).length,5);assert.equal((legacy.match(/<stop/g)||[]).length,3);
 assert.match(native,new RegExp(chromaticMaterialTones(props.skin,'skin',world).form));
});
