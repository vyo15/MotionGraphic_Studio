import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {inspectCaptionDecoration} from '../tools/qa-design-guide.mjs';
import {captionAtFrame} from '../tools/caption-policy.mjs';
const root=path.resolve(import.meta.dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
test('new caption glyph transparent, decorated fault detected; no native preset change',()=>{
 const src=read('templates/addon-starter/src/components/FinalCaptionLayer.tsx');
 assert.deepEqual(inspectCaptionDecoration(src),[]);
 for(const [from,to] of [["backgroundColor:'transparent'","backgroundColor:'#000'"],["boxShadow:'none'","boxShadow:'0 2px 5px black'"],["textShadow:'none'","textShadow:'1px 1px black'"],["pointerEvents:'none'","pointerEvents:'none',border:'2px solid black'"],["pointerEvents:'none'","pointerEvents:'none',padding:12"]])assert.ok(inspectCaptionDecoration(src.replace(from,to)).length,to);
});
test('word caption replaces active word; blank gap, cross-beat interval, silent cover',()=>{
 const words=[{text:'SATU',startMs:0,endMs:200},{text:'KATA',startMs:300,endMs:600}],n={beats:[{startFrame:0,endFrame:12,text:'Satu kata'},{startFrame:12,endFrame:18,text:'lanjutan'},{startFrame:18,endFrame:30,text:'',scene:'Cover'}]};
 assert.equal(captionAtFrame(words,5,30,n).text,'SATU');assert.equal(captionAtFrame(words,6,30,n),undefined);assert.equal(captionAtFrame(words,9,30,n).text,'KATA');assert.equal(captionAtFrame(words,12,30,n).text,'KATA');assert.equal(captionAtFrame(words,18,30,n),undefined);
});

test('caption decoration cannot bypass style check via CSS spelling or computed property',()=>{
 const src=read('templates/addon-starter/src/components/FinalCaptionLayer.tsx');
 for(const fault of ["outline:'4px solid black'","'box-shadow':'0 2px 3px black'","'background-color':'black'","WebkitFilter:'blur(2px)'","['outline']:'4px solid black'","borderRadius:8","transition:'all 1s'"]) assert.ok(inspectCaptionDecoration(src.replace("pointerEvents:'none'","pointerEvents:'none',"+fault)).length,fault);
 assert.deepEqual(inspectCaptionDecoration(src),[]);
});

test('starter shares manifest segments in full and segment; scene callsites remain explicit',()=>{
 const base='templates/addon-starter/',m=JSON.parse(read(base+'motiongraphic-video.json')),full=read(base+'src/Video.tsx'),seg=read(base+'src/SegmentVideo.tsx');
 assert.match(full,/import manifest from '\.\.\/motiongraphic-video\.json'/);assert.match(seg,/import manifest from '\.\.\/motiongraphic-video\.json'/);
 assert.equal(m.segments.reduce((sum,x)=>sum+x.durationInFrames,0),m.durationInFrames);
 m.segments.forEach((x,i)=>{assert.ok(full.includes(`from={manifest.segments[${i}].startFrame} durationInFrames={manifest.segments[${i}].durationInFrames}`));assert.ok(seg.includes(`segmentIndex===${i}?<Scene`));});
 assert.ok(seg.includes('offset={segment.startFrame} frames={segment.durationInFrames}'));assert.ok(seg.includes('if(!segment)return null'));
});
