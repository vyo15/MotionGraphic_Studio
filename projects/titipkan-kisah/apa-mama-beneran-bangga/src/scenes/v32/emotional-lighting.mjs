 // Emotional lighting: light-level changes on explicitly scoped surfaces;
 // linear RGB exposure preserves material chromaticity, no color cast or screen filter.
 const PRESETS={
  warmAffection:{air:[1.02,1.00,.91],receiver:[1.02,.99,.93],ambient:[1.02,1.0,1.08],key:1.04,form:[1.01,1,.94],skin:[1,1,.96],woodShade:1.12},
  silentDisappointment:{air:[.90,.66,.48],receiver:[.93,.74,.52],ambient:[.65,.50,2.85],key:.96,form:[.99,.86,.69],skin:[1,.96,.85],woodShade:1.85},
  innerConflict:{air:[.93,.62,.45],receiver:[.94,.69,.49],ambient:[.68,.50,3.05],key:.99,form:[1,.87,.68],skin:[1,.95,.87],woodShade:1.9},
  bittersweet:{air:[.98,.73,.56],receiver:[.98,.75,.60],ambient:[.88,.65,2.4],key:1.04,form:[1,.91,.77],skin:[1,.97,.91],woodShade:1.6}
 };
 const clamp=(x)=>Math.min(1,Math.max(0,x));
 const ease=(x,a,b)=>{const q=clamp((x-a)/(b-a));return q*q*q*(q*(q*6-15)+10);};
 const mix=(a,b,w)=>a+(b-a)*w;
 export const emotionalPresets=Object.freeze(PRESETS);
 export function exposure(hex,gain){
   const toLinear=x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4;
   const toSrgb=x=>x<=.0031308?12.92*x:1.055*x**(1/2.4)-.055;
   return '#'+[1,3,5].map(i=>Math.round(255*clamp(toSrgb(clamp(toLinear(parseInt(hex.slice(i,i+2),16)/255)*gain)))).toString(16).padStart(2,'0')).join('');
 }
 const identity={air:[1,1,1],receiver:[1,1,1],ambient:[1,1,1],key:1,form:[1,1,1],skin:[1,1,1],woodShade:1};
 const blend=(a,b,w)=>({air:a.air.map((v,i)=>mix(v,b.air[i],w)),receiver:a.receiver.map((v,i)=>mix(v,b.receiver[i],w)),ambient:a.ambient.map((v,i)=>mix(v,b.ambient[i],w)),key:mix(a.key,b.key,w),form:a.form.map((v,i)=>mix(v,b.form[i],w)),skin:a.skin.map((v,i)=>mix(v,b.skin[i],w)),woodShade:mix(a.woodShade,b.woodShade,w)});
 // S01 and S05 psychological beats; other techniques use separate authored ranges.
 export function memoryPreset(globalFrame){return blend(identity,PRESETS.silentDisappointment,ease(globalFrame,142,196));}
 export function presentPreset(authoredFrame){
   if(authoredFrame<1656||authoredFrame>=2100)return null;
   const warm=blend(identity,PRESETS.warmAffection,ease(authoredFrame,1656,1698));
   const doubt=blend(warm,PRESETS.innerConflict,ease(authoredFrame,1782,1865));
   const resolve=blend(doubt,PRESETS.bittersweet,ease(authoredFrame,1944,2055));
   return blend(resolve,identity,ease(authoredFrame,2074,2100));
 }
 // The only painted surfaces adjusted are the room, floor, cabinet, curtain,
 // wood, and receiver-local light. Actor, props, captions, UI remain protected.
 export function applyEmotionalLighting(svg,preset){
   if(!preset)return svg;
   const air=/^(wall15|wall24|wall14|wall23|curtain18|s01-window)$/;
   const receiver=/^(floor15|floor23|wood14|wood23|table24|cabfront18|cabside18|cabtop18|cab24|cab23|s04-table-matte)$/;
   const at=(v,p)=>p<=.5?mix(v[0],v[1],p*2):mix(v[1],v[2],(p-.5)*2);
   const ambientGain=Math.min(1,Math.pow(preset.air[1],.57));
   const shaped=svg.replace(/(<filter\b[^>]*id="far-room"[^>]*>[\s\S]*?)(<\/filter>)/g,(_,body,end)=>body+'<feComponentTransfer>'+['R','G','B'].map(c=>'<feFunc'+c+' type="linear" slope="'+ambientGain.toFixed(4)+'" intercept="'+(.012*(1-ambientGain)).toFixed(4)+'"/>').join('')+'</feComponentTransfer>'+end);
   return shaped.replace(/<(?:linearGradient|radialGradient)\b[^>]*\bid="([^"]+)"[^>]*>[\s\S]*?<\/(?:linearGradient|radialGradient)>/g,(block,id)=>{
     const form=/^(shared18-mama(?:-torso)?|m23-armcloth|m23-localcloth|m(?:16|23)\d+-(?:cloth|hair)|present-aunt-(?:torso|arm))$/;
     const complexion=/^(m(?:16|23)\d+-skin)$/;
     const mode=air.test(id)?'air':receiver.test(id)?'receiver':form.test(id)?'form':complexion.test(id)?'skin':null;
     if(mode){
       const n=(block.match(/stop-color="#[\da-fA-F]{6}"/g)||[]).length;let i=0;
       return block.replace(/stop-color="(#[\da-fA-F]{6})"/g,(_,c)=>'stop-color="'+exposure(c,at(preset[mode],n>1?i++/(n-1):0))+'"');
     }
     if(id==='room-air'){
       let i=0;
       return block.replace(/stop-opacity="([.\d]+)"/g,(_,v)=>'stop-opacity="'+Math.min(.43,+v*preset.ambient[Math.min(2,i++)]).toFixed(3)+'"');
     }
     if(/^(room|present)-wood-detail-shade$/.test(id)){let i=0;return block.replace(/stop-opacity="([.\d]+)"/g,(_,v)=>'stop-opacity="'+Math.min(.53,+v*(i++===2?preset.woodShade:1)).toFixed(3)+'"');}
     if(/^(room|present)-key-(glow|beam)$/.test(id)||/^(room|present)-table-light-bounce$/.test(id)){
       return block.replace(/stop-opacity="([.\d]+)"/g,(_,v)=>'stop-opacity="'+Math.min(1,+v*preset.key).toFixed(3)+'"');
     }
     return block;
   });
 }

// Other emotional techniques accompany, rather than replace, scene staging.
export function otherScenePreset(frame){
 if(frame>=780&&frame<1350){const w=ease(frame,960,1065)*(1-.45*ease(frame,1230,1349));return blend(identity,{air:[1,.90,.77],receiver:[1,.96,.88],ambient:[1,.92,1.30],key:1,form:[1,.98,.92],skin:[1,1,.98],woodShade:1.15},w);}
 if(frame>=1350&&frame<1656){const w=ease(frame,1350,1430)*(1-ease(frame,1595,1656));return blend(identity,{air:[1.02,1.0,.95],receiver:[1.11,1.025,.90],ambient:[1.06,1.02,1],key:1.20,form:[1.07,1,.91],skin:[1.035,1,.97],woodShade:1.12},w);}
 if(frame>=2100&&frame<2190){const w=ease(frame,2100,2113)*(1-ease(frame,2168,2189));return blend(identity,{air:[.99,.86,.73],receiver:[1,.96,.88],ambient:[.95,.85,1.28],key:1,form:[1,1,.94],skin:[1,1,1],woodShade:1.15},w);}
 return null;
}
