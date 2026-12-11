import type {Point,Point3,ViewCamera3,Limb} from './geometry.mjs';
export function lookAt(eye:Point3,target:Point3):{yaw:number;pitch:number};
export function gazeBetween<T extends ViewCamera3>(camera:T,a:Point3,b:Point3,t:number):T&{yaw:number;pitch:number};
export function projectSurface(vertices:Point3[],camera:ViewCamera3):{points:string;depth:number};
export function orderSurfaces<T extends {vertices:Point3[]}>(items:T[],camera:ViewCamera3):(T&{points:string;depth:number})[];
export function reachContact(args:{root:Point;rest:Point;target:Point3;camera:ViewCamera3;tip:Point;scale:number;angle?:number;mirror?:boolean;upper:number;lower:number;bend?:1|-1;progress:number}):{limb:Limb;actual:Point;target:Point&{scale:number;depth:number};error:number;contact:boolean};
export type ActionTiming={reachStart:number;contactFrame:number;releaseFrame:number;endFrame:number};
export function actionProgress(frame:number,timing:ActionTiming):{progress:number;phase:'anticipation'|'reach'|'contact'|'release'|'hold';result:boolean};
