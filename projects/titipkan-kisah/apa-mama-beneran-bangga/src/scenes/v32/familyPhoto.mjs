// Normalized 100 x 70 print. Use the same family and clothing across the years.
export function familyPhoto([x,y],[u,v],[w,h]){
 const head=(cx,cy,size,shirt,mom=false)=>`<g transform="translate(${cx} ${cy}) scale(${size})">
  <path fill="${shirt}" d="M-16 32V20Q-16 10 0 9Q16 10 16 20V32Z"/>
  ${mom?'<circle cx="4" cy="-10" r="6" fill="#48362f"/>':''}
  <ellipse rx="11" ry="13" fill="#d59c78"/>
  <path d="M-11 2Q-15 -14 0 -14Q15 -14 11 2L7 -6Q0 -8 -3 -9L-10 -2Z" fill="#48362f"/>
  <path d="M-5 0h1M4 0h1M-3 6q3 3 6 0" fill="none" stroke="#633f32" stroke-linecap="round" stroke-width="1.6"/>
 </g>`;
 return `<g transform="matrix(${(u-x)/100} ${(v-y)/100} ${(w-x)/70} ${(h-y)/70} ${x} ${y})">
 <rect width="100" height="70" fill="#b2c5c0"/><circle cx="84" cy="13" r="8" fill="#f5dca4"/>
 ${head(49,23,1.4,'#ac8364',true)}${head(19,34,1.08,'#688ca6')}${head(77,45,.77,'#50726c')}
 <path d="M6 5H29L11 65H6Z" fill="white" opacity=".11"/></g>`;
}
