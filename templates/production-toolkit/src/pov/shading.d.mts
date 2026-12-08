import type {Point} from './geometry.mjs';
export type Palette={base:string;highlight:string;form:string;contact:string;contactOpacity:number};
export type Lighting={light?:string;shadow?:string;strength?:number};
export function mixColor(a:string,b:string,t:number):string;
export function softPalette(base:string,options?:Lighting):Palette;
export function lightVector(from:Point,to:Point):Point;
