import React from 'react';
import {delayRender,continueRender,useCurrentFrame, useRemotionEnvironment} from 'remotion';
import narration from '../config/narration.json';
import {beatAtFrame, captionMode} from '../config/caption-policy.mjs';

type Props = {
  offset?: number;
  conceptPreview?: boolean;
  showSubtitles?: boolean;
  showFinalCaptions?: boolean;
  showVoiceOver?: boolean;
};

// Derive pages from the current script. Never write estimates into audio or ACC.
export function phraseAt(text:string, elapsed:number, duration:number, width:(s:string)=>number) {
  const lines:string[] = [];
  for (const word of text.trim().split(/\s+/)) {
    if (width(word)>800) throw Error('Kata subtitle melebihi 800 px. Tinjau pemenggalan naskah.');
    const i=lines.length-1;
    if(i<0 || width(lines[i]+' '+word)>800) lines.push(word);
    else lines[i]+=' '+word;
  }
  // Avoid isolated one-word final pages while retaining exact script and beat interval.
  if(lines.length>2 && lines[lines.length-1].split(' ').length===1){
    const prev=lines[lines.length-2].split(' '), tail=lines[lines.length-1];
    if(prev.length>=3){const moved=prev.slice(-2).join(' ')+' '+tail;if(width(moved)<=800){lines[lines.length-2]=prev.slice(0,-2).join(' ');lines[lines.length-1]=moved;}}
  }
  const pages=Math.ceil(lines.length/2);
  if (duration<pages) throw Error('Beat terlalu pendek untuk semua frasa');
  const page=Math.floor(elapsed*pages/duration);
  const start=Math.ceil(page*duration/pages), end=Math.ceil((page+1)*duration/pages);
  return {text:lines.slice(page*2,page*2+2).join('\n'),
    opacity:Math.min(1,(elapsed-start+1)/3,(end-elapsed)/3)};
}

export const ProvisionalPhrase:React.FC<Props> = p => {
  const frame=useCurrentFrame()+(p.offset??0);
  const env=useRemotionEnvironment();
  const beat=beatAtFrame(narration,frame);
  if (!(p.conceptPreview || (env.isStudio && !env.isRendering)) ||
      p.showFinalCaptions || p.showVoiceOver || p.showSubtitles ||
      !beat || captionMode(beat)!=='show' || beat.captionPolicy==='none' ||
      beat.visualMode==='silent') return null;
  return <MeasuredPhrase text={beat.text} elapsed={frame-beat.startFrame}
    duration={beat.endFrame-beat.startFrame}/>;
};

const MeasuredPhrase:React.FC<{text:string;elapsed:number;duration:number}> = props => {
  // LocalFonts registers the face asynchronously. Never wrap against fallback glyphs.
  const [ready,setReady]=React.useState(false);
  const [handle]=React.useState(()=>delayRender('Wait for MG Inter'));
  React.useEffect(()=>{
    let timer:number;
    const check=()=>{
      let loaded=false;
      document.fonts.forEach(face=>{
        if(face.family.replace(/["']/g,'')==='MG Inter' && face.status==='loaded') loaded=true;
      });
      if(loaded) setReady(true);
      else timer=window.setTimeout(check,25);
    };
    check();
    return ()=>{window.clearTimeout(timer);continueRender(handle)};
  },[handle]);
  React.useEffect(()=>{if(ready)continueRender(handle)},[ready,handle]);
  if(!ready)return null;
  const ctx=document.createElement('canvas').getContext('2d');
  if(!ctx) throw Error('Pengukuran subtitle tidak tersedia');
  ctx.font='700 48px "MG Inter", sans-serif';
  const cue=phraseAt(props.text,props.elapsed,props.duration,
    s=>ctx.measureText(s).width);
  return <div data-provisional={ready?'ready':'loading'} style={{position:'absolute',
    pointerEvents:'none',left:120,top:1505,transform:'translateY(-50%)',width:800,
    fontFamily:'MG Inter, sans-serif',fontWeight:700,fontSize:48,lineHeight:'52px',
    textAlign:'center',whiteSpace:'pre',color:'#F8F4EA',textShadow:'none',
    opacity:cue.opacity}}>{cue.text}</div>;
};
