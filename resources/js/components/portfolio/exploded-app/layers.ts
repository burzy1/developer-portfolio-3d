import type { PortfolioProject, ProjectArchitectureLayer, ProjectCaseStudy, ProjectScreenshot } from '@/types/portfolio';

type LayerKind = 'interface' | 'application' | 'storage';
export type ExplodedLayer = {
    key: LayerKind;
    label: string;
    notes: { title: string; detail: string }[];
    technologies: string[];
    screenshot?: ProjectScreenshot;
    entities?: string[];
    href?: string;
    hrefLabel?: string;
};

const quizoraSlugs = new Set(['advanced-javascript-quiz-app','quizora-ai','quizora','quizora-ai-intelligent-learning-assessment']);
const ui = /\b(?:front[ -]?end|interface|client|presentat(?:ion|ional)|react|vue|inertia|user (?:experience|interface)|views?|ui|ux|blade)\b/i;
const store = /\b(?:data\s*(?:base|store|storage|persistence|layer)|storage|schema|persistence|mysql|postgres(?:ql)?|sqlite|mongo(?:db)?|tables?|entities|eloquent|repositories)\b/i;
const app = /\b(?:back[ -]?end|application|api|controller|grading|server|engine|validation|service|logic|processing|workflow|assessment|inference|scoring|laravel)\b/i;
const visibleFeature = /\b(?:interface|dashboard|difficulty|theme|lifelines?|layout|visuals?|view|progress|report|quiz (?:screen|player)|practice)\b/i;
const behaviorFeature = /\b(?:timer|timers|timed|question|grading|scoring|attempt|assessment|validation|random|lifelines?|review|progress tracking|practice)\b/i;

export function isQuizora(project: PortfolioProject) {
    return !project.isPlaceholder && (quizoraSlugs.has(project.slug) || /^quizora\b/i.test(project.title.trim()));
}

function classified(layer: ProjectArchitectureLayer): LayerKind | null {
    const t = layer.title;
    if (store.test(t)) return 'storage';
    if (ui.test(t)) return 'interface';
    if (app.test(t)) return 'application';
    const hints = layer.technologies.join(' ');
    if (store.test(hints) && !app.test(hints) && !ui.test(hints)) return 'storage';
    if (ui.test(hints) && !app.test(hints)) return 'interface';
    if (app.test(hints) && !store.test(hints)) return 'application';
    return null;
}

export function collectLayers(project: PortfolioProject, study?: ProjectCaseStudy): ExplodedLayer[] {
    const definitions = [
        {key:'interface',label:'Interface'},
        {key:'application',label:'Application'},
        {key:'storage',label:'Storage'},
    ] as const;
    const architecture = study?.architecture ?? [];
    const features = study?.features ?? [];
    const screenshot = study?.screenshots.find(x=>x.image.trim() && x.caption.trim())
        ?? study?.screenshots.find(x=>x.image.trim());
    const entities = [...new Set((study?.databaseEntities ?? []).map(s=>s.trim()).filter(Boolean))].slice(0,8);
    return definitions.flatMap(({key,label}): ExplodedLayer[] => {
        const authored = architecture.filter(s=>classified(s)===key);
        const matching = key === 'storage' ? [] : features.filter(f=>(key==='interface'?visibleFeature:behaviorFeature).test(f.title));
        const notes = (authored.length ? authored : matching).slice(0,3)
            .map(({title,description})=>({title,detail:description})).filter(n=>n.title.trim() || n.detail.trim());
        if (key==='interface' && !notes.length && (study?.overview?.trim() || project.description.trim())) {
            notes.push({title:'Published overview',detail:study?.overview?.trim() || project.description.trim()});
        }
        if (!notes.length && !(key==='interface' && screenshot) && !(key==='storage' && entities.length)) return [];
        const technologies = [...new Set(authored.flatMap(l=>l.technologies))].slice(0,6);
        const additional = key==='interface'&&screenshot
            ? {screenshot,href:'#project-gallery',hrefLabel:'See the published gallery'}
            : key==='storage'&&entities.length
                ? {entities,href:'#project-database',hrefLabel:'See database design'}
                : authored.length
                    ? {href:'#project-architecture',hrefLabel:'See architecture walkthrough'}
                    : matching.length ? {href:'#project-features',hrefLabel:'See project features'} : {};
        return [{key,label,notes,technologies,...additional}];
    });
}
