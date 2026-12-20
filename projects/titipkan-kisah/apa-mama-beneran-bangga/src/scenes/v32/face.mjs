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
function face(kind,t,emotion=0,speak=0,look=0){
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
(back="<path d=\"M-65 65Q-78 0-60-49Q-30-83 10-79Q57-78 68-33L78 76L0 96Z\" fill=\"url(#hijab)\"/>");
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
front=pyAdd(front,"<path d=\"M-60 27Q-70-20-51-48Q-27-71 0-70Q43-71 59-36L56 37Q48 56 34 63L60 79Q25 92 0 89L-47 83Q-62 70-60 27ZM-51-24Q-48-57 0-58Q48-58 52-21L49 20Q42 49 24 62Q0 76-24 62Q-48 49-51 20Z\" fill=\"url(#hijab)\" fill-rule=\"evenodd\"/><path d=\"M-58 30Q-52 68-34 76M58 42Q38 72 13 81\" fill=\"none\" stroke=\"#d0d3b9\" stroke-width=\"3\" opacity=\".4\"/>");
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
for([x,sg] of [[(-24),(-1)],[24,1]]){
(brow=pyAdd((-16),(mom?((e)*(2)):(((-e))*(3)))));
front=pyAdd(front,("<path d=\"M"+fmt(((x)-(12)),"")+" "+fmt(pyAdd(brow,((((sg)*(e)))*(2))),(".2f"))+"Q"+fmt(x,"")+" "+fmt(((brow)-(3)),(".2f"))+" "+fmt(pyAdd(x,12),"")+" "+fmt(((brow)-(((((sg)*(e)))*(2)))),(".2f"))+"\" fill=\"none\" stroke=\"#685144\" stroke-width=\"2.8\" stroke-linecap=\"round\"/>"));
front=pyAdd(front,("<g transform=\"translate("+fmt(x,"")+" -2) scale(1 "+fmt(b,(".3f"))+")\"><path d=\"M-11 1Q0-7 11 1Q0 7-11 1Z\" fill=\"#f4e7d7\"/><ellipse cx=\""+fmt(((look)*(3)),(".2f"))+"\" cy=\"1\" rx=\"3.6\" ry=\"4.5\" fill=\"#493e35\"/><circle cx=\""+fmt(((((look)*(3)))-(1)),(".2f"))+"\" cy=\"-1\" r=\"1.05\" fill=\"#faf2e3\"/><path d=\"M-11 1Q0-7 11 1\" fill=\"none\" stroke=\"#635044\" stroke-width=\"1.7\" stroke-linecap=\"round\"/></g>"));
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
return front;
}
export {interp,ramp,blink,face};
