/** Selection metadata only; no audio mutation, no implicit user approval. */
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
export const POLICY='audition-v1';
export const functions=Object.freeze({
 'single-click':['mouse','single-click'],'double-click':['mouse','double-click'],'right-click':['mouse','right-click'],'scroll-normal':['mouse','scroll-normal'],'scroll-slow':['mouse','scroll-slow'],
 typing:['keyboard','typing'],'key-tap':['keyboard','key-tap'],reveal:['motion','reveal'],pop:['motion','pop'],whoosh:['motion','whoosh'],transition:['motion','transition'],transform:['motion','transform'],impact:['motion','impact'],confirm:['feedback','confirm'],warning:['feedback','warning'],riser:['motion','riser'],camera:['camera','shutter'],technology:['technology'],foley:['foley']
});
// Candidate categories are hints for explicit audition, never automatic function approval.
export const candidateMap=Object.freeze({reveal:['pop-reveal','micro-accent'],pop:['pop-reveal'],whoosh:['transition','transition-accent'],transition:['transition','transition-accent'],transform:['tonal-feedback','transition-accent'],impact:['impact-low'],confirm:['tonal-feedback'],warning:['tonal-feedback'],riser:['anticipation'],camera:['camera'],technology:['rhythmic-motion','tonal-feedback']});
export const categoryCandidate=(a,role)=>pending(a)&&(candidateMap[role]??[]).includes(a.category);
export const intensities=['subtle','normal','strong'];
// Authoring hints, not acoustic classification or final listening approval.
export const motionScales=['micro','small','medium','large'];
export const motionEvents=['reveal','move','contact','reaction','transform','settle','result','transition','typing','hold'];
export function validMotionSound(m){
 return !!m&&typeof m.target==='string'&&m.target.trim().length>0&&motionEvents.includes(m.event)&&motionScales.includes(m.scale)&&typeof m.reason==='string'&&m.reason.trim().length>0&&typeof m.required==='boolean';
}
export function suggestedMotionGain(asset,hint,intensity='normal'){
 if(!validMotionSound(hint))throw Error('motionSound invalid');
 const scale={micro:-5,small:-2,medium:0,large:3}[hint.scale];
 const accent={subtle:-2,normal:0,strong:2}[intensity]??0;
 // Peak 20 ms RMS is only a signal-level proxy: bounded trim, not loudness normalization.
 const correction=Number.isFinite(asset.shortRmsDb)?Math.max(-4,Math.min(4,-12-asset.shortRmsDb)):0;
 return Math.round(Math.max(-80,Math.min(0,asset.gainDb+scale+accent+correction))*10)/10;
}
export const pending=a=>['pending-listening','pending-function'].includes(a.reviewStatus);
// User-authorized automatic draft use of the pinned Wyzowl pack; never Sound ACC.
const wyzowl=JSON.parse(fs.readFileSync(new URL('./wyzowl-transition-candidates.json',import.meta.url),'utf8'));
const wyzowlHashes=new Map(wyzowl.assets.map(a=>['wyzowl-'+a.id,a.sha256]));
const ogsi=JSON.parse(fs.readFileSync(new URL('./ogsi-candidates.json',import.meta.url),'utf8'));
const ogsiCandidates=new Map(ogsi.assets.map(a=>[a.id,a]));
// Source hash is pinned; derived PCM hash is verified by loadLibrary. No new recording claim.
function autoOgsi(a,request,exact){
 const c=ogsiCandidates.get(a.id);if(!c||!exact||!validMotionSound(request.motionSound)||a.character!=='synthetic'||a.source?.license!=='CC0-1.0'||a.source?.originalSha256!==c.sha256||a.source?.sourceUrl!==c.source||a.upstream?.commit!==ogsi.commit||a.upstream?.repository!==ogsi.repository||a.upstream?.path!==c.path||a.originalVerification!=='verified'||!Array.isArray(a.tags)||a.tags.length!==c.tags.length||!c.tags.every(t=>a.tags.includes(t)))return false;
 // Deliberate material/gesture tags prevent game-like accents entering generic transitions.
 const roleOK=request.role===c.role||(c.specialTag==='swish'&&request.role==='whoosh');
 return roleOK&&(request.assetId===a.id||!c.specialTag||request.tags?.includes(c.specialTag));
}
export const external=a=>!!a.rightsEvidence&&['cc0','cc0-1.0','public-domain'].includes(a.source?.license?.toLowerCase())&&!['own','earshot'].includes(a.source?.kind);
export const roleOf=tags=>Object.keys(functions).filter(k=>functions[k].every(t=>tags?.includes(t)));
const check=(v,m)=>{if(!v)throw Error(m)};
export function validatePreferences(doc,assets){
 check(doc?.schemaVersion===1&&Array.isArray(doc.entries),'SFX preferences invalid');const seen=new Set();
 for(const e of doc.entries){const a=assets.find(x=>x.id===e.assetId);check(a&&external(a)&&a.sha256===e.sha256,'Preference asset missing/changed: '+e.assetId);check(Object.hasOwn(functions,e.role)&&['preferred','alternative','dont-use'].includes(e.preference)&&intensities.includes(e.intensity),'Preference fields invalid');check(!seen.has(e.assetId+'|'+e.role),'Duplicate preference');seen.add(e.assetId+'|'+e.role);
 if(a.tags.includes('mouse')||functions[e.role].includes('mouse'))check(a.tags.includes('mouse')&&functions[e.role].includes('mouse')&&functions[e.role].every(t=>a.tags.includes(t)),'Mouse role mismatch');
 if(a.tags.includes('keyboard')||e.role==='typing'||e.role==='key-tap')check(['typing','key-tap'].includes(e.role)&&a.character==='recorded'&&functions[e.role].every(t=>a.tags.includes(t)),'Keyboard role mismatch');
 }
 return doc;
}
export function loadPreferences(root,assets){const f=path.join(root,'library/sfx/audition-preferences.json');return validatePreferences(fs.existsSync(f)?JSON.parse(fs.readFileSync(f,'utf8')):{schemaVersion:1,entries:[]},assets);}
export function eligible(a,request,{audition=false}={}){
 if(!external(a))return false;
 const role=request.role;const tags=request.tags??functions[role];
 if((a.tags.includes('mouse')||functions[role]?.includes('mouse'))&&!(a.tags.includes('mouse')&&functions[role]?.includes('mouse')&&functions[role].every(t=>a.tags.includes(t))))return false;
 if((a.tags.includes('keyboard')||['typing','key-tap'].includes(role))&&!(['typing','key-tap'].includes(role)&&a.character==='recorded'&&functions[role].every(t=>a.tags.includes(t))))return false;
 const p=a.auditionPreferences?.find(e=>e.role===role);
 if(p?.preference==='dont-use')return false;
 if(request.character!=='either'&&request.character!==a.character)return false;
 if(request.intensity&&p&&p.intensity!==request.intensity&&!audition)return false;
 if(request.maxDurationFrames!==undefined&&Math.ceil(a.duration*request.fps)>request.maxDurationFrames)return false;
 // Explicitly reviewed role can supplement candidate metadata, not physical mouse/keyboard tags.
 const exact=Array.isArray(tags)&&tags.length>0&&tags.every(t=>a.tags.includes(t));
 const reviewed=!!p&&(!tags||tags.every(t=>a.tags.includes(t)||functions[role]?.includes(t)));
 if(audition&&request.candidateIds?.includes(a.id)&&categoryCandidate(a,role))return true;
 if(!exact&&!reviewed)return false;
 const autoWyzowl=validMotionSound(request.motionSound)&&a.character==='synthetic'&&a.source?.license?.toLowerCase()==='cc0-1.0'&&a.upstream?.commit===wyzowl.commit&&wyzowlHashes.get(a.id)===a.sha256&&exact;
 return audition||!pending(a)||reviewed||autoWyzowl||autoOgsi(a,request,exact);
}
// Motion families are selection hints, not listening classifications. Explicit tags
// take precedence over conservative bilingual keywords in the authoring reason.
const families=[
 ['window-expand',['window-expand'],/\b(window expand|window maximize|maximize|memaksimalkan jendela)\b/i],
 ['window-collapse',['window-collapse'],/\b(window collapse|window minimize|minimize|meminimalkan jendela)\b/i],
 ['panel-open',['panel-open'],/\b(panel opening|panel open|panel terbuka)\b/i],
 ['panel-close',['panel-close'],/\b(panel closing|panel close|panel tertutup)\b/i],
 ['cloth',['cloth'],/\b(cloth|fabric|kain)\b/i],
 ['paper',['paper'],/\b(paper|page turn|page flip|kertas|halaman|lembaran)\b/i],
 ['zoom-in',['zoom-in'],/\b(zoom[ -]?in|zoom masuk|kamera mendekat|memperbesar)\b/i],
 ['zoom-out',['zoom-out'],/\b(zoom[ -]?out|zoom keluar|kamera menjauh|memperkecil tampilan)\b/i],
 ['zoom',['zoom'],/\bzoom\b/i],
 ['reverse',['reverse'],/\b(reverse|collapse|suction|tersedot|menciut|menyusut)\b/i],
 ['shrink',['shrink'],/\b(shrink|mengecilkan bentuk)\b/i],
 ['stretch',['stretch'],/\b(stretch|meregang)\b/i],
 ['morph',['morph'],/\b(morph(?:ing)?|transformasi|berubah bentuk|perubahan bentuk)\b/i],
 ['digital',['digital','glitch','technology'],/\b(glitch|gangguan digital)\b/i],
 ['swipe',['swipe','glass'],/\b(swipe|geser jari|finger swipe|drag layar)\b/i],
 ['zip-in',['zip-in'],/\b(zip[ -]?in|zip masuk)\b/i],
 ['zip-out',['zip-out'],/\b(zip[ -]?out|zip keluar)\b/i],
 ['swish',['swish'],/\b(swish|whip pan|flick)\b/i],
 ['air',['air'],/\b(smooth slide|slide smooth|smooth panel|panel smooth|slide halus|geser halus|perpindahan halus|soft air|air whoosh)\b/i],
];
function assetFamily(a){
 // Direction and specific material/shape tags outrank broad whoosh/transition tags.
 return families.find(([,tags])=>tags.some(t=>a.tags.includes(t)))?.[0]??'neutral';
}
function motionFamily(request){
 const tags=request.tags??functions[request.role]??[];
 const explicit=families.find(([,ts])=>ts.some(t=>tags.includes(t)))?.[0];
 if(explicit&&explicit!=='zoom')return explicit;
 const reason=request.motionSound.reason;
 // Ignore locally negated mentions (e.g. "tanpa zoom"), not unrelated VO notes.
 // Ambiguous specialized intent requires an explicit tag, rather than guessing.
 const positive=rx=>{
  const match=rx.exec(reason);if(!match)return false;
  const prefix=reason.slice(0,match.index).split(/[,.!;:]/).at(-1);
  return !/\b(no|not|without|avoid|bukan|tanpa|jangan|hindari|tidak)(?:\s+[\w-]+){0,2}\s*$/i.test(prefix);
 };
 let matches=families.filter(([, ,rx])=>positive(rx)).map(([f])=>f);
 if(matches.includes('zoom-in')||matches.includes('zoom-out'))matches=matches.filter(f=>f!=='zoom');
 if(explicit==='zoom')return matches.includes('zoom-in')!==matches.includes('zoom-out')?(matches.includes('zoom-in')?'zoom-in':'zoom-out'):'zoom';
 if(matches.length>1)matches=matches.filter(f=>f!=='air');
 if(matches.length===1)return matches[0];
 return request.role==='transform'?'morph':'general';
}
function contextFits(a,family){
 const actual=assetFamily(a);
 if(family==='general')return ['air','swish','neutral'].includes(actual);
 if(family==='air')return actual==='air'||(actual==='neutral'&&a.tags.includes('whoosh'));
 if(family==='zoom')return ['zoom','zoom-in','zoom-out'].includes(actual);
 return family===actual;
}
function intensityDistance(a,request){
 const preference=a.auditionPreferences?.find(e=>e.role===request.role);
 const actual=preference?.intensity??(a.tags.includes('strong')||a.tags.includes('hard')?'strong':a.tags.includes('soft')||a.tags.includes('subtle')?'subtle':'normal');
 // Unspecified intensity permits soft and normal variants, but not gratuitous hard hits.
 if(!request.intensity)return Number(actual==='strong');
 return Math.abs(intensities.indexOf(actual)-intensities.indexOf(request.intensity));
}
export function ranked(assets,request,opts){
 const auto=validMotionSound(request.motionSound)&&request.assetId===undefined&&!opts?.audition;
 const contextual=auto&&['transition','whoosh','transform'].includes(request.role);
 const family=contextual?motionFamily(request):null;
 const motionIntensity=auto&&functions[request.role]?.includes('motion');
 const transition=contextual&&request.motionSound.event==='transition';
 const count=a=>request.usage?.get(a.id)??0;
 const distance=a=>Math.abs(a.duration*request.fps-request.targetDurationFrames);
 const weight=a=>{const p=a.auditionPreferences?.find(e=>e.role===request.role);return p?.preference==='preferred'?2:p?.preference==='alternative'?1:0;};
 return assets.filter(a=>eligible(a,request,opts)&&(!contextual||contextFits(a,family))).sort((a,b)=>{
  const preference=weight(b)-weight(a);
  const recorded=request.character==='either'?Number(b.character==='recorded')-Number(a.character==='recorded'):0;
  const editorial=request.preferSoftEditorial?Number(b.tags.includes('soft')&&b.tags.includes('editorial'))-Number(a.tags.includes('soft')&&a.tags.includes('editorial')):0;
  const intensity=motionIntensity?intensityDistance(a,request)-intensityDistance(b,request):0;
  if(transition){
   // Context/character/intensity and comparable duration come BEFORE diversity.
   // 150 ms bands are a provisional editorial heuristic, not a fit guarantee.
   const band=Math.max(1,request.fps*0.15);
   const duration=request.targetDurationFrames?Math.floor(distance(a)/band)-Math.floor(distance(b)/band):0;
   const recent=Number(a.id===request.lastTransitionId)-Number(b.id===request.lastTransitionId);
   return preference||recorded||intensity||editorial||duration||recent||count(a)-count(b)||(request.targetDurationFrames?distance(a)-distance(b):0)||a.id.localeCompare(b.id);
  }
  // Keep explicit audition and legacy ordering, including physical interaction roles.
  return preference||recorded||intensity||editorial||(request.motionSound?.event==='transition'&&request.usage?count(a)-count(b):0)||(request.targetDurationFrames?(request.motionSound?Math.floor(distance(a)/2)-Math.floor(distance(b)/2):distance(a)-distance(b)):0)||(request.motionSound&&request.usage?count(a)-count(b):0)||a.id.localeCompare(b.id);
 });
}
export function fit(a,impact,fps,segment){const startFrame=impact-Math.round(a.impactSample/a.sampleRate*fps);const endFrame=startFrame+Math.max(1,Math.ceil(a.duration*fps))-1;return startFrame>=segment.startFrame&&endFrame<segment.startFrame+segment.durationInFrames&&impact<=endFrame?{startFrame,endFrame}:null;}

/** Approval identity is independent of visual/VO ACC; drift invalidates the cue only. */
export function cueApprovalFingerprint(c,assetSha256,typingText){return createHash('sha256').update(JSON.stringify([c.cueId??c.id,c.action,c.status,c.startFrame,c.impactFrame,c.endFrame,c.status==='ready'?assetSha256:null,c.status==='ready'?c.gainDb:null,...(c.status==='ready'&&c.typing&&typeof typingText==='string'?[c.typing,typingText]:[])])).digest('hex');}
export function soundApprovalRows(dir,state){
 if(!state?.soundApprovals||typeof state.soundApprovals!=='object'||Array.isArray(state.soundApprovals))return null;
 const f=path.join(dir,'production/sound-cues.json');if(!fs.existsSync(f))return [];const doc=JSON.parse(fs.readFileSync(f,'utf8'));
 return (doc.cues??[]).map(c=>{const a=Object.hasOwn(state.soundApprovals,c.id)?state.soundApprovals[c.id]:null;let hash=null;
  if(c.status==='ready'){try{if(!/^audio\/sfx\/[\w./-]+\.(?:wav|mp3|ogg)$/i.test(c.file)||c.file.split('/').some(x=>!x||x==='.'||x==='..'))throw Error('path');const publicDir=fs.realpathSync(path.join(dir,'public')),full=fs.realpathSync(path.join(publicDir,c.file));if(!full.startsWith(publicDir+path.sep))throw Error('path');hash=createHash('sha256').update(fs.readFileSync(full)).digest('hex');}catch{}}
  let typingText; if(c.typing){try{typingText=JSON.parse(fs.readFileSync(path.join(dir,'motiongraphic-video.json'),'utf8')).defaultProps?.[c.typing.prop];}catch{}}
  const matches=a?.status==='approved'&&(c.status==='omit'||c.status==='ready'&&hash)&&a.fingerprint===cueApprovalFingerprint(c,hash,typingText);return {id:c.id,scene:c.scene,action:c.action,status:matches?'ACC SOUND':a?'STALE / REVIEW':'BELUM ACC SOUND'};
 });
}
