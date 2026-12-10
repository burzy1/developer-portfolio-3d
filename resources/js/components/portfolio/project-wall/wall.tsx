import { Link } from '@inertiajs/react';
import { ArrowUpRight, FolderKanban } from 'lucide-react';
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';

import { projectCategories } from '@/config/portfolio-projects';
import type { PortfolioProject } from '@/types/portfolio';

import './wall.css';

type GroupMode = 'technology' | 'category';
type Position = { left:number; top:number };
const frameworkOrder = ['laravel','react','flutter','fastapi','vue','express','node.js','django','python','c++','typescript','javascript','php'];
const categoryLabels = new Map(projectCategories.map(({value,label})=>[value,label]));

function techName(project:PortfolioProject, preferred:string){
    const names=project.technologies.map(t=>t.name.trim()).filter(Boolean);
    if(preferred!=='all'){
        const match=names.find(name=>name===preferred);
        if(match)return match;
    }
    for(const framework of frameworkOrder){
        const found=names.find(n=>n.toLowerCase()===framework);
        if(found)return found;
    }
    return names[0]||'Technology not listed';
}

function groupProjects(projects:PortfolioProject[], mode:GroupMode, preferred:string){
    const groups=new Map<string,{label:string; projects:PortfolioProject[]}>();
    for(const project of projects){
        const label=mode==='category'?categoryLabels.get(project.category)??project.category:techName(project,preferred);
        const key=label.toLowerCase();
        const group=groups.get(key);
        if(group)group.projects.push(project);
        else groups.set(key,{label,projects:[project]});
    }
    return [...groups.entries()].sort((a,b)=>b[1].projects.length-a[1].projects.length||a[1].label.localeCompare(b[1].label));
}

function allowsMotion(){
    return window.matchMedia('(min-width: 701px) and (prefers-reduced-motion: no-preference)').matches
        && document.documentElement.dataset.portfolioMotion!=='reduced';
}

export default function PortfolioProjectWall({projects, preferredTechnology}:{projects:PortfolioProject[];preferredTechnology:string}){
    const [mode,setMode]=useState<GroupMode>('technology');
    const [selection,setSelection]=useState<number|null>(null);
    const root=useRef<HTMLDivElement>(null);
    const before=useRef<Map<string,Position>|null>(null);
    const playing=useRef<Animation[]>([]);
    const id=useId();
    const selected=projects.find(p=>p.id===selection)??projects[0];
    const groups=groupProjects(projects,mode,preferredTechnology);

    function regroup(next:GroupMode){
        if(next===mode)return;
        for(const a of playing.current)a.cancel();
        playing.current=[];
        const map=new Map<string,Position>();
        if(allowsMotion())root.current?.querySelectorAll<HTMLElement>('[data-wall-card]').forEach(card=>{
            const {left,top}=card.getBoundingClientRect();
            map.set(card.dataset.wallCard??'',{left,top});
        });
        before.current=map;
        setMode(next);
    }

    useLayoutEffect(()=>{
        const old=before.current;before.current=null;
        if(!old?.size||!allowsMotion())return;
        root.current?.querySelectorAll<HTMLElement>('[data-wall-card]').forEach(card=>{
            const prior=old.get(card.dataset.wallCard??'');
            if(!prior||typeof card.animate!=='function')return;
            const now=card.getBoundingClientRect();
            const x=prior.left-now.left,y=prior.top-now.top;
            if(Math.abs(x)+Math.abs(y)<4)return;
            playing.current.push(card.animate([{transform:`translate3d(${x}px,${y}px,0)`},{transform:'translate3d(0,0,0)'}],
                {duration:490,easing:'cubic-bezier(.2,.8,.2,1)'}));
        });
        return ()=>{for(const a of playing.current)a.cancel();playing.current=[];};
    },[mode]);

    useEffect(()=>{
        const media=window.matchMedia('(min-width: 701px) and (prefers-reduced-motion: no-preference)');
        const stop=()=>{if(!allowsMotion()){for(const a of playing.current)a.cancel();playing.current=[];}};
        const observer=new MutationObserver(stop);
        observer.observe(document.documentElement,{attributes:true,attributeFilter:['data-portfolio-motion']});
        media.addEventListener('change',stop);
        return ()=>{observer.disconnect();media.removeEventListener('change',stop);};
    },[]);
    if(!selected)return null;
    return <section id="portfolio-project-wall" className="portfolio-project-wall" aria-labelledby={id+'-title'}>
        <header className="portfolio-project-wall-head">
            <div><span className="portfolio-project-wall-kicker">PROJECT ATLAS</span><h2 id={id+'-title'}>3D Project Wall</h2>
                <p>Group your current results and select a card to inspect the project.</p></div>
            <div className="portfolio-project-wall-switch" role="group" aria-label="Group projects">
                <button type="button" aria-pressed={mode==='technology'} onClick={()=>regroup('technology')}>By technology</button>
                <button type="button" aria-pressed={mode==='category'} onClick={()=>regroup('category')}>By category</button>
            </div>
        </header>
        <div className="portfolio-project-wall-detail" aria-live="polite" id={id+'-preview'}>
            <div><span className="portfolio-project-wall-kicker">SELECTED PROJECT</span><h3>{selected.title}</h3>
                {selected.technologies.length>0&&<p>{selected.technologies.slice(0,5).map(t=>t.name).join(' · ')}</p>}</div>
            <Link href={'/projects/'+encodeURIComponent(selected.slug)} aria-label={'View case study: '+selected.title}>
                View Case Study <ArrowUpRight size={15} aria-hidden="true"/>
            </Link>
        </div>
        {mode==='technology'&&<p className="portfolio-project-wall-note">Each project appears once under a technology listed on its record. All of its technologies remain visible in the project details.</p>}
        <div className="portfolio-project-wall-groups" ref={root}>
            {groups.map(([key,group],i)=><section aria-labelledby={id+'-group-'+i} key={key} className="portfolio-project-wall-group">
                <h3 id={id+'-group-'+i}>{group.label}<span>{group.projects.length}</span></h3>
                <ul>{group.projects.map(project=><li key={project.id} data-wall-card={project.id}>
                    <button type="button" className="portfolio-project-wall-card" aria-pressed={selected.id===project.id}
                        aria-controls={id+'-preview'} onClick={()=>setSelection(project.id)}>
                        <span className="portfolio-project-wall-cover">
                            {project.image?<img src={project.image} alt="" loading="lazy" decoding="async" onError={e=>{e.currentTarget.hidden=true;}}/>:null}
                            <FolderKanban size={24} aria-hidden="true"/>
                        </span>
                        <strong>{project.title}</strong>
                    </button>
                </li>)}</ul>
            </section>)}
        </div>
    </section>;
}
