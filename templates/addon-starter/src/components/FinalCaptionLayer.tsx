import React,{forwardRef,useEffect,useImperativeHandle,useRef,useState} from 'react';
import {Interactive,Sequence,useCurrentFrame,useVideoConfig,delayRender,continueRender,cancelRender,type InteractiveBaseProps,type InteractivitySchema,type SequenceControls} from 'remotion';
import narration from '../config/narration.json';
import {captionAtFrame} from '../config/caption-policy.mjs';
// Remotion Caption[] structural format. Only the optional ASR CLI needs its package.
type Caption={text:string;startMs:number;endMs:number;timestampMs:number|null;confidence:number|null};
type Props=InteractiveBaseProps&{captions:Caption[];offset:number;fontSize:number;stroke:number;color:string;strokeColor:string;x:number;y:number};
const schema={...Interactive.baseSchema,...Interactive.captionsSchema,fontSize:{type:'number',default:46,min:40,max:60,step:1,hiddenFromList:false},stroke:{type:'number',default:2,min:0,max:4,step:.1,hiddenFromList:false},color:{type:'color',default:'#EFFC00'},strokeColor:{type:'color',default:'#202020'},x:{type:'number',default:520,min:120,max:920,step:1,hiddenFromList:false},y:{type:'number',default:1505,min:1470,max:1540,step:1,hiddenFromList:false}} as const satisfies InteractivitySchema;
const Inner=forwardRef<HTMLDivElement,Props&{controls?:SequenceControls}>(({captions,offset,fontSize,stroke,color,strokeColor,x,y,controls,name,...sequenceProps},ref)=>{
 const frame=useCurrentFrame()+offset,{fps}=useVideoConfig();const outlineRef=useRef<HTMLDivElement>(null);useImperativeHandle(ref,()=>outlineRef.current as HTMLDivElement,[]);
 const active=captionAtFrame(captions,frame,fps,narration);
 return <Sequence layout="none" {...sequenceProps} name={name??'Final Caption'} controls={controls} outlineRef={outlineRef}><div ref={outlineRef} data-qa-caption={active?'active':undefined} data-caption-start={active?.startMs} data-caption-end={active?.endMs} style={{position:'absolute',left:x,top:y,transform:'translate(-50%, -50%)',whiteSpace:'nowrap',fontFamily:'MG Open Sans',fontWeight:700,fontSize,lineHeight:1.15,color,WebkitTextStroke:`${stroke*2}px ${strokeColor}`,paintOrder:'stroke fill',letterSpacing:0,textAlign:'center',pointerEvents:'none',backgroundColor:'transparent',boxShadow:'none',textShadow:'none'}}>{active?.text.trim().toLocaleUpperCase('id')??''}</div></Sequence>;
});
export const FinalCaptionLayer=Interactive.withSchema({Component:Inner,componentName:'<FinalCaptionLayer>',componentIdentity:null,schema,supportsEffects:false});
const pending=new Map<string,Promise<void>>();
export const CaptionFont:React.FC<{src:string}>=({src})=>{const [handle]=useState(()=>delayRender('Load final caption Open Sans'));useEffect(()=>{let p=pending.get(src);if(!p){p=new FontFace('MG Open Sans',`url('${src}')`,{weight:'300 800',style:'normal'}).load().then(f=>{document.fonts.add(f);});pending.set(src,p);}p.then(()=>continueRender(handle)).catch(e=>cancelRender(e));},[src,handle]);return null;};
