export interface EmotionalLightingPreset {air:number[];receiver:number[];ambient:number[];key:number;form:number[];skin:number[];woodShade:number}
export const emotionalPresets:Readonly<Record<string,EmotionalLightingPreset>>;
export function exposure(hex:string,gain:number):string;
export function memoryPreset(globalFrame:number):EmotionalLightingPreset;
export function presentPreset(authoredFrame:number):EmotionalLightingPreset|null;
export function applyEmotionalLighting(svg:string,preset:EmotionalLightingPreset|null):string;

export function otherScenePreset(frame:number):EmotionalLightingPreset|null;
