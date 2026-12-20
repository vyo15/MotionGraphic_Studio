import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
const detail=s=>typeof s==='string'&&s.length>=16&&new Set(s.toLowerCase().match(/[\p{L}\p{N}]+/gu)).size>=4&&!/^(?:tbd|todo|n\/a|pending|semua sudah bagus)/i.test(s);
export const characterProofKey=k=>/^Character proof(?: [2-9])?$/.test(k);
export function parseCharacterProof(fields,{required=false}={}){
 const keys=Object.keys(fields).filter(characterProofKey).sort(),errors=[],actors=[];
 const absence=fields['Character absent'];
 if(required&&!keys.length&&!detail(absence))errors.push('Character proof required, or Character absent with concrete frame-specific reason.');
 if(absence!==undefined&&(!detail(absence)||keys.length))errors.push('Character absent must be concrete and mutually exclusive with actor proof.');
 if(keys.some((k,i)=>k!==(i?'Character proof '+(i+1):'Character proof')))errors.push('Character proof rows must be numbered consecutively.');
 for(const key of keys){
  const [actor,source,range,mode,identity,mechanics,material,acting,headwear,...extra]=(fields[key]??'').split('|').map(x=>x.trim());
  const frames=/^f\d+(?:\/f\d+){2,}$/.test(range??'')?range.split('/').map(x=>Number(x.slice(1))):[];
  const reasons=[identity,mechanics,material,acting,headwear];
  if(extra.length||!/^[a-z][a-z0-9_-]{1,48}$/i.test(actor??'')||!/^src\/(?:[\w-]+\/)*[\w.-]+\.(?:tsx|ts|jsx|js|mjs)$/.test(source??'')||source.split('/').some(x=>x==='.'||x==='..')||!['still','moving'].includes(mode)||frames.length<3||frames.some((f,i)=>!Number.isSafeInteger(f)||i>0&&f<=frames[i-1])||!reasons.every(detail)||new Set(reasons.map(v=>v?.toLowerCase())).size!==5){errors.push(key+' needs stable actor ID | local source | 3+ ordered global frames | still/moving | identity/shape | mechanics/contact | material/light | acting/subtext | hair/headwear coverage. Use concrete distinct statements.');continue;}
  if(actors.some(a=>a.actor.toLowerCase()===actor.toLowerCase())){errors.push('Duplicate actor '+actor);continue;}
  actors.push({actor,source,frames,mode,identity,mechanics,material,acting,headwear});
 }
 return {ok:errors.length===0,errors,actors,absence:absence??null};
}
export function bindCharacterProof(project,fields,{required=false,proofFrames,sceneStart,sceneEnd}={}){
 const parsed=parseCharacterProof(fields,{required});if(!parsed.ok)throw Error(parsed.errors.join('; '));
 const root=fs.realpathSync(project);
 return parsed.actors.map(a=>{
  const f=path.resolve(root,a.source),actual=fs.realpathSync(f),rel=path.relative(root,actual);
  if(rel.startsWith('..'+path.sep)||rel==='..'||path.isAbsolute(rel)||!fs.lstatSync(f).isFile()||path.relative(root,f)!==rel)throw Error('Character source is not a regular local authored file: '+a.source);
  if(a.frames.some(f=>f<sceneStart||f>=sceneEnd||!proofFrames?.includes(f)))throw Error('Character proof frames must be inside scene/render and included in Proof pose: '+a.actor);
  return {...a,sourceSha256:createHash('sha256').update(fs.readFileSync(actual)).digest('hex')};
 });
}
