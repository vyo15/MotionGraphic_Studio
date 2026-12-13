import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Art,Letter} from './Art';
export const smooth=(f:number,a:number,b:number)=>{const u=Math.max(0,Math.min(1,(f-a)/(b-a)));return u*u*u*(u*(u*6-15)+10);};
export const mix=(a:number,b:number,t:number)=>a+(b-a)*t;
export type View={x:number;y:number;s:number};
export const home:View={x:0,y:0,s:1};
export const budgetView:View={x:105,y:-600,s:1.12};
export const blend=(a:View,b:View,t:number):View=>({x:mix(a.x,b.x,t),y:mix(a.y,b.y,t),s:mix(a.s,b.s,t)});
// One continuous planar camera per shot. All furniture and props share this transform.
// No tracking, frame rounding, random offsets, or image/video backgrounds.
export const Camera:React.FC<{view:View;children:React.ReactNode}>=({view,children})=><AbsoluteFill style={{overflow:'hidden',background:'#b8ad95'}}><div style={{position:'absolute',width:1080,height:1920,transformOrigin:'0 0',transform:`translate(${view.x}px,${view.y}px) scale(${view.s})`}}>{children}</div></AbsoluteFill>;
export const DeskBackdrop=()=>{const id=React.useId().replace(/[^\w-]/g,'');return <Art w={1080} h={1920}>
<defs>
  <linearGradient id={`${id}-wall`} x1="0" y1="0" x2=".8" y2="1"><stop stopColor="#d7ceb8"/><stop offset="1" stopColor="#b2a58d"/></linearGradient>
  <linearGradient id={`${id}-wood`} x1="0" y1="0" x2=".22" y2="1"><stop stopColor="#cda97c"/><stop offset="1" stopColor="#b48d65"/></linearGradient>
  <linearGradient id={`${id}-rack`} x1="0" y1="0" x2=".2" y2="1"><stop stopColor="#b9946e"/><stop offset="1" stopColor="#987755"/></linearGradient>
</defs>
<rect x="-600" y="-900" width="2400" height="3500" fill={`url(#${id}-wall) #c9bea6`}/><path d="M1280 -900H1800V1100L1280 826Z" fill="#a69a86" opacity=".95"/>
<rect x="85" y="-30" width="650" height="440" rx="4" fill="#86978e"/><rect x="96" y="-18" width="628" height="416" fill="#afc3ba"/>
{[0,1,2,3].map((i)=><g key={i}><rect x={110+i*155} y={70+(i%2)*55} width="110" height={300-(i%2)*55} fill="#899e94"/>{Array.from({length:18},(_,k)=><rect key={k} x={123+i*155+(k%3)*30} y={87+(i%2)*55+Math.floor(k/3)*41} width="15" height="19" rx="3" fill="#e5e4bc"/>)}</g>)}<path d="M409 -30V410M85 17H735" stroke="#7b897f" strokeWidth="13"/><path d="M-40 -50H91L131 455H-65Z M720 -50H910L915 455H713Z" fill="#e3d6b7"/>
<g transform="translate(822 298)"><ellipse cx="89" cy="117" rx="90" ry="15" fill="#5d4a39" opacity=".12"/><rect x="11" y="10" width="158" height="14" rx="7" fill="#9b886f"/><path d="M22 24H160V185Q160 198 148 198H34Q22 198 22 185Z" fill="#f6efde"/><path d="M22 24H160V64H22Z" fill="#7ea1a8"/><path d="M46 14V35M135 14V35" stroke="#6a5a49" strokeWidth="8" strokeLinecap="round"/>{Array.from({length:3},(_,row)=><g key={row}>{Array.from({length:4},(_,col)=><rect key={col} x={39+col*27} y={82+row*28} width="18" height="16" rx="3" fill={row===1&&col===2?"#d2b06f":"#d8d2c0"}/>)}</g>)}<path d="M48 150H135" stroke="#c3b9a6" strokeWidth="4" strokeLinecap="round"/><path d="M63 173H120" stroke="#cdc3b3" strokeWidth="4" strokeLinecap="round"/></g>
<g transform="translate(902 116)"><ellipse cx="73" cy="104" rx="82" ry="14" fill="#5e4d3d" opacity=".12"/><rect x="2" y="48" width="145" height="22" rx="11" fill="#9e876d"/><rect x="10" y="52" width="129" height="14" rx="7" fill="#b9a186"/><path d="M71 0Q53 25 59 48Q66 61 70 74Q79 60 84 47Q90 30 71 0Z" fill="#6f9570"/><path d="M71 8Q89 27 93 53Q92 66 88 78Q79 67 73 55Q67 40 71 8Z" fill="#5d825f"/><path d="M63 14Q41 28 33 51Q31 65 36 77Q49 67 57 53Q64 38 63 14Z" fill="#7ea27c"/><path d="M82 16Q106 31 115 56Q117 69 112 81Q98 73 89 58Q82 42 82 16Z" fill="#6d916b"/><path d="M53 54Q41 67 39 86Q48 98 60 101Q67 90 67 75Q66 63 53 54Z" fill="#729b72"/><path d="M91 57Q105 68 109 87Q100 99 88 103Q79 92 79 78Q80 65 91 57Z" fill="#5c855f"/><path d="M49 68Q71 57 95 67L106 111Q72 122 38 111Z" fill="#b8936d"/><path d="M59 70Q72 64 85 69" stroke="#ccb091" strokeWidth="4" strokeLinecap="round" opacity=".5"/></g>
<path d="M780 654H1055L1150 815H735Z" fill="#d7d6c4"/><path d="M765 654H1060L1105 700H741Z" fill="#eee6d0"/>
<path d="M-600 812L1280 808 1800 1040V2600H-600Z" fill={`url(#${id}-wood) #bf9d75`}/>{Array.from({length:15},(_,i)=><path key={i} d={`M-600 ${820+i*115}L1800 ${825+i*122}`} stroke="#98734f" strokeWidth="2" opacity=".22"/>)}<path d="M-600 840L1280 818" stroke="#a8825c" strokeWidth="6" opacity=".3"/>
<g transform="translate(350 846)"><ellipse cy="20" rx="51" ry="15" fill="#8e6f4c" opacity=".17"/><path d="M-48 0V24Q0 52 48 24V0Z" fill="#c39a5f"/><ellipse rx="48" ry="18" fill="#eed8a7"/><ellipse rx="25" ry="9" fill="#b58e5b"/><path d="M10 -13L32 -19 46 -3 25 2Z" fill="#f4e5bd"/></g>
<g transform="translate(290 1168)"><ellipse cx="72" cy="87" rx="78" ry="12" fill="#534232" opacity=".14"/><rect x="0" y="6" width="140" height="76" rx="12" fill="#8ca09b"/><rect x="12" y="16" width="116" height="58" rx="9" fill="#f3ecdb"/></g>
<g transform="translate(810 1180)"><ellipse cx="32" cy="50" rx="35" ry="7" fill="#5a4635" opacity=".12"/><path d="M3 5H56L64 39H11Z" fill="#f7f0df"/><path d="M8 11H51L56 34H13Z" fill="#fbf6ea"/><path d="M15 16H45M15 23H47M15 30H40" stroke="#aeb5a8" strokeWidth="2" strokeLinecap="round"/></g>
<g transform="translate(932 1214)"><ellipse cx="27" cy="38" rx="29" ry="7" fill="#5d4836" opacity=".13"/><path d="M9 4Q20 0 32 4L46 32Q46 40 28 41Q9 40 9 32Z" fill="#efe4c7"/><path d="M12 7Q27 3 37 7" stroke="#d1bf9c" strokeWidth="3" strokeLinecap="round" opacity=".7"/></g>
<g transform="translate(836 744)"><ellipse cx="140" cy="458" rx="146" ry="20" fill="#4f3f31" opacity=".12"/><path d="M10 24H250V448H10Z" fill={`url(#${id}-rack) #a98764`}/><path d="M18 35H242M18 180H242M18 320H242" stroke="#ccb090" strokeWidth="10" opacity=".52"/><path d="M26 24V448M234 24V448" stroke="#88694c" strokeWidth="14" opacity=".52"/>{[{x:30,y:40,w:100,h:66,c:'#d4b081',s:'#bd9868',label:true},{x:138,y:92,w:90,h:58,c:'#d8b98d',s:'#b38f63',label:false},{x:20,y:188,w:88,h:56,c:'#d3af7d',s:'#b4895e',label:true},{x:136,y:260,w:92,h:59,c:'#d7b98a',s:'#b79264',label:true},{x:34,y:350,w:86,h:60,c:'#d6b385',s:'#bb9464',label:false}].map((b,i)=><g key={i} transform={`translate(${b.x} ${b.y})`}><ellipse cx={b.w/2} cy={b.h+9} rx={b.w/2-4} ry="8" fill="#5f4a37" opacity=".13"/><path d={`M8 0H${b.w-12}L${b.w} 18H0Z`} fill={b.c}/><path d={`M0 18H${b.w}V${b.h}H0Z`} fill={b.s}/><path d={`M${Math.round(b.w*.48)} 0H${Math.round(b.w*.63)}L${Math.round(b.w*.58)} ${b.h}H${Math.round(b.w*.43)}Z`} fill="#e8d0a7" opacity=".78"/>{b.label?<g transform={`translate(${Math.round(b.w*.16)} ${Math.round(b.h*.24)}) scale(.42 .42)`}><Label/></g>:null}</g>)}</g>
<path d="M-600 1768L1800 1724V2600H-600Z" fill="#8f806c"/><path d="M-600 1768L1800 1724V1795L-600 1841Z" fill="#936d49"/><path d="M-600 1768L1800 1724V1736L-600 1780Z" fill="#c5a075"/><path d="M-600 1841L1800 1795V1816L-600 1862Z" fill="#685743" opacity=".26"/><path d="M-600 1768L1800 1724" stroke="#e0bd91" strokeWidth="3" opacity=".55"/>
</Art>};
const Person:React.FC<{x:number;y:number;s:number;shirt:string;hair?:'long'|'short';skin?:string}>=({x,y,s,shirt,hair='short',skin='#cba084'})=><g transform={`translate(${x} ${y}) scale(${s})`}>
{hair==='long'&&<path d="M-31 -7Q-34 -47 0 -49Q34 -48 33 -7V51H-32Z" fill="#555048"/>}<path d="M-42 108V48Q-38 22 0 21Q38 22 42 48V108Z" fill={shirt}/><path d="M-10 9H10V31Q0 41 -10 31Z" fill={skin}/><ellipse cy="-10" rx="28" ry="35" fill={skin}/><path d="M-28 -7Q-38 -50 1 -49Q34 -49 29 -12Q12 -15 1 -30Q-10 -17 -28 -7Z" fill="#514b43"/><path d="M-16 -10q5 -5 10 0m12 0q5 -5 10 0M-8 7Q0 14 8 7" fill="none" stroke="#92715c" strokeWidth="2.1" strokeLinecap="round"/>
</g>;
export const FamilyPhoto=()=> <Art w={175} h={240}><ellipse cx="88" cy="232" rx="87" ry="10" fill="#765d44" opacity=".16"/><path d="M8 8L159 1 174 218 19 232Z" fill="#554c40"/><path d="M4 13L157 6 166 218 13 231Z" fill="#806a51"/><path d="M12 20L150 14 157 210 20 222Z" fill="#d8c49c"/><svg x="21" y="26" width="128" height="184" viewBox="0 0 240 345" preserveAspectRatio="none" style={{overflow:'hidden'}}><rect width="240" height="345" fill="#c6c5ac"/><path d="M0 115Q120 60 240 113V345H0Z" fill="#aebcb0"/><Person x={72} y={80} s={1.25} shirt="#b69178" hair="long"/><Person x={169} y={64} s={1.32} shirt="#527b80"/><Person x={45} y={196} s={.95} shirt="#87998b" hair="long"/><Person x={194} y={187} s={1.0} shirt="#c3885d"/><Person x={120} y={239} s={.84} shirt="#d8b46e" hair="long"/><path d="M0 0H55L240 175V222Z" fill="#f5edd6" opacity=".11"/></svg><path d="M13 231L166 218V230L14 240Z" fill="#66513e"/></Art>;
export const Label=()=> <Art w={160} h={118}><defs><linearGradient id="label-paper" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#fff8ec"/><stop offset="1" stopColor="#f1e7d3"/></linearGradient></defs><ellipse cx="81" cy="109" rx="72" ry="9" fill="#6d5a46" opacity=".12"/><rect x="5" y="6" width="150" height="104" rx="10" fill="#e7d7b9" opacity=".45"/><rect x="1" y="1" width="150" height="104" rx="11" fill="url(#label-paper)" stroke="#d9ccb5" strokeWidth="1.8"/><path d="M121 1H139Q151 1 151 13V30Q143 23 136 23Q128 23 121 30Z" fill="#f6efe0" opacity=".9"/><text x="10" y="16" fontSize="10" fill="#8e5d48" fontWeight="700">RESI PENGIRIMAN</text><path d="M10 23H143M10 29H100" stroke="#8d9489" strokeWidth="1.8" strokeLinecap="round"/>{Array.from({length:31},(_,i)=><rect key={i} x={10+i*4.3} y="39" width={i%4===0?3:1.6} height="39" rx=".7" fill="#333d3c"/>)}<path d="M10 86H142M10 93H125M10 100H132" stroke="#9b9d90" strokeWidth="1.8" strokeLinecap="round"/><path d="M6 6Q80 18 149 7" stroke="#fffdf8" strokeWidth="1.6" opacity=".6" fill="none"/></Art>;
export const BoxParcel:React.FC<{mailer?:boolean;label?:boolean}>=({mailer=false,label=true})=><Art w={480} h={300}><path d="M5 253L478 253 479 280 22 290Z" fill="#73573d" opacity=".19"/><path d="M65 8H403L478 196H5Z" fill={mailer?'#bdc9c5':'#d5b27e'}/><path d="M5 196H478V260H5Z" fill={mailer?'#94a6a5':'#bc9667'}/><path d="M5 196H478" stroke="#f0d6aa" strokeWidth="2" opacity=".5"/><path d="M5 258H478" stroke="#856646" strokeWidth="3" opacity=".4"/><path d="M403 8L478 196V260L403 78Z" fill={mailer?'#9caaa8':'#bf9b6e'} opacity=".48"/><path d="M237 8H276L304 196H247Z" fill="#ebd0a2" opacity={mailer?0:.8}/>{label&&<g transform="matrix(1.18 0 .17 .95 72 32)"><svg width="160" height="118"><Label/></svg></g>}</Art>;
export const Thermal:React.FC<{feed:number}>=({feed})=><Art w={320} h={250}><path d="M8 186L288 178 318 225 42 244Z" fill="#6a5740" opacity=".18"/><path d="M26 20L269 20 319 84H5Z" fill="#748582"/><path d="M5 84H319V204H31Z" fill="#41585a"/><path d="M5 84L31 204 5 165Z" fill="#34484b"/><path d="M43 105H299V127H48Z" fill="#233638"/><path d="M247 40H267V45H248Z" fill="#a2bd9f"/><g transform="matrix(.52 0 .16 .72 108 119)"><svg width="160" height={118*feed} style={{overflow:'hidden'}}><svg width="160" height="118"><Label/></svg></svg></g></Art>;
export const FlatLetter=()=> <Art w={380} h={245}><path d="M10 202L310 202 367 240 40 240Z" fill="#695b47" opacity=".14"/><g transform="matrix(.86 0 -.23 .55 111 9)"><svg width="320" height="380" viewBox="0 0 320 380"><Letter/></svg></g></Art>;
export const BudgetNote:React.FC<{strike:number}>=({strike})=><Art w={480} h={310}><path d="M5 280L477 280 477 295 13 306Z" fill="#6d5742" opacity=".19"/><path d="M5 280H477V290H5Z" fill="#c8b79c"/><path d="M57 7H449L477 286H5Z" fill="#f2e8d0"/><path d="M68 10L25 280" stroke="#c4ac91" strokeWidth="2"/>{[0,1,2,3,4].map(i=><path key={i} d={`M${51-i*6} ${88+i*45}H${452+i*3}`} stroke="#bdc4b6" opacity=".6"/>)}<g fontFamily="MG Inter, Arial" fill="#534f43" fontSize="26"><text x="91" y="49" fontSize="28" fontWeight="600">Pengeluaran</text><text x="82" y="103">Kos</text><text x="75" y="148">Makan</text><text x="68" y="193">Kuliah</text><text x="61" y="238">Jajan</text>{strike>.97&&<text x="355" y="238" fill="#a46a50">Tunda</text>}</g><path d={`M58 229L${58+232*strike} ${229-4*strike}`} stroke="#986049" strokeWidth="4" strokeLinecap="round" opacity={strike>0?1:0}/></Art>;

// All arm positions are expressed in the same coordinates as the props. The visible
// sleeve is anchored outside the frame, and is built from the transformed wrist
// instead of scaling or fading a short detached forearm.
export type HandKind='press'|'grip';
export type Bounds={x:number;y:number;w:number;h:number};
// Bounds enclose the actual SVG silhouette and its fixed off-screen anchor.
// This is a conservative geometric box, not a declaration that pixels are visible.
export const handBounds=(x:number,y:number,side:'left'|'right'):Bounds=>{
 const outer=side==='right'?1040:40,midX=side==='right'?Math.max(x+60,880):Math.min(x-60,200);
 const midY=(y+1860)*.54+90;
 const l=Math.min(x-100,outer-112,midX-66),r=Math.max(x+100,outer+112,midX+66),t=Math.min(y-100,midY,2040),b=Math.max(y+100,midY,2040);
 return {x:l,y:t,w:r-l,h:b-t};
};
export const ConnectedHand:React.FC<{x:number;y:number;angle:number;side:'left'|'right';kind?:HandKind;scale?:number;contact?:number}>=({x,y,angle,side,kind='press',scale=1,contact=0})=>{
 const a=angle*Math.PI/180, u=Math.cos(a)*scale,v=Math.sin(a)*scale;
 const at=(lx:number,ly:number)=>[x+lx*u-ly*v,y+lx*v+ly*u];
 const left=at(-34,20),right=at(34,20),outer=side==='right'?1040:40,baseY=1860;
 const midX=side==='right'?Math.max(x+60,880):Math.min(x-60,200),midY=(y+baseY)*.54;
 const bounds=handBounds(x,y,side);
 return <svg viewBox={`${bounds.x} ${bounds.y} ${bounds.w} ${bounds.h}`} width="100%" height="100%" style={{overflow:"visible"}}>
 {contact>0&&<ellipse cx={x+5} cy={y-30} rx={48*scale} ry={17*scale} fill="#594934" opacity={.12*contact}/>}
 <path d={`M${outer-112} ${baseY+180} Q${midX-66} ${midY+90} ${left[0]} ${left[1]} L${right[0]} ${right[1]} Q${midX+66} ${midY+90} ${outer+112} ${baseY+180}Z`} fill="#42677d"/>
 <path d={`M${outer-31} ${baseY+180} Q${midX-14} ${midY+90} ${at(-8,21).join(' ')} L${at(10,21).join(' ')} Q${midX+30} ${midY+90} ${outer+28} ${baseY+180}Z`} fill="#5a7d90" opacity=".50"/>
 <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`}>
 <path d="M-35 4Q0 12 35 4L34 24Q0 32 -34 24Z" fill="#304f63"/>
 {kind==='press'?<>
 <path d="M-29 13Q-36 -1 -33 -19L-44 -35Q-48 -43 -42 -49Q-36 -54 -29 -45L-23 -37L-24 -63Q-24 -74 -15 -75Q-5 -75 -5 -63L-3 -48L0 -73Q1 -84 11 -83Q22 -82 21 -70L20 -47L25 -65Q28 -74 36 -71Q45 -68 42 -58L36 -39L42 -49Q47 -57 54 -52Q61 -47 56 -36L47 -15Q40 4 28 13Z" fill="#d3a082"/>
 <path d="M-28 3Q0 12 29 3L28 13H-29Z" fill="#bd8b70"/>
 <path d="M-3 -48L-1 -37M20 -47L18 -36M36 -39L32 -30" fill="none" stroke="#bb886b" strokeWidth="2" strokeLinecap="round"/>
 </>:<>
 <path d="M-29 13Q-39 -8 -31 -35Q-25 -58 -6 -65Q11 -71 27 -56Q40 -45 41 -25Q40 -8 29 13Z" fill="#d0a083"/>
 <path d="M-26 -24Q-35 -37 -26 -44Q-17 -51 -8 -39L5 -27Q15 -17 8 -9Q2 -3 -9 -10L-20 -18" fill="#dfaf8e"/>
 <path d="M1 -53Q18 -55 27 -42M9 -42Q26 -43 33 -31M14 -30Q30 -30 35 -20" stroke="#bc896d" strokeWidth="2.2" strokeLinecap="round" fill="none"/>
 </>}
 </g></svg>;
};
// One closed/open wallet shape, continuously hinged in the same desk position.
export const DeskWallet:React.FC<{open:number}>=({open})=><Art w={230} h={132}>
 <ellipse cx="115" cy="115" rx="107" ry="13" fill="#57432e" opacity=".14"/>
 <path d="M13 62L203 53 218 102 30 120Z" fill="#624b39"/>
 <path d="M14 58L203 49 218 94 29 110Z" fill="#8c6a4c"/>
 <path d="M27 62L195 55 203 88 35 101Z" fill="#4b382e"/>
 <g opacity={smooth(open,.3,.85)}><path d="M44 67L124 63 131 88 50 94Z" fill="#a9b7aa"/><path d="M51 70L116 66 121 86 54 90Z" fill="none" stroke="#84998f"/><ellipse cx="82" cy="79" rx="12" ry="8" fill="#83948a"/><ellipse cx="158" cy="79" rx="12" ry="7" fill="#b7b5a6"/><ellipse cx="179" cy="82" rx="10" ry="6" fill="#c6c0aa"/></g>
 <path d={`M14 58L203 49 ${218-14*open} ${94-81*open} ${29-10*open} ${110-96*open}Z`} fill="#977556"/>
 <path d={`M24 61L194 53 ${205-13*open} ${89-70*open} ${35-9*open} ${103-84*open}Z`} stroke="#b89975" strokeDasharray="4 4" fill="none"/>
 </Art>;
export const pencilBounds=(angle:number):Bounds=>{
 const a=angle*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
 const points=[[0,-6],[0,6],[125,-6],[125,6]].map(([x,y])=>[x*c-y*s,x*s+y*c]);
 const x=Math.min(...points.map(q=>q[0]))-1,y=Math.min(...points.map(q=>q[1]))-1;
 return {x,y,w:Math.max(...points.map(q=>q[0]))+1-x,h:Math.max(...points.map(q=>q[1]))+1-y};
};
export const PencilMark:React.FC<{angle:number}>=({angle})=>{const b=pencilBounds(angle);return <svg viewBox={`${b.x} ${b.y} ${b.w} ${b.h}`} width="100%" height="100%" style={{overflow:'visible'}}><g transform={`rotate(${angle})`}><path d="M15 -6H120Q125 -6 125 0Q125 6 120 6H15Z" fill="#b98b50"/><path d="M15 -6L0 0L15 6Z" fill="#ead0a6"/><path d="M0 0L7 -3V3Z" fill="#443d34"/></g></svg>};
