import React from 'react';
import {AbsoluteFill,getRemotionEnvironment,useVideoConfig} from 'remotion';
import {SAFE_AREA,COMPOSITION_ZONES} from '../config/design';
/** Studio-only overlay; never appears in rendered media or alters layout. */
export const SafeZoneGuide:React.FC<{enabled?:boolean}> = ({enabled}) => {
 const {width,height}=useVideoConfig();const sx=width/1080,sy=height/1920;
 const environment=getRemotionEnvironment();
 if (!enabled || !environment.isStudio || environment.isRendering) return null;
 const left=SAFE_AREA.left*sx,w=SAFE_AREA.guideWidth*sx;
 const band=(top:number,bottom:number,color:string,label:string,fill='transparent')=><div key={label} style={{position:'absolute',left,top:top*sy,width:w,height:(bottom-top)*sy,boxSizing:'border-box',border:`1px dashed ${color}`,background:fill}}><span style={{position:'absolute',left:4,top:2,fontSize:18*sy,color,background:'#F7F7F5'}}>{label}</span></div>;
 return <AbsoluteFill style={{pointerEvents:'none',zIndex:9999}}>
  <div style={{position:'absolute',inset:0,boxSizing:'border-box',borderStyle:'solid',borderColor:'rgba(223,128,95,0.12)',borderWidth:`${SAFE_AREA.top*sy}px ${SAFE_AREA.right*sx}px ${SAFE_AREA.bottom*sy}px ${SAFE_AREA.left*sx}px`}}/>
  {band(SAFE_AREA.top,SAFE_AREA.visualBottom,'#DF805F','CONTENT — hard boundary')}
  {band(COMPOSITION_ZONES.highlightTop,COMPOSITION_ZONES.highlightBottom,'#96745F','Highlight (optional)')}
  {band(COMPOSITION_ZONES.objectTop,COMPOSITION_ZONES.objectBottom,'#96745F','Main visual (flexible)')}
  {band(COMPOSITION_ZONES.supportTop,COMPOSITION_ZONES.supportBottom,'#96745F','Supporting text (optional)')}
  {band(SAFE_AREA.visualBottom,SAFE_AREA.guideTop,'#646464','Keep clear','rgba(100,100,100,0.05)')}
  {band(SAFE_AREA.guideTop,SAFE_AREA.guideBottom,'#31966C','VO guide / final caption — one track','rgba(49,150,108,0.06)')}
 </AbsoluteFill>;
};
