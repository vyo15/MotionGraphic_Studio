import {createHash} from 'node:crypto';const sha=s=>createHash('sha256').update(s).digest('hex');
// A deliberately conservative local grammar. Negative clauses never contribute positive intent.
// Coordinated scene labels are collected, but multi-target edits stay diagnosis-only in Phase 1.1.
const ASPECTS={
 hand:/\b(tangan(?:nya)?|jari(?:nya)?|pergelangan(?:nya)?|lengan(?:nya)?|grip|hand|kontak fisik)\b/u,
 color:/\b(warna(?:nya)?|grading|lighting|highlight|shadow|material|color|pencahayaan|bayangan|biru|warm|terang|redup)\b/u,
 caption:/\b(caption|subtitle|subtitel)\b/u,
 expression:/\b(ekspresi(?:nya)?|acting|mimik|tatapan|facial|expression|muka(?:nya)?|wajah(?:nya)?|(?:terasa|terlihat|seperti)\s+(?:seperti\s+)?boneka|kelihatan\s+jahat)\b/u,
 sound:/\b(sfx|bgm|audio|musik(?:nya)?|suara(?:nya)?|sound|ambience)\b/u,
 geometry:/\b(geometri(?:nya)?|geometry|komposisi|kamera(?:nya)?|camera|zoom(?:\s*(?:in|out))?|blocking|staging|kedalaman|depth|pose)\b/u,
 creative:/\b(feel(?:l)?(?:nya)?|rasa(?:nya)?|emosi(?:nya)?|sesak(?:nya)?|dramatis(?:asi)?|emotional|subteks|subtext)\b/u,
 voice:/\b(vo|voiceover|narasi|pacing|prosody|intonasi)\b/u,
 motion:/\b(gerak(?:an)?(?:nya)?|animasi(?:nya)?|motion|transisi)\b/u,
 hook:/\b(hook|pembuka(?:nya)?|opening)\b/u,
 cover:/\b(cover(?:nya)?|sampul(?:nya)?)\b/u,
 title:/\b(judul(?:nya)?|title|tipografi|typography)\b/u,
 outro:/\b(outro|logo\s+penutup|logo\s+akhir)\b/u,
 content:/\b(isi\s+video|isi\s+cerita|content\s+video)\b/u,
 other:/\b(durasi|timing|naskah|cerita|karakter|background|latar|objek)\b/u
};
export const POSITIVE=new Set(['hand','color','caption','expression','sound','geometry','creative','voice','motion','hook','cover','title','outro','audit']);
const PROTECTABLE=new Set(['hand','color','caption','voice','sound-selection','content','candidate-selection']);
const NEGATIVE=/^(?:jangan|jgn|bukan|tidak\s+boleh|(?:tidak|nggak|ngga|gak|gk|enggak|ga)\s+(?:usah|perlu|boleh)|dilarang|hindari|kecuali|tanpa(?:\s+mengubah|\s+merubah)?|pertahankan|tetap(?:kan)?|do\s+not|don't|never|without(?:\s+changing)?|preserve|keep)\b/u;
const NEGATIVE_SPLIT=/\s+(?=(?:jangan|jgn|bukan|tidak\s+boleh|(?:tidak|nggak|ngga|gak|gk|enggak|ga)\s+(?:usah|perlu|boleh)|dilarang|hindari|kecuali|tanpa(?:\s+mengubah|\s+merubah)?|pertahankan|tetap(?:kan)?|do\s+not|don't|never|without(?:\s+changing)?|preserve|keep)\b)/gu;
const REFERENCE=/\b(?:scene|scane|adegan|s)\s*0*(\d{1,3})\b/gu;
const nextNumber=/^\s*(?:(?:scene|scane|adegan|s)\s*)?0*(\d{1,3})\b/u;
const listJoin=/^\s*(,|dan\b|and\b|&|\/|atau\b|or\b|sampai\b|hingga\b|to\b|-)\s*/u;
const isRange=j=>['sampai','hingga','to','-'].includes(j);
function collectSceneNumbers(text){
 const numbers=new Set(),issues=[];const add=n=>{if(n<1||n>999)issues.push('INVALID_SCENE_NUMBER');else numbers.add(n);};
 for(const match of text.matchAll(REFERENCE)){
  let previous=Number(match[1]);add(previous);
  let rest=text.slice(match.index+match[0].length);
  while(true){
   const join=listJoin.exec(rest);if(!join)break;
   const tail=rest.slice(join[0].length),next=nextNumber.exec(tail);
   if(!next){if(isRange(join[1])||/^(?:berikutnya|selanjutnya|sebelumnya|next|previous|semua|all|lainnya)\b/u.test(tail))issues.push('UNRESOLVED_SCENE_COORDINATION');break;}
   const n=Number(next[1]);
   if(isRange(join[1])){
    if(n<previous||n-previous>100){issues.push('INVALID_OR_OVERSIZED_RANGE');}
    else for(let i=previous+1;i<=n;i++)add(i);
   }
   add(n);previous=n;rest=tail.slice(next[0].length);
   if(['atau','or','/'].includes(join[1]))issues.push('ALTERNATIVE_SCENE_TARGETS');
  }
 }
 // Expressions such as "scene berikutnya" or "scene 3 dan berikutnya" are never ordinal guesses.
 if(/\b(?:scene|scane|adegan)\s+(?:berikutnya|selanjutnya|sebelumnya|next|previous|semua|all|lainnya)\b/u.test(text))issues.push('UNRESOLVED_SCENE_REFERENCE');
 return {numbers:[...numbers],issues:[...new Set(issues)]};
}
function clauses(text){
 return text.split(/[\n;.!]+|(?<=\?)\s*|,\s*(?=[\p{L}])(?!\s*(?:s\s*\d|scene\s*\d|scane\s*\d|adegan\s*\d))|\s+(?:tapi|tetapi|namun|melainkan|but)\s+|\s+(?=(?:yang\s+kurang|sekarang\s+(?:perbaiki|revisi|audit|cek|ubah|ganti))\b)/gu)
  .flatMap(part=>{
   // A comma after an evaluated/actionable clause starts a new scene scope only
   // when the following explicit scene has its own predicate. Bare scene lists,
   // such as S03, S05 dan S07, stay one clause.
   const pieces=part.split(/(,\s*|\s+dan\s+)(?=(?:scene|scane|adegan|s)\s*\d)/gu);
   const independent=x=>NEGATED_PRAISE.test(x)||NEGATED_COMPLAINT.test(x)||STRONG_PRAISE.test(x)||COMPLAINT.test(x)||EDIT.test(x)||AUDIT.test(x)||PRAISE.test(x)||APPROVAL.test(x)||APPROVAL_NEGATIVE.test(x);
   const bareSceneList=/^(?:(?:scene|scane|adegan|s)\s*)?0*\d{1,3}(?:\s*(?:,|dan|and|&|\/|atau|or|sampai|hingga|to|-)\s*(?:(?:scene|scane|adegan|s)\s*)?0*\d{1,3})*$/u;
   const out=[];let current=pieces[0];
   for(let i=1;i<pieces.length;i+=2){
    const separator=pieces[i];let next=pieces[i+1];
    // An incomplete scene list may introduce a fresh evaluated clause; wait for its final predicate before assigning scope.
    if(independent(current)){
     while(!independent(next)&&bareSceneList.test(next)&&i+3<pieces.length){next+=pieces[i+2]+pieces[i+3];i+=2;}
     if(independent(next)){out.push(current);current=next;continue;}
    }
    current+=separator+next;
   }
   out.push(current);return out;
  })
  .flatMap(part=>{
   // Split coordinated independent evaluations, not scene lists or compound objects.
   const pieces=part.split(/\s+dan\s+/u);
   // Two explicit aspect/scene clauses are kept separate even with a shared leading directive.
   // Bare scene lists are not split; unsplittable mixed aspects will abstain later.
   if(pieces.length>1&&pieces.every(x=>aspects(x).filter(a=>POSITIVE.has(a)).length===1&&collectSceneNumbers(x).numbers.length>0)){
    if(EDIT.test(pieces[0]))return pieces.map((x,i)=>i&&!EDIT.test(x)&&!AUDIT.test(x)&&!COMPLAINT.test(x)&&!PRAISE.test(x)?'perbaiki '+x:x);
    return pieces;
   }
   const evaluative=x=>(aspects(x).length>0||collectSceneNumbers(x).numbers.length>0)&&(NEGATED_PRAISE.test(x)||NEGATED_COMPLAINT.test(x)||STRONG_PRAISE.test(x)||COMPLAINT.test(x)||PRAISE.test(x));
   return pieces.length>1&&!QUESTION.test(part.trim())&&!/\?\s*$/u.test(part)&&pieces.every(evaluative)?pieces:[part];
  }).flatMap(part=>{
   const pieces=part.trim().split(NEGATIVE_SPLIT);
   // "warna S03 jangan diubah": a leading noun/scene phrase is the protected object.
   if(pieces.length>1&&!NEGATIVE.test(pieces[0])&&NEGATIVE.test(pieces[1])&&!/\b(perbaiki|revisi|ubah|ganti|edit|fix|revise|change|lanjut(?:kan)?)\b/u.test(pieces[0])&&(aspects(pieces[0]).length||collectSceneNumbers(pieces[0]).numbers.length))return [pieces[1]+' '+pieces[0],...pieces.slice(2)];
   return pieces;
  }).map(s=>s.trim()).filter(Boolean);
}
function aspects(text){
 let found=Object.entries(ASPECTS).filter(([,r])=>r.test(text)).map(([key])=>key);
 if(found.includes('cover'))found=found.filter(x=>x!=='title');
 if(found.includes('geometry')&&found.includes('motion')&&/\bgerak(?:an)?\s+(?:kamera|camera)\b/u.test(text))found=found.filter(x=>x!=='motion');
 if(found.includes('caption')&&/\b(posting|instagram|tiktok|hashtag)\b/u.test(text))return [...found.filter(x=>x!=='caption'),'other'];
 return found;
}
const EDIT=/\b(perbaiki|revisi|ubah|ganti|buat(?:kan)?|bikin(?:kan)?|rapihkan|rapikan|beresin|betulkan|sesuaikan|kurangi|tambah(?:kan)?|hilangkan|turunkan|redupkan|terapkan|pasang|fix|edit|revise|change|apply)\b/u;
const RECOMMEND=/\b(rekomendasi(?:kan)?|sarankan|saran(?:nya)?|usulkan)\b/u;
const AUDIT=/\b(audit|cek|periksa|riset|review|evaluasi|diagnosa|diagnosis)\b/u;
const APPROVAL=/\b(acc|approve(?:d)?|disetujui|saya setuju)\b/u;
const APPROVAL_NEGATIVE=/\b(?:belum|belom|blm|bukan|tidak|tak|nggak|ngga|ngak|gak|gk|ga|enggak|engga)\s+(?:(?:saya|aku|kami|gue|gw|resmi|final|sempat|pernah)\s+){0,3}(?:(?:ada|punya|kasih(?:kan)?|beri(?:kan)?|memberi(?:kan)?|ngasih|dikasih|diberi(?:kan)?|dapat(?:kan)?|mendapat(?:kan)?|terima|menerima)\s+(?:izin\s+)?|(?:di|ter)[-\s]*)?(?:acc|approve(?:d)?|approval|persetujuan|disetujui|menyetujui|setujui|setuju)\b/u;
const APPROVAL_NEGATIVE_UNCERTAIN=/\b(?:belum|belom|blm|tidak|tak|nggak|ngga|ngak|gak|gk|ga|enggak|engga)\b(?:\s+[\p{L}\d-]+){1,7}\s+(?:acc|approve(?:d)?|approval|persetujuan|disetujui|setujui)\b/u;
const EXPLAIN=/^(?:(?:tolong|mohon|coba)\s+)?(?:jelaskan|terangkan|jelasin|explain|apa\s+alasan)\b/u;
const EXPERIMENT=/\b(?:eksperimen|experiment|uji\s+coba|pilot|tes\s+variasi|uji\s+variasi)\b/u;
const EXPERIMENT_REQUEST=/\b(?:tolong|mohon|coba|buat(?:kan)?|bikin(?:kan)?|rancang|lakukan|jalankan|uji|tes|mau|ingin|propose|prepare)\b/u;
const QUESTION=/^(?:kenapa|mengapa|apakah|gimana|bagaimana|apa|kok|masa|bisa(?:kah)?)\b/u;
const STRONG_PRAISE=/\b(?:udah|udh|sudah|sdh|cukup)\s+(?:pas|bagus|oke|cocok|baik|benar|sesuai)\b/u;
const COMPLAINT=/\b(?:kurang|jelek|aneh|kaku|ngambang|terlalu|tidak natural|gak dapet|gk dapet|tidak dapat|terasa seperti boneka|seperti boneka|cuma terang|cuma gelap|masih salah|belum bagus|melengkung|nempel|menempel|bikin pusing|buat pusing|patah-patah|membingungkan)\b/u;
const NEGATED_PRAISE=/\b(?:belum|tidak|tak|nggak|ngga|ngak|gak|gk|ga|enggak|engga|kurang|bukan)\s+(?:(?:terlalu|begitu|cukup|benar-benar|lebih|terlihat|terasa|lagi)\s+){0,3}(?:pas|bagus|baik|cocok|oke|sesuai|benar|natural|smooth|smoth|suka|dapet|dapat|hidup|nyambung|nyatu|menyatu|nyaman|rapi)\b/u;
const NEGATED_COMPLAINT=/\b(?:belum|tidak|tak|nggak|ngga|ngak|gak|gk|ga|enggak|engga)\s+(?:jelek|aneh|kaku|ngambang|salah)\b/u;
const PRAISE=/\b(?:bagus|bagusnya|mantap|suka|oke|lumayan|pas|cocok)\b/u;
function candidates(s){
 const labels=new Map(),add=(m,label,offset=0)=>{if(!labels.has(label))labels.set(label,m.index+offset);};
 for(const m of s.matchAll(/\b(?:versi|yang|yg|pilih|pakai|warna|grading|cover|bagusan|dari|dibanding|bandingkan|acc|approved|kandidat)\s+([a-z])\b|\b([a-z])\s+(?:lebih|bagus|terbaik|untuk|(?:belum|belom|blm|tidak|gak|gk|nggak|ngga)\s+(?:(?:saya|aku)\s+)?(?:di[-\s]*)?acc)\b/gu))add(m,m[1]??m[2],m[1]?m[0].lastIndexOf(m[1]):0);
 if(/^[a-z]$/u.test(s))labels.set(s,0);
 if(labels.size)for(const m of s.matchAll(/\b(?:dan|vs|versus|atau)\s+([a-z])\b/gu))add(m,m[1],m[0].lastIndexOf(m[1]));
 return [...labels].sort((a,b)=>a[1]-b[1]).map(([x])=>x.toUpperCase());
}
function speechType(part,found,refs){
 if(NEGATIVE.test(part)&&!(/^(?:bukan)\s/u.test(part)&&NEGATED_PRAISE.test(part)))return 'PROTECTION';
 const question=QUESTION.test(part)||EXPLAIN.test(part)||/\?\s*$/u.test(part);
 if(RECOMMEND.test(part)&&!EDIT.test(part)&&!AUDIT.test(part)&&!APPROVAL.test(part)&&!refs.length)return 'RECOMMENDATION';
 if(question&&(EXPLAIN.test(part)||!(EDIT.test(part)&&/\b(?:tolong|mohon|coba)\b/u.test(part))))return 'QUESTION';
 if(APPROVAL_NEGATIVE.test(part)||APPROVAL_NEGATIVE_UNCERTAIN.test(part))return 'APPROVAL_STATUS';
 if(APPROVAL.test(part))return 'APPROVAL_STATEMENT';
 if(/\b(?:balik(?:in|kan)|kembalikan|lanjutkan)\b/u.test(part)&&/\b(?:kemarin|sebelumnya|kandidat terbaik)\b/u.test(part))return 'CANDIDATE_REQUEST';
 if(NEGATED_PRAISE.test(part)&&!EDIT.test(part)&&!AUDIT.test(part))return refs.length||/\b(?:versi|kandidat|yang)\s+(?:awal|kemarin|sebelumnya)\b/u.test(part)?'CANDIDATE_FEEDBACK':'COMPLAINT';
 if(NEGATED_COMPLAINT.test(part)&&!EDIT.test(part)&&!AUDIT.test(part))return 'UNRESOLVED';
 if(/\b(?:preview|priview|mau liat|mau lihat|lihat dulu|liat dulu)\b/u.test(part)&&!EDIT.test(part))return 'PREVIEW_REQUEST';
 if(refs.length||/\b(?:bagusan|lebih bagus|lebih baik|lebih suka|yang awal|yang sebelumnya|dibanding|bandingkan|pilih)\b/u.test(part))return EDIT.test(part)?'CANDIDATE_REQUEST':'CANDIDATE_PREFERENCE';
 // "bikin pusing" describes an effect, unlike "bikin gerakan" which requests creation.
 if(/\b(?:bikin|buat)\s+(?:pusing|bingung|mual|capek|susah)\b/u.test(part)&&!EDIT.test(part.replace(/\b(?:bikin|buat)\s+(?:pusing|bingung|mual|capek|susah)\b/gu,'')))return 'COMPLAINT';
 if(EXPERIMENT.test(part)&&EXPERIMENT_REQUEST.test(part))return 'EXPERIMENT_REQUEST';
 if(EDIT.test(part))return 'DIRECTIVE';
 if(AUDIT.test(part))return 'AUDIT';
 if(RECOMMEND.test(part))return 'RECOMMENDATION';
 if(/\b(?:lanjut|lanjutkan|continue|resume)\b/u.test(part))return 'RESUME';
 if(COMPLAINT.test(part))return 'COMPLAINT';
 if(STRONG_PRAISE.test(part)||PRAISE.test(part))return 'PRAISE';
 return 'UNRESOLVED';
}
export function recognize(request){
 if(typeof request!=='string'||!request.trim())throw Error('Request is required');
 const s=request.normalize('NFKC').toLowerCase().trim().replace(/[–—−]/gu,'-');
 const positive=new Set(),sceneNumbers=new Set(),constraints=[],issues=[],speechActs=[],approvalClaims=[],negativeApprovalAspects=new Set(),negativeApprovalTargets=new Set(),candidateReferences=new Set();let antecedent=[],priorSoundPraise=false,priorComplaint=null;
 for(const [index,part] of clauses(s).entries()){
  const ref=collectSceneNumbers(part),refs=candidates(part);let found=aspects(part);if(!found.length&&priorSoundPraise&&/\b(?:masuknya|keluarnya|mulainya|terlalu awal|terlalu telat|terlambat)\b/u.test(part))found=['sound'];const type=speechType(part,found,refs);
  if(type==='AUDIT'&&!found.length&&ref.numbers.length)found=['audit'];
  // Candidate questions are review requests, not source edit routing.
  if(type==='QUESTION'&&refs.length)found=[];
  const inheritedRepair=type==='DIRECTIVE'&&!found.length&&!ref.numbers.length&&priorComplaint&&/\b(?:beresin|betulkan)\b/u.test(part);
  if(inheritedRepair)found=[...priorComplaint.aspects];
  issues.push(...ref.issues);if(type==='APPROVAL_STATUS'&&!APPROVAL_NEGATIVE.test(part)&&APPROVAL_NEGATIVE_UNCERTAIN.test(part))issues.push('AMBIGUOUS_APPROVAL_SCOPE');if(/\b(?:jangan|jgn)\s+(?:tidak|nggak|ngga|gak|gk|enggak|ga)\b/u.test(part))issues.push('AMBIGUOUS_NEGATION');
  const soundPraise=type==='PRAISE'&&found.includes('sound')&&!COMPLAINT.test(part)&&!NEGATED_PRAISE.test(part);priorSoundPraise=soundPraise;
  for(const c of refs)candidateReferences.add(c);
  const diagnostic=['COMPLAINT','QUESTION','UNRESOLVED','RECOMMENDATION'].includes(type);
  const borrowed=diagnostic&&ref.numbers.length===0&&found.length>0&&antecedent.length===1;
  const inheritedPraise=type==='PRAISE'&&ref.numbers.length===0&&antecedent.length===1&&found.length>0&&/nya\b/u.test(part);
  const targets=inheritedRepair?priorComplaint.numbers:borrowed||inheritedPraise?antecedent:ref.numbers;
  priorComplaint=type==='COMPLAINT'&&found.length===1&&targets.length===1?{aspects:found,numbers:targets}:null;
  speechActs.push({clause:index+1,type,aspects:found,sceneNumbers:targets,referenceMode:inheritedRepair?'INHERITED_EXPLICIT_REPAIR':borrowed?'INHERITED_FOR_DIAGNOSIS_ONLY':inheritedPraise?'INHERITED_SCOPED_FEEDBACK':'EXPLICIT_OR_NONE',candidateReferences:refs});
  if(ref.numbers.length)antecedent=[...ref.numbers];
  if(type==='PROTECTION'){
   const any=/\b(?:apa pun|apapun|semua|seluruh|anything|everything)\b/u.test(part);
   const onlyScene=ref.numbers.length>0&&/^(?:jangan|tidak boleh|dilarang|tanpa|do not|don't|never|preserve|pertahankan|keep)\s+(?:(?:ubah|mengubah|merubah|change|edit|revisi)\s+)?(?:scene|scane|adegan|s)\s*\d/u.test(part);
   const bareProtect=/^(?:jangan|jgn|do not|don't)\s+(?:diubah|dirubah|ubah|mengubah|ganti|diganti|edit|change|revisi)(?:\s+(?:lagi|sekarang|semua|apapun|dulu|ya|yah))?\s*$/u.test(part);
   const candidateProtect=/^(?:jangan|jgn)\s+pilih(?:\s+dulu)?$/u.test(part);
   const protectedAspects=any||onlyScene||bareProtect?['all']:candidateProtect?['candidate-selection']:found.length?found:['unresolved'];
   const protectionTargets=bareProtect&&ref.numbers.length===0&&antecedent.length===1?antecedent:ref.numbers;
   for(const aspect of protectedAspects)constraints.push({aspect,sceneNumbers:protectionTargets,global:protectionTargets.length===0,origin:'EXPLICIT_PROTECTION'});
   if(protectedAspects.some(x=>!PROTECTABLE.has(x)&&x!=='all'&&!(ref.numbers.length>0&&POSITIVE.has(x)))||/\b(?:jangan lupa|don't forget|kecuali|di luar|diluar|selain|except)\b/u.test(part))issues.push('UNSUPPORTED_PROTECTION');
   continue;
  }
  if(type==='PRAISE'){
   if(soundPraise&&!STRONG_PRAISE.test(part))constraints.push({aspect:'sound-selection',sceneNumbers:targets,global:targets.length===0,origin:'POSITIVE_FEEDBACK'});
   // "already right" is a protected preference, not approval or a request to revise it.
   if(STRONG_PRAISE.test(part)){const accepted=/\b(?:semua|seluruh|everything)\b/u.test(part)&&ref.numbers.length?['all']:found.filter(x=>POSITIVE.has(x));for(const aspect of accepted)constraints.push({aspect,sceneNumbers:targets,global:targets.length===0,origin:'POSITIVE_FEEDBACK'});}
   continue;
  }
  if(type==='APPROVAL_STATEMENT'){
   const components=[...new Set([...found,...(/\bvisual\b/u.test(part)?['visual']:[]),...(/\bdesain(?:nya)?\b/u.test(part)?['design']:[]),...(/\bcover\b/u.test(part)?['cover']:[])])];
   approvalClaims.push({components:components.length?components:['unspecified'],sceneNumbers:ref.numbers,candidateReferences:refs,conditional:/\b(?:kalau|kalo|jika|asalkan|if|provided)\b/u.test(part),partial:components.length>0||/\b(?:saja|aja|only)\b/u.test(part),status:'USER_STATEMENT_UNVERIFIED'});
   continue;
  }
  if(type==='APPROVAL_STATUS'){for(const aspect of found)negativeApprovalAspects.add(aspect);for(const n of targets)negativeApprovalTargets.add(n);continue;}
  if(['CANDIDATE_REQUEST','CANDIDATE_PREFERENCE','CANDIDATE_FEEDBACK','PREVIEW_REQUEST'].includes(type))continue;
  if(['DIRECTIVE','AUDIT','QUESTION','COMPLAINT','UNRESOLVED','RESUME','EXPERIMENT_REQUEST','RECOMMENDATION'].includes(type)){for(const aspect of found)positive.add(aspect);for(const n of targets)sceneNumbers.add(n);}
 }
 const types=speechActs.map(x=>x.type);
 // A negative status is diagnostic context, not an approval nor a second revision target.
 if(types.includes('APPROVAL_STATUS')&&!types.some(x=>['DIRECTIVE','AUDIT','QUESTION','COMPLAINT','UNRESOLVED','RESUME','EXPERIMENT_REQUEST','RECOMMENDATION'].includes(x))){for(const a of negativeApprovalAspects)positive.add(a);for(const n of negativeApprovalTargets)sceneNumbers.add(n);}
 let requestMode=types.includes('APPROVAL_STATEMENT')?'APPROVAL_REVIEW_ONLY':types.some(x=>x.startsWith('CANDIDATE_'))?'CANDIDATE_REVIEW_ONLY':types.includes('DIRECTIVE')?'PROPOSAL_ONLY':types.includes('EXPERIMENT_REQUEST')?'EXPERIMENT_PROPOSAL_ONLY':types.includes('AUDIT')?'AUDIT_PROPOSAL':types.includes('RECOMMENDATION')?'RECOMMENDATION_ONLY':types.includes('PREVIEW_REQUEST')?'PREVIEW_REVIEW_ONLY':types.some(x=>['QUESTION','COMPLAINT','UNRESOLVED','APPROVAL_STATUS'].includes(x))?'DIAGNOSIS_ONLY':types.includes('RESUME')?'RESUME_ONLY':types.includes('PROTECTION')?'PROTECTION_ONLY':'FEEDBACK_ONLY';
 if(['APPROVAL_REVIEW_ONLY','CANDIDATE_REVIEW_ONLY','PREVIEW_REVIEW_ONLY'].includes(requestMode)){if(types.includes('DIRECTIVE')||types.includes('AUDIT')||types.includes('EXPERIMENT_REQUEST'))issues.push('MIXED_DECISION_AND_ACTION');positive.clear();sceneNumbers.clear();}
 if(types.includes('EXPERIMENT_REQUEST')&&types.includes('DIRECTIVE'))issues.push('MIXED_EXPERIMENT_AND_REVISION');
 const requestPurpose=requestMode==='PROPOSAL_ONLY'?'REVISION':requestMode==='EXPERIMENT_PROPOSAL_ONLY'?'EXPERIMENT':requestMode==='AUDIT_PROPOSAL'?'DIAGNOSIS':requestMode==='RECOMMENDATION_ONLY'?'RECOMMENDATION':requestMode==='DIAGNOSIS_ONLY'?types.includes('QUESTION')&&!types.some(x=>['COMPLAINT','UNRESOLVED','APPROVAL_STATUS'].includes(x))?'EXPLANATION':'DIAGNOSIS':requestMode;
 const matches=[...positive],unsupported=matches.filter(x=>!POSITIVE.has(x)),resume=types.includes('RESUME');
 if(unsupported.length)issues.push('UNSUPPORTED_POSITIVE_INTENT');
 if(matches.length>1||resume&&matches.length)issues.push('MULTIPLE_POSITIVE_INTENTS');
 const kind=matches.length===1&&!unsupported.length&&!resume?matches[0]:matches.length===0&&resume&&requestMode==='RESUME_ONLY'?'continue':'unknown';
 return {kind,requestMode,requestPurpose,sceneNumbers:[...sceneNumbers],constraints,issues:[...new Set(issues)],unsupportedIntents:unsupported,speechActs,approvalClaims,candidateReferences:[...candidateReferences],requestSha256:sha(s),interpretation:'CLAUSE_GRAMMAR_WITH_EXPLICIT_ABSTENTION'};
}
