// Authoring only. Remotion plays the ordinary local cue-track-v1 asset.
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {isDeepStrictEqual} from 'node:util';
import {fileURLToPath} from 'node:url';

const template=fileURLToPath(new URL('../templates/titipkan-kisah/',import.meta.url));
const id='titipkan-kisah-d2', file='audio/sfx/'+id+'.wav';
const digest='baf94ff2b3ea0244470a9d4e8a300ecbe71f2c104a182d611fdc3b23b803262a';
const symbol='Outro — Simbol percakapan';
const words=['Outro — Teks brand Titipkan','Outro — Teks brand Kisah'];
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const write=(f,v)=>fs.writeFileSync(f,JSON.stringify(v,null,2)+'\n');
const wav=path.join(template,path.basename(file));
export const isD2=c=>c?.id===id||c?.assetId===id||c?.file===file||c?.assetSha256===digest;

export function closingCue(m){
 const segments=m.segments, last=segments?.at(-1);
 if(m.channelProfile!=='titipkan-kisah'||m.fps!==30||last?.durationInFrames!==75||
    last.startFrame+75!==m.durationInFrames)throw Error('D2 requires the final 75-frame logo at 30 fps for Titipkan Kisah');
 const start=last.startFrame;
 return {id,scene:'S'+String(segments.length).padStart(2,'0'),action:'Logo Titipkan Kisah D2',status:'ready',
  startFrame:start,impactFrame:start+8,endFrame:start+74,file,gainDb:0,assetId:id,assetSha256:digest,
  motionSound:{target:symbol,event:'reveal',scale:'small',required:true,reason:'Gesekan kertas pada tanda kutip dan nada akhir saat nama tampil.'},
  auditionIntent:{role:'reveal',character:'synthetic',tags:['motion','reveal'],maxDurationFrames:75},
  source:read(path.join(template,'source.json'))};
}

// Only this verified, user-selected brand master qualifies. No generic own or synthetic fallback.
export function verifyClosingCue(m,c,bytes){
 if(!isDeepStrictEqual(c,closingCue(m))||hash(bytes)!==digest||hash(fs.readFileSync(wav))!==digest)
  throw Error('D2 mismatch: check the approved PCM, provenance, gain and final logo timing');
}

export function appendClosing(dir,m,soundPlanRows){
 const src='src/scenes/TitipkanKisahOutro.tsx';
 const load=p=>read(path.join(dir,p)),save=(p,v)=>write(path.join(dir,p),v);
 const start=m.durationInFrames,end=start+75,index=m.segments.length;
 const label='S'+String(index+1).padStart(2,'0')+' Titipkan Kisah — Logo';
 const sound=load('production/sound-cues.json');
 if(m.segments.some(s=>s.id===m.id+'Outro')||sound.cues.some(isD2))throw Error('D2 already present');
 m.segments.push({id:m.id+'Outro',title:label,startFrame:start,durationInFrames:75});
 m.durationInFrames=end;
 const cue=closingCue(m);
 verifyClosingCue(m,cue,fs.readFileSync(wav));
 const insert=(p,anchor,value)=>{
  const f=path.join(dir,p),s=fs.readFileSync(f,'utf8');
  if(s.split(anchor).length!==2)throw Error('Missing or ambiguous starter anchor: '+p);
  fs.writeFileSync(f,s.replace(anchor,()=>value+anchor));
 };
 fs.copyFileSync(path.join(template,path.basename(src)),path.join(dir,src),fs.constants.COPYFILE_EXCL);
 fs.copyFileSync(wav,path.join(dir,'public',file),fs.constants.COPYFILE_EXCL);
 for(const p of ['src/Video.tsx','src/SegmentVideo.tsx']){
  insert(p,"import React from 'react';","import {TitipkanKisahOutro} from './scenes/TitipkanKisahOutro';\n");
  const block=p==='src/Video.tsx'
   ?'<Sequence from={manifest.segments['+index+'].startFrame} durationInFrames={manifest.segments['+index+'].durationInFrames} name="Titipkan Kisah"><TitipkanKisahOutro/></Sequence>'
   :'{segmentIndex==='+index+'?<TitipkanKisahOutro/>:null}';
  insert(p,'<SoundCueTrack ',block+'\n');
 }
 insert('src/components/SoundAssets.ts','};',"  '"+file+"': staticFile('videos/"+m.slug+"/"+file+"'),\n");
 const before=soundPlanRows(sound.cues);
 sound.cues.push(cue);
 save('production/sound-cues.json',sound);
 const plan=path.join(dir,'production/SOUND-PLAN.md');
 const text=fs.readFileSync(plan,'utf8').replaceAll('\r\n','\n');
 if(!text.includes(before))throw Error('Starter sound inventory drift');
 fs.writeFileSync(plan,text.replace(before,soundPlanRows(sound.cues))+'\nD2 • Acuan penutup Titipkan Kisah. Selaraskan awal cue dengan segmen logo saat mengubah durasi cerita. Pertahankan 75 frame tanpa VO atau subtitle.\n');
 const narration=load('src/config/narration.json'),motion=load('production/motion-plan.json');
 const spatial=load('production/spatial-plan.json'),blueprint=load('production/editable-blueprint.json');
 narration.beats.push({scene:label,startFrame:start,endFrame:end,text:'',visualMode:'silent',captionPolicy:'none',captionReason:'Logo D2 tanpa VO dan subtitle'});
 motion.beats.push({beatIndex:narration.beats.length-1,intent:'result',motion:'progressive-build',focusTarget:symbol,
  reason:'Tanda kutip, garis percakapan dan nama mengikuti D2.',stateIn:'Cerita selesai',stateOut:'Logo utuh',
  handoff:{type:'cut',reason:'Penutup identitas channel'},phases:{action:7,reaction:32,holdStart:49},camera:null,
  collisionPolicy:'Simbol di atas nama tanpa caption.',editableTargets:[symbol,...words]});
 motion.narrationHash=spatial.narrationHash=hash(JSON.stringify(narration.beats));
 blueprint.nativeVisualTargets.push({name:symbol,source:src,foregroundSvg:true});
 for(const name of words)blueprint.nativeTextTargets.push({name,source:src});
 const rects=[[274,646,532,394],[162.984375,1060,435.84375,140],[622.828125,1060,294.1875,140]];
 for(const [i,name] of [symbol,...words].entries()){
  const [x,y,w,h]=rects[i];
  spatial.tracks.push({id:name,nativeName:name,space:'screen',native:true,source:src,start,end,
   visibility:'mounted',protected:i===0,keys:[start,end-1].map(frame=>({frame,value:{x,y,w,h}})),
   ...(i===0?{role:'primary-object',fadeRanges:[{start,end:start+32}]}:
    {role:'headline',textRequired:true,fontFamily:'MG Manrope',fontWeight:750,minFontSize:109,maxLines:1})});
 }
 spatial.objectAnchors.push({id:'D2LogoAnchor',anchorId:symbol,headlineIds:words,start,end,gap:20,motion:'fixed'});
 save('production/motion-plan.json',motion);
 save('production/spatial-plan.json',spatial);
 save('production/editable-blueprint.json',blueprint);
 save('src/config/narration.json',narration);
}
