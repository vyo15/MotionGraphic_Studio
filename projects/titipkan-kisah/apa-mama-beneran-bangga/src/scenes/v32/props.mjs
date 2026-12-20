import {pyAdd,pyMod,pyRound,pyMax,pyMin,pyLen,pySum,pyIndex,pyAt,pySlice,pyIn,pyRange,pyZip,pyEnumerate,pyMap,pyReversed,pySet,pySorted,degrees,fmt,pyReplace,replaceTorso,ease} from "./math.mjs";
import * as old from "./face.mjs"; export {old};

function e(x){
(x=pyMax(0,pyMin(1,x)));
return ((((x)*(x)))*(((3)-(((2)*(x))))));
}
function r(t,a,b){
return e(((((t)-(a)))/(((b)-(a)))));
}
function grad(id,a,b,c,xy="x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\""){
return ("<linearGradient id=\""+fmt(id,"")+"\" "+fmt(xy,"")+"><stop stop-color=\""+fmt(a,"")+"\"/><stop offset=\".52\" stop-color=\""+fmt(b,"")+"\"/><stop offset=\"1\" stop-color=\""+fmt(c,"")+"\"/></linearGradient>");
}
function shadow(x,y,rx,ry){
return ("<ellipse cx=\""+fmt(x,"")+"\" cy=\""+fmt(y,"")+"\" rx=\""+fmt(rx,"")+"\" ry=\""+fmt(ry,"")+"\" fill=\"url(#contact12)\"/>");
}
function book(x,y,c,ang){
return ("<g transform=\"translate("+fmt(x,"")+" "+fmt(y,"")+") rotate("+fmt(ang,"")+")\">"+fmt(shadow(77,120,91,15),"")+"<rect x=\"0\" y=\"5\" width=\"144\" height=\"120\" rx=\"4\" fill=\"#f0e6d1\"/><rect width=\"144\" height=\"118\" rx=\"5\" fill=\""+fmt(c,"")+"\"/><path d=\"M10 3V114M27 25H117M27 34H104\" stroke=\"#e5d7c2\" stroke-opacity=\".55\" stroke-width=\"1.5\"/></g>");
}
function desk(adult){
let b;
(b="<rect width=\"540\" height=\"960\" fill=\"url(#desk12)\"/><path d=\"M0 120Q275 106 540 121M0 362Q265 348 540 357M0 748Q280 734 540 744\" stroke=\"#815b39\" stroke-width=\"1.5\" opacity=\".24\" fill=\"none\"/><path d=\"M0 0H178L520 570H365Z\" fill=\"#ffedc5\" opacity=\".13\"/><rect width=\"540\" height=\"960\" fill=\"url(#windowlight12)\"/>");
if(adult){
b=pyAdd(b,pyAdd(pyAdd(book(335,69,"#7c5551",8),shadow(80,112,93,76)),"<g transform=\"translate(-9 8) rotate(-8 90 95)\"><rect width=\"185\" height=\"145\" rx=\"8\" fill=\"#424d56\"/><rect x=\"7\" y=\"7\" width=\"171\" height=\"125\" rx=\"5\" fill=\"#b4c1c5\"/><path d=\"M8 13H178V40H8Z\" fill=\"#78919e\" opacity=\".7\"/><path d=\"M22 60H155M22 73H135M22 86H145\" stroke=\"#edf0e6\" stroke-width=\"3\"/><rect x=\"70\" y=\"137\" width=\"45\" height=\"3\" rx=\"1\" fill=\"#8b989e\"/></g>"));
}else{
b=pyAdd(b,pyAdd(book(337,69,"#934f43",8),book((-19),28,"#657e87",(-9))));
}
b=pyAdd(b,pyAdd(pyAdd("<g transform=\"translate(445 316) rotate(12)\">",shadow(6,82,15,104)),"<path d=\"M0 0H10V166L5 183L0 166Z\" fill=\"#d2a348\"/><path d=\"M0 166H10L5 183Z\" fill=\"#f3dcb1\"/><path d=\"M3 178H7L5 183Z\" fill=\"#49443e\"/><path d=\"M1 4H3V163H1Z\" fill=\"#f5d58b\"/></g>"));
return b;
}
function document(adult){
let b,j,sub,y;
(b="<rect x=\"132\" y=\"287\" width=\"280\" height=\"390\" rx=\"4\" fill=\"url(#cover12)\"/><rect x=\"142\" y=\"297\" width=\"257\" height=\"370\" rx=\"2\" fill=\"#d9cdb9\"/><rect x=\"142\" y=\"293\" width=\"257\" height=\"369\" rx=\"2\" fill=\"url(#paper12)\"/>");
if(adult){
b=pyAdd(b,"<rect x=\"161\" y=\"318\" width=\"219\" height=\"50\" rx=\"2\" fill=\"#365b73\"/><text x=\"270\" y=\"338\" font-size=\"15\" font-weight=\"bold\" fill=\"#fff6e6\" text-anchor=\"middle\">PENERIMAAN</text><text x=\"270\" y=\"357\" font-size=\"15\" font-weight=\"bold\" fill=\"#fff6e6\" text-anchor=\"middle\">MAHASISWA</text><text x=\"270\" y=\"402\" font-size=\"14\" fill=\"#66574b\" text-anchor=\"middle\">Perguruan tinggi swasta</text><path d=\"M166 421H376M166 439H364M166 457H370\" stroke=\"#b3ae9c\" stroke-width=\"2\"/><rect x=\"176\" y=\"483\" width=\"188\" height=\"54\" rx=\"5\" fill=\"#d8e3d1\"/><text x=\"270\" y=\"516\" font-size=\"19\" font-weight=\"bold\" fill=\"#416455\" text-anchor=\"middle\">DITERIMA</text><path d=\"M166 568H371M166 585H360M166 602H374\" stroke=\"#b3ae9c\" stroke-width=\"2\"/>");
}else{
b=pyAdd(b,"<text x=\"270\" y=\"330\" font-size=\"22\" font-weight=\"bold\" fill=\"#43596b\" text-anchor=\"middle\">RAPOR SEKOLAH</text><path d=\"M163 345H378\" stroke=\"#9ea9a5\" stroke-width=\"1.5\"/><rect x=\"164\" y=\"367\" width=\"214\" height=\"24\" fill=\"#dce3db\"/><text x=\"175\" y=\"383\" font-size=\"11\" font-weight=\"bold\" fill=\"#5c6f66\">MATA PELAJARAN</text><text x=\"349\" y=\"383\" font-size=\"11\" font-weight=\"bold\" fill=\"#5c6f66\" text-anchor=\"middle\">NILAI</text>");
for([j,sub] of pyEnumerate(["Bahasa Indonesia","Matematika","Ilmu Pengetahuan","Bahasa Inggris","Seni Budaya"])){
(y=pyAdd(411,((j)*(30))));
b=pyAdd(b,("<text x=\"173\" y=\""+fmt(y,"")+"\" font-size=\"12\" fill=\"#686b63\">"+fmt(sub,"")+"</text><path d=\"M164 "+fmt(pyAdd(y,9),"")+"H378\" stroke=\"#bdc0b2\" stroke-width=\"1\"/><path d=\"M340 "+fmt(((y)-(5)),"")+"H357\" stroke=\"#9e9e8d\" stroke-width=\"3\" stroke-linecap=\"round\"/>"));
}
b=pyAdd(b,"<path d=\"M320 391V541\" stroke=\"#b9bdb0\"/><path d=\"M168 579H262M168 595H251\" stroke=\"#b6b6a6\" stroke-width=\"2\"/>");
}
return b;
}
function grip(x,y,adult,visible=1){
let bx,by,c;
(c=(adult?"adult12":"school12"));
(bx=(-28));
(by=1010);
return ("<g opacity=\""+fmt(visible,"")+"\"><path d=\"M"+fmt(bx,"")+" "+fmt(by,"")+" Q"+fmt(((((x)-(15)))*(0.6)),(".1f"))+" "+fmt(pyAdd(y,235),(".1f"))+" "+fmt(((x)-(29)),"")+" "+fmt(pyAdd(y,53),"")+" L"+fmt(pyAdd(x,15),"")+" "+fmt(pyAdd(y,64),"")+" Q"+fmt(pyAdd(((x)*(0.75)),60),(".1f"))+" "+fmt(pyAdd(y,226),(".1f"))+" 98 1010Z\" fill=\"url(#"+fmt(c,"")+")\"/><path d=\"M"+fmt(((x)-(29)),"")+" "+fmt(pyAdd(y,53),"")+"Q"+fmt(((x)-(37)),"")+" "+fmt(pyAdd(y,36),"")+" "+fmt(((x)-(24)),"")+" "+fmt(pyAdd(y,17),"")+"L"+fmt(((x)-(5)),"")+" "+fmt(((y)-(4)),"")+"Q"+fmt(pyAdd(x,1),"")+" "+fmt(((y)-(9)),"")+" "+fmt(pyAdd(x,7),"")+" "+fmt(((y)-(4)),"")+"Q"+fmt(pyAdd(x,10),"")+" "+fmt(pyAdd(y,1),"")+" "+fmt(pyAdd(x,3),"")+" "+fmt(pyAdd(y,10),"")+"L"+fmt(((x)-(2)),"")+" "+fmt(pyAdd(y,17),"")+"L"+fmt(pyAdd(x,20),"")+" "+fmt(pyAdd(y,7),"")+"Q"+fmt(pyAdd(x,29),"")+" "+fmt(pyAdd(y,5),"")+" "+fmt(pyAdd(x,30),"")+" "+fmt(pyAdd(y,11),"")+"Q"+fmt(pyAdd(x,30),"")+" "+fmt(pyAdd(y,17),"")+" "+fmt(pyAdd(x,22),"")+" "+fmt(pyAdd(y,22),"")+"L"+fmt(pyAdd(x,11),"")+" "+fmt(pyAdd(y,28),"")+"Q"+fmt(pyAdd(x,26),"")+" "+fmt(pyAdd(y,23),"")+" "+fmt(pyAdd(x,28),"")+" "+fmt(pyAdd(y,29),"")+"Q"+fmt(pyAdd(x,29),"")+" "+fmt(pyAdd(y,35),"")+" "+fmt(pyAdd(x,20),"")+" "+fmt(pyAdd(y,40),"")+"L"+fmt(pyAdd(x,14),"")+" "+fmt(pyAdd(y,43),"")+"Q"+fmt(pyAdd(x,22),"")+" "+fmt(pyAdd(y,41),"")+" "+fmt(pyAdd(x,23),"")+" "+fmt(pyAdd(y,47),"")+"Q"+fmt(pyAdd(x,22),"")+" "+fmt(pyAdd(y,57),"")+" "+fmt(pyAdd(x,15),"")+" "+fmt(pyAdd(y,64),"")+"Q"+fmt(((x)-(8)),"")+" "+fmt(pyAdd(y,72),"")+" "+fmt(((x)-(29)),"")+" "+fmt(pyAdd(y,53),"")+"Z\" fill=\"url(#skin12)\"/><path d=\"M"+fmt(((x)-(29)),"")+" "+fmt(pyAdd(y,53),"")+"Q"+fmt(((x)-(8)),"")+" "+fmt(pyAdd(y,72),"")+" "+fmt(pyAdd(x,15),"")+" "+fmt(pyAdd(y,64),"")+"\" stroke=\"#806f63\" stroke-opacity=\".35\" stroke-width=\"1.5\" fill=\"none\"/></g>");
}
export {e,r,grad,shadow,book,desk,document,grip};
