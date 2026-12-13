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
