import React from 'react';
import {Interactive} from 'remotion';
import {OrganicDirectedCharacter} from './pov/OrganicFemaleCharacter';
import {chromaticMaterialTones,worldLight,receiverShadow,type Material} from './pov/shading.mjs';

const honey=worldLight({direction:{x:.62,y:.77},key:'#fff1c6',shade:'#625766',bounce:'#d1a17b',strength:1,fill:.30,spread:.57});
const cloud=worldLight({direction:{x:-.45,y:.88},key:'#d8e4dd',shade:'#48556a',bounce:'#ba8d74',strength:.96,fill:.29,spread:.60});
const E=(f:number,a:number,b:number)=>{const t=Math.max(0,Math.min(1,(f-a)/(b-a)));return t*t*(3-2*t);};
const Blink=(f:number,at:number)=>Math.max(0,1-Math.abs(f-at)/4);
function Paint({id,base,mat,light=honey,vertical=false}:{id:string;base:string;mat:Material;light?:typeof honey;vertical?:boolean}){
 const c=chromaticMaterialTones(base,mat,light,{saturation:1.04});
 return <linearGradient id={id} x1="0%" y1="0%" x2={vertical?"9%":"96%"} y2={vertical?"100%":"84%"}><stop stopColor={c.highlight}/><stop offset=".22" stopColor={c.light}/><stop offset=".51" stopColor={c.base}/><stop offset=".78" stopColor={c.midShadow}/><stop offset="1" stopColor={c.form}/></linearGradient>;
}
function Contact({id,x,y,rx,ry,light=honey,h=6}:{id:string;x:number;y:number;rx:number;ry:number;light?:typeof honey;h?:number}){
 const a=receiverShadow({height:h,referenceDistance:145,world:light,receiverBase:'#644b3c',receiverMaterial:'wood',baseOpacity:.72});
 return <g><defs><radialGradient id={id}><stop stopColor={a.color} stopOpacity=".93"/><stop offset=".52" stopColor={a.color} stopOpacity=".51"/><stop offset="1" stopColor={a.color} stopOpacity="0"/></radialGradient></defs><ellipse cx={x} cy={y} rx={rx*.8} ry={ry*.70} fill={'url(#'+id+')'} opacity={.78}/><ellipse cx={x+a.dx} cy={y+a.dy} rx={rx} ry={ry} fill={'url(#'+id+')'} opacity={.47}/></g>;
}
function Plant({x,y,z=1,light=honey}:{x:number;y:number;z?:number;light?:typeof honey}){
 return <g transform={'translate('+x+' '+y+') scale('+z+')'}><defs><Paint id="plantLeaf" base="#3d6253" mat="fabric" light={light}/><Paint id="plantPot" base="#885c49" mat="ceramic" light={light}/></defs>
 <path d="M7 0C6-71-9-154-39-212M16-4C62-63 71-98 64-175M21-14C5-114 3-190 14-245M15-18C-20-46-70-79-93-141" stroke="#626553" strokeWidth="5" fill="none"/>
 <path d="M-22-165C-90-159-105-215-100-241C-58-222-34-205-22-165M4-157C-30-184-27-230 14-256C28-218 24-180 4-157M57-105C60-154 92-158 107-204C120-145 100-119 57-105M-15-66C-77-67-94-105-108-155C-65-141-44-107-15-66M11-102C26-143 57-152 70-181C78-127 41-110 11-102" fill="url(#plantLeaf)"/>
 <path d="M-42-14H70L59 63Q15 79-28 64Z" fill="url(#plantPot)"/><ellipse cx="14" cy="-14" rx="56" ry="12" fill="#6d4c3e"/><path d="M-34-17Q14-32 62-15" stroke="#aa7860" fill="none" strokeWidth="3" opacity=".6"/></g>;
}
function Room({view='front',light=honey}:{view?:'front'|'reply'|'alone'|'wait';light?:typeof honey}){
 const x=-10,shelf=696; // independent world locations must not drift when a shot changes
 return <g><defs><Paint id="plaster" base={view==='alone'?'#666e67':'#9d806a'} mat="paper" light={light}/><Paint id="furniture" base="#685044" mat="wood" light={light}/><Paint id="windowWood" base="#6c5944" mat="wood" light={light}/><Paint id="curtain" base="#c9a386" mat="fabric" light={light}/><Paint id="cushion" base="#576960" mat="fabric" light={light}/><linearGradient id="sky" x2=".25" y2="1"><stop stopColor="#6a999d"/><stop offset="1" stopColor="#bac3a4"/></linearGradient><linearGradient id="roomHaze" x2="1" y2=".35"><stop stopColor="#efc99b" stopOpacity=".22"/><stop offset="1" stopColor="#b58a76" stopOpacity="0"/></linearGradient></defs>
 <rect width="1080" height="1920" fill="url(#plaster)"/><defs><radialGradient id="sunwall"><stop stopColor="#f5cd96" stopOpacity=".28"/><stop offset=".61" stopColor="#d9ad82" stopOpacity=".07"/><stop offset="1" stopColor="#b98e74" stopOpacity="0"/></radialGradient></defs><ellipse cx={x+340} cy="465" rx="573" ry="552" fill="url(#sunwall)"/>
 <g transform={'translate('+x+' 0)'}><rect x="106" y="244" width="426" height="504" rx="14" fill="#594638" opacity=".38"/><rect x="114" y="229" width="432" height="510" rx="10" fill="url(#windowWood)"/><rect x="142" y="256" width="378" height="445" fill="url(#sky)"/>
 <path d="M142 571Q206 521 253 581Q308 515 352 579Q428 509 520 547V701H142Z" fill="#698278" opacity=".6"/><path d="M142 646L212 568 253 600 308 557 352 626 412 542 486 604 520 578V701H142Z" fill="#53685d" opacity=".62"/><path d="M311 256h11v445h-11zM142 463h378v11H142z" fill="#dec19a" opacity=".86"/><path d="M120 718H558L573 741H108Z" fill="#60483b"/><path d="M385 222Q473 232 562 213L549 750Q506 727 448 761Q429 737 396 754Q425 489 385 222Z" fill="url(#curtain)" opacity=".79"/><path d="M417 231Q444 482 415 740M452 226Q477 537 451 746M503 222Q520 513 490 744" fill="none" stroke="#7d5f50" strokeWidth="8" opacity=".15"/></g>
 <path d="M0 1068Q523 1139 1080 1007V1420H0Z" fill="#645046" opacity=".36"/><path d="M0 1010L1080 944V974L0 1040Z" fill="#5d5247" opacity=".35"/><path d="M0 1014L1080 950" stroke="#d1b18b" opacity=".19" strokeWidth="3"/><path d="M0 1103L1080 1030V1059L0 1141Z" fill="#685448" opacity=".55"/>
 <g transform={'translate('+shelf+' 0)'} opacity={view==='alone'?.70:.88}><path d="M0 721H404L435 748L1 766Z" fill="url(#furniture)"/><path d="M1 766L435 748V935L5 969Z" fill="#614a40"/><path d="M18 784L405 767V904L18 927Z" fill="#75564c"/><circle cx="280" cy="843" r="8" fill="#b58762"/><path d="M102 724L124 590H204L200 716Z" fill="#775653"/><path d="M116 720L137 608H189L186 718Z" fill="#b3997d"/><path d="M132 696Q155 658 179 675V698Z" fill="#837f68" opacity=".65"/><path d="M210 714L222 628H252L247 716Z" fill="#9a775a"/><path d="M252 716L258 611H285L289 712Z" fill="#607d75"/><path d="M292 714L306 653H328L320 712Z" fill="#9f855c"/></g>
 <path d="M-40 62H1090V218Q428 185-40 271Z" fill="#473e3a" opacity=".15"/><path d="M135 748L550 748L877 1082L415 1117Z" fill="#efce97" opacity=".10"/><path d="M-40 221H1110" stroke="#e2bb91" strokeWidth="4" opacity=".23"/><rect x="0" y="215" width="1080" height="955" fill="url(#roomHaze)" opacity=".45"/>
 </g>;
}
function Seat({x,y,z=1,light=honey}:{x:number;y:number;z?:number;light?:typeof honey}){
 return <g transform={'translate('+x+' '+y+') scale('+z+')'}>
 <defs><Paint id="seatMat" base="#576960" mat="fabric" light={light}/></defs><path d="M-144 316L-132 82Q-111 12-35 0H119Q153 14 158 64L160 322Z" fill="#564b45"/>
 <path d="M-128 314L-116 78Q-97 26-32 18H109Q137 31 140 70L140 314Z" fill="url(#seatMat)"/>
 <path d="M-115 277Q-12 250 138 274M-103 79Q-71 43-31 43H108" fill="none" stroke="#b9b59a" strokeOpacity=".22" strokeWidth="2"/><path d="M-140 312Q-93 296 5 297L145 300Q161 308 159 338L150 351L-143 353Z" fill="url(#seatMat)"/><path d="M-137 331Q3 319 151 330" stroke="#343f3b" opacity=".28" strokeWidth="4" fill="none"/></g>;
}
function Ceramic({x,y,z=1,night=false}:{x:number;y:number;z?:number;night?:boolean}){
 const light=night?cloud:honey;
 return <g transform={'translate('+x+' '+y+') scale('+z+')'}><defs><Paint id="ceramic" base={night?'#a2a48c':'#b8ad89'} mat="ceramic" light={light}/></defs><Contact id="cupContact" x={51} y={102} rx={144} ry={44} h={8} light={light}/>
 <ellipse cx="28" cy="94" rx="98" ry="26" fill="#8b8067"/><ellipse cx="29" cy="90" rx="97" ry="25" fill="url(#ceramic)"/><ellipse cx="27" cy="89" rx="72" ry="16" fill="none" stroke="#685e54" strokeOpacity=".38" strokeWidth="2.8"/>
 <path d="M73 0C121-8 139 24 122 47Q101 66 69 58L69 44Q98 48 109 36Q118 15 71 15Z" fill="url(#ceramic)"/>
 <path d="M-38-17L-29 62Q-19 86 17 87Q52 91 67 68L80-17Z" fill="url(#ceramic)"/>
 <ellipse cx="21" cy="-17" rx="60" ry="20" fill="url(#ceramic)"/><ellipse cx="21" cy="-17" rx="49" ry="13" fill="#665044"/><ellipse cx="21" cy="-14" rx="42" ry="9" fill="#92684f"/></g>;
}
function Table({y=1048,night=false,overhead=false}:{y?:number;night?:boolean;overhead?:boolean}){
 const light=night?cloud:honey;
 return <g><defs><Paint id="walnut" base={night?'#5a4a40':'#775444'} mat="wood" vertical light={light}/><Paint id="walnutSide" base="#5d4336" mat="wood" vertical light={light}/><linearGradient id="captionReceiver" x2=".05" y2="1"><stop stopColor={night?'#27333d':'#382820'} stopOpacity="0"/><stop offset=".60" stopColor={night?'#29343b':'#392e29'} stopOpacity=".50"/><stop offset="1" stopColor={night?'#1d2b31':'#352a26'} stopOpacity=".77"/></linearGradient></defs>
 <path d={overhead?'M0 0H1080V1920H0Z':'M0 '+(y+40)+'L1080 '+(y-33)+'V1920H0Z'} fill="url(#walnut)"/>
 {Array.from({length:15},(_,i)=><path key={i} d={overhead?'M-30 '+(i*147-40)+'Q530 '+(i*147+105)+' 1140 '+(i*147+1):'M-120 '+(y+73+i*53)+'Q520 '+(y+40+i*61)+' 1180 '+(y-5+i*67)} fill="none" stroke={i%3===0?'#e6ba8a':'#3b2927'} opacity={i%3===0?.22:.14} strokeWidth={i%3===0?2.2:1.8}/>)}
 <path d={overhead?'M0 1700L1080 1610V1920H0Z':'M0 1647L1080 1583V1920H0Z'} fill="url(#walnutSide)" opacity=".88"/><path d={overhead?'M0 1693L1080 1604':'M0 1641L1080 1577'} stroke="#a37c57" strokeWidth="3" opacity=".38"/>
 <path d="M0 1320H1080V1920H0Z" fill="url(#captionReceiver)"/></g>;
}
function Journal({x,y,z=1,angle=0}:{x:number;y:number;z?:number;angle?:number}){
 return <g transform={'translate('+x+' '+y+') rotate('+angle+') scale('+z+')'}>
 <defs><Paint id="journal" base="#516759" mat="fabric"/><Paint id="pages" base="#d1bc97" mat="paper"/></defs><Contact id="journalCast" x={290} y={337} rx={277} ry={72} h={7}/>
 <path d="M13 22H470Q487 27 486 42L480 315Q464 340 436 331L29 320Q9 318 12 302Z" fill="#4e3d32"/>
 <path d="M26 30L474 29L468 305Q447 324 427 318L38 306Z" fill="url(#pages)"/>
 <path d="M23 14Q142-2 242 18Q353 3 471 12L459 299Q343 286 246 307Q133 287 30 294Z" fill="url(#pages)" stroke="#c6b88e" strokeWidth="3"/>
 <path d="M238 20Q245 91 245 305" stroke="#846855" strokeWidth="3" fill="none" opacity=".42"/>
 <g data-qa-track="S02 - Isi pembukuan">{Array.from({length:8},(_,i)=><path key={i} d={'M61 '+(69+i*24)+'Q145 '+(62+i*24)+' 219 '+(73+i*24)+' M269 '+(73+i*24)+'Q353 '+(62+i*24)+' 433 '+(68+i*24)} stroke="#8f7862" opacity={i<3?.42:.23} strokeWidth={i%2?2:3} fill="none"/>)}</g>
 <path d="M37 299Q149 289 246 307Q352 291 457 300L449 313Q373 311 246 321Q114 313 47 313Z" fill="url(#journal)"/>
 </g>;
}
function Bag({x,y,z=1,angle=0}:{x:number;y:number;z?:number;angle?:number}){
 return <g transform={'translate('+x+' '+y+') rotate('+angle+') scale('+z+')'}><defs><Paint id="bag-cloth" base="#405a5a" mat="fabric"/><Paint id="bag-top" base="#6d7965" mat="fabric"/></defs><Contact id="bag-ao" x={136} y={302} rx={191} ry={64} h={15}/>
 <path d="M72 58Q58 5 104-10Q162-28 197 9Q214 26 204 74" fill="none" stroke="#465f5b" strokeWidth="25"/>
 <path d="M27 72Q72 21 137 29Q222 21 248 80L260 278Q240 313 180 305L50 298Q17 290 13 262Z" fill="url(#bag-cloth)"/>
 <path d="M54 153Q119 137 219 161L227 260Q215 281 178 277L55 261Z" fill="url(#bag-top)"/>
 <path d="M58 163Q132 149 214 171M34 91Q116 66 212 91" fill="none" stroke="#9b9a77" strokeWidth="4" opacity=".71"/>
 <path d="M74 159L69 184M201 168L194 186" stroke="#cbb48b" strokeWidth="4"/></g>;
}
function FoldedTextile({x,y,z=1,angle=0}:{x:number;y:number;z?:number;angle?:number}){
 return <g transform={'translate('+x+' '+y+') scale('+z+') rotate('+angle+')'}><defs><Paint id="textile" base="#757c62" mat="fabric"/></defs>
 <Contact id="textileAO" x={114} y={65} rx={150} ry={45}/><path d="M-6 15Q109-3 214 4L237 52Q165 85 16 70Z" fill="#515c50"/><path d="M-8 9Q93-13 207 0L228 45Q129 69 10 62Z" fill="url(#textile)"/><path d="M22 15Q96 17 151 13M31 43Q85 28 99 34M188 5Q147 33 193 47" fill="none" stroke="#e1ccaa" strokeWidth="2.4" opacity=".30"/></g>;
}
function PhotoPrintProof({active,children}:{active:boolean;children:React.ReactNode}){return active?<g data-qa-track="S05 - Figur dalam foto">{children}</g>:<g>{children}</g>}
export function Photo({near=false,cover=false}:{near?:boolean;cover?:boolean}){
 return <g transform={cover?"translate(314 468) rotate(-9 236 264) scale(.88)":near?"translate(477 1094) skewX(-12) rotate(-9 236 264) scale(.61 .40)":"translate(288 524) rotate(-9 236 264) scale(1.05)"}>
 <defs><Paint id="photoPaper" base="#d6c8a5" mat="paper" light={cloud}/><linearGradient id="photoGarden" x2=".25" y2="1"><stop stopColor="#a5af8b"/><stop offset=".52" stopColor="#67796f"/><stop offset="1" stopColor="#425956"/></linearGradient><clipPath id="photoCrop"><rect x="34" y="37" width="405" height="402" rx="7"/></clipPath></defs>
 {near&&<Contact id="photoEdgeAO" x={234} y={523} rx={284} ry={34} h={1} light={cloud}/>} <Contact id="photoAO" x={249} y={433} rx={322} ry={147} h={9} light={cloud}/>
 <path d="M5 8H473V527L12 539Z" fill="#313837" opacity=".52"/><rect width="468" height="528" rx="12" fill="url(#photoPaper)"/>
 <g clipPath="url(#photoCrop)"><rect x="34" y="37" width="405" height="402" fill="url(#photoGarden)"/><path d="M43 439V208Q42 67 240 84Q432 86 429 251V452" stroke="#e6d0a1" strokeWidth="24" fill="none" opacity=".63"/>
 {[[55,111],[86,138],[115,102],[385,126],[414,158],[365,162],[67,302],[401,304]].map(([x,y],i)=><g key={i} opacity=".78"><path d={'M'+x+' '+y+'q-34-23-21-42q35-4 32 24q16-41 34-26q4 30-21 44z'} fill={i%2?'#71835e':'#9a9970'}/><circle cx={x+6} cy={y-8} r={i%2?8:12} fill={i%2?'#d8a886':'#e4c9a5'}/></g>)}
 <PhotoPrintProof active={!near&&!cover}><path d="M139 444Q160 358 180 312Q186 281 201 269H246Q267 289 273 318L305 444" fill="#cfc1a4"/><path d="M199 240Q207 213 230 214Q259 215 261 249Q258 275 227 290Q206 276 199 240Z" fill="#887777"/><path d="M204 246Q207 209 236 211Q261 216 268 249L290 333Q253 329 236 347Q208 327 185 333Z" fill="#ddd4b9" opacity=".92"/><path d="M229 220Q222 272 205 323Q224 326 236 347Q260 282 244 222Z" fill="#f1e4bf" opacity=".42"/><path d="M192 345Q236 354 278 340" stroke="#b7ab8c" fill="none" opacity=".43" strokeWidth="2"/>
 {/* A second person is compositionally cropped and faceless, with no implication about their identity. */}
 <path d="M305 443Q297 374 321 313Q339 290 370 294L411 309Q443 328 458 437Z" fill="#475552"/><path d="M370 295L350 317L381 345L401 308Z" fill="#b6b9a4" opacity=".66"/><path d="M379 329L390 342L381 389L369 355Z" fill="#3a4d4a"/><path d="M348 261Q343 231 367 225Q393 222 406 247Q410 277 382 297Q357 290 348 261Z" fill="#7c635c"/><path d="M344 251Q343 225 374 222Q410 223 411 254L404 263Q395 237 386 243Q362 244 349 264Z" fill="#383c3e"/></PhotoPrintProof>
 <path d="M35 38L120 38L440 375V438H419Z" fill="#f2e5b9" opacity=".08"/></g>
 <path d="M29 34H443V443H29Z" stroke="#b1a68d" strokeWidth="3" fill="none"/>
 </g>;
}


function TeaTrace({x,y,scale=1}:{x:number;y:number;scale?:number}){
 return <g transform={'translate('+x+' '+y+') scale('+scale+')'}><ellipse cx="0" cy="0" rx="65" ry="22" fill="none" stroke="#ba9169" strokeWidth="4" opacity=".27"/><path d="M-62 2Q-40 24 29 18" stroke="#49342b" strokeWidth="3" fill="none" opacity=".30"/><path d="M79-14l41 8-2 9-42-5z" fill="#817363"/><path d="M85-13l30 6" stroke="#d1b292" strokeWidth="2" opacity=".45"/></g>;
}
function HouseholdPapers({close}:{close:boolean}){
 const z=close?1.15:1;
 return <g transform={'translate('+(close?633:662)+' '+(close?274:337)+') rotate(10) scale('+z+')'}>
 <defs><Paint id="obligation-paper" base="#cabc9b" mat="paper"/><Paint id="obligation-envelope" base="#b88e65" mat="paper"/></defs>
 <Contact id="school-papers-cast" x={95} y={144} rx={117} ry={24} h={1}/>
 <path d="M-10 24L180 22L193 148L-2 156Z" fill="url(#obligation-envelope)"/>
 <path d="M-7 27L91 85L181 26M-2 150L60 72M192 147L127 69" fill="none" stroke="#886745" strokeWidth="2.8" opacity=".57"/>
 {[0,1].map(i=><g key={i} transform={'translate('+(i*34)+' '+(-30-i*18)+') rotate('+(-14+i*10)+')'}><path d="M0 2H141V112H0Z" fill="#6e5846" opacity=".47"/><path d="M0 0H141V107H0Z" fill="url(#obligation-paper)"/><path d="M10 14H104M10 44H116M10 56H106M10 68H112M10 82H88" stroke="#82745e" strokeWidth="2" opacity=".55"/><path d="M9 89H132" stroke="#956658" strokeWidth="3" opacity=".43"/></g>)}
 </g>;
}

function NarratorNear(){
 return <g opacity=".99"><defs><Paint id="nearCloth" base="#496369" mat="fabric"/><Paint id="nearHair" base="#413936" mat="hair"/><Paint id="nearNeck" base="#b78975" mat="skin"/></defs>
 <path d="M1080 547Q1014 600 1001 687Q966 756 933 776L957 874L1080 922Z" fill="url(#nearNeck)"/>
 <path d="M1080 469Q1011 477 975 549Q946 599 970 685Q989 699 1007 676Q1016 628 1043 618L1080 616Z" fill="url(#nearHair)"/>
 <path d="M1080 833Q1007 790 945 794Q874 815 846 875Q826 939 833 1004L867 1226L1080 1293Z" fill="url(#nearCloth)"/>
 <path d="M1048 838Q997 822 943 822Q886 861 872 920" stroke="#72908b" strokeWidth="11" opacity=".15" fill="none" strokeLinecap="round"/></g>;
}
function TagProof({n,children}:{n:number;children:React.ReactNode}){return n===0?<g data-qa-track="S02 - Catatan ibu">{children}</g>:n===1?<g data-qa-track="S02 - Catatan sekolah">{children}</g>:<g data-qa-track="S02 - Catatan tabungan">{children}</g>;}
function WorkTags({close}:{close:boolean}){
 const tags=[[['Ibu'],'#856757'],[['Sekolah','adik'],'#647969'],[['Tabungan','nikah'],'#9d765c']] as const;
 return <g transform={close?'translate(166 944) rotate(-8)':'translate(201 987) rotate(-8) scale(.85)'}>
 <defs><Paint id="tag-paper" base="#c9ab83" mat="paper"/></defs>
 {tags.map(([title,mark],i)=><g key={title.join(',')} transform={'translate('+(i*224)+' '+(i%2*20)+') rotate('+(i===0?-5:i===1?2:8)+' 99 40)'}>
 <Contact id={'home-tags-'+i} x={110} y={102} rx={122} ry={28} h={3}/>
 <path d="M1 3H201L204 106H0Z" fill="#473b31" opacity=".50"/><path d="M0 0H199L202 101H1Z" fill="url(#tag-paper)"/>
 <path d="M1 14H199" stroke="#efcb9d" opacity=".58" strokeWidth="3"/>
 <path d="M13 88H186" stroke={mark} opacity=".62" strokeWidth={i===2?3:5} strokeDasharray={i===2?'4 9':undefined}/>
 <TagProof n={i}><text x="13" y="43" fill="#4d3a32" fontFamily="MG Inter" fontSize="36" fontWeight="720">{title.map((line,j)=><tspan key={line} x="13" dy={j===0?0:37}>{line}</tspan>)}</text></TagProof>
 </g>)}
 </g>;
}
function NightWindow(){
 return <g transform="translate(39 265)"><defs><Paint id="nightframe" base="#554840" mat="wood" light={cloud}/><linearGradient id="nightsky" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#385762"/><stop offset=".64" stopColor="#849c94"/><stop offset="1" stopColor="#c0a390"/></linearGradient><linearGradient id="nightwall" x1="0" y1="0" x2="1" y2=".5"><stop stopColor="#526169"/><stop offset="1" stopColor="#777467"/></linearGradient></defs>
 <path d="M-39-265H1041V873H-39Z" fill="url(#nightwall)"/><path d="M-39 668L1041 636V879H-39Z" fill="#465052" opacity=".40"/>
 <path d="M-22 -12H643V525H-22Z" fill="#374c4e" opacity=".52"/>
 <path d="M-10 0H619V501H-10Z" fill="url(#nightframe)"/><rect x="13" y="28" width="578" height="442" fill="url(#nightsky)"/>
 <path d="M13 374Q163 317 251 380Q376 327 591 397V471H13Z" fill="#577279" opacity=".65"/>
 <path d="M13 394L97 371 108 386 188 367 212 408 313 388 371 410 448 382 492 388 591 419V471H13Z" fill="#485f63" opacity=".60"/>
 <path d="M13 430h578M379 28v444" fill="none" stroke="#b0ab8f" strokeWidth="6" opacity=".58"/>
 <path d="M-24 487H631L655 506H-33Z" fill="#4b4a41"/><path d="M-27 509H633" stroke="#a08666" strokeWidth="3.5" opacity=".45"/>
 <path d="M676 230H1007L1023 277H692Z" fill="#50574d"/><path d="M715 285H998V482H705Z" fill="#575c50" opacity=".52"/>
 <path d="M720 211L737 159H782L792 204Z" fill="#9d8170"/><path d="M929 229L949 172H981L978 224Z" fill="#657e74"/>
 </g>;
}

const FocusActor:React.FC<React.PropsWithChildren<{index:number}>>=({index,children})=>(index===0?<Interactive.G name="S01 - Orang yang diminta pergi" data-qa-track="S01 - Orang yang diminta pergi" style={{translate:'0px 0px',scale:1,rotate:'0deg'}}>{children}</Interactive.G>:(index===2?<Interactive.G name="S03 - Harapan menunggu" data-qa-track="S03 - Harapan menunggu" style={{translate:'0px 0px',scale:1,rotate:'0deg'}}>{children}</Interactive.G>:(index===3?<Interactive.G name="S04 - Satu pertanyaan" data-qa-track="S04 - Satu pertanyaan" style={{translate:'0px 0px',scale:1,rotate:'0deg'}}>{children}</Interactive.G>:(index===5?<Interactive.G name="S06 - Senyum yang tertahan" data-qa-track="S06 - Senyum yang tertahan" style={{translate:'0px 0px',scale:1,rotate:'0deg'}}>{children}</Interactive.G>:null))));
export const StoryArt:React.FC<{index:number;f:number}>=({index,f})=>{
 const responsibilityClose=index===1&&f>=237;
 if(index===1)return <svg width="1080" height="1920" viewBox="0 0 1080 1920" aria-label="Meja kerja">
  <g transform={responsibilityClose?'translate(-95 -110) scale(1.16)':undefined}><Table overhead/><path d="M0 0H229L0 911Z" fill="#ecc99a" opacity=".14"/><path d="M0 21L544 0L13 1103L0 970Z" fill="#f4ddae" opacity=".085"/>
  <Bag x={-121} y={255} z={1.17} angle={-13}/><FoldedTextile x={795} y={1051} z={1.48} angle={-13}/><Ceramic x={890} y={493} z={.91}/>
  <Interactive.G name="S02 - Yang ditanggung" data-qa-track="S02 - Yang ditanggung" style={{translate:'0px 0px',scale:1,rotate:'0deg'}}>
   <Journal x={350} y={575} z={1.03} angle={-11}/>
   <g transform="translate(560 1055) rotate(-11)"><Contact id="penAO" x={144} y={13} rx={153} ry={14} h={3}/><path d="M3 3H267L286 8L267 13H3Q-3 9 3 3Z" fill="#3a615c"/><path d="M17 4H244" stroke="#909d80" strokeWidth="3" opacity=".72"/><path d="M265 4L287 8L264 13Z" fill="#af886d"/></g>
  </Interactive.G>
  <HouseholdPapers close={false}/><WorkTags close={false}/>
  <g transform="translate(174 492) rotate(-14)"><Contact id="eraserCast" x={36} y={16} rx={43} ry={17}/><rect width="72" height="19" rx="5" fill="#9d715b"/><rect width="25" height="19" rx="4" fill="#dad0ab"/></g>
  </g>
 </svg>;
 if(index===4)return <svg width="1080" height="1920" viewBox="0 0 1080 1920" aria-label="Foto ilustrasi tanpa identitas">
  <Table night overhead/><path d="M0 406L1080 55V208L0 568Z" fill="#879e9a" opacity=".12"/><path d="M0 50L319 0L0 1054" fill="#9faaa0" opacity=".09"/><FoldedTextile x={941} y={801} angle={-24} z={1.05}/><Ceramic x={102} y={434} z={.77} night/>
  <Interactive.G name="S05 - Foto pernikahan" data-qa-track="S05 - Foto pernikahan" style={{translate:'0px 0px',scale:1,rotate:'0deg'}}><Photo/></Interactive.G>
  <path d="M0 1273Q394 1358 878 1255" fill="none" stroke="#ddbd92" strokeWidth="2" opacity=".1"/>
 </svg>;
 const close=index===3,alone=index===5,intro=index===0,wait=index===2,refusal=wait&&f>=283,question=close&&f>=89;
 const light=alone?cloud:honey;
 const recoil=E(f,13,75),refuse=E(f,288,354),lookBack=E(f,169,211),easeRelease=E(f,58,120),settle=E(f,close?110:142,close?205:211),lastThought=E(f,174,244);
 const main=alone?{x:264,y:300,z:1.92}:{x:209,y:333,z:1.66};
 const cut=alone?undefined:question?'translate(-132 -106) scale(1.24)':(refusal||close)?'translate(-68 -52) scale(1.12)':intro?'translate(-36 -30) scale(1.06)':undefined;
 const confidence=E(f,44,98)-E(f,142,235); const pose=alone?'forced':question?'hesitant':refusal?'disappointed':close?'worry':intro?'hesitant':'neutral';
 return <svg width="1080" height="1920" viewBox="0 0 1080 1920" aria-label={alone?'Narator menatap foto lalu menahan senyum':'Sudut mata duduk'}>
 <g transform={cut}>{alone?<NightWindow/>:<g><Room view="front" light={light}/></g>}
 <Seat x={main.x+main.z*173} y={main.y+main.z*226} z={main.z*.87} light={light}/>
 {!alone&&<g opacity=".88"><Plant x={1030} y={871} z={.96} light={light}/></g>}
 <FocusActor index={index}>
 <g transform={'translate('+main.x+' '+main.y+') scale('+main.z+')'}>
 {alone?<OrganicDirectedCharacter id="narator" person="brother" hair="short" shirt="#46656a" hairColor="#3b3735" skin="#bd907b" pants="#434d4d" shape={{faceWidth:1.04,faceLength:1.09}} world={light} depth={.96} mood={pose} faceQA="s06" turn={-16+8*easeRelease-4*lastThought} tilt={4-4*easeRelease+2*lastThought} nod={7-8*easeRelease+6*lastThought} gaze={-.72+.64*easeRelease-.28*lastThought} blink={Math.max(Blink(f,44),Blink(f,180))} posture={{mode:'seated',bodyLean:-7+9*easeRelease-5*lastThought,shoulderRotation:-5+3*easeRelease,weightShift:-3,breath:.8*E(f,78,102)-1.8*E(f,121,152)}} acting={{intensity:.11+.67*easeRelease-.50*lastThought,asymmetry:-.42+.24*lastThought,gazeY:.88-.53*easeRelease+.42*lastThought,upperLid:.12+.64*lastThought,lipLeft:.7*easeRelease,lipRight:-.62*lastThought}}/>:
 <OrganicDirectedCharacter id="pasangan" person="young" hair="shoulder" shirt="#9b625d" hairColor="#463731" skin="#c9977e" depth={1} shape={{faceLength:1.04,eyeSpacing:31,faceWidth:.94}} world={light} mood={pose} faceQA={intro?"s01":wait?"s03":"s04"}
 turn={question?-17+10*lookBack-6*settle:close?-13+4*settle:intro?11+6*recoil-7*lookBack:refusal?-9-7*refuse:12-3*settle}
 tilt={question?-5+6*lookBack+2*settle:intro?1+4*recoil-3*lookBack:refusal?3+5*refuse:2}
 nod={question?-3+8*settle:intro?1+5*recoil-6*lookBack:refusal?3+3*refuse:1-2*settle}
 gaze={question?-.40+.39*lookBack-.44*settle:close?-.64+.29*settle:intro?-.38-.43*recoil+.62*lookBack:refusal?-.35-.33*refuse:-.57+.27*confidence+.13*settle}
 blink={question?Math.max(Blink(f,108),Blink(f,212)):intro?Math.max(Blink(f,85),Blink(f,173)):wait?Math.max(Blink(f,76),Blink(f,311)):Blink(f,68)}
 posture={{mode:'seated',bodyLean:question?9-13*settle:intro?-5-8*recoil+6*lookBack:refusal?-4-5*refuse:close?4-2*settle:-2,shoulderRotation:question?-5+8*settle:intro?2+4*recoil:refusal?4+3*refuse:4,weightShift:question?2-5*settle:-2,breath:question?1.9*E(f,94,127)-2.2*E(f,145,173):intro?.70-1.15*E(f,88,125):.7*E(f,295,323)}}
 acting={{intensity:question?.76-.39*settle:intro?.28+.41*recoil-.19*lookBack:refusal?.55+.28*refuse:.27+.13*settle,asymmetry:question?-.42+.30*settle:intro?.20+.12*recoil:refusal?-.37:.18,gazeY:question?-.33+.76*settle:intro?.24+.39*recoil-.38*lookBack:refusal?.44+.32*refuse:.18-.20*confidence,upperLid:question?-.48+1.10*settle:refusal?.75:.10,lipLeft:question?-.7+.4*settle:0,lipRight:question?1.2*settle:refusal?-.55*refuse:.37*confidence}}/>}
 </g></FocusActor>
 <Table y={alone?1085:1010} night={alone}/>
 <FoldedTextile x={alone?-106:-35} y={alone?1132:1102} z={alone?.98:1.32} angle={-5}/>
 <Ceramic x={alone?206:710} y={alone?1190:1090} z={alone?.86:1.01} night={alone}/>
 {!alone&&<TeaTrace x={263} y={1220} scale={1.12}/>}
 {alone&&<Photo near/>}</g>
 {!alone&&!question&&(intro||close)&&<g transform="translate(110 74) scale(.94)" opacity=".94"><NarratorNear/></g>}
 {/* Screen-space bottom caption receiving plane remains stable across static crops. */}
 <defs><linearGradient id="storyCaption"><stop stopColor="#2e2a27" stopOpacity="0"/><stop offset="1" stopColor="#292b2d" stopOpacity=".42"/></linearGradient></defs>
 <rect x="0" y="1380" width="1080" height="540" fill="url(#storyCaption)" pointerEvents="none"/>
 </svg>;
};