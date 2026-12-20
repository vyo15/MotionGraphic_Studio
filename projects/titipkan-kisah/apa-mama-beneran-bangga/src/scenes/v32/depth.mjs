// SVG user units in the authored 540 x 960 view. The camera projects the light anchor.
export function softenRoom(room,sigma){
 return '<defs><filter id="far-room" filterUnits="userSpaceOnUse" x="-16" y="-16" width="572" height="992" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="'+sigma.toFixed(2)+'"/></filter></defs>'+
 '<g filter="url(#far-room)">'+room+'</g>';
}
export function windowLight([x,y],strength){
 if(strength<.001)return '';
 return `<defs><radialGradient id="soft-key"><stop stop-color="#fff1c7" stop-opacity=".94"/><stop offset=".6" stop-color="#ffdfab" stop-opacity=".28"/><stop offset="1" stop-color="#ffdfab" stop-opacity="0"/></radialGradient></defs>
 <ellipse cx="${x-44}" cy="${y-56}" rx="248" ry="298" fill="url(#soft-key)" opacity="${strength.toFixed(3)}"/>`;
}
