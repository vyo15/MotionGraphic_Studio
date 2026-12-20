type Joint=[number,number];
export function softArm(shoulder:Joint,elbow:Joint,wrist:Joint,radius:number,cloth:string,skin:string,side:-1|1,open?:number):[string,string];

export function groundedArm(shoulder:Joint,elbow:Joint,wrist:Joint,contact:Joint,radius:number,cloth:string,skin:string,side:-1|1,pressure?:number,lift?:number):string;
