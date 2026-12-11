import React from 'react';
import {AbsoluteFill,useCurrentFrame} from 'remotion';
import {CharacterHead,type HeadView,type Expression} from './CharacterHead';
import {VectorArm} from './HumanVector';
import {projectViewAnchor,smooth,type Point3} from './geometry.mjs';
import {projectSurface} from './staging.mjs';
import {setups,studyState,type StudyTopic} from './study-fixtures.mjs';
export {studyState,STUDY_FRAMES} from './study-fixtures.mjs';
export type {StudyTopic} from './study-fixtures.mjs';
const p=(x:number,y:number,z:number):Point3=>({x,y,z});
const polygon=(v:Point3[],camera:ReturnType<typeof studyState>['camera'])=>projectSurface(v,camera).points;
/** Source-only study, not a registered project or production template. Same frame state drives action and result. */
export const CinematicStudyArt:React.FC<{topic:StudyTopic;frame:number}>=({topic,frame})=>{
 const s=setups[topic],v=studyState(topic,frame),c=v.camera,project=(q:Point3)=>projectViewAnchor(q,c);
 const plane=(x:number,y:number,z:number,w:number,h:number)=>polygon([p(x,y,z),p(x+w,y,z),p(x+w,y+h,z),p(x,y+h,z)],c);
 const at=(q:Point3)=>{const a=project(q);return `translate(${a.x} ${a.y}) scale(${a.scale})`;};
 const done=v.result;
 return <svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">
 <defs><linearGradient id={`${topic}-wall`} x1="0" y1="0" x2="1" y2="1"><stop stopColor={s.bg}/><stop offset="1" stopColor={s.wall}/></linearGradient><radialGradient id={`${topic}-shadow`}><stop stopColor="#443d37" stopOpacity=".20"/><stop offset="1" stopColor="#443d37" stopOpacity="0"/></radialGradient></defs>
 <rect width="1080" height="1920" fill={`url(#${topic}-wall)`}/>
 {topic==='wifi'?<><polygon points={plane(-430,-390,1500,380,330)} fill="#f1f2e8"/><polygon points={plane(-430,-390,1495,180,330)} fill="#c5d8d3"/><polygon points={plane(-430,-235,1490,380,12)} fill="#a6bdb6"/></>:topic==='printer'?<><polygon points={plane(-510,-370,1450,1020,260)} fill="#b5ad9e"/><polygon points={plane(-490,-350,1445,475,215)} fill="#e0d9cc"/><polygon points={plane(15,-350,1445,475,215)} fill="#e0d9cc"/><polygon points={plane(-40,-245,1440,14,65)} fill="#9a9486"/><polygon points={plane(25,-245,1440,14,65)} fill="#9a9486"/></>:<><polygon points={plane(-510,-370,1500,1020,470)} fill="#d7bfb0"/><polygon points={plane(-500,-95,1490,1000,165)} fill="#c0a399"/><polygon points={plane(-390,-275,1485,240,220)} fill="#f0e4d9"/><polygon points={plane(-365,-250,1480,190,170)} fill="#a8b4a2"/></>}
 
 <polygon points={polygon([p(-950,235,420),p(950,235,420),p(950,235,1700),p(-950,235,1700)],c)} fill={s.desk}/>
 <polygon points={polygon([p(-950,235,420),p(950,235,420),p(950,315,420),p(-950,315,420)],c)} fill="#8e7868"/>
 {topic==='wifi'&&<>
  <g transform={at(p(-150,-100,920))}><rect x="-235" y="-165" width="470" height="300" rx="20" fill="#35434a"/><rect x="-221" y="-151" width="442" height="272" rx="9" fill="#fafbf8"/><rect x="-221" y="-151" width="442" height="45" rx="9" fill="#dce4e2"/><circle cx="-198" cy="-129" r="6" fill="#db8468"/><rect x="-171" y="-138" width="290" height="18" rx="9" fill="#f4f5f1"/><path d="M-28 -32Q0 -54 28 -32M-18 -18Q0 -32 18 -18M-7 -4Q0 -10 7 -4" stroke="#718c86" strokeWidth="7" fill="none" strokeLinecap="round"/><circle cy="8" r="5" fill="#718c86"/><text y="49" fontFamily="sans-serif" fontSize="21" fill="#414d4e" textAnchor="middle">Tidak ada internet</text><rect x="-80" y="72" width="160" height="9" rx="4" fill="#d7dedc"/></g>
  <polygon points={polygon([p(-385,35,920),p(85,35,920),p(115,235,720),p(-415,235,720)],c)} fill="#76898c"/>{[0,1,2,3].flatMap(row=>Array.from({length:10},(_,col)=>{const x=-355+col*40,y=55+row*27,z=900-row*30;return <polygon key={`${row}-${col}`} points={polygon([p(x,y,z),p(x+32,y,z),p(x+32,y+17,z-18),p(x,y+17,z-18)],c)} fill="#46575c"/>;}))}<polygon points={polygon([p(-245,178,778),p(-75,178,778),p(-75,223,732),p(-245,223,732)],c)} fill="#9dacae"/>
  <g transform={at(p(155,85,900))}><path d="M-35 99H35L48 150H-48Z" fill="#677a76"/><ellipse cy="150" rx="78" ry="18" fill={`url(#${topic}-shadow)`}/><rect x="-66" y="-102" width="132" height="204" rx="18" fill="#3b4c50"/><rect x="-57" y="-91" width="114" height="182" rx="11" fill="#f7f8f4"/><rect x="-42" y="-56" width="84" height="10" rx="5" fill="#afc4be"/><path d="M-20 -13Q0 -30 20 -13M-11 -2Q0 -11 11 -2" stroke="#668d7e" strokeWidth="4" fill="none"/><circle cy="8" r="4" fill="#668d7e"/><rect x="-43" y="35" width="86" height="30" rx="7" fill={done?'#e4b39f':'#dce8e2'}/><text y="54" textAnchor="middle" fontFamily="sans-serif" fontSize="12" fill="#374b49">{done?'Offline':'Cek koneksi'}</text></g>
 </>}
 {topic==='printer'&&<>
  <g transform={at(p(0,5,1050))}><ellipse cy="245" rx="280" ry="30" fill={`url(#${topic}-shadow)`}/><path d="M-245 -100L-180 -170H200L245 -100Z" fill="#f4f1e8"/><rect x="-245" y="-100" width="490" height="245" rx="20" fill="#d3d7d1"/><rect x="-225" y="-78" width="450" height="78" rx="12" fill="#e6e9e1"/><rect x="-178" y="35" width="356" height="75" rx="10" fill="#4a5658"/><circle cx="191" cy="-38" r="10" fill="#78977c"/><path d="M-208 140H208L240 230H-240Z" fill="#a7ada5"/></g>
  {(()=>{const t=smooth((frame-v.timing.releaseFrame)/(v.timing.endFrame-v.timing.releaseFrame));const sheet=(x:number,y:number)=>p(v.target.x+x,v.target.y-130+y+(235-(v.target.y-130+y))*t,v.target.z+(260-y)*t);const quad=(x:number,y:number,w:number,h:number)=>polygon([sheet(x,y),sheet(x+w,y),sheet(x+w,y+h),sheet(x,y+h)],c);return <g><polygon points={quad(-112,0,224,130)} fill="#fbfaf3"/>{[0,1,2,3,4].map(i=><g key={i}><polygon points={quad(-84,13+i*22,168,10)} fill={i===2?'#b48779':'#889691'}/><polygon points={quad(-84,17+i*22,168,3)} fill="#fbfaf3"/></g>)}</g>;})()}

 </>}
 {topic==='phone'&&<>
  <g transform={at(p(0,-55,720))}><path d="M-80 275H80L103 290H-103Z" fill="#746976"/><ellipse cy="290" rx="190" ry="28" fill={`url(#${topic}-shadow)`}/><rect x="-159" y="-290" width="318" height="590" rx="38" fill="#4c4651"/><rect x="-145" y="-276" width="290" height="562" rx="28" fill="#faf7f4"/><rect x="-43" y="-263" width="86" height="13" rx="6" fill="#4c4651"/><text x="-117" y="-208" fontFamily="sans-serif" fontSize="25" fill="#4d4550" fontWeight="bold">Penyimpanan</text><text x="-117" y="-149" fontFamily="sans-serif" fontSize="43" fill="#554854">95%</text><rect x="-117" y="-125" width="234" height="18" rx="9" fill="#e5dcd7"/><rect x="-117" y="-125" width="222" height="18" rx="9" fill="#c88471"/>{(done?['Video  38 GB','Foto  21 GB','Aplikasi  17 GB']:['Lihat rincian','Aplikasi','File lainnya']).map((t,i)=><g key={i}><rect x="-117" y={-70+i*79-55*v.u} width="234" height="60" rx="12" fill={i===0?'#e9d0c4':'#eee6e1'}/><text x="-99" y={-34+i*79-55*v.u} fontSize="19" fontFamily="sans-serif" fill="#594e59">{t}</text></g>)}</g>
 </>}
 <VectorArm id={`${topic}-study`} limb={v.reach.limb} radii={[100,70,38]} sleeve={s.sleeve} skin={s.skin} handAngle={-28} handScale={1.05} lighting={s.light} pose={v.pose}/>
 </svg>;
};
export const CharacterStudyArt:React.FC<{frame:number}>=({frame})=>{
 const views:HeadView[]=['front','threeQuarter','profile','down'];const view=views[Math.min(3,Math.floor(frame/45))],expression:Expression=frame<45?'neutral':frame<135?'concern':'relief';
 return <svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920"><rect width="1080" height="1920" fill="#eee8df"/><ellipse cx="540" cy="1325" rx="330" ry="36" fill="#d8cfc2"/><g transform={`translate(${540+(expression==='concern'?16:0)} ${670+8*Math.sin(frame/15)}) rotate(${expression==='concern'?-3:0}) scale(4.5)`}><path d="M-22 39H22L27 78H-27Z" fill="#c38f72"/><path d="M-26 64Q-74 71 -83 133L-70 200H70L83 133Q74 71 26 64Q0 92 -26 64Z" fill="#718c82"/><CharacterHead id="study-head" view={view} expression={expression} skin="#dba98c" hair="#3f4140" gaze={view==='front'?0:3} blink={frame%45>38?Math.sin((frame%45-38)/7*Math.PI):0}/></g><text x="540" y="1660" fontFamily="sans-serif" fontSize="44" textAnchor="middle" fill="#4c5953">{['Frontal','Tiga perempat','Samping','Menunduk'][Math.min(3,Math.floor(frame/45))]}</text></svg>;
};
export const CinematicStudy:React.FC<{topic:StudyTopic|'character';sceneOffset?:number}>=({topic,sceneOffset=0})=>{const frame=useCurrentFrame()+sceneOffset;return <AbsoluteFill>{topic==='character'?<CharacterStudyArt frame={frame}/>:<CinematicStudyArt topic={topic} frame={frame}/>}</AbsoluteFill>;};
