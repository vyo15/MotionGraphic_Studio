export const actorSkin:Readonly<Record<string,readonly string[]>>;
export function skinPalette(kind:string):readonly string[];
export function handSkinDefs(id:string,kind:string):string;
export function hijabFields(prefix:string,family:'pink'|'lilac',angle?:number):string;
export function assignHijab(svg:string,prefix:string):string;

export function splitHijabFront(svg:string):{base:string;front:string};
