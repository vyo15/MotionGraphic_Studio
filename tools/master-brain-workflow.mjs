/** One observation dispatch for existing operator workflow. No renderer, patch, or approval authority. */
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {checkSkillIntegrity} from './check-skill-integrity.mjs';
import {selectRuleContext} from './master-brain-context.mjs';
import {projectFolders} from './project-paths.mjs';
const hash=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex');
const noEffects=()=>({autoApply:false,autoRender:false,autoApproval:false,autoCorrect:false,productionWrites:false});
const briefCore=['CHATGPT-READ-FIRST.md','AGENTS.md','PRODUCTION-RULES.md','docs/rules/core.md','docs/creative/CHATGPT-AUDIENCE-RETENTION-CREATIVE-INTELLIGENCE-SKILL.md','docs/creative/STORYBOARD-TEMPLATE-UNIVERSAL.md','docs/production/PREVIEW-VIDEO-OUTPUT-CONTRACT.md','docs/production/QA-VISUAL-MOTION-CHECKLIST.md'];
export function planNewBrief(root,{request,channel=null,audience=null,cta=null}){
 const verifiedModules=checkSkillIntegrity(root);
 const caps=JSON.parse(fs.readFileSync(path.join(root,'contracts/studio-capabilities.json'),'utf8'));
 const inventory=caps.creativeModuleIntegrity.modules, profiles=caps.channelRouting.rulesByProfile;
 if(channel!==null&&!Object.hasOwn(profiles,channel))throw Error('Channel brief unknown; choose declared profile');
 const paths=[...briefCore,...(channel?[profiles[channel]]:[])];
 if(channel==='titipkan-kisah')paths.push('docs/rules/titipkan-kisah/brief-emosi.md','docs/rules/titipkan-kisah/rencana-musik-sfx.md','docs/visual/POV-AUTHORING-STANDARD.md','docs/visual/MOTIONGRAPHIC-DESIGN-SYSTEM.md','docs/motion/MOTION-DIRECTION-RULES.md','docs/audio/SOUND-DIRECTION-RULES.md');
 else if(channel==='teknologi')paths.push('docs/visual/MOTIONGRAPHIC-DESIGN-SYSTEM.md','docs/motion/MOTION-DIRECTION-RULES.md','docs/audio/SOUND-DIRECTION-RULES.md','docs/visual/PORTRAIT-CAMERA-STANDARD.md');
 const modules=[...new Set(paths)].map(p=>({path:p,status:inventory[p]?'REGISTERED_SELECTED':'UNREGISTERED',digest:inventory[p]??null}));
 const context=selectRuleContext(root,modules,'creative',[request,audience,cta].filter(Boolean).join(' '));
 return {mode:'NEW_BRIEF_OBSERVATION',intent:'new-brief',target:{project:null,scenes:[],profile:channel},context,modules,verifiedModules,
  profileStatus:channel?'EXPLICIT_PROFILE':'PROFILE_SELECTION_PENDING_NO_INFERENCE',
  decision:{status:context.coverageComplete?'BRIEF_READY_FOR_OPERATOR':'BRIEF_CONTEXT_PARTIAL',canAssess:true,canRecommend:true,canPropose:false,canProposeExperiment:false,...noEffects()},
  scope:{protected:['Existing projects, state, approvals, assets, and recordings'],sceneStatus:'NO_MANIFEST_NO_SCENES',creationAuthority:'OPERATOR_EXISTING_WORKFLOW_ONLY'},
  evidence:{status:'NOT_TESTED',verified:false},gates:[{id:'canonical-integrity',status:'PASS',kind:'STATIC_ONLY'}],memory:{status:'NOT_APPLICABLE_NO_PROJECT'},
  nextAction:'Develop brief/storyboard in the existing production rules; resolve profile and source before assigning any scene, review or edit.'};
}
function assertRequest(request){
 if(typeof request!=='string'||!request.trim()||request.length>16000||/[\u0000\u001b]/u.test(request))throw Error('Natural request missing or invalid');
}
function safeWarning(e){return String(e?.message??e??'unknown').replace(/[\u0000-\u001f\u007f]/gu,' ').slice(0,500);}
const inside=(base,dest)=>{const rel=path.relative(base,dest);return rel===''||(!path.isAbsolute(rel)&&rel!=='..'&&!rel.startsWith('..'+path.sep));};
function safeExternalJournal(root,file){
 const base=fs.realpathSync(root),dest=path.resolve(file),parent=fs.realpathSync(path.dirname(dest));
 if(inside(base,parent)||path.extname(dest).toLowerCase()!=='.jsonl')throw Error('Operator journal must be .jsonl outside Master');
 const resolved=path.join(parent,path.basename(dest));
 if(fs.existsSync(resolved)){
  const st=fs.lstatSync(resolved);if(!st.isFile()||st.isSymbolicLink()||st.nlink!==1)throw Error('Journal must be a regular, singly linked file');
  const fd=fs.openSync(resolved,'r+');fs.closeSync(fd);
 }else{
  // This only creates the exact opted-in/default external journal, never truncates existing history.
  const fd=fs.openSync(resolved,'wx');fs.closeSync(fd);
 }
 return resolved;
}
export function defaultWorkflowJournal(root,project){
 const base=fs.realpathSync(root);
 const p=projectFolders(base).find(x=>x.slug===project);
 if(!p||!fs.existsSync(p.manifest))return null;
 // Per-workspace namespace. Even two copies of the same project cannot share history implicitly.
 const identity=hash(process.platform==='win32'?base.toLowerCase():base).slice(0,24);
 let dest=path.dirname(base);
 for(const name of ['MotionGraphic-Studio-Backups','ProductionMemory',identity]){
  dest=path.join(dest,name);
  if(!fs.existsSync(dest))try{fs.mkdirSync(dest);}catch(e){if(e.code!=='EEXIST')throw e;}
  const st=fs.lstatSync(dest);
  if(!st.isDirectory()||st.isSymbolicLink()||inside(base,fs.realpathSync(dest)))throw Error('Unsafe default external journal directory');
 }
 return safeExternalJournal(base,path.join(dest,'operator.jsonl'));
}
async function existing(root,req){const {runBrain}=await import('./master-brain.mjs');return runBrain(root,req);}
export async function observeWorkflow(root,input,{runExisting=existing,runNew=planNewBrief}={}){
 assertRequest(input.request);
 const request=input.request.trim(),project=input.project??null,channel=input.channel??null,kind=project?'EXISTING_PROJECT':'NEW_BRIEF',requestId=hash({kind,project,channel,request,audience:input.audience??null,cta:input.cta??null});
 const trace={schemaVersion:1,entryPoint:'project-flow',requestId,request,project,channel,kind,invocationCount:1,execution:noEffects(),automaticCorrectionAllowed:false};
 try{
  if(!project){
   if(input.journal||input.assessment||input.memoryQuery||input.includeNarration)throw Error('New brief has no project identity: journal/assessment/memory/narration disabled');
   const observation=await runNew(root,{request,channel,audience:input.audience??null,cta:input.cta??null});
   return {...trace,status:observation.context?.coverageComplete?'OBSERVED':'OBSERVED_PARTIAL',brain:observation};
  }
  if(channel!==null)throw Error('Existing project profile must come from its manifest');
  // Prepare external journal *before* Brain, so an unavailable journal never forces a second observation.
  const explicit=input.journal??(process.env.MOTIONGRAPHIC_BRAIN_JOURNAL?.trim()||null);
  let journal=null,journalWarning=null,journalPolicy='READ_ONLY_SCOPED_INDEX';
  if(input.noJournal&&input.assessment)throw Error('Cannot assess without an external journal');
  if(!input.noJournal){
   try{journal=explicit?safeExternalJournal(root,explicit):defaultWorkflowJournal(root,project);if(journal)journalPolicy=explicit?'EXPLICIT_EXTERNAL_JOURNAL':'DEFAULT_EXTERNAL_WORKSPACE_JOURNAL';}
   catch(e){journalWarning=safeWarning(e);journalPolicy='JOURNAL_UNAVAILABLE_READ_ONLY';}
  }
  if(input.assessment&&!journal)journalWarning=[journalWarning,'Assessment not recorded: no safe journal available'].filter(Boolean).join('; ');
  const memoryQuery=input.memoryQuery??request.slice(0,500);
  const observation=await runExisting(root,{slug:project,request,includeNarration:!!input.includeNarration,memoryQuery,...(journal?{journal}:{}),...(journal&&input.assessment?{assessment:input.assessment}:{}),...(input.output?{output:input.output}:{}),...(input.report?{report:input.report}:{}),...(input.receipt?{receipt:input.receipt}:{})});
  if(observation.execution?.autoApply!==false||observation.execution?.autoRender!==false||observation.execution?.autoApproval!==false)throw Error('Unexpected Brain authority; manual fallback required');
  return {...trace,status:'OBSERVED',brain:observation,memoryPolicy:{query:memoryQuery,journal:journalPolicy,journalPath:journal,warning:journalWarning,historyAuthority:'HISTORICAL_ONLY_NO_REUSE_OR_ACC'}};
 }catch(e){
  return {...trace,status:'MANUAL_FALLBACK',brain:null,warning:safeWarning(e),decision:{status:'BRAIN_UNAVAILABLE_MANUAL_DIAGNOSIS_ONLY',canAssess:false,canPropose:false,canProposeExperiment:false,...noEffects()},nextAction:'Use existing manual preflight and diagnosis; cannot authorize a patch, automatic correction, render or ACC from this observation.'};
 }
}
export function formatWorkflow(result){
 const b=result.brain, o=b?.observation??b, d=b?.decision??result.decision;
 const lines=['[BRAIN WORKFLOW] '+result.status+' | request '+result.requestId, 'Input: '+result.request];
 if(!b){lines.push('PERINGATAN: '+result.warning,result.nextAction);return lines.join('\n');}
 const target=o?.target??{};
 lines.push('Tujuan: '+(o?.requestPurpose??o?.intent??result.kind)+' | Keputusan: '+(d?.status??'UNKNOWN'));
 lines.push('Project: '+(target.project??'(belum ada manifest)')+' | Scene: '+((target.scenes??[]).join(', ')||'(belum ditetapkan)'));
 if(target.profile!==undefined)lines.push('Profil: '+(target.profile??'PERLU DIPILIH'));
 for(const c of o?.scope?.constraints??[])lines.push('Lindungi: '+c.aspect+' @ '+(c.global?'GLOBAL':(c.sceneIds??c.sceneNumbers??[]).join(', ')));
 for(const p of o?.scope?.protected??[])lines.push('Lindungi: '+p);
 for(const g of b.gates??[])lines.push('Gate '+g.id+': '+g.status);
 lines.push('Evidence: '+(o?.evidence?.status??'NOT_TESTED')+'; static tidak membuktikan video aktual.');
 lines.push('Modul terpilih: '+(o?.modules??b.modules??[]).map(m=>m.path).join(', '));
 if(b.productionMemory)lines.push('Memory: '+(b.productionMemory.selected?.length??0)+' rujukan lokal/scoped; bukan ACC baru.');
 if(result.memoryPolicy){lines.push('Journal: '+result.memoryPolicy.journal+(result.memoryPolicy.journalPath?' ('+result.memoryPolicy.journalPath+')':''));if(result.memoryPolicy.warning)lines.push('PERINGATAN MEMORY: '+result.memoryPolicy.warning);}
 lines.push('Berikutnya: '+(d?.nextAction??o?.nextAction??b.nextAction??'Tinjau konteks dan bukti.'));
 lines.push('OBSERVATION ONLY: tidak mengubah produksi, tidak render, tidak approve, tidak auto-correct.');
 return lines.join('\n');
}
/** ZIP export is not a production request. Observe exactly once only if operator supplied a brief/request. */
export async function observeHandoff(root,args,{ask,print=console.log,observe=observeWorkflow}={}){
 if(args?.[0]!=='--context'||typeof args[1]!=='string')return null;
 const isNew=args[1]==='new';
 const request=(await ask(isNew?'Judul/brief baru (Enter = hanya export): ':'Instruksi produksi/revisi/diagnosis (Enter = hanya export): ')).trim();
 if(!request){print('[BRAIN WORKFLOW] SKIP_NO_REQUEST | hanya export, bukan diagnosis.');return null;}
 const channel=isNew?(await ask('Profil titipkan-kisah / teknologi (Enter = belum dipilih): ')).trim()||null:null;
 const result=await observe(root,{request,...(!isNew?{project:args[1]}:{channel})});print(formatWorkflow(result));return result;
}

