// Yongi Technologies: the animated truck.
// It takes tiles off the Y logo, drives along the ground and lays them down as words.
// No dependencies. Works with plain HTML and with any framework (call it once the page has rendered).
//
//   import { mountHero, mountYard, setPaused, isPaused } from './yongi-truck.js'
//   const stop = mountHero(heroElement, { words: ['Websites', 'Apps'] })
//   const stop2 = mountYard(yardElement, { word: 'Shipped' })
//   stop()   // removes the canvas and every listener

const HERO_WORDS = ['Websites', 'Portals', 'Tracking', 'Ordering', 'Apps'];
const dpr=()=>Math.min(devicePixelRatio||1,2);
const scenes=new Set();
let paused=false;

export const isPaused=()=>paused;
export function setPaused(on){paused=!!on;scenes.forEach(s=>{s.last=0;s.wake()})}

/* 5 x 7 letters. Each number is one column, lowest bit at the top */
const FONT={A:'7e1111117e',B:'7f49494936',C:'3e41414122',D:'7f4141413e',E:'7f49494941',F:'7f09090901',G:'3e4149497a',H:'7f0808087f',I:'417f41',J:'2040413f01',K:'7f08142241',L:'7f40404040',M:'7f020c027f',N:'7f0408107f',O:'3e4141413e',P:'7f09090906',Q:'3e4151215e',R:'7f09192946',S:'2649494932',T:'01017f0101',U:'3f4040403f',V:'1f2040201f',W:'7f2018207f',X:'6314081463',Y:'0304780403',Z:'6151494543',0:'3e5149453e',1:'427f40',2:'4261514946',3:'2141494d33',4:'1814127f10',5:'2745454539',6:'3c4a494931',7:'4121110907',8:'3649494936',9:'464949291e',' ':'0000'};
function letters(word){
  const cells=[];let c=0;
  for(const ch of String(word).toUpperCase()){const f=FONT[ch];if(!f)continue;
    for(let i=0;i<f.length;i+=2,c++){const bits=parseInt(f.substr(i,2),16);for(let r=6;r>=0;r--)if(bits>>r&1)cells.push({c,r})}
    c++}
  return{cells,cols:Math.max(1,c-1)}
}
const rgb=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16));
const mix=(a,b,t)=>{a=rgb(a);b=rgb(b);return`rgb(${a.map((v,i)=>Math.round(v+(b[i]-v)*t))})`};
/* One truck working one strip of ground. C = tile size, G = ground height, X = where words start */
function crew(cx,C,G,X,pal){
  const L=C*12.5,u=L/100,q={x:-L,dir:1,load:0,fly:[],laid:[],L,tip:null,want:null};
  const at=(lx,ly)=>({x:q.x+(lx-50)*u*q.dir,y:G-ly*u});
  const bed=()=>at(32,34),gap=Math.max(1,Math.round(C*.1));
  q.wait=function*(s){while(s>0)s-=yield};
  q.turn=function*(to){const from=q.dir;for(let t=0;t<1;){t+=(yield)/.45;q.dir=from+(to-from)*(1-Math.cos(Math.PI*Math.min(1,t)))/2;if(Math.abs(q.dir)<.06)q.dir=.06*Math.sign(to)}q.dir=to};
  q.drive=function*(to){
    q.want=null;const s=Math.sign(to-q.x),v=L*2.9;let sp=0;if(Math.abs(to-q.x)<1)return;
    if(s!==q.dir)yield*q.turn(s);
    while((to-q.x)*s>.5){const dt=yield,left=(to-q.x)*s;sp=Math.min(v,sp+v*1.8*dt,Math.max(v*.1,left*3));q.x+=s*Math.min(left,sp*dt)}
  };
  q.toss=(a,b,s0,s1,c,d,end,via)=>q.fly.push({a,b,s0,s1,c,d,end,via,t:0});
  const cell=(w,k)=>({x:X+w.cells[k].c*C,y:G-(7-w.cells[k].r)*C}),tint=(w,k)=>mix(pal.from,pal.to,w.cells[k].c/w.cols);
  q.start=X+L*.62;
  q.build=function*(w){
    const n=w.cells.length,rate=n/Math.max(2.4,w.cols*.085);let i=0,acc=0;q.laid=[];
    while(i<n||q.fly.length){const dt=yield,c=w.cells[Math.min(i,n-1)].c,goal=q.start+c*C;
      q.x+=Math.max(0,Math.min((goal-q.x)*7*dt,L*2*dt));
      q.want={x:X+(c+.5)*C,y:G-9*C};
      if(q.x>goal-C*2.5)acc+=rate*dt;
      while(acc>=1&&i<n){const k=i++,p=cell(w,k),z={...p,c:tint(w,k),on:false};q.laid.push(z);acc--;
        q.toss(bed(),()=>p,C*.7,C,z.c,.5,()=>{z.on=true},()=>q.tip)}
      q.load=1-i/n}
    q.load=0
  };
  q.done=w=>{q.laid=w.cells.map((_,k)=>({...cell(w,k),c:tint(w,k),on:true}))};
  q.tick=dt=>{
    q.fly=q.fly.filter(f=>{f.t+=dt/f.d;if(f.t>=1){f.end();return false}return true});
    const rest=at(24,52),w=q.want||rest,m=at(65,40);let dx=w.x-m.x,dy=w.y-m.y;const far=Math.hypot(dx,dy),max=L*1.25;
    if(far>max){dx*=max/far;dy*=max/far}
    if(!q.tip)q.tip={...rest};const e=1-Math.exp(-dt*9);q.tip.x+=(m.x+dx-q.tip.x)*e;q.tip.y+=(m.y+dy-q.tip.y)*e
  };
  const poly=(pts,c)=>{cx.fillStyle=c;cx.beginPath();for(const[a,b]of pts){const p=at(a,b);cx.lineTo(p.x,p.y)}cx.closePath();cx.fill()};
  q.draw=()=>{
    for(const z of q.laid)if(z.on){cx.fillStyle=z.c;cx.fillRect(Math.round(z.x),Math.round(z.y),C-gap,C-gap)}
    if(!q.tip)q.tick(0);
    /* load */
    const cols=9,s=54/cols,n=Math.round(q.load*27);
    for(let i=0;i<n;i++){const r=Math.floor(i/cols),a=6+(i%cols)*s;poly([[a,22+r*s],[a+s-.9,22+r*s],[a+s-.9,22+r*s+s-.9],[a,22+r*s+s-.9]],mix(pal.from,pal.to,(i*7%9)/9))}
    /* body */
    poly([[3,11],[97,11],[97,16],[3,16]],pal.wheel);
    poly([[3,16],[61,16],[61,31],[3,31]],pal.bed);
    poly([[62,16],[68,16],[68,42],[62,42]],pal.wheel);
    poly([[70,16],[98,16],[98,31],[88,51],[70,51]],pal.cab);
    poly([[75,33],[92.5,33],[86,46],[75,46]],pal.bg);
    const mid=at(32,23.5);cx.save();cx.translate(mid.x,mid.y);cx.scale(Math.abs(q.dir),1);cx.fillStyle=pal.bg;cx.font=`700 ${11*u}px Montserrat,Arial,sans-serif`;cx.textAlign='center';cx.textBaseline='middle';cx.fillText('YONGI',0,u*.6);cx.restore();
    for(const a of[17,37,83]){const p=at(a,9.5),r=9.5*u,sq=Math.abs(q.dir),spin=q.x/r;
      cx.save();cx.translate(p.x,p.y);cx.scale(sq,1);
      cx.fillStyle=pal.bg;cx.beginPath();cx.arc(0,0,r*1.18,Math.PI,0);cx.fill();
      cx.fillStyle=pal.wheel;cx.beginPath();cx.arc(0,0,r,0,7);cx.fill();
      cx.rotate(spin);cx.fillStyle=pal.bg;cx.fillRect(-r*.36,-r*.36,r*.72,r*.72);cx.restore()}
    /* crane: two arms and a grab */
    const m=at(65,40),t=q.tip,dx=t.x-m.x,dy=t.y-m.y,D=Math.hypot(dx,dy)||1,a=L*.66,h=Math.sqrt(Math.max(0,a*a-D*D/4)),sg=dx<0?1:-1;
    const ex=m.x+dx/2-dy/D*h*sg*-1,ey=m.y+dy/2+dx/D*h*sg;
    cx.strokeStyle=pal.cab;cx.lineJoin='round';cx.lineCap='round';cx.lineWidth=4.2*u;cx.beginPath();cx.moveTo(m.x,m.y);cx.lineTo(ex,ey);cx.lineTo(t.x,t.y);cx.stroke();
    cx.fillStyle=pal.wheel;for(const[x,y]of[[m.x,m.y],[ex,ey]]){cx.beginPath();cx.arc(x,y,3.6*u,0,7);cx.fill()}
    cx.fillRect(t.x-6*u,t.y-2*u,12*u,4*u);cx.fillRect(t.x-6*u,t.y,2.6*u,7*u);cx.fillRect(t.x+3.4*u,t.y,2.6*u,7*u);
    /* tiles in the air */
    for(const f of q.fly){const e=f.t*f.t*(3-2*f.t),i=1-e,A=f.a,B=f.b(),V=f.via?f.via():{x:(A.x+B.x)/2,y:Math.min(A.y,B.y)-L*.5},z=f.s0*i+f.s1*e;
      cx.fillStyle=f.c;cx.fillRect(A.x*i*i+2*V.x*e*i+B.x*e*e,A.y*i*i+2*V.y*e*i+B.y*e*e,z-gap,z-gap)}
  };
  q.bed=bed;return q
}
/* Colours follow the background that is really behind the truck, so any light or dark theme works */
let probe;
function ground(el){
  probe=probe||Object.assign(document.createElement('canvas'),{width:1,height:1}).getContext('2d',{willReadFrequently:true});
  for(let e=el;e;e=e.parentElement){
    probe.clearRect(0,0,1,1);probe.fillStyle='#0000';probe.fillStyle=getComputedStyle(e).backgroundColor;probe.fillRect(0,0,1,1);
    const[r,g,b,a]=probe.getImageData(0,0,1,1).data;
    if(a>200)return{hex:'#'+[r,g,b].map(v=>v.toString(16).padStart(2,'0')).join(''),dark:r*.299+g*.587+b*.114<128}
  }
  return{hex:'#ffffff',dark:false}
}
const palette=(g,own)=>({...(g.dark
  ?{cab:'#4fa2da',bed:'#e6f0f8',wheel:'#a8b7c7',from:'#ffffff',to:'#6cb6e8'}
  :{cab:'#2a7fba',bed:'#0f2b46',wheel:'#0f2b46',from:'#0f2b46',to:'#2a7fba'}),bg:g.hex,...own});

function canvasIn(el,css){
  const c=document.createElement('canvas');c.setAttribute('aria-hidden','true');
  c.style.cssText='position:absolute;left:0;bottom:0;width:100%;pointer-events:none;max-width:none;'+css;
  el.prepend(c);return c
}

/* Runs a scene only while it is on screen and nothing is paused. Returns the clean-up function */
function scene(el,canvas,make,share){
  const calm=matchMedia('(prefers-reduced-motion:reduce)'),night=matchMedia('(prefers-color-scheme:dark)');
  const s={seen:false,raf:0,last:0};let w=0,h=0,shade='',later=0;
  const loop=now=>{s.raf=0;if(!s.seen||paused)return;const dt=Math.min(.04,(now-s.last)/1000||.016);s.last=now;if(s.now.step(dt)!==false)s.wake()};
  s.wake=()=>{if(!s.raf&&s.seen&&!paused&&!calm.matches){s.last=s.last||performance.now();s.raf=requestAnimationFrame(loop)}};
  const reset=()=>{w=el.clientWidth;h=el.clientHeight;const g=ground(el);shade=g.hex;s.now=make(g,calm.matches);s.wake()};
  const recolour=()=>{const check=()=>{if(ground(el).hex!==shade)reset()};check();clearTimeout(later);later=setTimeout(check,400)};
  reset();scenes.add(s);
  const eye=new IntersectionObserver(l=>{s.seen=l[l.length-1].intersectionRatio>=share;s.last=0;s.wake()},{threshold:[0,share]});eye.observe(el);
  const size=new ResizeObserver(()=>{if(el.clientWidth!==w||el.clientHeight!==h)reset()});size.observe(el);
  const theme=new MutationObserver(recolour);
  for(const e of[document.documentElement,document.body])theme.observe(e,{attributes:true,attributeFilter:['class','style','data-theme']});
  night.addEventListener('change',recolour);calm.addEventListener('change',reset);
  return()=>{cancelAnimationFrame(s.raf);clearTimeout(later);s.seen=false;scenes.delete(s);eye.disconnect();size.disconnect();theme.disconnect();
    night.removeEventListener('change',recolour);calm.removeEventListener('change',reset);canvas.remove()}
}

/* The opening section: the Y logo and the truck.
   Inside the hero, .yt-slot marks where the Y stands and .yt-lot marks where the words go */
export function mountHero(hero,{words=HERO_WORDS,slot=hero.querySelector('.yt-slot'),lot=hero.querySelector('.yt-lot'),breakpoint=760,colors}={}){
  if(!slot||!lot)throw new Error('mountHero needs a .yt-slot and a .yt-lot element inside the hero');
  const list=words.map(letters),cv=canvasIn(hero,'height:100%;'),cx=cv.getContext('2d');let ptr=null,met=false;
  const LEFT=[[93,429],[467,429],[933,1138],[933,1866],[653,1866],[653,1250]],RIGHT=[[1232,429],[1530,429],[989,1194],[989,802]];
  const end=scene(hero,cv,(shade,calm)=>{
    const d=dpr(),h=hero.getBoundingClientRect(),s=slot.getBoundingClientRect(),yd=lot.getBoundingClientRect(),n=shade.dark,pal=palette(shade,colors);
    const W=cv.width=Math.round(h.width*d),H=cv.height=Math.round(h.height*d),wide=innerWidth>breakpoint;
    const top=s.top-h.top,foot=wide?h.height:s.bottom-h.top,k=Math.min(s.width/1746,(foot-top+(wide?40:0))/1773)*d;
    const w=Math.ceil(1760*k),ht=Math.ceil(1773*k),box={x:Math.round((wide?s.right-h.left:s.left-h.left+s.width/2)*d-(wide?w:w/2)),y:Math.round(foot*d)-ht+(wide?2:0)};
    const art=document.createElement('canvas');art.width=w;art.height=ht;
    const g=art.getContext('2d',{willReadFrequently:true});g.scale(k,k);g.translate(-93,-93);
    const fill=(pts,x0,y0,x1,y1,a,b)=>{const q=g.createLinearGradient(x0,y0,x1,y1);q.addColorStop(0,a);q.addColorStop(1,b);g.fillStyle=q;g.beginPath();pts.forEach(p=>g.lineTo(...p));g.fill()};
    fill(LEFT,93,600,1100,1700,n?'#ffffff':'#0f2b46',n?'#d5e5f2':'#1f5f8c');
    fill(RIGHT,989,1194,1500,429,n?'#3a92cf':'#2a7fba',n?'#6cb6e8':'#4fa2da');
    [[1605,93,65,n?'#7f93a9':'#a8b7c7'],[1755,93,84,n?'#3a92cf':'#2a7fba'],[1605,242,112,n?'#6cb6e8':'#4fa2da']].forEach(([x,y,z,c])=>{g.fillStyle=c;g.fillRect(x,y,z,z)});
    const T=Math.max(5,Math.round(42*k)),tiles=[],px=g.getImageData(0,0,w,ht).data;
    for(let y=0;y<ht;y+=T)for(let x=0;x<w;x+=T){let on=0,c='';
      for(let j=y;j<Math.min(y+T,ht);j+=2)for(let i=x;i<Math.min(x+T,w);i+=2){const o=(j*w+i)*4;if(px[o+3]>200){on++;c=`rgb(${px[o]},${px[o+1]},${px[o+2]})`}}
      if(on)tiles.push({x,y,c,full:on>T*T/4*.8,gone:false,dx:0,dy:0,vx:0,vy:0,r:Math.random()})}
    if(!calm&&!met){met=true;for(const t of tiles){const f=Math.max(0,(t.x/w)*1.1-(t.y/ht)*.7+.1);t.dx=f*T*9*t.r;t.dy=-f*T*7*(1-t.r*.6)}}
    const cols=Math.max(...list.map(a=>a.cols)),C=Math.max(4,Math.floor(Math.min(13*d,yd.width*d/cols,yd.height*d/9.5)));
    const q=crew(cx,C,H,Math.round((yd.left-h.left)*d),pal),L=q.L;
    const stem=box.x+560*k,park=wide?Math.max(stem-L*.56,q.start+L*.2):box.x+700*k-L*.15,away=wide?park:W+L*.7;
    q.x=park;
    function*pick(word){
      const pool=tiles.filter(t=>t.full&&!t.gone).map(t=>{t.r=Math.random();return t}).sort((a,b)=>a.r-b.r).slice(0,Math.min(word.cells.length,Math.floor(tiles.length*.33)));
      pool.sort((a,b)=>b.y-a.y);
      let i=0,got=0,acc=0;const rate=pool.length/2.6;
      while(got<pool.length){acc+=rate*(yield);
        const t=pool[Math.min(i,pool.length-1)];q.want={x:box.x+t.x+T/2,y:box.y+t.y+T/2};
        while(acc>=1&&i<pool.length){const p=pool[i++];acc--;p.gone=true;q.toss({x:box.x+p.x+p.dx,y:box.y+p.y+p.dy},q.bed,T,C*.7,p.c,.6,()=>{got++;q.load=got/pool.length},()=>q.tip)}}
      q.want=null;return pool
    }
    function*home(pool){
      const laid=q.laid.filter(z=>z.on);let i=0,acc=0;const rate=laid.length/1.1,last=pool.map((_,j)=>j+Math.floor((laid.length-1-j)/pool.length)*pool.length);
      while(i<laid.length||q.fly.length){acc+=rate*(yield);
        while(acc>=1&&i<laid.length){const z=laid[i],p=pool[i%pool.length],end=last[i%pool.length]===i;i++;acc--;z.on=false;
          q.toss({x:z.x,y:z.y},()=>({x:box.x+p.x,y:box.y+p.y}),C,T,z.c,.8+p.r*.3,()=>{if(end){p.gone=false;p.dx=p.dy=0;p.vx=T*.25;p.vy=-T*.2}})}}
      for(const p of pool)p.gone=false;q.laid=[]
    }
    function*shift(){
      yield*q.wait(1);
      for(let i=0;;i=(i+1)%list.length){const word=list[i];
        yield*q.drive(park);const pool=yield*pick(word);
        yield*q.wait(.25);yield*q.drive(q.start);if(q.dir!==1)yield*q.turn(1);
        yield*q.build(word);yield*q.drive(away);yield*q.wait(2.8);yield*home(pool)}
    }
    const paint=()=>{cx.clearRect(0,0,W,H);
      for(const t of tiles){if(t.gone)continue;const a=Math.min(T,w-t.x),b=Math.min(T,ht-t.y);cx.drawImage(art,t.x,t.y,a,b,Math.round(box.x+t.x+t.dx),Math.round(box.y+t.y+t.dy),a,b)}
      q.draw()};
    if(calm){q.done(list[0]);if(!wide)q.x=-L*2}
    paint();const job=shift();job.next();
    return{step(dt){
      const rad=T*4.2,p=ptr&&{x:ptr.x*d,y:ptr.y*d};
      for(const t of tiles){if(t.gone)continue;
        if(p){const ax=box.x+t.x+T/2+t.dx-p.x,ay=box.y+t.y+T/2+t.dy-p.y,m=Math.hypot(ax,ay);
          if(m<rad){const f=(1-m/rad)*T*.13;t.vx+=f*(ax/(m||1)+.7)*(.5+t.r);t.vy+=f*(ay/(m||1)-.7)*(.5+t.r)}}
        t.vx=(t.vx-t.dx*.018)*.86;t.vy=(t.vy-t.dy*.018)*.86;t.dx+=t.vx;t.dy+=t.vy;
        if(Math.abs(t.dx)+Math.abs(t.dy)+Math.abs(t.vx)+Math.abs(t.vy)<.5)t.dx=t.dy=t.vx=t.vy=0}
      job.next(dt);q.tick(dt);paint()}}
  },.12);
  const move=e=>{const h=hero.getBoundingClientRect();ptr={x:e.clientX-h.left,y:e.clientY-h.top}},gone=()=>{ptr=null},outs=['pointerleave','pointercancel','pointerup'];
  hero.addEventListener('pointermove',move);outs.forEach(n=>hero.addEventListener(n,gone));
  return()=>{end();hero.removeEventListener('pointermove',move);outs.forEach(n=>hero.removeEventListener(n,gone))}
}

/* Any other section: the truck drives through once and leaves one word behind.
   el is an empty .yt-yard element at the very bottom of the section */
export function mountYard(el,{word=el.dataset.word||'Yongi',colors}={}){
  const c=canvasIn(el,'height:150%;'),x=c.getContext('2d'),w=letters(word);let built=false;
  return scene(el,c,(shade,calm)=>{
    const d=dpr(),W=c.width=Math.round(el.clientWidth*d),h=el.clientHeight*d,H=c.height=Math.round(h*1.5),pad=parseFloat(getComputedStyle(el).paddingLeft)*d;
    const C=Math.max(4,Math.floor(Math.min(14*d,(W-pad*2)/w.cols,h/10.5))),q=crew(x,C,H,Math.round(pad),palette(shade,colors));
    const paint=()=>{x.clearRect(0,0,W,H);q.draw()};
    if(built||calm){q.done(w);paint();return{step:()=>false}}
    function*pass(){q.load=1;yield*q.drive(q.start);yield*q.build(w);yield*q.wait(.3);yield*q.drive(W+q.L);built=true}
    const job=pass();job.next();
    return{step(dt){const over=job.next(dt).done;q.tick(dt);paint();return!over}}
  },.7)
}
