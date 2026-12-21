import {softArm,groundedArm} from './softArm.mjs';
import {skinPalette,handSkinDefs,hijabFields,assignHijab,splitHijabFront} from './character-material.mjs';
import {softenRoom,emotionalWindow,emotionalReceiver,tableMaterial,foldedNapkin,fabricVolume,tissueHolder} from './depth.mjs';
import {familyPhoto} from './familyPhoto.mjs';
import {pyAdd,pyMod,pyRound,pyMax,pyMin,pyLen,pySum,pyIndex,pyAt,pySlice,pyIn,pyRange,pyZip,pyEnumerate,pyMap,pyReversed,pySet,pySorted,degrees,fmt,pyReplace,replaceTorso,ease} from "./math.mjs";
import * as b from "./props.mjs"; import * as old from "./face.mjs"; import {mama} from "./mama.mjs"; const r=b.r;
const FOCAL=470.0;
const CX=270.0;
const CY=365.0;
const NEAR=0.075;
const TABLE=[-0.91, 1.34, 0.76, 6.08, 6.96];
const ACTORS=[[-0.51, "mama"], [0.23, "sibling"], [0.97, "aunt"]];
const UNITS={"mama": 650.0, "sibling": 485.0, "aunt": 550.0};
const HEAD_Y=1.28;
const HEAD_Z=7.16;
// Jaw movement follows the two recorded lines, not the narrator.
const memoryJaw = [0.0, 0.064, 0.268, 0.511, 0.632, 0.568, 0.405, 0.214, 0.228, 0.363, 0.549, 0.749, 0.71, 0.61, 0.463, 0.275, 0.182, 0.176, 0.289, 0.616, 0.702, 0.699, 0.665, 0.772, 0.793, 0.716, 0.523, 0.388, 0.376, 0.45, 0.56, 0.556, 0.507, 0.454, 0.54, 0.644, 0.679, 0.608, 0.459, 0.263, 0.091, 0.021, 0.007, 0.001, 0.002, 0.004, 0.002, 0.001, 0.006, 0.065, 0.278, 0.495, 0.623, 0.581, 0.563, 0.558, 0.547, 0.432, 0.268, 0.098, 0.076, 0.248, 0.461, 0.653, 0.705, 0.716, 0.691, 0.63, 0.742, 0.813, 0.84, 0.84, 0.84, 0.84, 0.839, 0.833, 0.769, 0.613, 0.333, 0.125, 0.026, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
const lebaranJaw = [0.0, 0.025, 0.049, 0.185, 0.33, 0.505, 0.684, 0.704, 0.678, 0.647, 0.614, 0.6, 0.598, 0.629, 0.688, 0.742, 0.791, 0.818, 0.811, 0.789, 0.735, 0.697, 0.704, 0.716, 0.755, 0.787, 0.759, 0.73, 0.706, 0.681, 0.431, 0.169, 0.138, 0.14, 0.336, 0.579, 0.602, 0.543, 0.525, 0.53, 0.567, 0.627, 0.54, 0.307, 0.153, 0.108, 0.137, 0.302, 0.459, 0.599, 0.711, 0.717, 0.72, 0.697, 0.673, 0.63, 0.587, 0.506, 0.424, 0.392, 0.366, 0.513, 0.697, 0.769, 0.804, 0.779, 0.726, 0.691, 0.669, 0.643, 0.614, 0.533, 0.389, 0.268, 0.184, 0.114, 0.075, 0.041, 0.022, 0.006, 0.003, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.009, 0.043, 0.139, 0.321, 0.508, 0.698, 0.747, 0.734, 0.676, 0.609, 0.702, 0.787, 0.786, 0.754, 0.629, 0.501, 0.368, 0.301, 0.291, 0.428, 0.636, 0.659, 0.639, 0.635, 0.639, 0.717, 0.76, 0.683, 0.558, 0.353, 0.273, 0.312, 0.435, 0.603, 0.535, 0.404, 0.238, 0.086, 0.149, 0.249, 0.487, 0.644, 0.648, 0.574, 0.419, 0.338, 0.302, 0.395, 0.528, 0.663, 0.793, 0.805, 0.804, 0.739, 0.665, 0.574, 0.44, 0.257, 0.131, 0.044, 0.013, 0.001, 0.0, 0.0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
const v={old,AS:new Proxy({}, {get:(_,id)=>{const i=Number(id);
if(i>=10000){
 const f=i-10000,t=f/30,memory=t<11;
 const avert=r(t,10.34,10.84),avertHead=r(t,10.43,10.94),interject=r(t,32.25,33.8);
 const compare=r(t,38.22,39.2)*(1-r(t,40.75,41.55));
 const speak=(memory?memoryJaw[f-225]:lebaranJaw[f-1065])??0;
 // Pilot S01: attention leads the head, then the accusation lands; preserve recorded jaw envelope.
 const engage=r(t,6.54,7.08)*(1-r(t,10.34,10.93));
 const stern=r(t,7.08,7.42)*(1-r(t,9.93,10.4));
 const settle=r(t,10.1,10.65);
 const emph=r(t,7.6,7.94)*(1-r(t,8.2,8.58))+.42*r(t,9.16,9.52)*(1-r(t,9.76,10.03)); const social=r(t,34.4,35.45)*(1-r(t,40.92,42.05));
 return mama({id:'m16'+f,person:'mama',hair:'bun',mood:'neutral',
 skin:skinPalette('mom')[1],hairColor:'#4b3d35',shirt:memory?'#a08868':'#8f806b',
 tilt:memory?-1-1.7*stern-3*avertHead:-1+1.5*interject-2.4*compare,turn:memory?-8+7*engage-9*avertHead:5+5*interject+11*compare,
 gaze:memory?-.12+.12*engage-.71*avert:.30+.48*interject+.24*compare-.30*r(t,41.5,42.5),
 depth:.95,blink:memory?(1-old.blink(t,.2))*(1-.93*stern):1-old.blink(t,.2),nod:memory?1.1*emph-1.2*settle:2.2*r(t,35.45,36.35)*(1-r(t,37,37.6)),breath:.08,sway:0,performance:memory?{engage,stern,settle,quietClose:true}:{engage:.35+.45*social,stern:.78*social,warmth:.18*(1-social),quietClose:true}},speak,memory ? .14+.47*stern+.1*settle : .25*social)
}
const t=i/30,u=r(t,8.7,10.5),speak=[[9.4,.2,.45],[10,.18,.42],[10.6,.21,.55],[11.2,.2,.4],[11.9,.24,.48],[12.5,.2,.4],[13.3,.22,.52],[14,.19,.35]].reduce((s,[c,w,a])=>s+Math.max(0,1-Math.abs(t-c)/w)*a,0);return mama({id:`m14${i}`,person:'mama',hair:'bun',mood:'neutral',skin:skinPalette('mom')[1],hairColor:'#4b3d35',shirt:'#a08868',tilt:-1+2*u,turn:16*u,gaze:-.15+1.05*u,depth:.95,blink:1-old.blink(t,.2),nod:0,breath:0,sway:0},Math.min(.85,speak),0)}})};

function sleeve18(S,E,W,side,fill,kind,gesture=0){
 const radius=kind==='mama'?31:23;
 return softArm(S,E,W,radius,'url(#'+fill+')','url(#skin12)',side,gesture).join('');
}
/** S01 pilot: stable shoulder, tapered sleeve, relaxed/tense palm at the same wrist anchor.
    Shadow remains on the table receiver in room(), never behind the caption. */
function memoryArm(S,E,W,C,side,fill,local,finish=false){
 const tension=r(local,2.19,2.58)*(1-r(local,4.93,5.4));
 return groundedArm(S,E,W,C,finish?33:31,'url(#'+fill+')','url(#hand-mama-a)',side,tension,0);
}
function familyArm(S,E,W,C,side,fill,r0,lift=0){
 return groundedArm(S,E,W,C,r0,'url(#'+fill+')','url(#hand-'+fill.replace('shared18-','')+'-a)',side,.08,lift);
}
function familyPortrait(raw,kind,angle=0){
 const id='s03-'+kind+'-',hair='#4c4038',base=kind==='aunt'?'#c9987f':'#d0a087';
 const field=(name,cx,cy,r,colors)=>'<radialGradient id="'+id+name+'" gradientUnits="userSpaceOnUse" cx="'+cx+'" cy="'+cy+'" r="'+r+'" gradientTransform="rotate('+(-angle).toFixed(2)+' 0 0)">'+colors.map((c,i)=>'<stop offset="'+[0,.36,.68,1][i]+'" stop-color="'+c+'"/>').join('')+'</radialGradient>';
 const defs=field('hair',-33,-53,113,['#776353','#625044',hair,'#342d2b'])+field('skin',-28,-22,112,['#e4bb9f','#dcb094',base,'#ad7d69'])+field('neck',-18,58,58,['#d9ae92',base,'#b98b74','#956d5e'])+hijabFields(id,'pink',angle);
 raw=raw.replace(/<path[^>]*stroke="#(?:b0a08b|9e7d64|d0d3b9)"[^>]*\/>/g,'').replaceAll('fill="url(#hair)"','fill="url(#'+id+'hair)"').replaceAll('fill="url(#skin2)"','fill="url(#'+id+'skin)"').replaceAll('fill="url(#skin)"','fill="url(#'+id+'neck)"').replaceAll('fill="url(#hijab)"','fill="url(#'+id+'hijab)"').replace(/stroke-opacity=".85"/g,'stroke-opacity=".70"').replace(/stroke-opacity=".61"/g,'stroke-opacity=".48"');
 return '<defs>'+defs+'</defs>'+assignHijab(raw,id);
}
function person(x,y,kind,t,mode,local){
let cloth,look,sp,talk;
(cloth=pyAdd("shared18-",kind));
if(((kind==="aunt"))){
(talk=(((mode==="family"))?((r(local,0.7,1.4))*(((1)-(r(local,5.4,6.2))))):0));
(sp=((pySum((()=>{const __out=[];for(const c of [1,1.45,1.9,2.4,3,3.55,4.1,4.6,5.05]){__out.push(((pyMax(0,((1)-(((Math.abs(((local)-(c))))/(0.2))))))*(0.66)));}return __out;})()))*(talk)));
(look=mode==="family"?-.06-.78*r(local,5.48,6.28)+.35*r(local,13.45,14.88):-.75);
}else{
(sp=0);
(look=mode==="family"?-.12-.72*r(local,5.53,6.35)+.48*r(local,12.4,13.8)-.55*r(local,14.1,15.3):-.35-.35*r(local,6.1,7.2)+.62*r(local,12.4,13.8)-.45*r(local,14.1,15.3));
}
const bodyPath='M-27 83Q-67 86-79 111Q-93 141-82 402H82Q93 141 79 111Q67 86 27 83Z';
const faceMarkup=v.old.face(kind,pyAdd(t,local),mode==="family"&&kind==="aunt"?.50*(1-r(local,5.9,8.4)):mode==="family"?-.19*r(local,12.25,13.7):0,sp,look,{focus:.25+.55*r(local,1,3),tension:kind==="aunt"?.29*r(local,6,7.9):.43*r(local,12.2,13.7)*(1-r(local,15.5,17.6)),warmth:kind==="aunt"?.48*(1-r(local,5.9,8.4)):.11});
if(mode==="family"){
 const angle=kind==="aunt"?2.2*r(local,.7,2.4)-4.5*r(local,5.48,6.48):-3.0*r(local,5.53,6.48)+4.1*r(local,12.4,14.8);
 const clip='s03-body-'+kind;
 return '<g transform="translate('+fmt(x,"")+' '+fmt(y,"") +')"><defs><clipPath id="'+clip+'"><path d="'+bodyPath+'"/></clipPath></defs><path d="'+bodyPath+'" fill="url(#'+cloth+')"/><g clip-path="url(#'+clip+')"><ellipse cx="-16" cy="168" rx="40" ry="102" fill="url(#s03-fabriclight)"/><ellipse cx="26" cy="202" rx="32" ry="109" fill="url(#s03-fabricshade)"/><ellipse cx="0" cy="82" rx="35" ry="18" fill="url(#s03-fabricshade)" opacity=".6"/></g><g transform="rotate('+angle.toFixed(2)+' 0 48)">'+familyPortrait(faceMarkup,kind,angle)+'</g></g>';
}
return ("<g transform=\"translate("+fmt(x,"")+" "+fmt(y,"")+")\"><path d=\"M-27 83Q-67 86-79 111Q-93 141-82 402H82Q93 141 79 111Q67 86 27 83Z\" fill=\"url(#"+fmt(cloth,"")+")\"/>"+fmt(v.old.face(kind,pyAdd(t,local),mode==="family"&&kind==="aunt" ? .56*(1-r(local,8,11)):0,sp,look,{focus:.25+.55*r(local,1,3),tension:.34*r(local,8.7,10.3)*(1-r(local,14.5,16)),warmth:kind==="aunt"?.36*(1-r(local,7.8,10.5)):.12}),"")+"</g>");
}
function run_pos(t){
let a,b,keys,m,n,u,x,y;
(keys=[[2.5,0.05,0],[3.65,0.38,0.55],[5.85,3.35,1.85],[7.25,5.15,0.85],[8.1,5.48,0]]);
if(((t<=pyAt(pyAt(keys,0),0)))){
return pyAt(pyAt(keys,0),1);
}
if(((t>=pyAt(pyAt(keys,(-1)),0)))){
return pyAt(pyAt(keys,(-1)),1);
}
for([[a,x,m],[b,y,n]] of pyZip(keys,pySlice(keys,1,null,null))){
if(((a<=t)&&(t<=b))){
(u=((((t)-(a)))/(((b)-(a)))));
return pyAdd(pyAdd(pyAdd(((pyAdd(((((2)*(((u)**(3)))))-(((((3)*(u)))*(u)))),1))*(x)),((((pyAdd(((((u)**(3)))-(((((2)*(u)))*(u)))),u))*(((b)-(a)))))*(m))),((pyAdd((((-2))*(((u)**(3)))),((((3)*(u)))*(u))))*(y))),((((((((u)**(3)))-(((u)*(u)))))*(((b)-(a)))))*(n)));
}
}
}
function run_weight(t){
return ((r(t,3.4,4.1))*(((1)-(r(t,7.15,8.1)))));
}
function room(t,mode="study",local=0,idx=null,era=null,shot=null){
let E,S,W,X,Y,a,adult,asset,ax,bob,body,c,cloth,col,colors,dx,dy,dz,eye,fill,focal,g,h,j,k,kind,lx,lz,ph,pitch,pts,px,pz,roll,row,s,sc,shade,side,ty,wx,wy,x,x0,x1,xcam,xx,y,yaw,yy,z,z0,z1,zcam;
(adult=(((era===null))?((t>=5.85)):era));
(eye=((pyAdd(1.34,((0.24)*(r(t,5.35,6.35)))))-(((0.35)*(r(t,13.0,14.9))))));
(zcam=run_pos(t));
(xcam=pyAdd(pyAdd((-0.83),((0.83)*(r(t,2.45,3.65)))),((0.23)*(r(t,9.8,14.5)))));
(pitch=((0.24)*(((1)-(r(t,1.5,2.8))))));
(yaw=0.0);
(bob=0.0);
if(((mode==="study"))){
(a=run_weight(t));
(ph=((((((2)*(Math.PI)))*(3.15)))*(((t)-(3.4)))));
xcam=pyAdd(xcam,((((0.018)*(a)))*(Math.sin(((ph)/(2))))));
(yaw=((((0.012)*(a)))*(Math.sin(pyAdd(((ph)/(2)),0.45)))));
eye=pyAdd(eye,((a)*(pyAdd(((0.017)*(Math.sin(ph))),((0.004)*(Math.sin(pyAdd(((2)*(ph)),0.8))))))));
pitch=pyAdd(pitch,((((0.009)*(a)))*(Math.cos(ph))));
}
if(((mode==="memory"))){
(eye=1.29);
(zcam=5.63);
(xcam=(-0.51));
(pitch=0.063);
(yaw=0);
}
if(((mode==="family"))){
(eye=1.23);
(zcam=5.48);
(xcam=0.23);
// One seated subjective view. Aunt and sibling reaction motivates a short head turn to Mama; fixed focal and world anchors.
const gazeEase=(a,b)=>{const u=Math.max(0,Math.min(1,(local-a)/(b-a)));return u*u*u*(u*(u*6-15)+10)};
(yaw=.185*gazeEase(.22,1.56)-.380*gazeEase(5.75,6.72)+.019*gazeEase(12.25,13.25));
// Two restrained nods, then the eyes drop to the lap.
const nod=(a)=>r(local,a,a+.22)*(1-r(local,a+.22,a+.46));
pitch=.045+.29*(1-gazeEase(.12,1.55))+.045*gazeEase(15.28,18.65)+.004*nod(15.62)+.003*nod(16.19);
}
(focal=mode==="memory"?850.0:mode==="family"?690:FOCAL);
// Isolated candidate camera parameters; preserve legacy default room() when absent.
const finish=mode==="memory"&&shot?.finish===true;
if(mode==="memory"&&shot){focal=shot.focal??focal;pitch=shot.pitch??pitch;xcam=shot.xcam??xcam;eye=shot.eye??eye;zcam=shot.zcam??zcam;yaw=shot.yaw??yaw;}
function coords(x,y,z){
let X,Y,Z,u,v;
(X=((x)-(xcam)));
(Y=((y)-(eye)));
(Z=((z)-(zcam)));
(u=((((Math.cos(yaw))*(X)))-(((Math.sin(yaw))*(Z)))));
(v=pyAdd(((Math.sin(yaw))*(X)),((Math.cos(yaw))*(Z))));
return [u,pyAdd(((Math.cos(pitch))*(Y)),((Math.sin(pitch))*(v))),((((Math.cos(pitch))*(v)))-(((Math.sin(pitch))*(Y))))];
}
function screen(q){
let X,Y,Z;
([X,Y,Z]=q);
return [pyAdd(CX,((((focal)*(X)))/(Z))),((CY)-(((((focal)*(Y)))/(Z))))];
}
function p(x,y,z){
let q;
(q=coords(x,y,z));
if(((pyAt(q,2)<=NEAR))){
throw Error(["point behind camera",x,y,z,t,mode,q]);
}
return screen(q);
}
function scale_at(x,y,z,units){
return ((((focal)/(pyAt(coords(x,y,z),2))))/(units));
}
function poly(pts,fill,stroke="none",sw=1){
let a,arr,c,cl,u;
(arr=(()=>{const __out=[];for(const pt of pts){__out.push(coords(...pt));}return __out;})());
(cl=[]);
for([a,c] of pyZip(arr,pyAdd(pySlice(arr,1,null,null),pySlice(arr,null,1,null)))){
if(((pyAt(a,2)>=NEAR))){
cl.push(a);
}
if(((((pyAt(a,2)>=NEAR))!==((pyAt(c,2)>=NEAR))))){
(u=((((NEAR)-(pyAt(a,2))))/(((pyAt(c,2))-(pyAt(a,2))))));
cl.push(Array.from((()=>{const __out=[];for(const j of pyRange(3)){__out.push(pyAdd(pyAt(a,j),((u)*(((pyAt(c,j))-(pyAt(a,j)))))));}return __out;})()));
}
}
if(((pyLen(cl)<3))){
return "";
}
return pyAdd(pyAdd("<polygon points=\"",((()=>{const __out=[];for(const [x,y] of pyMap(screen,cl)){__out.push((fmt(x,(".2f"))+","+fmt(y,(".2f"))));}return __out;})()).join(" ")),("\" fill=\""+fmt(fill,"")+"\" stroke=\""+fmt(stroke,"")+"\" stroke-width=\""+fmt(sw,"")+"\"/>"));
}
function ring(x,y,z,rx,rz){
return (()=>{const __out=[];for(const i of pyRange(32)){__out.push([pyAdd(x,((rx)*(Math.cos(((((i)*((2*Math.PI))))/(32)))))),y,pyAdd(z,((rz)*(Math.sin(((((i)*((2*Math.PI))))/(32))))))]);}return __out;})();
}
function ground(x,y,z,rx,rz){
return pyAdd(poly(ring(pyAdd(x,0.014),pyAdd(y,0.001),pyAdd(z,0.011),((rx)*(1.4)),((rz)*(1.25))),"url(#contact12)"),poly(ring(x,pyAdd(y,0.002),z,rx,rz),"url(#contact12)"));
}
function cup_at(x,z){
let bottom,high,hx,hy,k,low,pt,pts,q,rad,rim,top,y;
(y=pyAt(TABLE,2));
(rad=0.044);
(top=pyAdd(y,0.085));
(bottom=ring(x,y,z,0.033,0.033));
(rim=ring(x,top,z,rad,rad));
(q=poly(ring(x,pyAdd(y,0.001),z,0.063,0.06),"url(#contact12)"));
([hx,hy]=p(pyAdd(x,0.041),((top)-(0.025)),z));
(k=scale_at(x,top,z,1));
q=pyAdd(q,("<path d=\"M"+fmt(hx,(".2f"))+" "+fmt(hy,(".2f"))+" q"+fmt(((k)*(0.048)),(".2f"))+" "+fmt((((-k))*(0.026)),(".2f"))+" "+fmt(((k)*(0.046)),(".2f"))+" "+fmt(((k)*(0.012)),(".2f"))+" q0 "+fmt(((k)*(0.03)),(".2f"))+" "+fmt((((-k))*(0.046)),(".2f"))+" "+fmt(((k)*(0.029)),(".2f"))+"\" fill=\"none\" stroke=\"#cbbba3\" stroke-width=\""+fmt(((k)*(0.009)),(".2f"))+"\" stroke-linecap=\"round\"/>"));
(pts=pySorted(pySet((()=>{const __out=[];for(const pt of pyAdd(rim,bottom)){__out.push(Array.from(screen(coords(...pt))));}return __out;})())));
function cross(o,a,b){
return ((((((pyAt(a,0))-(pyAt(o,0))))*(((pyAt(b,1))-(pyAt(o,1))))))-(((((pyAt(a,1))-(pyAt(o,1))))*(((pyAt(b,0))-(pyAt(o,0)))))));
}
(low=[]);
(high=[]);
for(pt of pts){
while((((pyLen(low)>=2))&&((cross(pyAt(low,(-2)),pyAt(low,(-1)),pt)<=0)))){low.pop();}
low.push(pt);
}
for(pt of pyReversed(pts)){
while((((pyLen(high)>=2))&&((cross(pyAt(high,(-2)),pyAt(high,(-1)),pt)<=0)))){high.pop();}
high.push(pt);
}
q=pyAdd(q,pyAdd(pyAdd("<polygon points=\"",((()=>{const __out=[];for(const [a,b] of pyAdd(pySlice(low,null,(-1),null),pySlice(high,null,(-1),null))){__out.push((fmt(a,(".2f"))+","+fmt(b,(".2f"))));}return __out;})()).join(" ")),"\" fill=\"url(#cup12)\"/>"));
q=pyAdd(q,pyAdd(poly(rim,mode==="family"?"url(#s03-ceramic)":"#fff4df"),poly(ring(x,((top)-(0.001)),z,0.036,0.036),mode==="family"?"url(#s03-coffee)":"#906345")));
return q;
}
(s="<rect width=\"540\" height=\"960\" fill=\"#e9dfcf\"/>");
s+='<defs>'+handSkinDefs('hand-mama-a','mom')+handSkinDefs('hand-sibling-a','brother')+handSkinDefs('hand-aunt-a','aunt')+'</defs>';
if(mode==="family")s+='<defs><radialGradient id="s03-fabriclight"><stop stop-color="#e7c5a2" stop-opacity=".24"/><stop offset=".52" stop-color="#e7c5a2" stop-opacity=".08"/><stop offset="1" stop-color="#e7c5a2" stop-opacity="0"/></radialGradient><radialGradient id="s03-fabricshade"><stop stop-color="#3e4246" stop-opacity=".24"/><stop offset=".5" stop-color="#3e4246" stop-opacity=".07"/><stop offset="1" stop-color="#3e4246" stop-opacity="0"/></radialGradient><linearGradient id="s03-wood" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#bca182"/><stop offset=".48" stop-color="#a98a69"/><stop offset="1" stop-color="#856a50"/></linearGradient><linearGradient id="s03-table-falloff" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#55463d" stop-opacity=".02"/><stop offset=".35" stop-color="#55463d" stop-opacity=".22"/><stop offset=".72" stop-color="#55463d" stop-opacity=".38"/><stop offset="1" stop-color="#55463d" stop-opacity=".46"/></linearGradient><linearGradient id="s03-lap" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#687a89"/><stop offset=".55" stop-color="#526475"/><stop offset="1" stop-color="#3b4c59"/></linearGradient><radialGradient id="s03-table-light"><stop stop-color="#f1dbb7" stop-opacity=".14"/><stop offset=".5" stop-color="#f1dbb7" stop-opacity=".09"/><stop offset="1" stop-color="#f1dbb7" stop-opacity="0"/></radialGradient><radialGradient id="s03-table-shade"><stop stop-color="#594c3b" stop-opacity=".23"/><stop offset=".52" stop-color="#594c3b" stop-opacity=".08"/><stop offset="1" stop-color="#594c3b" stop-opacity="0"/></radialGradient><linearGradient id="s03-edge"><stop stop-color="#9d7956"/><stop offset=".48" stop-color="#86674d"/><stop offset="1" stop-color="#6f5846"/></linearGradient><radialGradient id="s03-ceramic" cx=".23" cy=".18" r=".96"><stop stop-color="#f6ead5"/><stop offset=".48" stop-color="#d8c8ad"/><stop offset=".79" stop-color="#bcab95"/><stop offset="1" stop-color="#988b7b"/></radialGradient><radialGradient id="s03-coffee" cx=".24" cy=".26" r=".9"><stop stop-color="#b17f56"/><stop offset=".46" stop-color="#885d41"/><stop offset="1" stop-color="#5d4134"/></radialGradient><linearGradient id="s03-jar-glass"><stop stop-color="#e8e5d5" stop-opacity=".64"/><stop offset=".23" stop-color="#f2ead5" stop-opacity=".18"/><stop offset=".68" stop-color="#b7c1b6" stop-opacity=".12"/><stop offset="1" stop-color="#d6d9ca" stop-opacity=".62"/></linearGradient><radialGradient id="s03-jar-lid" cx=".26" cy=".2" r=".94"><stop stop-color="#be9b72"/><stop offset=".55" stop-color="#9a795b"/><stop offset="1" stop-color="#735741"/></radialGradient><radialGradient id="s03-cookie" cx=".25" cy=".2" r=".95"><stop stop-color="#dcb886"/><stop offset=".5" stop-color="#c59b66"/><stop offset="1" stop-color="#93704c"/></radialGradient><linearGradient id="s03-shoe"><stop stop-color="#766e61"/><stop offset=".6" stop-color="#524c45"/><stop offset="1" stop-color="#393635"/></linearGradient></defs>';
s=pyAdd(s,poly([[(-2.4),0,8],[2.4,0,8],[2.4,2.8,8],[(-2.4),2.8,8]],"url(#wall15)"));
s=pyAdd(s,poly([[(-2.4),0,pyAdd(zcam,0.06)],[2.4,0,pyAdd(zcam,0.06)],[2.4,0,8],[(-2.4),0,8]],"url(#floor15)"));
for(z of pyRange(1,9)){
if(((z>pyAdd(zcam,0.12)))){
s=pyAdd(s,poly([[(-2.4),0,z],[2.4,0,z],[2.4,0,pyAdd(z,0.008)],[(-2.4),0,pyAdd(z,0.008)]],"#906b50"));
}
}
for(x of pyRange((-2),3)){
s=pyAdd(s,poly([[x,0,pyAdd(zcam,0.06)],[pyAdd(x,0.012),0,pyAdd(zcam,0.06)],[pyAdd(x,0.012),0,8],[x,0,8]],"#987355"));
}
for(xx of [(-2.4),2.4]){
s=pyAdd(s,poly([[xx,0,pyMax(3.3,pyAdd(zcam,0.06))],[xx,0,8],[xx,2.8,8],[xx,2.8,pyMax(3.3,pyAdd(zcam,0.06))]],(((xx>0))?"#cbbba5":"#e2d3bb")));
}
for([pts,fill] of [[[[(-2.1),1.25,7.96],[(-0.5),1.25,7.96],[(-0.5),2.55,7.96],[(-2.1),2.55,7.96]],"#927b63"],[[[(-2.04),1.31,7.94],[(-0.56),1.31,7.94],[(-0.56),2.49,7.94],[(-2.04),2.49,7.94]],"#c2c0bb"]]){
s=pyAdd(s,poly(pts,fill));
}
if(mode==="family"||mode==="memory"){
 const win=(a,b,h,c)=>poly([[a,1.31,7.935],[b,1.31,7.935],[b,h,7.935],[a,h,7.935]],c);
 s+=win(-2.03,-1.65,1.78,'#b1b0ab')+win(-1.65,-1.15,1.66,'#bcbab6')+win(-1.15,-.80,1.83,'#b4b3ae')+win(-.80,-.57,1.59,'#c2c0bc');
}
for(x of [(-1.32)]){
s=pyAdd(s,poly([[x,1.31,7.92],[pyAdd(x,0.055),1.31,7.92],[pyAdd(x,0.055),2.49,7.92],[x,2.49,7.92]],"#f3e8d5"));
}
s=pyAdd(s,poly([[(-2.04),1.89,7.92],[(-0.56),1.89,7.92],[(-0.56),1.95,7.92],[(-2.04),1.95,7.92]],"#f3e8d5"));
function box(x0,x1,y0,y1,z0,z1,front="url(#cabfront18)",side="url(#cabside18)",top="url(#cabtop18)"){
return pyAdd(pyAdd(pyAdd(poly([[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]],side),poly([[x1,y0,z0],[x1,y0,z1],[x1,y1,z1],[x1,y1,z0]],side)),poly([[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]],top)),poly([[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0]],front));
}
function plane_rect(x0,x1,y0,y1,z,fill){
return poly([[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z]],fill);
}
s=pyAdd(s,plane_rect((-2.4),2.4,0,0.09,7.98,"#bba68f"));
for([x0,x1] of [[(-2.2),(-1.96)],[(-0.66),(-0.4)]]){
if(mode==="family"){
 const id="family-curtain-"+(x0< -1?"l":"r");
 s+='<defs><linearGradient id="'+id+'" x1="0" y1=".1" x2="1" y2=".15"><stop stop-color="#a28c72"/><stop offset=".16" stop-color="#d7bc98"/><stop offset=".34" stop-color="#b49b7d"/><stop offset=".51" stop-color="#e0c6a4"/><stop offset=".69" stop-color="#b0987c"/><stop offset=".87" stop-color="#d6bd9c"/><stop offset="1" stop-color="#9e8a75"/></linearGradient></defs>';
 s+=plane_rect(x0,x1,1.12,2.67,7.88,"url(#"+id+")");
}else s=pyAdd(s,plane_rect(x0,x1,1.12,2.67,7.88,"url(#curtain18)"));
for(j of pyRange(3)){
(a=pyAdd(x0,((((((x1)-(x0)))*(pyAdd(j,0.6))))/(3))));
if(mode!=="family")s=pyAdd(s,plane_rect(a,pyAdd(a,0.018),1.14,2.64,7.86,"#c9aa87"));
}
}
s=pyAdd(s,plane_rect((-2.25),(-0.35),2.66,2.69,7.86,"#846b54"));
if(mode==="family"){
 const cal=(a,b,c,d,fill)=>plane_rect(a,b,c,d,7.865,fill);
 const x=.69,y=1.89,w=.24,h=.32;
 s+=cal(x+.013,x+w+.013,y-.012,y+h-.012,'#918371')+cal(x,x+w,y,y+h,'#d7cdba')+cal(x+.014,x+w-.014,y+.016,y+h-.016,'#ede4d0');
 s+=cal(x+.014,x+w-.014,y+h-.070,y+h-.016,'#a17963');
 const center=p(x+w*.5,y+h+.018,7.86);
 s+='<circle cx="'+center[0]+'" cy="'+center[1]+'" r="1.2" fill="#8e7861"/>';
 for(let i=0;i<5;i++)for(let j=0;j<7;j++){
 const a=x+.025+j*.027,c=y+.034+i*.041;
 s+=cal(a,a+.018,c,c+.017,(j===0?'#bda28c':'#c5bbab'));
 }
 // Fade from paper to wall with no readable invented month/year.
}

for([x0,x1] of [[1.03,2.31]]){
s=pyAdd(s,poly([[((x0)-(0.04)),0,7.45],[pyAdd(x1,0.12),0,7.45],[pyAdd(x1,0.2),0,7.97],[((x0)-(0.04)),0,7.97]],"#92765d"));
for(xx of [pyAdd(x0,0.1),((x1)-(0.17))]){
s=pyAdd(s,box(xx,pyAdd(xx,0.075),0,0.15,7.54,7.68,"#77523b","#64452e"));
}
s=pyAdd(s,box(x0,x1,0.14,1.14,7.48,7.94));
s=pyAdd(s,box(((x0)-(0.035)),pyAdd(x1,0.035),1.14,1.19,7.44,7.95));
for([a,c] of [[pyAdd(x0,0.07),((((pyAdd(x0,x1))/(2)))-(0.018))],[pyAdd(((pyAdd(x0,x1))/(2)),0.018),((x1)-(0.07))]]){
s=pyAdd(s,pyAdd(plane_rect(a,c,0.22,1.05,7.46,"#936a4a"),plane_rect(pyAdd(a,0.024),((c)-(0.024)),0.25,1.02,7.45,"#b78b62")));
s=pyAdd(s,plane_rect(((c)-(0.08)),((c)-(0.044)),0.62,0.67,7.435,"#e3c497"));
}
for([j,col] of pyEnumerate(["#657c91","#ad7666","#d0b693"])){
s=pyAdd(s,box(pyAdd(pyAdd(x0,0.13),((j)*(0.115))),pyAdd(pyAdd(x0,0.23),((j)*(0.115))),1.19,((1.41)-(((j)*(0.025)))),7.64,7.8,col,"#806d5a","#e6dac5"));
}
([X,Y]=p(((x1)-(0.22)),1.19,7.62));
(k=scale_at(((x1)-(0.22)),1.19,7.62,360));
s=pyAdd(s,("<g transform=\"translate("+fmt(X,(".2f"))+" "+fmt(Y,(".2f"))+") scale("+fmt(k,(".3f"))+") translate(0 -22)\">"+fmt(b.shadow(0,22,33,9),"")+"<path d=\"M-18-30Q-29-7-18 17Q0 31 18 17Q29-7 18-30Z\" fill=\"url(#cup12)\"/><ellipse cy=\"-30\" rx=\"18\" ry=\"5\" fill=\"#b8a68b\"/><path d=\"M0-33Q-6-56-18-71M0-33Q11-56 22-65M0-33V-79\" stroke=\"#827c59\" stroke-width=\"2.4\" fill=\"none\"/><ellipse cx=\"-18\" cy=\"-73\" rx=\"10\" ry=\"6\" fill=\"#c98f7a\"/><ellipse cx=\"22\" cy=\"-66\" rx=\"10\" ry=\"6\" fill=\"#d1a37b\"/><ellipse cy=\"-79\" rx=\"9\" ry=\"6\" fill=\"#d8b99b\"/></g>"));
}
([X,Y]=p(0.45,2.51,7.91));
(k=scale_at(0.45,2.51,7.91,180));
s=pyAdd(s,("<g transform=\"translate("+fmt(X,(".2f"))+" "+fmt(Y,(".2f"))+") scale("+fmt(k,(".3f"))+")\"><circle cx=\"2\" cy=\"3\" r=\"29\" fill=\"#b6a38d\"/><circle r=\"28\" fill=\"#8d694b\"/><circle r=\"24\" fill=\"#f5ebd8\"/><path d=\"M0-19V-15M19 0H15M0 19V15M-19 0H-15\" stroke=\"#a68c6e\" stroke-width=\"2\"/><path d=\"M0 0L-8-10M0 0L12-6\" fill=\"none\" stroke=\"#605647\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><circle r=\"2\" fill=\"#605647\"/></g>"));
for([a,c] of [[1.55,2.18],[(-0.13),0.52]]){
if(shot&&mode==="memory"&&a<0)continue;
s=pyAdd(s,pyAdd(pyAdd(pyAdd(plane_rect(a,c,1.84,2.35,7.94,"#a98d70"),plane_rect(pyAdd(a,0.018),((c)-(0.018)),1.86,2.33,7.92,"#76583f")),plane_rect(pyAdd(a,0.05),((c)-(0.05)),1.9,2.29,7.9,"#eee2cb")),plane_rect(pyAdd(a,0.09),((c)-(0.09)),1.94,2.25,7.88,"#9fb5bf")));
if(a<0)s+=familyPhoto(p(a+.09,2.25,7.865),p(c-.09,2.25,7.865),p(a+.09,1.94,7.865));
else s=pyAdd(s,poly([[pyAdd(a,0.09),1.94,7.865],[((c)-(0.09)),1.94,7.865],[((c)-(0.09)),2.06,7.865],[((pyAdd(a,c))/(2)),2.15,7.865]],"#9b8b75"));
}
if(mode==="family"||mode==="memory"){
 const close=mode==="memory"?1:r(local,16.8,18.5);
 const emotionalWarmth=mode==="family"?.72-.30*r(local,5.75,8):.32-.14*r(local,2.1,4.4);
 const lebaranAttention=mode==="family"?r(local,6.0,9.3)*(1-.42*r(local,15.0,18.7)):0;
 s=softenRoom(s,finish?2.3:mode==="family"?2.35+2.1*lebaranAttention:1.45+close*.7,emotionalWarmth,mode==="family"?4.5:2.35);
 s+=emotionalWindow(p,{id:"room-key",window:[-2.04,-.56,1.31,2.49,7.935],target:[-.31,.76,6.43],energy:mode==="family"?.65-.08*lebaranAttention:.42,warmth:emotionalWarmth,time:t,motes:0});
}
const hijabOverlays=[];
for([x,kind] of (((mode==="memory"))?[pyAt(ACTORS,0)]:ACTORS)){
([X,Y]=p(x,HEAD_Y,HEAD_Z));
(k=scale_at(x,HEAD_Y,HEAD_Z,pyAt(UNITS,kind)));
(colors=pyAt(({["mama"]:["#ae9575","#a08868","#8a755b"],["sibling"]:["#a3b8cb","#688ca6","#3f607b"],["aunt"]:["#c0a0a8","#a77988","#755363"]}),kind));
function field(id,ox=0,oy=0){
return ("<linearGradient id=\""+fmt(id,"")+"\" gradientUnits=\"userSpaceOnUse\" x1=\""+fmt(pyAdd((-100),ox),"")+"\" y1=\""+fmt(pyAdd(100,oy),"")+"\" x2=\""+fmt(pyAdd(115,ox),"")+"\" y2=\""+fmt(pyAdd(295,oy),"")+"\"><stop stop-color=\""+fmt(pyAt(colors,0),"")+"\"/><stop offset=\".55\" stop-color=\""+fmt(pyAt(colors,1),"")+"\"/><stop offset=\"1\" stop-color=\""+fmt(pyAt(colors,2),"")+"\"/></linearGradient>");
}
s=pyAdd(s,(((kind==="mama"))?pyAdd(pyAdd(pyAdd("<defs>",field(pyAdd("shared18-",kind))),field("shared18-mama-torso",180,145)),"</defs>"):pyAdd(pyAdd("<defs>",field(pyAdd("shared18-",kind))),"</defs>")));
if(((kind==="mama"))){
(asset=pyAt(v.AS,(((idx===null))?pyRound(((t)*(30))):idx)));
(asset=replaceTorso(asset));
 asset=asset.replace(/fill="url\(#m\d+-cloth\)"/g,'fill="url(#shared18-mama-torso)"');
 if(mode==="family"||mode==="memory")asset=fabricVolume(asset,"room-fabric-mama",true);
(asset=pyReplace(asset,"L76 481 Q180 500 284 481 L306 410","L76 651 Q180 670 284 651 L306 410"));
(body=("<g transform=\"translate(-180 -145)\">"+fmt(asset,"")+"</g>"));
}else{
(body=person(0,0,kind,t,mode,local));
if(kind==="aunt"){const scarfLayer=splitHijabFront(body);const angle=mode==="family"?2.2*r(local,.7,2.4)-4.5*r(local,5.48,6.48):0;if(scarfLayer.front)hijabOverlays.push(`<g data-layer="hijab-front-occlusion" transform="translate(${fmt(X,"")} ${fmt(Y,"")}) scale(${fmt(k,"")}) rotate(${angle.toFixed(2)} 0 48)">${scarfLayer.front}</g>`);body=scarfLayer.base;}
}
for(lx of [((x)-(0.2)),pyAdd(x,0.16)]){
for(lz of [7.02,7.43]){
s=pyAdd(s,pyAdd(ground(pyAdd(lx,0.02),0,pyAdd(lz,0.02),0.041,0.041),box(lx,pyAdd(lx,0.04),0,0.46,lz,pyAdd(lz,0.04),"#81583b","#68442f")));
}
}
s=pyAdd(s,box(((x)-(0.235)),pyAdd(x,0.235),0.43,0.47,6.99,7.48));
for(xx of [((x)-(0.225)),pyAdd(x,0.185)]){
s=pyAdd(s,box(xx,pyAdd(xx,0.04),0.46,1.07,7.43,7.48,"#936b47"));
}
s=pyAdd(s,box(((x)-(0.225)),pyAdd(x,0.225),1.01,1.07,7.43,7.48,"url(#cabfront18)"));
for(yy of [0.66,0.82]){
s=pyAdd(s,box(((x)-(0.19)),pyAdd(x,0.19),yy,pyAdd(yy,0.058),7.435,7.475,"#a77e55"));
}
(shade=pyAt(({["mama"]:"#746654",["sibling"]:"#526475",["aunt"]:"#74636c"}),kind));
if((pyIn(kind,["mama","aunt"]))){
s=pyAdd(s,poly([[((x)-(0.16)),0.5,7.15],[pyAdd(x,0.16),0.5,7.15],[pyAdd(x,0.19),0.44,6.82],[pyAdd(x,0.19),0.09,6.76],[((x)-(0.18)),0.09,6.76],[((x)-(0.19)),0.44,6.82]],shade));
}else{
for(dx of [(-0.105),0.105]){
s=pyAdd(s,poly([[((pyAdd(x,dx))-(0.07)),0.48,7.16],[pyAdd(pyAdd(x,dx),0.07),0.48,7.16],[pyAdd(pyAdd(x,dx),0.07),0.44,6.84],[pyAdd(pyAdd(x,dx),0.06),0.06,6.83],[((pyAdd(x,dx))-(0.06)),0.06,6.83],[((pyAdd(x,dx))-(0.07)),0.44,6.84]],shade));
}
}
for(dx of [(-0.1),0.1]){
if(mode==="family"){const xx=x+dx;s+=poly([[xx-.061,.44,6.83],[xx+.061,.44,6.83],[xx+.049,.06,6.81],[xx-.049,.06,6.81]],shade);s+=poly([[xx-.047,.14,6.802],[xx+.048,.14,6.802],[xx+.039,.036,6.78],[xx-.039,.036,6.78]],shade);}
s=pyAdd(s,ground(pyAdd(x,dx),0,6.78,0.062,0.092));
s=pyAdd(s,poly(ring(pyAdd(x,dx),0.009,6.78,0.054,0.102),"#403a35"));
s=pyAdd(s,poly(ring(pyAdd(x,dx),0.037,6.78,0.05,0.096),mode==="family"?"url(#s03-shoe)":"#60554a"));
s=pyAdd(s,poly(ring(pyAdd(x,dx),0.058,6.82,0.042,0.065),mode==="family"?"url(#s03-shoe)":"#6c6054"));
}
s=pyAdd(s,pyAdd(pyAdd(("<g transform=\"translate("+fmt(X,"")+" "+fmt(Y,"")+") scale("+fmt(k,"")+")\">"),body),"</g>"));
}
([x0,x1,ty,z0,z1]=TABLE);
if(mode==="family")z0=5.75; // table near edge extends toward seated narrator; support of all props unchanged.
for(lx of [pyAdd(x0,0.09),((x1)-(0.14))]){
for(lz of [((z1)-(0.12)),pyAdd(z0,0.08)]){
s=pyAdd(s,pyAdd(ground(pyAdd(lx,0.025),0,pyAdd(lz,0.025),0.048,0.048),box(lx,pyAdd(lx,0.055),0,((ty)-(0.04)),lz,pyAdd(lz,0.055),"#875d3d","#67452f")));
}
}
s=pyAdd(s,box(pyAdd(x0,0.065),((x1)-(0.065)),((ty)-(0.125)),((ty)-(0.04)),pyAdd(z0,0.06),pyAdd(z0,0.09),"#8b603e"));
s=pyAdd(s,box(x0,x1,((ty)-(0.04)),ty,z0,z1,mode==="family"?"url(#s03-edge)":"#986942","#805435",mode==="family"?"url(#s03-wood)":"url(#wood14)"));
if(mode==="family"){const plane=poly([[x0,ty,z0],[x1,ty,z0],[x1,ty,z1],[x0,ty,z1]],"white"),q=p(-.54,ty,6.42),size=scale_at(-.54,ty,6.42,1);s+='<defs><clipPath id="s03-table-clip">'+plane+'</clipPath></defs><g clip-path="url(#s03-table-clip)">'+poly([[x0,ty,z0],[x1,ty,z0],[x1,ty,z1],[x0,ty,z1]],"url(#s03-table-falloff)")+'<ellipse cx="'+q[0]+'" cy="'+q[1]+'" rx="'+size*.55+'" ry="'+size*.25+'" fill="url(#s03-table-light)"/><ellipse cx="'+p(.30,ty,6.87)[0]+'" cy="'+p(.30,ty,6.87)[1]+'" rx="'+size*.95+'" ry="'+size*.12+'" fill="url(#s03-table-shade)"/></g>';}
if(mode==="family"||mode==="memory"){s+=tableMaterial(poly,p,{id:"room-wood-detail",x0,x1,z0,z1,y:ty,weight:mode==="memory"?.84:1});s+=emotionalReceiver(p,{id:"room-table-light",window:[-2.04,-.56,1.31,2.49,7.935],rect:[x0,x1,ty,z0,z1],projectPolygon:poly,energy:mode==="family"?.70:.48,warmth:mode==="family"?.72-.30*r(local,5.75,8):.32,dx:.75,dz:-.90});}
if(mode==="family"){
 const ya=ty+.002,xa=x0+.10,xb=x1-.10,za=6.40,zb=6.63;
 const rect=(a,b,c,d,f)=>poly([[a,ya,c],[b,ya,c],[b,ya,d],[a,ya,d]],f);
 s+='<defs><linearGradient id="family-runner" x1=".1" y1="0" x2=".9" y2="1"><stop stop-color="#d5c7ae"/><stop offset=".45" stop-color="#b9ad92"/><stop offset="1" stop-color="#9d917d"/></linearGradient></defs>';
 s+=rect(xa-.006,xb+.006,za-.007,zb+.007,'#57493a').replace('/>',' opacity=".10"/>')+rect(xa,xb,za,zb,'url(#family-runner)').replace('/>',' opacity=".70"/>');
 for(const z of [za+.009,zb-.009])s+=rect(xa+.012,xb-.012,z,z+.003,'#8f826a').replace('/>',' opacity=".25"/>');
 for(let i=1;i<6;i++){const x=xa+(xb-xa)*i/6;s+=rect(x,x+.004,za+.014,zb-.014,'#e8d8bd').replace('/>',' opacity=".12"/>');}
}
if(mode==="family"){for(const z of [6.12,6.29,6.52,6.74])s+=poly([[x0+.012,ty+.001,z],[x1-.012,ty+.001,z],[x1-.012,ty+.001,z+.0015],[x0+.012,ty+.001,z+.0015]],"#8c7259").replace("/>"," opacity=\".10\"/>");}
if(finish){for(const z of [6.29,6.52,6.74])s+=poly([[x0+.012,ty+.001,z],[x1-.012,ty+.001,z],[x1-.012,ty+.001,z+.002],[x0+.012,ty+.001,z+.002]],"#88705b").replace("/>"," opacity=\".17\"/>");}
s=pyAdd(s,poly([[pyAdd(x0,0.025),pyAdd(ty,0.001),pyAdd(z0,0.025)],[((x1)-(0.025)),pyAdd(ty,0.001),pyAdd(z0,0.025)],[((x1)-(0.025)),pyAdd(ty,0.001),pyAdd(z0,0.033)],[pyAdd(x0,0.025),pyAdd(ty,0.001),pyAdd(z0,0.033)]],"#d8ac7e"));
if(true){
for([ax,kind] of (((mode==="memory"))?[pyAt(ACTORS,0)]:ACTORS)){
(k=scale_at(ax,HEAD_Y,HEAD_Z,pyAt(UNITS,kind)));
(cloth=pyAt(({["mama"]:"momarm12",["sibling"]:"familycloth12",["aunt"]:"aunt14"}),kind));
(g=((((kind==="mama"))&&((mode==="family")))?(.12*r(local,6.25,7.75)*(1-r(local,14.3,15.0))):((((kind==="aunt"))&&((mode==="family")))?(.45*r(local,1,2)*(1-r(local,5,6))):0)));
for(side of [(-1),1]){
([X,Y]=p(ax,HEAD_Y,HEAD_Z));
(S=[((side)*((((kind==="mama"))?94:55))),(((kind==="mama"))?161:116)]);
([wx,wy]=p(pyAdd(ax,((side)*(pyAdd(finish?.154:0.17,((((0.085)*(g)))*(((side===1)))))))),pyAdd(0.793,((((0.17)*(g)))*(((side===1))))),pyAdd(6.82,((((0.09)*(g)))*(((side===1)))))));
(W=[((((wx)-(X)))/(k)),((((wy)-(Y)))/(k))]);
(E=[pyAdd(pyAdd(((pyAt(S,0))*(0.55)),((pyAt(W,0))*(0.45))),((side)*(finish?30:27))),pyAdd(pyAt(S,1),((((pyAt(W,1))-(pyAt(S,1))))*(finish?.53:0.65)))]);
if(mode==="family"&&side===1){ E=[E[0]+25*g,E[1]+68*g]; }
if(mode==="family"){ s+='<g opacity="'+Math.pow(1-(side===1?g:0),2).toFixed(3)+'">'+poly(ring(ax+side*.145,.762,6.745,.056,.041),"url(#contact12)")+'</g>'; }else if((!(((g>0.1))&&((side===1))))){
s=pyAdd(s,finish?poly(ring(ax+side*.130,.761,6.78,.049,.033),"url(#contact12)"):ground(ax+side*.17,.76,6.79,.056,.028));
}
s=pyAdd(s,pyAdd(pyAdd(("<g transform=\"translate("+fmt(X,(".3f"))+" "+fmt(Y,(".3f"))+") scale("+fmt(k,(".5f"))+")\">"),(mode==="memory"?memoryArm(S,E,W,p(ax+side*(finish?.116:.17),.76,finish?6.748:6.79).map((q,j)=>(q-(j===0?X:Y))/k),side,pyAdd("shared18-",kind),local,finish):mode==="family"?familyArm(S,E,W,p(ax+side*.14,.761,6.727).map((q,j)=>(q-(j===0?X:Y))/k),side,"shared18-"+kind,kind==="mama"?34:29,side===1?g:0):groundedArm(S,E,W,p(ax+side*.17,.76,6.79).map((q,j)=>(q-(j===0?X:Y))/k),kind==="mama"?31:23,"url(#shared18-"+kind+")","url(#hand-"+kind+"-a)",side,.12,side===1?g:0))),"</g>"));
}
}
}
s+=hijabOverlays.join("");
for([x,kind] of (((mode==="memory"))?[pyAt(ACTORS,0)]:ACTORS)){
s=pyAdd(s,cup_at(pyAdd(x,finish?.255:0.075),mode==="memory"?(finish?6.91:6.83):6.64));
}
if(((mode!=="memory"))){
([px,pz]=mode==="family"?[-.30,6.50]:[(-0.62),6.39]);
(ty=pyAt(TABLE,2));
if(mode==="family"){
 s+=ground(px,ty,pz,.092,.088)+poly(ring(px,ty+.009,pz,.089,.089),"url(#s03-ceramic)")+poly(ring(px,ty+.012,pz,.074,.074),"#e1d3bc")+poly(ring(px,ty+.014,pz,.060,.060),"#eee1cd");
 const cx=px-.022,cz=pz+.015;
 s+=poly(ring(cx,ty+.016,cz,.027,.026),"#ad8357")+poly(ring(cx,ty+.029,cz,.024,.023),"url(#s03-cookie)")+poly(ring(cx-.006,ty+.032,cz+.004,.012,.012),"#d6b073");
 for(const [xx,zz,rr] of [[.027,-.025,.005],[.018,-.010,.003],[-.004,-.031,.004],[.033,.018,.003],[.016,.035,.004],[-.025,-.019,.003]])s+=poly(ring(px+xx,ty+.017,pz+zz,rr,rr*.72),"#b78e60");
}else {
s=pyAdd(s,ground(px,ty,pz,0.1,0.1));
s=pyAdd(s,pyAdd(poly(ring(px,pyAdd(ty,0.013),pz,0.106,0.106),"#e4d3ba"),poly(ring(px,pyAdd(ty,0.018),pz,0.086,0.086),"#f3e9d5")));
for([dx,dz] of [[(-0.027),(-0.023)],[0.031,0.015],[0.01,(-0.032)]]){
s=pyAdd(s,poly(ring(pyAdd(px,dx),pyAdd(ty,0.027),pyAdd(pz,dz),0.026,0.026),"#c99f6d"));
}
}
([x,z]=[0.64,6.38]);
([X,Y]=p(x,ty,z));
(k=scale_at(x,ty,z,565));
if(mode==="family"){
 const clip='s03-jar-inner',shape='M-39-71Q-46-60-43-9Q0 8 43-9Q46-60 39-71Z';
 s+=ground(x,ty,z,.080,.072)+'<g transform="translate('+fmt(X,".2f")+' '+fmt(Y,".2f")+') scale('+fmt(k,".3f")+')"><defs><clipPath id="'+clip+'"><path d="'+shape+'"/></clipPath></defs><path d="'+shape+'" fill="#bcb9a1" opacity=".42"/><g clip-path="url(#'+clip+')"><ellipse cx="-18" cy="-22" rx="16" ry="16" transform="rotate(-12 -18 -22)" fill="url(#s03-cookie)"/><ellipse cx="14" cy="-17" rx="17" ry="15" transform="rotate(12 14 -17)" fill="url(#s03-cookie)"/><ellipse cx="-22" cy="-26" rx="7" ry="5" fill="#e1bd80" opacity=".36"/><ellipse cx="10" cy="-21" rx="8" ry="4" fill="#e1bd80" opacity=".29"/><ellipse cx="2" cy="-6" rx="2.8" ry="1.7" fill="#b59465"/><ellipse cx="28" cy="-7" rx="2.1" ry="1.5" fill="#b59465"/><path d="'+shape+'" fill="url(#s03-jar-glass)"/><ellipse cx="-30" cy="-44" rx="7" ry="26" fill="#fff0d3" opacity=".11"/></g><ellipse cy="-4" rx="41" ry="6" fill="#c3c1b1" opacity=".71"/><ellipse cy="-73" rx="43" ry="9" fill="url(#s03-jar-lid)"/><rect x="-12" y="-85" width="24" height="9" rx="4" fill="url(#s03-jar-lid)"/></g>';
}else{
s=pyAdd(s,pyAdd(ground(x,ty,z,0.083,0.083),("<g transform=\"translate("+fmt(X,(".2f"))+" "+fmt(Y,(".2f"))+") scale("+fmt(k,(".3f"))+")\"><path d=\"M-39-71Q-46-60-43-9Q0 8 43-9Q46-60 39-71Z\" fill=\"#d6d1bd\"/><ellipse cy=\"-4\" rx=\"41\" ry=\"6\" fill=\"#d6d1bd\" stroke=\"#a67c50\" stroke-width=\"1.2\" stroke-opacity=\".28\"/><path d=\"M-36-55Q-19-69-7-54Q8-67 20-51Q39-64 36-26Q18-10-34-15Z\" fill=\"#c79b62\"/><ellipse cy=\"-73\" rx=\"43\" ry=\"9\" fill=\"#a67c50\"/><rect x=\"-12\" y=\"-85\" width=\"24\" height=\"9\" rx=\"4\" fill=\"#94704d\"/><path d=\"M-35-62V-19\" stroke=\"#fff4dc\" opacity=\".65\" stroke-width=\"3\" stroke-linecap=\"round\"/></g>")));
}
}
if(mode==="family"){
 s+=tissueHolder(poly,p,{id:"family-tissue",x:.37,z:6.31,y:TABLE[2],w:.20,d:.12,h:.058});
 s+=foldedNapkin(poly,p,{id:"family-napkin",x:-.13,z:6.29,y:TABLE[2],w:.18,d:.10,color:"#bfb39e"});
 const cx=.23,cz=6.02,ty=TABLE[2];
 s+=ground(cx,ty,cz,.092,.075)+poly(ring(cx,ty+.004,cz,.078,.078),"url(#s03-ceramic)")+poly(ring(cx,ty+.006,cz,.065,.065),"#e1d0b5")+cup_at(cx,cz);
}
if(((zcam<3.3))){
s=pyAdd(s,poly([[(-2.2),0,pyAdd(zcam,0.06)],[(-2.2),0,3.3],[(-2.2),3,3.3],[(-2.2),3,pyAdd(zcam,0.06)]],"url(#wall15)"));
s=pyAdd(s,poly([[2.1,0,pyAdd(zcam,0.06)],[2.1,0,3.3],[2.1,3,3.3],[2.1,3,pyAdd(zcam,0.06)]],"#c7b6a0"));
s=pyAdd(s,poly([[(-2.2),0,3.3],[(-0.48),0,3.3],[(-0.48),3,3.3],[(-2.2),3,3.3]],"url(#wall15)"));
s=pyAdd(s,poly([[0.48,0,3.3],[2.1,0,3.3],[2.1,3,3.3],[0.48,3,3.3]],"url(#wall15)"));
for(x of [(-0.56),0.48]){
s=pyAdd(s,poly([[x,0,3.26],[pyAdd(x,0.08),0,3.26],[pyAdd(x,0.08),2.15,3.26],[x,2.15,3.26]],"url(#door15)"));
}
s=pyAdd(s,poly([[(-0.48),2.23,3.3],[0.48,2.23,3.3],[0.48,3,3.3],[(-0.48),3,3.3]],"url(#wall15)"));
s=pyAdd(s,poly([[(-0.56),2.15,3.26],[0.56,2.15,3.26],[0.56,2.23,3.26],[(-0.56),2.23,3.26]],"url(#door15)"));
if(((zcam<2.9))){
s=pyAdd(s,ground((-1.525),0,3.0,0.5,0.18));
s=pyAdd(s,box((-2.03),(-1.02),0,1.57,2.86,3.18,"#9b7350","#79563e","#c59c72"));
s=pyAdd(s,plane_rect((-1.96),(-1.09),0.14,1.47,2.84,"#72553f"));
for(yy of [0.14,0.56,1.02,1.47]){
s=pyAdd(s,box((-1.98),(-1.07),yy,pyAdd(yy,0.052),2.84,3.12,"#bd946a",undefined,"#d5b48c"));
}
for([row,yy] of pyEnumerate([0.192,0.612,1.072])){
for([j,col] of pyEnumerate(["#607c9a","#b77b69","#dac6a4","#7c8e9d"])){
(xx=pyAdd((-1.91),((j)*(0.19))));
(h=pyAdd(0.26,((0.035)*(pyMod(pyAdd(j,row),3)))));
s=pyAdd(s,box(xx,pyAdd(xx,0.14),yy,pyAdd(yy,h),2.87,3.09,col,"#8a735b","#e8dfcf"));
}
}
}
s=pyAdd(s,pyAdd(pyAdd(plane_rect(1.05,1.72,1.75,2.28,3.27,"#987454"),plane_rect(1.09,1.68,1.79,2.24,3.25,"#f1e5cf")),plane_rect(1.15,1.62,1.85,2.17,3.23,"#9ab4c1")));
}
if((((mode==="study"))&&((zcam<1.17)))){
for(lx of [(-1.66),(-0.56)]){
for(lz of [0.43,0.98]){
s=pyAdd(s,pyAdd(ground(pyAdd(lx,0.025),0,pyAdd(lz,0.025),0.045,0.045),box(lx,pyAdd(lx,0.05),0,0.7,lz,pyAdd(lz,0.05),"#835b3e")));
}
}
s=pyAdd(s,box((-1.76),(-0.46),0.7,0.74,0.38,1.1,undefined,undefined,"url(#wood14)"));
if(((zcam<0.64))){
s=pyAdd(s,box((-1.47),(-1.25),0.74,0.765,0.84,1.04,"#cdbba0",undefined,"#536e88"));
s=pyAdd(s,box((-1.42),(-1.23),0.765,0.785,0.87,1.05,"#d1bea4",undefined,"#a97762"));
}
}
if(((mode==="study"))){
(y=pyAdd(pyAdd(430,((105)*(r(t,1.6,2.8)))),((440)*(r(t,9.8,12.4)))));
(x=pyAdd(130,((((((5)*(Math.sin(((t)*(6))))))*(r(t,2.5,3))))*(((1)-(r(t,9,9.5)))))));
(sc=((0.68)-(((0.08)*(r(t,1.6,2.8))))));
(a=run_weight(t));
(ph=((((((2)*(Math.PI)))*(3.15)))*(((t)-(3.4)))));
(dx=((((11)*(a)))*(Math.sin(((((ph)/(2)))-(0.7))))));
(dy=((((13)*(a)))*(Math.sin(((ph)-(0.8))))));
(roll=((((3.3)*(a)))*(Math.sin(((((ph)/(2)))-(0.4))))));
s=pyAdd(s,("<g transform=\"translate("+fmt(dx,(".2f"))+" "+fmt(dy,(".2f"))+") rotate("+fmt(roll,(".2f"))+" "+fmt(x,"")+" "+fmt(pyAdd(y,((sc)*(350))),"")+")\"><g transform=\"translate("+fmt(x,"")+" "+fmt(y,"")+") rotate(-9) scale("+fmt(sc,"")+") translate(-142 -293)\">"+fmt(b.document(adult),"")+"</g><g transform=\"translate("+fmt(pyAdd(x,18),"")+" "+fmt(pyAdd(y,((sc)*(350))),"")+") scale(.82) translate(-154 -643)\">"+fmt(b.grip(154,643,adult),"")+"</g></g>"));
}
if(((mode==="family"))){
// Attention rises from the narrator cup that closes S02; no foreground body overlay.
h=.34*r(local,4.75,5.75)*(1-r(local,6.55,7.85));

if(((h>0.003))){
(X=pyAdd(57,((18)*(h))));
(Y=((1000)-(((230)*(h)))));
s=pyAdd(s,("<g transform=\"translate("+fmt(X,"")+" "+fmt(Y,"")+")\"><path d=\"M-75 370 C-64 285 -45 142 -27 62 Q0 52 27 62 C38 145 54 279 58 370Z\" fill=\"url(#adult12)\"/><path d=\"M-25 65Q-35 36-22 16L-19-1Q-17-13-11-11Q-4-9-6 4L-7 16L0-15Q3-22 9-19Q15-16 12-3L9 16L20-11Q24-17 30-13Q35-9 28 9L25 25L35 7Q39 1 44 5Q48 9 43 24L36 46Q34 59 25 67Q0 68-25 65Z\" fill=\"url(#skin12)\"/></g>"));
}
// Emotional withdrawal is carried by the lowering gaze and the own cup; no artificial lap crop.

}
return s;
}
export {sleeve18,person,run_pos,run_weight,room};
