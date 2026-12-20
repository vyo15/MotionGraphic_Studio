import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {requireMediaTool} from './media-executables.mjs';
export const CREATIVE_ISSUES=['anatomy','continuity','repeat','outside-scope','camera','staging','depth','material','emotional-clarity','character-consistency','environment-storytelling','acting','caption'];
function sha(file){return createHash('sha256').update(fs.readFileSync(file)).digest('hex')}
function clip(file,base,probe){
 const abs=path.resolve(base,file);
 if(path.extname(abs).toLowerCase()!=='.mp4'||!fs.statSync(abs).isFile())throw Error('Actual MP4 file required: '+file);
 const r=spawnSync(probe.cmd,[...probe.pre,'-v','error','-select_streams','v:0','-count_frames','-show_entries','stream=width,height,avg_frame_rate,nb_read_frames','-of','json',abs],{encoding:'utf8',windowsHide:true,timeout:120000,maxBuffer:1024*1024});
 if(r.error||r.status!==0)throw Error('Cannot probe actual MP4: '+file);
 const v=JSON.parse(r.stdout).streams?.[0],fps=v?.avg_frame_rate?.split('/').map(Number),rate=fps?.[0]/fps?.[1],frames=Number(v?.nb_read_frames);
 if(!Number.isSafeInteger(frames)||frames<1||!Number.isFinite(rate)||rate<=0||!Number.isInteger(v.width)||!Number.isInteger(v.height))throw Error('Invalid actual MP4 geometry: '+file);
 return {sha256:sha(abs),frames,width:v.width,height:v.height,fps:rate};
}
const validText=(s,n)=>typeof s==='string'&&s.trim().length>=n;
export function scoreCreativePairs(report,{baseDir=process.cwd()}={}){
 if(report?.schemaVersion!==2||!['blind-comparison','revision-diagnostic'].includes(report.mode)||!Array.isArray(report.pairs)||!report.pairs.length)throw Error('Use schemaVersion 2 with actual MP4 paths, matched brief and mode; schema 1 summaries are not verified evidence');
 const blind=report.mode==='blind-comparison',data={before:[],after:[]},cases=new Set(),cache=new Map(),proof=[];
 const probe=requireMediaTool('ffprobe');
 const getClip=file=>{const full=path.resolve(baseDir,file);if(!cache.has(full))cache.set(full,clip(full,baseDir,probe));return cache.get(full)};
 for(const pair of report.pairs){
  if(!validText(pair.caseId,1)||cases.has(pair.caseId)||!validText(pair.brief,12)||!['A','B'].includes(pair.after)||pair.reviewerBlinded!==blind||!pair.a||!pair.b)throw Error('Need unique paired case, matched brief and reviewer mode');
  cases.add(pair.caseId);
  const geometry=[];
  for(const [key,r] of [['A',pair.a],['B',pair.b]]){
   if(!validText(r.videoPath,1)||!/^[0-9a-f]{64}$/.test(r.videoSha256??'')||!Array.isArray(r.findings)||!Array.isArray(r.reviewedFrames)||r.reviewedFrames.length<3||!validText(r.reviewNotes,18))throw Error('Need actual clip identity, sampled frame list, findings and concrete review notes');
   const m=getClip(r.videoPath);
   if(m.sha256!==r.videoSha256||r.frameCount!==m.frames)throw Error('Actual MP4 hash or declared frame count mismatch: '+pair.caseId+' '+key);
   if(blind&&(!Number.isSafeInteger(r.revisionRounds)||r.revisionRounds<0||typeof r.firstPreviewPass!=='boolean'))throw Error('Blind comparison needs observed revision counts and first preview outcome');
   if(!blind&&(r.revisionRounds!=null||r.firstPreviewPass!=null))throw Error('Revision diagnostic cannot claim first-preview or causal revision metrics');
   const unique=new Set(),frames=new Set(r.reviewedFrames);
   if(frames.size!==r.reviewedFrames.length||[...frames].some(f=>!Number.isSafeInteger(f)||f<0||f>=m.frames))throw Error('Reviewed frame outside actual video or duplicated');
   for(const f of r.findings){
    const k=f?.type+':'+f?.frame;if(!CREATIVE_ISSUES.includes(f?.type)||!frames.has(f.frame)||!validText(f.observed,18)||unique.has(k))throw Error('Finding needs actual reviewed frame, unique category and concrete observation');
    unique.add(k);
   }
   geometry.push(m); data[key===pair.after?'after':'before'].push(r);proof.push({caseId:pair.caseId,clip:key,...m,reviewedFrames:[...frames].sort((a,b)=>a-b)});
  }
  if(geometry[0].sha256===geometry[1].sha256)throw Error('Creative pair must have distinct outputs');
  if(['frames','width','height','fps'].some(k=>geometry[0][k]!==geometry[1][k]))throw Error('Pair must have matched frame count, dimensions and fps');
  if(JSON.stringify([...pair.a.reviewedFrames].sort((a,b)=>a-b))!==JSON.stringify([...pair.b.reviewedFrames].sort((a,b)=>a-b)))throw Error('Compare matched frame samples in A and B');
 }
 const result={schemaVersion:2,mode:report.mode,caseCount:cases.size,proof,limitation:blind?'Reported review metrics; not an automatic judgement of feel or causal effect.':'Nonblind revision diagnosis; no inference about first preview or revision reduction.'};
 for(const [key,rs] of Object.entries(data))result[key]={...(blind?{firstPreviewPass:rs.filter(r=>r.firstPreviewPass).length,firstPreviewRate:rs.filter(r=>r.firstPreviewPass).length/rs.length,revisionRounds:rs.reduce((n,r)=>n+r.revisionRounds,0)}:{}),findings:Object.fromEntries(CREATIVE_ISSUES.map(k=>[k,rs.flatMap(r=>r.findings).filter(f=>f.type===k).length]))};
 return result;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){
 try{if(process.argv.length!==3)throw Error('Usage: node tools/creative-pair-score.mjs reviewed-pairs.json');const file=path.resolve(process.argv[2]);console.log(JSON.stringify(scoreCreativePairs(JSON.parse(fs.readFileSync(file,'utf8')),{baseDir:path.dirname(file)}),null,2));}
 catch(e){console.error(e.message);process.exitCode=1;}
}
