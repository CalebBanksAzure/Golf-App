// Paints one hole like a game map. Sizes are in metres, turned into pixels by m
const made={};
// Seeded, so the speckle and the trees look the same on every redraw
const seeded=s=>()=>(s=(s*16807)%2147483647)/2147483647;
// Blotchy ground with fine grain, so no surface looks flat. Repeats without seams
function turf(r0,g0,b0,blotch,grain){
  return made[[r0,g0,b0,blotch,grain]]??=(()=>{
    const N=256,c=document.createElement('canvas');c.width=c.height=N;
    const g=c.getContext('2d'),img=g.createImageData(N,N),r=seeded(7);
    const layer=n=>{
      const v=Array.from({length:n*n},()=>r()-.5),at=(x,y)=>v[(y%n)*n+x%n],ease=t=>t*t*(3-2*t);
      return (x,y)=>{const u=x*n/N,w=y*n/N,i=u|0,j=w|0,a=ease(u-i),b=ease(w-j);
        return (at(i,j)*(1-a)+at(i+1,j)*a)*(1-b)+(at(i,j+1)*(1-a)+at(i+1,j+1)*a)*b;};
    };
    const big=layer(5),mid=layer(19),small=layer(67);
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){
      const k=(big(x,y)+mid(x,y)*.7+small(x,y)*.45)*blotch,d=k+(r()-.5)*grain,i=(y*N+x)*4;
      // Lighter patches lean yellow, like dry grass
      img.data.set([r0+d+k*.5,g0+d+k*.2,b0+d*.7,255],i);
    }
    g.putImageData(img,0,0);return c;
  })();
}
// One tree seen from above: hundreds of small leaf clumps, lit from the top left, with a soft shadow
const LEAVES=[[52,74,36],[66,86,40],[40,64,36],[74,88,48],[48,70,30]];
function sprite(n){
  return made['tree'+n]??=(()=>{
    const c=document.createElement('canvas');c.width=c.height=128;
    const g=c.getContext('2d'),r=seeded(31+n*17);
    const blob=(x,y,rad,colour)=>{g.beginPath();g.arc(x,y,rad,0,7);g.fillStyle=colour;g.fill();};
    const shade=g.createRadialGradient(76,80,8,76,80,46);
    shade.addColorStop(0,'rgba(8,16,6,.6)');shade.addColorStop(.7,'rgba(8,16,6,.4)');shade.addColorStop(1,'rgba(8,16,6,0)');
    blob(76,80,46,shade);
    const [R,G,B]=LEAVES[n];
    for(let i=0;i<420;i++){
      const a=r()*7,d=Math.sqrt(r())*(34+7*Math.sin(a*5+n)),x=56+Math.cos(a)*d,y=54+Math.sin(a)*d;
      // Later clumps sit higher, so they catch more light
      const lit=((56-x)+(54-y))*.6+(i/420)*26-20+(r()-.5)*30;
      blob(x,y,2+r()*4,`rgb(${R+lit},${G+lit*1.15},${B+lit*.6})`);
    }
    return c;
  })();
}
export function flag(g,x,y,dpr){
  g.save();g.lineWidth=2*dpr;
  g.beginPath();g.ellipse(x,y,5*dpr,2.5*dpr,0,0,7);g.fillStyle='#10200f';g.fill();
  g.beginPath();g.moveTo(x,y);g.lineTo(x,y-26*dpr);g.strokeStyle='#fff';g.stroke();
  g.beginPath();g.moveTo(x,y-26*dpr);g.lineTo(x+15*dpr,y-21*dpr);g.lineTo(x,y-16*dpr);g.fillStyle='#ff3b2f';g.fill();
  g.restore();
}
export function drawHole(g,d,screen,m,W,H,turn){
  const [ox,oy]=screen({lat:d.line[0][0],lon:d.line[0][1]});
  const paint=(tex)=>{const p=g.createPattern(tex,'repeat');p.setTransform(new DOMMatrix().translate(ox,oy).rotate(turn*180/Math.PI).scale(m*.25));return p;};
  const pts=o=>o.map(([lat,lon])=>screen({lat,lon}));
  // Rounded outline through the middle of each side, so shapes are not jagged
  const shape=o=>{
    const p=pts(o);if(p.length>2&&String(p[0])===String(p.at(-1)))p.pop();
    const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
    g.beginPath();g.moveTo(...mid(p.at(-1),p[0]));
    p.forEach((a,i)=>g.quadraticCurveTo(...a,...mid(a,p[(i+1)%p.length])));
    g.closePath();
  };
  const run=o=>{g.beginPath();pts(o).forEach((p,i)=>g[i?'lineTo':'moveTo'](...p));};
  const edge=(colour,width)=>{g.strokeStyle=colour;g.lineWidth=width*m;g.stroke();};
  const fill=style=>{g.fillStyle=style;g.fill();};
  // Faint mown bands across the direction of play
  const stripes=(o,size,alpha,cross)=>{
    g.save();shape(o);g.clip();
    const far=W+H;
    g.fillStyle=`rgba(230,240,180,${alpha})`;
    for(let y=oy-Math.ceil(far/(size*2*m))*size*2*m;y<oy+far;y+=size*2*m)g.fillRect(-far,y,far*3,size*m);
    if(cross){g.fillStyle=`rgba(10,30,0,${alpha})`;for(let x=ox-Math.ceil(far/(size*2*m))*size*2*m;x<ox+far;x+=size*2*m)g.fillRect(x,-far,size*m,far*3);}
    g.restore();
  };
  g.lineCap=g.lineJoin='round';
  g.fillStyle=paint(turf(84,98,54,30,20));g.fillRect(0,0,W,H);
  // Shorter first cut along the hole, faded in from the rough
  for(const w of [62,54,46,38]){run(d.line);edge('rgba(122,142,70,.11)',w);}
  for(const o of d.wood){shape(o);edge('rgba(45,60,32,.5)',5);fill(paint(turf(47,62,36,46,44)));}
  for(const o of d.water){
    shape(o);edge('rgba(150,136,100,.55)',3.5);edge('rgba(58,64,42,.8)',1.4);
    fill(paint(turf(40,66,70,20,7)));
    g.save();g.clip();shape(o);edge('rgba(8,22,22,.35)',5);shape(o);edge('rgba(120,140,110,.3)',1.5);g.restore();
  }
  for(const o of d.stream){run(o);edge('rgba(150,136,100,.55)',4.5);run(o);edge('#2c474a',2.6);}
  for(const o of d.fairway){shape(o);edge('rgba(112,136,66,.55)',5);edge('rgba(112,136,66,.8)',2.2);fill(paint(turf(126,158,74,18,14)));stripes(o,7,.1);}
  for(const o of d.teebox){shape(o);edge('rgba(55,75,35,.5)',1.6);fill(paint(turf(122,148,76,14,16)));stripes(o,2.5,.08);}
  for(const o of [d.also,d.green])if(o){
    shape(o);edge('rgba(116,142,70,.65)',7);edge('#7c9a4e',3.4);fill(paint(turf(150,184,94,10,10)));
    stripes(o,2.5,.05,true);
  }
  for(const o of d.bunker){
    shape(o);edge('rgba(70,88,40,.75)',1.8);edge('#a8966c',.7);fill(paint(turf(211,194,150,22,30)));
    // Shadow under the near lip
    g.save();g.clip();shape(o);g.translate(0,1.1*m);edge('rgba(95,72,40,.4)',1.8);g.restore();
  }
  // Every tree from the map and the satellite reading, painted back to front
  const trees=[],r=seeded(11);
  const add=([lat,lon],size)=>{
    const [x,y]=screen({lat:lat+(r()-.5)*4e-5,lon:lon+(r()-.5)*4e-5}),s=size*(.7+r()*.65)*m,kind=Math.floor(r()*LEAVES.length);
    if(x>-s&&x<W+s&&y>-s&&y<H+s)trees.push([x,y,s,kind]);
  };
  // A full tree plus a smaller one beside it, so woods look dense and uneven
  for(const p of d.canopy||[]){add(p,8);add([p[0]+2.2e-5,p[1]+2.4e-5],5.5);}
  for(const p of d.trees)add(p,9.5);
  for(const o of d.wood){
    const lats=o.map(p=>p[0]),lons=o.map(p=>p[1]);shape(o);
    for(let a=Math.min(...lats);a<Math.max(...lats);a+=5e-5)for(let b=Math.min(...lons);b<Math.max(...lons);b+=6e-5)
      if(g.isPointInPath(...screen({lat:a,lon:b})))add([a,b],7.5);
  }
  for(const [x,y,s,kind] of trees.sort((a,b)=>a[1]-b[1]))g.drawImage(sprite(kind),x-s/2,y-s/2,s,s);
}
// A tee box as on the course: a neat mown square with a red marker at each side
export function teeMarkers(g,[x,y],[tx,ty],m,dpr){
  const half=Math.max(5*m,15*dpr), r=Math.max(1.1*m,5.5*dpr);
  g.save();g.translate(x,y);g.rotate(Math.atan2(ty-y,tx-x)+Math.PI/2);
  g.fillStyle='#a9cf6a';g.strokeStyle='#fff';g.lineWidth=2*dpr;
  g.fillRect(-half,-half*.7,half*2,half*1.4);g.strokeRect(-half,-half*.7,half*2,half*1.4);
  for(const side of [-1,1]){g.beginPath();g.arc(side*half*.72,0,r,0,7);g.fillStyle='#ff2d20';g.fill();g.stroke();}
  g.restore();
}
