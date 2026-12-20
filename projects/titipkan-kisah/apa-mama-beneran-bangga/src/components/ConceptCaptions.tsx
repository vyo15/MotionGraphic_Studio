import React from 'react';
import {ramp} from '../animations/timing';

type PhraseBeat = {startFrame:number;endFrame:number;text:string};
export type ConceptCaptionProps = {frame:number;visualFrame?:number;beat?:PhraseBeat;enabled?:boolean;finalEnabled?:boolean;lines?:readonly string[];highlightLast?:boolean};
/** V33 provisional phrase; caller resolves captionMode(beat) from local narration. Never ASR/final caption. */
export const ConceptCaptions:React.FC<ConceptCaptionProps> = ({frame,visualFrame=frame,beat,enabled,finalEnabled,lines,highlightLast}) => {
 if (!enabled || finalEnabled || !beat || !beat.text.trim() || frame < beat.startFrame || frame >= beat.endFrame) return null;
 // Match the wood and paper palette without a shadow or a backing panel.
 const accent=highlightLast ? '#FFE0A6' : '#FFF9EB';
 // Let the audience register the reaction before the next words appear.
 const display = lines?.length ? lines : [beat.text];
 const start=({823:829,1259:1278,1326:1332} as Record<number,number>)[beat.startFrame]??beat.startFrame;
 const stop=({823:817,1259:1243,1326:1320} as Record<number,number>)[beat.endFrame]??beat.endFrame;
 if(frame<start || frame>=stop)return null;
 const t=frame/30,a=start/30,b=stop/30,first=visualFrame<1350;
 // Retain the native preview coverage floor; no completely invisible spoken frame.
 const opacity = Math.max(.5,Math.min(1,ramp(t,a,a+(first?.1:.12)),1-ramp(t,b-(first?.1:.13),b)));
 return <>
  <div data-qa-track="Concept VO Subtitle" style={{position:'absolute',left:120,top:1450,width:800,height:110,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',textAlign:'center',fontFamily:'MG Inter',fontWeight:700,fontSize:48,lineHeight:'54px',letterSpacing:0,fontOpticalSizing:'none',fontVariationSettings:'"opsz" 14',color:'#F8F4EA',pointerEvents:'none',opacity}}>
   {display.map((line,i)=><div key={i} style={{width:'100%',flexShrink:0,color:highlightLast&&i===display.length-1?accent:'#FFF9EB'}}>{line}</div>)}
  </div>
 </>;
};
