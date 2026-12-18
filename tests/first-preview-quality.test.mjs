import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {checkTypescript} from '../tools/check-typescript.mjs';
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

test('strict typecheck includes active projects, starter and reusable toolkit',()=>{
 assert.equal(checkTypescript(root).ok,true);
});

// Editorial routing invariants only; no claims about model compliance, audience response, or rendered quality.
test('adaptive storytelling is canonical across production, storyboard, social and QA; cover and scope survive',()=>{
 const creative=read('docs/creative/CHATGPT-AUDIENCE-RETENTION-CREATIVE-INTELLIGENCE-SKILL.md');
 assert.match(creative,/^version: 2\.1\.0$/m);
 const story=read('docs/creative/STORYBOARD-TEMPLATE-UNIVERSAL.md');
 assert.match(story,/teknologi memiliki default cover tersendiri, cerita boleh berakhir dengan emotional outro/);
 assert.match(read('docs/visual/MOTIONGRAPHIC-DESIGN-SYSTEM.md'),/video baru teknologi.*default scene COVER.*penutup tersendiri setelah CTA/);
 assert.match(read('docs/production/QA-VISUAL-MOTION-CHECKLIST.md'),/cover tersendiri default teknologi, tidak wajib untuk Titipkan Kisah/);
 for(const f of ['PRODUCTION-RULES.md','docs/creative/STORYBOARD-TEMPLATE-UNIVERSAL.md','docs/creative/CHATGPT-SOCIAL-MEDIA-SEO-GROWTH-SKILL.md','docs/production/QA-VISUAL-MOTION-CHECKLIST.md','docs/chatgpt/CHATGPT-PROJECT-INSTRUCTIONS.md']){
  const doc=read(f);assert.match(doc,/arsitektur naratif adaptif/i,f);assert.match(doc,/bukan urutan wajib/i.test(doc)?/bukan urutan wajib/i:/hanya opsi/i,f);
  assert.doesNotMatch(doc,/Gunakan storyboard Master MASALAH|8 tahap \*\*naratif\*\*|alokasi scene dan 8 tahap/,f);
 }
 assert.match(creative,/bukan urutan wajib/);assert.match(creative,/tidak memaksa konflik/i);assert.match(creative,/Hook terkunci tetap dipakai/);
 const caps=JSON.parse(read('contracts/studio-capabilities.json')).productionStandards;
 assert.equal(caps.projectRules,'4.1');assert.equal(caps.soundImplementationContract,'cue-track-v1');assert.equal(caps.previewOutput.productionRenderer,'remotion-native-only');
});
test('concept correction evidence is routed into existing QA template with untested defaults',()=>{
 const preview=read('docs/production/PREVIEW-VIDEO-OUTPUT-CONTRACT.md'),qa=read('docs/production/QA-VISUAL-MOTION-CHECKLIST.md'),report=read('templates/addon-starter/QA-REPORT.md');
 for(const d of [preview,qa]){assert.match(d,/critical\/major/);assert.match(d,/glyph/);assert.match(d,/recheck/);assert.match(d,/blocker/i);}
 assert.match(report,/Candidate before\/after version or SHA[^\n]*BELUM DIUJI/);
 assert.match(report,/Known open critical\/major: BELUM DIUJI \(not zero\)/);
 assert.doesNotMatch(report,/\| PASS \|/);
});

// Editorial routing and scope invariants; not evidence of subjective emotional response.
test('adaptive color has one canonical owner and remains conditional and non-runtime',()=>{
 const lighting=read('docs/visual/CHATGPT-CINEMATIC-ORGANIC-VECTOR-LIGHTING-DEPTH-SKILL.md');
 const creative=read('docs/creative/CHATGPT-AUDIENCE-RETENTION-CREATIVE-INTELLIGENCE-SKILL.md');
 const router=read('CHATGPT-READ-FIRST.md'),design=read('docs/visual/MOTIONGRAPHIC-DESIGN-SYSTEM.md');
 const story=read('docs/creative/STORYBOARD-TEMPLATE-UNIVERSAL.md'),qa=read('docs/production/QA-VISUAL-MOTION-CHECKLIST.md');
 assert.match(lighting,/^version: 1\.3\.0$/m);assert.match(lighting,/^## 5A\. Adaptive Emotional Color & Lighting/m);
 assert.match(creative,/^### 3A\. Emotional Color Intelligence/m);assert.match(design,/^### 1A\. Rich Organic Emotional Color/m);
 assert.match(router,/Adaptive Emotional Color & Lighting/);assert.match(story,/Emotional color & lighting notes/);assert.match(qa,/Adaptive Emotional Color & Lighting/);
 for(const doc of [lighting,creative,router,design,story,qa]) assert.match(doc,/ACC/);
 assert.match(lighting,/bukan preset/i);assert.match(lighting,/mixPerceptualColor/);assert.match(lighting,/gradeMaterialColor/);
 const caps=JSON.parse(read('contracts/studio-capabilities.json'));
 assert.equal(caps.productionStandards.previewOutput.productionRenderer,'remotion-native-only');
});

test('seamless vector construction routes relevant shapes across styles without forcing a POV profile',()=>{
 const lighting=read('docs/visual/CHATGPT-CINEMATIC-ORGANIC-VECTOR-LIGHTING-DEPTH-SKILL.md');
 const design=read('docs/visual/MOTIONGRAPHIC-DESIGN-SYSTEM.md');
 const section=lighting.split(/^## 3A\. Seamless Organic Construction/m);
 assert.equal(section.length,2);
 const recipe=section[1].split(/^## /m)[0];
 for(const term of [/Bézier/,/shading kontinu/,/grip HP/,/mask/i,/Wajah/,/Rambut/,/Furniture/,/Gerak\/interaksi/,/pose antara/]) assert.match(recipe,term);
 const applicability=design.split('### Style-aware representation')[1].split(/^### /m)[0];
 assert.match(applicability,/Seamless Organic Construction.*semua style.*ACC.*§3A/);
 assert.match(read('CHATGPT-READ-FIRST.md'),/§3A Seamless Organic Construction.*semua style.*bagian yang relevan saja/);
 assert.match(read('docs/README.md'),/Seamless Organic Construction §3A/);
});
