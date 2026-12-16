// Reviewed V7 EDL, original choreography frame (not a second renderer).
export const smartGapSourceFrame=(f:number):number=>{
  if(f<150)return f;
  if(f<303)return f+7;
  if(f<685)return f+11;
  if(f<690)return 695;
  if(f<795)return f+6;
  if(f<801)return 800;
  return f;
};
