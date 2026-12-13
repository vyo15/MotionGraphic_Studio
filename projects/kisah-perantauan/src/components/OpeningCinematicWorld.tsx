import React from 'react';
import {Interactive} from 'remotion';
import {PhotoV14,ParcelV14,Thermal,RestLetter,Label} from './OpeningCinematicArt';
import {FamilyRequestPhone} from './FamilyRequestPhone';
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
const ease=(f:number,a:number,b:number)=>{let t=clamp((f-a)/(b-a));return t*t*(3-2*t)};
const mix=(a:number,b:number,t:number)=>a+(b-a)*t;
const Place=({x,y,w,h,children}:{x:number;y:number;w:number;h:number;children:React.ReactNode})=><svg x={x} y={y} width={w} height={h} overflow="visible">{children}</svg>;
const Shade=({x,y,rx,ry,o=1}:{x:number;y:number;rx:number;ry:number;o?:number})=><g fill="#563e30">{[1.36,1.14,1].map((s,i)=><ellipse key={i} cx={x} cy={y} rx={rx*s} ry={ry*s} opacity={o*[.035,.055,.12][i]}/>)}</g>;
// Rounded cartoon palm with no separate articulated fingers. Wrist and forearm form one continuous shape.
const SimpleArm=({x,y,side=1,ax=1170,ay=2010,angle=-24,paintId}:{x:number;y:number;side?:number;ax?:number;ay?:number;angle?:number;paintId:string})=>{
 const rad=angle*Math.PI/180, wx=x-12*Math.sin(rad),wy=y+12*Math.cos(rad);
 const dx=ax-wx,dy=ay-wy,len=Math.max(1,Math.hypot(dx,dy)),nx=-dy/len,ny=dx/len;
 const bend=side*75,ex=wx+dx*.50+nx*bend,ey=wy+dy*.50+ny*bend;
 return <g><path d={`M${ax+nx*90} ${ay+ny*90} Q${ex+nx*68} ${ey+ny*68} ${wx+nx*30} ${wy+ny*30} L${wx-nx*30} ${wy-ny*30} Q${ex-nx*62} ${ey-ny*62} ${ax-nx*90} ${ay-ny*90}Z`} fill={`url(#${paintId}-sleeve)`}/>
 <g transform={`translate(${x} ${y}) rotate(${angle}) scale(1.10)`}><path d="M-31 5Q0 14 31 5L32 26Q0 34 -32 26Z" fill="#355669"/>
 <path d="M-28 10Q-32 2 -34 -12L-48 -30Q-55 -40 -46 -45Q-38 -49 -29 -37L-25 -34L-24 -60Q-24 -73 -13 -73Q-6 -73 -3 -64Q0 -78 12 -76Q22 -76 23 -65Q29 -72 38 -65Q45 -58 43 -48L40 -35Q48 -42 55 -35Q61 -28 56 -18Q44 5 29 12Q0 21 -28 10Z" fill={`url(#${paintId}-skin)`}/>
 <path d="M-25 5Q0 15 29 5" stroke="#c08b72" strokeWidth="2" fill="none" opacity=".55"/></g></g>;
};
const Banknote=()=> <g><rect width="210" height="89" rx="6" fill="#a5b4aa" stroke="#82968b" strokeWidth="2"/><rect x="6" y="6" width="198" height="77" rx="4" fill="none" stroke="#d3dcd0" strokeWidth="1.5"/><ellipse cx="38" cy="43" rx="26" ry="32" fill="#849990"/><circle cx="38" cy="32" r="10" fill="#657c73"/><path d="M19 60Q19 43 38 43Q57 43 57 60" fill="#657c73"/><text x="70" y="22" fontSize="10" fontWeight="600" fill="#506961">BANK INDONESIA</text><text x="199" y="55" fontSize="31" fontWeight="700" textAnchor="end" fill="#506961">2.000</text><path d="M70 65H199M70 73H190" stroke="#788f84" strokeWidth="1.5"/></g>;
const Coin=({x,y}:{x:number;y:number})=><g transform={`translate(${x} ${y})`}><ellipse cy="3" rx="23" ry="15" fill="#796e55"/><ellipse rx="23" ry="14" fill="#c4bc9f" stroke="#a69e83" strokeWidth="2"/><ellipse rx="18" ry="10" fill="none" stroke="#e1d7bb" strokeWidth="1.5"/><path d="M-6 -4H6M-6 4H6" stroke="#aaa083" strokeWidth="2"/></g>;
export const OpeningCinematicWorld=({frame,requestFrame}:{frame:number;requestFrame?:number})=>{
// Isolate paint servers across full preview, segment instances, and Studio thumbnails.
const paintId=`kp-opening-${React.useId().replace(/[^a-zA-Z0-9_-]/g,'-')}`;
const f=frame,E=(a:number,b:number)=>ease(f,a,b);
// All beats use the same desk, camera and state on the global timeline, including at 142/304.
// Fixed focal length per shot. Translation is a stylized head-turn proxy, not an animated zoom.
const base={x:-135,y:-280,z:1.20};
// One monotone C1 gaze curve; at the printer there is no stop/start.
const keys=f<142?[{f:0,...base},{f:25,...base},{f:46,x:-260,y:-180,z:1.20},{f:67,x:-740,y:-300,z:1.20},{f:104,x:-1300,y:-510,z:1.20},{f:116,x:-1320,y:-520,z:1.20},{f:141,x:-1320,y:-520,z:1.20}]:f<304?[{f:142,x:-155,y:-490,z:2.48},{f:279,x:-155,y:-490,z:2.48},{f:303,x:-155,y:-506,z:2.48}]:[{f:304,...base},{f:319,x:-120,y:-300,z:1.20},{f:350,x:72,y:-443,z:1.20},{f:429,x:72,y:-443,z:1.20}];
function axis(k:'x'|'y') {const n=keys.length; const sec=(i:number)=>(keys[i+1][k]-keys[i][k])/(keys[i+1].f-keys[i].f);const tangent=(i:number)=>{if(i===0||i===n-1)return 0;let l=sec(i-1),r=sec(i);return l*r<=0?0:2*l*r/(l+r)};let i=0;while(i<n-2&&f>=keys[i+1].f)i++;let a=keys[i],b=keys[i+1],h=b.f-a.f,t=clamp((f-a.f)/h),t2=t*t,t3=t2*t;return (2*t3-3*t2+1)*a[k]+(t3-2*t2+t)*h*tangent(i)+(-2*t3+3*t2)*b[k]+(t3-t2)*h*tangent(i+1);}
const request=requestFrame!==undefined; const rf=requestFrame??0;
const look=ease(rf,63,97);
const cam=request?{x:mix(-100,15,look),y:mix(-590,-555,look),z:1.20}:{x:axis('x'),y:axis('y'),z:keys[0].z};
const photoFocus=f>=142&&f<304?1:0,walletFocus=E(312,344),taskFocus=0;
// Paper advances at a near constant rate; 3 labels take 4.4 seconds.
const feed=clamp((f-5)/132), press=E(0,23),release=E(23,48);
const labelX=620,labelY=1113,labelW=154,labelH=114;
const palmX=labelX+labelW*.72+press*35+release*470;
const palmY=labelY+labelH*.80+press*8+release*820;
// Wallet remains closed until the hand lifts the cover; contents are fixed in the base.
const open=E(350,376),wreach=E(335,350),wrelease=E(378,399),edgeY=mix(1467,1254,open);
return <svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 1080 1920" fontFamily="Arial,sans-serif"><defs>
<linearGradient id={`${paintId}-wall`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#e8d4ad"/><stop offset="1" stopColor="#817f78"/></linearGradient><linearGradient id={`${paintId}-wood`} x1="0" y1="0" x2=".12" y2="1"><stop stopColor="#d5ae7e"/><stop offset=".48" stopColor="#b2855d"/><stop offset="1" stopColor="#74503d"/></linearGradient><linearGradient id={`${paintId}-sleeve`} x1="0" y1="0" x2="1" y2=".3"><stop stopColor="#688b99"/><stop offset=".55" stopColor="#4a6c7c"/><stop offset="1" stopColor="#355566"/></linearGradient><linearGradient id={`${paintId}-skin`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#ebc2a4"/><stop offset=".6" stopColor="#d7a386"/><stop offset="1" stopColor="#c28e72"/></linearGradient><linearGradient id={`${paintId}-glass`} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#c8d9ce"/><stop offset="1" stopColor="#698984"/></linearGradient><linearGradient id={`${paintId}-leather`} x2=".8" y2="1"><stop stopColor="#9d7857"/><stop offset="1" stopColor="#654733"/></linearGradient><radialGradient id={`${paintId}-windowGlow`} cx=".22" cy=".12" r=".84"><stop stopColor="#fff4ca" stopOpacity=".48"/><stop offset=".46" stopColor="#fbe5b2" stopOpacity=".14"/><stop offset="1" stopColor="#eee4c8" stopOpacity="0"/></radialGradient>
<linearGradient id={`${paintId}-sunPatch`} x1="0" y1="0" x2=".85" y2="1"><stop stopColor="#fff0b7" stopOpacity=".28"/><stop offset="1" stopColor="#ffe5b1" stopOpacity=".03"/></linearGradient>
<radialGradient id={`${paintId}-lens`} cx=".43" cy=".40" r=".75"><stop offset=".42" stopColor="#233b42" stopOpacity="0"/><stop offset=".82" stopColor="#26373e" stopOpacity=".10"/><stop offset="1" stopColor="#26353b" stopOpacity=".27"/></radialGradient>
<filter id={`${paintId}-farBlur`}><feGaussianBlur stdDeviation="5"/></filter><filter id={`${paintId}-lightBlur`}><feGaussianBlur stdDeviation="16"/></filter>
<filter id={`${paintId}-softShadow`} x="-50%" y="-70%" width="200%" height="250%"><feGaussianBlur stdDeviation="7"/></filter>
<linearGradient id={`${paintId}-calendarPaper`} x2=".23" y2="1"><stop stopColor="#f1e5ce"/><stop offset="1" stopColor="#cdbfa6"/></linearGradient><linearGradient id={`${paintId}-calendarHeader`} x2=".2" y2="1"><stop stopColor="#a3b19d"/><stop offset="1" stopColor="#6e8477"/></linearGradient><linearGradient id={`${paintId}-potVolume`} x1="0" y1="0" x2="1" y2=".25"><stop stopColor="#a17b60"/><stop offset=".34" stopColor="#d5ad8b"/><stop offset=".72" stopColor="#bd9578"/><stop offset="1" stopColor="#94725b"/></linearGradient><linearGradient id={`${paintId}-leafLight`} x2="1" y2=".65"><stop stopColor="#a6b58a"/><stop offset=".5" stopColor="#829b70"/><stop offset="1" stopColor="#607c5b"/></linearGradient><linearGradient id={`${paintId}-leafDark`} x2="1" y2=".65"><stop stopColor="#8ea77f"/><stop offset="1" stopColor="#4c6d52"/></linearGradient><linearGradient id={`${paintId}-mugVolume`} x2="1" y2=".2"><stop stopColor="#e0d2b8"/><stop offset=".5" stopColor="#c8bba2"/><stop offset="1" stopColor="#aa9b82"/></linearGradient><linearGradient id={`${paintId}-rackTop`} x2=".2" y2="1"><stop stopColor="#cba77f"/><stop offset="1" stopColor="#b08b65"/></linearGradient><linearGradient id={`${paintId}-curtainFold`} x1="0" y1="0" x2="1" y2="0"><stop stopColor="#b6a387"/><stop offset=".3" stopColor="#f4e6c8"/><stop offset=".6" stopColor="#d1bd9d"/><stop offset="1" stopColor="#f5e8cf"/></linearGradient></defs>
<g transform={`translate(${cam.x} ${cam.y}) scale(${cam.z})`}>
{((content:React.ReactNode)=>request?<Interactive.G name="S05 — Lingkungan" data-qa-track="S05 — Lingkungan" style={{translate:"0px 0px",scale:1,rotate:"0deg"}}>{content}</Interactive.G>:<Interactive.G name="Opening — Lingkungan" data-qa-track="Opening — Lingkungan" style={{translate:"0px 0px",scale:1,rotate:"0deg"}}>{content}</Interactive.G>)(<><rect x="-1000" y="-1000" width="3200" height="4000" fill={`url(#${paintId}-wall)`}/>
{/* wall corner, sill, curtain and subdued skyline */}
<g transform={`translate(${(1-cam.z)*-18} ${(1-cam.z)*8})`}>
<path d="M1100 -1000H2600V1150L1100 940Z" fill="#929186" opacity=".53"/><path d="M1100 -1000V940" stroke="#756f62" opacity=".12" strokeWidth="5"/>
<rect x="-65" y="-95" width="700" height="470" rx="9" fill="#817b67"/><rect x="-48" y="-76" width="666" height="434" rx="4" fill={`url(#${paintId}-glass)`}/>
<g filter={`url(#${paintId}-farBlur)`}>{[0,1,2,3].map(i=><g key={i} opacity=".53"><rect x={-40+i*163} y={82+(i%2)*45} width="135" height={278-(i%2)*45} fill="#7a948e"/>{Array.from({length:12},(_,k)=><rect key={k} x={-16+i*163+k%3*35} y={105+(i%2)*45+Math.floor(k/3)*48} width="17" height="25" rx="2" fill="#e9e2bf"/>)}</g>)}</g>
<path d="M282 -80V364M-55 172H622" stroke="#a6a590" strokeWidth="13"/><path d="M-75 364H644L664 396H-90Z" fill="#ded2b8"/><path d="M-50 -110H40Q17 190 80 417L-68 422Z M565 -110H684L705 412Q650 432 581 405Q618 185 565 -110Z" fill={`url(#${paintId}-curtainFold)`}/><path d="M597 -80Q637 192 610 402M661 -80L673 410" fill="none" stroke="#ad9b7e" strokeWidth="8" opacity=".55"/>
<path d="M-52 300L610 300L1160 900L340 810Z" fill={`url(#${paintId}-sunPatch)`} filter={`url(#${paintId}-lightBlur)`}/><rect x="-500" y="-600" width="1800" height="1900" fill={`url(#${paintId}-windowGlow)`}/></g>
{/* Room corner, floor and grounded dispatch rack. */}
<path d="M-1000 940H1100L2600 1150V3000H-1000Z" fill="#a79881"/>
<path d="M-1000 940H1100L2600 1150V1174L1100 964H-1000Z" fill="#887d6b"/>
<path d="M-1000 937H1100L2600 1147" fill="none" stroke="#d6c5a8" strokeWidth="4" opacity=".55"/>
<g opacity=".18" fill="none" stroke="#756858" strokeWidth="2.5"><path d="M-1000 1180L2600 1510M-1000 1550L2600 1920M-1000 2080L2600 2530"/><path d="M1120 964L850 3000M1570 1030L1750 3000M2030 1094L2660 3000"/></g>
</>)}
{((content:React.ReactNode)=>request?<Interactive.G name="S05 — Kalender" data-qa-track="S05 — Kalender" style={{translate:"0px 0px",scale:1,rotate:"0deg"}}>{content}</Interactive.G>:<Interactive.G name="Opening — Kalender" data-qa-track="Opening — Kalender" style={{translate:"0px 0px",scale:1,rotate:"0deg"}}>{content}</Interactive.G>)(<><g transform="translate(1400 480) skewY(7)"><rect x="5" y="9" width="186" height="218" rx="7" fill="#665c4c" opacity=".13" filter={`url(#${paintId}-softShadow)`}/><rect x="2" y="4" width="181" height="211" rx="7" fill="#ae9c82"/><rect width="181" height="211" rx="7" fill={`url(#${paintId}-calendarPaper)`}/><path d="M160 189Q175 190 181 181V204Q181 211 173 211H154Z" fill="#cbbda4" opacity=".68"/><path d="M160 189Q176 192 180 181L171 203Z" fill="#f4e9d0"/><rect width="181" height="42" rx="7" fill={`url(#${paintId}-calendarHeader)`}/><path d="M7 3H174" stroke="#cfdfc9" opacity=".48" strokeWidth="2"/><circle cx="90" cy="-5" r="5" fill="#827765"/><path d="M30 8V-2M151 8V-2" stroke="#827765" strokeWidth="5" strokeLinecap="round"/><text x="90" y="28" textAnchor="middle" fontSize="17" fill="#f7efdb" letterSpacing="2">KALENDER</text>{Array.from({length:35},(_,i)=><rect key={i} x={13+i%7*23} y={56+Math.floor(i/7)*27} width="15" height="15" rx="2" fill={i===17?'#b78d66':'#c1b6a0'} opacity={i===17?'.85':'.58'}/>)}</g>
</>)}
{((content:React.ReactNode)=>request?<Interactive.G name="S05 — Tanaman dan ambalan" data-qa-track="S05 — Tanaman dan ambalan" style={{translate:"0px 0px",scale:1,rotate:"0deg"}}>{content}</Interactive.G>:<Interactive.G name="Opening — Tanaman dan ambalan" data-qa-track="Opening — Tanaman dan ambalan" style={{translate:"0px 0px",scale:1,rotate:"0deg"}}>{content}</Interactive.G>)(<><g transform="translate(1780 680)"><path d="M-35 130L183 146L216 169L-13 155Z" fill="#b39775"/><path d="M-13 155L216 169V184L-13 170Z" fill="#8d7259"/><path d="M18 171V213L44 172M162 181V222L187 183" stroke="#8c745c" strokeWidth="7" fill="none"/><ellipse cx="92" cy="145" rx="50" ry="9" fill="#6d6050" opacity=".25"/><path d="M52 71H126L116 139Q89 150 62 139Z" fill={`url(#${paintId}-potVolume)`}/><ellipse cx="89" cy="72" rx="38" ry="12" fill="#a78165"/><ellipse cx="89" cy="72" rx="31" ry="8" fill="#625546"/><path d="M52 73Q89 92 126 73L124 82Q89 99 54 82Z" fill={`url(#${paintId}-potVolume)`}/><path d="M62 91L67 132" stroke="#e2b99a" strokeWidth="3" opacity=".48" strokeLinecap="round"/><path d="M89 73Q78 30 51 5M89 73Q100 20 136 -4M89 73Q82 26 88 -34" fill="none" stroke="#62785d" strokeWidth="4"/>{[{x:51,y:5,r:-50},{x:136,y:-4,r:48},{x:88,y:-34,r:0},{x:70,y:35,r:-65},{x:115,y:34,r:58}].map((a,i)=><ellipse key={i} cx={a.x} cy={a.y} rx="14" ry="35" transform={`rotate(${a.r} ${a.x} ${a.y})`} fill={i%2?`url(#${paintId}-leafLight)`:`url(#${paintId}-leafDark)`}/>)}</g>
</>)}
{((content:React.ReactNode)=>request?<Interactive.G name="S05 — Paket siap kirim" data-qa-track="S05 — Paket siap kirim" style={{translate:"0px 0px",scale:1,rotate:"0deg"}}>{content}</Interactive.G>:<Interactive.G name="Opening — Paket siap kirim" data-qa-track="Opening — Paket siap kirim" style={{translate:"0px 0px",scale:1,rotate:"0deg"}}>{content}</Interactive.G>)(<><g transform="translate(1200 870)">
 <ellipse cx="405" cy="832" rx="410" ry="64" fill="#514438" opacity=".18" filter={`url(#${paintId}-softShadow)`}/>
 <path d="M64 205L655 205L764 358H0Z" fill={`url(#${paintId}-rackTop)`}/><path d="M0 358H764V397H0Z" fill="#8a674b"/><path d="M0 358H764" stroke="#d0af89" strokeWidth="5"/>
 <path d="M14 397H63L48 807H7Z M696 397H746L761 807H717Z" fill="#795c47"/><path d="M93 397H126L116 704H86Z M612 397H646L658 704H625Z" fill="#82664e"/>
 <path d="M38 673H731L749 721H30Z" fill={`url(#${paintId}-rackTop)`}/><path d="M30 721H749V748H30Z" fill="#856348"/>
 <Place x={30} y={75} w={365} h={286}><ParcelV14/></Place>
 <Place x={82} y={-13} w={242} h={168}><ParcelV14 mailer/></Place>
 <Place x={405} y={125} w={305} h={238}><ParcelV14/></Place>
 <Place x={453} y={46} w={194} h={138}><ParcelV14/></Place>
 <g opacity=".95"><Place x={68} y={479} w={328} h={246}><ParcelV14/></Place><Place x={417} y={515} w={278} h={209}><ParcelV14 mailer/></Place></g>
</g>
</>)}
{/* tabletop: far rim visible, front edge very close to viewer */}
{((content:React.ReactNode)=>request?<Interactive.G name="S05 — Meja dan bayangan" data-qa-track="S05 — Meja dan bayangan" style={{translate:"0px 0px",scale:1,rotate:"0deg"}}>{content}</Interactive.G>:<Interactive.G name="Opening — Meja dan bayangan" data-qa-track="Opening — Meja dan bayangan" style={{translate:"0px 0px",scale:1,rotate:"0deg"}}>{content}</Interactive.G>)(<><rect x="-400" y="1660" width="1720" height="1200" fill="#776754"/>{/* Legs omitted from this framing; foreground is the near tabletop edge and arm. */}<path d="M110 703Q105 691 128 688L944 688Q963 691 970 706L1350 1680H-270Z" fill={`url(#${paintId}-wood)`}/>
<path d="M120 689H951" stroke="#e0c29c" strokeWidth="5" strokeLinecap="round" opacity=".7"/>
{Array.from({length:9},(_,i)=><path key={i} d={`M${115-i*32} ${736+i*107} Q540 ${728+i*110} ${970+i*30} ${741+i*107}`} stroke="#785a41" strokeWidth={i%3===0?2.5:1.5} fill="none" opacity=".16"/>)}
<g opacity=".17" fill="none" strokeLinecap="round">{Array.from({length:32},(_,i)=>{const y=730+i*28;return <path key={i} d={`M${112-i*9} ${y} Q${270+(i%5)*44} ${y-7+(i%3)*4} ${520+(i%4)*37} ${y+2}T${975+i*9} ${y+1}`} stroke={i%3===0?"#f4d6a9":"#6b4936"} strokeWidth={i%3===0?2:1.15}/>})}</g>
<path d="M125 698L560 698L1110 1370L510 1520L-75 1080Z" fill={`url(#${paintId}-sunPatch)`} filter={`url(#${paintId}-lightBlur)`}/>
<path d="M280 700L302 700L930 1460L896 1470Z" fill="#695b4d" opacity=".075" filter={`url(#${paintId}-lightBlur)`}/>
<path d="M-240 1680Q540 1663 1300 1680V1735Q540 1722 -240 1735Z" fill="#8e6547"/><path d="M-240 1680Q540 1663 1300 1680" stroke="#d4ae82" strokeWidth="6" opacity=".65" fill="none"/>
{/* desk objects remain anchored in one world */}
<g filter={`url(#${paintId}-softShadow)`} fill="#493a2e" opacity=".16"><path d="M153 711L403 711L525 766L265 767Z"/><path d="M700 832L966 832L1075 914L812 886Z"/><path d="M552 1355L997 1355L1122 1438L620 1412Z"/><path d="M165 1474L462 1474L530 1516L190 1503Z"/></g>
</>)}
{((content:React.ReactNode)=>request?<Interactive.G name="S05 — Foto keluarga" data-qa-track="S05 — Foto keluarga" style={{translate:"0px 0px",scale:1,rotate:"0deg"}}>{content}</Interactive.G>:<Interactive.G name="Opening — Foto keluarga" data-qa-track="Opening — Foto keluarga" style={{translate:"0px 0px",scale:1,rotate:"0deg"}}>{content}</Interactive.G>)(<><g opacity={1-walletFocus*.06}><Place x={142} y={490} w={278} h={241}><PhotoV14/></Place></g>
</>)}
{((content:React.ReactNode)=>request?<Interactive.G name="S05 — Printer thermal" data-qa-track="S05 — Printer thermal" style={{translate:"0px 0px",scale:1,rotate:"0deg"}}>{content}</Interactive.G>:<Interactive.G name="Opening — Printer thermal" data-qa-track="Opening — Printer thermal" style={{translate:"0px 0px",scale:1,rotate:"0deg"}}>{content}</Interactive.G>)(<><Place x={692} y={635} w={280} h={219}><Thermal feed={feed}/></Place>
</>)}
{((content:React.ReactNode)=>request?<Interactive.G name="S05 — Buku kuliah" data-qa-track="S05 — Buku kuliah" style={{translate:"0px 0px",scale:1,rotate:"0deg"}}>{content}</Interactive.G>:<Interactive.G name="Opening — Buku kuliah" data-qa-track="Opening — Buku kuliah" style={{translate:"0px 0px",scale:1,rotate:"0deg"}}>{content}</Interactive.G>)(<><g transform="translate(430 719)"><Shade x={100} y={49} rx={95} ry={14} o={.7}/><path d="M0 13L155 9L188 41L27 46Z" fill="#7d8c84"/><path d="M27 46L188 41V53L27 58Z" fill="#d2c9ae"/><path d="M27 58L188 53V58L27 63Z" fill="#677b73"/><path d="M10 -4L148 -7L178 20L34 26Z" fill="#b49a78"/><path d="M34 26L178 20V31L34 37Z" fill="#e1d5bb"/><path d="M34 37L178 31V36L34 42Z" fill="#9c8063"/><path d="M38 3L138 0" stroke="#dfd1b4" strokeWidth="2"/></g>
</>)}
{((content:React.ReactNode)=>request?<Interactive.G name="S05 — Gelas" data-qa-track="S05 — Gelas" style={{translate:"0px 0px",scale:1,rotate:"0deg"}}>{content}</Interactive.G>:<Interactive.G name="Opening — Gelas" data-qa-track="Opening — Gelas" style={{translate:"0px 0px",scale:1,rotate:"0deg"}}>{content}</Interactive.G>)(<><g transform="translate(550 632)"><Shade x={0} y={81} rx={44} ry={11} o={.65}/><path d="M26 15Q57 9 55 35Q54 55 29 53" fill="none" stroke="#a9987f" strokeWidth="9"/><path d="M-33 7H32L25 75Q0 88 -25 75Z" fill={`url(#${paintId}-mugVolume)`}/><ellipse cy="8" rx="33" ry="13" fill="#ddd1b8"/><ellipse cy="8" rx="27" ry="9" fill="#8d7760"/><path d="M-22 24L-18 65" stroke="#e6d8bc" strokeWidth="5" opacity=".5" strokeLinecap="round"/></g>
</>)}
{((content:React.ReactNode)=>request?<Interactive.G name="S05 — Spidol" data-qa-track="S05 — Spidol" style={{translate:"0px 0px",scale:1,rotate:"0deg"}}>{content}</Interactive.G>:<Interactive.G name="Opening — Spidol" data-qa-track="Opening — Spidol" style={{translate:"0px 0px",scale:1,rotate:"0deg"}}>{content}</Interactive.G>)(<><g transform="translate(540 910) rotate(-17)"><rect x="0" y="0" width="115" height="13" rx="6" fill="#687c76"/><rect x="92" y="0" width="26" height="13" rx="5" fill="#405951"/><path d="M13 3H65" stroke="#a6b1a2" strokeWidth="2" opacity=".6"/></g>

</>)}
{((content:React.ReactNode)=>request?<Interactive.G name="S05 — Lakban" data-qa-track="S05 — Lakban" style={{translate:"0px 0px",scale:1,rotate:"0deg"}}>{content}</Interactive.G>:<Interactive.G name="Opening — Lakban" data-qa-track="Opening — Lakban" style={{translate:"0px 0px",scale:1,rotate:"0deg"}}>{content}</Interactive.G>)(<><Shade x={95} y={847} rx={61} ry={17}/><g transform="translate(95 816)"><path d="M-52 0V27Q0 55 52 27V0Z" fill="#b48b56"/><ellipse rx="52" ry="20" fill="#e2c795"/><ellipse rx="30" ry="11" fill="#927044"/><ellipse rx="26" ry="9" fill="#c8a574"/></g>
</>)}
{((content:React.ReactNode)=>request?<Interactive.G name="S05 — Surat beasiswa" data-qa-track="S05 — Surat beasiswa" style={{translate:"0px 0px",scale:1,rotate:"0deg"}}>{content}</Interactive.G>:<Interactive.G name="Opening — Surat beasiswa" data-qa-track="Opening — Surat beasiswa" style={{translate:"0px 0px",scale:1,rotate:"0deg"}}>{content}</Interactive.G>)(<><Place x={130} y={854} w={375} h={242}><RestLetter/></Place>
</>)}
{((content:React.ReactNode)=>request?<Interactive.G name="S05 — Paket utama dan resi" data-qa-track="S05 — Paket utama dan resi" style={{translate:"0px 0px",scale:1,rotate:"0deg"}}>{content}</Interactive.G>:<Interactive.G name="Opening — Paket utama dan resi" data-qa-track="Opening — Paket utama dan resi" style={{translate:"0px 0px",scale:1,rotate:"0deg"}}>{content}</Interactive.G>)(<><Place x={535} y={1030} w={480} h={355}><ParcelV14 label={false}/></Place>
{/* One paper is revealed from the printer, then carried and stays fixed at its destination. */}
<g transform={`translate(${labelX} ${labelY})`}><svg width={labelW} height={labelH} viewBox="0 0 160 118"><Label/></svg></g>
</>)}
{/* Wallet base, contents and hinged top share one anchor. */}
{((content:React.ReactNode)=>request?<Interactive.G name="S05 — Dompet dan isi" data-qa-track="S05 — Dompet dan isi" style={{translate:"0px 0px",scale:1,rotate:"0deg"}}>{content}</Interactive.G>:<Interactive.G name="Opening — Dompet dan isi" data-qa-track="Opening — Dompet dan isi" style={{translate:"0px 0px",scale:1,rotate:"0deg"}}>{content}</Interactive.G>)(<><g transform="translate(160 1315)"><Shade x={140} y={155} rx={145} ry={19}/>
<path d="M0 44Q0 23 25 22H262Q284 22 290 46L304 133Q305 153 284 157H28Q5 155 3 136Z" fill={`url(#${paintId}-leather)`}/>
<path d="M15 49H273L288 130H20Z" fill="#4c382e" stroke="#ac8761" strokeWidth="2" strokeDasharray="5 5"/>
<Coin x={66} y={103}/><Coin x={103} y={111}/><g transform="translate(117 44) rotate(-3) scale(.72 .72)"><Banknote/></g>
<g transform={`translate(0 24) scale(1 ${mix(1,-.72,open)})`}><path d="M4 2Q4 -2 24 0H264Q281 0 284 20L299 112Q300 127 280 129H22Q5 127 4 108Z" fill={`url(#${paintId}-leather)`} stroke="#a68562" strokeWidth="3"/><path d="M21 18H265L280 111H22Z" stroke="#c5a27c" strokeWidth="2" strokeDasharray="5 5" fill="none"/></g>
</g>
</>)}
{/* Forearm is drawn over the right edge of paper; no precision pinch required. */}
{f<=48&&<Shade x={palmX-10} y={palmY-36} rx={43} ry={12} o={1-release}/>}
{f<=48&&<Interactive.G name="Opening — Lengan packing" data-qa-track="Opening — Lengan packing" style={{translate:"0px 0px",scale:1,rotate:"0deg"}}><SimpleArm paintId={paintId} x={palmX} y={palmY} angle={-21}/></Interactive.G>}
{!request&&f>=335&&<Interactive.G name="Opening — Lengan dompet" data-qa-track="Opening — Lengan dompet" style={{translate:"0px 0px",scale:1,rotate:"0deg"}}><SimpleArm paintId={paintId} x={mix(1100,404,wreach)+wrelease*200} y={mix(1960,edgeY+57,wreach)+wrelease*185} angle={mix(-24,-42,wrelease)} ax={920} ay={1960}/></Interactive.G>}
{request&&<Interactive.G name="S05 — HP — satu notifikasi" data-qa-track="S05 — HP — satu notifikasi" style={{translate:"0px 0px",scale:1,rotate:"0deg"}}><g transform="translate(535 1371) matrix(.91 0 .12 .74 0 0)"><FamilyRequestPhone frame={rf}/></g></Interactive.G>}
</g><rect width="1080" height="1920" fill={`url(#${paintId}-lens)`} opacity={.8+walletFocus*.15}/><rect width="1080" height="1920" fill="#cfad71" opacity={photoFocus*(.025+.035*E(142,184)*(1-.35*E(279,303)))}/><rect width="1080" height="1920" fill="#53666b" opacity={walletFocus*.065}/></svg>};
