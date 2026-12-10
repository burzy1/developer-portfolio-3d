(() => {
'use strict';
const $ = (s, root=document) => root.querySelector(s);
const stage=$('#stage'), controls=$('#controls'), log=$('#readout'), catalog=window.motionCatalog, motion=$('#motion');
const media=matchMedia('(prefers-reduced-motion: reduce)');
const setting='burhan-motion-lab.preference';
try {const pref=localStorage.getItem(setting); if(['full','reduced','system'].includes(pref)) motion.value=pref;}catch{}
function updateMotion(){
  const reduced=motion.value==='reduced'||(motion.value==='system'&&media.matches);
  document.documentElement.dataset.reduced=String(reduced);
  if(reduced) document.getAnimations?.().forEach(a=>a.finish());
}
updateMotion();
motion.addEventListener('change',()=>{try{localStorage.setItem(setting,motion.value);}catch{}updateMotion();});
media.addEventListener('change',updateMotion);
const E=(tag,c='',text='')=>{const e=document.createElement(tag);e.className=c;if(text)e.textContent=text;return e;};
function mount(c='board'){const e=E('div',c);stage.replaceChildren(e);return e;}
function ann(s){log.textContent=s;}
function animate(e,frames,ms=520){
  if(e?.animate && document.documentElement.dataset.reduced!=='true') e.animate(frames,{duration:ms,easing:'cubic-bezier(.2,.78,.19,1)'});
}
function actions(items,fn){
  controls.replaceChildren(...items.map((label,i)=>{
    const b=E('button','',label);b.type='button';
    b.onclick=()=>fn(i,b);
    return b;
  }));
}
function pressed(i){[...controls.querySelectorAll('button')].forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)));}
function tile(name,sub='',icon='',c='tile'){
  const e=E('div',c);
  if(icon)e.append(E('span','glyph',icon));
  e.append(E('strong','',name)); if(sub)e.append(E('small','',sub)); return e;
}
function art(title,caption){const e=E('div','art');const t=E('div');t.append(E('b','',title),E('small','',caption));e.append(t);return e;}
function grid(cols=3){const e=E('div','grid');e.style.setProperty('--cols',cols);return e;}
function meter(){const e=E('div','meter');e.append(E('i'));return e;}
function reflow(container,nodes){
  const before=new Map([...container.children].map(el=>[el,el.getBoundingClientRect()]));
  container.replaceChildren(...nodes);
  nodes.forEach(el=>{
    el.getAnimations?.().forEach(a=>a.cancel());
    const p=before.get(el),n=el.getBoundingClientRect();
    if(p)animate(el,[{transform:'translate('+(p.x-n.x)+'px,'+(p.y-n.y)+'px)'},{transform:'none'}]);
    else animate(el,[{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],340);
  });
}
function choices(labels,messages,{icons=[],cols=3,caption='',fx,initial=0}={}){
  const board=mount(), row=grid(cols), panel=tile('','', '', 'panel'); board.append(row,panel);
  const nodes=labels.map((s,i)=>tile(s,'',icons[i]||''));row.append(...nodes);
  const go=i=>{nodes.forEach((n,k)=>n.classList.toggle('is-active',i===k));panel.replaceChildren(E('strong','',labels[i]),E('small','',messages[i]));pressed(i);if(fx)fx(panel,i);else animate(panel,[{opacity:.35,transform:'translateX(-12px)'},{opacity:1,transform:'none'}]);ann(caption||messages[i]);};
  actions(labels,go);go(initial);
}
function depths(labels,subs,{mode='exploded',intro='Explore a layer.',extra=[]}={}){
  const b=mount('board'), c=E('div','scene'), caption=E('div','legend',intro);b.append(c,caption);
  const nodes=labels.map((s,i)=>tile(s,subs[i],'','layer'));c.append(...nodes);
  let selected=-1;
  function draw(i){
    selected=i;
    nodes.forEach((n,k)=>{
      const side=k-(labels.length-1)/2;let x=0,y=0,z=0,rx=0,ry=0;
      if(mode==='shelf'){const delta=k-(i<0?0:i);x=delta*82;y=Math.abs(delta)*16;z=-Math.abs(delta)*105;ry=delta*21;}
      else if(mode==='timeline'){x=(i<0?side:k-i)*39;y=(i<0?side:k-i)*47;z=i===k?88:-Math.abs(i-k)*60;ry=i===k?0:-14;}
      else if(mode==='wall'){x=(k%2-.5)*112;y=(Math.floor(k/2)-.5)*93;z=(k===i?65:-24);ry=(k%2?-1:1)*12;}
      else if(mode==='portrait'){x=side*(i<0?37:63);y=side*22;z=side*(i<0?16:95);ry=i<0?-9:i*10;}
      else if(mode==='compass'){const angle=(k-(i<0?0:i))*2.094;x=Math.sin(angle)*145;y=Math.cos(angle)*30;z=Math.cos(angle)*95;ry=Math.sin(angle)*30;}
      else {y=side*(i<0?13:49);x=side*(i<0?10:25);z=18*k+(i===k?65:0);rx=i===k?0:(i<0?20:11);}
      const v={'--x':x+'px','--y':y+'px','--z':z+'px','--rx':rx+'deg','--ry':ry+'deg','--layer':String(i===k?9:mode==='shelf'?8-Math.abs(k-(i<0?0:i)):k+1)};
      for(const [key,val] of Object.entries(v))n.style.setProperty(key,val);
      n.classList.toggle('is-active',i===k);
    });caption.textContent=i<0?intro:subs[i];ann(i<0?intro:labels[i]+': '+subs[i]);pressed(i);
  }
  if(mode==='shelf'){
    let start=0;
    c.addEventListener('pointerdown',e=>{start=e.clientX;c.setPointerCapture(e.pointerId);});
    c.addEventListener('pointerup',e=>{const delta=e.clientX-start;if(Math.abs(delta)>20)draw(((selected<0?0:selected)+(delta<0?1:-1)+labels.length)%labels.length);});
  }
  actions([...labels,...extra,'Reset'],i=>draw(i<labels.length?i:i===labels.length&&extra.length?(selected+1)%labels.length:-1));draw(-1);
}
const svgNS='http://www.w3.org/2000/svg';
function svg(tag,attr={}){const e=document.createElementNS(svgNS,tag);for(const [k,v] of Object.entries(attr))e.setAttribute(k,v);return e;}
function graph(labels,subs,edges,opts={}){
  const b=mount(), s=svg('svg',{viewBox:'0 0 520 220','aria-hidden':'true'}), note=E('p','legend');b.append(s,note);
  const points=opts.points||[[260,105],[105,52],[415,52],[260,180],[100,173],[420,173]];
  const paths=edges.map(([a,d])=>{const p=svg('path',{d:'M'+points[a].join(' ')+' Q260 110 '+points[d].join(' '),class:'node-line'});s.append(p);return p;});
  const nodes=labels.map((l,i)=>{const [x,y]=points[i];let g=svg('g'), circle=svg('rect',{x:x-58,y:y-18,width:116,height:36,rx:15,class:'node-dot'}), t=svg('text',{x,y,class:'node-text'});t.textContent=l;g.append(circle,t);s.append(g);return circle;});
  function pick(i){
    nodes.forEach((n,k)=>n.classList.toggle('lit',i===k));
    edges.forEach(([a,d],k)=>{const active=a===i||d===i,p=paths[k];p.classList.toggle('lit',active);if(active){const n=p.getTotalLength();animate(p,[{strokeDasharray:'0 '+n},{strokeDasharray:n+' '+n}]);}});
    note.textContent=subs[i];pressed(i);ann(subs[i]);
  }
  actions(labels,pick);pick(0);
}
function stepper(labels,subs,{play=false,kind='flow',title='Conceptual demo'}={}){
  const b=mount(), row=E('div','flow'), fill=meter(), panel=tile('','','','panel');b.append(E('div','tinyhead',title),row,fill,panel);
  const nodes=labels.map(l=>tile(l)), edges=[];
  nodes.forEach((n,i)=>{if(i){let e=E('span','connector');e.setAttribute('aria-hidden','true');edges.push(e);row.append(e);}row.append(n);});
  let current=0,timer=0;
  function go(i){current=i;panel.replaceChildren(E('strong','',labels[i]),E('small','',subs[i]));nodes.forEach((n,k)=>n.classList.toggle('is-active',k===i));edges.forEach((n,k)=>n.classList.toggle('lit',k<i));fill.style.setProperty('--amount',(i+1)/labels.length);if(kind==='draw')animate(panel,[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0)'}]);else animate(panel,[{opacity:.35,transform:'translateY(9px)'},{opacity:1,transform:'none'}]);pressed(i);ann(subs[i]);}
  function stop(){clearInterval(timer);timer=0;}
  cleanup=stop;
  actions(play?[...labels,'Play','Pause','Replay']:labels,(i)=>{
    if(i<labels.length){stop();go(i);}
    else if(i===labels.length+1){stop();ann('Paused at '+labels[current]+'.');}
    else {stop();if(i===labels.length+2||current===labels.length-1)go(0);timer=setInterval(()=>{if(current<labels.length-1)go(current+1);else stop();},850);}
  });go(0);
}
function transformArt(labels,captions,fx,{title='Visual study',small='Sample layout'}={}){
  const b=mount();const head=E('div','tinyhead',title), out=art(labels[0],small);b.append(head,out);
  const go=i=>{
    $('b',out).textContent=labels[i];$('small',out).textContent=captions[i];pressed(i);
    const frames=fx(i,out);if(frames)animate(out,frames,680);ann(captions[i]);
  };
  actions(labels,go);go(0);
}
function progressDemo(labels,helper,{tracking=false,ring=false}={}){
  const b=mount(), bar=meter(), sc=E('div','scroll-sim'), title=E('div','tinyhead',helper);sc.tabIndex=0;
  const parts=labels.map((l,i)=>{let e=E('article');e.append(E('span','nums','0'+(i+1)),E('h3','',l),E('p','legend','Sample '+l.toLowerCase()+' section.'));return e;});
  sc.append(...parts);b.append(title,bar,sc);
  if(ring){const s=svg('svg',{viewBox:'0 0 70 70',style:'height:55px'}),c=svg('circle',{cx:35,cy:35,r:26,fill:'none',stroke:'#516481','stroke-width':5}),d=svg('circle',{cx:35,cy:35,r:26,fill:'none',stroke:'#a0f1d7','stroke-width':5,'stroke-dasharray':'0 164',transform:'rotate(-90 35 35)'});s.append(c,d);b.prepend(s);sc.addEventListener('scroll',()=>d.setAttribute('stroke-dasharray',164*fraction()+' 164'));}
  function fraction(){return sc.scrollTop/Math.max(1,sc.scrollHeight-sc.clientHeight);}
  sc.addEventListener('scroll',()=>{bar.style.setProperty('--amount',fraction());if(tracking)title.textContent='Reading: '+labels[Math.min(labels.length-1,Math.round(fraction()*(labels.length-1)))];});
  actions(labels,(i)=>{sc.scrollTo({top:i===0?0:i===labels.length-1?sc.scrollHeight:parts[i].offsetTop-parts[0].offsetTop,behavior:document.documentElement.dataset.reduced==='true'?'auto':'smooth'});pressed(i);ann(i===0&&ring?'Returned to top.':'Jump to '+labels[i]+'.');});
  ann('Scroll the preview or select a chapter below.');
}
let cleanup=null;
const projects=[
  ['Prestige Rental','Laravel','PR'], ['GradeAxis','Python','GA'], ['Quizora AI','Laravel','QA'],
  ['CodeClinic','Web','CC'], ['Stayvora','Laravel','ST'], ['Learning Lab','Python','LL'],
];
const slide=[{opacity:.25,transform:'translateX(28px)'},{opacity:1,transform:'none'}];
const rise=[{opacity:.25,transform:'translateY(16px)'},{opacity:1,transform:'none'}];
const soft=[{opacity:.25},{opacity:1}];
const reveal=[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0)'}];
const iris=[{clipPath:'circle(13% at 50% 50%)'},{clipPath:'circle(100% at 50% 50%)'}];
const demos={
A01(){
  const board=mount(), wrap=E('div','art'), s=svg('svg',{viewBox:'0 0 420 180','aria-hidden':'true'});wrap.append(s);board.append(wrap);
  const shapes=[
    [[165,69],[210,37],[255,69],[246,112],[210,138],[174,112],[148,155],[272,155]],
    [[70,110],[137,55],[190,128],[220,79],[281,143],[315,54],[360,105],[319,151]],
    [[81,66],[158,50],[210,69],[262,50],[340,66],[340,136],[210,122],[81,136]],
  ];
  const lines=shapes[0].map((_,i)=>{const p=svg('line',{class:'node-line'});s.append(p);return [i,p];});
  const dots=shapes[0].map(()=>{const c=svg('circle',{r:4,class:'node-dot lit'});s.append(c);return c;});
  let now=shapes[0].map(a=>a.slice()),frame=0;
  function draw(){lines.forEach(([i,p])=>{const a=now[i],b=now[(i+1)%8];['x1','y1','x2','y2'].forEach((k,j)=>p.setAttribute(k,[...a,...b][j]));});dots.forEach((c,i)=>{c.setAttribute('cx',now[i][0]);c.setAttribute('cy',now[i][1]);});}
  function change(i){cancelAnimationFrame(frame);const prev=now.map(p=>p.slice()), goal=shapes[i];pressed(i);ann(['About: wireframe portrait.','Skills: constellation.','Blog: notebook silhouette.'][i]);
    if(document.documentElement.dataset.reduced==='true'){now=goal.map(p=>p.slice());draw();return;}
    const from=performance.now();const tick=t=>{const q=document.documentElement.dataset.reduced==='true'?1:Math.min(1,(t-from)/660),a=1-(1-q)**3;
      now=goal.map((p,k)=>p.map((x,j)=>prev[k][j]+(x-prev[k][j])*a));draw();if(q<1)frame=requestAnimationFrame(tick);};frame=requestAnimationFrame(tick);}
  cleanup=()=>cancelAnimationFrame(frame);actions(['About','Skills','Blog'],change);draw();pressed(0);ann('One scene. Switch pages to morph its shape.');
},
A02(){
  const b=mount(), labels=['Home','About','Skills','Projects'], nav=E('div','tabs'), bar=E('i','barline');
  nav.append(...labels.map(n=>E('span','',n)),bar);b.append(nav,art('Navigation','The active underline moves; content does not wait.'));
  actions(labels,i=>{bar.style.setProperty('--w',100/labels.length+'%');bar.style.setProperty('--tx',i*100+'%');pressed(i);ann(labels[i]+' is active.');});controls.firstElementChild.click();
},
A03(){
  const b=mount(), x=art('Motion settings','System, Reduced, or Full');b.append(x);
  actions(['Try System','Try Reduced','Try Full'],i=>{const mode=['system','reduced','full'][i];const use=mode==='reduced'||(mode==='system'&&media.matches);
    $('small',x).textContent=use?'Static state. Content still works.':'A brief entrance without hiding the content.'; if(!use)animate(x,rise);pressed(i);ann('Demo: '+mode+' mode. Use the top setting for the whole lab.');});
  ann('Compare a static state with the animated entrance.');
},
A04(){
  const b=mount(), x=art('Featured work','Portfolio → case study');b.append(x);
  const links=[['Prestige Car Rental','/projects/prestige-exotic-car-rental'],['Quizora AI','/projects/advanced-javascript-quiz-app']];
  const a=E('a','','Open published case study ↗');b.append(a);
  actions(['Select Car Rental','Select Quizora'],i=>{$('b',x).textContent=links[i][0];a.href=links[i][1];animate(x,[{transform:'perspective(500px) rotateY(-25deg)'},{transform:'none'}]);pressed(i);ann('The normal case-study link remains visible.');});controls.firstElementChild.click();
},
A05(){
  const b=mount(), x=art('Prestige Rental','Project cover');x.style.maxWidth='210px';b.append(x);
  function go(i){const before=x.getBoundingClientRect();x.style.maxWidth=i?'100%':'210px';x.style.minHeight=i?'165px':'110px';$('small',x).textContent=i?'Case study banner':'Project cover';
    const after=x.getBoundingClientRect();animate(x,[{transformOrigin:'top left',transform:'scale('+before.width/after.width+','+before.height/after.height+')'},{transformOrigin:'top left',transform:'none'}]);pressed(i);ann(i?'Same cover, expanded into the case study.':'Project grid restored.');}
  actions(['Back to grid','View case study'],go);ann('Open the case study to expand the shared cover.');
},
A06(){
  const b=mount(), g=grid(3), cards=projects.map(([n,t,z])=>tile(n,t,z));b.append(g);
  const opts=['All','Laravel','Python','Web','No matches'];const go=i=>{const n=cards.filter((_,k)=>i===0||projects[k][1]===opts[i]);reflow(g,n);if(!n.length)g.append(E('p','empty','No sample projects match.'));pressed(i);ann(n.length+' sample projects match '+opts[i]+'.');};
  actions(opts,go);go(0);
},
A07(){
  const b=mount(), p=E('div','pair');b.append(E('div','tinyhead','Choose up to two sample projects'),p);let ids=[];
  actions(['Prestige Rental','GradeAxis','Quizora AI','Clear comparison'],i=>{if(i===3)ids=[];else if(ids.includes(i))ids=ids.filter(n=>n!==i);else ids=[...ids.slice(-1),i];
    const map=[0,1,2];p.replaceChildren(...ids.map(n=>tile(projects[map[n]][0],projects[map[n]][1],projects[map[n]][2],'panel')));
    if(!ids.length)p.append(E('div','legend','No projects selected.'));animate(p,slide);[...controls.children].forEach((n,k)=>n.setAttribute('aria-pressed',String(ids.includes(k))));ann(ids.length+' projects in comparison.');});ann('Choose two samples to open the comparison tray.');
},
A08:()=>progressDemo(['Problem','Solution','Architecture','Results'],'Case study chapters',{tracking:true}),
A09(){
  const b=mount(), a=art('Before','Original example dashboard'), z=art('After','Revised example dashboard'), w=E('div','art-compare');w.append(a,z);b.append(w,E('p','legend','Illustrative mockups, not screenshots of your site.'));
  const label=E('label','','Reveal after'), x=E('input');x.type='range';x.value='50';x.min='0';x.max='100';x.setAttribute('aria-label','Reveal after screenshot');label.append(x);controls.append(label);
  function draw(){z.style.clipPath='inset(0 '+(100-Number(x.value))+'% 0 0)';ann('After view: '+x.value+'%. Drag or use arrow keys.');}
  x.oninput=draw;draw();
},
A10:()=>stepper(['Read','Validate','Save','Confirm'],['A visitor opens a page.','The backend checks the provided information.','Application records are written when valid.','A confirmation is shown.'],{play:true,title:'Illustrative architecture playback'}),
A11:()=>choices(['Laravel','Python','React'],['Prestige Rental, Quizora AI, Stayvora (sample links).','GradeAxis and Learning Lab (sample links).','Portfolio and interactive UI prototypes (sample links).'],{icons:['L','Py','⚛']}),
A12:()=>choices(['Build','Ship','Document'],['Open the milestone and show the decision behind it.','Reveal the local release notes for this example.','Connect the milestone to an architecture write-up.'],{icons:['01','02','03'],fx:(p,i)=>animate(p,[{opacity:.35,transform:'translateX('+(i*25-25)+'px)'},{opacity:1,transform:'none'}])}),
A13:()=>progressDemo(['Intro','Example','Tradeoffs','Takeaways'],'Technical article chapters',{tracking:true}),
A14(){
  const b=mount(), x=tile('Résumé','Readable summary with a separate PDF link.','','panel');b.append(x);
  const link=E('a','','Open actual résumé page ↗');link.href='/resume';b.append(link);
  actions(['Summary','Show print preview'],i=>{x.replaceChildren(E('strong','',i?'Burhan Ahmad':'Résumé'),E('small','',i?'Software Engineering · Projects · Skills · Education':'Readable summary with a separate PDF link.'));animate(x,i?reveal:soft);pressed(i);ann(i?'Inline print preview revealed.':'Summary mode.');});ann('The normal résumé link is always available.');
},
A15(){
  const b=mount(), x=tile('Contact inquiry','Selected service will appear here.','','panel');b.append(x);
  const sel=E('select'), lab=E('label','legend','Editable interest: ');lab.append(sel);
  const optionNames=['Choose a service','Full-stack development','Portfolio design','App architecture'];
  optionNames.forEach(n=>sel.append(E('option','',n)));b.append(lab);
  function go(i){sel.selectedIndex=i;x.querySelector('small').textContent=i?optionNames[i]:'Selected service will appear here.';animate(x,slide);pressed(i-1);ann(i?'Selected '+optionNames[i]+'. Nothing sent.':'No service selected.');}
  actions(optionNames.slice(1),i=>go(i+1));sel.onchange=()=>go(sel.selectedIndex);ann('Choose a service and edit it in the example inquiry.');
},
A16:()=>choices(['Submitting','Error','Sent'],['Waiting for the simulated response; no real submission.','The draft remains intact. An inline error explains what to retry.','A checkmark appears after a simulated success.'],{icons:['…','!','✓'],fx:(p,i)=>animate(p,i===1?[{transform:'translateX(-6px)'},{transform:'translateX(6px)'},{transform:'none'}]:rise)}),
A17:()=>choices(['Laravel','Unknown stack'],['Sample response · Prestige Rental · Quizora AI · Stayvora','No matching published evidence. No source cards.'],{icons:['↗','–'],cols:2,fx:(p,i)=>animate(p,i?soft:reveal)}),
A18:()=>choices(['Loading','Scene ready','Fallback'],['The readable title stays visible while decorative assets load.','Only the decorative scene becomes animated.','WebGL off: a static photo remains; all controls still work.'],{icons:['01','02','03'],fx:(p,i)=>animate(p,i===1?rise:soft)}),
B01:()=>depths(['Backdrop','Portrait','Foreground'],['Dark gradient behind the content.','Portrait plane at mid-depth.','Near decorative frame.'],{mode:'portrait',intro:'Separate the three planes or reset to a flat composition.'}),
B02:()=>transformArt(['Wide shot','Move in','Hero view'],['The stage starts in a wide shot.','The camera moves toward the workspace.','The camera settles at the hero framing.'],(i)=>i===1?[{transform:'scale(.54) translate(-25%,20%)',filter:'blur(4px)'},{transform:'scale(1.15)',filter:'none'},{transform:'none'}]:soft,{title:'Camera motion sketch'}),
B03:()=>graph(['Featured work','Rental','Quizora','Stayvora'],['Select a stop on the featured-work path.','Rental project stop.','Quizora project stop.','Stayvora project stop.'],[[0,1],[0,2],[1,3],[2,3]]),
B04:()=>transformArt(['Welcome','Enter','Skip'],['An optional welcome overlay.','The home view is revealed through a portal.','Immediate home view, no delay.'],i=>i===1?iris:i===0?soft:null,{title:'Welcome screen handoff'}),
B05:()=>transformArt(['Night theme','Dawn theme'],['Cool background accent.','Warm background accent.'],(i,e)=>{e.style.background=i?'linear-gradient(135deg,#744430,#30253b,#1a2336)':'linear-gradient(135deg,#21466b,#172744,#151f35)';return [{clipPath:'circle(0% at 95% 0%)'},{clipPath:'circle(140% at 95% 0%)'}];},{title:'Theme layer reveal'}),
B06(){
  const b=mount(), x=E('div','art'), g=svg('svg',{viewBox:'0 0 310 185','aria-hidden':'true'}), wire=svg('path',{d:'M90 160 L139 129 L112 91 L119 54 L155 31 L185 44 L199 76 L189 118 L169 132 L216 160 Z M119 54 L189 118 M199 76 L139 129 M112 91 L185 44 M155 31 L169 132 M139 129 L189 118',class:'node-line lit'}), photo=E('img');
  photo.loading='lazy';photo.alt='Illustrated sample portrait';photo.src='media/portrait.svg';photo.onerror=()=>{photo.hidden=true;photoFailed=true;};photo.className='portrait-photo';let photoFailed=false;
  g.append(wire);x.append(g,photo);b.append(x);photo.hidden=true;
  actions(['Wireframe','Portrait'],i=>{photo.hidden=!i||photoFailed;g.style.opacity=i&&!photoFailed?'0':'1';animate(i&&!photoFailed?photo:g,soft);pressed(i);ann(i?(photoFailed?'Portrait unavailable; wireframe stays visible.':'Wireframe fades into the illustrated sample portrait.'):'Wireframe portrait study.');});ann('Switch between wireframe and portrait.');
},
B07:()=>depths(['Web','Architecture','AI'],['Interactive websites and interfaces.','How applications are structured.','Portfolio assistant and AI prototypes.'],{mode:'compass',intro:'Choose a professional focus to rotate it into view.'}),
B08:()=>graph(['Malakand','Islamabad'],['Public biographical location: Malakand.','Public biographical location: Islamabad.'],[[0,1]],{points:[[118,145],[400,65]]}),
B09:()=>graph(['Skills','Laravel','React','Python','Rental app','GradeAxis'],['Select a node to trace an example connection.','Laravel → Rental app.','React → portfolio interface.','Python → GradeAxis.','Rental app → Laravel.','GradeAxis → Python.'],[[0,1],[0,2],[0,3],[1,4],[3,5]]),
B10:()=>depths(['Frontend','Backend','Database','Deployment'],['React, TypeScript and the visual interface.','Laravel routes and application services.','Stored project content and records.','Build output, runtime and delivery.'],{intro:'Existing stack-map concept. Select a layer to explode the stack.'}),
B11:()=>stepper(['Basics','Build','Practice','Review'],['Study one foundation.','Apply it in a small working feature.','Try it in another sample project.','Write down what worked and what to learn next.'],{title:'Illustrative learning path',kind:'draw'}),
B12(){
  const b=mount(), g=grid(2);g.classList.add('wall-preview');b.append(g);
  const cards=projects.slice(0,4).map(([n,t,z])=>tile(n,t,z));g.append(...cards);
  actions(['By project','By stack','Reverse order'],i=>{const order=i===0?[0,1,2,3]:i===1?[0,2,1,3]:[3,2,1,0];reflow(g,order.map(k=>cards[k]));g.classList.toggle('is-depth',i===1);pressed(i);ann('Project wall: '+['default order.','grouped by stack.','reverse order (demo).'][i]);});ann('Regroup the same sample project tiles.');
},
B13:()=>depths(['Quizora','Stayvora','Medivora'],['Sample learning app cover.','Sample hotel app cover.','Sample hospital app cover.'],{mode:'shelf',intro:'Turn the shelf with the selection buttons.',extra:['Next']}),
B14:()=>depths(['Interface','Application','Storage','Delivery'],['Example: quiz form and feedback panel.','Example: validate and score the submitted answers.','Example: store attempts and results.','Example: serve the app and frontend build.'],{intro:'A reusable exploded view, shown with a quiz workflow.'}),
B15(){
  const b=mount(), x=E('div','device'), line1=E('div','tinyhead','Responsive example');x.append(line1,art('Desktop','Sidebar + content'));b.append(x);
  actions(['Desktop','Phone'],i=>{x.style.width=i?'min(185px, 82%)':'100%';$('b',x).textContent=i?'Phone':'Desktop';$('small',x).textContent=i?'Stacked navigation and content':'Sidebar + content';pressed(i);ann(i?'Phone layout sample.':'Desktop layout sample.');});ann('Select a device to morph the viewport.');
},
B16:()=>graph(['Attempt','Student','Quiz','Answer'],['Sample ER model. An Attempt belongs to a Student and a Quiz and has Answers.','Student → Attempts.','Quiz → Attempts.','Answers → Attempt.'],[[0,1],[0,2],[0,3]]),
B17(){
  const b=mount(), row=E('div','flow'), nodes=['Input','Validate','Score','Result'].map(n=>tile(n));const x=tile('Choose an input','Simulated quiz data. No writes.','','panel');
  nodes.forEach((n,i)=>{if(i){const link=E('span','connector');row.append(link);}row.append(n);});b.append(row,x);
  let running=[];
  function clear(){running.forEach(clearTimeout);running=[];}cleanup=clear;
  actions(['Correct answer','Incorrect answer','Empty input'],i=>{clear();pressed(i);const messages=['Correct • 1 point','Incorrect • 0 points','Validation error • answer required'];const limit=i===2?1:3;
    const run=k=>{nodes.forEach((n,j)=>n.classList.toggle('is-active',j===k));[...row.querySelectorAll('.connector')].forEach((n,j)=>n.classList.toggle('lit',j<k));x.replaceChildren(E('strong','',limit===k?messages[i]:['Reading answer','Checking input','Scoring','Showing result'][k]),E('small','','Demo only. No writes.'));if(k===limit)ann(messages[i]);};
    if(document.documentElement.dataset.reduced==='true'){run(limit);return;}ann('Running sample…');for(let k=0;k<=limit;k++)running.push(setTimeout(()=>run(k),k*285));
  });ann('Different inputs produce different outcomes.');
},
B18(){
  const b=mount(), g=E('div','cal');b.append(g,E('p','legend','Purple: existing booking · Green: new request · Orange: overlap. Return day is exclusive.'));
  const variants=[[1,3],[2,5],[5,7],[5,5]], labels=['Available','Overlapping','Back-to-back','Invalid'];
  function go(i){const [start,end]=variants[i]; g.replaceChildren(...Array.from({length:7},(_,k)=>{const d=k+1,old=d>=3&&d<5,n=d>=start&&d<end;return E('span','day'+(old&&n?' both':old?' old':n?' new':''),d.toString());}));animate(g,soft);pressed(i);ann(labels[i]+': '+(start===end?'end must follow start.':'sample check-in '+start+', checkout '+end+'.'));}
  actions(labels,go);go(0);
},
B19(){
  const b=mount(), x=art('Example dashboard','Choose a numbered hotspot.'), marks=E('div','pair');marks.append(tile('1 · Search','Find an item'),tile('2 · Summary','Review results'));b.append(x,marks);
  actions(['1 · Search','2 · Summary','Reset'],i=>{$('b',x).textContent=['Search panel','Results summary','Example dashboard'][i];$('small',x).textContent=['Query and filter controls.','Returned records and totals.','Choose a numbered hotspot.'][i];if(i<2)animate(x,[{transformOrigin:i?'right bottom':'left top',transform:'scale(.76)',opacity:.35},{transform:'none',opacity:1}]);pressed(i);ann($('small',x).textContent);});ann('Choose a hotspot to focus a UI detail.');
},
B20:()=>depths(['School','College','University'],['Secondary school milestone.','Pre-engineering milestone.','Software engineering studies.'],{mode:'timeline',intro:'Choose a stage of the education timeline.'}),
B21:()=>depths(['Build notes','Screenshot','Outcome'],['A public note on the work.','A sample product view.','Documented result or next step.'],{intro:'Fan out example work evidence.',mode:'timeline'}),
B22(){
  const b=mount(), x=art('Certificate','Illustrative credential · not a real certificate');b.append(x);
  actions(['Thumbnail','Inspect'],i=>{x.style.width=i?'100%':'min(250px,100%)';animate(x,i?[{transform:'scale(.68)'},{transform:'none'}]:soft);pressed(i);ann(i?'Expanded sample certificate.':'Small credential thumbnail.');});ann('Open a readable example preview.');
},
B23:()=>transformArt(['Achievement','Show proof'],['A public milestone with a date.','An optional link would point to a real supporting document.'],i=>i?reveal:soft,{title:'Achievement spotlight'}),
B24:()=>stepper(['Discover','Design','Build','Deliver'],['Write down the problem and requirements.','Outline the workflow and architecture.','Implement an accessible working version.','Test, document and hand it over.'],{title:'Services blueprint',kind:'draw'}),
B25(){
  const b=mount(), x=art('Résumé preview','Education · Projects · Skills'), y=tile('Highlight','Choose a section for clear enlarged text.','','panel');b.append(x,y);
  const names=['Education','Projects','Skills'];
  actions(names,i=>{x.style.setProperty('--spot',[18,50,82][i]+'%');x.classList.add('loupe');y.replaceChildren(E('strong','',names[i]),E('small','',['Software engineering studies.','Selected full-stack projects.','Backend, frontend, and data tools.'][i]));animate(y,rise);pressed(i);ann('Magnifier focused on '+names[i]+'.');});ann('Choose a résumé section to inspect.');
},
B26:()=>graph(['Blog topics','Laravel','Inertia','Databases','Project notes'],['Select a topic to see an example article connection.','A Laravel note can link to Inertia and project notes.','Inertia article belongs with frontend and Laravel topics.','Database planning note can link to a project write-up.','Project notes connect technical articles.'],[[0,1],[0,2],[0,3],[0,4],[1,2],[3,4]]),
B27:()=>stepper(['Request','Laravel','Inertia','React'],['The visitor follows a link.','Laravel picks the route and controller.','Inertia sends the page name and props.','React renders the chosen page.'],{title:'Technical illustration • request to page',play:true,kind:'draw'}),
B28:()=>graph(['Contact','Email','GitHub','LinkedIn'],['Choose an example contact path.','Email channel path.','Public GitHub profile path.','Public LinkedIn profile path.'],[[0,1],[0,2],[0,3]]),
B29:()=>graph(['Answer','Rental','Quizora','Stayvora'],['Illustrative shortlist of sources for a Laravel question.','Example source: Prestige Exotic Car Rental.','Example source: Quizora AI.','Example source: Stayvora.'],[[0,1],[0,2],[0,3]]),
B30:()=>progressDemo(['Top','Projects','Skills','Footer'],'Page progress orbit',{ring:true}),
};
if(catalog.length!==48 || catalog.some(x=>typeof demos[x.ID]!=='function'))throw Error('The Motion Lab catalog is incomplete.');
const results=$('#results'), query=$('#query'), track=$('#track');
let current;
function renderList(){
  const q=query.value.trim().toLowerCase();
  const found=catalog.filter(x=>(!track.value||x.ID.startsWith(track.value))&&(!q||[x.ID,x.Concept,x.Area,x.Track,x.Placement,x.Technique].join(' ').toLowerCase().includes(q)));
  $('#count').textContent=found.length+' of '+catalog.length+' previews';
  results.replaceChildren(...found.map(x=>{const e=E('button','result');e.type='button';e.dataset.demo=x.ID;e.setAttribute('aria-pressed',String(current?.ID===x.ID));const label=E('span');label.append(E('b','',x.Concept),E('small','',x.Area+' · '+x.Priority));e.append(E('span','serial',x.ID),label);e.addEventListener('click',()=>open(x,true));return e;}));
  if(!found.length)results.append(E('p','empty','No matches. Try a concept ID, a page, or a different track.'));
}
function open(x, clicked=false){
  if(cleanup){cleanup();cleanup=null;}
  current=x;
  $('#meta').textContent=x.ID+' / '+x.Track;$('#demo-title').textContent=x.Concept;
  $('#placement').textContent=x.Area+' → '+x.Placement;
  $('#detail').textContent=x.Change;
  $('#route').textContent='Portfolio location: '+x.Route;$('#code').textContent=x.Code;
  $('#check').textContent='What to check when you implement it: '+x.Check;
  controls.replaceChildren();ann('');demos[x.ID]();
  results.querySelectorAll('button').forEach(e=>e.setAttribute('aria-pressed',String(e.dataset.demo===x.ID)));
  if(clicked){
    history.replaceState(null,'','#'+x.ID);
    $('#demo-title').focus({preventScroll:true});
    if(matchMedia('(max-width: 760px)').matches)$('#demo-title').scrollIntoView({block:'start',behavior:'instant'});
  }
}
function byHash(){return catalog.find(x=>x.ID===location.hash.slice(1).toUpperCase());}
query.oninput=renderList;track.onchange=renderList;
addEventListener('hashchange',()=>{const x=byHash();if(x)open(x);});
open(byHash()||catalog.find(x=>x.ID==='A06'));
renderList();
})();
