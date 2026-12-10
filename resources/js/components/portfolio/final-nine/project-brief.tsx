import { ArrowDownRight, ArrowLeft, ArrowRight, Layers3 } from 'lucide-react';
import { useState } from 'react';
import type { PortfolioProject, ProjectCaseStudy } from '@/types/portfolio';
import './project-brief.css';

export function ProjectQuickBrief({project,caseStudy}: {project:PortfolioProject; caseStudy?:ProjectCaseStudy}) {
    const facts = [
        {label:'Role', value:caseStudy?.role},
        {label:'Problem', value:caseStudy?.problemStatement},
        {label:'Solution', value:caseStudy?.proposedSolution},
    ].filter(({value})=>value?.trim());
    if (!facts.length) return null;
    return <section id="project-quick-brief" className="final9-project-brief" aria-labelledby="project-quick-brief-heading">
        <header>
            <p className="final9-project-eyebrow">CASE STUDY AT A GLANCE</p>
            <h2 id="project-quick-brief-heading">Recruiter Quick Brief</h2>
            <p>{project.title}{caseStudy?.projectType?.trim() && <> · {caseStudy.projectType}</>}</p>
        </header>
        <dl className="final9-project-facts">
            {facts.map(({label,value})=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
        </dl>
    </section>;
}

type Chapter = {id:string; label:string; detail:string};

function chapterCards(caseStudy?:ProjectCaseStudy):Chapter[] {
    const chapters:Chapter[]=[{id:'project-overview',label:'Overview',detail:'Read the project context and its goals.'}];
    if(caseStudy?.features.length) chapters.push({id:'project-features',label:'Major Features',detail:'See the capabilities documented for this project.'});
    if(caseStudy?.architecture.some(({title,description})=>title.trim()&&description.trim())) chapters.push({id:'project-architecture',label:'Architecture Explorer',detail:'Follow the published components and their responsibilities.'});
    if(caseStudy?.databaseEntities.length) chapters.push({id:'project-database',label:'Database Design',detail:'Inspect the published data entities.'});
    if(caseStudy?.challenges.length) chapters.push({id:'project-challenges',label:'Challenges & Solutions',detail:'See how the project addressed specific problems.'});
    if(caseStudy?.screenshots.length) chapters.push({id:'project-gallery',label:'Project Gallery',detail:'See published screenshots of the project.'});
    if(caseStudy?.learningOutcomes.length) chapters.push({id:'project-learning',label:'Learning Outcomes',detail:'Read the takeaways from building the project.'});
    return chapters;
}

export function ProjectChapterDeck({caseStudy}: {caseStudy?:ProjectCaseStudy}) {
    const cards=chapterCards(caseStudy);
    const [index,setIndex]=useState(0);
    if(cards.length<2) return null;
    const selected=Math.min(index,cards.length-1);
    const chapter=cards[selected];
    function turn(delta:number) {
        setIndex((current)=>(Math.min(current,cards.length-1)+delta+cards.length)%cards.length);
    }
    return <details id="project-chapter-deck" className="final9-project-deck">
        <summary><Layers3 size={17} aria-hidden="true"/> Case-study Chapter Deck</summary>
        <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">Chapter {selected+1} of {cards.length}: {chapter.label}</p>
        <div className="final9-deck-stage">
            <article key={chapter.id} className="final9-deck-front">
                <p className="final9-project-eyebrow">CHAPTER {selected+1} OF {cards.length}</p>
                <h3>{chapter.label}</h3>
                <p>{chapter.detail}</p>
                <a href={`#${chapter.id}`} className="final9-deck-jump">Jump to {chapter.label} <ArrowDownRight size={16} aria-hidden="true"/></a>
            </article>
        </div>
        <div className="final9-deck-controls">
            <button type="button" onClick={()=>turn(-1)}><ArrowLeft size={16} aria-hidden="true"/> Previous chapter</button>
            <button type="button" onClick={()=>turn(1)}>Next chapter <ArrowRight size={16} aria-hidden="true"/></button>
        </div>
    </details>;
}
