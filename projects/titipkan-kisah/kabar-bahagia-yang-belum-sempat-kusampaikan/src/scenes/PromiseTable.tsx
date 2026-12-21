import React from 'react';
import {Interactive} from 'remotion';

const Porcelain:React.FC<{x:number;y:number;z:number;side:'left'|'right';sage:boolean}>=({x,y,z,side,sage})=><g transform={`translate(${x} ${y}) scale(${z})`}>
 <ellipse cy="15" cx="12" rx="90" ry="23" fill="#755149" opacity=".36" filter="url(#promise-contact)"/>
 <path d="M-85 1Q-85 18 0 24Q85 18 85 1Z" fill={sage?'#658078':'#ad8d71'}/>
 <ellipse rx="85" ry="20" fill={sage?'#a0a58b':'#d6bda0'}/>
 <ellipse rx="61" ry="12" fill={sage?'#798f7d':'#b89476'} opacity=".54"/>
 <ellipse cy="1" rx="39" ry="11" fill="#6a574c" opacity=".41"/>
 <path transform={side==='left'?'scale(-1 1)':undefined} d="M42-52Q95-60 89-26Q86-12 45-15L44-25Q77-24 77-39Q76-45 44-41Z" fill={sage?'#849e91':'#ccb298'}/>
 <path d="M-50-67Q-47-22-35-7Q0 5 35-7Q47-23 50-67Z" fill={sage?'url(#promise-glaze-green)':'url(#promise-glaze-ivory)'}/>
 <ellipse cy="-67" rx="50" ry="14" fill={sage?'#ccd2b4':'#eddbbc'}/>
 <ellipse cy="-66" rx="42" ry="10" fill={sage?'#6b7f70':'#ad8a71'}/>
 <ellipse cy="-65" rx="34" ry="7" fill={sage?'#7d8a70':'#c2a083'} opacity=".72"/>
 <path d="M-39-50Q-37-26-32-19" stroke={sage?'#b8cbb2':'#f2d6bb'} strokeWidth="4.4" strokeLinecap="round" opacity=".32" fill="none"/>
 </g>;

export const PromiseTable:React.FC<{loss:boolean;f:number}>=({loss,f})=>{
 const p=Math.max(0,Math.min(1,(f-38)/113)),fade=p*p*(3-2*p);
 return <svg viewBox={loss?'94 206 920 1636':'0 0 1080 1920'} width={1080} height={1920} style={{position:'absolute',inset:0,display:'block'}}>
 <defs>
 <linearGradient id="promise-wall" x2=".88" y2="1"><stop stopColor={loss?'#a0a89c':'#cfbb9c'}/><stop offset=".52" stopColor={loss?'#7d9287':'#ab9b80'}/><stop offset="1" stopColor={loss?'#656e68':'#777661'}/></linearGradient>
 <linearGradient id="promise-wood" x2=".8" y2="1"><stop stopColor={loss?'#a48d77':'#bb9574'}/><stop offset=".51" stopColor={loss?'#8a7662':'#a37758'}/><stop offset="1" stopColor={loss?'#675951':'#775646'}/></linearGradient>
 <linearGradient id="promise-chair" x2=".75" y2="1"><stop stopColor={loss?'#b3a58a':'#c5a281'}/><stop offset=".56" stopColor={loss?'#877565':'#a88361'}/><stop offset="1" stopColor={loss?'#695e54':'#795a48'}/></linearGradient>
 <linearGradient id="promise-glaze-green" x2=".85" y2="1"><stop stopColor="#a8bba2"/><stop offset=".5" stopColor="#809d89"/><stop offset="1" stopColor="#53786f"/></linearGradient>
 <linearGradient id="promise-glaze-ivory" x2=".85" y2="1"><stop stopColor="#ecd5b3"/><stop offset=".51" stopColor="#c9a988"/><stop offset="1" stopColor="#9e7d67"/></linearGradient>
 <linearGradient id="promise-runner" x2=".78" y2="1"><stop stopColor="#9ea584"/><stop offset=".44" stopColor="#7e927d"/><stop offset="1" stopColor="#677865"/></linearGradient>
 <radialGradient id="promise-light" cx=".14" cy=".05" r=".92"><stop stopColor={loss?'#c6d8ba':'#f4cea0'} stopOpacity={loss?".27":".48"}/><stop offset=".5" stopColor="#efc49f" stopOpacity=".12"/><stop offset="1" stopColor="#e8b896" stopOpacity="0"/></radialGradient>
 <radialGradient id="promise-silence" cx=".47" cy=".33" r=".73"><stop offset=".28" stopColor="#423c36" stopOpacity="0"/><stop offset="1" stopColor={loss?'#455951':'#604639'} stopOpacity=".42"/></radialGradient>
 <filter id="promise-contact" x="-37%" y="-50%" width="180%" height="223%"><feGaussianBlur stdDeviation="9"/></filter>
 </defs>
 <rect width="1080" height="1920" fill="url(#promise-wall)"/>
 <path d="M0 0L407 17L386 584L0 634Z" fill="#a6afa0"/>
 <path d="M0 0L369 21L354 543L0 580Z" fill={loss?'#c3ccc0':'#e9d2ab'}/>
 <path d="M0 160L371 143M0 369L364 345M134 3L127 570" stroke={loss?'#8b9f90':'#b5ac8e'} strokeWidth="10" opacity=".67"/>
 <path d="M-10 595L385 544L428 573L0 640Z" fill="#888a72" opacity=".74"/>
 <path d="M4 -16Q64 8 97 0Q74 131 101 256Q111 382 88 569L22 595L0 583Z" fill={loss?'#a6b4a6':'#cab699'} opacity=".77"/><path d="M19 30Q33 167 43 299Q50 443 34 570M65 11Q52 155 70 269Q84 405 64 572" stroke={loss?'#7e958a':'#ab987e'} strokeWidth="8" opacity=".35" fill="none"/>
 <path d="M699 67L1038 115V601L689 604Z" fill="#786d5b" opacity=".27" filter="url(#promise-contact)"/>
 <path d="M706 69L1027 106V610L700 616Z" fill="#918c70"/>
 <path d="M719 88L1010 120V405L718 415Z" fill="#ada685"/>
 <path d="M719 431L1010 423V593L715 604Z" fill="#aaa082"/>
 <path d="M841 114L839 591" stroke="#79745b" strokeWidth="8" opacity=".57"/>
 <path d="M832 279L823 279M854 280L864 281" stroke="#dbc2a3" strokeWidth="4" strokeLinecap="round"/><path d="M708 616L1027 610L1051 635L682 649Z" fill="#776e5c"/><path d="M732 111L1002 136M731 446L1000 438" stroke="#d4c4a0" strokeWidth="4" opacity=".21"/>
 <path d="M0 734L1080 698V927H0Z" fill="#8c8271" opacity=".42"/>
 <path d="M-50 653L399 544L702 644L385 717L-45 797Z" fill={loss?'#acb8a4':'#e6c49a'} opacity={loss?.096-.039*fade:.20} filter="url(#promise-contact)"/>
 <path d="M713 437Q769 466 824 446L851 466L1009 441L1011 596L715 606Z" fill={loss?'#79866f':'#b4a683'} opacity=".24"/>
 <path d="M107 620L311 571L318 621L35 698Z" fill={loss?'#60786a':'#8d8771'} opacity=".20" filter="url(#promise-contact)"/>
 <path d="M-42 932L1080 892L1101 1516L-16 1582Z" fill="#7e785f" opacity=".58"/>
 <rect width="1080" height="1300" fill="url(#promise-light)"/>
 {/* Far unoccupied chair anchors both the hopeful domestic thought and later symbolic absence. */}
 <path d="M681 704Q675 644 725 637L921 642Q959 656 951 710L929 1009L684 1023Z" fill="url(#promise-chair)"/>
 <path d="M706 711Q704 678 724 672L913 679Q931 681 928 712L911 895L710 900Z" fill="#727769"/>
 <path d="M725 708L737 892M772 709L784 892M820 712L831 891M868 714L878 889" stroke={loss?'#a69780':'#b89677'} strokeWidth="9" strokeLinecap="round"/>
 <path d="M705 887L916 879L934 936L685 973Z" fill="#a59076"/><path d="M685 973L934 936V962L690 1000Z" fill="#806b56"/><path d="M699 988L723 983L712 1108L694 1115ZM905 962L923 957L937 1058L919 1065Z" fill="url(#promise-chair)"/>
 {/* Table edge/runner keep depth; no duplicate focal object unrelated to the story. */}
 <path d="M-91 1126L965 919L1153 1199L1098 1925H-15Z" fill="#725348"/>
 <path d="M-80 1104L965 898L1145 1180L1078 1920H0Z" fill="url(#promise-wood)"/>
 <path d="M-5 1119Q405 1034 657 982L820 937L860 968Q460 1096 0 1175Z" fill={loss?'#b3a082':'#dfbb8d'} opacity={loss?.16:.25} filter="url(#promise-contact)"/>
 <path d="M-24 1175L1012 968M-15 1272L1055 1028M0 1467L1091 1164" stroke="#664e46" strokeWidth="3.4" strokeLinecap="round" opacity=".20"/>
 {[0,1,2,3,4,5].map(i=><path key={i} d={'M'+(-10)+' '+(1220+112*i)+' Q420 '+(1112+110*i)+' 1066 '+(993+101*i)} fill="none" stroke={loss?'#b9a589':'#dbbf9a'} strokeWidth="2.2" opacity=".10"/>)} 
 <path d="M51 1083L309 1038L734 1804L399 1884Z" fill="#695a4c" opacity=".27" filter="url(#promise-contact)"/>
 <path d="M45 1067L291 1027L741 1790L402 1873Z" fill="url(#promise-runner)"/>
 <path d="M67 1078L419 1842M274 1043L712 1787" stroke="#b4b294" strokeWidth="3" fill="none" strokeDasharray="8 13" opacity=".5"/>
 <path d="M108 1174L113 1170M254 1474L280 1471M391 1739L413 1737" stroke="#cec3a2" strokeWidth="3" opacity=".35" strokeLinecap="round"/>
 {loss?<Interactive.G name="S03 - Tempat yang kosong" data-qa-track="S03 - Tempat yang kosong" style={{translate:'0px 0px',scale:1,rotate:'0deg'}}>
  <Porcelain x={747} y={1063} z={1.05} side="right" sage={false}/>
 </Interactive.G>:<Interactive.G name="S01 - Dua tempat" data-qa-track="S01 - Dua tempat" style={{translate:'0px 0px',scale:1,rotate:'0deg'}}>
  <Porcelain x={747} y={1063} z={1.05} side="right" sage={false}/>
 </Interactive.G>}
 {/* Both shot times share the same small fabric plane and empty-chair geometry. */}
 <path d="M696 672Q712 651 752 654L893 656" stroke={loss?'#bcc5aa':'#e6bf8f'} opacity={loss?.35+.11*fade:.37} strokeWidth="8" strokeLinecap="round" fill="none" filter="url(#promise-contact)"/>
 <path d="M606 983L767 946L818 989L654 1027Z" fill="#574f42" opacity=".20" filter="url(#promise-contact)"/>
 <path d="M606 973L765 942L811 984L653 1019Z" fill={loss?'#9a9e80':'#b6aa83'} opacity=".61"/>
 <path d="M625 978L765 950L797 982L656 1010" fill="none" stroke="#d5c6a0" strokeWidth="2.4" opacity=".40"/>
 <g opacity={loss?1-.13*fade:1}><Porcelain x={419} y={1271} z={1.52} side="left" sage={true}/></g>
 <path d="M895 1196L1036 1158L1090 1217L962 1253Z" fill="#674d42" opacity=".22" filter="url(#promise-contact)"/>
 <path d="M899 1185L1042 1151L1091 1206L953 1240Z" fill={loss?'#9ba18a':'#d4b295'}/>
 <path d="M921 1185L953 1208L1061 1181" fill="none" stroke="#e6c4a3" strokeWidth="2.8" opacity=".51"/>
 <rect width="1080" height="1920" fill="url(#promise-silence)" opacity={loss?.46+.18*fade:.28}/>
 {loss?<rect width="1080" height="1920" fill="#57746d" opacity={.012+.025*fade}/>:null}
 </svg>;
};
