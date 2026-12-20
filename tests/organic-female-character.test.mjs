import test from 'node:test';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {buildSync} from 'esbuild';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';

// Bundle existing TSX + pure local helpers in memory; no alternate renderer or generated source.
const require=createRequire(import.meta.url);
const source=buildSync({entryPoints:[fileURLToPath(new URL('../templates/production-toolkit/src/pov/OrganicFemaleCharacter.tsx',import.meta.url))],bundle:true,platform:'node',format:'cjs',packages:'external',write:false}).outputFiles[0].text;
const compiled={exports:{}};
new Function('require','module','exports',source)(require,compiled,compiled.exports);
const {OrganicFemaleCharacter:Character,femaleNeckPose,femalePresets,femaleHairStyles,femaleExpressions}=compiled.exports;
const render=(props)=>renderToStaticMarkup(React.createElement('svg',{xmlns:'http://www.w3.org/2000/svg',viewBox:'0 0 360 420'},React.createElement(Character,{id:'actor',...props})));
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`);

test('upper neck endpoints follow exact head transform; bottom remains on torso',()=>{
 for(const tilt of [-15,-7,0,7,15])for(const turn of [-22.5,0,22.5])for(const nod of [-10,0,10])for(const breath of [-3,0,3]){
  const p=femaleNeckPose({tilt,turn,nod,breath});const rad=tilt*Math.PI/180;
  for(const [x,actual] of [[151,p.l],[209,p.r]]){near(actual[0],180+(x-180)*Math.cos(rad)+18*Math.sin(rad)+turn/22.5*7);near(actual[1],227+(x-180)*Math.sin(rad)-18*Math.cos(rad)+nod*.45);}
  near(Math.hypot(p.r[0]-p.l[0],p.r[1]-p.l[1]),58);assert.equal(p.by,270+breath);assert.equal(p.baseL,140);assert.equal(p.baseR,220);assert.ok(p.neck.startsWith(`M${p.l.join(' ')}`));assert.ok(p.neck.endsWith(`${p.r.join(' ')} Z`));
 }
});
test('all six presets, seven hair styles and eight expressions produce deterministic finite SVG',()=>{
 for(const person of Object.keys(femalePresets))for(const hair of Object.keys(femaleHairStyles))for(const mood of Object.keys(femaleExpressions))for(const tilt of [-15,0,15]){
  const props={person,hair,mood,tilt,turn:tilt*1.5,nod:tilt/1.5,blink:tilt===0?0:1};const svg=render(props);
  assert.equal(svg,render(props));assert.doesNotMatch(svg,/NaN|Infinity|undefined/);assert.match(svg,/data-part="connected-neck"/);assert.match(svg,/data-part="torso"/);
  const ids=[...svg.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length);for(const m of svg.matchAll(/url\(#([^)]*)\)/g))assert.ok(ids.includes(m[1]),m[1]);
 }
});
test('multiple characters keep their paint definitions and anchors independent',()=>{
 const html=renderToStaticMarkup(React.createElement('svg',null,React.createElement(Character,{id:'actor-a',person:'young',hair:'long'}),React.createElement(Character,{id:'actor-b',person:'aunt',hair:'bun',anchors:true})));
 const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.ok(ids.length>=20);assert.equal(new Set(ids).size,ids.length);assert.match(html,/actor-a-hair/);assert.match(html,/actor-b-hair/);assert.match(html,/stroke-dasharray="4 3"/);assert.doesNotMatch(render({}),/stroke-dasharray="4 3"/);
});
test('pose limits are bounded and invalid values cannot silently corrupt coordinates',()=>{
 assert.equal(render({tilt:90,turn:90,nod:90,breath:90,sway:90}),render({tilt:15,turn:22.5,nod:10,breath:3,sway:6}));
 for(const key of ['tilt','turn','nod','breath','sway','depth','blink','gaze'])assert.throws(()=>render({[key]:NaN}),/non-finite/);
 assert.throws(()=>render({id:'unsafe id'}),/SVG-safe/);assert.throws(()=>render({skin:'not-a-color'}),/expected #RRGGBB/);
});
