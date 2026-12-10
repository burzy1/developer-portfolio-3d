import { Link, usePage } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import { useEffect, useId, useRef } from 'react';

import { paint, type Mode } from './geometry';
import './scene.css';

const about = {
    label: '01 / ABOUT',
    title: 'The person behind the projects.',
    description: 'A wireframe portrait that turns into a constellation of the tools behind my work.',
    link: 'See my skills',
    href: '/skills',
} as const;
const skills = {
    label: '02 / SKILLS',
    title: 'A constellation of skills.',
    description: 'Frontend, backend, data, testing, and delivery. Explore the actual skills and projects below.',
    link: 'Back to About',
    href: '/about',
} as const;

// Preserve the current interpolated shape if a page transition remounts
// the layout. Persistent Inertia layouts also keep the same canvas node.
let previous: { blend: number } | null = null;

function Fallback({ mode }: { mode: Mode }) {
    return <svg className="portfolio-morph-fallback" viewBox="0 0 320 180" aria-hidden="true">
        {mode === 'portrait'
            ? <path d="M73 160 122 140 132 117 112 81 119 46 157 24 195 44 203 81 189 116 192 141 250 160Z M73 160 170 151 250 160 M122 140 170 151 192 141 M132 117 189 116 M112 81 203 81 M119 46 195 44 M119 46 189 116 M112 81 195 44 M132 117 203 81" />
            : <><path d="M52 64 142 35 260 60 228 130 95 139Z M52 64 260 60 M142 35 228 130" />
                {[ [52,64],[142,35],[260,60],[228,130],[95,139] ].map(([x,y])=><circle key={x} cx={x} cy={y} r="4"/>)}</>}
    </svg>;
}

export default function PortfolioRouteMorph() {
    const { url } = usePage();
    const path = url.split(/[?#]/,1)[0].replace(/\/$/,'');
    const mode: Mode | null = path === '/about' ? 'portrait' : path === '/skills' ? 'constellation' : null;
    const title = useId();
    const canvas = useRef<HTMLCanvasElement>(null);
    const frameHost = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!mode) {
            previous = null;
            return;
        }
        const node = canvas.current;
        const host = frameHost.current;
        if (!node || !host) return;
        const ctx = node.getContext('2d');
        const goal = mode === 'portrait' ? 0 : 1;
        if (!ctx) return;
        const system = window.matchMedia('(prefers-reduced-motion: reduce)');
        const compact = window.matchMedia('(max-width: 700px), (pointer: coarse)');
        const allowed = () => !system.matches && !compact.matches && !document.hidden
            && document.documentElement.dataset.portfolioMotion !== 'reduced';
        const from = previous?.blend ?? goal;
        let blend=from, rotation=0;
        let id=0;
        let width=1, height=1, ratio=1;
        const draw=()=>paint(ctx,width,height,ratio,blend,rotation);
        const note=()=>{ previous={blend}; };
        const resize=()=>{
            const r=host.getBoundingClientRect();
            width=Math.max(1,r.width);height=Math.max(1,r.height);
            ratio=Math.min(1.75,window.devicePixelRatio||1);
            node.width=Math.round(width*ratio);
            node.height=Math.round(height*ratio);
            draw();
        };
        const stop=()=>{
            if(id)window.cancelAnimationFrame(id);
            id=0;blend=goal;rotation=0;
            host.dataset.morphing='false';
            note();draw();
        };
        const onPreference=()=>{if(!allowed())stop();};
        const onVisibility=()=>{if(document.hidden)stop();};
        resize();
        host.dataset.canvasReady='true';
        if (Math.abs(from-goal)>.01 && allowed()) {
            const start=performance.now();
            host.dataset.morphing='true';
            const tick=(now:number)=>{
                if(!allowed()){stop();return;}
                const p=Math.min(1,(now-start)/850);
                const easing=p*p*(3-2*p);
                blend=from+(goal-from)*easing;
                rotation=Math.sin(Math.PI*p)*.25*(goal>from?1:-1);
                note();draw();
                if(p<1)id=window.requestAnimationFrame(tick);else stop();
            };
            id=window.requestAnimationFrame(tick);
        } else {
            stop();
        }
        const sizes=typeof ResizeObserver==='function' ? new ResizeObserver(resize) : null;
        sizes?.observe(host);
        const pref=new MutationObserver(onPreference);
        pref.observe(document.documentElement,{attributes:true,attributeFilter:['data-portfolio-motion']});
        system.addEventListener('change',onPreference);
        compact.addEventListener('change',onPreference);
        document.addEventListener('visibilitychange',onVisibility);
        return ()=>{
            if(id)window.cancelAnimationFrame(id);
            note();
            sizes?.disconnect();pref.disconnect();
            system.removeEventListener('change',onPreference);
            compact.removeEventListener('change',onPreference);
            document.removeEventListener('visibilitychange',onVisibility);
        };
    },[mode]);

    if (!mode) return null;
    const copy = mode === 'portrait' ? about : skills;

    return <section className="portfolio-morph-wrap" aria-labelledby={title} data-portfolio-route-morph={mode}>
        <div className="portfolio-morph">
            <div className="portfolio-morph-copy">
                <span className="portfolio-morph-index">{copy.label}</span>
                <h2 id={title}>{copy.title}</h2>
                <p>{copy.description}</p>
                <Link href={copy.href} className="portfolio-morph-link">{copy.link}<ArrowRight size={16} aria-hidden="true"/></Link>
            </div>
            <div ref={frameHost} className="portfolio-morph-art" aria-hidden="true">
                <span className="portfolio-morph-coord">{mode==='portrait'?'PORTRAIT / WIREFRAME':'CONSTELLATION / SKILL MAP'}</span>
                <Fallback mode={mode}/>
                <canvas ref={canvas}/>
                <span className="portfolio-morph-coord portfolio-morph-coord-bottom">BURHAN / PORTFOLIO ATLAS</span>
            </div>
        </div>
    </section>;
}
