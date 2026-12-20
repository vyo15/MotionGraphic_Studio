const concrete=s=>typeof s==='string'&&s.length>=18&&new Set(s.toLowerCase().match(/[\p{L}\p{N}]+/gu)).size>=4&&!/^(?:tbd|todo|n\/a|pending|semua sudah bagus)/i.test(s);
export const performanceProofKey=k=>k==='Performance beat'||k==='Performance absent';
/** One scene-level performance plan builds on the same Character proof actors and Proof pose frames.
 * It never invents facts about a real story, adds a new timeline, or certifies audience response. */
export function parsePerformanceProof(fields,{required=false,actors=[],proofFrames=[]}={}){
 const value=fields['Performance beat'],absence=fields['Performance absent'],errors=[];
 if(required&&!value&&!concrete(absence))errors.push('Performance beat required or concrete Performance absent for a non-acting shot');
 if(absence!==undefined&&(!concrete(absence)||value||actors.length))errors.push('Performance absent cannot replace a visible acting character or coexist with Performance beat');
 if(value===undefined)return {ok:!errors.length,errors,plan:null,absence:absence??null};
 const [mode,focal,range,audioMode,intention,acting,reaction,pov,subtext,...extra]=value.split('|').map(s=>s.trim());
 const frames=/^f\d+(?:\/f\d+){2,}$/.test(range??'')?range.split('/').map(v=>Number(v.slice(1))):[];
 const descriptions=[intention,acting,reaction,pov,subtext],known=new Set(actors.map(a=>a.actor.toLowerCase()));
 if(extra.length||!['dialogue','action','reaction','hold'].includes(mode)||!(focal==='pov'||known.has(focal?.toLowerCase()))||!['recorded','provisional','silent'].includes(audioMode)||frames.length<(mode==='hold'?3:4)||frames.some((f,i)=>!Number.isSafeInteger(f)||i&&f<=frames[i-1]||!proofFrames.includes(f))||!descriptions.every(concrete)||new Set(descriptions.map(v=>v?.toLowerCase())).size!==5)errors.push('Performance beat needs mode | focal actor ID/pov | ordered global Proof pose frames (4+ or 3 hold) | recorded/provisional/silent | story intention | eye/body/action progression | listener reaction or deliberate hold | POV framing/body | fact/subtext boundary');
 return {ok:errors.length===0,errors,plan:errors.length?null:{mode,focal,frames,audioMode,intention,acting,reaction,pov,subtext},absence:null};
}
