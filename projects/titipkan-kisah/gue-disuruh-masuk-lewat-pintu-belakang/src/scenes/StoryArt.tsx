import React from 'react';
import {Interactive} from 'remotion';
import {OrganicDirectedCharacter} from './pov/OrganicFemaleCharacter';
import {compilePerformance,performanceAtFrame} from './pov/performance-beat';
const smooth=(f:number,a:number,b:number)=>{const t=Math.min(1,Math.max(0,(f-a)/(b-a)));return t*t*(3-2*t);};
export const StoryArt:React.FC<{index:number;f:number}>=({index,f})=>{
 const night=index===5,garden=index===1,threshold=index===0||index===2,late=index===4;
 const interruption=index===3&&f>=193,arrivalLook=smooth(f,19,57),rearLook=smooth(f,24,65);
 const guestTurn=9-21*smooth(f,93,133)+7*smooth(f,157,187), roomPeek=smooth(f,270,294);
 return <svg viewBox="0 0 540 960" width="1080" height="1920" style={{display:'block'}}>
 <defs>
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
  <linearGradient id="sofaSeat" x1="0" y1="0" x2=".2" y2="1"><stop stopColor="#a9a283"/><stop offset=".58" stopColor="#947f69"/><stop offset="1" stopColor="#726753"/></linearGradient>
  <linearGradient id="nightCloth" x1="0" y1="0" x2=".75" y2="1"><stop stopColor="#5c6880"/><stop offset=".55" stopColor="#404e68"/><stop offset="1" stopColor="#29374e"/></linearGradient>
  <linearGradient id="porchWash"><stop stopColor="#777f67" stopOpacity="0"/><stop offset="1" stopColor="#baa482" stopOpacity=".34"/></linearGradient>
  <clipPath id="paving"><path d="M0 651L354 510L540 609V960H0Z"/></clipPath>
  <clipPath id="mainDoor"><path d="M5 208L173 242V608L5 626Z"/></clipPath>
  <clipPath id="rearCabinet"><path d="M0 544L540 516V577L0 637Z"/></clipPath>
  <linearGradient id="fall" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#182324" stopOpacity="0"/><stop offset=".53" stopColor="#182326" stopOpacity=".20"/><stop offset="1" stopColor="#202d31" stopOpacity=".54"/></linearGradient>
 </defs>
 <defs><linearGradient id="helmet" x1="0" y1="0" x2=".85" y2="1"><stop stopColor="#87938d"/><stop offset=".55" stopColor="#526460"/><stop offset="1" stopColor="#303e41"/></linearGradient><linearGradient id="glaze"><stop stopColor="#e7d5b6"/><stop offset=".56" stopColor="#b1a48b"/><stop offset="1" stopColor="#879080"/></linearGradient><linearGradient id="roomlight" x1="1" y1="0" x2="0" y2="1"><stop stopColor="#e1bc89"/><stop offset=".62" stopColor="#ae9c7a"/><stop offset="1" stopColor="#807c69"/></linearGradient><pattern id="tile" width="59" height="41" patternUnits="userSpaceOnUse"><rect width="59" height="41" fill="#859286"/><path d="M0 40H59M58 0V41" stroke="#697e73" opacity=".5"/></pattern></defs>
 <rect width="540" height="960" fill="url(#wall)"/>
 {threshold?<g>
  <polygon points="0,99 354,135 540,32 540,960 0,960" fill="url(#wall)"/>
  <path d="M0 651L354 510L540 609V960H0Z" fill="url(#floor)"/>
  <path d="M0 731L354 510M84 960L354 510M378 960L354 510M540 783L354 510M0 823L540 714M0 916L540 807" stroke="#a79b7d" strokeOpacity=".19" fill="none" strokeWidth="2"/>
  <g clipPath="url(#paving)">
   <path d="M222 629L392 600L484 654L346 795L120 761Z" fill={index===0?'url(#lightSpill)':'url(#porchWash)'}/>
   <path d="M0 732L353 511L539 784" fill="none" stroke="#3b4e43" strokeWidth="3" opacity=".31"/>
  </g>
  {index===0?<Interactive.G name="S01 - Ambang pintu" data-qa-track="S01 - Ambang pintu" style={{translate:'0px 0px',scale:1,rotate:'0deg'}}><Door side={false} attention={arrivalLook}/></Interactive.G>:<Interactive.G name="S03 - Pintu belakang" data-qa-track="S03 - Pintu belakang" style={{translate:'0px 0px',scale:1,rotate:'0deg'}}><Door side attention={rearLook}/></Interactive.G>}
  <ellipse cx="354" cy="496" rx="220" ry="290" fill="url(#bounce)"/>
  {index===0?<g><path d="M0 105L58 115L65 665L0 698Z" fill="#33473d" opacity=".80"/><path d="M0 182L53 185M0 315L54 306M0 452L56 428" stroke="#637260" strokeWidth="7" opacity=".58"/><path d="M0 659L38 635L118 676L0 726Z" fill="#83745f" opacity=".65"/><path d="M64 629L209 605L217 617L67 642Z" fill="#7c7762"/><path d="M155 399L197 402L197 407L155 404Z" fill="#746750"/><path d="M160 405Q162 425 154 459L164 482L183 479L185 418L191 409Z" fill="url(#cloth)" opacity=".77"/><path d="M165 414L160 458M178 414L175 470" stroke="#d1b394" strokeWidth="2" opacity=".33"/></g>:<g><path d="M0 158L123 147L115 643L0 695Z" fill="#718277"/><path d="M0 202L115 178V225L0 279Z" fill="#536f61"/><path d="M0 206L115 181M0 230L115 201M0 255L115 222" stroke="#9e9b7f" strokeOpacity=".30" strokeWidth="3"/><path d="M37 406L95 374L95 414L38 448Z" fill="#52665c" opacity=".49"/><path d="M47 413L87 392M49 425L87 404" stroke="#939981" opacity=".40" strokeWidth="2"/><path d="M129 592L185 571L182 632Q155 645 139 638Z" fill="url(#wood)"/><path d="M152 595Q133 566 119 555Q144 555 156 572Q165 544 191 537Q176 560 161 591" fill="#738976"/><path d="M205 648L427 595L476 612L246 679L205 651Z" fill="#59574c"/><path d="M205 646L427 593L476 610L246 676Z" fill="#948c73" opacity=".86"/><path d="M228 646L427 600M237 651L442 603M247 656L449 607" fill="none" stroke="#c7b48e" opacity=".27" strokeWidth="2"/><ellipse cx="151" cy="642" rx="33" ry="7" fill="url(#shadow)"/></g>}
 {index===0&&<g><ellipse cx="98" cy="671" rx="126" ry="23" fill="url(#porchAO)" opacity=".56"/><ellipse cx="38" cy="675" rx="18" ry="4.4" fill="url(#porchAO)"/><ellipse cx="173" cy="652" rx="18" ry="4.5" fill="url(#porchAO)"/><path d="M-20 560L153 546L207 583L31 612Z" fill="url(#wood)"/><path d="M28 610L205 583V596L29 627Z" fill="#5b5147"/><path d="M35 621L47 619L43 674L35 678ZM170 600L181 599L176 652L166 652Z" fill="#60574b"/><path d="M-2 567L101 556M48 592L174 572M31 611L201 585" stroke="#d0ae82" strokeWidth="2" opacity=".25"/><ellipse cx="86" cy="578" rx="64" ry="13" fill="url(#shadow)"/><path d="M53 576Q86 585 119 570" stroke="#353c35" strokeOpacity=".41" strokeWidth="3.5" fill="none"/><path d="M30 570Q25 531 52 498Q81 473 119 490Q147 506 152 553L128 571Q93 594 51 579Z" fill="url(#helmet)"/><path d="M73 501Q116 486 141 527Q132 550 99 559L75 552Q88 536 78 518Z" fill="#34474b"/><path d="M86 505Q115 501 132 527Q120 537 105 540" fill="none" stroke="#a1b0a4" strokeWidth="3" opacity=".48"/><ellipse cx="169" cy="575" rx="22" ry="6.5" fill="url(#porchAO)" opacity=".60"/><ellipse cx="161" cy="572" rx="12" ry="5" fill="none" stroke="#bbad8c" strokeWidth="2"/><path d="M168 571L188 574L185 580L165 576Z" fill="#b1a48b"/></g>}
 </g>:garden?<g>
  <path d="M0 15L405 93L540 55V667L305 623L0 666Z" fill="url(#roomlight)"/>
  <path d="M0 658L311 562L540 631V960H0Z" fill="url(#floor)"/><path d="M59 625L306 549L504 624L254 717Z" fill="#9a8566" opacity=".58"/><path d="M78 629L306 561L485 627L255 704Z" fill="none" stroke="#ccac80" opacity=".39" strokeWidth="2.8"/>
  <path d="M97 960L313 562M326 960L313 562M0 770L540 697M0 847L540 754" fill="none" stroke="#aa9e80" strokeWidth="2" opacity=".30"/>
  <Interactive.G name="S02 - Rumah acara" data-qa-track="S02 - Rumah acara" style={{translate:"0px 0px",scale:1,rotate:"0deg"}}>
  <path d="M85 177L267 195V412L85 402Z" fill="url(#wood)"/><path d="M99 191L254 207V397L99 387Z" fill="url(#pane)"/><path d="M172 197V395M100 289L254 307" stroke="#837050" strokeWidth="5"/><path d="M279 400L346 418L533 581L489 594Z" fill="#e6c68f" opacity=".13"/><path d="M94 404L259 421L270 416L101 398Z" fill="#a98964"/>
  <path d="M91 385Q83 299 91 188L121 173Q126 265 119 319L127 410L91 425Z" fill="url(#cloth)"/><path d="M243 393L238 189L265 188L274 423Z" fill="url(#cloth)"/>
  <ellipse cx="280" cy="549" rx="167" ry="41" fill="url(#shadow)"/><path d="M100 430Q162 409 222 419L374 440Q404 448 408 476L411 541L117 548Q99 521 100 430Z" fill="#8b8b70"/><path d="M112 462Q186 435 270 445L382 456Q397 458 396 477L395 503L120 521Q111 498 112 462Z" fill="url(#sofaSeat)"/><path d="M125 504Q221 489 270 490L391 491M264 451L274 486" fill="none" stroke="#675f50" strokeOpacity=".42" strokeWidth="2.2"/><path d="M117 523L113 559M398 520L402 553" stroke="#5f5c4f" strokeWidth="10"/>
  <path d="M159 458L151 423L186 417L198 455ZM312 457L318 423L365 436L367 465Z" fill="#b39077"/>
  <ellipse cx="268" cy="626" rx="165" ry="39" fill="url(#shadow)"/><path d="M140 576L281 533L411 573L256 622Z" fill="url(#wood)"/><path d="M140 576L256 622L411 573V587L255 641L140 593Z" fill="#6f5b47"/><ellipse cx="153" cy="664" rx="15" ry="5" fill="url(#porchAO)"/><ellipse cx="254" cy="691" rx="18" ry="5" fill="url(#porchAO)"/><ellipse cx="392" cy="653" rx="16" ry="5" fill="url(#porchAO)"/><path d="M156 594L153 664M256 637L254 691M394 593L392 653" stroke="#665443" strokeWidth="9"/><path d="M167 585L253 613L340 587" fill="none" stroke="#c7a17b" opacity=".29" strokeWidth="2"/>
  <ellipse cx="268" cy="574" rx="49" ry="11" fill="#b9a58a"/><Cup x={247} y={569} size={.76}/><Cup x={269} y={573} size={.83}/><Cup x={291} y={578} size={.68}/>
  <path d="M450 240L494 253V319L449 304Z" fill="#7d6d5d"/><path d="M455 248L489 259V310L455 299Z" fill="#b8af8f"/><path d="M463 283L477 268L486 294Z" fill="#829078"/>
  </Interactive.G>
  <ellipse cx="200" cy="384" rx="290" ry="360" fill="url(#bounce)"/>
  <path d="M0 312Q39 330 68 373L74 635L0 685Z" fill="#766d5b"/><path d="M0 363Q48 382 52 430L54 612L0 654Z" fill="#938371"/><path d="M0 672L16 662L19 734L9 739Z" fill="#534d44"/>
  <g transform={`translate(${(1-roomPeek)*45} 0)`}><path d="M491 101L586 60V663L487 612Z" fill="#68796b"/><path d="M505 243L579 193V599L503 619Z" fill="#435b50"/><path d="M499 243L505 243L503 619L495 625Z" fill="#475e51"/><path d="M510 254L572 211" stroke="#b8aa82" strokeOpacity=".28" strokeWidth="3"/></g>
 </g>:night?<g>
  <path d="M0 647L540 603V960H0Z" fill="url(#floor)"/>
  <path d="M0 166L154 117L168 675L0 718Z" fill="#34475d"/><path d="M154 117L448 157V602L168 675Z" fill="url(#pane)" opacity=".48"/><path d="M448 157L540 99V643L448 602Z" fill="#2b3d52"/><path d="M172 607L448 554V610L168 675Z" fill="#52667c"/><path d="M59 477L121 452V462L60 486Z" fill="#63778c"/><path d="M99 456Q79 425 68 415Q93 418 101 435Q109 417 125 410Q122 432 104 455" fill="#556e70"/><path d="M84 456L112 449L111 469L87 477Z" fill="#686e7d"/>
  <path d="M164 136L434 173L435 458L172 447Z" fill="#394b63" opacity=".52"/><path d="M181 168L409 191L410 362L180 352Z" fill="url(#pane)" opacity=".74"/><path d="M293 180L296 357M183 262L410 279" stroke="#424f66" strokeWidth="6"/><path d="M182 350L410 362L420 374L178 363Z" fill="#65738a"/><path d="M187 366L406 375L511 529L204 496Z" fill="#91a7bc" opacity=".11"/>
  <path d="M0 361H540V457H0Z" fill="url(#bounce)"/>
  <ellipse cx="260" cy="612" rx="140" ry="64" fill="url(#shadow)"/>
  <Interactive.G name="S06 - Istri berhenti" data-qa-track="S06 - Istri berhenti" style={{translate:'0px 0px',scale:1,rotate:'0deg'}}><Actor id="istri" x={289} y={368} z={.89} gaze={-.35+.43*smooth(f,42,112)} tilt={4-6*smooth(f,29,111)} weight={smooth(f,22,120)} blink={blinkAt(f,67,3)+blinkAt(f,197,3)} role="apology" dark/></Interactive.G>
  <path d="M0 614Q63 582 161 596L209 625L540 603V737Q364 753 177 773L0 740Z" fill="url(#nightCloth)"/><path d="M0 615Q74 587 161 603L205 630L540 611" fill="none" stroke="#78849a" strokeWidth="3" opacity=".38"/><path d="M42 624Q96 610 163 619L201 641L523 625" fill="none" stroke="#34445d" strokeWidth="2.2" opacity=".59"/>
 </g>:<g>
  <path d="M0 663L540 609V960H0Z" fill="url(#floor)"/>
  <path d="M0 114L136 90L140 637L0 680Z" fill="#52675a"/><path d="M13 137L118 118V543L13 576Z" fill="#455b51"/>
  <path d="M309 116L513 137V322L309 307Z" fill="url(#wood)"/><path d="M325 132L497 151V307L325 292Z" fill="url(#pane)"/>
  <path d="M410 143V300" stroke="#7a6c58" strokeWidth="5"/>
  <path d="M135 341L540 330V521L135 546Z" fill="url(#tile)"/><path d="M21 494L188 477L254 523L58 561Z" fill="#a2ae9b"/><path d="M58 556L254 523L251 628L57 657Z" fill="#718476"/><path d="M136 546L133 647M66 585L247 552" stroke="#536c61" strokeWidth="3"/><ellipse cx="146" cy="518" rx="51" ry="12" fill="#6f837a"/><ellipse cx="147" cy="517" rx="38" ry="8" fill="#53675f"/><path d="M161 514V494Q161 480 172 482Q183 484 180 494" fill="none" stroke="#b6c0af" strokeWidth="4" strokeLinecap="round"/><path d="M0 542L540 515V605L0 660Z" fill="#7f7563" opacity=".62"/>
  <path d="M0 539L540 511V535L0 563Z" fill="url(#wood)"/>
  <path d="M15 635L535 574M268 561L266 606" stroke="#514a43" strokeOpacity=".57" strokeWidth="3"/>
  <path d="M436 457L519 447L524 461L439 473Z" fill="#5a6a5a" opacity=".46"/><g transform="translate(24 -3)"><path d="M448 454V422Q448 417 454 418L469 417Q474 419 474 424L473 454Z" fill="url(#glaze)"/><ellipse cx="461" cy="421" rx="13" ry="3.2" fill="#b5a485"/><path d="M475 426q14-5 14 6q-1 8-14 10" fill="none" stroke="#afa084" strokeWidth="2"/></g><path d="M38 399L99 399V407H38Z" fill="#a89875"/><path d="M53 407L78 407L74 471Q63 474 57 474Z" fill="url(#cloth)"/><path d="M469 481H492L490 520H472Z" fill="#657465"/><ellipse cx="482" cy="481" rx="11" ry="4" fill="#8c9a7e"/><path d="M483 488Q474 462 464 457M485 488Q495 463 506 457" stroke="#918466" strokeWidth="2" fill="none"/><ellipse cx="280" cy="401" rx="285" ry="345" fill="url(#bounce)"/>
  {late?<Interactive.G name="S05 - Diam di dapur" data-qa-track="S05 - Diam di dapur" style={{translate:'0px 0px',scale:1,rotate:'0deg'}}><Actor id="istri" x={315} y={367} z={1.25} gaze={-.30+.12*smooth(f,12,33)-.35*smooth(f,52,121)} tilt={-2+5*smooth(f,52,120)} weight={smooth(f,51,134)} blink={blinkAt(f,93,3)} role="silent"/></Interactive.G>:<Interactive.G name="S04 - Percakapan dapur" data-qa-track="S04 - Percakapan dapur" style={{translate:'0px 0px',scale:1,rotate:'0deg'}}>
  {!interruption&&<Actor id="tamu" x={136} y={358} z={.83} gaze={.12-.38*smooth(f,100,140)+.30*smooth(f,151,181)} tilt={-6+4*smooth(f,107,155)} weight={.35*smooth(f,105,153)} blink={blinkAt(f,84,3)} role="question" headTurn={guestTurn}/>}
  {!interruption&&<Actor id="istri" x={419} y={380} z={.64} gaze={-.58+.11*smooth(f,117,182)} tilt={3+3*smooth(f,140,182)} weight={smooth(f,123,185)} blink={blinkAt(f,145,3)} role="silent"/>}
  <Actor id="mertua" x={interruption?251:286} y={interruption?362:418} z={interruption?1.26:.63} gaze={interruption?-.71+.20*smooth(f,212,270):-.49-.15*smooth(f,103,160)} tilt={interruption?-4+4*smooth(f,204,264):4} weight={smooth(f,158,239)} blink={blinkAt(f,267,3)} role={interruption?"interject":"observe"}/>
  </Interactive.G>}
    {!late&&!interruption&&<g><path d="M0 544L540 516V577L0 637Z" fill="url(#lowWood)"/><g clipPath="url(#rearCabinet)"><path d="M0 573L540 542M186 543L181 628M362 531L358 608" stroke="#424c45" opacity=".24" strokeWidth="3"/><path d="M65 577L95 574M249 563L281 560M419 548L451 545" stroke="#b2a489" opacity=".43" strokeWidth="2.5" strokeLinecap="round"/></g><path d="M0 539L540 511V528L0 558Z" fill="url(#wood)"/><path d="M0 558L540 528" stroke="#514a43" strokeOpacity=".24" strokeWidth="4"/></g>}
  <path d="M0 665L540 597L540 657L0 724Z" fill="url(#wood)"/><path d="M0 724L540 657V686L0 758Z" fill="#665a4c"/><ellipse cx="77" cy="680" rx="51" ry="13" fill="url(#shadow)"/><ellipse cx="76" cy="675" rx="32" ry="7" fill="#a79174"/><ellipse cx="76" cy="673" rx="28" ry="6" fill="#d4c1a0"/><path d="M394 645L486 634L502 645L410 657Z" fill="#b2a690" opacity=".55"/>
  <path d="M0 676L540 614" stroke="#c1a984" strokeOpacity=".46" strokeWidth="2"/>
  <path d="M33 703L327 669M137 707L483 662" stroke="#d1b48e" strokeOpacity=".10" fill="none" strokeWidth="1.5"/>
 </g>}
 <rect y="680" width="540" height="280" fill="url(#fall)" pointerEvents="none"/>
 </svg>;
};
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
const identities={istri:{person:'sister',hair:'bob',skin:'#d3a48d',shirt:'#977785',pants:'#43566b',shape:{faceLength:1.04,faceWidth:.93,shoulderWidth:186,neckWidth:46,handSize:.27}},mertua:{person:'father',hair:'side',skin:'#c39980',shirt:'#988766',pants:'#575f54',shape:{faceWidth:1.11,faceLength:1.03,shoulderWidth:246,neckWidth:66}},tamu:{person:'brother',hair:'short',skin:'#bd9278',shirt:'#738c85',pants:'#4e655f',shape:{faceWidth:1.07,faceLength:.95,shoulderWidth:221,neckWidth:58}}} as const;
const Actor:React.FC<{id:keyof typeof identities;x:number;y:number;z:number;gaze:number;tilt:number;weight:number;role?:"observe"|"question"|"interject"|"silent"|"apology";headTurn?:number;blink?:number;dark?:boolean}>=({id,x,y,z,gaze,tilt,weight,role="observe",headTurn,blink=0,dark=false})=>{
 const p=identities[id],v=performanceAtFrame(motion,weight*100),scale=z*.82,turn=headTurn??(id==='istri'?(role==='apology'?-9:-22):id==='tamu'?9:role==='interject'?-22:-13);
 const directed=id==='istri'?role==='apology'?1.9:1.35:role==='interject'?.56:.25;
 return <g data-actor-id={id} transform={'translate('+(x-180*scale)+' '+(y-151*scale)+') scale('+scale+')'}>
 <OrganicDirectedCharacter {...p} id={'s02story-'+id} headwear='none' depth={.92} gaze={gaze} blink={blink} tilt={tilt+v.headTilt} turn={turn} mood={id==='istri'?'hesitant':'neutral'} world={{direction:{x:.75,y:.40},key:dark?'#a4b1d1':'#f3d5a8',shade:dark?'#394d69':'#585b58',bounce:dark?'#586b83':'#cba986',strength:dark?.40:.52,fill:.39}} posture={{mode:dark?'standing':'bust',bodyLean:id==='tamu'?-4+v.bodyLean:2+v.bodyLean,shoulderRotation:id==='istri'?4:-4,weightShift:id==='istri'?weight*4:0}} acting={{intensity:.68,tension:v.tension,gazeY:v.gazeY*directed}}/>
 </g>;
};
