// Small inline diagrams are independent of the blind replay data.
function categoryArt(id){
  const path=(d,cls='')=>`<path d="${d}" class="${cls}"/>`;
  const dot=(x,y,r=2.4)=>`<circle cx="${x}" cy="${y}" r="${r}" class="solid"/>`;
  const columns=(values,base=43,pitch=10)=>values.map((v,i)=>`<rect x="${5+pitch*i}" y="${base-Math.max(v,0)}" width="6" height="${Math.abs(v)}" rx="1" class="${v>0?'solid':'light'}"/>`).join('');
  const drawings={
    structure:path('M3 42 19 23 34 33 55 13 70 22 92 3')+path('M11 23H70M28 33H63','hint')+dot(19,23)+dot(55,13)+dot(70,22),
    price:[[11,17,39,22,32],[29,6,30,10,23],[47,15,42,21,35],[65,8,34,13,28],[83,3,25,6,17]].map(([x,h,l,a,b],i)=>path('M'+x+' '+h+'V'+l)+`<rect x="${x-5}" y="${a}" width="10" height="${b-a}" rx="1" class="${i===2||i===0?'pale':'solid'}"/>`).join(''),
    pattern:path('M3 39 17 9 34 33 48 15 60 29 72 20 80 25 93 6')+path('M8 6 88 24M6 40 90 23','hint')+dot(93,6),
    trend:path('M3 36C21 37 16 15 32 26S60 29 67 16 79 19 93 4')+path('M3 41C25 40 14 29 34 33S56 33 71 25 86 24 93 18','alt')+path('M3 25 20 30 25 14 41 22 48 10 59 25 65 9 75 14 93 3','hint'),
    momentum:columns([6,12,19,13,5,-6,-14,-19,-9],25)+path('M3 19C17 18 18 2 34 8S66 47 93 25'),
    volatility:path('M3 9Q18 0 33 12T60 18 93 5L93 35Q76 27 60 30T32 37 3 39Z','wash')+path('M3 9Q18 0 33 12T60 18 93 5M3 39Q18 45 32 37T60 30 93 35','alt')+path('M3 28 15 15 30 27 45 21 56 26 68 17 82 22 93 14'),
    volume:columns([7,12,22,14,10,19,29,15,37])+path('M3 21 18 15 28 5 45 16 58 11 70 4 80 10 93 2','alt'),
    flow:[16,33,23,39,28,10].map((v,i)=>`<rect x="${45-v}" y="${3+7*i}" width="${v}" height="5" rx="1" class="solid"/><rect x="51" y="${3+7*i}" width="${[31,18,35,13,21,38][i]}" height="5" rx="1" class="light"/>`).join(''),
    schools:path('M3 41 18 18 31 31 54 4 65 16 76 9 93 34')+path('M3 41 76 9M18 18 54 4 93 34','hint')+dot(18,18)+dot(31,31)+dot(54,4)+dot(65,16)+dot(76,9),
    markets:path('M3 29 11 30 22 17 32 21 43 10 55 22 69 17 81 21 93 4')+path('M3 40 14 35 23 29 32 32 44 16 59 33 69 25 83 28 93 23','alt')+dot(93,4),
    setups:path('M3 36 15 26 26 34 40 24 49 29 62 10 75 21 91 4')+path('M3 22H93M3 38H50','hint')+dot(75,21)+path('M80 4H91V15'),
    risk:path('M3 39 19 27 27 30 45 10 61 28 70 19 77 22 93 3')+path('M45 10H77M61 10V28','hint')+dot(45,10)+dot(61,28)+dot(93,3)
  };
  return `<svg viewBox="0 0 96 46" aria-hidden="true" class="tile-art">${drawings[id]}</svg>`;
}
