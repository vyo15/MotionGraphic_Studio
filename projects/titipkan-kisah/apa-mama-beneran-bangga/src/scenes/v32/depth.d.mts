type V3=[number,number,number];
type Project=(x:number,y:number,z:number)=>number[];
export function emotionalWindow(P:Project,options:{id:string;window:[number,number,number,number,number];target:V3;energy?:number;warmth?:number;time?:number;motes?:number}):string;
export function emotionalReceiver(P:Project,options:{id:string;window:[number,number,number,number,number];rect:[number,number,number,number,number];energy?:number;warmth?:number;dx?:number;dz?:number}):string;
