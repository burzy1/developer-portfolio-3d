import { ArrowLeft, ArrowRight, ArrowUpRight, Box, Code2, Globe2, Layers3 } from 'lucide-react';
import { useId, useRef, useState, type KeyboardEvent } from 'react';

import './request-flow.css';

const primary='how-laravel-inertia-and-react-work-together';
const fallback='understanding-mvc-laravel';
const example='/projects/prestige-exotic-car-rental';

const steps = [
    {
        name:'Browser request', part:'Browser', icon:Globe2,
        headline:'A visitor opens a case study.',
        detail:'The browser asks for a URL. If the visitor follows an Inertia link after the app has loaded, Inertia handles the visit without reloading the whole page.',
        code:'GET /projects/prestige-exotic-car-rental',
        location:'Browser address bar or Projects list',
    },
    {
        name:'Laravel route', part:'Laravel', icon:Code2,
        headline:'Laravel chooses the controller.',
        detail:'The dynamic project route reads the slug. The controller asks the portfolio service for the public project, then prepares the project and case study data.',
        code:"'/projects/{slug}' → ProjectController::show",
        location:'routes/web.php → Portfolio/ProjectController.php',
    },
    {
        name:'Inertia response', part:'Inertia', icon:Layers3,
        headline:'Inertia passes the page name and data.',
        detail:'The controller returns the React page name and its props, including the project and case study. The first visit sends the HTML shell with page data; later Inertia visits receive the page data as JSON.',
        code:"Component: portfolio/project-details\nProps: slug, project, caseStudy",
        location:'Inertia::render in ProjectController',
    },
    {
        name:'React page', part:'React', icon:Box,
        headline:'React turns the data into a page.',
        detail:'The project-details component uses its props to show the project information and the case study. Its interactive sections can update in the browser without fetching the whole page again.',
        code:'resources/js/pages/portfolio/project-details.tsx',
        location:'Project detail page and its React components',
    },
] as const;

function Walkthrough(){
    const [current,setCurrent]=useState(0);
    const id=useId();
    const stepButtons=useRef<(HTMLButtonElement|null)[]>([]);
    const step=steps[current];
    const change=(index:number,focus?:boolean)=>{
        const next=Math.max(0,Math.min(steps.length-1,index));
        setCurrent(next);
        if(focus)stepButtons.current[next]?.focus();
    };
    function onStepKey(event:KeyboardEvent<HTMLButtonElement>,i:number){
        const index=event.key==='ArrowLeft'?i-1:event.key==='ArrowRight'?i+1:event.key==='Home'?0:event.key==='End'?steps.length-1:null;
        if(index===null)return;
        event.preventDefault();change(index,true);
    }

    return <section id="blog-request-flow" className="profile-request-flow" aria-labelledby={id+'-title'}>
        <div className="profile-request-flow-heading">
            <span className="profile-request-flow-kicker"><Layers3 size={16} aria-hidden="true"/> FOLLOW A REQUEST</span>
            <h2 id={id+'-title'}>From request to React page</h2>
            <p>Step through a real example from this portfolio. Nothing plays until you choose a step.</p>
        </div>
        <div role="group" aria-label="Request steps" className="profile-request-flow-steps">
            {steps.map(({name,part,icon:Icon},i)=><button
                ref={node=>{stepButtons.current[i]=node;}}
                type="button" key={part} className="profile-request-flow-step"
                aria-current={i===current?'step':undefined} aria-controls={id+'-panel'}
                data-reached={i<=current} onClick={()=>change(i)} onKeyDown={event=>onStepKey(event,i)}>
                <span className="profile-request-flow-node"><Icon size={20} aria-hidden="true"/></span>
                <span><small>0{i+1} / {part}</small><strong>{name}</strong></span>
            </button>)}
        </div>
        <div id={id+'-panel'} className="profile-request-flow-panel" aria-live="polite">
            <div key={step.part} className="profile-request-flow-frame">
                <span className="profile-request-flow-kicker">STEP {current+1} OF {steps.length}</span>
                <h3>{step.headline}</h3>
                <p>{step.detail}</p>
                <pre><code>{step.code}</code></pre>
                <p className="profile-request-flow-location">{step.location}</p>
            </div>
        </div>
        <div className="profile-request-flow-actions">
            <button type="button" disabled={current===0} onClick={()=>change(current-1)}><ArrowLeft size={15} aria-hidden="true"/> Back</button>
            <button type="button" disabled={current===steps.length-1} onClick={()=>change(current+1)}>Next <ArrowRight size={15} aria-hidden="true"/></button>
            <a href={example}>Open example case study <ArrowUpRight size={14} aria-hidden="true"/></a>
        </div>
    </section>;
}

export default function BlogRequestFlow({ slug, primaryIsPublished }: {slug:string;primaryIsPublished:boolean}) {
    if(slug!==primary && (slug!==fallback || primaryIsPublished))return null;
    return <Walkthrough/>;
}
