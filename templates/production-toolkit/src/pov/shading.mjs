/** Tone derivation for authored sRGB solid fills. No photometric or perceptual accuracy claim. */
import {clamp} from './geometry.mjs';
const rgb=c=>{if(!/^#[0-9a-f]{6}$/i.test(c))throw Error('POV: expected #RRGGBB');return [1,3,5].map(i=>parseInt(c.slice(i,i+2),16));};
export function mixColor(a,b,t){if(!Number.isFinite(t))throw Error('POV: invalid color amount');const x=rgb(a),y=rgb(b);t=clamp(t,0,1);return '#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('');}
/** Soft default keeps base dominant, avoids pure black/white overlays; strength is bounded on purpose. */
export function softPalette(base,{light='#f4dfc4',shadow='#69564e',strength=.22}={}){
 if(!Number.isFinite(strength))throw Error('POV: invalid strength');const s=clamp(strength,0,.45);
 rgb(base);rgb(light);rgb(shadow);return {base,highlight:mixColor(base,light,s*.45),form:mixColor(base,shadow,s*.7),contact:mixColor(base,shadow,s),contactOpacity:s*.48};
}
export function lightVector(from,to){const x=to.x-from.x,y=to.y-from.y,d=Math.hypot(x,y);if(!Number.isFinite(d)||d<1e-9)throw Error('POV: invalid light direction');return {x:x/d,y:y/d};}
