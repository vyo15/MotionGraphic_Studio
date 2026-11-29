import React from 'react';import {AbsoluteFill,Audio,Interactive,Sequence,staticFile,useCurrentFrame} from 'remotion';import {Topology03} from '../components/Topology03';import {WindowsNetworkUI} from '../components/WindowsNetworkUI';import {Captions03} from '../components/Captions03';import {ramp,mix,sample} from '../animations/motion';import {Shortcut03} from '../components/Shortcut03';import timing from '../config/scene03-timing.json';import type {VideoProps} from '../config/props';
export const Scene03:React.FC<VideoProps>=({showSubtitles,runCommand,showVoiceover,voiceoverGain})=>{
 const frame=useCurrentFrame(),t=frame/30,a=timing.actions;
 const page=frame<a.networkCenter?-1:frame<a.sharingSettings||frame>=a.save?2:3;
 const discoveryOn=frame>=a.discovery,sharingOn=frame>=a.filePrinter,typed=runCommand.slice(0,Math.round(runCommand.length*Math.min(1,Math.max(0,(frame-a.typingStart)/(a.typingEnd-a.typingStart)))));
 const [z,cx,cy]=sample(timing.camera,frame);const [px,py]=sample(timing.cursor,frame);
 const sx=page===-1?px:540+(px-cx)*z,sy=page===-1?py:785+(py-cy)*z;
 const centeredY=frame<a.keycaps?120*ramp(frame,0,48):frame<a.networkCenter?100:160*(1-ramp(frame,667,689));
 const open=ramp(frame,a.run,139),guide=ramp(frame,130,140)*(1-ramp(frame,343,349));
 const prefix=runCommand.startsWith('control /name ')?'control /name ':'', suffix=runCommand.slice(prefix.length);
 const guideWidth=Math.min(996,runCommand.length*24),prefixWidth=runCommand.length?guideWidth*prefix.length/runCommand.length:0;
 // Headline follows the visible topology during the existing host zoom; sampled from ACC reference, in local coordinates.
 const [hostHeadlineY]=sample([[0,265],[12,293],[24,338],[36,383],[42,394],[48,388],[60,333],[72,274],[78,258],[84,258]],frame);
 const q=ramp(t,1.45,2.8),zoom=1+2.15*q,tx=540-mix(540,282,q)*zoom,ty=692.5-mix(692.5,574,q)*zoom;
 return <AbsoluteFill>
 {showVoiceover&&<Sequence name="VO S03 — opening" from={6} durationInFrames={184} layout="none"><Audio src={staticFile('videos/sharing-printer-lan/audio/voiceover/s03-direct-intro-clean.wav')} volume={Math.max(0,Math.min(1,Number.isFinite(voiceoverGain)?voiceoverGain!:1))}/></Sequence>}
 {showVoiceover&&<Sequence name="VO S03 — sharing settings" from={401} durationInFrames={256} layout="none"><Audio src={staticFile('videos/sharing-printer-lan/audio/voiceover/s03-sharing-tail-clean.wav')} volume={Math.max(0,Math.min(1,Number.isFinite(voiceoverGain)?voiceoverGain!:1))}/></Sequence>}
 <div style={{position:'absolute',inset:0,transform:`translateY(${centeredY}px)`}}>
 {frame<a.keycaps ? <div style={{position:'absolute',left:50,top:250,width:980,height:1070,overflow:'hidden'}}><div style={{position:'absolute',left:-50,top:-250,transformOrigin:'0 0',transform:`translate(${tx}px,${ty}px) scale(${zoom})`,opacity:1-ramp(t,2.63,2.8)}}><Topology03 t={t}/></div></div> : frame<a.run ? null :
 <><div style={{opacity:page===-1?open:1,transform:page===-1?`translateY(${12.5*(1-open)}px) scale(${.94+.06*open})`:undefined,transformOrigin:'490px 535px',position:'absolute',left:50,top:250,width:980,height:1070,overflow:'hidden'}}><div style={{position:'absolute',left:0,top:0,width:1080,height:1385,transformOrigin:'0 0',transform:page===-1?'translate(-50px,-250px)':`translate(${490-cx*z}px,${535-cy*z}px) scale(${z})`}}><WindowsNetworkUI page={page} discoveryOn={discoveryOn} sharingOn={sharingOn} typed={typed}/>
 {/* Action overlays are in the same world as the menu, before camera transforms. No raster layers. */}
 <svg width={1080} height={1385} style={{position:'absolute',left:0,top:0,pointerEvents:'none'}}>
  {page===2&&frame<a.sharingSettings&&frame>=392&&frame<464&&<Interactive.G name="S03 — Highlight Change advanced sharing settings" style={{opacity:Math.max(.25,ramp(frame,392-.1,392+3))}}><rect x={62-5/z} y={591-5/z} width={224+10/z} height={63+10/z} fill="none" stroke="#E02D2D" strokeWidth={5/z}/></Interactive.G>}
  {page===3&&<>{frame>=511&&frame<536&&<Interactive.G name="S03 — Highlight Network Discovery" style={{opacity:Math.max(.25,ramp(frame,511-.1,511+3))}}><rect x={132-5/z} y={717-5/z} width={275+10/z} height={40+10/z} fill="none" stroke="#E02D2D" strokeWidth={5/z}/></Interactive.G>}
  {frame>=553&&frame<592&&<Interactive.G name="S03 — Highlight File and Printer Sharing" style={{opacity:Math.max(.25,ramp(frame,553-.1,553+3))}}><rect x={132-5/z} y={920-5/z} width={307+10/z} height={44+10/z} fill="none" stroke="#E02D2D" strokeWidth={5/z}/></Interactive.G>}
  {frame>=604&&frame<646&&<Interactive.G name="S03 — Highlight Save changes" style={{opacity:Math.max(.25,ramp(frame,604-.1,604+3))}}><rect x={693-5/z} y={1092-5/z} width={204+10/z} height={61+10/z} fill="none" stroke="#E02D2D" strokeWidth={5/z}/></Interactive.G>}</>}
 </svg></div></div>
 {frame>=139&&sx>=50&&sx<1000&&sy>=250&&sy<1280&&<svg width={1080} height={1385} style={{position:'absolute',left:0,top:0,pointerEvents:'none'}}><Interactive.G name="S03 — Cursor Windows hotspot" style={{opacity:page===-1?open:ramp(frame,349,365),translate:`${sx}px ${sy}px`}} ><path d="M2 2 L2 37 L11 28 L18 42 L24 39 L17 26 L30 26 Z" fill="#A8A8A8"/><path d="M0 0 L0 35 L9 26 L16 40 L22 37 L15 24 L28 24 Z" fill="white" stroke="#202020" strokeWidth={2} strokeLinejoin="round"/></Interactive.G></svg>}</>}
 </div>
 {/* Contextual cue only at host and Run. Subtitle remains in independent screen space. */}
 {frame<a.keycaps&&<div style={{position:'absolute',inset:0,opacity:ramp(frame,5,13)*(1-ramp(frame,72,79)),transform:`translateY(${hostHeadlineY}px)`,pointerEvents:'none'}}><Interactive.Div name="S03 — Highlight komputer utama" style={{position:'absolute',left:40,top:0,width:1000,height:92,display:'flex',alignItems:'center',justifyContent:'center',fontFamily:'MG Poppins, sans-serif',fontSize:80,fontWeight:700,lineHeight:1.1,color:'#202020',textAlign:'center'}}>KOMPUTER UTAMA</Interactive.Div></div>}
 {frame>=a.keycaps&&frame<a.run&&<Shortcut03 frame={frame}/>}
 {frame>=a.run&&frame<a.networkCenter&&<svg width={1080} height={1385} style={{position:'absolute',left:0,top:0,pointerEvents:'none'}}><g opacity={guide}>
  <Interactive.G name="S03 — Command guide Style 13" style={{opacity:1}}>
   {prefix.length>0&&<text xmlSpace="preserve" x={540-guideWidth/2} y={1250} textLength={prefixWidth} lengthAdjust="spacingAndGlyphs" fill="#646464" fontFamily="Consolas, Liberation Mono, monospace" fontWeight={500} fontSize={40}>{prefix}</text>}
   {suffix.length>0&&<text x={540-guideWidth/2+prefixWidth} y={1250} textLength={guideWidth-prefixWidth} lengthAdjust="spacingAndGlyphs" fill="#202020" fontFamily="Consolas, Liberation Mono, monospace" fontWeight={600} fontSize={40}>{suffix}</text>}
  </Interactive.G></g></svg>}
 <Captions03 showSubtitles={showSubtitles}/></AbsoluteFill>;
};
