import { useImmersiveMode } from '@/components/portfolio/immersive-mode';
import { ArrowRight, Sparkles } from 'lucide-react';
export default function ImmersiveAiLab(){
 const enabled=useImmersiveMode();if(!enabled)return null;
 return <section className="portfolio-container immersive-section"><div className="immersive-panel immersive-ai-lab"><div className="immersive-copy"><span className="immersive-kicker">INTELLIGENCE LAB / 01</span><h2>Meet Burhan AI.</h2><p>Explore published projects, technologies, education and services through the existing portfolio assistant. Gemini remains optional and requires your consent.</p><button className="immersive-lab-button" type="button" onClick={()=>window.dispatchEvent(new Event('portfolio:open-assistant'))}><Sparkles size={17}/> Open assistant <ArrowRight size={16}/></button></div><div className="immersive-robot-stage" aria-hidden="true"><div className="immersive-robot-orbit"/><div className="immersive-robot-orbit orbit-2"/><img src="/immersive/robot-mascot.webp" alt="" width="440" height="520"/><span className="immersive-robot-floor"/></div></div></section>;
}
