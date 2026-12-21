import type {Point} from './geometry.mjs';
export type Palette={base:string;highlight:string;form:string;contact:string;contactOpacity:number};
export type Lighting={light?:string;shadow?:string;strength?:number};
export function mixColor(a:string,b:string,t:number):string;
export function softPalette(base:string,options?:Lighting):Palette;
export function lightVector(from:Point,to:Point):Point;
export type Material='wood'|'cardboard'|'paper'|'plastic'|'ceramic'|'glass'|'metal'|'skin'|'hair'|'fabric'|'rubber';
export type WorldLight={direction:Point;key:string;shade:string;bounce:string;strength:number;fill:number;spread:number};
export function worldLight(options?:Partial<WorldLight>):WorldLight;
export function materialTones(base:string,material:Material,world:WorldLight):{base:string;highlight:string;form:string;occlusion:string;contactOpacity:number};
export function localLightDirection(direction:Point,angle?:number,mirror?:boolean):Point;
export function receiverShadow(options:{height:number;referenceDistance:number;world:WorldLight;baseOpacity?:number;minBlur?:number;maxBlur?:number;reach?:number;receiverBase?:string;receiverMaterial?:Material}):{dx:number;dy:number;blur:number;contactOpacity:number;castOpacity:number;color:string};
/** Optional authored sRGB material stop interpolation, OKLab + chroma gamut mapping. */
export function mixPerceptualColor(a:string,b:string,t:number):string;
export type MaterialGrade={midtone?:number;contrast?:number;chroma?:number;strength?:number};
/** Bounded material lightness/chroma adjustment, not a global pixel filter or emotion preset. */
export function gradeMaterialColor(base:string,options?:MaterialGrade):string;
export type ChromaticTones={highlight:string;light:string;base:string;midShadow:string;form:string;occlusion:string;bounce:string;contactOpacity:number};
export function chromaticMaterialTones(base:string,material:Material,world:Partial<WorldLight>,options?:{saturation?:number}):ChromaticTones;
export function chromaticMaterialStops(p:ChromaticTones):{offset:number;color:string}[];

/** Optional soft lightness shoulder for selected diffuse solid stops, not captions/UI/pixels. */
export function matteMaterialHighlight(color:string,options?:{start?:number;amount?:number}):string;


/** Atmosphere-only, luminance-preserving neutralization; do not apply to content/albedo. */
export function neutralAtmosphereColor(hex:string,options?:{amount?:number;warmth?:number}):string;

export type EmotionalLightingIntent='natural'|'warmAffection'|'silentDisappointment'|'emotionalIsolation'|'nostalgicMemory'|'innerConflict'|'hope'|'bittersweet';
export type EmotionalLightingRecipe={air:number[];receiver:number[];key:number;fill:number;backgroundBlurDelta:number;faceBlur:0};
export function emotionalLightingPreset(intent:EmotionalLightingIntent,strength?:number):EmotionalLightingRecipe;
