/* The classroom picture. Every <g class="hot" data-k="..."> opens the lock with that id. */
window.SCENE=(function(){
  const I='#23104A';
  const hot=(k,inner,bx,by)=>`<g class="hot" data-k="${k}" tabindex="0" role="button">${inner}<g class="badge" transform="translate(${bx} ${by})"><circle r="17"/><path class="shut" d="M-5 -1v-4a5 5 0 0 1 10 0v4M-8 -1h16v10h-16z"/><path class="done" d="M-7 0l5 6 9-11"/></g></g>`;
  const r=(x,y,w,h,f,rx=6,e='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${e}/>`;
  let s=`<svg viewBox="0 0 1200 580" xmlns="http://www.w3.org/2000/svg" aria-label="Ms. Mack's classroom" stroke="${I}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">`;
  s+=`<g stroke="none">${r(0,0,1200,450,'#2BD4D9',0)}`;
  for(let x=0;x<1200;x+=120) s+=r(x,0,60,450,'#45DEE0',0);
  s+=r(0,430,1200,150,'#FF6FB1',0);
  for(let i=0;i<9;i++) s+=`<path d="M${i*150-20} 580L${i*120+120} 450" stroke="#FF8FC4" stroke-width="5"/>`;
  s+=r(0,424,1200,14,'#fff',0)+'</g>';
  // string of pennants
  const pc=['#FF4F9A','#FFD93B','#7A4DFF','#FF7A1A','#5BD63A'];
  s+=`<path d="M0 18Q300 64 600 26T1200 18" fill="none"/>`;
  for(let i=0;i<20;i++){ const x=24+i*61,y=x<600?18+46*Math.sin(x/600*Math.PI)*.55+x/75:26-12*Math.sin((x-600)/600*Math.PI)-(x-600)/75; s+=`<path d="M${x-15} ${y}h30l-15 27z" fill="${pc[i%5]}" stroke-width="3"/>`; }
  // lockers
  let g=''; ['#2F6BFF','#FFD93B','#2F6BFF'].forEach((c,i)=>{ const x=28+i*58; g+=r(x,130,58,300,c,3)+`<path d="M${x+16} 156h26M${x+16} 168h26M${x+16} 180h26" stroke-width="3"/>`; });
  g+=`<circle cx="115" cy="285" r="19" fill="#fff"/><path d="M115 285v-12" /><circle cx="57" cy="285" r="6" fill="#fff"/><circle cx="173" cy="285" r="6" fill="#fff"/>`+r(92,205,46,26,'#fff',4)+`<text x="115" y="224">214</text>`;
  s+=hot('locker',g,190,140);
  // phone caddy
  g=r(236,96,124,146,'#FF4F9A'); for(let y=0;y<2;y++)for(let x=0;x<3;x++){ const px=248+x*36,py=112+y*64; g+=r(px+3,py-6,22,38,['#23104A','#7A4DFF','#fff','#5BD63A','#FF7A1A','#23104A'][y*3+x],4,'stroke-width="3"')+r(px-1,py+14,30,34,'#FFB8D9',3,'stroke-width="3"'); }
  s+=hot('phones',g,360,100);
  // element poster
  g=r(388,84,124,132,'#fff'); const cs=['#5BD63A','#FFD93B','#2F6BFF','#FF7A1A','#FF4F9A']; for(let y=0;y<4;y++)for(let x=0;x<5;x++) if(!(y===0&&x>0&&x<4)) g+=r(398+x*21,121+y*22,19,20,cs[(x+y)%5],2,'stroke-width="2"');
  g+=`<text x="450" y="111">ELEMENTS</text>`;
  s+=hot('poster',g,512,90);
  // bookshelf
  g=r(232,268,136,170,'#B0561F'); [[278,['#FF4F9A','#FFD93B','#2F6BFF','#5BD63A','#fff','#7A4DFF']],[354,['#5BD63A','#FF7A1A','#fff','#00A2E0','#FFD93B','#FF4F9A']]].forEach(([y,c])=>{ g+=r(242,y,116,68,'#6E2F0C',2); c.forEach((f,i)=>{ const h=48+(i*7)%16; g+=r(245+i*18,y+68-h,17,h,f,2,'stroke-width="3"'); }); });
  s+=hot('books',g,368,270);
  // snack cart
  g='<g transform="translate(0 22)">'+`<path d="M400 300h108" stroke-width="9"/><path d="M400 300v-34M508 300v-34"/>`+`<path d="M392 266h124l-10-26h-104z" fill="#FFD93B"/>`+r(396,320,116,86,'#F0382B')+`<circle cx="422" cy="418" r="12" fill="#fff"/><circle cx="486" cy="418" r="12" fill="#fff"/><path d="M416 284h20l-3 36h-14z" fill="#C98BFF"/><path d="M427 284l7-14"/><path d="M446 296h18l-3 24h-12z" fill="#fff"/><path d="M449 296v-12M455 296v-15M461 296v-12" stroke="#FFD93B" stroke-width="5"/><path d="M474 318l12-30 13 30z" fill="#FFB02E"/><circle cx="486" cy="309" r="2"/><text x="454" y="370" style="fill:#fff">SNACKS</text>`+'</g>';
  s+=hot('snacks',g,512,272);
  // door, with Ms. Mack looking through the window
  let bulbs=''; for(let i=0;i<10;i++) bulbs+=`<circle class="bulb" data-b="${i}" cx="${547+i*17}" cy="88" r="7" stroke-width="3"/>`;
  g=r(530,70,188,368,'#7A4DFF',8)+r(548,104,152,334,'#FF7A1A',4)+r(572,124,104,122,'#D9F7FF',6)+`<clipPath id="win"><rect x="574" y="126" width="100" height="118" rx="5"/></clipPath><g clip-path="url(#win)"><image class="peek" href="ms-mack.png" x="565" y="130" width="118" height="118"/></g>`+r(572,124,104,122,'none',6)+r(582,264,84,34,'#FFD93B',5)+`<text x="624" y="287">LOCKED</text><circle cx="684" cy="330" r="10" fill="#FFD93B"/>`+bulbs;
  s+=`<g class="hot door" data-k="door" tabindex="0" role="button">${g}</g>`;
  // constitution
  g=`<path d="M744 100q-12 0-12 13t12 13h4v118h100v-118h6q12 0 12-13t-12-13z" fill="#FFF1C9"/><text x="800" y="150" style="font-size:16px">We the</text><text x="800" y="168" style="font-size:16px">People</text><path d="M764 186h70M764 200h70M764 214h44" stroke-width="3"/><path d="M814 226l8-12 12 6" stroke="#3B3FD8"/>`;
  s+=hot('civics',g,860,96);
  // globe
  g=r(748,366,110,72,'#FFD93B')+`<path d="M768 366h70M803 366v-14"/><path d="M803 252a50 50 0 0 1 0 100" fill="none" stroke-width="6"/><circle cx="800" cy="302" r="41" fill="#2F9BFF"/><path d="M778 276q16-10 24 2t-6 18-6 18q-18-6-22-20zM814 296q14-6 20 4t-10 26q-14-8-10-30z" fill="#5BD63A" stroke-width="3"/>`;
  s+=hot('globe',g,852,262);
  // tv
  g=r(888,100,196,124,'#23104A',10)+r(900,111,172,100,'#7A4DFF',4)+`<g stroke-width="3">`+[['#FF4F9A',30],['#FFD93B',90],['#5BD63A',58],['#fff',120]].map(([c,w],i)=>r(912,121+i*21,w+24,14,c,3)).join('')+`</g><path d="M1050 130v60M1050 130l-8 10M1050 130l8 10M1050 190l-8-10M1050 190l8-10" stroke="#fff"/>`;
  s+=hot('tv',g,1084,104);
  // breaker
  g=r(1108,150,74,130,'#C9D3E6'); for(let y=0;y<4;y++)for(let x=0;x<2;x++) g+=r(1118+x*30,162+y*28,24,18,(x+y)%3?'#fff':'#5BD63A',3,'stroke-width="3"'); g+=`<path d="M1145 280v150" stroke-width="7"/>`;
  s+=hot('breaker',g,1180,148);
  // desk
  g=r(886,344,234,20,'#FFB02E',4)+r(900,364,206,96,'#FF9A3D',3)+r(1030,378,62,26,'#FFB02E',3)+r(1030,414,62,26,'#FFB02E',3)+`<circle cx="1061" cy="391" r="3" fill="${I}"/><circle cx="1061" cy="427" r="3" fill="${I}"/>`+`<path d="M920 344l12-34h74l-10 34z" fill="#D6249F"/><path d="M944 320h42M941 331h42" stroke="#fff"/>`+`<path d="M1050 344v-20h26v20z" fill="#fff"/><path d="M1056 324l-4-22M1064 324v-26M1070 324l5-20" stroke="#FF4F9A" stroke-width="5"/>`;
  s+=hot('desk',g,1118,330);
  return s+'</svg>';
})();
