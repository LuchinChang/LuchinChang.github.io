function hourglass(svg,sim,z0){
const NS='http://www.w3.org/2000/svg';
const el=(t,a,p)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);(p||svg).appendChild(e);return e;};
const VB=[14,14,372,532];svg.setAttribute('viewBox',VB.join(' '));
let seed=11;const rnd=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646;};
const lerp=(a,b,u)=>a+(b-a)*u,ease=u=>u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;
const hex=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16));
const mix=(a,b,t)=>{const A=hex(a),B=hex(b);return '#'+A.map((v,i)=>Math.round(lerp(v,B[i],t)).toString(16).padStart(2,'0')).join('');};
const INK='#311317',BG='#fffcfb';
const DK=['n','p','e','a'],DC={n:'#3f7d52',p:'#2f5f8a',e:'#c4962a',a:'#8a4a8f'};
const defs=el('defs',{});
const cam=el('g',{}),spin=el('g',{},cam),glassG=el('g',{},spin),lowerSlot=el('g',{},spin),upperSlot=el('g',{},spin),lowerParts=el('g',{},cam),waistG=el('g',{},cam),upperParts=el('g',{},cam);
for(const d of DK){const h=el('radialGradient',{id:'nb'+d},defs);el('stop',{offset:0,'stop-color':{n:'#5f9a66',p:'#a9c6dc',e:'#e4c978',a:'#c9a0cc'}[d],'stop-opacity':.75},h);el('stop',{offset:1,'stop-color':'#a5c49b','stop-opacity':0},h);}
const mg=el('radialGradient',{id:'mistg'},defs);el('stop',{offset:0,'stop-color':'#fff','stop-opacity':.95},mg);el('stop',{offset:.6,'stop-color':'#f3f7fa','stop-opacity':.55},mg);el('stop',{offset:1,'stop-color':'#f3f7fa','stop-opacity':0},mg);
const disc=(cx,cy,rx,ry,th,top,side,p)=>{el('path',{d:`M${cx-rx} ${cy}v${th}a${rx} ${ry} 0 0 0 ${2*rx} 0v${-th}`,fill:side},p);el('ellipse',{cx,cy,rx,ry,fill:top},p);};
const waves=(cx,cy,rx,ry,id,p)=>{
  el('ellipse',{cx,cy,rx:rx-2,ry:ry-1.5},el('clipPath',{id},defs));
  const g=el('g',{'clip-path':`url(#${id})`},p);let n=0;
  for(let y=cy-ry+6;y<cy+ry-2;){
    const dep=(y-(cy-ry))/(2*ry),w=12+16*dep,am=1.6+2.6*dep;
    let d=`M${cx-rx-120} ${y}q${w/2} ${-am} ${w} 0`;for(let i=0;i<((2*rx+240)/w);i++)d+=`t${w} 0`;
    const wv=el('path',{d,fill:'none',stroke:'#fff','stroke-width':(.8+.7*dep).toFixed(2),'stroke-linecap':'round','stroke-dasharray':`${(w*(n%2?1.4:2.3)).toFixed(1)} ${(w*(n%2?2.6:1.7)).toFixed(1)}`,'stroke-dashoffset':(n*37)%90,'stroke-opacity':(.3+.35*dep).toFixed(2),class:'wv'},g);
    wv.style.setProperty('--p',(-4*w)+'px');wv.style.animationDuration=(5+dep*3+(n%3)*.8).toFixed(1)+'s';n++;y+=5+7*dep;
  }
};
const smooth=(pts)=>{const n=pts.length;let d='';for(let i=0;i<n;i++){const p0=pts[(i-1+n)%n],p1=pts[i],p2=pts[(i+1)%n],p3=pts[(i+2)%n];
  if(!i)d=`M${p1[0].toFixed(1)} ${p1[1].toFixed(1)}`;
  d+=`C${(p1[0]+(p2[0]-p0[0])/6).toFixed(1)} ${(p1[1]+(p2[1]-p0[1])/6).toFixed(1)} ${(p2[0]-(p3[0]-p1[0])/6).toFixed(1)} ${(p2[1]-(p3[1]-p1[1])/6).toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;}return d+'z';};
const poly=(pts,fill,p,extra)=>el('polygon',Object.assign({points:pts.map(q=>q.join(',')).join(' '),fill,stroke:INK,'stroke-opacity':.4,'stroke-width':.5,'stroke-linejoin':'round'},extra||{}),p);
const smil=(g,type,vals,dur)=>{const a=el('animateTransform',{attributeName:'transform',type,values:vals,dur:dur+'s',repeatCount:'indefinite',calcMode:'spline',keySplines:vals.split(';').slice(1).map(()=>'.4 0 .6 1').join(';')},g);return a;};

// ---------- bottom: the network's world (faceted)
const BX=200,BY=470;
const bottom=el('g',{},lowerSlot),netG=bottom;disc(BX,BY,170,60,14,'var(--b1)','var(--b2)',bottom);waves(BX,BY,170,60,'hgc1',bottom);
const meshG=el('g',{},bottom),nodeG=el('g',{},bottom),featG=el('g',{},bottom);
const GR=['#8fae86','#7fa27a','#a5bf97','#6e9470'];
const dx=31,dy=13,P={};
for(let j=-4;j<=4;j++)for(let i=-6;i<=6;i++){
  const x=BX+(i+.5*(((j%2)+2)%2))*dx+(rnd()*6-3),y0=BY+j*dy+(rnd()*3-1.5);
  let r=Math.hypot((x-BX)/140,(y0-BY)/46);const a=Math.atan2((y0-BY)/46,(x-BX)/140);r/=(1+.12*Math.sin(3*a+1)+.07*Math.sin(5*a));
  const h=24*Math.pow(Math.max(0,1-r*1.7),1.3)*(1+.5*Math.sin(i*1.7+j));
  P[i+','+j]={x,y:y0-h,r,adj:[]};
}
let tris=[];
for(let j=-4;j<4;j++)for(let i=-6;i<6;i++){
  const odd=((j%2)+2)%2;
  const T=odd?[[[i,j],[i+1,j],[i+1,j+1]],[[i,j],[i+1,j+1],[i,j+1]]]:[[[i,j],[i+1,j],[i,j+1]],[[i+1,j],[i+1,j+1],[i,j+1]]];
  for(const t of T){const pts=t.map(k=>P[k[0]+','+k[1]]);const r=(pts[0].r+pts[1].r+pts[2].r)/3;if(r<1&&pts.every(p=>Math.hypot((p.x-BX)/160,(p.y-BY)/54)<1))tris.push({r,pts});}
}
tris.sort((a,b)=>(a.pts[0].y+a.pts[1].y+a.pts[2].y)-(b.pts[0].y+b.pts[1].y+b.pts[2].y));
for(const t of tris){
  const d=t.pts.map(p=>p.x.toFixed(1)+','+p.y.toFixed(1)).join(' ');
  t.max=t.r<.78?2:1;t.lv=0;t.cx=(t.pts[0].x+t.pts[1].x+t.pts[2].x)/3;t.cy=(t.pts[0].y+t.pts[1].y+t.pts[2].y)/3;
  const nx=(t.cx-BX)/140+.16*Math.sin((t.cy-BY)/9+1.3),ny=(t.cy-BY)/40+.25*Math.sin((t.cx-BX)/40);
  t.dom=ny<0?(nx<0?'n':'p'):(nx<0?'a':'e');
  {const B=t.r<.3?['#2f6a82','#3f8a84']:t.r<.56?['#3f8a84','#7fae8c']:['#9dbd9a','#d9cfa6'];t.tint=mix(B[rnd()<.5?0:1],'#efe2c6',.08+rnd()*.24);}
  t.fill=el('polygon',{points:d,fill:t.tint,class:'tf'},meshG);t.fill.style.opacity=0;
  t.wire=el('polygon',{points:d,class:'tw'},meshG);
  for(const p of t.pts)p.adj.push(t);
}
for(const p of Object.values(P).filter(p=>p.adj.length))p.dot=el('circle',{cx:p.x.toFixed(1),cy:p.y.toFixed(1),r:2.1,class:'nd'},nodeG);
const order=tris.slice().sort((a,b)=>a.r-b.r);
// faceted features, three per domain
const feats=[];
{const fx={
 n0:(g,x,y)=>{poly([[x-.9,y],[x+.9,y],[x+.6,y-12],[x-.6,y-12]],'#5a4030',g);for(let k=0;k<3;k++){const w=6.4-k*1.5,yy=y-4.5-k*3.8;poly([[x-w,yy],[x,yy-2.6],[x,yy+1.5]],'#3f6a58',g);poly([[x,yy-2.6],[x+w,yy],[x,yy+1.5]],'#2f5648',g);}},
 n1:(g,x,y)=>{poly([[x-9,y],[x-3,y-11],[x,y-19],[x+1,y+1]],'#4f9a8c',g);poly([[x+1,y+1],[x,y-19],[x+4,y-10],[x+10,y]],'#2f6a82',g);poly([[x-9,y],[x-3,y-11],[x-2,y]],'#9dbd9a',g);poly([[x-1.6,y-14],[x,y-19],[x+1.4,y-14.6],[x,y-13]],'#fbf5e6',g);},
 p:(g,x,y,s)=>{for(let i=0;i<4;i++){const w=(4.2-i*.7)*s,yy=y-i*4.2*s;poly([[x-w,yy],[x,yy+1.2],[x,yy-2.4*s],[x-w,yy-2.6*s]],'#f3e6cf',g);poly([[x,yy+1.2],[x+w,yy],[x+w,yy-2.6*s],[x,yy-2.4*s]],'#d6b383',g);poly([[x-w-1.6,yy-2.4*s],[x,yy-4.4*s],[x+w+1.6,yy-2.4*s],[x,yy-1.2*s]],'#5f5b58',g);}el('path',{d:`M${x} ${y-16.6*s}v${-3*s}`,stroke:'#b8862f','stroke-width':.8},g);},
 e:(g,x,y,s)=>{const h=10*s;poly([[x-5.5,y],[x-5.5,y-h],[x,y-h+2.5],[x,y+2.5]],'#f7efdd',g);poly([[x,y+2.5],[x,y-h+2.5],[x+5.5,y-h],[x+5.5,y]],'#d9c79a',g);poly([[x-7.5,y-h],[x,y-h+3],[x,y-h-5.5]],'#6f6a66',g);poly([[x,y-h+3],[x+7.5,y-h],[x,y-h-5.5]],'#4f4b49',g);el('rect',{x:x-3.6,y:y-h+3.4,width:1.6,height:3,fill:'#b5402f'},g);el('rect',{x:x+1.6,y:y-h+3.6,width:1.6,height:3,fill:'#8a3a2c'},g);},
 wh:(g,x,y)=>{const r=8,c=y-r-2,o=[];for(let i=0;i<8;i++){const a=i*Math.PI/4+.2;o.push([x+r*Math.cos(a),c+r*Math.sin(a)*.95]);}
  o.forEach((p,i)=>poly([[x,c],p,o[(i+1)%8]],['#d9b87a','#b58c58','#9a6b43','#c9a45c'][i%4],g));poly([[x-5,y],[x,c+1],[x+5,y],[x+2,y]],'#5a4030',g);},
 a:(g,x,y)=>{poly([[x-10,y],[x-9,y-5],[x-4,y-10],[x,y-11],[x,y-7.6],[x-3,y-6.6],[x-5.6,y-3.6],[x-6,y]],'#c9a271',g);poly([[x,y-11],[x+4,y-10],[x+9,y-5],[x+10,y],[x+6,y],[x+5.6,y-3.6],[x+3,y-6.6],[x,y-7.6]],'#9a6b43',g);}};
 const kinds={n:['n0','n1','n0'],p:['p','p','p'],e:['e','e','e'],a:['a','wh','a']};
 const sz=[1,.85,1.15];
 for(const d of DK){const cand=order.filter(t=>t.dom==d&&t.max==2&&t.r>.08&&t.r<.78).sort(()=>rnd()-.5);const ch=[];
  for(const t of cand){if(ch.length<3&&ch.every(c=>Math.hypot(c.cx-t.cx,(c.cy-t.cy)*1.6)>25))ch.push(t);}
  ch.forEach((t,i)=>{t.feat=el('g',{class:'ft'},featG);t.feat.style.opacity=0;feats.push(t);t.fi={x:t.cx,y:t.cy+3,k:kinds[d][i],s:sz[i]};});}
 feats.sort((a,b)=>a.cy-b.cy).forEach(t=>{featG.appendChild(t.feat);fx[t.fi.k](t.feat,t.fi.x,t.fi.y,t.fi.s);});}

// ---------- glass







// ---------- waist: ten people around one spec
const vil=waistG;disc(200,280,80,28,10,'var(--s1)','var(--s2)',vil);
el('path',{d:'M130 288c20 9 50 12 70 11s50 -3 70 -11',fill:'none',stroke:BG,'stroke-opacity':.5,'stroke-width':3,'stroke-linecap':'round'},vil);
const sk=['#e9c9a8','#d6a77f','#f1d6bd','#b98560'];
const hats={cone:'<path d="M-12 -34L0 -45L12 -34Z" fill="#d9b86a" stroke="#a58a45" stroke-width=".6"/>',hard:'<path d="M-7.5 -33a7.5 7.5 0 0 1 15 0z" fill="#e8b93b"/><path d="M-9.5 -33h19" stroke="#c4962a" stroke-width="1.6" stroke-linecap="round"/>',chef:'<rect x="-6" y="-49" width="12" height="13" rx="4" fill="#fff" stroke="#b9a9a6" stroke-width=".8"/>',beret:'<ellipse cx="1.5" cy="-37" rx="8.5" ry="3.6" fill="#7a2f2a"/>',cap:'<path d="M-10 -38L0 -42.5L10 -38L0 -33.5Z" fill="#311317"/>',wig:'<path d="M-8 -28q-2 -12 8 -12q10 0 8 12q-3 -6 -8 -6q-5 0 -8 6z" fill="#f4f0ea" stroke="#b9a9a6" stroke-width=".6"/>',
 futou:'<path d="M-6.8 -33q0 -7.4 6.8 -7.4q6.8 0 6.8 7.4z" fill="#231a18"/><path d="M-6 -34.6h-9.5M6 -34.6h9.5" stroke="#231a18" stroke-width="2.2" stroke-linecap="round"/>',
 bun:'<path d="M-6.6 -32q0 -6.8 6.6 -6.8q6.6 0 6.6 6.8q-6.6 -4 -13.2 0z" fill="#231a18"/><circle cy="-40.4" r="3.3" fill="#231a18"/><path d="M-5.4 -40.8h10.8" stroke="#c9a45c" stroke-width="1.1" stroke-linecap="round"/>',
 sq:'<path d="M-6.6 -33.4l1.2 -7h10.8l1.2 7z" fill="#3a4a5a"/><path d="M5.6 -34q3.4 4 2.4 9.6" stroke="#3a4a5a" stroke-width="1.7" fill="none" stroke-linecap="round"/>',
 lady:'<path d="M-7 -30q-.8 -9 7 -9q7.800 0 7 9q-2 -5.400 -7 -5.400q-5 0 -7 5.400z" fill="#231a18"/><circle cx="-4.2" cy="-40.6" r="2.8" fill="#231a18"/><circle cx="4.2" cy="-40.6" r="2.8" fill="#231a18"/><circle cy="-38.8" r="1.1" fill="#b5402f"/>',
 helmet:'<path d="M-7.2 -31.6q0 -8.6 7.2 -8.6q7.2 0 7.2 8.6q-7.2 -2.400 -14.4 0z" fill="#8a8f96" stroke="#5d6166" stroke-width=".6"/><path d="M0 -40.2v-3.2" stroke="#5d6166" stroke-width="1.2"/><path d="M0 -43.4q3.6 -.6 4.4 3" stroke="#b5402f" stroke-width="1.6" fill="none" stroke-linecap="round"/>',
 euler:'<path d="M-7.200 -31.600q-1.200 -8.400 7.200 -9q8.400 .6 7.200 9q-7.200 -3.400 -14.400 0z" fill="#ece7dc" stroke="#b9a9a6" stroke-width=".5"/><path d="M-6.400 -35.400q6.400 -3.200 12.800 0" stroke="#7a8ea5" stroke-width="1.300" fill="none"/><rect x="2" y="-19" width="15" height="9" rx=".6" fill="#fdf8ea" stroke="#9a6b43" stroke-width=".6"/><text x="8.600" y="-12.200" text-anchor="middle" font-size="6" font-style="italic" font-family="Crimson Pro,Georgia,serif" fill="#311317">e<tspan dy="-2.200" font-size="4">iπ</tspan></text>',
 yang:'<path d="M-6.900 -30.400q-.9 -8.200 6.900 -8.200q7.800 0 6.900 8.200q-1.300 -4.400 -4.300 -5q-5.200 1 -9.500 5z" fill="#1d1a1a"/><rect x="-22" y="-19" width="22" height="9" rx=".6" fill="#fdf8ea" stroke="#9a6b43" stroke-width=".6"/><text x="-11" y="-12.300" text-anchor="middle" font-size="5.600" font-style="italic" font-family="Crimson Pro,Georgia,serif" fill="#311317">D∗F = 0</text>',
 greek:'<path d="M-6.700 -31.400q0 -6.400 6.700 -6.400q6.700 0 6.700 6.400q-6.700 -3.400 -13.400 0z" fill="#f4f0ea" stroke="#b9a9a6" stroke-width=".5"/><path d="M-3.800 -26.600q3.800 10.500 7.600 0q-3.800 1.400 -7.600 0z" fill="#f4f0ea" stroke="#b9a9a6" stroke-width=".5"/><path d="M-7 -33.400q7 -4.800 14 0" fill="none" stroke="#5f8a5a" stroke-width="1.900" stroke-dasharray="2.200 1"/>',
 nemes:'<path d="M-8 -21.500l1.200 -11.500q0 -6.800 6.800 -6.800q6.800 0 6.800 6.800l1.200 11.500l-3 -1.200v-9q-5 -3.400 -10 0v9z" fill="#d9a441" stroke="#8a6a2a" stroke-width=".5"/><path d="M-6.300 -35.600h12.600M-7.300 -29h2.300M5 -29h2.300M-7.700 -25h2.700M5 -25h2.700" stroke="#2f5f8a" stroke-width="1.100"/>',
 hennin:'<path d="M-5 -35.500l10 -15l2.600 13.500z" fill="#8a4a8f" stroke="#4a3a4a" stroke-width=".5"/><path d="M5 -50.500q8.500 7 7 24" fill="none" stroke="#f1ece0" stroke-width="1.700" stroke-linecap="round"/><path d="M-6.600 -32.400q6.600 -5.200 13.200 0" fill="none" stroke="#8a4a8f" stroke-width="1.700"/>',
 old:'<path d="M-6.7 -31.4q0 -6.400 6.7 -6.400q6.7 0 6.7 6.400q-6.7 -3.400 -13.400 0z" fill="#f4f0ea" stroke="#b9a9a6" stroke-width=".5"/><circle cy="-38.6" r="2.2" fill="#f4f0ea" stroke="#b9a9a6" stroke-width=".5"/><path d="M-3.4 -26.600q3.400 9 6.800 0q-3.400 1.400 -6.800 0z" fill="#f4f0ea" stroke="#b9a9a6" stroke-width=".5"/>'};
const ex={cross:'<path d="M-1.2 -17h2.4v2.4h2.4v2.4h-2.4v2.4h-2.4v-2.4h-2.4v-2.4h2.4z" fill="#a2342b"/>',guitar:'<g transform="rotate(-35 0 -10)"><ellipse cx="0" cy="-8" rx="6" ry="7.5" fill="#b9793f"/><rect x="-1.2" y="-30" width="2.4" height="18" fill="#6b4423"/><circle cy="-8" r="2" fill="#311317"/></g>',book:'<path d="M-6 -15h12v8h-12z" fill="#2f5f8a"/><path d="M0 -15v8" stroke="#fff" stroke-width=".8"/>',flask:'<path d="M8 -20v5l4 8h-9l4 -8v-5z" fill="#9fd0a8" stroke="#311317" stroke-width=".6"/>',collar:'<path d="M-3 -24l3 5l3 -5z" fill="#fff"/>',pal:'<ellipse cx="9" cy="-10" rx="4.5" ry="3" fill="#e8d3a8" stroke="#a58a45" stroke-width=".6"/><circle cx="8" cy="-10.5" r=".9" fill="#a2342b"/><circle cx="10.5" cy="-9.5" r=".9" fill="#2f5f8a"/>',
 sash:'<path d="M-9.300 -9h18.600" stroke="#c9a45c" stroke-width="2.2"/><path d="M-4.200 -24.400l4.200 7l4.200 -7" fill="none" stroke="#f7efdd" stroke-width="1.5"/>',xc:'<path d="M-4.200 -24.400l4.200 7.400l4.200 -7.400" fill="none" stroke="#f7efdd" stroke-width="1.5"/><path d="M0 -17v17" stroke="#311317" stroke-opacity=".25" stroke-width=".7"/>',
 fan:'<path d="M-4.200 -24.400l4.200 7l4.200 -7" fill="none" stroke="#f7efdd" stroke-width="1.5"/><path d="M7.500 -9l5.500 -10.500a11 11 0 0 1 5.500 7.500z" fill="#f7efdd" stroke="#8a3a2c" stroke-width=".7" stroke-linejoin="round"/>',
 scr:'<path d="M-4.200 -24.400l4.200 7l4.200 -7" fill="none" stroke="#311317" stroke-opacity=".5" stroke-width="1.3"/><rect x="-6" y="-13.500" width="12" height="3.400" rx="1.700" fill="#fbf5e6" stroke="#9a6b43" stroke-width=".8"/>',
 suit:'<path d="M-3.400 -24.400l3.400 7l3.400 -7z" fill="#fff"/><path d="M0 -20.500l-1.100 7.500l1.100 1.800l1.100 -1.800z" fill="#a2342b"/><path d="M-3.400 -24.400l3.400 10M3.400 -24.400l-3.400 10" stroke="#161c24" stroke-width=".7" fill="none"/>',
 eul:'<path d="M-2.600 -24.400q2.600 5 5.200 0l-1 6h-3.200z" fill="#fff"/>',
 toga:'<path d="M-7.500 -21.500q11 6 13.500 21.500M-2 -24.400q8.500 6 9.500 15" fill="none" stroke="#b9a9a6" stroke-width="1.100"/><path d="M-8.800 -16q8 5 9 16" fill="none" stroke="#8a4a8f" stroke-width="1.300"/>',
 usekh:'<path d="M-6.200 -23.800q6.200 5.600 12.400 0q-1 5.600 -6.200 6.800q-5.200 -1.200 -6.200 -6.800z" fill="#d9a441" stroke="#2f5f8a" stroke-width=".9"/><path d="M-9.200 -8h18.400" stroke="#2f5f8a" stroke-width="1.600"/>',
 lorica:'<path d="M-8.500 -15h17M-8.900 -11h17.800M-9.100 -7h18.200" stroke="#c9c6c0" stroke-width="2.600"/><path d="M-9.200 -3h18.400" stroke="#8a6a3a" stroke-width="2"/>',
 beads:'<path d="M-5 -23q5 10 10 0" fill="none" stroke="#5a4030" stroke-width="1.700" stroke-dasharray=".3 2" stroke-linecap="round"/>'};
// [feet x, feet y, colour, hat, extra, size]
const PEOPLE=[[158,255,'#f4f0ea','','flask'],[185,251,'#311317','wig','collar'],[215,251,'#fff','','cross'],[242,255,'#2f5f8a','cap','book'],[268,275,'#d9772e','hard',''],[248,298,'#fff','chef',''],[214,306,'#a2342b','','',.72],[182,305,'#5b8f8a','beret','pal'],[155,299,'#7a5aa0','','guitar'],[131,277,'#8a6a3a','cone',''],
 [171.5,254,'#b5402f','futou','sash'],[200,253,'#e6dccb','sq','scr'],[229,252.5,'#5b7f9a','lady','fan'],[143,264,'#d9a441','','beads'],[258,264,'#f1ece0','greek','toga'],[139,291,'#f4efe2','nemes','usekh'],[263,290,'#a2342b','helmet','lorica'],[232,304,'#2b3440','yang','suit'],[198,309,'#7a5a7a','hennin','xc',.9],[168,306,'#3f5f7a','euler','eul']];
const man=(p,i,g)=>{const [x,y,c,h,e,k=1,lab]=p,s=.54*k,ac=(c=='#fff'||c=='#f4f0ea')?'#d9d2cc':c;
 const s2=`<ellipse cy="1" rx="10" ry="3.5" fill="#311317" opacity=".12"/><path d="M-9 0Q-10 -23 0 -25Q10 -23 9 0Z" fill="${c}" stroke="#311317" stroke-opacity=".35" stroke-width=".7"/>${ex[e]||''}<path d="M-8.5 -20q-2.5 7 -1.5 13M8.5 -20q2.5 7 1.5 13" fill="none" stroke="${ac}" stroke-width="3.2" stroke-linecap="round"/><circle cy="-31" r="6.6" fill="${sk[i%4]}" stroke="#311317" stroke-opacity=".4" stroke-width=".6"/>${hats[h]||''}`;
 const q=el('g',{transform:`translate(${x} ${y}) scale(${s})`},g);q.innerHTML=s2+(lab?`<text y="8.600" text-anchor="middle" style="font:italic 600 6.400px 'Crimson Pro',Georgia,serif;paint-order:stroke" fill="#311317" stroke="#ecd9b4" stroke-width="1.600">${lab}</text>`:'');};
PEOPLE.filter(p=>p[1]<257).sort((a,b)=>a[1]-b[1]).forEach(p=>man(p,PEOPLE.indexOf(p),vil));
const sheet=el('g',{transform:'matrix(.82 -.065 .26 .43 152 262)'},vil);
el('rect',{x:3,y:4,width:100,height:62,fill:INK,opacity:.12},sheet);
el('rect',{width:100,height:62,fill:'#fdf8ea',stroke:'#a2342b','stroke-width':1.1},sheet);
el('rect',{x:-2.6,y:-2,width:4,height:66,rx:2,fill:'#9a6b43',stroke:INK,'stroke-opacity':.5,'stroke-width':.5},sheet);el('rect',{x:98.6,y:-2,width:4,height:66,rx:2,fill:'#9a6b43',stroke:INK,'stroke-opacity':.5,'stroke-width':.5},sheet);
el('clipPath',{id:'shc'},defs).appendChild(el('rect',{x:3,y:1,width:94,height:60},defs));
const ROWS=[['truth',40,'G'],['fairness',32,'G'],['beauty',36,'F'],['play',38,'GF'],['innovation',28,'F'],[0,78],[0,64],[0,72]];
const rowsG=el('g',{'clip-path':'url(#shc)'},sheet);
const rows=ROWS.map((r,i)=>{const g=el('g',{class:'row'},rowsG),y=8+i*6.9;if(r[0])[...r[2]].forEach((o,k)=>el('path',{d:o=='G'?`M${7+k*6} ${y-2.2}h4.4v4.4h-4.4z`:`M${9.2+k*6} ${y-2.9}l2.9 2.9l-2.9 2.9l-2.9 -2.9z`,fill:'none',stroke:'#a2342b','stroke-width':.9,'stroke-linejoin':'round'},g));if(r[0])el('text',{x:8.5+r[2].length*6,y:y+2.3,style:"font:italic 400 7px 'Crimson Pro',Georgia,serif",fill:'#a2342b'},g).textContent=r[0];
  el('path',{d:`M${r[0]?92-r[1]:8} ${y}h${r[0]?r[1]:r[1]+6}`,stroke:'#cdbdb9','stroke-width':1.4,'stroke-linecap':'round'},g);g.style.opacity=0;return g;});
const toSheet=(lx,ly)=>[152+.82*lx+.26*ly,262-.065*lx+.43*ly];
PEOPLE.filter(p=>p[1]>=257).sort((a,b)=>a[1]-b[1]).forEach(p=>man(p,PEOPLE.indexOf(p),vil));


// ---------- top: the world as a classical scroll (shanshui mountains, a Qingming river town)
const WIN=[],WDARK='#7a6652';
const PAPER='#efe2c6',K='#3a2e26',CIN='#b5402f',ROOF='#5f5b58',WOOD='#9a6b43',WALL='#f7efdd',WATER='#cfdcd4';
const TOP0=el('g',{},upperSlot),worldG=TOP0;disc(200,84,170,60,14,'#c3d2c8','#8ea59b',TOP0);waves(200,84,170,60,'hgc2',TOP0);
const KS=.9,wpt=(x,y)=>[204+(x-204)*KS,86+(y-86)*KS],TOP=el('g',{transform:`translate(204 86) scale(${KS}) translate(-204 -86)`},TOP0);
const SEA=el('g',{},TOP);
const pts0=[[70,88],[74,66],[92,50],[126,41],[170,38],[214,39],[262,42],[300,47],[326,58],[338,72],[346,82],[342,92],[328,98],[318,108],[300,118],[272,125],[240,129],[206,130],[170,129],[132,124],[100,116],[78,106]];
const iso=smooth(pts0),isoSand=smooth(pts0.map(p=>[p[0],p[1]+4]));
el('path',{d:iso,fill:'none',stroke:'#fff','stroke-width':9,'stroke-linejoin':'round',class:'foam'},TOP);
el('path',{d:isoSand,fill:'#b99a6a',stroke:'#b99a6a','stroke-width':2,'stroke-linejoin':'round'},TOP);
el('path',{d:iso,fill:PAPER,stroke:K,'stroke-opacity':.55,'stroke-width':.8,'stroke-linejoin':'round'},TOP);
el('clipPath',{id:'isl'},defs).appendChild(el('path',{d:iso},defs));
const W=el('g',{'clip-path':'url(#isl)'},TOP);
const L=(d,a,p)=>el('path',Object.assign({d,fill:'none',stroke:K,'stroke-opacity':.7,'stroke-width':.55,'stroke-linecap':'round','stroke-linejoin':'round'},a),p||TOP);
const curve=(P)=>{let d=`M${P[0][0]} ${P[0][1]}`;for(let i=0;i<P.length-1;i++){const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],e=P[Math.min(P.length-1,i+2)];
  d+=`C${(b[0]+(c[0]-a[0])/6).toFixed(1)} ${(b[1]+(c[1]-a[1])/6).toFixed(1)} ${(c[0]-(e[0]-b[0])/6).toFixed(1)} ${(c[1]-(e[1]-b[1])/6).toFixed(1)} ${c[0]} ${c[1]}`;}return d;};
const motion=(g,path,dur,begin)=>el('animateMotion',{path,dur:dur+'s',repeatCount:'indefinite',begin:(begin||0)+'s'},g);
const OBJ=[];const D=(y,fn)=>OBJ.push([y,OBJ.length,fn]);
const shad=(g,x,y,rx)=>el('ellipse',{cx:x+rx*.3,cy:y+.8,rx,ry:Math.max(.9,rx*.26),fill:K,opacity:.12},g);
const person=(g,x,y,c,sk)=>{const q=el('g',{transform:`translate(${x} ${y})`},g);el('ellipse',{cy:.3,rx:1.5,ry:.55,fill:K,opacity:.15},q);el('path',{d:'M-1.3 0L-.9 -3Q0 -3.9 .9 -3L1.3 0z',fill:c},q);el('circle',{cy:-4.5,r:1.05,fill:sk||'#e9c9a8'},q);el('path',{d:'M-1 -5.1q1 -1.2 2 0z',fill:K},q);return q;};
{const g=el('linearGradient',{id:'qg',x1:0,y1:0,x2:0,y2:1},defs);for(const [o,c,a] of [[0,'#2f6a82',1],[.38,'#3f8a84',1],[.66,'#7fae8c',.9],[.88,'#d9cfa6',.6],[1,PAPER,0]])el('stop',{offset:o,'stop-color':c,'stop-opacity':a},g);
 const h=el('linearGradient',{id:'ig',x1:0,y1:0,x2:0,y2:1},defs);for(const [o,c,a] of [[0,'#6f8088',.9],[.6,'#a3aca6',.6],[1,PAPER,0]])el('stop',{offset:o,'stop-color':c,'stop-opacity':a},h);}
// ground washes
for(let i=0;i<34;i++){const x=70+rnd()*280,y=44+rnd()*86;el('ellipse',{cx:x,cy:y,rx:8+rnd()*13,ry:2.5+rnd()*3.4,fill:['#b9cfa8','#dcc99b','#a9c2a0','#e6d6ae'][i%4],opacity:.34},W);}
// rice terraces
{const g=el('g',{},W),cp=el('clipPath',{id:'mnd'},defs);el('ellipse',{cx:88,cy:87,rx:19,ry:10},cp);
 el('ellipse',{cx:88,cy:87,rx:19,ry:10,fill:'#b9cb98',stroke:K,'stroke-opacity':.4,'stroke-width':.5},g);
 const t=el('g',{'clip-path':'url(#mnd)'},g);[0,1,2,3].forEach(i=>{const y=78+i*4.4;L(`M66 ${y+3}Q88 ${y-4} 110 ${y+3}`,{stroke:i%2?'#8fb07a':'#d6d7a4','stroke-width':2.6,'stroke-opacity':1},t);L(`M66 ${y+4.6}Q88 ${y-2.4} 110 ${y+4.6}`,{'stroke-width':.4,'stroke-opacity':.4},t);});}
// river, lake (West Lake), roads
const RV='M131 85C146 83 160 90 162 100S158 113 166 122S171 128 169 134';
L(RV,{stroke:'#7f9f9c','stroke-width':6.6,'stroke-opacity':1},W);L(RV,{stroke:WATER,'stroke-width':5.2,'stroke-opacity':1},W);
L('M150 87.5q2 .8 4 0M160 104q2 .8 4 0M163 118q2 .8 4 0',{stroke:'#fff','stroke-opacity':.9,'stroke-width':.5},W);
el('ellipse',{cx:126,cy:85,rx:18,ry:7,fill:WATER,stroke:'#7f9f9c','stroke-width':.8},W);
{const g=W;L('M114 80.6Q116.4 86 122 91',{stroke:'#e2d3ad','stroke-opacity':1,'stroke-width':1.6},g);L('M116.6 83q.8 -1.7 1.7 1M119.4 88q.9 -1.6 1.8 .8',{stroke:K,'stroke-opacity':.7,'stroke-width':.5},g);
 el('ellipse',{cx:136,cy:83,rx:3.6,ry:1.3,fill:'#a9c2a0',stroke:K,'stroke-opacity':.5,'stroke-width':.4},g);
 for(const [x,y] of [[127.6,87],[131.4,88.3],[128.8,89.8]]){L(`M${x} ${y}v-1.5`,{stroke:K,'stroke-opacity':.9,'stroke-width':.8},g);el('circle',{cx:x,cy:y-1.9,r:.55,fill:K},g);L(`M${x-.9} ${y+.3}h1.8`,{stroke:'#fff','stroke-opacity':.9,'stroke-width':.35},g);}}
const S1=[[178,108],[200,112],[232,113],[262,111],[292,110],[316,108]],S2=[[232,113],[226,100],[222,86]],TRK=[[180,125],[206,126.5],[236,126],[270,123],[298,119]];
for(const P of [S1,S2,TRK]){L(curve(P),{stroke:'#cdb98a','stroke-width':3.2,'stroke-opacity':.9},W);L(curve(P),{stroke:'#eadcb8','stroke-width':2.3,'stroke-opacity':1},W);}
// ---- shanshui mountains
const peak=(x,b,h,w,gr,tx)=>D(b,g=>{const P=[[x-w,b],[x-w*.74,b-h*.34],[x-w*.5,b-h*.3],[x-w*.34,b-h*.74],[x-w*.14,b-h*.7],[x,b-h],[x+w*.16,b-h*.82],[x+w*.3,b-h*.86],[x+w*.46,b-h*.46],[x+w*.7,b-h*.5],[x+w,b]];
 el('path',{d:curve(P)+'z',fill:`url(#${gr})`},g);L(curve(P.slice(1,10)),{'stroke-opacity':tx?.75:.4,'stroke-width':tx?.7:.5},g);
 if(tx)for(const [i,k] of [[3,.3],[5,.42],[7,.3],[8,.2]])L(`M${P[i][0]+.6} ${P[i][1]+1.5}q-1.2 ${h*k*.5} .4 ${h*k}`,{'stroke-opacity':.32,'stroke-width':.45},g);});
for(const [x,b,h,w] of [[92,60,22,13],[152,58,26,13],[190,60,17,10],[218,58,12,8]])peak(x,b,h,w,'ig',0);
D(60.5,g=>{for(const [x,y,rx,ry] of [[120,60,46,3.2],[186,60,30,2.4]])el('ellipse',{cx:x,cy:y,rx,ry,fill:PAPER,opacity:.9},g);});
for(const [x,b,h,w] of [[118,70,43,19],[86,73,25,13],[147,73,29,14],[171,77,17,10]])peak(x,b,h,w,'qg',1);
D(70.2,g=>{L('M120.6 36Q121.6 52 121 72',{stroke:'#7f9f9c','stroke-width':2,'stroke-opacity':.8},g);L('M120.6 36Q121.6 52 121 72',{stroke:'#fff','stroke-width':1.1,'stroke-opacity':1},g);});
D(77.5,g=>{for(const [x,y,rx,ry] of [[104,74,30,2.6],[150,76,24,2.2],[121,77,7,1.6]])el('ellipse',{cx:x,cy:y,rx,ry,fill:'#fbf5e6',opacity:.85},g);});
const pine=(x,y,s,g)=>{L(`M${x} ${y}q${1.2*s} ${-5*s} ${-.2*s} ${-10*s}`,{stroke:'#5a4030','stroke-opacity':1,'stroke-width':.9*s},g);for(let k=0;k<3;k++)el('ellipse',{cx:x+(k%2?1.6:-1.4)*s,cy:y-(4.6+3*k)*s,rx:(4.4-k*.9)*s,ry:1.25*s,fill:k%2?'#3f6a58':'#2f5648',stroke:K,'stroke-opacity':.4,'stroke-width':.3},g);};
const willow=(x,y,s,g)=>{L(`M${x} ${y}q${-1*s} ${-4*s} ${.4*s} ${-8*s}`,{stroke:'#5a4030','stroke-opacity':1,'stroke-width':.9*s},g);for(const dx of [-4,-2.2,-.4,1.6,3.6])L(`M${x+.4*s} ${y-8*s}q${dx*s} ${-2.4*s} ${dx*1.25*s} ${5.4*s}`,{stroke:'#7a9f66','stroke-opacity':1,'stroke-width':.7},g);};
const bamboo=(x,y,g)=>{for(const dx of [-2,0,2.2]){L(`M${x+dx} ${y}q.6 -5 ${dx*.2} -10`,{stroke:'#5f8a5a','stroke-opacity':1,'stroke-width':.6},g);for(const k of [3,6,9])L(`M${x+dx+.2} ${y-k}l2 -1.4M${x+dx+.2} ${y-k}l-2 -1.2`,{stroke:'#4f7d5a','stroke-opacity':1,'stroke-width':.5},g);}};
{const tr=[];for(const [cx,cy,rx,ry,n] of [[96,80,22,4,9],[150,80,12,5,6],[170,84,6,6,4],[78,76,5,5,3],[140,70,10,3,3],[206,66,16,5,5],[104,98,8,4,3]])for(let k=0;k<n*8&&tr.length<60;k++){const x=cx+(rnd()*2-1)*rx,y=cy+(rnd()*2-1)*ry;
  if(Math.hypot(x-126,(y-85)*2.4)<24||Math.hypot(x-88,(y-87)*1.8)<21||Math.hypot(x-148,y-86)<6)continue;if(tr.some(t=>Math.hypot(t[0]-x,t[1]-y)<6.5))continue;tr.push([x,y,.75+rnd()*.35]);}
 for(const [x,y,s] of tr)D(y,g=>pine(x,y,s,g));}
for(const [x,y] of [[112,84],[115.6,88.6],[120,92.4],[141,91],[108,90]])D(y,g=>willow(x,y,.8,g));
for(const [x,y] of [[168,112],[176,119],[157,104],[152,126]])D(y,g=>willow(x,y,.9,g));
// ---- buildings
const roof=(x,y,w,g,c)=>el('path',{d:`M${x-2.4} ${y+.4}Q${x-.8} ${y-.2} ${x+.9} ${y-2.8}H${x+w-.9}Q${x+w+.8} ${y-.2} ${x+w+2.4} ${y+.4}Q${x+w/2} ${y-.9} ${x-2.4} ${y+.4}z`,fill:c||ROOF,stroke:K,'stroke-opacity':.6,'stroke-width':.4,'stroke-linejoin':'round'},g);
const hall=(x,y,w,h,g,o)=>{o=o||{};shad(g,x+w/2,y,w*.62);poly([[x,y],[x+w,y],[x+w,y-h],[x,y-h]],o.wall||WALL,g);
 const n=Math.max(2,Math.round(w/3.2));for(let i=0;i<=n;i++)L(`M${x+w*i/n} ${y}v${-h}`,{stroke:o.col||'#8a3a2c','stroke-opacity':1,'stroke-width':.6},g);
 for(let i=0;i<n;i++){if(o.door===i){el('rect',{x:x+w*(i+.2)/n,y:y-h*.72,width:w*.6/n,height:h*.72,fill:K,opacity:.75},g);continue;}const wx=x+w*(i+.25)/n,ww=w*.5/n;WIN.push({r:el('rect',{x:wx.toFixed(1),y:(y-h*.74).toFixed(1),width:ww.toFixed(1),height:(h*.42).toFixed(1),fill:WDARK,class:'win'},g),x:wx+ww/2,y:y-h*.5});}
 roof(x,y-h,w,g,o.roof);if(o.up){const u=o.up;poly([[x+u,y-h-2.6],[x+w-u,y-h-2.6],[x+w-u,y-h-2.6-o.uh],[x+u,y-h-2.6-o.uh]],o.wall||WALL,g);for(const k of [0,.5,1])L(`M${x+u+(w-2*u)*k} ${y-h-2.6}v${-o.uh}`,{stroke:o.col||'#8a3a2c','stroke-opacity':1,'stroke-width':.6},g);WIN.push({r:el('rect',{x:x+w/2-1.2,y:y-h-2.2-o.uh,width:2.4,height:o.uh-.8,fill:WDARK,class:'win'},g),x:x+w/2,y:y-h-3-o.uh/2});roof(x+u,y-h-2.6-o.uh,w-2*u,g,o.roof);}
 if(o.flag){L(`M${x+w+1.6} ${y}v${-h-5}`,{stroke:'#5a4030','stroke-opacity':1,'stroke-width':.5},g);el('rect',{x:x+w+1.6,y:y-h-5,width:2.2,height:4.6,fill:o.flag,stroke:K,'stroke-opacity':.4,'stroke-width':.3},g);}};
const pagoda=(x,y,n,w,g,c)=>{shad(g,x,y,w+1.6);for(let i=0;i<n;i++){const yy=y-i*2.9,ww=w-i*(w-.9)/n;poly([[x-ww,yy],[x+ww,yy],[x+ww,yy-1.9],[x-ww,yy-1.9]],c||'#d9a074',g,{'stroke-width':.3});el('path',{d:`M${x-ww-1.5} ${yy-1.7}Q${x-ww} ${yy-2} ${x-ww*.7} ${yy-3}H${x+ww*.7}Q${x+ww} ${yy-2} ${x+ww+1.5} ${yy-1.7}z`,fill:ROOF,stroke:K,'stroke-opacity':.5,'stroke-width':.3},g);}L(`M${x} ${y-n*2.9-.1}v-3.4`,{stroke:'#b8862f','stroke-opacity':1,'stroke-width':.7},g);};
const pavilion=(x,y,g)=>{shad(g,x,y,4.4);for(const dx of [-2.8,-1,1,2.8])L(`M${x+dx} ${y}v-4.4`,{stroke:'#8a3a2c','stroke-opacity':1,'stroke-width':.6},g);roof(x-3.4,y-4.4,6.8,g);L(`M${x} ${y-7.2}v-1.6`,{'stroke-width':.5},g);};
const parasol=(x,y,c,g)=>{L(`M${x} ${y}v-5`,{stroke:'#5a4030','stroke-opacity':1,'stroke-width':.5},g);el('path',{d:`M${x-3.4} ${y-4.6}Q${x} ${y-8.4} ${x+3.4} ${y-4.6}Q${x} ${y-3.6} ${x-3.4} ${y-4.6}z`,fill:c,stroke:K,'stroke-opacity':.5,'stroke-width':.35},g);};
const junk=(g,s,sail)=>{const q=el('g',{transform:`scale(${s})`},g);el('path',{d:'M-8 0q8 3.4 16 0l1.6 -2.6q-9.6 1.6 -19.2 0z',fill:WOOD,stroke:K,'stroke-opacity':.6,'stroke-width':.4},q);el('path',{d:'M-3.6 -2q3.6 -4 7.2 0z',fill:'#d9c79a',stroke:K,'stroke-opacity':.5,'stroke-width':.35},q);
 if(sail){L('M5 -2.4v-13',{stroke:'#5a4030','stroke-opacity':1,'stroke-width':.6},q);el('path',{d:'M5.4 -15q5 2 5.6 11h-5.6z',fill:'#d8b877',stroke:K,'stroke-opacity':.55,'stroke-width':.35},q);for(const k of [-12,-9.4,-6.8])L(`M5.4 ${k}h${5.6-(-4-k)*-.06*8>0?4.2+(k+12)*.26:4}`,{'stroke-width':.3,'stroke-opacity':.6},q);}
 else L('M-6.4 -2.2l-2.4 -4.6',{stroke:'#5a4030','stroke-opacity':1,'stroke-width':.5},q);return q;};
const camel=(g,c)=>{el('path',{d:'M-3 -2.6q.4 -2 1.6 -1.2q.8 -2.2 2 0q1.4 -.8 1.8 1.2l1.2 -2.6q.6 -1 1.4 -.4l-.3 .9q-.6 -.2 -.9 .4l-.9 3.5v2.8h-.7v-2.4h-3v2.4h-.7v-2.4q-.8 -.6 -.5 -2.2z',fill:c||'#b58c58',stroke:K,'stroke-opacity':.55,'stroke-width':.3,'stroke-linejoin':'round'},g);};
// academy halls and hamlets in the hills
D(66.5,g=>{hall(196,66,9,4.2,g,{door:1});});D(71,g=>hall(206,71,7,3.8,g,{door:0}));D(74,g=>pavilion(186,74,g));D(69.4,g=>bamboo(214,69,g));
D(79,g=>pavilion(160,79,g));D(86.6,g=>pagoda(148,87,5,2.4,g));
D(97,g=>{pavilion(135,97,g);person(g,135,97.2,'#5b7f9a');poly([[132.6,96.4],[137.4,96.4],[137,97.4],[133,97.4]],'#6b4a3a',g,{'stroke-width':.25});});
// physics: the armillary clock tower on its hill, a gnomon
{const g=W;el('ellipse',{cx:266,cy:69,rx:38,ry:11,fill:'#c9d3aa',opacity:.75},g);el('ellipse',{cx:266,cy:67.4,rx:38,ry:11,fill:'#dcdcb4',stroke:K,'stroke-opacity':.4,'stroke-width':.5},g);for(const [rx,ry] of [[28,7.4],[17,4.4]])el('ellipse',{cx:266,cy:67,rx,ry,fill:'none',stroke:K,'stroke-opacity':.16,'stroke-width':.5},g);}
D(68,g=>{const x=252,y=68;shad(g,x,y,8);poly([[x-6,y],[x+6,y],[x+4.6,y-9],[x-4.6,y-9]],'#c9a271',g);for(const k of [-3,0,3])el('rect',{x:x+k-.8,y:y-6.4,width:1.6,height:3,fill:K,opacity:.6},g);roof(x-5,y-9,10,g);
 poly([[x-3.6,y-11.8],[x+3.6,y-11.8],[x+3,y-17],[x-3,y-17]],'#d6b383',g);WIN.push({r:el('rect',{x:x-1.1,y:y-15.6,width:2.2,height:2.8,fill:WDARK,class:'win'},g),x:x,y:y-14});roof(x-3.4,y-17,6.8,g);
 L(`M${x-2.6} ${y-19.8}h5.2M${x-2} ${y-19.8}v-1.4M${x+2} ${y-19.8}v-1.4`,{'stroke-width':.5},g);for(const [rx,ry,r] of [[3.4,3.4,0],[3.4,1.3,0],[1.3,3.4,0],[3.4,1.3,55]])el('ellipse',{cx:x,cy:y-24.6,rx,ry,fill:'none',stroke:'#b8862f','stroke-width':.6,transform:`rotate(${r} ${x} ${y-24.6})`},g);el('circle',{cx:x,cy:y-24.6,r:.9,fill:CIN},g);});
D(69,g=>{const x=282,y=69;el('ellipse',{cx:x,cy:y,rx:6,ry:2,fill:'#e9dfc4',stroke:K,'stroke-opacity':.5,'stroke-width':.4},g);for(let i=0;i<8;i++)L(`M${x+5*Math.cos(i*.785)} ${y+1.7*Math.sin(i*.785)}l${-.9*Math.cos(i*.785)} ${-.3*Math.sin(i*.785)}`,{'stroke-width':.35},g);L(`M${x} ${y}l1.6 -6`,{'stroke-width':.8,'stroke-opacity':.9},g);L(`M${x} ${y}l-4 1`,{'stroke-width':.5,'stroke-opacity':.3},g);});
for(const [x,y] of [[240,74],[230,66]])D(y,g=>pine(x,y,.9,g));
for(const [x,y,s,dur] of [[300,64,1,8],[311,60,.9,10],[306,70,.95,9]])D(y,g=>{shad(g,x,y,4);poly([[x-1.1,y],[x-.6,y-12*s],[x+.6,y-12*s],[x+1.1,y]],'#fbf5e6',g);const b=el('g',{},g);for(let i=0;i<3;i++){L(`M${x} ${y-12*s}L${x+Math.sin(i*2.094)*7*s} ${y-12*s-Math.cos(i*2.094)*7*s}`,{stroke:'#fbf5e6','stroke-opacity':1,'stroke-width':1.1},b);L(`M${x} ${y-12*s}L${x+Math.sin(i*2.094)*7*s} ${y-12*s-Math.cos(i*2.094)*7*s}`,{'stroke-opacity':.45,'stroke-width':.35},b);}
  el('animateTransform',{attributeName:'transform',type:'rotate',values:`0 ${x} ${y-12*s};360 ${x} ${y-12*s}`,dur:dur+'s',repeatCount:'indefinite'},b);el('circle',{cx:x,cy:y-12*s,r:.9,fill:'#8a8378'},g);});
D(72,g=>{const x=291,y=72;shad(g,x,y,5);L(`M${x} ${y}L${x-2.4} ${y-5}M${x} ${y}L${x+2.4} ${y-5}M${x} ${y}V${y-6}`,{},g);const d=el('g',{transform:`translate(${x} ${y-6}) rotate(-32)`},g);el('path',{d:'M-6 -2Q0 6 6 -2z',fill:'#fbf5e6',stroke:K,'stroke-opacity':.7,'stroke-width':.6},d);L('M0 1V-5',{stroke:CIN,'stroke-opacity':1,'stroke-width':.8},d);el('circle',{cy:-5.4,r:.9,fill:CIN},d);});
D(64,g=>pavilion(322,65,g));
// beacon pagoda on the headland
D(88,g=>{const x=339,y=88,b=el('g',{},g);el('path',{d:`M${x} ${y-24}L${x+30} ${y-32}L${x+30} ${y-16}z`,fill:'#f2c24e',opacity:.2},b);smil(b,'rotate',`-12 ${x} ${y-24};12 ${x} ${y-24};-12 ${x} ${y-24}`,7);pagoda(x,y,7,3.2,g,'#f3e6cf');el('circle',{cx:x,cy:y-22.4,r:1.5,fill:'#f2c24e',stroke:K,'stroke-opacity':.4,'stroke-width':.3},g);});
L('M70 70A130 58 0 0 1 330 70',{'stroke-dasharray':'1.5 3.2','stroke-opacity':.35});
// ---- the river town
// city gate
D(108,g=>{const x=222,y=109;shad(g,x+9,y,14);poly([[x-1,y],[x+19,y],[x+17,y-9],[x+1,y-9]],'#b9ab94',g);for(const k of [3,6])L(`M${x-.4+k*.22} ${y-k}h${19.8-k*.44}`,{'stroke-opacity':.25,'stroke-width':.35},g);el('path',{d:`M${x+6.4} ${y}v-4a2.6 2.6 0 0 1 5.2 0v4z`,fill:K,opacity:.8},g);
 for(let i=0;i<9;i++)el('rect',{x:x+1.2+i*1.9,y:y-10.2,width:1.1,height:1.2,fill:'#b9ab94',stroke:K,'stroke-opacity':.4,'stroke-width':.25},g);
 hall(x+3,y-9,13,4.4,g,{up:2.4,uh:3.6,roof:'#4f6a66'});});
{const HS=[[244,100,9,4.6,{up:1.6,uh:3.4,flag:CIN,door:1}],[258,98,8,4.2,{door:0}],[270,99,9,4.4,{flag:'#f3ead7'}],[283,98,8,4.2,{up:1.4,uh:3.2,door:1}],[295,101,7,4,{}],[306,103,7,4,{door:0}],
 [240,106.5,7,4,{door:1}],[251,106,8,4.2,{flag:'#2f5f78'}],[274,106,8,4.2,{door:0}],[297,108,8,4,{flag:CIN}],
 [240,121,8,4.2,{door:1,flag:'#f3ead7'}],[252,120.4,9,4.4,{up:1.8,uh:3.2}],[265,119.6,8,4.2,{door:0}],[277,118.6,8,4.2,{flag:CIN}],[289,117,7,4,{door:1}],[204,104,8,4.2,{door:1}],[190,103,8,4.2,{flag:'#2f5f78'}],[196,121,8,4.2,{door:0}],[209,122,7,4,{}]];
 for(const [x,y,w,h,o] of HS)D(y,g=>hall(x,y,w,h,g,o));}
for(const [x,y,c] of [[237,115,'#e6d6ae'],[246,116,CIN],[258,115.4,'#f3ead7'],[268,114.6,'#c9a45c'],[282,113.6,'#e6d6ae'],[212,114.6,CIN],[188,112,'#f3ead7']])D(y,g=>parasol(x,y,c,g));
// kiln with smoke
D(98.5,g=>{const x=325,y=98;shad(g,x,y,6);el('path',{d:`M${x-5} ${y}q0 -8 5 -8q5 0 5 8z`,fill:'#b98a66',stroke:K,'stroke-opacity':.6,'stroke-width':.4},g);el('path',{d:`M${x-1.4} ${y}v-2.4a1.4 1.4 0 0 1 2.8 0v2.4z`,fill:K,opacity:.8},g);
 for(const b of [0,-3]){const p=el('g',{},g);el('animate',{attributeName:'opacity',values:'0;.6;0',dur:'6s',begin:b+'s',repeatCount:'indefinite'},p);el('animateTransform',{attributeName:'transform',type:'translate',values:'0 0;-4 -12',dur:'6s',begin:b+'s',repeatCount:'indefinite'},p);el('circle',{cx:x,cy:y-10,r:2.2,fill:'#f6f0e2'},p);el('circle',{cx:x+1.6,cy:y-11,r:1.5,fill:'#f6f0e2'},p);}});
// the rainbow bridge
D(114,g=>{el('path',{d:'M146 117Q163 96 180 117L176.6 117Q163 101.6 149.4 117z',fill:WOOD,stroke:K,'stroke-opacity':.65,'stroke-width':.45},g);L('M147 115.6Q163 95.4 179 115.6',{stroke:'#6b4a3a','stroke-opacity':1,'stroke-width':.6},g);
 for(let i=1;i<8;i++){const t=i/8,x=147+32*t,y=115.6-2*10.1*2*t*(1-t);L(`M${x} ${y+.2}v-1.7`,{stroke:'#6b4a3a','stroke-opacity':1,'stroke-width':.4},g);}
 L('M147 113.9Q163 93.7 179 113.9',{stroke:'#6b4a3a','stroke-opacity':.9,'stroke-width':.4},g);
 for(const [t,c] of [[.28,'#5b7f9a'],[.4,CIN],[.5,'#6f8f6a'],[.6,'#c9a45c'],[.72,'#7a5a7a']]){const x=147+32*t,y=115.2-2*10.1*2*t*(1-t);person(g,x,y,c);}
 parasol(159.6,107.6,'#f3ead7',g);parasol(167,107.4,CIN,g);});
const tower=(x,y,w,h,fc,sc,g)=>{const dd=w*.5,dy=dd*.55;poly([[x,y],[x+w,y],[x+w,y-h],[x,y-h]],fc,g);poly([[x+w,y],[x+w+dd,y-dy],[x+w+dd,y-h-dy],[x+w,y-h]],sc,g);poly([[x,y-h],[x+w,y-h],[x+w+dd,y-h-dy],[x+dd,y-h-dy]],mix(fc,'#ffffff',.5),g);
 const nc=Math.max(1,Math.floor((w-1)/3)),nr=Math.max(1,Math.floor((h-2.5)/3.7)),gp=w/nc;for(let j=0;j<nr;j++)for(let i=0;i<nc;i++){const wx=x+gp*(i+.5)-.7,wy=y-h+2.4+3.7*j;WIN.push({r:el('rect',{x:wx.toFixed(1),y:wy.toFixed(1),width:1.4,height:1.9,fill:WDARK,opacity:.85,class:'win'},g),x:wx+.7,y:wy+.9});}};
for(const [x,y,w,h,k] of [[247,95,7,15,0],[255,96.6,6,10,1],[271,94.6,7,20,2],[277,96.8,6,12,0],[296,96.6,7,17,1],[303,98.6,6,10,2]])D(y,g=>{tower(x,y,w,h,['#c5cfd2','#b6c3c8','#d2d5cf'][k],['#8fa0a8','#84959e','#a3a9a5'][k],g);});
D(97.6,g=>{for(const [x,rx] of [[252,12],[276,11],[302,13]])el('ellipse',{cx:x,cy:95.6,rx,ry:2.6,fill:'#fbf5e6',opacity:.88},g);});
// easter eggs in ink: Taipei 101, Ping An, Tech Tower
D(95.2,g=>{const x=264,y=95,A='#9fbdb2',B='#6f9489';
 poly([[x-5.4,y],[x+5.4,y],[x+4.2,y-7],[x-4.2,y-7]],A,g);
 for(let i=0;i<8;i++){const yy=y-7-i*3.3;poly([[x-3.3,yy],[x+3.3,yy],[x+4.3,yy-3.3],[x-4.3,yy-3.3]],A,g);poly([[x+.9,yy],[x+3.3,yy],[x+4.3,yy-3.3],[x+1.1,yy-3.3]],B,g,{'stroke-opacity':0});WIN.push({r:el('rect',{x:x-1.6,y:yy-2.3,width:1.5,height:1.2,fill:WDARK,class:'win'},g),x:x,y:yy-1.7});}
 const t=y-7-26.4;poly([[x-2.6,t],[x+2.6,t],[x+2.2,t-2.6],[x-2.2,t-2.6]],A,g);poly([[x-1.4,t-2.6],[x+1.4,t-2.6],[x+1,t-4.6],[x-1,t-4.6]],B,g);L(`M${x} ${t-4.6}v-7`,{'stroke-opacity':.9,'stroke-width':.7},g);
 el('ellipse',{cx:x,cy:y-3,rx:13,ry:3,fill:'#fbf5e6',opacity:.9},g);});
D(96.4,g=>{const x=288,y=96,A='#c9d2d2',B='#93a3a6';
 poly([[x-4.8,y],[x+4.8,y],[x+3.1,y-29],[x+1.3,y-35],[x-1.3,y-35],[x-3.1,y-29]],A,g);poly([[x+1,y],[x+4.8,y],[x+3.1,y-29],[x+1.3,y-35],[x+.4,y-35]],B,g,{'stroke-opacity':0});
 L(`M${x-2.6} ${y}L${x-1.7} ${y-31}M${x-.4} ${y}L${x-.2} ${y-34}M${x+2.4} ${y}L${x+1.6} ${y-31}`,{stroke:'#fff','stroke-opacity':.7,'stroke-width':.45},g);L(`M${x} ${y-35}v-8`,{'stroke-opacity':.9,'stroke-width':.7},g);
 for(let i=0;i<5;i++)WIN.push({r:el('rect',{x:x-2,y:y-28+i*4.6,width:1.4,height:1.6,fill:WDARK,class:'win'},g),x:x-1.3,y:y-27+i*4.6});el('ellipse',{cx:x,cy:y-3,rx:12,ry:3,fill:'#fbf5e6',opacity:.9},g);});
D(99,g=>{const x=206,y=98,BR='#b56a52',BS='#8a4a38';shad(g,x+8,y,10);
 poly([[x,y],[x+16,y],[x+16,y-6],[x,y-6]],BR,g);for(const k of [2,5,10.4,13.4])WIN.push({r:el('rect',{x:x+k,y:y-4.6,width:1.3,height:1.9,fill:WDARK,class:'win'},g),x:x+k+.6,y:y-3.6});roof(x,y-6,16,g);
 poly([[x+5.2,y+.4],[x+10.8,y+.4],[x+10.8,y-16],[x+5.2,y-16]],BR,g);poly([[x+10.8,y+.4],[x+12.6,y-.6],[x+12.6,y-17],[x+10.8,y-16]],BS,g);
 el('rect',{x:x+5.2,y:y-16,width:5.6,height:3,fill:'#f7efdd',stroke:K,'stroke-opacity':.4,'stroke-width':.3},g);el('text',{x:x+8,y:y-13.7,'text-anchor':'middle',style:"font:700 2.2px 'IBM Plex Sans',Arial,sans-serif;letter-spacing:.2px",fill:'#8a2f24'},g).textContent='TECH';
 poly([[x+4.4,y-16],[x+8,y-25],[x+11.6,y-16]],'#5d6b66',g);poly([[x+8,y-25],[x+11.6,y-16],[x+13.4,y-17]],'#46524e',g);L(`M${x+8} ${y-25}v-2.6`,{'stroke-width':.5},g);el('path',{d:`M${x+6.8} ${y+.4}v-3.6a1.2 1.2 0 0 1 2.4 0v3.6z`,fill:K,opacity:.8},g);});
// ---- arts: opera stage, scholar's rock, painter with a scroll, lanterns, kite
D(121,g=>{const x=100,y=120;shad(g,x+8,y,11);poly([[x-1,y],[x+17,y],[x+17,y-2.6],[x-1,y-2.6]],'#c9a271',g);for(const k of [0,5.3,10.7,16])L(`M${x+k} ${y-2.6}v-7`,{stroke:'#8a3a2c','stroke-opacity':1,'stroke-width':.8},g);
 poly([[x+.4,y-2.6],[x+15.6,y-2.6],[x+15.6,y-8],[x+.4,y-8]],'#e9d0b0',g,{'stroke-opacity':.2});person(g,x+5.4,y-2.8,CIN);person(g,x+10.6,y-2.8,'#2f5f78');L(`M${x+11.6} ${y-6}l2.6 -2.6`,{'stroke-width':.4},g);
 roof(x-1,y-9.6,18,g,'#4f6a66');el('rect',{x:x+5,y:y-13.6,width:6,height:1.9,fill:CIN,stroke:K,'stroke-opacity':.4,'stroke-width':.3},g);});
for(const [x,y,c] of [[98,124,'#6f8f6a'],[104,125.2,'#c9a45c'],[110,125,'#5b7f9a'],[116,124,'#7a5a7a']])D(y+1,g=>person(g,x,y,c));
D(123,g=>{const x=149,y=124;el('ellipse',{cx:x,cy:y,rx:5,ry:1.5,fill:K,opacity:.12},g);el('path',{d:`M${x-3} ${y}q-2.6 -5 .4 -8q-1.6 -4 2 -6.6q3.4 -1 3 3q2.6 2 .6 5.4q2 3.6 -.6 6.2z`,fill:'#c9cfc6',stroke:K,'stroke-opacity':.7,'stroke-width':.5},g);for(const [dx,dy,r] of [[-.4,-4,1],[.8,-9.4,.8],[1.4,-2,.6]])el('ellipse',{cx:x+dx,cy:y+dy,rx:r,ry:r*1.3,fill:PAPER,stroke:K,'stroke-opacity':.5,'stroke-width':.3},g);});
D(110,g=>{const x=120,y=109;poly([[x-5,y-1.6],[x+5,y-1.6],[x+5,y-2.6],[x-5,y-2.6]],'#6b4a3a',g,{'stroke-width':.25});L(`M${x-4} ${y-1.6}v1.8M${x+4} ${y-1.6}v1.8`,{'stroke-width':.5},g);el('rect',{x:x-4,y:y-3.5,width:8,height:1,fill:'#fbf5e6',stroke:K,'stroke-opacity':.5,'stroke-width':.25},g);L(`M${x-2.6} ${y-3}q1 -.5 2 0t2 0`,{stroke:'#3f8a84','stroke-opacity':1,'stroke-width':.4},g);person(g,x,y-3.6,'#3a4a5a');});
D(104,g=>bamboo(108,104,g));D(113,g=>bamboo(128,114,g));
const lc=[CIN,CIN,CIN,CIN,CIN];const LA=[96,112,134,116],lanP=t=>{const x=lerp(LA[0],LA[2],t),y=lerp(LA[1],LA[3],t)+5*Math.sin(Math.PI*t);return [x,y];};
const lan=(t,c,g)=>{const [x,y]=lanP(t);L(`M${x} ${y}v1.2`,{},g);el('ellipse',{cx:x,cy:y+3,rx:1.5,ry:1.8,fill:c,stroke:K,'stroke-opacity':.5,'stroke-width':.35},g);L(`M${x} ${y+4.8}v1.2`,{stroke:'#c9a45c','stroke-opacity':1,'stroke-width':.4},g);return [x,y+3];};
D(118,g=>{L(curve([0,.25,.5,.75,1].map(lanP)),{},g);for(const t of [0,1])L(`M${lanP(t)[0]} ${lanP(t)[1]+8}v-8`,{stroke:'#5a4030','stroke-opacity':1,'stroke-width':.9},g);[.15,.38,.62,.85].forEach((t,i)=>lan(t,lc[i],g));});
D(200,g0=>{const Kp=[182,84],H=[176,99],k=el('g',{},g0);const kk=el('g',{},k);el('path',{d:'M-4 0q2 -3.4 4 -1q2 -2.4 4 1q-2 .4 -2.6 2.6l-1.4 -1.6l-1.4 1.6q-.6 -2.2 -2.6 -2.6z',fill:CIN,stroke:K,'stroke-opacity':.5,'stroke-width':.3},kk);L('M0 2.6Q-1.6 5 0 7T0 11',{stroke:CIN,'stroke-opacity':1,'stroke-width':.5},kk);
 kk.setAttribute('transform',`translate(${Kp[0]} ${Kp[1]})`);const p=L(`M${Kp[0]} ${Kp[1]+2}L${H[0]} ${H[1]-3}`,{'stroke-opacity':.5,'stroke-width':.35},k);
 el('animateTransform',{attributeName:'transform',type:'translate',values:`${Kp[0]} ${Kp[1]};${Kp[0]+7} ${Kp[1]-4};${Kp[0]+3} ${Kp[1]+2};${Kp[0]} ${Kp[1]}`,dur:'11s',repeatCount:'indefinite',calcMode:'spline',keySplines:'.4 0 .6 1;.4 0 .6 1;.4 0 .6 1'},kk);
 el('animate',{attributeName:'d',values:`M${Kp[0]} ${Kp[1]+2}L${H[0]} ${H[1]-3};M${Kp[0]+7} ${Kp[1]-2}L${H[0]} ${H[1]-3};M${Kp[0]+3} ${Kp[1]+4}L${H[0]} ${H[1]-3};M${Kp[0]} ${Kp[1]+2}L${H[0]} ${H[1]-3}`,dur:'11s',repeatCount:'indefinite',calcMode:'spline',keySplines:'.4 0 .6 1;.4 0 .6 1;.4 0 .6 1'},p);person(k,H[0],H[1],'#5b7f9a');});
// farmer and ox in the paddies, people in town
D(99,g=>{const x=92,y=98;el('path',{d:`M${x-3} ${y-2.4}q3 -1.6 6 0v2.4h-.8v-1.6h-4.4v1.6h-.8z`,fill:'#6b5a4a',stroke:K,'stroke-opacity':.5,'stroke-width':.3},g);el('circle',{cx:x+3.6,cy:y-2.8,r:1,fill:'#6b5a4a'},g);L(`M${x+3.4} ${y-3.8}q1 -1 1.6 0`,{'stroke-width':.35},g);person(g,x-5.4,y+.4,'#8a7a5a');poly([[x-7.4,y-4.9],[x-5.4,y-6.4],[x-3.4,y-4.9]],'#d9b86a',g,{'stroke-width':.25});});
for(const [x,y,c,sk] of [[200,112.6,CIN],[214,113.4,'#5b7f9a','#d6a77f'],[226,113.6,'#6f8f6a'],[244,113,'#c9a45c'],[256,112.4,'#7a5a7a'],[270,111.6,'#5b7f9a'],[286,111,'#8a7a5a','#d6a77f'],[300,110.4,CIN],[262,123.6,'#6f8f6a'],[230,117.4,'#3a4a5a'],[224,97,'#c9a45c'],[193,108.4,'#5b7f9a'],[264,61,'#f3ead7'],[201,70,'#5b7f9a']])D(y+1,g=>person(g,x,y,c,sk));
for(const [P,d,b,c] of [[S1.slice(1,5),40,0,'#c9a45c'],[S1.slice(1,5).reverse(),48,-9,'#5b7f9a']])D(112,g=>{const q=el('g',{},g);person(q,0,0,c);motion(q,curve(P),d,b);});
// high-speed train on the south line; a camel caravan arrives at the pier
D(127,g=>{L(curve(TRK),{stroke:'#6b5a4a','stroke-opacity':.8,'stroke-width':.5,'stroke-dasharray':'.8 1.4'},g);const q=el('g',{},g);
 for(const dx of [0,-8.4,-16.8])poly([[dx-4,1],[dx-4,-2.6],[dx+4,-2.6],[dx+4,1]],'#fbf8f0',q);el('path',{d:'M4 1v-3.600h3q3.400 .8 5 3.600z',fill:'#fbf8f0',stroke:K,'stroke-opacity':.5,'stroke-width':.4},q);
 L('M-20.800 -.2H9.600',{stroke:'#e07a2f','stroke-opacity':1,'stroke-width':.7},q);L('M-19.600 -1.600H6',{stroke:'#3a4a5a','stroke-opacity':.9,'stroke-width':.6,'stroke-dasharray':'1.6 .7'},q);
 motion(q,curve(TRK)+curve(TRK.slice().reverse()).replace('M','L'),34,-6);});
D(115.5,g=>{for(const dx of [0,-7.6,-15.2]){const c=el('g',{transform:`translate(${313+dx} 115) scale(1.1)`},g);camel(c);}person(g,319,115.2,'#8a7a5a');});
// ---- on the water
{const pier=el('g',{},SEA);poly([[314,111],[334,113.6],[334,115.6],[314,113.4]],'#b08a5c',pier);for(const x of [320,327,333])L(`M${x} ${112+(x-314)*.13+1.6}v3`,{'stroke-width':.6},pier);
 const a=el('g',{},el('g',{transform:'translate(330 121)'},SEA));junk(a,1.1,1);smil(a,'translate','0 0;0 1.2;0 0',4.5);
 const b=el('g',{},el('g',{transform:'translate(349 102)'},SEA));junk(b,.8,1);smil(b,'translate','0 0;0 1.4;0 0',3.6);
 const c=el('g',{},el('g',{transform:'translate(292 130)'},SEA));junk(c,.6,0);smil(c,'translate','0 0;0 1;0 0',4.1);
 const lk=el('g',{},W);const lb=el('g',{},lk);junk(lb,.32,0);motion(lk,'M122 86.4L130 85.2L122 86.4',30,0);
 const rb=el('g',{},TOP);const rr=el('g',{},rb);junk(rr,.5,0);el('animateMotion',{path:'M162 101C158 110 160 114 166 122',dur:'24s',repeatCount:'indefinite',keyPoints:'0;1;0',keyTimes:'0;.5;1',calcMode:'linear'},rb);
 {const s=el('g',{},el('g',{transform:'translate(-112 35) scale(.5)'},SEA));poly([[322,119],[350,119],[346,125],[326,125]],'#4a5a66',s);for(const [x,y,c] of [[325,115,'#c9a45c'],[331,115,CIN],[337,115,'#6f8f6a'],[328,111,'#6f8f6a'],[334,111,'#c9a45c']])poly([[x,y+4],[x+5.4,y+4],[x+5.4,y],[x,y]],c,s);poly([[341,122],[346,122],[346,113],[341,113]],'#fbf5e6',s);smil(s,'translate','0 0;0 1.2;0 0',4.5);}
 // lone fisherman, islet with a pine
 const f=el('g',{},el('g',{transform:'translate(46 82)'},SEA));junk(f,.55,0);person(f,-1,-1.2,'#8a7a5a');poly([[-3,-5.8],[-1,-7.2],[1,-5.8]],'#d9b86a',f,{'stroke-width':.25});L('M0 -3.6L8 -7.4L8.6 .6',{'stroke-width':.3},f);smil(f,'translate','0 0;0 1;0 0',5.2);
 const i=el('g',{},SEA);el('path',{d:'M38 104q4 -6 9 -3.6q5 -3.4 10 3.6q-9.6 2.6 -19 0z',fill:'#cfc6a6',stroke:K,'stroke-opacity':.6,'stroke-width':.45},i);pine(48,101,.9,i);
}
// draw the sorted objects, back to front
OBJ.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);{const own=el('g',{},TOP);for(const o of OBJ)o[2](own);}
// auspicious clouds
for(const [x,y,s,d,b] of [[132,52,1,44,-4],[236,84,.9,52,-20],[296,52,.8,60,-30]]){const g=el('g',{style:'pointer-events:none'},TOP);
 el('path',{d:`M${x} ${y}q-5 0 -5 -3q0 -3 4 -2.6q1 -4 6 -3.4q3 -3 7 0q5 -.6 5 3.6q4 .4 3.4 3.4q-.6 2.4 -5 2z`,fill:'#fbf5e6',opacity:.92,transform:`translate(${x*(1-s)} ${y*(1-s)}) scale(${s})`},g);
 L(`M${x-1} ${y-.2}q-4 0 -3.6 -2.6q.4 -2.4 3.4 -1.6q1.4 .6 .6 1.6M${x+4} ${y-6}q3 -2.6 6 0q2 1.6 0 2.6M${x+12} ${y-.2}q4 .2 3.6 -2.2q-.4 -2 -2.6 -1.4`,{'stroke-opacity':.55,'stroke-width':.45,transform:`translate(${x*(1-s)} ${y*(1-s)}) scale(${s})`},g);
 el('animateTransform',{attributeName:'transform',type:'translate',values:'0 0;24 -3;0 0',dur:d+'s',begin:b+'s',repeatCount:'indefinite',calcMode:'spline',keySplines:'.4 0 .6 1;.4 0 .6 1'},g);}
// sun, moon and a crane on the high arc
const sun=el('g',{},TOP),moon=el('g',{},TOP),sat=el('g',{},TOP);el('circle',{r:8.4,fill:CIN,opacity:.16},sun);el('circle',{r:4.8,fill:'#c9432f',stroke:K,'stroke-opacity':.4,'stroke-width':.4},sun);
el('path',{d:'M0 -4.2A4.2 4.2 0 1 0 0 4.2A3.2 3.2 0 1 1 0 -4.2z',fill:'#fbf5e6',stroke:K,'stroke-opacity':.5,'stroke-width':.5},moon);
el('rect',{x:-1.4,y:-.9,width:2.8,height:1.8,fill:'#e6e2d6',stroke:K,'stroke-opacity':.7,'stroke-width':.4},sat);el('rect',{x:-5,y:-.7,width:3,height:1.4,fill:'#2f5f78'},sat);el('rect',{x:2,y:-.7,width:3,height:1.4,fill:'#2f5f78'},sat);
for(const [d,dur,b,s] of [['M84 58C120 38 150 50 190 40S270 30 322 46',38,0,1],['M70 66C112 48 146 60 186 50S262 40 312 54',38,-2.2,.8],['M326 60C290 44 250 58 214 50S130 44 86 62',52,-21,.9]]){
 const g=el('g',{style:'pointer-events:none'},TOP),c=el('g',{transform:`scale(${s})`},g);
 el('path',{d:'M-1.600 .4q-1.400 -.6 -3.600 0M1.800 .2l3.400 .8',stroke:K,'stroke-width':.5,'stroke-linecap':'round',fill:'none'},c);
 const wg=el('path',{d:'M-5.400 -2.600Q-2.400 -3 0 0Q2.400 -3 5.400 -2.600Q3 -1.200 1.400 1L-1.400 1Q-3 -1.200 -5.400 -2.600z',fill:'#fff',stroke:K,'stroke-opacity':.7,'stroke-width':.35,'stroke-linejoin':'round'},c);
 el('animate',{attributeName:'d',dur:'1.6s',repeatCount:'indefinite',values:'M-5.400 -2.600Q-2.400 -3 0 0Q2.400 -3 5.400 -2.600Q3 -1.200 1.400 1L-1.400 1Q-3 -1.200 -5.400 -2.600z;M-5.400 1.400Q-2.400 -.6 0 0Q2.400 -.6 5.400 1.400Q3 1.200 1.400 1L-1.400 1Q-3 1.200 -5.400 1.400z;M-5.400 -2.600Q-2.400 -3 0 0Q2.400 -3 5.400 -2.600Q3 -1.200 1.400 1L-1.400 1Q-3 -1.200 -5.400 -2.600z'},wg);
 el('circle',{cx:d[1]=='3'?-3.2:3.2,cy:.3,r:.55,fill:CIN},c);
 el('animateMotion',{path:d,dur:dur+'s',begin:b+'s',repeatCount:'indefinite'},g);el('animate',{attributeName:'opacity',values:'0;1;1;0',keyTimes:'0;.08;.92;1',dur:dur+'s',begin:b+'s',repeatCount:'indefinite'},g);}
// pop-in items (appear as data arrives in phase 2)
const POP={n:[],p:[],a:[]};
for(const [x,y] of [[100,94],[146,96],[138,76],[160,90],[178,92],[230,78]]){const g=el('g',{class:'pop'},TOP);g.style.opacity=0;pine(x,y,1.1,g);POP.n.push({g,x,y:y-8});}
for(let i=0;i<6;i++){const g=el('g',{class:'pop'},TOP);g.style.opacity=0;const a=Math.PI*(.12+.15*i),xx=200-130*Math.cos(a),yy=70-58*Math.sin(a)-6;
  el('circle',{cx:xx,cy:yy,r:4,fill:'#f2c24e',opacity:.3},g);el('path',{d:`M${xx} ${yy-3}L${xx+.8} ${yy-.8}L${xx+3} ${yy}L${xx+.8} ${yy+.8}L${xx} ${yy+3}L${xx-.8} ${yy+.8}L${xx-3} ${yy}L${xx-.8} ${yy-.8}z`,fill:'#e0a93a',stroke:K,'stroke-opacity':.4,'stroke-width':.3},g);POP.p.push({g,x:xx,y:yy});}
for(const [x,y] of [[150,52],[176,44],[204,50],[228,42],[252,50],[190,58]]){const g=el('g',{class:'pop'},TOP);g.style.opacity=0;const q=el('g',{},g);el('circle',{cx:x,cy:y,r:5,fill:'#f2a65a',opacity:.3},q);el('path',{d:`M${x-1.7} ${y-2.2}q1.7 -1 3.4 0l-.5 4.2h-2.4z`,fill:'#f6b25e',stroke:K,'stroke-opacity':.5,'stroke-width':.3},q);el('rect',{x:x-.7,y:y+1.4,width:1.4,height:.8,fill:'#f7e08a'},q);smil(q,'translate','0 2;1.6 -3;0 2',9+x%5);POP.a.push({g,x,y});}
// mist: covers the world at the start, thins as data arrives in phase 2
const mist=el('g',{'clip-path':'url(#isl)',style:'pointer-events:none;transition:opacity .9s'},TOP);
for(const [x,y,rx,ry] of [[130,66,80,32],[270,66,80,30],[170,110,80,26],[270,108,90,28],[200,88,100,38]])el('ellipse',{cx:x,cy:y,rx,ry,fill:'url(#mistg)'},mist);
// ---------- state, glass, layer placement
const hits=el('g',{});
const still=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
const G=470,GRAIN='#a2342b',LIT='#f6cf5a';
const BASEW=84,BASEN=470;
const setTri=(t,lv)=>{t.lv=lv;t.fill.style.opacity=lv==2?1:lv==1?.55:0;t.wire.setAttribute('class','tw l'+lv);if(t.feat)t.feat.style.opacity=lv==2?1:0;for(const p of t.pts)p.dot.setAttribute('class','nd'+(p.adj.some(a=>a.lv>0)?' on':''));};
const MX=200,MY=277;
const gT1=el('path',{fill:'var(--b1)',opacity:.15},glassG),gT2=el('path',{fill:'var(--b1)',opacity:.15},glassG);
const gLn=el('path',{fill:'none',class:'gl','stroke-opacity':.3,'stroke-width':1.2},glassG);
// The glass runs from under the upper disc to the rim of the lower disc's top face; which end is "lower" swaps when the glass is turned over.
let gSx=0;const setGlass=sx=>{if(sx===gSx)return;gSx=sx;const a=sx<0?84:98,b=sx<0?456:470;gT1.setAttribute('d',`M30 ${a}A170 60 0 0 1 370 ${a}L280 277L120 277z`);gT2.setAttribute('d',`M120 277L30 ${b}A170 60 0 0 0 370 ${b}L280 277z`);gLn.setAttribute('d',`M30 ${a}L120 277L30 ${b}M370 ${a}L280 277L370 ${b}`);};setGlass(1);
let flipped=0;
const rot=deg=>{const sc=Math.cos(deg*Math.PI/180),sv=(Math.abs(sc)<.004?.004:sc).toFixed(4);const dq=((deg%360)+360)%360,sx=dq>90&&dq<270?-1:1;setGlass(sx);worldG.setAttribute('transform',`translate(200 84) scale(${sx} ${sv}) translate(-200 -84)`);netG.setAttribute('transform',`translate(200 470) scale(${sx} ${sv}) translate(-200 -470)`);spin.setAttribute('transform',deg%360?`rotate(${deg.toFixed(2)} ${MX} ${MY})`:'');const dm=((deg%180)+180)%180,dd=Math.min(dm,180-dm)/20,sm=dd>=1?1:dd*dd*(3-2*dd),k=1-.43*Math.sqrt(Math.abs(Math.sin(deg*Math.PI/180)))*sm;cam.setAttribute('transform',Math.abs(k-1)<1e-4?'':`translate(${MX} ${MY}) scale(${k.toFixed(4)}) translate(${-MX} ${-MY})`);};
const fy=y=>flipped?2*MY-y:y;
// ---------- the sheet and the grains
const stand=PEOPLE.map(p=>({x:p[0],y:p[1]}));
const sheetPt=()=>{let lx,ly;do{lx=8+rnd()*84;ly=7+rnd()*48;}while(false);return toSheet(lx,ly);};
const edgeY=x=>290+28*Math.sqrt(Math.max(0,1-Math.pow((x-200)/80,2)));
let live=[],pend=[],nonrej=0,nextRow=3,landed=0,flying=0;
const showRow=i=>{if(rows[i])rows[i].style.opacity=1;};
const rq=[];const ripple=(par,x,y,big)=>rq.push({rip:1,t:cur_now,x,y,big,e:el('ellipse',{cx:x,cy:y,rx:1.5,ry:.8,fill:'none',stroke:GRAIN,'stroke-width':1},par)});
let cur_now=0;
const mv=(e,x,y)=>e.setAttribute('transform',`translate(${x.toFixed(1)} ${y.toFixed(1)})`);
const dot=par=>{const e=el('text',{'text-anchor':'middle',y:2.7,style:"font:600 7.6px 'IBM Plex Mono',ui-monospace,Menlo,monospace;paint-order:stroke",fill:GRAIN,stroke:BG,'stroke-width':1.1,'stroke-linejoin':'round'},par);e.textContent=rnd()<.5?'0':'1';return e;};
let NP1=75,NP2=56,sP1=0,sP2=0,evs=[];
// phase 1 source: a random spot on the world's land
const landSrc=()=>{const a=rnd()*6.283,r=Math.sqrt(rnd());return [204+r*104*Math.cos(a),86+r*32*Math.sin(a)];};
const spawn=(now,ph)=>{
  let S,tgt;const rej=rnd()<.07;
  if(ph==1){S=landSrc();
    if(!rej){const k=sP1++,a=Math.floor(k*order.length/NP1),b=Math.min(order.length,Math.max(a+1,Math.floor((k+1)*order.length/NP1)));tgt={x:order[Math.min(a,order.length-1)].cx,y:order[Math.min(a,order.length-1)].cy,tris:order.slice(a,b)};}}
  else{const g=order.filter(t=>t.lv>0),t=g[Math.floor(rnd()*g.length)];S=[t.cx,t.cy-386-2];
    if(!rej){const k=sP2++,a=Math.floor(k*evs.length/NP2),b=Math.min(evs.length,Math.max(a+1,Math.floor((k+1)*evs.length/NP2))),it=evs[Math.min(a,evs.length-1)];tgt={x:wpt(it.x,it.y)[0],y:wpt(it.x,it.y)[1]+386,items:evs.slice(a,b),last:b>=evs.length};}}
  let row=-1;if(!rej&&ph==1){nonrej++;if(nonrej%9==4&&nextRow<ROWS.length)row=nextRow++;}
  const B=row>=0?toSheet(14,8+row*6.9):sheetPt(),T1=Math.sqrt(2*(B[1]-S[1])/G);
  const p={t:now,ph,S,B,T1,vx:(B[0]-S[0])/T1,rej,row,tgt,stage:0,e:dot(upperParts)};
  p.e.style.opacity=0;live.push(p);};
const lowerStart=p=>{const x=p.B[0],y0=edgeY(x)+8,T2=Math.sqrt(2*(p.tgt.y-y0)/G);Object.assign(p,{stage:2,t2:p.t+p.T1*1000+120,y0,T2,vx2:(p.tgt.x-x)/T2});p.e=dot(lowerParts);p.e.style.opacity=0;};
const effect=(p)=>{const g=p.tgt;ripple(lowerParts,g.x,g.y,0);
  if(p.ph==1){for(const t of g.tris)if(t.lv==0){setTri(t,1);pend.push({t:cur_now+2000+rnd()*1500,tri:t});}}
  else{landed++;for(const it of g.items)lightUp(it);mist.style.opacity=Math.max(0,.55*(1-landed/NP2)).toFixed(2);}};
const lightUp=it=>{if(it.r)it.r.setAttribute('fill',LIT);else if(it.g)it.g.style.opacity=1;};
const updGrain=(p,now)=>{
  if(p.stage==0){const t=(now-p.t)/1000;
    if(t<p.T1){mv(p.e,p.S[0]+p.vx*t,p.S[1]+.5*G*t*t);p.e.style.opacity=Math.min(1,t/.1);return true;}
    ripple(upperParts,p.B[0],p.B[1],0);if(p.row>=0)showRow(p.row);
    if(p.rej){p.stage=1;p.th=now;mv(p.e,p.B[0],p.B[1]);p.e.setAttribute('fill','#b9a9a6');return true;}
    p.e.remove();lowerStart(p);return true;}
  if(p.stage==1){const v=(now-p.th)/800;if(v>=1){p.e.remove();return false;}p.e.style.opacity=1-v;return true;}
  const t=(now-p.t2)/1000;if(t<0)return true;
  if(t<p.T2){mv(p.e,p.B[0]+p.vx2*t,p.y0+.5*G*t*t);p.e.style.opacity=1;return true;}
  effect(p);p.e.remove();return false;};
const updRip=(p,now)=>{const v=(now-p.t)/(p.big?700:380);if(v>=1){p.e.remove();return false;}const r=lerp(1.5,p.big?12:9,v);p.e.setAttribute('rx',r);p.e.setAttribute('ry',r*.5);p.e.setAttribute('stroke-opacity',.8*(1-v));return true;};
const orbit=(g,u,op)=>{const a=Math.PI*u;g.setAttribute('transform',`translate(${(200-130*Math.cos(a)).toFixed(1)} ${(70-58*Math.sin(a)).toFixed(1)})`);g.style.opacity=op*Math.pow(Math.sin(a),.5);};
const celestial=now=>{orbit(sun,(now/52000+.12)%1,1);orbit(moon,(now/52000+.62)%1,.95);orbit(sat,1-(now/31000)%1,1);};

// ---------- zoom (targets follow each layer)
const box=(cx,cy,z)=>{const w=372/z,h=532/z;return [Math.max(-20,Math.min(386-w,cx-w/2)),Math.max(-70,Math.min(616-h,cy-h/2)),w,h];};
const Zf=k=>k=='world'?[box(200,fy(84),1.3),'The world: old and new on one scroll']:k=='waist'?[box(200,276,2.2),'The spec: written together, across professions and centuries']:[box(200,fy(462),1.4),'The network: growing a world of its own'];
const cap=document.getElementById('cap');
let cur=VB.slice(),from=cur,to=VB,zt=0,zraf=0,layer=null,leaveTO=0,ptype='mouse',flipping=false;
const setVB=b=>{cur=b;svg.setAttribute('viewBox',b.map(v=>v.toFixed(2)).join(' '));};
const tick=n=>{const u=Math.min(1,(n-zt)/450);setVB(from.map((v,i)=>lerp(v,to[i],ease(u))));zraf=u<1?requestAnimationFrame(tick):0;};
const hel={};
const go=(k,force)=>{if(flipping&&!force)return;if(k===layer)return;layer=k;to=k?Zf(k)[0]:VB;from=cur.slice();if(k)cap.textContent=Zf(k)[1];cap.classList.toggle('on',!!k);
  for(const n in hel){const h=hel[n];const s=n===k?1.3:1;h.setAttribute('rx',h.b[0]*s);h.setAttribute('ry',h.b[1]*s);}
  if(sim){setVB(to);return;}zt=performance.now();if(!zraf)zraf=requestAnimationFrame(tick);};
const placeHits=()=>{hel.world.setAttribute('cy',fy(86));hel.net.setAttribute('cy',fy(470));};
svg.addEventListener('pointerdown',e=>{ptype=e.pointerType;},true);
for(const [k,cx,cy,rx,ry,lab] of [['world',200,86,186,70,'Zoom to the world'],['waist',200,268,96,58,'Zoom to the spec and its people'],['net',200,470,186,76,'Zoom to the network']]){
  const h=hel[k]=el('ellipse',{cx,cy,rx,ry,class:'hit',tabindex:0,role:'button','aria-label':lab},hits);h.b=[rx,ry];
  h.addEventListener('pointerenter',e=>{if(e.pointerType=='touch')return;clearTimeout(leaveTO);go(k);});
  h.addEventListener('pointerleave',e=>{if(e.pointerType=='touch')return;leaveTO=setTimeout(()=>go(null),90);});
  h.addEventListener('focus',()=>go(k));h.addEventListener('blur',()=>go(null));
  h.addEventListener('click',e=>{if(ptype=='touch'){e.stopPropagation();go(layer===k?null:k);}});}
svg.addEventListener('click',()=>{if(ptype=='touch')go(null);});

// ---------- loop
const F1=14000,FD=2200,P2=F1+FD,F2=P2+10000,HOLD=F2+FD,FADE=HOLD+5000,LOOP=FADE+1000;
const SP1=[300,11800],SP2=[P2+150,P2+8000];
const reset=()=>{for(const p of live)p.e.remove();live=[];pend=[];for(const t of tris)setTri(t,0);rows.forEach((r,i)=>r.style.opacity=i<3?1:0);nextRow=3;nonrej=0;landed=0;sP1=0;sP2=0;
  for(const d of ['n','p','a'])POP[d].forEach(i=>i.g.style.opacity=0);WIN.forEach(w=>w.r.setAttribute('fill',WDARK));mist.style.opacity=.55;
  const sp=[...POP.n,...POP.a,...POP.p],ev=sp.concat(WIN);for(let i=ev.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[ev[i],ev[j]]=[ev[j],ev[i]];}evs=ev;};
const finish=()=>{for(const t of tris)setTri(t,t.max);rows.forEach(r=>r.style.opacity=1);for(const d of ['n','p','a'])POP[d].forEach(i=>i.g.style.opacity=1);WIN.forEach(w=>w.r.setAttribute('fill',LIT));mist.style.opacity=0;celestial(14000);};
placeHits();
rot(0);
const initZ=()=>{if(z0&&hel[z0]){layer=z0;const z=Zf(z0);setVB(z[0]);cap.textContent=z[1];cap.classList.add('on');}};
if(still){finish();svg.pauseAnimations&&svg.pauseAnimations();initZ();return;}
reset();
let lastTh=0,t0=sim?0:performance.now(),si=0,nsp=SP1[0],nsp2=SP2[0];
const bk=u=>{const c=.9*1.525;return u<.5?(Math.pow(2*u,2)*((c+1)*2*u-c))/2:(Math.pow(2*u-2,2)*((c+1)*(2*u-2)+c)+2)/2;};
const theta=T=>T<F1?0:T<P2?180*bk((T-F1)/FD):T<F2?180:T<HOLD?180+180*bk((T-F2)/FD):360;
const frame=now=>{
  cur_now=now;let T=now-t0;
  if(T>=LOOP){reset();svg.classList.remove('fade');t0+=LOOP;T-=LOOP;nsp=SP1[0];nsp2=SP2[0];}
  const th=theta(T),fl=(T>=F1&&T<P2)||(T>=F2&&T<HOLD);
  if(fl&&!flipping){flipping=true;for(const n in hel)hel[n].style.pointerEvents='none';if(layer)go(null,true);}
  if(!fl&&flipping){flipping=false;for(const n in hel)hel[n].style.pointerEvents='';}
  const nf=(T>=P2&&T<F2)?1:T>=F1&&T<P2?(th>90?1:0):T>=F2&&T<HOLD?(th>270?0:1):0;
  if(fl||nf!==flipped||th!==lastTh){rot(th);lastTh=th;}
  if(nf!==flipped){flipped=nf;if(!fl)placeHits();}
  while(T>=nsp&&nsp<SP1[1]){spawn(now,1);nsp+=140*(.88+.24*rnd());}
  while(T>=nsp2&&nsp2<SP2[1]){spawn(now,2);nsp2+=140*(.88+.24*rnd());}
  if(T>=P2&&T<P2+50)for(const t of tris)if(t.lv<t.max)setTri(t,t.max);
  if(T>=F2-100&&landed<NP2)for(const w of WIN)w.r.setAttribute('fill',LIT);
  if(T>=F2-100)mist.style.opacity=0;
  if(T>=FADE&&!svg.classList.contains('fade'))svg.classList.add('fade');
  for(let i=pend.length-1;i>=0;i--)if(now>=pend[i].t){const t=pend[i].tri;if(t.max==2&&t.lv==1)setTri(t,2);pend.splice(i,1);}
  live=live.filter(p=>p.rip?updRip(p,now):updGrain(p,now)).concat(rq.splice(0));
  celestial(now);
  if(!sim)requestAnimationFrame(frame);
};
if(sim){for(let n=0;n<=sim;n+=16)frame(n);}else requestAnimationFrame(frame);
initZ();
}
