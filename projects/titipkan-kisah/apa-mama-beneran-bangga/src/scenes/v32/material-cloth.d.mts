export type ClothPalette=readonly [string,string,string,string,string,string];
export const clothTones:Readonly<Record<'sage'|'rose'|'lilac'|'blue'|'pink'|'honey'|'ochre',ClothPalette>>;
export const sofaTones:readonly ClothPalette[];
export const fabricOffsets:readonly number[];
export function materialCloth(svg:string,era:'family'|'present'|'memory'):string;
export function fabricStops(p:ClothPalette):string[];
