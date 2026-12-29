// Pure GPS maths: no browser APIs, so it can be tested in Node
export function metres(a,b){
  const R=6371008.8, r=Math.PI/180, dLat=(b.lat-a.lat)*r, dLon=(b.lon-a.lon)*r;
  const h=Math.sin(dLat/2)**2+Math.cos(a.lat*r)*Math.cos(b.lat*r)*Math.sin(dLon/2)**2;
  return 2*R*Math.asin(Math.sqrt(h));
}

// Blend a new fix with the last one when the cart is standing still
export function smooth(prev,n){
  if(!prev||n.t-prev.t>=5000||metres(prev,n)>=Math.min(4,n.acc))return n;
  const a=1/prev.acc**2,b=1/n.acc**2;
  return {...n,lat:(prev.lat*a+n.lat*b)/(a+b),lon:(prev.lon*a+n.lon*b)/(a+b),acc:Math.min(prev.acc,n.acc)};
}

// Accuracy-weighted average of the readings taken while marking a point
export function average(samples){
  let w=0,lat=0,lon=0;
  for(const p of samples){const q=1/p.acc**2;w+=q;lat+=p.lat*q;lon+=p.lon*q;}
  return {lat:lat/w,lon:lon/w};
}

export function parseCoords(text){
  const m=text.match(/^\s*\(?(-?\d+\.\d{4,})\s*,\s*(-?\d+\.\d{4,})\)?\s*$/);
  if(!m||Math.abs(m[1])>90||Math.abs(m[2])>180)return null;
  return {lat:+m[1],lon:+m[2]};
}

// Length of a hole along the line it is played
export const lineLength=line=>line.slice(1).reduce((a,[lat,lon],i)=>a+metres({lat:line[i][0],lon:line[i][1]},{lat,lon}),0);
// Is a downloaded hole about as long as the scorecard says? Courses with no lengths listed always pass
export const fits=(line,length)=>!length||(lineLength(line)>length*.7&&lineLength(line)<length*1.3);

// Positions to map picture coordinates, and back again
export function world(p){
  const s=Math.sin(p.lat*Math.PI/180);
  return {x:(p.lon+180)/360*256,y:(.5-Math.log((1+s)/(1-s))/(4*Math.PI))*256};
}
export const fromWorld=({x,y})=>({lat:Math.atan(Math.sinh(Math.PI*(1-2*y/256)))*180/Math.PI,lon:x/256*360-180});
