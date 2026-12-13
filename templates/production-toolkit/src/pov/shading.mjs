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

// Art-directed receiver-plane lighting. Not a photometric or 3D solver.
const finite=(n,label)=>{if(!Number.isFinite(n))throw Error('POV lighting: invalid '+label);return n;};
const unit=(n,label)=>clamp(finite(n,label),0,1);
const materials=Object.freeze({wood:[.24,.33,.13],cardboard:[.18,.32,.08],paper:[.16,.23,.06],plastic:[.38,.38,.10],ceramic:[.40,.43,.12],glass:[.40,.25,.06],metal:[.44,.40,.08],skin:[.25,.37,.18],hair:[.30,.40,.12],fabric:[.20,.40,.16],rubber:[.12,.28,.08]});
/** direction points away from key, in the authored 2D receiver plane. */
export function worldLight({direction={x:.8,y:.6},key='#f4dfc4',shade='#69564e',bounce='#c4aa89',strength=.65,fill=.32,spread=.45}={}){
 rgb(key);rgb(shade);rgb(bounce);return {direction:lightVector({x:0,y:0},direction),key,shade,bounce,strength:unit(strength,'strength'),fill:unit(fill,'fill'),spread:unit(spread,'spread')};
}
export function materialTones(base,material,world){
 if(!Object.hasOwn(materials,material))throw Error('POV lighting: unknown material');
 const w=worldLight(world),[hi,lo,b]=materials[material],s=w.strength;
 rgb(base);const form=mixColor(mixColor(base,w.shade,lo*s*(1-w.fill)),w.bounce,b*s*w.fill);
 return {base,highlight:mixColor(base,w.key,hi*s),form,occlusion:mixColor(base,w.shade,.48*s),contactOpacity:.26*s*(1-.45*w.fill)};
}
/** Inverse 2D rotation + optional X mirror; for uniform scale object-local direction. */
export function localLightDirection(direction,angle=0,mirror=false){
 const d=lightVector({x:0,y:0},direction),a=finite(angle,'angle')*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
 return {x:(c*d.x+s*d.y)*(mirror?-1:1),y:-s*d.x+c*d.y};
}
/** Direction in receiver plane, not screen coordinates unless receiver is screen-authored.
 * height, footprint, softness and offset use one unit system; caller projects/clips receiver. */
export function receiverShadow({height,referenceDistance,world,baseOpacity=.24,minBlur=2,maxBlur=18,reach=1.1}){
 const w=worldLight(world);for(const [k,v] of Object.entries({height,referenceDistance,minBlur,maxBlur,reach}))finite(v,k);
 if(height<0||referenceDistance<=0||minBlur<0||maxBlur<minBlur||reach<0)throw Error('POV lighting: invalid receiver geometry');
 const t=clamp(height/referenceDistance,0,1),alpha=unit(baseOpacity,'opacity')*w.strength;
 return {dx:w.direction.x*height*reach,dy:w.direction.y*height*reach,blur:minBlur+(maxBlur-minBlur)*w.spread*t,contactOpacity:alpha*(1-t)**2,castOpacity:alpha*(.25+.55*t)*(1-.25*w.fill),color:w.shade};
}
