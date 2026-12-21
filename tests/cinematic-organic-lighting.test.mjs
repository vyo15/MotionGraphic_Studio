import test from 'node:test';
import assert from 'node:assert/strict';
import {worldLight,materialTones,receiverShadow,localLightDirection} from '../templates/production-toolkit/src/pov/shading.mjs';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,`${a} vs ${b}`);
test('world light normalizes key and rejects invalid values',()=>{
 const w=worldLight({direction:{x:3,y:4},strength:4});near(w.direction.x,.6);near(w.direction.y,.8);assert.equal(w.strength,1);assert.throws(()=>worldLight({direction:{x:0,y:0}}));assert.throws(()=>worldLight({fill:NaN}));assert.throws(()=>worldLight({key:'white'}));
});
test('all material classes are deterministic, base preserving and respond to shared light',()=>{
 const w=worldLight(),base='#bfa283';for(const m of ['wood','cardboard','paper','plastic','ceramic','glass','metal','skin','hair','fabric','rubber']){
 const p=materialTones(base,m,w);assert.equal(p.base,base);assert.deepEqual(p,materialTones(base,m,w));for(const c of [p.highlight,p.form,p.occlusion])assert.match(c,/^#[a-f0-9]{6}$/);assert.equal(materialTones(base,m,worldLight({strength:0})).form,base);
 }assert.notDeepEqual(materialTones(base,'cardboard',w),materialTones(base,'plastic',w));assert.throws(()=>materialTones(base,'unknown',w));
});
test('receiver shadow continuously leaves contact on lift, follows light and returns exactly',()=>{
 const world=worldLight({direction:{x:3,y:4}}),args={world,referenceDistance:60};let prev=receiverShadow({...args,height:0});near(prev.dx,0);near(prev.dy,0);
 for(let height=1;height<=60;height++){const s=receiverShadow({...args,height});assert.ok(s.contactOpacity<=prev.contactOpacity);assert.ok(s.blur>=prev.blur);near(s.dx,height*.6*1.1);near(s.dy,height*.8*1.1);assert.ok(s.castOpacity+s.contactOpacity<=.24);prev=s;}
 assert.equal(prev.contactOpacity,0);assert.deepEqual(receiverShadow({...args,height:0}),receiverShadow({...args,height:0}));assert.throws(()=>receiverShadow({...args,height:-1}));assert.throws(()=>receiverShadow({...args,height:0,referenceDistance:0}));
});
test('local light transforms reverse object rotation and mirror, not the actual world light',()=>{
 for(const mirror of [true,false])for(const angle of [-90,0,45,180]){const w=worldLight(),d=localLightDirection(w.direction,angle,mirror),a=angle*Math.PI/180,x=d.x*(mirror?-1:1);near(x*Math.cos(a)-d.y*Math.sin(a),w.direction.x);near(x*Math.sin(a)+d.y*Math.cos(a),w.direction.y);}
});

// Adaptive color is opt-in; numeric behavior does not certify visual/emotional quality.
import {mixColor,mixPerceptualColor,gradeMaterialColor} from '../templates/production-toolkit/src/pov/shading.mjs';
const hexPattern=/^#[0-9a-f]{6}$/i;
const gray=n=>'#'+n.toString(16).padStart(2,'0').repeat(3);
test('legacy RGB mixer remains unchanged; perceptual blend endpoints, neutral and identity',()=>{
 assert.equal(mixColor('#000000','#ffffff',.5),'#808080');
 assert.equal(mixPerceptualColor('#000000','#ffffff',.5),'#636363');
 assert.equal(mixPerceptualColor('#F0A060','#102030',-1),'#F0A060');
 assert.equal(mixPerceptualColor('#F0A060','#102030',2),'#102030');
 assert.equal(mixPerceptualColor('#AaBbCc','#aabbcc',.5),'#AaBbCc');
 assert.throws(()=>mixPerceptualColor('#fff','#ffffff',0));assert.throws(()=>mixPerceptualColor('#000000','#ffffff',NaN));
});
test('material grade preserves identity/protected colors, validates finite parameters',()=>{
 for(const base of ['#000000','#FFFFFF','#D4A485','#527D91','#B58A62','#EDE3D0']){
  assert.equal(gradeMaterialColor(base),base);
  assert.equal(gradeMaterialColor(base,{midtone:.1,contrast:.5,chroma:1.4,strength:0}),base);
  assert.equal(gradeMaterialColor(base,{midtone:.12,contrast:.5,chroma:1.4}),gradeMaterialColor(base,{midtone:12,contrast:5,chroma:14}));
 }
 for(const key of ['midtone','contrast','chroma','strength'])assert.throws(()=>gradeMaterialColor('#abcdef',{[key]:Infinity}));
 assert.throws(()=>gradeMaterialColor('red'));assert.equal(gradeMaterialColor('#000000',{midtone:.12}),'#000000');assert.equal(gradeMaterialColor('#ffffff',{midtone:-.12,contrast:.5}),'#ffffff');
});
test('bounded tonal controls keep grayscale neutral, monotonic and endpoints intact',()=>{
 for(const midtone of [-.12,0,.12])for(const contrast of [-.5,0,.5]){
  let last=-1;for(let i=0;i<=255;i++){
   const out=gradeMaterialColor(gray(i),{midtone,contrast,chroma:1.4});assert.match(out,/^#([0-9a-f]{2})\1\1$/);
   const n=parseInt(out.slice(1,3),16);assert.ok(n>=last,`${midtone},${contrast},${i}: ${n}<${last}`);last=n;
  }assert.equal(last,255);
 }
});
test('perceptual and grade outputs remain in sRGB gamut, deterministic across risk colors and transition direction',()=>{
 const samples=['#ff0000','#00ff00','#0000ff','#00ffff','#ff00ff','#ffff00','#E4B394','#514B47','#F5E8D0'];
 for(const a of samples)for(const b of samples)for(let i=0;i<=20;i++){
  const t=i/20,c=mixPerceptualColor(a,b,t);assert.match(c,hexPattern);assert.equal(c,mixPerceptualColor(a,b,t));
  const reverse=mixPerceptualColor(b,a,1-t);for(const j of [1,3,5])assert.ok(Math.abs(parseInt(c.slice(j,j+2),16)-parseInt(reverse.slice(j,j+2),16))<=1);
  const g=gradeMaterialColor(c,{midtone:.12,contrast:.5,chroma:1.4,strength:t});assert.match(g,hexPattern);assert.equal(g,gradeMaterialColor(c,{midtone:.12,contrast:.5,chroma:1.4,strength:t}));
 }
});

import {matteMaterialHighlight} from '../templates/production-toolkit/src/pov/shading.mjs';
test('matte material shoulder does not alter low tones or bypassed colors; neutral ramp monotonic',()=>{
 assert.equal(matteMaterialHighlight('#ffffff',{amount:0}),'#ffffff');
 assert.equal(matteMaterialHighlight('#526b71'),'#526b71');
 assert.throws(()=>matteMaterialHighlight('#ffffff',{amount:NaN}));
 assert.throws(()=>matteMaterialHighlight('white'));
 let prev=0;
 for(let i=0;i<=255;i++){
  const h=matteMaterialHighlight(gray(i)),cs=[1,3,5].map(n=>parseInt(h.slice(n,n+2),16));
  assert.equal(cs[0],cs[1]);assert.equal(cs[1],cs[2]);assert.ok(cs[0]>=prev);assert.ok(cs[0]<=i);prev=cs[0];
 }
 assert.ok(prev<255&&prev>225);
 for(const color of ['#e5b975','#f8eee2','#aad6ed','#ffffff']){
  assert.match(matteMaterialHighlight(color),hexPattern);
  assert.equal(matteMaterialHighlight(color),matteMaterialHighlight(color));
 }
});


import {neutralAtmosphereColor} from '../templates/production-toolkit/src/pov/shading.mjs';
const atmosLum=h=>{const x=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*x[0]+.7152*x[1]+.0722*x[2]};
test('atmosphere grade preserves luminance and no forced cold fill',()=>{
 const colors=['#768d94','#a5b0ab','#62767b','#405668','#5e7789','#a7c5d1','#334452','#d6ded1','#ffffff','#000000'];
 for(const h of colors)for(const amount of [0,.25,.5,1]){
  const n=neutralAtmosphereColor(h,{amount,warmth:.35});assert.match(n,hexPattern);assert.ok(Math.abs(atmosLum(n)-atmosLum(h))<.006, h+' -> '+n);
  if(amount===0)assert.equal(n,h);
  if(amount===1){const [r,g,b]=[1,3,5].map(i=>parseInt(n.slice(i,i+2),16));assert.ok(b<=r+1||h==='#ffffff');}
 }
 assert.equal(neutralAtmosphereColor('#c8a06f'),'#c8a06f');assert.equal(neutralAtmosphereColor('#e4b394'),'#e4b394');
 assert.throws(()=>neutralAtmosphereColor('blue'));assert.throws(()=>neutralAtmosphereColor('#a7c5d1',{amount:NaN}));
 const ramp=['#405668','#768d94','#a5b0ab','#a7c5d1'].map(h=>neutralAtmosphereColor(h));for(let i=1;i<ramp.length;i++)assert.ok(atmosLum(ramp[i])>atmosLum(ramp[i-1]));
});

import {emotionalLightingPreset} from '../templates/production-toolkit/src/pov/shading.mjs';
test('emotional authoring recipes preserve neutral endpoints, valid gains and all face sharpness',()=>{
 const keys=['natural','warmAffection','silentDisappointment','emotionalIsolation','nostalgicMemory','innerConflict','hope','bittersweet'];
 for(const k of keys){
  const zero=emotionalLightingPreset(k,0),full=emotionalLightingPreset(k),half=emotionalLightingPreset(k,.5);
  assert.deepEqual(zero,emotionalLightingPreset('natural',1));assert.equal(full.faceBlur,0);assert.equal(half.faceBlur,0);
  assert.ok(full.backgroundBlurDelta>=0&&full.backgroundBlurDelta<=2.2);
  for(const field of ['air','receiver'])for(let i=0;i<3;i++){assert.ok(full[field][i]>=.5&&full[field][i]<=1.2);near(half[field][i],(1+full[field][i])/2);}
  near(half.key,(1+full.key)/2);near(half.fill,(1+full.fill)/2);near(half.backgroundBlurDelta,full.backgroundBlurDelta/2);
  assert.deepEqual(full,emotionalLightingPreset(k));
 }
 assert.throws(()=>emotionalLightingPreset('unknown'));assert.throws(()=>emotionalLightingPreset('hope',NaN));
 assert.ok(emotionalLightingPreset('innerConflict').fill<emotionalLightingPreset('warmAffection').fill);
});
