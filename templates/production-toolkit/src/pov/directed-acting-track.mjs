/** Bounded additive actor tracks. Values are local deltas, not a separate
 * animation timeline. Caller preserves original pose and applies one variant. */
export function sampleActingTrack(track,frame){
 if(!track||!Array.isArray(track.keys)||track.keys.length<2||!Number.isFinite(frame))throw Error('Invalid acting track/time');
 const keys=track.keys;
 for(let i=0;i<keys.length;i++){const k=keys[i];if(!Number.isSafeInteger(k.frame)||!Number.isFinite(k.value)||i&&k.frame<=keys[i-1].frame||!['hold','smooth','linear'].includes(k.ease))throw Error('Invalid acting key');}
 if(frame<=keys[0].frame)return keys[0].value;
 if(frame>=keys[keys.length-1].frame)return keys[keys.length-1].value;
 const i=keys.findIndex(k=>k.frame>frame),a=keys[i-1],b=keys[i],u=(frame-a.frame)/(b.frame-a.frame),e=a.ease==='hold'?0:a.ease==='linear'?u:u*u*(3-2*u);
 return a.value+(b.value-a.value)*e;
}
export function sampleActingVariant(variant,frame){
 if(!variant||!Array.isArray(variant.tracks))throw Error('Invalid acting variant');
 const out={};for(const track of variant.tracks){if(typeof track.channel!=='string'||Object.hasOwn(out,track.channel))throw Error('Duplicate/invalid acting channel');out[track.channel]=sampleActingTrack(track,frame);}
 return out;
}

