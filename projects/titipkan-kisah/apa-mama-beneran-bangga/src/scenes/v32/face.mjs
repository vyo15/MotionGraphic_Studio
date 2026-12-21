import {pyAdd,pyMod,pyRound,pyMax,pyMin,pyLen,pySum,pyIndex,pyAt,pySlice,pyIn,pyRange,pyZip,pyEnumerate,pyMap,pyReversed,pySet,pySorted,degrees,fmt,pyReplace,replaceTorso,ease} from "./math.mjs";

function interp(a,b,f){
return pyAdd(a,((((b)-(a)))*(f)));
}
function ramp(t,a,b){
return ease(((((t)-(a)))/(((b)-(a)))));
}
function blink(t,offset=0){
return pyMax(0.08,((1)-(((0.92)*(Math.exp((((-((((pyMod(((t)-(offset)),4.9))-(2.65)))**(2))))/(0.006))))))));
}
function face(kind,t,emotion=0,speak=0,look=0,performance={}){
let aunt,b,back,brow,e,female,front,hair,hero,kid,mom,sg,x;
(female=(pyIn(kind,["mom","aunt","hero"])));
(mom=((kind==="mom")));
(aunt=((kind==="aunt")));
(hero=((kind==="hero")));
(kid=((kind==="kid")));
(hair="url(#hair)");
(b=blink(t,(pyAt(({["mom"]:0.2,["aunt"]:1.2,["hero"]:2.1}),kind)??0)));
(e=emotion);
if(mom){
(back="<path d=\"M-59 46Q-78-1-61-47Q-42-78 0-78Q55-78 65-31Q75 8 60 58L38 83H-40Z\" fill=\"url(#hair)\"/>");
}else{
if(aunt){
(back="<path d=\"M-66 63Q-78 0-60-49Q-30-83 10-79Q57-78 68-33Q77 8 66 59Q70 89 89 118Q75 144 0 170Q-74 144-89 118Q-71 89-66 63Z\" fill=\"url(#hijab)\"/>");
}else{
if(hero){
(back="<path d=\"M-62 47Q-76-6-54-48Q-25-77 12-73Q65-71 64-20L65 64L39 83H-44Z\" fill=\"url(#hair)\"/>");
}else{
(back="");
}
}
}
(front=("<path d=\"M-20 55L-22 87Q0 103 23 87L20 54Z\" fill=\"url(#skin)\"/>"+fmt(back,"")+"\n <ellipse cx=\"-53\" cy=\"7\" rx=\"10\" ry=\"16\" fill=\"#c9987d\"/><ellipse cx=\"53\" cy=\"7\" rx=\"10\" ry=\"16\" fill=\"#bd8b73\"/>\n <path d=\"M-52-22Q-49-56 0-58Q50-58 53-22L51 20Q45 49 24 62Q0 76-24 62Q-47 47-52 20Z\" fill=\"url(#skin2)\"/>\n <path d=\"M43-23Q54 0 48 27Q36 60 7 67Q31 53 36 32Q44 12 43-23Z\" fill=\"#a87560\" opacity=\".18\"/>\n <path d=\"M-50 4Q-59-3-56 12Q-54 18-49 17M50 4Q59-3 56 12\" fill=\"none\" stroke=\"#ac7b65\" stroke-width=\"2\" stroke-linecap=\"round\" opacity=\".6\"/>"));
if(aunt){
// Syari drape follows head and shoulder, conceals ears and neck and covers chest.
const drape='M-63 28Q-73-19-54-48Q-30-74 0-74Q43-74 61-37Q72-12 64 25Q62 66 73 87Q87 112 89 120Q68 143 45 148Q24 162 0 173Q-31 159-54 148Q-80 139-89 120Q-77 98-67 76Q-60 54-63 28ZM-51-24Q-48-57 0-58Q48-58 52-21L49 20Q42 49 24 62Q0 76-24 62Q-48 49-51 20Z';
front+='<defs><clipPath id="syari-drape"><path d="'+drape+'" clip-rule="evenodd"/></clipPath><filter id="syari-soft-fold" x="-35%" y="-30%" width="170%" height="160%"><feGaussianBlur stdDeviation="3.2"/></filter></defs><path data-part="hijab-syari" d="'+drape+'" fill="url(#hijab)" fill-rule="evenodd"/><g clip-path="url(#syari-drape)" filter="url(#syari-soft-fold)"><path d="M-57 24Q-60 70-31 110Q-14 132 0 168M57 25Q58 76 30 119Q18 143 0 168" stroke="url(#hijab-fold)" stroke-width="10" stroke-linecap="round" fill="none" opacity=".42"/><path d="M-58 62Q-41 94-27 111Q-13 130-9 150M56 61Q44 93 28 109Q12 128 9 148" stroke="url(#hijab-light)" stroke-width="7" stroke-linecap="round" fill="none" opacity=".33"/></g>';
}else{
if(mom){
front=pyAdd(front,"<path d=\"M-53 10Q-72-21-53-47Q-34-76 6-73Q56-69 64-30Q68-3 52 16L45-26Q15-23-7-43Q-23-17-48-18Z\" fill=\"url(#hair)\"/><path d=\"M-41-46Q-25-62-7-62M11-62Q39-57 47-39\" fill=\"none\" stroke=\"#a59883\" stroke-width=\"3\" opacity=\".4\" stroke-linecap=\"round\"/>");
}else{
if(hero){
front=pyAdd(front,"<path d=\"M-52 14Q-67-7-58-37Q-44-68-5-71Q48-71 60-34L52 19L44-23Q13-27-8-45Q-19-19-48-19Z\" fill=\"url(#hair)\"/><path d=\"M-46-43Q-27-62-6-60\" fill=\"none\" stroke=\"#9b7c62\" opacity=\".3\" stroke-width=\"4\"/>");
}else{
front=pyAdd(front,"<path d=\"M-52 12Q-65-8-57-32Q-44-66-12-67Q14-73 38-59Q64-54 62-25L52 12L45-25Q26-15 5-40Q-15-20-48-22Z\" fill=\"url(#hair)\"/><path d=\"M-43-44Q-18-60 2-57\" stroke=\"#9e7d64\" fill=\"none\" stroke-width=\"4\" opacity=\".3\"/>");
}
}
}
const clamp01=n=>Math.max(0,Math.min(1,Number(n)||0));
const focus=clamp01(performance.focus),tension=clamp01(performance.tension),warmth=clamp01(performance.warmth);
const identity={mom:[24.8,11.1,6.8,2.35],aunt:[23.2,11.6,7.5,2.2],kid:[23.6,12.4,8.2,2.15],brother:[24.7,11.4,7.5,2.6],sibling:[24.7,11.4,7.5,2.6],uncle:[25,10.6,6.6,2.8],hero:[23.8,11.7,7.8,2.2]}[kind]??[24,11,7,2.5];
const [spacing,ew,eh,rawBrow]=identity,browWidth=rawBrow*.84,browY=-16+(mom?e*2:-e*2)+tension*1.6;
for(const side of [-1,1]){
 const cx=side*spacing,inner=side===-1?1:-1,innerDown=tension*4.1,outerLift=-warmth*1.1;
 const yL=browY+(inner===1?outerLift:innerDown),yR=browY+(inner===1?innerDown:outerLift),h=Math.max(3.4,eh+focus*.9-tension*1.1-warmth*.7),gaze=Math.max(-1,Math.min(1,look))*3.5;
 const blinkOffset={mom:.2,aunt:1.2,kid:.65,brother:2.3,sibling:2.3,uncle:1.8,hero:2.1}[kind]??0,aperture=Math.max(.10,blink(t,blinkOffset));
 front+='<path d="M'+(cx-12)+' '+yL.toFixed(2)+' Q'+cx+' '+(browY-2.3+tension*.7).toFixed(2)+' '+(cx+12)+' '+yR.toFixed(2)+'" stroke="#685144" stroke-width="'+browWidth+'" stroke-linecap="round" fill="none"/>';
 front+='<g transform="translate('+cx+' -2) scale(1 '+aperture.toFixed(3)+')"><path d="M'+(-ew)+' 1 Q0 '+(-h)+' '+ew+' 1 Q0 '+(h*.78)+' '+(-ew)+' 1Z" fill="#f4e7d7"/><ellipse cx="'+gaze.toFixed(2)+'" cy="1" rx="3.55" ry="4.2" fill="#493e35"/><circle cx="'+(gaze-1.05).toFixed(2)+'" cy="-1" r=".88" fill="#faf2e3"/><path d="M'+(-ew)+' 1 Q0 '+(-h)+' '+ew+' 1" fill="none" stroke="#635044" stroke-width="1.45" stroke-linecap="round"/></g>';
}
front=pyAdd(front,"<path d=\"M-1 1Q-5 14-2 18Q4 21 9 17Q0 18 0 10Z\" fill=\"#b58066\" opacity=\".33\"/>");
if(mom){
front=pyAdd(front,"<path d=\"M-42 14Q-32 19-22 18M42 14Q32 19 22 18\" fill=\"none\" stroke=\"#ac806a\" stroke-width=\"1.3\" opacity=\".38\"/>");
}
if(((speak>0.06))){
front=pyAdd(front,("<path d=\"M-13 38Q0 "+fmt(((35)-(((speak)*(3)))),(".1f"))+" 13 38Q0 "+fmt(pyAdd(40,((speak)*(11))),(".1f"))+"-13 38Z\" fill=\"#875d50\"/><path d=\"M-8 38H8\" stroke=\"#efccb5\" stroke-width=\"1\" opacity=\".6\"/>"));
}else{
front=pyAdd(front,("<path d=\"M-13 "+fmt(pyAdd(38,((e)*(2))),(".1f"))+"Q0 "+fmt(pyAdd(38,(mom?(((-e))*(5)):((e)*(7)))),(".1f"))+" 13 "+fmt(pyAdd(38,((e)*(2))),(".1f"))+"\" fill=\"none\" stroke=\"#8e6053\" stroke-width=\"2.3\" stroke-linecap=\"round\"/>"));
}
if(kind==='kid')front=front.replace('M-52-22Q-49-56 0-58Q50-58 53-22L51 20Q45 49 24 62Q0 76-24 62Q-47 47-52 20Z','M-52-22Q-49-56 0-58Q50-58 53-22L51 19Q47 44 25 59Q0 70-25 59Q-47 44-52 19Z');
if(kind==='brother'||kind==='sibling')front=front.replace('M-52-22Q-49-56 0-58Q50-58 53-22L51 20Q45 49 24 62Q0 76-24 62Q-47 47-52 20Z','M-52-22Q-49-56 0-58Q50-58 53-22L50 20Q45 51 24 63Q0 72-24 63Q-45 51-51 20Z');
const id='soft-face-'+kind.replace(/[^a-z0-9_-]/gi,'')+'-';
 const tail='" fill="url(#skin2)"/>';
 const epos=front.indexOf(tail), spos=front.lastIndexOf('<path d="',epos);
 if(epos<0||spos<0)throw Error('Face silhouette missing '+kind);
 const shape=front.slice(spos+9,epos), base=front.slice(spos,epos+tail.length);
 const fields='<defs><clipPath id="'+id+'clip"><path d="'+shape+'"/></clipPath>'+"<radialGradient id=\"IDskinlight\"><stop stop-color=\"#ffe3c3\" stop-opacity=\".28\"/><stop offset=\".50\" stop-color=\"#ffe3c3\" stop-opacity=\".10\"/><stop offset=\"1\" stop-color=\"#ffe3c3\" stop-opacity=\"0\"/></radialGradient><radialGradient id=\"IDskinshade\"><stop stop-color=\"#78564f\" stop-opacity=\".22\"/><stop offset=\".50\" stop-color=\"#78564f\" stop-opacity=\".09\"/><stop offset=\"1\" stop-color=\"#78564f\" stop-opacity=\"0\"/></radialGradient><radialGradient id=\"IDsoftsocket\"><stop stop-color=\"#825a50\" stop-opacity=\".13\"/><stop offset=\".52\" stop-color=\"#825a50\" stop-opacity=\".05\"/><stop offset=\"1\" stop-color=\"#825a50\" stop-opacity=\"0\"/></radialGradient><radialGradient id=\"IDcheek\"><stop stop-color=\"#b96d61\" stop-opacity=\".12\"/><stop offset=\".48\" stop-color=\"#b96d61\" stop-opacity=\".04\"/><stop offset=\"1\" stop-color=\"#b96d61\" stop-opacity=\"0\"/></radialGradient><linearGradient id=\"IDeyeWhite\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop stop-color=\"#d6baa5\"/><stop offset=\".58\" stop-color=\"#f1e3d4\"/><stop offset=\"1\" stop-color=\"#e8d6c4\"/></linearGradient><radialGradient id=\"IDiris\" cx=\".39\" cy=\".34\" r=\".72\"><stop stop-color=\"#80695a\"/><stop offset=\".58\" stop-color=\"#5a483e\"/><stop offset=\"1\" stop-color=\"#453832\"/></radialGradient><linearGradient id=\"IDsoftlid\"><stop stop-color=\"#665044\" stop-opacity=\".08\"/><stop offset=\".25\" stop-color=\"#665044\" stop-opacity=\".70\"/><stop offset=\".65\" stop-color=\"#665044\" stop-opacity=\".78\"/><stop offset=\"1\" stop-color=\"#665044\" stop-opacity=\".08\"/></linearGradient><radialGradient id=\"IDhairlight\"><stop stop-color=\"#dec0a3\" stop-opacity=\".20\"/><stop offset=\".50\" stop-color=\"#dec0a3\" stop-opacity=\".07\"/><stop offset=\"1\" stop-color=\"#dec0a3\" stop-opacity=\"0\"/></radialGradient>".replaceAll("ID",id)+'</defs>';
 const shadeGroup='<g clip-path="url(#'+id+'clip)"><ellipse cx="-23" cy="-13" rx="43" ry="57" fill="url(#'+id+'skinlight)"/><ellipse cx="47" cy="30" rx="42" ry="63" fill="url(#'+id+'skinshade)"/><ellipse cx="-29" cy="23" rx="24" ry="16" fill="url(#'+id+'cheek)"/><ellipse cx="29" cy="23" rx="24" ry="16" fill="url(#'+id+'cheek)" opacity=".72"/><ellipse cx="-24" cy="0" rx="19" ry="12" fill="url(#'+id+'softsocket)"/><ellipse cx="24" cy="0" rx="19" ry="12" fill="url(#'+id+'softsocket)"/></g>';
 front=front.replace(base,base+shadeGroup)
 .replace('<path d="M43-23Q54 0 48 27Q36 60 7 67Q31 53 36 32Q44 12 43-23Z" fill="#a87560" opacity=".18"/>','')
 .replace('<path d="M-1 1Q-5 14-2 18Q4 21 9 17Q0 18 0 10Z" fill="#b58066" opacity=".33"/>','<ellipse cx="3" cy="12" rx="9" ry="11" fill="url(#'+id+'skinshade)" opacity=".65"/>')
 .replaceAll('fill="#f4e7d7"','fill="url(#'+id+'eyeWhite)"')
 .replaceAll('fill="#493e35"','fill="url(#'+id+'iris)"')
 .replaceAll('fill="#faf2e3"','fill="#e8d0b8" opacity=".68"')
 .replaceAll('stroke="#635044" stroke-width="1.45"','stroke="#81685c" stroke-opacity=".61" stroke-width="1.1"')
 .replaceAll('stroke="#685144"','stroke="#80695c" stroke-opacity=".85"')
 .replaceAll('stroke="#a59883" stroke-width="3" opacity=".4"','stroke="#b0a08b" stroke-width="2.1" opacity=".21"')
 .replaceAll('stroke="#9b7c62" opacity=".3"','stroke="#af9983" opacity=".19"')
 .replaceAll('stroke="#9e7d64" stroke-width="4" opacity=".3"','stroke="#a88f78" stroke-width="2.8" opacity=".20"')
 .replaceAll('stroke="#d0d3b9" stroke-width="3" opacity=".4"','stroke="#d0d3b9" stroke-width="2.3" opacity=".23"')
 .replaceAll('stroke="#ac7b65" stroke-width="2" stroke-linecap="round" opacity=".6"','stroke="#ac7b65" stroke-width="1.4" stroke-linecap="round" opacity=".34"');
 if(aunt){front=front.replace(/<ellipse cx="(?:-53|53)" cy="7"[^>]*\/>/g,'').replace(/<path d="M-20 55L-22 87Q0 103 23 87L20 54Z"[^>]*\/>/g,'').replace(/<path d="M-50 4Q-59-3-56 12Q-54 18-49 17M50 4Q59-3 56 12"[^>]*\/>/g,'');}
 return fields+front;
}
export {interp,ramp,blink,face};
