import React from 'react';
import {room} from './v32/worldA.mjs';
import {grade,gradeDefs} from './v32/grade.mjs';
import {materialCloth} from './v32/material-cloth.mjs';
import {filmicEnvironment,matteWhiteColor} from './v32/filmic-environment.mjs';
import {applyEmotionalLighting,memoryPreset} from './v32/emotional-lighting.mjs';
import {svgNodes} from './VectorPicture';
import {OPENING_LEAD} from '../config/vo-visual-clock';

const smooth=(f:number,a:number,b:number)=>{const x=Math.max(0,Math.min(1,(f-a)/(b-a)));return x*x*(3-2*x);};
const Message:React.FC<{f:number}>=({f})=>{
 const wake=smooth(f,4,12),drop=smooth(f,8,18);
 return <g>
 <defs>
  {/* Master chromatic wood: base #a27c57, warm window key and localized form shadow, no gray/blue endpoint. */}<linearGradient id="desk-grad" x1="0" y1="0" x2="1" y2=".85"><stop stopColor="#b28e6b"/><stop offset=".26" stopColor="#ab845f"/><stop offset=".54" stopColor="#a27c57"/><stop offset=".8" stopColor="#956f49"/><stop offset="1" stopColor="#87623c"/></linearGradient>
  <radialGradient id="desk-lamp" cx=".13" cy=".08" r=".82" gradientTransform="translate(0 .035) scale(1 .85)"><stop stopColor="#ffe3af" stopOpacity=".31"/><stop offset=".40" stopColor="#edcfa6" stopOpacity=".15"/><stop offset="1" stopColor="#d8bc97" stopOpacity="0"/></radialGradient>
  <linearGradient id="book-cover" x1="0" y1="0" x2="1" y2=".8"><stop stopColor="#82938b"/><stop offset=".5" stopColor="#5f7976"/><stop offset="1" stopColor="#44585c"/></linearGradient>
  <radialGradient id="ceramic" cx=".24" cy=".25" r=".92"><stop stopColor={matteWhiteColor("#e8ddc7")}/><stop offset=".57" stopColor="#c5b59b"/><stop offset="1" stopColor="#887e72"/></radialGradient>
  <radialGradient id="coffee" cx=".35" cy=".27" r=".9"><stop stopColor="#a87a53"/><stop offset=".55" stopColor="#79533a"/><stop offset="1" stopColor="#553d32"/></radialGradient>
  <radialGradient id="screen-bounce" cx=".5" cy=".35" r=".65"><stop stopColor="#d0bd9f" stopOpacity=".10"/><stop offset="1" stopColor="#c7a57e" stopOpacity="0"/></radialGradient>
  <linearGradient id="lock-wall" x1=".05" y1=".03" x2=".82" y2="1"><stop stopColor="#53687d"/><stop offset=".48" stopColor="#394d66"/><stop offset="1" stopColor="#283745"/></linearGradient>
  <linearGradient id="phone-edge" x1="0" y1=".3" x2="1" y2=".75"><stop stopColor="#9e9b96"/><stop offset=".16" stopColor="#53565a"/><stop offset=".85" stopColor="#30363a"/><stop offset="1" stopColor="#828585"/></linearGradient>
  <radialGradient id="desk-vig" cx=".24" cy=".24" r="1.02"><stop offset=".25" stopColor="#604a39" stopOpacity="0"/><stop offset=".63" stopColor="#604a39" stopOpacity=".17"/><stop offset="1" stopColor="#604a39" stopOpacity=".53"/></radialGradient>
  <filter id="contact" x="-45%" y="-45%" width="190%" height="190%"><feGaussianBlur stdDeviation="9"/></filter>
  <filter id="ambient-glow" x="-45%" y="-45%" width="190%" height="190%"><feGaussianBlur stdDeviation="19"/></filter>
  <clipPath id="screen-clip"><rect x="8" y="8" width="236" height="474" rx="27"/></clipPath>
 </defs>
 <rect width="540" height="960" fill="url(#desk-grad)"/>
 <path d="M0 92Q220 78 540 111M0 375Q220 362 540 389M0 710Q280 700 540 731" stroke="#624f41" strokeWidth="1.2" fill="none" opacity=".28"/>
 <path d="M0 98Q220 84 540 117M0 381Q220 368 540 395M0 716Q280 706 540 737" stroke="#dbc3a2" strokeWidth="1.2" fill="none" opacity=".13"/>
 <rect width="540" height="960" fill="url(#desk-lamp)"/>
 {/* Grain and receiver falloff remain beneath object layers. */}
 {Array.from({length:14},(_,i)=>{const y=34+i*69;return <path key={i} d={`M-20 ${y} C148 ${y-5*Math.sin(i)} 344 ${y+6*Math.cos(i)} 560 ${y+5}`} stroke={i%3===0?"#d6ac83":"#704e34"} strokeOpacity={i%3===0?.15:.10} strokeWidth={i%4===0?1.45:.75} fill="none" strokeLinecap="round"/>})}
 <rect width="540" height="960" fill="url(#desk-vig)" pointerEvents="none"/>
 {/* A quiet home surface. No framed picture, hand or call interface. */}
 <g transform="translate(-130 36) rotate(-9 130 105)">
  <rect x="8" y="9" width="223" height="294" rx="6" fill="#453d38" opacity=".18" filter="url(#contact)"/>
  <rect x="0" y="7" width="223" height="291" rx="6" fill="#a89d87"/>
  <rect x="0" y="1" width="223" height="286" rx="6" fill="url(#book-cover)"/>
  <path d="M14 2V287" stroke="#43575a" strokeWidth="2.2"/>
  <path d="M18 287H218" stroke="#d3c8ad" strokeWidth="1.6" opacity=".4"/>
 </g>
 <g transform="translate(520 102)">
  <ellipse cx="10" cy="12" rx="61" ry="59" fill="#42382d" opacity=".25" filter="url(#contact)"/>
  <circle r="53" cy="5" fill="#b0a18c"/>
  <circle r="47" fill="url(#ceramic)"/>
  <circle r="39" fill="#9c765b"/><circle r="35" fill="url(#coffee)"/>
  <path d="M-23 -24Q0 -37 21 -21" stroke="#cb9b77" strokeWidth="2.3" opacity=".5" fill="none"/>
 </g>
 <ellipse cx="272" cy="419" rx="157" ry="236" fill="url(#screen-bounce)" opacity={.85*wake} filter="url(#ambient-glow)"/>
 <g transform="translate(269 403) rotate(-5) translate(-126 -245)">
  <rect x="9" y="12" width="252" height="490" rx="38" fill="#352e29" opacity=".34" filter="url(#contact)"/><rect x="3" y="4" width="252" height="490" rx="35" fill="#352e29" opacity=".27"/>
  <rect x="3" y="5" width="252" height="490" rx="35" fill="#35383a"/>
  <rect x="0" y="0" width="252" height="490" rx="35" fill="url(#phone-edge)"/>
  <rect x="4" y="4" width="244" height="482" rx="31" fill="#1c242b"/>
  <rect x="8" y="8" width="236" height="474" rx="27" fill="#222a31"/>
  <g clipPath="url(#screen-clip)" opacity={wake}>
   <rect x="8" y="8" width="236" height="474" fill="url(#lock-wall)"/>
   <path d="M8 352Q105 265 244 312V482H8Z" fill="#70869a" opacity=".29"/>
   <path d="M8 395Q96 305 244 377V482H8Z" fill="#a6acaf" opacity=".13"/>
   <path d="M20 39h17m-13-4h8" stroke="#e1e8ec" strokeWidth="1.35" opacity=".7" strokeLinecap="round"/>
   <path d="M202 34q8-7 16 0m-12 5q4-4 8 0" stroke="#e1e8ec" strokeWidth="1.4" fill="none" strokeLinecap="round"/>
   <rect x="223" y="31" width="11" height="7" rx="2" fill="none" stroke="#e1e8ec" strokeWidth="1"/>
   <rect x="224.5" y="32.5" width="8" height="4" rx="1" fill="#e1e8ec"/>
   <path d="M121 82v-5a5 5 0 1 1 10 0v5" stroke="#ebedf0" strokeWidth="2" fill="none"/><rect x="119" y="81" width="14" height="11" rx="2" fill="#ebedf0"/>
   <g opacity={drop} transform={`translate(0 ${-24*(1-drop)})`}>
    <rect x="15" y="143" width="222" height="98" rx="18" fill={matteWhiteColor("#e2e5e4")} opacity=".97"/>
    <rect x="27" y="157" width="21" height="21" rx="5" fill="#6b9d87"/>
    <path d="M31 163Q31 160 37 160Q44 160 44 165Q44 171 38 171L34 174V170Q31 170 31 163Z" fill="#fff"/>
    <text x="54" y="172" fontSize="12.5" fontWeight="600" fill="#50605c">Pesan</text>
    <text x="225" y="172" fontSize="11" textAnchor="end" fill="#73817d">sekarang</text>
    <text x="27" y="195" fontSize="17.8" fontWeight="700" fill="#293c3b">Mama</text>
    <text x="27" y="219" fontSize="17.4" fill="#293c3b">Udah makan, nak?</text>
   </g>
   <rect x="83" y="461" width="86" height="3.4" rx="1.7" fill="#f4f4f1" opacity=".8"/>
  </g>
  <rect x="99" y="13" width="54" height="13" rx="6.5" fill="#151c22"/>
  <circle cx="139" cy="19.5" r="2.7" fill="#4a535c"/>
  <path d="M10 38Q8 21 25 12" stroke="#a5b1b3" strokeWidth="1" opacity=".4" fill="none"/>
 </g>

 </g>;
};
// Scene-local look: motivated window key, a quiet falloff in the environment on the painful phrase.
const mix=(a:string,b:string,u:number)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-u)+parseInt(b.slice(i,i+2),16)*u).toString(16).padStart(2,'0')).join('');
function finishMemory(markup:string,weight:number){
 const stops=(a:string[],b:string[])=>a.map((c,i)=>'<stop offset="'+[0,.52,1][i]+'" stop-color="'+mix(c,b[i],weight)+'"/>').join('');
 const field=(id:string,a:string[],b:string[])=>{
   const re=new RegExp('(<(?:linearGradient|radialGradient)\\b[^>]*id="'+id+'"[^>]*>)[\\s\\S]*?(</(?:linearGradient|radialGradient)>)','g');
   markup=markup.replace(re,(_,open,close)=>open+stops(a,b)+close);
 };
 field('wall15',['#c9c3af','#aeaa9a','#8a8885'],['#b6b5a7','#9d9c98','#7d7c78']);
 field('wood14',['#b89974','#977c60','#6c5a4c'],['#ad9475','#806d59','#5d554e']);
 field('curtain18',['#d0c5ae','#a99e88','#897f71'],['#b9b39f','#999884','#7b7a77']);
 field('cup12',['#d9ceb8','#b9ac96','#8d877b'],['#c8c3b2','#aba696','#827f76']);
 field('skin12',['#e2b799','#c9967b','#a27465'],['#dfb397','#c2917b','#9d7165']);
 // Identical gradient in translated actor spaces: shoulders and sleeves meet without a hard panel.
 for(const id of ['shared18-mama','shared18-mama-torso']) field(id,['#ae9272','#8f785e','#635c53'],['#a58d72','#84745e','#575650']);
 const id=markup.match(/id="(m16[0-9]+)-skin"/)?.[1];
 if(id){
   field(id+'-skin',['#e8c2ac','#d9ae99','#b88f7c'],['#e4c0ac','#d4a996','#b58d7b']);
   field(id+'-neck',['#b58c7a','#d2a591','#c39a87'],['#b28a79','#cda18e','#bf9685']);
   field(id+'-cloth',['#ae9272','#8f785e','#635c53'],['#a58d72','#84745e','#575650']);
   field(id+'-hair',['#826a58','#4b3d35','#302b29'],['#786456','#493c36','#2c2b2a']);
 }
 // Window remains a real background light source, but it is not the focal object.
 const window=mix('#b6b5b0','#9e9d99',weight), trim=mix('#d6d1be','#babdb1',weight);
 markup=markup.replaceAll('fill="#c2c0bb"','fill="url(#s01-window)"').replaceAll('fill="#f3e8d5"','fill="'+trim+'"').replaceAll('fill="#d8ac7e"','fill="#9b7f62"').replaceAll('fill="#fff4df"','fill="#d9d0bd"').replaceAll('fill="#906345"','fill="url(#s01-coffee)"');
 return '<defs><linearGradient id="s01-window" x1="0" y1="0" x2=".65" y2="1"><stop stop-color="'+mix('#dddbd6','#c4c2bd',weight)+'"/><stop offset="1" stop-color="'+window+'"/></linearGradient><radialGradient id="s01-coffee" cx=".28" cy=".34" r=".8"><stop stop-color="#9f7759"/><stop offset="1" stop-color="#644b3e"/></radialGradient></defs>'+markup;
}
export const S01Cinematic:React.FC<{globalFrame:number;vf:number}>=({globalFrame,vf})=>{
 const f=globalFrame-OPENING_LEAD;
 const memory=f>=70;
 const t=vf/30,hold=smooth(globalFrame,196,231);
 // A restrained, C2-continuous nod: only 3.6 degrees of pitch,
 // the face stays readable through the entire quote. No lateral sway or zoom.
 const soft=(a:number,b:number)=>{const u=Math.max(0,Math.min(1,(globalFrame-a)/(b-a)));return u*u*u*(u*(u*6-15)+10);};
 const gaze=(1-soft(142,180))+.24*soft(227,258);
 const posture=(1-soft(145,182))+.18*soft(231,260);
 const shot={focal:1040,pitch:.118+.062*gaze,xcam:-.49,eye:1.29-.012*posture,yaw:0,finish:true};
 const raw=memory?room(14.9,'memory',t-5,10000+vf,null,shot):'';
 return <svg viewBox="0 0 540 960" width="1080" height="1920" style={{position:'absolute',inset:0,overflow:'hidden',fontFamily:'MG Inter, Inter, Arial, sans-serif'}}>
  {memory?svgNodes(applyEmotionalLighting(filmicEnvironment(materialCloth(finishMemory('<defs>'+gradeDefs(0,Math.max(6,t))+'</defs>'+grade(raw,Math.max(6,t)),.18+.82*hold),'memory',.18+.82*hold),t,'memory'),memoryPreset(globalFrame)),'s01pesan-'):<Message f={globalFrame}/>}
 </svg>;
};