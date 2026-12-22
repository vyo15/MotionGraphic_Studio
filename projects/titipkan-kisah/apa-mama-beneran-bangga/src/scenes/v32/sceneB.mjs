import {softArm,groundedArm} from './softArm.mjs';
import {skinPalette,handSkinDefs,hijabFields,assignHijab,splitHijabFront} from './character-material.mjs';
import {softenRoom,emotionalWindow,emotionalReceiver,warmSteam,tableMaterial,foldedNapkin,fabricVolume,tissueHolder} from './depth.mjs';
import {familyPhoto} from './familyPhoto.mjs';
import {pyAdd,pyMod,pyRound,pyMax,pyMin,pyLen,pySum,pyIndex,pyAt,pySlice,pyIn,pyRange,pyZip,pyEnumerate,pyMap,pyReversed,pySet,pySorted,degrees,fmt,pyReplace,replaceTorso,ease} from "./math.mjs";
import * as b from "./props.mjs"; import {mama} from "./mama.mjs"; const r=b.r;const v={b};
const PAL={"world": {"direction": {"x": 0.8619342151577696, "y": -0.5070201265633939}, "key": "#f8e4ca", "shade": "#604638", "bounce": "#c7a785", "strength": 0.9, "fill": 0.24, "spread": 0.5}, "wood": {"base": "#bd8959", "highlight": "#ca9d71", "form": "#a97b53", "occlusion": "#956c4b", "contactOpacity": 0.20872800000000002}, "cabinet": {"base": "#aa7850", "highlight": "#bb8f6a", "form": "#9a6f4d", "occlusion": "#8a6246", "contactOpacity": 0.20872800000000002}, "fabric": {"base": "#d6bda0", "highlight": "#dcc4a8", "form": "#b79c84", "occlusion": "#a38a73", "contactOpacity": 0.20872800000000002}, "ceramic": {"base": "#eadac4", "highlight": "#efdec6", "form": "#c1ae9a", "occlusion": "#ae9a88", "contactOpacity": 0.20872800000000002}, "shadow": {"dx": 0.025858026454733087, "dy": -0.015210603796901818, "blur": 0.006437499999999999, "contactOpacity": 0.084375, "castOpacity": 0.092637, "color": "#604638"}};
// Acting: social praise warms briefly; after the narrator asks, the smile settles into ambiguity.
const AS=new Proxy({}, {get:(_,id)=>{const i=Number(id),t=i/30,side=r(t,9.98,11.09)*(1-r(t,13.37,14.54)),warm=r(t,5.82,7.58),warmth=warm*(.72+.25*r(t,10.05,11.8)*(1-r(t,14.15,16.1))-.30*r(t,16.3,18.6)-.16*r(t,20.1,23.6)),eyeSide=r(t,9.48,10.45)*(1-r(t,12.95,14.0)),nod=2.5*r(t,12.2,12.52)*(1-r(t,12.52,13.1)),blink=Math.min(1,pulses(t,[[3.8,.12,1],[7.5,.11,1],[11.8,.11,1],[16.4,.12,1],[21.6,.11,1],[25.92,.15,1]])),speak=pulses(t,[[5.7,.20,.32],[6.1,.23,.40],[6.65,.18,.28],[7.02,.20,.35],[11,.22,.50],[11.48,.20,.32],[12,.23,.46],[12.55,.22,.35],[13.02,.23,.46],[13.55,.20,.30],[14.1,.20,.25]]);return mama({id:`m23${i}`,person:'mama',hair:'bun',mood:warm>.5?'smile':'neutral',skin:skinPalette('mom')[1],hairColor:'#4b3d35',shirt:'#a88c70',tilt:-3+7*side,turn:2+20*side-4*r(t,13.32,14.4)+5*r(t,18.1,19.2)*(1-r(t,22.5,24.3)),gaze:.06+.83*eyeSide-.13*r(t,16.3,17.3)*(1-r(t,18.8,19.9))-.36*r(t,19.7,23.2),depth:1,blink,nod,breath:.10+.04*Math.sin(t*1.85),sway:0,performance:{engage:.28+.48*eyeSide,stern:.04+.14*r(t,16.7,19.1),warmth}},speak,-.94*warmth)}});

function pulses(t,keys){
return pySum((()=>{const __out=[];for(const [c,w,a] of keys){__out.push(((pyMax(0,((1)-(((Math.abs(((t)-(c))))/(w))))))*(a)));}return __out;})());
}
function world(t,i){
let A,B,C,CX,CY,E,E1,E2,S1,S2,U,V,W1,W2,X,Y,a,a1,a2,actors,ang,asset,ax,axx,axy,ay,b,base,bxx,bxy,c,ca,cab,cen,center,clip,co,coords,crease,cuff,cupx,cupz,dx,dz,edge,ex,ey,ez,fabric,face,fill,focal,fold,g,gid,grip,h1,h2,hands,handx,handy,hx,hy,j,k,kind,kk,layers,look,nail,near,nod,ox,oy,pair,palm,perimeter,pitch,pts,put,px,py,pz,reach,respond,rx,ry,s,sa,screen,si,side,skin,sleeve,slide,stops,th,thumb,touch,u,uu,vv,vvv,withdraw,wood,x,x0,x1,yaw,yaw_phone,z,z0;
// Three motivated cuts, zero sweeping pitch/yaw or optical zoom. Same world/table/phone anchor.
const isReceipt=t<4.9, isBridge=t>=4.9&&t<10.2, isPraise=t>=10.2&&t<14.4;
if(isReceipt){
 // The physical phone sits at [-.10,.768,.43]. A stable close insert from the
 // narrator side of the table makes the onscreen evidence readable, not a floating overlay.
 [ex,ey,ez]=[-.10,1.14,.15];pitch=Math.atan2(ey-.768,.43-ez);yaw=0;focal=1700;CX=270;CY=404;
}else if(isBridge){
 // Same narrator side, seated eye just farther back; the still-lit phone and Mama
 // coexist on the original table so the insert has a clear spatial callback.
 [ex,ey,ez]=[0,1.24,-.11];pitch=.205;yaw=-.10;focal=600;CX=270;CY=325;
}else if(isPraise){
 [ex,ey,ez]=[0,1.22,0];pitch=.008;yaw=.15;focal=565;CX=250;CY=342;
}else{
 // Hold the same world anchor. Recompose gently during the post-VO silence,
 // preserving the original face and cup composition with no tilt or slide.
 const q=Math.max(0,Math.min(1,(i-712)/50));
 const push=q*q*q*(q*(q*6-15)+10);
 [ex,ey,ez]=[0,1.22,0];pitch=.012;yaw=-.057;focal=790*(1+.025*push);CX=270;CY=342;
}
(near=0.065);
function cam(x,y,z){
let X,Y,Z,u,w;
(X=((x)-(ex)));
(Y=((y)-(ey)));
(Z=((z)-(ez)));
(u=((((Math.cos(yaw))*(X)))-(((Math.sin(yaw))*(Z)))));
(w=pyAdd(((Math.sin(yaw))*(X)),((Math.cos(yaw))*(Z))));
return [u,pyAdd(((Math.cos(pitch))*(Y)),((Math.sin(pitch))*(w))),((((Math.cos(pitch))*(w)))-(((Math.sin(pitch))*(Y))))];
}
function scr(a){
return [pyAdd(CX,((((focal)*(pyAt(a,0))))/(pyMax(near,pyAt(a,2))))),((CY)-(((((focal)*(pyAt(a,1))))/(pyMax(near,pyAt(a,2))))))];
}
function p(x,y,z){
return scr(cam(x,y,z));
}
function sc(x,y,z,unit=1){
return ((((focal)/(pyMax(near,pyAt(cam(x,y,z),2)))))/(unit));
}
function poly(pts,fill,stroke="none",sw=1){
let a,b,cl,q,u;
(a=(()=>{const __out=[];for(const q of pts){__out.push(cam(...q));}return __out;})());
(cl=[]);
for([q,b] of pyZip(a,pyAdd(pySlice(a,1,null,null),pySlice(a,null,1,null)))){
if(((pyAt(q,2)>=near))){
cl.push(q);
}
if(((((pyAt(q,2)>=near))!==((pyAt(b,2)>=near))))){
(u=((((near)-(pyAt(q,2))))/(((pyAt(b,2))-(pyAt(q,2))))));
cl.push(Array.from((()=>{const __out=[];for(const k of pyRange(3)){__out.push(pyAdd(pyAt(q,k),((u)*(((pyAt(b,k))-(pyAt(q,k)))))));}return __out;})()));
}
}
if(((pyLen(cl)<3))){
return "";
}
return pyAdd(pyAdd("<polygon points=\"",((()=>{const __out=[];for(const [x,y] of pyMap(scr,cl)){__out.push((fmt(x,(".2f"))+","+fmt(y,(".2f"))));}return __out;})()).join(" ")),("\" fill=\""+fmt(fill,"")+"\" stroke=\""+fmt(stroke,"")+"\" stroke-width=\""+fmt(sw,"")+"\"/>"));
}
function wallrect(x0,x1,y0,y1,z,c){
return poly([[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z]],c);
}
function box(x0,x1,y0,y1,z0,z1,front,side,top){
let out;
(out="");
if(((ex<x0))){
out=pyAdd(out,poly([[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]],side));
}else{
if(((ex>x1))){
out=pyAdd(out,poly([[x1,y0,z0],[x1,y0,z1],[x1,y1,z1],[x1,y1,z0]],side));
}
}
if(((ey>y1))){
out=pyAdd(out,poly([[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]],top));
}
if(((ez<z0))){
out=pyAdd(out,wallrect(x0,x1,y0,y1,z0,front));
}
return out;
}
function ring(x,y,z,rx,rz){
return (()=>{const __out=[];for(const j of pyRange(48)){__out.push([pyAdd(x,((rx)*(Math.cos(((((j)*((2*Math.PI))))/(48)))))),y,pyAdd(z,((rz)*(Math.sin(((((j)*((2*Math.PI))))/(48))))))]);}return __out;})();
}
function ground(x,y,z,rx,rz,alpha=0.38){
let a,b,c;
(c=p(x,pyAdd(y,0.001),z));
(a=p(pyAdd(x,rx),pyAdd(y,0.001),z));
(b=p(x,pyAdd(y,0.001),pyAdd(z,rz)));
return ("<g transform=\"matrix("+fmt(((pyAt(a,0))-(pyAt(c,0))),(".4f"))+" "+fmt(((pyAt(a,1))-(pyAt(c,1))),(".4f"))+" "+fmt(((pyAt(b,0))-(pyAt(c,0))),(".4f"))+" "+fmt(((pyAt(b,1))-(pyAt(c,1))),(".4f"))+" "+fmt(pyAt(c,0),(".2f"))+" "+fmt(pyAt(c,1),(".2f"))+")\" opacity=\""+fmt(((alpha)/(0.48)),(".3f"))+"\"><circle r=\"1\" fill=\"url(#ao23)\"/></g>");
}
function cup(x,z,handle=1){
let A,B,C,Dd,E,Ff,a,angles,b,cy,foot,g,ht,k,out,pathd,pts,q,q2,rad,th,u,uid,w,y;
(y=0.76);
(k=sc(x,y,z));
(cy=pyAdd(y,0.01));
(ht=0.074);
(rad=0.043);
(foot=0.031);
function contour(pts){
return ((()=>{const __out=[];for(const [a,b] of (()=>{const __out=[];for(const q of pts){__out.push(p(...q));}return __out;})()){__out.push((fmt(a,(".2f"))+" "+fmt(b,(".2f"))));}return __out;})()).join(" ");
}
function path(pts,fill){
return (false?pyAdd(pyAdd(pyAdd(pyAdd("<path d=\"M",pyReplace(contour(pts)," "," ",1)),"Z\" fill=\""),fill),"\"/>"):poly(pts,fill));
}
(th=Math.atan2(((ez)-(z)),((ex)-(x))));
(angles=(()=>{const __out=[];for(const j of pyRange(33)){__out.push(pyAdd(((th)-(((Math.PI)/(2)))),((((j)*(Math.PI)))/(32))));}return __out;})());
function arc(yy,rr){
return (()=>{const __out=[];for(const a of angles){__out.push([pyAdd(x,((rr)*(Math.cos(a)))),yy,pyAdd(z,((rr)*(Math.sin(a))))]);}return __out;})();
}
(uid=(((handle===1))?"cupL":"cupR"));
([a,b]=p(x,pyAdd(cy,ht),z));
([u,w]=p(x,cy,z));
(q=p(((x)-(rad)),pyAdd(cy,((ht)*(0.5))),z));
(q2=p(pyAdd(x,rad),pyAdd(cy,((ht)*(0.5))),z));
(g=("<defs><linearGradient id=\""+fmt(uid,"")+"\" gradientUnits=\"userSpaceOnUse\" x1=\""+fmt(pyAt(q,0),(".2f"))+"\" y1=\""+fmt(pyAt(q,1),(".2f"))+"\" x2=\""+fmt(pyAt(q2,0),(".2f"))+"\" y2=\""+fmt(pyAt(q2,1),(".2f"))+"\"><stop stop-color=\"#e6d4bb\"/><stop offset=\".27\" stop-color=\"#fff3df\"/><stop offset=\".58\" stop-color=\"#efdfca\"/><stop offset=\"1\" stop-color=\"#bba48a\"/></linearGradient></defs>"));
(out=pyAdd(pyAdd(g,ground(pyAdd(x,0.024),y,((z)-(0.014)),0.109,0.081,0.135)),ground(x,y,z,0.082,0.082,0.26)));
out=pyAdd(out,pyAdd(pyAdd(pyAdd(poly(pyAdd(arc(pyAdd(y,0.002),0.077),pySlice(arc(pyAdd(y,0.008),0.078),null,null,(-1))),"#ad9579"),poly(ring(x,pyAdd(y,0.008),z,0.078,0.078),"#e1d0b8")),poly(ring(x,pyAdd(y,0.01),z,0.071,0.071),"#f4e9d6")),poly(ring(x,pyAdd(y,0.011),z,0.052,0.052),"#e1d2bf")));
out=pyAdd(out,ground(x,pyAdd(y,0.011),z,0.039,0.039,0.42));
(pts=(()=>{const __out=[];for(const [rr,hh] of [[((rad)*(0.84)),0.055],[0.064,0.071],[0.083,0.056],[0.08,0.032],[0.055,0.02],[((foot)*(0.96)),0.024]]){__out.push(p(pyAdd(x,((handle)*(rr))),pyAdd(cy,hh),z));}return __out;})());
([A,B,C,Dd,E,Ff]=pts);
(pathd=("M"+fmt(pyAt(A,0),(".2f"))+" "+fmt(pyAt(A,1),(".2f"))+" C"+fmt(pyAt(B,0),(".2f"))+" "+fmt(pyAt(B,1),(".2f"))+" "+fmt(pyAt(C,0),(".2f"))+" "+fmt(pyAt(C,1),(".2f"))+" "+fmt(pyAt(Dd,0),(".2f"))+" "+fmt(pyAt(Dd,1),(".2f"))+" Q"+fmt(pyAt(E,0),(".2f"))+" "+fmt(pyAt(E,1),(".2f"))+" "+fmt(pyAt(Ff,0),(".2f"))+" "+fmt(pyAt(Ff,1),(".2f"))));
out=pyAdd(out,("<path d=\""+fmt(pathd,"")+"\" fill=\"none\" stroke=\"#b9a187\" stroke-width=\""+fmt(pyMax(2,((k)*(0.012))),(".2f"))+"\" stroke-linecap=\"round\"/><path d=\""+fmt(pathd,"")+"\" fill=\"none\" stroke=\"#f1e2cc\" stroke-width=\""+fmt(pyMax(1,((k)*(0.007))),(".2f"))+"\" stroke-linecap=\"round\"/>"));
out=pyAdd(out,poly(pyAdd(arc(pyAdd(cy,ht),rad),pySlice(arc(pyAdd(cy,0.002),foot),null,null,(-1))),("url(#"+fmt(uid,"")+")")));
out=pyAdd(out,pyAdd(poly(ring(x,pyAdd(cy,ht),z,rad,rad),"#fff4e1"),poly(ring(x,pyAdd(pyAdd(cy,ht),0.0004),z,((rad)*(0.85)),((rad)*(0.85))),"#aa8b6e")));
out=pyAdd(out,poly(ring(x,pyAdd(pyAdd(cy,ht),0.0008),z,((rad)*(0.79)),((rad)*(0.79))),"#875333"));
const rim=ring(x,cy+ht+.001,z,rad*.95,rad*.95).slice(26,38).map(pt=>p(...pt).join(',')).join(' ');
out+='<polyline points="'+rim+'" fill="none" stroke="#fff9e9" opacity=".69" stroke-linecap="round" stroke-width="'+Math.max(.8,k*.0025)+'"/>';
return out;
}
(s="<rect width=\"540\" height=\"960\" fill=\"#e4d3bc\"/>");
s+='<defs>'+handSkinDefs('hand-present-mama','mom')+handSkinDefs('hand-present-aunt','aunt')+hijabFields('syari-present-','lilac')+'</defs>';
function field(id,a,b,stops){
let A,B;
(A=p(...a));
(B=p(...b));
return pyAdd(pyAdd(("<linearGradient id=\""+fmt(id,"")+"\" gradientUnits=\"userSpaceOnUse\" x1=\""+fmt(pyAt(A,0),(".2f"))+"\" y1=\""+fmt(pyAt(A,1),(".2f"))+"\" x2=\""+fmt(pyAt(B,0),(".2f"))+"\" y2=\""+fmt(pyAt(B,1),(".2f"))+"\">"),((()=>{const __out=[];for(const [u,c] of stops){__out.push(("<stop offset=\""+fmt(u,"")+"\" stop-color=\""+fmt(c,"")+"\"/>"));}return __out;})()).join("")),"</linearGradient>");
}
(wood=pyAt(PAL,"wood"));
(cab=pyAt(PAL,"cabinet"));
(fabric=pyAt(PAL,"fabric"));
s=pyAdd(s,pyAdd(pyAdd(pyAdd(pyAdd("<defs>",field("table24",[(-0.85),0.76,1.13],[1.13,0.76,0.26],[[0,pyAt(wood,"highlight")],[0.52,pyAt(wood,"base")],[1,pyAt(wood,"form")]])),field("wall24",[(-1.5),2.1,2.68],[2.4,0.4,2.68],[[0,"#f2e5d1"],[0.6,"#decdb8"],[1,"#b8a99a"]])),field("cab24",[0.43,0.99,2.19],[1.83,0.12,2.19],[[0,pyAt(cab,"highlight")],[0.54,pyAt(cab,"base")],[1,pyAt(cab,"form")]])),"</defs>"));
s=pyAdd(s,pyAdd(wallrect((-2.1),2.4,0,2.75,2.68,"url(#wall24)"),poly([[(-2.1),0,0.05],[2.4,0,0.05],[2.4,0,2.68],[(-2.1),0,2.68]],"url(#floor23)")));
for(x of [(-2.1),2.4]){
s=pyAdd(s,poly([[x,0,0.05],[x,0,2.68],[x,2.75,2.68],[x,2.75,0.05]],(((x>0))?"#ccbba6":"#dfcbb2")));
}
s=pyAdd(s,wallrect((-2.1),2.4,0,0.09,2.665,"#a88d72"));
s=pyAdd(s,pyAdd(wallrect((-1.62),(-0.43),1.24,2.39,2.65,"#90755c"),wallrect((-1.56),(-0.49),1.3,2.33,2.63,"url(#win23)")));
for(const [a,b,h,c] of [[-1.55,-1.30,1.72,"#b7b5b1"],[-1.30,-.94,1.58,"#bebdb8"],[-.94,-.70,1.76,"#b3b1ad"],[-.70,-.50,1.61,"#c4c2bd"]])s+=wallrect(a,b,1.30,h,2.625,c);
s=pyAdd(s,pyAdd(wallrect((-1.055),(-1.015),1.3,2.33,2.62,"#f6ead6"),wallrect((-1.56),(-0.49),1.79,1.83,2.62,"#f6ead6")));
s=pyAdd(s,box((-1.66),(-0.39),1.22,1.27,2.53,2.66,"#c7a98a","#b69a7f","#f4e3cb"));
for([x0,x1] of [[(-1.72),(-1.51)],[(-0.52),(-0.29)]]){
for(j of pyRange(5)){
(a=pyAdd(x0,((((j)*(((x1)-(x0)))))/(5))));
(b=pyAdd(x0,((((pyAdd(j,1))*(((x1)-(x0)))))/(5))));
(gid=("fold"+fmt(Math.trunc(((x0)*(100))),"")+"_"+fmt(j,"")));
s=pyAdd(s,pyAdd(pyAdd("<defs>",field(gid,[a,1.8,2.57],[b,1.8,2.57],[[0,"#b69d83"],[0.32,"#e9d5b7"],[0.62,"#d8c0a1"],[1,"#ac9279"]])),"</defs>"));
s=pyAdd(s,wallrect(a,b,pyAdd(1.17,((0.013)*(pyMod(j,2)))),2.46,2.57,("url(#"+fmt(gid,"")+")")));
}
}
s=pyAdd(s,wallrect((-1.77),(-0.24),2.45,2.48,2.56,"#8e725a"));
s=pyAdd(s,pyAdd(pyAdd(ground(1.1,0,2.37,0.85,0.34),box(0.43,1.83,0.12,0.99,2.19,2.62,"url(#cab24)","#916747","#d8ab7c")),box(0.39,1.87,0.99,1.035,2.15,2.64,"#a87550","#956b4d","#dcb68a")));
for(x of [0.5,1.7]){
s=pyAdd(s,pyAdd(ground(pyAdd(x,0.035),0,2.285,0.065,0.07,0.46),box(x,pyAdd(x,0.07),0,0.13,2.23,2.34,"#75503a","#634633","#987251")));
}
for([x0,x1] of [[0.5,1.12],[1.15,1.76]]){
s=pyAdd(s,pyAdd(pyAdd(pyAdd(wallrect(x0,x1,0.19,0.93,2.18,"#79553d"),wallrect(pyAdd(x0,0.018),((x1)-(0.018)),0.21,0.91,2.175,"#d0a77d")),wallrect(pyAdd(x0,0.043),((x1)-(0.043)),0.238,0.883,2.17,"url(#cab24)")),wallrect(((x1)-(0.075)),((x1)-(0.045)),0.52,0.58,2.16,"#e5bf8e")));
}
for([j,c] of pyEnumerate(["#6d879d","#b77e72","#dbbf98"])){
s=pyAdd(s,box(pyAdd(0.56,((0.075)*(j))),pyAdd(0.62,((0.075)*(j))),1.035,((1.24)-(((0.022)*(j)))),2.34,2.48,c,"#786b62","#ede0c9"));
}
([a,b]=p(1.52,1.035,2.38));
(k=sc(1.52,1.035,2.38,360));
s=pyAdd(s,("<g transform=\"translate("+fmt(a,(".2f"))+" "+fmt(b,(".2f"))+") scale("+fmt(k,(".3f"))+")\"><ellipse rx=\"30\" ry=\"6\" fill=\"#73543c\" opacity=\".2\"/><path d=\"M-16-66Q-35-31-22-7Q0 7 22-7Q35-31 16-66Z\" fill=\"url(#blue23)\"/><ellipse cy=\"-66\" rx=\"16\" ry=\"5\" fill=\"#4f687d\"/><path d=\"M0-68Q-8-105-25-117M0-68Q15-110 25-110M0-68V-128\" stroke=\"#92836e\" stroke-width=\"3\" fill=\"none\"/><ellipse cx=\"-25\" cy=\"-119\" rx=\"13\" ry=\"8\" fill=\"#cf927f\"/><ellipse cx=\"25\" cy=\"-112\" rx=\"12\" ry=\"8\" fill=\"#e3b88a\"/><ellipse cy=\"-130\" rx=\"12\" ry=\"9\" fill=\"#d9a08a\"/></g>"));
s=pyAdd(s,pyAdd(pyAdd(wallrect(0.52,1.3,1.55,2.1,2.65,"#957253"),wallrect(0.56,1.26,1.59,2.06,2.63,"#f0e2cc")),wallrect(0.63,1.19,1.66,1.99,2.62,"#a9b8bd")));
s+=familyPhoto(p(.63,1.99,2.61),p(1.19,1.99,2.61),p(.63,1.66,2.61));
(actors=[[(-0.12),1.32,"mama"],[0.69,1.43,"aunt"]]);
for([x,z,kind] of actors){
s=pyAdd(s,pyAdd(pyAdd(pyAdd(pyAdd(pyAdd(pyAdd(pyAdd(ground(x,0,z,0.3,0.28),box(((x)-(0.24)),pyAdd(x,0.24),0.42,0.47,((z)-(0.15)),pyAdd(z,0.24),"#8c6448","#77513b","#b58a64")),box(((x)-(0.235)),((x)-(0.19)),0.0,0.45,((z)-(0.12)),((z)-(0.06)),"#8d6244","#704d36","#a07856")),box(pyAdd(x,0.19),pyAdd(x,0.235),0.0,0.45,((z)-(0.12)),((z)-(0.06)),"#8d6244","#704d36","#a07856")),box(((x)-(0.245)),((x)-(0.19)),0.46,1.16,pyAdd(z,0.16),pyAdd(z,0.22),"#967052","#715039","#c0936c")),box(pyAdd(x,0.19),pyAdd(x,0.245),0.46,1.16,pyAdd(z,0.16),pyAdd(z,0.22),"#967052","#715039","#c0936c")),box(((x)-(0.245)),pyAdd(x,0.245),1.065,1.16,pyAdd(z,0.16),pyAdd(z,0.22),"#a47a57","#76543b","#c89d74")),box(((x)-(0.19)),pyAdd(x,0.19),0.63,0.69,pyAdd(z,0.16),pyAdd(z,0.22),"#8b6244","#68462f","#bc9169")));
for(j of pyRange(3)){
s=pyAdd(s,box(pyAdd(((x)-(0.15)),((j)*(0.13))),pyAdd(((x)-(0.108)),((j)*(0.13))),0.69,1.065,pyAdd(z,0.165),pyAdd(z,0.205),"#a87d58","#80583e","#c69a70"));
}
}
(layers=[]);
(hands=[]);
const hijabOverlays=[];
slide=.87*r(t,4.54,5.49)+.13*r(t,5.87,6.22);
(withdraw=r(t,6.27,7.12));
(cupx=-.16-.04*slide);
(cupz=1.055-.035*slide);
for([x,z,kind] of actors){
(k=sc(x,1.46,z,480));
([ax,ay]=p(x,1.52,z));
(ox=((ax)-(((180)*(k)))));
(oy=((ay)-(((35)*(k)))));
if(((kind==="mama"))){
(fill=("url(#m23-armcloth)"));
(skin="url(#hand-present-mama)");
(asset=pyAt(AS,i));
(stops="<stop stop-color=\"#c2a587\"/><stop offset=\".54\" stop-color=\"#ad8c6c\"/><stop offset=\"1\" stop-color=\"#8c7058\"/>");
(asset=pyReplace(asset,("fill=\"url(#m23"+fmt(i,"")+"-cloth)\""),"fill=\"url(#m23-localcloth)\""));
(asset=pyAdd(("<defs><linearGradient id=\"m23-localcloth\" gradientUnits=\"userSpaceOnUse\" x1=\"30\" y1=\"250\" x2=\"335\" y2=\"505\">"+fmt(stops,"")+"</linearGradient></defs>"),asset));
s=pyAdd(s,("<defs><linearGradient id=\"m23-armcloth\" gradientUnits=\"userSpaceOnUse\" x1=\""+fmt(pyAdd(ox,((30)*(k))),(".3f"))+"\" y1=\""+fmt(pyAdd(oy,((250)*(k))),(".3f"))+"\" x2=\""+fmt(pyAdd(ox,((335)*(k))),(".3f"))+"\" y2=\""+fmt(pyAdd(oy,((505)*(k))),(".3f"))+"\">"+fmt(stops,"")+"</linearGradient></defs>"));
(S1=[pyAdd(ox,((95)*(k))),pyAdd(oy,((314)*(k)))]);
(S2=[pyAdd(ox,((265)*(k))),pyAdd(oy,((314)*(k)))]);
([X,Y]=p(((cupx)-(0.066)),0.813,pyAdd(cupz,0.026)));
([rx,ry]=p(x-.19,.79,1.095));
(W1=[pyAdd(X,((((rx)-(X)))*(withdraw))),pyAdd(Y,((((ry)-(Y)))*(withdraw)))]);
E1=[S1[0]-26*k,S1[1]+.61*(W1[1]-S1[1])];
g=r(t,10.72,11.96)*(1-r(t,14.05,15.04));
(base=p(x+.19,.79,1.095));
(W2=[pyAdd(pyAt(base,0),((((-52)*(k)))*(g))),((pyAt(base,1))-(((((70)*(k)))*(g))))]);
E2=[S2[0]+(19+32*g)*k,S2[1]+.57*(W2[1]-S2[1])+82*k*g];
([a1,h1]=softArm(S1,E1,W1,((31)*(k)),fill,skin,-1));
([a2,h2]=softArm(S2,E2,W2,((30)*(k)),fill,skin,1,g));
asset=fabricVolume(asset,"present-fabric-mama",true);
layers.push(`<g transform="translate(${ox} ${oy}) scale(${k})">${asset}</g>`);
hands.push([withdraw>.94?groundedArm(S1,E1,W1,p(x-.19,.761,1.047),31*k,fill,skin,-1,.12):h1+a1,groundedArm(S2,E2,W2,p(x+.19,.761,1.047),30*k,fill,skin,1,.10,g)]);
}else{
(kk=((k)*(1.3)));
(center=[ax,pyAdd(ay,((102)*(k)))]);
(respond=((r(t,8.0,9.1))*(((1)-(r(t,11.1,12.0))))));
(nod=((4)*(pulses(t,[[8.9,0.4,1],[13.0,0.48,1]]))));
(look=(-0.9));
const auntStops='<stop stop-color="#b2a3bd"/><stop offset=".52" stop-color="#887391"/><stop offset="1" stop-color="#62516e"/>';
s+='<defs><linearGradient id="present-aunt-torso" gradientUnits="userSpaceOnUse" x1="-82" y1="75" x2="80" y2="263">'+auntStops+'</linearGradient><linearGradient id="present-aunt-arm" gradientUnits="userSpaceOnUse" x1="'+(center[0]-82*kk)+'" y1="'+(center[1]+nod+75*kk)+'" x2="'+(center[0]+80*kk)+'" y2="'+(center[1]+nod+263*kk)+'">'+auntStops+'</linearGradient></defs>';

(face=assignHijab(v.b.old.face("aunt",t,.28+.25*respond,pulses(t,[[8.5,0.2,0.35],[8.94,0.22,0.4],[9.38,0.18,0.35]]),look,{focus:.28+.50*respond,tension:.03,warmth:.28+.48*respond}),"syari-present-"));
const scarfLayer=splitHijabFront(face);
if(scarfLayer.front)hijabOverlays.push(`<g data-layer="hijab-front-occlusion" transform="translate(${fmt(pyAt(center,0),".2f")} ${fmt(pyAdd(pyAt(center,1),nod),".2f")}) scale(${fmt(kk,".4f")})">${scarfLayer.front}</g>`);
face=scarfLayer.base;
layers.push(("<g transform=\"translate("+fmt(pyAt(center,0),(".2f"))+" "+fmt(pyAdd(pyAt(center,1),nod),(".2f"))+") scale("+fmt(kk,(".4f"))+")\"><path d=\"M-27 83Q-65 86-78 112Q-91 155-78 263H80Q91 154 78 112Q65 86 27 83Z\" fill=\"url(#present-aunt-torso)\"/>"+fmt(face,"")+"</g>"));
(S1=[((ax)-(((52)*(kk)))),pyAdd(pyAdd(pyAt(center,1),nod),((120)*(kk)))]);
(S2=[pyAdd(ax,((52)*(kk))),pyAdd(pyAdd(pyAt(center,1),nod),((120)*(kk)))]);
(W1=p(x-.12,.79,1.10));
(W2=p(x+.14,.79,1.10));
(W1=[((pyAt(W1,0))-(((((30)*(kk)))*(respond)))),((pyAt(W1,1))-(((((42)*(kk)))*(respond))))]);
([a1,h1]=softArm(S1,[((pyAt(S1,0))-(((10)*(kk)))),pyAdd(pyAt(S1,1),((58)*(kk)))],W1,((21)*(kk)),"url(#present-aunt-arm)","url(#hand-present-aunt)",-1));
([a2,h2]=softArm(S2,[pyAdd(pyAt(S2,0),((12)*(kk))),pyAdd(pyAt(S2,1),((62)*(kk)))],W2,((21)*(kk)),"url(#present-aunt-arm)","url(#hand-present-aunt)",1));
// Each sleeve is emitted only in the hands pass, connected at the shoulder.
hands.push([groundedArm(S1,[S1[0]-10*kk,S1[1]+58*kk],W1,p(x-.12,.76,1.095),21*kk,"url(#present-aunt-arm)","url(#hand-present-aunt)",-1,.08,respond),groundedArm(S2,[S2[0]+12*kk,S2[1]+62*kk],W2,p(x+.14,.76,1.095),21*kk,"url(#present-aunt-arm)","url(#hand-present-aunt)",1,.06)]);
}
}
const closeFocus=isReceipt?1:0;
const care=r(t,4.54,7.51)*(1-r(t,12.5,19.4));
const warmth=.43+.31*care-.20*r(t,17.8,21.2);
const reunion=r(t,.5,3.7)*(1-r(t,8.3,10.2));
s=softenRoom(s,1.38+closeFocus*1.14,warmth);
s+=emotionalWindow(p,{id:"present-key",window:[-1.56,-.49,1.30,2.33,2.63],target:[-.24,.76,.91],energy:.50+.20*care+.12*reunion,warmth,time:t,motes:.16*care});
s+=layers.join("");
s=pyAdd(s,pyAdd(box((-0.79),(-0.72),0,0.72,0.33,0.41,"#795138","#68432e","#a2714b"),box(1.0,1.07,0,0.72,0.33,0.41,"#795138","#68432e","#a2714b")));
s=pyAdd(s,box((-0.85),1.13,0.715,0.76,0.26,1.13,"#895b3d","#714a34","url(#table24)"));
const matteWeight=.43*(1-r(t,23.3,25.0));
if(matteWeight>0){
 const surface=poly([[-.85,.762,.26],[1.13,.762,.26],[1.13,.762,1.13],[-.85,.762,1.13]],"url(#s04-table-matte)");
 s+='<defs><linearGradient id="s04-table-matte" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#c8aa85"/><stop offset=".46" stop-color="#a78664"/><stop offset="1" stop-color="#78634c"/></linearGradient></defs><g opacity="'+matteWeight.toFixed(3)+'">'+surface+'</g>';
}

const detailWeight=1-r(t,23.3,25.0);
if(detailWeight>.001)s+=tableMaterial(poly,p,{id:"present-wood-detail",x0:-.85,x1:1.13,z0:.26,z1:1.13,y:.76,weight:detailWeight});
s+=emotionalReceiver(p,{id:"present-table-light",window:[-1.56,-.49,1.30,2.33,2.63],rect:[-.85,1.13,.76,.26,1.13],projectPolygon:poly,energy:.54+.17*care+.19*reunion,warmth,dx:.68,dz:-1.15});
s=pyAdd(s,wallrect((-0.85),1.13,0.752,0.76,0.259,"#dfb68a"));
for(j of pyRange(16)){
(x0=pyAdd((-0.81),((pyMod(j,4))*(0.15))));
(z0=pyAdd(0.305,((j)*(0.049))));
(pts=[p(x0,0.7607,z0),p(pyAdd(x0,0.37),0.7607,pyAdd(z0,0.008)),p(pyAdd(x0,0.78),0.7607,((z0)-(0.006))),p(pyMin(1.1,pyAdd(x0,1.38)),0.7607,pyAdd(z0,0.003))]);
([A,B,C,E]=pts);
s=pyAdd(s,("<path d=\"M"+fmt(pyAt(A,0),(".2f"))+" "+fmt(pyAt(A,1),(".2f"))+" C"+fmt(pyAt(B,0),(".2f"))+" "+fmt(pyAt(B,1),(".2f"))+" "+fmt(pyAt(C,0),(".2f"))+" "+fmt(pyAt(C,1),(".2f"))+" "+fmt(pyAt(E,0),(".2f"))+" "+fmt(pyAt(E,1),(".2f"))+"\" fill=\"none\" stroke=\"#80583b\" stroke-width=\".85\" opacity=\".11\"/>"));
}
(clip=poly([[(-0.85),0.761,0.26],[1.13,0.761,0.26],[1.13,0.761,1.13],[(-0.85),0.761,1.13]],"white"));
s=pyAdd(s,pyAdd(pyAdd(pyAdd(pyAdd(pyAdd("<defs><clipPath id=\"tableclip24\">",clip),"</clipPath></defs><g clip-path=\"url(#tableclip24)\">"),ground((-0.12),0.76,1.065,0.28,0.15,0.22)),ground(0.69,0.76,1.065,0.22,0.14,0.19)),"</g>"));
s+=ground(-.31,.76,1.06,.052,.042,.24*withdraw)+ground(.07,.76,1.06,.052,.042,.24*(1-r(t,10.72,11.96)*(1-r(t,14.05,15.04))))+ground(.57,.76,1.095,.04,.024,.17*(1-r(t,8,9.1)*(1-r(t,11.1,12))))+ground(.83,.76,1.095,.04,.024,.17);
for(pair of hands){
s=pyAdd(s,(pair).join(""));
}
s+=hijabOverlays.join("");
s+=cup(cupx,cupz)+cup(.68,1.01,-1);
s+=warmSteam(p,{id:"present-tea-steam",center:[cupx,.844,cupz],time:t,energy:.45*r(t,4.54,7.51)*(1-r(t,9,12))});
if(detailWeight>.001)s+='<g opacity="'+detailWeight+'">'+tissueHolder(poly,p,{id:"present-tissue",x:.32,z:.78,y:.76,w:.20,d:.115,h:.061})+'</g>';
if(detailWeight>.001)s+='<g opacity="'+detailWeight+'">'+foldedNapkin(poly,p,{id:"present-napkin",x:-.48,z:.79,y:.76,w:.19,d:.13,color:"#b9aa93"})+'</g>';
s=pyAdd(s,pyAdd(pyAdd(pyAdd(pyAdd(ground(0.45,0.76,1.007,0.105,0.095,0.36),poly(ring(0.44,0.761,1.012,0.088,0.088),"#bda78d")),poly(ring(0.44,0.768,1.012,0.087,0.087),"#e9ddc6")),poly(ring(0.44,0.77,1.012,0.075,0.075),"#f6ebd7")),poly(ring(0.44,0.771,1.012,0.059,0.059),"#e5d4b9")));
for([dx,dz] of [[(-0.03),(-0.02)],[0.03,(-0.025)],[0,0.025]]){
s=pyAdd(s,pyAdd(pyAdd(ground(pyAdd(0.44,dx),0.771,pyAdd(1.012,dz),0.025,0.02,0.28),poly(ring(pyAdd(0.44,dx),0.777,pyAdd(1.012,dz),0.024,0.018),"#9c6438")),poly(ring(pyAdd(0.44,dx),0.783,pyAdd(1.012,dz),0.023,0.017),"#d2a064")));
}
// A real stationary phone on the table; no forced grip or invented tap.
(put=1);
(px=-.10);
(py=.768);
(pz=.43);
(ang=0);
(yaw_phone=(-0.038));
([ca,sa]=[Math.cos(ang),Math.sin(ang)]);
([co,si]=[Math.cos(yaw_phone),Math.sin(yaw_phone)]);
(th=0.0072);
function pw(u,vv,dep=0){
return [((((pyAdd(px,((((((u)*(0.038)))/(60)))*(co))))-(((((((((vv)*(0.077)))/(113)))*(si)))*(ca)))))-(((((dep)*(si)))*(sa)))),((((py)-(((((((vv)*(0.077)))/(113)))*(sa)))))-(((dep)*(ca)))),pyAdd(((pyAdd(pz,((((((u)*(0.038)))/(60)))*(si))))-(((((((((vv)*(0.077)))/(113)))*(co)))*(ca)))),((((dep)*(co)))*(sa)))];
}
function P(u,vv,dep=0){
return p(...pw(u,vv,dep));
}
function rr(hw,hh,rad){
let a,a0,cx,cy,j,out;
(out=[]);
for([cx,cy,a0] of [[((hw)-(rad)),pyAdd((-hh),rad),(((-Math.PI))/(2))],[((hw)-(rad)),((hh)-(rad)),0],[pyAdd((-hw),rad),((hh)-(rad)),((Math.PI)/(2))],[pyAdd((-hw),rad),pyAdd((-hh),rad),Math.PI]]){
for(j of pyRange(9)){
(a=pyAdd(a0,((((j)*(Math.PI)))/(16))));
out.push([pyAdd(cx,((rad)*(Math.cos(a)))),pyAdd(cy,((rad)*(Math.sin(a))))]);
}
}
return out;
}
function shape(pts,dep,fill,stroke=null,sw=0.7){
let coords,d;
(coords=(()=>{const __out=[];for(const [u,vv] of pts){__out.push(P(u,vv,dep));}return __out;})());
(d=pyAdd(((()=>{const __out=[];for(const [j,[x,y]] of pyEnumerate(coords)){__out.push(pyAdd((((j===0))?"M":"L"),(fmt(x,(".2f"))+" "+fmt(y,(".2f")))));}return __out;})()).join(" "),"Z"));
return pyAdd(pyAdd(("<path d=\""+fmt(d,"")+"\" fill=\""+fmt(fill,"")+"\""),(stroke?(" stroke=\""+fmt(stroke,"")+"\" stroke-width=\""+fmt(sw,"")+"\""):"")),"/>");
}
function linepts(a,b){
return ("M"+fmt(pyAt(a,0),(".2f"))+" "+fmt(pyAt(a,1),(".2f"))+"L"+fmt(pyAt(b,0),(".2f"))+" "+fmt(pyAt(b,1),(".2f")));
}
(grip=0);
(touch=1);
if(((touch>0.001))){
s=pyAdd(s,pyAdd(pyAdd(pyAdd(("<g opacity=\""+fmt(touch,(".3f"))+"\">"),ground(pyAdd(px,0.005),0.76,((pz)-(0.01)),0.054,0.103,0.17)),ground(px,0.76,pz,0.037,0.079,0.33)),"</g>"));
}
function grip_transform(side){
let ax,ay,bx,by,c,drift,u,w;
(c=P(0,0,0));
(u=P(60,0,0));
(w=P(0,113,0));
(ax=((((pyAt(u,0))-(pyAt(c,0))))/(60)));
(ay=((((pyAt(u,1))-(pyAt(c,1))))/(60)));
(bx=((((pyAt(w,0))-(pyAt(c,0))))/(113)));
(by=((((pyAt(w,1))-(pyAt(c,1))))/(113)));
(drift=((((1)-(grip)))*(140)));
return ("matrix("+fmt(((side)*(ax)),(".5f"))+" "+fmt(((side)*(ay)),(".5f"))+" "+fmt(bx,(".5f"))+" "+fmt(by,(".5f"))+" "+fmt(pyAdd(pyAt(c,0),((((side)*(((1)-(grip)))))*(30))),(".2f"))+" "+fmt(pyAdd(pyAt(c,1),drift),(".2f"))+")");
}
if(((grip>0.001))){
for(side of [(-1),1]){
(g=grip_transform(side));
if(((side===(-1)))){
(sleeve="M67 135Q78 132 99 126Q119 164 150 213L218 350H139Q88 239 67 135Z");
(cuff="M67 135Q81 131 99 126L104 141Q85 147 70 150Z");
(palm="M67 135Q61 122 58 114Q47 102 46 88L47 71Q48 62 54 60Q60 59 64 66L65 73Q70 69 75 73Q80 79 77 88Q85 89 87 97Q88 104 83 112Q93 116 99 126Q83 138 67 135Z");
(fold="M76 98Q72 109 68 114");
}else{
(sleeve="M66 143Q82 142 99 133Q126 180 156 230L222 350H140Q89 246 66 143Z");
(cuff="M66 143Q83 141 99 133L105 147Q89 153 71 157Z");
(palm="M66 143Q58 129 57 119Q45 108 46 96L48 81Q50 72 56 71Q63 71 66 79L65 87Q73 80 79 86Q84 91 80 102Q90 103 91 112Q91 120 87 125L99 133Q84 145 66 143Z");
(fold="M80 112Q75 123 71 128");
}
s=pyAdd(s,("<g transform=\""+fmt(g,"")+"\"><path d=\""+fmt(sleeve,"")+"\" fill=\"url(#sleeve23)\"/><path d=\""+fmt(cuff,"")+"\" fill=\"url(#sleeve23)\"/><path d=\""+fmt(palm,"")+"\" fill=\"url(#skin23)\"/><path d=\""+fmt(fold,"")+"\" fill=\"none\" stroke=\"#ae7c65\" stroke-width=\"1.25\" stroke-linecap=\"round\" opacity=\".42\"/></g>"));
}
}
s+=isReceipt?'<g data-qa-semantic="S04 - HP transfer">':'<g>';
(perimeter=rr(60,114.5,13.5));
if(isReceipt){
 // The same physical phone footprint projects to the table surface beneath the actual case.
 // Two soft receiver shadows, not a floating screen or a vignette.
 const shadow=(ext,ox,oz,paint)=>poly(rr(60+ext,114.5+ext,13.5+ext).map(([u,vv])=>{const pt=pw(u,vv,th+.0001);return [pt[0]+ox,.761,pt[2]+oz]}),paint);
 s+='<defs><filter id="transfer-cast" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="7"/></filter><filter id="transfer-contact" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2"/></filter></defs><g opacity=".22" filter="url(#transfer-cast)">'+shadow(4,.008,-.006,'#59422f')+'</g><g opacity=".30" filter="url(#transfer-contact)">'+shadow(1.5,.001,-.001,'#594230')+'</g>';
}
s=pyAdd(s,shape(perimeter,th,"#1e303a"));
for([j,[u,vv]] of pyEnumerate(perimeter)){
([uu,vvv]=pyAt(perimeter,pyMod(pyAdd(j,1),pyLen(perimeter))));
if((((pyAdd(u,uu)<50))&&((pyAdd(vv,vvv)<175)))){
continue;
}
(face=[P(u,vv,0),P(uu,vvv,0),P(uu,vvv,th),P(u,vv,th)]);
(coords=((()=>{const __out=[];for(const [x,y] of face){__out.push((fmt(x,(".2f"))+","+fmt(y,(".2f"))));}return __out;})()).join(" "));
(edge=(((pyAdd(u,uu)>60))?"#3d515e":"#2d404b"));
s=pyAdd(s,("<polygon points=\""+fmt(coords,"")+"\" fill=\""+fmt(edge,"")+"\"/>"));
}
s=pyAdd(s,shape(perimeter,0,"#283d47"));
s=pyAdd(s,shape(rr(57.1,111.7,11.6),(-0.0001),"#1b2b33"));
s=pyAdd(s,shape(rr(54.5,109.2,10.5),(-0.0002),"#edf1ed"));
(screen=isReceipt?1:1-r(t,6.6,7.4));
if(((screen<1))){
s=pyAdd(s,pyAdd(pyAdd(("<g opacity=\""+fmt(((1)-(screen)),(".4f"))+"\">"),shape(rr(54.5,109.2,10.5),(-0.00028),"#263941")),"</g>"));
}
s+='<defs><clipPath id="bank-screen-clip">'+shape(rr(54.5,109.2,10.5),(-0.00031),"white")+'</clipPath></defs><g clip-path="url(#bank-screen-clip)">';
{
 // All UI fill polygons, borders and glyph row baselines are attached to the same
 // projected screen plane. Avoid a single center affine transform (incorrect in pitch).
 const dep=-.00035;
 const rect=(x,y,w,h,fill,rad=0,opacity=1)=>{
  const pts=rad?rr(w/2,h/2,rad).map(([u,v])=>[u+x+w/2,v+y+h/2]):[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
  return '<g opacity="'+opacity+'">'+shape(pts,dep,fill)+'</g>';
 };
 const row=(x,y,label,size,fill,weight=400,anchor='start')=>{
  // Local Jacobian of the actual perspective projection at the row anchor.
  // Yaw is near zero, so a row-local affine approximation preserves glyph proportions.
  const a=P(x,y,dep),u=P(x+0.5,y,dep),v=P(x,y+0.5,dep);
  const vals=[(u[0]-a[0])*2,(u[1]-a[1])*2,(v[0]-a[0])*2,(v[1]-a[1])*2,a[0],a[1]];
  const mat=vals.map(n=>n.toFixed(5)).join(' ');
  return '<text transform="matrix('+mat+')" font-family="Arial,sans-serif" font-size="'+size+'" font-weight="'+weight+'" fill="'+fill+'" text-anchor="'+anchor+'">'+label+'</text>';
 };
 s+='<g opacity="'+screen.toFixed(4)+'">';
 // Exact panel #RRGGBB shapes and UI rows, inside the clip from the same physical plane.
 s+=rect(-55,-110,110,220,'#f1f3f4');
 s+=rect(-55,-110,110,31,'#27679b');
 s+=row(0,-88,'BCA mobile',8.9,'#f5f8fc',700,'middle');
 s+=rect(-55,-79,110,16,'#f4f5f7');
 s+=row(-44,-68,'‹  m-Transfer',7.5,'#245a8b',600);
 s+=rect(-54,-63,108,.65,'#bcc5cc');
 // Stylized background list only; no reference numbers or actual records.
 s+=row(-44,-54,'Inbox',8,'#254e79',700);
 for(let yy=-43;yy<=89;yy+=22){
  s+=row(-43,yy,'m-Transfer',7.1,'#245a8b',600);
  s+=row(-43,yy+7,'••••',5.7,'#617788');
  s+=rect(-50,yy+11,100,.55,'#c3ccd2');
 }
 s+=rect(-55,-110,110,220,'#303844',0,.38);
 // Legacy mobile dialog is a single rectangular white card with clear screen margins.
 // Modern oversized hero emphasis is reduced to match old banking UI proportions.
 s+=rect(-45,-57,90,119,'#172b3b',2,.16);
 s+=rect(-45,-59,90,119,'#bdc7ce',2);
 s+=rect(-44.4,-58.4,88.8,117.8,'#fafbfc',1.45);
 s+=row(0,-45,'m-Transfer',10.3,'#263b50',700,'middle');
 s+=rect(-44,-38,88,.55,'#bac6ce');
 s+=row(-37,-26,'Transfer berhasil',8.1,'#225c96',700);
 s+=row(-37,-12,'Penerima:',7.3,'#285f99');
 s+=row(-37,0,'Mama',11.4,'#245b95',700);
 s+=row(-37,13,'Nominal: disamarkan',7.15,'#285f99');
 s+=row(-37,24,'Rekening: ••••',7.15,'#285f99');
 s+=rect(-40,29,80,10.8,'#e6ebef',1.2);
 s+=row(0,36.9,'ILUSTRASI CERITA',6.45,'#375163',700,'middle');
 s+=rect(-44,43,88,.55,'#bac6ce');
 // Button belongs to the dialog, not a floating wide pill.
 s+=rect(-25,47,50,9.6,'#b6c5d0',1.1);
 s+=rect(-24.4,47.6,48.8,8.4,'#f3f5f6',.7);
 s+=row(0,54.2,'Back',7.5,'#235c91',700,'middle');
 s+='</g></g>';
}
s=pyAdd(s,pyAdd(pyAdd(("<g opacity=\".040\">"),shape([[(-43),(-99)],[(-32),(-99)],[(-22),22],[(-31),37]],(-0.0004),"#ffffff")),"</g>"));
if(((grip>0.001))){
for(side of [(-1),1]){
(g=grip_transform(side));
if(((side===(-1)))){
(thumb="M88 114Q83 93 76 82Q69 71 58 65Q51 61 46 65Q41 70 46 76L59 90Q65 102 66 115Q70 127 80 127Q87 125 88 114Z");
(nail="M47 69Q51 65 56 70");
(crease="M70 114Q76 117 80 112");
}else{
(thumb="M90 125Q86 105 77 94Q68 83 57 80Q50 78 47 83Q44 89 50 94L60 102Q65 113 67 126Q72 137 82 135Q89 133 90 125Z");
(nail="M50 85Q54 82 59 86");
(crease="M71 125Q76 129 82 124");
}
s=pyAdd(s,("<g transform=\""+fmt(g,"")+"\"><path d=\""+fmt(thumb,"")+"\" fill=\"url(#skin23)\"/><path d=\""+fmt(nail,"")+"\" stroke=\"#efd0b9\" stroke-width=\"1.7\" opacity=\".55\" fill=\"none\" stroke-linecap=\"round\"/><path d=\""+fmt(crease,"")+"\" stroke=\"#ad7965\" stroke-width=\"1.2\" fill=\"none\" opacity=\".40\"/></g>"));
}
}
s+='</g>';
// The cup is supported on the far side of the table. The narrator cannot
// plausibly reach it from this seated framing without stretching the arm.
// Let the same camera/gaze, Mama's tea gesture and quiet hold tell the story.
// No forced first-person claw/grip; the visible Mama hands remain grounded.
return s;
}
export {pulses,world};
