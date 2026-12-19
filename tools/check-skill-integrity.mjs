#!/usr/bin/env node
/** Canonical Master editorial modules: byte integrity, not skill activation or creative QA. */
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath,pathToFileURL} from 'node:url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
export function checkSkillIntegrity(root=ROOT){
 const caps=JSON.parse(fs.readFileSync(path.join(root,'contracts/studio-capabilities.json'),'utf8'));
 const inventory=caps.creativeModuleIntegrity?.modules;
 const channelRules={'titipkan-kisah':'docs/rules/titipkan-kisah/aturan.md',teknologi:'docs/rules/teknologi/aturan.md'};
 const routing=caps.channelRouting;
 const routes=routing?.rulesByProfile;
 if(routing?.sharedRules!=='docs/rules/core.md'||!routes||Object.keys(routes).length!==2||
    !Object.entries(channelRules).every(([id,rel])=>routes[id]===rel))throw Error('Invalid editorial rules routing');
 const required=[routing.sharedRules,...Object.values(channelRules),'docs/rules/titipkan-kisah/brief-emosi.md','docs/rules/titipkan-kisah/rencana-musik-sfx.md',
  "CHATGPT-READ-FIRST.md","AGENTS.md","PRODUCTION-RULES.md","docs/chatgpt/CHATGPT-PROJECT-INSTRUCTIONS.md","docs/creative/CHATGPT-AUDIENCE-RETENTION-CREATIVE-INTELLIGENCE-SKILL.md","docs/creative/CHATGPT-SOCIAL-MEDIA-SEO-GROWTH-SKILL.md","docs/audio/CHATGPT-VO-NATURALIZATION-PACING-RETENTION-SKILL.md","docs/visual/MOTIONGRAPHIC-DESIGN-SYSTEM.md","docs/visual/CHATGPT-CINEMATIC-ORGANIC-VECTOR-LIGHTING-DEPTH-SKILL.md","docs/motion/MOTION-DIRECTION-RULES.md","docs/audio/SOUND-DIRECTION-RULES.md","docs/audio/SFX-LOCAL-FIRST.md","docs/visual/POV-AUTHORING-STANDARD.md","docs/creative/STORYBOARD-TEMPLATE-UNIVERSAL.md","docs/production/QA-VISUAL-MOTION-CHECKLIST.md","docs/production/PRODUCTION-TOOLKIT.md","docs/visual/PORTRAIT-CAMERA-STANDARD.md","docs/production/EDITABLE-CONTRACT.md","docs/motion/MOTION-PLAN-CONTRACT.md","docs/audio/WORKFLOW-VO-UNIVERSAL.md","docs/audio/SCENE-VO-ACC-WORKFLOW.md","docs/caption/WORKFLOW-FINAL-CAPTION.md","docs/production/PREVIEW-VIDEO-OUTPUT-CONTRACT.md","docs/README.md","docs/chatgpt/PROJECT-TITIPKAN-KISAH.md","docs/chatgpt/PROJECT-V-TUTORIAL.md"];
 if(!inventory||!required.every(p=>Object.hasOwn(inventory,p)))throw Error('Creative module inventory incomplete; restore canonical capabilities from reviewed source.');
 const unexpected=Object.keys(inventory).filter(p=>!required.includes(p));
 if(unexpected.length)throw Error('Noncanonical creative module inventory entry: '+unexpected.join(', ')+'; review canonical ownership and update the required list intentionally.');
 const issues=[];
 for(const [rel,expected] of Object.entries(inventory)){
  if(!/^(?:docs\/rules\/(?:titipkan-kisah|teknologi)\/|docs\/[A-Za-z0-9_-]+\/|docs\/)?[A-Za-z0-9_-]+\.md$/.test(rel)||!/^[a-f0-9]{64}$/.test(expected)){issues.push('Invalid inventory entry: '+rel);continue;}
  const file=path.join(root,rel);
  try{for(const [i] of rel.split('/').slice(0,-1).entries()){const dir=path.join(root,...rel.split('/').slice(0,i+1));const st=fs.lstatSync(dir);if(!st.isDirectory()||st.isSymbolicLink())throw Error('linked or invalid docs directory: '+dir);}const st=fs.lstatSync(file);if(!st.isFile()||st.isSymbolicLink())throw Error('not a regular file');
   const actual=createHash('sha256').update(fs.readFileSync(file)).digest('hex');if(actual!==expected)throw Error('SHA-256 mismatch; review stale or modified module');
  }catch(e){issues.push(rel+': '+e.message);}
 }
 if(issues.length)throw Error('Creative module integrity failed:\n'+issues.join('\n')+'\nRestore matching reviewed modules or update inventory intentionally with the same patch; do not auto-download or overwrite.');
 return Object.keys(inventory).length;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){
 try{console.log('[PASS] '+checkSkillIntegrity()+' canonical creative modules; account skill installation/activation not verified.');}
 catch(e){console.error('[FAIL] '+e.message);process.exitCode=1;}
}
