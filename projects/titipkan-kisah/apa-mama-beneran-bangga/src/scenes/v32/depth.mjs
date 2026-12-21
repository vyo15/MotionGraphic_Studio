// Soft focus is applied only to the environment. Keep the furniture edge and
// the characters crisp. The wide key is biased to the window on camera left.
export function softenRoom(room,sigma,warmth=.5,limit=2.35){
 const blur=Math.min(limit,sigma);
 return `<defs>
 <filter id="far-room" filterUnits="userSpaceOnUse" x="-20" y="-20" width="580" height="1000" color-interpolation-filters="sRGB">
 <feGaussianBlur stdDeviation="${blur.toFixed(2)}"/></filter>
 <linearGradient id="room-air" x1="0" y1="0" x2=".94" y2=".46">
 <stop stop-color="#ffe6b6" stop-opacity="${(.055+.085*warmth).toFixed(3)}"/><stop offset=".52" stop-color="#fff3db" stop-opacity=".025"/>
 <stop offset="1" stop-color="#625d56" stop-opacity="${(.065+.075*(1-warmth)).toFixed(3)}"/></linearGradient></defs>
 <g filter="url(#far-room)">${room}</g>
 <rect width="540" height="960" fill="url(#room-air)"/>`;
}
export function windowLight([x,y],strength){
 if(strength<.001)return '';
 const cx=96+.42*(x-180),cy=Math.max(80,Math.min(360,y-54));
 return `<defs><radialGradient id="soft-key">
 <stop stop-color="#ffebbe" stop-opacity=".85"/>
 <stop offset=".58" stop-color="#ffe4b8" stop-opacity=".34"/>
 <stop offset="1" stop-color="#ffe8c8" stop-opacity="0"/></radialGradient></defs>
 <ellipse cx="${cx}" cy="${cy}" rx="360" ry="398" fill="url(#soft-key)" opacity="${strength.toFixed(3)}"/>`;
}

// Matte wood details live on the same support plane and camera as the objects.
// World coordinates ensure all texture follows head turns, not the screen.
export function tableMaterial(poly,p,{id,x0,x1,z0,z1,y,weight=1}){
 const dz=z1-z0,dx=x1-x0,at=(x,z)=>p(x,y+.0015,z);
 const plane=(xa,xb,za,zb,fill)=>poly([[xa,y+.001,za],[xb,y+.001,za],[xb,y+.001,zb],[xa,y+.001,zb]],fill);
 const clip=plane(x0,x1,z0,z1,'white');
 const point=a=>a.map(n=>n.toFixed(2)).join(' ');
 const rgba=(c,o)=>'<stop stop-color="'+c+'" stop-opacity="'+o+'"/>';
 let s='<defs><clipPath id="'+id+'-clip">'+clip+'</clipPath><linearGradient id="'+id+'-shade" x1=".12" y1="0" x2=".88" y2="1">'+rgba('#f5d6a9','.14')+'<stop offset=".46" stop-color="#8a6c50" stop-opacity=".02"/><stop offset="1" stop-color="#46372c" stop-opacity=".30"/></linearGradient></defs><g clip-path="url(#'+id+'-clip)" opacity="'+weight+'">'+plane(x0,x1,z0,z1,'url(#'+id+'-shade)');
 for(let i=0;i<5;i++){
   const a=z0+dz*(i+.08)/5,b=z0+dz*(i+.91)/5;
   s+=plane(x0,x1,a,b,i%2?'#d9b58b':'#71543c').replace('/>',' opacity=".025"/>');
 }
 for(let i=0;i<27;i++){
   const z=z0+dz*(.038+.91*i/26+.012*Math.sin(i*2.73)),a=x0+dx*(.018+.18*(i%4)),b=x1-dx*(.018+.17*(i%3));
   const A=at(a,z),B=at(a+(b-a)*.32,z+dz*.021*Math.sin(i*1.73)),C=at(a+(b-a)*.71,z-dz*.015*Math.cos(i*2.13)),D=at(b,z+dz*.006*Math.sin(i));
   s+='<path d="M'+point(A)+' C'+point(B)+' '+point(C)+' '+point(D)+'" stroke="'+(i%3===0?'#e9caa1':'#76583c')+'" stroke-opacity="'+(i%3===0?.17:.12)+'" stroke-width="'+(i%5===0?1.35:.85)+'" fill="none" stroke-linecap="round"/>';
 }
 return s+'</g>';
}
// A small folded cloth, anchored to tabletop. No character pose or prop timing changes.
export function foldedNapkin(poly,p,{id,x,z,y,w=.17,d=.105,color='#c5b69e'}){
 const pts=(xx,zz,yy)=>[[x+xx,yy,z+zz],[x+w+xx,yy,z+zz],[x+w+xx,yy,z+d+zz],[x+xx,yy,z+d+zz]];
 const top=pts(0,0,y+.009),bottom=pts(0,0,y+.002);
 const A=p(x+.019,y+.010,z+.014),B=p(x+w-.019,y+.010,z+.014),C=p(x+w-.019,y+.010,z+d-.016);
 let s='<defs><linearGradient id="'+id+'-cloth" x1=".1" y1="0" x2=".87" y2="1"><stop stop-color="#e2d4bc"/><stop offset=".5" stop-color="'+color+'"/><stop offset="1" stop-color="#948773"/></linearGradient><radialGradient id="'+id+'-ao"><stop stop-color="#514334" stop-opacity=".29"/><stop offset=".52" stop-color="#514334" stop-opacity=".14"/><stop offset="1" stop-color="#514334" stop-opacity="0"/></radialGradient></defs>';
 s+=poly(pts(.012,-.012,y+.001),'url(#'+id+'-ao)')+poly([bottom[0],bottom[1],top[1],top[0]],'#8f7e68')+poly(top,'url(#'+id+'-cloth)')+
 '<path d="M'+A.join(' ')+'L'+B.join(' ')+'L'+C.join(' ')+'" fill="none" stroke="#7f7666" stroke-opacity=".26" stroke-width="1.1" stroke-linecap="round"/>';
 return s;
}
export function fabricVolume(asset,id,seamSafe=false){
 const match=asset.match(/<path data-part="torso" d="([^"]+)"[^>]*(?:\/>|><\/path>)/);
 if(!match)return asset;
 const clip=id+'-clip';
 const decor='<defs><clipPath id="'+clip+'"><path d="'+match[1]+'"/></clipPath><radialGradient id="'+id+'-sh"><stop stop-color="#40372f" stop-opacity=".26"/><stop offset=".44" stop-color="#40372f" stop-opacity=".13"/><stop offset="1" stop-color="#40372f" stop-opacity="0"/></radialGradient><radialGradient id="'+id+'-li"><stop stop-color="#ead1ad" stop-opacity=".24"/><stop offset=".48" stop-color="#ead1ad" stop-opacity=".10"/><stop offset="1" stop-color="#ead1ad" stop-opacity="0"/></radialGradient></defs><g clip-path="url(#'+clip+')"><ellipse cx="91" cy="385" rx="36" ry="112" transform="rotate(-13 91 385)" fill="url(#'+id+'-sh)"/><ellipse cx="270" cy="394" rx="43" ry="129" transform="rotate(16 270 394)" fill="url(#'+id+'-sh)"/><ellipse cx="149" cy="338" rx="73" ry="114" transform="rotate(-17 149 338)" fill="url(#'+id+'-li)"/><ellipse cx="182" cy="284" rx="49" ry="18" fill="url(#'+id+'-sh)" opacity=".72"/><ellipse cx="207" cy="420" rx="30" ry="105" transform="rotate(-16 207 420)" fill="url(#'+id+'-sh)" opacity=".37"/></g>';
 if(seamSafe){
 const gentle=decor.replaceAll('stop-opacity=".26"','stop-opacity=".17"').replaceAll('stop-opacity=".13"','stop-opacity=".075"').replaceAll('stop-opacity=".24"','stop-opacity=".18"').replaceAll('stop-opacity=".10"','stop-opacity=".065"').replace('cx="91" cy="385" rx="36" ry="112"','cx="140" cy="390" rx="26" ry="99"').replace('rotate(-13 91 385)','rotate(-13 140 390)').replace('cx="270" cy="394" rx="43" ry="129"','cx="219" cy="400" rx="29" ry="102"').replace('rotate(16 270 394)','rotate(16 219 400)').replace('cx="149" cy="338" rx="73" ry="114"','cx="173" cy="350" rx="54" ry="106"').replace('rotate(-17 149 338)','rotate(-17 173 350)');
 return asset.replace(match[0],match[0]+gentle);
 }
 return asset.replace(match[0],match[0]+decor);
}

// Low tissue holder groups the shared refreshments. Top, sides, seam and tissue
// are authored at the same physical anchors, with subdued wood and paper.
export function tissueHolder(poly,p,{id,x,z,y,w=.23,d=.12,h=.067}){
 const xx=x+w,zz=z+d,yy=y+h;
 const face=(points,fill)=>poly(points,fill);
 const floor=[[x-.016,y+.001,z-.017],[xx+.025,y+.001,z-.017],[xx+.025,y+.001,zz+.008],[x-.016,y+.001,zz+.008]];
 const front=[[x,y,z],[xx,y,z],[xx,yy,z],[x,yy,z]], side=[[xx,y,z],[xx,y,zz],[xx,yy,zz],[xx,yy,z]], top=[[x,yy,z],[xx,yy,z],[xx,yy,zz],[x,yy,zz]];
 const slot=[[x+w*.18,yy+.001,z+d*.43],[x+w*.82,yy+.001,z+d*.43],[x+w*.82,yy+.001,z+d*.59],[x+w*.18,yy+.001,z+d*.59]];
 const point=(a,b,c)=>p(a,b,c).map(n=>n.toFixed(2)).join(' ');
 const A=point(x+w*.22,yy+.002,z+d*.51),B=point(x+w*.38,yy+.064,z+d*.50),C=point(x+w*.56,yy+.033,z+d*.49),D=point(x+w*.76,yy+.021,z+d*.51),E=point(x+w*.71,yy+.002,z+d*.55);
 return '<defs><linearGradient id="'+id+'-front" x1="0" y1="0" x2=".85" y2="1"><stop stop-color="#b59b7f"/><stop offset=".52" stop-color="#987b61"/><stop offset="1" stop-color="#74604e"/></linearGradient><linearGradient id="'+id+'-paper" x1=".12" y1="0" x2=".83" y2="1"><stop stop-color="#e8dfcb"/><stop offset=".55" stop-color="#cec2ac"/><stop offset="1" stop-color="#aca08e"/></linearGradient><radialGradient id="'+id+'-ao"><stop stop-color="#493b30" stop-opacity=".38"/><stop offset=".55" stop-color="#493b30" stop-opacity=".17"/><stop offset="1" stop-color="#493b30" stop-opacity="0"/></radialGradient></defs>'+face(floor,'url(#'+id+'-ao)')+face(side,'#88735d')+face(front,'url(#'+id+'-front)')+face(top,'#b7a187')+face(slot,'#68574a')+'<path d="M'+A+' Q'+B+' '+C+' T'+D+' L'+E+'Z" fill="url(#'+id+'-paper)"/><path d="M'+point(x+.014,yy-.012,z-.001)+' L'+point(xx-.014,yy-.012,z-.001)+'" stroke="#e4cbad" stroke-opacity=".30" stroke-width=".9" stroke-linecap="round"/>';
}

// Window and horizontal receiver are projected in the authored world, not screen overlays.
// Background light precedes characters; receiver light precedes props and hands.
const lightPoint=(P,v)=>{try{const q=P(...v);return q.every(Number.isFinite)&&q.every(x=>Math.abs(x)<20000)?q:null}catch{return null}};
const xy=q=>q.map(x=>x.toFixed(2)).join(',');
const clamp01=x=>Math.min(1,Math.max(0,x));
const lightMix=(a,b,t)=>"#"+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,"0")).join("");
export function emotionalWindow(P,{id,window,target,energy=.5,warmth=.5,time=0,motes=0}){
 const [x0,x1,y0,y1,z]=window,center=lightPoint(P,[(x0+x1)/2,(y0+y1)/2,z]),high=lightPoint(P,[x0+.1*(x1-x0),y1-.07*(y1-y0),z]),low=lightPoint(P,[x1-.1*(x1-x0),y0+.14*(y1-y0),z]),end=lightPoint(P,target);
 if(!center||!high||!low||!end)return '';
 const e=clamp01(energy),w=clamp01(warmth),rad=Math.max(70,Math.min(340,Math.hypot(high[0]-low[0],high[1]-low[1])*.82)),vec=[end[0]-center[0],end[1]-center[1]],length=Math.max(1,Math.hypot(...vec)),n=[-vec[1]/length,vec[0]/length],a=[end[0]+n[0]*rad*.22,end[1]+n[1]*rad*.22],b=[end[0]-n[0]*rad*.37,end[1]-n[1]*rad*.37];
 const color=lightMix('#ffeac6','#ffe2a6',w),halo=lightMix('#e9e4d7','#fff1ce',w);
 let out='<defs><radialGradient id="'+id+'-glow"><stop stop-color="'+halo+'" stop-opacity=".40"/><stop offset=".42" stop-color="'+color+'" stop-opacity=".21"/><stop offset="1" stop-color="'+color+'" stop-opacity="0"/></radialGradient><linearGradient id="'+id+'-beam" gradientUnits="userSpaceOnUse" x1="'+center[0]+'" y1="'+center[1]+'" x2="'+end[0]+'" y2="'+end[1]+'"><stop stop-color="'+color+'" stop-opacity=".30"/><stop offset=".47" stop-color="'+color+'" stop-opacity=".12"/><stop offset="1" stop-color="'+color+'" stop-opacity="0"/></linearGradient><filter id="'+id+'-feather" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="11"/></filter></defs>';
 out+='<g data-light="window-atmosphere" opacity="'+e.toFixed(3)+'"><ellipse cx="'+center[0]+'" cy="'+center[1]+'" rx="'+rad+'" ry="'+rad*1.15+'" fill="url(#'+id+'-glow)"/><polygon points="'+[high,low,a,b].map(xy).join(' ')+'" fill="url(#'+id+'-beam)" filter="url(#'+id+'-feather)"/>';
 if(motes>0)for(let i=0;i<5;i++){const u=.17+i*.14,dx=Math.sin(i*2.399+time*.24)*.035,dy=Math.sin(i*1.73+time*.21)*.025;const q=lightPoint(P,[(x0+x1)/2+(target[0]-(x0+x1)/2)*u+dx,(y0+y1)/2+(target[1]-(y0+y1)/2)*u+dy,z+(target[2]-z)*u]);if(q&&q[0]>0&&q[0]<540&&q[1]>0&&q[1]<960)out+='<circle cx="'+q[0].toFixed(2)+'" cy="'+q[1].toFixed(2)+'" r="'+(.6+.45*(i%3))+'" fill="#fff0ce" opacity="'+(motes*(.30+.19*Math.sin(time*.41+i))).toFixed(3)+'"/>';}
 return out+'</g>';
}
// A physical projected two-pane window footprint, clipped in X/Z before projecting.
export function emotionalReceiver(P,{id,window,rect,energy=.5,warmth=.5,dx=.75,dz=-.85,projectPolygon}){
 const [x0,x1,y0,y1,z]=window,[a,b,y,c,d]=rect;
 const clipBoundary=(pts,axis,k,less)=>{const result=[];for(let i=0;i<pts.length;i++){const v=pts[i],u=pts[(i+1)%pts.length],iv=less?v[axis]<=k:v[axis]>=k,iu=less?u[axis]<=k:u[axis]>=k;if(iv)result.push(v);if(iv!==iu){const t=(k-v[axis])/(u[axis]-v[axis]);result.push([v[0]+(u[0]-v[0])*t,v[1]+(u[1]-v[1])*t]);}}return result};
 const clip=pts=>[[0,a,false],[0,b,true],[1,c,false],[1,d,true]].reduce((q,[axis,k,less])=>clipBoundary(q,axis,k,less),pts);
 const rectPts=[[a,y+.003,c],[b,y+.003,c],[b,y+.003,d],[a,y+.003,d]];
 const shape=(pts,fill)=>{if(projectPolygon)return projectPolygon(pts,fill);const q=pts.map(v=>lightPoint(P,v));return q.some(v=>!v)||q.length<3?'':'<polygon points="'+q.map(xy).join(' ')+'" fill="'+fill+'"/>'};
 const recv=shape(rectPts,'white');if(!recv)return '';
 const w=clamp01(warmth),e=clamp01(energy),key=lightMix('#f4e2c5','#ffe3a8',w),bounce=lightMix('#d5c5a8','#e7bd87',w);
 const far=lightPoint(P,[(a+b)/2,y+.003,d]);const near=lightPoint(P,[(a+b)/2,y+.003,c+(d-c)*.56])||lightPoint(P,[(a+b)/2,y+.003,c+(d-c)*.80]);if(!near||!far)return '';
 const rk=(x,h)=>[x+dx*(h-y),z+dz*(h-y)],mid=(x0+x1)*.5;
 let out='<defs><clipPath id="'+id+'-clip">'+recv+'</clipPath><filter id="'+id+'-soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6.5"/></filter><linearGradient id="'+id+'-bounce" gradientUnits="userSpaceOnUse" x1="'+far[0]+'" y1="'+far[1]+'" x2="'+near[0]+'" y2="'+near[1]+'"><stop stop-color="'+bounce+'" stop-opacity=".11"/><stop offset=".52" stop-color="'+bounce+'" stop-opacity=".045"/><stop offset="1" stop-color="#73665b" stop-opacity=".085"/></linearGradient></defs><g data-light="receiver" clip-path="url(#'+id+'-clip)" opacity="'+e.toFixed(3)+'">'+shape(rectPts,'url(#'+id+'-bounce)')+'';
 for(const [lo,hi] of [[x0,mid-.033],[mid+.033,x1]]){const plane=clip([rk(lo,y0),rk(hi,y0),rk(hi,y1),rk(lo,y1)]);const q=shape(plane.map(([x,z])=>[x,y+.003,z]),key);if(plane.length>=3&&q)out+='<g opacity=".23" filter="url(#'+id+'-soft)">'+q+'</g>';}
 return out+'</g>';
}

// Steam is tied to the actual rim projection, not a free-floating effect.
export function warmSteam(P,{id,center,time,energy}){const q=lightPoint(P,center),top=lightPoint(P,[center[0],center[1]+.115,center[2]]);if(!q||!top||energy<.001)return '';const h=Math.max(12,Math.min(38,Math.abs(q[1]-top[1])));let out='<defs><linearGradient id="'+id+'-fade" x1="0" y1="1" x2="0" y2="0"><stop stop-color="#fff4da" stop-opacity="0"/><stop offset=".32" stop-color="#fff4da" stop-opacity=".58"/><stop offset="1" stop-color="#fff4da" stop-opacity="0"/></linearGradient><filter id="'+id+'-soft"><feGaussianBlur stdDeviation="1.9"/></filter></defs><g transform="translate('+xy(q)+')" opacity="'+(energy*.60).toFixed(3)+'" filter="url(#'+id+'-soft)">';for(let i=0;i<2;i++){const x=(i-.5)*6,drift=Math.sin(time*.85+i*1.8)*3;out+='<path d="M'+x+' -1 C'+(x-4+drift)+' '+(-h*.31)+' '+(x+5+drift)+' '+(-h*.57)+' '+(x+drift)+' '+(-h)+'" fill="none" stroke="url(#'+id+'-fade)" stroke-width="2.6" stroke-linecap="round"/>';}return out+'</g>';}
