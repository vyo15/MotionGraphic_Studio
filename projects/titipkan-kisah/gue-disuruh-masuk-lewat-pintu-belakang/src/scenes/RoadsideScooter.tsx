import React from 'react';

/**
 * Original, source-editable matic and helmet illustration for the roadside.
 * Local units: overall width roughly 200; side-facing right; road y=0.
 * Wheel centers (-67,-26)/(67,-26), tire R_y=26; seat top around y=-80.
 * Place as ONE rigid artwork inside the existing projected world. No own
 * camera, translation, animation, or guessed world position.
 */
export const RoadsideScooter:React.FC<{prefix?:string;grade?:number}> = ({prefix='r4-roadside-scooter',grade=0})=>{
 const tone=(a:string,b:string)=>grade<=0?a:grade>=1?b:"#"+[1,3,5].map(k=>Math.round(parseInt(a.slice(k,k+2),16)*(1-grade)+parseInt(b.slice(k,k+2),16)*grade).toString(16).padStart(2,"0")).join("");
 const id=(n:string)=>prefix+'-'+n;
 const fill=(n:string)=>'url(#'+id(n)+')';
 const wheel=(cx:number)=><g key={cx} transform={'translate('+cx+' -26)'}>
   {/* Visible sidewall, tread and near-side rim share one fixed hub axis. */}
   <ellipse cx="-2.3" cy="0" rx="24.2" ry="26" fill={fill('tireDepth')}/>
   <ellipse cx="0" cy="0" rx="24" ry="26" fill={fill('rubber')}/>
   <ellipse cx=".2" cy="0" rx="18.1" ry="19.4" fill="#414D49"/>
   <ellipse cx=".3" cy="0" rx="15.6" ry="17.2" fill={fill('rim')}/>
   {Array.from({length:5},(_,i)=><path key={i} d="M-2.3 -4.5L-3.5 -12.8Q-3.6 -15.1 0 -15.2L3.8 -13.8L2 -4.3Z" transform={'rotate('+(i*72)+')'} fill="#566460" opacity=".86"/>)}
   <ellipse cx="0" cy="0" rx="7.8" ry="8" fill={fill('hub')}/>
   <ellipse cx=".1" cy="0" rx="3.2" ry="3.4" fill="#63716B"/>
   <path d="M-17.6-15.5Q-11.7-24 2.4-23" stroke="#8E9080" strokeOpacity=".28" strokeWidth="1.1" fill="none" strokeLinecap="round"/>
 </g>;
 return <g data-prop="parked-matic-helmet-r4">
  <defs>
   <linearGradient id={id('body')} x1="0" y1="0" x2=".88" y2="1"><stop stopColor={tone("#A5B0A0","#C2C7A9")}/><stop offset=".24" stopColor={tone("#829B90","#92ADA0")}/><stop offset=".57" stopColor={tone("#5A8078","#5D8478")}/><stop offset="1" stopColor={tone("#3A5750","#36594A")}/></linearGradient>
   <linearGradient id={id('side')} x1=".2" y1="0" x2=".8" y2="1"><stop stopColor={tone("#91A89A","#A8BBA4")}/><stop offset=".42" stopColor={tone("#688C80","#76998B")}/><stop offset="1" stopColor={tone("#415E57","#3C6353")}/></linearGradient>
   <linearGradient id={id('front')} x1=".04" y1="0" x2=".89" y2="1"><stop stopColor={tone("#9DAFA0","#B9C4A9")}/><stop offset=".44" stopColor={tone("#6E9386","#7FA38D")}/><stop offset="1" stopColor={tone("#3C5C52","#365D4B")}/></linearGradient>
   <linearGradient id={id('seat')} x1=".15" y1="0" x2=".70" y2="1"><stop stopColor={tone("#686B5F","#848573")}/><stop offset=".46" stopColor={tone("#3D4942","#4E5849")}/><stop offset="1" stopColor={tone("#283D36","#283C30")}/></linearGradient>
   <linearGradient id={id('tireDepth')} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#51564E"/><stop offset="1" stopColor="#2D3834"/></linearGradient>
   <radialGradient id={id('rubber')} cx=".39" cy=".24" r=".84"><stop stopColor="#424B44"/><stop offset=".65" stopColor="#313D39"/><stop offset="1" stopColor="#242E2C"/></radialGradient>
   <linearGradient id={id('rim')} x1="0" y1="0" x2=".8" y2="1"><stop stopColor="#AAAFA0"/><stop offset=".42" stopColor="#909C93"/><stop offset="1" stopColor="#65766E"/></linearGradient>
   <linearGradient id={id('hub')} x1="0" y1="0" x2=".8" y2="1"><stop stopColor="#BCC0AA"/><stop offset="1" stopColor="#687B71"/></linearGradient>
   <linearGradient id={id('metal')} x1=".08" y1="0" x2=".84" y2="1"><stop stopColor="#C2C4B0"/><stop offset=".56" stopColor="#959C8E"/><stop offset="1" stopColor="#65746B"/></linearGradient>
   <linearGradient id={id('lamp')} x1="0" y1="0" x2=".8" y2="1"><stop stopColor="#E8DFC0"/><stop offset=".5" stopColor="#B8BEAC"/><stop offset="1" stopColor="#809B90"/></linearGradient>
   <radialGradient id={id('ground')}><stop stopColor="#333A32" stopOpacity=".48"/><stop offset=".62" stopColor="#333A32" stopOpacity=".20"/><stop offset="1" stopColor="#333A32" stopOpacity="0"/></radialGradient>
   <linearGradient id={id('shell')} x1=".13" y1="0" x2=".84" y2="1"><stop stopColor={tone("#50BD90","#72CA97")}/><stop offset=".30" stopColor={tone("#169B69","#27A36B")}/><stop offset=".66" stopColor={tone("#087C55","#0D7F4D")}/><stop offset="1" stopColor={tone("#22574D","#1C5038")}/></linearGradient>
   <linearGradient id={id('visor')} x1="0" y1="0" x2=".62" y2="1"><stop stopColor={tone("#2E3B40","#303B36")}/><stop offset=".53" stopColor={tone("#455154","#4D574B")}/><stop offset="1" stopColor={tone("#6A7B73","#8A9980")}/></linearGradient>
   <linearGradient id={id('stripe')} x1="0" y1="0" x2=".70" y2="1"><stop stopColor="#F2F6E9"/><stop offset="1" stopColor="#C3D6C5"/></linearGradient><radialGradient id={id("panelGlow")} cx=".28" cy=".17" r=".82"><stop stopColor="#e9e5c3" stopOpacity={.32*grade}/><stop offset=".5" stopColor="#d8ddbe" stopOpacity={.11*grade}/><stop offset="1" stopColor="#d8ddbe" stopOpacity="0"/></radialGradient><radialGradient id={id("panelForm")} cx=".6" cy="1" r=".72"><stop stopColor="#345244" stopOpacity={.39*grade}/><stop offset="1" stopColor="#345244" stopOpacity="0"/></radialGradient><radialGradient id={id("helmetGlow")} cx=".25" cy=".20" r=".76"><stop stopColor="#d7edd1" stopOpacity={.32*grade}/><stop offset=".45" stopColor="#c5e9c8" stopOpacity={.10*grade}/><stop offset="1" stopColor="#c5e9c8" stopOpacity="0"/></radialGradient>
  </defs>
  {/* Shadow is drawn on the road, never baked into the moving wheels. */}
  <ellipse cx="0" cy="-.2" rx="100" ry="4.6" fill={fill('ground')}/>
  {[-67,67].map(cx=><ellipse key={cx} cx={cx} cy="0" rx="18" ry="2.6" fill={fill('ground')}/>)}
  {wheel(-67)}{wheel(67)}
  {/* Stand toe and foot arrive at the shared road plane. */}
  <path d="M-16 -40L-30 -2L-26 -.4L-20 -.4" stroke="#48564A" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
  <ellipse cx="-26" cy=".2" rx="8" ry="1.6" fill={fill('ground')}/>
  {/* Steering axis runs continuously down to the front hub. Visible metal is a single straight taper. */}
  <path d="M43-94L53-93L71-31L63-25L57-31Z" fill="#41584D"/>
  <path d="M49-89L54-90L70-28L64-26Z" fill={fill('metal')}/>
  <path d="M47-65Q68-78 88-61L91-53L86-51Q66-65 48-53Z" fill={fill('front')}/>
  <path d="M49-61Q67-69 85-59" fill="none" stroke="#B3B8A2" strokeWidth="1.3" opacity=".5" strokeLinecap="round"/>
  {/* Complete body: rear storage shell, low step-through and front leg shield share one connected silhouette. */}
  <path d="M-96-77Q-101-72-97-60L-89-49L-73-41L-30-39Q-19-33-4-34L28-34L41-43L53-61L62-85L59-91L45-87Q37-79 33-65L24-48L-9-48Q-20-50-27-62Q-32-75-55-77Z" fill="#405951"/>
  <path d="M-96-76Q-93-85-75-86L-44-84Q-31-82-25-71Q-17-52-8-49L23-49Q35-60 38-77Q39-85 49-89L59-86L54-68L42-47L28-37L-6-37Q-27-41-30-42L-72-42L-94-54Q-99-64-96-76Z" fill={fill('body')}/>
  <path d="M-89-74Q-69-82-45-78Q-31-76-29-65L-35-50Q-55-40-78-48Q-90-53-94-64Z" fill={fill('side')}/>{grade>0&&<g><path d="M-89-74Q-69-82-45-78Q-31-76-29-65L-35-50Q-55-40-78-48Q-90-53-94-64Z" fill={fill("panelGlow")}/><path d="M-89-74Q-69-82-45-78Q-31-76-29-65L-35-50Q-55-40-78-48Q-90-53-94-64Z" fill={fill("panelForm")}/></g>}
  <path d="M-91-69Q-76-74-55-74Q-39-74-33-65" stroke="#C0C6AE" strokeWidth="1.6" fill="none" opacity=".38" strokeLinecap="round"/>
  <path d="M-82-52Q-63-44-42-53" stroke="#40574F" strokeWidth="1.3" fill="none" opacity=".56" strokeLinecap="round"/>
  <path d="M-94-75L-97-71L-96-63L-91-64Q-89-69-90-73Z" fill="#AA6156"/>
  <path d="M-28-52Q-21-45-8-44L24-44L30-49L35-51L32-41L25-37L-8-37Q-21-37-29-43Z" fill="#41564F"/>
  <path d="M-18-43H24" stroke="#788A78" strokeWidth="1.6" strokeLinecap="round" opacity=".52"/>
  {/* Taller front cowl encloses the steering column, with integrated lamp inset. */}
  <path d="M43-87Q43-95 52-101L67-100Q79-99 85-91L84-82L68-69Q61-61 57-51L44-48L38-53Q40-70 43-87Z" fill={fill('front')}/>{grade>0&&<g><path d="M43-87Q43-95 52-101L67-100Q79-99 85-91L84-82L68-69Q61-61 57-51L44-48L38-53Q40-70 43-87Z" fill={fill("panelGlow")}/><path d="M43-87Q43-95 52-101L67-100Q79-99 85-91L84-82L68-69Q61-61 57-51L44-48L38-53Q40-70 43-87Z" fill={fill("panelForm")}/></g>}
  <path d="M62-95L77-94L82-89Q80-85 76-83L66-81L61-86Z" fill="#485F56"/>
  <path d="M63-93L76-92L79-89L75-85L66-83L63-87Z" fill={fill('lamp')}/>
  <path d="M68-91L76-90" stroke="#F2E7C9" strokeWidth="1.4" strokeLinecap="round" opacity=".66"/>
  <path d="M48-85Q49-95 61-98" fill="none" stroke="#B1BDAC" strokeWidth="1.2" opacity=".48" strokeLinecap="round"/>
  <path d="M44-60Q52-70 60-76" fill="none" stroke="#476E63" strokeWidth="2" strokeLinecap="round" opacity=".65"/>
  {/* Rear drive casing and swingarm physically connect rear hub to underbody. */}
  <path d="M-72-36Q-63-44-45-42L-28-36Q-26-29-32-24L-60-20Q-75-18-79-26Q-79-32-72-36Z" fill="#465750"/>
  <path d="M-67-32Q-58-36-44-35L-35-31L-37-27L-61-23L-69-25Z" fill={fill('metal')}/>
  <ellipse cx="-67" cy="-26" rx="4.3" ry="4.7" fill="#758278"/>
  <path d="M-70-18L-46-20L-39-17Q-37-14-42-12L-66-10Q-73-11-73-15Z" fill="#414C43"/>
  <path d="M-66-16L-45-18" stroke="#8B988A" strokeWidth="1.8" strokeLinecap="round" opacity=".62"/>
  {/* Seat top is actual load-bearing surface and not a line through the helmet. */}
  <path d="M-94-85Q-78-88-58-84L-39-80Q-24-83-15-80L-11-75Q-25-71-44-74L-67-75L-93-75Q-99-79-94-85Z" fill={fill('seat')}/>
  <path d="M-94-80Q-71-80-51-77L-19-75" fill="none" stroke="#8D9581" strokeWidth="1.2" opacity=".5" strokeLinecap="round"/>
  <path d="M-97-82L-101-78Q-100-77-95-77" fill="none" stroke={fill('metal')} strokeWidth="1.8" strokeLinecap="round"/>
  {/* Handlebar and short mirror stalk join the steering housing. */}
  <path d="M51-101Q54-105 59-105L76-104L84-103" fill="none" stroke="#40554C" strokeWidth="4" strokeLinecap="round"/>
  <path d="M78-104L87-102" stroke="#293E38" strokeWidth="4.5" strokeLinecap="round"/>
  <path d="M58-105L63-117" stroke="#536A5F" strokeWidth="2.2" strokeLinecap="round"/>
  <path d="M55-117Q58-122 65-121Q73-121 75-117Q71-112 63-113Z" fill="#3D544C"/>
  <path d="M58-117Q61-120 65-119Q70-119 71-117Q68-115 63-115Z" fill="#9DAEA0"/>
  {/* Grab open-face helmet: original three-quarter silhouette, width 35 vs tire diameter 52.
      Same crown stripes, shell green, visor surround and wordmark as the selected story prop.
      Bottom contact is attached to the same seat top at x=-65,y≈-85. */}
  <g transform="translate(-65 -103)">
   <ellipse cx="0" cy="18.5" rx="15.5" ry="2.4" fill={fill('ground')}/>
   <path d="M-16.5 5.1Q-19-7.6-10.7-13.8Q-2.2-21.2 9.1-17.4Q17.2-14.2 18-6Q20.2 3.9 14.6 11.9Q9 18.3 .4 18.1Q-8.6 18-14.6 12.3Z" fill={fill('shell')}/>{grade>0&&<path d="M-16.5 5.1Q-19-7.6-10.7-13.8Q-2.2-21.2 9.1-17.4Q17.2-14.2 18-6Q20.2 3.9 14.6 11.9Q9 18.3 .4 18.1Q-8.6 18-14.6 12.3Z" fill={fill("helmetGlow")}/> }
   {/* Rear side remains green, with a shallow side vent and restrained local highlight. */}
   <path d="M-15.5-7Q-13.4-12.1-9.2-13.3L-10.6-8.5L-14.4-5.9Z" fill="#31544A"/>
   <path d="M-15.9 4Q-16.1-4.9-10.8-10.7" stroke="#ADE0BA" strokeOpacity=".33" strokeWidth="1" fill="none" strokeLinecap="round"/>
   <path d="M-6.5-16.5L-2.8-17.8Q.1-14.3 .4-10.2L-3.5-9.4Q-4-13.3-6.5-16.5Z M.1-18L4-17.8Q6.4-14.6 7.2-10.7L3.7-10Q2.5-14.1 .1-18Z" fill={fill('stripe')}/>
   <path d="M-6.7-3.2Q3.3-.4 16.9-5.1Q18.7-.4 15.8 7.8Q12.3 14.9 6.4 16.4Q-1.7 17.4-5.5 11.7Q-9.2 5.8-6.7-3.2Z" fill={fill('visor')} stroke="#395348" strokeWidth=".58"/>
   <path d="M-5.7-2.3Q4-.1 16.3-4.4" stroke="#A0BBA9" strokeWidth=".62" fill="none" opacity=".76"/>
   <path d="M-.8 .7Q.1 8.6 5.2 14.8Q2.3 15.2 .4 13.7Q-3.3 7.8-3.6 .4Z" fill="#C8DBD0" opacity=".19"/>
   <path d="M13.7 0Q14.6 7.5 10.2 12.1" stroke="#B8D0C3" strokeWidth=".7" fill="none" opacity=".46" strokeLinecap="round"/>
   <ellipse cx="-7.8" cy="-1.1" rx="1.8" ry="2.5" fill="#314741"/>
   <ellipse cx="-7.8" cy="-1.1" rx=".75" ry="1.25" fill="#76A08B"/>
   <path d="M-11.1 10Q-6 17 2.6 17.4Q9.2 17.6 13.8 12.8" fill="none" stroke="#AFD1BA" strokeWidth=".65" strokeLinecap="round" opacity=".36"/>
   {/* Existing story's vector wordmark recast onto the curved visible shell plane. */}
   <g transform="translate(-3.6 -8.45) skewY(-5) scale(.17 .13)" fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d="M19 3Q11-2 4 3Q-2 8 0 16Q3 24 13 24Q20 24 23 17V12H13 M28 23V13Q28 6 37 6 M54 23V14Q54 6 46 6Q38 6 38 15Q38 23 46 23Q54 23 54 15 M60 1V15Q60 23 68 23Q76 23 76 15Q76 6 68 6Q60 6 60 15" stroke="#E2EBDC" strokeWidth="4"/>
    <path d="M19 3Q11-2 4 3Q-2 8 0 16Q3 24 13 24Q20 24 23 17V12H13 M28 23V13Q28 6 37 6 M54 23V14Q54 6 46 6Q38 6 38 15Q38 23 46 23Q54 23 54 15 M60 1V15Q60 23 68 23Q76 23 76 15Q76 6 68 6Q60 6 60 15" stroke="#147B55" strokeWidth=".83"/>
   </g>
  </g>
 </g>;
};
