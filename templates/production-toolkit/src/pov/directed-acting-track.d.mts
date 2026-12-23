export type ActingTrackKey={frame:number;value:number;ease:'hold'|'smooth'|'linear'};
export type ActingTrack={channel:string;keys:ActingTrackKey[]};
export type ActingVariant={id:string;tracks:ActingTrack[]};
export function sampleActingTrack(track:ActingTrack,frame:number):number;
export function sampleActingVariant(variant:ActingVariant,frame:number):Record<string,number>;

