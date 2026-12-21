import React from 'react';
import {HookConnectedWorld} from './HookConnectedWorld';
import {Interactive} from 'remotion';
import {OrganicDirectedCharacter} from './pov/OrganicFemaleCharacter';
import {compilePerformance,performanceAtFrame} from './pov/performance-beat';
const smooth=(f:number,a:number,b:number)=>{const t=Math.min(1,Math.max(0,(f-a)/(b-a)));return t*t*(3-2*t);};
export const StoryArt:React.FC<{index:number;f:number}>=({index,f})=>{
 const night=index===5,garden=index===1,threshold=index===0||index===2,late=index===4,rideClose=index===4&&f>=122,front=index===0||index===1||index===2&&f<114;
 const route=index===2&&f>=114;
 const entering=smooth(f,86,131),ask=smooth(f,124,154),wifeIn=smooth(f,57,109),kWife=smooth(f,70,123),kFather=smooth(f,124,183);
 const interruption=index===3&&f>=193;

 return <svg viewBox="0 0 540 960" width="1080" height="1920" style={{display:'block'}}>
 <defs>
  <clipPath id="kitchenGuest"><path d="M19 110H271V570H19Z"/></clipPath>
  <linearGradient id="wall" x1="0" y1=".17" x2="1" y2=".86"><stop stopColor={night?'#38495c':garden?'#a1a28b':'#ab947a'}/><stop offset=".47" stopColor={night?'#344357':garden?'#7b8976':'#887d69'}/><stop offset="1" stopColor={night?'#253044':garden?'#52685c':'#4f6358'}/></linearGradient>
  <linearGradient id="floor" x1=".47" y1="0" x2=".63" y2="1"><stop stopColor={night?'#464a56':'#777562'}/><stop offset=".35" stopColor={night?'#383e4b':'#626557'}/><stop offset="1" stopColor={night?'#272e40':'#3e4e47'}/></linearGradient>
  <linearGradient id="wood" x1="0" y1="0" x2="1" y2=".8"><stop stopColor="#b18a67"/><stop offset=".48" stopColor="#87664d"/><stop offset="1" stopColor="#4e4438"/></linearGradient>
  <linearGradient id="cloth" x1="0" y1="0" x2="1" y2=".8"><stop stopColor="#cfb195"/><stop offset=".63" stopColor="#9d856f"/><stop offset="1" stopColor="#725f56"/></linearGradient>
  <linearGradient id="pane" x1="0" y1="0" x2=".8" y2="1"><stop stopColor={night?'#768596':'#edca98'}/><stop offset=".54" stopColor={night?'#5b7287':'#c4ad83'}/><stop offset="1" stopColor={night?'#3c546a':'#737e69'}/></linearGradient>
  <radialGradient id="bounce" cx=".48" cy=".48" r=".48"><stop stopColor={night?'#a0adca':'#f0c99c'} stopOpacity=".30"/><stop offset=".58" stopColor={night?'#768aa9':'#d3a879'} stopOpacity=".12"/><stop offset="1" stopColor={night?'#4d6383':'#a38469'} stopOpacity="0"/></radialGradient>
  <radialGradient id="shadow"><stop stopColor="#202821" stopOpacity=".39"/><stop offset=".59" stopColor="#273026" stopOpacity=".16"/><stop offset="1" stopColor="#273026" stopOpacity="0"/></radialGradient>
  <radialGradient id="porchAO"><stop stopColor="#29382c" stopOpacity=".61"/><stop offset=".36" stopColor="#35483a" stopOpacity=".39"/><stop offset="1" stopColor="#3c4f42" stopOpacity="0"/></radialGradient>
  <linearGradient id="vestibule" x1="0" y1="0" x2=".4" y2="1"><stop stopColor="#bda173"/><stop offset=".56" stopColor="#a9906d"/><stop offset="1" stopColor="#6d7058"/></linearGradient>
  <linearGradient id="liner" x1=".28" y1="0" x2=".8" y2="1"><stop stopColor="#758374"/><stop offset=".5" stopColor="#506b64"/><stop offset="1" stopColor="#364d47"/></linearGradient>
  <linearGradient id="lightSpill" gradientUnits="userSpaceOnUse" x1="338" y1="611" x2="266" y2="780"><stop stopColor="#f1ce98" stopOpacity=".37"/><stop offset=".55" stopColor="#ccae7c" stopOpacity=".17"/><stop offset="1" stopColor="#9d9c72" stopOpacity="0"/></linearGradient>
  <radialGradient id="entryLight" gradientUnits="userSpaceOnUse" cx="371" cy="553" r="234"><stop stopColor="#e6c192" stopOpacity=".55"/><stop offset="1" stopColor="#b3a580" stopOpacity="0"/></radialGradient>
  <linearGradient id="lowWood" x1="0" y1="0" x2=".8" y2="1"><stop stopColor="#81715c"/><stop offset=".4" stopColor="#6b6557"/><stop offset="1" stopColor="#53594e"/></linearGradient>
  
  <linearGradient id="sofaSeat" x1="0" y1="0" x2=".2" y2="1"><stop stopColor="#b0b397"/><stop offset=".48" stopColor="#879980"/><stop offset="1" stopColor="#657967"/></linearGradient>
  <linearGradient id="sofaBack" x1=".15" y1="0" x2=".8" y2="1"><stop stopColor="#b4b59a"/><stop offset=".47" stopColor="#88967e"/><stop offset="1" stopColor="#5d7362"/></linearGradient>
  <linearGradient id="linenPanel" x1="0" y1="0" x2="1" y2=".25"><stop stopColor="#c5ab83"/><stop offset=".33" stopColor="#dfc7a3"/><stop offset=".65" stopColor="#bfa081"/><stop offset="1" stopColor="#947c65"/></linearGradient>
  <linearGradient id="cupArmTone" x1=".08" y1=".02" x2=".65" y2="1"><stop stopColor="#93b1a3"/><stop offset=".47" stopColor="#6f988e"/><stop offset="1" stopColor="#54796e"/></linearGradient>
  <radialGradient id="warmWindowPool" cx=".24" cy=".26" r=".75"><stop stopColor="#fae2af" stopOpacity=".34"/><stop offset=".5" stopColor="#efc48b" stopOpacity=".14"/><stop offset="1" stopColor="#efc48b" stopOpacity="0"/></radialGradient>
  <linearGradient id="tighterCabinet" x1="0" y1="0" x2=".28" y2="1"><stop stopColor="#a19172"/><stop offset=".37" stopColor="#84795f"/><stop offset="1" stopColor="#5c6653"/></linearGradient>
  <radialGradient id="matteContact"><stop stopColor="#3f4733" stopOpacity=".39"/><stop offset=".56" stopColor="#46543e" stopOpacity=".15"/><stop offset="1" stopColor="#46543e" stopOpacity="0"/></radialGradient>
  <linearGradient id="potFront" x1="0" y1=".1" x2=".9" y2="1"><stop stopColor="#c9a77b"/><stop offset=".54" stopColor="#a17b56"/><stop offset="1" stopColor="#776047"/></linearGradient>
  <linearGradient id="nightCloth" x1="0" y1="0" x2=".75" y2="1"><stop stopColor="#5c6880"/><stop offset=".55" stopColor="#404e68"/><stop offset="1" stopColor="#29374e"/></linearGradient>
  <linearGradient id="porchWash"><stop stopColor="#777f67" stopOpacity="0"/><stop offset="1" stopColor="#baa482" stopOpacity=".34"/></linearGradient>
  <clipPath id="paving"><path d="M0 651L354 510L540 609V960H0Z"/></clipPath>
  <clipPath id="mainDoor"><path d="M5 208L173 242V608L5 626Z"/></clipPath>
  <clipPath id="rearCabinet"><path d="M0 544L540 516V577L0 637Z"/></clipPath>
  <linearGradient id="fall" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#182324" stopOpacity="0"/><stop offset=".53" stopColor="#182326" stopOpacity=".20"/><stop offset="1" stopColor="#202d31" stopOpacity=".54"/></linearGradient>
 </defs>
 <defs><linearGradient id="helmet" x1="0" y1="0" x2=".85" y2="1"><stop stopColor="#87938d"/><stop offset=".55" stopColor="#526460"/><stop offset="1" stopColor="#303e41"/></linearGradient><linearGradient id="glaze"><stop stopColor="#e7d5b6"/><stop offset=".56" stopColor="#b1a48b"/><stop offset="1" stopColor="#879080"/></linearGradient><linearGradient id="roomlight" x1="1" y1="0" x2="0" y2="1"><stop stopColor="#e1bc89"/><stop offset=".62" stopColor="#ae9c7a"/><stop offset="1" stopColor="#807c69"/></linearGradient><pattern id="tile" width="59" height="41" patternUnits="userSpaceOnUse"><rect width="59" height="41" fill="#859286"/><path d="M0 40H59M58 0V41" stroke="#697e73" opacity=".5"/></pattern></defs>
 <rect width="540" height="960" fill="url(#wall)"/>
 <DirectionDefs/>
 {index===0||route?<HookColdOpen f={index===0?f:149} routeFrame={route?f-114:undefined}/>:front?<g>
  <FrontWall near={index===0}/>
  {index===1?<FrontOpening f={f} mode={1}/>:null}
  {index===2&&<FrontOpening f={f} mode={2}/>}
  {/* Uniform already revealed in S01; hands remain out of POV. */}
 </g>:rideClose?<Interactive.G name="S05 - Visor pangkuan" data-qa-track="S05 - Visor pangkuan" style={{translate:"0px 0px",scale:1,rotate:"0deg"}}><HelmetLow f={f-122}/></Interactive.G>:night&&(f<57||f>=354)?<HomeHelmet f={f}/>:night?<g>
  <path d="M0 647L540 603V960H0Z" fill="url(#floor)"/>
  <path d="M0 166L154 117L168 675L0 718Z" fill="#34475d"/><path d="M154 117L448 157V602L168 675Z" fill="url(#pane)" opacity=".48"/><path d="M448 157L540 99V643L448 602Z" fill="#2b3d52"/><path d="M172 607L448 554V610L168 675Z" fill="#52667c"/><path d="M24 440L118 417V473L25 503Z" fill="#405568"/><path d="M28 440L118 416L128 424L35 450Z" fill="#6a7f82"/><path d="M39 435L52 432V416L46 405Q42 405 41 412Z" fill="#84918e"/><path d="M64 432L93 425L98 432L71 438Z" fill="#89968e"/><path d="M59 477L121 452V462L60 486Z" fill="#63778c"/><path d="M99 456Q79 425 68 415Q93 418 101 435Q109 417 125 410Q122 432 104 455" fill="#556e70"/><path d="M84 456L112 449L111 469L87 477Z" fill="#686e7d"/>
  <path d="M448 177L540 117V614L447 590Z" fill="#4f6174"/><path d="M461 188L540 145V606L458 575Z" fill="#293f53"/><path d="M465 574L540 599V619L458 595Z" fill="#67798a"/><path d="M164 136L434 173L435 458L172 447Z" fill="#394b63" opacity=".52"/><NightWindow active={f<109}/><path d="M293 180L296 357M183 262L410 279" stroke="#424f66" strokeWidth="6"/><path d="M182 350L410 362L420 374L178 363Z" fill="#65738a"/><path d="M187 366L406 375L511 529L204 496Z" fill="#91a7bc" opacity=".11"/>
  <path d="M0 361H540V457H0Z" fill="url(#bounce)"/>
  <ellipse cx={575-285*wifeIn} cy="637" rx="97" ry="24" fill="url(#shadow)" opacity={smooth(f,59,96)*.64}/>
  <clipPath id="nightWalkMask"><path d="M160 185H540V635H160Z"/></clipPath><g clipPath="url(#nightWalkMask)">
  <Interactive.G name="S06 - Istri berhenti" data-qa-track="S06 - Istri berhenti" style={{translate:'0px 0px',scale:1,rotate:'0deg'}}><Actor id="istri" faceQA={f>=109?"s06":undefined} x={575-286*wifeIn} y={374+(1-wifeIn)*21+Math.sin(wifeIn*Math.PI*5)*3.5*Math.sin(wifeIn*Math.PI)} z={.80+.09*wifeIn} gaze={-.35+.43*smooth(f,42,112)} tilt={4-6*smooth(f,29,111)} weight={smooth(f,22,120)} blink={blinkAt(f,67,3)+blinkAt(f,197,3)} role="apology" dark tear={smooth(f,101,136)*(1-.55*smooth(f,175,230))}/></Interactive.G></g>
  <path d="M0 576Q63 545 161 559L209 584L540 566V737Q364 753 177 773L0 740Z" fill="url(#nightCloth)"/><path d="M0 577Q74 550 161 566L205 589L540 574" fill="none" stroke="#78849a" strokeWidth="3" opacity=".38"/><path d="M42 586Q96 572 163 582L201 600L523 588" fill="none" stroke="#34445d" strokeWidth="2.2" opacity=".59"/><path d="M0 577Q70 548 161 565L209 588L540 570L540 594L209 616L162 593Q76 576 0 607Z" fill="url(#nightCloth)" opacity=".8"/><path d="M16 603Q71 581 143 588Q157 593 163 624L170 729L15 711Z" fill="#45546c"/><path d="M18 605Q72 583 143 590" fill="none" stroke="#718099" strokeWidth="2" opacity=".43"/><path d="M205 616L205 763M383 605L386 749" stroke="#303d54" strokeOpacity=".33" strokeWidth="2.4" fill="none"/>{f<57&&<PovHelmet x={110} y={627} size={.52} settle={0} grip={.6}/> }
 </g>:<g transform={late?'translate(-370 -205) scale(1.70)':undefined}>
  <path d="M0 663L540 609V960H0Z" fill="url(#floor)"/>
  <path d="M0 114L136 90L140 637L0 680Z" fill="#52675a"/><path d="M13 137L118 118V543L13 576Z" fill="#455b51"/>
  <path d="M309 116L513 137V322L309 307Z" fill="url(#wood)"/><path d="M325 132L497 151V307L325 292Z" fill="url(#pane)"/>
  <path d="M410 143V300" stroke="#7a6c58" strokeWidth="5"/>
  <path d="M135 341L540 330V521L135 546Z" fill="url(#tile)"/><path d="M21 494L188 477L254 523L58 561Z" fill="#a2ae9b"/><path d="M58 556L254 523L251 628L57 657Z" fill="#718476"/><path d="M136 546L133 647M66 585L247 552" stroke="#536c61" strokeWidth="3"/><ellipse cx="146" cy="518" rx="51" ry="12" fill="#6f837a"/><ellipse cx="147" cy="517" rx="38" ry="8" fill="#53675f"/><path d="M161 514V494Q161 480 172 482Q183 484 180 494" fill="none" stroke="#b6c0af" strokeWidth="4" strokeLinecap="round"/><path d="M0 542L540 515V605L0 660Z" fill="url(#tighterCabinet)" opacity=".87"/>
  <path d="M0 539L540 511V535L0 563Z" fill="url(#wood)"/>
  <path d="M15 635L535 574M268 561L266 606" stroke="#514a43" strokeOpacity=".57" strokeWidth="3"/>
  <path d="M436 457L519 447L524 461L439 473Z" fill="#5a6a5a" opacity=".46"/><g transform="translate(24 -3)"><path d="M448 454V422Q448 417 454 418L469 417Q474 419 474 424L473 454Z" fill="url(#glaze)"/><ellipse cx="461" cy="421" rx="13" ry="3.2" fill="#b5a485"/><path d="M475 426q14-5 14 6q-1 8-14 10" fill="none" stroke="#afa084" strokeWidth="2"/></g><path d="M38 399L99 399V407H38Z" fill="#a89875"/><path d="M53 407L78 407L74 471Q63 474 57 474Z" fill="url(#cloth)"/><path d="M469 481H492L490 520H472Z" fill="#657465"/><ellipse cx="482" cy="481" rx="11" ry="4" fill="#8c9a7e"/><path d="M483 488Q474 462 464 457M485 488Q495 463 506 457" stroke="#918466" strokeWidth="2" fill="none"/><ellipse cx="280" cy="401" rx="285" ry="345" fill="url(#bounce)"/>
 <path d="M329 315L484 332L540 480L400 487Z" fill="#edc897" opacity=".09"/>
 <path d="M184 399L246 395L248 427L184 431Z" fill="#759286" opacity=".64"/><path d="M197 401L197 421M211 401L211 421M225 400L225 421M239 397L239 421" stroke="#d2d0b4" strokeWidth="2" opacity=".6"/>
 <ellipse cx="109" cy="527" rx="35" ry="9" fill="url(#matteContact)"/><path d="M77 505Q108 500 137 505L131 527Q107 533 84 527Z" fill="url(#glaze)"/><ellipse cx="107" cy="506" rx="30" ry="6" fill="#b8bbaa"/><ellipse cx="107" cy="506" rx="24" ry="4.2" fill="#798d80"/>
 <path d="M180 489L200 485L208 516L187 521Z" fill="url(#cloth)"/><path d="M186 490L200 487" stroke="#d5c6a2" opacity=".42" strokeWidth="2"/>
  {late?<g>
    <g style={{filter:"blur(0.8px)"}}><Actor id="tamu" x={136} y={358} z={.83} gaze={-.46} tilt={-2} weight={.35} role="question" headTurn={-12}/>
    <Actor id="mertua" x={286} y={375} z={.77} gaze={-.33} tilt={.1} headTurn={-18} weight={1} role="interject"/></g>
    <Interactive.G name="S05 - Diam di dapur" data-qa-track="S05 - Diam di dapur" style={{translate:'0px 0px',scale:1,rotate:'0deg'}}><Actor id="istri" faceQA="s05" x={419} y={380} z={.64} gaze={-.65+.70*smooth(f,18,43)-.58*smooth(f,49,99)} tilt={6+3*smooth(f,52,120)} headTurn={-22+16*smooth(f,18,43)-12*smooth(f,49,99)} weight={.92} blink={blinkAt(f,93,3)} role="silent"/></Interactive.G>
  </g>:<Interactive.G name="S04 - Percakapan dapur" data-qa-track="S04 - Percakapan dapur" style={{translate:'0px 0px',scale:1,rotate:'0deg'}}><EarlyKitchen active={f<131}/>
  {<g clipPath="url(#kitchenGuest)"><Actor id="tamu" faceQA={f>=131&&f<193?"s04guest":undefined} x={-104+240*entering} y={358+Math.sin(entering*Math.PI*3)*3} z={.83} gaze={-.18+.62*ask-.88*smooth(f,193,210)} tilt={-6+4*ask} weight={.35*ask} blink={blinkAt(f,131,3)} role="question" headTurn={-12+15*ask}/></g>}
  {f>=70&&<Actor id="istri" x={575-156*kWife} y={380+Math.sin(kWife*Math.PI*4)*2} z={.64} gaze={-.18-.47*smooth(f,105,151)} tilt={3+3*smooth(f,140,182)} weight={smooth(f,123,185)} blink={blinkAt(f,145,3)} role="silent"/>}
  {f>=124&&<Actor id="mertua" faceQA={f>=193?"s04father":undefined} x={575-289*kFather} y={378-3*smooth(f,193,222)+Math.sin(kFather*Math.PI*4)*2} z={.77} gaze={-.49-.15*smooth(f,103,160)-.07*smooth(f,193,201)+.33*smooth(f,212,270)} tilt={4-8*smooth(f,193,205)+4*smooth(f,210,264)} headTurn={-13-9*smooth(f,193,206)} weight={smooth(f,158,239)} blink={blinkAt(f,267,3)} role={interruption?"interject":"observe"}/>}
  </Interactive.G>}
  <g><path d="M0 544L540 516V577L0 637Z" fill="url(#tighterCabinet)"/><g clipPath="url(#rearCabinet)"><path d="M0 573L540 542M186 543L181 628M362 531L358 608" stroke="#59644f" opacity=".42" strokeWidth="2.4"/><path d="M65 577L95 574M249 563L281 560M419 548L451 545" stroke="#c2b38e" opacity=".56" strokeWidth="2.5" strokeLinecap="round"/></g><path d="M0 539L540 511V528L0 558Z" fill="url(#wood)"/><path d="M0 558L540 528" stroke="#514a43" strokeOpacity=".25" strokeWidth="3"/></g>
  <path d="M0 665L540 597L540 657L0 724Z" fill="url(#wood)"/><path d="M0 724L540 657V686L0 758Z" fill="#665a4c"/><ellipse cx="77" cy="680" rx="51" ry="13" fill="url(#shadow)"/><ellipse cx="76" cy="675" rx="32" ry="7" fill="#a79174"/><ellipse cx="76" cy="673" rx="28" ry="6" fill="#d4c1a0"/><path d="M394 645L486 634L502 645L410 657Z" fill="#a99777" opacity=".72"/><path d="M398 643L486 634L498 645L410 653Z" fill="#d1c7ac" opacity=".78"/><path d="M411 647L477 638M421 649L487 641" stroke="#9c9279" strokeWidth=".85" opacity=".31"/>
  <path d="M0 676L540 614" stroke="#c1a984" strokeOpacity=".46" strokeWidth="2"/>{/* No artificial foreground limb; hesitation is carried by interrupted gaze and the visor insert. */}
  <path d="M33 703L327 669M137 707L483 662" stroke="#d1b48e" strokeOpacity=".10" fill="none" strokeWidth="1.5"/>
 </g>}
 <rect y="680" width="540" height="280" fill="url(#fall)" pointerEvents="none"/>
 </svg>;
};
const EarlyKitchen:React.FC<{active:boolean}>=({active})=>{const cup=<g><path d="M219 498L244 494L249 515L223 519Z" fill="url(#glaze)"/><ellipse cx="231" cy="497" rx="12" ry="3" fill="#b4b9a5"/><ellipse cx="231" cy="497" rx="9" ry="2" fill="#7f8f7c"/></g>;return active?<g data-qa-track="S04 - Cangkir menunggu">{cup}</g>:cup;};
const NightWindow:React.FC<{active:boolean}>=({active})=>{const pane=<path d="M181 168L409 191L410 362L180 352Z" fill="url(#pane)" opacity=".74"/>;return active?<g data-qa-track="S06 - Jendela malam">{pane}</g>:pane;};
const Door:React.FC<{side:boolean;attention:number}>=({side,attention})=>{
 const x=side?279:221;
 return <g transform={'translate('+x+' 0)'}>
 <path d="M-18 183L197 222V623L-18 657Z" fill="#4d493d"/>
 <path d="M-7 194L185 231V617L-7 639Z" fill={side?"#887f65":"#b9956e"}/>
 <path d="M5 208L173 242V608L5 626Z" fill="url(#pane)"/>
 <path d={side?"M8 245L60 263L55 602L8 623Z":"M8 244L78 262L76 595L8 623Z"} fill="url(#wood)"/>{side&&<path d="M71 270L172 251V295L71 308Z" fill="#6d796b" opacity=".74"/>}
 <g clipPath="url(#mainDoor)">
  {side?<g><path d="M77 268L174 247V608L99 582Z" fill="url(#liner)"/><path d="M116 302L165 291V535L114 548Z" fill="#376056" opacity={.69+.06*attention}/><path d="M96 542L173 523V610L97 610Z" fill="#978976"/><path d="M95 557L169 538M95 578L169 557M93 600L169 580" stroke="#c2ae91" strokeOpacity=".33" strokeWidth="2.5"/></g>:<g><path d="M79 265L175 245V607L75 594Z" fill="url(#vestibule)"/><path d="M151 266L175 250V607L151 575Z" fill="#856e50" opacity=".78"/><path d="M94 294L141 285V393L94 386Z" fill="#c0a174"/><path d="M99 300L135 294V385L99 379Z" fill="#d4bd8e"/><path d="M117 298V382" stroke="#88765b" strokeWidth="2.5"/><path d="M80 485Q111 471 145 479L149 521L81 520Z" fill="#7f8166"/><path d="M83 495Q112 484 145 491L145 511L84 515Z" fill="#9d8b70"/><path d="M92 497L91 480L107 477L110 492Z" fill="#bb9878"/><path d="M81 551L117 534L143 542L106 560Z" fill="#987256"/><path d="M88 549L86 542Q91 538 96 541L98 548M104 546L103 539Q107 535 112 538L114 545" fill="#d4be90"/><path d="M84 555L87 570M132 549L130 566" stroke="#665946" strokeWidth="3"/><path d="M85 524L146 520L160 590L87 584Z" fill="url(#entryLight)" opacity={.34+.12*attention}/></g>}
 </g>
 <path d="M10 621L170 607L246 672L10 706Z" fill="url(#lightSpill)" opacity={side?.41:.78}/>
 <path d="M16 282L52 291L51 408L16 405ZM16 472L52 468L50 583L16 591Z" fill="none" stroke="#4f4b3e" strokeOpacity=".46" strokeWidth="2"/><ellipse cx="59" cy="437" rx="6" ry="8" fill="#625948"/><path d="M58 433Q64 431 70 434L68 437L58 438Z" fill="#d4bb95"/> 
 </g>;
};
const Cup:React.FC<{x:number;y:number;size:number}>=({x,y,size})=><g transform={'translate('+x+' '+y+') scale('+size+')'}><ellipse cx="2" cy="7" rx="14" ry="4" fill="url(#shadow)"/><path d="M-8-8Q0-12 8-8L6 5Q0 9-6 5Z" fill="url(#glaze)"/><path d="M7-5Q16-7 15-1Q14 4 7 3" fill="none" stroke="#ae9f84" strokeWidth="2"/><ellipse cy="-8" rx="8" ry="3" fill="#b4a489"/><ellipse cy="-8" rx="5.7" ry="1.7" fill="#685d4d"/></g>;
const blinkAt=(f:number,c:number,w:number)=>Math.max(0,1-Math.abs(f-c)/w);
const motion=compilePerformance([{frame:0,pose:{gazeY:0,headTilt:0,bodyLean:0,tension:.06}},{frame:30,pose:{gazeY:.09,headTilt:1.25,bodyLean:2,tension:.21}},{frame:100,pose:{gazeY:.19,headTilt:2.5,bodyLean:3.5,tension:.27}}]);
const identities={tamu2:{person:'aunt',hair:'shoulder',skin:'#c39a82',hairColor:'#53453d',shirt:'#b77c6e',pants:'#485c59',shape:{faceLength:1.1,faceWidth:.95,shoulderWidth:192,neckWidth:55}},istri:{person:'sister',hair:'bob',skin:'#d3a48d',hairColor:'#494044',shirt:'#a17e9a',pants:'#43566b',shape:{faceLength:1.04,faceWidth:.93,shoulderWidth:186,neckWidth:46,handSize:.27}},mertua:{person:'father',hair:'short',skin:'#c39980',hairColor:'#59584a',shirt:'#a29769',pants:'#575f54',shape:{faceWidth:1.11,faceLength:1.03,shoulderWidth:246,neckWidth:66}},tamu:{person:'brother',hair:'short',skin:'#bd9278',hairColor:'#403b35',shirt:'#6f988e',pants:'#4e655f',shape:{faceWidth:1.07,faceLength:.95,shoulderWidth:221,neckWidth:58}}} as const;
const Actor:React.FC<{id:keyof typeof identities;x:number;y:number;z:number;gaze:number;tilt:number;weight:number;role?:"observe"|"question"|"interject"|"silent"|"apology";headTurn?:number;blink?:number;dark?:boolean;seat?:boolean;tear?:number;still?:boolean;gesture?:number;faceQA?:string}>=({id,x,y,z,gaze,tilt,weight,role="observe",headTurn,blink=0,dark=false,seat=false,tear=0,still=false,gesture=0,faceQA})=>{
 const p=identities[id],v=performanceAtFrame(motion,weight*100),scale=z*.82,turn=headTurn??(id==='istri'?(role==='apology'?-9:-22):id==='tamu'?9:role==='interject'?-22:-13);
 const directed=id==='istri'?role==='apology'?1.9:1.35:role==='interject'?.56:.25;
 const elbow={x:58-25*gesture,y:348-33*gesture},wrist={x:62-91*gesture,y:410-88*gesture};
 return <g data-actor-id={id} transform={'translate('+(x-180*scale)+' '+(y-151*scale)+') scale('+scale+')'}>
 <OrganicDirectedCharacter {...p} id={'s02story-'+id} headwear='none' depth={.92} gaze={gaze} blink={blink} tilt={tilt+v.headTilt} turn={turn} mood={role==='apology'?'sad':id==='istri'?'hesitant':role==='question'?'worry':role==='interject'?'restrainedAnger':seat?'smile':'neutral'} world={{direction:{x:.75,y:.40},key:dark?'#a4b1d1':'#f3d5a8',shade:dark?'#394d69':'#585b58',bounce:dark?'#586b83':'#cba986',strength:dark?.60:.74,fill:dark?.38:.43}} tear={tear} faceQA={faceQA} arms={gesture>0?[{elbow,wrist,angle:Math.atan2(wrist.y-elbow.y,wrist.x-elbow.x)*180/Math.PI+90,pose:gesture>.25?'point':'relaxed'},undefined]:undefined} drawLegs={true} materialSaturation={{skin:1.02,fabric:1.10,hair:1.01}} posture={{mode:seat?'seated':dark||still?'standing':'bust',bodyLean:id==='tamu'?-4+v.bodyLean:2+v.bodyLean,shoulderRotation:id==='istri'?4:-4,weightShift:id==='istri'?weight*4:0}} acting={{intensity:role==='apology'?.91:role==='question'?.55:role==='interject'?.62:.68,asymmetry:id==='istri'?-.22:id==='mertua'?.25:.10,tension:v.tension,gazeY:v.gazeY*directed}}/>
 </g>;
};

// Shared set: entry is viewed from the porch, never from a camera placed with the guests.
const DirectionDefs:React.FC=()=> <defs>
 <linearGradient id="povLane" x1="0" y1="0" x2=".9" y2="1"><stop stopColor="#465e54"/><stop offset=".60" stopColor="#687d6b"/><stop offset="1" stopColor="#344c45"/></linearGradient>
 <linearGradient id="povDoor" x1="0" y1="0" x2=".9" y2="1"><stop stopColor="#967956"/><stop offset=".55" stopColor="#74634c"/><stop offset="1" stopColor="#4c4f40"/></linearGradient>
 <linearGradient id="povSkin" x1="0" y1="0" x2=".55" y2="1"><stop stopColor="#d3ac8d"/><stop offset=".48" stopColor="#b48872"/><stop offset="1" stopColor="#82584e"/></linearGradient>
 <linearGradient id="povJacket" x1=".2" y1="0" x2=".7" y2="1"><stop stopColor="#52685d"/><stop offset=".55" stopColor="#415b52"/><stop offset="1" stopColor="#273f3b"/></linearGradient>
 <linearGradient id="povAdultSleeve" x1="0" y1="0" x2=".68" y2="1"><stop stopColor="#a48e6b"/><stop offset=".5" stopColor="#897555"/><stop offset="1" stopColor="#635b46"/></linearGradient>
 <linearGradient id="povInside" x1="0" y1="0" x2=".85" y2="1"><stop stopColor="#b99e77"/><stop offset=".57" stopColor="#a68b67"/><stop offset="1" stopColor="#6a7460"/></linearGradient>
 <linearGradient id="povDarkWall" x1="0" y1="0" x2=".9" y2="1"><stop stopColor="#466271"/><stop offset=".6" stopColor="#42606d"/><stop offset="1" stopColor="#263f50"/></linearGradient>
 <linearGradient id="povShell2" x1="0" y1="0" x2=".82" y2="1"><stop stopColor="#9dac9f"/><stop offset=".53" stopColor="#5b746d"/><stop offset="1" stopColor="#30494b"/></linearGradient>
 <linearGradient id="povTrace" x1="0" y1="0" x2=".94" y2="1"><stop stopColor="#d9b992" stopOpacity=".34"/><stop offset="1" stopColor="#d9b992" stopOpacity="0"/></linearGradient>
 <clipPath id="wideFront"><path d="M72 158L450 184V646L74 673Z"/></clipPath>
 <clipPath id="tightFront"><path d="M154 188L429 213V648L155 674Z"/></clipPath>
 <clipPath id="narrowBack"><path d="M258 250L463 224V611L257 654Z"/></clipPath>
 </defs>;
const FrontWall:React.FC<{near:boolean}>=({near})=><g>
 <path d="M0 97L359 73L540 147V670L0 733Z" fill="url(#wall)"/><path d="M0 694L460 619L540 672V960H0Z" fill="url(#floor)"/><path d="M22 960L418 631M396 960L441 637M0 806L540 735M0 877L540 800" fill="none" stroke="#a49b7e" opacity=".22" strokeWidth="2.2"/>
 <path d="M0 119L88 113L85 662L0 710Z" fill="url(#povLane)"/><path d="M0 161L73 150V416L0 438Z" fill="#526b5e"/><path d="M4 184L64 178M4 229L64 220M4 274L64 264" stroke="#8b9980" opacity=".37" strokeWidth="4"/>
 <path d="M493 146L540 148V665L491 630Z" fill="#767863"/><path d="M459 643L538 670L497 747L264 758L343 673Z" fill="url(#povTrace)"/>
 <path d="M0 697L85 674L493 633L540 665V689L491 664L85 706L0 733Z" fill="#697764" opacity=".82"/>
 <ellipse cx="490" cy="695" rx="54" ry="16" fill="url(#matteContact)"/>
 <path d="M471 639Q495 628 520 639L513 690Q494 700 478 690Z" fill="url(#potFront)"/><ellipse cx="496" cy="638" rx="25" ry="8" fill="#bd9a70"/><ellipse cx="496" cy="638" rx="19" ry="5" fill="#5f5b45"/>
 <path d="M496 638Q478 615 473 579Q492 593 497 622Q503 586 520 574Q517 609 502 630Q527 611 535 607Q524 637 497 638Z" fill="#789567"/><path d="M496 636Q495 615 473 579M498 633Q505 610 520 574" fill="none" stroke="#b1bc89" strokeWidth="1.2" opacity=".45"/>
 {near&&<g><path d="M35 533L85 522L84 602L36 619Z" fill="#6e6651"/><path d="M44 539L79 531L78 593L43 608Z" fill="#83826a"/><path d="M46 548L70 541M46 559L70 552" stroke="#9e9979" strokeWidth="2"/></g>}
 </g>;
const FrontCast:React.FC<{mode:0|1|2;children:React.ReactNode}>=({mode,children})=>mode===2?<Interactive.G name="S03 - Arahan mertua" data-qa-track="S03 - Arahan mertua" style={{translate:"0px 0px",scale:1,rotate:"0deg"}}>{children}</Interactive.G>:<Interactive.G name="S02 - Rumah acara" data-qa-track="S02 - Rumah acara" style={{translate:"0px 0px",scale:1,rotate:"0deg"}}>{children}</Interactive.G>;
const FrontOpening:React.FC<{f:number;mode:0|1|2}>=({f,mode})=>{
 const narrow=mode===0,panels=mode===2;const cupLift=mode===1?smooth(f,60,85)*(1-smooth(f,105,130)):0;
 const tableRise=narrow?57:28;const wifePeek=narrow?smooth(f,69,99):1, arrive=panels?1:mode===1?smooth(f,271,312):0, redirect=panels?smooth(f,5,30)*(1-smooth(f,54,64)):0;
 return <g><g clipPath={narrow?'url(#tightFront)':'url(#wideFront)'}>
 <path d="M65 153L454 175L460 665L66 687Z" fill="url(#povInside)"/><ellipse cx="235" cy="357" rx="202" ry="286" fill="url(#bounce)"/>
 <path d="M87 599L361 492L466 598L421 665L77 690Z" fill="#777861"/><path d="M104 630L380 562L458 608L166 681Z" fill="#a48a62" opacity=".59"/>
 <path d="M330 226L402 218L427 496L324 524Z" fill="#466258"/><path d="M342 250L390 244L413 478L337 499Z" fill="#344d48"/><path d="M343 255L392 249" stroke="#9ca384" strokeWidth="4" opacity=".34"/>
 <path d="M115 225L262 237V414L115 404Z" fill="#826b50"/><path d="M123 239L251 249V404L124 391Z" fill="url(#pane)"/><path d="M184 245V399M124 315L252 326" stroke="#8f795c" strokeWidth="4.5"/>
 <path d="M105 248L132 216L149 403L117 428Z" fill="url(#linenPanel)"/><path d="M236 232L261 231L269 410L246 425Z" fill="url(#linenPanel)"/>
 <path d="M120 237Q120 321 129 411M250 244Q250 329 259 407" fill="none" stroke="#8b755f" strokeWidth="2" opacity=".23"/>
 <path d="M283 287L311 280V325L282 334Z" fill="#806e57"/><path d="M288 291L306 286V321L287 328Z" fill="#b5ad89"/>
 <rect x="65" y="155" width="390" height="470" fill="url(#warmWindowPool)"/>
 <ellipse cx="259" cy="563" rx="141" ry="25" fill="url(#matteContact)"/>
 <path d="M137 472Q137 438 167 431Q249 423 334 433Q365 436 373 462L366 555L142 565Z" fill="url(#sofaBack)"/>
 <path d="M146 469Q179 449 221 450L346 464Q362 465 368 480L368 510L151 518Z" fill="url(#sofaSeat)"/>
 <path d="M151 518L368 510L377 550Q377 561 363 564L163 578Q147 578 146 564Z" fill="#687c68"/>
 <path d="M145 500Q136 484 124 489L113 501L114 556Q116 569 133 569L151 563Z" fill="url(#sofaSeat)"/>
 <path d="M352 484Q369 474 383 486L389 520V559L367 569L352 548Z" fill="url(#sofaSeat)"/>
 <path d="M162 553L162 580M351 551L351 573" stroke="#6c654c" strokeWidth="6" strokeLinecap="round"/>
 <path d="M153 498Q164 484 184 484L198 477L196 510L155 515Z" fill="url(#linenPanel)" opacity=".86"/>
 <path d="M360 484Q350 477 337 481L326 499L356 507Z" fill="#b69b75"/>
 <ellipse cx="261" cy="555" rx="106" ry="19" fill="url(#porchAO)" opacity=".61"/>
 <FrontCast mode={mode}><Actor id="tamu" x={narrow?306:222} y={394} z={narrow?.42:.60} gaze={-.52+.69*smooth(f,175,218)} tilt={-3+2*smooth(f,175,218)} weight={.30+.10*smooth(f,175,218)} headTurn={-9+15*smooth(f,175,218)} blink={blinkAt(f,48,3)+blinkAt(f,233,3)} seat/>
 {!narrow||f>=72?<g><Actor id="istri" x={narrow?467-111*wifePeek:328} y={narrow?406:388} z={narrow?.40:.55} gaze={-.49+.56*smooth(f,142,210)-.28*smooth(f,273,314)} tilt={3-2*wifePeek} faceQA={mode===1?"s02":undefined} headTurn={-21+8*smooth(f,200,270)} weight={.20*wifePeek} blink={blinkAt(f,201,3)} seat/></g>:null}
 {!narrow&&<Actor id="tamu2" x={148} y={432} z={.46} gaze={.67-.18*smooth(f,110,170)} headTurn={22} tilt={-4} weight={.23} blink={blinkAt(f,136,3)} seat/>}
 <g transform={'translate(0 '+(-tableRise)+')'}> <path d="M113 552L275 517L390 555L224 597Z" fill="url(#wood)"/><path d="M113 552L224 597L390 555V572L224 612L113 563Z" fill="#685341"/><path d="M119 566L224 609L384 569V619L224 659L119 617Z" fill="url(#wood)"/><path d="M224 609V659" stroke="#6c5541" strokeWidth="2" opacity=".5"/><path d="M137 585L211 614M241 620L369 588" fill="none" stroke="#c2a07b" strokeWidth="1.2" opacity=".22"/>
 <ellipse cx="250" cy="660" rx="126" ry="15" fill="url(#matteContact)"/><path d="M128 615L126 635M377 617L377 637M224 653L224 671" stroke="#6b5743" strokeWidth="8" strokeLinecap="round"/>
 <path d="M125 553L274 523L375 553M144 558L275 530M236 585L374 550" stroke="#d5ac7c" strokeWidth="1.3" opacity=".23" fill="none"/>
 <ellipse cx="291" cy="561" rx="29" ry="7.8" fill="url(#matteContact)"/><ellipse cx="291" cy="558" rx="25" ry="8" fill="#d2c1a4"/><ellipse cx="291" cy="558" rx="19" ry="5.6" fill="#b6a47f"/>
 <path d="M276 557q5-7 12-3l2 4-7 3Z M296 553q8-3 12 4l-7 3-7-2Z" fill="#cea46e"/><circle cx="290" cy="561" r="1.6" fill="#8a6848"/>
 <path d="M329 539L353 534L365 541L340 546Z" fill="#e0cfad"/><path d="M329 539L340 546L365 541V557L339 564L329 557Z" fill="url(#linenPanel)"/><path d="M339 539L354 537L353 540L340 542Z" fill="#8c8268"/><path d="M342 540Q347 527 353 530L354 539Z" fill="#f0e7ce"/>
 <ellipse cx={narrow?323:234} cy="549" rx="19" ry="5" fill="#bbab90"/><ellipse cx={narrow?323:234} cy="548" rx="15" ry="3.8" fill="#cfb99b"/>
 
 <Cup x={narrow?351:260} y={537} size={.73}/>
</g><Cup x={narrow?323:234} y={546-tableRise} size={1.05}/> {arrive>0&&<g><Actor id="mertua" x={494-97*arrive} y={363-15*arrive} z={.69} gaze={-.35-.42*redirect} tilt={2-5*redirect} weight={.17+.37*redirect} still faceQA={mode===2?"s03":undefined} gesture={redirect} headTurn={-14-8*redirect}/></g>}</FrontCast>
 </g>
 {narrow?<path d="M100 163L450 190V663L101 690L101 163ZM154 188V675L429 648V213L154 188Z" fill="url(#povDoor)" fillRule="evenodd"/>:<path d="M48 136L473 159V661L51 694L48 136ZM74 160V673L450 646V185L74 160Z" fill="url(#povDoor)" fillRule="evenodd"/>}
 <path d={narrow?"M153 187L225 217L223 638L153 674Z":"M73 160L120 190V640L73 674Z"} fill="#8c7153"/><path d={narrow?"M180 231L207 243L204 607L179 621Z":"M83 221L108 229V606L83 627Z"} fill="none" stroke="#5f5644" strokeWidth="2.4"/>
 <path d={narrow?"M210 441L217 441":"M106 443L113 442"} stroke="#c9ab7f" strokeWidth="5.5" strokeLinecap="round"/>
 <path d="M110 683L453 653L458 665L108 702Z" fill="#9c8260" opacity=".89"/>
 </g>;
};


/** World and camera are computed by the Master Connected POV helper. No visible hand in foreground. */
const HookColdOpen:React.FC<{f:number;routeFrame?:number}>=({f,routeFrame})=>{const world=<HookConnectedWorld f={f} routeFrame={routeFrame} reflection={routeFrame===undefined?<HookReflectionActor f={f}/>:null}/>;return routeFrame===undefined?<Interactive.G name="S01 - Ambang pintu" data-qa-track="S01 - Ambang pintu" style={{translate:'0px 0px',scale:1,rotate:'0deg'}}>{world}</Interactive.G>:world;};
const ReflectWordmark:React.FC=()=> <g fill="none" strokeLinecap="round" strokeLinejoin="round">
 <path d="M19 3Q11-2 4 3Q-2 8 0 16Q3 24 13 24Q20 24 23 17V12H13 M28 23V13Q28 6 37 6 M54 23V14Q54 6 46 6Q38 6 38 15Q38 23 46 23Q54 23 54 15 M60 1V15Q60 23 68 23Q76 23 76 15Q76 6 68 6Q60 6 60 15" stroke="#e2ebdc" strokeWidth="3.5"/>
 <path d="M19 3Q11-2 4 3Q-2 8 0 16Q3 24 13 24Q20 24 23 17V12H13 M28 23V13Q28 6 37 6 M54 23V14Q54 6 46 6Q38 6 38 15Q38 23 46 23Q54 23 54 15 M60 1V15Q60 23 68 23Q76 23 76 15Q76 6 68 6Q60 6 60 15" stroke="#147b55" strokeWidth=".85"/>
 </g>;


/** S01 adult rider model sheet, coherent silhouette in one local 360×720 space.
 * 5.2 head-lengths, connected shoulders/neck/pelvis, planted soles and a single natural helmet grip.
 * The scene owns the physical reflection pose. Face acting never rescales the body's geometry. */
const HookReflectionActor:React.FC<{f:number}>=({f})=>{
 const bow=smooth(f,105,129),settle=smooth(f,82,97),breath=Math.sin((f-96)/24)*.65*settle;
 const blink=blinkAt(f,109,3),eyeOpen=Math.max(.06,1-blink);
 const helmet=<GrabHelmetShell prefix="mirrorGrab"/>;
 const head=<g transform={'rotate('+(-1.1-4.6*bow)+' 176 166) translate(0 '+(bow*2.1)+')'}>
   <path d="M132 101Q123 87 124 63Q129 38 151 34Q165 28 183 32Q216 29 230 52Q240 68 234 101L223 135H135Z" fill="url(#riderHair)"/>
   <path d="M133 94Q125 88 124 100Q124 115 135 119L142 110Z M225 94Q235 88 235 101Q235 114 225 119L218 110Z" fill="url(#riderSkin)"/>
   <path d="M136 67Q157 64 178 49Q194 63 224 69L225 104Q223 125 211 141Q197 157 179 164Q160 161 146 146Q134 132 133 111Z" fill="url(#riderFace)"/>
   <path d="M132 67Q145 64 163 51Q172 42 181 45Q195 60 225 66L228 92Q234 77 232 58Q222 34 194 32Q164 24 143 37Q122 48 126 78L132 95Z" fill="url(#riderHair)"/>
   <path d="M135 52Q149 38 170 37Q180 35 189 39Q165 40 151 51Z" fill="#7c7863" opacity=".22"/>
   <path d={'M140 89Q150 '+(84+2*bow)+' 159 '+(89-3*bow)+' M198 '+(89-3*bow)+'Q207 '+(85+2*bow)+' 216 91'} stroke="#695849" strokeWidth="2.6" opacity=".78" fill="none" strokeLinecap="round"/>
   <g transform={'translate(0 '+(bow*3)+')'}>
    <ellipse cx="151" cy="101" rx="9.5" ry={(3.2-1.1*bow)*eyeOpen} fill="#e5d6ba" opacity=".83"/><ellipse cx="207" cy="101" rx="9.5" ry={(3.2-1.1*bow)*eyeOpen} fill="#e5d6ba" opacity=".83"/>
    <ellipse cx={152+bow} cy={101+bow*1.5} rx="2.9" ry={(2.9-.6*bow)*eyeOpen} fill="#343c32"/><ellipse cx={208+bow} cy={101+bow*1.5} rx="2.9" ry={(2.9-.6*bow)*eyeOpen} fill="#343c32"/>
    <path d="M142 101Q151 97 161 101 M198 101Q207 97 216 101" stroke="#6d584a" opacity=".65" strokeWidth="1.4" fill="none" strokeLinecap="round"/>
   </g>
   <path d="M178 103Q175 112 172 120Q176 124 182 122" fill="#a57c64" opacity=".28"/>
   <path d={'M168 138Q179 '+(135-bow*.6)+' 190 138'} fill="none" stroke="#805c50" strokeWidth="2.0" opacity=".70" strokeLinecap="round"/>
   <path d="M172 144Q179 146 186 144" fill="none" stroke="#e2b99a" opacity=".45" strokeWidth="1.5" strokeLinecap="round"/>
  </g>;
 return <g data-part="adult-rider-model">
 <defs>
  <linearGradient id="riderSkin" x1=".12" y1=".13" x2=".88" y2=".92"><stop stopColor="#e0bda0"/><stop offset=".53" stopColor="#c99e81"/><stop offset=".82" stopColor="#ad7e65"/><stop offset="1" stopColor="#956d59"/></linearGradient>
  <radialGradient id="riderFace" cx=".34" cy=".30" r=".86"><stop stopColor="#e5c3a4"/><stop offset=".56" stopColor="#cba287"/><stop offset=".85" stopColor="#b1866d"/><stop offset="1" stopColor="#9e7762"/></radialGradient>
  <linearGradient id="riderNeck" x1=".2" y1="1" x2=".7" y2="0"><stop stopColor="#ca9e81"/><stop offset=".7" stopColor="#aa7d65"/><stop offset="1" stopColor="#8b6556"/></linearGradient>
  <linearGradient id="riderHair" x1=".16" y1="0" x2=".76" y2="1"><stop stopColor="#504c3f"/><stop offset=".44" stopColor="#383b33"/><stop offset="1" stopColor="#252e2a"/></linearGradient>
  <linearGradient id="riderGreen" x1=".13" y1=".05" x2=".85" y2=".87"><stop stopColor="#54b58b"/><stop offset=".30" stopColor="#359d73"/><stop offset=".66" stopColor="#248260"/><stop offset="1" stopColor="#1c624d"/></linearGradient>
  <linearGradient id="riderDark" x1=".10" y1="0" x2=".85" y2=".92"><stop stopColor="#536d63"/><stop offset=".34" stopColor="#3a534b"/><stop offset=".75" stopColor="#2d4640"/><stop offset="1" stopColor="#213b35"/></linearGradient>
  <linearGradient id="riderPants" x1=".05" y1=".15" x2=".92" y2=".67"><stop stopColor="#587269"/><stop offset=".33" stopColor="#46625b"/><stop offset=".72" stopColor="#39564e"/><stop offset="1" stopColor="#2b453e"/></linearGradient>
  <linearGradient id="riderPantsR" x1=".1" y1=".08" x2=".82" y2=".86"><stop stopColor="#4d6960"/><stop offset=".45" stopColor="#3b5951"/><stop offset="1" stopColor="#2b443e"/></linearGradient>
  <linearGradient id="riderShoe" x1=".12" y1="0" x2=".7" y2="1"><stop stopColor="#54685c"/><stop offset=".53" stopColor="#3a5148"/><stop offset="1" stopColor="#263d34"/></linearGradient>
  <linearGradient id="riderFold" x1="0" y1="0" x2="1" y2=".32"><stop stopColor="#90aa8c" stopOpacity="0"/><stop offset=".55" stopColor="#90aa8c" stopOpacity=".12"/><stop offset="1" stopColor="#90aa8c" stopOpacity="0"/></linearGradient>
  <radialGradient id="riderFootAO"><stop stopColor="#183b33" stopOpacity=".32"/><stop offset="1" stopColor="#183b33" stopOpacity="0"/></radialGradient>
  <clipPath id="riderBodyClip"><path d="M154 183Q135 189 115 193Q99 197 94 215Q95 239 109 274L115 337 112 387Q144 406 179 403Q218 407 250 389L242 337 250 275Q263 242 266 218Q264 200 246 196L207 184Q182 199 154 183Z"/></clipPath>
 </defs>
 {/* shoe soles are on one ground line; the right knee is relaxed, left takes body weight */}
 <ellipse cx="135" cy="685" rx="43" ry="9" fill="url(#riderFootAO)"/><ellipse cx="235" cy="685" rx="43" ry="9" fill="url(#riderFootAO)"/>
 <g data-part="legs">
  <path d="M114 379Q145 380 181 391L185 430Q178 466 165 510Q161 530 161 567L156 655Q143 669 117 656L115 574Q111 537 115 504L108 439Q106 408 114 379Z" fill="url(#riderPants)"/>
  <path d="M180 391Q211 387 247 382Q258 414 252 447L238 515Q235 538 241 568L251 655Q237 669 213 660L197 574Q191 544 193 521L181 449Q174 435 169 420Z" fill="url(#riderPantsR)"/>
  <path d="M111 382Q179 397 249 382Q253 408 249 428Q220 446 183 451Q168 440 154 431Q127 430 109 415Z" fill="url(#riderPants)"/>
  <path d="M179 399Q174 421 181 445" fill="none" stroke="#2a4940" strokeWidth="2" opacity=".55" strokeLinecap="round"/>
  <path d="M121 445Q127 486 124 514Q121 541 128 586L129 638Q119 633 119 584Q112 548 118 502Z" fill="url(#riderFold)" opacity=".72"/>
  <path d="M226 449Q224 496 217 524Q211 549 222 582L237 638Q229 637 220 602L206 552Q202 525 211 494Z" fill="url(#riderFold)" opacity=".72"/>
  <path d="M119 528Q139 539 159 527M200 527Q220 536 236 525" stroke="#2d4a41" strokeWidth="2.5" opacity=".25" fill="none" strokeLinecap="round"/>
  <path d="M117 649Q135 655 157 650L156 664Q137 669 116 659Z M213 651Q233 655 250 649L252 663Q232 670 213 663Z" fill="#334e46"/>
  <path d="M118 653Q132 661 155 656L157 669Q158 677 150 681Q126 686 101 681Q93 679 96 672Q100 665 111 662Z" fill="url(#riderShoe)"/>
  <path d="M215 654Q231 662 250 655L257 664Q269 669 268 678Q266 684 253 684L221 683Q210 682 210 675Z" fill="url(#riderShoe)"/>
  <path d="M96 674Q119 681 156 674L155 682Q129 689 100 684Q94 683 96 674Z M211 675Q238 681 268 675L267 682Q242 688 217 685Q210 684 211 675Z" fill="#8a9b87" opacity=".75"/>
  <path d="M113 667L131 666M117 671L135 670M232 667L250 669M229 671L248 673" stroke="#b5c8ad" opacity=".55" strokeWidth="2" strokeLinecap="round"/>
 </g>
 {/* shoulders and sleeves originate at the same jacket contour, wrists emerge from actual cuffs */}
 <g transform={'translate(0 '+breath+')'}>
  <path d="M114 198Q92 195 82 215Q69 249 69 282Q67 314 80 343L104 397Q117 402 130 392L109 331Q103 308 107 283L125 232Z" fill="url(#riderGreen)"/>
  <path d="M246 199Q266 196 276 215Q286 244 290 277Q292 306 282 339L279 391Q268 397 255 389L253 339Q260 310 258 287L233 232Z" fill="url(#riderGreen)"/>
  <path d="M82 233Q76 268 78 298L91 336L104 340L91 303Q86 266 96 232Z M266 235Q277 271 277 308L265 348L275 353L285 307Q284 269 276 236Z" fill="url(#riderDark)" opacity=".38"/>
  <path d="M99 380Q115 381 126 373L132 392Q121 403 105 400Z M255 377Q267 383 280 378L279 393Q267 400 253 392Z" fill="url(#riderDark)"/>
  <path d="M258 391Q267 395 277 392L282 404Q288 420 283 428Q280 431 277 424L274 413L274 432Q273 438 269 435L266 414L265 432Q262 435 260 430L259 414L255 424Q251 426 251 421L253 402Z" fill="url(#riderSkin)"/>
  <path d="M152 144Q167 155 194 144L199 170Q201 181 212 188L204 201Q180 211 152 191L144 184Q153 173 152 144Z" fill="url(#riderNeck)"/>
  <path d="M154 183Q135 189 115 193Q99 197 94 215Q95 239 109 274L115 337 112 387Q144 406 179 403Q218 407 250 389L242 337 250 275Q263 242 266 218Q264 200 246 196L207 184Q182 199 154 183Z" fill="url(#riderDark)"/>
  <g clipPath="url(#riderBodyClip)">
   <path d="M94 211Q120 188 151 188L158 211L151 405L110 402L98 337Z M206 188Q242 187 267 211L258 338 250 403 207 405 201 212Z" fill="url(#riderGreen)"/>
   <path d="M110 216Q128 210 153 224L152 231Q128 220 110 222Z M206 224Q233 210 253 214L253 221Q228 220 207 231Z" fill="#c0d8bc" opacity=".79"/>
   <path d="M112 281Q134 302 148 307L148 313Q127 306 114 293Z M207 307Q228 296 245 280L245 292Q226 312 207 315Z" fill="#254e42" opacity=".20"/>
   <path d="M114 351Q132 342 151 343L151 348Q130 350 117 358Z M208 343Q231 342 245 351L244 356Q226 350 208 348Z" fill="#254e42" opacity=".25"/>
   <path d="M113 374Q180 390 250 373L250 399Q180 416 112 398Z" fill="url(#riderDark)" opacity=".38"/>
   <path d="M179 205V395" stroke="#b0c3a8" strokeWidth="2" opacity=".65"/><path d="M183 207V394" stroke="#203b33" strokeWidth="2" opacity=".65"/>
   <path d="M143 190L153 181Q168 195 180 200L168 216L145 204Z M204 182L216 192L210 205L192 216L180 200Z" fill="url(#riderDark)"/>
   <path d="M151 184Q168 195 180 198Q195 195 207 184" fill="none" stroke="#7ca78c" opacity=".62" strokeWidth="2"/>
   <g transform="translate(245 247) scale(-.43 .43)"><ReflectWordmark/></g>
   <rect x="178" y="219" width="4" height="13" rx="2" fill="#a4b69d" opacity=".7"/>
  </g>
  {/* one hand supports helmet from the underside; rim covers palm, not floating fingertips */}
  <path d="M106 395Q116 396 126 390L131 402Q139 410 138 417Q135 420 130 416L126 411Q120 419 113 421Q106 423 103 416L103 405Z" fill="url(#riderSkin)"/>
  {f>=83?<g data-qa-track="S01 - Helm pantulan" transform="translate(135 360) scale(-.75 .75)">{helmet}</g>:<g transform="translate(135 360) scale(-.75 .75)">{helmet}</g>}
  <path d="M107 413Q111 418 117 417L129 414Q133 414 132 419Q125 424 117 424Q108 424 105 420Z" fill="url(#riderSkin)"/>
  <path d="M116 419L125 417" stroke="#946b56" strokeWidth="1.25" opacity=".48" strokeLinecap="round"/>
  {/* expressive head is mounted at the top of the neck; it inclines only a few degrees */}
  {f>=83?<g data-qa-track="S01 - Wajah pantulan">{head}</g>:head}
 </g>
 </g>;
};

const CupHold:React.FC<{x:number;y:number;lift:number;narrow:boolean}>=({x,y,lift,narrow})=>{
 const cx=x-4*lift,cy=y-78*lift,shoulder={x:narrow?338:254,y:454},elbow={x:narrow?351:267,y:485-25*lift},wrist={x:cx+12,y:cy+3};
 const sleeve="M"+(shoulder.x-9)+" "+(shoulder.y-9)+" Q"+(shoulder.x+8)+" "+(shoulder.y-13)+" "+(shoulder.x+12)+" "+shoulder.y+" Q"+(elbow.x+12)+" "+(elbow.y-1)+" "+(elbow.x+8)+" "+(elbow.y+7)+" Q"+(wrist.x+13)+" "+(wrist.y+8)+" "+(wrist.x+2)+" "+(wrist.y+8)+" L"+(wrist.x-2)+" "+(wrist.y-4)+" Q"+(elbow.x-4)+" "+(elbow.y-7)+" "+(elbow.x-5)+" "+(elbow.y-9)+" Q"+(shoulder.x-11)+" "+(shoulder.y+20)+" "+(shoulder.x-9)+" "+(shoulder.y-9)+"Z";
 return <g>
 <path d={sleeve} fill="url(#cupArmTone)"/>
 <path d={"M"+(wrist.x+4)+" "+(wrist.y+6)+" Q"+(wrist.x-1)+" "+(wrist.y+9)+" "+(wrist.x-6)+" "+(wrist.y+5)+" Q"+(wrist.x-11)+" "+(wrist.y-1)+" "+(wrist.x-8)+" "+(wrist.y-5)+" Q"+(wrist.x-5)+" "+(wrist.y-7)+" "+(wrist.x-3)+" "+(wrist.y-3)+" Q"+wrist.x+" "+(wrist.y-4)+" "+(wrist.x+2)+" "+wrist.y+"Z"} fill="url(#povSkin)"/>
 <g transform={'translate('+cx+' '+cy+')'}><ellipse cy="7" rx="13" ry="3" fill="#4c4536" opacity={.18*(1-lift)}/><path d="M-9-10Q0-13 9-10L7 5Q0 8-7 5Z" fill="url(#glaze)"/><ellipse cy="-10" rx="9" ry="3" fill="#d9c4a4"/><ellipse cy="-10" rx="6.4" ry="1.8" fill="#7b694f"/><path d="M8-6Q17-8 15 1L8 3" fill="none" stroke="#c5af83" strokeWidth="2.3"/><path d="M10-1q3-3 5 0l-1 3-3 1" fill="url(#povSkin)"/></g>
 </g>;
};
const FatherPalm:React.FC<{reach:number}>=({reach})=>{
 const hx=358-42*reach,hy=491-27*reach;
 return <g><path d={'M376 438Q366 437 359 451Q350 468 353 483Q'+(hx+27)+' '+(hy+9)+' '+(hx+13)+' '+(hy+8)+'L'+(hx+9)+' '+(hy-5)+'Q'+(hx+31)+' '+(hy-5)+' 367 467Q389 457 386 443Z'} fill="url(#povAdultSleeve)"/>
 <path d={'M'+(hx+14)+' '+(hy-5)+'Q'+(hx+3)+' '+(hy-10)+' '+(hx-7)+' '+(hy-9)+'Q'+(hx-13)+' '+(hy-8)+' '+(hx-11)+' '+(hy-5)+'L'+(hx-1)+' '+(hy-3)+'Q'+(hx-11)+' '+hy+' '+(hx-8)+' '+(hy+3)+'L'+(hx+2)+' '+(hy+4)+'Q'+(hx-4)+' '+(hy+6)+' '+hx+' '+(hy+8)+'Q'+(hx+4)+' '+(hy+11)+' '+(hx+13)+' '+(hy+7)+'Z'} fill="url(#povSkin)"/>
 <path d={'M'+(hx-1)+' '+(hy+2)+'L'+(hx+7)+' '+(hy+3)} stroke="#9c725b" strokeWidth="1" opacity=".37" strokeLinecap="round"/>
 </g>;
};
const SideLane:React.FC<{rear?:boolean}>=({rear=false})=><g>
 <path d="M0 0H540V960H0Z" fill="url(#povLane)"/><path d="M0 97L225 261V596L0 794Z" fill="#687f70"/><path d="M540 93L347 269V593L540 728Z" fill="#4c675a"/>
 <path d="M0 794L225 596L347 593L540 728V960H0Z" fill="url(#floor)"/><path d="M5 930L257 597M248 960L282 597M471 960L317 596M21 840L490 824" fill="none" stroke="#9f9d80" strokeWidth="3" opacity=".26"/>
 <path d="M8 179L123 247L121 591L8 703Z" fill={rear?'#637d6e':'#746549'}/><path d="M25 204L104 248L102 579L25 649Z" fill={rear?'#536f61':'#b18a61'}/>
 <path d="M39 290L91 315M38 346L90 363M38 401L90 410" stroke={rear?'#97a18a':'#9c7f58'} strokeWidth="3" opacity=".54"/>
 <path d="M443 252L505 205L505 276L442 307Z" fill="#4e675b"/><path d="M450 267L497 234M449 283L495 253M449 297L495 269" stroke="#87927b" strokeWidth="2.5" opacity=".46"/>
 <path d="M195 626L338 606L397 638L232 674Z" fill="#958c6d"/><path d="M218 637L336 617M225 644L347 621M233 650L354 626" stroke="#bad0a2" strokeWidth="2" opacity=".32"/>
 <ellipse cx="198" cy="704" rx="38" ry="10" fill="url(#porchAO)"/><path d="M177 648L220 640L215 699L186 706Z" fill="url(#wood)"/><path d="M200 655Q176 629 170 608Q191 612 202 632Q221 594 239 594Q237 628 204 654" fill="#6b886f"/>
 </g>;
const BackOpening:React.FC=()=> <g>
 <path d="M245 229L486 190V631L246 676Z" fill="#394d43"/><path d="M253 239L471 212V620L253 664Z" fill="#7c7861"/>
 <g clipPath="url(#narrowBack)"><path d="M257 248L467 218V662L258 662Z" fill="#a49a7c"/><path d="M258 340L462 316V516L258 529Z" fill="url(#tile)"/><path d="M275 447L451 421V438L278 468Z" fill="url(#wood)"/><path d="M277 464L451 438V560L275 592Z" fill="url(#lowWood)"/><path d="M275 493L445 465M344 459L344 576" stroke="#5f6554" strokeWidth="3.5"/><path d="M309 428L369 417L407 433L346 446Z" fill="#8e9e8d"/><ellipse cx="354" cy="429" rx="27" ry="6" fill="#526b61"/><path d="M361 428V410Q362 402 370 405" fill="none" stroke="#b7c0a9" strokeWidth="3.7"/><path d="M276 578L448 547L465 578L295 618Z" fill="url(#wood)"/><path d="M294 615L292 659M440 583L439 633" stroke="#6d604a" strokeWidth="7"/></g>
 <path d="M257 250L298 268L296 614L257 654Z" fill="url(#povDoor)"/><path d="M284 431h10" stroke="#c3aa82" strokeWidth="5" strokeLinecap="round"/><path d="M253 658L469 616L481 633L258 679Z" fill="#aea184"/>
 </g>;

/** Narrative prop: vector recreation of the provided green Grab helmet, matching its silhouette and visor. */
export const GrabHelmetShell:React.FC<{dark?:boolean;prefix?:string;showBrand?:boolean}>=({dark=false,prefix='grab',showBrand=true})=><g>
 <defs>
  <linearGradient id={prefix+'Shell'} x1=".13" y1="0" x2=".84" y2="1"><stop stopColor={dark?'#397d72':'#50bd90'}/><stop offset=".30" stopColor={dark?'#146a56':'#169b69'}/><stop offset=".66" stopColor={dark?'#14574d':'#087c55'}/><stop offset="1" stopColor={dark?'#103c43':'#22574d'}/></linearGradient>
  <linearGradient id={prefix+'Visor'} x1="0" y1="0" x2=".62" y2="1"><stop stopColor={dark?'#263d4d':'#2e3b40'}/><stop offset=".53" stopColor={dark?'#344957':'#455154'}/><stop offset="1" stopColor={dark?'#48616c':'#6a7b73'}/></linearGradient>
  <linearGradient id={prefix+'Stripe'} x1="0" y1="0" x2=".70" y2="1"><stop stopColor={dark?'#b6d0c6':'#f2f6e9'}/><stop offset="1" stopColor={dark?'#749d97':'#c3d6c5'}/></linearGradient>
 </defs>
 <path d="M-35 23Q-40-19-11-47Q15-73 49-65Q81-61 101-35Q116-14 113 18Q113 51 93 68Q75 84 42 85Q3 85-21 67Q-34 50-35 23Z" fill={'url(#'+prefix+'Shell)'}/>
 <path d="M16-63Q23-65 31-66Q36-49 39-38L27-35Q23-51 16-63Z M39-65Q47-64 54-62Q62-51 64-39L52-37Q48-52 39-65Z" fill={'url(#'+prefix+'Stripe)'} opacity=".96"/>
 <path d="M-13-45Q-4-51 3-54L2-35L-9-29Z M81-49L92-38L99-24L90-27Z" fill={dark?'#29484c':'#31544a'}/><path d="M-33 14Q-24-24-5-37Q-14-6-12 16Q-9 49 8 72Q-17 63-26 48Z" fill={dark?'#194f4a':'#247e5c'} opacity=".39"/>
 <path d="M-12-3Q37 7 108-11Q116 13 107 43Q96 67 68 77Q44 84 19 72Q-4 59-10 36Q-15 13-12-3Z" fill={'url(#'+prefix+'Visor)'} stroke={dark?'#25434c':'#395348'} strokeWidth="1.5"/>
 <path d="M-9 0Q42 10 107-8" fill="none" stroke={dark?'#668b91':'#95b0a0'} strokeWidth="2.2" opacity=".58"/>
 <path d="M0 8Q10 10 17 9Q22 42 43 77Q32 75 23 70Q7 40 0 8Z" fill="#cfdfd2" opacity={dark?.065:.12}/>
 <path d="M91 2Q102-1 105-3Q108 15 100 39Q92 55 82 62" fill="none" stroke="#b8d0c3" opacity=".28" strokeWidth="2.4" strokeLinecap="round"/><path d="M4 49Q18 67 42 73Q64 79 87 66" fill="none" stroke="#c4ddd1" opacity=".16" strokeWidth="1.6" strokeLinecap="round"/>
 <ellipse cx="-15" cy="6" rx="6.4" ry="11.6" fill="#314741"/><ellipse cx="-15" cy="6" rx="3" ry="6" fill="#759b88" opacity=".7"/><path d="M-19-1Q-14-6-10-2" fill="none" stroke="#a4b9a8" opacity=".4" strokeWidth="1.1"/>
 <path d="M-22 51Q-7 77 33 83Q70 89 95 66" fill="none" stroke="#aed0b9" opacity=".32" strokeWidth="2.1" strokeLinecap="round"/>
 {/* Hand-authored outlined lettering; no bitmap or font dependency. */}
 {showBrand&&<g transform="translate(12 -29) rotate(-3) scale(.85 .80) skewX(-5)" strokeLinecap="round" strokeLinejoin="round" fill="none">
  <path d="M19 3Q11-2 4 3Q-2 8 0 16Q3 24 13 24Q20 24 23 17V12H13 M28 23V13Q28 6 37 6 M54 23V14Q54 6 46 6Q38 6 38 15Q38 23 46 23Q54 23 54 15 M60 1V15Q60 23 68 23Q76 23 76 15Q76 6 68 6Q60 6 60 15" stroke={dark?'#c3ddd1':'#eaf5e9'} strokeWidth="3.6"/>
  <path d="M19 3Q11-2 4 3Q-2 8 0 16Q3 24 13 24Q20 24 23 17V12H13 M28 23V13Q28 6 37 6 M54 23V14Q54 6 46 6Q38 6 38 15Q38 23 46 23Q54 23 54 15 M60 1V15Q60 23 68 23Q76 23 76 15Q76 6 68 6Q60 6 60 15" stroke={dark?'#337b65':'#16885b'} strokeWidth=".85"/>
 </g>}
 <path d="M-29 24Q-32-10-12-36Q-2-49 13-54" fill="none" stroke="#b5efd0" strokeWidth="2.5" opacity={dark?.13:.34} strokeLinecap="round"/><path d="M-26-8Q-20-30-6-40" fill="none" stroke="#dcebe1" strokeWidth="1.2" opacity=".27" strokeLinecap="round"/>
 </g>;

const HelmetFaceTrack:React.FC<{mode?:string;children:React.ReactNode}>=({mode,children})=>mode==="s05"?<g data-qa-track="S05 - Helm pada meja">{children}</g>:mode==="s06start"?<g data-qa-track="S06 - Helm bangku awal">{children}</g>:mode==="s06end"?<g data-qa-track="S06 - Helm bangku akhir">{children}</g>:<g>{children}</g>;
const PovHelmet:React.FC<{x:number;y:number;size:number;settle:number;grip:number;handAlpha?:number;dark?:boolean;driverJacket?:boolean;shellQA?:string}>=({x,y,size,settle,grip,handAlpha=1,dark=false,driverJacket=false,shellQA})=>{
 const handDrop=(1-grip)*5;
 return <g transform={'translate('+x+' '+(y+settle*19)+') scale('+size+')'}>
 <g opacity={handAlpha} transform={'translate('+(-(1-handAlpha)*26)+' '+((1-handAlpha)*36)+')'}><path d="M-155 142Q-126 80-98 59Q-77 44-48 40L-14 22L11 52Q-34 99-49 159L-114 425H-302Z" fill="url(#povJacket)"/>
 <path d="M-89 67Q-64 51-46 47L-25 28" fill="none" stroke="#879988" strokeWidth="2.5" opacity=".55"/>{driverJacket&&<g><path d="M-145 130Q-110 77-81 62L-48 40L-30 34L-23 43Q-61 85-83 132L-110 224L-150 223Z" fill="#218d61" opacity=".76"/><path d="M-120 110Q-92 77-73 68L-54 56" fill="none" stroke="#cbd6bd" strokeWidth="5" strokeLinecap="round" opacity=".76"/></g>}
 <path d="M-37 39Q-27 23-6 20L15 17L33 33L29 48Q18 60 3 60L-16 57Z" fill="url(#povSkin)"/>
 </g>
 <HelmetFaceTrack mode={shellQA}><GrabHelmetShell dark={dark}/></HelmetFaceTrack>
 <g opacity={handAlpha} transform={'translate('+(-(1-handAlpha)*22)+' '+((1-handAlpha)*30)+')'}><path d={'M-32 '+(58+handDrop)+'Q-29 '+(49+handDrop)+'-22 '+(49+handDrop)+'Q-17 '+(49+handDrop)+'-15 '+(57+handDrop)+'L-9 '+(65+handDrop)+'Q4 '+(68+handDrop)+' 13 '+(73+handDrop)+'Q18 '+(79+handDrop)+' 10 '+(81+handDrop)+'L-2 '+(77+handDrop)+'Q-3 '+(82+handDrop)+'-9 '+(80+handDrop)+'Q-25 '+(76+handDrop)+'-32 '+(67+handDrop)+'Z'} fill="url(#povSkin)"/>
 <path d={'M-20 '+(65+handDrop)+'Q-12 '+(71+handDrop)+'-4 '+(73+handDrop)} stroke="#815952" strokeWidth="1.5" opacity=".58"/></g>
 </g>;
};
const PovSignal:React.FC<{lift:number;paused:boolean}>=({lift,paused})=><g transform={'translate('+(389-35*lift)+' '+(739-113*lift)+')'}>
 <path d="M183 350Q121 109 51 41L38 29L15 55Q63 109 62 153L69 350H208Z" fill="url(#povJacket)"/>
 <path d="M48 40Q38 15 27 4Q9-8-5-13Q-10-12-8-8L8 7L-8 1Q-17 0-13 6L4 17L-9 14Q-15 15-10 21L8 29L0 31Q-6 35 3 39L17 46L27 57Z" fill="url(#povSkin)"/>
 <path d="M14 31L28 33M7 17L23 25" stroke="#815e54" strokeOpacity={paused?.40:.22} strokeWidth="1.3" fill="none"/>
 </g>;
const HelmetLow:React.FC<{f:number}>=({f})=><g>
 <rect width="540" height="960" fill="url(#wall)"/><path d="M0 110L540 16V365L0 451Z" fill="url(#tile)"/><path d="M0 448L540 365V514L0 598Z" fill="url(#lowWood)"/>
 <path d="M0 534L540 423V572L0 690Z" fill="url(#wood)"/><path d="M0 671L540 554" stroke="#bb9a70" strokeWidth="3" opacity=".45"/><ellipse cx="257" cy="603" rx="91" ry="17" fill="url(#porchAO)"/>
 <PovHelmet x={212} y={503} size={1.17} settle={0} grip={1} handAlpha={0} shellQA="s05"/>
 <path d="M0 724L540 644V960H0Z" fill="url(#fall)" opacity=".18"/>
 </g>;

const HomeHelmet:React.FC<{f:number}>=({f})=><g>
 <rect width="540" height="960" fill="url(#povDarkWall)"/><path d="M0 143L167 144L194 649L0 723Z" fill="#375064"/><path d="M176 146L457 175L462 618L189 655Z" fill="#526379"/><path d="M213 181L413 203V568L211 591Z" fill="#344b60"/><path d="M226 205L401 222V562L225 579Z" fill="#405b72"/><path d="M309 213L311 570" stroke="#2c4559" strokeWidth="6"/>
 <path d="M0 675L223 605L540 636V960H0Z" fill="url(#floor)"/><path d="M0 602L331 544L494 622L163 691Z" fill="url(#lowWood)"/><path d="M0 602L163 691L494 622V649L157 719L0 629Z" fill="#48554f"/><path d="M32 630L27 762M163 714L159 799M456 656L452 758" stroke="#344c4c" strokeWidth="12" strokeLinecap="round"/><path d="M34 632L29 752M164 716L160 790M457 659L453 752" stroke="#687a75" strokeWidth="2.5" strokeLinecap="round" opacity=".42"/>
 <path d="M131 620L328 573M174 663L402 614" stroke="#b4a78a" opacity=".13" strokeWidth="1.7"/>
 <ellipse cx="354" cy="601" rx="22" ry="6" fill="url(#matteContact)"/><ellipse cx="349" cy="598" rx="8" ry="4" fill="none" stroke="#b4a881" strokeWidth="2"/><path d="M357 599L373 603L369 607L365 604L362 606L355 601Z" fill="#a99c79"/>
 <path d="M50 550H133L136 571H48Z" fill="#465b66"/><path d="M54 549L133 549L137 554H50Z" fill="#7c8b92"/><path d="M55 555L130 555" stroke="#a9afaa" opacity=".35" strokeWidth="1.4"/>
 <ellipse cx="228" cy="615" rx="134" ry="17" fill="url(#porchAO)"/>
 {f<57?<Interactive.G name="S06 - Helm saat sendiri" data-qa-track="S06 - Helm saat sendiri" style={{translate:"0px 0px",scale:1,rotate:"0deg"}}><PovHelmet x={184} y={521} size={1.12} settle={0} grip={1-.73*smooth(f,7,30)} dark driverJacket handAlpha={0} shellQA="s06start"/></Interactive.G>:<Interactive.G name="S06 - Helm penutup" data-qa-track="S06 - Helm penutup" style={{translate:"0px 0px",scale:1,rotate:"0deg"}}><PovHelmet x={184} y={521} size={1.12} settle={0} grip={1-.73*smooth(f,7,30)} dark driverJacket handAlpha={0} shellQA="s06end"/></Interactive.G>}
 </g>;