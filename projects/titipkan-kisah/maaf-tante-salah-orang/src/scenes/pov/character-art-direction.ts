import {worldLight,localLightDirection,chromaticMaterialTones,type WorldLight,type Material} from './shading.mjs';
export type CharacterMode='bust'|'standing'|'seated';
export type ActorShape={shoulderWidth:number;shoulderSlope:number;torsoWidth:number;torsoHeight:number;neckWidth:number;neckLength:number;hipWidth:number;armThickness:number;handSize:number;faceWidth:number;faceLength:number;eyeSpacing:number};
export type Posture={bodyLean?:number;spineCurve?:number;shoulderRotation?:number;weightShift?:number;breath?:number;mode?:CharacterMode};
export const actorShapes={
 mama:{shoulderWidth:226,shoulderSlope:28,torsoWidth:198,torsoHeight:152,neckWidth:58,neckLength:24,hipWidth:212,armThickness:22,handSize:.32,faceWidth:1.03,faceLength:1.02,eyeSpacing:33},
 young:{shoulderWidth:194,shoulderSlope:20,torsoWidth:158,torsoHeight:162,neckWidth:49,neckLength:26,hipWidth:176,armThickness:18,handSize:.29,faceWidth:.94,faceLength:1.04,eyeSpacing:31},
 aunt:{shoulderWidth:242,shoulderSlope:34,torsoWidth:216,torsoHeight:148,neckWidth:63,neckLength:22,hipWidth:222,armThickness:24,handSize:.31,faceWidth:1.09,faceLength:.98,eyeSpacing:35},
 father:{shoulderWidth:250,shoulderSlope:17,torsoWidth:210,torsoHeight:162,neckWidth:68,neckLength:23,hipWidth:198,armThickness:26,handSize:.36,faceWidth:1.10,faceLength:1.08,eyeSpacing:35},
 brother:{shoulderWidth:244,shoulderSlope:20,torsoWidth:184,torsoHeight:167,neckWidth:61,neckLength:25,hipWidth:184,armThickness:23,handSize:.34,faceWidth:1.02,faceLength:1.07,eyeSpacing:34},
 sister:{shoulderWidth:210,shoulderSlope:22,torsoWidth:171,torsoHeight:167,neckWidth:52,neckLength:27,hipWidth:186,armThickness:19,handSize:.30,faceWidth:.97,faceLength:1.06,eyeSpacing:32}
} satisfies Record<string,ActorShape>;
export type ActorIdentity=keyof typeof actorShapes;
export function bound(n:number|undefined,base:number,lo:number,hi:number){const v=n??base;if(!Number.isFinite(v))throw Error('Directed character: non-finite pose/shape parameter');return Math.min(hi,Math.max(lo,v))}
export function characterShape(person:ActorIdentity,override:Partial<ActorShape>={}):ActorShape{
 const s=actorShapes[person];if(!s)throw Error('Unknown actor identity');
 return {shoulderWidth:bound(override.shoulderWidth,s.shoulderWidth,172,262),shoulderSlope:bound(override.shoulderSlope,s.shoulderSlope,12,40),torsoWidth:bound(override.torsoWidth,s.torsoWidth,142,230),torsoHeight:bound(override.torsoHeight,s.torsoHeight,125,176),neckWidth:bound(override.neckWidth,s.neckWidth,44,70),neckLength:bound(override.neckLength,s.neckLength,19,34),hipWidth:bound(override.hipWidth,s.hipWidth,150,230),armThickness:bound(override.armThickness,s.armThickness,16,28),handSize:bound(override.handSize,s.handSize,.26,.38),faceWidth:bound(override.faceWidth,s.faceWidth,.90,1.12),faceLength:bound(override.faceLength,s.faceLength,.94,1.10),eyeSpacing:bound(override.eyeSpacing,s.eyeSpacing,29,36)};
}
export function characterBody(s:ActorShape,p:Posture={}){
 const mode=p.mode??'bust';if(!['bust','standing','seated'].includes(mode))throw Error('Unknown body mode');
 const lean=bound(p.bodyLean,0,-18,18),curve=bound(p.spineCurve,0,-12,12),rot=bound(p.shoulderRotation,0,-10,10),weight=bound(p.weightShift,0,-12,12),breath=bound(p.breath,0,-3,3);
 const cx=180+lean,hipX=180+weight,by=237+s.neckLength+breath,bottom=by+s.torsoHeight-(mode==='seated'?9:0),neckBase=s.neckWidth*.69;
 const sl={x:cx-s.shoulderWidth/2,y:by+s.shoulderSlope-rot},sr={x:cx+s.shoulderWidth/2,y:by+s.shoulderSlope+rot},hipL={x:hipX-s.hipWidth*.34,y:bottom-12},hipR={x:hipX+s.hipWidth*.34,y:bottom-12};
 const waist=180+curve+(lean+weight)*.5,half=s.torsoWidth/2,lh=hipX-s.hipWidth/2,rh=hipX+s.hipWidth/2,nl=cx-neckBase,nr=cx+neckBase;
 const torso='M'+nl+' '+(by-2)+' C'+(nl-21)+' '+by+' '+(sl.x+27)+' '+(sl.y-18)+' '+(sl.x+8)+' '+(sl.y-7)+' Q'+sl.x+' '+(sl.y-3)+' '+sl.x+' '+(sl.y+8)+' Q'+(sl.x-4)+' '+(sl.y+17)+' '+(waist-half-3)+' '+(bottom-77)+' C'+(waist-half-4)+' '+(bottom-42)+' '+(lh-3)+' '+(bottom-20)+' '+lh+' '+(bottom-4)+' Q'+hipX+' '+(bottom+5)+' '+rh+' '+(bottom-4)+' C'+(rh+3)+' '+(bottom-20)+' '+(waist+half+4)+' '+(bottom-42)+' '+(waist+half+3)+' '+(bottom-77)+' Q'+(sr.x+4)+' '+(sr.y+17)+' '+sr.x+' '+(sr.y+8)+' Q'+sr.x+' '+(sr.y-3)+' '+(sr.x-8)+' '+(sr.y-7)+' C'+(sr.x-27)+' '+(sr.y-18)+' '+(nr+21)+' '+by+' '+nr+' '+(by-2)+' Q'+cx+' '+(by+26)+' '+nl+' '+(by-2)+'Z';
 const neckline='M'+nl+' '+(by-2)+' Q'+cx+' '+(by+26)+' '+nr+' '+(by-2);
 const seatY=bottom+14,floorY=mode==='seated'?bottom+166:bottom+252;
 const legs=[hipL,hipR].map((root,i)=>{const side=i===0?-1:1;const knee={x:root.x+side*(mode==='seated'?30:8),y:mode==='seated'?seatY+18:bottom+111};const ankle={x:knee.x+side*(mode==='seated'?7:3),y:floorY-10};return{root,joint:knee,end:ankle,foot:{x:ankle.x+side*9,y:floorY},side}});
 const arms=[sl,sr].map((outer,i)=>{const side=i===0?-1:1,root={x:outer.x-side*s.armThickness*.58,y:outer.y+9};const elbow={x:outer.x+side*8,y:root.y+63};const wrist=mode==='seated'?{x:hipX+side*s.hipWidth*.32,y:seatY-10}:{x:elbow.x-side*7,y:bottom-3};return{root,joint:elbow,end:wrist,side,angle:Math.atan2(wrist.y-elbow.y,wrist.x-elbow.x)*180/Math.PI+90}});
 return {mode,cx,hipX,by,neckBase,bottom,torso,neckline,sl,sr,hipL,hipR,seatY,floorY,legs,arms};
}
export const emotionKeys={
 neutral:{brow:0,eye:5.7,smile:0,tilt:0,lean:0,shoulder:0,tension:0,gazeY:0},
 smile:{brow:-1,eye:4.6,smile:9,tilt:1,lean:5,shoulder:0,tension:0,gazeY:0},
 sad:{brow:4,eye:4.8,smile:-4,tilt:2,lean:-4,shoulder:3,tension:.3,gazeY:.55},
 worry:{brow:5,eye:7.5,smile:-2,tilt:-2,lean:6,shoulder:-3,tension:.35,gazeY:-.2},
 forced:{brow:2,eye:5.7,smile:5,tilt:-1,lean:0,shoulder:2,tension:.4,gazeY:.05},
 disappointed:{brow:3,eye:4.4,smile:-5,tilt:1,lean:-5,shoulder:4,tension:.5,gazeY:.35},
 hesitant:{brow:3,eye:5.5,smile:-1,tilt:-2,lean:-3,shoulder:-2,tension:.25,gazeY:.3},
 restrainedAnger:{brow:5,eye:4.1,smile:-4,tilt:0,lean:3,shoulder:-2,tension:.8,gazeY:0}
};
export type Emotion=keyof typeof emotionKeys;
export type Acting={intensity?:number;asymmetry?:number;upperLid?:number;lowerLid?:number;browLeft?:number;browRight?:number;lipLeft?:number;lipRight?:number;tension?:number;gazeY?:number;bodyFollow?:number};
export function characterActing(mood:Emotion,opts:Acting={}){
 const e=emotionKeys[mood];if(!e)throw Error('Unknown emotion');
 const i=bound(opts.intensity,1,0,1),a=bound(opts.asymmetry,0,-1,1),follow=bound(opts.bodyFollow,0,0,1);
 return {brow:e.brow*i,eye:5.7+(e.eye-5.7)*i,smile:e.smile*i,tension:bound(opts.tension,e.tension*i,0,1),gazeY:bound(opts.gazeY,e.gazeY*i,-1,1),upper:bound(opts.upperLid,0,-2,2),lower:bound(opts.lowerLid,0,-2,2),browL:bound(opts.browLeft,a*1.7,-4,4),browR:bound(opts.browRight,-a*1.7,-4,4),lipL:bound(opts.lipLeft,a*1.7,-4,4),lipR:bound(opts.lipRight,-a*1.7,-4,4),lean:e.lean*i*follow||0,rotation:e.shoulder*i*follow||0,tilt:e.tilt*i*follow||0};
}
/** Shared room light direction points away from key; reverse in local actor pose. */
export function characterLight(base:string,material:Material,light:Partial<WorldLight>|undefined,depth:number,rotation=0,saturation=1){
 const w=worldLight(light),local=localLightDirection(w.direction,rotation),tones=chromaticMaterialTones(base,material,{...w,strength:w.strength*depth},{saturation});
 return {...tones,cx:.5-local.x*.27,cy:.5-local.y*.27,x1:.5-local.x*.45,y1:.5-local.y*.45,x2:.5+local.x*.45,y2:.5+local.y*.45,world:w};
}
