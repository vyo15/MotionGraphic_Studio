import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';

const CATALOG='docs/visual/benchmarks/catalog.json';
const digest=b=>createHash('sha256').update(b).digest('hex');
const clean=lines=>{
 let fence=null;
 return lines.split(/\r?\n/).map(line=>{
  const m=/^ {0,3}(\x60{3,}|~{3,})(.*)$/.exec(line);
  if(m){if(!fence)fence=m[1];else if(m[1][0]===fence[0]&&m[1].length>=fence.length&&!m[2].trim())fence=null;return '';}
  return fence?'':line;
 });
};
export function benchmarkPlan(storyboard){
 const result=new Map();let row=null;
 for(const l of clean(storyboard)){
  if(/^ {0,3}#{1,3}(?:\s|$)/.test(l)){
   const scene=/^### Creative Preflight: (S\d{2,})\s*$/.exec(l)?.[1];
   if(scene){if(result.has(scene))throw Error('Duplicate Creative Preflight '+scene);row={};result.set(scene,row);}else row=null;
   continue;
  }
  const m=/^ {0,3}[-*]\s+(Benchmark|Proof pose):\s*(.+)$/.exec(l);
  if(m&&row){if(row[m[1]])throw Error('Duplicate '+m[1]);row[m[1]]=m[2].split('|').map(x=>x.trim());}
 }
 return result;
}
function loadRegistry(root){
 const abs=path.join(root,CATALOG),raw=fs.readFileSync(abs),json=JSON.parse(raw);
 if(json.schemaVersion!==1||!json.sources||!json.entries)throw Error('Invalid visual benchmark catalog');
 return {registrySha256:digest(raw),catalog:json};
}
function sourceAssets(root,catalog,id){
 const entry=catalog.entries[id];
 if(!entry||!Object.hasOwn(catalog.entries,id))throw Error('Unverified benchmark reference: '+id);
 const media=catalog.sources[entry.source];
 if(!media||!Number.isInteger(media.frames)||!Number.isInteger(media.fps)||!/^[0-9a-f]{64}$/.test(media.sha256)||!Array.isArray(entry.frames)||entry.frames.length===0||entry.frames.some((f,i)=>!Number.isInteger(f)||f<0||f>=media.frames||i>0&&f<=entry.frames[i-1]))throw Error('Invalid reference frame geometry: '+id);
 if(!Array.isArray(entry.assets)||entry.assets.length===0)throw Error('No reference files: '+id);
 const assets=entry.assets.map(a=>{
  if(!/^[A-Za-z0-9][A-Za-z0-9._-]*\.(jpg|mp4|png)$/.test(a.file)||!/^[a-f0-9]{64}$/.test(a.sha256))throw Error('Invalid reference asset: '+id);
  const absolute=path.join(root,path.dirname(CATALOG),a.file);
  if(!fs.lstatSync(absolute).isFile()||digest(fs.readFileSync(absolute))!==a.sha256)throw Error('Missing/stale reference asset: '+a.file);
  return {path:path.posix.join(path.posix.dirname(CATALOG),a.file),sha256:a.sha256,kind:a.kind};
 });
 const bounded=entry.status!==undefined;
 if(bounded&&(!['limited-draft-study','bounded-native-reference'].includes(entry.status)||typeof entry.referenceScope!=='string'||entry.referenceScope.trim().length<20||typeof entry.exclusions!=='string'||entry.exclusions.trim().length<20))throw Error('Benchmark reference requires bounded use and exclusions: '+id);
 return {referenceFrames:entry.frames,referenceAssets:assets,sourceSha256:media.sha256,...(bounded?{referenceStatus:entry.status,referenceScope:entry.referenceScope,referenceExclusions:entry.exclusions}:{})};
}
export function collectVisualBenchmark(root,project,manifest,{frameOffset=0,frames=manifest.durationInFrames,onlyScene}={}){
 if(!Number.isInteger(frameOffset)||frameOffset<0||!Number.isInteger(frames)||frames<1||frameOffset+frames>manifest.durationInFrames)throw Error('Invalid candidate benchmark scope');
 const filename=path.join(project,'STORYBOARD.md'),text=fs.existsSync(filename)?fs.readFileSync(filename,'utf8'):'';
 const plans=/^ {0,3}[-*]\s+(Benchmark|Proof pose):/m.test(text)?benchmarkPlan(text):new Map();
 const segments=manifest.segments??[],scenes=[];
 for(const [scene,p] of plans){
  if(onlyScene&&onlyScene!==scene||!p.Benchmark&&!p['Proof pose'])continue;
  const matches=segments.filter(x=>x.id===scene||x.id.endsWith(scene)||/^S\d{2,}\b/.exec(x.title??'')?.[0]===scene);
  if(matches.length>1)throw Error('Ambiguous benchmark storyboard scene: '+scene);
  const seg=matches[0];
  if(!seg)throw Error('Benchmark storyboard scene not in render manifest: '+scene+'; move superseded receipts to a separate history section without active Creative Preflight headings.');
  const start=seg.startFrame,end=start+seg.durationInFrames;
  if(start>=frameOffset+frames||end<=frameOffset)continue;
  scenes.push({scene:seg.id,shortScene:scene,start,end,plan:p});
 }
 if(onlyScene&&!scenes.length)throw Error('No benchmark evidence for scene '+onlyScene);
 if(!scenes.length)return {registrySha256:null,scenes:[]};
 const {registrySha256,catalog}=loadRegistry(root);
 return {registrySha256,scenes:scenes.map(({scene,shortScene,start,end,plan})=>{
  const bench=plan.Benchmark??[],pose=plan['Proof pose']??[];
  const [reference,matchingFunction,comparisonPlan]=bench;
  if(bench.length!==3||matchingFunction.length<8||comparisonPlan.length<8)throw Error('Benchmark function and concrete comparison required: '+scene);
  const verified=sourceAssets(root,catalog,reference);
  if(pose.length!==2||pose[1].length<12)throw Error('Proof pose or reasoned N/A required: '+scene);
  let kind='N/A',planned=[];
  if(pose[0]!=='N/A'){
   const m=/^(POSE|CONTACT|CUT|GAZE|OCCLUSION) (f\d+(?:\/f\d+){2,})$/.exec(pose[0]);
   if(!m)throw Error('Proof pose needs 3+ ordered global frames: '+scene);
   kind=m[1];planned=m[2].split('/').map(x=>Number(x.slice(1)));
   if(planned.some((f,i)=>!Number.isSafeInteger(f)||f<start||f>=end||f<frameOffset||f>=frameOffset+frames||i>0&&f<=planned[i-1]))throw Error('Proof frame outside the scene/rendered scope or unordered: '+scene+'; use scene-global frames and capture the whole planned pose, or render a diagnostic without a review receipt.');
  }
  return {scene,shortScene,reference,...verified,matchingFunction,comparisonPlan,proof:{kind,frames:planned,criterion:pose[1]}};
 })};
}
