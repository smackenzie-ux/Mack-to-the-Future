/* The three places. Every <g class="hot" data-k="..."> opens the lock with that id. */
window.SCENES=(function(){
  const I='#23104A';
  const hot=(k,inner,bx,by)=>`<g class="hot" data-k="${k}" tabindex="0" role="button">${inner}<g class="badge" transform="translate(${bx} ${by})"><circle r="17"/><path class="shut" d="M-5 -1v-4a5 5 0 0 1 10 0v4M-8 -1h16v10h-16z"/><path class="done" d="M-7 0l5 6 9-11"/></g></g>`;
  const r=(x,y,w,h,f,rx=6,e='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${e}/>`;
  const O={}; let g='';
  // lockers
  g=''; ['#2F6BFF','#FFD93B','#2F6BFF'].forEach((c,i)=>{ const x=28+i*58; g+=r(x,130,58,300,c,3)+`<path d="M${x+16} 156h26M${x+16} 168h26M${x+16} 180h26" stroke-width="3"/>`; });
  g+=`<circle cx="115" cy="285" r="19" fill="#fff"/><path d="M115 285v-12" /><circle cx="57" cy="285" r="6" fill="#fff"/><circle cx="173" cy="285" r="6" fill="#fff"/>`+r(92,205,46,26,'#fff',4)+`<text x="115" y="224">214</text>`;
  O.locker=hot('locker',g,190,140);
  // phone caddy
  g=r(236,96,124,146,'#FF4F9A'); for(let y=0;y<2;y++)for(let x=0;x<3;x++){ const px=248+x*36,py=112+y*64; g+=r(px+3,py-6,22,38,['#23104A','#7A4DFF','#fff','#5BD63A','#FF7A1A','#23104A'][y*3+x],4,'stroke-width="3"')+r(px-1,py+14,30,34,'#FFB8D9',3,'stroke-width="3"'); }
  O.phones=hot('phones',g,360,100);
  // flag poster
  g=r(388,84,124,132,'#fff')+`<text x="450" y="111">FLAGS</text>`;
  [['#fff','<circle cx="16" cy="11" r="6" fill="#BC002D"/>'],['#009B3A','<path d="M0 0l32 22M32 0L0 22" stroke="#FED100" stroke-width="5"/>'],['#DA291C','<path d="M16 5v12M10 11h12" stroke="#fff" stroke-width="4"/>'],
   ['#2F6BFF','<path d="M0 7h32M0 15h32" stroke="#fff" stroke-width="4"/>'],['#FFD93B','<path d="M0 0h11v22H0z" fill="#23104A"/><path d="M21 0h11v22H21z" fill="#E5383B"/>'],['#FF7A1A','<path d="M0 11h32" stroke="#fff" stroke-width="8"/>'],
   ['#5BD63A','<circle cx="16" cy="11" r="6" fill="#FFD93B"/>'],['#E5383B','<path d="M0 0l14 11L0 22z" fill="#FFD93B"/>'],['#7A4DFF','<path d="M11 0v22M0 11h32" stroke="#fff" stroke-width="4"/>']]
   .forEach(([f,e],i)=>{ g+=`<g transform="translate(${397+(i%3)*37} ${121+Math.floor(i/3)*30})"><g stroke="none">${r(0,0,32,22,f,0)}${e}</g>${r(0,0,32,22,'none',2,'stroke-width="2.5"')}</g>`; });
  O.poster=hot('poster',g,512,90);
  // bookshelf
  g=r(232,268,136,170,'#B0561F'); [[278,['#FF4F9A','#FFD93B','#2F6BFF','#5BD63A','#fff','#7A4DFF']],[354,['#5BD63A','#FF7A1A','#fff','#00A2E0','#FFD93B','#FF4F9A']]].forEach(([y,c])=>{ g+=r(242,y,116,68,'#6E2F0C',2); c.forEach((f,i)=>{ const h=48+(i*7)%16; g+=r(245+i*18,y+68-h,17,h,f,2,'stroke-width="3"'); }); });
  O.books=hot('books',g,368,270);
  // snack cart
  g='<g transform="translate(0 22)">'+`<path d="M400 300h108" stroke-width="9"/><path d="M400 300v-34M508 300v-34"/>`+`<path d="M392 266h124l-10-26h-104z" fill="#FFD93B"/>`+r(396,320,116,86,'#F0382B')+`<circle cx="422" cy="418" r="12" fill="#fff"/><circle cx="486" cy="418" r="12" fill="#fff"/><path d="M416 284h20l-3 36h-14z" fill="#C98BFF"/><path d="M427 284l7-14"/><path d="M446 296h18l-3 24h-12z" fill="#fff"/><path d="M449 296v-12M455 296v-15M461 296v-12" stroke="#FFD93B" stroke-width="5"/><path d="M474 318l12-30 13 30z" fill="#FFB02E"/><circle cx="486" cy="309" r="2"/><text x="454" y="370" style="fill:#fff">SNACKS</text>`+'</g>';
  O.snacks=hot('snacks',g,512,272);
  // constitution
  g=`<path d="M744 100q-12 0-12 13t12 13h4v118h100v-118h6q12 0 12-13t-12-13z" fill="#FFF1C9"/><text x="800" y="150" style="font-size:16px">World</text><text x="800" y="168" style="font-size:16px">Leaders</text><path d="M764 186h70M764 200h70M764 214h44" stroke-width="3"/><path d="M814 226l8-12 12 6" stroke="#3B3FD8"/>`;
  O.leaders=hot('leaders',g,860,96);
  // globe
  g=r(748,366,110,72,'#FFD93B')+`<path d="M768 366h70M803 366v-14"/><path d="M803 252a50 50 0 0 1 0 100" fill="none" stroke-width="6"/><circle cx="800" cy="302" r="41" fill="#2F9BFF"/><path d="M778 276q16-10 24 2t-6 18-6 18q-18-6-22-20zM814 296q14-6 20 4t-10 26q-14-8-10-30z" fill="#5BD63A" stroke-width="3"/>`;
  O.globe=hot('globe',g,852,262);
  // tv
  g=r(888,100,196,124,'#23104A',10)+r(900,111,172,100,'#7A4DFF',4)+`<g stroke-width="3">`+[['#FF4F9A',30],['#FFD93B',90],['#5BD63A',58],['#fff',120]].map(([c,w],i)=>r(912,121+i*21,w+24,14,c,3)).join('')+`</g><path d="M1050 130v60M1050 130l-8 10M1050 130l8 10M1050 190l-8-10M1050 190l8-10" stroke="#fff"/>`;
  O.tv=hot('tv',g,1084,104);
  // breaker
  g=r(1108,150,74,130,'#C9D3E6'); for(let y=0;y<4;y++)for(let x=0;x<2;x++) g+=r(1118+x*30,162+y*28,24,18,(x+y)%3?'#fff':'#5BD63A',3,'stroke-width="3"'); g+=`<path d="M1145 280v150" stroke-width="7"/>`;
  O.breaker=hot('breaker',g,1180,148);
  // desk
  g=r(886,344,234,20,'#FFB02E',4)+r(900,364,206,96,'#FF9A3D',3)+r(1030,378,62,26,'#FFB02E',3)+r(1030,414,62,26,'#FFB02E',3)+`<circle cx="1061" cy="391" r="3" fill="${I}"/><circle cx="1061" cy="427" r="3" fill="${I}"/>`+`<path d="M920 344l12-34h74l-10 34z" fill="#D6249F"/><path d="M944 320h42M941 331h42" stroke="#fff"/>`+`<path d="M1050 344v-20h26v20z" fill="#fff"/><path d="M1056 324l-4-22M1064 324v-26M1070 324l5-20" stroke="#FF4F9A" stroke-width="5"/>`;
  O.desk=hot('desk',g,1118,330);
  // newspaper, photo wall and scoreboard, drawn where they hang
  g=`<g transform="rotate(-2 494 142)">${r(406,82,176,118,'#fff',4)}<text x="494" y="112" style="font-size:22px">REAL NEWS?</text>${r(420,124,64,58,'#FFD93B',3,'stroke-width="3"')}<path d="M498 130h70M498 146h70M498 162h70M498 178h44" stroke-width="4"/><path d="M440 164l12-22 16 22" fill="#E5383B" stroke-width="3"/></g>`;
  O.news=hot('news',g,580,86);
  g=r(956,96,200,176,'#FFD93B',8); [['#FF4F9A',0,0],['#2BD4D9',1,0],['#FF7A1A',2,0],['#fff',0,1],['#7A4DFF',1,1],['#5BD63A',2,1]].forEach(([f,x,y])=>{ const X=968+x*61,Y=130+y*68; g+=r(X,Y,54,60,f,4,'stroke-width="3"')+`<circle cx="${X+27}" cy="${Y+24}" r="11" fill="#FFE3C2" stroke-width="3"/><path d="M${X+9} ${Y+57}q18-32 36 0" fill="${I}" stroke-width="3"/>`; }); g+=`<text x="1056" y="122" style="font-size:18px">CLASS OF 2026</text>`;
  O.yearbook=hot('yearbook',g,1152,100);
  g=r(44,58,196,124,'#23104A',10)+`<text x="142" y="90" style="fill:#FFD93B;font-size:24px">F1</text>`+[0,1,2,3,4,5].map(i=>r(54+i*30,104,26,52,'#0F0626',4,'stroke="#FF7A1A" stroke-width="3"')+`<text x="${67+i*30}" y="140" style="fill:#FF7A1A;font-size:28px">?</text>`).join('');
  O.numbers=hot('numbers',g,236,62);
  const bulbs=(n,cx,y,gap=22)=>Array.from({length:n},(_,i)=>`<circle class="bulb" cx="${cx+(i-(n-1)/2)*gap}" cy="${y}" r="8" stroke-width="3"/>`).join('');
  const peek=(x,y,w,h,id)=>r(x,y,w,h,'#D9F7FF',6)+`<clipPath id="${id}"><rect x="${x+2}" y="${y+2}" width="${w-4}" height="${h-4}" rx="5"/></clipPath><g clip-path="url(#${id})"><image href="ms-mack.png" x="${x-7}" y="${y+6}" width="${w+14}" height="${w+14}"/></g>`+r(x,y,w,h,'none',6);
  const door=(x,n,c1,c2,id,label)=>`<g class="hot door" data-k="door" tabindex="0" role="button">${r(x,70,188,368,c1,8)+r(x+18,104,152,334,c2,4)+peek(x+42,124,104,122,id)+r(x+32,264,124,34,'#fff',5)}<text x="${x+94}" y="288" class="lbl">${label}</text><circle cx="${x+152}" cy="336" r="10" fill="#FFD93B"/>${bulbs(n,x+94,88)}</g>`;
  // trash can with the note in it
  O.note=`<g class="hot" data-k="note" tabindex="0" role="button"><path d="M1056 352l-6-26 20-8 8-22 24 12 14-10 8 26 14 6-8 22z" fill="#fff"/><path d="M1044 350h100l-12 94h-76z" fill="#8A97B8"/><path d="M1066 366l6 62M1094 366v62M1122 366l-6 62" stroke-width="3"/></g>`;
  // time machine
  O.machine=`<g class="hot door" data-k="door" tabindex="0" role="button"><path d="M930 96V52M930 52l-16-16M930 52l16-16" fill="none"/><circle cx="912" cy="33" r="9" fill="#FF4F9A"/><circle cx="948" cy="33" r="9" fill="#5BD63A"/>${r(740,96,380,330,'#7A4DFF',34)+r(764,120,332,192,'#FFD93B',20)+peek(784,140,120,150,'w3')}<circle cx="1002" cy="215" r="74" fill="#fff"/><path d="M1002 151v14M1002 265v14M938 215h14M1052 215h14" /><path d="M1002 215V174M1002 215l28 20" stroke-width="8"/><circle cx="1002" cy="215" r="7" fill="${I}"/>${r(784,330,292,44,'#23104A',8)}<text x="930" y="360" style="fill:#B9FF4A;letter-spacing:2px">_ _ _ _ _ _ _ _ _ _  _ _ _</text>${bulbs(13,930,398,24)}<circle cx="810" cy="440" r="22" fill="#FF7A1A"/><circle cx="1050" cy="440" r="22" fill="#FF7A1A"/></g>`;
  // [object, original left, original top], placed at x, y with a scale
  const at=(k,ox,oy,x,y,z)=>`<g transform="translate(${x-ox*z} ${y-oy*z}) scale(${z})">${O[k]}</g>`;
  const pc=['#FF4F9A','#FFD93B','#7A4DFF','#FF7A1A','#5BD63A'];
  function base(name,wall,stripe,floor,line){
    let s=`<svg viewBox="0 0 1200 530" xmlns="http://www.w3.org/2000/svg" aria-label="${name}" stroke="${I}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><g stroke="none">${r(0,0,1200,450,wall,0)}`;
    for(let x=0;x<1200;x+=120) s+=r(x,0,60,450,stripe,0);
    s+=r(0,430,1200,100,floor,0); for(let i=0;i<9;i++) s+=`<path d="M${i*150-20} 530L${i*130+80} 450" stroke="${line}" stroke-width="5"/>`;
    return s+r(0,424,1200,14,'#fff',0)+'</g>'; }
  let c=base('Ms. Mack’s classroom','#2BD4D9','#45DEE0','#FF6FB1','#FF8FC4');
  c+=`<path d="M0 14Q600 52 1200 14" fill="none"/>`; for(let i=0;i<20;i++){ const x=24+i*61,t=x/1200,y=14+76*t*(1-t); c+=`<path d="M${x-15} ${y}h30l-15 27z" fill="${pc[i%5]}" stroke-width="3"/>`; }
  c+=at('tv',888,100,92,84,1.2)+at('desk',886,298,64,254,1.25)+at('books',232,268,408,216,1.3)+O.news+door(640,5,'#7A4DFF','#FF7A1A','w1','LOCKED')+at('poster',388,84,884,92,1.4)+O.note+'</svg>';
  let h=base('The hallway','#A4EC5A','#B4F272','#7A4DFF','#9470FF');
  h+=at('locker',28,130,50,98,1.13)+at('phones',236,96,306,112,1.55)+at('breaker',1108,150,570,112,1.2)+door(724,4,'#FF4F9A','#2F6BFF','w2','KEEP OUT')
    +O.yearbook+`<path d="M1010 440v-70h90v70" fill="#fff"/>${r(996,336,118,40,'#C9D3E6',10)}<path d="M1056 336c0-24 22-24 22-6" fill="none" stroke="#2F9BFF" stroke-width="6"/></svg>`;
  let l=base('Ms. Mack’s secret lab','#FF7AB8','#FF8DC3','#2BD4D9','#6BE7EA');
  l+=at('snacks',384,262,56,214,1.22)+at('leaders',732,100,264,96,1.45)+at('globe',748,252,512,196,1.32)+O.numbers+O.machine+'</svg>';
  return {class:c,hall:h,lab:l};
})();
