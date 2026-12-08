(function(){
const D=window.D;const root=document.getElementById('qz');
if(!document.getElementById('qz-css')){const st=document.createElement('style');st.id='qz-css';st.textContent='.qz{padding:1rem 0;font-size:15px;line-height:1.6;color:var(--text-primary)}\n.qz .bar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:13px;color:var(--text-secondary);margin-bottom:12px}\n.qz .card{background:var(--surface-2);border:0.5px solid var(--border);border-radius:12px;padding:1rem 1.25rem}\n.qz .opt{display:block;width:100%;text-align:left;margin:6px 0;padding:10px 12px;border-radius:var(--radius);border:0.5px solid var(--border-strong);background:transparent;color:var(--text-primary);font-size:15px;line-height:1.5;cursor:pointer;height:auto}\n.qz .row{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;align-items:center}\n.qz .tag{font-size:12px;padding:2px 8px;border-radius:var(--radius);background:var(--bg-neutral);color:var(--text-secondary)}\n.qz .nav{display:grid;grid-template-columns:repeat(auto-fill,minmax(34px,1fr));gap:6px;margin:12px 0}\n.qz .nav button{height:32px;padding:0;font-size:13px}\n.qz .met{background:var(--bg-neutral);border-radius:var(--radius);padding:.75rem 1rem}\n.qz .muted{font-size:13px;color:var(--text-secondary)}\n.qz .err{font-size:13px;color:var(--text-danger);margin-top:6px}';document.head.appendChild(st);}
const L="ABCDEFGH";
const CONF=[["sure","Sure"],["unsure","Unsure"],["guess","Guessed"]];
const SEL=['--border-accent','--bg-accent','--text-primary'],OK=['--border-success','--bg-success','--text-success'],BAD=['--border-danger','--bg-danger','--text-danger'];
function paint(b,v){if(!v)return;b.style.setProperty('border','1.5px solid var('+v[0]+')','important');b.style.setProperty('background','var('+v[1]+')','important');b.style.setProperty('color','var('+v[2]+')','important');}
let st,restored=false;
const KEY='gntq_'+(function(x){let h=5381;for(let i=0;i<x.length;i++)h=((h<<5)+h+x.charCodeAt(i))|0;return (h>>>0).toString(36);})(JSON.stringify([D.mode,D.title,D.scope,D.mcq,D.cards]));
function save(){if(!st||st.retry)return;try{localStorage.setItem(KEY,JSON.stringify({v:1,at:Date.now(),el:Date.now()-st.t0,s:st}));}catch(e){}}
function load(){try{const r=JSON.parse(localStorage.getItem(KEY)||'null');if(!r||r.v!==1||Date.now()-r.at>14*864e5)return null;return r;}catch(e){return null;}}
function forget(){try{localStorage.removeItem(KEY);}catch(e){}}
function init(mcq,cards,mode,retry){
  st={retry:!!retry,mode:mode,mcq:mcq.map(x=>Object.assign({},x,{pick:null,conf:null,done:false,flag:false})),cards:cards.map(x=>Object.assign({},x,{shown:false,rate:null})),i:0,phase:mcq.length?'mcq':'cards',ci:0,submitted:false,t0:Date.now(),left:(D.minutes||0)*60,err:'',confirm:false};
  if(!retry){const r=load();if(r&&r.s&&r.s.mcq&&r.s.mcq.length===st.mcq.length&&r.s.cards.length===st.cards.length){st=r.s;st.retry=false;st.err='';st.t0=Date.now()-(r.el||0);restored=st.phase!=='summary'&&(st.i>0||st.ci>0||st.mcq.some(q=>q.pick!==null)||st.cards.some(c=>c.rate));}}
  clearInterval(window.__qzT);
  if(st.mode==='mock'&&st.left>0&&!st.submitted&&st.phase==='mcq'){window.__qzT=setInterval(tick,1000);}
  draw();
}
function tick(){if(st.submitted||st.phase!=='mcq'){clearInterval(window.__qzT);return;}st.left--;save();const el=document.getElementById('qzclock');if(el)el.textContent=fmt(st.left);if(st.left<=0){clearInterval(window.__qzT);submitMock();}}
function fmt(s){s=Math.max(0,Math.round(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');}
function h(tag,attrs,kids){const e=document.createElement(tag);if(attrs)for(const k in attrs){if(k==='on')for(const ev in attrs.on)e.addEventListener(ev,attrs.on[ev]);else if(k==='style')e.style.cssText=attrs.style;else if(k==='cls')e.className=attrs.cls;else e.setAttribute(k,attrs[k]);}(kids||[]).forEach(c=>{if(c==null)return;e.appendChild(typeof c==='string'?document.createTextNode(c):c);});return e;}
function btn(label,fn,extra){return h('button',Object.assign({type:'button',on:{click:function(ev){restored=false;fn(ev);}}},extra||{}),[label]);}
function draw(){root.innerHTML='';if(restored){root.appendChild(h('div',{cls:'row',style:'margin:0 0 8px'},[h('span',{cls:'muted'},['Picked up where you left off.']),btn('Start over',()=>{forget();restored=false;init(D.mcq,D.cards,D.mode,false);},{style:'margin-left:auto'})]));}if(st.phase==='mcq')drawMcq();else if(st.phase==='review')drawReview();else if(st.phase==='cards')drawCard();else drawSummary();save();}
function head(left,right){return h('div',{cls:'bar'},[h('span',{style:'font-weight:500;color:var(--text-primary)'},[D.title]),h('span',null,[left]),h('span',{style:'margin-left:auto'},[right||''])]);}
function srcTags(x){return h('div',{cls:'row',style:'margin-top:4px'},[h('span',{cls:'tag'},[x.s+' '+x.l]),x.src?h('span',{cls:'tag'},[/^(variant|untested|new)/i.test(x.src)?x.src:'Past paper, '+x.src]):null]);}
function drawMcq(){
  const x=st.mcq[st.i],n=st.mcq.length,mock=st.mode==='mock';
  const right=mock&&st.left>0?h('span',null,[h('i',{cls:'ti ti-clock','aria-hidden':'true',style:'margin-right:4px'}),h('span',{id:'qzclock'},[fmt(st.left)])]):h('span',null,[score()+' correct']);
  root.appendChild(head('Question '+(st.i+1)+' of '+n,right));
  if(mock){const nav=h('div',{cls:'nav'});st.mcq.forEach((q,k)=>{const b=btn(String(k+1),()=>{st.i=k;st.err='';draw();});if(q.pick!==null)b.style.setProperty('background','var(--bg-neutral)','important');if(q.flag)b.style.setProperty('border','1.5px solid var(--border-warning)','important');if(k===st.i)b.style.setProperty('border','1.5px solid var(--border-accent)','important');nav.appendChild(b);});root.appendChild(nav);}
  const c=h('div',{cls:'card'});
  c.appendChild(h('div',{style:'font-size:16px;margin-bottom:8px'},[x.q]));
  x.o.forEach((o,k)=>{let v=null;if(x.done&&!mock){if(k===x.a)v=OK;else if(k===x.pick)v=BAD;}else if(k===x.pick)v=SEL;
    const b=btn(L[k]+'.  '+o,()=>{if(x.done&&!mock)return;x.pick=k;st.err='';if(mock&&!x.conf)x.conf='sure';draw();},{cls:'opt'});paint(b,v);c.appendChild(b);});
  if(st.err)c.appendChild(h('div',{cls:'err'},[st.err]));
  if(!mock&&!x.done){
    const r=h('div',{cls:'row'},[h('span',{cls:'muted'},['Lock in as:'])]);
    CONF.forEach(([k,lab])=>r.appendChild(btn(lab,()=>{if(x.pick===null){st.err='Pick an answer first';draw();return;}x.conf=k;x.done=true;st.err='';draw();})));
    if(x.h)r.appendChild(btn('Hint',()=>{x.showH=true;draw();},{style:'margin-left:auto'}));
    c.appendChild(r);
    if(x.showH)c.appendChild(h('div',{cls:'muted',style:'margin-top:8px'},['Hint: '+x.h]));
  }
  if(!mock&&x.done){
    const ok=x.pick===x.a;
    c.appendChild(h('div',{style:'margin-top:12px;font-weight:500;color:'+(ok?'var(--text-success)':'var(--text-danger)')},[ok?(x.conf==='sure'?'Correct.':'Correct, but you were '+(x.conf==='guess'?'guessing':'unsure')+', so it stays on your list.'):'Not quite. The answer is '+L[x.a]+'.']));
    c.appendChild(h('div',{style:'margin-top:6px'},[x.e]));
    c.appendChild(srcTags(x));
  }
  if(mock){
    const r=h('div',{cls:'row'},[h('span',{cls:'muted'},['Confidence:'])]);
    CONF.forEach(([k,lab])=>{const b=btn(lab,()=>{x.conf=k;draw();});if(x.conf===k)paint(b,SEL);r.appendChild(b);});
    r.appendChild(btn(x.flag?'Unflag':'Flag',()=>{x.flag=!x.flag;draw();},{style:'margin-left:auto'}));
    c.appendChild(r);
  }
  root.appendChild(c);
  const nr=h('div',{cls:'row'});
  if(mock){
    nr.appendChild(btn('Previous',()=>{if(st.i>0){st.i--;draw();}}));
    if(st.i<n-1)nr.appendChild(btn('Next',()=>{st.i++;st.err='';draw();}));
    const un=st.mcq.filter(q=>q.pick===null).length;
    nr.appendChild(btn(st.confirm?(un+' unanswered. Submit anyway'):'Submit exam',()=>{if(un&&!st.confirm){st.confirm=true;draw();return;}submitMock();},{style:'margin-left:auto'}));
  } else if(x.done){
    nr.appendChild(btn(st.i<n-1?'Next question':'Finish',next,{style:'margin-left:auto'}));
  }
  root.appendChild(nr);
}
function next(){if(st.i<st.mcq.length-1){st.i++;draw();}else{st.phase=st.cards.length?'cards':'summary';draw();}}
function submitMock(){st.submitted=true;clearInterval(window.__qzT);st.mcq.forEach(q=>{q.done=true;});st.used=Math.round((Date.now()-st.t0)/1000);st.phase='review';draw();}
function score(){return st.mcq.filter(q=>q.done&&q.pick===q.a).length;}
function bySubject(){const m={};st.mcq.forEach(q=>{m[q.s]=m[q.s]||[0,0];m[q.s][1]++;if(q.pick===q.a)m[q.s][0]++;});return m;}
function drawReview(){
  const n=st.mcq.length,sc=score();
  root.appendChild(head('Exam submitted',''));
  root.appendChild(metrics([['Score',sc+' / '+n],['Percent',Math.round(100*sc/n)+'%'],['Time',fmt(st.used)]]));
  root.appendChild(subjectBars());
  st.mcq.forEach((q,k)=>{if(q.pick===q.a&&q.conf==='sure')return;const ok=q.pick===q.a;
    const c=h('div',{cls:'card',style:'margin-top:10px'},[h('div',{style:'font-weight:500'},['Q'+(k+1)+'. '+q.q]),
      h('div',{style:'margin-top:6px;color:'+(ok?'var(--text-warning)':'var(--text-danger)')},[q.pick===null?'Not answered.':ok?'Right, but marked '+(q.conf==='guess'?'guessed':'unsure')+'.':'You chose '+L[q.pick]+'. '+q.o[q.pick]+'.']),
      h('div',{style:'margin-top:4px;color:var(--text-success)'},['Answer: '+L[q.a]+'. '+q.o[q.a]]),h('div',{style:'margin-top:6px'},[q.e]),srcTags(q)]);root.appendChild(c);});
  root.appendChild(h('div',{cls:'row'},[btn(st.cards.length?'Continue to SAQ cards':'See summary',()=>{st.phase=st.cards.length?'cards':'summary';draw();},{style:'margin-left:auto'})]));
}
function drawCard(){
  const x=st.cards[st.ci],n=st.cards.length;
  root.appendChild(head('Card '+(st.ci+1)+' of '+n,st.cards.filter(c=>c.rate==='got').length+' got'));
  const c=h('div',{cls:'card',style:'min-height:140px'});
  c.appendChild(h('div',{style:'font-size:16px'},[x.f]));
  if(!x.shown){c.appendChild(h('div',{cls:'muted',style:'margin-top:10px'},['Answer in your head or out loud, then flip.']));c.appendChild(h('div',{cls:'row'},[btn('Show answer',()=>{x.shown=true;draw();})]));}
  else{const ul=h('ul',{style:'margin:10px 0 0;padding-left:20px'});x.b.forEach(p=>ul.appendChild(h('li',null,[p])));c.appendChild(ul);c.appendChild(srcTags(x));
    const r=h('div',{cls:'row'},[h('span',{cls:'muted'},['How did you do?'])]);
    [['got','Got it'],['partly','Partly'],['missed','Missed']].forEach(([k,lab])=>r.appendChild(btn(lab,()=>{x.rate=k;if(st.ci<n-1)st.ci++;else st.phase='summary';draw();})));c.appendChild(r);}
  root.appendChild(c);
}
function metrics(arr){const g=h('div',{style:'display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:12px;margin:8px 0 12px'});arr.forEach(([l,v])=>g.appendChild(h('div',{cls:'met'},[h('div',{cls:'muted'},[l]),h('div',{style:'font-size:22px;font-weight:500'},[v])])));return g;}
function subjectBars(){const m=bySubject(),w=h('div',{style:'margin:4px 0 8px'});Object.keys(m).forEach(s=>{const [a,b]=m[s],p=Math.round(100*a/b);w.appendChild(h('div',{style:'display:flex;align-items:center;gap:10px;font-size:13px;margin:4px 0'},[h('span',{style:'width:130px;color:var(--text-secondary)'},[s]),h('div',{style:'flex:1;height:8px;border-radius:4px;background:var(--bg-neutral);overflow:hidden'},[h('div',{style:'height:100%;width:'+p+'%;background:'+(p>=70?'var(--fill-success)':p>=50?'var(--fill-warning)':'var(--fill-danger)')})]),h('span',{style:'width:60px;text-align:right'},[a+'/'+b])]));});return Object.keys(m).length?w:h('div');}
function resultText(nx){
  const n=st.mcq.length,sc=score(),m=bySubject();
  const tag=q=>q.s+' '+q.l+(q.src?' ['+q.src+']':'');
  const parts=['RESULTS','mode '+st.mode.toUpperCase(),D.scope];
  if(n){parts.push('MCQ '+sc+'/'+n+' ('+Math.round(100*sc/n)+'%)');parts.push('by subject: '+Object.keys(m).map(s=>s+' '+m[s][0]+'/'+m[s][1]).join(', '));
    const w=[],g=[],u=[];st.mcq.forEach((q,k)=>{const id='Q'+(k+1)+' '+tag(q)+' - '+q.t;if(q.pick!==q.a)w.push(id+' (chose '+(q.pick===null?'nothing':L[q.pick])+', answer '+L[q.a]+')');else if(q.conf==='guess')g.push(id);else if(q.conf==='unsure')u.push(id);});
    parts.push('WRONG: '+(w.join('; ')||'none'));parts.push('RIGHT BUT GUESSED: '+(g.join('; ')||'none'));parts.push('RIGHT BUT UNSURE: '+(u.join('; ')||'none'));}
  if(st.cards.length){const r={got:[],partly:[],missed:[]};st.cards.forEach((c,k)=>{if(c.rate)r[c.rate].push('C'+(k+1)+' '+tag(c)+' - '+c.t);});parts.push('CARDS got '+r.got.length+'/'+st.cards.length);parts.push('CARDS PARTLY: '+(r.partly.join('; ')||'none'));parts.push('CARDS MISSED: '+(r.missed.join('; ')||'none'));}
  if(st.used)parts.push('time '+fmt(st.used));
  return parts.join(' | ')+'\nNEXT: '+(nx||'review');
}
function drawSummary(){
  if(!st.used)st.used=Math.round((Date.now()-st.t0)/1000);
  const n=st.mcq.length,sc=score();
  root.appendChild(head('Finished',''));
  const ms=[];if(n){ms.push(['Score',sc+' / '+n]);ms.push(['Percent',Math.round(100*sc/n)+'%']);}
  if(st.cards.length)ms.push(['Cards got',st.cards.filter(c=>c.rate==='got').length+' / '+st.cards.length]);
  ms.push(['Time',fmt(st.used)]);root.appendChild(metrics(ms));
  if(n)root.appendChild(subjectBars());
  const weak=st.mcq.filter(q=>q.pick!==q.a||q.conf!=='sure'),wc=st.cards.filter(c=>c.rate&&c.rate!=='got');
  if(weak.length||wc.length){const ul=h('ul',{style:'margin:4px 0;padding-left:20px;font-size:14px'});weak.forEach(q=>ul.appendChild(h('li',null,[q.t+' ('+q.s+' '+q.l+') - '+(q.pick!==q.a?'wrong':q.conf==='guess'?'guessed':'unsure')])));wc.forEach(c=>ul.appendChild(h('li',null,[c.t+' ('+c.s+' '+c.l+') - card '+c.rate])));root.appendChild(h('div',{cls:'muted',style:'margin-top:8px'},['To review']));root.appendChild(ul);}
  const r=h('div',{cls:'row'});
  if(weak.length||wc.length)r.appendChild(btn('Retry these',()=>{init(weak.map(q=>({s:q.s,l:q.l,t:q.t,src:q.src,q:q.q,o:q.o,a:q.a,h:q.h,e:q.e})),wc.map(c=>({s:c.s,l:c.l,t:c.t,src:c.src,f:c.f,b:c.b})),'quiz',true);}));
  root.appendChild(r);
  const sent=h('span',{cls:'muted'});
  if(typeof sendPrompt==='function'){
    // Sent during the tap that finished the set (Finish, last card, See summary), so it goes straight to the coach.
    if(!st.sent){st.sent=true;sendPrompt(resultText('log only'));}
    root.appendChild(h('div',{cls:'muted',style:'margin-top:10px'},['Results sent to the coach. Pick what is next from the buttons under its reply.']));
    return;
  }
  const go=nx=>{sent.textContent='Copy this into the chat: '+resultText(nx);};
  const n2=h('div',{cls:'row'},[h('span',{cls:'muted'},['Next:'])]);
  const mock=st.mode==='mock';
  (mock?[['Another mock \u2197','another mock, same size and scope, new questions'],['Weak set \u2197','WEAK set of 15 on what I just missed or guessed, plus older weak spots']]:[['10 more \u2197','10 more new questions, same scope'],['20 more \u2197','20 more new questions, same scope'],['30 more \u2197','30 more new questions, same scope'],['Weak set \u2197','WEAK set of 15 on what I just missed or guessed, plus older weak spots']]).forEach(([lab,nx])=>n2.appendChild(btn(lab,()=>go(nx))));
  n2.appendChild(btn('Just review \u2197',()=>go('review'),{style:'margin-left:auto'}));
  n2.appendChild(btn('Menu \u2197',()=>go('menu')));
  root.appendChild(n2);root.appendChild(sent);
}
document.addEventListener('keydown',e=>{if(!st||st.phase!=='mcq'||e.target.tagName==='TEXTAREA'||e.target.tagName==='INPUT')return;const x=st.mcq[st.i],k=e.key.toLowerCase(),idx=L.toLowerCase().indexOf(k);
  if(idx>=0&&idx<x.o.length&&!(x.done&&st.mode!=='mock')){x.pick=idx;st.err='';if(st.mode==='mock'&&!x.conf)x.conf='sure';draw();}
  else if(st.mode!=='mock'&&!x.done&&['1','2','3'].includes(k)){if(x.pick===null){st.err='Pick an answer first';draw();return;}x.conf=CONF[+k-1][0];x.done=true;draw();}
  else if(k==='enter'&&st.mode!=='mock'&&x.done)next();});
init(D.mcq,D.cards,D.mode);
})();
