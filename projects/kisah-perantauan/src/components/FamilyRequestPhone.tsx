import React from 'react';
const clamp=(n:number)=>Math.min(1,Math.max(0,n));
const ease=(f:number,a:number,b:number)=>{const t=clamp((f-a)/(b-a));return t*t*t*(10+t*(-15+6*t));};
// One rigid phone: a shared rounded-rectangle silhouette for the shell, glass and UI.
export const FamilyRequestPhone:React.FC<{frame:number}>=({frame:f})=>{
 const id='kp-family-phone-'+React.useId().replace(/[^\w-]/g,''); const arrive=ease(f,9,17);
 return <g fontFamily="MG Inter, Inter, Arial, sans-serif"><defs>
 <linearGradient id={`${id}-screen`} x2=".2" y2="1"><stop stopColor="#f4f4eb"/><stop offset="1" stopColor="#e0e7db"/></linearGradient>
 <linearGradient id={`${id}-case`} x2=".9" y2="1"><stop stopColor="#8ba19a"/><stop offset=".42" stopColor="#4d6867"/><stop offset="1" stopColor="#304948"/></linearGradient>
 <linearGradient id={`${id}-side`} x2="1" y2=".5"><stop stopColor="#405c5c"/><stop offset="1" stopColor="#273b3c"/></linearGradient>
 <filter id={`${id}-shadow`} x="-30%" y="-30%" width="170%" height="170%"><feGaussianBlur stdDeviation="6"/></filter>
 <filter id={`${id}-contact`} x="-15%" y="-15%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.5"/></filter>
 <clipPath id={`${id}-clip`}><rect x="10" y="10" width="280" height="510" rx="20"/></clipPath>
 </defs>
 <rect x="4" y="8" width="300" height="530" rx="31" fill="#423328" opacity=".20" filter={`url(#${id}-shadow)`}/>
 <rect x="1" y="6" width="300" height="530" rx="30" fill="#3b3027" opacity=".32" filter={`url(#${id}-contact)`}/>
 <rect x="0" y="6" width="300" height="530" rx="30" fill={`url(#${id}-side)`}/>
 <rect width="300" height="530" rx="30" fill={`url(#${id}-case)`}/>
 <rect x="4" y="4" width="292" height="522" rx="26" fill="#263c3d"/>
 <rect x="10" y="10" width="280" height="510" rx="20" fill={`url(#${id}-screen)`}/>
 <g clipPath={`url(#${id}-clip)`}>
 <rect x="10" y="10" width="280" height="75" fill="#5b7a70"/>
 <rect x="118" y="15" width="64" height="8" rx="4" fill="#314b47"/>
 <text x="27" y="61" fill="#f4f3e9" fontSize="26" fontWeight="600">Grup keluarga</text>
 <text x="150" y="104" textAnchor="middle" fill="#65776d" fontSize="17">Minggu lalu</text>
 <rect x="21" y="114" width="257" height="69" rx="12" fill="#faf7ed"/>
 <text x="32" y="136" fill="#57796b" fontSize="20" fontWeight="600">Abang</text>
 <text x="32" y="166" fill="#263a31" fontSize="27" fontWeight="500">Kak, pinjem uang.</text>
 <rect x="21" y="191" width="257" height="69" rx="12" fill="#faf7ed"/>
 <text x="32" y="213" fill="#91745c" fontSize="20" fontWeight="600">Kakak</text>
 <text x="32" y="243" fill="#263a31" fontSize="27" fontWeight="500">Udah ditransfer.</text>
 <text x="150" y="281" textAnchor="middle" fill="#65776d" fontSize="17">Kemarin</text>
 <rect x="29" y="290" width="249" height="73" rx="12" fill="#c6d8b8"/>
 <text x="43" y="314" fill="#263a31" fontSize="28" fontWeight="500">Bang, uangku</text>
 <text x="43" y="340" fill="#263a31" fontSize="28" fontWeight="500">kapan dibalikin?</text>
 <path d="M247 354l4 4 8-9m-5 5 4 4 8-9" stroke="#5b8a9a" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
 <g opacity={arrive} transform={`translate(0 ${4*(1-arrive)})`}>
 <text x="150" y="383" textAnchor="middle" fill="#65776d" fontSize="17">Hari ini</text>
 <rect x="21" y="391" width="254" height="71" rx="12" fill="#fdfaf0"/>
 <text x="32" y="413" fill="#57796b" fontSize="20" fontWeight="600">Abang</text>
 <text x="32" y="444" fill="#263a31" fontSize="28" fontWeight="500">Dik, pinjem lagi.</text>
 </g>
 <rect x="22" y="470" width="256" height="33" rx="16" fill="#f7f4ea"/>
 <text x="38" y="493" fill="#687b6e" fontSize="19">Tulis pesan</text>
 <rect x="115" y="510" width="70" height="4" rx="2" fill="#a4b2a7"/>
 </g>
 <path d="M7 30Q7 7 30 7H82" stroke="#d4e0d1" strokeWidth="2" strokeLinecap="round" fill="none" opacity=".33"/>
 <path d="M30 527H270" stroke="#a6bcb0" strokeWidth="2" fill="none" opacity=".22"/>
 </g>;
};
