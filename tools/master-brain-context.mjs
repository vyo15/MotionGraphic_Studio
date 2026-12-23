/** Local selective retrieval; canonical rules and project sources remain the authority. */
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
const sha=x=>createHash('sha256').update(x).digest('hex');
const normalize=s=>s.normalize('NFKC').toLowerCase();
const tokens=s=>[...new Set(normalize(s).match(/[\p{L}\p{N}]{3,}/gu)??[])];
const terms={hand:'hand tangan jari wrist fingers grip kontak contact anatomy anatomi elbow shoulder',color:'color warna grading lighting shading highlight shadow material cahaya depth kedalaman',caption:'caption subtitle subtitel layout timing text readability',expression:'acting expression ekspresi mimik emosi facial reaction subtext story',sound:'sound sfx musik bgm cue ambience audio mix',geometry:'geometry geometri spatial perspective occlusion framing depth staging camera blocking',creative:'feel rasa emosi emotional subtext storytelling viewer reaction',motion:'gerak animasi motion timing hold reaction easing rhythm continuity',voice:'vo narration narasi pacing prosody rhythm jeda',hook:'hook pembuka opening attention retention storytelling trigger curiosity comprehension',cover:'cover penutup judul typography title framing negative space final image crop',title:'judul title typography hierarchy readability',outro:'outro penutup logo sound handoff hold',audit:'diagnosis review evidence scope scene visual motion sound',continue:'state status approval ACC lock evidence checkpoint scope handoff',unknown:'scope ambiguity rules approval'};
function localFile(root,rel){
 if(typeof rel!=='string'||!rel||path.isAbsolute(rel)||rel.split('/').some(p=>!p||p==='..'||p==='.')||rel.includes('\\'))throw Error('Unsafe relative source');
 const base=fs.realpathSync(root),f=path.join(base,...rel.split('/'));if(!fs.existsSync(f))return null;
 const real=fs.realpathSync(f),inside=path.relative(base,real);if(!inside||inside.startsWith('..'+path.sep)||inside==='..'||path.isAbsolute(inside)||!fs.lstatSync(f).isFile()||fs.lstatSync(f).isSymbolicLink())throw Error('Unsafe source path: '+rel);
 const bytes=fs.readFileSync(real);return {path:rel,sha256:sha(bytes),bytes:bytes.length,text:bytes.toString('utf8')};
}
function headingBlocks(lines){
 const cuts=[0,...lines.flatMap((l,i)=>i>0&&/^#{1,6}\s/.test(l)?[i]:[])];return cuts.map((start,i)=>({start,end:cuts[i+1]??lines.length}));
}
function bestWindow(lines,block,q,budget){
 let best=null;
 for(let i=block.start;i<block.end;i++){
  let size=0,j=i,score=0;for(;j<block.end;j++){
   const line=lines[j],delta=line.length+(j===i?0:1);if(size+delta>budget)break;size+=delta;const words=new Set(tokens(line));score+=q.filter(x=>words.has(x)).length*(/^#/.test(line)?3:1);
  }
  if(j>i&&(!best||score>best.score||score===best.score&&size>best.size))best={start:i,end:j,size,score};
 }
 return best;
}
export function selectRuleContext(root,modules,intent,request,{maxChars=18000,maxPerModule=1600}={}){
 if(!Number.isSafeInteger(maxChars)||maxChars<200||maxChars>50000||!Number.isSafeInteger(maxPerModule)||maxPerModule<60)throw Error('Invalid context budget');
 const selected=[...new Map(modules.map(m=>[m.path,m])).values()];const q=tokens((terms[intent]??terms.unknown)+' '+request),sections=[],omitted=[];let usedChars=0;
 for(const [i,m] of selected.entries()){
  if(m.status!=='REGISTERED_SELECTED'||!m.digest){omitted.push({path:m.path,reason:'NOT_REGISTERED'});continue}
  const f=localFile(root,m.path);if(!f||f.sha256!==m.digest)throw Error('Rule integrity mismatch: '+m.path);
  const budget=Math.min(maxPerModule,Math.floor((maxChars-usedChars)/(selected.length-i)));if(budget<60){omitted.push({path:m.path,reason:'CONTEXT_BUDGET'});continue}
  const lines=f.text.split(/\r?\n/);const matches=headingBlocks(lines).map(b=>bestWindow(lines,b,q,budget)).filter(Boolean).sort((a,b)=>b.score-a.score||b.size-a.size||a.start-b.start);const chosen=matches[0];
  if(!chosen){omitted.push({path:m.path,reason:'NO_COMPLETE_LINE_FITS'});continue}
  let lo=chosen.start,hi=chosen.end;while(lo<hi&&!lines[lo].trim())lo++;while(hi>lo&&!lines[hi-1].trim())hi--;if(lo===hi){omitted.push({path:m.path,reason:'EMPTY_EXCERPT'});continue}const text=lines.slice(lo,hi).join('\n'),excerptSha256=sha(text),duplicate=sections.find(x=>x.excerptSha256===excerptSha256&&!x.referenceOnly);sections.push({path:m.path,startLine:lo+1,endLine:hi,sourceSha256:f.sha256,excerptSha256,score:chosen.score,...(duplicate?{text:null,referenceOnly:true,duplicateOf:{path:duplicate.path,startLine:duplicate.startLine,endLine:duplicate.endLine}}:{text,referenceOnly:false}),coverage:'EXCERPT_ONLY'});if(!duplicate)usedChars+=text.length;
 }
 return {sections,omitted,usedChars,maxChars,selectedModules:selected.length,coverageComplete:omitted.length===0,fullModuleReadClaim:false,scope:'Local lexical retrieval; inspect full owner rule where the Master requires it'};
}
export function scopedProjectContext(dir,manifest,targetIds,{includeNarration=false,maxNarrationChars=5000}={}){
 const ids=new Set(targetIds),segments=manifest.segments??[],scenes=segments.filter(s=>ids.has(s.id)).map(s=>({id:s.id,title:s.title??null,startFrame:s.startFrame,durationInFrames:s.durationInFrames,endFrameExclusive:s.startFrame+s.durationInFrames}));
 const adjacent=new Set();for(const s of scenes){const i=segments.findIndex(x=>x.id===s.id);for(const n of [i-1,i+1])if(segments[n]&&!ids.has(segments[n].id))adjacent.add(segments[n].id)}
 const handoffs=segments.filter(s=>adjacent.has(s.id)).map(s=>({id:s.id,startFrame:s.startFrame,durationInFrames:s.durationInFrames}));
 const sources=[];let narration=null;
 for(const rel of ['motiongraphic-video.json','PRODUCTION-STATE.json','src/config/narration.json','AGENTS.md','PROJECT-SCOPE.md','SCRIPT.md','STORYBOARD.md','QA-REPORT.md','production/QA-REPORT.md','production/motion-plan.json','production/spatial-plan.json','production/sound-cues.json','production/VO-RECORDING-EDL.json']){
  const f=localFile(dir,rel);if(!f)continue;sources.push({path:rel,sha256:f.sha256,bytes:f.bytes});if(rel==='src/config/narration.json')narration=JSON.parse(f.text);
 }
 const relevant=(narration?.beats??[]).filter(b=>scenes.some(s=>Number.isFinite(b.startFrame)&&Number.isFinite(b.endFrame)&&b.startFrame<s.endFrameExclusive&&b.endFrame>s.startFrame));
 const beats=[];let chars=0;for(const b of relevant){const text=typeof b.text==='string'?b.text:'';if(beats.length>=20||includeNarration&&chars+text.length>maxNarrationChars)break;beats.push({scene:b.scene??null,startFrame:b.startFrame,endFrame:b.endFrame,textSha256:sha(text),...(includeNarration?{text}:{})});if(includeNarration)chars+=text.length;}
 return {timeline:{fps:manifest.fps,width:manifest.width,height:manifest.height,durationInFrames:manifest.durationInFrames},scenes,handoffs,sources,beats,relevantBeatCount:relevant.length,omittedBeatCount:relevant.length-beats.length,narrationIncluded:includeNarration,localOnly:true,approvalAuthority:'PRODUCTION-STATE.json; context does not grant ACC'};
}
export function auditRuleOwnership(root,registry,covered=new Set()){
 const router=['CHATGPT-READ-FIRST.md','docs/README.md'].map(p=>localFile(root,p)?.text??'').join('\n').toLowerCase(),modules=[],paragraphs=new Map();
 for(const rel of Object.keys(registry).sort()){
  const f=localFile(root,rel);const owner=rel.startsWith('docs/')?rel.split('/')[1]:'core';
  modules.push({path:rel,ownerDomain:owner,integrity:f?.sha256===registry[rel]?'PASS':'BLOCKED',referencedByRouterOrMap:router.includes(path.posix.basename(rel).toLowerCase()),brainRouteCovered:covered.has(rel)});
  if(!f)continue;
  const lines=f.text.split(/\r?\n/);for(let i=0;i<lines.length;){if(!lines[i].trim()){i++;continue}let j=i;while(j<lines.length&&lines[j].trim())j++;const clean=lines.slice(i,j).join(' ').replace(/\s+/gu,' ').trim();if(clean.length>=160&&!clean.startsWith(String.fromCharCode(96,96,96))&&!clean.startsWith('|')){const d=sha(clean),group=paragraphs.get(d)??[];group.push({path:rel,line:i+1,endLine:j});paragraphs.set(d,group);}i=j;}
 }
 const exactParagraphDuplicates=[...paragraphs].filter(([,p])=>new Set(p.map(x=>x.path)).size>1).map(([digest,locations])=>({digest,locations,status:'REVIEW_CANDIDATE_NOT_DUPLICATE_AUTHORITY'}));
 return {moduleCount:modules.length,modules,exactParagraphDuplicates,routeUncovered:modules.filter(x=>!x.brainRouteCovered).map(x=>x.path),unreferencedByRouterOrMap:modules.filter(x=>!x.referencedByRouterOrMap).map(x=>x.path),note:'Lexical coverage or equal paragraphs do not establish conflicting rules; no automatic consolidation/deletion.'};
}
