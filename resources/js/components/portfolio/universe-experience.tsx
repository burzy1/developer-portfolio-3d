import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { ArrowUpRight, Code2, GraduationCap, Orbit, Monitor, FolderOpen, UserRound, Radio, Bot, Pause, Play, RotateCcw } from 'lucide-react';
import { useImmersiveMode } from './immersive-mode';
import usePortfolioTechnologies from '@/hooks/use-portfolio-technologies';
import usePortfolioProjects from '@/hooks/use-portfolio-projects';
import usePortfolioEducation from '@/hooks/use-portfolio-education';
import ScenePoster from './scene-lifecycle/poster';
import { isReducedScene, nearScene, sceneBudget } from './scene-lifecycle/budget';
import { canUsePortalMotion, canUseSceneMotion, easeHomeCamera, homeCameraTarget, PORTAL_DURATION } from './final-scene-motion/motion';

/* =====================================================
   CINEMATIC WELCOME EXPERIENCE
===================================================== */

const introKey = 'burhan-universe-intro-v1';

let introSeen = false;

export function WelcomeIntro() {

    const enabled = useImmersiveMode();

    const { url } = usePage();

    const [show, setShow] = useState(false);
    const [entering, setEntering] = useState(false);

    const enterButton = useRef<HTMLButtonElement>(null);

    /* =============================================
       DISPLAY WELCOME SCREEN
    ============================================= */

    useEffect(() => {

        if (
            !enabled ||
            url.split('?')[0] !== '/' ||
            introSeen
        ) {
            return;
        }

        try {

            if (
                localStorage.getItem('portfolio-immersive') === 'off' ||
                sessionStorage.getItem(introKey)
            ) {
                return;
            }

        } catch {
            // Storage is optional.
        }

        introSeen = true;

        try {
            sessionStorage.setItem(introKey, '1');
        } catch {
            // Storage is optional.
        }

        setShow(true);

    }, [enabled, url]);


    /* =============================================
       KEYBOARD ACCESSIBILITY AND SCROLL LOCK
    ============================================= */

    useEffect(() => {

        if (!show) return;

        const previous = document.activeElement as HTMLElement | null;

        const previousOverflow = document.body.style.overflow;

        document.body.style.overflow = 'hidden';

        enterButton.current?.focus();

        const handleKeyDown = (event: KeyboardEvent) => {

            if (event.key === 'Escape') {
                setShow(false);
                setEntering(false);
            }

            if (event.key === 'Tab') {

                event.preventDefault();

                enterButton.current?.focus();
            }
        };

        document.addEventListener('keydown', handleKeyDown);

        return () => {

            document.body.style.overflow = previousOverflow;

            document.removeEventListener(
                'keydown',
                handleKeyDown
            );

            if (previous?.isConnected) {
                previous.focus();
            }
        };

    }, [show]);


    // Never auto-dismiss. This runs only after Enter as a fallback for
    // browsers that do not dispatch animationend for the iris.
    useEffect(() => {
        if (!entering) return;
        const fallback = window.setTimeout(() => {
            setShow(false);
            setEntering(false);
        }, PORTAL_DURATION + 100);
        return () => window.clearTimeout(fallback);
    }, [entering]);

    const enterPortfolio = () => {
        if (entering) return;
        if (!canUsePortalMotion()) {
            setShow(false);
            return;
        }
        setEntering(true);
    };

    /* =============================================
       DISPLAY CONDITIONS
    ============================================= */

    if (
        !show ||
        !enabled ||
        url.split('?')[0] !== '/'
    ) {
        return null;
    }


    /* =============================================
       WELCOME SCREEN INTERFACE
    ============================================= */

    return (

        <div
            className="universe-intro"
            data-final-portal={entering ? 'entering' : 'waiting'}
            onAnimationEnd={(event) => {
                if (event.target === event.currentTarget && event.animationName === 'final-welcome-iris') {
                    setShow(false);
                    setEntering(false);
                }
            }}
            role="dialog"
            aria-modal="true"
            aria-label="Welcome to Burhan Ahmad's portfolio"
        >

            {/* Animated Background */}

            <div
                className="universe-intro-grid"
                aria-hidden="true"
            />

            <div
                className="universe-intro-orbit"
                aria-hidden="true"
            />

            <div
                className="universe-intro-orbit second"
                aria-hidden="true"
            />

            <div
                className="universe-intro-orbit third"
                aria-hidden="true"
            />


            {/* Personal Brand */}

            <div className="universe-monogram">
                BA
            </div>


            {/* Welcome Badge */}

            <span className="universe-welcome-badge">

                <span className="universe-welcome-dot" />

                WELCOME TO MY DIGITAL UNIVERSE

            </span>


            {/* Developer Name */}

            <h2>
                Burhan Ahmad
            </h2>


            {/* Professional Tagline */}

            <p className="universe-intro-tagline">
                Engineering the Digital Future
            </p>


            {/* Professional Identity */}

            <p className="universe-intro-description">

                Software Engineering · Full-Stack Development · AI

            </p>


            {/* Enter Portfolio Button */}

            <button
                ref={enterButton}
                type="button"
                className="universe-enter-button"
                aria-disabled={entering}
                onClick={enterPortfolio}
            >

                Enter Portfolio

                <ArrowUpRight size={20} />

            </button>


            {/* Bottom Branding */}

            <div className="universe-intro-footer">

                CODE

                <span />

                CREATE

                <span />

                INNOVATE

            </div>

        </div>
    );
}
const stations=[{label:'About',caption:'Engineering identity',url:'/about',Icon:UserRound},{label:'Projects',caption:'Digital exhibition',url:'/projects',Icon:FolderOpen},{label:'Skills',caption:'Technology universe',url:'/skills',Icon:Orbit},{label:'Education',caption:'Academic journey',url:'/education',Icon:GraduationCap},{label:'Experience',caption:'Career trajectory',url:'/experience',Icon:Code2},{label:'Contact',caption:'Communication station',url:'/contact',Icon:Radio}];

// Native WebGL: a depth-tested, lit mesh, not a flat image. No third-party dependency.
function UniverseCore(){
 const cameraDolly=useRef({depth:0, manual:false, replay:-1, replayFrom:0});
 const canvas=useRef<HTMLCanvasElement>(null);const drag=useRef({x:0,y:0,yaw:0,pitch:0,active:false});const [paused,setPaused]=useState(false);const [available,setAvailable]=useState(true);const [rendered,setRendered]=useState(false);
 const requestFrame=useRef<(()=>void)|undefined>(undefined);
 const pausedRef=useRef(false);
 useEffect(()=>{pausedRef.current=paused;requestFrame.current?.();},[paused]);
 useEffect(()=>{
 const el=canvas.current;
 if(!el)return;
 let shutdown:(()=>void)|undefined;
 const unobserve=nearScene(el,()=>{
 let context:WebGLRenderingContext|null=null;
 try{context=el.getContext('webgl',{alpha:true,antialias:true});}catch{/* fallback */}
 if(!context){setAvailable(false);return;}
 const gl=context;
 const compile=(kind:number,source:string)=>{const s=gl.createShader(kind);if(!s)throw new Error('Shader allocation failed');gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){gl.deleteShader(s);throw new Error('Shader compile failed');}return s;};
 let vs:WebGLShader|null=null,fs:WebGLShader|null=null,program:WebGLProgram|null=null,buffer:WebGLBuffer|null=null;
 let budget:ReturnType<typeof sceneBudget>|undefined;
 let resize:ResizeObserver|undefined;
 let removeResizeFallback:(()=>void)|undefined;
 const cleanup=()=>{
  budget?.dispose();resize?.disconnect();removeResizeFallback?.();requestFrame.current=undefined;
  if(buffer)gl.deleteBuffer(buffer);
  if(program)gl.deleteProgram(program);
  if(vs)gl.deleteShader(vs);
  if(fs)gl.deleteShader(fs);
  buffer=null;program=null;vs=null;fs=null;
 };
 const onLost=(event:Event)=>{event.preventDefault();cleanup();setRendered(false);setAvailable(false);};
 el.addEventListener('webglcontextlost',onLost);
 shutdown=()=>{el.removeEventListener('webglcontextlost',onLost);cleanup();};

 try{vs=compile(gl.VERTEX_SHADER,`attribute vec3 a;attribute vec3 n;uniform float yaw,pitch,aspect,cameraDepth;varying vec3 normal;varying vec3 pos;void main(){float c=cos(yaw),s=sin(yaw),d=cos(pitch),e=sin(pitch);mat3 ry=mat3(c,0.,-s,0.,1.,0.,s,0.,c);mat3 rx=mat3(1.,0.,0.,0.,d,e,0.,-e,d);pos=rx*ry*a;normal=rx*ry*n;float z=4.5-cameraDepth-pos.z;gl_Position=vec4(pos.x*2.5/aspect,pos.y*2.5,z-2.0,z);}`);fs=compile(gl.FRAGMENT_SHADER,`precision mediump float;varying vec3 normal;varying vec3 pos;void main(){vec3 n=normalize(normal);float l=max(0.,dot(n,normalize(vec3(-.7,.9,1.))));float rim=pow(1.-abs(n.z),2.);vec3 c=mix(vec3(.19,.12,.45),vec3(.12,.83,.94),l)+rim*vec3(.35,.16,.55);gl_FragColor=vec4(c,1.);}`);program=gl.createProgram();if(!program)throw new Error('Program allocation failed');gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error('Link failed');gl.useProgram(program);
 const points:number[]=[];const face=(a:number[],b:number[],c:number[],d:number[],n:number[])=>{for(const p of [a,b,c,a,c,d])points.push(...p,...n);};
 const cube=(x:number,y:number,z:number,w:number,h:number,d:number)=>{const a=x-w/2,b=x+w/2,c=y-h/2,e=y+h/2,f=z-d/2,g=z+d/2;face([a,c,g],[b,c,g],[b,e,g],[a,e,g],[0,0,1]);face([b,c,f],[a,c,f],[a,e,f],[b,e,f],[0,0,-1]);face([a,c,f],[a,c,g],[a,e,g],[a,e,f],[-1,0,0]);face([b,c,g],[b,c,f],[b,e,f],[b,e,g],[1,0,0]);face([a,e,g],[b,e,g],[b,e,f],[a,e,f],[0,1,0]);face([a,c,f],[b,c,f],[b,c,g],[a,c,g],[0,-1,0]);};
 cube(0,0,0,1.25,1.25,1.25);cube(0,-.88,0,2.2,.18,2.2);cube(0,-1.04,0,2.55,.12,2.55);for(let i=0;i<4;i++){const a=i*Math.PI/2;cube(Math.cos(a)*1.23,-.2,Math.sin(a)*1.23,.24,.85,.24);}
 buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(points),gl.STATIC_DRAW);for(const [name,offset] of [['a',0],['n',12]] as const){const loc=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,3,gl.FLOAT,false,24,offset);}const yaw=gl.getUniformLocation(program,'yaw'),pitch=gl.getUniformLocation(program,'pitch'),aspect=gl.getUniformLocation(program,'aspect'),cameraDepth=gl.getUniformLocation(program,'cameraDepth');gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);
 const resizeCore=()=>{
  const bounds=el.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,1.5);
  const width=Math.max(1,Math.round(bounds.width*d)),height=Math.max(1,Math.round(bounds.height*d));
  if(el.width!==width||el.height!==height){el.width=width;el.height=height;}
  gl.viewport(0,0,width,height);
  budget?.request();
 };
 resize=typeof ResizeObserver!=='undefined'?new ResizeObserver(resizeCore):undefined;
 resize?.observe(el);
 if(!resize){window.addEventListener('resize',resizeCore);removeResizeFallback=()=>window.removeEventListener('resize',resizeCore);}
 let t=0,first=true;
 const animate=()=>!pausedRef.current&&!isReducedScene()&&!drag.current.active;
 budget=sceneBudget(el,(delta)=>{
 try{
 if(animate())t+=delta;
 gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 gl.uniform1f(yaw,t*.4+drag.current.yaw+.5);
 const camera=cameraDolly.current;
 const canDolly=canUseSceneMotion();
 let scrollTilt=0;
 if(!canDolly){camera.depth=0;camera.replay=-1;}
 else if(!pausedRef.current&&!drag.current.active&&!camera.manual){
  const bounds=el.getBoundingClientRect();
  if(camera.replay>=0){
   camera.replay+=delta;
   if(camera.replay<1.5){
    const progress=camera.replay/1.5;
    camera.depth=camera.replayFrom*(1-progress)+Math.sin(Math.PI*progress)*.62;
   }else{camera.replay=-1;camera.depth=0;camera.manual=true;}
  }else{
   camera.depth=easeHomeCamera(camera.depth,homeCameraTarget(bounds.top,bounds.height,window.innerHeight),delta);
   scrollTilt=Math.max(-.16,Math.min(.16,(bounds.top-window.innerHeight/2)/window.innerHeight*.3));
  }
 }
 gl.uniform1f(pitch,drag.current.pitch+.45+scrollTilt);gl.uniform1f(cameraDepth,camera.depth);gl.uniform1f(aspect,el.width/el.height);gl.drawArrays(gl.TRIANGLES,0,points.length/6);
 if(first){first=false;setRendered(true);}
 }catch{cleanup();setRendered(false);setAvailable(false);}
 },animate);
 requestFrame.current=budget.request;
 resizeCore();
 }catch{cleanup();setRendered(false);setAvailable(false);}
 });
 return()=>{unobserve();shutdown?.();};
 },[]);
 return <div className="universe-core"><div className="universe-core-rings"/>{!rendered&&<ScenePoster label="Digital Core preview"/>}<canvas hidden={!available} data-rendered={rendered} ref={canvas} aria-label="Interactive WebGL core. Use arrow keys or drag to rotate." tabIndex={available&&rendered?0:-1} onKeyDown={e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();cameraDolly.current.manual=true;cameraDolly.current.replay=-1;if(e.key==='ArrowLeft')drag.current.yaw-=.2;if(e.key==='ArrowRight')drag.current.yaw+=.2;if(e.key==='ArrowUp')drag.current.pitch=Math.max(-1,drag.current.pitch-.15);if(e.key==='ArrowDown')drag.current.pitch=Math.min(1,drag.current.pitch+.15);requestFrame.current?.();}}} onPointerDown={e=>{cameraDolly.current.manual=true;cameraDolly.current.replay=-1;drag.current={...drag.current,x:e.clientX,y:e.clientY,active:true};e.currentTarget.setPointerCapture(e.pointerId);}} onPointerMove={e=>{if(!drag.current.active)return;drag.current.yaw+=(e.clientX-drag.current.x)*.01;drag.current.pitch=Math.max(-1,Math.min(1,drag.current.pitch+(e.clientY-drag.current.y)*.008));drag.current.x=e.clientX;drag.current.y=e.clientY;requestFrame.current?.();}} onPointerUp={()=>{drag.current.active=false;requestFrame.current?.();}} onPointerCancel={()=>{drag.current.active=false;requestFrame.current?.();}} onLostPointerCapture={()=>{drag.current.active=false;requestFrame.current?.();}}/><div className="universe-core-controls"><button type="button" aria-label={paused?'Resume core rotation':'Pause core rotation'} onClick={()=>setPaused(v=>!v)} disabled={!available||!rendered}>{paused?<Play size={16}/>:<Pause size={16}/>}</button><button type="button" aria-label="Reset core angle" onClick={()=>{drag.current.yaw=0;drag.current.pitch=0;cameraDolly.current={depth:0,manual:false,replay:-1,replayFrom:0};requestFrame.current?.();}} disabled={!available||!rendered}><RotateCcw size={16}/></button><button type="button" className="final-camera-replay" aria-label="Replay camera move" onClick={()=>{if(!canUseSceneMotion())return;cameraDolly.current.manual=false;cameraDolly.current.replay=0;cameraDolly.current.replayFrom=cameraDolly.current.depth;requestFrame.current?.();}} disabled={!available||!rendered||paused}>Replay camera</button></div></div>;
}

export function UniverseHub(){const enabled=useImmersiveMode();const [open,setOpen]=useState(false);if(!enabled)return null;return <section className="portfolio-container universe-section" aria-labelledby="universe-heading"><div className="universe-panel"><div className="universe-section-head"><span className="universe-eyebrow">INTERACTIVE EXPERIENCE / 01</span><h2 id="universe-heading">Explore my digital universe.</h2><p>Choose a station to discover the work, knowledge and people behind the code.</p><button className="universe-action" type="button" aria-expanded={open} onClick={()=>setOpen(v=>!v)}><Orbit size={18}/>{open?'Close universe':'Launch universe'}</button></div>{open&&<div className="universe-map"><div className="universe-stations">{stations.slice(0,3).map(({label,caption,url,Icon})=><Link href={url} key={url}><Icon size={25}/><strong>{label}</strong><small>{caption}</small><ArrowUpRight size={15}/></Link>)}</div><div className="universe-center"><UniverseCore/><strong>BA / DIGITAL CORE</strong><small>Drag to rotate · arrow keys</small><button className="universe-action" type="button" onClick={()=>window.dispatchEvent(new Event('portfolio:open-assistant'))}><Bot size={18}/> Meet Burhan AI</button></div><div className="universe-stations">{stations.slice(3).map(({label,caption,url,Icon})=><Link href={url} key={url}><Icon size={25}/><strong>{label}</strong><small>{caption}</small><ArrowUpRight size={15}/></Link>)}</div></div>}</div></section>;}

export function TechnologyHolograms(){const enabled=useImmersiveMode();const {technologies}=usePortfolioTechnologies();const {projects}=usePortfolioProjects();const featured=technologies.filter(t=>t.featured);const items=(featured.length?featured:technologies).slice(0,8);const [active,setActive]=useState<number|null>(null);const selected=items.find(t=>t.id===active)??items[0];if(!enabled||!selected)return null;const related=projects.filter(p=>!p.isPlaceholder&&p.technologies.some(t=>t.name.toLowerCase()===selected.name.toLowerCase()));return <section className="portfolio-container universe-section" aria-labelledby="hologram-heading"><div className="universe-panel universe-holograms"><div><span className="universe-eyebrow">TECHNOLOGY SIGNALS / 02</span><h2 id="hologram-heading">Explore the stack.</h2><p>Select a technology to discover where it connects to my work.</p><div className="universe-tech-orbit">{items.map((t,i)=><button key={t.id} type="button" style={{'--signal-delay':`${i*-.45}s`} as CSSProperties} aria-pressed={selected.id===t.id} onClick={()=>setActive(t.id)}><Code2 size={22}/>{t.name}</button>)}</div></div><div className="universe-tech-detail" aria-live="polite"><span className="universe-eyebrow">SELECTED TECHNOLOGY</span><h3>{selected.name}</h3><p>{selected.description}</p><small>{selected.status}</small><h4>Related published projects</h4>{related.length?related.slice(0,5).map(p=><Link key={p.slug} href={`/projects/${p.slug}`}>{p.title}<ArrowUpRight size={15}/></Link>):<p>No matching published project in the current portfolio data.</p>}<Link href="/skills">View all skills <ArrowUpRight size={15}/></Link></div></div></section>;}

export function EngineeringRoadmap(){const enabled=useImmersiveMode();const {education}=usePortfolioEducation();const {projects}=usePortfolioProjects();const {technologies}=usePortfolioTechnologies();if(!enabled)return null;return <section className="portfolio-container universe-section" aria-labelledby="roadmap-heading"><div className="universe-panel"><span className="universe-eyebrow">ENGINEERING JOURNEY / 03</span><h2 id="roadmap-heading">From learning to building.</h2><p>A connected view of my education, practical skills and published work.</p><div className="universe-roadmap">{[{Icon:GraduationCap,title:'Learn',text:`${education.length} education records`,href:'/education'},{Icon:Code2,title:'Practice',text:`${technologies.length} listed technologies`,href:'/skills'},{Icon:Monitor,title:'Build',text:`${projects.filter(p=>!p.isPlaceholder).length} published project records`,href:'/projects'},{Icon:Orbit,title:'Evolve',text:'Explore ongoing learning and experience',href:'/experience'}].map(({Icon,title,text,href},i)=><Link href={href} key={title}><span className="universe-road-node"><Icon size={25}/></span><small>0{i+1}</small><strong>{title}</strong><p>{text}</p><ArrowUpRight size={16}/></Link>)}</div></div></section>;}
