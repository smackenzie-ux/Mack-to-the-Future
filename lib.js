/* Small helpers that check answers without storing them as readable text.
   This stops casual peeking. It is not real security. */
(function(g){
  function norm(s){ return String(s).toUpperCase().replace(/[−–]/g,'-').replace(/[\s$,.!\-]/g,''); }
  function hash(str,seed){
    let a=0xdeadbeef^seed, b=0x41c6ce57^seed;
    for(let i=0;i<str.length;i++){ const c=str.charCodeAt(i); a=Math.imul(a^c,2654435761); b=Math.imul(b^c,1597334677); }
    a=Math.imul(a^(a>>>16),2246822507)^Math.imul(b^(b>>>13),3266489909);
    b=Math.imul(b^(b>>>16),2246822507)^Math.imul(a^(a>>>13),3266489909);
    return [(a>>>0),(b>>>0)];
  }
  const tag=(id,ans)=>hash(id+'|'+ans,7).map(n=>n.toString(36)).join('');
  function mix(id,ans,codes){ // the same step scrambles and unscrambles
    let s=hash(ans+'|'+id,99)[0];
    return codes.map(c=>{ s=(s+0x6D2B79F5)|0; let t=Math.imul(s^(s>>>15),1|s); t=(t+Math.imul(t^(t>>>7),61|t))^t; return c^(((t^(t>>>14))>>>0)&0xffff); });
  }
  g.Safe={
    tag(id,ans){ return tag(id,norm(ans)); },
    seal(id,ans,data){ const a=norm(ans); return {tag:tag(id,a),box:mix(id,a,[...JSON.stringify(data)].flatMap(ch=>ch.split('').map(x=>x.charCodeAt(0)))).map(n=>n.toString(36)).join('.')}; },
    open(id,ans,sealed){ const a=norm(ans), t=tag(id,a); const hit=[].concat(sealed).find(x=>x.tag===t); return hit?JSON.parse(String.fromCharCode(...mix(id,a,hit.box.split('.').map(x=>parseInt(x,36))))):null; }
  };
})(typeof window==='undefined'?globalThis:window);
