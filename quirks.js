'use strict';
// Rooms with one thing in them you can use against someone. Rules only; how they look is in looks.js.
// init: its state. tick: moves it along, on every screen. feel: what it does to one player (a guest runs this for themselves).
// step: what only the host decides. hit: a shot or blast landed on one of its own pieces, true sends the shot back.
// bait: a spot bots like to shoot at now and then.
// out / in: the few numbers friends need to see the same thing
const QK=[],Q0=MAPS.length;
const qRect=(W,x,y,w,h,o)=>{const r={x,y,w,h,ox:x,oy:y,t:'solid',ax:0,ay:0,per:1,dx:0,dy:0,hp:70,hp0:70,keep:1,qk:1,nb:1,...o};W.rects.push(r);W.dv++;return r};
const lampAt=q=>({x:q.x+Math.sin(q.a)*300,y:q.y-300+Math.cos(q.a)*300}),ballAt=q=>({x:1200+Math.sin(q.a)*q.L,y:150+Math.cos(q.a)*q.L}),bellAt=q=>({x:1200+Math.sin(q.a)*200,y:430});
const swingIn=(q,l,keys)=>keys.forEach((k,i)=>{const d=l[i]-q[k];q[k]=Math.abs(d)>1?l[i]:q[k]+d*.35});
const kill=(b,em)=>{b.life=0;em('k',Math.round(b.x),Math.round(b.y),b.o,0)};
// when the tunnel is over a spot, and how soon the next one comes
const TUN={per:12,at:8.6,len:2,y:842},tunnel=(x,T_)=>{const u=T_%TUN.per-(VW-x)/VW*.5;return u>TUN.at&&u<TUN.at+TUN.len};
const room=(shape,rules)=>{MAPS.push(shape);QK[MAPS.length-1]=rules};
// Three of the first fourteen stay plain: Cistern, Theatre, Rooftop
const GX=[690,1710],atAim=(W,x,y,r,f)=>{for(const b of W.bullets)if(!b.lh&&Math.hypot(b.x-x,b.y-y)<r+b.r){b.lh=1;f(b)}},dirT=(a,b)=>Math.sign(b-a)||1,throwP=(p,vx,vy)=>{p.vx=vx;p.vy=vy;p.gr=null};
// Throne Room: take it and your shots hit harder, a solid hit knocks it off
QK[0]={init:()=>({x:1200,y:530,vx:0,vy:0,o:-1,cd:0,hp:0}),out:q=>[q.x,q.y,q.o],in(q,l){q.x=l[0];q.y=l[1];q.o=l[2]},step(W,q,dt,em){q.cd-=dt;const h=q.o>=0&&P(W,q.o);
 if(h){if(!h.alive||q.hp-h.hp>28){q.o=-1;q.cd=.7;q.x=h.x;q.y=h.y-50;q.vx=rand(-420,420);q.vy=-820;em('Q','crown',Math.round(q.x),Math.round(q.y),-1)}else{q.hp=Math.max(h.hp,q.hp-6*dt);for(const b of W.bullets)if(b.o===q.o&&!b.kg){b.kg=1;b.d*=1.4;b.r*=1.18}}return}
 atAim(W,q.x,q.y,34,b=>{q.vx+=b.vx*.45;q.vy=-420});q.vy+=1900*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;if(q.x<60||q.x>VW-60){q.x=clamp(q.x,60,VW-60);q.vx*=-.5}for(const r of W.rects)if(live(r)&&r.t!=='hot'&&q.x>r.x&&q.x<r.x+r.w&&q.y+18>r.y&&q.y<r.y+40&&q.vy>0){q.y=r.y-18;q.vy=q.vy>260?-q.vy*.35:0;q.vx*=.9}if(q.y>1300){q.x=1200;q.y=480;q.vx=q.vy=0}
 if(q.cd<=0)for(const p of W.players)if(p.alive&&Math.hypot(p.x-q.x,p.y-q.y)<54+p.w*.3){q.o=p.i;q.hp=p.hp;em('Q','crown',Math.round(q.x),Math.round(q.y),p.i);break}}};
// Gatehouse: shoot a lamp and the gate falls. It slams whoever is under it down through the bridge
QK[1]={init:W=>{const b=W.rects.find(r=>r.y===780&&r.w===600);b.hung=false;b.rope=null;return{g:qRect(W,1020,280,360,240),y:520,v:0,T:0,o:-1}},bait:(W,q,p,t)=>q.y<540&&Math.abs(t.x-1200)<260&&t.y>540&&t.y<800?[p.x<1200?996:1404,470]:0,
 tick(W,q,dt){q.T-=dt;if(q.T>0){if(q.y<780){q.v+=5200*dt;q.y=Math.min(780,q.y+q.v*dt)}}else{q.v=0;q.y=Math.max(520,q.y-130*dt)}q.g.y=q.g.oy=q.y-240},
 feel(W,q,p,dt,em){if(q.T<=0||q.y>=780&&!(p.gt>W.t)||Math.abs(p.x-1200)>176+p.w/2||p.y-p.h/2>=q.y||p.y<540)return;if(!(p.gt>W.t)){p.gt=W.t+.6;if(em){hurt(W,p,46,q.o,em);em('Q','slam',Math.round(p.x),Math.round(p.y),p.i)}}p.y=q.y+p.h/2+1;p.vy=Math.max(p.vy,900);p.gr=null;p.coy=0;const u=W.rects.find(r=>live(r)&&thin(r)&&over(p,r));if(u)p.thru=u},
 step(W,q,dt,em){for(const x of[996,1404])atAim(W,x,470,40,b=>{if(q.T<=0&&q.y<560){q.T=3.2;q.o=b.o;q.v=300;q.hit=1}});if(q.hit&&q.y>=780){q.hit=0;em('Q','slamgate',1200,776,-1)}},
 out:q=>[q.y,q.T,q.v],in(q,l){q.y=l[0];q.T=l[1];q.v=l[2]}};
// Library: floating books are steps that open and shut in turns. A shot flips one
QK[3]={init:W=>({b:[[935,590,1],[1315,590,1],[560,560,0],[1690,560,0],[300,430,1],[1950,430,1]].map(([x,y,s])=>Object.assign(qRect(W,x,y,150,26,{dead:!s}),{o:s,k:s})),T:3.2}),out:q=>[q.T,...q.b.map(r=>r.o)],in(q,l,W){q.T=l[0];q.b.forEach((r,i)=>{if(r.o!==l[i+1]){r.o=l[i+1];r.dead=!r.o;W.dv++}})},tick(W,q,dt){q.T-=dt},step(W,q,dt,em){const fl=r=>{r.o=1-r.o;r.dead=!r.o;W.dv++};if(q.T<=0){q.T=3.2;q.b.forEach(fl)}for(const r of q.b){atAim(W,r.x+75,r.y+8,r.o?0:46,b=>{fl(r);em('k',Math.round(b.x),Math.round(b.y),b.o,1)})}},hit(W,q,r,d,em,b){if(b){r.o=0;r.dead=true;W.dv++}}};
// Clock Tower: shoot the clock and every shot hangs in the air, then all fly on at once
QK[4]={init:()=>({s:0,cd:0,a:0}),bait:(W,q,p)=>q.cd<=0?[740,380]:0,out:q=>[q.s,q.a,q.cd],in(q,l){if(Math.abs(q.s-l[0])>.15)q.s=l[0];q.a=l[1];q.cd=l[2]},
 tick(W,q,dt){q.cd-=dt;q.s-=dt;if(!(q.s>0))q.a+=dt;if(q.s>0){q.on=1;for(const b of W.bullets){if(b.st)continue;b.life+=dt;if(!b.hz&&(b.vx||b.vy)&&(b.age===undefined||b.age>.09))b.hz=[b.vx,b.vy,b.g];if(b.hz)b.vx=b.vy=b.g=0}}else if(q.on){q.on=0;q.go=1;for(const b of W.bullets)if(b.hz){[b.vx,b.vy,b.g]=b.hz;b.hz=0}}},
 step(W,q,dt,em){if(q.go){q.go=0;em('Q','go',740,380,-1)}

 for(const b of W.bullets)if(!b.lh&&q.cd<=0&&Math.hypot(b.x-740,b.y-380)<150){b.lh=1;q.cd=6;q.s=2.2;em('Q','stop',740,380,b.o)}}};
// Kitchen: shoot the pot and the fire roars up. Shots through the flames catch fire
QK[5]={init:()=>({h:110,T:0,a:0,v:0,cd:0}),bait:(W,q,p,t)=>q.cd<=0&&Math.abs(t.x-1200)<300?[1200,935]:0,out:q=>[q.h,q.T,q.a,q.v,q.cd],in(q,l){q.h=l[0];q.T=l[1];swingIn(q,l.slice(2),['a','v']);q.cd=l[4]},tick(W,q,dt){for(const b of W.bullets)if(!b.fi&&b.x>970&&b.x<1430&&b.y>1100-q.h&&b.y<1110){b.fi=1;if(b.s){b.d*=1.15;b.s={...b.s,burn:(b.s.burn||0)+1}}}q.T-=dt;q.h+=((q.T>0?455:110)-q.h)*Math.min(1,dt*(q.T>0?9:3));q.v+=(-q.a*30-q.v*1.6)*dt;q.a+=q.v*dt},step(W,q,dt,em){q.cd-=dt;atAim(W,1200,935,74,b=>{q.v+=clamp(b.vx/250,-4,4);if(q.cd<=0){q.cd=4.5;q.T=1.7;q.o=b.o;em('Q','whoosh',1200,900,b.o)}});
 if(q.h>240)for(const p of W.players)if(p.alive&&p.x>960&&p.x<1440&&p.y>1100-q.h&&p.y<1110&&!(p.bq>W.t)){p.bq=W.t+.5;hurt(W,p,16,q.o??-1,em);p.vy=Math.min(p.vy,-500)}}};
// Cellar: powder barrels, one sets off the next
QK[6]={init:W=>({b:[[752,980],[1582,980],[372,980],[1962,980],[60,680],[2274,680],[852,500],[1482,500]].map(([x,y])=>qRect(W,x,y,66,70,{f:0}))}),bait:(W,q,p,t)=>{const r=q.b.find(r=>!r.dead&&Math.hypot(r.x+33-t.x,r.y+35-t.y)<220&&Math.hypot(r.x+33-p.x,r.y+35-p.y)>260);return r?[r.x+33,r.y+35]:0},out:q=>q.b.map(r=>r.dead?-9:r.f),in(q,l,W){q.b.forEach((r,i)=>{r.f=l[i];if(l[i]<-8&&!r.dead){r.dead=true;W.dv++}})},step(W,q,dt,em){for(const r of q.b)if(!r.dead&&r.f>0&&(r.f=r.f-dt||-1e-6)<=0){r.dead=true;W.dv++;boom(W,r.x+33,r.y+35,215,46,r.by??-1,em);for(const p of W.players)if(p.alive&&p.i===r.by&&Math.hypot(p.x-r.x-33,p.y-r.y-35)<190){hurt(W,p,26,-1,em);p.vy-=500}}},hit(W,q,r,d,em,b){if(r.f>0)return;r.f=b?.55:.16;if(b)q.o=b.o;r.by=q.o}};
// Boathouse: a shark. Shots that land in the water make it leap there
QK[7]={init:()=>({x:690,y:1420,vy:0,st:0,k:0,w:0,cd:2.5,f:1}),bait:(W,q,p,t)=>{const x=GX.find(x=>Math.abs(t.x-x)<200);return q.st===0&&q.cd<1&&x&&p.y<1000?[x,1325]:0},out:q=>[q.x,q.y,q.st,q.f,q.vy],in(q,l){[q.x,q.y,q.st,q.f,q.vy]=l},step(W,q,dt,em){q.cd-=dt;for(const b of W.bullets)if(!b.wl&&b.y+b.vy*dt*2>W.water-14){b.wl=1;if(q.st===0&&q.cd<1.6){q.k=Math.abs(b.x-690)<Math.abs(b.x-1710)?0:1;q.lure=1;q.cd=Math.min(q.cd,0)}}
 if(q.st===0){if(!q.lure){const p=W.players.filter(p=>p.alive).sort((a,b)=>Math.min(...GX.map(x=>Math.abs(a.x-x)))-Math.min(...GX.map(x=>Math.abs(b.x-x))))[0];if(p)q.k=Math.abs(p.x-690)<Math.abs(p.x-1710)?0:1;q.near=p&&Math.abs(p.x-GX[q.k])<190}const d=GX[q.k]-q.x;q.f=Math.abs(d)>8?Math.sign(d):q.f;q.x+=clamp(d,-620*dt,620*dt);q.y=W.water+70;if(Math.abs(d)<20&&q.cd<=0&&(q.lure||q.near)){q.st=1;q.w=.5}}
 else if(q.st===1){q.w-=dt;if(q.w<=0){q.st=2;q.vy=-1720;q.hs=[];em('Q','splash',Math.round(q.x),Math.round(W.water-10),-1)}}
 else{q.vy+=2500*dt;q.y+=q.vy*dt;for(const p of W.players)if(p.alive&&!q.hs.includes(p.i)&&Math.abs(p.x-q.x)<74+p.w/2&&Math.abs(p.y-q.y)<105){q.hs.push(p.i);hurt(W,p,34,-1,em);throwP(p,dirT(q.x,p.x)*620,-620)}if(q.y>W.water+80&&q.vy>0){q.st=0;q.cd=3.4;q.lure=0;em('Q','splash',Math.round(q.x),Math.round(W.water-10),-1)}}}};
// Observatory: shoot the telescope to call a meteor on your nearest rival
QK[8]={init:()=>({m:[],cd:0}),bait:(W,q)=>q.cd<=0?[1210,590]:0,out:q=>[q.cd,...q.m.slice(0,5).flatMap(m=>[m.x,m.y,m.T])],in(q,l){q.cd=l[0];q.m=[];for(let i=1;i+2<l.length;i+=3)q.m.push({x:l[i],y:l[i+1],T:l[i+2]})},tick(W,q,dt){for(const m of q.m)m.T-=dt},step(W,q,dt,em){q.cd-=dt;atAim(W,1210,590,92,b=>{const o=P(W,b.o),p=o&&near(W,o);if(q.cd<=0&&p){q.cd=2.4;const y=ground(W,p.x,p.y);q.m.push({x:clamp(p.x,60,VW-60),y:Math.min(y,W.water-10),T:1.15,o:b.o});em('Q','switch',1300,540,b.o)}});for(const m of q.m)if(m.T<=0){boom(W,m.x,m.y-20,205,50,m.o,em);for(const p of W.players)if(p.alive&&p.i===m.o&&Math.hypot(p.x-m.x,p.y-m.y)<170){hurt(W,p,30,-1,em);p.vy-=500}}q.m=q.m.filter(m=>m.T>0)}};
// Greenhouse: a flytrap eats shots, then spits them at a rival of whoever fed it
QK[9]={init:()=>({n:0,T:0,o:-1,bite:0,s:1,cd:0}),bait:(W,q,p)=>Math.abs(p.x-1200)>160?[1200,655]:0,out:q=>[q.n,q.s,q.bite],in(q,l){[q.n,q.s,q.bite]=l},tick(W,q,dt){q.bite=Math.max(0,q.bite-dt*3)},step(W,q,dt,em){q.T-=dt;q.cd-=dt;const o=q.o>=0&&P(W,q.o),tg=o&&near(W,o,1200,660);if(tg){q.s=dirT(1200,tg.x)}
 for(const b of W.bullets)if(!b.lh&&!b.sp&&Math.hypot(b.x-1200,b.y-655)<88){b.lh=1;b.life=0;q.n+=b.r<5.6?.34:1;q.o=b.o;q.T=2.6;q.bite=1;em('Q','gulp',Math.round(b.x),Math.round(b.y),b.o)}
 if(q.n>=1&&(q.n>=6||q.T<=0)&&o&&tg&&q.cd<=0){const n=Math.min(8,q.n|0),a=Math.atan2(tg.y-655-40,tg.x-1200),k=W.nid;for(let i=0;i<n;i++)shoot(W,o,a+(i-(n-1)/2)*.075+rand(-.02,.02),{x:1200,y:640,off:70,v:1.15,d:.75});for(const b of W.bullets)if(b.id>=k)b.sp=1;q.n=0;q.cd=.8;q.bite=1.4;em('Q','spitout',1200+q.s*70,640,q.o)}
 for(const p of W.players)if(p.alive&&Math.hypot(p.x-1200,p.y-655)<78+p.w*.4&&!(p.bq>W.t)){p.bq=W.t+.8;q.bite=1.4;hurt(W,p,20,-1,em);throwP(p,dirT(1200,p.x)*700,-650)}}};
// Bathhouse: ride bubbles up. A shot pops one
QK[11]={init:()=>({b:[],T:.4}),out:q=>[0,...q.b.flatMap(u=>[u.x,u.y,u.r,u.p])],in(q,l){const o=q.b;q.b=[];for(let i=1;i+3<l.length;i+=4)q.b.push({n:o[i>>2]?.n||0,x:l[i],y:l[i+1],r:l[i+2],p:l[i+3]})},tick(W,q,dt){for(const u of q.b)u.n+=dt},feel(W,q,p,dt){for(const u of q.b)if(u.p===p.i){p.x+=(u.x-p.x)*Math.min(1,dt*14);p.y+=(u.y-p.y)*Math.min(1,dt*14);p.vx*=.8;p.vy=-215;p.gr=null}},step(W,q,dt,em){if((q.T-=dt)<=0&&q.b.length<6){q.T=rand(.8,1.5);q.b.push({x:rand(770,1630),y:1235,r:12,R:rand(56,72),p:-1,n:rand(9)})}
 for(const u of q.b){u.r+=(u.R-u.r)*dt*1.6;const p=u.p>=0&&P(W,u.p);if(p&&!p.alive)u.p=-1;u.y-=(p?215:105)*dt;u.x=clamp(u.x+Math.sin(u.n*1.7)*24*dt+(p?((p.k&R?1:0)-(p.k&L?1:0))*230*dt:0),80,VW-80);if(p){u.R=Math.max(u.R,p.w*.95);if(p.k&J&&u.n-u.at>.35){u.pop=1;p.vy=-760;p.aj=p.s.jumps}}
  else if(u.r>40)for(const z of W.players)if(z.alive&&!(z.ub>W.t)&&!q.b.some(a=>a.p===z.i)&&Math.hypot(z.x-u.x,z.y-u.y)<u.r+6){u.p=z.i;u.at=u.n;break}
  for(const b of W.bullets)if(!u.pop&&!b.st&&b.o!==u.p&&b.life>0&&Math.hypot(b.x-u.x,b.y-u.y)<u.r+b.r){u.pop=1;b.life=0}
  if(u.y<110||W.rects.some(r=>live(r)&&!thin(r)&&u.x>r.x-10&&u.x<r.x+r.w+10&&u.y-u.r*.5<r.y+r.h&&u.y>r.y)&&u.y<1190)u.pop=1;if(u.pop){if(u.p>=0)P(W,u.p).ub=W.t+.8;em('Q','pop',Math.round(u.x),Math.round(u.y),-1)}}q.b=q.b.filter(u=>!u.pop)}};
// Crypt: a ghost follows whoever fired last. Hold your fire, or block it
QK[12]={init:()=>({x:1200,y:600,vx:0,vy:0,o:-1,T:0,r:1.5,s:1}),out:q=>[q.x,q.y,q.vx,q.o,q.T,q.r,q.s],in(q,l){[q.x,q.y,q.vx,q.o,q.T,q.r,q.s]=l},step(W,q,dt,em){q.T-=dt;q.r-=dt;for(const b of W.bullets)if(b.age<.04&&!b.crumb&&!b.gh){b.gh=1;q.o=b.o;q.T=3.2}const p=q.T>0&&P(W,q.o),h=p&&p.alive&&q.r<=0?p:null,X=h?h.x:1200,Y=h?h.y:560,d=Math.hypot(X-q.x,Y-q.y)||1,v=h?285:170;q.vx+=((X-q.x)/d*Math.min(v,d*2)-q.vx)*dt*2.2;q.vy+=((Y-q.y)/d*Math.min(v,d*2)-q.vy)*dt*2.2;q.x+=q.vx*dt;q.y+=q.vy*dt;if(Math.abs(q.vx)>20)q.s=Math.sign(q.vx);
 if(q.r<=0)for(const z of W.players)if(z.alive&&Math.hypot(z.x-q.x,z.y-q.y)<56+z.w*.4){q.r=2.4;if(z.bt>0){q.vx*=-3;q.vy=-500;em('Q','switch',Math.round(q.x),Math.round(q.y),-1);break}hurt(W,z,18,-1,em);z.slow=Math.max(z.slow,1.4);q.vy=-420;em('f',Math.round(z.x),Math.round(z.y),120);break}}};
// Lantern Room: shoot the lantern and the room goes dark. Only eyes, shots and blasts show
room(['#93795a',[[150,1110,270,240],[330,810,150,60],[570,960,150,390],[870,1170,150,180],[810,720,150,60]],[[1110,900,180,450]],[[285,1050],[945,1110]]],
{bait:(W,q)=>q.dark<=0?[lampAt(q).x,lampAt(q).y]:0,init:()=>({dark:0,x:1200,y:560,a:0,v:0}),tick(W,q,dt){q.v+=(-q.a*9-q.v*.5)*dt;q.a+=q.v*dt;if(q.dark>0)q.dark-=dt},
 step(W,q,dt,em){const o=lampAt(q);for(const b of W.bullets)if(!b.lh&&Math.hypot(b.x-o.x,b.y-o.y)<62+b.r){b.lh=1;q.v+=clamp(b.vx/500,-3,3);if(q.dark<=0){q.dark=5.5;em('Q','dark',Math.round(o.x),Math.round(o.y),b.o)}}},
 out:q=>[q.a,q.v,q.dark],in(q,l){swingIn(q,l,['a','v']);q.dark=l[2]}});
// Quarry: a wrecking ball to ride. Stand on top and hold left or right to swing it, jump to get off. Or shoot it along. It hurts nobody but breaks blocks
room(['#94664a',[[150,930,180,420],[420,1110,390,240],[480,810,180,60]],[[960,1170,480,180]],[[240,870],[640,1050]]],
{bait:(W,q)=>[ballAt(q).x,ballAt(q).y],init:W=>({a:1.05,v:0,L:790,cd:0,r:qRect(W,1140,848,120,26,{t:'move'})}),
 tick(W,q,dt){q.v+=-Math.sin(q.a)*3.1*dt;q.v*=1-.035*dt;if(Math.abs(q.v)<.05&&Math.abs(q.a)<.12)q.v=.6;q.a=q.a+clamp(q.v,-2.4,2.4)*dt;if(Math.abs(q.a)>=1.25){q.a=clamp(q.a,-1.25,1.25);q.v*=-.6}const o=ballAt(q);q.r.ox=o.x-60;q.r.oy=o.y-92},
 // riders are carried by the flat top; anyone else is only nudged aside
 feel(W,q,p,dt){const o=ballAt(q);if(p.gr===q.r){const d=p.x-q.r.x-60;if(Math.abs(d)>44){p.x=q.r.x+60+Math.sign(d)*44;if(p.vx*d>0)p.vx=0}return}const dx=p.x-o.x,dy=p.y-o.y,n=Math.hypot(dx,dy)||1,R_=90+p.w*.45;if(n>=R_||dy<-70&&Math.abs(dx)<70)return;const nx=dx/n,ny=dy/n,vx=Math.cos(q.a)*q.v*q.L;p.x=clamp(o.x+nx*(R_+1),p.w/2+18,VW-18-p.w/2);if(vx*nx>0&&p.vx*Math.sign(vx)<Math.abs(vx)*.6)p.vx=clamp(vx*.6,-620,620);if(ny>.5&&p.vy<0)p.vy=0},
 hit(W,q,r,d,em,b){if(b)q.v+=clamp((b.vx*Math.cos(q.a)-b.vy*Math.sin(q.a))*b.d/900/46*.75,-1.6,1.6)},
 step(W,q,dt,em){const o=ballAt(q);q.cd-=dt;for(const p of W.players)if(p.alive&&p.gr===q.r)q.v+=((p.k&R?1:0)-(p.k&L?1:0))*1.3*dt;
  for(const b of W.bullets)if(!b.lh&&Math.hypot(b.x-o.x,b.y-o.y)<92+b.r){b.lh=1;q.v+=clamp((b.vx*Math.cos(q.a)-b.vy*Math.sin(q.a))*b.d/900/46*.75,-1.6,1.6);kill(b,em)}
  if(q.cd<0)for(const r of W.rects)if(live(r)&&(r.br||r.hung)&&Math.hypot(clamp(o.x,r.x,r.x+r.w)-o.x,clamp(o.y,r.y,r.y+r.h)-o.y)<96){q.cd=.1;if(r.rope)hurtRope(W,r,o.x<r.x+r.w/2?0:1,300,em,r.y-60);else hitCrate(W,r,400,em,o.x);q.v*=.8}},
 out:q=>[q.a,q.v],in(q,l){swingIn(q,l,['a','v'])}});
// Vault: giant scales. Weight or shots push one side down and the other rises
room(['#a08759',[[0,930,180,420],[180,840,90,510],[780,1140,180,210],[0,UP,120,950]],[[1110,1020,180,330]],[[100,870],[870,1080]]],
{init:W=>({l:qRect(W,360,760,330,42,{t:'move',nb:0}),r:qRect(W,1710,760,330,42,{t:'move',nb:0}),h:0,v:0}),tick(W,q){q.l.oy=760+q.h;q.r.oy=760-q.h},
 step(W,q,dt,em){let w=0;for(const p of W.players)if(p.alive&&p.gr){if(p.gr===q.l)w+=p.sc;if(p.gr===q.r)w-=p.sc}for(const b of W.bullets)if(!b.lh)for(const[r,s]of[[q.l,1],[q.r,-1]])if(b.x>r.x-8&&b.x<r.x+r.w+8&&b.y>r.y-24&&b.y<r.y+r.h+14){b.lh=1;q.v+=s*(b.vy>0?1:-1)*Math.min(b.d,120)*3.4;break}
  q.v=clamp(q.v+(w*520-q.h*(w?.2:1.4)-q.v*2.2)*dt,-900,900);q.h=clamp(q.h+q.v*dt,-280,280);if(Math.abs(q.h)>=280)q.v=0},
 out:q=>[q.h],in(q,l){q.h=l[0]}});
// Planetarium: a small planet with its own gravity. Shots bend around it and so do you
{const pull=(q,o,k,dt)=>{const dx=q.x-o.x,dy=q.y-o.y,d=Math.hypot(dx,dy)||1;if(d<640){const f=k*Math.min(1,(1-d/640)*1.5);o.vx+=dx/d*f*dt;o.vy+=dy/d*f*dt}return d};
room(['#7a90ff',[[0,1020,240,330],[450,1050,180,300],[270,720,150,60],[810,1230,150,120]],[[1110,900,180,450]],[[120,960],[885,1170]]],
{init:()=>({x:1200,y:610}),feel(W,q,p,dt){if(p.gr)return;const d=pull(q,p,3300,dt),R_=118+p.w*.45;if(d<R_){const nx=(p.x-q.x)/d,ny=(p.y-q.y)/d,u=p.vx*nx+p.vy*ny;p.x=q.x+nx*R_;p.y=q.y+ny*R_;if(u<0){p.vx-=1.5*u*nx;p.vy-=1.5*u*ny}p.vx+=nx*260;p.vy+=ny*260;p.aj=p.s.jumps}},
 step(W,q,dt,em){for(const b of W.bullets)if(!b.st&&pull(q,b,5200,dt)<108)kill(b,em)}})}
// Wardrobe: three pairs of doors. Walk or shoot into one and come out of its twin
room(['#c98a6a',[[0,930,480,60],[0,1230,240,120],[780,690,240,60],[630,1020,180,330],[660,UP,60,1010],[900,1200,150,150]],[[1110,1020,180,330],[1140,UP,120,1300]],[[400,870],[975,1140]]],
{init:()=>({d:[[{x:90,y:930,f:1},{x:2310,y:930,f:-1}],[{x:110,y:1230,f:1},{x:860,y:690,f:1}],[{x:2290,y:1230,f:-1},{x:1540,y:690,f:-1}]]}),
 feel(W,q,p,dt,em){if(p.dr>W.t)return;for(const D of q.d)for(const i of[0,1]){const a=D[i],b=D[1-i];if(Math.abs(p.x-a.x)<30&&p.y<a.y+4&&p.y>a.y-120){p.dr=W.t+.7;const y=b.y-p.h/2;em&&em('t',Math.round(p.x),Math.round(p.y),b.x,Math.round(y),p.i);p.x=b.x;p.y=y;p.vx=Math.abs(p.vx)*b.f+b.f*160;p.gr=null;return}}},
 step(W,q){for(const s of W.bullets)if(!(s.dr>W.t)&&!s.st)door:for(const D of q.d)for(const i of[0,1]){const a=D[i],b=D[1-i];if(Math.abs(s.x-a.x)<26&&s.y<a.y&&s.y>a.y-128){s.dr=W.t+.35;s.y=b.y-(a.y-s.y);s.x=b.x+b.f*20;s.vx=Math.abs(s.vx)*b.f;s.tr=null;s.ox=s.x;s.oy=s.y;break door}}}});
// Foundry: belts drag everyone toward the fire. Shoot the switch to turn them round
room(['#94664a',[[0,870,210,480],[600,750,240,60]],[[390,1110,570,240,'solid',0,0,1,1],[1440,1110,570,240,'solid',0,0,1,1],[960,1230,480,120],[966,1210,468,20,'hot'],[1050,900,300,48]],[[80,810],[560,1050]]],
{init:W=>{const r=W.rects.filter(r=>r.keep&&r.w===570);return{l:r[0],r:r[1],d:1,w:0,x:1200,y:800,cd:0}},bait:(W,q)=>q.cd<=0?[q.x,q.y]:0,tick(W,q,dt){q.w+=q.d*240*dt},
 feel(W,q,p,dt){if(p.gr===q.l||p.gr===q.r)p.x+=(p.gr===q.l?1:-1)*q.d*235*dt},
 step(W,q,dt,em){q.cd-=dt;for(const b of W.bullets)if(!b.lh&&Math.hypot(b.x-q.x,b.y-q.y)<44+b.r){b.lh=1;if(q.cd<=0){q.cd=.4;q.d*=-1;em('Q','switch',q.x,q.y,b.o)}}},
 out:q=>[q.d],in(q,l){q.d=l[0]}});
// Bell Tower: shoot the bell. The ring throws everyone back, turns shots round and cracks blocks
{const push_=(q,p)=>{const o=bellAt(q),dx=p.x-o.x,dy=p.y-o.y,d=Math.hypot(dx,dy)||1;if(d<860){const f=1-d/980;p.vx+=dx/d*1500*f;p.vy+=dy/d*500*f-430*f;p.gr=null}};
room(['#9cc4c0',[[0,1080,270,270],[480,900,150,450],[270,690,180,60],[750,1140,180,210]],[[1110,990,180,360]],[[135,1020],[840,1080]]],
{bait:(W,q,p,t)=>q.cd<=0?[bellAt(q).x,430]:0,init:()=>({a:0,v:0,w:0,cd:0,n:0}),tick(W,q,dt){q.v+=(-q.a*16-q.v*.9)*dt;q.a+=q.v*dt;q.cd-=dt;q.w=Math.max(0,q.w-dt*1.7)},
 step(W,q,dt,em){const o=bellAt(q);for(const b of W.bullets)if(!b.lh&&Math.abs(b.x-o.x)<125&&Math.abs(b.y-o.y)<130){b.lh=1;q.v+=clamp(b.vx/420,-2.6,2.6);b.life=0;if(q.cd<=0){q.cd=1.1;q.w=1;em('Q','bell',Math.round(o.x),o.y,b.o);for(const p of W.players)if(p.alive)push_(q,p);
   for(const z of W.bullets)if(z!==b&&!z.st){const dx=z.x-o.x,dy=z.y-o.y,d=Math.hypot(dx,dy)||1;if(d<700){const v=Math.hypot(z.vx,z.vy);z.vx=dx/d*v;z.vy=dy/d*v}}for(const r of W.rects)if(r.br&&live(r)&&Math.hypot(r.x+30-o.x,r.y+30-o.y)<760)hitCrate(W,r,46,em,o.x)}}},
 out:q=>[q.a,q.v,q.w],in(q,l){swingIn(q,l,['a','v']);q.w=l[2]}})}
// Wind Shaft: two gusts take turns. Ride one up, or bend your shots through it
{const X=[590,1810],lift=(q,o,k0,dt)=>{for(const i of[0,1])if(Math.abs(o.x-X[i])<190)o.vy-=k0*q.k[i]*dt*(o.y>200?1:.3)};
room(['#a8c88a',[[0,1020,300,330],[270,570,210,60],[840,780,210,60]],[[840,1110,720,240],[1110,540,180,60]],[[150,960],[1010,1050]]],
{init:()=>({k:[1,0]}),tick(W,q,dt){const on=W.t%7<3.5?0:1;for(const i of[0,1])q.k[i]+=((i===on?1:0)-q.k[i])*Math.min(1,dt*3)},
 feel(W,q,p,dt){lift(q,p,3900,dt);p.vy=Math.max(p.vy,-1500);for(const i of[0,1])if(Math.abs(p.x-X[i])<190){if(q.k[i]>.5&&p.vy<-900)p.vy=-900;if(p.y>1240&&p.vy>0)p.vy*=1-6*dt}},step(W,q,dt){for(const b of W.bullets)if(!b.st)lift(q,b,3400,dt)}})}
// Night Train: tunnels sweep the roofs. Get inside before one comes
room(['#8f86a8',[[78,1170,762,180],[180,870,540,60],[390,930,120,240]],[[930,1170,540,180],[960,870,480,60],[1140,930,120,240]],[[240,1110],[690,1110]]],
{init:()=>({}),feel(W,q,p,dt,em){if(p.y-p.h/2>TUN.y||!tunnel(p.x,W.t))return;if(!(p.tn>W.t)){p.tn=W.t+2.6;p.vx-=700;if(em){hurt(W,p,24,-1,em);em('Q','slam',Math.round(p.x),Math.round(p.y),p.i)}}if(p.gr&&thin(p.gr)){p.thru=p.gr;p.gr=null;p.coy=0;p.y+=4}p.vy=Math.max(p.vy,900)},
 step(W,q,dt,em){for(const b of W.bullets)if(b.y<TUN.y&&tunnel(b.x,W.t))kill(b,em)}});
// Ice House: slippery floors, and ice that shots melt away. Fire melts it three times as fast
room(['#7a90ff',[[0,960,240,390],[390,990,150,360],[510,780,240,60],[690,1170,270,180],[840,UP,90,1000]],[[1110,1170,180,180]],[[120,900],[750,1110]]],
{ice:1,init:W=>({b:[[840,960,120,210],[1440,960,120,210],[1110,780,180,390]].map(a=>qRect(W,...a))}),
 cut(W,q,r,h){if(r.dead)return;r.y=r.y+r.h-h;r.h=h;r.oy=r.y;W.dv++;if(h<=24)r.dead=true},
 hit(W,q,r,d,em,b,x,y){const f=b&&(b.s.burn||b.s.pud)?3:1,h=Math.max(20,r.h-Math.min(90,d*.55*f));QK[W.mi].cut(W,q,r,h);em('Q',r.dead?'shatter':'melt',Math.round(clamp(x,r.x,r.x+r.w)),Math.round(Math.max(y,r.y)),b?b.o:-1)},
 out:q=>q.b.map(r=>r.dead?0:r.h),in(q,l,W){q.b.forEach((r,i)=>{if(!r.dead&&Math.abs(l[i]-r.h)>.5)QK[W.mi].cut(W,q,r,l[i])})}});
// Aquarium: break a tank and its water floods the room. You float, and shots slow down
{const wet=(q,y)=>clamp((y-q.y)/60,0,1);
room(['#9cc4c0',[[0,990,270,360],[600,1200,240,150],[720,660,210,60],[390,1080,120,270],[900,1200,150,150]],[[1110,900,180,450],[1020,UP,360,660]],[[135,930],[975,1140]]],
{init:W=>({y:VH+60,T:0,b:[[630,960,180,240],[1590,960,180,240],[1020,260,360,280]].map(a=>qRect(W,...a,{hp:130,hp0:130,tank:1}))}),
 tick(W,q,dt){q.T-=dt;const n=q.b.filter(r=>r.dead).length,to=n&&q.T>0?[0,1080,930,800][n]:VH+60;q.y+=clamp(to-q.y,-420*dt,70*dt)},
 feel(W,q,p,dt){const k=wet(q,p.y);if(!k)return;p.vy-=2350*k*dt;p.vy*=1-2.6*k*dt;p.vx*=1-.8*k*dt;p.aj=Math.max(p.aj,1)},
 step(W,q,dt){for(const b of W.bullets)if(!b.st){const k=wet(q,b.y);if(k){const f=1-1.9*k*dt;b.vx*=f;b.vy*=f;b.vy-=b.g*.6*k*dt}}},
 hit(W,q,r,d,em,b,x,y){r.hp-=d;const c=b?b.o:-1;if(r.hp<=0){r.dead=true;W.dv++;q.T=9;em('Q','flood',Math.round(r.x+r.w/2),Math.round(r.y+r.h/2),c)}else em('Q','glass',Math.round(x),Math.round(y),c)},
 out:q=>[q.y,q.T,...q.b.map(r=>r.hp)],in(q,l,W){q.y=l[0];q.T=l[1];q.b.forEach((r,i)=>{r.hp=l[i+2];if(r.hp<=0&&!r.dead){r.dead=true;W.dv++}})}})}
// Mirror Gallery: shots bounce off the mirrors until they crack
room(['#93795a',[[0,900,240,450],[390,1080,150,270],[720,1170,240,180],[240,UP,120,860]],[[1080,1170,240,180]],[[120,840],[840,1110]]],
{init:W=>({b:[[450,780,48,300],[1902,780,48,300],[1176,840,48,330],[660,560,240,40],[1500,560,240,40]].map(a=>qRect(W,...a,{hp:9,hp0:9}))}),
 hit(W,q,r,d,em,b,x,y){const n=b?(b.mn=(b.mn||0)+1):0;r.hp-=b?b.r<5.6?.25:1:3;const c=b?b.o:-1;if(r.hp<=0){r.dead=true;W.dv++;em('Q','shatter',Math.round(r.x+r.w/2),Math.round(r.y+r.h/2),c);return false}em('Q','mirror',Math.round(x),Math.round(y),c);return!!b&&n<9},
 out:q=>q.b.map(r=>r.hp),in(q,l,W){q.b.forEach((r,i)=>{r.hp=l[i];if(r.hp<=0&&!r.dead){r.dead=true;W.dv++}})}});
// Storm Deck: the ship leans, everything slides, and a loose cannon rolls with it
room(['#a08759',[[150,900,210,450],[480,870,150,480],[570,660,210,60]],[[750,1140,900,210],[1110,UP,180,1290]],[[255,840],[800,1080]]],
{init:W=>({c:qRect(W,1125,1056,150,84,{t:'move'}),v:0,a:0}),tick(W,q,dt){q.a=Math.sin(W.t*.72)*.16*Math.min(1,W.t/3);q.v+=(q.a*2600-q.v*.35)*dt;q.v=clamp(q.v,-900,900);let x=q.c.ox+q.v*dt;if(x<800||x>1450){x=clamp(x,800,1450);q.bang=Math.abs(q.v);q.v*=-.25}q.c.ox=x},
 feel(W,q,p,dt,em){p.vx+=q.a*(p.gr?2300:900)*dt;const c=q.c,s=Math.sign(p.x-c.x-c.w/2)||1,gap=Math.abs(p.x-c.x-c.w/2)-c.w/2-p.w/2;if(gap<12&&p.y+p.h/2>c.y+14&&p.y<c.y+c.h&&q.v*s>240&&!(p.bq>W.t)){p.bq=W.t+.6;const v=q.v;if(em){hurt(W,p,clamp(Math.abs(v)/16,14,40),q.o??-1,em);em('Q','slam',Math.round(p.x),Math.round(p.y),p.i)}p.vx=v*1.25;p.vy=-420;p.gr=null}},
 step(W,q,dt,em){for(const b of W.bullets)if(!b.st)b.vx+=q.a*1500*dt;if(q.bang>260)em('Q','clank',Math.round(q.v>0?q.c.x:q.c.x+q.c.w),Math.round(q.c.y+40),-1);q.bang=0},
 hit(W,q,r,d,em,b){if(b){q.v+=Math.sign(b.vx)*Math.min(d,120)*4.5;q.o=b.o}},
 out:q=>[q.c.ox,q.v],in(q,l){const d=l[0]-q.c.ox;q.c.ox+=Math.abs(d)>60?d:d*.4;q.v=l[1]}});
// how rules reach the match: called from step (host) and guestStep
function quirkStep(W,dt,em){const k=W.qk,q=W.q;k.tick?.(W,q,dt);if(W.frozen)return;if(k.feel)for(const p of W.players)if(p.alive)k.feel(W,q,p,dt,em);k.step?.(W,q,dt,em)}
