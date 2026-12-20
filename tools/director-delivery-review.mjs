import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {candidateInventory} from './preview-candidate.mjs';
export const lenses=['story-attention','world-camera','anatomy-contact','material-depth','caption-composition','motion-continuity'];
export const sha=b=>createHash('sha256').update(b).digest('hex');
export const fileSha=f=>sha(fs.readFileSync(f));
export function reviewBinding(root,project,video){
 const rows=candidateInventory(project).filter(x=>x.path!=='QA-REPORT.md'&&x.path!=='production/SCENE-VO-ACC-BOARD.md');
 return {sourceSha256:sha(JSON.stringify(rows)),videoSha256:fileSha(video),masterRulesSha256:fileSha(path.join(root,'contracts/studio-capabilities.json'))};
}
const clean=s=>typeof s==='string'?s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim():'';
const generic=/\b(?:semua|everything|all) (?:sudah |is |looks )?(?:sesuai|baik|bagus|ok|fine|passed)|\b(?:sesuai standar|no issues|tidak ada masalah|looks good)\b/u;
const detail=s=>{const t=clean(s);return t.length>=24&&new Set(t.split(' ')).size>=5&&(!generic.test(t)||t.split(' ').length>=12)};
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const integers=a=>Array.isArray(a)&&a.every(Number.isSafeInteger)&&new Set(a).size===a.length;
const evidenceDigest=r=>sha(JSON.stringify([r.frameOffset,r.frames,r.results,r.directorEvidence,r.directorRiskProof??[],r.directorBenchmark??null,r.visualRegression??null]));
const riskLens={CONTACT:'anatomy-contact',POSE:'anatomy-contact',OCCLUSION:'anatomy-contact',CUT:'motion-continuity',GAZE:'story-attention'};
export function reviewTemplate(report,manifest){
 const start=report.frameOffset,end=start+report.frames;
 const scenes=(manifest.segments??[]).filter(s=>s.startFrame<end&&s.startFrame+s.durationInFrames>start);
 return {schemaVersion:2,binding:report.reviewBinding,evidenceSha256:evidenceDigest(report),frameOffset:start,frames:report.frames,reviewedPages:[],playback:{status:'NOT_TESTED',observed:''},checks:scenes.flatMap(s=>lenses.map(lens=>({scene:s.id,lens,status:'NOT_TESTED',observed:'',frames:[],openMajor:true,...(lens==='anatomy-contact'?{naReason:''}:{})}))),benchmarkComparisons:(report.directorBenchmark?.scenes??[]).map(s=>({scene:s.scene,reference:s.reference,referenceFrames:s.referenceFrames,frames:[],observed:'',decision:'NOT_TESTED'}))};
}
export function validateDeliveryReview(report,manifest,receipt,binding){
 const errors=[],need=(ok,msg)=>{if(!ok)errors.push(msg);};
 if(!report||!manifest)return {ok:false,status:'REVIEW_BLOCKED',errors:['Missing report or manifest']};
 const start=report.frameOffset,end=start+report.frames;
 need(Number.isSafeInteger(start)&&start>=0&&Number.isSafeInteger(report.frames)&&report.frames>0&&Number.isSafeInteger(end),'Invalid report scope');
 need(report.reviewBinding&&same(report.reviewBinding,binding),'Stale source, Master rules or video');
 need(receipt?.schemaVersion===2&&same(receipt.binding,binding)&&receipt.evidenceSha256===evidenceDigest(report)&&receipt.frameOffset===start&&receipt.frames===report.frames,'Receipt scope/hash mismatch; regenerate v2 receipt');
 need(Array.isArray(report.results)&&report.results.length>0&&report.results.some(x=>x?.level==='OK')&&report.results.every(x=>['OK','INFO','WARN'].includes(x?.level)&&typeof x.area==='string'&&x.area.trim()&&typeof x.msg==='string'&&x.msg.trim()),'Technical render QA FAIL or missing results');
 const pages=Array.isArray(report.directorEvidence?.pages)?report.directorEvidence.pages:[];
 const ids=pages.map(p=>p?.page),selected=new Set();
 need(report.directorEvidence?.status==='generated_for_manual_review'&&pages.length>0&&integers(ids)&&ids.every(x=>x>0),'Missing or invalid rendered director pages');
 for(const p of pages){
  const frames=Array.isArray(p?.frames)?p.frames.map(f=>f?.globalFrame):[];
  need(frames.length>0&&integers(frames)&&frames.every(f=>f>=start&&f<end&&!selected.has(f)),'Invalid/duplicate sampled frame outside render scope');
  frames.forEach(f=>selected.add(f));
 }
 const actual=receipt?.reviewedPages;
 need(integers(actual)&&actual.length===ids.length&&ids.every(n=>actual.includes(n)),'All actual color/grayscale pages need review');
 need(receipt?.playback?.status==='PASS'&&detail(receipt.playback.observed),'Normal-speed playback not reviewed with specific observations');
 const required=reviewTemplate({...report,directorBenchmark:null},manifest).checks,checks=Array.isArray(receipt?.checks)?receipt.checks:[];
 need(required.length>0&&checks.length===required.length,'Missing/extra per-scene review lens');
 const seen=new Map(),notes=new Set([clean(receipt?.playback?.observed)]);
 const sceneScope=id=>{const seg=(manifest.segments??[]).find(s=>s.id===id);return seg?[Math.max(start,seg.startFrame),Math.min(end,seg.startFrame+seg.durationInFrames)]:[0,0]};
 const validFrames=(frames,id)=>{const [lo,hi]=sceneScope(id);return integers(frames)&&frames.length>0&&frames.every(f=>selected.has(f)&&f>=lo&&f<hi)};
 for(const row of checks){
  if(!row){need(false,'Missing review row');continue;}
  const key=row.scene+'|'+row.lens,frames=row.frames;
  need(!seen.has(key)&&required.some(x=>x.scene===row.scene&&x.lens===row.lens),'Invalid/duplicate row '+key);seen.set(key,row);
  need(row.status==='PASS'||row.status==='N/A'&&row.lens==='anatomy-contact','Review not passed '+key+' '+row.status);
  need(row.openMajor===false,'Open major defect '+key);
  const note=clean(row.observed);
  need(detail(row.observed)&&!notes.has(note),'Generic or duplicate observation '+key);notes.add(note);
  if(row.status==='N/A')need(detail(row.naReason)&&!notes.has(clean(row.naReason))&&/\b(?:no|without|tanpa|tidak ada|tidak terlihat)\b/i.test(row.naReason),'Anatomy N/A needs a distinct scene-specific absence reason '+key);
  const valid=validFrames(frames,row.scene);
  need(valid,'Frame evidence not in actual sheet/scene '+key);
  const [lo,hi]=sceneScope(row.scene),size=hi-lo;
  // Keep short scopes usable; longer movement claims must span time, not the same first two frames.
  if(row.lens==='motion-continuity'&&valid&&size>=2)need(frames.length>=2&&Math.max(...frames)-Math.min(...frames)>=Math.max(1,Math.floor((size-1)/2)),'Continuity needs temporally separated samples '+key);
 }
 for(const x of required)need(seen.has(x.scene+'|'+x.lens),'Missing '+x.scene+'|'+x.lens);
 const risks=report.directorRiskProof??[];
 need(Array.isArray(risks),'Invalid rendered risk proof');
 for(const risk of Array.isArray(risks)?risks:[]){
  const row=seen.get(risk?.scene+'|'+riskLens[risk?.kind]);
  need(riskLens[risk?.kind]&&validFrames(risk?.frames,risk?.scene)&&risk.frames.every((f,i)=>!i||risk.frames[i-1]<f)&&row?.status==='PASS'&&Array.isArray(row.frames)&&risk.frames.every(f=>row.frames.includes(f)),'Required rendered risk frames not reviewed '+risk?.scene+' '+risk?.kind);
 }
 const benchmarks=report.directorBenchmark?.scenes??[],comparisons=receipt?.benchmarkComparisons??[];
 need(Array.isArray(benchmarks)&&Array.isArray(comparisons)&&benchmarks.length===comparisons.length,'Missing/extra benchmark comparisons');
 for(const b of Array.isArray(benchmarks)?benchmarks:[]){
  const matches=(Array.isArray(comparisons)?comparisons:[]).filter(x=>x?.scene===b?.scene),r=matches[0],frames=b?.proof?.frames??[];
  need(matches.length===1&&r.reference===b.reference&&same(r.referenceFrames,b.referenceFrames)&&r.decision==='PASS'&&detail(r.observed)&&!notes.has(clean(r.observed))&&validFrames(r.frames,b.scene)&&integers(frames)&&frames.every(f=>r.frames.includes(f)),'Benchmark comparison missing or mismatched '+b?.scene);
  if(r)notes.add(clean(r.observed));
 }
 return {ok:!errors.length,status:errors.length?'REVIEW_BLOCKED':'REVIEW_EVIDENCE_COMPLETE',errors,note:'Reviewer evidence completeness only; not an aesthetic score or ACC.'};
}
export function verifyEvidenceFiles(report,dir){
 const root=fs.realpathSync(dir),seen=new Set();
 const invalid=r=>!r||r==='..'||r.startsWith('..'+path.sep)||path.isAbsolute(r);
 for(const p of report.directorEvidence?.pages??[])for(const [rel,digest] of [[p.color,p.colorSha256],[p.grayscale,p.grayscaleSha256]]){
  const fail=()=>{throw Error('Missing/stale director evidence: '+rel)};
  if(typeof rel!=='string'||path.isAbsolute(rel)||!/^[a-f\d]{64}$/.test(digest??''))fail();
  const f=path.resolve(root,rel);
  if(invalid(path.relative(root,f))||!fs.existsSync(f)||!fs.lstatSync(f).isFile())fail();
  const actual=fs.realpathSync(f);
  if(invalid(path.relative(root,actual))||seen.has(actual)||fileSha(actual)!==digest)fail();
  seen.add(actual);
 }
}
