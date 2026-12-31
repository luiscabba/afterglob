'use strict';
// How it looks: flat, minimal shapes where the only depth comes from light, and bodies of soft, heavy gel.
let g=null;const cv=document.getElementById('c'),N=20,T=Math.PI*2,INK='#0c0908',calm=matchMedia('(prefers-reduced-motion:reduce)').matches,TOUCH=matchMedia('(pointer:coarse)').matches;
g=cv.getContext('2d',{alpha:false});
const CF=['#ff5746','#4fc98a','#4a8dff','#b07aff'],CT=['#ff5746','#4a8dff','#ffa054','#4fcbd6'];
let lean=false,W=null,teams=false,t=0,cam={x:800,y:450,z:1},Z=1,tr=0,kx=0,ky=0,meI=0,lastConf=0;
const col=i=>(teams?CT:CF)[i]||'#d8c8ac';
let cap=TOUCH?3:2;const size=()=>{const w=cv.clientWidth||innerWidth,q=cv.clientHeight||innerHeight,d=Math.min(devicePixelRatio||1,cap);const a=Math.round(w*d),b=Math.round(q*d);if(cv.width===a&&cv.height===b)return;cv.width=a;cv.height=b;g.imageSmoothingQuality='low'};addEventListener('resize',size);new ResizeObserver(size).observe(cv);size();
const hex0=(h,a)=>h+Math.round(clamp(a,0,1)*255).toString(16).padStart(2,'0');
const mix0=(a,b,k)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.substr(i,2),16)*(1-k)+parseInt(b.substr(i,2),16)*k).toString(16).padStart(2,'0')).join('');
// colour strings are remembered, so phones are not building the same text thousands of times a second
const memo=new Map(),keep=(k,f)=>{let v=memo.get(k);if(v===undefined){if(memo.size>6000)memo.clear();memo.set(k,v=f())}return v};
const hex=(h,a)=>{a=Math.round(clamp(a,0,1)*60);return keep(h+a,()=>hex0(h,a/60))},mix=(a,b,k)=>{k=Math.round(clamp(k,0,1)*40);return keep(a+b+k,()=>mix0(a,b,k/40))};
const lerp=(a,b,k)=>a+(b-a)*k,ease=k=>{k=clamp(k,0,1);return k*k*(3-2*k)},seg_=(x,a,b)=>clamp((x-a)/(b-a),0,1);
const rad=(x,y,r,st)=>{const k=g.createRadialGradient(x,y,0,x,y,r);st.forEach(([o,s])=>k.addColorStop(o,s));return k};
const disc=(x,y,r,c)=>{if(r<=0)return;g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,T);g.fill()};
// round lights kept as pictures: halo falls off fast, lamp slowly
const pic=(st)=>{let m={},n=0;return c=>m[c]||(n++>240&&(m={},n=0),m[c]=(()=>{const s=document.createElement('canvas');s.width=s.height=128;const q=s.getContext('2d'),k=q.createRadialGradient(64,64,0,64,64,64);for(const[o,a]of st)k.addColorStop(o,hex0(c,a));q.fillStyle=k;q.fillRect(0,0,128,128);return s})())};
const HALO=pic([[0,.55],[.3,.31],[.6,.11],[1,0]]),LAMP=pic([[0,1],[.45,.5],[1,0]]);
// what the camera can see, so nothing outside it is drawn
let vx0=-1e9,vx1=1e9,vy0=-1e9,vy1=1e9;const seen=(x,y,r)=>x+r>vx0&&x-r<vx1&&y+r>vy0&&y-r<vy1;
function halo(c,x,y,R,a){if(a<=.01||!seen(x,y,R))return;g.globalCompositeOperation='lighter';g.globalAlpha=Math.min(1,a);g.drawImage(HALO(c),x-R,y-R,R*2,R*2);g.globalAlpha=1;g.globalCompositeOperation='source-over'}

// ---- arms are ropes
class Rope{constructor(x1,y1,x2,y2,n,len){this.n=n;this.l=len/(n-1);this.p=Array.from({length:n},(_,i)=>{const k=i/(n-1),x=lerp(x1,x2,k),y=lerp(y1,y2,k);return{x,y,ox:x,oy:y}})}
 step(dt,a,b,gv=1700,dm=.974){for(const q of this.p){const vx=(q.x-q.ox)*dm,vy=(q.y-q.oy)*dm;q.ox=q.x;q.oy=q.y;q.x+=vx;q.y+=vy+gv*dt*dt}
  for(let k=0;k<8;k++){if(a){this.p[0].x=a.x;this.p[0].y=a.y}if(b){const e=this.p[this.n-1];e.x=b.x;e.y=b.y}
   for(let i=1;i<this.n;i++){const u=this.p[i-1],v=this.p[i],dx=v.x-u.x,dy=v.y-u.y,d=Math.hypot(dx,dy)||1,f=(d-this.l)/d*.5;if(d<this.l&&!b)continue;u.x+=dx*f;u.y+=dy*f;v.x-=dx*f;v.y-=dy*f}}
  if(a){this.p[0].x=a.x;this.p[0].y=a.y}if(b){const e=this.p[this.n-1];e.x=b.x;e.y=b.y}}
 trace(){const p=this.p;g.beginPath();g.moveTo(p[0].x,p[0].y);for(let i=1;i<this.n-1;i++)g.quadraticCurveTo(p[i].x,p[i].y,(p[i].x+p[i+1].x)/2,(p[i].y+p[i+1].y)/2);g.lineTo(p[this.n-1].x,p[this.n-1].y)}
 get end(){return this.p[this.n-1]}}
// ---- bodies: a ring of points on springs, tipped and squashed by its own weight, holding a loose gun
function restOf(p){const sc=p.sc,r=[],w=25*sc,h=27*sc,n=2.5;for(let i=0;i<N;i++){const a=-Math.PI/2+i/N*T,c=Math.cos(a),s=Math.sin(a),q=(Math.abs(c)**n+Math.abs(s)**n)**(-1/n);let x=c*q*w,y=s*q*h;if(s<0)x*=1+s*.12;r.push({x,y})}return r}
function soft(p){const s=p.sc,v={cx:p.x,cy:p.y,key:s,rest:restOf(p),eye:0,bl:rand(2,5),hit:0,sh:0,lv:p.hp,lt:0,lv2:0,pvx:p.vx,pvy:p.vy,le:0,le2:0,q:0,q2:0,th:0,om:0,limp:0,an:0,t:rand(9),gvx:0,gvy:0,gva:0,ga:p.aim,look:null,reach:null,rk:0,lq:null,mouth:0};
 v.pt=v.rest.map(r=>({x:p.x+r.x,y:p.y+r.y,vx:0,vy:0}));v.gx=p.x+Math.cos(p.aim)*40*s;v.gy=p.y+Math.sin(p.aim)*36*s;v.ar=[62,80].map(l=>new Rope(p.x,p.y,v.gx,v.gy,7,l*s));return v}
function push(q,W,f,thr){for(const r of solids(W)){if(r===thr||thr&&same(r,thr)||thr&&thr.par===r||q.x<=r.x||q.x>=r.x+r.w||q.y<=r.y||q.y>=r.y+r.h)continue;const a=q.x-r.x,b=r.x+r.w-q.x,c=q.y-r.y,d=r.y+r.h-q.y,m=Math.min(a,b,c,d);if(m===c){q.y=r.y;if(q.vy>0)q.vy*=-.15;q.vx*=f}else if(m===d){q.y=r.y+r.h;q.vy=Math.max(0,q.vy)}else if(m===a){q.x=r.x;q.vx=Math.min(0,q.vx)}else{q.x=r.x+r.w;q.vx=Math.max(0,q.vx)}return true}return false}
const RR=Array.from({length:N},()=>({x:0,y:0}));
function softStep(W,p,dt){const v=p.v;if(v.hold>0){v.hold-=dt;return}v.t+=dt;let thr=p.thru;if(!thr)for(const r of solids(W))if(r.h<=60&&!r.fat&&p.x>r.x&&p.x<r.x+r.w&&p.y>r.y-8&&p.y<r.y+r.h+8)thr=r;
 if(v.key!==p.sc){v.key=p.sc;v.rest=restOf(p);for(let i=0;i<2;i++)v.ar[i].l=[62,80][i]*p.sc/6}const q=v.pt,sc=p.sc,rest=v.rest;let cx=0,cy=0;for(const a of q){cx+=a.x/N;cy+=a.y/N}if(p.alive&&Math.hypot(p.x-cx,p.y-cy)>170){const X=p.x-cx,Y=p.y-cy;for(const a of q){a.x+=X;a.y+=Y}v.gx+=X;v.gy+=Y;for(const r of v.ar)for(const o of r.p){o.x+=X;o.y+=Y;o.ox+=X;o.oy+=Y}cx=p.x;cy=p.y}v.cx=cx;v.cy=cy;
 if(p.alive){const gr=p.gr?1:0,on=gr&&p.gr.x!==undefined?p.gr.par?p.gr.par.whole?p.gr.par:null:p.gr:null,z=1.3/sc,dx=clamp(p.vx-v.pvx,-420,420),dy=clamp(p.vy-v.pvy,-1100,1100),H=p.h;v.pvx=p.vx;v.pvy=p.vy;
  v.limp=Math.max(0,v.limp-dt*2.1);v.om+=-dx*.0052*z*(gr?1:.45)+(-v.th*(gr?95:13)-v.om*(gr?6.4:1.8)+(gr?0:p.vx*.0045))*dt;v.th=clamp(v.th+v.om*dt,-.95,.95);if(Math.abs(v.th)>=.95)v.om*=-.2;
  v.le2+=-dx*.0092*z+(-v.le*78-p.vx*.016*z-v.le2*6.2)*dt;v.le=clamp(v.le+v.le2*dt,-.42,.42);v.q2+=dy*(dy<0&&gr?.0074:.0013)*z+(-v.q*150-v.q2*10.5)*dt;v.q=clamp(v.q+v.q2*dt,-.42,.5);
  if(!gr)for(let i=0;i<N;i++){const u=.5-rest[i].y/H;q[i].vy+=dy*(Math.abs(dy)<60?.82:.6+.3*u);q[i].vx+=dx*.55}
  const cT=Math.cos(v.th),sT=Math.sin(v.th),pv=gr?H*.3:0,Q=v.q+(gr?Math.sin(v.t*1.9)*.022:0),sy=1+Q,sx=1-Q*.6,sm=.17*gr,K=(gr?165:250)*(p.slow>0?1.8:1),C=gr?6.6:9,LP=gr?270:430,sway=Math.sin(v.t*1.5+sc*9)*.028*gr;
  for(let i=0;i<N;i++){const r=rest[i],u=clamp((H/2-r.y)/H,0,1),X=r.x*sx*(1+sm*(1.25-2*u))+(v.le+sway)*H*u**1.5;let y=H/2-(H/2-r.y)*sy*(1-sm*.55);if(on&&u<.6){const e=Math.max(p.x+X-(on.x+on.w),on.x-p.x-X);if(e>0)y+=Math.min(e*1.1,H*.34)*(1-u)}const ry=y-pv;RR[i].x=X*cT-ry*sT;RR[i].y=X*sT+ry*cT+pv}
  for(let i=0;i<N;i++){const a=q[i],r=RR[i],A=(i+N-1)%N,B_=(i+1)%N,l=q[A],n=q[B_],k=K*(1.2-.55*(.5-rest[i].y/H));a.vx+=((p.x+r.x-a.x)*k-(a.vx-p.vx*.95)*C+((l.x+n.x)/2-a.x-(RR[A].x+RR[B_].x)/2+r.x)*LP)*dt;a.vy+=((p.y+r.y-a.y)*k-(a.vy-p.vy*.95)*C+((l.y+n.y)/2-a.y-(RR[A].y+RR[B_].y)/2+r.y)*LP)*dt;const ex=a.x-p.x,ey=a.y-p.y,e=Math.hypot(ex,ey),lim=(gr?52:44)*sc;if(e>lim){a.x=p.x+ex/e*lim;a.y=p.y+ey/e*lim}}
  const fy=on?on.y:p.y+H/2;for(let i=0;i<N;i++){const a=q[i];a.x+=a.vx*dt;a.y+=a.vy*dt;const ly=fy-.52*(H/2-rest[i].y);if(gr&&a.y>ly&&(!on||a.x>on.x&&a.x<on.x+on.w)){a.vx+=(a.x-p.x)*Math.max(0,a.vy)*.0011;a.y=ly;if(a.vy>0)a.vy=0}push(a,W,.9,thr);if(!W.open){if(a.x<18)a.x=18;if(a.x>VW-18)a.x=VW-18}}}
 else{let s=0,c=0;for(let i=0;i<N;i++){const a=q[i],r=rest[i];s+=r.x*(a.y-cy)-r.y*(a.x-cx);c+=r.x*(a.x-cx)+r.y*(a.y-cy)}const an=Math.atan2(s,c),C=Math.cos(an),S_=Math.sin(an);v.an=an;for(let i=0;i<N;i++){const a=q[i],r=rest[i];a.vx+=((cx+r.x*C-r.y*S_-a.x)*210-a.vx*1.8)*dt;a.vy+=((cy+r.x*S_+r.y*C-a.y)*210-a.vy*1.8+1900)*dt;a.x+=a.vx*dt;a.y+=a.vy*dt;push(a,W,.86);if(a.x<18){a.x=18;a.vx*=-.4}if(a.x>VW-18){a.x=VW-18;a.vx*=-.4}}}
 hold(W,p,dt);
 v.lv+=(p.hp-v.lv)*Math.min(1,dt*7);v.lv2+=((clamp(p.vx/900,-.5,.5)-v.lt)*160-v.lv2*5)*dt;v.lt+=v.lv2*dt;v.hit-=dt;v.sh-=dt;v.bl-=dt;if(v.bl<-.12)v.bl=rand(2,5)}
// the gun is its own loose object on springs. It stays on this side of a wall
const gunAt=(p,x,y)=>{const v=p.v,f=Math.cos(v.ga)<0?-1:1,s=p.sc*.7,c=Math.cos(v.ga),n=Math.sin(v.ga);return{x:v.gx+(x*c-y*f*n)*s,y:v.gy+(x*n+y*f*c)*s}};
function hold(W,p,dt){const v=p.v,s=p.sc,rest=p.calm&&v.look!=null,aim=rest?(p.i<2?.12:Math.PI-.12):p.aim,ca=Math.cos(aim),sa=Math.sin(aim),lag=1-.78*v.limp;
 if(p.alive){let R=46*s;if(!p.calm)for(let k=1;k<5;k++){const x=p.x+ca*k*23*s,y=p.y+sa*k*22*s;if(W.rects.some(r=>live(r)&&r.t!=='hot'&&x>r.x&&x<r.x+r.w&&y>r.y&&y<r.y+r.h)){R=Math.max(10,(k-2)*20)*s;break}}
  const tx=p.x+ca*R,ty=p.y+5*s+sa*R*.92;v.gvx+=((tx-v.gx)*420*lag-(v.gvx-p.vx*.8)*20*lag)*dt;v.gvy+=((ty-v.gy)*420*lag-(v.gvy-p.vy*.8)*20*lag+520+900*v.limp)*dt;const d=Math.atan2(Math.sin(aim-v.ga),Math.cos(aim-v.ga));v.gva+=(d*620*lag-v.gva*24*lag)*dt}
 else v.gvy+=1700*dt;
 v.gx+=v.gvx*dt;v.gy+=v.gvy*dt;v.ga+=v.gva*dt;if(!p.alive){const o={x:v.gx,y:v.gy+8*s,vx:v.gvx,vy:v.gvy};if(push(o,W,.8)){if(Math.abs(v.gvy)>90)v.gva*=.5;v.gx=o.x;v.gy=o.y-8*s;v.gvx=o.vx;v.gvy=o.vy*2;v.gva*=.8}}
 const L_=gunAt(p,-3,9),F_=gunAt(p,17,4),fl=ca<0?-1:1,tc=p.alive?Math.cos(v.th):1,ts=p.alive?Math.sin(v.th):0,sh=(x,y)=>({x:v.cx+(x*tc-y*ts)*s,y:v.cy+(x*ts+y*tc)*s}),A=sh(fl*14,6),B_=sh(-fl*15,4);
 v.ar[0].step(dt,A,p.alive?L_:null);if(v.pun>0){v.pun-=dt;const q=W.players.find(z=>z.i===v.pq);v.reach=v.pun>0&&q?[lerp(p.x,q.x,.8),lerp(p.y,q.y,.8)]:null}const Q=v.reach;v.rk=clamp(v.rk+(Q?dt*7:-dt*5),0,1);const e=Q||v.lq;if(Q)v.lq=[Q[0],Q[1]];const h=e&&v.rk>0?{x:lerp(F_.x,e[0],ease(v.rk)),y:lerp(F_.y,e[1],ease(v.rk))}:F_;v.ar[1].l=Math.max(80*s,Math.hypot(h.x-B_.x,h.y-B_.y)*1.05)/6;v.ar[1].step(dt,B_,p.alive?h:null);
 if(!p.alive)for(const r of v.ar)for(const o of r.p){o.vx=o.vy=0;push(o,W,1)}}
const path=q=>{g.beginPath();for(let i=0;i<=N;i++){const a=q[i%N],b=q[(i+1)%N],x=(a.x+b.x)/2,y=(a.y+b.y)/2;i?g.quadraticCurveTo(a.x,a.y,x,y):g.moveTo(x,y)}};

// ---- what someone's powers look like on their gun, shots and blasts. Worked out once per round
const NOL={el:[],kd:null,heat:null};
const lookOf=p=>{if(!p||!p.s)return NOL;const s=p.s,c=p.cnt||{};if(s.lk)return s.lk;const el=[];if(s.chill)el.push('cold');if(s.burn||s.pud)el.push('ember');if(s.tox)el.push('tox');
 const kd=s.boom||s.stick?'burst':s.homing||s.well?'seek':s.bounce?'bounce':s.dmg>66||c.heavy?'heavy':null;return s.lk={el,kd,boom:s.boom||s.stick,sk:s.homing,bn:s.bounce,sn:s.snake,zip:s.bspd>1150,long:s.pierce||s.thru,th:clamp(6.5*Math.sqrt(s.dmg/46),5,15),L:clamp(24*Math.sqrt(s.bspd/850),17,42),n:Math.min(3,s.pel),back:s.behind,main:el[0]||kd}};
const shotCol=(b,p)=>{const k=lookOf(p).main;return k?HEAT[k][1]:mix('#efe3cd',col(b.o),.4)};
const HEAT={burst:['#fff8e0','#ffd447','#ff8f1f','#d9371a','#ff7d26'],ember:['#fff3c8','#ffc93d','#ff7a1c','#d63a14','#ff7324'],cold:['#f4feff','#a5f2ff','#43b6ff','#2c50dc','#46b4ff'],tox:['#fdffe0','#e8ff5e','#b4dc2c','#6c8f12','#c4ec3a'],heavy:['#fff6ff','#eab4ff','#a45cf0','#5a28b8','#b06cff'],bounce:['#fff3ec','#ffb99a','#ff5d86','#c21f5c','#ff6f92'],seek:['#f2fff4','#aef58c','#22b892','#0b6e66','#35d0a0']};
// one look for every blast: flat round blobs. What tells them apart is colour, size, count and one way of moving
// n blobs, z size, sp how long, v how fast, dr drag, g weight, then the light: R reach, t time, a strength, dim
const KD={burst:{n:15,z:42,sp:1,v:9,dr:9,g:0,sk:1.5,R:430,t:.62,a:1,dim:.55,sh:8},
 ember:{n:7,z:21,sp:1.3,v:7,dr:6,g:-520,sk:1,R:240,t:.6,a:.65,dim:.22,sh:2},   // rises
 cold:{n:9,z:31,sp:1.7,v:20,dr:20,g:0,sk:.8,R:300,t:.8,a:.75,dim:.32,sh:3},     // stops dead, hangs there
 tox:{n:12,z:25,sp:2.4,v:11,dr:1.6,g:1250,sk:0,stick:1,R:220,t:.8,a:.55,dim:.2,sh:2}, // falls and sticks
 heavy:{n:6,z:36,sp:.62,v:15,dr:11,g:0,sk:0,flat:1,R:190,t:.2,a:.7,dim:.2,sh:15},  // hugs the ground, gone at once
 bounce:{n:7,z:20,sp:2.2,v:19,dr:.5,g:1150,sk:0,bn:.84,R:200,t:.4,a:.55,dim:.14,sh:2}, // keeps going
 seek:{n:11,z:25,sp:.95,v:9,dr:7,g:0,sk:0,pull:1,R:270,t:.6,a:.65,dim:.26,sh:2}};     // comes in, not out
const KINDS=Object.keys(KD),NRM=[[0,0],[0,-1],[0,1],[-1,0],[1,0]],LIFE={burst:1.8,ember:2.6,cold:4,tox:4,heavy:4,bounce:1.4,seek:1.4};
const SR=s=>{let a=(s*48271)%2147483647||7;return()=>(a=a*16807%2147483647)/2147483647};
const ownHeat={};const heatOf=c=>ownHeat[c]||(ownHeat[c]=[mix(c,'#ffffff',.85),mix(c,'#ffffff',.35),c,mix(c,INK,.45),c]);
let fr_=[],li=[],mk_=[],rings=[],bolts=[],flares=[],falls=[],XW=null;
const out=(p,m=0)=>{for(const r of solids(XW)){if(r.t==='hot'||p.x<=r.x-m||p.x>=r.x+r.w+m||p.y<=r.y-m||p.y>=r.y+r.h+m)continue;const a=p.x-r.x+m,b=r.x+r.w+m-p.x,c=p.y-r.y+m,d=r.y+r.h+m-p.y,q=Math.min(a,b,c,d);p.rc=r;if(q===c){p.y=r.y-m;return 1}if(q===d){p.y=r.y+r.h+m;return 2}if(q===a){p.x=r.x-m;return 3}p.x=r.x+r.w+m;return 4}return 0};
let tired=0;const kick=v=>{if(calm)return;tr=Math.max(tr,v/(1+tired*1.3));tired=Math.min(2,tired+v*.3)},ringFx=(x,y,R,c,l=.35,inw)=>rings.push({x,y,R,c,l,m:l,inw});
const lamp=(x,y,R,c,l,a=1,dim=0)=>{if(li.length>7)li.shift();li.push({x,y,R,c,l,m:l,a,dim,k:1})};
const flare=(x,y,a,s,c,n)=>{if(flares.length<60)flares.push({x,y,a,s,c,n,l:.09,m:.09,q:Array.from({length:n},()=>rand(.6,1.15))})};
// loose round bits in one colour
const spit=(x,y,n,c,s,o={})=>{const H=heatOf(c);for(let i=0;i<(calm?n/3:n);i++){const a=o.a===undefined?rand(T):o.a+rand(-.5,.5),v=rand(.3,1)*s,l=(o.l||.6)*rand(.6,1.1);fr_.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:rand(.5,1)*(o.r||6),l,m:l,H,dr:.8,g:o.g??1100,sk:1,fl:1})}trim()};
const trim=()=>{if(fr_.length>230)fr_.splice(0,fr_.length-230)};
// e: how big, 1 is a full blast. z0 overrides the size, so a blast looks as wide as it hurts
let blows=0;function blow(kind,x,y,e=1,z0=0,H=HEAT[kind]){if(++blows>5)return;const D=KD[kind],zz=1.5,q=Math.sqrt(e),z=z0||D.z*zz*q,p={x,y};let f=out(p,2),best=26*zz;if(!f)for(const r of solids(XW)){if(r.t==='hot')continue;for(const[i,X,Y]of[[1,clamp(x,r.x,r.x+r.w),r.y],[2,clamp(x,r.x,r.x+r.w),r.y+r.h],[3,r.x,clamp(y,r.y,r.y+r.h)],[4,r.x+r.w,clamp(y,r.y,r.y+r.h)]]){const d=Math.hypot(X-x,Y-y);if(d<best){best=d;f=i;p.rc=r;p.X=X;p.Y=Y}}}if(p.X!=null){p.x=p.X;p.y=p.Y}x=p.x;y=p.y;const[nx,ny]=NRM[f],s=z/(D.z*zz);
 const near_=li.filter(l=>l.l/l.m>.6&&Math.hypot(l.x-x,l.y-y)<120).length;lamp(x+nx*8,y+ny*8,D.R*zz*(.5+.5*s),H[4],D.t,D.a*Math.min(1,.4+.6*e)/(1+near_),D.dim*Math.min(1,e));kick(clamp(D.sh/15*s*s,.05,1));const X=x+nx*z*.35,Y=y+ny*z*.35,crowd=clamp(1.35-fr_.length/200,.4,1),n=Math.max(3,Math.round(D.n*Math.min(1.1,.45+.55*s)*(calm?.6:1)*crowd));
 for(let i=0;i<n;i++){const a=rand(T),d=Math.sqrt(rand())*z*.9,l=rand(.28,.6)*D.sp;let vx=Math.cos(a)*d*D.v,vy=Math.sin(a)*d*D.v;const u=vx*nx+vy*ny;if(u<0&&(D.stick||D.bn||D.flat)){vx-=2*u*nx;vy-=2*u*ny}if(D.flat&&f){if(f<3){vx*=2;vy*=.25}else{vy*=2;vx*=.25}}if(D.stick)vy-=180;const b={x:X+Math.cos(a)*d*.35,y:Y+Math.sin(a)*d*.35,vx,vy:vy-(D.g>0||D.pull?0:z*.6),r:z*rand(.2,.5)*(D.bn?.9:1),l,m:l,H,dr:D.dr,g:D.g*zz,bn:D.bn,stick:D.stick};if(D.pull){const w=rand(2.2,3.6)*z;b.x=X+Math.cos(a)*w;b.y=Y+Math.sin(a)*w;b.vx=-Math.cos(a)*w*7.2-Math.sin(a)*z*3;b.vy=-Math.sin(a)*w*7.2+Math.cos(a)*z*3;b.r*=.8;out(b,2)}fr_.push(b)}
 for(let i=0;i<n*D.sk*(calm?.4:1);i++){const a=rand(T),v=rand(.25,1)*z*13,l=rand(.35,1.1)*Math.min(1.2,D.sp);fr_.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-z*2,r:rand(1.3,3.4)*Math.sqrt(z/40),l,m:l,H,dr:kind==='cold'?5:1.6,g:kind==='ember'?-60:kind==='cold'?120:620,sk:1})}
 trim();if(f&&p.rc&&p.rc.t!=='crate'){mk_.push({kind,H,r:p.rc,f,x,y,dx:x-p.rc.x,dy:y-p.rc.y,t:0,life:LIFE[kind],z:zz*Math.min(1.1,.45+.55*s)});if(mk_.length>16)mk_.shift()}}
// blocks answer with one gesture: the lit edge takes the colour where it was hit
function drawMarks(){g.save();g.lineCap='round';for(const m of mk_){const r=m.r;if(!live(r)||r.whole===false)continue;m.x=r.x+m.dx;m.y=r.y+m.dy;if(!seen(m.x,m.y,m.kind==='bounce'?520:200))continue;const h=m.f<3,a=h?r.x:r.y,b=a+(h?r.w:r.h),c=h?m.x:m.y,H=m.H,k=m.t/m.life,fd=1-ease(seg_(k,.45,1)),z=m.z,[nx,ny]=NRM[m.f],w=(m.kind==='burst'?92:62)*z*Math.min(1,.35+m.t*6),A=Math.max(a,c-w),B_=Math.min(b,c+w),L_=(o,wd,s)=>{g.strokeStyle=s;g.lineWidth=wd;g.beginPath();if(h){g.moveTo(A,m.y+ny*o);g.lineTo(B_,m.y+ny*o)}else{g.moveTo(m.x+nx*o,A);g.lineTo(m.x+nx*o,B_)}g.stroke()},G=(s,al)=>rad(m.x,m.y,w,[[0,hex(s,al)],[.55,hex(s,al*.8)],[1,hex(s,0)]]);
  if(m.kind==='bounce'){const Q=20*z*Math.exp(-m.t*3);g.beginPath();const s0=Math.max(a,c-520),s1=Math.min(b,c+520);for(let s=s0;s<=s1;s+=8){const d=Math.abs(s-c),o=Q*Math.cos(d*.055/z-m.t*23)*Math.exp(-d/((34+m.t*300)*z))*Math.min(1,(s-a)/20,(b-s)/20);h?g.lineTo(s,m.y+ny*(o-1)):g.lineTo(m.x+nx*(o-1),s)}g.strokeStyle=G(H[1],fd);g.lineWidth=3*z;g.stroke();continue}
  if(m.kind==='heavy'){L_(-1,4.5*z,G(INK,fd));continue}
  L_(-1,(m.kind==='cold'?6:3.4)*z,G(H[m.kind==='cold'?1:2],fd));
  if(m.kind==='tox'&&m.f!==2){const R_=SR(m.dx+m.dy|0);g.lineWidth=5*z;for(let i=0;i<4;i++){const s=c+(i-1.5)*17*z+(R_()-.5)*8,L=(10+R_()*30)*z*ease(m.t*(.5+R_()*.5));if(!h||s<a+5||s>b-5||L<2)continue;g.strokeStyle=hex(H[2],fd);g.beginPath();g.moveTo(s,m.y+1);g.lineTo(s,m.y+Math.min(L,r.h-5));g.stroke()}}}g.restore()}
const FB=[];function drawFire(){const tone=p=>{const H=p.H;if(p.fl)return H[2];const L=H.tn||(H.tn=Array.from({length:41},(_,i)=>{const k=i/40;return k<.16?mix(H[0],H[1],k/.16):k<.5?mix(H[1],H[2],(k-.16)/.34):mix(H[2],H[3],(k-.5)/.5)}));return L[clamp((1-p.l/p.m)*40|0,0,40)]},rr=p=>{const k=1-p.l/p.m;return p.r*(p.sk?1-k*.6:Math.min(1,.45+k*5)*(1-k**2.2))*(p.fl?Math.min(1,p.l*6):1)};
 g.globalCompositeOperation='lighter';let sp=0,bg=0;for(let i=fr_.length;i--;){const p=fr_[i];if(p.fl||p.sk&&sp>(fr_.length>140?16:45)||!p.sk&&bg>60)continue;const R=rr(p)*(p.sk?5:2.9);if(R<5||p.l/p.m<.08||!seen(p.x,p.y,R))continue;p.sk?sp++:bg++;g.globalAlpha=(p.sk?.7:.55)*Math.min(1,p.l/p.m*1.6);g.drawImage(HALO(p.H[p.sk?2:4]),p.x-R,p.y-R,R*2,R*2)}g.globalAlpha=1;g.globalCompositeOperation='source-over';
 const s=FB;s.length=0;for(const p of fr_)if(!p.sk&&seen(p.x,p.y,p.r*1.3)){p.o_=p.l/p.m;s.push(p)}s.sort((a,b)=>a.o_-b.o_);let fc='';for(const p of s){const q=rr(p);if(p.st){if(fc){g.fill();fc=''}g.fillStyle=tone(p);g.beginPath();g.ellipse(p.x,p.y,p.st<3?q*1.25:q*.6,p.st<3?q*.6:q*1.25,0,0,T);g.fill()}else{const c=tone(p);if(c!==fc){if(fc)g.fill();g.fillStyle=fc=c;g.beginPath()}if(q>0){g.moveTo(p.x+q,p.y);g.arc(p.x,p.y,q,0,T)}}}if(fc)g.fill();
 for(const p of fr_)if(p.sk&&seen(p.x,p.y,30)){const v=Math.hypot(p.vx,p.vy),q=rr(p);if(q<.2)continue;g.fillStyle=tone(p);g.beginPath();g.ellipse(p.x,p.y,q*(1+Math.min(1.6,v/(p.fl?900:320))),q,Math.atan2(p.vy,p.vx),0,T);g.fill()}}

// flat square bits off a block
let lastBreak=0;const chips=(r,x,n)=>{for(let i=0;i<n;i++){const s=rand(9,17);falls.push({x:clamp(x,r.x+6,r.x+r.w-6)+rand(-14,14),y:r.y+rand(4,Math.min(r.h,50)),w:s,h:s,vx:rand(-260,260),vy:rand(-460,-120),a:rand(T),va:rand(-9,9),l:1.1,m:1.1})}if(falls.length>40)falls.splice(0,falls.length-40)};
// ---- hanging things. A rope frays, then snaps; the ledge swings on the other one, and drops when that goes too
let ends=[],planks=[];const sway=(r,s,v)=>{r.swv=(r.swv||0)+s*v},twang=(r,i,y,v)=>{const w=r.wb||(r.wb=[{a:0},{a:0}]);w[i]={a:v,y,t:0}};
// where the end of a ledge is, with its sway
const endY=(r,i)=>r.y+(i?1:-1)*(r.w/2-26)*Math.sin((r.sw||0)*.02);
function snap(W,r,i,y){letGo(W,r);r.rope[i]=0;const X=ropeX(r,i);let k=planks.find(q=>q.r===r);if(!k){planks.push(k={r,p:[0,1].map(j=>({x:ropeX(r,j),y:endY(r,j),ox:ropeX(r,j),oy:endY(r,j)})),top:[ropeX(r,0),ropeX(r,1)],len:[r.y+400,r.y+400],on:[r.rope[0]>0,r.rope[1]>0],w:r.w-52,t:0,l:0})}k.on[i]=false;
 // the top half whips back up, the lower half stays on the ledge
 const e=k.p[i],Y=clamp(y,-200,Math.max(-190,e.y-24)),up=new Rope(X,-400,X,Y,15,Y+400),dn=new Rope(e.x,e.y,X,Y,9,Math.max(20,e.y-Y));for(let j=1;j<15;j++){up.p[j].oy+=(j/14)**2*9;up.p[j].ox+=Math.sin(j*.9)*(j/14)*7}for(let j=1;j<9;j++)dn.p[j].ox+=rand(-3,3);ends.push({r:up,a:{x:X,y:-400},l:9},{r:dn,k,i,l:9})}
function plankStep(W,k,dt){k.t+=dt;const G=k.t<DROP?1500:2500;for(const q of k.p){const vx=(q.x-q.ox)*.991,vy=(q.y-q.oy)*.991;q.ox=q.x;q.oy=q.y;q.x+=vx;q.y+=vy+G*dt*dt}
 for(let n=0;n<6;n++){for(const i of[0,1])if(k.on[i]){const q=k.p[i],dx=q.x-k.top[i],dy=q.y+400,d=Math.hypot(dx,dy)||1;if(d>k.len[i]){q.x=k.top[i]+dx/d*k.len[i];q.y=-400+dy/d*k.len[i]}}const[a,b]=k.p,dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,f=(d-k.w)/d*.5;a.x+=dx*f;a.y+=dy*f;b.x-=dx*f;b.y-=dy*f}
 if(k.t>DROP&&!k.on[0]&&!k.on[1]){k.l+=dt;for(const q of k.p){const o={x:q.x,y:q.y+22,vx:0,vy:0};if(push(o,W,1)){const h=q.y;q.x=o.x;q.y=o.y-22;q.oy=q.y+(h-q.oy)*.25;q.ox=lerp(q.ox,q.x,.25)}}}}
const strand=(x0,y0,x1,y1,w,y)=>{g.beginPath();g.moveTo(x0,y0);if(w&&w.a>.3){const m=clamp(w.y,y0+60,y1-10),o=Math.sin(w.t*46)*w.a;g.quadraticCurveTo(x0+o*.6,(y0+m)/2,lerp(x0,x1,.5)+o,m);g.quadraticCurveTo(x1+o*.6,(m+y1)/2,x1,y1)}else g.lineTo(x1,y1);g.stroke()};
function hangs(rs){const c=mix(CP[0],INK,.6),c2=mix(edgeCol(),INK,.35);g.lineCap='round';g.lineJoin='round';
 for(const r of rs){if(r.rail){g.fillStyle=c;for(const x of[r.x+16,r.x+r.w-32])g.fillRect(x,-400,16,r.oy+r.ay+440);g.fillStyle=mix(edgeCol(),INK,.6);for(const x of[r.x+16,r.x+r.w-32])for(let y=Math.max(-20,Math.floor(vy0/60)*60);y<Math.min(vy1,r.oy+r.ay+30);y+=60)g.fillRect(x+4,y,8,3);continue}
  if(!r.rope||r.tipT!==undefined)continue;for(const i of[0,1]){if(r.rope[i]<=0)continue;const X=ropeX(r,i),Y=endY(r,i);g.strokeStyle=c;g.lineWidth=7;strand(X,-400,X,Y,r.wb&&r.wb[i],0);disc(X,Y-3,7,c);
   if(r.rope[i]<105){const y=Math.min(r.fy?.[i]??Y-90,Y-30),o=r.wb?.[i]?.a>.3?Math.sin(r.wb[i].t*46)*r.wb[i].a:0,b=1-r.rope[i]/110;g.strokeStyle=c2;g.lineWidth=2.6;for(const s of[-1,1]){g.beginPath();g.moveTo(X+o+s*3,y-15);g.quadraticCurveTo(X+o+s*(7+10*b),y-6,X+o+s*(9+12*b),y+9);g.stroke()}g.strokeStyle=CP[1];g.lineWidth=3+2*b;g.beginPath();g.moveTo(X+o+4,y-9);g.lineTo(X+o+4,y+9);g.stroke()}}}
 for(const e of ends){g.globalAlpha=Math.min(1,e.l*2);e.r.trace();g.strokeStyle=c;g.lineWidth=7;g.stroke()}g.globalAlpha=1;
 for(const k of planks){for(const i of[0,1])if(k.on[i]){g.strokeStyle=c;g.lineWidth=7;strand(k.top[i],-400,k.p[i].x,k.p[i].y,null,0)}const r=k.r,[a,b]=k.p,z=clamp((3.2-k.l)*2.5,0,1);if(z<=0)continue;g.save();g.translate((a.x+b.x)/2,(a.y+b.y)/2);g.rotate(Math.atan2(b.y-a.y,b.x-a.x));g.scale(z,z);g.translate(-r.x-r.w/2,-r.y);r.G=null;block(r);g.restore();for(const i of[0,1])if(k.on[i])disc(k.p[i].x,k.p[i].y,7,c)}}
// ---- what happens on screen when the rules say something happened
function hitLook(p,x,y,e){const k=lookOf(p),l=k.el.slice();if(k.kd&&k.kd!=='burst'&&(!l.length||k.kd!=='heavy'))l.push(k.kd);for(const q of l.slice(0,2))blow(q,x,y,e)}
const oomph=p=>{const s=p?.s;return s?clamp(s.dmg/46,.25,1.7)*(s.pel>2?.6:1)*(s.rate<.2?.6:1):1};
function fx(e){const[k,a,b,c,d,f]=e,p=typeof a==='number'&&P(W,a),v=p&&p.v;XW=W;
 switch(k){
 case'Q':QF[a]?.(b,c,d);break;
 case's':{if(!v)return;const m=clamp(Math.sqrt(f/46),.45,1.8),q=Math.sqrt(p.sc),C=Math.cos(d),S_=Math.sin(d),at=gunAt(p,12+lookOf(p).L,-2);v.ga=Math.abs(Math.atan2(Math.sin(d-v.ga),Math.cos(d-v.ga)))>.5?d:v.ga;v.gvx-=C*620*m*q;v.gvy-=S_*620*m*q+120*q;v.gva-=(C<0?-1:1)*13*m;for(const z of v.pt){z.vx-=C*150*m*q;z.vy-=S_*150*m*q}v.om-=C*1.1*m;
  const cc=shotCol({o:a},p);lamp(at.x,at.y,190*p.sc,mix(cc,'#ffd9a0',.35),.13,.5,.04);flare(at.x,at.y,d,clamp(38+f*.5,40,105),cc,3);kick(clamp(f/(a===meI?120:260),.14,.6));if(a===meI&&!calm){const m=clamp(f*.24,7,24)/(1+tired);kx+=C*m;ky+=S_*m}SFX.shot(f);break}
 case'h':{const q=P(W,c);if(q&&q.v){const u=q.v,vx=q.vx-u.pvx,vy=q.vy-u.pvy,h=rand(T);u.hit=.12;u.limp=1;u.om+=clamp(vx*.022,-9,9)+rand(-1.2,1.2);u.pt.forEach((z,i)=>{const n=i/N*T,w=Math.sin(n*2+h)*190;z.vx+=vx*.25+Math.cos(n)*w;z.vy+=vy*.25+Math.sin(n)*w});spit(a,b,8,col(c),480,{r:8,l:.8});const o=P(W,f),cc=o?shotCol({o:f},o):col(c);flare(a,b,rand(T),clamp(46+d*.5,56,130),cc,7);lamp(a,b,clamp(150+d*2,170,330),cc,.2,.5,.05);kick(clamp(d/80,.4,.85));SFX.hit(d);if(f===meI&&c!==meI&&performance.now()-lastConf>70){lastConf=performance.now();SFX.conf(d);if(!calm&&d>=18&&!(u.hT>t)){u.hT=t+.45;u.hold=clamp(.035+d*.0005,.035,.075)}}}break}
 case'b':if(v){v.sh=.32;lamp(p.x,p.y,240,col(a),.35,.5,.04);SFX.block()}break;
 case'r':spit(a,b,8,col(c),500,{g:0,l:.25});kick(.35);SFX.reflect();break;
 case'u':if(v){for(const q of v.pt)q.vy-=260;const r=W.rects.find(r=>r.t==='pad'&&Math.abs(r.x+r.w/2-b)<3);if(r){mk_.push({kind:'bounce',H:heatOf('#d8ff9a'),r,f:1,x:b,y:r.y,dx:r.w/2,dy:0,t:0,life:1.4,z:1.5})}SFX.spring()}break;
 case'l':if(v){for(const q of v.pt)q.vy*=.3;v.limp=Math.min(1,b/1000);v.om+=clamp(p.vx*.011,-4,4)+(v.th||.08)*b*.004;const r=solids(W).find(r=>r.hung&&Math.abs(p.y+p.h/2-r.y)<14&&p.x>r.x-20&&p.x<r.x+r.w+20);if(r)sway(r,clamp((p.x-r.x-r.w/2)/(r.w/2),-1,1),b/420);SFX.land(b)}break;
 case'j':if(v)for(const q of v.pt)if(q.y>p.y)q.vy+=240;SFX.jump();break;
 case'k':{const o=P(W,c),L=lookOf(o);if(d){const q=L.main;if(q)blow(L.kd==='bounce'?'bounce':q,a,b,.14);else flare(a,b,rand(T),24,shotCol({o:c},o),6)}else if(L.boom||!L.main){flare(a,b,rand(T),30,shotCol({o:c},o),6);if(!L.boom){lamp(a,b,150,shotCol({o:c},o),.12,.45);spit(a,b,3,shotCol({o:c},o),240,{r:4,l:.4})}}else hitLook(o,a,b,.3*oomph(o));SFX.tick();break}
 case'E':if(v){const X=e[2]<0?0:VW;spit(X,e[3],e[4]?8:12,e[4]?col(p.i):CP[2],560,{a:e[2]<0?0:Math.PI,r:8});ringFx(X,e[3],e[4]?170:110,e[4]?col(p.i):CP[2],.35);kick(.5);e[4]?SFX.jump&&SFX.jump(1):SFX.zap()}break;
 case'z':if(v){spit(p.x,W.water,12,mix(CP[2],CP[1],.5),600,{a:-Math.PI/2,r:9});kick(.5);SFX.zap()}break;
 case'o':if(v){for(let i=0;i<14;i++){const n=i/14*T;fr_.push({x:p.x+Math.cos(n)*42*p.sc,y:p.y+Math.sin(n)*42*p.sc,vx:Math.cos(n)*260,vy:Math.sin(n)*260,r:7,l:.4,m:.4,H:HEAT.cold,dr:6,g:200})}SFX.reflect()}break;
 case'x':{const o=P(W,d),s=o?.s,z=c/1.95;if(s&&(s.boom||s.stick||s.mine)){const L=lookOf(o);blow('burst',a,b,1,z);for(const q of L.el.slice(0,1))blow(q,a,b,.7,z*.8)}else if(s&&s.slam)blow('heavy',a,b,1,z);else blow('burst',a,b,.8,z*.8,heatOf(col(d)));kick(.55);SFX.boom();break}
 case'f':blow('cold',a,b,1,c/2.6);SFX.arc();break;
 case'p':blow('seek',a,b,1,c/7);SFX.reflect();break;
 case'a':bolts.push({a:[a,b],b:[c,d],l:.22,m:.22,n:8,c:HEAT.seek[0]});SFX.arc();break;
 case't':{const o=P(W,f);bolts.push({a:[a,b],b:[c,d],l:.3,m:.3,n:9,c:o?mix(col(f),'#ffffff',.3):'#ffffff'});if(o?.v){const lv=o.v.lv;o.v=soft({...o,x:c,y:d});o.v.lv=lv}SFX.reflect();break}
 case'e':{const r=W.rects[a];if(r){r.dm=b;chips(r,c,2)}break}
 case'y':{const r=W.rects[a];if(r&&r.rope){r.rope[b]=c;(r.fy=r.fy||[])[b]=d;sway(r,b?1:-1,2.4);twang(r,b,d,16);const X=ropeX(r,b);for(let i=0;i<4;i++)fr_.push({x:X,y:d,vx:rand(-170,170),vy:rand(-120,120),r:rand(2,4),l:.5,m:.5,H:heatOf(edgeCol()),dr:1.5,g:700,sk:1,fl:1});SFX.tick()}break}
 case'n':{const r=W.rects[a];if(r){snap(W,r,b,c);SFX.reflect();kick(.35)}break}
 case'm':{const q=P(W,b);if(v&&q){v.pun=.17;v.pq=b;v.rk=1;v.lq=[q.x,q.y];const X=lerp(p.x,q.x,.72),Y=lerp(p.y,q.y,.72);flare(X,Y,rand(T),44,DCOL.near[1],7);lamp(X,Y,230,DCOL.near[1],.16,.45);kick(.35);for(const z of v.pt)z.vx+=Math.sign(q.x-p.x)*170}break}
 case'g':{const q=P(W,b);if(p&&q)bolts.push({a:[p.x,p.y],b:[q.x,q.y],l:.26,m:.26,n:8,c:DCOL.near[1],ln:1});break}
 case'w':flare(a,b,rand(T),70,DCOL.near[1],9);ringFx(a,b,90,DCOL.near[1],.25);lamp(a,b,320,DCOL.near[1],.22,.6,.1);kick(.6);SFX.land(3000);break;
 case'c':{const r=W.rects[a];if(r){if(!r.dead)W.dv++;r.dead=true;solids(W);if(r.br){chips(r,r.x+r.w/2,3);falls.push({x:r.x+r.w/2,y:r.y+r.h/2,w:r.w*.72,h:Math.min(r.h,60)*.72,vx:b?(r.x+r.w/2-b)*7+rand(-60,60):rand(-40,40),vy:b?rand(-420,-160):0,a:0,va:rand(-5,5),l:1.8,m:1.8});if(falls.length>40)falls.shift();kick(.3)}else if(r.t==='crate')for(let i=0;i<5;i++)falls.push({x:r.x+20+i%3*25,y:r.y+22+(i/3|0)*40,w:rand(24,36),h:rand(24,36),vx:rand(-330,330),vy:rand(-520,-120),a:rand(T),va:rand(-7,7),l:1.5,m:1.5});if(!r.br)kick(.4);if(t-lastBreak>.05){lastBreak=t;SFX.land(3000)}}break}
 case'v':if(p){p.v=soft(p);ringFx(p.x,p.y,130,col(a));SFX.pick()}break;
 case'q':if(a===meI)SFX.load();break;
 case'd':if(v){const c0=col(a);for(const q of v.pt){q.vx=p.vx*1.1+rand(-160,160);q.vy=p.vy*.6-520+rand(-160,160)}v.gvx=p.vx*.6-140;v.gvy=-760;v.gva=rand(9,15)*(rand()<.5?-1:1);spit(b,c,13,c0,620,{r:12,l:1.1});lamp(b,c,520,c0,.6,.9,.42);ringFx(b,c,170,c0);kick(1);SFX.die();if(d===meI&&a!==meI)SFX.down()}}}
// ---- drawing a gel
// a power leaves a mark on the body, and more copies make it stronger
function marksOf(p,ink,c){const v=p.v,q=v.pt,sc=p.sc,m={};for(const k in p.cnt){const w=PW[k];if(w&&w.mark)m[w.mark]=(m[w.mark]||0)+p.cnt[k]}g.lineCap='round';
 const o_=(i,h)=>{const a=q[(i+N)%N],dx=a.x-v.cx,dy=a.y-v.cy,l=Math.hypot(dx,dy)||1;return[a.x+dx/l*h,a.y+dy/l*h]};
 if(m.belt){g.strokeStyle=ink;g.lineWidth=Math.min(7,3+m.belt)*sc;const a=q[14],b=q[6];g.beginPath();g.moveTo(a.x+2,a.y);g.quadraticCurveTo(v.cx,(a.y+b.y)/2+5*sc,b.x-2,b.y);g.stroke()}
 if(m.core){const u=Math.sin(v.t*5)*.8,n=Math.min(3,m.core)-1;disc(v.cx,v.cy+6*sc,(6.5+n+u)*sc,HEAT.ember[2]);disc(v.cx,v.cy+6.6*sc,(3.6+n*.6+u*.6)*sc,HEAT.ember[1])}
 for(let k=0;k<Math.min(8,2+2*(m.stud||0))&&m.stud;k++){const a=q[[3,17,6,14,1,19,8,12][k]];disc(a.x,a.y,3.6*sc,ink)}
 if(m.ice)for(let k=0;k<Math.min(7,3+m.ice);k++){const o=o_([2,18,3,17,1,19,4][k],(k%2?3:5)*sc);disc(o[0],o[1],[5,5,3.6,3.6,4,4,3][k]*sc,mix(c,'#d6f4ff',.75))}
 if(m.thorn)for(let i=-5;i<6;i+=m.thorn>1?1:2){const o=o_(i,4*sc);disc(o[0],o[1],3*sc,ink)}
 if(m.feel)for(let k=0;k<Math.min(4,m.feel+1);k++){const a=q[[19,1,18,2][k]],s=k%2?1:-1,x=a.x+s*(5+k*2)*sc-p.vx*.012,y=a.y-(14-k*1.5)*sc;g.strokeStyle=mix(c,INK,.16);g.lineWidth=2.6*sc;g.beginPath();g.moveTo(a.x,a.y+3);g.quadraticCurveTo(a.x,y+4*sc,x,y);g.stroke();disc(x,y,3.4*sc,mix(c,INK,.16))}
 if(m.spring)for(const s of[-1,1])for(let j=0;j<Math.min(3,1+m.spring);j++)disc(v.cx+s*21*sc,q[10].y-(4+j*6.4)*sc,(3.6-j*.7)*sc,ink);
 for(let k=0;k<Math.min(6,1+(m.spot||0));k++){const o=o_([1,18,3,16,0,19][k],-6*sc);disc(o[0],o[1],[4,3,3,3.6,2.4,2.4][k]*sc,mix(c,INK,.3))}
 if(m.crack){g.strokeStyle=ink;g.lineWidth=2*sc;for(let k=0;k<Math.min(3,m.crack);k++){const a=q[[16,4,9][k]];g.beginPath();g.moveTo(a.x,a.y);const dx=(v.cx-a.x)*.17,dy=(v.cy-a.y)*.17;g.lineTo(a.x+dx+dy,a.y+dy-dx);g.lineTo(a.x+dx*2-dy*.6,a.y+dy*2+dx*.6);g.lineTo(a.x+dx*3.2,a.y+dy*3.2);g.stroke()}}
 return m}
function eyes(p,c,m){const v=p.v,s=p.sc,a=p.alive,lk=v.look??p.aim,ax=a?Math.cos(lk)*5.5*s:0,ay=a?Math.sin(lk)*(v.look==null?3.6:6.5)*s:0;g.save();g.translate(v.cx,v.cy);g.rotate(a?v.th:v.an);g.fillStyle=g.strokeStyle=a?mix('#f2e6d4',CP[1],.12):mix(c,INK,.62);g.lineWidth=2.2*s;g.lineCap='round';
 for(const k of[-1,1]){const x=ax+k*5.9*s,y=-5*s+ay;g.beginPath();if(!a){const r=2.5*s;g.moveTo(x-r,y-r);g.lineTo(x+r,y+r);g.moveTo(x+r,y-r);g.lineTo(x-r,y+r);g.stroke()}else if(v.bl<0||v.sh>0){g.moveTo(x-2.4*s,y);g.lineTo(x+2.4*s,y);g.stroke()}else{g.ellipse(x,y,2.05*s,(v.hit>0||v.limp>.6?1.3:3.5)*s,0,0,T);g.fill()}
  if(m.brow&&a){const h=Math.min(3,m.brow);g.beginPath();g.moveTo(x-k*3.6*s,y-(5.4-h)*s);g.lineTo(x+k*3.6*s,y-(6.4+h)*s);g.stroke()}
  if(m.fang&&a){const h=(4+2*Math.min(4,m.fang))*s;g.beginPath();g.moveTo(x-k*3*s-1.8*s,y+8*s);g.lineTo(x-k*3*s+1.8*s,y+8*s);g.lineTo(x-k*3*s,y+8*s+h);g.fill()}}g.restore()}
// the gun is built from the powers it carries
function gunDraw(p){const v=p.v,s=p.sc*.7,k=lookOf(p),c=(x,y,w,h,r=2)=>{g.beginPath();g.roundRect(x,y,w,h,r);g.fill()},gc=mix(mix('#4a434c',CP[1],.25),CP[3],p.alive?.16:.04),{th,L:len,n}=k,shot=v=>k.el.length?HEAT[k.el[v%k.el.length]][1]:mix(gc,INK,.5);
 g.save();g.translate(v.gx,v.gy);g.rotate(v.ga);g.scale(s,(Math.cos(v.ga)<0?-1:1)*s);
 if(k.back){g.fillStyle=mix(gc,INK,.28);c(-24,-6,16,th);g.fillStyle=shot(0);c(-26,-7,4,th+2,1.5)}
 for(let i=0;i<n;i++){g.save();g.translate(10,-2);g.rotate((i-(n-1)/2)*.24);g.fillStyle=mix(gc,INK,.28);c(0,-th/2,len,th);g.fillStyle=shot(i);c(len-4,-th/2-1,5,th+2,1.5);if(k.boom)disc(len+1,0,th*.8,mix(gc,INK,.5));if(k.bn)for(let j=0;j<3;j++)disc(6+j*6,-th/2-1.5,2.2,mix(gc,INK,.5));g.restore()}
 g.fillStyle=gc;c(-11,-8,25,12,3);g.save();g.translate(-4,2);g.rotate(.25);c(-4,0,8,14,2.5);g.restore();if(k.sk){disc(4,-12,4.5,gc);disc(5,-12,2.2,INK)}if(k.sn)for(let j=0;j<4;j++)disc(-7+j*6,-11+(j%2?2:-1),2.6,gc);g.restore()}
// shots you can fire right now. Reloading adds to what is left, it never hides it
const ammo=p=>p.re>0?Math.max(p.ammo,Math.floor(p.s.ammo*(1-p.re/p.s.reload))):p.ammo;
// one pellet per shot in tidy rows, light so they show in liquid and in the empty part. Spent ones leave a small mark
function pellets(p){const v=p.v,s=p.sc,n=p.s.ammo,k=ammo(p),per=n<=7?n:n<=16?Math.ceil(n/2):n<=27?Math.ceil(n/3):Math.ceil(n/4),rows=Math.ceil(n/per),gap=Math.min(6.4,40/per)*s,r=Math.min(2.35*s,gap*.38),dy=Math.min(5.6*s,17*s/rows);const q=v.pt,dx=(q[10].x-v.cx)/27/s,dY=(q[10].y-v.cy)/27/s,rx=(q[6].x-q[14].x)/47/s,ry=(q[6].y-q[14].y)/47/s;for(const on of[1,0]){g.fillStyle=on?'#f7ead6':hex(INK,.5);g.beginPath();for(let i=on?0:Math.max(0,k);i<(on?Math.min(k,n):n);i++){const j=i/per|0,m=Math.min(per,n-j*per),x=(i%per-(m-1)/2)*gap,y=(rows===1?17:19.5)*s-(rows-1-j)*dy;const X=v.cx+rx*x+dx*y,Y=v.cy+ry*x+dY*y,R_=on?r:r*.5;g.moveTo(X+R_,Y);g.arc(X,Y,R_,0,T)}g.fill()}}
const tint=p=>{let c=col(p.i);if(p.slow>0)c=mix(c,'#c8eeff',.5);if(p.toxT>0)c=mix(c,'#9ccc55',.3);return p.alive?c:mix(c,INK,.5)};
function drawBody(W,p){if(!seen(p.v.cx,p.v.cy,240*p.sc))return;const v=p.v,q=v.pt,s=p.sc,c0=tint(p),c=c0,cx=v.cx,cy=v.cy,ac=mix(c,INK,.16),me_=p.i===meI&&!p.calm;
 if(p.alive){if(p.s.aura){halo(HEAT.ember[4],p.x,p.y,230,.5);g.globalAlpha=.8;for(let i=0;i<20;i++){const a=i/20*T+t*.25;disc(p.x+Math.cos(a)*172,p.y+Math.sin(a)*172,3.4+1.4*Math.sin(t*4+i*2),HEAT.ember[2])}g.globalAlpha=1}
  halo(c,cx,cy,125*s,.42);
  for(let k=0;k<p.s.orb;k++){const o=orbAt(W,p,k);halo(c,o.x,o.y,34,.6);disc(o.x,o.y,11,c)}}
 g.lineCap=g.lineJoin='round';if(!(v.rk>0)){v.ar[1].trace();g.strokeStyle=mix(c,INK,.38);g.lineWidth=4.4*s;g.stroke()}
 path(q);g.fillStyle=hex(mix(c,INK,.62),.92);g.fill();g.save();g.clip();const h=clamp(v.lv/p.s.hp,0,1),y0=cy+29*s-58*s*h,tl=v.lt*34*s;g.fillStyle=c;g.beginPath();g.moveTo(cx-70*s,y0+tl*1.6);g.quadraticCurveTo(cx,y0+Math.sin(v.t*5)*2*s,cx+70*s,y0-tl*1.6);g.lineTo(cx+70*s,cy+99*s);g.lineTo(cx-70*s,cy+99*s);g.fill();g.restore();
 path(q);g.strokeStyle=c;g.lineWidth=1.7*s;g.stroke();if(v.hit>0){g.fillStyle=hex(mix(c,'#ffffff',.6),.75);g.fill()}
 const m=marksOf(p,mix(c,INK,.6),c);if(p.alive&&!p.calm)pellets(p);if(v.rk>0){v.ar[1].trace();g.strokeStyle=ac;g.lineWidth=4.8*s;g.stroke();const e=v.ar[1].end;disc(e.x,e.y,(p.s.punch?8.5:5)*s,p.s.punch?mix(c,'#ffffff',.25):c)}eyes(p,c,m);
 if(v.mouth>0){const o=v.mouth;g.fillStyle=mix(c,INK,.8);g.beginPath();g.ellipse(cx,cy+8*s-9*s*o,11*s*o,10*s*o,0,0,T);g.fill()}
 gunDraw(p);v.ar[0].trace();g.strokeStyle=ac;g.lineWidth=4.8*s;g.stroke();for(const k of[1,0])if(!k||!(v.rk>0)){const e=v.ar[k].end;disc(e.x,e.y,(k&&p.s.punch?7.4:4.7)*s,k?mix(c,p.s.punch?'#ffffff':INK,.2):c)}
 if(p.calm||!p.alive)return;
 // a block is a ring of dots that closes in
 if(p.bt>0||v.sh>0){const k=clamp(v.sh/.32,0,1),R=(43+16*k)*s;for(let i=0;i<12;i++){const a=i/12*T+t*2;disc(cx+Math.cos(a)*R,cy+Math.sin(a)*R,(4.4+2*k)*s,mix(c,'#ffffff',.45))}}
 else if(me_&&p.bc>0){const k=1-p.bc/p.s.bcd;for(let i=0;i<12;i++)if(i/12<k){const a=i/12*T-1.57;disc(cx+Math.cos(a)*43*s,cy+Math.sin(a)*43*s,2.2*s,hex(c,.75))}}
 if(p.s.bub&&!(p.bubT>0))for(let i=0;i<16;i++){const a=i/16*T-t*.5;disc(cx+Math.cos(a)*45*s,cy+Math.sin(a)*45*s,2.6*s,hex(HEAT.cold[1],.8))}
 if(p.mkT>0)for(let i=0;i<4;i++){const a=t*1.5+i*T/4;disc(cx+Math.cos(a)*50*s,cy+Math.sin(a)*50*s,5*s,DCOL.risk[1])}}

// ---- shots. Bone and plain until a power changes something about them
const RB=new Float32Array(160);function ribbon(q,x,y,w,c,a,n,off=0){const L_=Math.min(n,q.length);if(L_<2)return;let ax=x,ay=y,k=0;for(let i=0;i<L_;i++){const p=q[q.length-1-i],dx=ax-p[0],dy=ay-p[1],d=Math.hypot(dx,dy)||1,h=w*(1-i/L_)**.8,nx=-dy/d,ny=dx/d,o=off*Math.min(1,i/3);RB[k++]=ax+nx*(h+o);RB[k++]=ay+ny*(h+o);RB[k++]=ax-nx*(h-o);RB[k++]=ay-ny*(h-o);ax=p[0];ay=p[1]}g.globalAlpha=a;g.fillStyle=c;g.beginPath();for(let i=0;i<k;i+=4)g.lineTo(RB[i],RB[i+1]);for(let i=k-4;i>=0;i-=4)g.lineTo(RB[i+2],RB[i+3]);g.fill();g.globalAlpha=1}
// all shots are drawn together, one layer at a time: trails, then light, then the shots. With many in the air the small ones get simpler
const smallC={};const colsOf=(k,o)=>{const c=col(o);if(k===NOL)return smallC[c]||(smallC[c]=cols_([mix('#efe3cd',c,.3)],k));if(!k.c||k.cc!==c){const el=k.el;k.cc=c;k.c=cols_(el.length?el.map(e=>HEAT[e][1]):[k.kd?HEAT[k.kd][1]:mix('#efe3cd',c,.3)],k)}return k.c};
const cols_=(cs,k)=>({cs,core:cs.map(c=>mix(c,'#fff3d6',.35)),hot:mix(cs[cs.length-1],'#fff3d6',k.el.length?.72:.35),dark:mix(cs[0],INK,.7),fuse:mix(cs[0],'#fff3d6',.4),ring:mix(cs[0],'#fff3d6',.3),stuck:mix(cs[0],'#ffffff',.7)});
const SH=[];function shots_(l){for(const b of l){const q=b.tr||(b.tr=[]),still=!(b.vx||b.vy)||b.st;if(!still){const e=q[q.length-1];if(!e||Math.hypot(e[0]-b.x,e[1]-b.y)>11){if(q.length>25){const z=q.shift();z[0]=b.x;z[1]=b.y;q.push(z)}else q.push([b.x,b.y])}if(b.fly!==undefined&&b.fly<44*(P(W,b.o)?.sc||1)&&!b.crumb&&b.r>=5.6)continue}if(!seen(b.x,b.y,260))continue;const small=b.r<5.6,k=small?NOL:lookOf(P(W,b.o));b.k_=k;b.c_=colsOf(k,b.o);b.r_=b.r*(1+Math.min(1,(b.fly||0)/1500)*(b.gr||b.s?.grow||0)*.6);b.still=still;b.small=small;SH.push(b)}}
function drawShots(){const n=SH.length,busy=n>36;if(!n)return;
 for(const b of SH){if(b.still)continue;const k=b.k_,C=b.c_,q=b.tr,r=b.r_;if(b.small){const e=q[Math.max(0,q.length-7)],dx=b.x-e[0],dy=b.y-e[1],d=Math.hypot(dx,dy);if(d<4)continue;const X=-dy/d*r*.8,Y=dx/d*r*.8;g.globalAlpha=.42;g.fillStyle=C.core[0];g.beginPath();g.moveTo(b.x+X,b.y+Y);g.lineTo(e[0],e[1]);g.lineTo(b.x-X,b.y-Y);g.fill();continue}
  const m=C.cs.length,el=k.el.length,len=(k.zip?24:k.sk?18:k.sn?20:el?12:8)*(busy?.6:1);for(let i=0;i<m;i++){const off=(i-(m-1)/2)*r*1.1,w=r*(k.zip?.5:k.sk?.34:k.sn?.42:.85)/(m>1?1.5:1);if(!busy)ribbon(q,b.x,b.y,w*1.25,C.cs[i],el?.42:.24,len,off);ribbon(q,b.x,b.y,w*(busy?.95:.7),C.core[i],el||k.zip?.8:.45,busy?len:len*.6,off)}}
 g.globalCompositeOperation='lighter';for(const b of SH){if(busy&&b.small)continue;const R=b.r_*(b.still?5:4.6);g.globalAlpha=b.still?.8:b.k_.main?.75:.35;g.drawImage(HALO(b.c_.cs[0]),b.x-R,b.y-R,R*2,R*2)}g.globalAlpha=1;g.globalCompositeOperation='source-over';
 for(const b of SH){const k=b.k_,C=b.c_,r=b.r_;if(b.still){const u=1+.22*Math.sin(t*34);disc(b.x,b.y,r*1.3*u,C.cs[0]);disc(b.x,b.y,r*.6*u,C.stuck);continue}if(busy&&b.small){disc(b.x,b.y,r,C.core[0]);continue}
  const a=Math.atan2(b.vy,b.vx),sq=b.sq>0?b.sq*3:0,sx=(k.zip||k.long?1.7:1.12)-sq,sy=(k.zip||k.long?.7:.96)+sq;
  if(k.boom){const z=a+(b.age||t)*7;g.fillStyle=C.cs[0];for(let i=0;i<6;i++){g.beginPath();g.arc(b.x+Math.cos(z+i/6*T)*r*1.05,b.y+Math.sin(z+i/6*T)*r*1.05,r*.42,0,T);g.fill()}disc(b.x,b.y,r*1.02,C.dark);disc(b.x,b.y,r*(.45+.2*Math.sin(t*26)),C.fuse)}
  else{g.fillStyle=C.cs[0];g.beginPath();g.ellipse(b.x,b.y,r*sx,r*sy,a,0,T);g.fill();g.fillStyle=C.hot;g.beginPath();g.ellipse(b.x+Math.cos(a)*r*.2,b.y+Math.sin(a)*r*.2,r*sx*.58,r*sy*.52,a,0,T);g.fill()}
  if(k.bn&&!k.el.length){g.strokeStyle=C.ring;g.lineWidth=2.4;g.beginPath();g.arc(b.x,b.y,r*(1.6+sq),0,T);g.stroke()}}SH.length=0}
// the nearest few big shots light the walls. A shot keeps its light until it is gone, so nothing flickers when others end
function shotLights(W,on){let n=0;const max=lean?0:W.bullets.length>36?6:10;for(const b of W.bullets)if(b.lit){if(n<max)n++;else b.lit=0}for(const b of W.bullets){if(n>=max)break;if(!b.lit&&b.r>=5.6&&!b.crumb){b.lit=1;b.lg=0;n++}}for(const b of W.bullets)if(b.lit){b.lg=Math.min(1,(b.lg||0)+.2);on.push([b.x,b.y,140,colsOf(lookOf(P(W,b.o)),b.o).cs[0],.3*b.lg])}}
function drawFlares(){for(const f of flares){const k=f.l/f.m;g.fillStyle=mix(f.c,'#fff3d6',.6);for(let i=0;i<f.n;i++){const B_=f.n>4,a=B_?f.a+i/f.n*T:f.a+(i-(f.n-1)/2)*.5,L_=f.s*f.q[i]*(1.25-.4*k),h=f.s*.17*k;g.beginPath();g.moveTo(f.x-Math.sin(a)*h,f.y+Math.cos(a)*h);g.lineTo(f.x+Math.cos(a)*L_,f.y+Math.sin(a)*L_);g.lineTo(f.x+Math.sin(a)*h,f.y-Math.cos(a)*h);g.fill()}}}

// ---- light
function reach(x,y,polys,R){const sg=[],an=[];for(const v of polys){let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const p of v){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])}if(x0>x+R||x1<x-R||y0>y+R||y1<y-R)continue;let c=0;for(let i=0,j=v.length-1;i<v.length;j=i++)if(v[i][1]>y!==v[j][1]>y&&x<(v[j][0]-v[i][0])*(y-v[i][1])/(v[j][1]-v[i][1])+v[i][0])c^=1;if(c)continue;for(let i=0;i<v.length;i++){sg.push([v[i],v[(i+1)%v.length]]);const a=Math.atan2(v[i][1]-y,v[i][0]-x);an.push(a-1e-3,a,a+1e-3)}}
 for(let i=0;i<28;i++)an.push(-Math.PI+i/28*T);an.sort((a,b)=>a-b);return an.map(a=>{const dx=Math.cos(a),dy=Math.sin(a);let m=R;for(const[p,q]of sg){const ex=q[0]-p[0],ey=q[1]-p[1],d=dx*ey-dy*ex;if(Math.abs(d)<1e-9)continue;const t=((p[0]-x)*ey-(p[1]-y)*ex)/d,u=((p[0]-x)*dy-(p[1]-y)*dx)/d;if(t>0&&t<m&&u>=0&&u<=1)m=t}return[x+dx*m,y+dy*m]})}
const quad=r=>[[r.x,r.y],[r.x+r.w,r.y],[r.x+r.w,r.y+r.h],[r.x,r.y+r.h]];
function wash(rs){let K=0;for(const l of li)K=Math.max(K,l.dim*l.k);if(K>.02){g.fillStyle=hex(mix(CP[0],INK,.45),Math.min(.6,K));g.fillRect(cam.x-3000,cam.y-3000,6000,6000)}if(!li.length)return;let ps=null,nw=0;
 g.save();g.globalCompositeOperation='lighter';for(const l of li){if((!l.p||t-l.at>.12)&&nw<2&&l.k*l.a>=.03){nw++;ps=ps||rs.map(quad);l.p=reach(l.x,l.y,ps,l.R);l.at=t}const k=l.k*l.a;if(!l.p||k<.03||!seen(l.x,l.y,l.R))continue;g.beginPath();for(const q of l.p)g.lineTo(q[0],q[1]);g.closePath();g.fillStyle=rad(l.x,l.y,l.R,[[0,hex(l.c,k)],[.14,hex(l.c,.66*k)],[.36,hex(l.c,.27*k)],[.66,hex(l.c,.08*k)],[1,hex(l.c,0)]]);g.fill()}g.restore()}
// a light falling on a block: only the part of the round picture that lands on it
function lit(r,x,y,R,c,a){if(a<.02)return;const x0=Math.max(r.x,x-R,vx0),x1=Math.min(r.x+r.w,x+R,vx1),y0=Math.max(r.y,y-R,vy0),y1=Math.min(r.y+r.h,y+R,vy1);if(x1-x0<1||y1-y0<1)return;const k=128/(R*2),s=LAMP(c);g.globalAlpha=Math.min(1,a);g.drawImage(s,(x0-x+R)*k,(y0-y+R)*k,(x1-x0)*k,(y1-y0)*k,x0,y0,x1-x0,y1-y0);
 if(r.y>0&&y<r.y+2)for(const[l,q]of r.tops||[[r.x,r.x+r.w]]){const e=R*.85,a0=Math.max(l,x-e),a1=Math.min(q,x+e),d=r.y-y;if(a1-a0<1||d>e)continue;const u=128/(e*2);g.globalAlpha=Math.min(1,a*2.4);g.drawImage(s,(a0-x+e)*u,clamp((d+e)*u,0,126),(a1-a0)*u,1,a0,r.y,a1-a0,5)}}
// ---- surfaces
const tex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));return c};
const BR=tex(512,512,c=>{c.lineCap='round';for(let i=0;i<150;i++){const y=Math.random()*512,x=Math.random()*512,l=90+Math.random()*260,w=10+Math.random()*46,a=.006+Math.random()*.02;for(let k=0;k<7;k++){c.strokeStyle=`rgba(255,255,255,${a})`;c.lineWidth=1+Math.random()*w*.35;const o=(Math.random()-.5)*w;for(const[X,Y]of[[0,0],[-512,0],[0,-512],[-512,-512]]){c.beginPath();c.moveTo(x+X,y+o+Y);c.lineTo(x+l*(.8+Math.random()*.4)+X,y+o-l*.22+Y);c.stroke()}}}});
// the brush marks fade downward from the lit edge, so one strip does for every block
const STRIP=tex(512,170,c=>{const m=document.createElement('canvas');m.width=1;m.height=170;const q=m.getContext('2d');for(let y=0;y<170;y++){let n=0;for(let i=0;i<14;i++)if(14+i*12>y)n++;q.fillStyle=`rgba(255,255,255,${Math.min(1,n*.075)})`;q.fillRect(0,y,1,1)}c.drawImage(BR,0,0);c.globalCompositeOperation='destination-in';c.drawImage(m,0,0,512,170)});
const GRAIN=tex(180,180,c=>{const d=c.createImageData(180,180);for(let i=0;i<d.data.length;i+=4){const v=Math.random()<.5?0:255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=Math.random()*15}c.putImageData(d,0,0)});
let stP=null,topKey='',topC=null;
// darker corners and film grain are one picture, nudged a little every frame so the grain stays alive
function finish(){const w=cv.width,h=cv.height,key=w+':'+h+CP[0]+lean,k=Math.max(1,w/900),W_=Math.ceil(w/k),H_=Math.ceil(h/k);if(key!==topKey){topKey=key;topC=topC||document.createElement('canvas');topC.width=W_+24;topC.height=H_+24;const q=topC.getContext('2d'),x=topC.width/2,y=topC.height/2,R=Math.hypot(W_,H_)*.655,v=q.createRadialGradient(x,y-H_*.04,R*.26,x,y,R);v.addColorStop(0,hex(CP[0],0));v.addColorStop(1,hex(mix(CP[0],INK,.5),.55));q.fillStyle=v;q.fillRect(0,0,x*2,y*2);if(!lean){q.fillStyle=q.createPattern(GRAIN,'repeat');q.fillRect(0,0,x*2,y*2)}}
 const j=()=>calm||lean?12:Math.random()*24|0;g.save();g.setTransform(1,0,0,1,0,0);g.drawImage(topC,j(),j(),W_,H_,0,0,w,h);g.restore()}
const edgeCol=()=>mix(CP[3],CP[2],.35);
function shadows(rs){g.fillStyle=hex(CP[0],.44);g.beginPath();for(const r of rs){if(r.y<=0&&r.e)continue;let a,b,lo=1e9,hi=-1e9;for(const p of quad(r)){const k=p[0]-p[1]*.45;if(k<lo){lo=k;a=p}if(k>hi){hi=k;b=p}}const L_=1500;g.moveTo(...a);g.lineTo(a[0]+.45*L_,a[1]+L_);g.lineTo(b[0]+.45*L_,b[1]+L_);g.lineTo(...b);g.closePath()}g.fill()}
function block(r){if(r.t==='hot'){for(let x=r.x+13,i=0;x<r.x+r.w;x+=26,i++)disc(x,r.y+9,13+2.5*Math.sin(t*4+i*1.7),i%2?HEAT.ember[2]:HEAT.ember[1]);return}
 if(r.y<=0)g.fillStyle=INK;else{const y=r.t==='move'||r.hung?null:r.y,pr=r.par&&!r.whole?r.par:r;if(y===null||!r.G||r.Gc!==CP){r.G=g.createLinearGradient(0,pr.y,0,pr.y+Math.min(pr.h,220));r.G.addColorStop(0,mix(INK,CP[1],.36));r.G.addColorStop(1,INK);r.Gc=CP}g.fillStyle=r.G}g.fillRect(r.x-(r.y>0?0:1),r.y,r.w+(r.y>0?0:2),r.h);
 if(r.y>0){stP=stP||g.createPattern(STRIP,'repeat-x');g.save();g.globalCompositeOperation='lighter';const oy=r.par&&!r.whole?r.y-r.par.y:0,hh=Math.min(r.h,272-oy);g.translate(0,r.y-oy);g.scale(1.6,1.6);g.fillStyle=stP;if(hh>0)g.fillRect(r.x/1.6,oy/1.6,r.w/1.6,hh/1.6);g.restore()}
 if(r.t==='crate'){g.strokeStyle=mix(CP[1],INK,.45);g.lineWidth=5;g.strokeRect(r.x+16,r.y+16,r.w-32,r.h-32);if(r.dm<.6){g.beginPath();g.moveTo(r.x+22,r.y+24);g.lineTo(r.x+44,r.y+44);g.lineTo(r.x+36,r.y+58);g.lineTo(r.x+64,r.y+70);g.stroke()}}
 if(r.y>0){g.fillStyle=r.t==='pad'?'#d8ff9a':edgeCol();for(const[l,q]of(r.t==='solid'||r.t==='pad')&&r.tops||[[r.x,r.x+r.w]])g.fillRect(l,r.y,q-l,5)}}
// faint joints show which parts can break. A brick that has been hit cracks
function seams(W){g.lineCap='butt';g.strokeStyle=mix(edgeCol(),INK,.62);g.lineWidth=3;g.beginPath();for(const r of W.rects)if(r.br&&live(r)&&seen(r.x,r.y,90)){const p=r.par;if(r.x>p.x+1){g.moveTo(r.x,r.y+7);g.lineTo(r.x,r.y+r.h)}if(r.x+r.w<p.x+p.w-1){g.moveTo(r.x+r.w,r.y+7);g.lineTo(r.x+r.w,r.y+r.h)}if(!(r.h<=60&&p.h<=60)){g.moveTo(r.x,r.y+r.h);g.lineTo(r.x+r.w,r.y+r.h)}}g.stroke();
 g.strokeStyle=edgeCol();g.lineWidth=2.6;g.lineJoin='round';g.beginPath();for(const r of W.rects)if(r.br&&live(r)&&r.dm<.98&&seen(r.x,r.y,90)){const X=r.x+r.w/2,Y=r.y;g.moveTo(X-4,Y+5);g.lineTo(X+5,Y+18);g.lineTo(X-6,Y+30);g.lineTo(X+3,Y+44);if(r.dm<.5){g.moveTo(X+5,Y+18);g.lineTo(X+20,Y+25);g.moveTo(X-6,Y+30);g.lineTo(X-20,Y+38)}}g.stroke()}
function drawFalls(){for(const f of falls){const k=f.big?1:Math.min(1,f.l*3);g.save();g.translate(f.x,f.y);g.rotate(f.a);g.scale(k,k);g.fillStyle=mix(INK,CP[1],f.big?.25:.32);g.fillRect(-f.w/2,-f.h/2,f.w,f.h);g.fillStyle=edgeCol();if(f.big)g.fillRect(-f.w/2,-f.h/2,f.w,5);else{g.globalAlpha=.5;g.fillRect(-f.w/2,-f.h/2,f.w,3)}g.restore()}}

const STAGE=12,STX=-400,STY=-520;
function drawWorld(W,xf,o={}){XW=W;SIDES[1].x=VW-18;const show=o.show||(()=>1),st=o.noEdge,vw=cv.width/Z,vh=cv.height/Z;vx0=cam.x-vw/2-40;vx1=cam.x+vw/2+40;vy0=cam.y-vh/2-40;vy1=cam.y+vh/2+40;const see=r=>r.x<cam.x+vw/2+80&&r.x+r.w>cam.x-vw/2-80&&r.y<cam.y+vh/2+80&&r.y+r.h>cam.y-vh/2-80;
 st?backdrop(STAGE,false,STX,STY):backdrop(W.mi,true);
 const all=solids(W).filter(r=>r.tipT===undefined),rs=(st?all:W.open?all:all.concat(SIDES)).filter(see),up=W.players.filter(p=>p.alive&&show(p));
 if(!st)shadows(all.filter(r=>r.t!=='hot'));const Q_=W.qk&&typeof LOOK!=='undefined'&&LOOK[W.mi];if(Q_&&Q_.back)Q_.back(W,W.q);hangs(rs);drawFalls();
 for(const r of rs)if(r.nb)continue;else if(r.hung&&r.sw){g.save();g.translate(r.x+r.w/2,r.y);g.rotate(r.sw*.02);g.translate(-r.x-r.w/2,-r.y);block(r);g.restore()}else block(r);
 seams(W);wash(rs);g.save();g.globalCompositeOperation='lighter';const on=[];for(const p of up)on.push([p.v.cx,p.v.cy,250*Math.min(1.4,p.sc/1.35),col(p.i),.34]);shotLights(W,on);for(const l of li){let n=1;for(const o of li)if(o!==l&&Math.hypot(o.x-l.x,o.y-l.y)<220)n+=o.k*.8;on.push([l.x,l.y,l.R*.8,l.c,.7*l.k*l.a/n])}for(const r of rs)if(r.t!=='hot'&&!r.nb)for(const l of on)lit(r,...l);g.globalAlpha=1;g.restore();if(Q_&&Q_.mid)Q_.mid(W,W.q);drawMarks();
 for(const z of W.zones)left(z);
 for(const p of W.players)if(show(p))drawBody(W,p);
 if(W.ghost)shots_(W.ghost);shots_(W.bullets);drawShots();drawFire();drawFlares();if(Q_&&Q_.front)Q_.front(W,W.q);
 for(const r of rings){const k=1-r.l/r.m,e=r.inw?1-k:1-(1-k)**3;g.strokeStyle=hex(r.c,.8*(1-k));g.lineWidth=1+9*(1-k);g.beginPath();g.arc(r.x,r.y,Math.max(1,r.R*e),0,T);g.stroke()}
 for(const b of bolts){const k=b.l/b.m;for(let i=0;i<=b.n;i++){const u=i/b.n,s=Math.sin(u*Math.PI);if(b.ln){const e=1-k;disc(lerp(b.a[0],b.b[0],lerp(u,.5,e)),lerp(b.a[1],b.b[1],lerp(u,.5,e)),6.5*k,b.c);continue}disc(lerp(b.a[0],b.b[0],u)+Math.sin(i*4+t*30)*9*s,lerp(b.a[1],b.b[1],u)+Math.cos(i*5+t*30)*9*s,(4+5*s)*k,b.c)}}
 if(!st){const y=W.water,rise=W.t>35.5&&W.t!==undefined,wv=x=>y+Math.sin(x*.014+t*.7)*4+Math.sin(x*.05)*1.5,L_=cam.x-vw/2-40,R_=cam.x+vw/2+40;if(y<cam.y+vh/2+60){g.beginPath();g.moveTo(L_,3200);for(let x=L_;x<=R_;x+=30)g.lineTo(x,wv(x));g.lineTo(R_,3200);g.fillStyle=mix(CP[1],INK,.6);g.fill();g.strokeStyle=rise?mix(CP[2],'#ffffff',.25+.25*Math.sin(t*7)):CP[2];g.lineWidth=rise?6:4;g.beginPath();for(let x=L_;x<=R_;x+=30)g.lineTo(x,wv(x));g.stroke()}}
 finish()}
const SIDES=[{x:-3000,y:-1200,w:3018,h:4400,e:1},{x:2400-18,y:-1200,w:3018,h:4400,e:1}];
// pools, slime, mines and helpers: dots again, in the colour of what they do or of whoever left them
function left(z){if(!seen(z.x,z.y,z.r+90))return;const c=col(z.o||0),a=clamp(z.l*2,0,1);
 if(z.k<2){const H=z.k?HEAT.seek:HEAT.ember,n=Math.max(3,Math.round(z.r/13));halo(H[4],z.x,z.y,z.r*1.5,.7*a);for(let i=0;i<n;i++){const u=(i+.5)/n*2-1,q=(8+3*Math.sin(t*4+i*2))*Math.sqrt(1-u*u*.7)*a;disc(z.x+u*z.r*.92,z.y-1,q,H[2]);disc(z.x+u*z.r*.92,z.y+1,q*.5,H[1])}for(let i=0;i<4;i++){const u=((t*.8+i*.27+z.x*.01)%1+1)%1;disc(z.x+Math.sin(i*5.1+z.x)*z.r*.7,z.y-6-u*46,5*(1-u)*a,H[1])}return}
 if(z.k===2){g.globalAlpha=.75;const n=4;for(let i=0;i<n;i++)disc(z.x+((i+.5)/n*2-1)*z.r*.85,z.y,6.5*clamp(z.l*1.2,0,1),mix(c,INK,.2));g.globalAlpha=1;return}
 if(z.k===3){for(let i=0;i<5;i++){const q=Math.PI+i/4*Math.PI;disc(z.x+Math.cos(q)*13,z.y+Math.sin(q)*13,5,c)}disc(z.x,z.y-3,9,INK);disc(z.x,z.y-7,3.6,Math.sin(t*7)>.2?HEAT.burst[1]:mix(c,INK,.5));return}
 const s=.62*clamp(z.l*3,0,1)*(1+Math.sin(t*5)*.03);halo(c,z.x,z.y-30*s,80*s,.5);g.fillStyle=c;g.beginPath();g.moveTo(z.x-26*s,z.y);g.bezierCurveTo(z.x-34*s,z.y-36*s,z.x-18*s,z.y-56*s,z.x,z.y-56*s);g.bezierCurveTo(z.x+18*s,z.y-56*s,z.x+34*s,z.y-36*s,z.x+26*s,z.y);g.fill();g.fillStyle='#f2e6d4';for(const k of[-1,1]){g.beginPath();g.ellipse(z.x+k*6*s,z.y-32*s,2.6*s,4.4*s,0,0,T);g.fill()}}
function fxStep(W,dt){XW=W;blows=0;for(const l of li){l.l-=dt;l.k=Math.max(0,l.l/l.m)**1.6*(1+.1*Math.sin(t*70+l.x))}li=li.filter(l=>l.l>0);
 for(const p of fr_){p.l-=dt;if(p.st){if(p.st>2)p.y+=22*dt;continue}const d=Math.exp(-p.dr*dt);p.vx*=d;p.vy=p.vy*d+(p.g||0)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;const f=out(p,p.sk?1:p.r*(p.bn?.7:.3));if(!f)continue;const[nx,ny]=NRM[f],u=p.vx*nx+p.vy*ny;if(p.stick){p.st=f;continue}if(u<0){const b=p.bn||(p.sk?.35:0);p.vx-=(1+b)*u*nx;p.vy-=(1+b)*u*ny}}{let n=0;for(let i=0;i<fr_.length;i++)if(fr_[i].l>0)fr_[n++]=fr_[i];fr_.length=n}
 const dot=(x,y,vx,vy,r,H,gv,l)=>fr_.push({x,y,vx,vy,r,l,m:l,H,dr:1,g:gv});
 for(const m of mk_){m.t+=dt;if(m.kind==='ember'&&m.f===1&&m.t<2&&rand()<dt*13){const x=m.x+rand(-26,26)*m.z*(1-m.t*.25);if(x>m.r.x&&x<m.r.x+m.r.w)dot(x,m.y-3,0,-40,rand(3,7)*m.z,HEAT.ember,-190,rand(.35,.65))}}mk_=mk_.filter(m=>m.t<m.life&&live(m.r));
 if(!calm){for(const p of W.players)if(p.alive&&!p.calm&&p.v){const q=p.v.pt[rand(N)|0];if(p.burnT>0&&rand()<dt*16)dot(q.x,q.y,p.vx*.3,-40,rand(4,8)*p.sc*.8,HEAT.ember,-260,.5);if(p.frT>0&&Math.hypot(p.vx,p.vy)>150&&rand()<dt*22)dot(q.x,q.y,-p.vx*.1,-p.vy*.1,rand(4,7)*p.sc*.8,heatOf(DCOL.near[1]),0,.35);if(p.toxT>0&&rand()<dt*9)dot(q.x,q.y,p.vx*.3,10,rand(4,8)*p.sc*.8,HEAT.tox,700,.7)}
  let n=0;for(const b of W.bullets){if(b.pvx!==undefined&&(b.pvx*b.vx<0&&Math.abs(b.vx)>60||b.pvy<-60&&b.vy>90||b.pvy>90&&b.vy<-60)){b.sq=.12}b.pvx=b.vx;b.pvy=b.vy;if(b.sq>0)b.sq-=dt;if(b.r<5.6||n++>14)continue;for(const e of lookOf(P(W,b.o)).el)if(rand()<dt*20)dot(b.x,b.y,b.vx*.08,e==='ember'?-20:0,rand(3,6),HEAT[e],e==='ember'?-160:e==='tox'?700:40,.5)}}
 for(const r of W.rects)if(r.hung&&(r.sw||r.swv)){r.swv+=(-r.sw*90-r.swv*2.6)*dt||0;r.sw=(r.sw||0)+r.swv*dt;if(Math.abs(r.sw)+Math.abs(r.swv)<.02)r.sw=r.swv=0}
 for(const r of W.rects)if(r.wb)for(const w of r.wb){w.t=(w.t||0)+dt;w.a*=Math.exp(-5*dt)}
 for(const k of planks)for(let j=0;j<2;j++)plankStep(W,k,dt/2);planks=planks.filter(k=>k.l<3.2);
 for(const e of ends){e.l-=dt*(e.k?e.k.on[0]||e.k.on[1]?0:3:e.l>5?1:0);const a=e.a||e.k.p[e.i];for(let j=0;j<2;j++)e.r.step(dt/2,a,null,1700,.99)}ends=ends.filter(e=>e.l>0&&!(e.k&&!planks.includes(e.k)));
 for(const f of falls){f.l-=dt;f.vy+=2600*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.a+=f.va*dt;if(!f.big){const q={x:f.x,y:f.y+f.h*.45,vx:f.vx,vy:f.vy};if(push(q,W,.7)){f.x=q.x;f.y=q.y-f.h*.45;f.vx=q.vx;f.vy=q.vy*2.2;f.va*=.6}}}falls=falls.filter(f=>f.l>0&&f.y<2400);trim();
 for(const a of[rings,bolts,flares])for(const r of a)r.l-=dt;rings=rings.filter(r=>r.l>0);bolts=bolts.filter(r=>r.l>0);flares=flares.filter(r=>r.l>0);tr=Math.max(0,tr-dt*2.4);tired=Math.max(0,tired-dt*.9);kx*=Math.exp(-15*dt);ky*=Math.exp(-15*dt)}
function clearFx(){fr_=[];li=[];mk_=[];rings=[];bolts=[];flares=[];falls=[];ends=[];planks=[];kx=ky=0}

// ---- a power hanging as a drop of gel. ax, ay: where it hangs from; without them it floats as a ball. w: how awake it is
function dropDraw(p,x,y,R,w,n,ax,ay,look,c0){const[k,l]=dotCol(p),r=R*(1+.1*w),dim=.3*(1-w),K=mix(k,INK,.25+dim*.6),Lt=mix(l,k,.18+dim),top=ay===undefined?y-r:ay;halo(k,x,y,r*2.7,.35+.5*w);
 const G=g.createLinearGradient(0,top,0,y+r);if(ay!==undefined){G.addColorStop(0,mix(K,INK,.6));G.addColorStop(clamp((y-r-ay)/(y+r-ay),.05,.9),K)}else G.addColorStop(0,K);G.addColorStop(1,mix(k,l,.12));
 g.beginPath();if(ay===undefined)g.arc(x,y,r,0,T);else{const s=clamp(1-(y-ay-130)/260,.3,1),nk=5.5*s,mx=lerp(ax,x,.45),my=lerp(ay,y-r,.52),yt=y-r*.42;g.moveTo(ax-r*1.05,ay);g.bezierCurveTo(ax-nk*2,ay+5,mx-nk,lerp(ay,y,.16),mx-nk,my);g.bezierCurveTo(mx-nk,lerp(my,yt,.6),x-r*.6,y-r*.95,x-r*.907,yt);g.arc(x,y,r,Math.PI+.434,-.434,true);g.bezierCurveTo(x+r*.6,y-r*.95,mx+nk,lerp(my,yt,.6),mx+nk,my);g.bezierCurveTo(mx+nk,lerp(ay,y,.16),ax+nk*2,ay+5,ax+r*1.05,ay)}g.closePath();g.fillStyle=G;g.fill();
 g.save();g.clip();g.fillStyle=rad(x,y+r*.1,r*1.02,[[0,hex(Lt,.95)],[.42,hex(mix(Lt,k,.45),.75)],[1,hex(k,0)]]);g.fillRect(x-r,y-r*1.2,r*2,r*2.3);g.restore();
 g.strokeStyle=hex(l,.45+.45*w);g.lineWidth=2.2;g.lineCap='round';g.beginPath();g.arc(x,y,r-1.1,.35,Math.PI-.35);g.stroke();dotsOf(g,p,x,y+r*.04,r/40,n,w,look);if(c0)disc(x,y+r+13,4.5,c0)}
// small still versions for lists. The amber dot says it is part of a pair you have completed
const glyph=(p,x,y,s,c)=>{dotIcon(g,p,x,y,s*20);if(c==='#e39a45')disc(x+s*17,y-s*17,Math.max(2,s*3.6),c)};
