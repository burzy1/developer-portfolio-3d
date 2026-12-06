import { useState, useRef, useEffect, type FormEvent } from 'react';
import { Bot, X, Send, RotateCcw, ArrowUpRight, MessageCircle, Sparkles } from 'lucide-react';

type Source = {title:string;url:string;type:string;technologies?:string|null};
type Answer = {answer:string;mode:'local'|'gemini'|'conversation';sources:Source[];fallback_reason?:string|null;context?:string|null};
type Turn = {question:string;answer?:Answer;error?:string};
// Retained during Inertia navigation, never persisted to the server or browser disk.
let sessionTurns:Turn[]=[];
let sessionContext:string|null=null;
const consentKey='portfolio-ai-consent-v2';
const prompts=['Which projects use Python?','Which projects use React?','Tell me about education','Show all projects'];
function readConsent(){try{return typeof window!=='undefined'&&sessionStorage.getItem(consentKey)==='yes';}catch{return false;}}
export async function phase6Post<T>(url:string,body:object):Promise<T>{
 const token=document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]')?.content;
 const response=await fetch(url,{method:'POST',credentials:'same-origin',headers:{Accept:'application/json','Content-Type':'application/json','X-CSRF-TOKEN':token??''},body:JSON.stringify(body)});
 if(!response.ok)throw new Error(response.status===429?'Too many requests. Please try again later.':response.status===419?'Session expired. Refresh the page and try again.':'Request unsuccessful. Refresh and try again.');
 return await response.json() as T;
}
function FormattedText({text}:{text:string}){
 // Render only plain text and a safe subset of Markdown; no HTML injection or model-authored links.
 return <div className="space-y-2 break-words text-sm leading-relaxed">{text.split(/\n/).map((line,i)=>{
 const bullet=/^\s*[-*]\s+/.test(line);const value=line.replace(/^\s*[-*]\s+/,'').replace(/^#{1,6}\s+/,'');
 if(!value.trim())return null;
 return <p key={i} className={bullet?'pl-3':''}>{bullet?'• ':''}{value.split(/(\*\*[^*]+\*\*)/g).map((piece,j)=>piece.startsWith('**')&&piece.endsWith('**')?<strong key={j}>{piece.slice(2,-2)}</strong>:piece)}</p>;
 })}</div>;
}
export default function Phase6Assistant(){
 const [open,setOpen]=useState(false),[question,setQuestion]=useState(''),[useAi,setUseAi]=useState(false),[busy,setBusy]=useState(false),[turns,setTurns]=useState<Turn[]>([]);
 const pending=useRef(false),bottom=useRef<HTMLDivElement>(null),input=useRef<HTMLTextAreaElement>(null),launcher=useRef<HTMLButtonElement>(null),alive=useRef(true);
 useEffect(()=>{alive.current=true;setUseAi(readConsent());setTurns(sessionTurns);return()=>{alive.current=false;};},[]);
 useEffect(()=>{if(open)bottom.current?.scrollIntoView({block:'nearest',behavior:'smooth'});},[open,turns,busy]);
 useEffect(()=>{if(open)input.current?.focus();},[open]);
 function update(next:Turn[]){sessionTurns=next;if(alive.current)setTurns(next);}
 function consent(checked:boolean){setUseAi(checked);try{sessionStorage.setItem(consentKey,checked?'yes':'no');}catch{/* browser storage may be unavailable */}}
 function close(){setOpen(false);requestAnimationFrame(()=>launcher.current?.focus());}
 async function ask(raw:string){
 const q=raw.trim();if(pending.current||q.length<2)return;
 pending.current=true;setBusy(true);setQuestion('');const next=[...sessionTurns.slice(-19),{question:q}];update(next);
 try{const answer=await phase6Post<Answer>('/portfolio-tools/ask',{question:q,use_ai:useAi,previous_question:sessionContext});
 if(!alive.current)return;
 if(answer.context)sessionContext=answer.context;
 update(next.map((t,i)=>i===next.length-1?{...t,answer}:t));}
 catch(e){if(alive.current)update(next.map((t,i)=>i===next.length-1?{...t,error:e instanceof Error?e.message:'Unable to answer.'}:t));}
 finally{pending.current=false;if(alive.current){setBusy(false);input.current?.focus();}}
 }
 function submit(e:FormEvent){e.preventDefault();void ask(question);}
 return <aside className="fixed bottom-4 right-4 z-[60] max-w-[calc(100vw-2rem)] font-sans text-slate-900 dark:text-slate-100" onKeyDown={e=>{if(e.key==='Escape'&&open)close();}}>
 {open?<section aria-label="Portfolio AI assistant" className="flex w-[430px] max-w-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900" style={{maxHeight:'min(740px, calc(100dvh - 2rem))'}}>
 <header className="flex shrink-0 items-center gap-3 bg-indigo-700 p-4 text-white"><Bot size={28}/><div className="flex-1"><strong>Burhan AI Assistant</strong><p className="text-xs text-indigo-100">{useAi?'Gemini enabled':'Local knowledge mode'}</p></div><button type="button" title="New chat" aria-label="New chat" disabled={busy} onClick={()=>{sessionContext=null;update([]);setQuestion('');input.current?.focus();}} className="rounded-md p-2 hover:bg-indigo-600 disabled:opacity-40"><RotateCcw size={19}/></button><button type="button" title="Close" aria-label="Close assistant" onClick={close} className="rounded-md p-2 hover:bg-indigo-600"><X size={22}/></button></header>
 <div role="log" aria-label="Conversation" aria-live="polite" className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4" style={{minHeight:140}}>
 {!turns.length&&<><div className="rounded-2xl bg-slate-100 p-4 dark:bg-slate-800"><p className="font-semibold">Hello! I’m Burhan’s portfolio assistant.</p><p className="mt-2 text-sm">Explore his software projects, technology stacks, education and services.</p></div><div className="grid gap-2">{prompts.map(q=><button type="button" disabled={busy} key={q} onClick={()=>void ask(q)} className="flex items-center justify-between gap-2 rounded-xl border p-3 text-left text-xs hover:border-indigo-500"><span>{q}</span><ArrowUpRight size={15}/></button>)}</div></>}
 {turns.map((t,i)=><div key={i} className="space-y-3"><div className="ml-8 rounded-2xl rounded-tr-sm bg-indigo-700 px-4 py-3 text-sm text-white whitespace-pre-wrap break-words">{t.question}</div>{t.error&&<p className="rounded-xl border p-3 text-sm text-red-600 dark:text-red-300">{t.error}</p>}{t.answer&&<div className="mr-3 space-y-3 rounded-2xl rounded-tl-sm bg-slate-100 p-4 dark:bg-slate-800"><p className="flex items-center gap-1 text-xs font-semibold text-indigo-700 dark:text-indigo-300"><Sparkles size={14}/>{t.answer.mode==='gemini'?'Gemini-generated answer':t.answer.mode==='conversation'?'Portfolio assistant':'Local portfolio search'}</p>{t.answer.fallback_reason&&<p className="text-xs opacity-80">Local fallback: {t.answer.fallback_reason.replace(/_/g,' ')}.</p>}<FormattedText text={t.answer.answer}/>{t.answer.sources.length>0&&<div className="space-y-2 border-t pt-3"><p className="text-xs font-semibold opacity-80">Published sources</p>{t.answer.sources.map((s,j)=><a key={j} href={s.url} className="block rounded-lg border bg-white p-2.5 text-xs hover:border-indigo-500 dark:bg-slate-900"><span className="flex items-start justify-between gap-2"><strong>{s.title}</strong><ArrowUpRight size={14} className="shrink-0"/></span><span className="mt-1 block opacity-75">{s.type==='project'?(s.technologies?.split(',').slice(0,4).join(' · ')||'Project case study'):s.type}</span></a>)}</div>}</div>}</div>)}
 {busy&&<div className="flex items-center gap-2 text-xs"><span className="animate-pulse rounded-full bg-indigo-500 p-1"/> <span className="animate-pulse rounded-full bg-indigo-500 p-1"/> <span className="animate-pulse rounded-full bg-indigo-500 p-1"/> {useAi?'Preparing an answer…':'Searching published information…'}</div>}<div ref={bottom}/></div>
 <form onSubmit={submit} className="shrink-0 space-y-2 border-t border-slate-200 p-3 dark:border-slate-700"><label className="flex items-start gap-2 text-xs leading-relaxed"><input type="checkbox" className="mt-0.5 accent-indigo-600" checked={useAi} disabled={busy} onChange={e=>consent(e.target.checked)}/><span>Enable Gemini for this tab. Your question, relevant follow-up context and matching public facts are sent to Google. Do not enter private information.</span></label><div className="flex items-end gap-2"><textarea aria-label="Question" ref={input} value={question} onChange={e=>setQuestion(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.nativeEvent.isComposing){e.preventDefault();void ask(question);}}} maxLength={500} rows={2} className="min-w-0 flex-1 resize-none rounded-xl border bg-transparent p-3 text-sm" placeholder="Ask about Burhan…"/><button type="submit" aria-label="Send question" disabled={busy||question.trim().length<2} className="rounded-xl bg-indigo-700 p-3 text-white disabled:opacity-40"><Send size={20}/></button></div><p className="text-[11px] opacity-75">Enter to send · Shift+Enter for new line · New chat clears messages</p></form>
 </section>:<button type="button" ref={launcher} onClick={()=>setOpen(true)} className="flex items-center gap-2 rounded-full bg-indigo-700 px-5 py-3 text-sm font-semibold text-white shadow-xl"><MessageCircle size={20}/> Ask Burhan AI</button>}
 </aside>;
}
