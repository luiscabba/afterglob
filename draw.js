'use strict';
// How it looks: soft gel bodies in a dark, evenly lit arena with long quiet shadows.
let g=null;const cv=document.getElementById('c'),G0=0,N=20,T=Math.PI*2,INK='#0c0908',calm=matchMedia('(prefers-reduced-motion:reduce)').matches,TOUCH=matchMedia('(pointer:coarse)').matches,LK=.5;
const LITE=TOUCH||new URLSearchParams(location.search).has('lite');g=cv.getContext('2d',{alpha:false});
const CF=['#ff5746','#4fc98a','#4a8dff','#b07aff'],CT=['#ff5746','#4a8dff','#ffa054','#4fcbd6'];
const RC=['#b3a28a','#efe3cd','#e39a45'];
let W=null,teams=false,t=0,cam={x:800,y:450,z:1},Z=1,parts=[],marks=[],tr=0,lm=document.createElement('canvas'),lg=lm.getContext('2d');
const col=i=>(teams?CT:CF)[i]||'#d8c8ac';
let cap=TOUCH?3:2;const size=()=>{const w=cv.clientWidth||innerWidth,q=cv.clientHeight||innerHeight,d=Math.min(devicePixelRatio||1,cap);cv.width=w*d;cv.height=q*d;lm.width=cv.width*LK|0;lm.height=cv.height*LK|0;g.imageSmoothingQuality='high'};addEventListener('resize',size);new ResizeObserver(size).observe(cv);size();
const hex0=(h,a)=>h+Math.round(clamp(a,0,1)*255).toString(16).padStart(2,'0');
const mix0=(a,b,k)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.substr(i,2),16)*(1-k)+parseInt(b.substr(i,2),16)*k).toString(16).padStart(2,'0')).join('');
// colour strings are remembered, so phones are not building the same text thousands of times a second
const memo=new Map(),keep=(k,f)=>{let v=memo.get(k);if(v===undefined){if(memo.size>4000)memo.clear();memo.set(k,v=f())}return v};
const hex=(h,a)=>{a=Math.round(clamp(a,0,1)*40);return keep(h+a,()=>hex0(h,a/40))},mix=(a,b,k)=>{k=Math.round(k*40);return keep(a+b+k,()=>mix0(a,b,k/40))};
function restOf(p){const sc=p.sc,r=[],w=25*sc,h=27*sc,n=2.5;for(let i=0;i<N;i++){const a=-Math.PI/2+i/N*T,c=Math.cos(a),s=Math.sin(a),q=(Math.abs(c)**n+Math.abs(s)**n)**(-1/n);let x=c*q*w,y=s*q*h;if(s<0)x*=1+s*.12;r.push({x,y})}return r}
function soft(p){const v={cx:p.x,cy:p.y,key:'',eye:0,bl:rand(2,5),hit:0,sh:0,fl:{x:0,y:0,vx:0,vy:0},seed:[],lv:p.hp,lt:0,lv2:0};v.rest=restOf(p);v.pt=v.rest.map(r=>({x:p.x+r.x,y:p.y+r.y,vx:0,vy:0}));return v}
function push(q,W,f,thr){for(const r of W.rects){if(r===thr||!live(r)||q.x<=r.x||q.x>=r.x+r.w||q.y<=r.y||q.y>=r.y+r.h)continue;const a=q.x-r.x,b=r.x+r.w-q.x,c=q.y-r.y,d=r.y+r.h-q.y,m=Math.min(a,b,c,d);if(m===c){q.y=r.y;if(q.vy>0)q.vy*=-.15;q.vx*=f}else if(m===d){q.y=r.y+r.h;q.vy=Math.max(0,q.vy)}else if(m===a){q.x=r.x;q.vx=Math.min(0,q.vx)}else{q.x=r.x+r.w;q.vx=Math.max(0,q.vx)}}}
function softStep(W,p,dt){const v=p.v,k0=p.sc;if(v.hold>0){v.hold-=dt;return}let thr=p.thru;if(!thr)for(const r of W.rects)if(r.h<=60&&live(r)&&p.x>r.x&&p.x<r.x+r.w&&p.y>r.y-8&&p.y<r.y+r.h+8)thr=r;if(v.key!==k0){v.key=k0;v.rest=restOf(p)}const q=v.pt,R=v.rest;let cx=0,cy=0;for(const a of q){cx+=a.x/N;cy+=a.y/N}v.cx=cx;v.cy=cy;
 if(p.alive){const st=clamp(p.vy/3200,-.2,.24),le=clamp(p.vx/2400,-.2,.2),ca=Math.cos(p.aim),sa=Math.sin(p.aim),bu=(5+p.s.dmg*.13)*p.sc*(1-v.eye*.9)*(p.calm?.4:1),br=p.gr?Math.sin(t*2.6+p.i*2)*.018+Math.sin(p.x*.075)*.05*clamp(Math.abs(p.vx)/300,0,1):0;v.eye*=Math.exp(-9*dt);
  const lag=.93,K=260,c=12;
  for(let i=0;i<N;i++){const a=q[i],r=R[i],l=q[(i+N-1)%N],m=q[(i+1)%N],rl=R[(i+N-1)%N],rm=R[(i+1)%N],d=(r.x*ca+r.y*sa)/Math.hypot(r.x,r.y),b=Math.max(0,d)**6*bu,sx=1-st*.6-br,sy=1+Math.abs(st)*.5+br,tx=p.x+r.x*sx-r.y*le+ca*b,ty=p.y+(r.y-p.h/2)*sy+p.h/2+sa*b;
   a.vx+=((tx-a.x)*K-(a.vx-p.vx*lag)*c+((l.x+m.x)/2-a.x-(rl.x+rm.x)/2+r.x)*420)*dt;a.vy+=((ty-a.y)*K-(a.vy-p.vy*lag)*c+((l.y+m.y)/2-a.y-(rl.y+rm.y)/2+r.y)*420)*dt;
   const ex=a.x-p.x,ey=a.y-p.y,e=Math.hypot(ex,ey),lim=62*p.sc;if(e>lim){a.x=p.x+ex/e*lim;a.y=p.y+ey/e*lim}}}
 else{let s=0,c=0;for(let i=0;i<N;i++){const a=q[i],r=R[i];s+=r.x*(a.y-cy)-r.y*(a.x-cx);c+=r.x*(a.x-cx)+r.y*(a.y-cy)}const an=Math.atan2(s,c),ca=Math.cos(an),sa=Math.sin(an);v.an=an;for(let i=0;i<N;i++){const a=q[i],r=R[i];a.vx+=((cx+r.x*ca-r.y*sa-a.x)*330-a.vx*2.2)*dt;a.vy+=((cy+r.x*sa+r.y*ca-a.y)*330-a.vy*2.2+1900)*dt}}
 for(const a of q){a.x+=a.vx*dt;a.y+=a.vy*dt;push(a,W,p.alive?.9:.86,thr);if(a.x<4){a.x=4;a.vx*=-.4}if(a.x>VW-4){a.x=VW-4;a.vx*=-.4}}
 const f=v.fl,tpx=p.alive?-p.vx*.035:0,tpy=p.alive?clamp(-p.vy*.012,-9,9):0;f.vx+=((tpx-f.x)*210-f.vx*11)*dt;f.x+=f.vx*dt;f.vy+=((tpy-f.y)*210-f.vy*11)*dt;f.y+=f.vy*dt;
 v.lv+=(p.hp-v.lv)*Math.min(1,dt*7);v.lv2+=((clamp(p.vx/900,-.5,.5)-v.lt)*160-v.lv2*5)*dt;v.lt+=v.lv2*dt;v.hit-=dt;v.sh-=dt;v.bl-=dt;if(v.bl<-.1)v.bl=rand(2,5);}
const path=(q,ox=0,oy=0,c=g)=>{c.beginPath();for(let i=0;i<=N;i++){const a=q[i%N],b=q[(i+1)%N],x=(a.x+b.x)/2+ox,y=(a.y+b.y)/2+oy;i?c.quadraticCurveTo(a.x+ox,a.y+oy,x,y):c.moveTo(x,y)}};
// ---- light
function vis(lx,ly,W){const A=[],bs=[{x:-900,y:-900,w:1,h:1},{x:VW+900,y:-900,w:1,h:1},{x:-900,y:2500,w:1,h:1},{x:VW+900,y:2500,w:1,h:1}],rs=W.rects.filter(r=>live(r)&&!(lx>r.x&&lx<r.x+r.w&&ly>r.y&&ly<r.y+r.h));for(const r of rs.concat(bs))for(const x of[r.x,r.x+r.w])for(const y of[r.y,r.y+r.h]){const a=Math.atan2(y-ly,x-lx);A.push(a-1e-4,a,a+1e-4)}
 return A.sort((a,b)=>a-b).map(a=>{const dx=Math.cos(a),dy=Math.sin(a);let m=7000;for(const r of rs){let t1=(r.x-lx)/dx,t2=(r.x+r.w-lx)/dx,u1=(r.y-ly)/dy,u2=(r.y+r.h-ly)/dy;const lo=Math.max(Math.min(t1,t2),Math.min(u1,u2)),hi=Math.min(Math.max(t1,t2),Math.max(u1,u2));if(lo<=hi&&lo>0&&lo<m)m=lo}return[lx+dx*m,ly+dy*m]})}
const rad=(c,x,y,r,st)=>{const k=c.createRadialGradient(x,y,0,x,y,r);st.forEach(([o,s])=>k.addColorStop(o,s));return k};

const spit=(x,y,n,c,s,o={})=>{for(let i=0;i<(calm?n/3:n);i++){const a=o.a===undefined?rand(T):o.a+rand(-.5,.5),v=rand(.3,1)*s;parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:o.l||.6,m:o.l||.6,r:rand(.5,1)*(o.r||5),c,g:o.g??1100,st:o.st})}if(parts.length>400)parts.splice(0,parts.length-400)};
let rings=[],bolts=[];const ringFx=(x,y,R,c,l=.35)=>rings.push({x,y,R,c,l,m:l});
const kick=v=>{if(!calm)tr=Math.max(tr,v)};
function fx(e){const[k,a,b,c,d,f]=e,p=typeof a==='number'&&P(W,a),v=p&&p.v;
 switch(k){
 case's':if(!v)return;v.eye=1;for(const q of v.pt){q.vx-=Math.cos(d)*300;q.vy-=Math.sin(d)*300}v.sq=1;flare(b,c,d,clamp(38+f*.5,44,110),col(a),3);spit(b,c,3,col(a),330,{a:d,r:5,l:.28});kick(clamp(f/(a===meI?120:260),.14,.6));if(a===meI&&!calm){const m=clamp(f*.24,7,24);kx+=Math.cos(d)*m;ky+=Math.sin(d)*m}SFX.shot(f);break;
 case'h':{const q=P(W,c);if(q&&q.v){q.v.hit=.12;for(const z of q.v.pt){z.vx+=rand(-260,260)+q.vx*.5;z.vy+=rand(-260,200)}spit(a,b,8,col(c),480,{r:7,st:1,l:.9});flare(a,b,rand(T),clamp(46+d*.5,56,130),col(c),7);ringFx(a,b,clamp(50+d*.6,60,150),col(c),.22);kick(clamp(d/80,.4,.85));SFX.hit(d);if(f===meI&&c!==meI&&performance.now()-lastConf>70){lastConf=performance.now();SFX.conf(d);if(q&&q.v&&!calm)q.v.hold=clamp(.035+d*.0005,.035,.075)}}break}
 case'b':if(v){v.sh=.32;SFX.block()}break;
 case'r':spit(a,b,8,col(c),500,{g:0,l:.25});kick(.35);SFX.reflect();break;
 case'u':if(v){for(const q of v.pt)q.vy-=260;pads_[Math.round(b)]=t;SFX.spring()}break;
 case'l':if(v)for(const q of v.pt)if(q.y<p.y)q.vy+=b*.45;SFX.land(b);break;
 case'j':if(v)for(const q of v.pt)if(q.y>p.y)q.vy+=240;SFX.jump();break;
 case'k':spit(a,b,4,col(c),260,{r:5,l:.45});flare(a,b,rand(T),30,col(c),6);if(!d&&marks.length<60)marks.push({x:a,y:b,r:rand(7,12),c:col(c)});SFX.tick();break;
 case'z':if(v){spit(p.x,W.water,14,'#6b5c4a',600,{a:-Math.PI/2});kick(.5);SFX.zap()}break;
 case'o':if(v){ringFx(p.x,p.y,75*p.sc,col(a),.3);SFX.reflect()}break;
 case'x':ringFx(a,b,c,col(d));spit(a,b,8,col(d),c*3,{r:7,l:.4,g:200});kick(.55);SFX.boom();break;
 case'f':ringFx(a,b,c,'#bfeaff',.5);SFX.arc();break;
 case'p':rings.push({x:a,y:b,R:c,c:'#b3a28a',l:.4,m:.4,inw:1});SFX.reflect();break;
 case'a':bolts.push({a:[a,b],b:[c,d],l:.2});SFX.arc();break;
 case't':bolts.push({a:[a,b],b:[c,d],l:.14});if(P(W,f)?.v){P(W,f).v=soft({...P(W,f),x:c,y:d})}SFX.reflect();break;
 case'c':{const r=W.rects[a];if(r){r.dead=true;spit(r.x+r.w/2,r.y+r.h/2,12,'#3f3429',420,{r:11,l:.8});SFX.land(3000)}break}
 case'v':if(p){p.v=soft(p);ringFx(p.x,p.y,130,col(a));SFX.pick()}break;
 case'q':if(a===meI)SFX.load();break;
 case'd':if(v){for(const q of v.pt){q.vx=p.vx*1.1+rand(-200,200);q.vy=p.vy*.8-420+rand(-200,200)}spit(b,c,11,col(a),560,{r:10,st:1,l:1.1});ringFx(b,c,150,col(a));kick(1);SFX.die();if(d===meI&&a!==meI)SFX.down()}}}
let meI=0,lastConf=0;const pads_={};
// a power leaves a mark on the body, and more copies make it stronger
function marksOf(p,ink,ice,c){const v=p.v,q=v.pt,sc=p.sc,m={};for(const k in p.cnt){const w=PW[k];if(w&&w.mark)m[w.mark]=(m[w.mark]||0)+p.cnt[k]}g.lineCap='round';
 const out=(i,h)=>{const a=q[i%N],dx=a.x-v.cx,dy=a.y-v.cy,l=Math.hypot(dx,dy)||1;return[a.x+dx/l*h,a.y+dy/l*h]};
 for(let k=0;k<Math.min(3,m.belt||0);k++){g.strokeStyle=ink;g.lineWidth=4*sc;const a=q[13-k],b=q[7+k];g.beginPath();g.moveTo(a.x+2,a.y);g.quadraticCurveTo(v.cx,(a.y+b.y)/2+7*sc,b.x-2,b.y);g.stroke()}
 if(m.core){const n=Math.min(4,m.core),r=(10+n*4)*sc,y=q[10].y-10*sc;g.fillStyle=rad(g,v.cx,y,r,[[0,'#ffe3a0'],[.45,'#ff8a3a'],[1,'#ff4a1000']]);g.beginPath();g.arc(v.cx,y,r,0,T);g.fill()}
 for(let k=0;k<Math.min(8,2+2*(m.stud||0))&&m.stud;k++){const a=q[[3,17,6,14,1,19,8,12][k]];g.fillStyle=ink;g.beginPath();g.arc(a.x,a.y,3.4*sc,0,T);g.fill()}
 if(m.ice){const n=Math.min(6,2+m.ice),L=Math.cos(p.aim)>0;for(let k=0;k<n;k++){const i=(L?17-k:3+k)%N,a=q[i],b=q[(i+1)%N],o=out(i,(9+(k%2)*5+m.ice)*sc);g.fillStyle=ice;g.beginPath();g.moveTo(a.x,a.y);g.lineTo(...o);g.lineTo(b.x,b.y);g.fill()}}
 if(m.thorn)for(let i=0;i<N;i+=m.thorn>1?1:2){if(i>7&&i<13)continue;const a=q[i],b=q[(i+1)%N],o=out(i,(6+2*Math.min(3,m.thorn))*sc);g.fillStyle=ink;g.beginPath();g.moveTo(a.x,a.y);g.lineTo(...o);g.lineTo(b.x,b.y);g.fill()}
 if(m.feel)for(let k=0;k<Math.min(4,m.feel+1);k++){const a=q[[19,1,18,2][k]],s=k%2?1:-1,x=a.x+s*(5+k*2)*sc-p.vx*.012,y=a.y-(13-k*1.5)*sc;g.strokeStyle=c;g.lineWidth=2.4*sc;g.beginPath();g.moveTo(a.x,a.y+3);g.quadraticCurveTo(a.x,y+4*sc,x,y);g.stroke();g.fillStyle=c;g.beginPath();g.arc(x,y,3*sc,0,T);g.fill()}
 if(m.spring)for(const i of[12,8])for(let j=0;j<Math.min(2,m.spring);j++){const a=q[i];g.strokeStyle=ink;g.lineWidth=2.6*sc;g.beginPath();for(let k=0;k<5;k++)g.lineTo(a.x+(k%2?4:-4)*sc+j*(i>10?9:-9)*sc,a.y-8*sc+k*2.4*sc);g.stroke()}
 for(let k=0;k<Math.min(7,(m.spot||0)*2);k++){const a=[2.4,.6,3.5,-.2,1.5,2.9,.2][k],r=[14,15,17,17,17,8,9][k]*sc;g.fillStyle=ink;g.beginPath();g.arc(v.cx+Math.cos(a)*r,v.cy+Math.sin(a)*r+3*sc,(2.4+k%2)*sc,0,T);g.fill()}
 if(m.crack){g.strokeStyle=ink;g.lineWidth=2*sc;for(let k=0;k<Math.min(3,m.crack);k++){const a=q[[16,4,9][k]];g.beginPath();g.moveTo(a.x,a.y);const dx=(v.cx-a.x)*.17,dy=(v.cy-a.y)*.17;g.lineTo(a.x+dx+dy,a.y+dy-dx);g.lineTo(a.x+dx*2-dy*.6,a.y+dy*2+dx*.6);g.lineTo(a.x+dx*3.2,a.y+dy*3.2);g.stroke()}}
 return m}
function eyes(p,c,m){const v=p.v,sc=p.sc,ax=p.alive?Math.cos(p.aim)*6*sc:0,ay=p.alive?Math.sin(p.aim)*4*sc:0,y=v.cy-5*sc+ay;g.fillStyle=g.strokeStyle=c;g.lineWidth=2.6*sc;g.lineCap='round';
 for(const s of[-1,1]){const x=v.cx+ax+s*6.5*sc;g.beginPath();if(!p.alive){g.moveTo(x-3,y-3);g.lineTo(x+3,y+3);g.moveTo(x+3,y-3);g.lineTo(x-3,y+3);g.stroke()}else if(v.bl<0||v.sh>0){g.moveTo(x-3*sc,y);g.lineTo(x+3*sc,y);g.stroke()}else{g.ellipse(x,y,2.6*sc,(v.hit>0?1.4:4.4)*sc,0,0,T);g.fill()}
  if(m.brow&&p.alive){const h=Math.min(3,m.brow);g.beginPath();g.moveTo(x-s*4*sc,y-(6-h)*sc);g.lineTo(x+s*4*sc,y-(7+h)*sc);g.stroke()}
  if(m.fang&&p.alive){const h=(4+2*Math.min(4,m.fang))*sc;g.beginPath();g.moveTo(x-s*4*sc-2*sc,y+8*sc);g.lineTo(x-s*4*sc+2*sc,y+8*sc);g.lineTo(x-s*4*sc,y+8*sc+h);g.fill()}}}
const ammo=p=>Math.min(12,p.re>0?Math.floor(p.s.ammo*(1-p.re/p.s.reload)):p.ammo);
const dots=()=>{for(const m of parts){g.globalAlpha=clamp(m.l/m.m*1.6,0,1);g.fillStyle=m.c;g.beginPath();g.ellipse(m.x,m.y,m.r*(1+Math.hypot(m.vx,m.vy)/900),m.r*.8,Math.atan2(m.vy,m.vx),0,T);g.fill()}g.globalAlpha=1};
function drawBody(W,p){const v=p.v,q=v.pt,sc=p.sc,c0=col(p.i),c=p.alive?(p.slow>0?mix(c0,'#bfeaff',.45):c0):mix(c0,INK,.6),h=clamp(v.lv/p.s.hp,0,1);
 if(p.alive){if(p.s.aura){g.fillStyle=rad(g,p.x,p.y,175,[[0,'#ff8a3a22'],[.8,'#ff6a2a18'],[1,'#ff6a2a00']]);g.beginPath();g.arc(p.x,p.y,175,0,T);g.fill()}
  g.save();g.globalCompositeOperation='lighter';g.fillStyle=rad(g,v.cx,v.cy,56*sc,[[0,hex(c,.16)],[.5,hex(c,.08)],[1,hex(c,0)]]);g.beginPath();g.arc(v.cx,v.cy,56*sc,0,T);g.fill();g.restore();
  const n=Math.min(7,p.s.pel);for(let i=0;i<n;i++){const a=p.aim+(i-(n-1)/2)*(n>4?.3:.42);g.fillStyle=mix(c,INK,.25);g.beginPath();g.arc(v.cx+Math.cos(a)*28*sc,v.cy+Math.sin(a)*29*sc,clamp(5+p.s.dmg*.05,5,13)*sc*(n>3?.8:1),0,T);g.fill()}
  for(let k=0;k<p.s.orb;k++){const o=orbAt(W,p,k);g.fillStyle=hex(c,.18);g.beginPath();g.arc(o.x,o.y,20,0,T);g.fill();g.fillStyle=c;g.beginPath();g.arc(o.x,o.y,11,0,T);g.fill()}}
 path(q);g.fillStyle=hex(mix(c,INK,.62),.9);g.fill();g.save();g.clip();const y0=v.cy+30*sc-60*sc*h,tl=v.lt*34*sc;g.fillStyle=rad(g,v.cx,v.cy+8*sc,46*sc,[[0,mix(c,'#ffffff',.1)],[.55,c],[1,mix(c,INK,.42)]]);g.beginPath();g.moveTo(v.cx-70*sc,y0+tl*1.6);g.quadraticCurveTo(v.cx,y0+Math.sin(t*5+p.i)*2,v.cx+70*sc,y0-tl*1.6);g.lineTo(v.cx+70*sc,v.cy+99*sc);g.lineTo(v.cx-70*sc,v.cy+99*sc);g.fill();
 const n=p.alive?ammo(p):0;while(v.seed.length<12)v.seed.push({x:v.cx,y:v.cy});v.seed.forEach((s,i)=>{const a=i*2.4+1,k=(7+i*1.3)*sc;s.x+=(v.cx+Math.cos(a)*k-s.x)*.16;s.y+=(v.cy+13*sc+Math.sin(a)*k*.45-s.y)*.16;if(i<n){g.fillStyle=mix(c,INK,.85);g.beginPath();g.ellipse(s.x,s.y,2.4*sc,3.8*sc,a,0,T);g.fill()}});g.restore();
 path(q);g.strokeStyle=mix(c,INK,p.alive?.12:.3);g.lineWidth=2;g.stroke();if(p.bt>0||v.sh>0){g.strokeStyle=mix(c,'#ffffff',.45);g.lineWidth=7;g.stroke()}if(v.hit>0){path(q);g.fillStyle=hex(mix(c,'#ffffff',.6),.8);g.fill()}
 const m=marksOf(p,mix(c,INK,.55),mix(c,'#d6f4ff',.7),mix(c,INK,.15));eyes(p,p.alive?'#f7ead6':mix(c,'#ffffff',.25),m);
 if(p.alive&&!p.calm){if(p.s.bub&&!(p.bubT>0)){g.strokeStyle=hex(mix(c,'#ffffff',.4),.55);g.lineWidth=2;g.beginPath();g.arc(v.cx,v.cy,42*sc+Math.sin(t*3)*1.5,0,T);g.stroke()}if(p.toxT>0&&rand()<.25)spit(p.x+rand(-18,18),p.y,1,'#a6d65a',60,{a:-1.57,g:-160,r:5,l:.5});if(p.mkT>0){g.strokeStyle='#e39a45';g.lineWidth=2.5;const R=48*sc;for(let i=0;i<4;i++){const a=t*1.5+i*T/4;g.beginPath();g.arc(v.cx,v.cy,R,a,a+.5);g.stroke()}}}
 if(p.alive&&p.burnT>0&&rand()<.4)spit(p.x+rand(-18,18),p.y,1,'#ff8a3a',70,{a:-1.57,g:-250,r:6,l:.4});
 if(p.alive&&p.i===meI&&p.bc>0&&!p.calm){g.strokeStyle=hex(c,.75);g.lineWidth=3;g.beginPath();g.arc(v.cx,v.cy,44*sc,-1.57,-1.57+T*(1-p.bc/p.s.bcd));g.stroke()}}
const ridge=(x,k)=>Math.sin(x*.0016+k*2.1)*58+Math.sin(x*.0043+k*4.7)*20+Math.sin(x*.0101+k)*5;
let dust=null;
function vista(c,near){const s=g.createLinearGradient(0,-200,0,near?900:1350);s.addColorStop(0,mix(c,INK,.5));s.addColorStop(.62,c);s.addColorStop(1,mix(c,INK,.25));g.fillStyle=s;g.fillRect(-2500,-1500,6600,4200);
 for(let k=0;k<3;k++){const y=(near?430:830)+k*(near?78:115),px=(cam.x-(near?800:VW/2))*(.5-k*.14);g.fillStyle=mix(c,INK,.16+k*.15);g.beginPath();g.moveTo(-2500,2700);for(let x=-2500;x<=4100;x+=50)g.lineTo(x+px,y+ridge(x,k));g.lineTo(4100,2700);g.fill()}
 motes(near)}
function motes(near){if(calm)return;if(!dust)dust=Array.from({length:LITE?18:46},()=>({x:rand(-300,1900),y:rand(0,900),v:rand(14,60),r:rand(.6,1.7)}));g.fillStyle='#f3dfba';for(const p of dust){const q=near?1:1.5,x=(((p.x+t*p.v+300)%2200+2200)%2200-300)*q;g.globalAlpha=.1+.25*Math.max(0,Math.sin(t*.5+p.y));g.fillRect(x,p.y*q+Math.sin(t*.4+p.x)*12,p.r*3,p.r)}g.globalAlpha=1}
const BX=-60,BY=-140,BW=VW+120,BH=VH+260,BS=()=>artScale();let bake=null,bakeKey='';
const dim=c=>'#'+[[1,.57],[3,.48],[5,.39]].map(([i,k])=>Math.round(parseInt(c.substr(i,2),16)*k).toString(16).padStart(2,'0')).join('');
function baked(W){const BS_=BS(),key=W.mi+':'+BS_;if(bake&&key===bakeKey)return bake;bakeKey=key;if(!bake)bake=document.createElement('canvas');if(bake.width!==Math.round(BW*BS_)){bake.width=Math.round(BW*BS_);bake.height=Math.round(BH*BS_)}
 const keep=g,kx=cam.x,b=bake.getContext('2d'),l=document.createElement('canvas'),q=l.getContext('2d'),k=.6;b.imageSmoothingQuality='high';g=b;cam.x=VW/2;b.setTransform(BS_,0,0,BS_,-BX*BS_,-BY*BS_);b.globalCompositeOperation='source-over';const d0=dust;dust=[];vista(MAPS[W.mi][0]);dust=d0;roomArt(W.mi);b.drawImage(rBack,RX,RY,RW,RH);cam.x=kx;g=keep;
 l.width=BW*k;l.height=BH*k;q.fillStyle='#3a322b';q.fillRect(0,0,l.width,l.height);q.setTransform(k,0,0,k,-BX*k,-BY*k);q.globalCompositeOperation='lighter';q.fillStyle='#1d1813';const st={rects:W.rects.filter(q=>q.t!=='move'&&q.t!=='crate'&&q.y>0)};for(const o of[-120,0,120]){q.beginPath();q.moveTo(-900+o,-2400);for(const p of vis(-900+o,-2400,st))q.lineTo(p[0],p[1]);q.fill()}
 b.setTransform(1,0,0,1,0,0);b.globalCompositeOperation='multiply';b.drawImage(l,0,0,bake.width,bake.height);rBack.width=rBack.height=1;artK=0;return bake}
const spr={};function halo(c,x,y,R,a){let s=spr[c];if(!s){s=spr[c]=document.createElement('canvas');s.width=s.height=96;const q=s.getContext('2d');q.fillStyle=rad(q,48,48,48,[[0,hex(c,.5)],[.4,hex(c,.17)],[1,hex(c,0)]]);q.fillRect(0,0,96,96)}g.globalCompositeOperation='lighter';g.globalAlpha=a;g.drawImage(s,x-R,y-R,R*2,R*2);g.globalAlpha=1;g.globalCompositeOperation='source-over'}
let kx=0,ky=0,flares=[],shKey=null,sh=[];
function ribbon(q,x,y,w,c,a,n){const L=Math.min(n,q.length);if(L<2)return;const l=[],m=[];let ax=x,ay=y;for(let i=0;i<L;i++){const p=q[q.length-1-i],dx=ax-p[0],dy=ay-p[1],d=Math.hypot(dx,dy)||1,h=w*(1-i/L)**.8;l.push([ax-dy/d*h,ay+dx/d*h]);m.push([ax+dy/d*h,ay-dx/d*h]);ax=p[0];ay=p[1]}g.globalAlpha=a;g.fillStyle=c;g.beginPath();for(const p of l)g.lineTo(p[0],p[1]);g.lineTo(ax,ay);for(let i=m.length;i--;)g.lineTo(m[i][0],m[i][1]);g.fill();g.globalAlpha=1}
function slug(b){const c=col(b.o),r=b.r*(1+Math.min(1,(b.fly||0)/1500)*(b.gr||b.s?.grow||0)*.6),q=b.tr||(b.tr=[]);
 if(b.st||!(b.vx||b.vy)){const k=1+.18*Math.sin(t*34);g.fillStyle=c;g.beginPath();g.ellipse(b.x,b.y,r*1.5*k,r*1.1*k,0,0,T);g.fill();g.fillStyle=mix(c,'#fff3d6',.75);g.beginPath();g.arc(b.x,b.y,r*.55*k,0,T);g.fill();return}
 const e=q[q.length-1];if(!e||Math.hypot(e[0]-b.x,e[1]-b.y)>11){q.push([b.x,b.y]);if(q.length>17)q.shift()}
 const a=Math.atan2(b.vy,b.vx),k=clamp(Math.hypot(b.vx,b.vy)/1000,.5,1.8),w=Math.sin(t*46+b.x*.02)*.06;
 ribbon(q,b.x,b.y,r*.95,c,.34,17);ribbon(q,b.x,b.y,r*.6,mix(c,'#fff3d6',.35),.75,8);
 g.save();g.translate(b.x,b.y);g.rotate(a);g.fillStyle=c;g.beginPath();g.ellipse(-r*.15,0,r*(1.25+.3*k+w),r*(1.02-.1*k-w),0,0,T);g.fill();g.fillStyle=mix(c,'#fff3d6',.8);g.beginPath();g.ellipse(r*.25,0,r*(.72+.2*k),r*.5,0,0,T);g.fill();g.restore()}
const flare=(x,y,a,s,c,n)=>{if(flares.length<60)flares.push({x,y,a,s,c,n,l:.09,m:.09,q:Array.from({length:n},()=>rand(.6,1.15))})};
function drawFlares(){for(const f of flares){const k=f.l/f.m;g.fillStyle=mix(f.c,'#fff3d6',.55*k);for(let i=0;i<f.n;i++){const burst=f.n>4,a=burst?f.a+i/f.n*T:f.a+(i-(f.n-1)/2)*.5,L=f.s*f.q[i]*(burst||i===(f.n-1)/2?1:.55)*(1.25-.4*k),h=f.s*.17*k;g.beginPath();g.moveTo(f.x-Math.sin(a)*h,f.y+Math.cos(a)*h);g.lineTo(f.x+Math.cos(a)*L,f.y+Math.sin(a)*L);g.lineTo(f.x+Math.sin(a)*h,f.y-Math.cos(a)*h);g.fill()}}}
function drawWorld(W,xf,o={}){const show=o.show||(()=>1),wall=o.wall||MAPS[W.mi][0];if(LITE){if(o.noEdge)vista(dim(wall),true);else g.drawImage(baked(W),BX,BY,BW,BH)}else{vista(wall,o.noEdge);if(!o.noEdge){roomArt(W.mi);g.fillStyle='#16100c';g.fillRect(-1500,-1500,1441,4500);g.fillRect(VW+59,-1500,1441,4500);g.drawImage(rBack,RX,RY,RW,RH)}}
 if(!o.noEdge&&roomKey===W.mi)ROOMS[W.mi].mid?.(t);
 for(const m of marks){g.fillStyle=hex(m.c,.4);g.beginPath();g.ellipse(m.x,m.y,m.r*1.6,m.r*1.3,m.x,0,T);g.fill()}
 const up=W.players.filter(p=>p.alive&&show(p));
 if(LITE){for(const p of up)halo(col(p.i),p.v.cx,p.v.cy,175*Math.min(1.3,p.sc/1.4),.5);for(const b of W.bullets)halo(col(b.o),b.x,b.y,52,.55)}else{
 // even, dim light from far off. Nothing here is a spot: every lit part of the wall is equally bright
 lg.setTransform(1,0,0,1,0,0);lg.globalCompositeOperation='source-over';lg.fillStyle='#3a322b';lg.fillRect(0,0,lm.width,lm.height);xf(lg,LK);lg.globalCompositeOperation='lighter';
 const fill=(x,y)=>{lg.beginPath();if(y<-900)lg.moveTo(x,y);for(const q of vis(x,y,W))lg.lineTo(q[0],q[1]);lg.fill()};
 lg.fillStyle='#1d1813';{const lit={rects:W.rects.filter(q=>q.y>0)};const key=W.rects.some(q=>q.t==='move')?null:(W.mi??-1)+':'+W.rects.length+':'+W.rects.reduce((n,q)=>n+(q.dead?1:0),0);if(!key||key!==shKey){shKey=key;sh=[-120,0,120].map(k=>vis(-900+k,-2400,lit))}sh.forEach((l,i)=>{lg.beginPath();lg.moveTo(-900+[-120,0,120][i],-2400);for(const q of l)lg.lineTo(q[0],q[1]);lg.fill()})}
 for(const p of up){const v=p.v,c=col(p.i),R=230*Math.min(1.3,p.sc/1.4);lg.fillStyle=rad(lg,v.cx,v.cy,R,[[0,hex(c,.26)],[.45,hex(c,.08)],[1,hex(c,0)]]);fill(v.cx,v.cy)}
 for(const b of W.bullets){const c=col(b.o);lg.fillStyle=rad(lg,b.x,b.y,75,[[0,hex(c,.3)],[1,hex(c,0)]]);lg.fillRect(b.x-75,b.y-75,150,150)}
 g.save();g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='multiply';g.drawImage(lm,0,0,cv.width,cv.height);g.restore();
 }
 for(const z of W.zones){if(z.k>1){left(z);continue}const c=z.k?'#6fe0a0':'#ff8a3a',a=clamp(z.l,0,1);g.save();g.translate(z.x,z.y);g.scale(1,.2);g.fillStyle=rad(g,0,0,z.r,[[0,hex(c,.6*a)],[.8,hex(c,.35*a)],[1,hex(c,0)]]);g.beginPath();g.arc(0,0,z.r,0,T);g.fill();g.restore()}
 for(const r of W.rects.concat(o.noEdge?[]:[{x:-1500,y:-1200,w:1518,h:3400,e:1},{x:VW-18,y:-1200,w:1518,h:3400,e:1}])){if(!live(r))continue;if(r.t==='hot'){const k=.7+.3*Math.sin(t*4);g.fillStyle=hex('#ff6a35',k);g.beginPath();g.roundRect(r.x,r.y,r.w,r.h,5);g.fill();continue}
  if(r.t==='crate'){g.fillStyle='#2b2219';g.fillRect(r.x+1,r.y+1,r.w-2,r.h-1);g.fillStyle='#1a140f';g.fillRect(r.x+12,r.y+12,r.w-24,r.h-24);g.fillStyle='#6b5c4a';g.fillRect(r.x+1,r.y,r.w-2,2);continue}
  if(r.t==='move'){g.fillStyle='#1c1611';for(const x of[r.x+24,r.x+r.w-26])g.fillRect(x,r.y-2200,2,2200)}
  g.fillStyle=INK;g.fillRect(r.x,r.y,r.w,r.h);if(r.e)continue;const tops=(r.t==='solid'||r.t==='pad')&&r.tops||[[r.x,r.x+r.w]];g.fillStyle='#a08a6a';for(const[l,q]of tops)g.fillRect(l,r.y,q-l,3);g.fillStyle='#2a2119';for(const[l,q]of tops)if(q-l>60&&r.h>40)g.fillRect(l+14,r.y+16,q-l-28,2);
  if(!LITE){g.globalCompositeOperation='lighter';for(const p of up){const v=p.v,c=col(p.i);if(p.y<r.y+4&&r.y-p.y<260)for(const[l,q]of tops){g.fillStyle=rad(g,v.cx,r.y-(r.y-v.cy)*.5,190,[[0,hex(c,.45)],[1,hex(c,0)]]);g.fillRect(l,r.y,q-l,6)}}g.globalCompositeOperation='source-over'}}
 if(!o.noEdge&&W.t!==undefined&&roomKey===W.mi){faces(W,cv.width/Z,cv.height/Z);ROOMS[W.mi].live(t);edgeTops(W);motes();pour(W)}
 for(const p of W.players)if(show(p))drawBody(W,p);
 if(W.ghost)for(const b of W.ghost)slug(b);
 for(const b of W.bullets)slug(b);drawFlares();
 for(const r of rings){const k=1-r.l/r.m,e=r.inw?1-k:1-(1-k)**3;g.strokeStyle=hex(r.c,.8*(1-k));g.lineWidth=1+9*(1-k);g.beginPath();g.arc(r.x,r.y,Math.max(1,r.R*e),0,T);g.stroke()}
 g.lineJoin='round';for(const b of bolts){g.strokeStyle='#e8eaff';g.lineWidth=3;g.beginPath();g.moveTo(...b.a);for(let i=1;i<7;i++)g.lineTo(b.a[0]+(b.b[0]-b.a[0])*i/7+rand(-13,13),b.a[1]+(b.b[1]-b.a[1])*i/7+rand(-13,13));g.lineTo(...b.b);g.stroke()}
 dots();if(!o.noEdge){g.fillStyle='#1c140d';g.beginPath();g.moveTo(-1500,2200);for(let x=-1500;x<=VW+1500;x+=30)g.lineTo(x,W.water+Math.sin(x*.014+t*.7)*4+Math.sin(x*.05)*1.5);g.lineTo(VW+1500,2200);g.fill();g.strokeStyle='#8f7148';g.lineWidth=2.5;g.beginPath();for(let x=-1500;x<=VW+1500;x+=30)g.lineTo(x,W.water+Math.sin(x*.014+t*.7)*4+Math.sin(x*.05)*1.5);g.stroke()}}
// the bright line on every edge you can stand on goes over the room art, so it always shows
function edgeTops(W){g.fillStyle='#b39a74';for(const r of W.rects)if((r.t==='solid'||r.t==='pad')&&live(r)&&r.y>0)for(const[l,q]of r.tops)g.fillRect(l,r.y,q-l,3)}
// slime, mines and helpers, in the colour of whoever left them
function left(z){const c=col(z.o||0);if(z.k===2){g.globalAlpha=clamp(z.l*1.2,0,1)*.5;g.fillStyle=c;g.beginPath();g.ellipse(z.x,z.y+1,z.r,6,0,Math.PI,0);g.fill();g.globalAlpha=1;return}
 if(z.k===3){g.fillStyle=INK;g.beginPath();g.arc(z.x,z.y,13,Math.PI,0);g.fill();g.strokeStyle=hex(c,.8);g.lineWidth=2;g.stroke();g.fillStyle=hex(c,Math.sin(t*7)>.2?1:.25);g.beginPath();g.arc(z.x,z.y-8,3,0,T);g.fill();return}
 const s=.62*clamp(z.l*3,0,1)*(1+Math.sin(t*5)*.03);g.fillStyle=c;g.beginPath();g.moveTo(z.x-26*s,z.y);g.bezierCurveTo(z.x-34*s,z.y-36*s,z.x-18*s,z.y-56*s,z.x,z.y-56*s);g.bezierCurveTo(z.x+18*s,z.y-56*s,z.x+34*s,z.y-36*s,z.x+26*s,z.y);g.fill();g.fillStyle='#f7ead6';for(const k of[-1,1]){g.beginPath();g.ellipse(z.x+k*7*s,z.y-32*s,3*s,5*s,0,0,T);g.fill()}}
function fxStep(W,dt){for(const m of parts){m.l-=dt;m.vy+=m.g*dt;m.x+=m.vx*dt;m.y+=m.vy*dt;if(m.st&&rand()<.03&&marks.length<24){marks.push({x:m.x,y:m.y,r:m.r,c:m.c});m.l=0}else if(m.g>0)for(const r of W.rects)if(m.x>r.x&&m.x<r.x+r.w&&m.y>r.y&&m.y<r.y+r.h){m.vx=m.vy=0;m.g=0;if(m.y<r.y+14)m.y=r.y}}parts=parts.filter(m=>m.l>0);for(const a of[rings,bolts])for(const r of a)r.l-=dt;rings=rings.filter(r=>r.l>0);bolts=bolts.filter(r=>r.l>0);tr=Math.max(0,tr-dt*2.4);kx*=Math.exp(-15*dt);ky*=Math.exp(-15*dt);for(const f of flares)f.l-=dt;flares=flares.filter(f=>f.l>0)}
function clearFx(){parts=[];marks=[];rings=[];bolts=[];flares=[];kx=ky=0}
{const sv=document.createElementNS('http://www.w3.org/2000/svg','svg');sv.style.cssText='position:absolute;width:0;height:0;overflow:hidden';document.body.append(sv);for(const p of POWERS){const e=document.createElementNS('http://www.w3.org/2000/svg','path');e.setAttribute('d',p.ic);sv.append(e);const b=e.getBBox();p.box=[b.x+b.width/2,b.y+b.height/2,34/Math.max(b.width,b.height)]}sv.remove()}
const glyph=(p,x,y,s,c,w=1.5)=>{const k=s*p.box[2];g.save();g.translate(x,y);g.scale(k,k);g.translate(-p.box[0],-p.box[1]);g.strokeStyle=c;g.lineWidth=w/p.box[2];g.lineCap='round';g.lineJoin='miter';g.stroke(p.path);g.restore()};
