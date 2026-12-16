// Rich Organic V6-inspired source candidate; scene timing and artwork geometry stay unchanged.
// Global frames: S09=1069, S10=1180, S11=1402, S12=1510; closing start follows manifest (V10 S13=1762).
// Latest dialogue candidate: "kasih abang" at 1379; reaction begins 1381. No VO retime.
const smooth=(x:number)=>{const t=Math.max(0,Math.min(1,x));return t*t*(3-2*t);};
const ramp=(f:number,a:number,b:number)=>smooth((f-a)/(b-a));
export const endingColor=(f:number)=>{
 const happy=ramp(f,1069,1095)*(1-ramp(f,1381,1405));
 const disappointment=ramp(f,1381,1405);
 const grief=ramp(f,1405,1467);
 const recovery=ramp(f,1510,1746);
 return {happy,disappointment,grief,recovery};
};
export const mixPaint=(base:string,target:string,t:number)=>'#'+[1,3,5].map(i=>Math.round(parseInt(base.slice(i,i+2),16)*(1-t)+parseInt(target.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
const luma=[.2126,.7152,.0722];
const neutral=[1.2216,-.0761,-.0334,0,-.0641,-.0446,1.1736,-.0150,0,-.0562,-.0670,-.0660,1.2391,0,-.0614,0,0,0,1,0];
const lerp=(a:number,b:number,t:number)=>a+(b-a)*t;
const mix=(a:number[],b:number[],t:number)=>a.map((v,i)=>lerp(v,b[i],t));
// Compose saturation with the existing natural base correction, no additional overlay.
const saturated=(matrix:number[],sat:number)=>{
 const result=Array.from(matrix);
 for(let i=0;i<3;i++)for(let j=0;j<5;j++)result[i*5+j]=matrix[i*5+j]*sat+(1-sat)*luma.reduce((s,l,k)=>s+l*matrix[k*5+j],0);
 return result;
};
const identity=[1,0,0,0,0,0,1,0,0,0,0,0,1,0,0,0,0,0,1,0];
const muted=(sat:number,ev:number,warm:number)=>{
 const a=saturated(identity,sat);const exposure=2**ev;
 for(let i=0;i<3;i++){for(let j=0;j<3;j++)a[i*5+j]*=exposure;a[i*5+4]=warm*[.75,.21,-.95][i];}return a;
};
const happyGrade=saturated(neutral,1.13),hurt=muted(.92,-.075,.012),sad=muted(.86,-.14,.008),accept=muted(.96,.015,.016);
export const endingGrade=(f:number)=>{
 const {happy,disappointment,grief,recovery}=endingColor(f);
 const positive=mix(neutral,happyGrade,happy);
 const negative=mix(hurt,sad,grief);
 // recovery retains a small bittersweet trace, not a global sepia filter.
 const matrix=mix(mix(positive,negative,disappointment),mix(accept,neutral,.85),recovery);
 const curve=Array.from({length:17},(_,i)=>{const x=i/16;
  const rich=.012*Math.sin(Math.PI*x)**1.2+.065*(x-.55)*4*x*(1-x);
  const restrained=.07*(x-.5)*4*x*(1-x);
  const y=x+happy*rich+disappointment*(1-recovery)*(1-happy)*restrained;
  return Math.max(0,Math.min(1,y)).toFixed(5);
 }).join(' ');
 return {matrix:matrix.map(x=>x.toFixed(6)).join(' '),curve};
};
