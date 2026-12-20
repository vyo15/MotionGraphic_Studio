import React from 'react';
import {AbsoluteFill,Sequence,Audio,staticFile} from 'remotion';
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
export const SegmentVideo:React.FC<VideoProps&{segmentIndex:number}>=({segmentIndex,...input})=>{const p={...DEFAULT_PROPS,...input};const sceneProps={...p,showSubtitles:p.showFinalCaptions?false:p.showSubtitles,showVoGuide:p.showFinalCaptions?false:p.showVoGuide};return <AbsoluteFill style={{backgroundColor:p.backgroundColor}}>
{segmentIndex===0?<Scene01 {...sceneProps}/>:null}
{segmentIndex===1?<Scene02 {...sceneProps}/>:null}
{segmentIndex===2?<Scene03 {...sceneProps}/>:null}
{segmentIndex===3?<Scene04 {...sceneProps}/>:null}
{segmentIndex===4?<Scene05 {...sceneProps}/>:null}
{segmentIndex===5?<Scene06 {...sceneProps}/>:null}
{segmentIndex===6?<Scene07 {...sceneProps}/>:null}
{segmentIndex===7?<Scene08 {...sceneProps}/>:null}
{segmentIndex===8?<Scene09 {...sceneProps}/>:null}
{segmentIndex===9?<Scene10 {...sceneProps}/>:null}
{segmentIndex===10?<Scene11 {...sceneProps}/>:null}
{segmentIndex===11?<Scene12 {...sceneProps}/>:null}
{segmentIndex===0 && p.voiceEnabled!==false && <Sequence name="VO S01" from={57} durationInFrames={71} layout="none"><Audio src={staticFile("videos/pcunlocker-recovery-reels/audio/voiceover/opening-s01-s02-hybrid-20261202.wav")} volume={1}/></Sequence>}
{segmentIndex===1 && p.voiceEnabled!==false && <Sequence name="VO S02" from={0} durationInFrames={133} layout="none"><Audio src={staticFile("videos/pcunlocker-recovery-reels/audio/voiceover/opening-s01-s02-hybrid-20261202.wav")} startFrom={71} volume={1}/></Sequence>}
{segmentIndex===2 && p.voiceEnabled!==false && <Sequence name="VO S03" from={0} durationInFrames={120} layout="none"><Audio src={staticFile("videos/pcunlocker-recovery-reels/audio/voiceover/response-s03-s04.wav")} volume={0.8}/></Sequence>}
{segmentIndex===3 && p.voiceEnabled!==false && <Sequence name="VO S04" from={0} durationInFrames={131} layout="none"><Audio src={staticFile("videos/pcunlocker-recovery-reels/audio/voiceover/response-s03-s04.wav")} startFrom={120} volume={0.8}/></Sequence>}
{segmentIndex===4 && p.voiceEnabled!==false && <Sequence name="VO S05" from={0} durationInFrames={248} layout="none"><Audio src={staticFile("videos/pcunlocker-recovery-reels/audio/voiceover/prep-s05-s06.wav")} volume={0.8}/></Sequence>}
{segmentIndex===5 && p.voiceEnabled!==false && <Sequence name="VO S06" from={0} durationInFrames={153} layout="none"><Audio src={staticFile("videos/pcunlocker-recovery-reels/audio/voiceover/prep-s05-s06.wav")} startFrom={248} volume={0.8}/></Sequence>}
{segmentIndex===6 && p.voiceEnabled!==false && <Sequence name="VO S07" from={10} durationInFrames={164} layout="none"><Audio src={staticFile("videos/pcunlocker-recovery-reels/audio/voiceover/demo-s07-s09-review.wav")} volume={0.8}/></Sequence>}
{segmentIndex===7 && p.voiceEnabled!==false && <Sequence name="VO S08" from={0} durationInFrames={130} layout="none"><Audio src={staticFile("videos/pcunlocker-recovery-reels/audio/voiceover/demo-s07-s09-review.wav")} startFrom={164} volume={0.8}/></Sequence>}
{segmentIndex===8 && p.voiceEnabled!==false && <Sequence name="VO S09" from={0} durationInFrames={67} layout="none"><Audio src={staticFile("videos/pcunlocker-recovery-reels/audio/voiceover/demo-s07-s09-review.wav")} startFrom={294} volume={0.8}/></Sequence>}
{segmentIndex===9 && p.voiceEnabled!==false && <Sequence name="VO S10" from={0} durationInFrames={116} layout="none"><Audio src={staticFile("videos/pcunlocker-recovery-reels/audio/voiceover/result-s10.wav")} volume={0.8}/></Sequence>}
{segmentIndex===10 && p.voiceEnabled!==false && <Sequence name="VO S11" from={0} durationInFrames={155} layout="none"><Audio src={staticFile("videos/pcunlocker-recovery-reels/audio/voiceover/cta-s11.wav")} volume={0.8}/></Sequence>}
{segmentIndex>=0 && segmentIndex<12 && p.showMusic!==false && <Sequence name="BGM — Warm Focus & Uplifting" from={0} durationInFrames={[128,145,120,143,248,165,174,130,150,195,180,120][segmentIndex]} layout="none"><Audio src={staticFile("videos/pcunlocker-recovery-reels/audio/music/pcunlocker-warm-focus-uplift-ducked.wav")} startFrom={[0,128,273,393,536,784,949,1123,1253,1403,1598,1778][segmentIndex]} volume={p.musicVolume??1}/></Sequence>}
{segmentIndex>=0 && segmentIndex<11 && <FinalCaptionTrack enabled={p.showFinalCaptions!==false && p.voiceEnabled!==false} offset={[0, 128, 273, 393, 536, 784, 949, 1123, 1253, 1403, 1598, 1778][segmentIndex]}/>}
</AbsoluteFill>};
