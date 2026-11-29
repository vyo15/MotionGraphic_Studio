import React from 'react';
import {Audio,Sequence,staticFile} from 'remotion';
import cuesDoc from '../../production/sound-cues.json';
/** Scene labels match actual segment indices. Living Editorial review; one scene-local track, full and segment share cues. */
const tracks:Record<number,{name:string;start:number;length:number}>={
 0:{name:'S01',start:0,length:155},
 1:{name:'S02',start:155,length:144},
 2:{name:'S03',start:299,length:81},
 3:{name:'S04',start:380,length:153},
 4:{name:'S05',start:533,length:216},
 5:{name:'S06',start:749,length:105},
 6:{name:'S07',start:854,length:321},
 7:{name:'S08',start:1175,length:135},
 8:{name:'S09',start:1310,length:204},
 9:{name:'S10',start:1514,length:156},
 10:{name:'S11',start:1670,length:150},
};
const files:Record<string,string>={
 'dustyroom-cgs-46.wav':staticFile('videos/shutdown-otomatis-hook-realistis/audio/sfx/dustyroom-cgs-46.wav'),
 'living-keyboard-typing-02-2bcbe727eb16.wav':staticFile('videos/shutdown-otomatis-hook-realistis/audio/sfx/living-keyboard-typing-02-2bcbe727eb16.wav'),
 'living-keyboard-typing-02-32b455d29363.wav':staticFile('videos/shutdown-otomatis-hook-realistis/audio/sfx/living-keyboard-typing-02-32b455d29363.wav'),
 'living-keyboard-typing-02-59855a5cbd9a.wav':staticFile('videos/shutdown-otomatis-hook-realistis/audio/sfx/living-keyboard-typing-02-59855a5cbd9a.wav'),
 'living-keyboard-typing-02-6d99057b7652.wav':staticFile('videos/shutdown-otomatis-hook-realistis/audio/sfx/living-keyboard-typing-02-6d99057b7652.wav'),
 'living-keyboard-typing-02-764488b698af.wav':staticFile('videos/shutdown-otomatis-hook-realistis/audio/sfx/living-keyboard-typing-02-764488b698af.wav'),
 'living-keyboard-typing-02-87564b330a50.wav':staticFile('videos/shutdown-otomatis-hook-realistis/audio/sfx/living-keyboard-typing-02-87564b330a50.wav'),
 'living-keyboard-typing-02-87b70017c95a.wav':staticFile('videos/shutdown-otomatis-hook-realistis/audio/sfx/living-keyboard-typing-02-87b70017c95a.wav'),
 'living-keyboard-typing-02-897901bb74c2.wav':staticFile('videos/shutdown-otomatis-hook-realistis/audio/sfx/living-keyboard-typing-02-897901bb74c2.wav'),
 'living-keyboard-typing-02-8ce2a5d6c203.wav':staticFile('videos/shutdown-otomatis-hook-realistis/audio/sfx/living-keyboard-typing-02-8ce2a5d6c203.wav'),
 'living-keyboard-typing-02-9e64db82b02d.wav':staticFile('videos/shutdown-otomatis-hook-realistis/audio/sfx/living-keyboard-typing-02-9e64db82b02d.wav'),
 'living-keyboard-typing-02-b2d5f4244f5a.wav':staticFile('videos/shutdown-otomatis-hook-realistis/audio/sfx/living-keyboard-typing-02-b2d5f4244f5a.wav'),
 'living-keyboard-typing-02-b58f8831164f.wav':staticFile('videos/shutdown-otomatis-hook-realistis/audio/sfx/living-keyboard-typing-02-b58f8831164f.wav'),
 'living-keyboard-typing-02-e3187df1df34.wav':staticFile('videos/shutdown-otomatis-hook-realistis/audio/sfx/living-keyboard-typing-02-e3187df1df34.wav'),
 'living-keyboard-typing-02-f2200ccfdb9a.wav':staticFile('videos/shutdown-otomatis-hook-realistis/audio/sfx/living-keyboard-typing-02-f2200ccfdb9a.wav'),
 'mouse-click-01.wav':staticFile('videos/shutdown-otomatis-hook-realistis/audio/sfx/mouse-click-01.wav'),
 'mouse-click-02.wav':staticFile('videos/shutdown-otomatis-hook-realistis/audio/sfx/mouse-click-02.wav'),
 'responsive-dustyroom-cgs-07-200ms.wav':staticFile('videos/shutdown-otomatis-hook-realistis/audio/sfx/responsive-dustyroom-cgs-07-200ms.wav'),
 'responsive-dustyroom-cgs-07-240ms.wav':staticFile('videos/shutdown-otomatis-hook-realistis/audio/sfx/responsive-dustyroom-cgs-07-240ms.wav'),
 'responsive-dustyroom-cgs-16-180ms.wav':staticFile('videos/shutdown-otomatis-hook-realistis/audio/sfx/responsive-dustyroom-cgs-16-180ms.wav'),
 'responsive-dustyroom-cgs-16-200ms.wav':staticFile('videos/shutdown-otomatis-hook-realistis/audio/sfx/responsive-dustyroom-cgs-16-200ms.wav'),
 'responsive-dustyroom-cgs-16-220ms.wav':staticFile('videos/shutdown-otomatis-hook-realistis/audio/sfx/responsive-dustyroom-cgs-16-220ms.wav'),
 'responsive-dustyroom-cgs-16-240ms.wav':staticFile('videos/shutdown-otomatis-hook-realistis/audio/sfx/responsive-dustyroom-cgs-16-240ms.wav'),
 'responsive-dustyroom-cgs-16-250ms.wav':staticFile('videos/shutdown-otomatis-hook-realistis/audio/sfx/responsive-dustyroom-cgs-16-250ms.wav'),
 'responsive-dustyroom-cgs-17-580ms.wav':staticFile('videos/shutdown-otomatis-hook-realistis/audio/sfx/responsive-dustyroom-cgs-17-580ms.wav'),
 'responsive-dustyroom-cgs-18-320ms.wav':staticFile('videos/shutdown-otomatis-hook-realistis/audio/sfx/responsive-dustyroom-cgs-18-320ms.wav'),
 'responsive-dustyroom-cgs-19-120ms.wav':staticFile('videos/shutdown-otomatis-hook-realistis/audio/sfx/responsive-dustyroom-cgs-19-120ms.wav'),
 'responsive-dustyroom-cgs-19-140ms.wav':staticFile('videos/shutdown-otomatis-hook-realistis/audio/sfx/responsive-dustyroom-cgs-19-140ms.wav'),
 'responsive-dustyroom-cgs-19-150ms.wav':staticFile('videos/shutdown-otomatis-hook-realistis/audio/sfx/responsive-dustyroom-cgs-19-150ms.wav'),
 'responsive-dustyroom-cgs-19-160ms.wav':staticFile('videos/shutdown-otomatis-hook-realistis/audio/sfx/responsive-dustyroom-cgs-19-160ms.wav'),
 'responsive-dustyroom-cgs-19-170ms.wav':staticFile('videos/shutdown-otomatis-hook-realistis/audio/sfx/responsive-dustyroom-cgs-19-170ms.wav'),
 'responsive-dustyroom-cgs-20-110ms.wav':staticFile('videos/shutdown-otomatis-hook-realistis/audio/sfx/responsive-dustyroom-cgs-20-110ms.wav'),
 'responsive-dustyroom-cgs-20-120ms.wav':staticFile('videos/shutdown-otomatis-hook-realistis/audio/sfx/responsive-dustyroom-cgs-20-120ms.wav'),
 'responsive-dustyroom-cgs-20-130ms.wav':staticFile('videos/shutdown-otomatis-hook-realistis/audio/sfx/responsive-dustyroom-cgs-20-130ms.wav'),
 'responsive-dustyroom-cgs-26-320ms.wav':staticFile('videos/shutdown-otomatis-hook-realistis/audio/sfx/responsive-dustyroom-cgs-26-320ms.wav'),
 'responsive-dustyroom-cgs-27-350ms.wav':staticFile('videos/shutdown-otomatis-hook-realistis/audio/sfx/responsive-dustyroom-cgs-27-350ms.wav'),
 'responsive-dustyroom-cgs-31-220ms.wav':staticFile('videos/shutdown-otomatis-hook-realistis/audio/sfx/responsive-dustyroom-cgs-31-220ms.wav'),
 'responsive-dustyroom-cgs-32-130ms.wav':staticFile('videos/shutdown-otomatis-hook-realistis/audio/sfx/responsive-dustyroom-cgs-32-130ms.wav'),
 'responsive-dustyroom-cgs-32-230ms.wav':staticFile('videos/shutdown-otomatis-hook-realistis/audio/sfx/responsive-dustyroom-cgs-32-230ms.wav'),
 'responsive-dustyroom-cgs-32-260ms.wav':staticFile('videos/shutdown-otomatis-hook-realistis/audio/sfx/responsive-dustyroom-cgs-32-260ms.wav'),
 'responsive-dustyroom-cgs-35-230ms.wav':staticFile('videos/shutdown-otomatis-hook-realistis/audio/sfx/responsive-dustyroom-cgs-35-230ms.wav'),
 'responsive-dustyroom-cgs-35-360ms.wav':staticFile('videos/shutdown-otomatis-hook-realistis/audio/sfx/responsive-dustyroom-cgs-35-360ms.wav'),
 'responsive-dustyroom-cgs-40-100ms.wav':staticFile('videos/shutdown-otomatis-hook-realistis/audio/sfx/responsive-dustyroom-cgs-40-100ms.wav'),
 'responsive-dustyroom-cgs-40-90ms.wav':staticFile('videos/shutdown-otomatis-hook-realistis/audio/sfx/responsive-dustyroom-cgs-40-90ms.wav'),
 'responsive-dustyroom-cgs-42-220ms.wav':staticFile('videos/shutdown-otomatis-hook-realistis/audio/sfx/responsive-dustyroom-cgs-42-220ms.wav'),
 'responsive-dustyroom-cgs-44-100ms.wav':staticFile('videos/shutdown-otomatis-hook-realistis/audio/sfx/responsive-dustyroom-cgs-44-100ms.wav'),
 'responsive-dustyroom-cgs-44-120ms.wav':staticFile('videos/shutdown-otomatis-hook-realistis/audio/sfx/responsive-dustyroom-cgs-44-120ms.wav'),
 'responsive-dustyroom-cgs-44-150ms.wav':staticFile('videos/shutdown-otomatis-hook-realistis/audio/sfx/responsive-dustyroom-cgs-44-150ms.wav'),
 'responsive-dustyroom-cgs-44-40ms.wav':staticFile('videos/shutdown-otomatis-hook-realistis/audio/sfx/responsive-dustyroom-cgs-44-40ms.wav'),
 'responsive-dustyroom-cgs-44-90ms.wav':staticFile('videos/shutdown-otomatis-hook-realistis/audio/sfx/responsive-dustyroom-cgs-44-90ms.wav'),
 'responsive-dustyroom-cgs-46-320ms.wav':staticFile('videos/shutdown-otomatis-hook-realistis/audio/sfx/responsive-dustyroom-cgs-46-320ms.wav'),
 'responsive-transition-swoosh-adh-01-200ms.wav':staticFile('videos/shutdown-otomatis-hook-realistis/audio/sfx/responsive-transition-swoosh-adh-01-200ms.wav'),
 'responsive-transition-swoosh-adh-01-250ms.wav':staticFile('videos/shutdown-otomatis-hook-realistis/audio/sfx/responsive-transition-swoosh-adh-01-250ms.wav'),
 'responsive-transition-swoosh-adh-01-280ms.wav':staticFile('videos/shutdown-otomatis-hook-realistis/audio/sfx/responsive-transition-swoosh-adh-01-280ms.wav'),
 'responsive-transition-swoosh-adh-01-300ms.wav':staticFile('videos/shutdown-otomatis-hook-realistis/audio/sfx/responsive-transition-swoosh-adh-01-300ms.wav'),
 'responsive-transition-swoosh-adh-01-380ms.wav':staticFile('videos/shutdown-otomatis-hook-realistis/audio/sfx/responsive-transition-swoosh-adh-01-380ms.wav'),
 'responsive-transition-swoosh-halgrimm-01-400ms.wav':staticFile('videos/shutdown-otomatis-hook-realistis/audio/sfx/responsive-transition-swoosh-halgrimm-01-400ms.wav'),
 'responsive-transition-swoosh-halgrimm-01-420ms.wav':staticFile('videos/shutdown-otomatis-hook-realistis/audio/sfx/responsive-transition-swoosh-halgrimm-01-420ms.wav'),
 'responsive-transition-swoosh-halgrimm-01-440ms.wav':staticFile('videos/shutdown-otomatis-hook-realistis/audio/sfx/responsive-transition-swoosh-halgrimm-01-440ms.wav'),
 'responsive-transition-swoosh-halgrimm-01-460ms.wav':staticFile('videos/shutdown-otomatis-hook-realistis/audio/sfx/responsive-transition-swoosh-halgrimm-01-460ms.wav'),
 'responsive-transition-swoosh-halgrimm-01-520ms.wav':staticFile('videos/shutdown-otomatis-hook-realistis/audio/sfx/responsive-transition-swoosh-halgrimm-01-520ms.wav'),
 'responsive-transition-swoosh-halgrimm-01-550ms.wav':staticFile('videos/shutdown-otomatis-hook-realistis/audio/sfx/responsive-transition-swoosh-halgrimm-01-550ms.wav'),
 'responsive-transition-swoosh-halgrimm-01-600ms.wav':staticFile('videos/shutdown-otomatis-hook-realistis/audio/sfx/responsive-transition-swoosh-halgrimm-01-600ms.wav'),
 'responsive-transition-swoosh-halgrimm-01-700ms.wav':staticFile('videos/shutdown-otomatis-hook-realistis/audio/sfx/responsive-transition-swoosh-halgrimm-01-700ms.wav'),
 'responsive-whoosh-metal-tea-strainer-01-180ms.wav':staticFile('videos/shutdown-otomatis-hook-realistis/audio/sfx/responsive-whoosh-metal-tea-strainer-01-180ms.wav'),
 'responsive-whoosh-metal-tea-strainer-01-200ms.wav':staticFile('videos/shutdown-otomatis-hook-realistis/audio/sfx/responsive-whoosh-metal-tea-strainer-01-200ms.wav'),
 'responsive-whoosh-metal-tea-strainer-01-250ms.wav':staticFile('videos/shutdown-otomatis-hook-realistis/audio/sfx/responsive-whoosh-metal-tea-strainer-01-250ms.wav'),
 'responsive-whoosh-metal-tea-strainer-01-260ms.wav':staticFile('videos/shutdown-otomatis-hook-realistis/audio/sfx/responsive-whoosh-metal-tea-strainer-01-260ms.wav'),
 'responsive-whoosh-metal-tea-strainer-01-280ms.wav':staticFile('videos/shutdown-otomatis-hook-realistis/audio/sfx/responsive-whoosh-metal-tea-strainer-01-280ms.wav'),
 'responsive-whoosh-metal-tea-strainer-01-330ms.wav':staticFile('videos/shutdown-otomatis-hook-realistis/audio/sfx/responsive-whoosh-metal-tea-strainer-01-330ms.wav'),
 'responsive-whoosh-metal-tea-strainer-01-340ms.wav':staticFile('videos/shutdown-otomatis-hook-realistis/audio/sfx/responsive-whoosh-metal-tea-strainer-01-340ms.wav'),
 'responsive-whoosh-metal-tea-strainer-01-400ms.wav':staticFile('videos/shutdown-otomatis-hook-realistis/audio/sfx/responsive-whoosh-metal-tea-strainer-01-400ms.wav'),
};
export const SceneSoundCues:React.FC<{sceneIndex:number;enabled?:boolean;gain?:number}>=({sceneIndex,enabled=true,gain=1})=>{
 const track=tracks[sceneIndex];
 if(!enabled||!track)return null;
 return <>{cuesDoc.cues.filter(c=>c.status==='ready'&&c.scene===track.name).map(c=>{
  const from=c.startFrame-track.start;
  const duration=Math.min(track.length-from,c.endFrame-c.startFrame+1);
  const file=files[(c.file||'').split('/').pop()||''];
  if(!file||from<0||from>=track.length||duration<1)return null;
  return <Sequence key={c.id} name={`SFX ${c.id} — ${c.action}`} from={from} durationInFrames={duration} layout="none">
   <Audio src={file} volume={Math.min(.5,Math.pow(10,(c.gainDb??-24)/20)*Math.max(0,Math.min(2,gain)))}/>
  </Sequence>;
 })}</>;
};
