import {familyPhoto} from './v32/familyPhoto.mjs';
import {emotionalWindow,emotionalReceiver} from './v32/depth.mjs';
import {matteWhiteColor} from './v32/filmic-environment.mjs';
import {freshCloth,fabricOffsets,freshStops} from './v32/material-cloth.mjs';
const sofaTones=[freshCloth.sage,freshCloth.rose,freshCloth.lilac];
import React from 'react';
import {OrganicPovHand} from '../components/OrganicPovHand';
import {face} from './v32/face.mjs';
import {skinPalette,handSkinDefs,hijabFields,assignHijab} from './v32/character-material.mjs';
import {grade,gradeDefs} from './v32/grade.mjs';
import {svgNodes,VectorPicture} from './VectorPicture';

// Local frames within S02. The five VO beats start at 0, 86, 138, 184 and 253.
const ink='#43312d',skin='#e4a780',shade='#ba7659',cream='#fff3da',teal='#416867'
const mixTone=(a:string,b:string,k:number)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-k)+parseInt(b.slice(i,i+2),16)*k).toString(16).padStart(2,'0')).join('');
// Master §§3A/4/5A: world-lit broad material fields in local head coordinates; preserve expression.
const portraitLook=(input:string,role:string,angle:number,mood:number)=>{
 const id='s02-'+role+'-',base=role==='kid'?'#d5a78c':role==='mom'?skinPalette('mom')[1]:role==='brother'?'#cea087':'#c99b83';
 const shadow=mixTone('#8f6c60','#7b7270',mood*.22),key='#f2d5b7',hairBase=role==='mom'?'#504138':'#4c4038';
 const field=(name:string,cx:number,cy:number,r:number,colors:string[],os:number[])=>'<radialGradient id="'+id+name+'" gradientUnits="userSpaceOnUse" gradientTransform="rotate('+(-angle).toFixed(2)+' 0 0)" cx="'+cx+'" cy="'+cy+'" r="'+r+'">'+colors.map((c,i)=>'<stop offset="'+os[i]+'" stop-color="'+c+'"/>').join('')+'</radialGradient>';
 const defs=field('skin',-30,-24,112,[mixTone(base,key,.40),mixTone(base,key,.12),base,mixTone(base,shadow,.43)],[0,.40,.70,1])+field('neck',-19,58,58,[mixTone(base,key,.10),mixTone(base,shadow,.16),mixTone(base,shadow,.45)],[0,.50,1])+field('hair',-33,-53,113,[mixTone(hairBase,'#b49a80',.39),mixTone(hairBase,'#b49a80',.21),hairBase,mixTone(hairBase,'#2d2928',.55)],[0,.34,.66,1])+field('back',-43,-42,127,[mixTone(hairBase,'#947f6b',.08),hairBase,mixTone(hairBase,'#272524',.47)],[0,.50,1])+field('earL',-58,0,24,[mixTone(base,key,.12),base,mixTone(base,shadow,.36)],[0,.5,1])+field('earR',48,0,25,[base,mixTone(base,shadow,.18),mixTone(base,shadow,.40)],[0,.50,1])+hijabFields(id,'lilac',angle);
 input=input.replace(/<path[^>]*stroke="#(?:b0a08b|9e7d64|d0d3b9)"[^>]*\/>/g,'');
 if(role==='mom')input=input.replace('fill="url(#hair)"','fill="url(#'+id+'back)"');
 input=input.replaceAll('fill="url(#hair)"','fill="url(#'+id+'hair)"').replaceAll('fill="url(#hijab)"','fill="url(#'+id+'hijab)"').replaceAll('fill="url(#skin2)"','fill="url(#'+id+'skin)"').replaceAll('fill="url(#skin)"','fill="url(#'+id+'neck)"').replaceAll('fill="#c9987d"','fill="url(#'+id+'earL)"').replaceAll('fill="#bd8b73"','fill="url(#'+id+'earR)"');
 const reduce=(suffix:string,values:string[])=>{
  const re=new RegExp('(<radialGradient id="soft-face-'+role+'-'+suffix+'"[^>]*>)([\\s\\S]*?)(</radialGradient>)');
  input=input.replace(re,(_,a,b,c)=>{let i=0;return a+b.replace(/stop-opacity="[^"]+"/g,()=>('stop-opacity="'+values[i++]+'"'))+c;});
 };
 reduce('skinlight',['.20','.065','0']);reduce('skinshade',['.17','.055','0']);reduce('cheek',['.085','.025','0']);reduce('softsocket',['.08','.025','0']);
 input=input.replace(/(<path[^>]*stroke="#ac7b65"[^>]*opacity=")[^"]+/g,'$1.14').replace(/(<path[^>]*stroke="#ac806a"[^>]*opacity=")[^"]+/g,'$1.14').replace(/stroke-opacity=".85"/g,'stroke-opacity=".69"').replace(/stroke-opacity=".61"/g,'stroke-opacity=".48"').replace(/opacity=".68"\/>/g,'opacity=".45"/>');
 return '<defs>'+defs+'</defs>'+assignHijab(input,id);
};
export const ReportCardPOV:React.FC<{frame:number; visualFrame:number}>=({frame:f,visualFrame})=>{
const time=visualFrame/30;
const S=(a:number,b:number)=>{let t=Math.min(1,Math.max(0,(f-a)/(b-a)));return t*t*(3-2*t)},sin=Math.sin
const fam=f>=184,phone=f>=138&&!fam,down=S(73,109),look=S(271,306),step=sin(f*.24)*(1-S(33,61)),pat=S(12,35)-S(55,75),turn=S(223,251),talk=fam?(.5+.5*sin(f*.87))*(1-S(248,262)):0
// Seated actors are anchored to the same table plane; only the head/shoulders breathe.
const tableBack=486;
const patWrist:[number,number]=[243-41*pat+56*sin(Math.PI*pat),358-109*pat+sin(f*.34)*pat*1.6];
const outfits=[freshCloth.schoolMama,freshCloth.schoolKid,freshCloth.rose,freshCloth.sage];
const actorPositions=[{x:fam?111:344,y:298,z:1.1},{x:fam?267:165,y:fam?318:300,z:fam?.92:.88},{x:438,y:330,z:1.06}];
const material=(kind:number)=>'url(#seated-cloth-'+kind+')';
const person=(x:number,y:number,z:number,kind:number,gaze:number,smile:number,angle=0)=>{
const mom=kind===0;
const role=['mom',fam?'brother':'kid','aunt','uncle'][kind];
const compareBeat=fam?S(189,216)*(1-S(247,270)):0;
const hopeful=!fam?pat:0;
const withdrawal=fam?S(240,275):S(67,108);
const act=kind===0?{focus:.25+.55*hopeful+.34*compareBeat,tension:.43*compareBeat,warmth:.66*hopeful+.16*(1-withdrawal)}:kind===1?{focus:.30+.35*hopeful+.35*compareBeat,tension:.23*compareBeat,warmth:.48*hopeful*(1-withdrawal)+.10}: {focus:.38+.42*compareBeat,tension:.23*withdrawal,warmth:.23*(1-withdrawal)};
const portrait=face(role,time+kind*.33,mom?-smile:smile,mom?talk:0,gaze,act);
// With her hair pinned up, the back section stops behind the ears.
const head=mom?portrait.replace('Q75 8 60 58L38 83H-40Z','Q75 8 54 30L40 18H-40Z'):portrait;
const bottom=(tableBack+42-y)/z;
const torsoPath=`M-89 ${bottom} Q-84 154 -81 103Q-78 61 -31 51Q0 67 31 51Q78 61 81 103Q84 154 89 ${bottom}Z`;
return <g transform={`translate(${x} ${y}) scale(${z})`}>
<defs><clipPath id={`torso-soft-${kind}`}><path d={torsoPath}/></clipPath>{([["light",outfits[kind][0],.25],["shade",outfits[kind][4],.21],["fold",outfits[kind][5],.16]] as const).map(([name,color,a])=><radialGradient key={name} id={`school-fabric-${kind}-${name}`}><stop stopColor={color} stopOpacity={a}/><stop offset=".52" stopColor={color} stopOpacity={a*.34}/><stop offset="1" stopColor={color} stopOpacity={0}/></radialGradient>)}</defs>
<path fill={material(kind)} d={torsoPath}/>
<g clipPath={`url(#torso-soft-${kind})`}>
 <ellipse cx="-43" cy="104" rx="60" ry="78" fill={`url(#school-fabric-${kind}-light)`}/>
 <ellipse cx="57" cy="152" rx="46" ry="93" fill={`url(#school-fabric-${kind}-shade)`}/>
 <ellipse cx="-52" cy="176" rx="15" ry="54" transform="rotate(-8 -52 176)" fill={`url(#school-fabric-${kind}-fold)`} opacity=".7"/>
 <ellipse cx="51" cy="174" rx="15" ry="55" transform="rotate(8 51 174)" fill={`url(#school-fabric-${kind}-fold)`} opacity=".75"/>
 <ellipse cx="0" cy="60" rx="38" ry="22" fill={`url(#school-fabric-${kind}-fold)`} opacity=".72"/>
</g>
<g transform={`translate(0 ${sin(f*.085+kind)*.55}) rotate(${angle} 0 38) scale(.84)`}>
{mom && <ellipse cx="16" cy="-74" rx="30" ry="26" fill="url(#s02-bun-soft)"/>}
{svgNodes(portraitLook(grade(head,time),role,angle,gradeWeight),'reportDefs')}
</g></g>}
// A glance replaces the smile before the relatives look up.
const reach=S(193,215)-S(230,254),dx=fam?0:step*3-16*(S(26,52)-S(69,99)),dy=fam?-36*(1-S(184,200)):phone?-565:-down*345+step*6+12*(S(29,52)-S(69,99))
// Smooth the page, offer it, wait for a look, then withdraw.
const smoothPage=S(1,14)-S(16,26),offer=S(14,40),giveUp=S(64,88);
// Emotional continuity across the phone -> family cut. Same set and camera as selected.
const carry=fam?.58*(1-S(184,205)):0;
const cool=phone?1:fam?carry+.55*S(221,269):S(65,120)*.65+.31*(1-S(0,19));
const gradeWeight=phone?.64:fam?.12+.25*(1-S(184,205))+.34*S(221,269):.10+.32*S(65,120);
const zoom=fam?1:1+.115*S(0,62)
const py=phone?268+108*S(169,184):431-44*offer+65*giveUp-223*down+step*5
const wrist=S(104,128),w=phone?103:141;
const heldGripY=(n:number)=>219+8*n-(phone?S(148,161)*9:wrist*17+smoothPage*(n>0?24:7));
// World-space hand target derived from the exact same transform as the prop.
// Rantau's original OrganicPovHand uses 1080-unit coordinates; keep it unmodified.
const heldScale=phone?1:.68+.28*down;
const heldAngle=phone?4+S(164,184)*9:-6+offer*5+down*4+step;
const heldGripAt=(n:-1|1)=>{
 const a=heldAngle*Math.PI/180, x=n*(w-7), y=heldGripY(n)+(phone?15:58);
 return {x:2*(270+step*4+heldScale*(x*Math.cos(a)-y*Math.sin(a))),y:2*(py+heldScale*(x*Math.sin(a)+y*Math.cos(a)))};
};
const phoneContact=heldGripAt(1);
const phoneAngle=heldAngle,phoneX=phoneContact.x*.5,phoneY=phoneContact.y*.5;
const angleR=phoneAngle*Math.PI/180,cos=Math.cos(angleR),sn=Math.sin(angleR);
const anchorX=505,anchorY=1004;
const armRoot={x:(anchorX-phoneX)*cos+(anchorY-phoneY)*sn,y:-(anchorX-phoneX)*sn+(anchorY-phoneY)*cos};
const phoneGripLayer=(front:boolean)=><g transform={`translate(${phoneX} ${phoneY}) rotate(${phoneAngle})`}>
 {front?<><path d="M14 69Q10 53 8 39Q-2 24 -17 12Q-27 4 -25 -5Q-22 -14 -13 -11Q-6 -8 1 -1L17 9Q28 17 30 30Q32 46 39 58Q32 69 14 69Z" fill="url(#palmTone)"/>
 <path d="M-20 -5Q-19 -10 -13 -8Q-8 -7 -6 -3Q-8 2 -14 2Q-19 1 -20 -5Z" fill="url(#thumbTone)" opacity=".48"/>
 <path d="M4 24Q13 30 16 40" stroke="#b18169" strokeWidth="1.1" opacity=".20" strokeLinecap="round" fill="none"/>
 </>:<><path d={`M11 57Q25 64 42 54 C${armRoot.x*.48+15} ${armRoot.y*.47} ${armRoot.x+32} ${armRoot.y*.74} ${armRoot.x+65} ${armRoot.y}L${armRoot.x-60} ${armRoot.y}Q${armRoot.x*.42-22} ${armRoot.y*.5} 11 57Z`} fill="url(#heldSleeveR)"/>
 <path d="M-9 -30Q0 -39 12 -34Q22 -37 27 -27Q35 -26 36 -16Q43 -11 40 0Q46 13 39 28Q34 39 40 56Q33 70 13 68L7 51Q-3 26 -6 8Q-11 -9 -9 -30Z" fill="url(#handBackTone)"/>
 <path d="M17 -26Q23 -23 26 -17M27 -12Q33 -9 34 -3M31 2Q37 5 38 11" stroke="#b18169" strokeWidth="1.2" opacity=".22" strokeLinecap="round" fill="none"/>
 <path d="M11 58Q25 66 42 55L46 65Q30 75 14 68Z" fill="url(#heldSleeveR)"/></>}
 </g>;
const rgb=(r:number,g:number,b:number)=>`rgb(${Math.round(r)},${Math.round(g)},${Math.round(b)})`;
// In screen coordinates, match the sleeve's material field to the torso's local gradient.
const sleeveMaterial=(kind:number)=>'url(#sleeve-cloth-'+kind+')';
const contact=(x:number,y:number,rx:number,ry:number,opacity=.5)=><><ellipse cx={x+rx*.16} cy={y+ry*.12} rx={rx*1.30} ry={ry*1.20} fill="url(#softCast)" opacity={opacity*.85}/><ellipse cx={x} cy={y} rx={rx*.76} ry={ry*.63} fill="url(#softContact)" opacity={opacity}/></>;
const hand=(x:number,y:number,angle:number,size=1)=><g transform={`translate(${x} ${y}) rotate(${angle}) scale(${size})`}>
 <path d="M11 2Q8 -9 -3 -11L-29 -12Q-44 -10 -43 -4Q-41 1 -28 2L-19 4Q-28 7 -24 11Q-20 14 -10 10L4 11Z" fill="url(#school-hand-mom)"/>
 <path d="M-37 -5L-24 -5M-34 -1L-22 0" stroke="#ad7058" strokeWidth="1.1" opacity=".18" strokeLinecap="round"/>
</g>;
// One filled sleeve silhouette: tangent transitions at the elbow, one cuff plane.
const arm=(kind:number,shoulder:[number,number],elbow:[number,number],end:[number,number],upper:number,lower:number)=>{
 type V=[number,number];
 const point=(v:V)=>v.map(x=>x.toFixed(2)).join(' ');
 const lerp=(a:V,b:V,t:number):V=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
 const normal=(a:V,b:V):V=>{const x=b[0]-a[0],y=b[1]-a[1],d=Math.max(.001,Math.hypot(x,y));return [-y/d,x/d];};
 const edge=(p:V,n:V,r:number):V=>[p[0]+n[0]*r,p[1]+n[1]*r];
 const a=normal(shoulder,elbow),b=normal(elbow,end),blend:V=[(a[0]+b[0])*.5,(a[1]+b[1])*.5],mid=upper*.72;
 const rim=(sign:number)=>[edge(shoulder,a,upper*.87*sign),edge(lerp(shoulder,elbow,.36),a,upper*.79*sign),edge(lerp(shoulder,elbow,.80),blend,mid*sign),edge(elbow,blend,mid*sign),edge(lerp(elbow,end,.35),b,mid*.88*sign),edge(lerp(elbow,end,.78),b,lower*1.06*sign),edge(end,b,lower*.86*sign)].map(point);
 const l=rim(1),r=rim(-1),root=point(lerp(shoulder,elbow,-.43)),tip=point(lerp(end,elbow,-.055));
 return <path d={"M"+l[0]+" C"+l[1]+" "+l[2]+" "+l[3]+" C"+l[4]+" "+l[5]+" "+l[6]+" Q"+tip+" "+r[6]+" C"+r[5]+" "+r[4]+" "+r[3]+" C"+r[2]+" "+r[1]+" "+r[0]+" Q"+root+" "+l[0]+"Z"} fill={sleeveMaterial(kind)}/>;
};
const restArm=(kind:number,a:[number,number],b:[number,number],c:[number,number],upper:number,lower:number,scale:number,lift=0)=>{
 // Palm is flatter in the receiver plane when resting; rotate toward the forearm only as it lifts.
 const angle=(Math.atan2(c[1]-b[1],c[0]-b[0])*180/Math.PI-90)*lift;
 return <><g transform={`translate(${c[0]} ${c[1]}) rotate(${angle}) scale(${scale} ${scale*(.66+.34*lift)})`}>
 <path d="M-12 -10Q-15 2 -13 9L-19 17Q-21 22 -16 23Q-13 24 -10 20L-8 29Q-7 34 -3 33L0 30Q2 35 6 33L9 29Q13 31 15 25L16 12Q17 3 12 -10Z" fill={`url(#school-hand-${kind===0?"mom":kind===1?"kid":"aunt"})`}/>
 <path d="M-9 19L-7 27M0 20L1 29M8 19L9 25" stroke="#ad7058" strokeWidth="1.1" opacity=".18" fill="none" strokeLinecap="round"/>
 </g>{arm(kind,a,b,c,upper,lower)}</>;
};
if(phone){
 const muted=S(145,168);
 return <svg viewBox="0 0 540 960" width="100%" height="100%" style={{fontFamily:'MG Inter'}}>
 <defs>
  {/* Master chromatic wood: base #b4875d; emotional depth is local warm form shadow, never cyan/gray fill. */}<linearGradient id="admission-desk" x1=".14" y1="0" x2=".88" y2="1"><stop stopColor="#c59b73"/><stop offset=".26" stopColor="#be9065"/><stop offset=".54" stopColor="#b4875d"/><stop offset=".8" stopColor="#a6794e"/><stop offset="1" stopColor="#966a3f"/></linearGradient>
 <linearGradient id="admission-falloff" x1=".13" y1=".02" x2=".92" y2="1"><stop stopColor="#674c36" stopOpacity="0"/><stop offset=".53" stopColor="#674c36" stopOpacity=".12"/><stop offset="1" stopColor="#674c36" stopOpacity={.44+.23*muted}/></linearGradient>
  <radialGradient id="admission-sun" cx=".10" cy=".12" r=".95"><stop stopColor="#ffe2ae" stopOpacity=".44"/><stop offset=".48" stopColor="#d9c29e" stopOpacity=".13"/><stop offset="1" stopColor="#d9c29e" stopOpacity="0"/></radialGradient>
  <linearGradient id="admission-paper" x1=".15" y1="0" x2=".9" y2="1"><stop stopColor={matteWhiteColor("#f6efde")}/><stop offset=".66" stopColor={matteWhiteColor("#e7dfcc")}/><stop offset="1" stopColor="#cbbfa9"/></linearGradient>
  <linearGradient id="admission-folder" x1=".15" y1="0" x2=".9" y2="1"><stop stopColor="#9db0a1"/><stop offset=".6" stopColor="#829789"/><stop offset="1" stopColor="#657a6c"/></linearGradient>
  <linearGradient id="admission-edge" x2="1" y2=".9"><stop stopColor="#b6a68b"/><stop offset="1" stopColor="#82705b"/></linearGradient>
  <radialGradient id="admission-occlusion"><stop stopColor="#40352d" stopOpacity=".39"/><stop offset=".5" stopColor="#40352d" stopOpacity=".19"/><stop offset="1" stopColor="#40352d" stopOpacity="0"/></radialGradient>
  <filter id="admission-context" x="-25%" y="-25%" width="150%" height="150%"><feGaussianBlur stdDeviation={1.1+1.45*muted}/></filter>
  <filter id="admission-soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="4.5"/></filter>
 </defs>
 <rect width="540" height="960" fill="url(#admission-desk)"/>
 <rect width="540" height="960" fill="url(#admission-sun)"/>
 {Array.from({length:24},(_,i)=>{const y=43+i*39;return <path key={'desk-grain-'+i} d={`M${i%3*25-35} ${y} C180 ${y-9*Math.sin(i)} 330 ${y+8*Math.cos(i)} 590 ${y+7}`} fill="none" stroke={i%3===0?"#dab995":"#644c36"} strokeOpacity={i%3===0?.17:.14} strokeWidth={i%4===0?1.7:.85} strokeLinecap="round"/>})}

 {[75,165,258,371,503,650,811].map(y=><path key={y} d={`M0 ${y}Q226 ${y-5} 540 ${y+12}`} stroke="#67574a" strokeOpacity=".11" strokeWidth="1.3" fill="none"/>)}
 <path d="M0 32H540" stroke="#e8caa3" strokeWidth="5" opacity=".22"/>
 <rect width="540" height="960" fill="url(#admission-falloff)" pointerEvents="none"/>
 {/* Study desk details are context only; result remains the hero element. */}
 <g transform="translate(-38 33) rotate(-8 66 55)" filter="url(#admission-context)"><rect x="3" y="5" width="184" height="105" rx="4" fill="#453b34" opacity=".22" filter="url(#admission-soft)"/><rect x="0" y="0" width="180" height="100" rx="4" fill="#657d7b"/><rect x="5" y="7" width="171" height="88" rx="2" fill="url(#admission-paper)"/><path d="M20 24H149M20 37H149M20 50H119" stroke="#a79d87" opacity=".35" strokeWidth="1.3"/></g>
 <g transform="translate(469 77)" filter="url(#admission-context)"><ellipse cx="5" cy="21" rx="38" ry="18" fill="url(#admission-occlusion)"/><ellipse rx="29" ry="14" fill="#d8cbb5"/><ellipse rx="24" ry="10" fill="#bdb29d"/><path d="M-17 -10Q-16 12 0 16Q17 13 17 -10Z" fill="url(#admission-paper)"/><ellipse cy="-10" rx="17" ry="7" fill={matteWhiteColor("#f4e8d2")}/><ellipse cy="-10" rx="13" ry="5" fill="#8a6249"/></g>

 <ellipse cx="312" cy="547" rx="219" ry="272" fill="url(#admission-occlusion)" opacity=".65"/>
 {/* Folder remains behind the result sheet. The two labels are generic visual representations. */}
 <g transform="translate(132 377) rotate(8 150 125)">
  <rect x="4" y="7" width="310" height="287" rx="5" fill="#453b34" opacity=".26" filter="url(#admission-soft)"/>
  <path d="M0 0H136L151 19H310V287H0Z" fill="url(#admission-folder)"/>
  <path d="M0 267H310V287H0Z" fill="#64796b" opacity=".48"/>
  <rect x="19" y="231" width="272" height="43" rx="3" fill="#e2e8d8"/>
  <text x="155" y="258" fontSize="22" fontWeight="700" textAnchor="middle" fill="#475b4f">KULIAH SWASTA</text>
 </g>
 <g transform="translate(106 174) rotate(-4 150 190)">
  <rect x="7" y="10" width="306" height="378" rx="4" fill="#302a25" opacity=".29" filter="url(#admission-soft)"/>
  <path d="M0 0H304V378L0 382Z" fill="url(#admission-edge)"/>
  <rect x="0" y="0" width="300" height="374" rx="3" fill="url(#admission-paper)"/>
  <path d="M0 0H300V55H0Z" fill="#536e72"/>
  <text x="150" y="35" textAnchor="middle" fontWeight="700" fontSize="22" fill="#faf2df">HASIL SELEKSI PTN</text>
  <path d="M24 87H276M24 102H202" stroke="#b8b3a2" strokeWidth="2" opacity=".65"/>
  <circle cx="150" cy="160" r="31" fill="#a66054"/>
  <path d="M138 148L162 172M162 148L138 172" stroke="#f6e6d5" strokeWidth="5" strokeLinecap="round"/>
  <text x="150" y="221" fontWeight="800" fontSize="32" fill="#8c473f" textAnchor="middle">BELUM LOLOS</text>
  <path d="M39 256H261M39 272H230M39 288H246" stroke="#a99d86" strokeWidth="2.6" opacity=".61"/>
  <path d="M260 374L300 334V374Z" fill="#c9baa1"/>
 </g>
 <g transform="translate(448 287) rotate(13)" filter="url(#admission-context)"><ellipse cx="6" cy="86" rx="11" ry="91" fill="#4d4136" opacity=".2" filter="url(#admission-soft)"/><rect x="0" y="0" width="12" height="150" rx="6" fill="#53717c"/><path d="M0 141H12V154L6 163L0 154Z" fill="#b6b2a0"/><path d="M2 14V132" stroke="#afc3bb" strokeWidth="1.4" opacity=".42"/></g>

 </svg>
}

 // Ordinary family visit, distinct from the specific later Lebaran meal.
 // One seated POV composition for both clauses. Let eyelines carry the change in attention.
 if(fam){
  const engage=S(188,218),withdraw=S(242,268);
  const cast=[{x:143,y:319,z:1.04,k:0,c:['#a8ab96','#828d76','#58665b']},{x:277,y:324,z:.99,k:1,c:['#b99481','#9b7464','#6e534b']},{x:468,y:408,z:.93,k:2,c:['#b8a9bb','#94859e','#6a627a']}];
  const seated=(x:number,y:number,z:number,k:number,gaze:number,smile:number,angle:number)=>{
    const role=['mom','brother','aunt'][k],mom=k===0,body=`M-23 50Q-49 52-57 75Q-64 112-55 160Q-27 178 0 176Q29 178 55 161Q63 113 57 75Q50 52 23 50Q0 66-23 50Z`;
    const id='living-body-'+k,cloth=material(k),tone=sofaTones[k];
    const left="M-45 64Q-62 61-69 87Q-75 114-68 143Q-64 161-39 178Q-34 182-30 177L-23 162Q-23 157-29 154Q-47 140-47 129L-41 104Q-31 80-45 64Z",right=k===2?"M45 64Q63 63 68 86Q73 114 61 136Q47 154 14 171Q8 175 5 170L0 156Q0 151 6 149Q31 131 38 123L41 99Q32 78 45 64Z":"M45 64Q63 63 68 86Q76 114 69 144Q62 162 34 178Q29 181 26 176L20 162Q19 157 24 154Q44 141 45 129L39 101Q31 78 45 64Z",sleeves="living-sleeves-"+k;
    const light='living-light-'+k,shade='living-shade-'+k,fold='living-fold-'+k;
    const softField=(id:string,color:string,opacity:number)=><radialGradient id={id}><stop stopColor={color} stopOpacity={opacity}/><stop offset=".52" stopColor={color} stopOpacity={opacity*.34}/><stop offset="1" stopColor={color} stopOpacity="0"/></radialGradient>;
    const portrait=face(role,time+k*.33,mom?-smile:smile,mom?talk:0,gaze,{focus:.48+.25*engage,tension:mom?.34*engage:.12*withdraw,warmth:mom?.12:.23});
    const head=mom?portrait.replace('Q75 8 60 58L38 83H-40Z','Q75 8 54 30L40 18H-40Z'):portrait;
    const palm=(side:number,xx:number,yy:number,a:number)=><g transform={`translate(${xx} ${yy}) rotate(${a}) scale(${side*.93} 1.06)`}><path d="M-8-9Q-12-4-10 4L-14 12Q-16 15-12 17L-8 13L-6 24Q-4 27-1 24L2 25Q6 27 7 23L10 22Q14 24 15 18L14 4Q13-5 8-9Z" fill={`url(#skin-${k}-living-hand-${k})`}/><path d="M-3 12L0 21M3 11L6 20M9 10L12 17" stroke="#956f5d" strokeOpacity=".20" strokeWidth="1" strokeLinecap="round"/></g>;
    return <g transform={`translate(${x} ${y}) scale(${z})`}>
      <ellipse cx="0" cy="173" rx="68" ry="16" fill="url(#lshadow)"/>
      <path d={k===2?"M-42 158Q-10 149 31 158L41 182Q19 200-9 203L-38 215Q-66 217-77 203Q-80 185-57 174Z":"M-47 158Q-32 150 0 160Q34 150 46 159L63 201Q41 222 8 211L-1 190L-11 211Q-37 221-60 201Z"} fill={k===0?'url(#living-lap-mama)':k===1?'url(#living-lap-brother)':'url(#living-lap-aunt)'}/>
      <path d={k===2?"M-72 201Q-59 213-37 205L-49 266Q-63 276-75 262Z M-28 203Q-13 202 6 195L-4 254Q-14 269-29 257Z":"M-48 200Q-35 211-12 208L-16 270Q-28 279-40 270Z M12 208Q34 213 49 202L42 270Q29 278 19 270Z"} fill={k===0?'#706f61':k===1?'#61686a':'#726775'}/><ellipse cx={k===2?-70:-28} cy={k===2?275:282} rx="22" ry="7" fill="url(#lshadow)"/><ellipse cx={k===2?-23:30} cy={k===2?269:282} rx="22" ry="7" fill="url(#lshadow)"/><path d={k===2?"M-76 254Q-62 259-50 258L-49 267Q-53 275-86 274Q-95 270-86 264Z M-29 250Q-16 254-4 249L-4 261Q-9 270-42 268Q-51 264-42 259Z":"M-40 262Q-28 266-16 262L-12 277Q-20 284-44 282Q-53 279-48 274Z M19 262Q31 267 42 262L49 275Q54 281 42 283H17Q10 280 14 276Z"} fill="#625b50"/>
      <defs><clipPath id={id}><path d={body}/></clipPath><clipPath id={sleeves}><path d={body}/><path d={left}/><path d={right}/></clipPath>{svgNodes(handSkinDefs("living-hand-"+k,role),"skin-"+k+"-")}{softField(light,tone[0],.28)}{softField(shade,tone[4],.23)}{softField(fold,tone[5],.17)}<filter id={'living-sleeve-feather-'+k} x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="3.3"/></filter></defs>
      <path d={body} fill={cloth}/>
      {/* Lap pose: two distinct cuff anchors, hands beneath the cloth; no forced stacked grip. */}
      <ellipse cx={k===2?-34:-30} cy="186" rx="14" ry="5" fill="url(#lshadow)"/><ellipse cx={k===2?9:27} cy={k===2?177:186} rx="14" ry="5" fill="url(#lshadow)"/>
      {palm(-1,k===2?-34:-30,174,k===2?-18:k===0?-14:-8)}
      {palm(1,k===2?9:27,k===2?165:173,k===2?28:k===0?11:16)}
      <path d={left} fill={cloth}/>
      <path d={right} fill={cloth}/><g clipPath={"url(#"+sleeves+")"}><ellipse cx="25" cy="100" rx="45" ry="75" fill={"url(#"+light+")"}/><ellipse cx="-48" cy="130" rx="32" ry="67" fill={"url(#"+shade+")"}/><ellipse cx="-39" cy="123" rx="21" ry="67" transform="rotate(-6 -39 123)" fill={"url(#"+fold+")"} opacity=".65"/><ellipse cx="39" cy="123" rx="19" ry="61" transform="rotate(9 39 123)" fill={"url(#"+fold+")"} opacity=".62"/><ellipse cx="0" cy="61" rx="31" ry="16" fill={"url(#"+fold+")"}/><g filter={"url(#living-sleeve-feather-"+k+")"}><path d="M-47 87Q-53 115-44 136Q-38 150-28 161" stroke={tone[4]} strokeOpacity=".13" strokeWidth="11" fill="none" strokeLinecap="round"/><path d={k===2?"M44 87Q49 111 36 129Q24 143 8 154":"M46 87Q52 113 45 134Q39 149 25 162"} stroke={tone[4]} strokeOpacity=".12" strokeWidth="11" fill="none" strokeLinecap="round"/></g></g>
      <path d="M-63 101Q-68 134-59 148Q-54 156-46 160" stroke={tone[0]} opacity=".16" strokeWidth="5" filter={"url(#living-sleeve-feather-"+k+")"} fill="none" strokeLinecap="round"/>
      <path d={k===2?"M63 96Q68 120 54 133Q44 142 24 151":"M63 96Q70 127 61 145Q55 155 44 161"} stroke={tone[0]} opacity=".16" strokeWidth="5" filter={"url(#living-sleeve-feather-"+k+")"} fill="none" strokeLinecap="round"/>
      <g transform={`translate(0 ${sin(f*.085+k)*.55}) rotate(${angle} 0 38) scale(.84)`}>
       {mom&&<ellipse cx="16" cy="-74" rx="30" ry="26" fill="url(#s02-bun-soft)"/>}
       {svgNodes(portraitLook(grade(head,time),role,angle,gradeWeight),'living-grade')}
      </g>
    </g>;
  };
  // Fixed seated eye, one camera for every room plane, sofa cushion, actor and prop.
  // World units metres, x right, y up, z into room. No screen-space dolly or zoom.
  type W=[number,number,number];type XY=[number,number];
  const eye:W=[-1.55,1.12,-.45],yaw=30*Math.PI/180,pitch=5*Math.PI/180,F=724;
  const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
  const cam=([x,y,z]:W):W=>{const dx=x-eye[0],dy=y-eye[1],dz=z-eye[2],a=cy*dx-sy*dz,b=sy*dx+cy*dz;return [a,cp*dy+sp*b,cp*b-sp*dy]};
  const project=([x,y,z]:W):XY=>[286+F*x/z,415-F*y/z];
  const P=(x:number,y:number,z:number)=>project(cam([x,y,z]));
  const clip=(pts:W[])=>{const a=pts.map(cam),out:W[]=[];for(let i=0;i<a.length;i++){const p=a[i],q=a[(i+1)%a.length],pin=p[2]>=.12,qin=q[2]>=.12;if(pin)out.push(p);if(pin!==qin){const t=(.12-p[2])/(q[2]-p[2]);out.push([p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1]),.12]);}}return out.map(project)};
  const point=(p:XY)=>p.map(n=>n.toFixed(2)).join(' ');
  const pathRound=(pts:XY[],r:number)=>{if(pts.length<3)return '';const between=(a:XY,b:XY,d:number):XY=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),t=Math.min(.23,d/Math.max(.1,l));return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]};if(r<=0)return 'M'+pts.map(point).join(' L')+'Z';let d='';pts.forEach((p,i)=>{const a=between(p,pts[(i+pts.length-1)%pts.length],r),b=between(p,pts[(i+1)%pts.length],r);d+=(i?' L':'M')+point(a)+' Q'+point(p)+' '+point(b)});return d+'Z'};
  const faceP=(pts:W[],fill:string,round=0,opacity=1)=><path d={pathRound(clip(pts),round)} fill={fill} opacity={opacity}/>;
  const flat=(x0:number,x1:number,y:number,z0:number,z1:number,fill:string,r=0,opacity=1)=>faceP([[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]],fill,r,opacity);
  const wall=(x0:number,x1:number,y0:number,y1:number,z:number,fill:string)=>faceP([[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z]],fill);
  const block=(x0:number,x1:number,y0:number,y1:number,z0:number,z1:number,front:string,side:string,top:string,r=0)=><>
    {eye[0]<x0?faceP([[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]],side,r):faceP([[x1,y0,z0],[x1,y0,z1],[x1,y1,z1],[x1,y1,z0]],side,r)}
    {flat(x0,x1,y1,z0,z1,top,r)}
    {faceP([[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0]],front,r)}
  </>;
  const shadow=(x:number,z:number,rx:number,rz:number)=>faceP(Array.from({length:32},(_,i)=>[x+rx*Math.cos(i*Math.PI/16),.009,z+rz*Math.sin(i*Math.PI/16)] as W),'url(#lshadow)');
  const pose=(x:number,z:number,k:number,gaze:number,smile:number,angle:number)=>{const h=P(x,1.13,z),hip=P(x,.425,z),scale=(hip[1]-h[1])/173;return seated(h[0],h[1],scale,k,gaze,smile,angle)};
  return <svg viewBox="0 0 540 960" width="100%" height="100%" style={{fontFamily:'MG Inter'}}>
   <defs>
    <linearGradient id="lw" x1=".92" y1="0" x2="0" y2="1"><stop stopColor={mixTone("#ecd6ae","#d4d1bf",withdraw*.62)}/><stop offset=".56" stopColor={mixTone("#bfc2ad","#b4b3ae",withdraw*.62)}/><stop offset="1" stopColor="#94938f"/></linearGradient>
    <linearGradient id="lf" x1=".25" y1="0" x2=".7" y2="1"><stop stopColor="#b99d78"/><stop offset="1" stopColor="#737270"/></linearGradient>
    <linearGradient id="lwood" x1=".2" y1="0" x2=".85" y2="1"><stop stopColor="#c8a06f"/><stop offset=".53" stopColor="#a3724b"/><stop offset="1" stopColor="#79543e"/></linearGradient>
    <radialGradient id="lsofa" cx=".7" cy=".14" r=".96"><stop stopColor="#b4b3a2"/><stop offset=".48" stopColor="#969e92"/><stop offset="1" stopColor="#657977"/></radialGradient>
    <linearGradient id="lcush" x1=".22" y1=".1" x2=".92" y2="1"><stop stopColor="#c6c2ae"/><stop offset=".55" stopColor="#a1ad9c"/><stop offset="1" stopColor="#788c86"/></linearGradient>
    <linearGradient id="lcurtain"><stop stopColor="#9f8d77"/><stop offset=".25" stopColor="#d9c4a8"/><stop offset=".5" stopColor="#ad9a84"/><stop offset=".77" stopColor="#d9c7ac"/><stop offset="1" stopColor="#a89a86"/></linearGradient>
    <linearGradient id="lglass" x1="0" y1="0" x2=".7" y2="1"><stop stopColor="#bbb9b5"/><stop offset="1" stopColor="#d2d0bc"/></linearGradient>
    <radialGradient id="lsun" cx=".76" cy=".24" r=".84"><stop stopColor="#f7d8b3" stopOpacity=".30"/><stop offset=".46" stopColor="#f1d1a9" stopOpacity=".11"/><stop offset="1" stopColor="#f1d1a9" stopOpacity="0"/></radialGradient>
    <radialGradient id="lshadow"><stop stopColor="#473f35" stopOpacity=".29"/><stop offset=".52" stopColor="#473f35" stopOpacity=".12"/><stop offset="1" stopColor="#473f35" stopOpacity="0"/></radialGradient>
    <radialGradient id="living-skin" cx=".3" cy=".18" r=".92"><stop stopColor="#e7b99b"/><stop offset=".51" stopColor="#cc987d"/><stop offset="1" stopColor="#a97661"/></radialGradient>
    <linearGradient id="living-lap-mama" x1=".8" y1="0" x2=".1" y2="1">{freshStops(freshCloth.lapMama).map((col,i)=><stop key={i} offset={fabricOffsets[i]} stopColor={col}/>)}</linearGradient>
    <linearGradient id="living-lap-brother" x1=".8" y1="0" x2=".1" y2="1">{freshStops(freshCloth.lapBrother).map((col,i)=><stop key={i} offset={fabricOffsets[i]} stopColor={col}/>)}</linearGradient>
    <linearGradient id="living-lap-aunt" x1=".8" y1="0" x2=".1" y2="1">{freshStops(freshCloth.lapAunt).map((col,i)=><stop key={i} offset={fabricOffsets[i]} stopColor={col}/>)}</linearGradient>
    <radialGradient id="seat-compress"><stop stopColor="#4e5a51" stopOpacity=".4"/><stop offset=".55" stopColor="#4e5a51" stopOpacity=".17"/><stop offset="1" stopColor="#4e5a51" stopOpacity="0"/></radialGradient>
    <linearGradient id="lpap" x1="0" y1="0" x2=".9" y2="1"><stop stopColor={matteWhiteColor("#e9dec8")}/><stop offset=".6" stopColor="#d1c5ac"/><stop offset="1" stopColor="#b3a58d"/></linearGradient>
    <radialGradient id="fabricLight"><stop stopColor="#edcfa9" stopOpacity=".23"/><stop offset=".55" stopColor="#edcfa9" stopOpacity=".08"/><stop offset="1" stopColor="#edcfa9" stopOpacity="0"/></radialGradient>
    <radialGradient id="fabricShade"><stop stopColor="#444739" stopOpacity=".30"/><stop offset=".52" stopColor="#444739" stopOpacity=".10"/><stop offset="1" stopColor="#444739" stopOpacity="0"/></radialGradient>
    <radialGradient id="fabricFold"><stop stopColor="#443d34" stopOpacity=".22"/><stop offset=".48" stopColor="#443d34" stopOpacity=".075"/><stop offset="1" stopColor="#443d34" stopOpacity="0"/></radialGradient>
    <radialGradient id="s02-bun-soft" cx=".25" cy=".22" r=".95"><stop stopColor="#756252"/><stop offset=".45" stopColor="#605045"/><stop offset="1" stopColor="#332c29"/></radialGradient>
    {cast.map(({x,y,z,k,c})=><React.Fragment key={k}><linearGradient id={`seated-cloth-${k}`} gradientUnits="userSpaceOnUse" x1="86" y1="69" x2="-88" y2="230">{freshStops(sofaTones[k]).map((col,i)=><stop key={i} offset={fabricOffsets[i]} stopColor={col}/>)}</linearGradient><linearGradient id={`sleeve-cloth-${k}`} gradientUnits="userSpaceOnUse" x1={x+86*z} y1={y+69*z} x2={x-88*z} y2={y+230*z}>{freshStops(sofaTones[k]).map((col,i)=><stop key={i} offset={fabricOffsets[i]} stopColor={col}/>)}</linearGradient></React.Fragment>)}
    {svgNodes(gradeDefs(0,time),'living-grade')}
    <filter id="lfar" x="-15%" y="-15%" width="130%" height="130%"><feGaussianBlur stdDeviation={1.6+2.5*withdraw}/></filter>
    {/* All character faces remain sharp; depth blur is limited to scenery and props. */}
    <filter id="lnear" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={1.25+1.65*withdraw}/></filter>
   </defs>
   <rect width="540" height="960" fill="url(#lw)"/>
   <g filter="url(#lfar)">
    {faceP([[-3,0,4.2],[2.7,0,4.2],[2.7,2.65,4.2],[-3,2.65,4.2]],'url(#lw)')}
    {faceP([[2.7,0,-.2],[2.7,0,4.2],[2.7,2.65,4.2],[2.7,2.65,-.2]],'#b9ad98')}
    {faceP([[-2.7,0,-.2],[-2.7,0,4.2],[-2.7,2.65,4.2],[-2.7,2.65,-.2]],'#b8b0a1')}
    {flat(-3,2.7,0,-.35,4.2,'url(#lf)')}
    {wall(-3,2.7,0,.07,4.19,'#998873')}
    {[-2,-1,0,1,2].map(x=><React.Fragment key={x}>{flat(x,x+.008,.001,.1,4.1,'#8a7a67',0,.16)}</React.Fragment>)}
    {flat(-1.40,1.0,.003,.45,2.13,'#aea18d',8)}
    {flat(-1.33,.93,.004,.52,2.06,'#c1b198',4)}
    {/* Window and curtains are on the rear wall, not flat overlays on character space. */}
    {wall(.55,2.02,1.1,2.32,4.16,'#8f806b')}
    {wall(.59,1.98,1.14,2.28,4.145,'url(#lglass)')}
    {wall(.62,.86,1.15,1.67,4.14,'#aeada9')}
    {wall(.89,1.15,1.15,1.91,4.14,'#a7a6a2')}
    {wall(1.18,1.46,1.15,1.62,4.14,'#b7b6b1')}
    {wall(1.49,1.8,1.15,1.84,4.14,'#aeaca8')}
    {wall(1.26,1.30,1.14,2.28,4.13,'#e8d9bf')}{wall(.59,1.98,1.68,1.72,4.13,'#e6d9c0')}
    {wall(.37,.66,1.01,2.39,4.08,'url(#lcurtain)')}{wall(1.93,2.21,1.0,2.39,4.08,'url(#lcurtain)')}
    {wall(.34,2.24,2.39,2.43,4.10,'#95856e')}{svgNodes(emotionalWindow(P,{id:'sofa-key',window:[.59,1.98,1.14,2.28,4.145],target:[-.5,.49,1.45],energy:.57,warmth:.66-.22*withdraw,time,motes:0}),'sofa-light-')}
    {wall(-1.30,-.54,1.45,2.00,4.14,'#8f7961')}{wall(-1.25,-.59,1.5,1.95,4.13,'#e3d7bc')}
    {faceP([[-1.21,1.53,4.12],[-.65,1.53,4.12],[-.65,1.73,4.12],[-.90,1.85,4.12],[-1.08,1.68,4.12]],'#a0ae98')}
    {block(-2.03,-1.42,.04,.82,3.08,3.75,'url(#lwood)','#8b755e','#c2a78a',3)}
    {wall(-1.98,-1.47,.19,.68,3.07,'#756657')}
    {wall(-1.95,-1.86,.22,.63,3.061,'#78958f')}{wall(-1.84,-1.74,.22,.59,3.061,'#b8a181')}{wall(-1.72,-1.60,.22,.65,3.061,'#a67d67')}
   </g>
   <rect width="540" height="660" fill="url(#lsun)"/>
   {/* Salon U, rear 2-seat sofa. Seat .43m, back above 1m, physical contact feet to floor. */}
   {shadow(-.18,2.76,1.15,.58)}
   {block(-1.22,.82,.08,.33,2.19,3.17,'#86796a','#74695d','#aa9d86',8)}
   {block(-1.18,.79,.42,1.18,2.88,3.14,'url(#lsofa)','#75827a','url(#lcush)',16)}
   {block(-1.10,-.18,.47,1.10,2.78,3.0,'url(#lsofa)','#8c998a','url(#lcush)',16)}
   {block(-.13,.71,.47,1.10,2.78,3.0,'url(#lsofa)','#8c998a','url(#lcush)',16)}
   {block(-1.09,-.17,.32,.45,2.19,2.82,'url(#lsofa)','#839085','url(#lcush)',11)}
   {block(-.13,.71,.32,.45,2.19,2.82,'url(#lsofa)','#839085','url(#lcush)',11)}
   {block(-1.31,-1.08,.28,.72,2.18,3.14,'url(#lsofa)','#718178','url(#lcush)',10)}
   {block(.69,.94,.28,.72,2.18,3.14,'url(#lsofa)','#718178','url(#lcush)',10)}
   {/* Side return along right-hand wall; two cushions, inward-facing. */}
   {shadow(1.45,1.9,.55,1.0)}
   {block(1.00,1.81,.08,.33,1.02,2.65,'#86796a','#74695d','#aa9d86',8)}
   {block(1.62,1.84,.41,1.16,1.04,2.63,'url(#lsofa)','#76877e','url(#lcush)',14)}
   {block(1.53,1.73,.46,1.08,1.10,1.84,'url(#lsofa)','#8c9a8c','url(#lcush)',12)}
   {block(1.53,1.73,.46,1.08,1.89,2.55,'url(#lsofa)','#8c9a8c','url(#lcush)',12)}
   {block(1.00,1.56,.32,.45,1.10,1.84,'url(#lsofa)','#819086','url(#lcush)',11)}
   {block(1.00,1.56,.32,.45,1.89,2.55,'url(#lsofa)','#819086','url(#lcush)',11)}
   {block(.98,1.79,.28,.70,2.53,2.76,'url(#lsofa)','#6d7d74','url(#lcush)',9)}
   {/* Hip and head project from the same seat points, the side relative's knees face the group. */}
   {pose(-.70,2.61,0,.68+.27*engage-.73*withdraw,.22+.46*engage,2+4*engage-5*withdraw)}
   {pose(.26,2.61,1,-.82+.50*withdraw,.48-.20*withdraw,-3+2*withdraw)}
   {pose(1.04,2.23,2,-.95+.18*withdraw,.12,-10)}
   {block(.98,1.79,.29,.70,1.00,1.20,'url(#lsofa)','#6d7d74','url(#lcush)',10)}
   {/* Extended coffee table on the same physical plane. Occlusion of legs comes from its actual
       longer top/apron and the seated camera, not a screen-space mask. */}
   {shadow(-.48,1.43,.80,.53)}
   {[[-1.16,1.00],[.14,1.00],[-1.16,1.88],[.14,1.88]].map(([x,z],i)=><React.Fragment key={i}>{block(x,x+.055,.018,.402,z,z+.055,'#89725b','#6f5c4b','#ac9272',1)}</React.Fragment>)}
   {block(-1.22,.24,.40,.49,.94,1.99,'#a3896e','#806954','url(#lwood)',4)}{svgNodes(emotionalReceiver(P,{id:'sofa-table-key',window:[.59,1.98,1.14,2.28,4.145],rect:[-1.22,.24,.49,.94,1.99],energy:.70,warmth:.66-.22*withdraw,dx:-.81,dz:-1.7}),'sofa-receiver-')}
   {flat(-1.17,.19,.492,1.08,1.085,'#e3c19a',0,.34)}{flat(-1.17,.19,.492,1.36,1.365,'#a28060',0,.27)}{flat(-1.17,.19,.492,1.70,1.705,'#e4c69e',0,.22)}
   {flat(-.79,-.43,.494,1.31,1.58,'#6e8277',2)}
   {flat(-.778,-.44,.501,1.32,1.57,'url(#lpap)',2)}
   {flat(-.75,-.47,.502,1.37,1.375,'#b1a18c',0,.55)}
   {flat(-.75,-.47,.502,1.43,1.435,'#b1a18c',0,.55)}
   {(()=>{const a=P(-.01,.494,1.76),b=P(-.01,.585,1.76),c=P(.045,.585,1.76),k=Math.hypot(c[0]-b[0],c[1]-b[1]);return <g transform={`translate(${a[0]} ${a[1]}) scale(${k/17})`}><ellipse cy="2" rx="27" ry="8" fill="url(#lshadow)"/><ellipse rx="22" ry="8" fill="#d1c0a4"/><path d="M16-21Q37-21 24-6L16-5" fill="none" stroke="#d5c6ac" strokeWidth="4" strokeLinecap="round"/><path d="M-16-22Q-17 5 0 8Q17 5 16-22Z" fill="#decfb6"/><ellipse cy="-22" rx="16" ry="5" fill={matteWhiteColor("#e7dac2")}/><ellipse cy="-22" rx="12" ry="3" fill="#8c6b51"/></g>})()}
   {/* Narrator sits on left return: cropped close armrest in foreground, not third-person overhead. */}
   <g filter="url(#lnear)">{block(-2.08,-1.28,.14,.43,-.1,1.18,'url(#lsofa)','#6c7d75','url(#lcush)',12)}{block(-2.03,-1.33,.29,.61,1.11,1.29,'url(#lsofa)','#6c7d75','url(#lcush)',15)}</g>
   <rect width="540" height="960" fill="#554d45" opacity={.025+.035*withdraw}/>
  </svg>;
 }
// Same POV/cup as S03 opening, a purposeful reaction insert after the group comparison.
// We explicitly hold the cup for the last part of the phrase rather than displaying a false body pose.
if(f>=271)return <VectorPicture frame={780}/>;
return <svg viewBox="0 0 540 960" width="100%" height="100%" style={{fontFamily:'MG Inter'}}>
<defs>{svgNodes(handSkinDefs("school-hand-mom","mom")+handSkinDefs("school-hand-kid","kid")+handSkinDefs("school-hand-aunt","aunt"),"")}
<radialGradient id="s02-bun-soft" cx=".25" cy=".22" r=".95"><stop stopColor="#756252"/><stop offset=".40" stopColor="#605045"/><stop offset=".72" stopColor="#493c35"/><stop offset="1" stopColor="#332c29"/></radialGradient>
<radialGradient id="trouserVolume" cx=".23" cy=".14" r=".91"><stop stopColor="#657779"/><stop offset=".39" stopColor="#526466"/><stop offset=".73" stopColor="#39494c"/><stop offset="1" stopColor="#2b3539"/></radialGradient><radialGradient id="trouserVolumeRight" cx=".33" cy=".18" r=".97"><stop stopColor="#607375"/><stop offset=".39" stopColor="#4e6062"/><stop offset=".73" stopColor="#36474a"/><stop offset="1" stopColor="#2a3438"/></radialGradient><linearGradient id="trouserFold"><stop stopColor="#303c40" stopOpacity="0"/><stop offset=".46" stopColor="#29383c" stopOpacity=".52"/><stop offset="1" stopColor="#303c40" stopOpacity="0"/></linearGradient><linearGradient id="windowGlass" x1=".12" y1="0" x2=".94" y2="1"><stop stopColor="#d4d9ca"/><stop offset=".51" stopColor="#b9c9be"/><stop offset="1" stopColor="#9eaead"/></linearGradient>
<linearGradient id="photoMat" x1="0" y1="0" x2="1" y2="1"><stop stopColor={matteWhiteColor("#ede2cb")}/><stop offset=".57" stopColor="#d9ceb8"/><stop offset="1" stopColor="#b9a891"/></linearGradient>
<radialGradient id="palmTone" cx=".27" cy=".20" r=".91"><stop stopColor="#f0c6a7"/><stop offset=".50" stopColor="#dca789"/><stop offset=".80" stopColor="#bd8b72"/><stop offset="1" stopColor="#a37666"/></radialGradient>
<radialGradient id="thumbTone" cx=".25" cy=".22" r=".88"><stop stopColor="#edc4a4"/><stop offset=".56" stopColor="#d9aa8c"/><stop offset="1" stopColor="#ad7f6b"/></radialGradient>
<radialGradient id="handBackTone" cx=".30" cy=".20" r=".95"><stop stopColor="#d6a385"/><stop offset=".55" stopColor="#be8b72"/><stop offset="1" stopColor="#976d60"/></radialGradient>
<linearGradient id="cuffTone" x1="0" y1=".1" x2="1" y2=".85"><stop stopColor="#91a9a8"/><stop offset=".38" stopColor="#6a858b"/><stop offset=".72" stopColor="#4d6975"/><stop offset="1" stopColor="#3c525c"/></linearGradient>
<linearGradient id="heldSleeveR" x1="0" y1=".1" x2="1" y2=".85"><stop stopColor="#94a9a7"/><stop offset=".4" stopColor="#68838a"/><stop offset=".75" stopColor="#4c6572"/><stop offset="1" stopColor="#3d525b"/></linearGradient>
<linearGradient id="heldSleeveL" x1="1" y1=".1" x2="0" y2=".85"><stop stopColor="#94a9a7"/><stop offset=".4" stopColor="#68838a"/><stop offset=".75" stopColor="#4c6572"/><stop offset="1" stopColor="#3d525b"/></linearGradient>
<radialGradient id="roomSun"><stop stopColor="#ffe5b0" stopOpacity={.45-.12*cool}/><stop offset=".44" stopColor="#f5d6ab" stopOpacity=".20"/><stop offset=".76" stopColor="#efc99b" stopOpacity=".035"/><stop offset="1" stopColor="#efc99b" stopOpacity="0"/></radialGradient>
<radialGradient id="fabricLight"><stop stopColor="#f1cda6" stopOpacity=".28"/><stop offset=".55" stopColor="#f1cda6" stopOpacity=".08"/><stop offset="1" stopColor="#f1cda6" stopOpacity="0"/></radialGradient>
<radialGradient id="fabricShade"><stop stopColor="#394149" stopOpacity=".34"/><stop offset=".5" stopColor="#394149" stopOpacity=".10"/><stop offset="1" stopColor="#394149" stopOpacity="0"/></radialGradient>
<radialGradient id="fabricFold"><stop stopColor="#4a403b" stopOpacity=".23"/><stop offset=".48" stopColor="#4a403b" stopOpacity=".075"/><stop offset="1" stopColor="#4a403b" stopOpacity="0"/></radialGradient>
<radialGradient id="softContact"><stop stopColor="#483b30" stopOpacity=".46"/><stop offset=".42" stopColor="#594738" stopOpacity=".23"/><stop offset=".78" stopColor="#594738" stopOpacity=".065"/><stop offset="1" stopColor="#594738" stopOpacity="0"/></radialGradient>
<radialGradient id="softCast"><stop stopColor="#534840" stopOpacity=".23"/><stop offset=".48" stopColor="#534840" stopOpacity=".11"/><stop offset="1" stopColor="#534840" stopOpacity="0"/></radialGradient>
<linearGradient id="reportTable" x1="0" y1="0" x2=".85" y2="1"><stop stopColor={mixTone("#d6ab74","#b8a183",gradeWeight)}/><stop offset=".35" stopColor={mixTone("#b58557","#a08a70",gradeWeight)}/><stop offset=".67" stopColor={mixTone("#946c4b","#806f60",gradeWeight)}/><stop offset="1" stopColor={mixTone("#6d513e","#656461",gradeWeight)}/></linearGradient>
<linearGradient id="reportApron" x1="0" y1="0" x2=".65" y2="1"><stop stopColor="#a38060"/><stop offset=".5" stopColor="#927457"/><stop offset="1" stopColor="#725a47"/></linearGradient>
<linearGradient id="chairWood" x1="0" y1="0" x2=".85" y2="1"><stop stopColor="#d0af85"/><stop offset=".4" stopColor="#b38f6a"/><stop offset="1" stopColor="#80664e"/></linearGradient>
<radialGradient id="chairSeat" cx=".27" cy=".22" r=".90"><stop stopColor="#c9a37c"/><stop offset=".58" stopColor="#ab896a"/><stop offset="1" stopColor="#806b56"/></radialGradient>
<radialGradient id="reportCeramic" cx=".22" cy=".20" r=".95"><stop stopColor={matteWhiteColor("#f5e9d2")}/><stop offset=".5" stopColor="#d6c6ae"/><stop offset=".78" stopColor="#b6a58f"/><stop offset="1" stopColor="#897f73"/></radialGradient>
<radialGradient id="coffeeTone" cx=".27" cy=".22" r=".9"><stop stopColor="#ad7b53"/><stop offset=".56" stopColor="#80593b"/><stop offset="1" stopColor="#573e32"/></radialGradient>
<linearGradient id="ceramicGlint" x1="0" y1="0" x2="0" y2="1"><stop stopColor={matteWhiteColor("#fff1d9")} stopOpacity="0"/><stop offset=".42" stopColor={matteWhiteColor("#fff1d9")} stopOpacity=".28"/><stop offset="1" stopColor={matteWhiteColor("#fff1d9")} stopOpacity="0"/></linearGradient>
<linearGradient id="paperTone" x1="0" y1="0" x2="1" y2="1"><stop stopColor={matteWhiteColor("#fff4df")}/><stop offset=".58" stopColor={matteWhiteColor("#f2e4ca")}/><stop offset="1" stopColor="#dfccb0"/></linearGradient>
<linearGradient id="paperEdge" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#ab8060"/><stop offset=".56" stopColor="#976749"/><stop offset="1" stopColor="#715745"/></linearGradient>
<linearGradient id="phoneFrame" x1="0" y1="0" x2="1" y2=".84"><stop stopColor="#7d8585"/><stop offset=".18" stopColor="#424b50"/><stop offset=".7" stopColor="#30373b"/><stop offset="1" stopColor="#63696a"/></linearGradient>
<linearGradient id="phonePanel" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#f0f1e9"/><stop offset=".58" stopColor="#e5e9e5"/><stop offset="1" stopColor="#cdd3cf"/></linearGradient>
<radialGradient id="phoneAtmos" cx=".46" cy=".30" r=".85"><stop stopColor="#434240" stopOpacity=".18"/><stop offset=".55" stopColor="#434240" stopOpacity=".34"/><stop offset="1" stopColor="#2f2e2d" stopOpacity=".58"/></radialGradient>
<filter id="photoShadow" x="-30%" y="-30%" width="170%" height="170%"><feGaussianBlur stdDeviation="4"/></filter>
<filter id="paperShadow" x="-15%" y="-15%" width="135%" height="135%"><feGaussianBlur stdDeviation="2.2"/></filter>
{actorPositions.map(({x,y,z},kind)=><React.Fragment key={kind}>
 <linearGradient id={`seated-cloth-${kind}`} gradientUnits="userSpaceOnUse" x1="-82" y1="74" x2="102" y2="230">{freshStops(outfits[kind]).map((col,i)=><stop key={i} offset={fabricOffsets[i]} stopColor={mixTone(col,outfits[kind][Math.min(4,i+1)],gradeWeight*.12)}/>)}</linearGradient>
 <linearGradient id={`sleeve-cloth-${kind}`} gradientUnits="userSpaceOnUse" x1={x-82*z} y1={y+74*z} x2={x+102*z} y2={y+230*z}>{freshStops(outfits[kind]).map((col,i)=><stop key={i} offset={fabricOffsets[i]} stopColor={mixTone(col,outfits[kind][Math.min(4,i+1)],gradeWeight*.12)}/>)}</linearGradient>
</React.Fragment>)}
<filter id="roomSoft" x="-8%" y="-8%" width="116%" height="116%"><feGaussianBlur stdDeviation={phone?3:1.15+down*1.55+2.25*(S(15,48)*(1-S(72,103))+.72*down)}/></filter>
{svgNodes(gradeDefs(0,time),"reportDefs")}<linearGradient id="reportWall" x2="0.9" y2="1"><stop stopColor={mixTone("#ead4aa","#d3d0ba",cool)}/><stop offset=".48" stopColor={mixTone("#bdb9a6","#b4b3ae",cool)}/><stop offset="1" stopColor={mixTone("#9b9a96","#898784",cool)}/></linearGradient><linearGradient id="reportFloor" x2="0" y2="1"><stop stopColor="#b78e6c"/><stop offset=".54" stopColor="#997657"/><stop offset="1" stopColor="#705744"/></linearGradient></defs>
<rect width="540" height="960" fill="#72503f"/>
<g transform={`translate(${270+dx} ${dy+340}) scale(${zoom}) translate(-270 -340)`}>
<g filter="url(#roomSoft)"><rect x="-70" y="-30" width="700" height="600" fill="url(#reportWall)"/>
<rect y="530" width="540" height="1000" fill="url(#reportFloor)"/>
{[0,1,2,3,4,5].map(n=><path key={n} d={`M0 ${560+n*n*25}H540`} stroke="#79664f" opacity=".19" strokeWidth="1.5"/>)}
<rect x="14" y="45" width="167" height="280" fill="#95785d"/><rect x="22" y="54" width="151" height="262" fill="url(#windowGlass)"/><g opacity=".45"><path d="M22 316V264H63V226H104V249H130V206H173V316Z" fill="#a2a19d"/><path d="M22 316V283H71V269H135V285H173V316Z" fill="#c6c5c0"/></g>
<path d="M20 188H179 M95 52V320" stroke="#dfd6bd" strokeWidth="7"/>
<ellipse cx="124" cy="180" rx="266" ry="335" fill="url(#roomSun)" opacity=".70"/>
<defs><linearGradient id="curtainSoft" x1="0" y1=".12" x2="1" y2=".65"><stop stopColor="#c1a280"/><stop offset=".5" stopColor="#a88d72"/><stop offset="1" stopColor="#887763"/></linearGradient></defs><path fill="url(#curtainSoft)" d="M-15 26H67Q70 169 34 218L63 367H-15Z"/>
<rect x="312" y="73" width="122" height="111" fill="#5e5042" opacity=".22" filter="url(#photoShadow)"/><rect x="307" y="68" width="122" height="111" fill="url(#chairWood)"/><rect x="314" y="75" width="108" height="97" fill="url(#photoMat)"/>
{svgNodes(familyPhoto([319,89],[417,89],[319,158]),'childhood')}
{/* Individual chairs match the wood seating grammar of the Lebaran scene. */}
{actorPositions.slice(0,fam?3:2).map(({x,y,z},i)=><g key={i} transform={`translate(${x} ${y+42*z}) scale(${z})`}>
 <path d="M-88 17Q0 3 88 17L85 154H-85Z" fill="none" stroke="url(#chairWood)" strokeWidth="11" strokeLinejoin="round"/>
 {[42,69,96].map(a=><path key={a} d={`M-82 ${a}Q0 ${a-7} 82 ${a}`} stroke="url(#chairWood)" strokeWidth="8" strokeLinecap="round" fill="none"/>)}
 <path d="M-88 138Q0 151 88 138L100 174Q0 194 -100 174Z" fill="url(#chairSeat)"/>
 {contact(0,158,86,23,.7)}
</g>)}
</g>
<defs><linearGradient id="school-window-ray" gradientUnits="userSpaceOnUse" x1="90" y1="110" x2="280" y2="480"><stop stopColor="#fff0c6" stopOpacity=".26"/><stop offset=".48" stopColor="#ffe2aa" stopOpacity=".12"/><stop offset="1" stopColor="#ffe2aa" stopOpacity="0"/></linearGradient><filter id="school-ray-feather" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="9"/></filter></defs><ellipse cx="118" cy="194" rx="280" ry="310" fill="url(#roomSun)" opacity={.60-.30*cool}/><path data-light="window-school" d="M22 59L172 110L354 477L109 473Z" fill="url(#school-window-ray)" opacity={.62-.34*cool} filter="url(#school-ray-feather)"/>
{person(fam?111:344,298,1.1,0,fam?1-turn:-.95,1-turn*.92,(fam?8:-9)*(1-turn)+sin(f*.13)*2)}
{/* One continuous sleeve bends through the elbow. The cuff shares the wrist anchor. */}

{person(fam?267:165, fam?318:300,fam ? .92 : .88,1,fam ? -.8+.8*S(255,273) : .84,.8-.75*turn,4+4*pat)}
{!fam&&<g>
 {hand(patWrist[0],patWrist[1],28-20*pat,1)}
 {arm(0,[284,391],[240+9*pat+24*sin(Math.PI*pat),427-85*pat],patWrist,23,11)}
</g>}
{!fam?<g>
 {arm(1,[115,370],[102,412],[119,435],16,9)}
 {arm(1,[216,370],[231,415],[215,430],16,9)}
 <g transform="translate(119 380) rotate(-6)">
  <rect x="2" y="3" width="96" height="112" rx="2" fill="#6b5845" opacity=".25" filter="url(#paperShadow)"/>
  <rect width="96" height="112" rx="2" fill="url(#paperTone)"/><circle cx="52" cy="31" r="16" fill="#dcaa48"/><path d="M15 63H80M15 73H80M15 83H60" stroke="#9f9381" strokeWidth="3"/>
 </g>
 <g transform="translate(126 435) rotate(70)"><path d="M-9 -9Q-15 -15 -19 -8Q-19 0 -11 10Q-5 13 2 9L7 1Q9 -6 4 -11L-3 -7Q-7 -4 -9 -9Z" fill="url(#palmTone)"/><path d="M-8 -4L-5 3M-12 -2L-9 5" stroke="#ad795f" opacity=".19" strokeWidth="1" strokeLinecap="round"/></g>
 <g transform="translate(216 428) rotate(-70)"><path d="M-9 -9Q-15 -15 -19 -8Q-19 0 -11 10Q-5 13 2 9L7 1Q9 -6 4 -11L-3 -7Q-7 -4 -9 -9Z" fill="url(#palmTone)"/><path d="M-8 -4L-5 3M-12 -2L-9 5" stroke="#ad795f" opacity=".19" strokeWidth="1" strokeLinecap="round"/></g>
 </g>:<>
{person(438,330,1.06,2,-1+S(241,263),.45-.4*turn,-6+turn*6)}

</>}
<defs><clipPath id="s02-table-clip"><path d={fam?'M-15 486H555L594 713H-54Z':'M-15 486H555L583 546H-43Z'}/></clipPath><linearGradient id="rearAO" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#56463b" stopOpacity=".26"/><stop offset=".48" stopColor="#56463b" stopOpacity=".09"/><stop offset="1" stopColor="#56463b" stopOpacity="0"/></linearGradient></defs>
<path d={fam?'M-15 486H555L594 713H-54Z':'M-15 486H555L583 546H-43Z'} fill="url(#reportTable)"/>
<g clipPath="url(#s02-table-clip)">
 <rect x="-60" y="486" width="660" height="43" fill="url(#rearAO)"/>{Array.from({length:12},(_,i)=>{const y=493+i*18;return <path key={'table-grain-'+i} d={`M-60 ${y} C180 ${y-3*Math.sin(i)} 370 ${y+4*Math.cos(i)} 600 ${y+2}`} fill="none" stroke={i%3===0?"#eed0ac":"#74553d"} strokeWidth={i%4===0?1.6:.9} opacity={i%3===0?.17:.19}/>})}{[516,569,638,684].map(y=><path key={y} d={`M-60 ${y}Q245 ${y-3} 600 ${y+2}`} fill="none" stroke="#796953" strokeWidth="1" strokeOpacity=".10"/>)}
 <ellipse cx="125" cy="502" rx="310" ry="140" fill="url(#roomSun)" opacity=".36"/>
 {actorPositions.slice(0,fam?3:2).map(({x,z},i)=><ellipse key={i} cx={x+11*z} cy="509" rx={80*z} ry="24" fill="url(#softCast)" opacity=".36"/>)}
</g>
<path d={fam?'M-54 713H594V730H-54Z':'M-43 546H583V563H-43Z'} fill="url(#reportApron)"/>
<path d={fam?'M-54 712H594':'M-43 546H583'} stroke="#d4b18c" strokeWidth="1.6" opacity=".32"/>
{!fam&&<>
 {contact(404,516,47,11,.62)}
 {restArm(0,[408,378],[432,465],[411,507],23,12,.88)}
</>}
{fam&&<>
 {/* Arms cross the table edge from the shoulder to the receiver, then palms rest on it. */}

 {contact(56,539,30,9,.65)}{restArm(0,[57,377],[37,459],[56,525],22,12,.86)}
 {contact(212,537,28,8,.62)}{restArm(1,[225,386],[205,461],[217,525],16,10,.76)}
 {contact(324,538,28,8,.62)}{restArm(1,[308,386],[332,460],[322,525],16,10,.76)}
 {contact(378,537,31,9,.62)}{restArm(2,[378,397],[358,460],[376,526],20,11,.84)}
 {contact(496,538,31,9,.62)}{restArm(2,[492,397],[510,460],[493,526],20,11,.84)}
 {reach<.65&&contact(172+50*reach,546,36,9,.72*(1-reach/.65))}
 {restArm(0,[165,377],[181+34*reach,449+16*reach],[172+50*reach,527-99*reach],22,12,.86,reach)}
{[76,413,264].map((x,j)=><g key={j} transform={`translate(${x} ${j===2?663:590})`}>
 {contact(5,4,62,24,.88)}<ellipse rx="50" ry="17" fill="url(#reportCeramic)"/>
 <ellipse cy="-1" rx="38" ry="12" fill="#d1b89b" opacity=".48"/>
 <path d="M28 -30Q54 -33 51 -15Q48 -4 29 -4" fill="none" stroke="url(#reportCeramic)" strokeWidth="8" strokeLinecap="round"/>
 <path d="M-31 -38Q-29 3 -16 7Q0 13 16 7Q29 3 31 -38Z" fill="url(#reportCeramic)"/>
 <ellipse cy="-38" rx="30" ry="11" fill="url(#reportCeramic)"/><ellipse cy="-36" rx="25" ry="8" fill="url(#coffeeTone)"/>
 <path d="M-22 -23Q-20 -7 -14 -2" stroke="url(#ceramicGlint)" strokeWidth="2.2" opacity=".7" strokeLinecap="round" fill="none"/>
 </g>)}
</>}</g>
{phone&&<rect width="540" height="960" fill="url(#phoneAtmos)"/>}
{!fam?<>{phone&&phoneGripLayer(false)}<g transform={`translate(${270+step*4} ${py}) rotate(${heldAngle}) scale(${heldScale})`}>

{phone?<g><rect x="-105" width="210" height="365" rx="25" fill="url(#phoneFrame)"/><rect x="-102.8" y="2.2" width="205.6" height="360.6" rx="23" stroke="#adad9e" strokeWidth="1.0" strokeOpacity=".20" fill="none"/><rect x="-96" y="9" width="192" height="346" rx="19" fill="url(#phonePanel)"/><rect x="-34" y="14" width="68" height="9" rx="5" fill={ink}/><rect x="-96" y="44" width="192" height="50" fill="#284f66"/><g textAnchor="middle" fontWeight="700"><text y="75" fontSize="15" fill="white">HASIL SELEKSI</text><circle cy="146" r="22" fill="#b95a49"/><path d="M-8 138L8 154M8 138L-8 154" stroke="white" strokeWidth="4"/><text y="205" fontSize="19" fill={ink}>Mohon maaf,</text><text y="231" fontSize="16" fill={ink}>Anda belum lolos</text><text y="252" fontSize="16" fill={ink}>seleksi PTN.</text></g></g>:<g>
<rect x="-147" y="-5" width="294" height="371" rx="4" fill="url(#paperEdge)"/><rect x="-140" width="280" height="359" fill="url(#paperTone)"/>
<text y="44" textAnchor="middle" fill={teal} fontWeight="800" fontSize="23">RAPOR SEKOLAH</text>
<path d="M-118 59H118" stroke={teal} strokeWidth="2"/><rect x="-119" y="74" width="238" height="31" fill="#dae0cd"/>
{['Mata pelajaran','Matematika','Bahasa Indonesia','IPA','IPS','Bahasa Inggris'].map((a,j)=><g key={a} transform={`translate(0 ${96+j*38})`} fontSize="15" fontWeight={j?500:700} fill="#50463a"><text x="-110">{a}</text><text x="93" textAnchor="middle">{['Nilai',76,80,78,79,77][j]}</text><path d="M-118 10H118" stroke="#c9bda6"/></g>)}
<path d={`M140 359L${140-wrist*36} 359L140 ${359-wrist*38}Z`} fill="#e0cba9"/></g>}
<defs><clipPath id="held-prop-clip">{phone?<rect x="-105" width="210" height="365" rx="25"/>:<rect x="-147" y="-5" width="294" height="371" rx="4"/>}</clipPath></defs>
<g clipPath="url(#held-prop-clip)">{(phone?[1]:[-1,1]).map(n=><ellipse key={n} cx={n*(w-9)} cy={heldGripY(n)+(phone?15:58)-(phone?5:12)} rx="14" ry="24" fill="url(#softContact)" opacity=".24"/>)}</g>
</g>{phone?phoneGripLayer(true):<g transform="scale(.5)">{[-1,1].map(n=><OrganicPovHand key={n} at={heldGripAt(n as -1|1)} anchor={{x:n===1?1040:40,y:1990}} side={n as -1|1} pose={phone?'phone':'paper'} scale={phone?.93:.83} paintId="s02-rantau-reference"/>)}</g>}</>:
<></>}
</svg>
};
