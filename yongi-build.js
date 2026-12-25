// Yongi Technologies: construction animations for the inner pages.
// The homepage keeps its truck (yongi-truck.js). Every other page gets a different crew:
//
//   mountXray(root)     Work      the page shows its own blueprint through a lens
//   mountBench(el)      Services  code types itself and the interface takes shape; every value can be dragged
//   mountMerge(el)      About     two git branches run down the page and merge into the Y
//   mountCrane(el)      Contact   a tower crane builds the Y as the visitor fills in the form
//   mountWreck(el)      404       a wrecking ball you can throw
//
// No dependencies. Each function returns another one that removes everything it added.

const dpr=()=>Math.min(devicePixelRatio||1,2);
const calmly=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const ease=t=>t*t*(3-2*t);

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


/* Runs step(dt) while the element is on screen, until step returns false. wake() starts it again */
function scene(el,canvas,make){
  const night=matchMedia('(prefers-color-scheme:dark)'),calm=matchMedia('(prefers-reduced-motion:reduce)');
  const s={seen:false,raf:0,last:0};let w=0,h=0,shade='',later=0;
  const loop=now=>{s.raf=0;if(!s.seen)return;const dt=clamp((now-s.last)/1000||.016,.001,.04);s.last=now;if(s.now.step(dt)!==false)s.raf=requestAnimationFrame(loop)};
  s.wake=()=>{if(!s.raf&&s.seen){s.last=performance.now();s.raf=requestAnimationFrame(loop)}};
  const reset=()=>{w=el.clientWidth;h=el.clientHeight;const g=ground(el);shade=g.hex;s.now=make(g,calm.matches);s.wake()};
  const recolour=()=>{const check=()=>{if(ground(el).hex!==shade)reset()};check();clearTimeout(later);later=setTimeout(check,400)};
  reset();
  const eye=new IntersectionObserver(l=>{s.seen=l[l.length-1].isIntersecting;s.wake()},{threshold:.15});eye.observe(el);
  const size=new ResizeObserver(()=>{if(el.clientWidth!==w||el.clientHeight!==h)reset()});size.observe(el);
  const theme=new MutationObserver(recolour);
  for(const e of[document.documentElement,document.body])theme.observe(e,{attributes:true,attributeFilter:['class','style','data-theme']});
  night.addEventListener('change',recolour);calm.addEventListener('change',reset);
  s.end=()=>{cancelAnimationFrame(s.raf);clearTimeout(later);s.seen=false;eye.disconnect();size.disconnect();theme.disconnect();night.removeEventListener('change',recolour);calm.removeEventListener('change',reset);canvas.remove()};
  return s
}

/* The Y logo, cut into tiles. k = scale: the full mark is 1746 x 1773 units */
const LEFT=[[93,429],[467,429],[933,1138],[933,1866],[653,1866],[653,1250]],RIGHT=[[1232,429],[1530,429],[989,1194],[989,802]];
function cutY(k,dark,unit=42){
  const w=Math.ceil(1760*k),h=Math.ceil(1773*k),art=document.createElement('canvas');art.width=w;art.height=h;
  const g=art.getContext('2d',{willReadFrequently:true}),n=dark;g.scale(k,k);g.translate(-93,-93);
  const fill=(pts,x0,y0,x1,y1,a,b)=>{const q=g.createLinearGradient(x0,y0,x1,y1);q.addColorStop(0,a);q.addColorStop(1,b);g.fillStyle=q;g.beginPath();pts.forEach(p=>g.lineTo(...p));g.fill()};
  fill(LEFT,93,600,1100,1700,n?'#ffffff':'#0f2b46',n?'#d5e5f2':'#1f5f8c');
  fill(RIGHT,989,1194,1500,429,n?'#3a92cf':'#2a7fba',n?'#6cb6e8':'#4fa2da');
  [[1605,93,65,n?'#7f93a9':'#a8b7c7'],[1755,93,84,n?'#3a92cf':'#2a7fba'],[1605,242,112,n?'#6cb6e8':'#4fa2da']].forEach(([x,y,z,c])=>{g.fillStyle=c;g.fillRect(x,y,z,z)});
  const T=Math.max(4,Math.round(unit*k)),tiles=[],px=g.getImageData(0,0,w,h).data;
  for(let y=0;y<h;y+=T)for(let x=0;x<w;x+=T){let on=false;
    for(let j=y;j<Math.min(y+T,h)&&!on;j++)for(let i=x;i<Math.min(x+T,w);i++)if(px[(j*w+i)*4+3]>40){on=true;break}
    if(on)tiles.push({x,y,w:Math.min(T,w-x),h:Math.min(T,h-y),r:Math.random(),r2:Math.random()})}
  return{art,tiles,T,w,h}
}

/* ---------------------------------------------------------------- Work: the X-ray lens ---- */
export function mountXray(root,{button=null,radius=150,intro='once'}={}){
  const cv=document.createElement('canvas'),cx=cv.getContext('2d');cv.setAttribute('aria-hidden','true');
  cv.style.cssText='position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:2147483000;display:none';document.body.append(cv);
  const FONT_UI='600 13px Montserrat,system-ui,sans-serif';
  let W=0,H=0,d=1,list=[],on=false,size=0,raf=0,last=0,wipe=-1,timer=0;const at={x:0,y:0,tx:0,ty:0};

  /* Trace a picture into blueprint lines. Pictures from other sites cannot be read, so those stay a crossed box */
  const traced=new WeakMap();
  function trace(img,w,h){
    if(!img.complete||!img.naturalWidth)return null;const old=traced.get(img);if(old&&Math.abs(old.w-w)<2)return old.c;
    const k=Math.min(1.5,1100/w),W=Math.max(2,Math.round(w*k)),H=Math.max(2,Math.round(h*k)),c=document.createElement('canvas');c.width=W;c.height=H;
    try{
      const g=c.getContext('2d',{willReadFrequently:true}),nw=img.naturalWidth,nh=img.naturalHeight,fit=getComputedStyle(img).objectFit;let sw=nw,sh=nh;
      if(fit==='cover'){const q=Math.min(nw/W,nh/H);sw=W*q;sh=H*q}
      g.drawImage(img,(nw-sw)/2,(nh-sh)/2,sw,sh,0,0,W,H);const m=g.getImageData(0,0,W,H),p=m.data,l=new Float32Array(W*H);
      for(let i=0;i<l.length;i++)l[i]=(p[i*4]*.3+p[i*4+1]*.59+p[i*4+2]*.11)*p[i*4+3]/255;
      for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,a=i*4;let v=0;
        if(x&&y&&x<W-1&&y<H-1){const X=l[i-W+1]+2*l[i+1]+l[i+W+1]-l[i-W-1]-2*l[i-1]-l[i+W-1],Y=l[i+W-1]+2*l[i+W]+l[i+W+1]-l[i-W-1]-2*l[i-W]-l[i-W+1];v=Math.min(255,Math.max(0,Math.hypot(X,Y)-26)*2.1)}
        p[a]=205;p[a+1]=232;p[a+2]=252;p[a+3]=v}
      g.putImageData(m,0,0);traced.set(img,{w,c});return c
    }catch{traced.set(img,{w,c:null});return null}
  }
  /* Read the real page: every box, picture, control and line of text, where the browser put it */
  function read(){
    list=[];const sx=scrollX,sy=scrollY,range=document.createRange();let n=0;
    const walk=e=>{
      if(++n>2500||/^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|BR)$/.test(e.tagName))return;
      const s=getComputedStyle(e);if(s.display==='none'||s.visibility==='hidden')return;
      const r=e.getBoundingClientRect(),o={x:r.x+sx,y:r.y+sy,w:r.width,h:r.height};
      const tag=e.tagName.toLowerCase(),pic=/^(img|video|canvas|svg|picture|iframe)$/.test(tag);
      if(r.width>3&&r.height>3){
        const painted=s.backgroundColor!=='rgba(0, 0, 0, 0)'||parseFloat(s.borderTopWidth)>0;
        if(pic)list.push({...o,k:'pic',art:tag==='img'?trace(e,r.width,r.height):null});
        else if(/^(button|input|select|textarea)$/.test(tag)||(tag==='a'&&painted))list.push({...o,k:'ctl',r:Math.min(parseFloat(s.borderTopLeftRadius)||0,o.h/2)});
        else if(s.display!=='inline')list.push({...o,k:'box'})}
      if(pic)return;
      for(const c of e.childNodes){
        if(c.nodeType===1)walk(c);
        else if(c.nodeType===3&&c.data.trim()){range.selectNodeContents(c);const big=parseFloat(s.fontSize)>27;
          for(const q of range.getClientRects())if(q.width>2)list.push({x:q.x+sx,y:q.y+sy,w:q.width,h:q.height,k:big?'big':'txt'})}}
    };
    walk(root)
  }
  const line=(a,b,c,e)=>{cx.beginPath();cx.moveTo(a,b);cx.lineTo(c,e);cx.stroke()};
  function blueprint(x0,y0,x1,y1){
    const sx=scrollX,sy=scrollY;cx.fillStyle='#0f3a5f';cx.fillRect(x0,y0,x1-x0,y1-y0);
    cx.lineWidth=1;
    for(const[g,c]of[[16,'#ffffff0d'],[80,'#ffffff1c']]){cx.strokeStyle=c;cx.beginPath();
      for(let x=x0-((x0+sx)%g);x<x1;x+=g){cx.moveTo(x+.5,y0);cx.lineTo(x+.5,y1)}
      for(let y=y0-((y0+sy)%g);y<y1;y+=g){cx.moveTo(x0,y+.5);cx.lineTo(x1,y+.5)}cx.stroke()}
    for(const o of list){const x=o.x-sx,y=o.y-sy;if(x>x1||y>y1||x+o.w<x0||y+o.h<y0)continue;
      if(o.k==='box'){cx.strokeStyle='#8cc8f266';cx.setLineDash([5,5]);cx.strokeRect(x+.5,y+.5,o.w-1,o.h-1);cx.setLineDash([])}
      else if(o.k==='pic'){cx.fillStyle='#0f3a5f';cx.fillRect(x,y,o.w,o.h);cx.strokeStyle='#bfe1fa';cx.strokeRect(x+.5,y+.5,o.w-1,o.h-1);if(o.art)cx.drawImage(o.art,x,y,o.w,o.h);else{line(x,y,x+o.w,y+o.h);line(x+o.w,y,x,y+o.h)}}
      else if(o.k==='ctl'){cx.strokeStyle='#ffffff';cx.lineWidth=2;cx.beginPath();cx.roundRect(x+1,y+1,o.w-2,o.h-2,o.r);cx.stroke();cx.lineWidth=1}
      else if(o.k==='big'){cx.strokeStyle='#ffffff';cx.strokeRect(x+.5,y+o.h*.18,o.w-1,o.h*.62);cx.fillStyle='#ffffff2b';cx.fillRect(x,y+o.h*.18,o.w,o.h*.62)}
      else{cx.fillStyle='#8cc8f28c';cx.fillRect(x,y+o.h*.34,o.w,o.h*.32)}}
  }
  function lens(){
    const R=size,{x,y}=at;if(R<2)return;
    cx.save();cx.beginPath();cx.arc(x,y,R,0,7);cx.clip();blueprint(x-R,y-R,x+R,y+R);
    let e=document.elementFromPoint(clamp(x,1,W-2),clamp(y,1,H-2));if(e&&!root.contains(e))e=null;
    if(e){const r=e.getBoundingClientRect();cx.strokeStyle='#fff';cx.lineWidth=2;cx.strokeRect(r.x+1,r.y+1,r.width-2,r.height-2);cx.fillStyle='#ffffff14';cx.fillRect(r.x,r.y,r.width,r.height);
      cx.fillStyle='#fff';for(const[a,b]of[[r.x,r.y],[r.right,r.y],[r.x,r.bottom],[r.right,r.bottom]])cx.fillRect(a-4,b-4,8,8)}
    cx.restore();
    cx.strokeStyle='#0f3a5f';cx.lineWidth=7;cx.beginPath();cx.arc(x,y,R,0,7);cx.stroke();cx.strokeStyle='#fff';cx.lineWidth=3;cx.beginPath();cx.arc(x,y,R,0,7);cx.stroke();
    if(e&&R>radius*.8){
      const s=getComputedStyle(e),r=e.getBoundingClientRect(),rows=[`<${e.tagName.toLowerCase()}>  ${Math.round(r.width)} × ${Math.round(r.height)}`,`${s.fontFamily.split(',')[0].replace(/["']/g,'')} ${s.fontWeight}, ${Math.round(parseFloat(s.fontSize)*10)/10}px`];
      cx.font=FONT_UI;const w=Math.max(...rows.map(t=>cx.measureText(t).width))+28,bx=clamp(x-w/2,8,Math.max(8,W-w-8)),by=y+R+62>H?y-R-60:y+R+14;
      cx.fillStyle='#fff';cx.fillRect(bx-2,by-2,w+4,52);cx.fillStyle='#0f3a5f';cx.fillRect(bx,by,w,48);cx.fillStyle='#fff';cx.textBaseline='middle';rows.forEach((t,i)=>cx.fillText(t,bx+14,by+15+i*19))}
  }
  function frame(now){
    raf=0;const dt=clamp((now-last)/1000||.016,.001,.04);last=now;cx.setTransform(d,0,0,d,0,0);cx.clearRect(0,0,W,H);
    const f=1-Math.exp(-dt*16);at.x+=(at.tx-at.x)*f;at.y+=(at.ty-at.y)*f;size+=((on?Math.min(radius,W*.36):0)-size)*(1-Math.exp(-dt*11));
    if(wipe>=0){wipe+=dt/1.9;const lean=H*.62,e=-lean+(W+lean*2)*ease(clamp((wipe-.12)/.88,0,1));
      if(wipe<1){cx.save();cx.beginPath();cx.moveTo(e+lean/2,0);cx.lineTo(W+lean,0);cx.lineTo(W+lean,H);cx.lineTo(e-lean/2,H);cx.closePath();cx.clip();blueprint(0,0,W,H);cx.restore();
        cx.strokeStyle='#4fa2da';cx.lineWidth=10;line(e+lean/2,0,e-lean/2,H)}else wipe=-1}
    lens();
    if(on||size>1||wipe>=0)raf=requestAnimationFrame(frame);else{cv.style.display='none'}
  }
  const go=()=>{cv.style.display='block';if(!raf){last=performance.now();raf=requestAnimationFrame(frame)}};
  const fit=()=>{d=dpr();W=innerWidth;H=innerHeight;cv.width=W*d;cv.height=H*d};
  const set=v=>{on=v;if(v){fit();read();at.x=at.tx=at.tx||W/2;at.y=at.ty=at.ty||H*.45;go()}button?.setAttribute('aria-pressed',String(v))};
  const move=e=>{at.tx=e.clientX;at.ty=e.clientY},tap=()=>set(!on),key=e=>{if(e.key==='Escape'&&on)set(false)};
  const stale=()=>{if(!on&&wipe<0)return;clearTimeout(timer);timer=setTimeout(read,120)},resize=()=>{if(on||wipe>=0){fit();read()}};
  addEventListener('pointermove',move,{passive:true});addEventListener('keydown',key);addEventListener('scroll',stale,{passive:true});addEventListener('resize',resize);root.addEventListener('load',stale,true);
  button?.setAttribute('aria-pressed','false');button?.addEventListener('click',tap);
  let first=intro&&!calmly();
  if(first&&intro==='once')try{first=!sessionStorage.getItem('yb-xray');sessionStorage.setItem('yb-xray','1')}catch{}
  if(first){fit();read();wipe=0;cv.style.display='block';last=performance.now();frame(last)}
  return()=>{cancelAnimationFrame(raf);clearTimeout(timer);removeEventListener('pointermove',move);removeEventListener('keydown',key);removeEventListener('scroll',stale);removeEventListener('resize',resize);root.removeEventListener('load',stale,true);button?.removeEventListener('click',tap);cv.remove()}
}

/* ---------------------------------------------------------------- Services: the live bench ---- */
export const BUILDS=[
  {name:'Website',html:'<div class="page"><h1>Fresh bread, every morning</h1><p>Order before 9 and collect it warm.</p><a class="button">See the menu</a></div>',css:[
    ['.page',[['padding','36px'],['background','#0f2b46'],['color','#ffffff'],['border-radius','18px'],['font-family','Montserrat, sans-serif']]],
    ['h1',[['font-size','38px'],['line-height','1.1'],['letter-spacing','-1px']]],
    ['p',[['margin-top','14px'],['opacity','0.8']]],
    ['.button',[['display','inline-block'],['margin-top','26px'],['padding','15px 24px'],['background','#4fa2da'],['color','#0f2b46'],['border-radius','8px'],['font-weight','700']]]]},
  {name:'Tracking',html:'<div class="card"><h1>Your parcel is at sea</h1><p>Due in Tema on Friday</p><div class="track"><div class="done"></div></div><p class="stage">Step 3 of 5</p></div>',css:[
    ['.card',[['padding','32px'],['background','#ffffff'],['color','#0e2a45'],['border-radius','16px'],['border','2px solid #c9d5e0'],['font-family','Montserrat, sans-serif']]],
    ['h1',[['font-size','28px'],['letter-spacing','-1px']]],
    ['.track',[['height','14px'],['margin','28px 0 14px'],['background','#d5e5f2'],['border-radius','7px']]],
    ['.done',[['width','60%'],['height','100%'],['background','#2a7fba'],['border-radius','7px']]],
    ['.stage',[['font-weight','700'],['color','#1f5f8c']]]]},
  {name:'Ordering',html:'<div class="item"><div><h1>Jollof rice</h1><p>With grilled chicken</p><strong class="price">GH₵70</strong></div><button class="add">Add</button></div>',css:[
    ['.item',[['display','flex'],['justify-content','space-between'],['align-items','flex-end'],['gap','24px'],['padding','30px'],['background','#0f2b46'],['color','#ffffff'],['border-radius','20px'],['font-family','Montserrat, sans-serif']]],
    ['h1',[['font-size','30px'],['letter-spacing','-1px']]],
    ['.price',[['display','block'],['margin-top','18px'],['font-size','26px'],['color','#6cb6e8']]],
    ['.add',[['padding','15px 26px'],['background','#ffffff'],['color','#0f2b46'],['border','0px'],['border-radius','30px'],['font-size','17px'],['font-weight','700']]]]}
];
export function mountBench(el,{builds=BUILDS,speed=62,hint='Drag any number or press a colour. The interface changes with the code.'}={}){
  const make=(tag,cls,text)=>{const e=document.createElement(tag);e.className=cls;if(text)e.textContent=text;return e};
  const box=make('div','yb-bench'),bar=make('div','yb-tabs'),code=make('div','yb-code'),stage=make('div','yb-stage'),host=make('div','yb-host'),pick=make('div','yb-pick'),note=make('p','yb-hint',hint);
  const label=make('span','');pick.append(label);pick.setAttribute('aria-hidden','true');stage.append(host,pick);const pair=make('div','yb-pair');pair.append(code,stage);box.append(bar,pair,note);el.append(box);
  const shade=host.attachShadow({mode:'open'}),COLOURS=['#0f2b46','#1f5f8c','#2a7fba','#4fa2da','#6cb6e8','#d5e5f2','#ffffff','#f97a16','#fbd914'];
  let raf=0,last=0,rows=[],line=0,ch=0,done=0,hold=0,chosen='',build,sheet,started=false,dead=false;
  const tabs=builds.map((b,i)=>{const t=make('button','',b.name);t.type='button';t.addEventListener('click',()=>play(i));bar.append(t);return t});
  const paint=()=>{const by={};rows.slice(0,done).forEach(r=>{if(r.p)(by[r.s]=by[r.s]||[]).push(`${r.p}:${r.v}`)});sheet.textContent=Object.entries(by).map(([s,d])=>`${s}{${d.join(';')}}`).join('\n')};
  const frame=()=>{const t=chosen&&shade.querySelector(chosen);if(!t){pick.style.opacity=0;return}const a=t.getBoundingClientRect(),b=stage.getBoundingClientRect();
    pick.style.cssText=`opacity:1;transform:translate(${a.x-b.x}px,${a.y-b.y}px);width:${a.width}px;height:${a.height}px`;label.textContent=chosen};
  /* A finished line: numbers become sliders, colours become swatches */
  function finish(r){
    r.e.textContent='';if(!r.p){r.e.textContent=r.t;return}
    r.e.append(`  ${r.p}: `);
    r.v.split(/(#[0-9a-f]{6}|-?\d*\.?\d+(?:px|rem|em|%|deg)?)/i).forEach((bit,i,all)=>{
      if(i%2===0){r.e.append(bit);return}
      const put=v=>{all[i]=v;r.v=all.join('');chosen=r.s;paint();hold=.6;run()};
      if(bit[0]==='#'){const b=make('button','yb-swatch',bit);b.type='button';b.style.setProperty('--c',bit);b.setAttribute('aria-label',`${r.s} ${r.p}, ${bit}. Press for the next colour`);
        b.addEventListener('click',()=>{const v=COLOURS[(COLOURS.indexOf(b.textContent)+1)%COLOURS.length];b.textContent=v;b.style.setProperty('--c',v);b.setAttribute('aria-label',`${r.s} ${r.p}, ${v}. Press for the next colour`);put(v)});r.e.append(b);return}
      const unit=bit.replace(/^-?[\d.]+/,''),start=parseFloat(bit),fine=/\./.test(bit)||(!unit&&start<4),step=fine?.05:r.p==='font-weight'?100:1;
      const max=r.p==='opacity'?1:r.p==='font-weight'?900:unit==='%'?100:Math.max(40,start*2.5),min=start<0?-6:r.p==='font-weight'?100:0;
      const n=make('span','yb-num',bit);n.tabIndex=0;n.setAttribute('role','slider');n.setAttribute('aria-label',`${r.s} ${r.p}`);n.setAttribute('aria-valuemin',min);n.setAttribute('aria-valuemax',max);
      let now=start;const set=v=>{now=clamp(Math.round(v/step)*step,min,max);const t=+now.toFixed(2)+unit;n.textContent=t;n.setAttribute('aria-valuenow',+now.toFixed(2));n.setAttribute('aria-valuetext',t);put(t)};
      n.setAttribute('aria-valuenow',start);n.setAttribute('aria-valuetext',bit);
      n.addEventListener('pointerdown',e=>{e.preventDefault();n.focus();n.setPointerCapture(e.pointerId);const x=e.clientX,from=now;
        const mv=q=>set(from+(q.clientX-x)*step*(r.p==='font-weight'?.05:.4)),up=()=>{n.removeEventListener('pointermove',mv);n.removeEventListener('pointerup',up);n.removeEventListener('pointercancel',up)};
        n.addEventListener('pointermove',mv);n.addEventListener('pointerup',up);n.addEventListener('pointercancel',up)});
      n.addEventListener('keydown',e=>{const k={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[e.key];if(k){e.preventDefault();set(now+k*step)}});
      r.e.append(n)});
    r.e.append(';')
  }
  function loop(now){
    raf=0;if(dead)return;const dt=clamp((now-last)/1000||.016,.001,.05);last=now;
    if(line<rows.length){ch+=speed*dt;let r=rows[line];
      while(r&&ch>=r.t.length){ch-=r.t.length;finish(r);r.e.className='';line++;done=line;chosen=r.s;if(r.p)paint();r=rows[line]}
      if(r){r.e.className='yb-now';r.e.textContent=r.t.slice(0,Math.ceil(ch));
        const y=r.e.offsetTop-code.clientHeight+r.e.offsetHeight*2;if(y>code.scrollTop)code.scrollTop=y}else hold=1.4}
    else hold-=dt;
    frame();
    if(line<rows.length||hold>0)raf=requestAnimationFrame(loop);else pick.style.opacity=0
  }
  const run=()=>{if(!raf&&!dead){last=performance.now();raf=requestAnimationFrame(loop)}};
  function play(i){
    build=builds[i];tabs.forEach((t,j)=>t.setAttribute('aria-pressed',String(i===j)));code.textContent='';code.scrollTop=0;rows=[];line=ch=done=0;chosen='';
    for(const[s,decl]of build.css){const add=(t,p,v)=>{const e=make('div','');code.append(e);rows.push({t,p,v,s,e})};add(`${s} {`);decl.forEach(([p,v])=>add(`  ${p}: ${v};`,p,v));add('}')}
    rows.forEach(r=>{r.e.textContent='\u00a0'});
    shade.innerHTML=`<style>*{box-sizing:border-box;margin:0;transition:all .3s}:host{display:block;font:16px/1.5 "Times New Roman",serif;color:#0e2a45}button{font:inherit}@media(prefers-reduced-motion:reduce){*{transition:none}}</style><style></style>${build.html}`;sheet=shade.querySelectorAll('style')[1];
    if(calmly()){rows.forEach(finish);line=done=rows.length;paint();return}
    run()
  }
  const eye=new IntersectionObserver(l=>{if(l.some(e=>e.isIntersecting)&&!started){started=true;play(0);eye.disconnect()}},{threshold:.3});eye.observe(box);
  return()=>{dead=true;cancelAnimationFrame(raf);eye.disconnect();box.remove()}
}

/* ---------------------------------------------------------------- About: two branches merge into the Y ---- */
export function mountMerge(el){
  /* el holds two lists, .yb-left and .yb-right, then .yb-mark (empty), then a list .yb-main */
  const $=s=>el.querySelector(s),mark=$('.yb-mark'),cv=canvasIn(mark,'height:100%;'),cx=cv.getContext('2d');
  const rails=['a','b','c'].map(n=>{const e=document.createElement('i');e.className='yb-rail yb-rail-'+n;e.setAttribute('aria-hidden','true');el.append(e);return e});
  const items=[...el.querySelectorAll('li')];let y,box,geo;
  const s=scene(mark,cv,(shade,calm)=>{
    const d=dpr(),w=mark.clientWidth,h=mark.clientHeight,k=h/1437;cv.width=w*d;cv.height=h*d;
    /* only the letter itself: its arms start at the top edge and its stem ends at the bottom edge */
    y=cutY(k*d,shade.dark);const M=mark.getBoundingClientRect(),E=el.getBoundingClientRect(),narrow=getComputedStyle(el).getPropertyValue('--yb-narrow').trim()==='1';
    const left=narrow?-187*k+10:(w-1746*k)/2+(1746/2-737)*k;box={x:left*d,y:-336*k*d};
    const X=M.x-E.x+left,top=M.y-E.y;geo={top,bottom:top+h,end:E.height};
    const set=(e,x,t,z,wd)=>{e.style.left=x-wd/2+'px';e.style.width=wd+'px';e.style.top=t+'px';e.style.height=z+'px'},r=Math.max(4,h*.02);
    set(rails[0],X+187*k,0,top,r);set(rails[1],X+1288*k,0,top,r);set(rails[2],X+700*k,geo.bottom,E.height-geo.bottom,r);
    [['.yb-left',187],['.yb-right',1288],['.yb-main',700]].forEach(([q,v])=>{const o=$(q);o.style.setProperty('--yb-rail',X+v*k-(o.getBoundingClientRect().x-E.x)+'px')});
    draw(calm);return{step:()=>false}
  });
  function draw(calm){
    if(!geo)return;calm=calm===true||calmly();const E=el.getBoundingClientRect(),head=calm?1e6:innerHeight*.72-E.top;
    rails[0].style.transform=rails[1].style.transform=`scaleY(${clamp(head/geo.top,0,1)})`;rails[2].style.transform=`scaleY(${clamp((head-geo.bottom)/(geo.end-geo.bottom),0,1)})`;
    for(const i of items)i.classList.toggle('yb-on',i.getBoundingClientRect().top-E.top+14<head);
    cx.clearRect(0,0,cv.width,cv.height);
    const p=clamp((head-geo.top)/(geo.bottom-geo.top),0,1.25)*1.35;
    for(const t of y.tiles){const q=clamp((p-(t.y/y.h)*.8-t.r*.22)/.32,0,1);if(!q)continue;const e=1-ease(q),side=t.x>y.w*.5?1:-1;
      cx.globalAlpha=Math.min(1,q*3);cx.drawImage(y.art,t.x,t.y,t.w,t.h,Math.round(box.x+t.x+side*e*y.T*(3+t.r2*9)),Math.round(box.y+t.y-e*y.T*(4+t.r*10)),t.w,t.h)}
    cx.globalAlpha=1
  }
  let q=0;const roll=()=>{if(!q)q=requestAnimationFrame(()=>{q=0;draw()})};addEventListener('scroll',roll,{passive:true});draw();
  const whole=new ResizeObserver(()=>{if(geo&&Math.abs(el.clientHeight-geo.end)>1)s.remake()});s.remake=()=>{cv.width=cv.width;const M=mark.getBoundingClientRect(),E=el.getBoundingClientRect();geo={top:M.y-E.y,bottom:M.bottom-E.y,end:E.height};rails[0].style.height=rails[1].style.height=geo.top+'px';rails[2].style.top=geo.bottom+'px';rails[2].style.height=geo.end-geo.bottom+'px';draw()};whole.observe(el);
  return()=>{removeEventListener('scroll',roll);cancelAnimationFrame(q);whole.disconnect();s.end();rails.forEach(r=>r.remove());items.forEach(i=>i.classList.remove('yb-on'))}
}

/* ---------------------------------------------------------------- Contact: the tower crane ---- */
export function mountCrane(el,{form,colors}={}){
  if(!form)throw new Error('mountCrane needs the form: mountCrane(el, { form })');
  const cv=canvasIn(el,'height:100%;'),cx=cv.getContext('2d');let want=0,away=0;
  /* Looks only at how complete the form is. Nothing typed is stored or sent */
  const progress=()=>{const f=[...form.elements].filter(e=>e.willValidate&&e.name!==''&&(e.required||e.tagName==='TEXTAREA'));if(!f.length)return 0;
    return f.reduce((n,e)=>{const v=(e.value||'').trim().length;if(e.type==='checkbox'||e.type==='radio')return n+(e.validity.valid?1:0);
      return n+(e.tagName==='TEXTAREA'?Math.min(1,v/60):v&&e.validity.valid?1:Math.min(.6,v/12))},0)/f.length};
  const s=scene(el,cv,(shade,calm)=>{
    const d=dpr(),W=cv.width=Math.round(el.clientWidth*d),H=cv.height=Math.round(el.clientHeight*d),pal=palette(shade,colors),u=Math.min(W/420,H/440),G=H-4*d;
    const k=Math.min(W*.6/1746,H*.68/1773),y=cutY(k,shade.dark,60),ox=Math.round(W*.3),oy=Math.round(G-y.h),mast=W*.13,jib=H*.1,T=y.T;
    const order=[...y.tiles].sort((a,b)=>b.y-a.y||a.x-b.x);
    order.forEach((t,i)=>{const z=t.r*t.r2,sx=ox+y.w*(.06+.9*t.r)+(t.r2-.5)*T*3;t.hx=sx;t.hy=G-T-Math.floor((1-Math.abs(t.r-.5)*2)*3*t.r2)*T*.9;t.st=i<want*order.length?2:0;t.t=0});
    const hook={x:ox+y.w*.4,y:jib+H*.2},aim={...hook};let up=order.filter(t=>t.st===2).length,acc=0;
    const sprite=(t,x,z,a=1)=>{cx.globalAlpha=a;cx.drawImage(y.art,t.x,t.y,t.w,t.h,x,z,t.w,t.h);cx.globalAlpha=1};
    function paint(){
      cx.clearRect(0,0,W,H);cx.lineCap='square';
      /* mast and jib */
      const a=mast-9*u,b=mast+9*u;cx.strokeStyle=pal.cab;cx.lineWidth=3*u;cx.beginPath();cx.moveTo(a,G);cx.lineTo(a,jib);cx.moveTo(b,G);cx.lineTo(b,jib);
      for(let z=G,f=0;z>jib+18*u;z-=18*u,f^=1){cx.moveTo(f?a:b,z);cx.lineTo(f?b:a,z-18*u)}cx.stroke();
      const end=W*.97,tail=W*.01;cx.beginPath();cx.moveTo(tail,jib);cx.lineTo(end,jib);cx.moveTo(mast,jib-30*u);cx.lineTo(end-20*u,jib);cx.moveTo(mast,jib-30*u);cx.lineTo(tail+4*u,jib);cx.moveTo(mast,jib-30*u);cx.lineTo(mast,jib);cx.stroke();
      cx.fillStyle=pal.wheel;cx.fillRect(tail,jib,22*u,26*u);cx.fillStyle=pal.cab;cx.fillRect(mast+9*u,jib+2*u,24*u,26*u);cx.fillStyle=pal.bg;cx.fillRect(mast+16*u,jib+7*u,12*u,11*u);
      cx.fillStyle=pal.wheel;cx.fillRect(mast-24*u,G-6*u,48*u,6*u);
      /* ghost of the finished Y */
      cx.globalAlpha=.1;cx.drawImage(y.art,ox,oy);cx.globalAlpha=1;
      for(const t of order){if(t.st===0)sprite(t,t.hx,t.hy);if(t.st===2)sprite(t,ox+t.x,oy+t.y)}
      /* trolley, cable, hook */
      cx.fillStyle=pal.wheel;cx.fillRect(hook.x-10*u,jib-3*u,20*u,9*u);cx.strokeStyle=pal.wheel;cx.lineWidth=1.6*u;cx.beginPath();cx.moveTo(hook.x-4*u,jib+4*u);cx.lineTo(hook.x-4*u,hook.y);cx.moveTo(hook.x+4*u,jib+4*u);cx.lineTo(hook.x+4*u,hook.y);cx.stroke();
      cx.fillRect(hook.x-9*u,hook.y,18*u,5*u);cx.fillRect(hook.x-9*u,hook.y,4*u,11*u);cx.fillRect(hook.x+5*u,hook.y,4*u,11*u);
      for(const t of order){if(t.st===1||t.st===3){const e=ease(clamp(t.t,0,1)),[a,b,c,f]=t.st===1?[t.hx,t.hy,ox+t.x,oy+t.y]:[ox+t.x,oy+t.y,t.hx,t.hy],i=1-e,vx=t.st===1?hook.x:(a+c)/2,vy=t.st===1?hook.y:b-20*u;sprite(t,a*i*i+2*vx*e*i+c*e*e,b*i*i+2*vy*e*i+f*e*e)}
        if(t.st===4&&t.t>0&&t.t<1){const e=t.t*t.t;sprite(t,ox+t.x+e*W*(.8+t.r*.5),oy+t.y-e*H*(1.1+t.r2*.5),1-e)}}
    }
    function step(dt){
      if(away>0){away-=dt;let live=false;order.forEach(t=>{if(t.st!==4){t.st=4;t.t=-(t.r*.5+t.y/y.h*.4)}t.t+=dt/1.1});if(away<=0){order.forEach(t=>{t.st=0;t.t=0});up=0}paint();return true}
      const goal=Math.round(want*order.length);acc=Math.min(acc+dt*Math.max(26,Math.abs(goal-up)*1.6),6);
      while(acc>=1&&up!==goal){acc--;if(up<goal){const t=order[up++];t.t=t.st===3?1-t.t:0;t.st=1;aim.x=ox+t.x+T/2;aim.y=Math.max(jib+30*u,oy+t.y-20*u)}else{const t=order[--up];t.t=t.st===1?1-t.t:0;t.st=3}}
      let busy=up!==goal;for(const t of order)if(t.st===1||t.st===3){busy=true;t.t+=dt/.75;if(t.t>=1)t.st=t.st===1?2:0}
      if(want>=1&&!busy){aim.y=jib+H*.12}
      const f=1-Math.exp(-dt*6);hook.x+=(aim.x-hook.x)*f;hook.y+=(aim.y-hook.y)*f;
      paint();return busy||Math.abs(aim.x-hook.x)+Math.abs(aim.y-hook.y)>1
    }
    if(calm)return{step(){up=Math.round(want*order.length);order.forEach((t,i)=>{t.st=i<up?2:0});away=0;hook.x=aim.x;paint();return false}};
    paint();return{step}
  });
  const read=()=>{want=progress();s.wake()},sent=()=>{away=2.2;want=0;s.wake()},cleared=()=>setTimeout(read);
  read();form.addEventListener('input',read);form.addEventListener('change',read);form.addEventListener('reset',cleared);el.addEventListener('yb:sent',sent);
  return()=>{form.removeEventListener('input',read);form.removeEventListener('change',read);form.removeEventListener('reset',cleared);el.removeEventListener('yb:sent',sent);s.end()}
}

/* ---------------------------------------------------------------- 404: the wrecking ball ---- */
export function mountWreck(el,{word='404',button=null,colors}={}){
  const cv=canvasIn(el,'height:100%;'),cx=cv.getContext('2d'),art=letters(word);let ball,grab=null,api;
  if(button)button.hidden=calmly();
  const s=scene(el,cv,(shade,calm)=>{
    const d=dpr(),W=cv.width=Math.round(el.clientWidth*d),H=cv.height=Math.round(el.clientHeight*d),pal=palette(shade,colors),G=H-2*d;
    const C=Math.floor(Math.min(W*.62/art.cols,H*.5/7)),X=Math.round((W-art.cols*C)/2),R=Math.max(C*1.15,20*d),px=W/2,py=-H*.12,len=G-py-R-C*1.6;
    const tiles=art.cells.map(({c,r})=>({c,r,x:X+c*C,y:G-(7-r)*C,hx:X+c*C,hy:G-(7-r)*C,vx:0,vy:0,a:0,va:0,st:0,col:mix(pal.from,pal.to,c/art.cols)}));
    ball={a:-Math.min(1.15,Math.atan2(W*.5+R,len*.55)),v:0,free:true};let quiet=0,build=0,heap={},hits=0,gap=Math.max(1,Math.round(C*.08));
    const pos=()=>({x:px+Math.sin(ball.a)*len,y:py+Math.cos(ball.a)*len});
    /* A tile stays up only while it is still joined to the ground */
    function loosen(){const at=new Map(tiles.filter(t=>!t.st).map(t=>[t.c+','+t.r,t])),ok=new Set(),q=[...at.values()].filter(t=>t.r===6);q.forEach(t=>ok.add(t));
      while(q.length){const t=q.pop();for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const n=at.get((t.c+i)+','+(t.r+j));if(n&&!ok.has(n)){ok.add(n);q.push(n)}}}
      for(const t of at.values())if(!ok.has(t)){t.st=1;t.va=(Math.random()-.5)*5;t.vx=(Math.random()-.5)*C*3}}
    function paint(){
      cx.clearRect(0,0,W,H);
      for(const t of tiles){cx.fillStyle=t.col;if(!t.a){cx.fillRect(Math.round(t.x),Math.round(t.y),C-gap,C-gap)}else{cx.save();cx.translate(t.x+C/2,t.y+C/2);cx.rotate(t.a);cx.fillRect(-(C-gap)/2,-(C-gap)/2,C-gap,C-gap);cx.restore()}}
      const p=pos();cx.strokeStyle=pal.wheel;cx.lineWidth=Math.max(2,C*.13);cx.beginPath();cx.moveTo(px,py);cx.lineTo(p.x,p.y);cx.stroke();
      cx.fillStyle=pal.bg;cx.beginPath();cx.arc(p.x,p.y,R*1.12,0,7);cx.fill();cx.fillStyle=pal.cab;cx.beginPath();cx.arc(p.x,p.y,R,0,7);cx.fill();
      cx.save();cx.translate(p.x,p.y);cx.rotate(-ball.a);cx.fillStyle=pal.wheel;cx.fillRect(-R*.28,-R*1.22,R*.56,R*.34);cx.fillStyle=pal.bg;const k=R/1500;cx.scale(k,k);cx.translate(-760,-1100);for(const s of[LEFT,RIGHT]){cx.beginPath();s.forEach(q=>cx.lineTo(...q));cx.fill()}cx.restore()
    }
    api={hitBall(x,y){const p=pos();return Math.hypot(x*d-p.x,y*d-p.y)<R*1.6},drag(x,y){const a=clamp(Math.atan2(x*d-px,y*d-py),-1.35,1.35);grab.v=grab.v*.6+(a-ball.a)*.4*60;ball.a=a},
      swing(){const back=tiles.some(t=>t.st);if(back){build=.001}ball.go=Math.random()<.5?-1:1;ball.pull=0}};
    if(calm){ball.a=-.9;paint();return{step:()=>false}}
    function step(dt){
      const g=H*2.6;
      if(ball.pull!==undefined){ball.pull+=dt;const to=ball.go*Math.min(1.15,Math.atan2(W*.5+R,len*.55));ball.a+=(to-ball.a)*(1-Math.exp(-dt*5));ball.v=0;if(ball.pull>1.1&&!build){delete ball.pull}}
      else if(!grab){ball.v-=g/len*Math.sin(ball.a)*dt*.8;ball.v*=Math.exp(-dt*.42);ball.a+=ball.v*dt}
      if(!build){const p=pos(),vx=(grab?clamp(grab.v,-9,9):ball.v)*len*Math.cos(ball.a),vy=-(grab?clamp(grab.v,-9,9):ball.v)*len*Math.sin(ball.a),sp=Math.hypot(vx,vy);let hit=false;
        if(sp>C*2.5&&ball.pull===undefined)for(const t of tiles){const dx=t.x+C/2-p.x,dy=t.y+C/2-p.y,m=Math.hypot(dx,dy);
          if(m<R+C*.55){if(!t.st||t.st===2){hit=true;hits++;if(!grab)ball.v*=.988;if(t.st===2)heap={}}t.st=1;t.vx=vx*(.5+Math.random()*.5)+dx/m*sp*.25;t.vy=vy*.4-sp*(.12+Math.random()*.34);t.va=(Math.random()-.5)*16}}
        if(hit)loosen()}
      let moving=false;
      if(build){build+=dt;let left=false;for(const t of tiles){if(!t.st){continue}const q=clamp((build-(6-t.r)*.09-t.c/art.cols*.25)/.55,0,1);if(t.sx===undefined){t.sx=t.x;t.sy=t.y;t.sa=t.a%(Math.PI*2)}const e=ease(q);t.x=t.sx+(t.hx-t.sx)*e;t.y=t.sy+(t.hy-t.sy)*e-Math.sin(Math.PI*e)*C*2;t.a=t.sa*(1-e);if(q<1)left=true;else{t.st=0;t.x=t.hx;t.y=t.hy;t.a=t.vx=t.vy=0;delete t.sx}}
        moving=true;if(!left){build=0;heap={};hits=0}}
      else for(const t of tiles)if(t.st===1){moving=true;t.vy+=g*dt;t.x+=t.vx*dt;t.y+=t.vy*dt;t.a+=t.va*dt;
        if(t.x<0||t.x>W-C){t.vx*=-.5;t.x=clamp(t.x,0,W-C)}
        const at=()=>Math.round(t.x/C),top=G-C-(heap[at()]||0)*C*.82;
        if(t.y>=top&&t.vy>0){if(t.vy>H*.55){t.y=top;t.vy*=-.32;t.vx*=.6;t.va*=.6}
          else{let c=at();const hh=i=>heap[i]||0,lo=hh(c-1)<hh(c+1)?c-1:c+1;if(hh(c)-hh(lo)>1&&lo>=0&&lo*C<W-C){t.x+=(lo-c)*C;c=lo}
            t.y=G-C-hh(c)*C*.82;heap[c]=hh(c)+1;t.st=2;t.vx=t.vy=t.va=0;t.a=Math.round(t.a/(Math.PI/2))*(Math.PI/2)+(Math.random()-.5)*.3}}}
      const rest=Math.abs(ball.v)<.05&&Math.abs(ball.a)<.03;
      if(!moving&&hits&&!grab&&ball.pull===undefined){quiet+=dt;if(quiet>2.6){quiet=0;build=.001}}else quiet=0;
      paint();return moving||!rest||!!grab||hits>0||ball.pull!==undefined||build>0
    }
    paint();return{step}
  });
  const at=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
  const down=e=>{if(calmly()||!api.hitBall(...at(e)))return;e.preventDefault();grab={v:0};delete ball.pull;try{el.setPointerCapture(e.pointerId)}catch{}el.style.cursor='grabbing';s.wake()};
  const move=e=>{if(grab)api.drag(...at(e));else el.style.cursor=api.hitBall(...at(e))?'grab':''};
  const up=()=>{if(!grab)return;ball.v=clamp(grab.v,-7,7);grab=null;el.style.cursor='';s.wake()};
  const touch=e=>{if(grab)e.preventDefault()},tap=()=>{api.swing();s.wake()};
  el.addEventListener('pointerdown',down);el.addEventListener('pointermove',move);el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);el.addEventListener('touchmove',touch,{passive:false});button?.addEventListener('click',tap);
  return()=>{el.removeEventListener('pointerdown',down);el.removeEventListener('pointermove',move);el.removeEventListener('pointerup',up);el.removeEventListener('pointercancel',up);el.removeEventListener('touchmove',touch);button?.removeEventListener('click',tap);s.end()}
}
