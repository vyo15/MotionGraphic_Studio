import React from 'react';
import {GrabHelmetShell} from './StoryArt';
import {AbsoluteFill,Interactive} from 'remotion';
const ease=(f:number,a:number,b:number)=>{const x=Math.max(0,Math.min(1,(f-a)/(b-a)));return x*x*(3-2*x);};
const Hero:React.FC=()=><g>
 <ellipse cx="569" cy="1298" rx="172" ry="29" fill="url(#backContact)"/>
 <g transform="translate(470 1118) scale(2.05)"><GrabHelmetShell dark prefix="coverGrab" showBrand={false}/></g>
 <ellipse cx="781" cy="1291" rx="15" ry="7" fill="none" stroke="#c2aa77" strokeWidth="3"/><path d="M792 1291L819 1298L814 1305L791 1299Z" fill="#ab936a"/>
 </g>;
export const BackTitlePlate:React.FC<{includeHero?:boolean}>=({includeHero=true})=> <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{position:'absolute',inset:0,zIndex:1}}>
 <defs><linearGradient id="backWall" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#253b36"/><stop offset=".63" stopColor="#4b5441"/><stop offset="1" stopColor="#777052"/></linearGradient><linearGradient id="backDoor" x1="0" y1="0" x2=".75" y2="1"><stop stopColor="#bd9a69"/><stop offset=".62" stopColor="#7e7754"/><stop offset="1" stopColor="#4e5747"/></linearGradient><linearGradient id="backShell" x1="0" y1="0" x2=".85" y2="1"><stop stopColor="#9aa99c"/><stop offset=".51" stopColor="#576b63"/><stop offset="1" stopColor="#283f3e"/></linearGradient><linearGradient id="backBench" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#93755a"/><stop offset="1" stopColor="#514b3c"/></linearGradient><linearGradient id="backFall" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#253733" stopOpacity=".68"/><stop offset=".51" stopColor="#263933" stopOpacity="0"/><stop offset="1" stopColor="#192e29" stopOpacity=".73"/></linearGradient><radialGradient id="backContact"><stop stopColor="#25322d" stopOpacity=".58"/><stop offset="1" stopColor="#25322d" stopOpacity="0"/></radialGradient></defs>
 <path d="M0 0H1080V1920H0Z" fill="url(#backWall)"/><path d="M657 216L980 152V1512L652 1410Z" fill="#37483b"/><path d="M704 266L1000 202V1472L702 1363Z" fill="url(#backDoor)"/><path d="M740 305L978 254V1433L737 1331Z" fill="none" stroke="#d0b284" strokeWidth="9" opacity=".36"/><path d="M786 341L976 305M790 566L977 530" stroke="#d9bd90" strokeWidth="4" opacity=".19"/><path d="M0 1292L703 1358L1080 1590V1920H0Z" fill="#3d5041"/><path d="M705 1362L928 1450L1080 1720L705 1550Z" fill="#b39a6d" opacity=".23"/>
 <path d="M105 1251L743 1218L956 1321L284 1372Z" fill="url(#backBench)"/><path d="M105 1251L284 1372L956 1321V1348L283 1400L105 1275Z" fill="#564d3e"/><path d="M146 1285L141 1492L161 1500L172 1301ZM682 1371L675 1534L696 1528L708 1369Z" fill="#4b4c3d"/><path d="M187 1288L678 1247M288 1346L787 1302" stroke="#b5966f" opacity=".28" strokeWidth="3"/>
 <rect width="1080" height="1920" fill="url(#backFall)"/>
{includeHero&&<Hero/>}</svg>;
export const BackTitleCover:React.FC<{frame:number;previous?:React.ReactNode}>=({frame,previous})=>{
 const fade=ease(frame,9,27)*(1-ease(frame,78,89));
 return <AbsoluteFill style={{backgroundColor:'#263b35',isolation:'isolate'}}><BackTitlePlate includeHero={false}/>
 <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{position:'absolute',left:0,top:0,zIndex:2}}><Interactive.G name="Cover - Helm kerja" data-qa-track="Cover - Helm kerja" style={{translate:'0px 0px',scale:1,rotate:'0deg'}}><Hero/></Interactive.G></svg>
  <Interactive.Div name="Cover - Judul akhir" data-qa-track="Cover - Judul akhir" style={{position:'absolute',zIndex:3,left:132,top:553,width:768,height:253,display:'flex',alignItems:'center',justifyContent:'center',textAlign:'center',fontFamily:'MG Manrope, Arial, sans-serif',fontWeight:780,fontSize:108,lineHeight:.97,letterSpacing:-3,color:'#F7EBD4',whiteSpace:'normal',translate:'0px 0px',scale:1,rotate:'0deg',opacity:fade}}>Aku Tak Malu Jadi Ojol</Interactive.Div>
 {frame<14&&<AbsoluteFill style={{zIndex:4,opacity:1-ease(frame,0,14)}}>{previous}</AbsoluteFill>}
 </AbsoluteFill>;
};