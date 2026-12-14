import React from 'react';
import {Interactive} from 'remotion';
import {OpeningCinematicWorld} from './OpeningCinematicWorld';
import {RestLetter} from './OpeningCinematicArt';
import {endingColor,mixPaint} from './EndingColor';
const clamp=(x:number)=>Math.max(0,Math.min(1,x));
const ease=(f:number,a:number,b:number)=>{const t=clamp((f-a)/(b-a));return t*t*t*(10+t*(-15+6*t))};
const mix=(a:number,b:number,t:number)=>a+(b-a)*t;
type Point={x:number;y:number};type Camera={x:number;y:number;z:number};
const pt=(a:Point,b:Point,t:number)=>({x:mix(a.x,b.x,t),y:mix(a.y,b.y,t)});
const cam=(a:Camera,b:Camera,t:number)=>({...pt(a,b,t),z:mix(a.z,b.z,t)});
const desk={x:-80,y:-300,z:1.2},reading={x:-64,y:-180,z:1.2},callView={x:-105,y:-320,z:1.2},sad={x:-90,y:-530,z:1.2},photo={x:-155,y:-490,z:2.48};
const phoneRest={x:545,y:1389},phoneUp={x:505,y:802};
const homeR={x:1195,y:2180},homeL={x:-190,y:2180};
// Continuous arm and wrist; the thumb overlaps the exact projected edge of the prop.
const Arm=({at,side,grip=1,id,anchor,pointing=false,rich=0}:{at:Point;side:1|-1;grip?:number;id:string;anchor?:Point;pointing?:boolean;rich?:number})=>{
 const a=anchor??{x:side===1?1030:30,y:1925};const dx=a.x-at.x,dy=a.y-at.y,len=Math.max(1,Math.hypot(dx,dy)),nx=-dy/len,ny=dx/len;
 const wrist={x:at.x+dx/len*65,y:at.y+dy/len*65},b={x:mix(wrist.x,a.x,.54)+side*40,y:mix(wrist.y,a.y,.54)};
 const angle=Math.atan2(dx,dy)*-180/Math.PI;
 const paint=`${id}-arm-${side}-${pointing?'tap':'hold'}`;
 return <g><defs><linearGradient id={paint} gradientUnits="userSpaceOnUse" x1={b.x+nx*75} y1={b.y+ny*75} x2={b.x-nx*75} y2={b.y-ny*75}><stop stopColor={mixPaint("#395664","#345260",rich)}/><stop offset=".28" stopColor={mixPaint("#4c6c79","#496d7d",rich)}/><stop offset=".57" stopColor={mixPaint("#66828e","#668d9c",rich)}/><stop offset=".8" stopColor={mixPaint("#587683","#547987",rich)}/><stop offset="1" stopColor={mixPaint("#3d5966","#365763",rich)}/></linearGradient></defs><path d={`M${a.x+nx*89} ${a.y+ny*89} Q${b.x+nx*68} ${b.y+ny*68} ${wrist.x+nx*34} ${wrist.y+ny*34} L${wrist.x-nx*34} ${wrist.y-ny*34} Q${b.x-nx*64} ${b.y-ny*64} ${a.x-nx*89} ${a.y-ny*89}Z`} fill={`url(#${paint})`}/><path d={`M${wrist.x+nx*28} ${wrist.y+ny*28} Q${wrist.x+dx/len*34} ${wrist.y+dy/len*34} ${wrist.x-nx*27} ${wrist.y-ny*27}`} stroke="#263f4d" opacity=".25" strokeWidth="5" strokeLinecap="round" fill="none"/><g transform={`translate(${at.x} ${at.y}) rotate(${angle})`}><path d="M-34 49Q0 59 34 49L36 74Q0 84 -36 74Z" fill="#385b6b"/><path d={pointing?"M-30 54Q-39 33 -38 10L-35 -8Q-31 -20 -21 -12L-17 -5L-14 -69Q-14 -82 -4 -82Q7 -82 7 -69L8 -15Q16 -26 24 -18L31 -8Q43 -12 43 6Q42 32 30 54Q0 66 -30 54Z":`M-30 54Q-37 36 -41 17Q-48 0 -37 -11Q-31 -19 -24 -10L-22 ${mix(-58,-31,grip)}Q-19 ${mix(-71,-42,grip)} -9 ${mix(-65,-41,grip)}L-3 ${mix(-60,-34,grip)}Q4 ${mix(-76,-46,grip)} 14 ${mix(-67,-42,grip)}L19 ${mix(-54,-32,grip)}Q30 ${mix(-62,-39,grip)} 37 ${mix(-47,-27,grip)}Q43 -11 42 9Q39 33 30 54Q0 66 -30 54Z`} fill={`url(#${id}-skin)`}/><path d="M-26 48Q0 59 27 48" fill="none" stroke="#b78268" opacity=".38" strokeWidth="2"/>
 <path d={`M${side*-26} 14Q${side*-41} -2 ${side*-30} -14Q${side*-22} -22 ${side*-8} -7L${side*2} ${mix(15,3,grip)}Q${side*1} 17 ${side*-14} 20Z`} fill={`url(#${id}-thumb)`}/><path d={`M${side*-23} -10Q${side*-16} -12 ${side*-9} -5`} stroke="#f3d3b5" opacity=".45" strokeWidth="2" fill="none" strokeLinecap="round"/></g></g>;
};
// Handset silhouette ~9:19.5. One local coordinate system for bezel, UI and grip.
const Phone=({mode,id,tap=0,seconds=0}:{mode:'idle'|'contact'|'calling'|'connected';id:string;tap?:number;seconds?:number})=><g>
 <rect x="4" y="7" width="200" height="426" rx="24" fill="#263437"/>
 <rect x="0" y="0" width="200" height="426" rx="24" fill={`url(#${id}-case)`} stroke="#405356" strokeWidth="1.5"/>
 <path d="M200 75v42m0 11v25" stroke="#25383a" strokeWidth="4" strokeLinecap="round"/>
 <rect x="6" y="6" width="188" height="414" rx="20" fill="#253436"/>
 <rect x="9" y="9" width="182" height="408" rx="18" fill={mode==='idle'?'#35484a':`url(#${id}-screen)`}/>
 <path d="M15 31V389" stroke="#eff3e7" strokeWidth="1.3" opacity=".23" strokeLinecap="round"/>
 <rect x="80" y="15" width="40" height="10" rx="5" fill="#293a3b"/><circle cx="113" cy="20" r="2.5" fill="#627a78"/>
 {mode==='idle'?<path d="M25 37L174 37L25 298Z" fill="#d5e2d3" opacity=".055"/>:<g fontFamily="Arial,sans-serif" textAnchor="middle">
 <text x="29" y="23" fontSize="9" fill="#51665e">09:41</text><path d="M154 22v-4m4 4v-7m4 7v-10" stroke="#51665e" strokeWidth="1.5"/><rect x="169" y="14" width="12" height="7" rx="1.5" fill="none" stroke="#51665e"/><rect x="171" y="16" width="8" height="3" rx="1" fill="#51665e"/>
 <text x="100" y="63" fontSize="12" fill="#64796f">{mode==='contact'?'Kontak':mode==='calling'?'Memanggil…':'Panggilan suara'}</text>
 <circle cx="100" cy="132" r="33" fill="#93aa99"/><circle cx="100" cy="121" r="12" fill="#e8ecdc"/><path d="M77 151Q77 135 100 135Q123 135 123 151Z" fill="#e8ecdc"/>
 <text x="100" y="193" fontSize="25" fill="#3f554d" fontWeight="600">Bapak</text>
 {mode==='connected'&&<text x="100" y="219" fontSize="14" fill="#65796c">00:{String(Math.min(59,seconds)).padStart(2,'0')}</text>}
 {mode!=='contact'&&<g fill="#d1dcd1" stroke="#637a70" strokeWidth="1.7"><circle cx="53" cy="277" r="16" stroke="none"/><circle cx="100" cy="277" r="16" stroke="none"/><circle cx="147" cy="277" r="16" stroke="none"/><rect x="50" y="269" width="6" height="10" rx="3" fill="none"/><path d="M46 276q0 8 7 8t7-8m-7 8v4M95 273h-3v8h3l6 4v-16zM106 273q5 4 0 8" fill="none" strokeLinecap="round"/>{[0,1,2].map(i=>[0,1,2].map(j=><circle key={`${i}-${j}`} cx={143+i*4} cy={273+j*4} r=".8" fill="#637a70" stroke="none"/>))}</g>}
 <circle cx="100" cy="343" r={24-2*tap} fill={mode==='contact'?'#71947b':'#b66e60'}/><path d="M89 331Q92 328 96 333L100 338Q102 341 98 344L104 350Q107 347 110 349L115 354Q118 359 112 360Q100 359 91 349Q85 340 89 331Z" fill="#f9f4e8" transform={mode==='contact'?'':'rotate(135 100 345)'}/>
 <text x="100" y="383" fontSize="10" fill="#65796c">{mode==='contact'?'Telepon':'Akhiri'}</text></g>}
 <rect x="72" y="407" width="56" height="3.5" rx="1.75" fill={mode==='idle'?'#728681':'#91a79a'} opacity=".72"/>
 <path d="M20 420Q100 427 180 420" stroke="#a8bcb2" strokeWidth="1.5" opacity=".25" fill="none"/>
 </g>;
export const EndingCinematicWorld=({frame:f}:{frame:number})=>{
 const look=endingColor(f+1069);const rich=look.happy;
 const id='kp-ending-'+React.useId().replace(/[^\w-]/g,'-'),E=(a:number,b:number)=>ease(f,a,b);
 const rise=E(9,39)*(1-E(78,103)),reach=E(0,9)*(1-E(103,111));
 const letterPos=pt({x:130,y:854},{x:279,y:525},rise),ls=mix(375/380,1.27,rise);
 const project=(u:number,v:number):Point=>({x:letterPos.x+ls*((.84+.16*rise)*u-.22*(1-rise)*v+86-57*rise),y:letterPos.y+ls*((.59+.41*rise)*v+8)});
 const left=pt(homeL,project(16,294),reach),right=pt(homeR,project(304,294),reach);
 const lift=E(129,160)*(1-E(343,373));
 // Global 1381–1405: restrained reaction follows the second half of the Bapak dialogue.
 const reaction=E(312,336),pPos=pt(phoneRest,{x:phoneUp.x+reaction*14,y:phoneUp.y+reaction*49},lift),ps=mix(.85,1.08,lift),py=mix(.60,1.08,lift),sk=.12*(1-lift);
 const pPoint=(u:number,v:number)=>({x:pPos.x+ps*u+sk*v,y:pPos.y+py*v});
 const gripPt=pt(homeR,pPoint(198,278),E(111,129)),restArm=E(373,401)*(1-E(452,470));
 const hand=pt(pt(gripPt,{x:891,y:1500},E(373,401)),homeR,E(452,470)),tap=E(166,171)*(1-E(171,177));
 const target=pPoint(100,343), tapAnchor={x:30,y:1925};
 const tdx=tapAnchor.x-target.x,tdy=tapAnchor.y-target.y,td=Math.hypot(tdx,tdy);
 const tapPoint=pt(homeL,{x:target.x+tdx/td*81,y:target.y+tdy/td*81},E(158,171)*(1-E(173,186)));
 const mode=f<111||f>=373?'idle':f<172?'contact':f<207?'calling':'connected';
 let camera=f<111?cam(desk,reading,rise):f<333?cam(desk,callView,E(129,161)):f<441?cam(callView,sad,E(344,405)):f<741?cam(sad,photo,E(484,674)):photo;
 // Return to exact same framing at scene boundaries; no independent camera reset.
 if(f>=741)camera=photo;
 const mood=E(312,379)*(1-.44*E(518,666));
 const letter=<g><defs><radialGradient id={`${id}-lettercontact`}><stop stopColor="#50382a" stopOpacity=".45"/><stop offset=".53" stopColor="#50382a" stopOpacity=".21"/><stop offset="1" stopColor="#50382a" stopOpacity="0"/></radialGradient></defs><ellipse cx={310+rise*60} cy={1075+rise*35} rx={170+rise*42} ry={29+rise*21} fill={`url(#${id}-lettercontact)`} opacity={1-.52*rise}/><svg x={letterPos.x} y={letterPos.y} width={380*ls} height={400*ls} overflow="visible"><RestLetter rise={rise} rich={rich}/></svg></g>;
 const handset=<g transform={`translate(${pPos.x} ${pPos.y}) matrix(${ps} 0 ${sk} ${py} 0 0)`}><Phone mode={mode} id={id} tap={tap} seconds={Math.floor(Math.max(0,f-207)/30)}/></g>;
 const foreground=<><defs><linearGradient id={`${id}-sleeve`} x1="0" y1="0" x2="1" y2=".3"><stop stopColor="#688b99"/><stop offset=".55" stopColor="#4a6c7c"/><stop offset="1" stopColor="#355566"/></linearGradient><linearGradient id={`${id}-skin`} x2="1" y2="1"><stop stopColor="#f2ceae"/><stop offset=".38" stopColor={mixPaint("#e1b394","#e2b494",rich)}/><stop offset=".72" stopColor="#cb9579"/><stop offset="1" stopColor="#a87460"/></linearGradient><linearGradient id={`${id}-thumb`} x2="1" y2="1"><stop stopColor="#f2c8a8"/><stop offset=".55" stopColor="#dca589"/><stop offset="1" stopColor="#b47e68"/></linearGradient><linearGradient id={`${id}-case`} x2=".9" y2="1"><stop stopColor="#829b98"/><stop offset=".42" stopColor="#536f73"/><stop offset="1" stopColor="#2e4448"/></linearGradient><linearGradient id={`${id}-screen`} x2=".2" y2="1"><stop stopColor={mixPaint("#eef0e4","#eff2e8",rich)}/><stop offset="1" stopColor={mixPaint("#d7e1d5","#d7e0d6",rich)}/></linearGradient><filter id={`${id}-shadow`} x="-50%" y="-80%" width="220%" height="260%"><feGaussianBlur stdDeviation="9"/></filter></defs>
 <defs><radialGradient id={`${id}-phonecontact`}><stop stopColor="#3b2e26" stopOpacity=".55"/><stop offset=".5" stopColor="#3b2e26" stopOpacity=".22"/><stop offset="1" stopColor="#3b2e26" stopOpacity="0"/></radialGradient></defs><ellipse cx={665+lift*74} cy={1510+lift*42} rx={126+lift*72} ry={135+lift*25} fill={`url(#${id}-phonecontact)`} opacity={.68-.48*lift}/>
 <g opacity={1-lift*.56}><path d="M548 1397Q550 1389 567 1392L708 1392Q725 1394 729 1405L783 1639Q786 1653 767 1655H620Q603 1653 599 1641Z" fill="#43382b" opacity={.22-.13*lift} filter={`url(#${id}-shadow)`}/><path d="M610 1647Q685 1656 766 1647" stroke="#493a2e" strokeWidth="5" fill="none" opacity={.21*(1-lift)} strokeLinecap="round"/></g>
 <Interactive.G name="Ending — HP Bapak" data-qa-track="Ending — HP Bapak" style={{translate:"0px 0px",scale:1,rotate:"0deg"}}>{f>=111&&f<441?<g data-qa-track="Ending — Fokus panggilan">{handset}</g>:handset}</Interactive.G>
 {reach>0&&<><Interactive.G name="Ending — Grip surat kiri" data-qa-track="Ending — Grip surat kiri" style={{translate:"0px 0px",scale:1,rotate:"0deg"}}><Arm at={left} side={-1} grip={reach} id={id} rich={rich}/></Interactive.G><Interactive.G name="Ending — Grip surat kanan" data-qa-track="Ending — Grip surat kanan" style={{translate:"0px 0px",scale:1,rotate:"0deg"}}><Arm at={right} side={1} grip={reach} id={id} rich={rich}/></Interactive.G></>}
 {(f>111&&f<470)&&<Interactive.G name="Ending — Lengan HP dan reaksi" data-qa-track="Ending — Lengan HP dan reaksi" style={{translate:"0px 0px",scale:1,rotate:"0deg"}}>{restArm>0&&<ellipse cx={hand.x} cy={hand.y+40} rx="75" ry="21" fill="#4b3a30" opacity={restArm*.16} filter={`url(#${id}-shadow)`}/>}<Arm at={hand} side={1} grip={E(111,129)*(1-E(373,388))} id={id} rich={rich} anchor={{x:1030,y:1925+330*E(344,405)}}/></Interactive.G>}
 {f>158&&f<186&&<Interactive.G name="Ending — Tangan tap panggilan" data-qa-track="Ending — Tangan tap panggilan" style={{translate:"0px 0px",scale:1,rotate:"0deg"}}><Arm at={tapPoint} side={-1} grip={.35} id={id} rich={rich} pointing/></Interactive.G>}
 </>;
 return <OpeningCinematicWorld frame={429} ending={{camera,letter,foreground,mood,rich,recovery:look.recovery,localFrame:f}}/>;
};
