// Finds treed areas by reading the satellite pictures: canopy is darker than fairway and rough in texture
import jpeg from 'jpeg-js';
const TILES='https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/';
const Z=256*2**18, CELL=10; // 10 pixels is about 5 m
// Raise DARK to find more trees, lower it to find fewer
const DARK=.78, ROUGH=9;
const px=(lat,lon)=>{const s=Math.sin(lat*Math.PI/180);return [(lon+180)/360*Z,(.5-Math.log((1+s)/(1-s))/(4*Math.PI))*Z];};
const geo=(x,y)=>[Math.atan(Math.sinh(Math.PI*(1-2*y/Z)))*180/Math.PI,x/Z*360-180];
const inside=([x,y],poly)=>{let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const [ax,ay]=poly[i],[bx,by]=poly[j];if((ay>y)!==(by>y)&&x<(bx-ax)*(y-ay)/(by-ay)+ax)c=!c;}return c;};
const tiles=new Map();
async function tile(x,y){
  const k=`${y}/${x}`;
  if(!tiles.has(k))tiles.set(k,fetch(TILES+k).then(async r=>r.ok?jpeg.decode(Buffer.from(await r.arrayBuffer()),{useTArray:true}):null).catch(()=>null));
  return tiles.get(k);
}
// Brightness, unevenness and colour of one small square of ground
function look(img,x0,y0){
  let n=0,sum=0,sq=0,r=0,g=0,b=0;
  for(let y=y0;y<y0+CELL;y++)for(let x=x0;x<x0+CELL;x++){
    if(x>255||y>255)continue;
    const i=(y*256+x)*4,R=img.data[i],G=img.data[i+1],B=img.data[i+2],l=(R+G+B)/3;
    n++;sum+=l;sq+=l*l;r+=R;g+=G;b+=B;
  }
  const light=sum/n;
  return {light,uneven:Math.sqrt(Math.max(0,sq/n-light*light)),green:g>=r*.97&&g>=b*.93};
}
export async function addTrees(holes,off){
  let missing=0;
  for(const h of holes){
    const line=h.line.map(p=>px(...p)), pad=200; // about 100 m either side
    const xs=line.map(p=>p[0]),ys=line.map(p=>p[1]);
    const x0=Math.floor((Math.min(...xs)-pad)/CELL),x1=Math.ceil((Math.max(...xs)+pad)/CELL);
    const y0=Math.floor((Math.min(...ys)-pad)/CELL),y1=Math.ceil((Math.max(...ys)+pad)/CELL);
    const want=new Set();
    for(let tx=Math.floor(x0*CELL/256);tx<=Math.floor(x1*CELL/256);tx++)for(let ty=Math.floor(y0*CELL/256);ty<=Math.floor(y1*CELL/256);ty++)want.add(`${tx},${ty}`);
    const list=[...want];
    for(let i=0;i<list.length;i+=8)await Promise.all(list.slice(i,i+8).map(k=>tile(...k.split(',').map(Number))));
    const read=async(cx,cy)=>{
      const x=cx*CELL,y=cy*CELL,img=await tile(Math.floor(x/256),Math.floor(y/256));
      if(!img){missing++;return null;}
      return look(img,x%256,y%256);
    };
    // How bright this hole's own fairway and green look, to compare against
    const mown=[...h.fairway,...(h.green?[h.green]:[])];
    const cells=[],grass=[];
    for(let cx=x0;cx<=x1;cx++)for(let cy=y0;cy<=y1;cy++){
      const p=geo(cx*CELL+CELL/2,cy*CELL+CELL/2);
      if(off(p,h.line)>90)continue;
      const c=await read(cx,cy);if(!c)continue;
      if(mown.some(o=>inside(p,o)))grass.push(c.light);
      else if(![...h.bunker,...h.water,...h.teebox].some(o=>inside(p,o)))cells.push({cx,cy,p,...c});
    }
    grass.sort((a,b)=>a-b);
    const usual=grass[grass.length>>1]||115;
    const dark=cells.filter(c=>c.green&&c.light<usual*DARK&&c.uneven>ROUGH);
    const set=new Set(dark.map(c=>`${c.cx},${c.cy}`));
    // A lone dark square is usually a shadow, so ask for dark neighbours too
    h.canopy=dark.filter(c=>{let n=0;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)if((i||j)&&set.has(`${c.cx+i},${c.cy+j}`))n++;return n>=2;})
      .map(c=>c.p.map(v=>+v.toFixed(6)));
  }
  return missing;
}
