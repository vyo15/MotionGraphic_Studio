import {windowLight} from './depth.mjs';
import {familyPhoto} from './familyPhoto.mjs';
import {pyAdd,pyMod,pyRound,pyMax,pyMin,pyLen,pySum,pyIndex,pyAt,pySlice,pyIn,pyRange,pyZip,pyEnumerate,pyMap,pyReversed,pySet,pySorted,degrees,fmt,pyReplace,replaceTorso,ease} from "./math.mjs";
import * as b from "./props.mjs";import * as w from "./worldA.mjs";const r=b.r;

function opening(t){
let a,x,y;
a=r(t,.56,2.28)*(1-r(t,3.85,4.94));
(x=((415)-(((118)*(a)))));
(y=((770)-(((180)*(a)))));
return pyAdd(pyAdd(pyAdd(pyAdd(b.desk(true)+windowLight([200,335],.14),"<g transform=\"translate(478 50)\"><ellipse cx=\"6\" cy=\"12\" rx=\"55\" ry=\"21\" fill=\"#694e38\" opacity=\".19\"/><ellipse rx=\"43\" ry=\"28\" fill=\"#6c7479\"/><ellipse cy=\"-3\" rx=\"41\" ry=\"25\" fill=\"#87949b\"/><path d=\"M-7-5L-34-37L-23-43L7-10Z\" fill=\"#566571\"/><path d=\"M-62-54Q-45-71-25-49L-12-29Q-39-18-67-31Z\" fill=\"#c4a178\"/></g><g transform=\"translate(137 339) rotate(-7)\"><rect x=\"3\" y=\"4\" width=\"72\" height=\"84\" rx=\"4\" fill=\"#775538\" opacity=\".24\"/><rect width=\"72\" height=\"84\" rx=\"3\" fill=\"#9c7856\"/><rect x=\"5\" y=\"5\" width=\"62\" height=\"74\" fill=\"#e8dcc7\"/>"+familyPhoto([7,20],[65,20],[7,61])+"</g>"),b.shadow(241,518,61,105)),"<g transform=\"translate(234 510) rotate(-9) scale(.56)\"><rect x=\"-105\" y=\"-184\" width=\"214\" height=\"382\" rx=\"23\" fill=\"#382e2a\" opacity=\".65\"/><rect x=\"-108\" y=\"-190\" width=\"216\" height=\"380\" rx=\"23\" fill=\"#364047\"/><rect x=\"-101\" y=\"-183\" width=\"202\" height=\"366\" rx=\"18\" fill=\"#f5f0e7\"/><rect x=\"-27\" y=\"-177\" width=\"54\" height=\"11\" rx=\"5\" fill=\"#34424a\"/><path d=\"M-80-143l-8 7 8 7m-8-7h18\" stroke=\"#53616c\" stroke-width=\"2\" fill=\"none\"/><circle cy=\"-78\" r=\"38\" fill=\"#d4c9bd\"/><circle cy=\"-86\" r=\"13\" fill=\"#86786d\"/><path d=\"M-25-58Q-22-78 0-74Q22-78 25-58Q0-42-25-58Z\" fill=\"#86786d\"/><text y=\"-15\" font-size=\"27\" font-weight=\"bold\" text-anchor=\"middle\" fill=\"#3e454c\">Mama</text><text y=\"6\" font-size=\"12\" text-anchor=\"middle\" fill=\"#7b807f\">Kontak</text><circle cy=\"57\" r=\"25\" fill=\"#537a9b\"/><path d=\"M-10 45Q-17 49-7 64Q5 75 13 65L7 57 1 62Q-4 59-5 54L0 49-5 43Z\" fill=\"#fff5e6\"/><text y=\"96\" font-size=\"12\" text-anchor=\"middle\" fill=\"#47586b\">Telepon</text><path d=\"M-76 124H76\" stroke=\"#d3c9bd\"/><rect x=\"-32\" y=\"170\" width=\"64\" height=\"4\" rx=\"2\" fill=\"#8d9394\"/></g>"),("<path d=\"M540 1005H"+fmt(pyMax(280,((x)-(20))),"")+"Q"+fmt(((x)-(8)),"")+" "+fmt(pyAdd(y,100),"")+" "+fmt(pyAdd(x,10),"")+" "+fmt(pyAdd(y,43),"")+"L"+fmt(pyAdd(x,58),"")+" "+fmt(pyAdd(y,30),"")+"Q510 854 540 865Z\" fill=\"url(#adult12)\"/><path d=\"M"+fmt(pyAdd(x,10),"")+" "+fmt(pyAdd(y,43),"")+"Q"+fmt(((x)-(7)),"")+" "+fmt(pyAdd(y,25),"")+" "+fmt(((x)-(24)),"")+" "+fmt(pyAdd(y,5),"")+"Q"+fmt(((x)-(39)),"")+" "+fmt(((y)-(8)),"")+" "+fmt(((x)-(48)),"")+" "+fmt(((y)-(25)),"")+"Q"+fmt(((x)-(54)),"")+" "+fmt(((y)-(37)),"")+" "+fmt(((x)-(45)),"")+" "+fmt(((y)-(40)),"")+"Q"+fmt(((x)-(35)),"")+" "+fmt(((y)-(43)),"")+" "+fmt(((x)-(28)),"")+" "+fmt(((y)-(30)),"")+"L"+fmt(((x)-(10)),"")+" "+fmt(((y)-(10)),"")+"Q"+fmt(((x)-(11)),"")+" "+fmt(((y)-(34)),"")+" "+fmt(pyAdd(x,1),"")+" "+fmt(((y)-(31)),"")+"Q"+fmt(pyAdd(x,10),"")+" "+fmt(((y)-(30)),"")+" "+fmt(pyAdd(x,15),"")+" "+fmt(((y)-(18)),"")+"Q"+fmt(pyAdd(x,26),"")+" "+fmt(((y)-(25)),"")+" "+fmt(pyAdd(x,32),"")+" "+fmt(((y)-(11)),"")+"Q"+fmt(pyAdd(x,45),"")+" "+fmt(((y)-(17)),"")+" "+fmt(pyAdd(x,49),"")+" "+fmt(((y)-(3)),"")+"Q"+fmt(pyAdd(x,61),"")+" "+fmt(pyAdd(y,12),"")+" "+fmt(pyAdd(x,58),"")+" "+fmt(pyAdd(y,30),"")+"Q"+fmt(pyAdd(x,37),"")+" "+fmt(pyAdd(y,37),"")+" "+fmt(pyAdd(x,10),"")+" "+fmt(pyAdd(y,43),"")+"Z\" fill=\"url(#skin12)\"/>"));
}
function raw_scene(t,era=null){
let i;
(i=pyMax(0,pyMin(1349,pyRound(((t)*(30))))));
if(((t<5))){
return pyAdd(pyAdd("<g transform=\"translate(270 420) scale(1.98) translate(-250 -510)\">",opening(t)),"</g>");
}
if(((t<11))){
return w.room(14.9,"memory",((t)-(5)),pyAdd(10000,i));
}
if(((t<26))){
return w.room(((t)-(11)),"study",undefined,undefined,era);
}
return w.room(14.95,"family",((t)-(26)),pyAdd(10000,i));
}
export {opening,raw_scene};
