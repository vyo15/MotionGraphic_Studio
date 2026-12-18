// Pose shapes use the V1 reference coordinates. Author timing in the calling scene.
function unit(n){
 if(!Number.isFinite(n)||n<0||n>1) throw new RangeError('Expected normalized grip progress');
 return n;
}
export function phoneGrip(swipe=0){
 const u=unit(swipe), x=143+14*u, y=151-30*u;
 const curve=`C114 ${157-20*u} ${x-13} ${y-5} ${x} ${y} C${x+13} ${y+4} ${x+14} ${y+17} ${x+7} ${y+31} C${x-2} ${y+49} 128 215 124 226`;
 const skin='M-90 620 C-8 533 77 392 103 302 C108 282 96 264 94 241 C92 220 97 200 105 180 '+curve+' C147 222 168 204 193 185 C215 168 239 157 255 158 C267 157 275 164 274 174 C273 182 267 188 259 191 C270 189 278 195 278 204 C278 213 270 220 260 223 C271 222 278 230 275 239 C273 247 264 254 254 258 C259 271 247 285 231 297 C207 315 183 320 156 330 C135 338 122 357 110 382 L30 620Z';
 return {skin,thumbMask:'M105 180 '+curve+' L67 257 L67 180Z',nail:{x:x-5,y:y+13},wrist:{x:101,y:360}};
}
export function walletSupport(){
 const leftThumb='M70 602 C80 575 96 552 116 539 C142 522 165 532 162 554 C159 574 144 584 136 608 C129 626 134 648 119 661';
 return {skin:'M-125 1050 C-30 867 37 793 49 730 C56 694 42 650 70 602 '+leftThumb.slice(8)+' C149 656 215 650 232 679 C254 714 187 736 158 762 C128 788 107 850 60 1040Z',thumbMask:leftThumb+' Q107 671 87 683 L46 676 L46 595Z'};
}
export function pinchGrip(pressure=0){
 const gap=1-unit(pressure),a=12*gap;
 return {back:`M470 90 C340 72 298 44 240 9 C207 -11 186 -55 144 -66 Q112 -76 71 -56 L19 ${-36-a} C-8 ${-25-a} -10 ${-6-a} 10 ${-3-a} Q24 ${2-a} 54 -12 L75 -18 Q63 1 69 18 C80 44 106 62 142 70 C178 79 202 84 230 105 L430 303Z`,
  thumb:'M149 -36C121 -36 100 -28 77 -24C52 -20 27 -26 9 -18C-10 -10 -12 14 8 22C28 31 56 22 77 25C101 30 121 53 158 58Q176 39 181 13Z',
  nail:'M3 -9 Q11 -16 30 -13 C38 -11 37 8 30 12 Q15 17 4 11 Q-2 2 3 -9Z',
  offsetY:-7*gap,angle:-3*gap};
}
// Hinge and carried sheet use separate controls so a scene can pause or reverse either action.
export function flapPose(open,hingeY=465,length=204){
 if(!Number.isFinite(hingeY)||!Number.isFinite(length)||length<=0)throw new RangeError('Invalid flap');
 const t=unit(open),cos=t===.5?0:Math.cos(Math.PI*t);
 return {edge:hingeY+length*cos,scaleY:cos,inside:cos<0};
}
export function carryPose(start,end,lift,rotation=0){
 const t=unit(lift);
 if(![start?.x,start?.y,end?.x,end?.y,rotation].every(Number.isFinite))throw new RangeError('Invalid anchor');
 const dx=(end.x-start.x)*t,dy=(end.y-start.y)*t,angle=rotation*t;
 return {x:start.x+dx,y:start.y+dy,angle,transform:`translate(${dx} ${dy}) rotate(${angle} ${start.x} ${start.y})`};
}
