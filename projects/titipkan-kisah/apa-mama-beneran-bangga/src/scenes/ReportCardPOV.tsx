import {familyPhoto} from './v32/familyPhoto.mjs';
import React from 'react';
import {face} from './v32/face.mjs';
import {grade,gradeDefs} from './v32/grade.mjs';
import {svgNodes} from './VectorPicture';

// Local frames within S02. The five VO beats start at 0, 86, 138, 184 and 253.
const ink='#43312d',skin='#e4a780',shade='#ba7659',cream='#fff3da',teal='#416867'
export const ReportCardPOV:React.FC<{frame:number; visualFrame:number}>=({frame:f,visualFrame})=>{
const time=visualFrame/30;
const S=(a:number,b:number)=>{let t=Math.min(1,Math.max(0,(f-a)/(b-a)));return t*t*(3-2*t)},sin=Math.sin
const fam=f>=184,phone=f>=138&&!fam,down=S(73,109),look=S(271,306),step=sin(f*.24)*(1-S(33,61)),pat=S(12,35)-S(55,75),turn=S(223,251),talk=fam?(.5+.5*sin(f*.87))*(1-S(248,262)):0
const person=(x:number,y:number,z:number,c:string,kind:number,gaze:number,smile:number,angle=0)=>{
const mom=kind===0;
const role=['mom',fam?'brother':'kid','aunt','uncle'][kind];
const portrait=face(role,time+kind*.33,mom?-smile:smile,mom?talk:0,gaze);
// With her hair pinned up, the back section stops behind the ears.
const head=mom?portrait.replace('Q75 8 60 58L38 83H-40Z','Q75 8 54 30L40 18H-40Z'):portrait;
return <g transform={`translate(${x} ${y+sin(f*.085+kind)*1.4}) scale(${z})`}>
<path fill={c} d="M-89 204Q-84 154 -81 103Q-78 61 -31 51Q0 67 31 51Q78 61 81 103Q84 154 89 204Z"/>
<path fill="#000" opacity=".09" d="M-54 96L-39 191H-65ZM53 100L66 197H41Z"/>
<g transform={`rotate(${angle} 0 38) scale(.84)`}>
{mom && <ellipse cx="16" cy="-74" rx="30" ry="26" fill="url(#reportDefshair)"/>}
{svgNodes(grade(head,time),'reportDefs')}
</g></g>}
// A glance replaces the smile before the relatives look up.
const reach=S(193,215)-S(230,254),dx=fam?0:step*3-16*(S(26,52)-S(69,99)),dy=fam?-445*look:phone?-565:-down*345+step*6+12*(S(29,52)-S(69,99))
// Smooth the page, offer it, wait for a look, then withdraw.
const smoothPage=S(1,14)-S(16,26),offer=S(14,40),giveUp=S(64,88);
const cool=phone?1:fam?S(221,269):S(65,120)*.65;
const zoom=fam?1:1+.115*S(0,62)
const py=phone?268+85*S(166,184):431-79*offer+80*giveUp-223*down+step*5
const wrist=S(104,128),w=phone?103:141
return <svg viewBox="0 0 540 960" width="100%" height="100%" style={{fontFamily:'MG Inter'}}>
<defs>
<linearGradient id="palmTone" x2=".35" y2="1"><stop stopColor="#efb691"/><stop offset="1" stopColor="#cf906b"/></linearGradient>
<linearGradient id="cuffTone" x2=".8" y2=".45"><stop stopColor="#668998"/><stop offset="1" stopColor="#425f6c"/></linearGradient>
<radialGradient id="roomSun"><stop stopColor="#fff2ce" stopOpacity=".24"/><stop offset="1" stopColor="#ffe0aa" stopOpacity="0"/></radialGradient>
<filter id="roomSoft" x="-8%" y="-8%" width="116%" height="116%"><feGaussianBlur stdDeviation={phone?3:1.15+down*1.55}/></filter>
{svgNodes(gradeDefs(0,time),"reportDefs")}<linearGradient id="reportWall" x2="0.9" y2="1"><stop stopColor={`rgb(${255-28*cool},${240-21*cool},${205+3*cool})`}/><stop offset="1" stopColor={`rgb(${198-31*cool},${171-10*cool},${140+9*cool})`}/></linearGradient><linearGradient id="reportFloor" x2="0" y2="1"><stop stopColor="#bd8860"/><stop offset="1" stopColor="#835338"/></linearGradient></defs>
<rect width="540" height="960" fill="#72503f"/>
<g transform={`translate(${270+dx} ${dy+340}) scale(${zoom}) translate(-270 -340)`}>
<g filter="url(#roomSoft)"><rect x="-70" y="-30" width="700" height="600" fill="url(#reportWall)"/>
<rect y="530" width="540" height="1000" fill="url(#reportFloor)"/>
{[0,1,2,3,4,5].map(n=><path key={n} d={`M0 ${560+n*n*25}H540`} stroke="#95684a" opacity=".48" strokeWidth="2"/>)}
<rect x="14" y="45" width="167" height="280" fill="#95785d"/><rect x="22" y="54" width="151" height="262" fill="#c9d9cc"/>
<path d="M20 188H179 M95 52V320" stroke="#fff3da" strokeWidth="7"/>
<path fill="#fff8dc" opacity=".35" d="M24 310L174 80V310L500 582H245Z"/>
<path fill="#af845d" d="M-15 26H67Q70 169 34 218L63 367H-15Z"/>
<rect x="307" y="68" width="122" height="111" fill="#856047"/><rect x="314" y="75" width="108" height="97" fill={cream}/>
{svgNodes(familyPhoto([319,89],[417,89],[319,158]),'childhood')}
<rect x="27" y="352" width="486" height="194" rx="34" fill="#90704f"/>
<rect x="40" y="362" width="460" height="149" rx="24" fill="#ad9270"/>
</g>
<ellipse cx={fam?142:268} cy="236" rx="272" ry="257" fill="url(#roomSun)" opacity={1-.66*cool}/>
{person(fam?111:344,298,1.1,'#a18a63',0,fam?1-turn:-.95,1-turn*.92,(fam?8:-9)*(1-turn)+sin(f*.13)*2)}
{/* One continuous sleeve bends through the elbow. The cuff shares the wrist anchor. */}
{!fam&&<g>
 <path fill="#a18a63" d={`M300 356 Q${250+20*pat} ${378+35*pat} ${249-50*pat} ${333-91*pat}
 L${225-51*pat} ${345-91*pat} Q${227+9*pat} ${409+24*pat} 298 417 Q321 389 300 356Z`}/>
 <g transform={`translate(${237-51*pat} ${337-91*pat+sin(f*.34)*pat*2}) rotate(${-12+15*pat})`}>
  <path d="M11 2Q8 -9 -3 -11L-29 -12Q-46 -10 -43 -4Q-42 1 -28 2L-19 4Q-28 7 -24 11Q-20 14 -10 10L4 11Z" fill="url(#palmTone)"/>
  <path d="M-39 -5L-24 -5M-34 -1L-22 0" stroke="#ad7058" strokeWidth="1.2" opacity=".46"/>
 </g>
</g>}
{person(fam?267:165, fam?318:300,fam ? .92 : .88,fam?'#628ab2':teal,1,fam ? -.8+.8*S(255,273) : .84,.8-.75*turn,4+4*pat)}
{!fam?<g transform="translate(119 380) rotate(-6)"><rect width="96" height="112" fill={cream}/><circle cx="52" cy="31" r="16" fill="#dcaa48"/><path d="M15 63H80M15 73H80M15 83H60" stroke="#9f9381" strokeWidth="3"/></g>:<>
{person(438,330,1.06,'#a57790',2,-1+S(241,263),.45-.4*turn,-6+turn*6)}

<g transform={`translate(166 397) rotate(${13-reach*66})`}>
 <path d="M-20 0Q-14 -30 12 -17Q22 -7 20 25L14 83Q1 89 -13 83Z" fill="#a18a63"/>
 <path d="M-13 82Q-1 87 14 82L14 105Q11 127 3 137Q-5 143 -8 136L-12 113Q-18 124 -23 120Q-26 116 -20 106Z" fill="url(#palmTone)"/>
 <path d="M-3 137L-5 122M3 134L3 121" stroke="#ad7058" opacity=".53" fill="none"/>
</g></>}
<rect x="-15" y="486" width="570" height="60" rx="23" fill="#947254"/>
{fam&&<>
<path d="M-20 535H560V730H-20Z" fill="#785035"/><path d="M-20 535H560V713H-20Z" fill="#b78a5d"/>
<path d="M0 537H540M0 712H540" stroke="#dfb68a" strokeWidth="4"/>
{[76,413,264].map((x,j)=><g key={j} transform={`translate(${x} ${j===2?663:590})`}><ellipse rx="50" ry="17" fill={cream}/><rect x="-31" y="-43" width="62" height="46" rx="14" fill="#edddbc"/><ellipse cy="-38" rx="30" ry="11" fill="#fff5d9"/><ellipse cy="-36" rx="25" ry="8" fill="#99532d"/></g>)}
<path d="M-50 1400L55 933Q141 802 265 957Q384 804 485 935L580 1400Z" fill="#3a4648"/>
<path d="M266 963L269 1350" stroke="#293234" strokeWidth="15"/>
</>}</g>
{phone&&<rect width="540" height="960" fill="#263241" opacity=".48"/>}
{!fam?<g transform={`translate(${270+step*4} ${py}) rotate(${phone?4+S(164,184)*9:-6+offer*5+down*4+step}) scale(${phone?1:.68+.28*down})`}>
{[-1,1].map(n=><g key={n} transform={`scale(${n} 1)`}><path d={`M${w-9} 176 Q${w+22} 142 ${w+27} 187L${w+52} 277L${w-17} 310L${w-52} 222Z`} fill={shade}/><path d={`M${w-32} 277L${w+55} 247L390 970H152Z`} fill={phone?'#476578':'#63818b'}/></g>)}
{phone?<g><rect x="-105" width="210" height="365" rx="25" fill="#262b30"/><rect x="-96" y="9" width="192" height="346" rx="19" fill="#edf1ee"/><rect x="-34" y="14" width="68" height="9" rx="5" fill={ink}/><rect x="-96" y="44" width="192" height="50" fill="#284f66"/><g textAnchor="middle" fontWeight="700"><text y="75" fontSize="15" fill="white">HASIL SELEKSI</text><circle cy="146" r="22" fill="#b95a49"/><path d="M-8 138L8 154M8 138L-8 154" stroke="white" strokeWidth="4"/><text y="205" fontSize="19" fill={ink}>Mohon maaf,</text><text y="231" fontSize="16" fill={ink}>Anda belum lolos</text><text y="252" fontSize="16" fill={ink}>seleksi PTN.</text></g></g>:<g>
<rect x="-147" y="-5" width="294" height="371" rx="4" fill="#986149"/><rect x="-140" width="280" height="359" fill="#fff5dc"/>
<text y="44" textAnchor="middle" fill={teal} fontWeight="800" fontSize="23">RAPOR SEKOLAH</text>
<path d="M-118 59H118" stroke={teal} strokeWidth="2"/><rect x="-119" y="74" width="238" height="31" fill="#dae0cd"/>
{['Mata pelajaran','Matematika','Bahasa Indonesia','IPA','IPS','Bahasa Inggris'].map((a,j)=><g key={a} transform={`translate(0 ${96+j*38})`} fontSize="15" fontWeight={j?500:700} fill="#50463a"><text x="-110">{a}</text><text x="93" textAnchor="middle">{['Nilai',76,80,78,79,77][j]}</text><path d="M-118 10H118" stroke="#c9bda6"/></g>)}
<path d={`M140 359L${140-wrist*36} 359L140 ${359-wrist*38}Z`} fill="#e0cba9"/></g>}
{[-1,1].map(n=><g key={n} transform={`scale(${n} 1) translate(${w+7} ${219+8*n-(phone?S(148,161)*9:wrist*17+smoothPage*(n>0?24:7))}) rotate(${-21-(phone?0:wrist*11)})`}>
<path d="M-16 49Q-20 20 -18 -20L-15 -41Q-9 -57 5 -52Q18 -48 18 -27L20 36Q14 55 -16 49Z" fill="url(#palmTone)"/><path d="M-11 -24Q-14 -47 0 -47Q13 -46 11 -23Q1 -16 -11 -24" fill="#efbf9d"/></g>)}</g>:
<g transform={`translate(270 ${1045-look*477})`}>
{/* Two hands settle at the same contact point, with a single contour per palm. */}
<g transform={`translate(${-37*(1-S(275,303))} 6) rotate(-8)`}>
 <path fill="url(#cuffTone)" d="M-357 466L-187 92Q-162 41 -92 10L-42 67L-144 466Z"/>
 <path fill="#bd8263" d="M-106 18Q-87 -21 -38 -27L19 -42Q38 -44 46 -22L77 37Q65 77 -23 72L-67 83Z"/>
</g>
<g transform={`translate(${37*(1-S(275,303))} -5) rotate(8)`}>
 <path fill="url(#cuffTone)" d="M368 466L201 99Q157 40 83 7L38 69L152 466Z"/>
 <path fill="url(#palmTone)" d="M103 19Q71 -23 39 -25L-19 -23Q-44 -20 -65 -6Q-77 3 -66 12Q-78 24 -63 34Q-65 49 -48 52Q-43 64 -24 63L26 60L66 78Z"/>
 <path d="M-67 12Q-46 4 -22 3M-64 34Q-40 24 -16 24M-48 52L-15 44" stroke="#aa6f53" opacity=".56" strokeWidth="2.1" fill="none" strokeLinecap="round"/>
 <path fill="#eab190" transform={`rotate(${-7*S(294,310)} 28 -12)`} d="M53 -16Q30 -37 -2 -46Q-28 -51 -29 -37Q-29 -27 -10 -23L15 -7Q32 4 53 -16Z"/>
</g></g>}
</svg>
};
