import React from 'react';
import {mixColor} from './shading.mjs';
/** V03 reviewed design port: native React SVG, source/props editable; not a native layer certification. */
export type FemaleCharacterProps={id:string;person?:keyof typeof femalePresets;hair?:keyof typeof femaleHairStyles;mood?:keyof typeof femaleExpressions;skin?:string;hairColor?:string;shirt?:string;tilt?:number;turn?:number;nod?:number;gaze?:number;depth?:number;blink?:number;breath?:number;sway?:number;anchors?:boolean};
export const femalePresets={mama:{name:'Mama',skin:'#ca987d',hair:'#4b3d35',shirt:'#978773',age:1,face:1.03},young:{name:'Tokoh utama',skin:'#d5a68b',hair:'#383332',shirt:'#778e85',age:0,face:.94},aunt:{name:'Tante',skin:'#b9876d',hair:'#463832',shirt:'#879270',age:.55,face:1.09}};
export const femaleHairStyles={bob:'Bob pendek',shoulder:'Sebahu',long:'Panjang',pony:'Ponytail',bun:'Sanggul',side:'Belah samping'};
export const femaleExpressions={neutral:'Netral',smile:'Senyum tulus',sad:'Sedih tertahan',worry:'Khawatir',forced:'Senyum terpaksa',disappointed:'Kecewa'};
const clamp=(v:number,a:number,b:number)=>Math.max(a,Math.min(b,v));
const bounded=(value:number|undefined, fallback:number, min:number,max:number)=>{
 const v=value??fallback;
 if(!Number.isFinite(v))throw new Error('OrganicFemaleCharacter: non-finite pose parameter');
 return clamp(v,min,max);
};
/** Authored 2D transform; upper neck follows head, base follows torso. */
export function femaleNeckPose(o:Pick<FemaleCharacterProps,'tilt'|'turn'|'nod'|'breath'>){
 const tilt=bounded(o.tilt,0,-15,15),turn=bounded(o.turn,0,-22.5,22.5)/22.5,nod=bounded(o.nod,0,-10,10),breath=bounded(o.breath,0,-3,3);
 const px=180,py=227,shift=turn*7,lift=nod*.45,rad=tilt*Math.PI/180;
 const X=(x:number,y:number)=>px+(x-px)*Math.cos(rad)-(y-py)*Math.sin(rad)+shift;
 const Y=(x:number,y:number)=>py+(x-px)*Math.sin(rad)+(y-py)*Math.cos(rad)+lift;
 const l:[number,number]=[X(151,209),Y(151,209)],r:[number,number]=[X(209,209),Y(209,209)];
 const by=270+breath,baseL=140,baseR=220;
 const neck=`M${l.join(' ')} C${l[0]-1} ${l[1]+24} 153 ${by-18} ${baseL} ${by} Q180 ${by+28} ${baseR} ${by} C207 ${by-18} ${r[0]+1} ${r[1]+24} ${r.join(' ')} Z`;
 return {tilt,turn,nod,X,Y,l,r,by,baseL,baseR,neck,transform:`translate(${shift} ${lift}) rotate(${tilt} ${px} ${py})`};
}
export function OrganicFemaleCharacter(o: FemaleCharacterProps){
 const p=femalePresets[o.person??'mama']||femalePresets.mama, hair=o.hair||'shoulder', mood=o.mood||'neutral', skin=o.skin||p.skin, hc=o.hairColor||p.hair, shirt=o.shirt||p.shirt;
 if(!/^[A-Za-z][A-Za-z0-9_-]*$/.test(o.id))throw new Error('OrganicFemaleCharacter: unique SVG-safe id required');
 const id=o.id+'-',{turn,nod,X,Y,l,r,by,baseL,baseR,neck,transform}=femaleNeckPose(o);
 const gaze=bounded(o.gaze,0,-1,1),depth=bounded(o.depth,1,0,1),blink=bounded(o.blink,0,0,1),sway=bounded(o.sway,0,-6,6),w=p.face;
 const L=180-70*w,R=180+70*w, chin=180+turn*14, nose=180+turn*27;
 const face=`M${L} 118 C${L-5} 76 ${146+turn*8} 55 ${180+turn*6} 55 C${222+turn*5} 55 ${R+6} 83 ${R} 126 C${R-1} 163 ${R-4} 192 ${225+turn*10} 211 Q${chin+19} 237 ${chin} 238 Q${chin-25} 237 ${135+turn*9} 210 C${L+5} 190 ${L-1} 156 ${L} 118Z`;
 const cap=hair==='side'?`M${L-12} 156 C${L-26} 126 ${L-26} 77 131 50 C164 30 208 34 236 50 C${R+22} 72 ${R+26} 121 ${R+10} 158 Q${R+4} 153 ${R-3} 144 Q${R-7} 122 ${R-12} 117 C207 123 177 109 151 89 Q132 120 ${L+7} 125 L${L+3} 151Z`:`M${L-12} 156 C${L-26} 126 ${L-26} 77 131 50 C164 30 208 34 236 50 C${R+22} 72 ${R+26} 121 ${R+10} 158 Q${R+4} 153 ${R-3} 144 Q${R-7} 122 ${R-14} 111 C219 112 191 103 ${172+turn*8} 83 C154 111 137 120 ${L+7} 121 Q${L+4} 138 ${L+3} 151 Z`;
 let back=''; const s=sway;
 if(hair==='bob') back=`M${L-15} 131 C${L-31} 80 128 36 180 35 C236 35 ${R+31} 74 ${R+17} 135 Q${R+18} 207 ${R-1+s} 246 Q214 263 180 252 Q130 260 ${L-3+s} 243 Q${L-22} 200 ${L-15} 131Z`;
 else if(hair==='long') back=`M${L-16} 130 C${L-29} 75 128 35 180 35 C237 35 ${R+29} 80 ${R+17} 131 C${R+10} 228 ${R+35+s} 310 ${R+26+s} 366 Q${R-10+s} 384 215 359 Q180 374 137 359 Q${L-14+s} 378 ${L-30+s} 353 C${L-13} 282 ${L-25} 199 ${L-16} 130Z`;
 else if(hair==='pony'||hair==='bun') back=`${hair==='pony'?`M226 105 C275 82 302 107 300 170 Q297 231 ${282+s} 284 Q261 299 251 279 Q279 206 257 161Z`:'M215 58 C217 23 256 16 274 45 Q287 71 256 87Z'} M${L-15} 130 C${L-29} 76 129 35 180 35 C237 35 ${R+29} 80 ${R+17} 130 Q${R+14} 209 223 241 Q180 258 137 241 Q${L-19} 196 ${L-15} 130Z`;
 else back=`M${L-15} 130 C${L-30} 80 129 35 180 35 C238 35 ${R+30} 79 ${R+17} 131 C${R+12} 195 ${R+20+s} 235 ${R+11+s} 270 Q${R-12+s} 287 215 266 Q180 278 145 267 Q${L-12+s} 285 ${L-23+s} 268 C${L-13} 218 ${L-22} 187 ${L-15} 130Z`;
 const brow=mood==='worry'?5:mood==='sad'?4:mood==='forced'?2:mood==='disappointed'?3:0, smile=mood==='smile'?8:mood==='forced'?4:mood==='sad'?-3:mood==='disappointed'?-4:mood==='worry'?-2:0;
 const eyeY=153+nod*.7, eyeW1=15*(1-turn*.23),eyeW2=15*(1+turn*.23),eyes=[{x:146+turn*18,w:eyeW1,side:-1},{x:213+turn*18,w:eyeW2,side:1}];
 const eye=({x,w,side}:{x:number;w:number;side:number})=>{let h=Math.max(.5,(mood==='smile'?4.4:mood==='worry'?7:5.7)*(1-blink)), by=eyeY-22, inner=side===-1?1:-1;return (<> <path d={`M${x-w} ${by+2+brow*inner*.3} Q${x} ${by-3-brow} ${x+w} ${by+1-brow*inner}`} stroke={mixColor(hc,'#a87f65',.18)} strokeWidth="2.3" strokeLinecap="round" fill="none"/>
<path d={`M${x-w} ${eyeY} Q${x} ${eyeY-h*1.8} ${x+w} ${eyeY} Q${x} ${eyeY+h*1.2} ${x-w} ${eyeY}Z`} fill="#f5e7d9"/>
<ellipse cx={x+gaze*4+turn*3} cy={eyeY-.4} rx={Math.min(4.9,w*.36)} ry={Math.min(5.5,h)} fill="#4a3e37"/>
<circle cx={x+gaze*4+turn*3-1.4} cy={eyeY-1.8} r={blink>.7?0:1.05} fill="#f7eee1"/>
<path d={`M${x-w} ${eyeY} Q${x} ${eyeY-h*1.8} ${x+w} ${eyeY}`} stroke="#514138" strokeWidth="1.65" fill="none" strokeLinecap="round"/> </>)};
 const ear=(x:number,side:number)=>(<> <path d={`M${x} 147 C${x+side*17} 138 ${x+side*20} 152 ${x+side*14} 167 Q${x+side*8} 183 ${x} 174Z`} fill={`url(#${id}skin)`}/>
<path d={`M${x+side*4} 154 Q${x+side*13} 149 ${x+side*9} 166`} stroke={mixColor(skin,'#694d42',.34)} strokeWidth="2" opacity=".55" fill="none" strokeLinecap="round"/> </>);
 const neckline=`M${baseL-6} ${by-2} Q180 ${by+31} ${baseR+6} ${by-2}`;
 const torso=`M134 ${by-2} C112 ${by+4} 75 ${by+8} 49 ${by+31} Q25 ${by+55} 19 418 L341 418 Q335 ${by+55} 311 ${by+31} C285 ${by+8} 248 ${by+4} 226 ${by-2} Q180 ${by+31} 134 ${by-2}Z`;
 const baseShoulder=`M134 ${by-2} C112 ${by+4} 75 ${by+8} 49 ${by+31} Q25 ${by+55} 19 418 H341 Q335 ${by+55} 311 ${by+31} C285 ${by+8} 248 ${by+4} 226 ${by-2}Z`;
 const bright=(c:string,t:number)=>mixColor(c,'#f4d6b9',t*depth), dark=(c:string,t:number)=>mixColor(c,'#352d2a',t*depth);
 const defs=(<> <defs>
<radialGradient id={`${id}skin`} cx=".29" cy=".26" r=".85">
<stop stopColor={bright(skin,.27)}/>
<stop offset=".64" stopColor={skin}/>
<stop offset="1" stopColor={dark(skin,.19)}/>
</radialGradient>
<linearGradient id={`${id}neck`} x1="0" y1="0" x2=".85" y2="1">
<stop stopColor={dark(skin,.23)}/>
<stop offset=".44" stopColor={skin}/>
<stop offset="1" stopColor={bright(skin,.12)}/>
</linearGradient>
<radialGradient id={`${id}hair`} cx=".28" cy=".2" r=".84">
<stop stopColor={bright(hc,.28)}/>
<stop offset=".42" stopColor={bright(hc,.11)}/>
<stop offset=".76" stopColor={hc}/>
<stop offset="1" stopColor={dark(hc,.28)}/>
</radialGradient>
<linearGradient id={`${id}back`} x1="0" y1="0" x2="1" y2=".8">
<stop stopColor={bright(hc,.09)}/>
<stop offset=".65" stopColor={dark(hc,.22)}/>
<stop offset="1" stopColor={hc}/>
</linearGradient>
<radialGradient id={`${id}glow`}>
<stop stopColor={bright(hc,.56)} stopOpacity={.23*depth}/>
<stop offset="1" stopColor={bright(hc,.56)} stopOpacity="0"/>
</radialGradient>
<radialGradient id={`${id}nose`}>
<stop stopColor={dark(skin,.38)} stopOpacity={.25*depth}/>
<stop offset="1" stopColor={skin} stopOpacity="0"/>
</radialGradient>
<linearGradient id={`${id}cloth`} x1=".15" y1="0" x2=".9" y2="1">
<stop stopColor={bright(shirt,.17)}/>
<stop offset=".55" stopColor={shirt}/>
<stop offset="1" stopColor={dark(shirt,.22)}/>
</linearGradient>
<clipPath id={`${id}faceClip`}>
<path d={face}/>
</clipPath>
<clipPath id={`${id}hairClip`}>
<path d={cap}/>
</clipPath>
<clipPath id={`${id}neckClip`}>
<path d={neck}/>
</clipPath>
</defs> </>);

 
 return (<> <g data-character="organic-female-v03">{defs}<path d={baseShoulder} fill={`url(#${id}cloth)`}/>
<g transform={transform}>
<path d={back} fill={`url(#${id}back)`}/>
</g>
<path data-part="connected-neck" d={neck} fill={`url(#${id}neck)`}/>
<g clipPath={`url(#${id}neckClip)`}>
<ellipse cx={X(180,230)} cy={Y(180,230)} rx="40" ry="19" fill={dark(skin,.35)} opacity={.16*depth}/>
</g>
<g transform={transform}>{ear(L+1,-1)}{ear(R-1,1)}<path d={face} fill={`url(#${id}skin)`}/>
<g clipPath={`url(#${id}faceClip)`}>
<path d={cap} transform="translate(0 4)" fill={dark(skin,.4)} opacity={.10*depth}/>
<path d={cap} transform="translate(0 2)" fill={dark(skin,.4)} opacity={.10*depth}/>
<ellipse cx={nose+4} cy="178" rx="11" ry="15" fill={`url(#${id}nose)`}/>{p.age?(<> <path d={`M${130+turn*12} 179 Q${144+turn*12} 186 ${157+turn*12} 183 M${205+turn*12} 183 Q${220+turn*12} 186 ${230+turn*12} 179`} stroke={dark(skin,.3)} strokeOpacity={.2*p.age} strokeWidth="1.4" fill="none" strokeLinecap="round"/> </>):''}</g>
<path d={cap} fill={`url(#${id}hair)`}/>
<g clipPath={`url(#${id}hairClip)`}>
<ellipse cx="145" cy="72" rx="43" ry="21" transform="rotate(-32 145 72)" fill={`url(#${id}glow)`}/>
<ellipse cx="211" cy="71" rx="36" ry="20" transform="rotate(22 211 71)" fill={`url(#${id}glow)`}/>
</g>{eyes.map((e)=>
<g key={e.side}>{eye(e)}</g>)}<path d={`M${nose-5} 173 Q${nose-10} 181 ${nose+2} 184`} stroke={dark(skin,.35)} strokeOpacity={.10*depth} strokeWidth="2.2" strokeLinecap="round" fill="none"/>
<path d={`M${chin-15} 207 Q${chin} ${207+smile} ${chin+15} 207`} stroke="#92675a" strokeWidth="2.5" strokeLinecap="round" fill="none"/>
</g>
<path data-part="torso" d={torso} fill={`url(#${id}cloth)`}/>
<path d={neckline} stroke={bright(shirt,.32)} strokeWidth="5.5" fill="none" strokeLinecap="round"/>
<path d={`M65 ${by+42} Q76 ${by+77} 81 418 M294 ${by+42} Q284 ${by+77} 279 418`} stroke={dark(shirt,.18)} opacity={.28*depth} strokeWidth="2.2" fill="none"/>{hair==='long'?(<> <g transform={transform}>
<path d={`M${L-5} 137 Q${L-9} 214 ${L-13+s*.6} 271 Q${L-18+s} 310 ${L-6+s} 337 Q${L+15+s} 308 ${L+13} 264 Q${L+4} 208 ${L+4} 155Z`} fill={`url(#${id}hair)`}/>
<path d={`M${R-1} 139 Q${R+7} 222 ${R+12+s*.6} 275 Q${R+17+s} 318 ${R+4+s} 344 Q${R-15+s} 311 ${R-10} 266 Q${R-4} 207 ${R-8} 157Z`} fill={`url(#${id}hair)`}/>
</g> </>):''}{o.anchors?(<> <g fill="none" stroke="#f5e8d3" strokeWidth="1.4" strokeDasharray="4 3">
<path d={`M${l.join(' ')} L${r.join(' ')} M${baseL} ${by}H${baseR}`}/>
</g>
<g fill="#d19c54" stroke="#fff3df" strokeWidth="1.6">
<circle cx={(l[0]+r[0])/2} cy={(l[1]+r[1])/2} r="5"/>
<circle cx="180" cy={by} r="5" fill="#6499ae"/>
</g> </>):''}</g> </>);
}
