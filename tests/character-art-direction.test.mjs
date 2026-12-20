import test from 'node:test';
import assert from 'node:assert/strict';
import {buildSync} from 'esbuild';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
const load=rel=>{const source=buildSync({entryPoints:[fileURLToPath(new URL(rel,import.meta.url))],bundle:true,platform:'node',format:'cjs',packages:'external',write:false}).outputFiles[0].text;const m={exports:{}};new Function('require','module','exports',source)(createRequire(import.meta.url),m,m.exports);return m.exports};
const {actorShapes,characterShape,characterBody,characterActing,characterLight,emotionKeys}=load('../templates/production-toolkit/src/pov/character-art-direction.ts');
const {OrganicDirectedCharacter:C}=load('../templates/production-toolkit/src/pov/OrganicFemaleCharacter.tsx');
const render=p=>renderToStaticMarkup(React.createElement('svg',null,React.createElement(C,{id:'actor',...p})));
test('six identity torso geometries are distinct without clothing color and remain stable',()=>{
 const shapes=Object.keys(actorShapes).map(k=>characterBody(characterShape(k)).torso);assert.equal(new Set(shapes).size,6);
 for(const k of Object.keys(actorShapes)){const s=characterShape(k);for(const mode of ['bust','standing','seated'])for(const bodyLean of [-18,0,18])for(const weightShift of [-12,12]){const b=characterBody(s,{mode,bodyLean,weightShift,shoulderRotation:8,spineCurve:-7});assert.doesNotMatch(b.torso,/NaN|Infinity/);assert.equal(b.cx,180+bodyLean);assert.equal(b.hipX,180+weightShift);assert.ok(b.sl.x<b.cx&&b.sr.x>b.cx);for(const [i,leg] of b.legs.entries()){assert.ok(leg.root.y<leg.joint.y&&leg.joint.y<leg.end.y);assert.equal(leg.foot.y,b.floorY);assert.equal(leg.end.y,b.floorY-10);assert.equal(leg.root,i?b.hipR:b.hipL);}for(const a of b.arms){assert.ok(a.root.y<a.joint.y);assert.ok(a.joint.y<a.end.y);}}}
});
test('posture and body support respond independently without changing identity dimensions',()=>{
 const s=characterShape('young'),a=characterBody(s,{mode:'seated'}),b=characterBody(s,{mode:'seated',bodyLean:13,shoulderRotation:8,spineCurve:7});assert.notEqual(a.torso,b.torso);assert.equal(a.hipX,b.hipX);assert.equal(a.floorY,b.floorY);assert.equal(a.seatY,b.seatY);assert.equal(a.neckBase,b.neckBase);assert.ok(b.sr.y>b.sl.y);
 assert.throws(()=>characterShape('young',{shoulderWidth:NaN}),/non-finite/);assert.throws(()=>characterBody(s,{bodyLean:NaN}),/non-finite/);
});
test('emotional intensity is neutral at zero; independent asymmetry, gaze and body follow',()=>{
 for(const mood of Object.keys(emotionKeys)){const zero=characterActing(mood,{intensity:0,bodyFollow:1});assert.ok(zero.smile===0&&zero.brow===0&&zero.lean===0&&zero.gazeY===0);}
 const a=characterActing('sad',{intensity:1,bodyFollow:1,asymmetry:.7,gazeY:.8});assert.notEqual(a.browL,a.browR);assert.equal(a.gazeY,.8);assert.notEqual(a.lean,0);
 assert.equal(characterActing('sad').lean,0);assert.notEqual(render({mood:'sad',acting:{gazeY:-1}}),render({mood:'sad',acting:{gazeY:1}}));
});
test('room direction reverses highlight for skin hair fabric; depth zero retains material base',()=>{
 for(const material of ['skin','hair','fabric']){const a=characterLight('#a38a79',material,{direction:{x:1,y:0}},1),b=characterLight('#a38a79',material,{direction:{x:-1,y:0}},1),z=characterLight('#a38a79',material,{},0);assert.ok(a.cx<.5&&b.cx>.5);assert.equal(z.highlight,z.base);assert.equal(z.form,z.base);const r=characterLight('#a38a79',material,{direction:{x:1,y:0}},1,90);assert.ok(r.cy>.5);}
});
test('hijab omits ear and hair geometry, covers chin through chest; heading clips and unique SVG IDs',()=>{
 for(const mode of ['bust','seated','standing'])for(const tilt of [-15,0,15])for(const turn of [-22.5,22.5]){const svg=render({person:'aunt',headwear:'hijab',posture:{mode},tilt,turn,acting:{gazeY:-1}});assert.match(svg,/data-part="hijab-wrap"/);assert.match(svg,/data-part="hijab-drape"/);assert.doesNotMatch(svg,/data-part="visible-ears"|data-part="front-hair"|data-part="connected-neck"|NaN|Infinity/);assert.equal(new Set([...svg.matchAll(/\bid="([^"]+)"/g)].map(x=>x[1])).size,[...svg.matchAll(/\bid="([^"]+)"/g)].length);}
 assert.match(render({person:'young',hair:'long'}),/data-part="visible-ears".*data-part="front-hair"/);
});
test('standing/seated full-body hand poses remain authored and finite; rejects stretched override',()=>{
 for(const person of Object.keys(actorShapes))for(const mode of ['standing','seated']){const svg=render({person,posture:{mode,bodyLean:4},world:{direction:{x:-1,y:.3}}});assert.match(svg,/data-part="supported-body"/);assert.match(svg,/data-part="hand-poses"/);assert.doesNotMatch(svg,/NaN|Infinity|undefined/);}
 assert.throws(()=>render({posture:{mode:'seated'},arms:[{elbow:{x:1000,y:400},wrist:{x:1200,y:900},angle:0}]}),/planar range/);
});
