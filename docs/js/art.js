// Paints one hole like a game map. Sizes are in metres, turned into pixels by m
const made={};
// Seeded, so the speckle and the trees look the same on every redraw
const seeded=s=>()=>(s=(s*16807)%2147483647)/2147483647;
function speckle(base,light,dark){
  return made[base]??=(()=>{
    const c=document.createElement('canvas');c.width=c.height=128;
    const g=c.getContext('2d'),r=seeded(7);g.fillStyle=base;g.fillRect(0,0,128,128);
    for(let i=0;i<1400;i++){g.fillStyle=i%2?light:dark;g.fillRect(r()*128,r()*128,1+r()*2,1+r()*3);}
    return c;
  })();
}
// One tree seen from above, with its shadow
function sprite(n){
  return made['tree'+n]??=(()=>{
    const c=document.createElement('canvas');c.width=c.height=96;
    const g=c.getContext('2d'),r=seeded(31+n*17);
    const blob=(x,y,rad,colour)=>{g.beginPath();g.arc(x,y,rad,0,7);g.fillStyle=colour;g.fill();};
    blob(56,58,30,'rgba(0,0,0,.38)');
    const [low,mid,top]=[['#0d2a14','#1c4a23','#3b7433'],['#12311a','#285a27','#528b37'],['#0b2618','#17432a','#2f6a3d']][n];
    for(let i=0;i<9;i++)blob(44+Math.cos(i*.7)*18,44+Math.sin(i*.7)*18,13+r()*5,low);
    blob(44,44,23,mid);
    for(let i=0;i<14;i++)blob(28+r()*26,26+r()*26,4+r()*6,i<8?mid:top);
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
  const paint=(tex)=>{const p=g.createPattern(tex,'repeat');p.setTransform(new DOMMatrix().translate(ox,oy).rotate(turn*180/Math.PI).scale(m*.3));return p;};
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
  // Mown bands across the direction of play
  const stripes=(o,size,alpha,cross)=>{
    g.save();shape(o);g.clip();
    const far=W+H;
    g.fillStyle=`rgba(255,255,220,${alpha})`;
    for(let y=oy-Math.ceil(far/(size*2*m))*size*2*m;y<oy+far;y+=size*2*m)g.fillRect(-far,y,far*3,size*m);
    if(cross){g.fillStyle=`rgba(0,30,0,${alpha})`;for(let x=ox-Math.ceil(far/(size*2*m))*size*2*m;x<ox+far;x+=size*2*m)g.fillRect(x,-far,size*m,far*3);}
    g.restore();
  };
  g.lineCap=g.lineJoin='round';
  g.fillStyle=paint(speckle('#2c5a2b','#376b31','#22481f'));g.fillRect(0,0,W,H);
  // Lighter first cut along the hole
  run(d.line);edge('rgba(96,150,62,.22)',64);run(d.line);edge('rgba(96,150,62,.25)',46);
  for(const o of d.wood){shape(o);fill('#17371c');}
  for(const o of d.water){
    shape(o);edge('#6b6a45',5);edge('#c9bd8a',2.4);
    const p=pts(o),ys=p.map(a=>a[1]),grad=g.createLinearGradient(0,Math.min(...ys),0,Math.max(...ys));
    grad.addColorStop(0,'#184f7a');grad.addColorStop(1,'#3f93c4');fill(grad);
    g.save();g.clip();
    const xs=p.map(a=>a[0]),r=seeded(5);g.strokeStyle='rgba(255,255,255,.22)';g.lineWidth=Math.max(1,.4*m);
    for(let i=0;i<40;i++){const x=Math.min(...xs)+r()*(Math.max(...xs)-Math.min(...xs)),y=Math.min(...ys)+r()*(Math.max(...ys)-Math.min(...ys));g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+2*m,y-m,x+4*m,y);g.stroke();}
    g.restore();
  }
  for(const o of d.stream){run(o);edge('#6b6a45',5);run(o);edge('#3480b3',3);}
  for(const o of d.fairway){shape(o);edge('#3f7a30',7);edge('#4b8c36',3.5);fill(paint(speckle('#5ea53f','#6bb34a','#529636')));stripes(o,9,.11);}
  for(const o of d.teebox){shape(o);edge('rgba(0,0,0,.3)',2);fill(paint(speckle('#6db54a','#7cc356','#5fa541')));stripes(o,3,.14);}
  if(d.green){
    shape(d.green);edge('#4c8c35',8);edge('#67ad47',5);fill(paint(speckle('#83cc58','#8fd664','#77bf4f')));
    stripes(d.green,3,.09,true);shape(d.green);edge('rgba(255,255,255,.35)',.5);
  }
  for(const o of d.bunker){
    shape(o);edge('#3f7a30',2.6);fill(paint(speckle('#e7d29b','#f4e3b3','#d0b67c')));
    // Shadow under the far lip
    g.save();g.clip();shape(o);g.translate(0,1.4*m);edge('rgba(120,90,40,.45)',2.6);g.restore();
    shape(o);edge('#f6ecc8',.6);
  }
  // Every tree from the map and the satellite reading, painted back to front
  const trees=[],r=seeded(11);
  const add=([lat,lon],size)=>{
    const [x,y]=screen({lat:lat+(r()-.5)*3e-5,lon:lon+(r()-.5)*3e-5}),s=size*(.8+r()*.45)*m,kind=Math.floor(r()*3);
    if(x>-s&&x<W+s&&y>-s&&y<H+s)trees.push([x,y,s,kind]);
  };
  for(const p of d.canopy||[])add(p,8.5);
  for(const p of d.trees)add(p,10);
  for(const o of d.wood){
    const lats=o.map(p=>p[0]),lons=o.map(p=>p[1]);shape(o);
    for(let a=Math.min(...lats);a<Math.max(...lats);a+=6e-5)for(let b=Math.min(...lons);b<Math.max(...lons);b+=7e-5)
      if(g.isPointInPath(...screen({lat:a,lon:b})))add([a,b],9);
  }
  for(const [x,y,s,kind] of trees.sort((a,b)=>a[1]-b[1]))g.drawImage(sprite(kind),x-s/2,y-s/2,s,s);
}
