#!/usr/bin/env node
/** Comparative production benchmark; actual media identity via existing creative-pair-score. Missing data stays missing. */
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath,pathToFileURL} from 'node:url';import {createHash} from 'node:crypto';
import {scoreCreativePairs} from './creative-pair-score.mjs';
const sha=b=>createHash('sha256').update(b).digest('hex'),finite=Number.isFinite;
export const dimensions=['story','emotion','acting','geometry','pacing','audio','readability','continuity'];
function evidence(base,e){if(!e||typeof e.file!=='string'||!/^[a-f0-9]{64}$/.test(e.sha256??''))return false;try{const root=fs.realpathSync(base),p=path.resolve(root,e.file),rel=path.relative(root,fs.realpathSync(p));return rel!==''&&rel!=='..'&&!rel.startsWith('..'+path.sep)&&!path.isAbsolute(rel)&&!fs.lstatSync(p).isSymbolicLink()&&fs.statSync(p).isFile()&&sha(fs.readFileSync(p))===e.sha256;}catch{return false;}}
function measured(base,m){if(m===null||m===undefined)return null;if(!finite(m.value)||m.value<0||!evidence(base,m.evidence)||typeof m.basis!=='string'||m.basis.length<6)throw Error('Measured value lacks current evidence or basis');return m.value;}
export function relativeReduction(before,after){return before===null||after===null?{before,after,state:'UNMEASURED',percent:null}:before===0?{before,after,state:'BASELINE_ZERO_RAW_ONLY',percent:null}:{before,after,state:'MEASURED',percent:(before-after)/before*100};}
export function scoreBenchmarkMetrics(record,{baseDir=process.cwd()}={}){
 const targets={majorRevisions:50,recurringErrorsPer10Scenes:70,tokens:30,readyPreviewMinutes:40},out={};
 for(const [k,target] of Object.entries(targets)){const b=measured(baseDir,record.control?.[k]),c=measured(baseDir,record.candidate?.[k]);out[k]={...relativeReduction(b,c),targetPercent:target};}
 const safety={};for(const k of ['accIllegal','sourceLoss','overBudget','majorAtReady']){const value=measured(baseDir,record.candidate?.[k]);safety[k]={value,target:0,state:value===null?'UNMEASURED':value===0?'MEETS_SCOPE_LIMIT':'EXCEEDS_LIMIT'};}
 const dims={};for(const k of dimensions){const d=record.review?.[k];if(!d||d.score===null){dims[k]={score:null,status:d?.status??'NOT_REVIEWED'};continue;}if(!Number.isInteger(d.score)||d.score<1||d.score>5||typeof d.timecode!=='string'||typeof d.note!=='string'||!evidence(baseDir,d.evidence)||!['FRAME_REVIEW_ONLY','BLIND_USER_REVIEW','FULL_OPERATOR_REVIEW'].includes(d.status))throw Error('Invalid dimension review '+k);dims[k]={score:d.score,status:d.status,timecode:d.timecode,note:d.note};}
 return {metrics:out,safety,dimensions:dims,userReview:record.userReview??'PENDING_NOT_MEASURED',qualityClaim:'NO_UNIVERSAL_OR_CAUSAL_CLAIM'};
}

// Human/operator review lanes are independent of measured rig or media validity.
// A hash verifies reference bytes, not the truth of the review or user authorization.
const reviewLaneStatuses=Object.freeze({technicalQA:['PASS','DRAFT_FAIL','FAIL'],geometry:['PASS','FAIL','INCOMPLETE'],artistic:['REJECTED','EDITORIAL_PROVISIONAL','REVIEWED_NO_ACC'],listening:['REJECTED','REVIEWED_NO_ACC','NOT_AVAILABLE']});
export function verifyReviewLanes(record,{baseDir=process.cwd()}={}){
 const supplied=record?.reviewLanes??{};if(!supplied||typeof supplied!=='object'||Array.isArray(supplied)||Object.keys(supplied).some(k=>!Object.hasOwn(reviewLaneStatuses,k)))throw Error('Invalid or unauthorized review lane');
 const lanes={};
 for(const [k,allowed] of Object.entries(reviewLaneStatuses)){
  const v=supplied[k];
  if(v===undefined){lanes[k]={status:'NOT_REVIEWED'};continue;}
  if(!v||!allowed.includes(v.status)||typeof v.basis!=='string'||v.basis.trim().length<6||!evidence(baseDir,v.evidence))throw Error('Review lane lacks valid evidence or status: '+k);
  lanes[k]={status:v.status,basis:v.basis,evidence:v.evidence,verification:'REFERENCE_BYTES_MATCH_NOT_APPROVAL'};
 }
 lanes.approval={status:'NOT_GRANTED_BY_BENCHMARK'};lanes.integration={status:'NOT_AUTHORIZED_BY_BENCHMARK'};
 const blockers=Object.entries(lanes).filter(([k,v])=>['FAIL','DRAFT_FAIL','INCOMPLETE','REJECTED'].includes(v.status)).map(([k,v])=>({lane:k,status:v.status}));
 return {lanes,blockers};
}

export function productionBenchmark(doc,{baseDir=process.cwd()}={}){
 if(doc?.schemaVersion!==1||!Array.isArray(doc.pilots)||new Set(doc.pilots.map(p=>p.id)).size!==doc.pilots.length||doc.pilots.some(p=>!['P1','P2','P3'].includes(p.id)))throw Error('Unique P1/P2/P3 records required');
 const pairs=doc.pilots.filter(p=>p.pair).map(p=>p.pair);const media=pairs.length?scoreCreativePairs({schemaVersion:2,mode:'revision-diagnostic',pairs},{baseDir}):null;
 const pilots=doc.pilots.map(p=>({id:p.id,mediaStatus:p.pair?'ACTUAL_PAIR_VERIFIED_NOT_BLIND':'MISSING_PAIR',briefEvidence:evidence(baseDir,p.briefEvidence)?'SOURCE_REFERENCE_HASH_MATCH':'MISSING_OR_STALE',controlSource:evidence(baseDir,p.controlSource)?'SOURCE_REFERENCE_HASH_MATCH':'MISSING_OR_STALE',candidateSource:evidence(baseDir,p.candidateSource)?'SOURCE_REFERENCE_HASH_MATCH':'MISSING_OR_STALE',...scoreBenchmarkMetrics(p,{baseDir}),...(()=>{const review=verifyReviewLanes(p,{baseDir});return {reviewLanes:review.lanes,reviewBlockers:review.blockers};})()}));
 return {schemaVersion:1,pilotCount:pilots.length,completePairCount:pairs.length,media,pilots,readiness:pilots.some(p=>p.reviewBlockers.length)?'DIAGNOSTIC_ONLY_WITH_REVIEW_BLOCKER':'DIAGNOSTIC_ONLY_PENDING_USER_AND_PLAYBACK_REVIEW',tokenClaim:false,automaticApproval:false};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){try{const f=path.resolve(process.argv[2]);console.log(JSON.stringify(productionBenchmark(JSON.parse(fs.readFileSync(f,'utf8')),{baseDir:path.dirname(f)}),null,2));}catch(e){console.error('[BENCHMARK BLOCKED]',e.message);process.exitCode=1}}
