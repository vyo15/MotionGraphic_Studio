import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {ROOT,readCatalog} from '../tools/menu-helper.mjs';
import {classifyRenderProject,checkRenderInput} from '../tools/spatial-render-gate.mjs';
import {chooseInteractiveRenderScope,resolveMode,makeRenderPlan} from '../tools/render-plan.mjs';
import {RENDER_PROFILES,encoderFlags,capcutOverrides,resolveRenderProfile,renderProfileChoices,defaultRenderProfile,renderVisualProps,chooseInteractiveRenderProfile} from '../tools/render-profiles.mjs';

test('High quality CapCut uses H264 CRF 16, PNG frames, BT709, 48k AAC and no contradictory bitrate',()=>{
 const flags=encoderFlags('capcut');
 for(const flag of ['--codec=h264','--crf=16','--x264-preset=slow','--image-format=png','--pixel-format=yuv420p','--color-space=bt709','--audio-codec=aac','--audio-bitrate=256k','--sample-rate=48000','--hardware-acceleration=disable'])assert.ok(flags.includes(flag),flag);
 assert.ok(!flags.some(flag=>flag.startsWith('--video-bitrate=')));
 assert.deepEqual(encoderFlags('capcut'),encoderFlags('high'));
 assert.ok(encoderFlags('preview').includes('--crf=23'));
 assert.equal(resolveRenderProfile('1'),'social');
 assert.equal(resolveRenderProfile('2'),'caption-review');
 assert.equal(resolveRenderProfile('3'),'preview');
 assert.equal(resolveRenderProfile('4'),'high');assert.throws(()=>resolveRenderProfile('5'));
 assert.equal(resolveRenderProfile('capcut'),'capcut');assert.ok(!renderProfileChoices({legacy:true},'full').some(r=>r[1]==='capcut'));assert.equal(defaultRenderProfile('full'),'social');assert.equal(defaultRenderProfile('scene'),'preview');
 assert.ok(RENDER_PROFILES.capcut.label.includes('SFX'));
});

test('CapCut temporary props keep every edit and SFX, hide VO, music, guide; never mutate catalog',()=>{
 const source={text:'LOCKED',layerOverrides:{a:{x:22}},showSfx:false,showVoiceOver:true,showMusic:true,showOnScreenCaptions:true,showSubtitles:false,scene01ShowCaptions:true,scene03ShowTextVO:true,scene04ShowTextVO:true};
 const snapshot=structuredClone(source);
 const {props}=capcutOverrides(source);
 assert.deepEqual(source,snapshot);
 assert.equal(props.showSfx,true);
 assert.equal(props.showVoiceOver,false);
 assert.equal(props.showMusic,false);
 assert.equal(props.showOnScreenCaptions,false);
 assert.equal(props.showSubtitles,true); // known Easy2Boot guide suppression
 assert.equal(props.scene01ShowCaptions,false);
 assert.equal(props.scene03ShowTextVO,false);
 assert.equal(props.scene04ShowTextVO,false);
 assert.deepEqual(props.layerOverrides,source.layerOverrides);
 assert.equal(props.text,'LOCKED');
 assert.equal(capcutOverrides({showCaptions:true,showSubtitles:true}).props.showSubtitles,false);
 assert.throws(()=>capcutOverrides(null));
});

test('Both interactive entrypoints use one scope and quality picker; CLI aliases remain stable',()=>{
 for(const file of ['tools/studio-menu.mjs','tools/render-menu.mjs']){
  const source=fs.readFileSync(path.join(ROOT,file),'utf8');
  assert.match(source,/await chooseInteractiveRenderScope\(/);
  assert.match(source,/await chooseInteractiveRenderProfile\(/);
 }
 const menu=fs.readFileSync(path.join(ROOT,'tools/studio-menu.mjs'),'utf8');
 assert.match(menu,/--profile',profile/);assert.match(menu,/runScript\('render-menu\.mjs'/);
 assert.equal(resolveMode('3'),'selected');assert.equal(resolveMode('4'),'all');
});
const answers=(...values)=>async()=>{assert.ok(values.length,'unexpected prompt');return values.shift()};
const quiet=()=>{};
test('Three interactive scopes preserve full, single, selected, all and cancellation',async()=>{
 const v={id:'DemoVideo',title:'Demo',fps:30,durationInFrames:60,segments:[{id:'Demo-01',title:'One',startFrame:0,durationInFrames:30},{id:'Demo-02',title:'Two',startFrame:30,durationInFrames:30}]};
 for(const [input,mode,selection] of [[['1'],'full',''],[['2','2'],'scene','2'],[['2','1,2'],'selected','1,2'],[['3'],'all','']]){
  const got=await chooseInteractiveRenderScope(v,answers(...input),quiet);assert.equal(got.mode,mode);assert.deepEqual(got.plan,makeRenderPlan(v,mode,selection));
 }
 assert.equal(await chooseInteractiveRenderScope(v,answers(''),quiet),null);
 assert.equal(await chooseInteractiveRenderScope(v,answers('2',''),quiet),null);
 await assert.rejects(chooseInteractiveRenderScope(v,answers('2','1,1'),quiet),/lebih dari sekali/);
 await assert.rejects(chooseInteractiveRenderScope(v,answers('4'),quiet),/Pilih mode/);
});
test('Independent HQ and Preview plus strict export route by source contract, not gate outcome; quick preview retains Props',async()=>{
 const legacy={legacy:true,m:{}},optIn={legacy:false,m:{captionContract:'word-caption-v1'}},modern={legacy:false,m:{designContract:'compact-balanced-v1'}};
 for(const [p,mode,hq] of [[legacy,'full','high'],[modern,'full','high'],[optIn,'full','social'],[optIn,'scene','high'],[optIn,'all','high'],[optIn,'selected','high']]){
  const choices=renderProfileChoices(p,mode);assert.equal(choices.length,3);assert.deepEqual(choices.map(r=>r[1]),['hq','preview',hq]);
  assert.equal(await chooseInteractiveRenderProfile(p,mode,answers('1'),quiet),'hq');
  assert.equal(await chooseInteractiveRenderProfile(p,mode,answers('3'),quiet),hq);
  assert.equal(await chooseInteractiveRenderProfile(p,mode,answers('2'),quiet),'preview');
  assert.equal(await chooseInteractiveRenderProfile(p,mode,answers(''),quiet),mode==='full'?'hq':'preview');
 }
 assert.equal(await chooseInteractiveRenderProfile(legacy,'full',answers('0'),quiet),null);
 await assert.rejects(chooseInteractiveRenderProfile(legacy,'full',answers('4'),quiet),/Pilih kualitas/);
 assert.equal(renderProfileChoices({legacy:true,m:{captionContract:'broken'}},'full')[2][1],'social');
 assert.throws(()=>checkRenderInput({legacy:true},{},{kind:'full'},'social'),/opt-in/);
 assert.doesNotThrow(()=>checkRenderInput(legacy,{},{kind:'full'},'high'));
 assert.deepEqual(encoderFlags('social'),encoderFlags('high'));
 assert.deepEqual(encoderFlags('caption-review'),encoderFlags('preview'));
 const props={showVoiceover:true,showCaptions:true,showSfx:true,showMusic:false};assert.deepEqual(renderVisualProps(props,undefined,'preview'),props);assert.deepEqual(renderVisualProps(props,undefined,'high'),props);
});
test('Current registered projects resolve by actual manifest; legacy Shutdown HQ passes the input gate',()=>{
 for(const video of readCatalog().videos??[]){
  const project=classifyRenderProject(ROOT,video),profile=renderProfileChoices(project,'full')[2][1];
  assert.equal(profile,project.m?.captionContract!==undefined?'social':'high');
  if(project.legacy&&profile==='high')assert.doesNotThrow(()=>checkRenderInput(project,video,makeRenderPlan(video,'full')[0],profile));
 }
});

test('CLI CapCut mock end-to-end passes temporary props+encoder flags and cleans temp files',()=>{
 const home=fs.mkdtempSync(path.join(os.tmpdir(),'mg-quality-test-'));
 try{
  const root=path.join(home,'MotionGraphic-Studio');
  fs.mkdirSync(path.join(root,'tools'),{recursive:true});
  fs.mkdirSync(path.join(root,'library'),{recursive:true});
  const cli=path.join(root,'node_modules/@remotion/cli/remotion-cli.js');
  fs.mkdirSync(path.dirname(cli),{recursive:true});
  fs.cpSync(path.join(ROOT,'tools'),path.join(root,'tools'),{recursive:true});
  fs.cpSync(path.join(ROOT,'templates'),path.join(root,'templates'),{recursive:true});
  fs.cpSync(path.join(ROOT,'contracts'),path.join(root,'contracts'),{recursive:true});
  const demo={id:'DemoTest',title:'Demo Test',slug:'demo-test',durationInFrames:30,fps:30,
   defaultProps:{showVoiceOver:true,showMusic:false,showSfx:true,showOnScreenCaptions:false,showSubtitles:false,scene03ShowTextVO:true,layerOverrides:{obj:{x:1}}},segments:[]};
  fs.writeFileSync(path.join(root,'library/catalog.json'),JSON.stringify({videos:[demo]}));
  const artifact=path.join(home,'received.json');
  fs.writeFileSync(cli,`const fs=require('node:fs');const args=process.argv.slice(2);const propArg=args.find(x=>x.startsWith('--props='));
fs.writeFileSync(${JSON.stringify(artifact)},JSON.stringify({args,props:propArg?JSON.parse(fs.readFileSync(propArg.slice(8),'utf8')):null,propsPath:propArg?.slice(8)}));
const output=process.argv[5];fs.mkdirSync(require('node:path').dirname(output),{recursive:true});fs.writeFileSync(output,Buffer.concat([Buffer.from([0,0,0,24]),Buffer.from('ftypisom'),Buffer.from('TESTVIDEO')]));console.log('Rendered 30/30');`);
  const result=spawnSync(process.execPath,[path.join(root,'tools/render-menu.mjs'),'DemoTest','--profile','capcut'],{cwd:root,encoding:'utf8',timeout:18000,env:{...process.env,MOTIONGRAPHIC_STUDIO_EXPORT_DIR:path.join(home,'MotionGraphic-Studio-Backups')}});
  assert.equal(result.status,0,result.stderr+'\n'+result.stdout);
  const received=JSON.parse(fs.readFileSync(artifact,'utf8'));
  assert.ok(received.args.includes('--crf=16'));
  assert.ok(received.args.includes('--image-format=png'));
  assert.equal(received.props.showVoiceOver,false);
  assert.equal(received.props.showSfx,true);
  assert.equal(received.props.showSubtitles,true);
  assert.equal(received.props.scene03ShowTextVO,false);
  assert.deepEqual(received.props.layerOverrides,{obj:{x:1}});
  assert.equal(fs.existsSync(received.propsPath),false,'temporary props must be deleted after render');
  const mp4=path.join(home,'MotionGraphic-Studio-Backups/MP4/demo-test/full');
  assert.equal(fs.readdirSync(mp4).length,1);
 }finally{fs.rmSync(home,{recursive:true,force:true})}
});

test('HQ keeps Preview props and high encoder settings without final eligibility',()=>{
 const props={showCinematicSubtitles:true,showVoiceover:true,showSafeZone:true,conceptPreview:true};
 const contract='compact-balanced-v1';
 assert.deepEqual(encoderFlags('hq'),encoderFlags('high'));
 assert.deepEqual(renderVisualProps(props,contract,'hq',{instrumented:true}),renderVisualProps(props,contract,'preview',{instrumented:true}));
 const video={id:'Draft',slug:'draft',width:1080,height:1920,fps:30,durationInFrames:90,defaultProps:props};
 const project={m:{...video,productionStage:'draft'},eligible:true};
 const job={kind:'full',id:'Draft',frames:90};
 assert.doesNotThrow(()=>checkRenderInput(project,video,job,'hq'));
 assert.throws(()=>checkRenderInput(project,video,job,'high'),/productionStage/);
 assert.throws(()=>checkRenderInput(project,video,{...job,frames:89},'hq'),/frame count/);
});
test('Operator upload and reopen keep history without issuing approval',async t=>{
 const {operatorLabel,recordOperatorStatus}=await import('../tools/operator-status.mjs');
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'operator-status-'));
 t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
 const video={id:'Test',slug:'test'};
 fs.writeFileSync(path.join(dir,'motiongraphic-video.json'),JSON.stringify(video));
 assert.equal(operatorLabel(dir,video),'');
 for(const action of ['SELESAI','UPLOAD','UPLOAD'])recordOperatorStatus(dir,video,action);
 assert.equal(operatorLabel(dir,video),'SELESAI · SUDAH UPLOAD');
 recordOperatorStatus(dir,video,'BUKA');
 assert.equal(operatorLabel(dir,video),'');
 assert.deepEqual(JSON.parse(fs.readFileSync(path.join(dir,'OPERATOR-STATUS.json'))).history.map(x=>x.action),['SELESAI','UPLOAD','BUKA']);
 assert.equal(fs.existsSync(path.join(dir,'PRODUCTION-STATE.json')),false);
});
