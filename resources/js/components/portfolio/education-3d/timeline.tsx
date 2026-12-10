import { ArrowLeft, ArrowRight, BookOpen, GraduationCap, School } from 'lucide-react';
import { useId, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';

import usePortfolioEducation from '@/hooks/use-portfolio-education';
import type { PortfolioEducation } from '@/types/portfolio';

import './timeline.css';

const levelLabels: Record<PortfolioEducation['level'],string> = {
    matriculation:'School',intermediate:'College',bachelor:'University',master:'Master’s',doctorate:'Doctorate',other:'Milestone',
};
const rank: Record<PortfolioEducation['level'],number> = {
    matriculation:0,intermediate:1,bachelor:2,master:3,doctorate:4,other:5,
};
const statuses: Record<PortfolioEducation['status'],string> = {
    completed:'Completed','in-progress':'In progress',planned:'Planned',
};
function years(e:PortfolioEducation) {
    const {startYear,endYear}=e;
    if(startYear&&endYear&&startYear!==endYear)return `${startYear}–${endYear}`;
    if(startYear&&!endYear&&e.status==='in-progress')return `${startYear}–present`;
    return String(endYear??startYear??'');
}
function iconFor(level:PortfolioEducation['level']) {
    return level==='matriculation'?School:level==='intermediate'?BookOpen:GraduationCap;
}

export default function EducationDepthTimeline(){
    const {education}=usePortfolioEducation();
    const rows=[...education].map(e=>({item:e,label:levelLabels[e.level]??'Milestone',years:years(e)}))
        .sort((a,b)=>(a.item.startYear??a.item.endYear??9999)-(b.item.startYear??b.item.endYear??9999)
            ||(rank[a.item.level]??9)-(rank[b.item.level]??9)||a.item.id-b.item.id);
    const [selected,setSelected]=useState<number|null>(null);
    const controlRefs=useRef(new Map<number,HTMLButtonElement>());
    const id=useId();
    if(!rows.length)return null;

    const found=rows.findIndex(row=>row.item.id===selected);
    const active=found>=0?found:0;
    const focus=(i:number,focusButton=false)=>{
        const normalized=Math.max(0,Math.min(rows.length-1,i));
        const row=rows[normalized];
        setSelected(row.item.id);
        if(focusButton)controlRefs.current.get(row.item.id)?.focus();
    };
    function keys(event:KeyboardEvent<HTMLButtonElement>,i:number){
        const next=event.key==='ArrowRight'?i+1:event.key==='ArrowLeft'?i-1:event.key==='Home'?0:event.key==='End'?rows.length-1:null;
        if(next===null)return;
        event.preventDefault();focus(next,true);
    }
    const current=rows[active];

    return <section id="education-3d-timeline" className="portfolio-edu-atlas-wrap" aria-labelledby={id+'-heading'}>
        <div className="portfolio-edu-atlas">
            <div className="portfolio-edu-atlas-head">
                <span className="portfolio-edu-atlas-kicker"><GraduationCap size={17} aria-hidden="true"/> LEARNING MILESTONES</span>
                <h2 id={id+'-heading'}>3D Education Timeline</h2>
                <p>Choose a milestone to bring it forward and see what I studied.</p>
            </div>
            <div className="portfolio-edu-atlas-body">
                <div className="portfolio-edu-atlas-stage" aria-hidden="true">
                    <span className="portfolio-edu-atlas-stage-label">ACADEMIC JOURNEY / {String(active+1).padStart(2,'0')}</span>
                    <span className="portfolio-edu-atlas-orbit"/>
                    {rows.map((r,i)=>{
                        const delta=i-active;
                        const Icon=iconFor(r.item.level);
                        const x=Math.max(-2,Math.min(2,delta));
                        return <div key={r.item.id} className="portfolio-edu-atlas-card" data-active={i===active}
                            data-distant={Math.abs(delta)>1}
                            style={{'--offset':x,'--distance':Math.abs(x),'--order':10-Math.abs(delta)} as CSSProperties}>
                            <Icon size={25}/><b>{r.label}</b><span>{r.years}</span>
                        </div>;
                    })}
                </div>
                <div className="portfolio-edu-atlas-detail" id={id+'-detail'} aria-live="polite">
                    <p className="portfolio-edu-atlas-detail-meta">
                        <span>{current.label}</span>
                        {current.years&&<span>{current.years}</span>}
                        {statuses[current.item.status]&&<span>{statuses[current.item.status]}</span>}
                    </p>
                    <h3>{current.item.qualification}</h3>
                    <p className="portfolio-edu-atlas-institution">{current.item.institution}</p>
                    {current.item.fieldOfStudy && <p className="portfolio-edu-atlas-field">{current.item.fieldOfStudy}</p>}
                    {current.item.description && <p className="portfolio-edu-atlas-description">{current.item.description}</p>}
                </div>
            </div>
            {rows.length>1&&<div className="portfolio-edu-atlas-controls" role="group" aria-label="Choose an education milestone">
                <button type="button" className="portfolio-edu-atlas-arrow" aria-label="Previous milestone"
                    disabled={active===0} onClick={()=>focus(active-1)}><ArrowLeft size={18} aria-hidden="true"/></button>
                {rows.map((r,i)=><button key={r.item.id} type="button"
                    ref={node=>{if(node)controlRefs.current.set(r.item.id,node);else controlRefs.current.delete(r.item.id);}}
                    aria-pressed={i===active} aria-controls={id+'-detail'} onClick={()=>focus(i)}
                    onKeyDown={event=>keys(event,i)}>
                    {r.label}{r.years&&<span>{r.years}</span>}
                </button>)}
                <button type="button" className="portfolio-edu-atlas-arrow" aria-label="Next milestone"
                    disabled={active===rows.length-1} onClick={()=>focus(active+1)}><ArrowRight size={18} aria-hidden="true"/></button>
            </div>}
        </div>
    </section>;
}
