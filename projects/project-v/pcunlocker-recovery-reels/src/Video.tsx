import React from 'react';
import {AbsoluteFill,Sequence,Audio,staticFile,useVideoConfig} from 'remotion';
import {FinalCaptionTrack} from './components/FinalCaptionTrack';
import {VideoProps,DEFAULT_PROPS} from './config/props';
import {Scene01} from './scenes/Scene01';
import {Scene02} from './scenes/Scene02';
import {Scene03} from './scenes/Scene03';
import {Scene04} from './scenes/Scene04';
import {Scene05} from './scenes/Scene05';
import {Scene06} from './scenes/Scene06';
import {Scene07} from './scenes/Scene07';
import {Scene08} from './scenes/Scene08';
import {Scene09} from './scenes/Scene09';
import {Scene10} from './scenes/Scene10';
import {Scene11} from './scenes/Scene11';
import {Scene12} from './scenes/Scene12';
export const Video:React.FC<VideoProps>=(input)=>{const p={...DEFAULT_PROPS,...input};const isGuide=useVideoConfig().id==="PCUnlockerRecoveryReelsVOGuide";const sceneProps={...p,showSubtitles:p.showFinalCaptions?false:p.showSubtitles,showVoGuide:p.showFinalCaptions?false:p.showVoGuide};return <AbsoluteFill style={{backgroundColor:p.backgroundColor}}>
<Sequence name="S01 — Masalah & konflik" from={0} durationInFrames={128}><Scene01 {...sceneProps}/></Sequence>
<Sequence name="S02 — Memory Gallery" from={128} durationInFrames={145}><Scene02 {...sceneProps}/></Sequence>
<Sequence name="S03 — Respons" from={273} durationInFrames={120}><Scene03 {...sceneProps}/></Sequence>
<Sequence name="S04 — Solusi" from={393} durationInFrames={143}><Scene04 {...sceneProps}/></Sequence>
<Sequence name="S05 — Persiapan" from={536} durationInFrames={248}><Scene05 {...sceneProps}/></Sequence>
<Sequence name="S06 — Demonstrasi" from={784} durationInFrames={165}><Scene06 {...sceneProps}/></Sequence>
<Sequence name="S07 — Pemulihan" from={949} durationInFrames={174}><Scene07 {...sceneProps}/></Sequence>
<Sequence name="S08 — Konfirmasi" from={1123} durationInFrames={130}><Scene08 {...sceneProps}/></Sequence>
<Sequence name="S09 — Restart" from={1253} durationInFrames={150}><Scene09 {...sceneProps}/></Sequence>
<Sequence name="S10 — Hasil" from={1403} durationInFrames={195}><Scene10 {...sceneProps}/></Sequence>
<Sequence name="S11 — CTA" from={1598} durationInFrames={180}><Scene11 {...sceneProps}/></Sequence>
<Sequence name="S12 — Cover Reels" from={1778} durationInFrames={120}><Scene12 {...sceneProps}/></Sequence>
{p.voiceEnabled!==false && <Sequence name="VO opening S01-S02" from={57} durationInFrames={204} layout="none"><Audio src={staticFile("videos/pcunlocker-recovery-reels/audio/voiceover/opening-s01-s02-hybrid-20261202.wav")} volume={1}/></Sequence>}
{p.voiceEnabled!==false && <Sequence name="VO response S03-S04" from={273} durationInFrames={251} layout="none"><Audio src={staticFile("videos/pcunlocker-recovery-reels/audio/voiceover/response-s03-s04.wav")} volume={0.8}/></Sequence>}
{p.voiceEnabled!==false && <Sequence name="VO S05-S06" from={536} durationInFrames={401} layout="none"><Audio src={staticFile("videos/pcunlocker-recovery-reels/audio/voiceover/prep-s05-s06.wav")} volume={0.8}/></Sequence>}
{p.voiceEnabled!==false && <Sequence name="VO S07-S09" from={959} durationInFrames={361} layout="none"><Audio src={staticFile("videos/pcunlocker-recovery-reels/audio/voiceover/demo-s07-s09-review.wav")} volume={0.8}/></Sequence>}
{p.voiceEnabled!==false && <Sequence name="VO S10" from={1403} durationInFrames={116} layout="none"><Audio src={staticFile("videos/pcunlocker-recovery-reels/audio/voiceover/result-s10.wav")} volume={0.8}/></Sequence>}
{p.voiceEnabled!==false && <Sequence name="VO S11" from={1598} durationInFrames={155} layout="none"><Audio src={staticFile("videos/pcunlocker-recovery-reels/audio/voiceover/cta-s11.wav")} volume={0.8}/></Sequence>}
{!isGuide && p.showMusic!==false && <Sequence name="BGM — Warm Focus & Uplifting" from={0} durationInFrames={1898} layout="none"><Audio src={staticFile("videos/pcunlocker-recovery-reels/audio/music/pcunlocker-warm-focus-uplift-ducked.wav")} volume={p.musicVolume??1}/></Sequence>}
<FinalCaptionTrack enabled={!isGuide && p.showFinalCaptions!==false && p.voiceEnabled!==false}/>
</AbsoluteFill>};
