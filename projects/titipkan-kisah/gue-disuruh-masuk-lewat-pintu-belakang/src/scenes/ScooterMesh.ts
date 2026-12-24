import type {Vec3, VolumeFace} from './ProjectedVolume';

/** Stylized, rigid scooter. Source units: x forward, y up, z across the body.
 * The two tire treads, stand foot and seat/helmet share actual 3D contact anchors.
 * No camera-specific offsets, silhouettes or flattened artwork. */
const PI=Math.PI,TAU=PI*2;
const pt=(x:number,y:number,z:number):Vec3=>({x,y,z});
const add=(a:Vec3,b:Vec3)=>pt(a.x+b.x,a.y+b.y,a.z+b.z);
const sub=(a:Vec3,b:Vec3)=>pt(a.x-b.x,a.y-b.y,a.z-b.z);
const mul=(a:Vec3,s:number)=>pt(a.x*s,a.y*s,a.z*s);
const dot=(a:Vec3,b:Vec3)=>a.x*b.x+a.y*b.y+a.z*b.z;
const cross=(a:Vec3,b:Vec3)=>pt(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);
const unit=(a:Vec3)=>mul(a,1/Math.max(1e-8,Math.hypot(a.x,a.y,a.z)));
const mean=(a:Vec3[])=>mul(a.reduce(add,pt(0,0,0)),1/a.length);
const hex=(n:number)=>Math.min(255,Math.max(0,Math.round(n))).toString(16).padStart(2,'0');
const colorMix=(a:string,b:string,t:number)=>'#'+[1,3,5].map(i=>hex(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t)).join('');
const F:VolumeFace[]=[];
function face(points:Vec3[],color:string,tag:string,outward:Vec3,unlit=false){
 const n=cross(sub(points[1],points[0]),sub(points[2],points[0]));
 if(Math.hypot(n.x,n.y,n.z)<1e-6)return;
 if(dot(n,outward)<0)points=[...points].reverse();
 F.push({points,color,tag,unlit});
}
function ring(axis:'x'|'y',t:number,mid:number,r1:number,r2:number,n:number):Vec3[]{
 return Array.from({length:n},(_,i)=>{const a=TAU*i/n;return axis==='x'?pt(t,mid+r1*Math.cos(a),r2*Math.sin(a)):pt(mid+r1*Math.cos(a),t,r2*Math.sin(a));});
}
/** Closed cross-sectional loft. Actual rounded width varies along its own local axis. */
function loft(axis:'x'|'y',sections:number[][],color:string,tag:string,n=18){
 // Add a monotone interpolated section between the primary design sections.
 // No dimension overshoot; the seat's highest point remains exactly y=84.4.
 const smoothBody=/rear-body|front-cowl|saddle|floor-frame|foot-board/.test(tag);
 const original=sections;
 if(smoothBody) {
  const sample=(i:number,k:number,t:number)=>{
   const a=original[i][k],b=original[i+1][k],prev=original[Math.max(0,i-1)][k],next=original[Math.min(original.length-1,i+2)][k];
   const v=((2*t*t*t-3*t*t+1)*a+(t*t*t-2*t*t+t)*.5*(b-prev)+(-2*t*t*t+3*t*t)*b+(t*t*t-t*t)*.5*(next-a));
   return Math.max(Math.min(a,b),Math.min(Math.max(a,b),v));
  };
  sections=original.flatMap((s,i)=>i===original.length-1?[s]:[s,[.5*(s[0]+original[i+1][0]),sample(i,1,.5),sample(i,2,.5),sample(i,3,.5)]]);
 }
 if(tag==='saddle')sections=sections.map(s=>[s[0],s[1],Math.min(s[2],84.4-s[1]),s[3]]);
 const rs=sections.map(s=>ring(axis,s[0],s[1],s[2],s[3],n));
 for(let i=0;i<rs.length-1;i++){
  for(let j=0;j<n;j++){const k=(j+1)%n,p=[rs[i][j],rs[i+1][j],rs[i+1][k],rs[i][k]];
   const c=mean(p),m=(sections[i][1]+sections[i+1][1])/2;
   face(p,color,tag,axis==='x'?pt(0,c.y-m,c.z):pt(c.x-m,0,c.z));}
 }
 face(rs[0],color,tag,axis==='x'?pt(-1,0,0):pt(0,-1,0));
 face(rs[rs.length-1],color,tag,axis==='x'?pt(1,0,0):pt(0,1,0));
}
function ellipsoid(c:Vec3,rx:number,ry:number,rz:number,color:string,tag:string,n=20,m=10){
 const surf=(lat:number,lon:number)=>pt(c.x+rx*Math.sin(lat)*Math.cos(lon),c.y+ry*Math.cos(lat),c.z+rz*Math.sin(lat)*Math.sin(lon));
 const rs=Array.from({length:m+1},(_,j)=>Array.from({length:n},(_,i)=>surf(PI*j/m,TAU*i/n)));
 for(let j=0;j<m;j++)for(let i=0;i<n;i++){const k=(i+1)%n,ps=j===0?[rs[0][i],rs[1][i],rs[1][k]]:j===m-1?[rs[j][i],rs[m][i],rs[j][k]]:[rs[j][i],rs[j+1][i],rs[j+1][k],rs[j][k]];
  const p=mean(ps);face(ps,color,tag,pt((p.x-c.x)/(rx*rx),(p.y-c.y)/(ry*ry),(p.z-c.z)/(rz*rz)));}
}
function tube(a:Vec3,b:Vec3,r:number,color:string,tag:string,n=10,r2=r){
 const ax=unit(sub(b,a)),base=Math.abs(ax.y)<.88?pt(0,1,0):pt(1,0,0);
 const u=unit(cross(ax,base)),v=unit(cross(ax,u));
 const mk=(c:Vec3,rr:number)=>Array.from({length:n},(_,i)=>add(c,add(mul(u,rr*Math.cos(TAU*i/n)),mul(v,rr*Math.sin(TAU*i/n)))));
 const l=mk(a,r),h=mk(b,r2);let m=mul(add(a,b),.5);
 for(let i=0;i<n;i++){const j=(i+1)%n,ps=[l[i],l[j],h[j],h[i]],v=sub(mean(ps),m);face(ps,color,tag,sub(v,mul(ax,dot(v,ax))));}
 face(l,color,tag,mul(ax,-1));face(h,color,tag,ax);
}
function wheel(cx:number,tag:string){
 const c=pt(cx,26,0),n=32,m=10;
 const v=(a:number,b:number)=>pt(cx+(20+6*Math.cos(b))*Math.cos(a),26+(20+6*Math.cos(b))*Math.sin(a),7.3*Math.sin(b));
 // True torus tyre. Cross section turns into a tread at quarter views.
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){
  const a=TAU*i/n,b=TAU*j/m,aa=TAU*(i+1)/n,bb=TAU*(j+1)/m;
  const ps=[v(a,b),v(aa,b),v(aa,bb),v(a,bb)];
  const center=pt(cx+20*Math.cos((a+aa)/2),26+20*Math.sin((a+aa)/2),0);
  const mat=Math.abs(Math.sin((b+bb)/2))>.74?'#3b4941':'#303d36';
  face(ps,mat,tag+'-tire',sub(mean(ps),center));
 }
 // Actual rim well between sidewalls; reflective ring and inset disc on both sides.
 tube(pt(cx,26,-4.6),pt(cx,26,4.6),16.4,'#54665a',tag+'-rim-barrel',24);
 for(const side of [-1,1]){
  const z=side*5.05, zRing=side*5.7, circle=(r:number,a:number,zz=z)=>pt(cx+r*Math.cos(a),26+r*Math.sin(a),zz);
  for(let i=0;i<n;i++){
   const a=TAU*i/n,b=TAU*(i+1)/n;
   face([circle(15.8,a),circle(16.9,a,zRing),circle(16.9,b,zRing),circle(15.8,b)],'#b2bbab',tag+'-rim-lip',pt(0,0,side));
   face([circle(14.2,a,z),circle(15.8,a,z),circle(15.8,b,z),circle(14.2,b,z)],'#829689',tag+'-rim-ring',pt(0,0,side));
  }
  // Five broad, rounded-looking spokes over the recessed disc. Shared hub axis.
  const zs=side*5.25;
  for(let i=0;i<5;i++){
   const a=i*TAU/5+.20;
   face([circle(5.4,a-.34,zs),circle(14.6,a-.12,zs),circle(14.6,a+.13,zs),circle(6.5,a+.38,zs)],'#a3b0a3',tag+'-spoke',pt(0,0,side));
  }
  tube(pt(cx,26,side*4.7),pt(cx,26,side*7.35),6.3,'#9cae9c',tag+'-hub',16);
 }
 tube(pt(cx,26,-9),pt(cx,26,9),2.5,'#677d70',tag+'-axle',12);
}
function fender(cx:number,tag:string,start:number,end:number){
 const n=18,m=4;
 // Arched shell with a rounded crown; inner surface has wall thickness.
 const v=(a:number,w:number,inner=false)=>{
  const r=29.1-1.8*Math.abs(w)**2-(inner?2:0);
  return pt(cx+r*Math.cos(a),26+r*Math.sin(a),12*w);
 };
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){
  const a=start+(end-start)*i/n,b=start+(end-start)*(i+1)/n,w=-1+2*j/m,q=-1+2*(j+1)/m;
  const out=pt(Math.cos((a+b)/2),Math.sin((a+b)/2),0);
  face([v(a,w),v(b,w),v(b,q),v(a,q)],'#789a86',tag,out);
  face([v(a,w,true),v(b,w,true),v(b,q,true),v(a,q,true)],'#4c6859',tag+'-inner',mul(out,-1));
 }
 for(let i=0;i<n;i++)for(const side of [-1,1]){
  const a=start+(end-start)*i/n,b=start+(end-start)*(i+1)/n;
  face([v(a,side),v(b,side),v(b,side,true),v(a,side,true)],'#587b68',tag+'-hem',pt(0,0,side));
 }
}
function riderHelmet(){
 const c=pt(-65,103.4,0),rx=18,ry=19,rz=17;
 // Single watertight skin. The visor and crown stripes are material regions
 // cut by the *same shared vertices*; no coincident overlaid shell polygons,
 // checkerboard z-fighting, or broken stripes are possible.
 const surf=(lat:number,lon:number)=>{
  // Taper lower chin/rear subtly, while keeping crown extents and exact seat base.
  const low=Math.max(0,(lat-1.70)/(PI-1.70)),taper=1-.10*low;
  return pt(c.x+rx*taper*Math.sin(lat)*Math.cos(lon),Math.max(84.4,c.y+ry*Math.cos(lat)),c.z+rz*taper*Math.sin(lat)*Math.sin(lon));
 };
 const wrap=(a:number)=>((a%TAU)+TAU)%TAU;
 const unique=(xs:number[])=>xs.sort((a,b)=>a-b).filter((x,i)=>i===0||Math.abs(x-xs[i-1])>1e-7);
 const lats=unique([...Array.from({length:15},(_,i)=>PI*i/14),.20,.94,1.30,1.38,2.48,2.58]);
 // Shared azimuth boundaries for stripes, gasket, visor, glint.
 const lons=unique([...Array.from({length:29},(_,i)=>TAU*i/28),...[-1.20,-1.10,1.10,1.20,.35,.52,1.25,1.42,1.68,1.85,-1.25,-1.42,-1.68,-1.85].map(wrap)]);
 const signed=(a:number)=>a>PI?a-TAU:a;
 for(let j=0;j<lats.length-1;j++)for(let i=0;i<lons.length-1;i++){
  const t=lats[j],u=lats[j+1],a=lons[i],b=lons[i+1],mid=(t+u)/2,ang=signed((a+b)/2),aa=Math.abs(ang);
  const startPole=j===0,endPole=j===lats.length-2;
  const vs=startPole?[surf(0,a),surf(u,a),surf(u,b)]:endPole?[surf(t,a),surf(PI,a),surf(t,b)]:[surf(t,a),surf(u,a),surf(u,b),surf(t,b)];
  let col='#15955e',tag='helmet-shell';
  if(mid>=1.30&&mid<=2.58&&aa<=1.20){col='#304d43';tag='helmet-visor-rim';}
  if(mid>=1.38&&mid<=2.48&&aa<=1.10){col='#45645e';tag='helmet-visor';}
  // Narrow soft reflection in the actual shield, not an intersecting strip.
  if(mid>=1.38&&mid<=2.48&&ang>=.35&&ang<=.52){col='#6e9187';tag='helmet-visor-glint';}
  if(mid>=.20&&mid<=.94&&((aa>=1.25&&aa<=1.42)||(aa>=1.68&&aa<=1.85))){col='#e4f0dc';tag='helmet-crown-stripe';}
  const p=mean(vs);face(vs,col,tag,pt((p.x-c.x)/(rx*rx),(p.y-c.y)/(ry*ry),(p.z-c.z)/(rz*rz)),tag==='helmet-crown-stripe');
 }
 // Project original Grab-style wordmark strokes onto the actual side skin on *both* sides.
 // Letter polylines use 0..13.8 by 0..4.4 local type units, not an SVG billboard.
 const glyphs=[
  [[3.0,3.8],[2.5,4.4],[1.0,4.4],[.3,3.5],[.1,1.4],[.9,.4],[2.4,.4],[3.15,1.1],[3.15,2.2],[1.8,2.2]],
  [[4.2,.4],[4.2,2.7],[4.9,3.2],[5.7,3.2]],
  [[8.9,1.5],[8.9,2.7],[8.0,3.2],[6.8,3.0],[6.3,2.1],[6.5,.9],[7.4,.5],[8.2,.7],[8.9,1.5],[8.9,.45]],
  [[10.2,4.4],[10.2,1.5],[10.9,.5],[12.3,.5],[13.4,1.3],[13.4,2.5],[12.6,3.15],[11.4,3.1],[10.2,2.2]]
 ];
 const on=(x:number,y:number,side:number)=>{const xx=x-6.7,yy=(y+107.4)-c.y,zz=Math.sqrt(Math.max(.0001,1-(xx/rx)**2-(yy/ry)**2))*(rz+.58);return pt(c.x+(side>0?xx:-xx),c.y+yy,side*zz);};
 for(const side of [-1,1])for(const line of glyphs)for(let i=0;i<line.length-1;i++){
  const a=line[i],b=line[i+1],dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy);if(d<.01)continue;
  const wx=-dy/d*.29,wy=dx/d*.29;
  const ps=[on(a[0]+wx,a[1]+wy,side),on(b[0]+wx,b[1]+wy,side),on(b[0]-wx,b[1]-wy,side),on(a[0]-wx,a[1]-wy,side)];
  face(ps,'#e5eddd','helmet-grab-mark',pt(0,.2,side),true);
 }
}
export function scooterMesh():VolumeFace[]{
 F.length=0;
 // Chassis and step-through. Broad radii anchor the body over a single axle pair.
 wheel(-67,'wheel-rear');wheel(67,'wheel-front');
 fender(-67,'rear-fender',PI*.16,PI*.88);
 fender(67,'front-fender',PI*.10,PI*.98);
 // Cast fork tubes genuinely bridge rear of head tube and front axle on both sides.
 for(const side of [-1,1]){
  tube(pt(49,84,side*5.8),pt(67,26,side*7.7),3.0,'#40564a','front-fork',10,3.9);
  tube(pt(53,69,side*6.1),pt(66,31,side*7.8),2.26,'#a9b4a4','fork-piston',10,2.55);
 }
 // Rear casing, frame and underfloor have physical cross sections (not extruded artwork planes).
 loft('x',[[-97,65,4,4],[-94,65,13,10],[-87,64,15,15],[-71,62.75,15.75,17],[-52,61.95,15.95,16],[-37,59.75,15.75,14],[-26,53,10,11],[-21,48,5,9]],'#6e9483','rear-body',18);
 loft('x',[[-32,46,5,10],[-23,41.75,5.25,14],[-9,40.65,5.35,15.7],[13,40.65,5.35,15.7],[27,43,5,15],[39,48.5,7.5,13]],'#43665a','floor-frame',16);
 loft('x',[[-27,47,2.4,13.5],[-13,46,2.2,16],[12,46,2.2,16],[25,48,2.5,15],[33,51,3,13]],'#506d62','foot-board',14);
 // Side and underside drive case with believable robust rear hub connection.
 ellipsoid(pt(-55,31,10),24,8,6.3,'#4f6156','drive-case',18,8);
 ellipsoid(pt(-54,31,15.2),16,5.1,2.2,'#a0ae9c','drive-case-cap',16,7);
 tube(pt(-67,26,8),pt(-40,34,8),4.2,'#56695c','rear-swingarm',10,4.3);
 // Back lamp wraps the endpoint.
 ellipsoid(pt(-94,72,0),4.8,4,10,'#ad6b5c','rear-lamp',12,6);
 // Front shield rises above wheel, its true curved cross-section changes in perspective.
 loft('y',[[48,43,8,9],[52,47,10,11],[64,44,10,14],[77,47,12,16],[86,56,15,17],[93,63,14.5,16],[99,62,11.5,12.8],[101,59,7,9.5]],'#82a590','front-cowl',20);
 // Integrated inset headlight extends across front, with rounded cavity and lens.
 ellipsoid(pt(72.5,91,0),6.4,5.9,12.4,'#4e6c5c','headlamp-housing',18,8);
 ellipsoid(pt(76.8,92,0),3.9,4.0,10.1,'#d5d9bd','headlamp-lens',18,7);
 // Rear saddle has a load-bearing thick top with actual width, tapered at ends.
 loft('x',[[-97,80,2,4],[-91,80,4.3,12],[-78,80.1,4.3,15.6],[-65,80.2,4.2,16],[-48,79,4,15],[-31,77.8,3.3,12],[-17,77,3.3,8],[-12,77,1.5,3.5]],'#43584c','saddle',20);
 // Rear passenger grab rail wraps across the saddle.
 tube(pt(-92,81,-11),pt(-101,82,-10),1.8,'#a9b3a0','grab-rail',9);
 tube(pt(-101,82,-10),pt(-102,82,10),1.8,'#a9b3a0','grab-rail',9);
 tube(pt(-102,82,10),pt(-92,81,11),1.8,'#a9b3a0','grab-rail',9);
 // Steering stem, handlebar, grips, and a matched pair of mirror stalks.
 tube(pt(54,96,0),pt(59,107,0),3.2,'#456254','steering-stem',12);
 ellipsoid(pt(59,105.5,0),10,4.5,12,'#658975','handlebar-cowl',16,7);
 for(const side of [-1,1]){
  tube(pt(60,106,side*5),pt(61,107,side*18),1.9,'#48675a','handlebar',10);
  tube(pt(61,107,side*17),pt(59,106.5,side*24.1),2.9,'#34493e','rubber-grip',10);
  tube(pt(59,107,side*17),pt(53,119,side*20),1.1,'#566e5f','mirror-stalk',9);
  ellipsoid(pt(53,122,side*20),3.4,3,8.6,'#405b4c','mirror-casing',12,6);
  ellipsoid(pt(49.8,122,side*20),.9,2.2,6.8,'#a8b9aa','mirror-glass',12,5);
 }
 // Side stand touches world floor. Pads share y=0 and tyre bottoms are y=0.
 tube(pt(-17,41,8),pt(-30,1.2,14),1.5,'#5a6f5e','side-stand',10,1.3);
 tube(pt(-30,1.2,14),pt(-23,1.2,14),1.13,'#556b59','stand-foot',10);
 riderHelmet();
 return F.slice();
}

