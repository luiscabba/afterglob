'use strict';
// Rooms with one thing in them you can use against someone. Rules only; how they look is in looks.js.
// init: its state. tick: moves it along, on every screen. feel: what it does to one player (a guest runs this for themselves).
// step: what only the host decides. hit: a shot or blast landed on one of its own pieces, true sends the shot back.
// out / in: the few numbers friends need to see the same thing
const QK=[],Q0=MAPS.length;
const qRect=(W,x,y,w,h,o)=>{const r={x,y,w,h,ox:x,oy:y,t:'solid',ax:0,ay:0,per:1,dx:0,dy:0,hp:70,hp0:70,keep:1,qk:1,nb:1,...o};W.rects.push(r);W.dv++;return r};
const lampAt=q=>({x:q.x+Math.sin(q.a)*300,y:q.y-300+Math.cos(q.a)*300}),ballAt=q=>({x:1200+Math.sin(q.a)*q.L,y:150+Math.cos(q.a)*q.L}),bellAt=q=>({x:1200+Math.sin(q.a)*200,y:430});
const swingIn=(q,l,keys)=>keys.forEach((k,i)=>{const d=l[i]-q[k];q[k]=Math.abs(d)>1?l[i]:q[k]+d*.35});
const kill=(b,em)=>{b.life=0;em('k',Math.round(b.x),Math.round(b.y),b.o,0)};
// when the tunnel is over a spot, and how soon the next one comes
const TUN={per:12,at:8.6,len:2,y:842},tunnel=(x,T_)=>{const u=T_%TUN.per-(VW-x)/VW*.5;return u>TUN.at&&u<TUN.at+TUN.len};
const room=(shape,rules)=>{MAPS.push(shape);QK[MAPS.length-1]=rules};
// Lantern Room: shoot the lantern and the room goes dark. Only eyes, shots and blasts show
room(['#93795a',[[120,1110,480,240],[660,900,180,60],[330,810,150,60],[0,UP,120,1240],[600,UP,90,900]],[[780,1170,840,180],[1110,960,180,60]],[[260,1050],[760,840]]],
{init:()=>({dark:0,x:1200,y:560,a:0,v:0}),tick(W,q,dt){q.v+=(-q.a*9-q.v*.5)*dt;q.a+=q.v*dt;if(q.dark>0)q.dark-=dt},
 step(W,q,dt,em){const o=lampAt(q);for(const b of W.bullets)if(!b.lh&&Math.hypot(b.x-o.x,b.y-o.y)<62+b.r){b.lh=1;q.v+=clamp(b.vx/500,-3,3);if(q.dark<=0){q.dark=5.5;em('Q','dark',Math.round(o.x),Math.round(o.y),b.o)}}},
 out:q=>[q.a,q.v,q.dark],in(q,l){swingIn(q,l,['a','v']);q.dark=l[2]}});
// Quarry: a wrecking ball. Shoot it to send it at someone. It breaks blocks too
room(['#94664a',[[0,930,330,420],[420,1110,390,240],[480,810,180,60]],[[960,1170,480,180]],[[150,870],[640,1050]]],
{init:()=>({a:1.05,v:0,L:790,o:-1,cd:0}),tick(W,q,dt){q.v+=-Math.sin(q.a)*3.1*dt;q.v*=1-.035*dt;if(Math.abs(q.v)<.05&&Math.abs(q.a)<.12)q.v=.9;q.a=q.a+clamp(q.v,-3.2,3.2)*dt;if(Math.abs(q.a)>=1.35){q.a=clamp(q.a,-1.35,1.35);q.v*=-.6}},
 feel(W,q,p,dt,em){const o=ballAt(q),n=Math.hypot(p.x-o.x,p.y-o.y)||1,R_=92+p.w*.5;if(n>=R_)return;const nx=(p.x-o.x)/n,ny=(p.y-o.y)/n,sp=q.v*q.L,vx=Math.cos(q.a)*sp;p.x=clamp(o.x+nx*(R_+1),p.w/2+18,VW-18-p.w/2);if(p.bq>W.t||Math.abs(sp)<260)return;p.bq=W.t+.6;if(em)hurt(W,p,clamp(Math.abs(sp)/22,8,55),q.o,em);p.vx=vx*1.1+nx*300;p.vy=-Math.sin(q.a)*sp*.4-420;p.gr=null;em&&em('Q','slam',Math.round(p.x),Math.round(p.y),p.i)},
 step(W,q,dt,em){const o=ballAt(q);q.cd-=dt;for(const b of W.bullets)if(!b.lh&&Math.hypot(b.x-o.x,b.y-o.y)<92+b.r){b.lh=1;q.v+=clamp((b.vx*Math.cos(q.a)-b.vy*Math.sin(q.a))*b.d/900/46*.75,-1.6,1.6);q.o=b.o;kill(b,em)}
  if(q.cd<0)for(const r of W.rects)if(live(r)&&(r.br||r.hung)&&Math.hypot(clamp(o.x,r.x,r.x+r.w)-o.x,clamp(o.y,r.y,r.y+r.h)-o.y)<96){q.cd=.1;if(r.rope)hurtRope(W,r,o.x<r.x+r.w/2?0:1,300,em,r.y-60);else hitCrate(W,r,400,em,o.x);q.v*=.8}},
 out:q=>[q.a,q.v],in(q,l){swingIn(q,l,['a','v'])}});
// Vault: giant scales. Weight or shots push one side down and the other rises
room(['#a08759',[[0,930,300,420],[720,1140,240,210],[0,UP,120,950]],[[960,1200,480,150],[1140,1020,120,180]],[[150,870],[860,1080]]],
{init:W=>({l:qRect(W,360,760,330,42,{t:'move',nb:0}),r:qRect(W,1710,760,330,42,{t:'move',nb:0}),h:0,v:0}),tick(W,q){q.l.oy=760+q.h;q.r.oy=760-q.h},
 step(W,q,dt,em){let w=0;for(const p of W.players)if(p.alive&&p.gr){if(p.gr===q.l)w+=p.sc;if(p.gr===q.r)w-=p.sc}for(const b of W.bullets)if(!b.lh)for(const[r,s]of[[q.l,1],[q.r,-1]])if(b.x>r.x-8&&b.x<r.x+r.w+8&&b.y>r.y-24&&b.y<r.y+r.h+14){b.lh=1;q.v+=s*(b.vy>0?1:-1)*Math.min(b.d,120)*3.4;break}
  q.v=clamp(q.v+(w*520-q.h*(w?.2:1.4)-q.v*2.2)*dt,-900,900);q.h=clamp(q.h+q.v*dt,-280,280);if(Math.abs(q.h)>=280)q.v=0},
 out:q=>[q.h],in(q,l){q.h=l[0]}});
// Planetarium: a small planet with its own gravity. Shots bend around it and so do you
{const pull=(q,o,k,dt)=>{const dx=q.x-o.x,dy=q.y-o.y,d=Math.hypot(dx,dy)||1;if(d<640){const f=k*Math.min(1,(1-d/640)*1.5);o.vx+=dx/d*f*dt;o.vy+=dy/d*f*dt}return d};
room(['#7a90ff',[[0,1020,360,330],[480,1140,330,210],[210,690,210,60],[600,UP,90,700]],[[1020,1230,360,120]],[[180,960],[640,1080]]],
{init:()=>({x:1200,y:610}),feel(W,q,p,dt){if(p.gr)return;const d=pull(q,p,3300,dt),R_=118+p.w*.45;if(d<R_){const nx=(p.x-q.x)/d,ny=(p.y-q.y)/d,u=p.vx*nx+p.vy*ny;p.x=q.x+nx*R_;p.y=q.y+ny*R_;if(u<0){p.vx-=1.5*u*nx;p.vy-=1.5*u*ny}p.vx+=nx*260;p.vy+=ny*260;p.aj=p.s.jumps}},
 step(W,q,dt,em){for(const b of W.bullets)if(!b.st&&pull(q,b,5200,dt)<108)kill(b,em)}})}
// Wardrobe: three pairs of doors. Walk or shoot into one and come out of its twin
room(['#c98a6a',[[0,930,720,60],[0,1230,420,120],[780,690,240,60],[660,UP,60,1010]],[[720,1170,960,180],[1140,UP,120,1190]],[[600,870],[1020,1110]]],
{init:()=>({d:[[{x:90,y:930,f:1},{x:2310,y:930,f:-1}],[{x:110,y:1230,f:1},{x:860,y:690,f:1}],[{x:2290,y:1230,f:-1},{x:1540,y:690,f:-1}]]}),
 feel(W,q,p,dt,em){if(p.dr>W.t)return;for(const D of q.d)for(const i of[0,1]){const a=D[i],b=D[1-i];if(Math.abs(p.x-a.x)<30&&p.y<a.y+4&&p.y>a.y-120){p.dr=W.t+.7;const y=b.y-p.h/2;em&&em('t',Math.round(p.x),Math.round(p.y),b.x,Math.round(y),p.i);p.x=b.x;p.y=y;p.vx=Math.abs(p.vx)*b.f+b.f*160;p.gr=null;return}}},
 step(W,q){for(const s of W.bullets)if(!(s.dr>W.t)&&!s.st)door:for(const D of q.d)for(const i of[0,1]){const a=D[i],b=D[1-i];if(Math.abs(s.x-a.x)<26&&s.y<a.y&&s.y>a.y-128){s.dr=W.t+.35;s.y=b.y-(a.y-s.y);s.x=b.x+b.f*20;s.vx=Math.abs(s.vx)*b.f;s.tr=null;s.ox=s.x;s.oy=s.y;break door}}}});
// Foundry: belts drag everyone toward the fire. Shoot the switch to turn them round
room(['#94664a',[[0,870,300,480],[600,750,240,60]],[[300,1110,660,240,'solid',0,0,1,1],[1440,1110,660,240,'solid',0,0,1,1],[960,1230,480,120],[966,1210,468,20,'hot'],[1050,900,300,48]],[[180,810],[520,1050]]],
{init:W=>{const r=W.rects.filter(r=>r.keep&&r.w===660);return{l:r[0],r:r[1],d:1,o:0,x:1200,y:800,cd:0}},tick(W,q,dt){q.o+=q.d*240*dt},
 feel(W,q,p,dt){if(p.gr===q.l||p.gr===q.r)p.x+=(p.gr===q.l?1:-1)*q.d*235*dt},
 step(W,q,dt,em){q.cd-=dt;for(const b of W.bullets)if(!b.lh&&Math.hypot(b.x-q.x,b.y-q.y)<44+b.r){b.lh=1;if(q.cd<=0){q.cd=.4;q.d*=-1;em('Q','switch',q.x,q.y,b.o)}}},
 out:q=>[q.d],in(q,l){q.d=l[0]}});
// Bell Tower: shoot the bell. The ring throws everyone back, turns shots round and cracks blocks
{const push_=(q,p)=>{const o=bellAt(q),dx=p.x-o.x,dy=p.y-o.y,d=Math.hypot(dx,dy)||1;if(d<860){const f=1-d/980;p.vx+=dx/d*1500*f;p.vy+=dy/d*500*f-430*f;p.gr=null}};
room(['#9cc4c0',[[0,1080,450,270],[600,870,180,480],[300,690,210,60],[0,UP,120,900]],[[930,1140,540,210]],[[210,1020],[690,810]]],
{init:()=>({a:0,v:0,w:0,cd:0,n:0}),tick(W,q,dt){q.v+=(-q.a*16-q.v*.9)*dt;q.a+=q.v*dt;q.cd-=dt;q.w=Math.max(0,q.w-dt*1.7)},
 step(W,q,dt,em){const o=bellAt(q);for(const b of W.bullets)if(!b.lh&&Math.abs(b.x-o.x)<125&&Math.abs(b.y-o.y)<130){b.lh=1;q.v+=clamp(b.vx/420,-2.6,2.6);b.life=0;if(q.cd<=0){q.cd=1.1;q.w=1;em('Q','bell',Math.round(o.x),o.y,b.o);for(const p of W.players)if(p.alive)push_(q,p);
   for(const z of W.bullets)if(z!==b&&!z.st){const dx=z.x-o.x,dy=z.y-o.y,d=Math.hypot(dx,dy)||1;if(d<700){const v=Math.hypot(z.vx,z.vy);z.vx=dx/d*v;z.vy=dy/d*v}}for(const r of W.rects)if(r.br&&live(r)&&Math.hypot(r.x+30-o.x,r.y+30-o.y)<760)hitCrate(W,r,46,em,o.x)}}},
 out:q=>[q.a,q.v,q.w],in(q,l){swingIn(q,l,['a','v']);q.w=l[2]}})}
// Wind Shaft: two gusts take turns. Ride one up, or bend your shots through it
{const X=[590,1810],lift=(q,o,k0,dt)=>{for(const i of[0,1])if(Math.abs(o.x-X[i])<190)o.vy-=k0*q.k[i]*dt*(o.y>200?1:.3)};
room(['#a8c88a',[[0,1020,300,330],[270,570,210,60],[840,780,210,60]],[[840,1110,720,240],[1110,540,180,60]],[[150,960],[1010,1050]]],
{init:()=>({k:[1,0]}),tick(W,q,dt){const on=W.t%7<3.5?0:1;for(const i of[0,1])q.k[i]+=((i===on?1:0)-q.k[i])*Math.min(1,dt*3)},
 feel(W,q,p,dt){lift(q,p,3900,dt);p.vy=Math.max(p.vy,-1500);for(const i of[0,1])if(Math.abs(p.x-X[i])<190){if(q.k[i]>.5&&p.vy<-900)p.vy=-900;if(p.y>1240&&p.vy>0)p.vy*=1-6*dt}},step(W,q,dt){for(const b of W.bullets)if(!b.st)lift(q,b,3400,dt)}})}
// Night Train: tunnels sweep the roofs. Get inside before one comes
room(['#8f86a8',[[60,1170,780,180],[180,870,540,60],[390,930,120,240]],[[930,1170,540,180],[960,870,480,60],[1140,930,120,240]],[[240,1110],[690,1110]]],
{init:()=>({}),feel(W,q,p,dt,em){if(p.y-p.h/2>TUN.y||!tunnel(p.x,W.t))return;if(!(p.tn>W.t)){p.tn=W.t+2.6;p.vx-=700;if(em){hurt(W,p,24,-1,em);em('Q','slam',Math.round(p.x),Math.round(p.y),p.i)}}if(p.gr&&thin(p.gr)){p.thru=p.gr;p.gr=null;p.coy=0;p.y+=4}p.vy=Math.max(p.vy,900)},
 step(W,q,dt,em){for(const b of W.bullets)if(b.y<TUN.y&&tunnel(b.x,W.t))kill(b,em)}});
// Ice House: slippery floors, and ice that shots melt away. Fire melts it three times as fast
room(['#7a90ff',[[0,960,330,390],[330,1080,210,270],[510,780,240,60],[840,UP,90,1000]],[[660,1170,1080,180]],[[165,900],[735,1110]]],
{ice:1,init:W=>({b:[[840,960,120,210],[1440,960,120,210],[1110,780,180,390]].map(a=>qRect(W,...a))}),
 cut(W,q,r,h){if(r.dead)return;r.y=r.y+r.h-h;r.h=h;r.oy=r.y;W.dv++;if(h<=24)r.dead=true},
 hit(W,q,r,d,em,b,x,y){const f=b&&(b.s.burn||b.s.pud)?3:1,h=Math.max(20,r.h-Math.min(90,d*.55*f));QK[W.mi].cut(W,q,r,h);em('Q',r.dead?'shatter':'melt',Math.round(clamp(x,r.x,r.x+r.w)),Math.round(Math.max(y,r.y)),b?b.o:-1)},
 out:q=>q.b.map(r=>r.dead?0:r.h),in(q,l,W){q.b.forEach((r,i)=>{if(!r.dead&&Math.abs(l[i]-r.h)>.5)QK[W.mi].cut(W,q,r,l[i])})}});
// Aquarium: break a tank and its water floods the room. You float, and shots slow down
{const wet=(q,y)=>clamp((y-q.y)/60,0,1);
room(['#9cc4c0',[[0,990,390,360],[720,660,210,60]],[[510,1200,1380,150],[1110,900,180,300],[1020,UP,360,660]],[[195,930],[960,1140]]],
{init:W=>({y:VH+60,T:0,b:[[630,960,180,240],[1590,960,180,240],[1020,260,360,280]].map(a=>qRect(W,...a,{hp:130,hp0:130,tank:1}))}),
 tick(W,q,dt){q.T-=dt;const n=q.b.filter(r=>r.dead).length,to=n&&q.T>0?[0,1080,930,800][n]:VH+60;q.y+=clamp(to-q.y,-420*dt,70*dt)},
 feel(W,q,p,dt){const k=wet(q,p.y);if(!k)return;p.vy-=2350*k*dt;p.vy*=1-2.6*k*dt;p.vx*=1-.8*k*dt;p.aj=Math.max(p.aj,1)},
 step(W,q,dt){for(const b of W.bullets)if(!b.st){const k=wet(q,b.y);if(k){const f=1-1.9*k*dt;b.vx*=f;b.vy*=f;b.vy-=b.g*.6*k*dt}}},
 hit(W,q,r,d,em,b,x,y){r.hp-=d;const c=b?b.o:-1;if(r.hp<=0){r.dead=true;W.dv++;q.T=9;em('Q','flood',Math.round(r.x+r.w/2),Math.round(r.y+r.h/2),c)}else em('Q','glass',Math.round(x),Math.round(y),c)},
 out:q=>[q.y,q.T,...q.b.map(r=>r.hp)],in(q,l,W){q.y=l[0];q.T=l[1];q.b.forEach((r,i)=>{r.hp=l[i+2];if(r.hp<=0&&!r.dead){r.dead=true;W.dv++}})}})}
// Mirror Gallery: shots bounce off the mirrors until they crack
room(['#93795a',[[0,900,330,450],[360,1080,210,270],[240,UP,120,860]],[[690,1170,1020,180]],[[165,840],[855,1110]]],
{init:W=>({b:[[450,780,48,300],[1902,780,48,300],[1176,840,48,330],[660,560,240,40],[1500,560,240,40]].map(a=>qRect(W,...a,{hp:9,hp0:9}))}),
 hit(W,q,r,d,em,b,x,y){const n=b?(b.mn=(b.mn||0)+1):0;r.hp-=b?b.r<5.6?.25:1:3;const c=b?b.o:-1;if(r.hp<=0){r.dead=true;W.dv++;em('Q','shatter',Math.round(r.x+r.w/2),Math.round(r.y+r.h/2),c);return false}em('Q','mirror',Math.round(x),Math.round(y),c);return!!b&&n<9},
 out:q=>q.b.map(r=>r.hp),in(q,l,W){q.b.forEach((r,i)=>{r.hp=l[i];if(r.hp<=0&&!r.dead){r.dead=true;W.dv++}})}});
// Storm Deck: the ship leans, everything slides, and a loose cannon rolls with it
room(['#a08759',[[0,900,390,450],[570,660,210,60],[690,990,90,150]],[[390,1140,1620,210],[1110,UP,180,1290]],[[195,840],[585,1080]]],
{init:W=>({c:qRect(W,1125,1056,150,84,{t:'move'}),v:0,a:0}),tick(W,q,dt){q.a=Math.sin(W.t*.72)*.16*Math.min(1,W.t/3);q.v+=(q.a*2600-q.v*.35)*dt;q.v=clamp(q.v,-900,900);let x=q.c.ox+q.v*dt;if(x<800||x>1450){x=clamp(x,800,1450);q.bang=Math.abs(q.v);q.v*=-.25}q.c.ox=x},
 feel(W,q,p,dt,em){p.vx+=q.a*(p.gr?2300:900)*dt;const c=q.c,s=Math.sign(p.x-c.x-c.w/2)||1,gap=Math.abs(p.x-c.x-c.w/2)-c.w/2-p.w/2;if(gap<12&&p.y+p.h/2>c.y+14&&p.y<c.y+c.h&&q.v*s>240&&!(p.bq>W.t)){p.bq=W.t+.6;const v=q.v;if(em){hurt(W,p,clamp(Math.abs(v)/16,14,40),q.o??-1,em);em('Q','slam',Math.round(p.x),Math.round(p.y),p.i)}p.vx=v*1.25;p.vy=-420;p.gr=null}},
 step(W,q,dt,em){for(const b of W.bullets)if(!b.st)b.vx+=q.a*1500*dt;if(q.bang>260)em('Q','clank',Math.round(q.v>0?q.c.x:q.c.x+q.c.w),Math.round(q.c.y+40),-1);q.bang=0},
 hit(W,q,r,d,em,b){if(b){q.v+=Math.sign(b.vx)*Math.min(d,120)*4.5;q.o=b.o}},
 out:q=>[q.c.ox,q.v],in(q,l){const d=l[0]-q.c.ox;q.c.ox+=Math.abs(d)>60?d:d*.4;q.v=l[1]}});
// how rules reach the match: called from step (host) and guestStep
function quirkStep(W,dt,em){const k=W.qk,q=W.q;k.tick?.(W,q,dt);if(W.frozen)return;if(k.feel)for(const p of W.players)if(p.alive)k.feel(W,q,p,dt,em);k.step?.(W,q,dt,em)}
