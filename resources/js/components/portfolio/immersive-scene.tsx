import { useEffect, useRef, useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import usePortfolioProjects from '@/hooks/use-portfolio-projects';
import usePortfolioTechnologies from '@/hooks/use-portfolio-technologies';
import { Pause, Play, RotateCcw, ArrowRight, ArrowLeft } from 'lucide-react';
import { useImmersiveMode } from '@/components/portfolio/immersive-mode';
import { isReducedScene, nearScene, sceneBudget } from './scene-lifecycle/budget';
import ScenePoster from './scene-lifecycle/poster';

type V = [number, number, number];
type Solid = { p: V; size: V; color: string; kind: 'box'|'sphere' };
const cyan='#39d9ef', violet='#9475ff', gold='#ffca76', white='#d8e9ff', blue='#3678d2';
const box=(p:V,size:V,color=blue):Solid=>({p,size,color,kind:'box'});
const ball=(p:V,r:number,color=cyan):Solid=>({p,size:[r,r,r],color,kind:'sphere'});
const homeBeacon=ball([2,.8,1.0],.32,gold);
const base=()=>[box([0,-1.4,0],[5.7,.25,3.6],'#253452')];
const scenes:Record<string,{title:string;sub:string;objects:Solid[];asset:string}>={
 home:{title:'Developer command center',sub:'Explore the workspace behind the code.',asset:'workspace',objects:[...base(),box([0,-.55,0],[4.5,.16,1.65],violet),...[-1.8,1.8].map(x=>box([x,-1,0],[.13,.8,1.3],blue)),...[-1.3,1.3].flatMap(x=>[box([x,.4,-.35],[2.3,1.5,.16],blue),box([x,.4,-.24],[2.08,1.26,.06],'#0c2342'),...Array.from({length:5},(_,j)=>box([x-.27+(j%2)*.18,.81-j*.18,-.19],[1.25-(j%3)*.18,.055,.04],j%2?cyan:violet)),box([x,-.35,-.35],[.17,.45,.2],white)]),box([0,-.39,.53],[2.0,.08,.56],white),...Array.from({length:4},(_,i)=>box([0,-.334,.36+i*.1],[1.73,.035,.055],'#263b5b')),box([1.52,-.37,.65],[.33,.1,.46],blue),homeBeacon]},
 about:{title:'Engineering identity',sub:'A layered approach to building software.',asset:'architecture',objects:[...base(),...Array.from({length:5},(_,i)=>box([0,-1+i*.46,0],[4-i*.52,.22,2.6-i*.32],i%2?cyan:violet)),ball([0,1.4,0],.48,gold)]},
 skills:{title:'Technology universe',sub:'Select a planet below to explore the technologies in its orbit.',asset:'planets',objects:[]},
 projects:{title:'Project exhibition',sub:'Discover real applications and their engineering case studies.',asset:'projects',objects:[...base(),...[-1.8,0,1.8].flatMap((x,i)=>[box([x,-.95,0],[1.5,.3,1.25],blue),box([x,.2,0],[1.45,2,.2],i===1?violet:cyan),box([x,.25,.15],[1.24,1.6,.08],'#152943'),box([x,.57,.21],[1.03,.73,.04],[cyan,violet,blue][i]),...Array.from({length:3},(_,j)=>box([x-.08,-.02-j*.18,.21],[.91-j*.17,.07,.05],white))])]},
 certifications:{title:'Credential vault',sub:'Explore professional learning and verified credentials.',asset:'certificate',objects:[...base(),...[-1.65,0,1.65].flatMap((x,i)=>[box([x,.1,0],[1.4,2.2,.19],white),box([x,.55,.15],[1.08,.12,.08],blue),box([x,.2,.15],[.8,.1,.08],violet),...Array.from({length:3},(_,j)=>box([x,.03-j*.14,.15],[.96-j*.14,.045,.08],blue)),ball([x,-.52,.25],.3,i===1?gold:cyan)])]},
 education:{title:'Academic observatory',sub:'A journey through learning, results and milestones.',asset:'education',objects:[...base(),...Array.from({length:5},(_,i)=>box([0,-1.05+i*.3,0],[3.8-i*.25,.25,2],i%2?blue:violet)),box([0,.8,0],[2.2,.18,2.2],cyan),box([0,1.08,0],[1.1,.4,1.1],blue)]},
 experience:{title:'Career trajectory',sub:'Follow development experience and continuous growth.',asset:'trajectory',objects:[...base(),...Array.from({length:5},(_,i)=>box([-2+i, -1+i*.19,0],[.78,.45+i*.38,.85],i%2?cyan:violet)),ball([2,1.7,0],.32,gold)]},
 achievements:{title:'Milestone gallery',sub:'Celebrate progress, accomplishments and learning.',asset:'trophy',objects:[...base(),box([0,-.95,0],[2,.4,1.5],blue),box([0,-.35,0],[.4,.8,.4],gold),ball([0,.55,0],.85,gold),...[-1.75,1.75].map(x=>ball([x,.1,0],.46,violet))]},
 services:{title:'Solutions laboratory',sub:'Software design, development and practical solutions.',asset:'architecture',objects:[...base(),...[-1.6,0,1.6].map((x,i)=>box([x,.05,0],[1.25,2.2,1.25],[cyan,violet,blue][i])),...[-1.6,0,1.6].map(x=>ball([x,1.55,0],.26,white))]},
 resume:{title:'Professional dossier',sub:'Review the profile, experience and downloadable résumé.',asset:'resume',objects:[...base(),box([0,.15,0],[2.8,2.7,.24],white),...Array.from({length:6},(_,i)=>box([.2,.85-i*.29,.17],[1.8,.08,.06],blue)),ball([-.85,1,.2],.25,violet)]},
 blog:{title:'Knowledge library',sub:'Technical writing, ideas and engineering insights.',asset:'education',objects:[...base(),...Array.from({length:7},(_,i)=>box([-2.1+i*.7,0,0],[.53,2.5-(i%3)*.3,1.5],[blue,violet,cyan][i%3]))]},
 insights:{title:'Engineering telemetry',sub:'Explore live public repository insights below.',asset:'analytics',objects:[...base(),...Array.from({length:7},(_,i)=>box([-2.4+i*.8,-.9+[.4,.8,.6,1.2,.9,1.5,1.7][i]/2,0],[.5,[.4,.8,.6,1.2,.9,1.5,1.7][i],.55],i%2?cyan:violet))]},
 contact:{title:'Communication station',sub:'Connect for professional inquiries and collaborations.',asset:'contact',objects:[...base(),box([0,0,0],[1.65,2.9,.3],blue),box([0,.13,.18],[1.4,2.35,.08],'#142f53'),box([0,.91,.24],[1.15,.3,.05],cyan),...Array.from({length:3},(_,j)=>box([0,.42-j*.44,.24],[1.13,.28,.05],j%2?blue:violet)),box([0,-1.15,.18],[.4,.1,.07],white),...[-1.9,1.9].map(x=>ball([x,.4,0],.5,violet))]},
};
const colors=[cyan,violet,gold,'#61e8a2','#ef82ba','#729bff'];
const defaultGroups=['Languages','Frameworks','Databases','Development Tools','Artificial Intelligence'].map(label=>({label,names:[] as string[]}));

// Software 3D renderer: perspective projection, depth-sorted shaded faces and spheres.
function render(ctx:CanvasRenderingContext2D,w:number,h:number,objects:Solid[],yaw:number,pitch:number,orbits:boolean,time:number,groups:number,selected:number,labels:string[],beacon?: HTMLAnchorElement | null){
 ctx.clearRect(0,0,w,h);const scale=Math.min(w/8.5,h/5.7);const project=(v:V):V=>{const x=v[0]*Math.cos(yaw)-v[2]*Math.sin(yaw),z=v[0]*Math.sin(yaw)+v[2]*Math.cos(yaw);const y=v[1]*Math.cos(pitch)-z*Math.sin(pitch),d=v[1]*Math.sin(pitch)+z*Math.cos(pitch);const s=8/Math.max(1,8+d);return [w*.5+x*scale*s,h*.52-y*scale*s,d];};
 if(beacon){
  const point=project(homeBeacon.p);
  beacon.style.transform=`translate3d(${Math.round(point[0])}px,${Math.round(point[1])}px,0)`;
 }
 ctx.strokeStyle=orbits?'#334c6b18':'#334c6b66';ctx.lineWidth=1;for(let i=-5;i<=5;i++){for(const [a,b] of [[[i,-1.57,-5],[i,-1.57,5]],[[-5,-1.57,i],[5,-1.57,i]]] as [V,V][]){const p=project(a),q=project(b);ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(q[0],q[1]);ctx.stroke();}}
 const hits:{x:number;y:number;r:number;index:number;depth:number}[]=[];let list=objects;if(orbits){list=[ball([0,0,0],.57,gold)];for(let i=0;i<groups;i++){const r=1.05+i*.32;const a=time*(.22-i*.012)+i*2.4;ctx.strokeStyle='#9c83ff88';ctx.beginPath();for(let j=0;j<=90;j++){const b=j*Math.PI*2/90,p=project([Math.cos(b)*r,0,Math.sin(b)*r]);if(j===0)ctx.moveTo(p[0],p[1]);else ctx.lineTo(p[0],p[1]);}ctx.stroke();const pos:V=[Math.cos(a)*r,0,Math.sin(a)*r];const pt=project(pos);hits.push({x:pt[0],y:pt[1],r:Math.max(14,(.19+i*.025)*scale*8/(8+pt[2])),index:i,depth:pt[2]});list.push(ball(pos,.19+i*.025,colors[i%colors.length]));}}
 const draw:{depth:number;fn:()=>void}[]=[];for(const s of list){const p=project(s.p);if(s.kind==='sphere'){const r=s.size[0]*scale*8/(8+p[2]);draw.push({depth:p[2],fn:()=>{const g=ctx.createRadialGradient(p[0]-r*.3,p[1]-r*.35,r*.05,p[0],p[1],r);g.addColorStop(0,'#f4faff');g.addColorStop(.35,s.color);g.addColorStop(1,'#14213d');ctx.save();ctx.shadowColor=s.color;ctx.shadowBlur=orbits?18:7;ctx.fillStyle=g;ctx.beginPath();ctx.arc(p[0],p[1],r,0,Math.PI*2);ctx.fill();ctx.restore();}});continue;}
 const pts:V[]=[];for(let i=0;i<8;i++)pts.push(project([s.p[0]+((i&1)?1:-1)*s.size[0]/2,s.p[1]+((i&2)?1:-1)*s.size[1]/2,s.p[2]+((i&4)?1:-1)*s.size[2]/2]));const faces=[[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[0,2,6,4],[1,5,7,3]];faces.forEach((f,i)=>draw.push({depth:f.reduce((v,j)=>v+pts[j][2],0)/4,fn:()=>{ctx.beginPath();f.forEach((j,k)=>k?ctx.lineTo(pts[j][0],pts[j][1]):ctx.moveTo(pts[j][0],pts[j][1]));ctx.closePath();ctx.fillStyle=s.color;ctx.fill();ctx.fillStyle=['#0003','#0005','#0006','#ffffff36','#0002','#0004'][i];ctx.fill();ctx.strokeStyle='#c1e7ff60';ctx.stroke();}}));}
 draw.sort((a,b)=>b.depth-a.depth).forEach(f=>f.fn());if(orbits){ctx.save();ctx.font='600 11px system-ui';ctx.textAlign='center';for(const hit of hits){const label=labels[hit.index]??'';const y=Math.max(16,Math.min(h-45,hit.y-hit.r-9));const x=Math.max(55,Math.min(w-55,hit.x));ctx.fillStyle='#080b1ce8';const width=Math.min(w-12,ctx.measureText(label).width+16);ctx.fillRect(x-width/2,y-13,width,19);ctx.fillStyle='#e5eaff';ctx.fillText(label,x,y,width-6);}ctx.restore();}const active=hits.find(v=>v.index===selected);if(active){ctx.beginPath();ctx.strokeStyle='#ffffff';ctx.lineWidth=1.5;ctx.arc(active.x,active.y,active.r+5,0,Math.PI*2);ctx.stroke();}return hits.sort((a,b)=>a.depth-b.depth);
}
export default function ImmersiveScene(){
 const enabled=useImmersiveMode();return enabled?<SceneContent/>:null;
}
function ProjectExhibition(){
 const {projects}=usePortfolioProjects();const published=projects.filter(p=>!p.isPlaceholder);const [index,setIndex]=useState(0);
 if(!published.length)return null;
 const active=index%published.length;
 const move=(delta:number)=>setIndex(i=>(i+delta+published.length)%published.length);
 return <div className="cinematic-exhibition" aria-label="Interactive project exhibition">
  <div className="cinematic-deck">{published.map((p,i)=>{const offset=(i-active+published.length)%published.length;const position=offset===0?0:offset===1?1:offset===published.length-1?-1:2;if(position===2)return null;return <button type="button" key={p.slug} className={`cinematic-screen screen-${position===0?'center':position===1?'right':'left'}`} aria-label={`Select ${p.title}`} aria-pressed={position===0} onClick={()=>setIndex(i)}>{p.image?<img src={p.image} alt={`${p.title} application screenshot`} loading="lazy"/>:<div className="cinematic-screen-empty">{p.title}</div>}<span>{p.title}</span></button>;})}</div>
  <div className="cinematic-deck-controls"><button type="button" aria-label="Previous project" onClick={()=>move(-1)} disabled={published.length<2}><ArrowLeft size={18}/></button><div aria-live="polite"><strong>{published[active].title}</strong><span>{active+1} / {published.length}</span></div><button type="button" aria-label="Next project" onClick={()=>move(1)} disabled={published.length<2}><ArrowRight size={18}/></button><Link href={`/projects/${published[active].slug}`}>Case study <ArrowRight size={15}/></Link></div>
 </div>;
}

function SceneContent(){
 const {url}=usePage();const route=url.split('?')[0].split('/')[1]||'home';const scene=scenes[route]??scenes.home;
 const {projects}=usePortfolioProjects();const showExhibition=route==='projects'&&projects.some(p=>!p.isPlaceholder);const {technologies,categories}=usePortfolioTechnologies();const dynamicGroups=categories.length?categories.map(c=>({label:c.label,names:technologies.filter(t=>t.category===c.value).map(t=>t.name)})).filter(c=>c.names.length).slice(0,8):[];const groups=dynamicGroups.length?dynamicGroups:defaultGroups;
 const featured = route==='home' ? projects.find(project=>project.featured&&!project.isPlaceholder) : undefined;
 const caseHref = featured ? `/projects/${featured.slug}` : undefined;
 const [selectedTechnology,setSelectedTechnology]=useState<string|null>(null);
 const [selected,setSelected]=useState(0),[paused,setPaused]=useState(false),[ready,setReady]=useState(false);
 const canvas=useRef<HTMLCanvasElement>(null);
 const beacon=useRef<HTMLAnchorElement>(null);
 const motion=useRef({yaw:2.59,pitch:-.3,drag:false,x:0,y:0,startX:0,startY:0,time:0});
 const hitRef=useRef<ReturnType<typeof render>>([]);
 const selectedRef=useRef(0);
 const pausedRef=useRef(false);
 const requestFrame=useRef<(()=>void)|undefined>(undefined);
 const labels=groups.map(g=>g.label).join('|');
 useEffect(()=>{selectedRef.current=selected;requestFrame.current?.();},[selected]);
 useEffect(()=>{pausedRef.current=paused;requestFrame.current?.();},[paused]);
 useEffect(()=>{
  const el=canvas.current;
  if(!el)return;
  let shutdown: (()=>void)|undefined;
  const unobserve=nearScene(el,()=>{
   let ctx:CanvasRenderingContext2D|null;
   try{ctx=el.getContext('2d');}catch{return;}
   if(!ctx)return;
   const context=ctx;
   let w=1,h=1,first=true;
   const groupLabels=labels.split('|');
   const animate=()=>!pausedRef.current&&!isReducedScene()&&!motion.current.drag;
   const budget=sceneBudget(el,(delta)=>{
    if(animate()){motion.current.time+=delta;motion.current.yaw+=delta*.13;}
    try {
     hitRef.current=render(context,w,h,scene.objects,motion.current.yaw,motion.current.pitch,route==='skills',motion.current.time,groupLabels.length,selectedRef.current,groupLabels,beacon.current);
    }catch{
     setReady(false);
     budget.halt();
     return;
    }
    if(first){first=false;setReady(true);}
   },animate);
   requestFrame.current=budget.request;
   const resize=()=>{
    const r=el.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,1.75);
    w=Math.max(1,r.width);h=Math.max(1,r.height);
    const width=Math.round(w*d),height=Math.round(h*d);
    if(el.width!==width || el.height!==height){el.width=width;el.height=height;}
    context.setTransform(d,0,0,d,0,0);
    budget.request();
   };
   const ro=typeof ResizeObserver!=='undefined' ? new ResizeObserver(resize) : null;
   ro?.observe(el);
   if(!ro)window.addEventListener('resize',resize);
   resize();
   shutdown=()=>{
    budget.dispose();
    requestFrame.current=undefined;
    ro?.disconnect();
    if(!ro)window.removeEventListener('resize',resize);
   };
  });
  return()=>{unobserve();shutdown?.();};
 },[scene,route,labels]);
 return <section className="portfolio-container immersive-section" aria-label={`${scene.title} interactive visual`}><div className="immersive-panel"><div className="immersive-copy"><span className="immersive-kicker">BURHAN AHMAD / IMMERSIVE STUDIO</span><h2>{scene.title}</h2><p>{scene.sub}</p>{route==='home'&&<div className="immersive-links"><Link href="/projects">Explore projects <ArrowRight size={16}/></Link><Link href="/skills">Explore skill planets <ArrowRight size={16}/></Link>{caseHref&&<Link href={caseHref} className="managed-scene-case-link" aria-label={`View case study: ${featured?.title}`}>View case study <ArrowRight size={16}/></Link>}</div>}{route==='skills'&&<><div className="immersive-planets" aria-label="Technology planets">{groups.map((g,i)=><button type="button" key={g.label} aria-pressed={selected===i} onClick={()=>{setSelected(i);setSelectedTechnology(null);}}><i style={{background:colors[i%colors.length]}}/>{g.label}</button>)}</div><div className="immersive-planet-info" aria-live="polite"><strong>{groups[selected]?.label??groups[0]?.label}</strong><div className="cinematic-skill-list">{(groups[selected]??groups[0])?.names.map(name=><button key={name} type="button" aria-pressed={selectedTechnology===name} onClick={()=>setSelectedTechnology(name)}>{name}</button>)}</div>{selectedTechnology&&<div className="cinematic-related"><strong>{selectedTechnology}</strong>{projects.filter(p=>!p.isPlaceholder&&p.technologies.some(t=>t.name.toLowerCase()===selectedTechnology.toLowerCase())).map(p=><Link key={p.slug} href={`/projects/${p.slug}`}>{p.title} <ArrowRight size={13}/></Link>)}<Link href="/projects">Explore related project experience <ArrowRight size={13}/></Link></div>}</div></>}</div>{showExhibition?<ProjectExhibition/>:<div className="immersive-stage">{!ready&&<ScenePoster label={`${scene.title} preview`}/>}{caseHref&&<Link ref={beacon} href={caseHref} className="managed-scene-hotspot" hidden={!ready} aria-label={`Open featured case study from scene: ${featured?.title}`} title={featured?.title}><ArrowRight size={18} aria-hidden="true"/></Link>}<canvas ref={canvas} className="immersive-canvas" data-rendered={ready} tabIndex={ready?0:-1} aria-label="Rotating 3D scene; drag or use arrow keys to rotate" onKeyDown={e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();if(e.key==='ArrowLeft')motion.current.yaw-=.15;if(e.key==='ArrowRight')motion.current.yaw+=.15;if(e.key==='ArrowUp')motion.current.pitch=Math.max(-1,motion.current.pitch-.1);if(e.key==='ArrowDown')motion.current.pitch=Math.min(1,motion.current.pitch+.1);requestFrame.current?.();}}} onPointerDown={e=>{motion.current.drag=true;motion.current.x=motion.current.startX=e.clientX;motion.current.y=motion.current.startY=e.clientY;e.currentTarget.setPointerCapture(e.pointerId);}} onPointerMove={e=>{if(!motion.current.drag)return;motion.current.yaw+=(e.clientX-motion.current.x)*.009;motion.current.pitch=Math.max(-1,Math.min(1,motion.current.pitch+(e.clientY-motion.current.y)*.006));motion.current.x=e.clientX;motion.current.y=e.clientY;requestFrame.current?.();}} onPointerUp={e=>{motion.current.drag=false;requestFrame.current?.();if(route==='skills'&&Math.hypot(e.clientX-motion.current.startX,e.clientY-motion.current.startY)<8){const r=e.currentTarget.getBoundingClientRect();const hit=hitRef.current.find(h=>Math.hypot(e.clientX-r.left-h.x,e.clientY-r.top-h.y)<=h.r+5);if(hit){setSelected(hit.index);setSelectedTechnology(null);}}}} onPointerCancel={()=>{motion.current.drag=false;requestFrame.current?.();}} onLostPointerCapture={()=>{motion.current.drag=false;requestFrame.current?.();}}/><div className="immersive-controls"><span>{route==='skills'?'Select a planet · Drag to orbit':caseHref?'Gold beacon · featured case study':'Drag to orbit · Arrow keys'}</span><button type="button" aria-label={paused?'Play rotation':'Pause rotation'} onClick={()=>setPaused(p=>!p)} disabled={!ready}>{paused?<Play size={17}/>:<Pause size={17}/>}</button><button type="button" aria-label="Reset camera" onClick={()=>{motion.current.yaw=2.59;motion.current.pitch=-.3;motion.current.time=0;requestFrame.current?.();}} disabled={!ready}><RotateCcw size={17}/></button></div></div>}</div></section>;
}
