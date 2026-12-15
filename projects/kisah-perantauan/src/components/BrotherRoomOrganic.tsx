import React from 'react';
import {Interactive} from 'remotion';
// Port of reviewed V6.9 SVG and render.py frame equations. Lengths fixed in projected 2D.
type Pt=[number,number];
const clamp=(x:number)=>Math.max(0,Math.min(1,x));
const ease=(x:number)=>{x=clamp(x);return x*x*x*(x*(6*x-15)+10);};
const vec=(a:number):Pt=>[Math.cos(a*Math.PI/180),Math.sin(a*Math.PI/180)];
const add=(p:Pt,v:Pt,k=1):Pt=>[p[0]+v[0]*k,p[1]+v[1]*k];
const norm=(v:Pt):Pt=>[-v[1],v[0]];
const fmt=(p:Pt)=>`${p[0].toFixed(3)} ${p[1].toFixed(3)}`;
export const BrotherRoomOrganic:React.FC<{frame:number}>=({frame:f})=>{
 const id='kp-brother-organic-'+React.useId().replace(/[^a-zA-Z0-9_-]/g,'-');
 const paint=(s:string)=>`url(#${id}-${s})`;
 const t=f/30,g=ease((t-.65)/.85)*(1-ease((t-2.9)/.9)),l=ease((t-3.1)/.7);
 const S:Pt=[112,145],U=vec(105+13*g),V=vec(57-64*g),N=norm(U),M=norm(V),A=add(S,U,19),E=add(S,U,45),W=add(E,V,43);
 function join(sign:number){const p=add(E,N,sign*9.4),q=add(E,M,sign*9.4),den=U[0]*V[1]-U[1]*V[0],delta:Pt=[q[0]-p[0],q[1]-p[1]],k=(delta[0]*V[1]-delta[1]*V[0])/den;return add(p,U,Math.max(-13,Math.min(13,k)));}
 const Hdir=vec(57-64*g+2-8*g),Hn=norm(Hdir),H=(a:number,b:number)=>add(add(W,Hdir,a),Hn,b);
 const a=add(A,N,9.5),b=add(A,N,-9.5),e1=add(add(E,U,-9),N,9.5),e2=add(add(E,U,-9),N,-9.5),f1=add(add(E,V,10),M,9),f2=add(add(E,V,10),M,-9);
 const arm=`M${fmt(a)}L${fmt(e1)}Q${fmt(join(1))} ${fmt(f1)}L${fmt(H(0,6.5))}Q${fmt(H(6,8))} ${fmt(H(13,8))}Q${fmt(H(25,8))} ${fmt(H(27,1))}Q${fmt(H(28,-5))} ${fmt(H(21,-6))}L${fmt(H(13,-6))}Q${fmt(H(17,-12))} ${fmt(H(10,-12))}Q${fmt(H(6,-12))} ${fmt(H(4,-7))}L${fmt(H(0,-6.5))}L${fmt(f2)}Q${fmt(join(-1))} ${fmt(e2)}L${fmt(b)}Z`;
 const blink=Math.max(0,1-Math.abs(t-.45)/.09,1-Math.abs(t-3.9)/.09),eye=(2.8+.7*g+.25*l)*(1-.92*blink),br=2.1*g;
 const speech=ease((t-.7)/.2)*(1-ease((t-2.85)/.25)),op=speech*(.4+2.1*Math.sin(t*8)**2),mouth=op>.35?`M153 95Q161 93 170 95Q161 ${98+op} 153 95Z`:`M153 96Q161 ${100-2.8*l} 170 95`,mouthFill=op>.35?'#b48774':'none';
 const brows=`M140 ${67-br}Q146 ${64-br} 151 ${67-br+l}M175 ${67-br-l}Q181 ${64-br-l} 186 ${67-br-l}`,pal=H(13,0);
 return <svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 540 960" fontFamily="Arial,sans-serif">
<defs>
<linearGradient id={id+"-wall"} x2="85%" y2="100%">
<stop stopColor="#eee2ca"/>
<stop offset=".55" stopColor="#d9cbb0"/>
<stop offset="1" stopColor="#c0b198"/>
</linearGradient>
<linearGradient id={id+"-wallR"} x2="100%" y2="60%">
<stop stopColor="#d9cbb0"/>
<stop offset="1" stopColor="#b4a58e"/>
</linearGradient>
<linearGradient id={id+"-floor"} x2="30%" y2="100%">
<stop stopColor="#d1b693"/>
<stop offset=".55" stopColor="#bfa482"/>
<stop offset="1" stopColor="#a88b6e"/>
</linearGradient>
<linearGradient id={id+"-wood"} x2="70%" y2="100%">
<stop stopColor="#e6cba4"/>
<stop offset=".6" stopColor="#d5b68d"/>
<stop offset="1" stopColor="#bd9972"/>
</linearGradient>
<linearGradient id={id+"-edge"} x2="10%" y2="100%">
<stop stopColor="#d5b58c"/>
<stop offset="1" stopColor="#a68763"/>
</linearGradient>
<linearGradient id={id+"-support"} x2="100%" y2="40%">
<stop stopColor="#cfb18b"/>
<stop offset=".5" stopColor="#bc9b77"/>
<stop offset="1" stopColor="#a08465"/>
</linearGradient>
<linearGradient id={id+"-curtain"} x2="100%" y2="0%">
<stop stopColor="#cdbda1"/>
<stop offset=".27" stopColor="#e7d8bc"/>
<stop offset=".5" stopColor="#f1e4cb"/>
<stop offset=".76" stopColor="#d8c8ad"/>
<stop offset="1" stopColor="#cbb99c"/>
</linearGradient>
<linearGradient id={id+"-joinAO"} x1="0%" y1="0%" x2="0%" y2="100%"><stop stopColor="#60452f" stopOpacity=".36"/><stop offset="1" stopColor="#60452f" stopOpacity="0"/></linearGradient>
<radialGradient id={id+"-foot"}><stop stopColor="#5d4935" stopOpacity=".42"/><stop offset=".5" stopColor="#5d4935" stopOpacity=".20"/><stop offset="1" stopColor="#5d4935" stopOpacity="0"/></radialGradient>
<linearGradient id={id+"-drawer"} x1="0%" y1="0%" x2="40%" y2="100%"><stop stopColor="#cfac83"/><stop offset=".5" stopColor="#bd9972"/><stop offset="1" stopColor="#a48260"/></linearGradient>
<filter id={id+"-furniturePenumbra"} x="-25%" y="-40%" width="150%" height="180%"><feGaussianBlur stdDeviation="7"/></filter>
<clipPath id={id+"-floorReceiver"}><path d="M0 552L363 574 540 648V960H0Z"/></clipPath>
<linearGradient id={id+"-device"} x2="100%" y2="100%">
<stop stopColor="#8ea3a0"/>
<stop offset=".5" stopColor="#648084"/>
<stop offset="1" stopColor="#48636a"/>
</linearGradient>
<linearGradient id={id+"-pot"} x2="100%" y2="20%">
<stop stopColor="#cbbb9e"/>
<stop offset=".45" stopColor="#eee0c4"/>
<stop offset="1" stopColor="#c2b197"/>
</linearGradient>
<radialGradient id={id+"-leaf"} cx="30%" cy="20%" r="100%">
<stop stopColor="#b0c398"/>
<stop offset="1" stopColor="#7d9c76"/>
</radialGradient>
<radialGradient id={id+"-sun"}>
<stop stopColor="#fff3d1" stopOpacity=".5"/>
<stop offset="1" stopColor="#fff3d1" stopOpacity="0"/>
</radialGradient>
<radialGradient id={id+"-contact"}>
<stop stopColor="#665440" stopOpacity=".28"/>
<stop offset=".5" stopColor="#665440" stopOpacity=".12"/>
<stop offset="1" stopColor="#665440" stopOpacity="0"/>
</radialGradient>
<radialGradient id={id+"-skin"} cx="26%" cy="18%" r="100%">
<stop stopColor="#f0cdb2"/>
<stop offset=".5" stopColor="#e8bfa3"/>
<stop offset="1" stopColor="#dfb396"/>
</radialGradient>
<linearGradient id={id+"-gripSkin"} gradientUnits="userSpaceOnUse" x1="210" y1="88" x2="259" y2="179">
<stop stopColor="#edc6ab"/>
<stop offset=".4" stopColor="#e8bfa3"/>
<stop offset="1" stopColor="#dfb396"/>
</linearGradient>
<linearGradient id={id+"-freeSkin"} gradientUnits="userSpaceOnUse" x1="90" y1="147" x2="175" y2="250">
<stop stopColor="#edc6ab"/>
<stop offset=".48" stopColor="#e8bfa3"/>
<stop offset="1" stopColor="#dfb396"/>
</linearGradient>
<radialGradient id={id+"-skinLight"}>
<stop stopColor="#f0cdb2" stopOpacity=".33"/>
<stop offset="1" stopColor="#f0cdb2" stopOpacity="0"/>
</radialGradient>
<radialGradient id={id+"-skinShadow"}>
<stop stopColor="#c99b82" stopOpacity=".22"/>
<stop offset="1" stopColor="#c99b82" stopOpacity="0"/>
</radialGradient>
<radialGradient id={id+"-hair"} cx="24%" cy="17%" r="100%">
<stop stopColor="#86766a"/>
<stop offset=".55" stopColor="#706156"/>
<stop offset="1" stopColor="#594c42"/>
</radialGradient>
<radialGradient id={id+"-cloth"} gradientUnits="userSpaceOnUse" cx="139" cy="135" r="150">
<stop stopColor="#aec2b2"/>
<stop offset=".55" stopColor="#98b0a0"/>
<stop offset="1" stopColor="#7c998c"/>
</radialGradient>
<linearGradient id={id+"-pants"} x2="85%" y2="100%">
<stop stopColor="#8fa5ae"/>
<stop offset=".5" stopColor="#78939d"/>
<stop offset="1" stopColor="#607c87"/>
</linearGradient>
<radialGradient id={id+"-chair"} cx="24%" cy="15%" r="100%">
<stop stopColor="#a8b9aa"/>
<stop offset=".55" stopColor="#91a99a"/>
<stop offset="1" stopColor="#789286"/>
</radialGradient>
<linearGradient id={id+"-phone"} x2="100%" y2="100%">
<stop stopColor="#e0e6df"/>
<stop offset=".5" stopColor="#c4d0c9"/>
<stop offset="1" stopColor="#a0b4b1"/>
</linearGradient>
<radialGradient id={id+"-lens"} cx="25%" cy="20%" r="95%">
<stop stopColor="#71888e"/>
<stop offset="1" stopColor="#40575e"/>
</radialGradient>
<radialGradient id={id+"-ao"}>
<stop stopColor="#648376" stopOpacity=".17"/>
<stop offset="1" stopColor="#648376" stopOpacity="0"/>
</radialGradient>
<filter id={id+"-tiny"} x="-50%" y="-50%" width="200%" height="200%">
<feGaussianBlur stdDeviation="2.3"/>
</filter>
<path id={id+"-shirt"} d="M142 121Q161 134 181 120Q202 118 215 132Q225 142 230 151Q220 164 202 167L204 213Q207 233 211 247Q162 263 112 248L117 207L118 169Q103 173 91 162Q95 142 110 132Q122 124 142 121Z"/>
<clipPath id={id+"-shirtClip"}>
<use href={"#"+id+"-shirt"}/>
</clipPath>
<clipPath id={id+"-cuff"}>
<rect x="85" y="125" width="43" height="44"/>
</clipPath>
<path id={id+"-grip"} d="M202 153Q208 145 216 148L230 155Q235 158 233 150L224 119C222 113 220 109 221 104C218 101 218 97 221 94C224 91 228 93 230 95C234 91 239 94 240 99C242 105 240 111 242 118L254 151C260 166 254 176 243 179C234 182 227 177 220 172L201 162Q197 158 202 153Z"/>
<clipPath id={id+"-gripClip"}>
<use href={"#"+id+"-grip"}/>
</clipPath>
<clipPath id={id+"-armClip"}>
<path id={id+"-freeOutline"} d={arm}/>
</clipPath>
</defs>
<Interactive.G name="S04 — Lingkungan" data-qa-track="S04 — Lingkungan" style={{translate:"0px 0px",scale:1,rotate:"0deg"}}>
<rect width="540" height="960" fill={paint("wall")}/>
<path d="M363 0H540V648L363 574Z" fill={paint("wallR")}/>
<path d="M0 552L363 574 540 648V960H0Z" fill={paint("floor")}/>
<path d="M0 548L363 570 540 644" stroke="#c5b295" strokeWidth="9" fill="none"/>
<g stroke="#977c5f" strokeWidth="1.5" opacity=".11" fill="none">
<path d="M0 636L540 741M0 731L540 854M0 844L410 960M65 558L0 876M178 565L138 960M290 570L341 960M399 590L540 834"/>
</g>
<rect x="18" y="-20" width="235" height="244" rx="7" fill="#e9dabe"/>
<rect x="29" y="-9" width="213" height="219" rx="5" fill="#b5c9bf"/>
<g fill="#8ea99e" opacity=".55">
<rect x="35" y="77" width="55" height="133" rx="3"/>
<rect x="97" y="41" width="67" height="169" rx="3"/>
<rect x="171" y="101" width="63" height="109" rx="3"/>
</g>
<g fill="#e0e3cc" opacity=".65">
<path d="M44 89h12v15H44z M65 89h12v15H65z M44 119h12v15H44z M65 119h12v15H65z M110 57h13v17h-13z M138 57h13v17h-13z M110 89h13v17h-13z M138 89h13v17h-13z M183 115h14v15h-14z M207 115h14v15h-14z"/>
</g>
<path d="M135-9V210M29 101H242" stroke="#e4dbc2" strokeWidth="8"/>
<rect x="10" y="209" width="251" height="21" rx="6" fill={paint("edge")}/>
<rect x="10" y="209" width="251" height="8" rx="3" fill="#eadcbe"/>
<path d="M-20-20H48Q40 81 61 251Q26 260-20 246Z" fill={paint("curtain")}/>
<path d="M229-20H280Q272 96 294 249Q260 261 221 249Q235 102 229-20Z" fill={paint("curtain")}/>
<ellipse cx="120" cy="270" rx="350" ry="380" fill={paint("sun")}/>
</Interactive.G>
<Interactive.G name="S04 — Jam dinding" data-qa-track="S04 — Jam dinding" style={{translate:"0px 0px",scale:1,rotate:"0deg"}}>
<g transform="translate(320 111)">
<circle cy="3" r="29" fill="#806e55" opacity=".13"/>
<circle r="28" fill={paint("edge")}/>
<circle r="23" fill="#eee4d1"/>
<path d="M0-18V-15M0 15V18M-18 0H-15M15 0H18M0 0L-7-10M0 0L12-3" stroke="#8f8c7d" strokeWidth="2" fill="none" strokeLinecap="round"/>
<circle r="2.5" fill="#7b7c70"/>
</g>
</Interactive.G>
<Interactive.G name="S04 — Ambalan dan tanaman" data-qa-track="S04 — Ambalan dan tanaman" style={{translate:"0px 0px",scale:1,rotate:"0deg"}}>
<path d="M393 192L526 241 526 258 393 208Z" fill="#79634d" opacity=".16" filter={paint("tiny")}/>
<path d="M392 180L526 230 514 241 382 191Z" fill={paint("wood")}/>
<path d="M382 191L514 241V252L382 202Z" fill={paint("edge")}/><path d="M384 192L513 241" stroke="#efd3ab" strokeWidth="1.3" opacity=".42"/><path d="M383 202L514 252" stroke="#80644b" strokeWidth="2" opacity=".20"/>
<path d="M407 190L455 207" stroke="#70543d" strokeWidth="5" strokeLinecap="round" opacity=".18" filter={paint("tiny")}/><g transform="translate(425 197) skewY(20)">
<rect x="-16" y="-49" width="13" height="49" rx="3" fill="#8ca197"/>
<rect y="-39" width="15" height="39" rx="3" fill="#bfa084"/>
<rect x="19" y="-44" width="11" height="44" rx="2.5" fill="#7f958b"/>
<path d="M-13-42V-7M4-33V-7M22-37V-7" stroke="#e3d6bc" strokeWidth="1.4" opacity=".6"/>
</g>
<g transform="translate(492 215)">
<path d="M0-6Q-28-25-23-40Q-4-47 0-6M0-6Q4-51 18-46Q32-28 0-6M0-6Q-14-43-3-58Q11-53 0-6" fill={paint("leaf")}/>
<path d="M-14-7Q0-14 14-7L11 17Q0 24-11 17Z" fill={paint("pot")}/>
<ellipse cy="-7" rx="14" ry="4.5" fill="#a59476"/>
</g>
</Interactive.G>
<Interactive.G name="S04 — Meja komputer" data-qa-track="S04 — Meja komputer" style={{translate:"0px 0px",scale:1,rotate:"0deg"}}>
<g clipPath={paint("floorReceiver")}>
<path d="M43 665L337 629L540 727V788L442 761L87 705Z" fill="#72543a" opacity=".15" filter={paint("furniturePenumbra")}/>
<ellipse cx="60" cy="678" rx="35" ry="11" fill={paint("foot")}/><ellipse cx="346" cy="639" rx="28" ry="10" fill={paint("foot")}/><ellipse cx="493" cy="747" rx="73" ry="18" fill={paint("foot")}/></g>
<path d="M38 438Q38 431 46 432L85 436L83 671Q81 682 68 684L45 678Q36 675 36 665Z" fill={paint("support")}/>
<path d="M332 448L362 463V642L332 635Z" fill={paint("support")}/>
<path d="M426 516L540 548V768L443 737Q427 733 427 719Z" fill={paint("edge")}/>
<path d="M443 528L540 560V753L443 723Q435 720 435 710V538Q435 529 443 528Z" fill={paint("drawer")}/>
<path d="M440 530L540 562V583L440 550Z" fill={paint("joinAO")}/>
<path d="M440 584L540 617M440 645L540 677" stroke="#694e39" strokeWidth="2.2" opacity=".36" fill="none"/>
<path d="M442 587L540 620M442 648L540 680" stroke="#efd1aa" strokeWidth="1.2" opacity=".44" fill="none"/>
<path d="M473 565L501 575M473 626L501 636M473 689L501 698" stroke="#77583e" strokeWidth="6" opacity=".22" strokeLinecap="round"/>
<path d="M473 563L501 573M473 624L501 634M473 687L501 696" stroke="#e6ceb0" strokeWidth="5" strokeLinecap="round"/>
<path d="M38 450L84 453V483L38 480Z M332 463L362 474V500L332 489Z" fill={paint("joinAO")}/><path d="M22 419L363 438L540 506V570L401 522Q379 514 359 493Q344 477 319 477L34 463Q22 462 22 450Z" fill={paint("edge")}/>
<path d="M22 397Q22 388 34 389L363 409L540 478V551L402 501Q379 493 363 472Q346 453 318 453L35 438Q22 437 22 426Z" fill={paint("wood")}/>
<path d="M35 439L318 454Q346 454 363 473Q380 494 402 502L540 552" stroke="#f1d4ac" strokeWidth="2.5" opacity=".5" strokeLinecap="round" fill="none"/>
</Interactive.G>
<Interactive.G name="S04 — Monitor dan keyboard" data-qa-track="S04 — Monitor dan keyboard" style={{translate:"0px 0px",scale:1,rotate:"0deg"}}>
<ellipse cx="158" cy="416" rx="68" ry="16" fill={paint("contact")}/>
<path d="M146 361L165 362 168 400 147 402Z" fill={paint("device")}/>
<path d="M113 403Q115 398 125 398L176 401 195 414Q198 419 190 420L132 417 115 412Z" fill={paint("device")}/>
<g transform="matrix(.96 .055 -.025 .96 58 245)">
<rect x="2" y="3" width="191" height="124" rx="8" fill="#506a6d"/>
<rect width="191" height="124" rx="8" fill={paint("device")}/>
<rect x="4" y="4" width="183" height="114" rx="5" fill="#72938b"/>
<path d="M5 48L29 25 59 39 94 15 134 39 171 24 186 37V100H5Z" fill="#9ab6a6"/>
<path d="M5 62Q31 48 67 63T137 54T186 60V117H5Z" fill="#658a7b"/>
<path d="M13 111Q42 78 75 88T137 68T177 85" stroke="#bfae89" strokeWidth="15" fill="none" strokeLinecap="round"/>
<rect x="37" y="40" width="119" height="42" rx="6" fill="#456269" opacity=".88"/>
<text x="96" y="56" fill="#eee9d8" fontSize="9" textAnchor="middle" fontFamily="Arial">GAME LOBBY</text>
<text x="96" y="69" fill="#c8d6bd" fontSize="6" textAnchor="middle" fontFamily="Arial">Waiting for party...</text>
<circle cx="95" cy="120" r="1.5" fill="#bbd3ac"/>
</g>
<g transform="matrix(.96 .055 -.40 .51 94 415)">
<rect y="2" width="126" height="32" rx="5" fill="#687d78"/>
<rect width="126" height="32" rx="5" fill="#a0afa6"/>
<g fill="#70857d">
<rect x="6" y="5" width="8" height="6" rx=".7"/>
<rect x="18" y="5" width="8" height="6" rx=".7"/>
<rect x="30" y="5" width="8" height="6" rx=".7"/>
<rect x="42" y="5" width="8" height="6" rx=".7"/>
<rect x="54" y="5" width="8" height="6" rx=".7"/>
<rect x="66" y="5" width="8" height="6" rx=".7"/>
<rect x="78" y="5" width="8" height="6" rx=".7"/>
<rect x="90" y="5" width="8" height="6" rx=".7"/>
<rect x="102" y="5" width="8" height="6" rx=".7"/>
<rect x="114" y="5" width="8" height="6" rx=".7"/>
<rect x="6" y="14" width="8" height="6" rx=".7"/>
<rect x="18" y="14" width="8" height="6" rx=".7"/>
<rect x="30" y="14" width="8" height="6" rx=".7"/>
<rect x="42" y="14" width="8" height="6" rx=".7"/>
<rect x="54" y="14" width="8" height="6" rx=".7"/>
<rect x="66" y="14" width="8" height="6" rx=".7"/>
<rect x="78" y="14" width="8" height="6" rx=".7"/>
<rect x="90" y="14" width="8" height="6" rx=".7"/>
<rect x="102" y="14" width="8" height="6" rx=".7"/>
<rect x="114" y="14" width="8" height="6" rx=".7"/>
<rect x="6" y="23" width="18" height="5" rx="1"/>
<rect x="28" y="23" width="66" height="5" rx="1"/>
<rect x="98" y="23" width="22" height="5" rx="1"/>
</g>
</g>
<path d="M254 422L299 425 285 448 240 445Z" fill="#92a89d"/>
<ellipse cx="270" cy="433" rx="13" ry="8" fill={paint("device")}/>
</Interactive.G>
<Interactive.G name="S04 — Gelas" data-qa-track="S04 — Gelas" style={{translate:"0px 0px",scale:1,rotate:"0deg"}}>
<ellipse cx="443" cy="492" rx="25" ry="11" fill={paint("contact")}/>
<path d="M455 450Q474 446 472 459Q471 471 456 469" stroke="#c7b99e" strokeWidth="6" strokeLinecap="round" fill="none"/>
<path d="M425 444Q443 437 460 444L456 482Q443 494 429 482Z" fill={paint("pot")}/>
<ellipse cx="443" cy="444" rx="17.5" ry="6.5" fill="#f3e8d1"/>
<ellipse cx="443" cy="445" rx="13" ry="4" fill="#a48d74"/>
</Interactive.G>
<Interactive.G name="S04 — Abang — karakter soft" data-qa-track="S04 — Abang — karakter soft" style={{translate:"0px 0px",scale:1,rotate:"0deg"}}>
<g transform="translate(22 281) scale(1.49)">
<ellipse cx="164" cy="350" rx="119" ry="22" fill={paint("contact")}/>
<ellipse cx="105" cy="339" rx="17" ry="6" fill={paint("foot")}/><ellipse cx="237" cy="339" rx="17" ry="6" fill={paint("foot")}/><rect x="95" y="134" width="139" height="126" rx="22" fill={paint("chair")}/><path d="M98 238Q164 251 232 238L232 253Q164 265 98 253Z" fill={paint("joinAO")}/>
<path d="M101 245H117L111 337Q106 345 97 338Z M218 245H234L244 336Q238 345 230 337Z" fill={paint("support")}/>
<rect x="96" y="240" width="139" height="22" rx="10" fill={paint("chair")}/><path d="M105 244Q164 240 225 244" stroke="#d7e2ce" strokeWidth="1.2" fill="none" opacity=".32"/>
<ellipse cx="164" cy="252" rx="64" ry="12" fill={paint("contact")}/>
<path d="M164 237Q189 229 207 243Q221 254 221 272L228 328Q228 339 214 339Q201 339 199 329L190 283Q177 275 158 264Z" fill={paint("pants")}/>
<path d="M120 237Q143 229 161 242Q175 252 167 272L152 329Q148 342 133 339Q121 337 123 325L132 281Q113 265 120 237Z" fill={paint("pants")}/>
<path d="M123 327Q137 332 152 327L167 337Q174 348 160 350H119Q108 348 112 339Z M200 327Q214 333 228 327L245 337Q252 347 238 349H200Q188 347 192 338Z" fill="#526d71"/>
<path d="M115 347Q137 351 163 347M195 346Q218 351 241 346" stroke="#b3c0b7" strokeWidth="1.5" opacity=".4" strokeLinecap="round" fill="none"/>
<path d="M144 102L142 125Q161 139 181 123L180 102Z" fill={paint("skin")}/>
<g transform="rotate(7 161 108)">
<path d="M125 64Q114 61 115 74Q116 87 127 88L131 79Z" fill={paint("skin")}/>
<path d="M124 54Q125 29 155 25Q186 21 199 46L198 77Q194 100 177 112Q156 124 136 102Q124 88 124 54Z" fill={paint("skin")}/>
<path d="M124 73Q111 55 120 36Q133 14 158 14Q187 12 201 34Q211 52 199 70L190 46Q168 52 150 38Q140 51 129 54Z" fill={paint("hair")}/>
<path d={brows} stroke="#a28a76" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
<ellipse cx="146" cy="75" rx="2.5" ry={eye} fill="#746052"/>
<ellipse cx="181" cy="75" rx="2.5" ry={eye} fill="#746052"/>
<path d={mouth} stroke="#b48774" strokeWidth="1.4" fill={mouthFill} strokeLinecap="round"/>
</g>
<g transform="translate(197 62) rotate(-13)">
<g transform="matrix(.83 -.05 .025 1 0 0)">
<rect x="-1.4" y=".56" width="29.4" height="51" rx="5.5" fill="#8ba3a1"/>
<rect width="28" height="51" rx="5.5" fill={paint("phone")}/>
<path d="M6 1H21Q27 1 27 7V42" stroke="#edf1e8" strokeWidth=".55" opacity=".7" fill="none" strokeLinecap="round"/>
<rect x="3" y="3" width="19" height="19" rx="5" fill="#adbfba"/>
<g fill={paint("lens")} stroke="#cdd8d1" strokeWidth=".6">
<circle cx="8" cy="8" r="3.6"/>
<circle cx="17" cy="12" r="3.6"/>
<circle cx="8" cy="17" r="3.6"/>
</g>
<circle cx="18" cy="19" r="1.3" fill="#ede7d5"/>
</g>
</g>
<use href={"#"+id+"-grip"} fill={paint("gripSkin")}/>
<g clipPath={paint("gripClip")}>
<ellipse cx="232" cy="104" rx="8" ry="15" fill={paint("skinLight")}/>
<ellipse cx="227" cy="101" rx="5" ry="9" fill={paint("skinShadow")}/>
<ellipse cx="233" cy="116" rx="6" ry="13" fill={paint("skinLight")}/>
<ellipse cx="246" cy="172" rx="15" ry="8" fill={paint("skinShadow")}/>
</g>
<use href={"#"+id+"-shirt"} fill={paint("cloth")}/>
<g clipPath={paint("shirtClip")}>
<ellipse cx="119" cy="181" rx="15" ry="24" fill={paint("ao")}/>
<ellipse cx="202" cy="179" rx="13" ry="23" fill={paint("ao")}/>
<ellipse cx="170" cy="247" rx="47" ry="13" fill={paint("ao")}/>
</g>
<path d="M143 122Q161 137 181 121" stroke="#789588" strokeWidth="3" opacity=".25" fill="none" strokeLinecap="round"/>
<use href={"#"+id+"-freeOutline"} fill={paint("freeSkin")}/>
<g clipPath={paint("armClip")}>
<ellipse cx={pal[0]} cy={pal[1]} rx="14" ry="10" fill={paint("skinLight")}/>
</g>
<use href={"#"+id+"-shirt"} fill={paint("cloth")} clipPath={paint("cuff")}/>
</g>
</Interactive.G>
</svg>;
};
