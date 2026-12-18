import test from 'node:test';
import assert from 'node:assert/strict';
import {phoneGrip,pinchGrip,walletSupport,flapPose,carryPose} from '../templates/production-toolkit/src/pov/grip.mjs';
test('phone skin and occlusion share the same moving thumb',()=>{
 for(let i=0;i<=120;i++){
  const p=phoneGrip(i/120);
  assert.ok(p.skin.includes(p.thumbMask.split(' L67')[0].slice(1)));
  assert.deepEqual(p,phoneGrip(i/120));
 }
 assert.notEqual(phoneGrip(0).thumbMask,phoneGrip(1).thumbMask);
 const w=walletSupport();assert.ok(w.skin.includes(w.thumbMask.split(' Q107')[0].slice(1)));
});
test('pinch closes without changing the thumb shape',()=>{
 const a=pinchGrip(0),b=pinchGrip(1);assert.equal(a.thumb,b.thumb);assert.notEqual(a.back,b.back);
 assert.equal(Math.abs(b.angle),0);assert.equal(Math.abs(b.offsetY),0);
});
test('hinge reverses at edge, carried anchor is stable under rotation',()=>{
 assert.equal(flapPose(0).edge,669);assert.equal(flapPose(.5).edge,465);assert.equal(flapPose(1).edge,261);
 const a={x:314,y:508},b={x:323,y:237};
 for(let i=0;i<=100;i++){
  const p=carryPose(a,b,i/100,-8);
  assert.equal(p.x,a.x+9*i/100);assert.ok(Math.abs(p.y-(a.y-271*i/100))<1e-9);assert.ok(p.transform.endsWith(' 314 508)'));
 }
});
test('bad geometry inputs are rejected',()=>{
 for(const n of [NaN,Infinity,-1,1.01])for(const fn of [phoneGrip,pinchGrip,flapPose])assert.throws(()=>fn(n));
 assert.throws(()=>flapPose(.5,10,0));assert.throws(()=>carryPose({x:0,y:0},null,.5));
});
