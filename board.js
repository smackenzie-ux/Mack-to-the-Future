/* Team names and the advisory leaderboard. Scores are kept in Ms. Mack's Google Sheet (SHEET_URL in index.html).
   With no SHEET_URL, the game still works and the leaderboard stays hidden. */
window.Board=(function(){
  const URL=window.SHEET_URL||'', LOCKS=window.ROOM.locks.length;
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const RULE='Use your advisor’s last name and your group number, 1 to 4, with no spaces. For example: Rahim1.';
  /* "mr. rahim 1" becomes "Rahim1". Returns '' if it isn't a name and a group number from 1 to 4. */
  function clean(s){
    const m=String(s).trim().replace(/^(ms|mr|mrs|miss|dr|coach)[.\s]+/i,'').replace(/[\s.'’_-]/g,'').match(/^(\p{L}{2,20})0*([1-4])$/u);
    return m?m[1][0].toUpperCase()+m[1].slice(1)+m[2]:'';
  }
  /* Checks the name against the advisor list. Returns {team} to play with, or {error} to show. */
  const LIST=(window.ADVISORS||[]).map(a=>{ const [say,who]=a.split(' ('); return {say,who:who?' for '+who.slice(0,-1):'',id:say.replace(/[^\p{L}]/gu,'')}; });
  function apart(a,b){ // how many letters differ between two spellings
    let row=[...Array(b.length+1).keys()];
    for(let i=1;i<=a.length;i++){ const next=[i]; for(let j=1;j<=b.length;j++) next[j]=Math.min(next[j-1]+1,row[j]+1,row[j-1]+(a[i-1]===b[j-1]?0:1)); row=next; }
    return row[b.length];
  }
  function check(s){
    const team=clean(s); if(!team) return {error:RULE}; if(!LIST.length) return {team};
    const name=team.slice(0,-1).toLowerCase(), group=team.slice(-1), hit=LIST.find(a=>a.id.toLowerCase()===name); if(hit) return {team:hit.id+group};
    const near=LIST.map(a=>({a,d:Math.min(apart(name,a.id.toLowerCase()),...a.say.toLowerCase().split(' ').filter(w=>w.length>3).map(w=>apart(name,w)))})).sort((x,y)=>x.d-y.d), best=near.filter(x=>x.d===near[0].d&&x.d<=2);
    return {error:best.length?`Did you mean ${best.map(x=>x.a.id+group+x.a.who).join(' or ')}?`:`I don’t know that advisor. Use one of these last names: ${LIST.map(a=>a.id).join(', ')}.`};
  }
  function device(){ try{ let d=localStorage.getItem('mack-device'); if(!d){ d=Math.random().toString(36).slice(2,12); localStorage.setItem('mack-device',d); } return d; }catch(e){ return 'none'; } }
  async function ask(url,body){
    const c=new AbortController(), t=setTimeout(()=>c.abort(),12000);
    try{ const r=await fetch(url,{signal:c.signal,...(body?{method:'POST',keepalive:true,body:JSON.stringify(body)}:{})}); return await r.json(); } finally{ clearTimeout(t); }
  }
  /* Resolves to a message if the name can't be used. If the Sheet can't be reached, the team plays anyway. */
  async function join(team){
    if(!URL) return '';
    try{ const r=await Promise.race([ask(URL,{action:'join',team,id:device()}),new Promise(ok=>setTimeout(()=>ok({ok:true}),6000))]);
      if(r.error==='taken') return `${team} is already playing. If that’s your group, press Start again. If not, check your group number.`;
      if(r.error==='advisor') return 'I don’t know that advisor. Check the spelling of the last name.';
    }catch(e){} return '';
  }
  /* Sends the newest score. Anything that doesn't get through is tried again every 20 seconds. */
  let next=null, busy=false;
  function sync(s){ if(!URL) return; next={action:'save',id:device(),...s}; send(); }
  async function send(){
    if(!next||busy) return; busy=true; const now=next;
    try{ const r=await ask(URL,now); if((r.ok||r.error==='advisor'||r.error==='team')&&next===now) next=null; }catch(e){}
    busy=false; if(next&&next!==now) send();
  }
  if(URL) setInterval(send,20000);

  const SAMPLE={ok:true,advisories:[{name:'Mackenzie',score:812,groups:4,escaped:4,secs:1614,pct:88},{name:'Falcon',score:702,groups:4,escaped:3,secs:1702,pct:81},{name:'Oryx',score:528,groups:3,escaped:2,secs:1893,pct:84},{name:'Palm',score:190,groups:2,escaped:0,secs:0,pct:69}],
    teams:[{team:'Mackenzie2',points:206,locks:13,secs:1290,pct:93},{team:'Falcon1',points:200,locks:13,secs:1475,pct:87},{team:'Mackenzie1',points:194,locks:13,secs:1622,pct:82},{team:'Oryx3',points:188,locks:13,secs:1850,pct:88},{team:'Falcon4',points:110,locks:11,secs:0,pct:73}]};
  const clock=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
  let timer;
  function draw(box,d){
    if(!d.advisories.length){ box.innerHTML='<p class="none">No scores yet. The first team to open a lock goes straight to the top.</p>'; return; }
    const top=Math.max(1,d.advisories[0].score);
    box.innerHTML=`<ol class="adv">${d.advisories.map((a,i)=>`<li class="${i?'':'first'}"><b class="rk">${i+1}</b><div><div class="nm"><b>${esc(a.name)}</b><span>${a.score} points</span></div><div class="track"><i style="width:${Math.round(a.score/top*100)}%"></i></div><div class="facts"><span><b>${a.secs?clock(a.secs):'–'}</b> average time</span><span><b>${a.pct}%</b> correct</span><span><b>${a.escaped} of 4</b> groups escaped</span></div></div></li>`).join('')}</ol>
     <h2>Every group</h2><div class="tt"><table><thead><tr><th>Group</th><th>Time</th><th>Correct</th><th>Locks</th><th>Points</th></tr></thead><tbody>${d.teams.map(t=>`<tr><td>${esc(t.team)}</td><td>${t.secs?clock(t.secs):'Still in'}</td><td>${t.pct}%</td><td>${t.locks}/${LOCKS}</td><td>${t.points}</td></tr>`).join('')}</tbody></table></div>`;
  }
  /* sample: made-up scores, for the teacher preview */
  function show(app,back,sample){
    stop(); document.querySelectorAll('.conf').forEach(c=>c.remove());
    app.innerHTML=`<div class="board"><div class="bh"><img src="ms-mack.png" alt="Ms. Mack"><div><h1>Advisory leaderboard</h1><p>${sample?'These are made-up scores, so you can see how it looks.':'Every lock your team opens helps your advisory.'}</p></div>${back?'<button class="btn alt" data-home>Back to the game</button>':''}</div>
     <div class="bx" aria-live="polite"><p class="none">Getting the scores…</p></div>
     <p class="how">Each group earns 10 points a lock, 50 for escaping, and 2 for every minute under 35. An advisory’s score is all 4 groups added together. Only a group’s first escape counts. Times include the penalty for hints. Percent correct is right answers out of all tries.</p></div>`;
    const b=app.querySelector('[data-home]'); if(b) b.onclick=back;
    const box=app.querySelector('.bx');
    if(sample) return draw(box,SAMPLE);
    if(!URL){ box.innerHTML='<p class="none">The leaderboard isn’t turned on yet.</p>'; return; }
    let shown=false; const load=async()=>{ try{ const d=await ask(URL+'?action=board'); if(!d.ok) throw 0; if(box.isConnected){ draw(box,d); shown=true; } }catch(e){ if(!shown&&box.isConnected) box.innerHTML='<p class="none">Couldn’t reach the leaderboard. Trying again soon.</p>'; } };
    load(); timer=setInterval(()=>{ if(!document.hidden) load(); },20000);
  }
  function stop(){ clearInterval(timer); }
  return {on:!!URL,check,join,sync,show,stop};
})();
