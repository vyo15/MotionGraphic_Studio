import React from 'react';
import {Interactive} from 'remotion';
const step=(f:number,a:number,b:number)=>{const x=Math.max(0,Math.min(1,(f-a)/(b-a)));return x*x*(3-2*x)};
const svg:React.CSSProperties={position:'absolute',inset:0,display:'block'};
const layer={translate:'0px 0px',scale:1,rotate:'0deg'};
const LightDefs=()=> <defs>
 <linearGradient id="warm-tile" x2=".82" y2="1"><stop stopColor="#ceb59a"/><stop offset=".44" stopColor="#a98368"/><stop offset="1" stopColor="#765746"/></linearGradient>
 <linearGradient id="blue-tile" x2=".82" y2="1"><stop stopColor="#758e97"/><stop offset=".45" stopColor="#536f7c"/><stop offset="1" stopColor="#344d5d"/></linearGradient>
 <linearGradient id="work-board" x2=".75" y2="1"><stop stopColor="#9c9b8b"/><stop offset=".56" stopColor="#6f7669"/><stop offset="1" stopColor="#414e4c"/></linearGradient>
 <linearGradient id="monitor-back" x2=".7" y2="1"><stop stopColor="#667778"/><stop offset=".58" stopColor="#40565b"/><stop offset="1" stopColor="#2d4149"/></linearGradient>
 <linearGradient id="monitor-glass" x2=".74" y2="1"><stop stopColor="#839b9d"/><stop offset=".62" stopColor="#5d7d81"/><stop offset="1" stopColor="#3f626e"/></linearGradient>
 <radialGradient id="amber-window" cx=".18" cy=".2" r=".9"><stop stopColor="#f4d5a7" stopOpacity=".61"/><stop offset=".46" stopColor="#e7bd95" stopOpacity=".14"/><stop offset="1" stopColor="#d9a781" stopOpacity="0"/></radialGradient>
 <radialGradient id="office-glow" cx=".11" cy=".1" r=".94"><stop stopColor="#e6e2ba" stopOpacity=".4"/><stop offset=".44" stopColor="#bad0b4" stopOpacity=".11"/><stop offset="1" stopColor="#a5c1b7" stopOpacity="0"/></radialGradient>
 <linearGradient id="test-plastic" x2=".48" y2="1"><stop stopColor="#f7e4c8"/><stop offset=".61" stopColor="#dfc7ad"/><stop offset="1" stopColor="#b59b87"/></linearGradient>
 <linearGradient id="test-inset" x2="0" y2="1"><stop stopColor="#ad9585"/><stop offset=".31" stopColor="#ccbaa7"/><stop offset="1" stopColor="#f2e3d2"/></linearGradient>
 <linearGradient id="paper" x2=".7" y2="1"><stop stopColor="#c8bd98"/><stop offset=".52" stopColor="#b3aa88"/><stop offset="1" stopColor="#8e8a71"/></linearGradient>
 <linearGradient id="night-room" x2=".48" y2="1"><stop stopColor="#567677"/><stop offset=".44" stopColor="#3b555a"/><stop offset="1" stopColor="#263e4b"/></linearGradient>
 <linearGradient id="night-bed" x2=".58" y2="1"><stop stopColor="#60777b"/><stop offset=".47" stopColor="#456167"/><stop offset="1" stopColor="#293f4d"/></linearGradient>
 <linearGradient id="linen" x2=".82" y2="1"><stop stopColor="#77a094"/><stop offset=".41" stopColor="#527b72"/><stop offset=".76" stopColor="#38615d"/><stop offset="1" stopColor="#2b4c51"/></linearGradient>
 <linearGradient id="linen-fold" x2=".54" y2="1"><stop stopColor="#9bbc9d"/><stop offset=".42" stopColor="#739b87"/><stop offset="1" stopColor="#416965"/></linearGradient>
 <linearGradient id="linen-crease" x2=".22" y2="1"><stop stopColor="#416a61" stopOpacity="0"/><stop offset=".47" stopColor="#315851" stopOpacity=".51"/><stop offset="1" stopColor="#315851" stopOpacity=".06"/></linearGradient>
 <linearGradient id="skin" x2=".75" y2="1"><stop stopColor="#d8a484"/><stop offset=".46" stopColor="#b87c66"/><stop offset="1" stopColor="#85574e"/></linearGradient>
 <linearGradient id="sleeve" x2=".56" y2="1"><stop stopColor="#9d806e"/><stop offset=".43" stopColor="#7c5f54"/><stop offset="1" stopColor="#513f41"/></linearGradient>
 <radialGradient id="night-falloff" cx=".45" cy=".33" r=".75"><stop offset=".38" stopColor="#263642" stopOpacity="0"/><stop offset="1" stopColor="#263642" stopOpacity=".57"/></radialGradient>
 <filter id="plane-soft" x="-30%" y="-40%" width="170%" height="185%" colorInterpolationFilters="sRGB"><feGaussianBlur stdDeviation="13"/></filter>
 <filter id="skin-soft" x="-20%" y="-30%" width="145%" height="160%" colorInterpolationFilters="sRGB"><feGaussianBlur stdDeviation="4"/></filter>
 </defs>;
export const Morning:React.FC<{f:number}>=({f})=>{
 const n=step(f,0,24),read=f>=148,reach=step(f,102,143),release=step(f,215,265),pulse=.76*reach-.22*release,hover=1-reach,entry=step(f,94,112);
 return <svg viewBox={read?"90 249 900 1600":"0 0 1080 1920"} width={1080} height={1920} style={svg}>
 <LightDefs/>
 <rect width="1080" height="1920" fill="url(#warm-tile)"/>
 <path d="M-80 34L1080 148V375L-80 157Z" fill="#ecc9a1" opacity=".14" filter="url(#plane-soft)"/>
 <path d="M-35 405L1100 598M-60 1100L1100 1340M230 -36L711 1932" stroke="#7e5e4c" strokeWidth="6" fill="none" opacity=".25"/>
 <path d="M-35 409L1095 603M230 -35L717 1930" stroke="#ead0ad" strokeWidth="2.2" fill="none" opacity=".34"/>
 <rect width="1080" height="1640" fill="url(#amber-window)"/>
 <path d="M-30 220L1080 100L1080 228L-25 402Z" fill="#987266" opacity=".52"/>
 <path d="M-15 330L1080 172L1080 178L-15 343Z" fill="#e5b593" opacity=".47"/>
 <path d="M617 -98Q923 -93 1115 19L1090 460Q1056 468 1008 464Q814 448 715 370Q640 299 617 -98Z" fill="#b59179" opacity=".50" filter="url(#plane-soft)"/>
 <path d="M669 -70L1080 0V391Q1029 415 960 397Q761 348 710 233Z" fill="#d2b79f"/>
 <path d="M702 -70L1080 0V350Q1029 371 971 357Q798 308 752 231Z" fill="#a0806b"/>
 <path d="M728 -27L1080 0V324Q1032 338 988 325Q839 287 790 205Z" fill="#c9b3a3" opacity=".65"/>
 <path d="M143 602Q187 588 244 619L390 700L343 744L167 681Z" fill="#684b42" opacity=".29" filter="url(#plane-soft)"/>
 <path d="M135 596L253 608L403 683L354 739L211 688L137 640L161 625Z" fill="#c4a18a"/>
 <path d="M135 596L250 604L319 637L330 632L405 683L347 720L213 672Z" fill="#ebd4b8"/>
 <path d="M142 607L234 619L282 643M333 650L381 679L353 694M178 638L206 652" fill="none" stroke="#a98272" strokeWidth="3.4" opacity=".58" strokeLinecap="round"/>
 <path d="M-20 112L211 153L194 178L-31 131Z" fill="#d7dbc0" opacity=".26"/>

 <path d="M-20 129 L263 178 L230 446 L-45 413 Z" fill="#81624f" opacity=".40" filter="url(#plane-soft)"/>
 <path d="M-36 102 Q18 86 73 103L252 146Q267 155 261 174L220 426Q217 449 192 453L-35 427Z" fill="#7e9285"/>
 <path d="M-34 112L241 164L210 426L-35 401Z" fill="#aab2a0" opacity=".50"/>
 <path d="M-27 140L233 190M-34 220L225 267M-42 321L213 368" fill="none" stroke="#dde0bd" strokeWidth="3" opacity=".24"/>
 {/* Open paper edge uses a receiver shadow rather than a floating outline. */}
 <path d="M154 629Q195 609 234 620L325 662L313 678L224 649L158 647Z" fill="#8b6052" opacity=".24" filter="url(#skin-soft)"/>
 <path d="M157 625L213 621L264 642L219 646L194 639L167 646Z" fill="#ead9bd"/>
 <path d="M164 628L209 625L252 642M172 638L199 633" stroke="#b1977b" strokeWidth="2.3" fill="none" opacity=".52"/>
 <Interactive.G name="S01 - Tes kehamilan" data-qa-track="S01 - Tes kehamilan" style={{translate:'0px 0px',scale:1,rotate:'0deg'}}>
 <g transform="translate(588 861) rotate(-22)">
  <path d="M-309 35Q-174 74 225 61L293 51L315 66Q61 112-224 75Z" fill="#875442" opacity=".30" filter="url(#plane-soft)"/>
  <ellipse cx="16" cy="26" rx="333" ry="67" fill="#604538" opacity=".43" filter="url(#plane-soft)"/>
  <path d="M-319 -10H316L300 32Q293 51 272 51H-288Q-320 48-319 24Z" fill="#8d776a"/>
  <path d="M-320 -32 Q-320 -51 -297 -52 H276 Q312 -50 314 -27 L310 11 Q309 40 281 40 H-300 Q-318 37 -319 22Z" fill="url(#test-plastic)"/>
  <path d="M-316 -20Q-316 -40 -298 -42L-160 -42V37H-299Q-319 32 -318 13Z" fill="#91a5a4"/>
  <path d="M-306 -24H-163M-300 24H-163" stroke="#c0cbc0" fill="none" opacity=".55" strokeWidth="2"/>
  <rect x="-67" y="-27" width="183" height="49" rx="15" fill="#a68d7c"/>
  <rect x="-61" y="-21" width="171" height="38" rx="12" fill="url(#test-inset)"/>
  <path d="M-4 -15V12M40 -15V12" stroke="#a45b5d" strokeWidth="10" opacity={.86+.12*n}/>
  <path d="M-46 -16H92" stroke="#f0dfc9" strokeWidth="2" strokeLinecap="round" opacity=".54"/>
  <path d="M160 -12H267M164 -4H264M168 4H259" stroke="#af9882" strokeWidth="2" strokeLinecap="round" opacity=".37"/>
 </g>
 </Interactive.G>
 {/* Quiet POV anticipation: one hand approaches, stops short of the test, then relaxes.
     It is dramatic interpretation of the pause, not a new narrated event. */}
 {f>=94?<Interactive.G name="S01 - Tangan yang ragu" data-qa-track="S01 - Tangan yang ragu" style={{translate:'0px 0px',scale:1,rotate:'0deg'}}>
  <g transform={`translate(${-356+125*entry+168*pulse} ${111-119*pulse}) rotate(${-9+8*reach-2*release} 165 1234)`}>
   <path d="M-141 1456Q-17 1393 61 1310L161 1193Q185 1169 226 1195L263 1244Q226 1278 183 1302L26 1486L-159 1588Z" fill="#855745" opacity={.21*reach} filter="url(#plane-soft)"/>
   <path d="M-95 1402Q-14 1343 63 1271L163 1170Q206 1155 246 1195L272 1220Q221 1281 182 1304L31 1446L-112 1529Z" fill="url(#sleeve)"/>
   <path d={`M161 1193Q187 1158 233 1140Q252 1133 280 1125Q306 1117 318 1122Q327 1128 320 1138Q313 1144 296 1149L273 1158Q292 1155 311 1155Q332 1155 333 1168Q332 1178 315 1181L280 1186Q300 1187 315 1191Q326 1197 322 1206Q312 1219 282 1214Q268 1215 267 1222Q273 1234 279 1241Q285 1252 275 1257Q263 1260 253 1249L241 1239Q205 1255 174 1229Z`} fill="url(#skin)"/>
   <path d="M245 1186Q262 1180 281 1186M242 1210Q259 1205 280 1214M236 1238Q247 1228 264 1226" stroke="#8c5749" strokeWidth="3.1" opacity={.20+.16*reach} fill="none" strokeLinecap="round"/>
   <path d="M170 1187Q177 1210 194 1229" stroke="#a98977" strokeWidth="4.7" opacity=".38" fill="none"/>
   <path d="M209 1168Q236 1155 285 1146" stroke="#e2b994" strokeWidth="6.5" opacity={.16+.14*hover} filter="url(#skin-soft)" strokeLinecap="round" fill="none"/>
  </g>
 </Interactive.G>:null}
 <path d="M0 1470L1080 1497V1920H0Z" fill="#745446" opacity=".37"/>
 <rect y="1320" width="1080" height="600" fill="url(#night-falloff)" opacity=".58"/>
 </svg>;
};
export const Work:React.FC<{f:number;loss?:boolean}>=({f,loss=false})=>{
 const dip=loss?.32+.68*step(f,63,132):step(f,86,130)*.32;
 return <svg viewBox={loss?"55 628 728 1294":"0 0 1080 1920"} width={1080} height={1920} style={svg}>
  <LightDefs/>
  <rect width="1080" height="1920" fill="url(#blue-tile)"/>
  <path d="M0 0H355L342 664L0 742Z" fill="#91a2a1" opacity=".58"/>
  <path d="M3 0H275L260 590L3 645Z" fill="#b6c2ab"/>
  <path d="M0 155L274 120M0 378L269 325M115 0L108 619" stroke="#6c8584" strokeWidth="13" opacity=".68"/>
  <path d="M-25 674L337 641L417 690L0 755Z" fill="#5f787a" opacity=".52"/>

  <path d="M889 67L1080 60L1080 621L853 663L856 151Z" fill="#506977" opacity=".71"/>
  <path d="M893 92L1080 86V101L893 121ZM892 208L1080 192V209L891 227Z" fill="#91a0a1" opacity=".45"/>
  <path d="M904 120L933 115V204L902 206ZM939 110L971 112V203L936 205ZM974 107L998 106V194L973 194Z" fill="#808a83" opacity=".82"/>
  <path d="M8 1097L131 1093L199 1158L0 1226Z" fill="#566651" opacity=".57"/>
  <rect width="1080" height="1160" fill="url(#office-glow)"/>
  <path d="M0 916L1080 819V1920H0Z" fill="url(#work-board)"/>
  <path d="M0 923L1080 824V844L0 953Z" fill="#aeaa8d" opacity=".25"/>
  <path d="M-42 1112Q216 1091 424 1054L486 1149Q242 1180-45 1239Z" fill="#d0c3a0" opacity=".13" filter="url(#plane-soft)"/>
  <path d="M0 1455Q571 1399 1080 1296L1080 1321Q563 1439 0 1476Z" fill="#4f6559" opacity=".16"/>
  <path d="M0 926L1080 830V871L0 972Z" fill="#b0ae8f" opacity=".23"/>
  <path d="M0 1175L1080 1036M0 1300L1080 1169" stroke="#86968c" strokeWidth="2" opacity=".19"/>
  <Interactive.G name="S02 - Ruang kerja" data-qa-track="S02 - Ruang kerja" style={{translate:'0px 0px',scale:1,rotate:'0deg'}}>
   <ellipse cx="735" cy="912" rx="309" ry="69" fill="#394b45" opacity=".45" filter="url(#plane-soft)"/>
   <path d="M609 814H765L841 879L814 927L566 949L538 918Z" fill="url(#monitor-back)"/>
   <path d="M655 603L737 600L747 890L647 903Z" fill="url(#monitor-back)"/>
   <path d="M336 298Q343 282 365 278L997 242Q1023 240 1027 265L1045 744Q1040 768 1022 771L350 816Q320 815 316 788Z" fill="url(#monitor-back)"/>
   <path d="M356 309L1003 270L1019 723L341 769Z" fill="url(#monitor-glass)"/>
   <path d="M354 327L1000 290L1006 391L350 431Z" fill="#8ea3a0" opacity=".22"/>
   <g fill="none" stroke="#acc2b7" opacity=".30" strokeWidth="7">
    <path d="M390 386L669 369M390 419L561 408M394 478L961 443M392 539L963 504M389 600L964 564M390 660L965 626"/>
    <path d="M536 469L534 652M701 456L702 643M843 446L850 633"/>
   </g>
   <path d="M341 771L1019 724L1020 747L338 794Z" fill="#405961"/>
   <ellipse cx="677" cy="779" rx="10" ry="4" fill="#95b596" opacity=".64"/>
  </Interactive.G>
  <Interactive.G name="S02 - Bidang tombol" data-qa-track="S02 - Bidang tombol" style={{translate:'0px 0px',scale:1,rotate:'0deg'}}>
   <path d="M138 1052L742 993L926 1094L328 1181Z" fill="#354b49" opacity=".54" filter="url(#plane-soft)"/>
   <path d="M127 1014L731 956L901 1063L308 1137L128 1057Z" fill="#536669"/>
   <path d="M128 1010L730 952L902 1052L304 1125Z" fill="#82928c"/>
   <path d="M174 1026L725 972M204 1042L752 986M240 1060L790 1004M276 1079L828 1023M315 1099L860 1043" stroke="#526660" strokeWidth="7" strokeLinecap="round" opacity=".57"/>
  </Interactive.G>
  <path d="M34 1138L214 1118L331 1192L143 1216L23 1167Z" fill="#434f45" filter="url(#plane-soft)" opacity=".47"/>
  <path d="M31 1127L209 1107L325 1181L138 1204Z" fill="url(#paper)"/>
  <path d="M35 1131L136 1205L324 1182M164 1127L250 1176" fill="none" stroke="#c9c09f" strokeWidth="3" opacity=".55"/>
  <path d="M0 1219Q56 1169 126 1164L250 1247L166 1343L0 1371Z" fill="#3c594f" opacity=".54"/>
  <path d="M0 1205Q59 1155 125 1156L241 1231L160 1321L0 1356Z" fill="#8d9b80"/>
  <path d="M2 1225L119 1174L208 1233L149 1296" stroke="#b0b8a1" strokeWidth="2.8" opacity=".46" fill="none"/>
  {/* A resting pen implies the interrupted work without making the display into a factual source. */}
  <path d="M80 1153L203 1148" stroke="#324943" strokeWidth="11" opacity=".28" strokeLinecap="round" filter="url(#skin-soft)"/>
  <path d="M78 1149L196 1143" stroke="#617665" strokeWidth="7" strokeLinecap="round"/>
  <path d="M82 1147L193 1141" stroke="#b1b69a" strokeWidth="2" opacity=".53" strokeLinecap="round"/>
  <path d="M197 1139L209 1142L199 1146Z" fill="#7c8270"/>
  <path d="M1058 915C982 894 908 932 924 1000" stroke="#617c75" strokeWidth="5" fill="none" opacity=".54"/>
  <rect width="1080" height="1920" fill="url(#night-falloff)" opacity={.27+.46*dip}/>
  <rect width="1080" height="1920" fill="#456176" opacity={.10*dip}/>
 </svg>;
};
export const Night:React.FC<{f:number;reflect?:boolean;still?:boolean;preserveCover?:boolean}>=({f,reflect=false,still=false,preserveCover=false})=>{
 const touch=still||reflect?1:step(f,36,114),settle=still||reflect?1:step(f,88,149); const press=still||reflect?.21:.72*step(f,101,125)-.51*step(f,129,163);
 return <svg viewBox={reflect?"0 0 1080 1920":"130 370 865 1538"} width={1080} height={1920} style={svg}>
  <LightDefs/>
  <rect width="1080" height="1920" fill="url(#night-room)"/>
  <path d="M83 0H362L355 542L88 571Z" fill="#658b91"/>
  <path d="M99 0H164L163 542L105 555Z" fill="#9cae9f" opacity=".28"/>
  <path d="M230 0Q208 226 252 529L324 517Q293 211 322 0Z" fill="#b0bdab" opacity=".17"/>
  <path d="M71 569L354 535L387 555L83 597Z" fill="#2c4751" opacity=".7"/>
  <path d="M-43 673Q259 507 1123 614L1120 1920H0Z" fill="#354d58"/>
  <path d="M628 583Q774 534 953 573L1080 607V826L820 858L601 706Q569 670 628 583Z" fill="#263f50" opacity=".55" filter="url(#plane-soft)"/>
  <path d="M636 569Q825 544 1022 573L1087 612L1088 781Q999 747 862 794L717 778Q656 756 624 707Z" fill="#678b8a"/>
  <path d="M637 568Q834 550 1009 584L1053 609L1008 731Q871 721 744 766Q650 736 633 698Z" fill="#7b9d91" opacity=".51"/>
  <path d="M706 590Q842 565 997 604" stroke="#a4b4a1" strokeWidth="4" opacity=".23" fill="none"/>
  <path d="M-60 758Q272 568 1150 660L1111 1920H-20Z" fill="url(#night-bed)"/>
  <path d="M-35 789Q221 630 463 674L406 818Q216 824-47 935Z" fill="#80928b" opacity=".44"/>
  <path d="M861 734Q977 712 1103 760L1099 1920H991Q995 1503 947 1289Z" fill="#3e6e70" opacity=".61"/>
  <path d="M810 1387Q939 1456 1080 1402M836 1418Q969 1499 1080 1438" stroke="#8ca9a0" strokeWidth="4" fill="none" opacity=".23"/>
  <path d="M41 1253C296 1189 569 1277 833 1189Q957 1141 1101 1160" stroke="#92a097" strokeWidth="4" opacity=".18" fill="none"/>
  <path d="M-36 1389Q209 1298 407 1376T1095 1330" stroke="#2b4752" strokeWidth="7" opacity=".28" fill="none"/>
  {!preserveCover&&<g>
   <path d="M75 608Q389 677 595 644L776 628L741 677Q563 748 123 704Z" fill="#93b2a0" opacity={reflect?.13:.23} filter="url(#plane-soft)"/>
   <path d="M420 1370Q516 1406 647 1375Q722 1357 793 1381" fill="none" stroke="#72918a" strokeWidth="4" opacity=".26" strokeLinecap="round"/>
   <path d="M422 1374Q523 1413 645 1381Q725 1361 796 1387" fill="none" stroke="#203e49" strokeWidth="7" opacity=".29" filter="url(#skin-soft)"/>
  </g>}
  <Interactive.G name="S04 - Baju terakhir" data-qa-track="S04 - Baju terakhir" style={{translate:'0px 0px',scale:1,rotate:'0deg'}}>
   <path d="M214 1009L266 828L379 742L751 762L893 859L902 1167L659 1305L307 1291Z" fill="#25454b" opacity=".62" filter="url(#plane-soft)"/>
   <path d="M270 838L382 757Q456 742 496 781Q552 825 611 781Q665 752 734 771L854 840L913 1027L791 1080L746 1021L748 1213Q583 1284 316 1237L321 1043L252 1086L164 1016Z" fill="url(#linen)"/>
   <path d="M270 839L382 757Q456 742 496 781Q552 825 611 781Q665 752 734 771L793 806Q711 840 659 879L562 973Q505 971 441 913Q374 859 302 895Z" fill="url(#linen-fold)"/>
   <path d="M484 777Q542 846 616 778L630 803Q570 878 515 839Q492 823 466 787Z" fill="#395b57" opacity=".83"/>
   <path d="M484 778Q543 842 616 778" stroke="#b7c7a1" strokeWidth="4" strokeLinecap="round" opacity=".46" fill="none"/>
   <path d="M272 851Q421 838 480 890Q536 929 667 876Q719 848 795 869L853 910Q754 882 669 922Q526 984 447 928Q384 887 294 904Z" fill="#b2bc9d" opacity=".15" filter="url(#skin-soft)"/>
   <path d="M305 908Q375 891 454 949Q480 977 513 986L545 1004Q503 1004 458 973Q369 912 306 925Z" fill="#344f4c" opacity=".22" filter="url(#skin-soft)"/>
   <path d="M302 893Q427 891 508 1013T708 1138Q635 1087 583 1011Q485 936 384 930Z" fill="url(#linen-crease)"/>
   <path d="M742 831Q691 951 730 1088Q705 1067 692 1037Q672 944 711 850Z" fill="url(#linen-crease)"/>
   <path d={`M328 1206Q398 ${1238-19*press} 466 1238Q620 1245 735 1185`} stroke="#a9bfa6" strokeWidth="4" opacity=".33" fill="none"/>
   <path d={`M370 1181Q424 ${1169-36*press} 496 1199Q551 1226 570 1244Q508 1239 464 1226Q416 ${1218-24*press} 375 1205Z`} fill="#355d53" opacity={.23+.20*press} filter="url(#skin-soft)"/>
   <path d={`M381 1190Q428 ${1188-18*press} 488 1216`} stroke="#8cae92" strokeWidth="7" opacity={.10+.22*press} strokeLinecap="round" fill="none" filter="url(#skin-soft)"/>
   {!preserveCover&&<g>
    <path d={'M402 1171Q449 '+(1164-22*press)+' 486 1196Q503 1209 518 1222'} stroke="#adc1a3" strokeWidth="6" opacity={.15+.18*press} strokeLinecap="round" fill="none" filter="url(#skin-soft)"/>
    <path d="M750 975Q794 966 832 931M336 1044Q323 1082 324 1116" stroke="#b3c6a7" strokeWidth="3" strokeLinecap="round" opacity=".20" fill="none"/>
   </g>}
   <path d="M246 1045L193 1011M808 1055L887 1019" stroke="#a1b6a0" strokeWidth="4" opacity=".38" strokeLinecap="round"/>
  </Interactive.G>
  {<Interactive.G name="S04 - Tangan narator" data-qa-track="S04 - Tangan narator" style={{translate:'0px 0px',scale:1,rotate:'0deg'}}>
   <g transform={`translate(${(1-touch)*-212} ${(1-touch)*208-4*press}) rotate(${(1-touch)*-8+1.3*press} 245 1303)`}>
    <ellipse cx="440" cy={1220-4*press} rx={72+11*press} ry={13+4*press} fill="#2c5649" opacity={.33*settle+.15*press} filter="url(#skin-soft)"/>
    <path d="M-65 1451Q44 1398 117 1362L275 1267Q313 1250 342 1294L285 1382L45 1514L-65 1590Z" fill="url(#sleeve)"/>
    <path d="M243 1294Q278 1250 321 1238Q349 1215 365 1183Q377 1160 391 1162Q406 1165 401 1183L398 1195Q425 1176 437 1175Q450 1176 451 1183Q451 1193 443 1201Q466 1194 476 1203Q486 1215 468 1227Q485 1229 484 1240Q480 1258 445 1274L381 1311Q359 1326 332 1354Q280 1351 243 1314Z" fill="url(#skin)"/>
    <path d="M400 1197Q392 1213 378 1219M449 1197Q438 1214 419 1221M478 1225Q473 1238 453 1247" stroke="#825247" strokeWidth="3" opacity=".28" strokeLinecap="round" fill="none"/>
    <path d="M322 1257Q347 1248 368 1230" stroke="#edb791" strokeWidth="7" opacity=".21" strokeLinecap="round" fill="none" filter="url(#skin-soft)"/>
    <path d="M215 1303Q259 1294 288 1335" stroke="#af8771" strokeWidth="6" opacity=".41" fill="none"/>
   </g>
  </Interactive.G>}
  {reflect&&!preserveCover?<path d="M705 553Q995 543 1080 630V1270Q961 1168 893 926Z" fill="#263f50" opacity={.10+.11*step(f,75,214)} filter="url(#plane-soft)"/>:null}
  <rect width="1080" height="1920" fill="url(#night-falloff)" opacity={reflect?.46+.22*step(f,75,214):.46}/>
 </svg>;
};
