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
/** Setiap scene membuka native editable SVG/Interactive, bukan crop video. */
export const SegmentVideo:React.FC<VideoProps&{segmentIndex:number}>=({segmentIndex,...input})=>{
 const p={...DEFAULT_PROPS,...input};
 return <AbsoluteFill style={{backgroundColor:p.backgroundColor}}>
  {segmentIndex===0?<Scene01 {...p} showCaptions={false}/>:null}
  {segmentIndex===1?<Scene02 {...p} showCaptions={false}/>:null}
  {segmentIndex===2?<SceneQuestion {...p} showCaptions={false}/>:null}
  {segmentIndex===3?<Scene03 {...p} showCaptions={false}/>:null}
  {segmentIndex===4?<Scene04 {...p} showCaptions={false}/>:null}
  {segmentIndex===5?<Scene06IntroBridge {...p} showCaptions={false}/>:null}
  {segmentIndex===6?<Scene07CommandExplain {...p} showCaptions={false}/>:null}
  {segmentIndex===7?<Scene08CancelQuestion {...p} showCaptions={false}/>:null}
  {segmentIndex===8?<Scene09CancelRun {...p} showCaptions={false}/>:null}
  {segmentIndex===9?<Scene10CTA {...p} showCaptions={false}/>:null}
  {segmentIndex===10?<Scene11CoverReels {...p} showCaptions={false}/>:null}
  {(segmentIndex>=0&&segmentIndex<11)?<SceneSoundCues sceneIndex={segmentIndex} enabled={p.showSfx} gain={p.sfxGain*Math.max(0,Math.min(1,p.mixGain))}/>:null}
  {p.showVoiceover && segmentIndex===0 && <Sequence name="VO selected review S01" from={0} durationInFrames={155} layout="none"><Audio src={staticFile('videos/shutdown-otomatis-hook-realistis/audio/voiceover/shutdown-vo-natural-pacing-v3-20261129.wav')} trimBefore={0} volume={Math.max(0,Math.min(1,p.voiceoverGain))*Math.max(0,Math.min(1,p.mixGain))}/></Sequence>}
  {p.showVoiceover && segmentIndex===1 && <Sequence name="VO selected review S02" from={0} durationInFrames={144} layout="none"><Audio src={staticFile('videos/shutdown-otomatis-hook-realistis/audio/voiceover/shutdown-vo-natural-pacing-v3-20261129.wav')} trimBefore={155} volume={Math.max(0,Math.min(1,p.voiceoverGain))*Math.max(0,Math.min(1,p.mixGain))}/></Sequence>}
  {p.showVoiceover && segmentIndex===2 && <Sequence name="VO selected review S03" from={0} durationInFrames={81} layout="none"><Audio src={staticFile('videos/shutdown-otomatis-hook-realistis/audio/voiceover/shutdown-vo-natural-pacing-v3-20261129.wav')} trimBefore={299} volume={Math.max(0,Math.min(1,p.voiceoverGain))*Math.max(0,Math.min(1,p.mixGain))}/></Sequence>}
  {p.showVoiceover && segmentIndex===3 && <Sequence name="VO selected review S04" from={0} durationInFrames={153} layout="none"><Audio src={staticFile('videos/shutdown-otomatis-hook-realistis/audio/voiceover/shutdown-vo-natural-pacing-v3-20261129.wav')} trimBefore={380} volume={Math.max(0,Math.min(1,p.voiceoverGain))*Math.max(0,Math.min(1,p.mixGain))}/></Sequence>}
  {p.showVoiceover && segmentIndex===4 && <Sequence name="VO selected review S05" from={0} durationInFrames={216} layout="none"><Audio src={staticFile('videos/shutdown-otomatis-hook-realistis/audio/voiceover/shutdown-vo-natural-pacing-v3-20261129.wav')} trimBefore={533} volume={Math.max(0,Math.min(1,p.voiceoverGain))*Math.max(0,Math.min(1,p.mixGain))}/></Sequence>}
  {p.showVoiceover && segmentIndex===5 && <Sequence name="VO selected review S06" from={0} durationInFrames={105} layout="none"><Audio src={staticFile('videos/shutdown-otomatis-hook-realistis/audio/voiceover/shutdown-vo-natural-pacing-v3-20261129.wav')} trimBefore={749} volume={Math.max(0,Math.min(1,p.voiceoverGain))*Math.max(0,Math.min(1,p.mixGain))}/></Sequence>}
  {p.showVoiceover && segmentIndex===6 && <Sequence name="VO selected review S07" from={0} durationInFrames={321} layout="none"><Audio src={staticFile('videos/shutdown-otomatis-hook-realistis/audio/voiceover/shutdown-vo-natural-pacing-v3-20261129.wav')} trimBefore={854} volume={Math.max(0,Math.min(1,p.voiceoverGain))*Math.max(0,Math.min(1,p.mixGain))}/></Sequence>}
  {p.showVoiceover && segmentIndex===7 && <Sequence name="VO selected review S08" from={0} durationInFrames={135} layout="none"><Audio src={staticFile('videos/shutdown-otomatis-hook-realistis/audio/voiceover/shutdown-vo-natural-pacing-v3-20261129.wav')} trimBefore={1175} volume={Math.max(0,Math.min(1,p.voiceoverGain))*Math.max(0,Math.min(1,p.mixGain))}/></Sequence>}
  {p.showVoiceover && segmentIndex===8 && <Sequence name="VO selected review S09" from={0} durationInFrames={204} layout="none"><Audio src={staticFile('videos/shutdown-otomatis-hook-realistis/audio/voiceover/shutdown-vo-natural-pacing-v3-20261129.wav')} trimBefore={1310} volume={Math.max(0,Math.min(1,p.voiceoverGain))*Math.max(0,Math.min(1,p.mixGain))}/></Sequence>}
  {p.showVoiceover && segmentIndex===9 && <Sequence name="VO selected review S10" from={0} durationInFrames={156} layout="none"><Audio src={staticFile('videos/shutdown-otomatis-hook-realistis/audio/voiceover/shutdown-vo-natural-pacing-v3-20261129.wav')} trimBefore={1514} volume={Math.max(0,Math.min(1,p.voiceoverGain))*Math.max(0,Math.min(1,p.mixGain))}/></Sequence>}
  {p.showMusic && segmentIndex===0 && <Sequence name="Living Editorial music bed S01" from={0} durationInFrames={155} layout="none"><Audio src={staticFile('videos/shutdown-otomatis-hook-realistis/audio/music/living-editorial-responsive-outro.wav')} trimBefore={0} volume={Math.max(0,Math.min(2,p.musicGain))*Math.max(0,Math.min(1,p.mixGain))}/></Sequence>}
  {p.showMusic && segmentIndex===1 && <Sequence name="Living Editorial music bed S02" from={0} durationInFrames={144} layout="none"><Audio src={staticFile('videos/shutdown-otomatis-hook-realistis/audio/music/living-editorial-responsive-outro.wav')} trimBefore={155} volume={Math.max(0,Math.min(2,p.musicGain))*Math.max(0,Math.min(1,p.mixGain))}/></Sequence>}
  {p.showMusic && segmentIndex===2 && <Sequence name="Living Editorial music bed S03" from={0} durationInFrames={81} layout="none"><Audio src={staticFile('videos/shutdown-otomatis-hook-realistis/audio/music/living-editorial-responsive-outro.wav')} trimBefore={299} volume={Math.max(0,Math.min(2,p.musicGain))*Math.max(0,Math.min(1,p.mixGain))}/></Sequence>}
  {p.showMusic && segmentIndex===3 && <Sequence name="Living Editorial music bed S04" from={0} durationInFrames={153} layout="none"><Audio src={staticFile('videos/shutdown-otomatis-hook-realistis/audio/music/living-editorial-responsive-outro.wav')} trimBefore={380} volume={Math.max(0,Math.min(2,p.musicGain))*Math.max(0,Math.min(1,p.mixGain))}/></Sequence>}
  {p.showMusic && segmentIndex===4 && <Sequence name="Living Editorial music bed S05" from={0} durationInFrames={216} layout="none"><Audio src={staticFile('videos/shutdown-otomatis-hook-realistis/audio/music/living-editorial-responsive-outro.wav')} trimBefore={533} volume={Math.max(0,Math.min(2,p.musicGain))*Math.max(0,Math.min(1,p.mixGain))}/></Sequence>}
  {p.showMusic && segmentIndex===5 && <Sequence name="Living Editorial music bed S06" from={0} durationInFrames={105} layout="none"><Audio src={staticFile('videos/shutdown-otomatis-hook-realistis/audio/music/living-editorial-responsive-outro.wav')} trimBefore={749} volume={Math.max(0,Math.min(2,p.musicGain))*Math.max(0,Math.min(1,p.mixGain))}/></Sequence>}
  {p.showMusic && segmentIndex===6 && <Sequence name="Living Editorial music bed S07" from={0} durationInFrames={321} layout="none"><Audio src={staticFile('videos/shutdown-otomatis-hook-realistis/audio/music/living-editorial-responsive-outro.wav')} trimBefore={854} volume={Math.max(0,Math.min(2,p.musicGain))*Math.max(0,Math.min(1,p.mixGain))}/></Sequence>}
  {p.showMusic && segmentIndex===7 && <Sequence name="Living Editorial music bed S08" from={0} durationInFrames={135} layout="none"><Audio src={staticFile('videos/shutdown-otomatis-hook-realistis/audio/music/living-editorial-responsive-outro.wav')} trimBefore={1175} volume={Math.max(0,Math.min(2,p.musicGain))*Math.max(0,Math.min(1,p.mixGain))}/></Sequence>}
  {p.showMusic && segmentIndex===8 && <Sequence name="Living Editorial music bed S09" from={0} durationInFrames={204} layout="none"><Audio src={staticFile('videos/shutdown-otomatis-hook-realistis/audio/music/living-editorial-responsive-outro.wav')} trimBefore={1310} volume={Math.max(0,Math.min(2,p.musicGain))*Math.max(0,Math.min(1,p.mixGain))}/></Sequence>}
  {p.showMusic && segmentIndex===9 && <Sequence name="Living Editorial music bed S10" from={0} durationInFrames={156} layout="none"><Audio src={staticFile('videos/shutdown-otomatis-hook-realistis/audio/music/living-editorial-responsive-outro.wav')} trimBefore={1514} volume={Math.max(0,Math.min(2,p.musicGain))*Math.max(0,Math.min(1,p.mixGain))}/></Sequence>}
  {p.showMusic && segmentIndex===10 && <Sequence name="Living Editorial music bed S11" from={0} durationInFrames={150} layout="none"><Audio src={staticFile('videos/shutdown-otomatis-hook-realistis/audio/music/living-editorial-responsive-outro.wav')} trimBefore={1670} volume={Math.max(0,Math.min(2,p.musicGain))*Math.max(0,Math.min(1,p.mixGain))}/></Sequence>}
  <SubtitleCaptionReview enabled={p.showCaptions} offset={[0,155,299,380,533,749,854,1175,1310,1514,1670][segmentIndex]}/>
 </AbsoluteFill>;
};
