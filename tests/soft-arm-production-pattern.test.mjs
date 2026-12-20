import assert from 'node:assert/strict';
import test from 'node:test';
import {groundedArm,softArm} from '../templates/production-toolkit/src/pov/softArm.mjs';

test('selected reusable sleeve geometry stays continuous across relaxed and lifted poses',()=>{
 for(const side of [-1,1])for(const lift of [0,.25,.5,.75,1]){
  const S=[side*80,100],E=[side*110,180],W=[side*(90+40*lift),235-50*lift],C=[W[0]+side*5,W[1]+27];
  for(const svg of [softArm(S,E,W,30,'url(#cloth)','url(#skin)',side,lift).join(''),groundedArm(S,E,W,C,30,'url(#cloth)','url(#skin)',side,.3,lift)]){
   assert.equal((svg.match(/data-part="sleeve"/g)||[]).length,1);
   assert.equal((svg.match(/data-part="wrist"/g)||[]).length,1);
   assert.doesNotMatch(svg,/NaN|Infinity|<circle/);
  }
 }
});
