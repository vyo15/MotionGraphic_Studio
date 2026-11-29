import React from 'react';
import {AbsoluteFill,Audio,Sequence,staticFile} from 'remotion';
import {Scene01} from './scenes/Scene01';
import {Scene02} from './scenes/Scene02';
import {SceneQuestion} from './scenes/SceneQuestion';
import {Scene03} from './scenes/Scene03';
import {Scene04} from './scenes/Scene04';
import {Scene06IntroBridge} from './scenes/Scene06IntroBridge';
import {Scene07CommandExplain} from './scenes/Scene07CommandExplain';
import {Scene08CancelQuestion} from './scenes/Scene08CancelQuestion';
import {Scene09CancelRun} from './scenes/Scene09CancelRun';
import {Scene06} from './scenes/Scene06';
import {Scene10CTA} from './scenes/Scene10CTA';
import {Scene11CoverReels} from './scenes/Scene11CoverReels';
import {SceneSoundCues} from './components/SceneSoundCues';
import {SubtitleCaptionReview} from './components/SubtitleCaptionReview';
import {DEFAULT_PROPS, type VideoProps} from './config/props';
/** Vector/React editable. S01–S10 VO selected review in preview; accepted piecewise timing, original geometry and source keyframes preserved. */
export const Video:React.FC<VideoProps>=(input)=>{
 const p={...DEFAULT_PROPS,...input};
 return <AbsoluteFill style={{backgroundColor:p.backgroundColor}}>
  <Sequence name="S01 · Ketiduran saat menonton (ACC)" from={0} durationInFrames={155}><Scene01 {...p} showCaptions={false}/><SceneSoundCues sceneIndex={0} enabled={p.showSfx} gain={p.sfxGain*Math.max(0,Math.min(1,p.mixGain))}/></Sequence>
  <Sequence name="S02 · Download belum selesai (ACC)" from={155} durationInFrames={144}><Scene02 {...p} showCaptions={false}/><SceneSoundCues sceneIndex={1} enabled={p.showSfx} gain={p.sfxGain*Math.max(0,Math.min(1,p.mixGain))}/></Sequence>
  <Sequence name="S03 · Emang ada solusinya? (ACC v6)" from={299} durationInFrames={81}><SceneQuestion {...p} showCaptions={false}/><SceneSoundCues sceneIndex={2} enabled={p.showSfx} gain={p.sfxGain*Math.max(0,Math.min(1,p.mixGain))}/></Sequence>
  <Sequence name="S04 · Solusi shutdown otomatis (ACC v15)" from={380} durationInFrames={153}><Scene03 {...p} showCaptions={false}/><SceneSoundCues sceneIndex={3} enabled={p.showSfx} gain={p.sfxGain*Math.max(0,Math.min(1,p.mixGain))}/></Sequence>
  <Sequence name="S05 · Windows Run klik OK (ACC)" from={533} durationInFrames={216}><Scene04 {...p} showCaptions={false}/><SceneSoundCues sceneIndex={4} enabled={p.showSfx} gain={p.sfxGain*Math.max(0,Math.min(1,p.mixGain))}/></Sequence>
  <Sequence name="S06 · Match Move dari 3600 (satu source)" from={749} durationInFrames={105}><Scene06IntroBridge {...p} showCaptions={false}/><SceneSoundCues sceneIndex={5} enabled={p.showSfx} gain={p.sfxGain*Math.max(0,Math.min(1,p.mixGain))}/></Sequence>
  <Sequence name="S07 · Cara kerjanya: /s /t 3600" from={854} durationInFrames={321}><Scene07CommandExplain {...p} showCaptions={false}/><SceneSoundCues sceneIndex={6} enabled={p.showSfx} gain={p.sfxGain*Math.max(0,Math.min(1,p.mixGain))}/></Sequence>
  <Sequence name="S08 · Kalau nggak jadi? (ACC v54)" from={1175} durationInFrames={135}><Scene08CancelQuestion {...p} showCaptions={false}/><SceneSoundCues sceneIndex={7} enabled={p.showSfx} gain={p.sfxGain*Math.max(0,Math.min(1,p.mixGain))}/></Sequence>
  <Sequence name="S09 · Cara batalkan shutdown (ACC v55, lebih santai)" from={1310} durationInFrames={204}><Scene09CancelRun {...p} showCaptions={false}/><SceneSoundCues sceneIndex={8} enabled={p.showSfx} gain={p.sfxGain*Math.max(0,Math.min(1,p.mixGain))}/></Sequence>
  <Sequence name="S10 · CTA komentar (v57 ACC untuk preview)" from={1514} durationInFrames={156}><Scene10CTA {...p} showCaptions={false}/><SceneSoundCues sceneIndex={9} enabled={p.showSfx} gain={p.sfxGain*Math.max(0,Math.min(1,p.mixGain))}/></Sequence>
  <Sequence name="S11 · Cover Reels (v58, jam dinaikkan)" from={1670} durationInFrames={150}><Scene11CoverReels {...p} showCaptions={false}/><SceneSoundCues sceneIndex={10} enabled={p.showSfx} gain={p.sfxGain*Math.max(0,Math.min(1,p.mixGain))}/></Sequence>
  {p.showVoiceover && <Sequence name="VO selected review S01–S10" from={0} durationInFrames={1670} layout="none"><Audio src={staticFile('videos/shutdown-otomatis-hook-realistis/audio/voiceover/shutdown-vo-natural-pacing-v3-20261129.wav')} volume={Math.max(0,Math.min(1,p.voiceoverGain))*Math.max(0,Math.min(1,p.mixGain))}/></Sequence>}
  {p.showMusic && <Sequence name="Living Editorial music bed" from={0} durationInFrames={1820} layout="none"><Audio src={staticFile('videos/shutdown-otomatis-hook-realistis/audio/music/living-editorial-responsive-outro.wav')} volume={Math.max(0,Math.min(2,p.musicGain))*Math.max(0,Math.min(1,p.mixGain))}/></Sequence>}
  <SubtitleCaptionReview enabled={p.showCaptions} offset={0}/>
 </AbsoluteFill>;
};
