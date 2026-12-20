import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
const issues=['anatomy','continuity','repeat','outside-scope'];
export function scoreCreativePairs(report){
 if(report?.schemaVersion!==1||!Array.isArray(report.pairs)||!report.pairs.length)throw Error('Need actual reviewed creative pairs');
 const data={before:[],after:[]},cases=new Set();
 for(const pair of report.pairs){
  if(typeof pair.caseId!=='string'||!pair.caseId.trim()||cases.has(pair.caseId)||typeof pair.brief!=='string'||pair.brief.trim().length<12||!['A','B'].includes(pair.after)||pair.reviewerBlinded!==true||!pair.a||!pair.b)throw Error('Need unique paired case, matched brief and independent blind review');
  cases.add(pair.caseId);
  for(const [key,r] of [['A',pair.a],['B',pair.b]]){
   if(!/^[0-9a-f]{64}$/.test(r.videoSha256??'')||!Array.isArray(r.findings)||!Number.isSafeInteger(r.revisionRounds)||r.revisionRounds<0||typeof r.firstPreviewPass!=='boolean'||!r.findings.every(f=>issues.includes(f?.type)&&Number.isSafeInteger(f.frame)&&f.frame>=0&&typeof f.observed==='string'&&f.observed.trim().length>=18))throw Error('Need actual clip identity, frame diagnostics and revision count');
   data[key===pair.after?'after':'before'].push(r);
  }
  if(pair.a.videoSha256===pair.b.videoSha256)throw Error('Creative pair must have two distinct outputs');
 }
 const result={caseCount:cases.size};
 for(const [key,rs] of Object.entries(data))result[key]={firstPreviewPass:rs.filter(r=>r.firstPreviewPass).length,firstPreviewRate:rs.filter(r=>r.firstPreviewPass).length/rs.length,revisionRounds:rs.reduce((n,r)=>n+r.revisionRounds,0),findings:Object.fromEntries(issues.map(k=>[k,rs.flatMap(r=>r.findings).filter(f=>f.type===k).length]))};
 return result;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){
 try{if(process.argv.length!==3)throw Error('Usage: node tools/creative-pair-score.mjs reviewed-pairs.json');console.log(JSON.stringify(scoreCreativePairs(JSON.parse(fs.readFileSync(process.argv[2],'utf8'))),null,2));}
 catch(e){console.error(e.message);process.exitCode=1;}
}
