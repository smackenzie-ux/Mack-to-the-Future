(function(){
const R=window.ROOM, KEY='escape-ms-mack-v1', app=document.getElementById('app'), dlg=document.getElementById('dlg');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const MACK=['I can hear you guessing.','Bold choice. Wrong choice.','So close. Actually, I have no idea if that was close.','The door and I both say no.','That’s what the last group said. They’re still in here.','Is that your final answer? I hope not.'];
const YAY=['Hey! Who gave you that?','Okay, that was a good one.','I should have made these harder.','Fine. But the door is still locked.','You’ve been paying attention? In MY class?','Beginner’s luck.','I’m not nervous. You’re nervous.'];
const pick=a=>a[Math.floor(Math.random()*a.length)];
let st=load(), timer;
function load(){ try{ return JSON.parse(localStorage.getItem(KEY)); }catch(e){ return null; } }
function save(){ try{ localStorage.setItem(KEY,JSON.stringify(st)); }catch(e){} }
const used=()=>Object.values(st.hints).reduce((a,b)=>a+b,0);
const elapsed=()=>((st.end||Date.now())-st.t0)/1000+used()*R.hintCost;
const clock=s=>{ s=Math.floor(Math.abs(s)); return Math.floor(s/60)+':'+String(s%60).padStart(2,'0'); };
const mack=t=>`<div class="say"><img src="ms-mack.png" alt="Ms. Mack"><p>${esc(t)}</p></div>`;

function start(){
  clearInterval(timer);
  app.innerHTML=`<div class="intro"><div class="copy"><h1>You Shall Not Pass <span>Ms. Mack’s Class</span></h1>
   <p>Ms. Mack locked the classroom door, and nobody gets out until somebody opens it. She’s on her way back to check on you.</p>
   <ul><li>Open ${R.locks.length} locks around the room, in any order. Each one gives you a letter.</li><li>Use the letters to work out the password for the door.</li><li>You have ${R.minutes} minutes. Every hint costs ${R.hintCost} seconds.</li></ul>
   <form class="team"><label>Team name<input type="text" id="team" maxlength="28" autocomplete="off" placeholder="Pick something good"></label><button class="btn big go">Start the clock</button></form></div>
   <div class="portrait"><img src="ms-mack.png" alt="Ms. Mack, smiling"><div class="sign">Nobody leaves my room</div></div></div>`;
  app.querySelector('form').onsubmit=e=>{ e.preventDefault(); st={team:app.querySelector('#team').value.trim()||'The Escapees',t0:Date.now(),solved:{},hints:{},draft:{}}; save(); room('Going somewhere? I don’t think so.'); scrollTo(0,0); };
}

function room(line){
  const n=Object.keys(st.solved).length, all=n===R.locks.length;
  app.innerHTML=`<div class="bar"><div class="time" role="timer" aria-label="Time left"></div><div class="hall" aria-hidden="true"><div class="fill"></div><div class="door"></div><img src="ms-mack.png" alt=""></div><div class="hint-n">${used()} hint${used()===1?'':'s'} used</div></div>
   <div class="scene">${window.SCENE}</div>
   ${mack(line||(all?'Wait. You got all of them?':'Tap anything in my room with a lock on it. I dare you.'))}
   <div class="tray">${R.locks.map(l=>`<span class="tile ${st.solved[l.id]?'on':''}">${st.solved[l.id]?st.solved[l.id].key:'?'}</span>`).join('')}<button class="btn ${all?'go':'alt'}" data-door>${all?'Open the door':`Door: ${n} of ${R.locks.length} letters`}</button></div>
   <div class="locks">${R.locks.map(l=>`<button class="lk ${st.solved[l.id]?'solved':''}" data-k="${l.id}" style="--c:${l.color}"><i></i><span><small>${esc(l.subject)}</small><b>${esc(l.name)}</b><em>${st.solved[l.id]?'Open: letter '+st.solved[l.id].key:'Locked'}</em></span></button>`).join('')}</div>
   <div class="foot"><span>Team: <b>${esc(st.team)}</b></span><span class="rs"><button class="link">Start over</button></span></div>`;
  app.querySelectorAll('.hot').forEach(g=>{ const k=g.dataset.k,l=R.locks.find(x=>x.id===k); g.setAttribute('aria-label',l?`${l.name}, ${st.solved[k]?'open':'locked'}`:'The door'); if(st.solved[k]) g.classList.add('solved'); g.onclick=()=>openLock(k); g.onkeydown=e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); openLock(k); } }; });
  app.querySelectorAll('.bulb').forEach((b,i)=>b.classList.toggle('on',i<n));
  app.querySelectorAll('.lk').forEach(b=>b.onclick=()=>openLock(b.dataset.k));
  app.querySelector('[data-door]').onclick=()=>openLock('door');
  const rs=app.querySelector('.rs'); rs.querySelector('button').onclick=()=>{ rs.innerHTML='This erases your progress. <button class="link" data-y>Yes, start over</button> <button class="link" data-n>Keep playing</button>'; rs.querySelector('[data-y]').onclick=()=>{ st=null; try{localStorage.removeItem(KEY);}catch(e){} start(); }; rs.querySelector('[data-n]').onclick=()=>room(); };
  clearInterval(timer); tick(); timer=setInterval(tick,500);
}
function tick(){
  const left=R.minutes*60-elapsed(), t=app.querySelector('.time'); if(!t) return;
  t.textContent=(left<0?'+':'')+clock(left<0?left:Math.ceil(left)); t.classList.toggle('over',left<0);
  const p=Math.min(1,Math.max(0,1-left/(R.minutes*60))); app.querySelector('.hall img').style.left=`calc(25px + ${p} * (100% - 66px))`; app.querySelector('.hall .fill').style.width=`calc(${p} * (100% - 40px))`;
  if(left<0&&!st.late){ st.late=1; save(); const s=app.querySelector('.say p'); if(s) s.textContent='Time’s up, and I’m at the door. I’ll let you finish, because I’m nice.'; }
}

function prop(p){
  if(!p) return '';
  if(p.kind==='emoji') return `<div class="prop emo">${p.rows.map(r=>`<span>${r[0]}</span><span>${esc(r[1])}</span>`).join('')}</div>`;
  if(p.kind==='list') return `<div class="prop"><ol>${p.items.map(x=>`<li>${esc(x)}</li>`).join('')}</ol></div>`;
  if(p.kind==='elements') return `<div class="prop"><ol>${p.clues.map(x=>`<li>${esc(x)}</li>`).join('')}</ol><div class="els">${p.tiles.map(t=>`<div class="el"><small>${t[2]}</small><b>${t[0]}</b><small>${t[1]}</small></div>`).join('')}</div></div>`;
  if(p.kind==='receipts') return `<div class="prop slips">${p.slips.map(s=>`<div class="slip">${esc(s[0])}<b>${esc(s[1])}</b></div>`).join('')}<div class="slip o"><strong>${esc(p.order[0])}</strong><br>${esc(p.order[1])}<br>${esc(p.order[2])}</div></div>`;
  if(p.kind==='chat') return `<div class="prop"><div class="txts">${p.texts.map(t=>`<div class="txt">${esc(t)}</div>`).join('')}</div><div class="shelf">${p.books.map(b=>`<div class="bk"><span>${esc(b[0])}</span><b>${b[1]}</b></div>`).join('')}</div></div>`;
  return '';
}

/* Each control draws itself into el and returns a function that reads the current answer. */
const controls={
  code(el,L){ el.innerHTML=`<div class="act"><input type="text" aria-label="Your answer" placeholder="${esc(L.placeholder)}" autocomplete="off" autocapitalize="characters" spellcheck="false" ${L.numeric?'inputmode="decimal"':''}><button class="btn go" data-try>Try it</button></div>`; const i=el.querySelector('input'); i.value=st.draft[L.id]||''; i.oninput=()=>{ st.draft[L.id]=i.value; save(); }; return ()=>i.value; },
  order(el,L){ let a=st.draft[L.id]||L.start.slice(); el.innerHTML='<div class="rows"></div><div class="act"><button class="btn go" data-try>Check the order</button></div>'; const box=el.querySelector('.rows');
    const draw=(f)=>{ box.innerHTML=a.map((k,i)=>`<div class="row"><span>${esc(L.items[k])}</span><button class="mv" data-i="${i}" data-d="-1" aria-label="Move up: ${esc(L.items[k])}" ${i?'':'disabled'}>▲</button><button class="mv" data-i="${i}" data-d="1" aria-label="Move down: ${esc(L.items[k])}" ${i<a.length-1?'':'disabled'}>▼</button></div>`).join('');
      box.querySelectorAll('.mv').forEach(b=>b.onclick=()=>{ const i=+b.dataset.i,d=+b.dataset.d,j=i+d; [a[i],a[j]]=[a[j],a[i]]; st.draft[L.id]=a; save(); draw([j,d]); }); if(f){ const b=box.querySelector(`[data-i="${f[0]}"][data-d="${f[1]}"]`); (b.disabled?box.querySelector(`[data-i="${f[0]}"][data-d="${-f[1]}"]`):b).focus(); } }; draw(); return ()=>a.join(''); },
  switches(el,L){ const a=st.draft[L.id]||L.items.map(()=>0); el.innerHTML=`<div class="rows">${L.items.map((t,i)=>`<div class="row"><span id="s${i}">${esc(t)}</span><button class="sw" role="switch" aria-checked="${!!a[i]}" aria-labelledby="s${i}">${a[i]?'ON':'OFF'}</button></div>`).join('')}</div><div class="act"><button class="btn go" data-try>Restore power</button></div>`;
    el.querySelectorAll('.sw').forEach((b,i)=>b.onclick=()=>{ a[i]=a[i]?0:1; b.setAttribute('aria-checked',!!a[i]); b.textContent=a[i]?'ON':'OFF'; st.draft[L.id]=a; save(); }); return ()=>a.join(''); },
  match(el,L){ const a=st.draft[L.id]||L.items.map(()=>''); el.innerHTML=`<div class="rows">${L.items.map((t,i)=>`<div class="row m"><span>${esc(t)}</span><select aria-label="Device for line ${i+1}"><option value="">Choose…</option>${L.choices.map((c,j)=>`<option value="${j}" ${String(a[i])===String(j)?'selected':''}>${c}</option>`).join('')}</select></div>`).join('')}</div><div class="act"><button class="btn go" data-try>Open the clasp</button></div>`;
    el.querySelectorAll('select').forEach((s,i)=>s.onchange=()=>{ a[i]=s.value; st.draft[L.id]=a; save(); }); return ()=>a.every(x=>x!=='')?a.join(''):''; }
};

function shell(title,color,body){
  dlg.style.setProperty('--c',color);
  dlg.innerHTML=`<div class="dh"><h2 id="dlg-title">${esc(title)}</h2><button class="x" aria-label="Close">✕</button></div><div class="db">${body}</div>`;
  dlg.querySelector('.x').onclick=()=>dlg.close(); if(!dlg.open) dlg.showModal(); dlg.scrollTop=0;
}
dlg.addEventListener('click',e=>{ if(e.target===dlg) dlg.close(); });
function wrong(fb,text){ fb.className='fb no'; fb.innerHTML=mack(text); fb.classList.remove('shake'); void fb.offsetWidth; fb.classList.add('shake'); fb.scrollIntoView({block:'nearest'}); }

function openLock(k){
  if(k==='door') return openDoor();
  const L=R.locks.find(x=>x.id===k), s=st.solved[k];
  if(s) return shell(L.name,L.color,`<div class="won"><span class="tile on">${s.key}</span><p>You opened this one. ${esc(s.why)}</p></div>`);
  shell(L.name,L.color,`<p>${esc(L.story)}</p><p class="task">${esc(L.task)}</p>${prop(L.prop)}<div class="ctl"></div><div class="fb" aria-live="polite"></div><div class="hints"></div>`);
  const ctl=dlg.querySelector('.ctl'), fb=dlg.querySelector('.fb'), read=controls[L.type](ctl,L);
  const go=()=>{ const v=read(); if(!v){ return wrong(fb,'You have to answer all of it. Nice try.'); }
    const hit=Safe.open(L.id,v,L.sealed); if(!hit) return wrong(fb,pick(MACK));
    st.solved[k]=hit; delete st.draft[k]; save(); const line=pick(YAY); room(line);
    shell(L.name,'#5BD63A',`<div class="won"><span class="tile on">${hit.key}</span><p><b>Unlocked! You got the letter ${hit.key}.</b><br>${esc(hit.why)}</p></div>${mack(line)}<button class="btn go" data-back>Back to the room</button>`); const b=dlg.querySelector('[data-back]'); b.onclick=()=>dlg.close(); b.focus(); };
  ctl.querySelector('[data-try]').onclick=go; const i=ctl.querySelector('input'); if(i) i.onkeydown=e=>{ if(e.key==='Enter') go(); };
  hints(k,L.hints);
}
function hints(k,list){
  const box=dlg.querySelector('.hints'), n=st.hints[k]||0;
  box.innerHTML=list.slice(0,n).map(h=>`<p class="hint">${esc(h)}</p>`).join('')+(n<list.length?`<button class="link">${n?'Get the big hint':'Get a hint'} (costs ${R.hintCost} seconds)</button>`:'');
  const b=box.querySelector('button'); if(b) b.onclick=()=>{ st.hints[k]=n+1; save(); app.querySelector('.hint-n').textContent=`${used()} hint${used()===1?'':'s'} used`; tick(); hints(k,list); };
}
function openDoor(){
  const n=Object.keys(st.solved).length;
  if(n<R.locks.length) return shell('The door','#FF7A1A',`${mack('This door needs a password, and you don’t have enough letters for it.')}<p>Open the other locks first. You have ${n} of ${R.locks.length} letters.</p>`);
  const letters=R.locks.map(l=>st.solved[l.id].key);
  shell('The door','#FF7A1A',`<p>All ten locks are open. One password left.</p><p class="task">Unscramble the letters into two words, five letters each. It’s something everyone in this room has in common, except Ms. Mack.</p><div class="tray" style="margin-bottom:0">${letters.map(x=>`<span class="tile on">${x}</span>`).join('')}</div><div class="act"><input type="text" aria-label="Door password" placeholder="Two words" autocomplete="off" spellcheck="false"><button class="btn go" data-try>Open the door</button></div><div class="fb" aria-live="polite"></div>`);
  const i=dlg.querySelector('input'), fb=dlg.querySelector('.fb');
  i.oninput=()=>{ const left=i.value.toUpperCase().split(''); dlg.querySelectorAll('.tray .tile').forEach(t=>{ const p=left.indexOf(t.textContent); t.classList.toggle('used',p>=0); if(p>=0) left.splice(p,1); }); };
  const go=()=>{ if(!i.value.trim()) return; if(!Safe.open(R.final.id,i.value,R.final.sealed)) return wrong(fb,'The door doesn’t move. Use every letter once.'); st.end=Date.now(); save(); dlg.close(); end(true); scrollTo(0,0); };
  dlg.querySelector('[data-try]').onclick=go; i.onkeydown=e=>{ if(e.key==='Enter') go(); }; i.focus();
}
function end(party){
  clearInterval(timer); const left=R.minutes*60-elapsed();
  app.innerHTML=`<div class="end"><img src="ms-mack.png" alt="Ms. Mack"><h1>Fine. You shall pass!</h1><p class="d" style="font-size:28px">${esc(st.team)}</p><p>${left>=0?`You got out with ${clock(left)} left. Ms. Mack says she let you win. She did not.`:`You got out ${clock(left)} after time ran out. Ms. Mack held the door for you.`}</p><div class="stats"><div><b>${clock(elapsed())}</b>total time</div><div><b>${used()}</b>hint${used()===1?'':'s'}</div><div><b>${R.locks.length}</b>locks opened</div></div><p>Show this screen to your teacher.</p><button class="btn alt">Play again</button></div>`;
  app.querySelector('.btn').onclick=()=>{ st=null; try{localStorage.removeItem(KEY);}catch(e){} start(); };
  if(party){ const c=document.createElement('div'); c.className='conf'; const cs=['#FF4F9A','#2BD4D9','#7A4DFF','#5BD63A','#FF7A1A']; c.innerHTML=Array.from({length:70},(_,i)=>`<i style="left:${Math.random()*100}%;background:${cs[i%5]};animation-delay:${Math.random()*1.4}s"></i>`).join(''); document.body.append(c); setTimeout(()=>c.remove(),5200); }
}
if(st&&st.end) end(); else if(st&&st.t0) room('Back already? Good. The clock never stopped.'); else start();
})();
