import React,{forwardRef,useImperativeHandle,useRef} from 'react';
import {Interactive,Sequence,useCurrentFrame,useVideoConfig,type InteractiveBaseProps,type InteractivitySchema,type SequenceControls} from 'remotion';
import narration from '../config/narration.json';
import {captionAtFrame} from '../config/caption-policy.mjs';
type Caption={text:string;startMs:number;endMs:number;timestampMs:number|null;confidence:number|null};
type Accent={start:number;length:number}|null;
type Props=InteractiveBaseProps&{captions:Caption[];accents:Accent[];offset:number;fontSize:number;stroke:number;color:string;strokeColor:string;x:number;y:number};
const schema={...Interactive.baseSchema,...Interactive.captionsSchema,fontSize:{type:'number',default:40,min:40,max:60,step:1,hiddenFromList:false},stroke:{type:'number',default:0,min:0,max:4,step:.1,hiddenFromList:false},color:{type:'color',default:'#F8F4EA'},strokeColor:{type:'color',default:'#202020'},x:{type:'number',default:520,min:120,max:920,step:1,hiddenFromList:false},y:{type:'number',default:1505,min:1470,max:1540,step:1,hiddenFromList:false}} as const satisfies InteractivitySchema;
// Native DRAFT preset: same track, global frame and policy as word caption. No font fallback claim.
const Inner=forwardRef<HTMLDivElement,Props&{controls?:SequenceControls}>(({captions,accents,offset,fontSize,stroke,color,strokeColor,x,y,controls,name,...sequenceProps},ref)=>{
 const frame=useCurrentFrame()+offset,{fps}=useVideoConfig();const outlineRef=useRef<HTMLDivElement>(null);useImperativeHandle(ref,()=>outlineRef.current as HTMLDivElement,[]);
 const active=captionAtFrame(captions,frame,fps,narration);const accent=active?accents[captions.indexOf(active)]:null;
 const text=active?.text??'';const valid=accent&&accent.start>=0&&accent.length>0&&accent.start+accent.length<=text.length;
 const opacity=active?Math.min(1,.5+.5*(frame-Math.round(active.startMs*fps/1000))/3,.5+.5*(Math.round(active.endMs*fps/1000)-1-frame)/3):1;
 return <Sequence layout="none" {...sequenceProps} name={name??'Final Caption'} controls={controls} outlineRef={outlineRef}><div ref={outlineRef} data-qa-caption={active?'active':undefined} data-caption-start={active?.startMs} data-caption-end={active?.endMs} style={{position:'absolute',left:x,top:y,transform:'translate(-50%, -50%)',width:800,whiteSpace:'normal',fontFamily:'MG Inter',fontWeight:600,fontSize,lineHeight:1.15,color,WebkitTextStroke:`${stroke*2}px ${strokeColor}`,textAlign:'center',pointerEvents:'none',backgroundColor:'transparent',textShadow:'0 2px 5px rgba(32,32,32,0.68)',opacity}}>{valid&&accent?<>{text.slice(0,accent.start)}<span style={{color:'#F2D4A0'}}>{text.slice(accent.start,accent.start+accent.length)}</span>{text.slice(accent.start+accent.length)}</>:text}</div></Sequence>;
});
export const FinalCaptionLayer=Interactive.withSchema({Component:Inner,componentName:'<FinalCaptionLayer>',componentIdentity:null,schema,supportsEffects:false});
