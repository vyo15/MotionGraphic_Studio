import {softenRoom,windowLight} from './depth.mjs';
import {familyPhoto} from './familyPhoto.mjs';
import {pyAdd,pyMod,pyRound,pyMax,pyMin,pyLen,pySum,pyIndex,pyAt,pySlice,pyIn,pyRange,pyZip,pyEnumerate,pyMap,pyReversed,pySet,pySorted,degrees,fmt,pyReplace,replaceTorso,ease} from "./math.mjs";
import * as b from "./props.mjs"; import {mama} from "./mama.mjs"; const r=b.r;const v={b};
const PAL={"world": {"direction": {"x": 0.8619342151577696, "y": -0.5070201265633939}, "key": "#f8e4ca", "shade": "#604638", "bounce": "#c7a785", "strength": 0.9, "fill": 0.24, "spread": 0.5}, "wood": {"base": "#bd8959", "highlight": "#ca9d71", "form": "#a97b53", "occlusion": "#956c4b", "contactOpacity": 0.20872800000000002}, "cabinet": {"base": "#aa7850", "highlight": "#bb8f6a", "form": "#9a6f4d", "occlusion": "#8a6246", "contactOpacity": 0.20872800000000002}, "fabric": {"base": "#d6bda0", "highlight": "#dcc4a8", "form": "#b79c84", "occlusion": "#a38a73", "contactOpacity": 0.20872800000000002}, "ceramic": {"base": "#eadac4", "highlight": "#efdec6", "form": "#c1ae9a", "occlusion": "#ae9a88", "contactOpacity": 0.20872800000000002}, "shadow": {"dx": 0.025858026454733087, "dy": -0.015210603796901818, "blur": 0.006437499999999999, "contactOpacity": 0.084375, "castOpacity": 0.092637, "color": "#604638"}};
const AS=new Proxy({}, {get:(_,id)=>{const i=Number(id),t=i/30,side=r(t,9.98,11.09)*(1-r(t,13.37,14.54)),warm=r(t,5.82,7.58),nod=2.5*r(t,12.2,12.52)*(1-r(t,12.52,13.1)),blink=Math.min(1,pulses(t,[[3.8,.12,1],[7.5,.11,1],[11.8,.11,1],[16.4,.12,1],[21.6,.11,1],[25.92,.15,1]])),speak=pulses(t,[[5.7,.20,.32],[6.1,.23,.40],[6.65,.18,.28],[7.02,.20,.35],[11,.22,.50],[11.48,.20,.32],[12,.23,.46],[12.55,.22,.35],[13.02,.23,.46],[13.55,.20,.30],[14.1,.20,.25]]);return mama({id:`m23${i}`,person:'mama',hair:'bun',mood:warm>.5?'smile':'neutral',skin:'#d5a183',hairColor:'#4b3d35',shirt:'#a88c70',tilt:-3+7*side,turn:2+20*side-4*r(t,13.32,14.4),gaze:.06+.83*side-.08*r(t,14.5,15.33),depth:1,blink,nod,breath:.10+.04*Math.sin(t*1.85),sway:0},speak,-.95*warm)}});

function pulses(t,keys){
return pySum((()=>{const __out=[];for(const [c,w,a] of keys){__out.push(((pyMax(0,((1)-(((Math.abs(((t)-(c))))/(w))))))*(a)));}return __out;})());
}
function world(t,i){
let A,B,C,CX,CY,E,E1,E2,S1,S2,U,V,W1,W2,X,Y,a,a1,a2,actors,ang,asset,ax,axx,axy,ay,b,base,bxx,bxy,c,ca,cab,cen,center,clip,co,coords,crease,cuff,cupx,cupz,dx,dz,edge,ex,ey,ez,fabric,face,fill,focal,fold,g,gid,grip,h1,h2,hands,handx,handy,hx,hy,j,k,kind,kk,layers,look,nail,near,nod,ox,oy,pair,palm,perimeter,pitch,pts,put,px,py,pz,reach,respond,rx,ry,s,sa,screen,si,side,skin,sleeve,slide,stops,th,thumb,touch,u,uu,vv,vvv,withdraw,wood,x,x0,x1,yaw,yaw_phone,z,z0;
(pitch=pyAdd(((((0.35)*(((1)-(r(t,2.08,3.3))))))-(((((0.08)*(r(t,2.08,3.3))))*(((1)-(r(t,6.0,7.0))))))),((((0.26)*(r(t,19.92,21.15))))*(((1)-(r(t,21.8,23.85)))))));
(yaw=((pyAdd((((((-0.19))*(((1)-(r(t,1.85,4.1))))))-(((0.075)*(r(t,1.85,4.1))))),((((0.49)*(r(t,8.78,10.52))))*(((1)-(r(t,11.07,13.24)))))))-(((0.025)*(r(t,19,21))))));
([ex,ey,ez]=[0,1.22,((0.065)*(r(t,19.0,21.4)))]);
(focal=790);
([CX,CY]=[270,342]);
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
(out=pyAdd(pyAdd(g,ground(pyAdd(x,0.02),y,((z)-(0.014)),0.108,0.085,0.25)),ground(x,y,z,0.082,0.082,0.4)));
out=pyAdd(out,pyAdd(pyAdd(pyAdd(poly(pyAdd(arc(pyAdd(y,0.002),0.077),pySlice(arc(pyAdd(y,0.008),0.078),null,null,(-1))),"#ad9579"),poly(ring(x,pyAdd(y,0.008),z,0.078,0.078),"#e1d0b8")),poly(ring(x,pyAdd(y,0.01),z,0.071,0.071),"#f4e9d6")),poly(ring(x,pyAdd(y,0.011),z,0.052,0.052),"#e1d2bf")));
out=pyAdd(out,ground(x,pyAdd(y,0.011),z,0.039,0.039,0.42));
(pts=(()=>{const __out=[];for(const [rr,hh] of [[((rad)*(0.84)),0.055],[0.064,0.071],[0.083,0.056],[0.08,0.032],[0.055,0.02],[((foot)*(0.96)),0.024]]){__out.push(p(pyAdd(x,((handle)*(rr))),pyAdd(cy,hh),z));}return __out;})());
([A,B,C,Dd,E,Ff]=pts);
(pathd=("M"+fmt(pyAt(A,0),(".2f"))+" "+fmt(pyAt(A,1),(".2f"))+" C"+fmt(pyAt(B,0),(".2f"))+" "+fmt(pyAt(B,1),(".2f"))+" "+fmt(pyAt(C,0),(".2f"))+" "+fmt(pyAt(C,1),(".2f"))+" "+fmt(pyAt(Dd,0),(".2f"))+" "+fmt(pyAt(Dd,1),(".2f"))+" Q"+fmt(pyAt(E,0),(".2f"))+" "+fmt(pyAt(E,1),(".2f"))+" "+fmt(pyAt(Ff,0),(".2f"))+" "+fmt(pyAt(Ff,1),(".2f"))));
out=pyAdd(out,("<path d=\""+fmt(pathd,"")+"\" fill=\"none\" stroke=\"#b9a187\" stroke-width=\""+fmt(pyMax(2,((k)*(0.012))),(".2f"))+"\" stroke-linecap=\"round\"/><path d=\""+fmt(pathd,"")+"\" fill=\"none\" stroke=\"#f1e2cc\" stroke-width=\""+fmt(pyMax(1,((k)*(0.007))),(".2f"))+"\" stroke-linecap=\"round\"/>"));
out=pyAdd(out,poly(pyAdd(arc(pyAdd(cy,ht),rad),pySlice(arc(pyAdd(cy,0.002),foot),null,null,(-1))),("url(#"+fmt(uid,"")+")")));
out=pyAdd(out,pyAdd(poly(ring(x,pyAdd(cy,ht),z,rad,rad),"#fff4e1"),poly(ring(x,pyAdd(pyAdd(cy,ht),0.0004),z,((rad)*(0.85)),((rad)*(0.85))),"#aa8b6e")));
out=pyAdd(out,poly(ring(x,pyAdd(pyAdd(cy,ht),0.0008),z,((rad)*(0.79)),((rad)*(0.79))),"#875333"));
return out;
}
(s="<rect width=\"540\" height=\"960\" fill=\"#e4d3bc\"/>");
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
function arm(S,E,W,width,fill,skin,gesture=false){
let A,B,C,D,J,K,angle,d,hand,m,n1,n2,sleeve,sz;
function n(a,b){
let dx,dy,l;
(dx=((pyAt(b,0))-(pyAt(a,0))));
(dy=((pyAt(b,1))-(pyAt(a,1))));
(l=pyMax(1,Math.hypot(dx,dy)));
return [(((-dy))/(l)),((dx)/(l))];
}
function add(a,n,k){
return [pyAdd(pyAt(a,0),((pyAt(n,0))*(k))),pyAdd(pyAt(a,1),((pyAt(n,1))*(k)))];
}
function f(a){
return (fmt(pyAt(a,0),(".2f"))+" "+fmt(pyAt(a,1),(".2f")));
}
(n1=n(S,E));
(n2=n(E,W));
(m=[((pyAdd(pyAt(n1,0),pyAt(n2,0)))*(0.5)),((pyAdd(pyAt(n1,1),pyAt(n2,1)))*(0.5))]);
([A,B]=[add(S,n1,width),add(S,n1,(-width))]);
([C,D]=[add(E,m,((width)*(0.76))),add(E,m,(((-width))*(0.76)))]);
([J,K]=[add(W,n2,((width)*(0.51))),add(W,n2,(((-width))*(0.51)))]);
(d=("M"+fmt(f(A),"")+" Q"+fmt(f(C),"")+" "+fmt(f(J),"")+" L"+fmt(f(K),"")+" Q"+fmt(f(D),"")+" "+fmt(f(B),"")+" Q"+fmt(f(S),"")+" "+fmt(f(A),"")+"Z"));
(sleeve=("<path d=\""+fmt(d,"")+"\" fill=\""+fmt(fill,"")+"\"/><path d=\"M"+fmt(f(add(S,n1,(((-width))*(0.68)))),"")+" Q"+fmt(f(add(E,m,(((-width))*(0.5)))),"")+" "+fmt(f(add(W,n2,(((-width))*(0.34)))),"")+"\" stroke=\"#664d42\" stroke-opacity=\".05\" stroke-width=\"1.8\" fill=\"none\"/>"));
(angle=((degrees(Math.atan2(((pyAt(W,1))-(pyAt(E,1))),((pyAt(W,0))-(pyAt(E,0))))))-(90)));
(sz=((width)/(25)));
(hand=("<g transform=\"translate("+fmt(f(W),"")+") rotate("+fmt(angle,(".2f"))+") scale("+fmt(sz,(".3f"))+")\"><path d=\"M-12 -4Q-14 2 -18 10Q-21 16 -15 17L-10 13L-9 22Q-7 28 -2 26Q1 29 5 26Q10 28 13 24Q18 23 17 15L12 -4Q0 0 -12 -4Z\" fill=\""+fmt(skin,"")+"\"/><path d=\"M-3 22L-3 26M4 21L4 25M11 19L12 24\" stroke=\"#a26d59\" stroke-opacity=\".45\" stroke-width=\"1\" fill=\"none\" stroke-linecap=\"round\"/></g>"));
// Open the fingers as Mama turns her palm toward the viewer.
if(gesture>0){
 const spread=gesture*7;
 const palm='M-12 -5Q-15 0 -14 7L'+(-19-spread)+' 14q-3 5 2 6l9 -4L-8 '+(23+spread)+'q4 6 8 0q4 7 8 -1q6 4 8 -3l2 -12Q17 -1 12 -5Z';
 hand='<g transform="translate('+f(W)+') rotate('+(angle+gesture*19)+') scale('+sz+')"><path d="'+palm+'" fill="'+skin+'"/><path d="M0 18v7M8 17v7M-6 7Q0 4 9 11" fill="none" stroke="#a26d59" stroke-opacity=".42"/></g>';
}
return [sleeve,hand];
}
slide=.87*r(t,4.54,5.49)+.13*r(t,5.87,6.22);
(withdraw=r(t,6.27,7.12));
(cupx=(((-0.11))-(((0.04)*(slide)))));
(cupz=((1.02)-(((0.21)*(slide)))));
for([x,z,kind] of actors){
(k=sc(x,1.46,z,480));
([ax,ay]=p(x,1.52,z));
(ox=((ax)-(((180)*(k)))));
(oy=((ay)-(((35)*(k)))));
if(((kind==="mama"))){
(fill=("url(#m23-armcloth)"));
(skin=("url(#m23"+fmt(i,"")+"-skin)"));
(asset=pyAt(AS,i));
(stops="<stop stop-color=\"#c2a587\"/><stop offset=\".54\" stop-color=\"#ad8c6c\"/><stop offset=\"1\" stop-color=\"#8c7058\"/>");
(asset=pyReplace(asset,("fill=\"url(#m23"+fmt(i,"")+"-cloth)\""),"fill=\"url(#m23-localcloth)\""));
(asset=pyAdd(("<defs><linearGradient id=\"m23-localcloth\" gradientUnits=\"userSpaceOnUse\" x1=\"30\" y1=\"250\" x2=\"335\" y2=\"505\">"+fmt(stops,"")+"</linearGradient></defs>"),asset));
s=pyAdd(s,("<defs><linearGradient id=\"m23-armcloth\" gradientUnits=\"userSpaceOnUse\" x1=\""+fmt(pyAdd(ox,((30)*(k))),(".3f"))+"\" y1=\""+fmt(pyAdd(oy,((250)*(k))),(".3f"))+"\" x2=\""+fmt(pyAdd(ox,((335)*(k))),(".3f"))+"\" y2=\""+fmt(pyAdd(oy,((505)*(k))),(".3f"))+"\">"+fmt(stops,"")+"</linearGradient></defs>"));
(S1=[pyAdd(ox,((95)*(k))),pyAdd(oy,((305)*(k)))]);
(S2=[pyAdd(ox,((265)*(k))),pyAdd(oy,((305)*(k)))]);
([X,Y]=p(((cupx)-(0.072)),0.79,pyAdd(cupz,0.035)));
([rx,ry]=p(((x)-(0.19)),0.79,((z)-(0.18))));
(W1=[pyAdd(X,((((rx)-(X)))*(withdraw))),pyAdd(Y,((((ry)-(Y)))*(withdraw)))]);
(E1=[((pyAt(S1,0))-(((34)*(k)))),pyAdd(pyAt(S1,1),((82)*(k)))]);
g=r(t,10.72,11.96)*(1-r(t,14.05,15.04));
(base=p(pyAdd(x,0.19),0.79,((z)-(0.18))));
(W2=[pyAdd(pyAt(base,0),((((-52)*(k)))*(g))),((pyAt(base,1))-(((((70)*(k)))*(g))))]);
(E2=[pyAdd(pyAt(S2,0),((18)*(k))),pyAdd(pyAt(S2,1),((100)*(k)))]);
([a1,h1]=arm(S1,E1,W1,((31)*(k)),fill,skin));
([a2,h2]=arm(S2,E2,W2,((29)*(k)),fill,skin,g));
layers.push(`<g transform="translate(${ox} ${oy}) scale(${k})">${asset}</g>`);
hands.push([pyAdd(a1,h1),pyAdd(a2,h2)]);
}else{
(kk=((k)*(1.3)));
(center=[ax,pyAdd(ay,((102)*(k)))]);
(respond=((r(t,8.0,9.1))*(((1)-(r(t,11.1,12.0))))));
(nod=((4)*(pulses(t,[[8.9,0.4,1],[13.0,0.48,1]]))));
(look=(-0.9));
(face=pyReplace(pyReplace(v.b.old.face("aunt",t,0.25,pulses(t,[[8.5,0.2,0.35],[8.94,0.22,0.4],[9.38,0.18,0.35]]),look),"url(#hijab)","url(#aunt23)"),"#d0d3b9","#c8b4cf"));
layers.push(("<g transform=\"translate("+fmt(pyAt(center,0),(".2f"))+" "+fmt(pyAdd(pyAt(center,1),nod),(".2f"))+") scale("+fmt(kk,(".4f"))+")\"><path d=\"M-27 83Q-65 86-78 112Q-91 155-78 263H80Q91 154 78 112Q65 86 27 83Z\" fill=\"url(#aunt23)\"/>"+fmt(face,"")+"</g>"));
(S1=[((ax)-(((59)*(kk)))),pyAdd(pyAt(center,1),((117)*(kk)))]);
(S2=[pyAdd(ax,((59)*(kk))),pyAdd(pyAt(center,1),((117)*(kk)))]);
(W1=p(((x)-(0.12)),0.79,((z)-(0.25))));
(W2=p(pyAdd(x,0.14),0.79,((z)-(0.19))));
(W1=[((pyAt(W1,0))-(((((30)*(kk)))*(respond)))),((pyAt(W1,1))-(((((42)*(kk)))*(respond))))]);
([a1,h1]=arm(S1,[((pyAt(S1,0))-(((10)*(kk)))),pyAdd(pyAt(S1,1),((58)*(kk)))],W1,((21)*(kk)),"url(#aunt23)","url(#skin23)"));
([a2,h2]=arm(S2,[pyAdd(pyAt(S2,0),((12)*(kk))),pyAdd(pyAt(S2,1),((62)*(kk)))],W2,((21)*(kk)),"url(#aunt23)","url(#skin23)"));
// Each sleeve is emitted only in the hands pass, connected at the shoulder.
hands.push([pyAdd(a1,h1),pyAdd(a2,h2)]);
}
}
const closeFocus=1-r(t,2.02,3.65)+r(t,19.88,21.1)*(1-r(t,21.8,23.85));
s=softenRoom(s,1.15+closeFocus*1.55);
s+=layers.join("");
const auntFocus=r(t,8.78,10.52)*(1-r(t,11.07,13.24));
s+=windowLight(p(-.12+.81*auntFocus,1.43,1.32+.11*auntFocus),(.055+.05*r(t,5.65,7.4))*(1-.65*closeFocus));
s=pyAdd(s,pyAdd(box((-0.79),(-0.72),0,0.72,0.33,0.41,"#795138","#68432e","#a2714b"),box(1.0,1.07,0,0.72,0.33,0.41,"#795138","#68432e","#a2714b")));
s=pyAdd(s,box((-0.85),1.13,0.715,0.76,0.26,1.13,"#895b3d","#714a34","url(#table24)"));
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
for(pair of hands){
s=pyAdd(s,(pair).join(""));
}
s+=cup(cupx,cupz)+cup(.68,1.01,-1);
s=pyAdd(s,pyAdd(pyAdd(pyAdd(pyAdd(ground(0.45,0.76,0.875,0.105,0.095,0.36),poly(ring(0.44,0.761,0.88,0.088,0.088),"#bda78d")),poly(ring(0.44,0.768,0.88,0.087,0.087),"#e9ddc6")),poly(ring(0.44,0.77,0.88,0.075,0.075),"#f6ebd7")),poly(ring(0.44,0.771,0.88,0.059,0.059),"#e5d4b9")));
for([dx,dz] of [[(-0.03),(-0.02)],[0.03,(-0.025)],[0,0.025]]){
s=pyAdd(s,pyAdd(pyAdd(ground(pyAdd(0.44,dx),0.771,pyAdd(0.88,dz),0.025,0.02,0.28),poly(ring(pyAdd(0.44,dx),0.777,pyAdd(0.88,dz),0.024,0.018),"#9c6438")),poly(ring(pyAdd(0.44,dx),0.783,pyAdd(0.88,dz),0.023,0.017),"#d2a064")));
}
(put=r(t,2.05,3.35));
(px=(((-0.053))-(((0.037)*(put)))));
(py=((1.048)-(((0.28)*(put)))));
(pz=pyAdd(0.255,((0.125)*(put))));
(ang=((1.13)*(((1)-(put)))));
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
(grip=((1)-(r(t,3.35,3.7))));
(touch=r(t,3.27,3.35));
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
s=pyAdd(s,("<g transform=\""+fmt(g,"")+"\"><path d=\""+fmt(sleeve,"")+"\" fill=\"url(#sleeve23)\"/><path d=\""+fmt(cuff,"")+"\" fill=\"#b87d6d\"/><path d=\""+fmt(palm,"")+"\" fill=\"url(#skin23)\"/><path d=\""+fmt(fold,"")+"\" fill=\"none\" stroke=\"#ae7c65\" stroke-width=\"1.25\" stroke-linecap=\"round\" opacity=\".42\"/></g>"));
}
}
(perimeter=rr(60,114.5,13.5));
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
(screen=((1)-(r(t,1.89,2.09))));
if(((screen<1))){
s=pyAdd(s,pyAdd(pyAdd(("<g opacity=\""+fmt(((1)-(screen)),(".4f"))+"\">"),shape(rr(54.5,109.2,10.5),(-0.00028),"#263941")),"</g>"));
}
(cen=P(0,0,(-0.00035)));
(U=P(60,0,(-0.00035)));
(V=P(0,113,(-0.00035)));
(axx=((((pyAt(U,0))-(pyAt(cen,0))))/(60)));
(axy=((((pyAt(U,1))-(pyAt(cen,1))))/(60)));
(bxx=((((pyAt(V,0))-(pyAt(cen,0))))/(113)));
(bxy=((((pyAt(V,1))-(pyAt(cen,1))))/(113)));
s=pyAdd(s,("<g opacity=\""+fmt(screen,(".4f"))+"\" transform=\"matrix("+fmt(axx,(".6f"))+" "+fmt(axy,(".6f"))+" "+fmt(bxx,(".6f"))+" "+fmt(bxy,(".6f"))+" "+fmt(pyAt(cen,0),(".2f"))+" "+fmt(pyAt(cen,1),(".2f"))+")\">"));
s=pyAdd(s,"<rect x=\"-11\" y=\"-99\" width=\"22\" height=\"3.2\" rx=\"1.6\" fill=\"#6c7f87\"/>\n <circle cx=\"0\" cy=\"-49\" r=\"17\" fill=\"#618f83\"/><path d=\"M-8-49L-3-44L8-56\" fill=\"none\" stroke=\"#ffffff\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>\n <text x=\"0\" y=\"-18\" font-family=\"sans-serif\" font-size=\"9.2\" font-weight=\"bold\" fill=\"#344751\" text-anchor=\"middle\">Transfer berhasil</text><text x=\"0\" y=\"0\" font-family=\"sans-serif\" font-size=\"10.6\" fill=\"#55656a\" text-anchor=\"middle\">Mama</text>\n <path d=\"M-33 17H33M-33 24H16\" stroke=\"#c8d1d0\" stroke-width=\"1.2\"/>\n <rect x=\"-31\" y=\"60\" width=\"62\" height=\"17\" rx=\"5\" fill=\"#cbdde0\"/>\n <text x=\"0\" y=\"71.5\" font-size=\"8.5\" font-family=\"sans-serif\" text-anchor=\"middle\" fill=\"#4b6570\">Selesai</text></g>");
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
// First accept the tea, then touch the handle again at the last question.
const accept=r(t,6.49,7.51)*(1-r(t,8.43,9.27));
const doubt=r(t,19.82,20.95)*(1-r(t,21.96,23.34));
const rub=r(t,20.92,21.37)-r(t,21.49,21.96);
reach=accept+doubt;
[handx,handy]=p(cupx+.079,.811,cupz);
hx=430+(handx-430)*reach;
hy=1080+(handy-1080)*reach;
if(reach>.001){
 const size=Math.min(1.22,Math.max(.86,sc(cupx,.811,cupz)/950));
 const touch=5*rub;
 s+=`<g transform="translate(${hx} ${hy}) scale(${size})">
 <path d="M37 62Q77 125 253 440L369 448Q184 128 82 24Q65 31 37 62Z" fill="url(#sleeve23)"/>
 <path d="M39 64Q14 56 9 39Q1 31 6 24Q0 20 4 12Q-2 7 5 2Q17 -7 31 -5Q50 -5 63 12L82 26Q67 57 39 64Z" fill="url(#skin23)"/>
 <path d="M6 12Q16 7 27 12M7 23Q14 19 23 23M12 34Q19 30 28 34" stroke="#ac705a" opacity=".52" stroke-linecap="round" stroke-width="1.6" fill="none"/>
 <path d="M52 16Q40 ${-19-touch} 7 ${-15-touch}Q-13 ${-12-touch} -5 ${1-touch}Q-1 ${7-touch} 10 ${5-touch}Q24 4 31 19" fill="url(#skin23)"/>
 <path d="M-1 ${-10-touch}Q8 ${-14-touch} 13 ${-7-touch}Q12 ${1-touch} 2 ${-1-touch}Z" fill="#edbaa1"/>
 <path d="M37 65Q68 57 84 25" stroke="#624939" stroke-width="2" opacity=".26" fill="none"/>
 </g>`;
}
return s;
}
export {pulses,world};
