// Shared arm design: one skin contour and one continuous cloth contour through
// actual shoulder/elbow/wrist joints. Same coordinate space/base cloth field as torso.
const pt=([x,y])=>x.toFixed(2)+' '+y.toFixed(2);
const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k];
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]];
const len=a=>Math.max(.001,Math.hypot(...a));
const unit=a=>{const l=len(a);return[a[0]/l,a[1]/l]};
const normal=a=>[-a[1],a[0]];
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const cubic=(a,b,c,d,t)=>{const u=1-t;return [u*u*u*a[0]+3*u*u*t*b[0]+3*u*t*t*c[0]+t*t*t*d[0],u*u*u*a[1]+3*u*u*t*b[1]+3*u*t*t*c[1]+t*t*t*d[1]]};
const tangent=(a,b,c,d,t)=>{const u=1-t;return [3*u*u*(b[0]-a[0])+6*u*t*(c[0]-b[0])+3*t*t*(d[0]-c[0]),3*u*u*(b[1]-a[1])+6*u*t*(c[1]-b[1])+3*t*t*(d[1]-c[1])]};
function sleeveContour(S,E,W,r0,dir,scaleY,cloth){
 // Actual elbow is in the curve. Shared tangent makes upper/lower arm seamless.
 const u1=unit(sub(E,S)),u2=unit(sub(W,E)),mid=unit(add(u1,u2)),l1=len(sub(E,S)),l2=len(sub(W,E));
 const rE=r0*.78,rW=r0*.49,end=add(W,dir,2.2*scaleY);
 const lead=add(S,u1,-r0*.50);
 const segs=[[lead,add(S,u1,l1*.24),add(E,mid,-l1*.29),E,r0,rE],[E,add(E,mid,l2*.29),add(end,dir,-l2*.30),end,rE,rW]];
 const sides=[[],[]];
 for(let j=0;j<2;j++){
  const [a,b,c,d,R0,R1]=segs[j];
  for(let i=0;i<=24;i++){if(j&&i===0)continue;const t=i/24,q=cubic(a,b,c,d,t),n=normal(unit(tangent(a,b,c,d,t))),r=R0+(R1-R0)*(t*t*(3-2*t));
   sides[0].push(add(q,n,r));sides[1].push(add(q,n,-r));}
 }
 const a=sides[0],b=sides[1].reverse();
 const shape='M'+a.map(pt).join(' L')+' Q'+pt(add(end,dir,1.6*scaleY))+' '+pt(b[0])+' L'+b.slice(1).map(pt).join(' L')+' C'+pt(add(b[b.length-1],u1,-r0*.54))+' '+pt(add(a[0],u1,-r0*.54))+' '+pt(a[0])+'Z';
 // A single cloth surface plus a wide soft internal form field. A raised
 // forearm over identical torso cloth must still read as a connected limb,
 // not a floating palm or a hard opaque silhouette seam.
 const key=('arm-'+cloth.replace(/[^a-zA-Z0-9]/g,'')+'-'+[...S,...E,...W].map(v=>Math.round(v*10).toString().replace('-','n')).join('-'));
 const q1=add(S,u1,l1*.49),q2=E,q3=add(W,dir,-r0*.25);
 const shadeSide=n=>n[0] < -.02?[-n[0],-n[1]]:n;
 const n1=shadeSide(normal(u1)),nE=shadeSide(normal(mid)),n2=shadeSide(normal(u2));
 const inner=(k)=>'M'+pt(add(q1,n1,r0*.10*k))+' Q'+pt(add(q2,nE,rE*.14*k))+' '+pt(add(q3,n2,rW*.09*k));
 const dim='M'+pt(add(q1,n1,r0*.12))+' Q'+pt(add(q2,nE,rE*.18))+' '+pt(add(q3,n2,rW*.08));
 const bounds=[lead,E,end],minX=Math.min(...bounds.map(q=>q[0]))-r0*3,minY=Math.min(...bounds.map(q=>q[1]))-r0*3,maxX=Math.max(...bounds.map(q=>q[0]))+r0*3,maxY=Math.max(...bounds.map(q=>q[1]))+r0*3;
 return '<defs><clipPath id="'+key+'-clip"><path d="'+shape+'"/></clipPath><filter id="'+key+'-feather" filterUnits="userSpaceOnUse" x="'+minX+'" y="'+minY+'" width="'+(maxX-minX)+'" height="'+(maxY-minY)+'" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="'+(r0*.29).toFixed(2)+'"/></filter></defs><path data-part="sleeve" d="'+shape+'" fill="'+cloth+'"/><g clip-path="url(#'+key+'-clip)" filter="url(#'+key+'-feather)"><path d="'+dim+'" fill="none" stroke="#473a37" stroke-opacity=".22" stroke-width="'+(r0*.65).toFixed(2)+'" stroke-linecap="round"/><path d="'+inner(-1)+'" fill="none" stroke="#f4dfc4" stroke-opacity=".18" stroke-width="'+(r0*.48).toFixed(2)+'" stroke-linecap="round"/></g>';

}
function relaxedHand(W,dir,r0,side,lenTarget,skin,open,pressure){
 const scaleX=r0/31*1.00,scaleY=clamp(lenTarget/29,r0/31*.50,r0/31*1.48),ang=Math.atan2(dir[1],dir[0])*180/Math.PI-90;
 const f=clamp(open,0,1),p=clamp(pressure,0,1),tip=28-3*p+2*f;
 // The base is slightly under the cuff. Four grouped pads and an opposing
 // thumb share one silhouette; thin interior creases only, no separate skin disks.
 const hand='M-13 -10 C-14 2 -15 7 '+(-18-4*f)+' '+(12+2*f)+' Q'+(-21-4*f)+' '+(17+f)+' -17 20 Q-13 23 -10 19 L-10 '+(tip-2)+' Q-8 '+(tip+1)+' -4 '+tip+' Q0 '+(tip+3)+' 4 '+(tip-1)+' Q10 '+(tip+2)+' 13 '+(tip-3)+' Q18 '+(tip-2)+' 18 19 Q17 7 13 -10 Q0 -13 -13 -10Z';
 const crease='M-9 16 Q-5 12 0 13 M-3 '+(tip-8)+' l.5 5 M5 '+(tip-7)+' l.3 4';
 const svg='<g data-part="wrist" transform="translate('+pt(W)+') rotate('+ang.toFixed(2)+') scale('+(side*scaleX).toFixed(4)+' '+scaleY.toFixed(4)+')"><path d="'+hand+'" fill="'+skin+'"/><path d="'+crease+'" stroke="#9d6b57" stroke-opacity=".18" stroke-width="1.0" stroke-linecap="round" fill="none"/></g>';
 return {svg,scaleY};
}
function arm(S,E,W,T,r,cloth,skin,side,open,pressure){
 const raw=sub(T,W),targetLen=len(raw),dir=targetLen<.02?unit(sub(W,E)):unit(raw),hand=relaxedHand(W,dir,r,side,targetLen,skin,open,pressure);
 return [sleeveContour(S,E,W,r,dir,hand.scaleY,cloth),hand.svg];
}
export function softArm(S,E,W,r,cloth,skin,side,open=0){
 const dir=unit(sub(W,E)),T=add(W,dir,r*(.82+.13*clamp(open,0,1)));
 return arm(S,E,W,T,r,cloth,skin,side,open,0);
}
export function groundedArm(S,E,W,C,r0,cloth,skin,side,pressure=0,lift=0){
 const l=clamp(lift,0,1),dir=unit(sub(W,E)),raised=add(W,dir,r0*.94);
 const T=[C[0]*(1-l)+raised[0]*l,C[1]*(1-l)+raised[1]*l];
 const [sleeve,hand]=arm(S,E,W,T,r0,cloth,skin,side,l,pressure);return hand+sleeve;
}
