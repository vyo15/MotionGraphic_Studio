import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {STYLE, captionSource, validateStyle, readNativeCaptions} from '../tools/caption-contract.mjs';
const root=path.resolve(import.meta.dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const caps=JSON.parse(read('contracts/studio-capabilities.json'));
const find=x=>x&&typeof x==='object'?(x.finalCaption??Object.values(x).map(find).find(Boolean)):undefined;
const c=find(caps);
test('expressive review is explicitly a candidate, never silently enabled as a production preset',()=>{
 assert.equal(c.style.outlineOuter,STYLE.stroke);assert.equal(STYLE.stroke,2);
 assert.equal(c.expressiveReview.runtimeSupported,false);
 assert.equal(c.expressiveReview.status,'REVIEW_CANDIDATE_ONLY');
 assert.equal(c.expressiveReview.outlineOuter,2.5);
 assert.equal(c.expressiveReview.baseFontSize,STYLE.fontSize);
 assert.deepEqual(c.expressiveReview.scaleRange,[1,1.07]);
 const data=readNativeCaptions(captionSource('test-caption',[{text:'Halo',startMs:0,endMs:500}],500));
 validateStyle(data.style);
 assert.throws(()=>validateStyle({...data.style,stroke:c.expressiveReview.outlineOuter}),/explicit design revision/);
 assert.match(read('templates/addon-starter/src/components/FinalCaptionLayer.tsx'),/stroke:\{type:'number',default:2,/);
 assert.match(read('templates/caption-review/player.html'),/--stroke',4\*scale/);
});
test('canonical review rule is discoverable and keeps actual audio, caption safety and ACC protection explicit',()=>{
 const rule=read(c.expressiveReview.ruleOwner);
 for(const s of ['2,5 px','1,00–1,07','F0/pitch','SHA audio playback','half-open','y1470–1540','gap min 80 px','belum didukung jalur final otomatis','jangan mengarang prosody']) assert.ok(rule.includes(s),s);
 for(const f of ['docs/visual/MOTIONGRAPHIC-DESIGN-SYSTEM.md','docs/audio/WORKFLOW-VO-UNIVERSAL.md','docs/production/QA-VISUAL-MOTION-CHECKLIST.md','docs/production/EDITABLE-CONTRACT.md','docs/chatgpt/CHATGPT-PROJECT-INSTRUCTIONS.md']){
  const text=read(f);assert.match(text,/WORKFLOW-FINAL-CAPTION\.md/);assert.match(text,/expressive|prosody/i);
 }
});
