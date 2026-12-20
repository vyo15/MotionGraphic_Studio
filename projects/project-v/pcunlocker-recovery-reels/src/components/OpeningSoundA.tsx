import React from 'react';
import {Sequence,Audio,staticFile} from 'remotion';
// Literal legacy scene-local playback; aligned to production/sound-cues.json for Living Editorial B smooth tail revision.
// Any future edit to timing/gain must update both and re-check parity.
export const OpeningSoundA:React.FC<{scene:'S01'|'S02'|'S03'|'S04'|'S05'|'S06'|'S07'|'S08'|'S09'|'S10';volume:number}>=({scene,volume})=><>
{scene==='S01' && <>
<Sequence name="S01-A-typing-1" from={3} durationInFrames={20} layout="none"><Audio src={staticFile("videos/pcunlocker-recovery-reels/audio/sfx/keyboard-typing-01.wav")} volume={f=>Math.min(1,Math.max(0,volume/0.85*0.351560440528))*Math.max(0,Math.min(1,(19-f)/2))}/></Sequence>
<Sequence name="S01-A-error-1" from={24} durationInFrames={12} layout="none"><Audio src={staticFile("videos/pcunlocker-recovery-reels/audio/sfx/dustyroom-cgs-27.wav")} volume={Math.min(1,Math.max(0,volume/0.85*0.482502980060))}/></Sequence>
<Sequence name="S01-A-typing-2" from={42} durationInFrames={25} layout="none"><Audio src={staticFile("videos/pcunlocker-recovery-reels/audio/sfx/keyboard-typing-01.wav")} volume={f=>Math.min(1,Math.max(0,volume/0.85*0.351560440528))*Math.max(0,Math.min(1,(24-f)/3))}/></Sequence>
<Sequence name="S01-A-error-2" from={68} durationInFrames={12} layout="none"><Audio src={staticFile("videos/pcunlocker-recovery-reels/audio/sfx/dustyroom-cgs-27.wav")} volume={Math.min(1,Math.max(0,volume/0.85*0.482502980060))}/></Sequence>
<Sequence name="S01-A-typing-3" from={84} durationInFrames={17} layout="none"><Audio src={staticFile("videos/pcunlocker-recovery-reels/audio/sfx/keyboard-typing-01.wav")} volume={f=>Math.min(1,Math.max(0,volume/0.85*0.351560440528))*Math.max(0,Math.min(1,(16-f)/2))}/></Sequence>
<Sequence name="S01-A-lockout" from={102} durationInFrames={12} layout="none"><Audio src={staticFile("videos/pcunlocker-recovery-reels/audio/sfx/dustyroom-cgs-27.wav")} volume={Math.min(1,Math.max(0,volume/0.85*0.482502980060))}/></Sequence>
</>}
{scene==='S02' && <>
<Sequence name="S02-A-zoom-out" from={2} durationInFrames={17} layout="none"><Audio src={staticFile("videos/pcunlocker-recovery-reels/audio/sfx/wyzowl-move-zoom-out.wav")} volume={Math.min(1,Math.max(0,volume/0.85*1.000000000000))}/></Sequence>
<Sequence name="S02-A-files" from={28} durationInFrames={2} layout="none"><Audio src={staticFile("videos/pcunlocker-recovery-reels/audio/sfx/wyzowl-pop-medium-in.wav")} volume={Math.min(1,Math.max(0,volume/0.85*0.716143410213))}/></Sequence>
<Sequence name="S02-center-slam" from={93} durationInFrames={7} layout="none"><Audio src={staticFile("videos/pcunlocker-recovery-reels/audio/sfx/wyzowl-impact-medium-soft.wav")} volume={Math.min(1,Math.max(0,volume/0.85*1.000000000000))}/></Sequence>
</>}
{scene==='S03' && <>
<Sequence name="S03-panel-alert-tetot" from={6} durationInFrames={5} layout="none"><Audio src={staticFile("videos/pcunlocker-recovery-reels/audio/sfx/wyzowl-digital-blip-subtle.wav")} volume={Math.min(1,Math.max(0,volume/0.85*1.000000000000))}/></Sequence>
<Sequence name="S03-rejection-stamp" from={57} durationInFrames={30} layout="none"><Audio src={staticFile("videos/pcunlocker-recovery-reels/audio/sfx/dustyroom-cgs-23.wav")} volume={f=>Math.min(1,Math.max(0,volume/0.85*0.482502980060))*Math.max(0,Math.min(1,(29-f)/10))}/></Sequence>
</>}
{scene==='S04' && <>
<Sequence name="S04-shape-transform-whoosh" from={0} durationInFrames={25} layout="none"><Audio src={staticFile("videos/pcunlocker-recovery-reels/audio/sfx/wyzowl-transform-morph.wav")} volume={f=>Math.min(1,Math.max(0,volume/0.85*1.000000000000))*Math.max(0,Math.min(1,(24-f)/2))}/></Sequence>
<Sequence name="S04-logo-settle" from={43} durationInFrames={5} layout="none"><Audio src={staticFile("videos/pcunlocker-recovery-reels/audio/sfx/wyzowl-impact-light-soft.wav")} volume={Math.min(1,Math.max(0,volume/0.85*1.000000000000))}/></Sequence>
</>}
{scene==='S05' && <>
<Sequence name="S05-iso-reveal" from={43} durationInFrames={17} layout="none"><Audio src={staticFile("videos/pcunlocker-recovery-reels/audio/sfx/wyzowl-whoosh-medium-soft.wav")} volume={Math.min(1,Math.max(0,volume/0.85*1.000000000000))}/></Sequence>
<Sequence name="S05-usb-arrive" from={124} durationInFrames={5} layout="none"><Audio src={staticFile("videos/pcunlocker-recovery-reels/audio/sfx/wyzowl-impact-light-soft.wav")} volume={Math.min(1,Math.max(0,volume/0.85*1.000000000000))}/></Sequence>
<Sequence name="S05-transfer" from={130} durationInFrames={9} layout="none"><Audio src={staticFile("videos/pcunlocker-recovery-reels/audio/sfx/wyzowl-swipe-medium-firm.wav")} volume={Math.min(1,Math.max(0,volume/0.85*1.000000000000))}/></Sequence>
<Sequence name="S05-screen-reveal" from={169} durationInFrames={17} layout="none"><Audio src={staticFile("videos/pcunlocker-recovery-reels/audio/sfx/wyzowl-move-zoom-in.wav")} volume={f=>Math.min(1,Math.max(0,volume/0.85*1.000000000000))*Math.max(0,Math.min(1,(16-f)/2))}/></Sequence>
<Sequence name="S05-recovery-ready" from={192} durationInFrames={5} layout="none"><Audio src={staticFile("videos/pcunlocker-recovery-reels/audio/sfx/wyzowl-digital-blip-subtle.wav")} volume={Math.min(1,Math.max(0,volume/0.85*1.000000000000))}/></Sequence>
</>}
{scene==='S06' && <>
<Sequence name="S06-app-reveal" from={4} durationInFrames={7} layout="none"><Audio src={staticFile("videos/pcunlocker-recovery-reels/audio/sfx/wyzowl-swipe-fast-soft.wav")} volume={Math.min(1,Math.max(0,volume/0.85*1.000000000000))}/></Sequence>
</>}
{scene==='S07' && <>
<Sequence name="S07-row-click" from={53} durationInFrames={6} layout="none"><Audio src={staticFile("videos/pcunlocker-recovery-reels/audio/sfx/mouse-click-02.wav")} volume={Math.min(1,Math.max(0,volume/0.85*0.400866717627))}/></Sequence>
<Sequence name="S07-button-click" from={129} durationInFrames={6} layout="none"><Audio src={staticFile("videos/pcunlocker-recovery-reels/audio/sfx/mouse-click-02.wav")} volume={Math.min(1,Math.max(0,volume/0.85*0.400866717627))}/></Sequence>
<Sequence name="S07-dialog-reveal" from={154} durationInFrames={2} layout="none"><Audio src={staticFile("videos/pcunlocker-recovery-reels/audio/sfx/wyzowl-pop-medium-in.wav")} volume={Math.min(1,Math.max(0,volume/0.85*0.716143410213))}/></Sequence>
</>}
{scene==='S08' && <>
<Sequence name="S08-button-click" from={99} durationInFrames={6} layout="none"><Audio src={staticFile("videos/pcunlocker-recovery-reels/audio/sfx/mouse-click-02.wav")} volume={Math.min(1,Math.max(0,volume/0.85*0.400866717627))}/></Sequence>
<Sequence name="S08-state-change" from={108} durationInFrames={5} layout="none"><Audio src={staticFile("videos/pcunlocker-recovery-reels/audio/sfx/wyzowl-digital-blip-subtle.wav")} volume={Math.min(1,Math.max(0,volume/0.85*1.000000000000))}/></Sequence>
</>}
{scene==='S09' && <>
<Sequence name="S09-restart-mouse-click" from={51} durationInFrames={6} layout="none"><Audio src={staticFile("videos/pcunlocker-recovery-reels/audio/sfx/mouse-click-02.wav")} volume={Math.min(1,Math.max(0,volume/0.85*0.400866717627))}/></Sequence>
<Sequence name="S09-restart-state-accent" from={78} durationInFrames={10} layout="none"><Audio src={staticFile("videos/pcunlocker-recovery-reels/audio/sfx/dustyroom-cgs-19.wav")} volume={Math.min(1,Math.max(0,volume/0.85*0.517606831951))}/></Sequence>
</>}
{scene==='S10' && <>
<Sequence name="S10-login-typing" from={8} durationInFrames={37} layout="none"><Audio src={staticFile("videos/pcunlocker-recovery-reels/audio/sfx/keyboard-typing-01.wav")} volume={f=>Math.min(1,Math.max(0,volume/0.85*0.354813389234))*Math.max(0,Math.min(1,(36-f)/4))}/></Sequence>
<Sequence name="S10-desktop-reveal" from={63} durationInFrames={7} layout="none"><Audio src={staticFile("videos/pcunlocker-recovery-reels/audio/sfx/wyzowl-swish-soft.wav")} volume={Math.min(1,Math.max(0,volume/0.85*1.000000000000))}/></Sequence>
<Sequence name="S10-desktop-click" from={85} durationInFrames={6} layout="none"><Audio src={staticFile("videos/pcunlocker-recovery-reels/audio/sfx/mouse-click-02.wav")} volume={Math.min(1,Math.max(0,volume/0.85*0.446683592151))}/></Sequence>
<Sequence name="S10-success-celebration" from={136} durationInFrames={30} layout="none"><Audio src={staticFile("videos/pcunlocker-recovery-reels/audio/sfx/dustyroom-cgs-18.wav")} volume={Math.min(1,Math.max(0,volume/0.85*0.481947797625))}/></Sequence>
</>}
</>;
