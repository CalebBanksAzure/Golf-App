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

// Compass direction from one place to another: 0 is north, 90 is east
export function bearing(a,b){
  const r=Math.PI/180, d=(b.lon-a.lon)*r;
  const y=Math.sin(d)*Math.cos(b.lat*r);
  const x=Math.cos(a.lat*r)*Math.sin(b.lat*r)-Math.sin(a.lat*r)*Math.cos(b.lat*r)*Math.cos(d);
  return (Math.atan2(y,x)/r+360)%360;
}
// Where the top of the phone is aimed, from its tilt sensors. Also holds when the phone is held upright
export function heading(alpha,beta,gamma){
  const r=Math.PI/180, a=alpha*r, b=beta*r, g=gamma*r;
  // The top edge plus the back camera, so one of the two always points across the ground
  const east=-Math.cos(b)*Math.sin(a)-Math.cos(a)*Math.sin(g)-Math.cos(g)*Math.sin(a)*Math.sin(b);
  const north=Math.cos(a)*Math.cos(b)-Math.sin(a)*Math.sin(g)+Math.cos(a)*Math.cos(g)*Math.sin(b);
  return (Math.atan2(east,north)/r+360)%360;
}
// The shortest turn from one direction to another, from -180 (left) to 180 (right)
export const turnTo=(from,to)=>(((to-from)%360)+540)%360-180;
// Degrees from true north to magnetic north (negative is west). A curve fitted over South Africa
// to the World Magnetic Model 2025 for mid 2027. Places outside use the value at the nearest edge
export function declination(p){
  const x=(Math.min(33,Math.max(16,p.lon))-25)/10, y=(Math.min(-22,Math.max(-35,p.lat))+29)/10;
  return -24.046-4.321*x+14.632*y-.237*x*x+2.037*x*y+2.113*y*y+.388*x**3-1.043*x*x*y+.06*x*y*y-2.197*y**3;
}
