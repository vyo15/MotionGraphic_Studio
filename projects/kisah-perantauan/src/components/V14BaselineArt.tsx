import React from 'react';
import {Art,Letter,Photo,Phone} from './Art';
import {Label} from './V14Art';
// Vector reconstruction from the supplied V14 review movie. No video or raster background.
export const Desk=()=> <Art w={1080} h={1920}>
 <rect x="-900" y="-900" width="3300" height="3800" fill="#b6aa94"/>
 <path d="M1300 -900H2400V900L1300 812Z" fill="#a99c86"/>
 <rect x="78" y="-35" width="650" height="445" fill="#83958b"/><rect x="90" y="-22" width="626" height="423" fill="#a8bcb4"/>
 {[0,1,2,3].map((i)=><g key={i}><rect x={91+i*159} y={46+(i%2)*55} width="110" height={342-(i%2)*55} fill="#81978e"/>{Array.from({length:18},(_,k)=><rect key={k} x={110+i*159+(k%3)*30} y={65+(i%2)*55+Math.floor(k/3)*43} width="15" height="19" fill="#e5e4bc"/>)}</g>)}
 <path d="M393 -30V409M78 17H728" stroke="#7d897e" strokeWidth="14"/><path d="M-70 -55H78L133 460H-90Z M713 -55H920L913 460H710Z" fill="#dfd1b3"/>
 <path d="M702 705L1020 705 1170 821H685Z" fill="#c8c9b8"/><path d="M760 654H1065L1110 708H785Z" fill="#eee6d0"/>
 <path d="M-900 812L1300 812 2400 1200V2900H-900Z" fill="#b99167"/>
 {Array.from({length:20},(_,i)=><path key={i} d={`M-900 ${855+i*105}L2400 ${838+i*110}`} stroke="#96714f" strokeWidth="2.1" opacity=".31"/>)}
 <g transform="translate(201 905)"><ellipse cy="27" rx="52" ry="14" fill="#7b6148" opacity=".15"/><path d="M-48 0V31Q0 57 48 31V0Z" fill="#c09a62"/><ellipse rx="48" ry="18" fill="#ead2a0"/><ellipse rx="28" ry="9" fill="#ac8855"/><path d="M3 -12L30 -16 46 -2 22 4Z" fill="#f1e1b7"/></g>
 </Art>;
export const PhotoV14=()=> <Art w={175} h={240}><path d="M0 0H175V216H0Z" fill="#6e5947"/><svg x="8" y="8" width="159" height="208" viewBox="0 0 160 215" preserveAspectRatio="none"><Photo/></svg><path d="M0 200H175V240H0Z" fill="#77614a"/><path d="M0 200H175V213H0Z" fill="#a1886c"/></Art>;
export const ParcelV14:React.FC<{mailer?:boolean;label?:boolean}>=({mailer=false,label=true})=><Art w={540} h={400}><path d="M12 326H526L540 394H1Z" fill="#74563b" opacity=".18"/><path d="M27 15H433L535 268H0Z" fill={mailer?'#b9c4bf':'#d4af7c'}/><path d="M0 268H535V382H0Z" fill={mailer?'#94a7a5':'#bc9465'}/><path d="M239 15H294L353 268H276Z" fill="#e8c99a" opacity={mailer?0:.7}/>{label&&<g transform="matrix(1.12 0 .19 1.08 93 49)"><svg width="160" height="118" viewBox="0 0 160 118"><Label/></svg></g>}</Art>;
export const MoneyV14=()=> <Art w={350} h={155}>{[{x:52,y:4,r:-5,c:'#83aec4',n:'50.000'},{x:105,y:43,r:9,c:'#94b78c',n:'20.000'},{x:3,y:65,r:-8,c:'#c8c9bb',n:'2.000'}].map((b,i)=><g key={i} transform={`translate(${b.x} ${b.y}) rotate(${b.r})`}><rect width="230" height="74" rx="2" fill={b.c} stroke="#7d887e" strokeWidth="2"/><rect x="5" y="5" width="220" height="64" fill="none" stroke="#6e8278" strokeWidth="1"/><ellipse cx="36" cy="36" rx="23" ry="27" fill="#74887f" opacity=".5"/><circle cx="36" cy="26" r="9" fill="#596f69"/><path d="M19 51Q20 33 36 34Q53 34 54 51" fill="#596f69"/><text x="62" y="14" fontSize="9" fill="#5a6d65">BANK INDONESIA</text><text x="220" y="40" textAnchor="end" fontSize="27" fontWeight="700" fill="#4e6d62">{b.n}</text><path d="M66 49H217M66 56H198" stroke="#71877b" strokeWidth="1"/><text x="217" y="65" fontSize="9" textAnchor="end" fill="#5a6d65">RUPIAH</text></g>)}</Art>;
export const ClosedWallet=()=> <Art w={230} h={125}><path d="M14 32L195 19 222 99 27 120Z" fill="#544538" opacity=".23"/><path d="M9 18L192 8 219 88 24 105Z" fill="#695143"/><path d="M19 26L187 17 204 80 30 92Z" fill="#48382f" stroke="#a18061" strokeWidth="3"/></Art>;
export const RestLetter=()=> <Art w={380} h={245}><path d="M10 208L315 208 355 237 18 237Z" fill="#765f45" opacity=".2"/><path d="M85 7H365L312 229H5Z" fill="#42667b"/><g transform="matrix(.86 0 -.23 .55 111 9)"><svg width="320" height="380" viewBox="0 0 320 380"><Letter/></svg></g></Art>;
export const RoomV14:React.FC<{lux:boolean}>=({lux})=><Art w={1080} h={1920}>
 <rect x="-500" y="-500" width="2200" height="3000" fill={lux?'#e0d3b9':'#b9af9c'}/>
 <path d="M-500 -500H1600V230H1080L55 260 -500 110Z" fill="#a99b84"/>
 <path d="M-500 110L55 260V1190L-500 1430Z" fill={lux?'#c4b49a':'#a79e8d'}/>
 <path d="M-500 1430L55 1190H1080L1600 1430V2500H-500Z" fill="#b8946f"/>
 {Array.from({length:12},(_,i)=><path key={i} d={`M-500 ${1250+i*86}H1600`} stroke="#917354" opacity=".22" strokeWidth="2"/>)}
 <rect x={lux?435:346} y={lux?333:410} width={lux?550:397} height={lux?480:480} fill="#75847b"/>
 <rect x={lux?451:362} y={lux?349:426} width={lux?518:365} height="448" fill="#a9beb3"/>
 {[0,1,2].map(i=><g key={i} transform={`translate(${(lux?470:371)+i*(lux?163:120)} ${lux?376:450})`}><rect y={i%2*39} width={lux?126:94} height={265-i%2*39} fill="#85998f"/>{Array.from({length:15},(_,k)=><rect key={k} x={12+k%3*(lux?34:25)} y={15+Math.floor(k/3)*43+i%2*39} width="15" height="20" fill="#e5e1bc"/>)}</g>)}
 <path d={lux?'M710 349V797M451 548H969':'M544 426V874M362 635H727'} stroke="#7d8c81" strokeWidth="12"/>
 {lux?<><rect x="451" y="570" width="518" height="227" fill="#9ca392"/><path d="M710 570V797" stroke="#7d8c81" strokeWidth="10"/><path d="M405 319H1019" stroke="#8e806d" strokeWidth="11"/><path d="M425 326H456V822H412Z M965 326H1011V822H963Z" fill="#a59f8f"/><path d="M436 327V820M987 327V820" stroke="#807e70" strokeWidth="5"/><path d="M95 430H366V890H95Z" fill="#c4b69f"/><path d="M124 430V890M193 430V890M263 430V890M331 430V890" stroke="#a89981" strokeWidth="4"/><rect x="183" y="551" width="135" height="172" fill="#796e5d"/><rect x="192" y="560" width="117" height="154" fill="#e9ddbe"/><circle cx="247" cy="606" r="30" fill="#cfa774"/><path d="M195 710L242 637 305 710Z" fill="#85998a"/></>:null}
 {lux?<><path d="M-65 1060H385L420 1455H-65Z" fill="#887761"/><path d="M-65 1043H385L420 1325H-65Z" fill="#a4b6aa"/><path d="M-65 1043H385L392 1113H-65Z" fill="#e8e4d2"/><path d="M-65 1258H410V1325H-65Z" fill="#d5d8c6"/><path d="M420 1160L540 1153 550 1425H420Z" fill="#a38665"/><rect x="437" y="1181" width="97" height="67" fill="#c0a080"/><path d="M488 1158V1030" stroke="#a48b68" strokeWidth="8"/><rect x="450" y="976" width="76" height="74" fill="#e1c38e"/><path d="M469 1390H793L955 1760H397Z" fill="#ece3cd"/><path d="M490 1414H780L921 1737H431Z" fill="#c8c6b5"/>{Array.from({length:12},(_,i)=><path key={i} d={`M${488-i*5} ${1427+i*27}H${786+i*11}`} stroke="#dcd9c9" strokeWidth="5"/>)}<path d="M685 1010H1022L1075 1075H648Z" fill="#b19875"/><path d="M648 1075H1075V1100H648Z" fill="#92765c"/><path d="M674 1100V1400M1040 1100V1380" stroke="#746b5c" strokeWidth="17"/><path d="M920 1100H1030V1150H920Z" fill="#a98d6d"/></>:<>{[false,true].map((right)=> <g key={String(right)} transform={right?'translate(1080 0) scale(-1 1)':undefined}><path d="M-35 1162H411L425 1735 -35 1785Z" fill="#8b7963"/><path d="M-35 1135H411L425 1575 -35 1640Z" fill="#a3b6ab"/><path d="M0 1135H382L398 1227H-20Z" fill="#eae4d2"/><path d="M-35 1532L424 1470V1575L-35 1640Z" fill="#d0d9c9"/></g>) }</>}
 </Art>;
export const PhoneRings:React.FC<{opacity:number}>=({opacity})=><Art w={360} h={490}><path d="M39 143Q10 215 39 287M54 157Q32 215 54 273M321 143Q350 215 321 287M306 157Q328 215 306 273" fill="none" stroke="#ead7ab" strokeWidth="4" opacity={opacity}/></Art>;
export {Phone};
// Right-side parcels share one editable group; their individual shapes remain vector source.
export const RightParcels=()=> <Art w={370} h={710}>
 <svg x="0" y="114" width="300" height="210" viewBox="0 0 540 400" preserveAspectRatio="none"><ParcelV14 label={false}/></svg>
 <svg x="30" y="0" width="265" height="180" viewBox="0 0 540 400" preserveAspectRatio="none"><ParcelV14/></svg>
 <svg x="20" y="510" width="350" height="200" viewBox="0 0 540 400" preserveAspectRatio="none"><ParcelV14 mailer/></svg>
 </Art>;
export const CrampedRoom=()=> <Art w={1080} h={1920}>
 <rect x="-80" y="-80" width="1240" height="2080" fill="#a79c87"/>
 <path d="M10 8L958 18 891 1250H82Z" fill="#bfb39b"/>
 <path d="M82 1250H891L1150 1690V2000H-100V1680Z" fill="#b99167"/>
 {Array.from({length:9},(_,i)=><path key={i} d={`M-100 ${1280+i*80}H1180`} stroke="#9a7654" strokeWidth="2" opacity=".28"/>)}
 <path d="M208 256L764 263 748 744H228Z" fill="#797b6e"/><path d="M230 279L743 283 731 739H240Z" fill="#a9beb6"/>
 {[0,1,2,3].map(i=><g key={i}><rect x={251+i*106} y={510+(i%2)*40} width="83" height={208-(i%2)*40} fill="#84998e"/>{Array.from({length:15},(_,k)=><rect key={k} x={262+i*106+(k%3)*22} y={530+(i%2)*40+Math.floor(k/3)*34} width="12" height="15" fill="#e4e0ba"/>)}</g>)}
 <path d="M489 275V742M226 497H746" stroke="#7f8a7e" strokeWidth="12"/>
 {[false,true].map(right=><g key={String(right)} transform={right?'translate(1080 0) scale(-1 1)':undefined}>
  <path d="M93 1062H413L347 1772H-65V1320Z" fill="#806b55"/>
  <path d="M93 1062H413L347 1570H-65V1220Z" fill="#b1c2b6"/>
  <path d="M54 1149H399L353 1391H-65V1215Z" fill="#9d9987"/>
  <path d="M88 1034H371L356 1109H67Z" fill="#e0d4b8"/><path d="M88 1034H371L354 1076H67Z" fill="#f1e6d1"/>
  <path d="M-65 1391H353L347 1570H-65Z" fill="#aebeb2"/>
 </g>)}
 </Art>;
