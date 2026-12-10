import { Link } from '@inertiajs/react';
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import type { PortfolioProject, ProjectScreenshot } from '@/types/portfolio';
import './project-motion.css';

export function FeaturedRibbon({ count }: {count:number}) {
    const line=useRef<SVGSVGElement>(null);
    const [drawn,setDrawn]=useState(false);
    useEffect(()=>{
        if(drawn||!line.current) return;
        if(!('IntersectionObserver' in window)){setDrawn(true);return;}
        const observer=new IntersectionObserver(([entry])=>{
            if(entry.isIntersecting){setDrawn(true);observer.disconnect();}
        },{threshold:.22});
        observer.observe(line.current);
        return ()=>observer.disconnect();
    },[drawn,count]);
    if(count<2) return null;
    return <svg ref={line} className="final-project-ribbon" data-drawn={drawn} viewBox="0 0 600 44"
        preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <path pathLength="1" d={count===2 ? 'M155 33 C230 33 230 9 299 9 S375 33 445 33' : 'M102 33 C180 33 218 9 300 9 S420 33 498 33'} />
        {count===2 ? <><circle cx="155" cy="33" r="3"/><circle cx="445" cy="33" r="3"/></>
            : <><circle cx="102" cy="33" r="3"/><circle cx="300" cy="9" r="3"/><circle cx="498" cy="33" r="3"/></>}
    </svg>;
}

export function ProjectScreenshotShelf({projects}:{projects:PortfolioProject[]}) {
    const items=projects.filter((project)=>project.image&&!project.isPlaceholder).slice(0,8);
    const [picked,setPicked]=useState<string>();
    const start=useRef<{pointer:number;x:number}|null>(null);
    if(items.length<2) return null;
    const selected=Math.max(0,items.findIndex(({slug})=>slug===picked));
    const current=items[selected];
    const turn=(direction:number)=>setPicked(items[(selected+direction+items.length)%items.length].slug);
    const steer=(e:KeyboardEvent)=>{
        if(e.altKey||e.ctrlKey||e.metaKey) return;
        if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();turn(e.key==='ArrowLeft'?-1:1);}
        if(e.key==='Home'||e.key==='End'){e.preventDefault();setPicked(items[e.key==='Home'?0:items.length-1].slug);}
    };
    const begin=(e:PointerEvent<HTMLDivElement>)=>{
        if(!e.isPrimary||e.button!==0) return;
        start.current={pointer:e.pointerId,x:e.clientX};
        e.currentTarget.setPointerCapture(e.pointerId);
    };
    const end=(e:PointerEvent<HTMLDivElement>)=>{
        const pending=start.current;start.current=null;
        if(pending?.pointer!==e.pointerId) return;
        const distance=e.clientX-pending.x;
        if(Math.abs(distance)>=42) turn(distance<0?1:-1);
    };
    return <section id="project-screenshot-shelf" className="final-project-module" aria-labelledby="final-shelf-heading">
        <h3 id="final-shelf-heading">Project Screenshot Shelf</h3>
        <p>Drag the screenshots left or right, use the arrow keys, or choose Previous / Next.</p>
        <div className="final-project-shelf" tabIndex={0} role="group" aria-label="Project screenshot carousel"
            onKeyDown={steer} onPointerDown={begin} onPointerUp={end}
            onPointerCancel={()=>{start.current=null;}} onLostPointerCapture={()=>{start.current=null;}}>
            {items.map((item,i)=>{
                const forward=(i-selected+items.length)%items.length;
                const offset=forward>items.length/2 ? forward-items.length:forward;
                return <img src={item.image ?? undefined} key={item.id}
                    alt={offset===0 ? `${item.title} project cover` : ''}
                    aria-hidden={offset!==0} loading="lazy" draggable={false}
                    className="final-project-shelf__cover" data-offset={offset}
                    style={{'--shelf-x':`${offset*36}%`,'--shelf-z':`${-Math.abs(offset)*68}px`,'--shelf-yaw':`${offset*24}deg`,'--shelf-layer':8-Math.abs(offset)} as CSSProperties} />;
            })}
        </div>
        <p className="final-shelf-current" aria-live="polite">{selected+1} of {items.length}: {current.title}</p>
        <div className="final-project-controls">
            <button type="button" onClick={()=>turn(-1)}>Previous project</button>
            <button type="button" onClick={()=>turn(1)}>Next project</button>
            <Link href={`/projects/${current.slug}`}>View case study<span className="sr-only">: {current.title}</span></Link>
        </div>
    </section>;
}

function findPair(screenshots:ProjectScreenshot[]){
    const desktop=screenshots.find((item)=>item.image&&/^desktop\s*:/i.test(item.caption));
    const mobile=screenshots.find((item)=>item.image&&item.image!==desktop?.image&&/^mobile\s*:/i.test(item.caption));
    return desktop&&mobile?{desktop,mobile}:null;
}

export function ProjectDeviceSwitch({screenshots}:{screenshots:ProjectScreenshot[]}) {
    const pair=findPair(screenshots);
    const [device,setDevice]=useState<'desktop'|'mobile'>('desktop');
    if(!pair) return null;
    const item=pair[device];
    const caption=item.caption.replace(/^(desktop|mobile)\s*:\s*/i,'').trim();
    return <section id="project-device-preview" className="case-study-section final-project-module" aria-labelledby="final-device-heading">
        <h2 id="final-device-heading">Desktop and Mobile Preview</h2>
        <div className="final-project-controls" aria-label="Screenshot layout" role="group">
            <button type="button" aria-pressed={device==='desktop'} onClick={()=>setDevice('desktop')}>Desktop</button>
            <button type="button" aria-pressed={device==='mobile'} onClick={()=>setDevice('mobile')}>Mobile</button>
        </div>
        <figure className="final-device-preview" data-device={device}>
            <img src={item.image} alt={caption || `${device} version of this project`} loading="lazy" decoding="async" />
        </figure>
        <p aria-live="polite">{device==='desktop'?'Desktop':'Mobile'} screenshot{caption?`: ${caption}`:'.'}</p>
    </section>;
}
