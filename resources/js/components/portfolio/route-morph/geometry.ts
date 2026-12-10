export type Point = readonly [x: number, y: number, z: number];
type Edge = readonly [from: number, to: number];
export type Mode = 'portrait' | 'constellation';

const rings = [
    // y, width, depth, centre depth. Negative y is up.
    [-1.30, .13, .16, -.08],
    [-1.16, .52, .52, -.04],
    [-.85, .72, .68, .00],
    [-.48, .73, .70, .04],
    [-.12, .62, .62, .09],
    [.22, .40, .43, .17],
    [.40, .24, .27, .19],
    [.79, .29, .31, -.10],
    [1.04, .96, .43, -.14],
    [1.26, 1.25, .41, -.15],
] as const;
const slices = 12;

const portrait: Point[] = rings.flatMap(([y, width, depth, center], j) =>
    Array.from({length:slices}, (_, i): Point => {
        const a = i * Math.PI * 2 / slices;
        const face = Math.max(0, Math.cos(a));
        const nose = j === 4 ? .22 * face ** 9 : 0;
        return [Math.sin(a) * width, y, Math.cos(a) * depth + center + nose];
    }),
);
const portraitEdges: Edge[] = [];
for (let j=0;j<rings.length;j++) {
    for (let i=0;i<slices;i++) {
        const n=j*slices+i;
        portraitEdges.push([n,j*slices+(i+1)%slices]);
        if (j>0) {
            portraitEdges.push([n,n-slices]);
            if ((i+j)%2===0) portraitEdges.push([n,(j-1)*slices+(i+1)%slices]);
        }
    }
}
const centers: Point[] = [[-1.38,-.72,.30],[-.12,-1.02,-.23],[1.32,-.62,.08],[.95,.70,.44],[-.67,.79,-.20]];
const centerLinks: Edge[] = [[0,1],[1,2],[2,3],[3,4],[4,0],[0,2],[1,3]];
const clusterSize = portrait.length / centers.length;
const constellation: Point[] = Array.from({length:portrait.length},(_,i):Point=>{
    const k=Math.floor(i/clusterSize);
    const j=i%clusterSize;
    const [x,y,z]=centers[k];
    if(j===0)return centers[k];
    const a=(j*2.399963 + k*.8);
    const r=.23 + .39*Math.sqrt(j/clusterSize);
    return [x+Math.cos(a)*r,y+Math.sin(a)*r*.78,z+Math.sin(a*1.8)*.46];
});
const starEdges: Edge[] = centerLinks.map(([a,b])=>[a*clusterSize,b*clusterSize]);
for(let k=0;k<centers.length;k++)for(let j=1;j<8;j++)starEdges.push([k*clusterSize,k*clusterSize+j]);

export const points = {portrait,constellation} as const;
export const edges = {portrait:portraitEdges,constellation:starEdges} as const;
export const colors = ['#84f4df','#abd1ff','#ffa287','#a5f9cb','#d3aeff'] as const;

export function paint(ctx:CanvasRenderingContext2D, width:number,height:number, ratio:number, blend:number, rotation:number) {
    ctx.setTransform(ratio,0,0,ratio,0,0);
    ctx.clearRect(0,0,width,height);
    const scale=Math.min(width*.213,height*.352);
    const cx=width*.5,cy=height*.50;
    const turn=-.36*(1-blend)+.10*blend+rotation;
    const cos=Math.cos(turn),sin=Math.sin(turn);
    const mapped=points.portrait.map(([ax,ay,az],i)=>{
        const [bx,by,bz]=points.constellation[i];
        const x=ax+(bx-ax)*blend, y=ay+(by-ay)*blend, z=az+(bz-az)*blend;
        const dx=x*cos+z*sin,dz=z*cos-x*sin;
        const perspective=4.8/(4.8-dz);
        return {x:cx+dx*scale*perspective,y:cy+y*scale*perspective,z:dz};
    });
    const addEdges=(links:readonly Edge[],opacity:number,stars:boolean)=>{
        if(opacity<=.001)return;
        links.forEach(([i,j],n)=>{
            const a=mapped[i],b=mapped[j];
            const forward=Math.max(0,Math.min(1,(a.z+b.z+1.65)/3.5));
            ctx.globalAlpha=opacity*(stars&&n<centerLinks.length ? .68 : .15+.57*forward);
            ctx.strokeStyle=stars ? '#79d5f9' : '#71dcca';
            ctx.lineWidth=stars&&n<centerLinks.length ? 1.2 : .75;
            ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
        });
    };
    addEdges(edges.portrait,1-blend,false);
    addEdges(edges.constellation,blend,true);
    mapped.forEach((p,i)=>{
        const center=i%clusterSize===0;
        const visible=Math.max(.16,Math.min(1,(p.z+1.4)/2.2));
        ctx.globalAlpha=center?.95:.38+visible*.55;
        ctx.fillStyle=blend>.48?colors[Math.floor(i/clusterSize)]:'#b3ffe9';
        const r=center?1.5+blend*2.6:(.75+.75*visible);
        if(center&&blend>.60){ctx.shadowBlur=12*blend;ctx.shadowColor=ctx.fillStyle;}
        ctx.beginPath();ctx.arc(p.x,p.y,r,0,2*Math.PI);ctx.fill();ctx.shadowBlur=0;
    });
    ctx.globalAlpha=1;
}
