import {test} from 'node:test';
import assert from 'node:assert/strict';
import {scoreCreativePairs} from '../tools/creative-pair-score.mjs';
const a={videoSha256:'a'.repeat(64),firstPreviewPass:false,revisionRounds:2,findings:[{type:'anatomy',frame:112,observed:'Sambungan siku hilang pada gerak meraih.'}]};
const b={videoSha256:'b'.repeat(64),firstPreviewPass:true,revisionRounds:0,findings:[]};
test('blind matched creative pair computes first-look, repeats and protected defects separately',()=>{
 const score=scoreCreativePairs({schemaVersion:1,pairs:[{caseId:'S04-reach',brief:'Jangkau cangkir tanpa mengubah kamera',after:'B',reviewerBlinded:true,a,b}]});
 assert.equal(score.before.findings.anatomy,1);assert.equal(score.after.firstPreviewRate,1);
});
test('blank or unblinded review does not imply creative improvement',()=>{
 assert.throws(()=>scoreCreativePairs({schemaVersion:1,pairs:[]}));
 assert.throws(()=>scoreCreativePairs({schemaVersion:1,pairs:[{caseId:'S04-reach',brief:'Jangkau cangkir tanpa mengubah kamera',after:'B',reviewerBlinded:false,a,b}]}));
});
