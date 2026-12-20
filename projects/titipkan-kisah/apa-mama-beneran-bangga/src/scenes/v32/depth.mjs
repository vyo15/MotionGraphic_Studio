// Soft focus is applied only to the environment. Keep the furniture edge and
// the characters crisp. The wide key is biased to the window on camera left.
export function softenRoom(room,sigma){
 const blur=Math.min(2.35,sigma);
 return `<defs>
 <filter id="far-room" filterUnits="userSpaceOnUse" x="-20" y="-20" width="580" height="1000" color-interpolation-filters="sRGB">
 <feGaussianBlur stdDeviation="${blur.toFixed(2)}"/></filter>
 <linearGradient id="room-air" x1="0" y1="0" x2=".94" y2=".46">
 <stop stop-color="#ffe6b6" stop-opacity=".13"/><stop offset=".52" stop-color="#fff3db" stop-opacity=".025"/>
 <stop offset="1" stop-color="#584c52" stop-opacity=".072"/></linearGradient></defs>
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
