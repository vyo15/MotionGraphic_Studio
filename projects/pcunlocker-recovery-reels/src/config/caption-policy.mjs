/** Single frame resolver for the narration-owned policy. Old beats without policy keep captions. */
export const isSilentNarration = text => !String(text ?? '').trim() || /^\s*\([^)]*(?:tidak ada vo|tanpa vo|visual hold|silent cover)[^)]*\)\s*$/i.test(String(text));
export const normalizeCoverage=text=>String(text??'').normalize('NFKC').toLocaleLowerCase('id').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
export const beatAtFrame=(n,frame)=>n?.beats?.find(b=>frame>=b.startFrame&&frame<b.endFrame);
export const captionMode=b=>!b||isSilentNarration(b.text)||/\bcover\b/i.test(b.scene??'')?'none':b.captionPolicy==='omit'?'omit':'show';
export const captionVisibleAt=(n,frame)=>captionMode(beatAtFrame(n,frame))==='show';
export const toFrame=(ms,fps)=>Math.round(ms*fps/1000);
/** Preserve full word intervals. At a show/omit boundary only visibility changes, never audio or ASR. */
export const captionAtFrame=(words,frame,fps,n)=>n&&!captionVisibleAt(n,frame)?undefined:words.find(w=>frame>=toFrame(w.startMs,fps)&&frame<toFrame(w.endMs,fps));
export function validateCaptionPolicies(n,{fps=30,tracks}={}){
 const errors=[],explicit=n?.beats?.some(b=>b.captionPolicy!==undefined);for(const [i,b] of (n?.beats??[]).entries()){
  const label=`Caption policy beat ${i+1}`;
  if(b.captionPolicy===undefined){if(explicit||b.captionTarget!==undefined||b.visualMode!==undefined||b.captionReason!==undefined)errors.push(label+': incomplete policy');continue;}
  if(!['show','omit','none'].includes(b.captionPolicy)||!['typography','object','mixed','silent'].includes(b.visualMode)||typeof b.captionReason!=='string'||!b.captionReason.trim()){errors.push(label+': invalid mode/policy/reason');continue;}
  const silent=isSilentNarration(b.text)||/\bcover\b/i.test(b.scene??'');
  if(silent){if(b.captionPolicy!=='none'||b.visualMode!=='silent'||!isSilentNarration(b.text)||b.captionTarget!==undefined)errors.push(label+': silent/cover requires none, no speech or target');continue;}
  if(b.captionPolicy==='none'||b.visualMode==='silent')errors.push(label+': spoken beat cannot use none/silent');
  if(b.captionPolicy==='omit'){
   if(b.visualMode!=='typography'||typeof b.captionTarget!=='string'||!b.captionTarget.trim())errors.push(label+': omit requires typography and literal captionTarget');
   if((b.endFrame-b.startFrame)/fps<Math.max(1,normalizeCoverage(b.text).split(' ').length/4))errors.push(label+': insufficient declared reading time (max 4 words/s, min 1s)');
   if(tracks){const t=tracks.find(t=>t.id===b.captionTarget);if(!t||!['headline','text'].includes(t.role)||!t.protected||t.native!==true||t.start>b.startFrame||t.end<b.endFrame||t.hiddenFrames?.some(f=>f>=b.startFrame&&f<b.endFrame)||t.fadeRanges?.some(r=>r.start<b.endFrame&&r.end>b.startFrame))errors.push(label+': protected, native, fully visible typography target must cover whole beat');}
  }else if(b.captionTarget!==undefined)errors.push(label+': target only valid for omit');
 }
 return errors;
}
