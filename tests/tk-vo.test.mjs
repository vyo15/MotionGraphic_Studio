import test from 'node:test';
import assert from 'node:assert/strict';
import {diff} from '../tools/tk-vo.mjs';
const words=['Aku','ingat','Mama'].map((text,i)=>({text,startMs:i*500}));
test('ejaan dan tanda baca',()=>assert.deepEqual(diff('aku ingat, mama!',words),[]));
test('hilang, tambahan, salah',()=>{
 assert.equal(diff('aku masih ingat mama',words)[0].expected,'masih');
 assert.equal(diff('aku mama',words)[0].heard,'ingat');
 assert.equal(diff('aku ingat bapak',words)[0].ms,1000);
});