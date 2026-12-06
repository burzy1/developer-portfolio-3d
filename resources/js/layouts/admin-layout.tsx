import { Link, usePage } from '@inertiajs/react';
import { useState, type ReactNode } from 'react';
import { LayoutDashboard, Menu, X, Sun, Moon, ExternalLink, LogOut, ShieldCheck, ChevronRight, PanelLeft, Settings } from 'lucide-react';
import { useAppearance } from '@/hooks/use-appearance';
import { modules } from '@/components/admin/schema';
import '../../css/admin.css';
export default function AdminLayout({children}:{children:ReactNode}){
 const {url}=usePage();const [open,setOpen]=useState(false);const [collapsed,setCollapsed]=useState(false);const {resolvedAppearance,updateAppearance}=useAppearance();
 const groups=['Portfolio','Academics','Content','System'];
 const active=url.split('?')[0];
 return <div className={`adm-shell ${collapsed?'adm-collapsed':''}`}>
 {open&&<button className="adm-overlay" aria-label="Close navigation" onClick={()=>setOpen(false)}/>}
 <aside className={`adm-sidebar ${open?'adm-open':''}`}><div className="adm-brand"><span className="adm-brandmark"><ShieldCheck size={22}/></span><div><strong>Portfolio Studio</strong><small>ADMIN WORKSPACE</small></div><button className="adm-icon adm-mobile" onClick={()=>setOpen(false)} aria-label="Close navigation"><X size={20}/></button></div>
 <nav aria-label="Administration"><Link href="/dashboard" className={`adm-nav ${active==='/dashboard'?'active':''}`} onClick={()=>setOpen(false)}><LayoutDashboard size={18}/> Overview</Link>{groups.map(group=><div key={group} className="adm-navgroup"><small>{group}</small>{Object.entries(modules).filter(([,m])=>m.group===group).map(([key,m])=><Link key={key} href={`/dashboard/${key}`} onClick={()=>setOpen(false)} className={`adm-nav ${active===`/dashboard/${key}`?'active':''}`}><span className="adm-navdot"/>{m.title}</Link>)}</div>)}</nav>
 <div className="adm-sidefoot"><Link href="/dashboard/integrations" className="adm-nav"><Settings size={17}/> Integrations &amp; analytics</Link><Link href="/settings/profile" className="adm-nav"><Settings size={17}/> Account & security</Link><a href="/" className="adm-nav"><ExternalLink size={17}/> Public website</a><Link href="/logout" method="post" as="button" className="adm-nav"><LogOut size={17}/> Sign out</Link></div></aside>
 <div className="adm-main"><header className="adm-top"><div className="adm-row"><button className="adm-icon adm-mobile" onClick={()=>setOpen(true)} aria-label="Open navigation"><Menu size={21}/></button><button className="adm-icon adm-desktop" onClick={()=>setCollapsed(v=>!v)} aria-label="Toggle sidebar"><PanelLeft size={20}/></button><span className="adm-muted">Workspace</span><ChevronRight size={15}/><strong>{active==='/dashboard/integrations'?'Integrations & analytics':modules[active.split('/')[2]]?.title??'Overview'}</strong></div><div className="adm-row"><a href="/" className="adm-btn adm-quiet"><ExternalLink size={16}/> <span>View site</span></a><button className="adm-icon" aria-label="Toggle theme" onClick={()=>updateAppearance(resolvedAppearance==='dark'?'light':'dark')}>{resolvedAppearance==='dark'?<Sun size={20}/>:<Moon size={20}/>}</button></div></header><main className="adm-body">{children}</main></div></div>;
}
