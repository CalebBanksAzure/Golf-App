// The path of the ball through the points tapped on the video. Pure, so it can be tested in Node.
// Each mark is {t: seconds into the clip, x, y: place in the picture}. Returns the line as far as time t
export function trace(marks,t,steps=16){
  const m=[...marks].sort((a,b)=>a.t-b.t), out=[];
  if(!m.length||t<m[0].t)return out;
  // A smooth curve that passes through every mark
  const bend=(a,b,c,d,u)=>.5*(2*b+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u*u*u);
  out.push({x:m[0].x,y:m[0].y});
  for(let i=0;i<m.length-1;i++){
    const a=m[i-1]||m[i], b=m[i], c=m[i+1], d=m[i+2]||c;
    for(let n=1;n<=steps;n++){
      const u=n/steps;
      if(b.t+(c.t-b.t)*u>t)return out;
      out.push({x:bend(a.x,b.x,c.x,d.x,u),y:bend(a.y,b.y,c.y,d.y,u)});
    }
  }
  return out;
}
// Where a tap lands on a picture that is fitted inside its box with bars round it, or null on a bar
export function onPicture(x,y,boxW,boxH,w,h){
  const k=Math.min(boxW/w,boxH/h), px=(x-(boxW-w*k)/2)/k, py=(y-(boxH-h*k)/2)/k;
  return px<0||py<0||px>w||py>h?null:{x:px,y:py};
}
