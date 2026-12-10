import { ArrowUpRight, Boxes, Braces, Database, Layers3, Monitor, ScanLine } from 'lucide-react';
import { useId, useState, type CSSProperties } from 'react';

import type { PortfolioProject, ProjectCaseStudy } from '@/types/portfolio';

import { collectLayers, isQuizora, type ExplodedLayer } from './layers';
import './exploded.css';

const icons = { interface: Monitor, application: Braces, storage: Database } as const;

function Evidence({ layer, id }: { layer: ExplodedLayer; id: string }) {
    const Icon=icons[layer.key];
    return <div className="portfolio-exploded-evidence" id={id} aria-live="polite">
        <div className="portfolio-exploded-evidence-heading">
            <Icon size={19} aria-hidden="true"/><h3>{layer.label}</h3>
        </div>
        {layer.screenshot && <figure>
            <img src={layer.screenshot.image} alt={layer.screenshot.caption || 'Published project screenshot'} loading="lazy" decoding="async"/>
            {layer.screenshot.caption && <figcaption>{layer.screenshot.caption}</figcaption>}
        </figure>}
        {layer.notes.length > 0 && <dl>{layer.notes.map((note,i)=><div key={note.title+i}>
            <dt>{note.title}</dt>{note.detail && <dd>{note.detail}</dd>}
        </div>)}</dl>}
        {!!layer.entities?.length && <ul className="portfolio-exploded-tags" aria-label="Published database entities">
            {layer.entities.map(name=><li key={name}>{name}</li>)}
        </ul>}
        {layer.technologies.length>0 && <ul className="portfolio-exploded-tags" aria-label="Documented technologies">
            {layer.technologies.map(technology=><li key={technology}>{technology}</li>)}
        </ul>}
        {layer.href && <a className="portfolio-exploded-link" href={layer.href}>{layer.hrefLabel}<ArrowUpRight size={14} aria-hidden="true"/></a>}
    </div>;
}

function Deck({ layers }: { layers: ExplodedLayer[] }) {
    const id=useId();
    const [expanded,setExpanded]=useState(false);
    const [selected,setSelected]=useState(layers[0].key);
    const active=layers.find(layer=>layer.key===selected)??layers[0];
    const hasStorage=layers.some(layer=>layer.key==='storage');
    return <section id="project-exploded-app" className="portfolio-exploded" aria-labelledby={id+'-heading'} data-expanded={expanded}>
        <div className="portfolio-exploded-head">
            <div>
                <span className="portfolio-exploded-kicker"><Layers3 size={15} aria-hidden="true"/> PROJECT ANATOMY</span>
                <h2 id={id+'-heading'}>Exploded App View</h2>
                <p>Take the project apart and inspect the details documented in this case study.</p>
            </div>
            {layers.length>1 && <button type="button" className="portfolio-exploded-toggle" aria-pressed={expanded}
                aria-controls={id+'-deck'} onClick={()=>setExpanded(v=>!v)}>
                {expanded?<Boxes size={17} aria-hidden="true"/>:<ScanLine size={17} aria-hidden="true"/>}
                {expanded?'Reassemble':'Explode app'}
            </button>}
        </div>
        <div className="portfolio-exploded-grid">
            <div className="portfolio-exploded-scene" id={id+'-deck'} role="group" aria-label="Application layers"
                data-layer-count={layers.length} style={{'--layer-count':layers.length} as CSSProperties}>
                {layers.map((layer,i)=>{
                    const Icon=icons[layer.key];
                    return <button key={layer.key} type="button" className="portfolio-exploded-slab"
                        data-kind={layer.key} aria-pressed={active.key===layer.key} aria-controls={id+'-evidence'}
                        style={{'--layer-index':i,'--layer-offset':i-(layers.length-1)/2,
                            '--layer-back':-i,'--layer-z':layers.length-i} as CSSProperties}
                        onClick={()=>{setSelected(layer.key);if(layers.length>1)setExpanded(true);}}>
                        <span className="portfolio-exploded-slab-mark"><Icon size={19} aria-hidden="true"/></span>
                        <span className="portfolio-exploded-slab-label">{layer.label}<small>Inspect layer</small></span>
                        <span className="portfolio-exploded-slab-index">{String(i+1).padStart(2,'0')}</span>
                    </button>;
                })}
            </div>
            <Evidence layer={active} id={id+'-evidence'}/>
        </div>
        {!hasStorage && <p className="portfolio-exploded-note">A storage layer will appear only when architecture or database details are published for this project.</p>}
    </section>;
}

export default function ExplodedApp({ project, caseStudy }: { project: PortfolioProject; caseStudy?: ProjectCaseStudy }) {
    if (!isQuizora(project)) return null;
    const layers=collectLayers(project,caseStudy);
    return layers.length ? <Deck key={project.slug} layers={layers}/> : null;
}
