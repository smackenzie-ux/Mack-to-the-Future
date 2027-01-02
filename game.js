(function(){
const FREE_AFTER=3; // wrong tries on one lock before the next hint is free
const R=window.ROOM, KEY='mack-to-the-future-v8', app=document.getElementById('app'), dlg=document.getElementById('dlg');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const MACK=['Nope! I can hear you guessing.','How dare you?','0 points. The lock and I both say no.','So close. Actually, I have no idea if that was close.','Not it. Touch grass and retry.','That’s what the last group said. They’re still in here.'];
const YAY=['You cooked!','Locked in!','Ate and left no crumbs!','Main character energy!','You’re off the charts!','Okay, that was a good one.','I should have made these harder.'];
const pick=a=>a[Math.floor(Math.random()*a.length)];
/* Teacher preview: opens only from the private link. It never touches a student's saved game. */
const PV=(()=>{ const m=location.hash.match(/^#teacher=(\w+)$/); const key=m&&Safe.open('teacher',m[1],R.teacher); return key?{key,i:0}:null; })();
let st=PV?null:load(), timer, carry=null; // carry: starting over doesn't erase a team's off-the-tab count
function load(){ try{ return JSON.parse(localStorage.getItem(KEY)); }catch(e){ return null; } }
function report(){ if(!PV&&st) Board.sync({team:st.team,locks:Object.keys(st.solved).length,hints:used(),wrong:wrongs(),left:st.left||0,away:st.away||0,escaped:!!st.end,secs:Math.round(elapsed())}); }
function wipe(){ if(PV) return; try{ localStorage.removeItem(KEY); }catch(e){} }
function save(){ if(PV) return; try{ localStorage.setItem(KEY,JSON.stringify(st)); }catch(e){} }
const shown=k=>(st.hints[k]||0)+((st.free||{})[k]||0);
const used=()=>Object.values(st.hints).reduce((a,b)=>a+b,0);
const elapsed=()=>((st.end||Date.now())-st.t0)/1000+used()*R.hintCost;
const wrongs=()=>Object.values(st.wrong).reduce((a,b)=>a+b,0);
const placeDone=p=>p.locks.every(k=>st.solved[k]);
const isOpen=i=>!!PV||R.places.slice(0,i).every(placeDone);
const Sound=(()=>{ let c,on=true; try{ on=localStorage.getItem('mack-sound')!=='off'; }catch(e){}
  const tone=(f,t,d,type,v)=>{ const o=c.createOscillator(),g=c.createGain(),n=c.currentTime+t; o.type=type; o.frequency.value=f; g.gain.setValueAtTime(.0001,n); g.gain.exponentialRampToValueAtTime(v,n+.015); g.gain.exponentialRampToValueAtTime(.0001,n+d); o.connect(g); g.connect(c.destination); o.start(n); o.stop(n+d+.05); };
  const tunes={ok:[[523,0],[659,.08],[784,.16],[1047,.24]],no:[[196,0],[165,.16]],door:[[392,0],[523,.12],[659,.24],[784,.36],[1047,.5]],win:[[523,0],[659,.12],[784,.24],[1047,.36],[784,.52],[1047,.64],[1319,.8]]};
  return {get on(){ return on; },toggle(){ on=!on; try{ localStorage.setItem('mack-sound',on?'on':'off'); }catch(e){} this.play('ok'); },play(k){ if(!on) return; try{ c=c||new (window.AudioContext||window.webkitAudioContext)(); if(c.state==='suspended') c.resume(); tunes[k].forEach(([f,t])=>tone(f,t,.24,k==='no'?'sawtooth':'triangle',k==='no'?.05:.12)); }catch(e){} }}; })();
const clock=s=>{ s=Math.floor(Math.abs(s)); return Math.floor(s/60)+':'+String(s%60).padStart(2,'0'); };
const mack=t=>`<div class="say"><img src="ms-mack.png" alt="Ms. Mack"><p>${esc(t)}</p></div>`;

function start(){
  clearInterval(timer);
  app.innerHTML=`<div class="intro"><div class="copy"><h1>Mack to <span>the Future</span></h1>
   <p>Ms. Mack has decided that advisory lasts forever. Your only way out is the time machine hidden in her secret lab. Find it, and take it to your future before she catches you.</p>
   <ul><li>Split your advisory into 4 groups. Your team name is your advisor’s last name plus your group number. In Mr. Rahim’s advisory, group 1 is <b>Rahim1</b> and group 2 is <b>Rahim2</b>.</li>${Board.on?'<li>Every lock you open earns points for your advisory on the leaderboard. You’ll see how everyone did when you escape.</li>':''}<li>Get through three places. Open every lock in one to reach the next.</li><li>Look at everything. Some clues are for a lock somewhere else, so keep scrap paper handy.</li><li>Each lock gives you a letter. The letters set the time machine.</li><li>Every hint costs ${R.hintCost} seconds. After ${FREE_AFTER} wrong tries on a lock, you get one free.</li><li><b>Stay on this tab.</b> The game counts every time you leave it, and Ms. Mack can see the count.</li></ul>
   <form class="team"><label>Team name<input type="text" id="team" maxlength="28" autocomplete="off" placeholder="Rahim1" autocapitalize="words" spellcheck="false" aria-describedby="terr"></label><label class="lim">Time limit<select id="mins">${[20,30,35,40].map(m=>`<option value="${m}" ${m===R.minutes?'selected':''}>${m} minutes</option>`).join('')}<option value="0">No limit</option></select></label><button class="btn big go">Start the clock</button><p class="terr" id="terr" role="alert"></p></form></div>
   <div class="portrait"><img src="ms-mack.png" alt="Ms. Mack, smiling"><div class="sign">Advisory is forever</div></div></div>`;
  let asked=''; app.querySelector('form').onsubmit=async e=>{ e.preventDefault(); if(PV) return PV.show(1);
    const {team,error}=Board.check(app.querySelector('#team').value), say=t=>{ app.querySelector('#terr').textContent=t; app.querySelector('#team').focus(); }; if(error) return say(error);
    const go=app.querySelector('.go'), mins=+app.querySelector('#mins').value; go.disabled=true; go.textContent='Checking…'; const no=asked===team?'':await Board.join(team); asked=team; if(!go.isConnected) return; if(no){ go.disabled=false; go.textContent='Start the clock'; return say(no); }
    st={team,mins,place:0,t0:Date.now(),solved:{},hints:{},wrong:{},draft:{}}; if(carry&&carry.team===team){ st.left=carry.left||0; st.away=carry.away||0; } save(); Sound.play('door'); room(); scrollTo(0,0); };
}

function room(line){
  const P=R.places[st.place], here=P.locks.map(k=>R.locks.find(l=>l.id===k)), n=P.locks.filter(k=>st.solved[k]).length, solved=placeDone(P), all=!!PV||solved, last=st.place===R.places.length-1;
  app.innerHTML=`<div class="bar"><div class="time" role="timer" aria-label="Time"></div><div class="hall" aria-hidden="true"><div class="fill"></div><div class="door"></div><img src="ms-mack.png" alt=""></div><div class="hint-n">${used()} hint${used()===1?'':'s'} used</div><button class="snd" aria-pressed="${Sound.on}">${Sound.on?'🔊':'🔇'}<span class="vh"> Sound</span></button></div>
   <nav class="places" aria-label="Places">${R.places.map((p,i)=>`<button ${isOpen(i)?'':'disabled'} ${i===st.place?'aria-current="true"':''} data-p="${i}">${isOpen(i)?esc(p.name):'🔒 ???'}</button>`).join('')}</nav>
   <div class="scene ${all?'ready':''}">${window.SCENES[P.id]}</div>
   ${mack(line||(solved?(last?'Step away from the time machine.':'Wait. You got all of those?'):P.say))}
   <div class="tray">${R.places.map(p=>`<span class="grp">${p.locks.map(k=>`<span class="tile ${st.solved[k]?'on':''}">${st.solved[k]?st.solved[k].key:'?'}</span>`).join('')}</span>`).join('')}<button class="btn ${all?'go':'alt'}" data-door>${all?(last?'Start the time machine':'Go to '+esc(R.places[st.place+1].name.replace(/^The /,'the '))):`${esc(P.next)}: ${n} of ${P.locks.length} locks`}</button></div>
   <div class="locks n${here.length}">${here.map(l=>`<button class="lk ${st.solved[l.id]?'solved':''}" data-k="${l.id}" style="--c:${l.color}"><i></i><span><small>${esc(l.subject)}</small><b>${esc(l.name)}</b><em>${st.solved[l.id]?'Open: letter '+st.solved[l.id].key:'Locked'}</em></span></button>`).join('')}</div>
   <div class="foot"><span>Team: <b>${esc(st.team)}</b></span><span class="rs"><button class="link">Start over</button></span></div>`;
  app.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>travel(+b.dataset.p));
  app.querySelector('.snd').onclick=e=>{ Sound.toggle(); const b=e.currentTarget; b.setAttribute('aria-pressed',Sound.on); b.firstChild.textContent=Sound.on?'🔊':'🔇'; };
  app.querySelectorAll('.hot').forEach(g=>{ const k=g.dataset.k,l=R.locks.find(x=>x.id===k); g.setAttribute('aria-label',l?`${l.name}, ${st.solved[k]?'open':'locked'}`:k==='note'?R.note.name:P.next); if(st.solved[k]) g.classList.add('solved'); g.onclick=()=>openLock(k); g.onkeydown=e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); openLock(k); } }; });
  app.querySelectorAll('.bulb').forEach((b,i)=>b.classList.toggle('on',i<(last?Object.keys(st.solved).length:n)));
  const lab=app.querySelector('.door .lbl'); if(lab&&all) lab.textContent='OPEN';
  app.querySelectorAll('.lk').forEach(b=>b.onclick=()=>openLock(b.dataset.k));
  app.querySelector('[data-door]').onclick=()=>openLock('door');
  const rs=app.querySelector('.rs'); rs.querySelector('button').onclick=()=>{ rs.innerHTML='This erases your progress. <button class="link" data-y>Yes, start over</button> <button class="link" data-n>Keep playing</button>'; rs.querySelector('[data-y]').onclick=()=>{ carry=PV?null:st; st=null; wipe(); start(); }; rs.querySelector('[data-n]').onclick=()=>room(); };
  clearInterval(timer); tick(); timer=setInterval(tick,500);
}
function travel(i){ if(PV) return PV.show(PV.steps.findIndex(x=>x[1]===i&&!x[2])); if(!isOpen(i)) return; st.place=i; save(); room(); scrollTo(0,0); }
function tick(){
  const t=app.querySelector('.time'); if(!t) return; if(!st.mins){ t.textContent=clock(elapsed()); app.querySelector('.hall').style.visibility='hidden'; return; }
  const left=st.mins*60-elapsed();
  t.textContent=(left<0?'+':'')+clock(left<0?left:Math.ceil(left)); t.classList.toggle('over',left<0);
  const p=Math.min(1,Math.max(0,1-left/(st.mins*60))); app.querySelector('.hall img').style.left=`calc(25px + ${p} * (100% - 66px))`; app.querySelector('.hall .fill').style.width=`calc(${p} * (100% - 40px))`;
  if(left<0&&!st.late){ st.late=1; save(); const s=app.querySelector('.say p'); if(s) s.textContent='Time’s up, and I’m right behind you. I’ll let you finish, because I’m nice.'; Sound.play('no'); }
}

function prop(p){
  if(!p) return '';
  if(p.kind==='emoji') return `<div class="prop emo">${p.rows.map(r=>`<span>${r[0]}</span><span>${esc(r[1])}</span>`).join('')}</div>`;
  if(p.kind==='list') return `<div class="prop"><ol ${p.letters?'type="A"':''}>${p.items.map(x=>`<li>${esc(x)}</li>`).join('')}</ol></div>`;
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
  switches(el,L){ const a=st.draft[L.id]||L.items.map(()=>0); el.innerHTML=`<div class="rows">${L.items.map((t,i)=>`<div class="row"><span id="s${i}">${esc(t)}</span><button class="sw" role="switch" aria-checked="${!!a[i]}" aria-labelledby="s${i}">${a[i]?'ON':'OFF'}</button></div>`).join('')}</div><div class="act"><button class="btn go" data-try>${esc(L.submit)}</button></div>`;
    el.querySelectorAll('.sw').forEach((b,i)=>b.onclick=()=>{ a[i]=a[i]?0:1; b.setAttribute('aria-checked',!!a[i]); b.textContent=a[i]?'ON':'OFF'; st.draft[L.id]=a; save(); }); return ()=>a.join(''); },
  match(el,L){ const a=st.draft[L.id]||L.items.map(()=>''); el.innerHTML=`<div class="rows">${L.items.map((t,i)=>`<div class="row m">${L.flags?`<span class="flag" role="img" aria-label="${esc(t)}">${L.flags[i]}</span>`:`<span>${esc(t)}</span>`}<select aria-label="${L.flags?'Country for flag':'Answer for line'} ${i+1}"><option value="">Choose…</option>${L.choices.map((c,j)=>`<option value="${j}" ${String(a[i])===String(j)?'selected':''}>${c}</option>`).join('')}</select></div>`).join('')}</div><div class="act"><button class="btn go" data-try>${esc(L.submit)}</button></div>`;
    el.querySelectorAll('select').forEach((s,i)=>s.onchange=()=>{ a[i]=s.value; st.draft[L.id]=a; save(); }); return ()=>a.every(x=>x!=='')?a.join(''):''; }
};

function shell(title,color,body){
  dlg.style.setProperty('--c',color);
  dlg.innerHTML=`<div class="dh"><h2 id="dlg-title">${esc(title)}</h2><button class="x" aria-label="Close">✕</button></div><div class="db">${body}</div>`;
  dlg.querySelector('.x').onclick=()=>dlg.close(); if(!dlg.open){ if(PV) dlg.show(); else dlg.showModal(); } dlg.scrollTop=0;
}
dlg.addEventListener('click',e=>{ if(e.target===dlg) dlg.close(); });
function wrong(fb,text,k){ if(k){ st.wrong[k]=(st.wrong[k]||0)+1; save(); } Sound.play('no'); fb.className='fb no'; fb.innerHTML=mack(text); fb.classList.remove('shake'); void fb.offsetWidth; fb.classList.add('shake'); fb.scrollIntoView({block:'nearest'});
  const L=!PV&&R.locks.find(l=>l.id===k); if(L&&st.wrong[k]===FREE_AFTER&&shown(k)<L.hints.length){ (st.free=st.free||{})[k]=1; save(); hints(k,L.hints,true); dlg.querySelector('.hints').scrollIntoView({block:'nearest'}); } }

function openLock(k){
  if(PV&&PV.steps[PV.i][2]!==k){ // in the preview, every click moves the preview along, and no door is locked
    if(k==='door'&&st.place<R.places.length-1) return travel(st.place+1);
    return PV.show(PV.steps.findIndex(x=>x[2]===k)); }
  if(k==='door') return openDoor(); if(k==='note') return shell(R.note.name,'#8A97B8',`<p>Under a banana peel, there’s a crumpled note in Ms. Mack’s handwriting.</p><div class="sticky">${R.note.lines.map((x,i)=>i?`<li>${esc(x)}</li>`:`<b>${esc(x)}</b>`).join('')}</div><p>You may want to write this down.</p>`);
  const L=R.locks.find(x=>x.id===k), s=st.solved[k];
  if(s&&!PV) return shell(L.name,L.color,`<div class="won"><span class="tile on">${s.key}</span><p>You opened this one. ${esc(s.why)}</p></div>`);
  shell(L.name,L.color,`<p>${esc(L.story)}</p><p class="task">${esc(L.task)}</p>${prop(L.prop)}<div class="ctl"></div><div class="fb" aria-live="polite"></div><div class="hints"></div>`);
  const ctl=dlg.querySelector('.ctl'), fb=dlg.querySelector('.fb'), read=controls[L.type](ctl,L);
  const go=()=>{ const v=read(); if(!v){ return wrong(fb,'You have to answer all of it. Nice try.'); }
    const hit=Safe.open(L.id,v,L.sealed); if(!hit){ const trap=L.traps&&Safe.open(L.id+'-trap',v,L.traps); if(trap) return wrong(fb,trap,k);
      if(L.slots){ const c=[...v].filter((x,i)=>Safe.tag(L.id+i,x)===L.slots[i]).length; return wrong(fb,`${c} out of ${L.slots.length} right. ${c>=L.slots.length-2?'I’m getting nervous.':'I’m not worried at all.'}`,k); }
      return wrong(fb,pick(MACK),k); }
    st.solved[k]=hit; delete st.draft[k]; save(); report(); const line=pick(YAY), done=placeDone(R.places[st.place]); room(line); Sound.play(done?'door':'ok'); confetti(24);
    shell(L.name,'#5BD63A',`<div class="won"><span class="tile on">${hit.key}</span><p><b>Unlocked! You got the letter ${hit.key}.</b><br>${esc(hit.why)}</p></div>${mack(line)}<button class="btn go" data-back>${done?'See what opened':'Keep looking'}</button>`); const b=dlg.querySelector('[data-back]'); b.onclick=()=>dlg.close(); b.focus(); };
  ctl.querySelector('[data-try]').onclick=go; const i=ctl.querySelector('input'); if(i) i.onkeydown=e=>{ if(e.key==='Enter') go(); };
  if(PV) return teach(k,L); hints(k,L.hints);
}
function hints(k,list,free){
  const box=dlg.querySelector('.hints'), n=shown(k);
  box.innerHTML=list.slice(0,n).map((h,i)=>`<p class="hint">${free&&i===n-1?'<b>This one’s free.</b> ':''}${esc(h)}</p>`).join('')+(n<list.length?`<button class="link">${n?'Get the big hint':'Get a hint'} (costs ${R.hintCost} seconds)</button>`:'');
  const b=box.querySelector('button'); if(b) b.onclick=()=>{ st.hints[k]=(st.hints[k]||0)+1; save(); app.querySelector('.hint-n').textContent=`${used()} hint${used()===1?'':'s'} used`; tick(); hints(k,list); };
}
function openDoor(){
  const P=R.places[st.place], left=P.locks.filter(k=>!st.solved[k]).length;
  if(left) return shell(P.next,'#FF7A1A',`${mack('Absolutely not.')}<p>It won’t open until every lock in here does. You have ${left} left.</p>`);
  if(st.place<R.places.length-1){ Sound.play('door'); return travel(st.place+1); }
  const letters=R.locks.map(l=>st.solved[l.id].key).sort((a,b)=>'TYINAOUDGR'.indexOf(a)-'TYINAOUDGR'.indexOf(b));
  shell(P.next,'#7A4DFF',`<p>The time machine hums. The screen says: <b>ENTER DESTINATION</b>.</p><p class="task">Use every letter once to spell two words. The first has ten letters and the second has three. It’s in your future, and even Ms. Mack can’t keep you once it comes.</p><p class="blanks" role="img" aria-label="The first word starts with G. The second word starts with D."><span>G${' _'.repeat(9)}</span><span>D${' _'.repeat(2)}</span></p><div class="tray" style="margin-bottom:0">${letters.map(x=>`<span class="tile on">${x}</span>`).join('')}</div><div class="act"><input type="text" aria-label="Destination" placeholder="Two words" autocomplete="off" spellcheck="false"><button class="btn go" data-try>Go to the future</button></div><div class="fb" aria-live="polite"></div>`);
  if(PV) dlg.querySelector('.db').insertAdjacentHTML('beforeend',`<div class="tkey"><b>Answer</b><p>${esc(PV.key.door)}</p></div>`);
  const i=dlg.querySelector('input'), fb=dlg.querySelector('.fb');
  i.oninput=()=>{ const left=i.value.toUpperCase().split(''); dlg.querySelectorAll('.tray .tile').forEach(t=>{ const p=left.indexOf(t.textContent); t.classList.toggle('used',p>=0); if(p>=0) left.splice(p,1); }); };
  const go=()=>{ if(!i.value.trim()) return; if(!Safe.open(R.final.id,i.value,R.final.sealed)) return wrong(fb,(st.wrong.door||0)<2?'The time machine burps and does nothing. Use every letter once.':'Fine, a clue. People wear square hats that day, and then they throw them.','door'); st.end=Date.now(); save(); report(); dlg.close(); Sound.play('win'); end(true); scrollTo(0,0); };
  dlg.querySelector('[data-try]').onclick=go; i.onkeydown=e=>{ if(e.key==='Enter') go(); }; i.focus();
}
function end(party){
  clearInterval(timer); const left=st.mins*60-elapsed();
  app.innerHTML=`<div class="end"><img src="ms-mack.png" alt="Ms. Mack"><h1>You made it to the future!</h1><p>This certifies that</p><p class="d team-n">${esc(st.team)}</p><p>escaped advisory and landed safely at graduation. ${!st.mins?'':left>=0?`They had ${clock(left)} left. Ms. Mack says she let them win. She did not.`:`They were ${clock(left)} late. Ms. Mack held the time machine for them.`}</p><div class="stats"><div><b>${clock(elapsed())}</b>total time</div><div><b>${used()}</b>hint${used()===1?'':'s'}</div><div><b>${wrongs()}</b>wrong ${wrongs()===1?'try':'tries'}</div><div><b>${st.left||0}</b>${st.left===1?'time':'times'} off the tab</div></div><p>${new Date(st.end).toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'})}. Show this screen to your teacher.</p>${Board.on?'<a class="btn go" href="#leaderboard">See how other advisories did</a> ':''}<button class="btn alt">Play again</button></div>`;
  app.querySelector('.end .btn.alt').onclick=()=>{ st=null; wipe(); start(); };
  if(party) confetti(80);
}
function confetti(n){ const c=document.createElement('div'), cs=['#FF4F9A','#2BD4D9','#7A4DFF','#5BD63A','#FF7A1A']; c.className='conf'; c.innerHTML=Array.from({length:n},(_,i)=>`<i style="left:${Math.random()*100}%;background:${cs[i%5]};animation-delay:${Math.random()*(n>50?1.4:.4)}s"></i>`).join(''); (dlg.open?dlg:document.body).append(c); setTimeout(()=>c.remove(),5200); }

function teach(k,L){ const t=PV.key[k];
  dlg.querySelector('.hints').innerHTML=`<div class="tkey"><b>Answer</b><p>${esc(t.a).replace(/\n/g,'<br>')}</p><b>Why</b><p>${esc(t.why)}</p><b>Letter</b><p>${t.key}</p><b>Hints students can buy</b><ol>${L.hints.map(h=>`<li>${esc(h)}</li>`).join('')}</ol></div>`; }
function preview(){
  const steps=[['Start screen']]; R.places.forEach((p,i)=>{ steps.push([p.name,i]); if(!i) steps.push([R.note.name,i,'note']); p.locks.forEach(k=>steps.push([R.locks.find(l=>l.id===k).name,i,k])); }); steps.push([R.places[R.places.length-1].next,R.places.length-1,'door'],['Ending'],['Leaderboard']);
  const bar=document.createElement('div'); bar.className='pvbar'; bar.innerHTML=`<b>Teacher preview</b><button class="btn alt" data-b>Back</button><select aria-label="Jump to a screen">${steps.map((x,i)=>`<option value="${i}">${i+1} of ${steps.length}: ${esc(x[0])}</option>`).join('')}</select><button class="btn go" data-n>Next</button>`;
  document.body.append(bar); document.body.classList.add('pv');
  PV.steps=steps;
  const sel=bar.querySelector('select'), back=bar.querySelector('[data-b]'), next=bar.querySelector('[data-n]');
  PV.show=i=>{ i=Math.max(0,Math.min(steps.length-1,i)); PV.i=i; sel.value=i; back.disabled=!i; next.disabled=i===steps.length-1; if(dlg.open) dlg.close(); scrollTo(0,0);
    if(!i){ st=null; return start(); }
    const done={}; steps.slice(0,i).forEach(x=>{ const t=x[2]&&PV.key[x[2]]; if(t&&t.key) done[x[2]]=t; });
    st={team:'Teacher preview',mins:R.minutes,place:steps[i][1]||0,t0:Date.now(),solved:done,hints:{},wrong:{},draft:{}};
    if(i===steps.length-1){ clearInterval(timer); return Board.show(app,null,true); }
    if(i===steps.length-2){ st.end=Date.now(); return end(true); }
    room(); if(steps[i][2]) openLock(steps[i][2]); };
  back.onclick=()=>PV.show(PV.i-1); next.onclick=()=>PV.show(PV.i+1); sel.onchange=()=>PV.show(+sel.value); PV.show(0);
}
/* Counts every time a team leaves the game's tab. Less than 3 seconds away, or a page reload, doesn't count. */
function leave(){ if(PV||!st||!st.t0||st.end||st.gone) return; st.gone=Date.now(); st.left=(st.left||0)+1; save(); report(); }
function back(){
  if(PV||!st||!st.gone) return; const secs=Math.round((Date.now()-st.gone)/1000); st.gone=0;
  if(secs<3) st.left--; else st.away=(st.away||0)+secs; save(); report(); if(secs<3) return;
  const d=document.createElement('div'); d.className='caught'; d.setAttribute('role','status');
  d.innerHTML=mack(`I saw that. You left for ${secs<60?secs+' seconds':clock(secs)+' minutes'}. ${st.left===1?'That’s one time.':`That’s ${st.left} times now.`} I’m keeping count.`);
  (dlg.open?dlg:document.body).append(d); Sound.play('no'); setTimeout(()=>d.remove(),7000);
}
function home(){
  Board.stop(); if(dlg.open) dlg.close();
  if(location.hash==='#leaderboard'){ clearInterval(timer); scrollTo(0,0); return Board.show(app,()=>{ location.hash=''; }); }
  if(st&&st.end) end(); else if(st&&st.t0) room('Back already? Good. The clock never stopped.'); else start();
}
if(PV) preview(); else { addEventListener('hashchange',home); document.addEventListener('visibilitychange',()=>document.hidden?leave():back()); if(st&&st.t0) report(); home(); back(); }
})();
