'use strict';
// World and rules. The host runs this in full; guests reuse movePlayer to predict themselves.
let VW=2400,VH=1350;const UW=1600,UH=900,L=1,R=2,J=4,F=16,B=32,DT=1/60;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,rand=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
// Arenas. Rules for every one: a single idea; built on a 30 unit grid; everything stands on the ground,
// hangs from above or grows out of a wall, and only lifts move; no starting spot sees another;
// high ground is exposed; every ledge has two ways up (one jump climbs 230, two climb 425).
// [wall colour, mirrored pieces, centre pieces, starting spots (mirrored)]  piece = x,y,w,h,type,moveX,moveY,seconds
const UP=-400,MAPS=[
// Ziggurat: hold the summit, but its roof only shelters you from above
['#93795a',[[210,1110,270,240],[450,960,120,60],[600,930,180,420],[810,780,150,60]],[[960,1050,480,300],[1050,570,300,480],[960,UP,480,700]],[[330,1050],[690,870]]],
// Gate: two towers, one doorway. Whoever crosses is seen from both ends
['#94664a',[[420,630,240,720],[0,870,210,480],[660,810,150,60,'solid',0,0,1,1],[870,1170,180,180]],[[900,780,600,60,'solid',0,0,1,1],[1020,UP,360,940]],[[540,570],[105,810]]],
// Shaft: a wide mouth and a narrow floor. Falling in is easy, staying alive there is not
['#857a69',[[0,630,240,720],[390,840,180,510],[780,UP,90,1200],[690,1080,180,270]],[[1110,960,180,390],[1140,UP,120,1000]],[[120,570],[780,1020]]],
// Colonnade: columns break every long shot, their tops give it back
['#a08759',[[150,1110,300,240],[330,870,120,240],[630,1110,360,240],[870,690,120,420],[600,UP,120,820],[0,690,180,60]],[[1110,900,180,450],[1080,UP,240,800]],[[240,1050],[720,1050]]],
// Counterweight: the only crossing rises and falls
['#93795a',[[0,870,420,480],[600,630,120,720],[720,1020,180,60],[300,660,120,210],[240,UP,120,840]],[[1050,930,300,48,'move',0,180,6],[1110,UP,180,1020]],[[150,810],[660,570]]],
// Hearth: the shortest way through is on fire, the safe way is over the top
['#94664a',[[240,1110,240,240],[630,870,180,480],[0,780,270,60]],[[930,1110,540,240],[960,1092,480,18,'hot'],[1140,UP,120,1240],[870,600,660,60]],[[300,1050],[750,810]]],
// Barricade: cover that does not last
['#857a69',[[0,750,210,600],[330,1050,180,300],[660,1050,240,300],[660,960,90,90,'crate'],[660,870,90,90,'crate'],[780,UP,60,1010],[780,570,210,60]],[[1080,1050,240,300],[1110,960,90,90,'crate'],[1200,960,90,90,'crate'],[1155,870,90,90,'crate'],[1110,UP,180,1120]],[[165,690],[860,990]]],
// Ferry: one deck slides between two cliffs and a stone in the middle
['#a08759',[[0,780,210,570],[330,900,180,450],[660,UP,90,800],[870,1200,150,150]],[[1050,870,300,48,'move',480,0,9],[1110,1050,180,300],[1140,UP,120,1150]],[[105,720],[945,1140]]],
// Dome: a ring of ledges round one pier. The higher you climb the fewer places there are to hide
['#7a90ff',[[0,960,270,390],[510,930,120,420],[330,690,150,60],[750,630,180,60],[810,1110,150,240]],[[1110,840,180,510],[1140,UP,120,780]],[[135,900],[885,1050]]],
// Bounce: two springy caps throw you over everything, in plain sight of everyone
['#a8c88a',[[0,1050,240,300],[510,1200,180,60,'pad'],[270,720,210,60],[780,960,120,390],[600,UP,60,1040],[960,1200,150,150]],[[1110,780,180,570]],[[120,990],[1030,1140]]],
// Two floors: fight on the boards, or fall through them and fight underneath
['#c98a6a',[[0,1050,300,300],[450,840,120,510],[0,630,240,60],[690,870,300,60],[780,1200,180,150]],[[1110,780,180,570],[1080,UP,240,760]],[[150,990],[840,810]]],
// Basin: easy to slide into the pool, and everyone on the rim can see you there
['#9cc4c0',[[0,900,270,450],[420,960,180,390],[690,690,180,60],[360,UP,90,1020],[810,1230,210,120]],[[1110,1020,180,330],[1050,810,300,60],[1140,UP,120,1060]],[[135,840],[915,1170]]],
// Crypt: stone islands under a stepped vault. The tomb in the middle is the only safe cover
['#8f86a8',[[0,930,270,420],[390,960,150,390],[630,720,180,60],[750,1170,150,180],[0,UP,240,820],[240,UP,240,640]],[[1110,840,180,510]],[[135,870],[825,1110]]],
// Open sky: nothing above you, long gaps below, and one chimney each
['#5f86ff',[[130,1020,290,330],[420,840,300,510],[510,630,90,210]],[[900,960,600,390],[1110,720,180,240]],[[230,960],[660,780]]],
];
// rooms with no walls at the sides. Past the edge you are hurt and thrown back in, unless you block: then it only throws you
const OPEN=new Set([13,15,22,26]);
// some rooms have a wide version, used only when three or four play. Same scale, a quarter more room each way
const BIG={
2:{w:3000,h:1690,m:[0,[[0,900,270,790],[420,1110,180,580],[990,UP,90,1400],[750,1380,210,310],[1110,1230,150,460]],[[1410,1080,180,610],[1440,UP,120,1310]],[[135,840],[855,1320]]]},
10:{w:3000,h:1690,m:[0,[[0,1350,330,340],[480,1140,150,550],[0,900,270,60],[840,1140,330,60],[930,1470,210,220]],[[1410,1020,180,670],[1350,UP,300,900]],[[165,1290],[1000,1080]]]},
13:{w:3000,h:1690,m:[0,[[150,1290,270,400],[600,1080,240,610],[660,900,90,180],[990,1350,150,340],[1050,870,180,60]],[[1380,1200,240,490],[1440,960,120,240]],[[285,1230],[795,1020]]]}};
const fit=W=>{const b=W&&W.big;VW=b?b.w:2400;VH=b?b.h:1350};
const count=ids=>{const c={};for(const i of ids)c[i]=(c[i]||0)+1;return c};
// all 24 ways four players can fill the four starting spots (0 and 2 are on the left, 1 and 3 on the right)
const PERMS=(()=>{const o=[],go=(a,l)=>l.length?l.forEach((x,i)=>go([...a,x],l.filter((_,j)=>j!==i))):o.push(a);go([],[0,1,2,3]);return o})();
// Block corners, pillar caps and thin floors are made of bricks that break off. What is left always joins up,
// so a room stays playable with every brick gone. A brick with nothing solid beside it falls too.
// par is the unbroken block a brick came from: while it is whole, everything treats it as one piece
function bricks(rects){const src=rects.slice(),meet=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;for(const r of src){if(r.t!=='solid'||r.y<=300||r.keep)continue;const others=src.filter(q=>q!==r&&q.t!=='crate'&&q.t!=='move'),cells=[],free=(x,y,w,h)=>x>=18&&x+w<=VW-18&&!others.some(q=>meet({x:x-1,y:y-1,w:w+2,h:h+1},q));
  const thin_=r.h<=60;if(thin_){if(others.every(q=>!meet({x:r.x-2,y:r.y-1,w:r.w+4,h:r.h+2},q)))continue;const n=Math.round(r.w/60),w=r.w/n;for(let i=0;i<n;i++){const x=r.x+i*w;if(!others.some(q=>meet({x:x+1,y:r.y-1,w:w-2,h:r.h+2},q)))cells.push([x,r.y,w,r.h])}}
  else if(r.w<240){const n=Math.max(2,Math.round(r.w/60)),w=r.w/n;if(r.h>=180)for(let i=0;i<n;i++)if(free(r.x+i*w,r.y,w,60))cells.push([r.x+i*w,r.y,w,60])}
  else for(const s of[0,1])for(const[i,j]of r.h>=180?[[0,0],[1,0],[0,1]]:[[0,0]]){const x=s?r.x+r.w-60*(i+1):r.x+60*i,y=r.y+60*j;if(i===1&&!cells.some(c=>c[1]===r.y&&Math.abs(c[0]-x)===60))continue;if(j===1&&!cells.some(c=>c[0]===x&&c[1]===r.y))continue;if(j?!others.some(q=>meet({x:x-1,y:y+1,w:62,h:58},q))&&x>=18&&x+60<=VW-18:free(x,y,60,60))cells.push([x,y,60,60])}
  if(!cells.length)continue;
  // what is left of the block, cut into rows
  const par={...r,whole:true},at=rects.indexOf(r),piece=(x,y,w,h,o)=>({...r,x,y,w,h,ox:x,oy:y,par,fat:!thin_,...o}),out=cells.map(c=>piece(...c,{br:1,hp:90,hp0:90})),ys=[...new Set([r.y,r.y+r.h,...cells.flatMap(c=>[c[1],c[1]+c[3]])])].sort((a,b)=>a-b);
  for(let i=0;i<ys.length-1;i++){const y=ys[i],h=ys[i+1]-y;let sp=[[r.x,r.x+r.w]];for(const c of cells)if(c[1]<=y&&c[1]+c[3]>y)sp=sp.flatMap(([l,q])=>[[l,Math.min(q,c[0])],[Math.max(l,c[0]+c[2]),q]].filter(z=>z[1]-z[0]>.5));for(const[l,q]of sp)out.push(piece(l,y,q-l,h))}
  par.n=out.length;rects.splice(at,1,...out)}}
// the parts of a block you can stand on
const topsOf=(a,rects)=>{let sp=[[a.x,a.x+a.w]];for(const b of rects)if(b!==a&&b.t==='solid'&&!b.dead&&b.par!==a&&b.y<a.y&&b.y+b.h>=a.y)sp=sp.flatMap(([l,q])=>[[l,Math.min(q,b.x)],[Math.max(l,b.x+b.w),q]].filter(z=>z[1]-z[0]>1));return sp};
// everything solid right now, with unbroken blocks as one piece. Worked out again only when something breaks
function solids(W){if(W.sol&&W.solv===W.dv)return W.sol;W.solv=W.dv;const o=[],full=[];for(const r of W.rects)if(r.par&&r.dead)r.par.whole=false;for(const r of W.rects){if(r.dead)continue;const q=r.par&&r.par.whole?r.par:r;if(!o.includes(q))o.push(q)}for(const r of o)if(r.t==='solid'||r.t==='pad')r.tops=topsOf(r,o);return W.sol=o}
const same=(r,q)=>r===q||!!(q&&r.par&&r.par===q.par);
function newWorld(mi,seats,teams,rot=0){const big=seats.filter(Boolean).length>2?BIG[mi]:0;fit({big});const m=big?big.m:MAPS[mi],mk=a=>({x:a[0],y:a[1],w:a[2],h:a[3],ox:a[0],oy:a[1],t:a[4]||'solid',ax:a[5]||0,ay:a[6]||0,per:a[7]||1,keep:a[8],dx:0,dy:0,hp:70});
 const rects=[];for(const a of m[1]){rects.push(mk(a));const b=a.slice();b[0]=VW-a[0]-a[2];if(b[5])b[5]=-b[5];rects.push(mk(b))}for(const a of m[2])rects.push(mk(a));
 bricks(rects);
 // ledges on ropes can be shot down. They are whole again next round
 for(const r of rects)if(r.t==='solid'&&r.y>300&&r.h<=60&&!r.par&&!rects.some(q=>q!==r&&(Math.abs(q.x+q.w-r.x)<2||Math.abs(r.x+r.w-q.x)<2||q.x<r.x+r.w&&q.x+q.w>r.x)&&q.y<=r.y&&q.y+q.h>=r.y)&&!rects.some(q=>q!==r&&q.x<r.x+r.w&&q.x+q.w>r.x&&Math.abs(q.y-r.y-r.h)<2))r.hung=true;for(const r of rects)if(r.t==='move')r.ax?r.hung=true:r.rail=true;for(const r of rects)if(r.hung)r.rope=[110,110];
 const sp=[m[3][0],[VW-m[3][0][0],m[3][0][1]],m[3][1],[VW-m[3][1][0],m[3][1][1]]],order=PERMS[(rot|0)%24]||PERMS[0];
 const W={mi,big,open:OPEN.has(mi),dv:0,t:0,rects,sp,bullets:[],players:[],zones:[],water:VH-20,ts:1,ev:[],nid:1,teams,frozen:true};
 seats.forEach((s,i)=>{if(!s)return;const st=statsOf(s.parts),q=sp[order[i]],sc=Math.min(2.5,st.size*clamp(1+(st.hp-100)*.0009,.9,1.5));
  W.players.push({i,x:q[0],y:q[1],vx:0,vy:0,aim:q[0]<VW/2?0:Math.PI,w:46*sc,h:54*sc,sc,s:st,hp:st.hp,ammo:st.ammo,re:0,ft:0,idle:0,bt:0,bc:0,gr:null,coy:0,jb:0,aj:st.jumps,wall:0,wt:0,slow:0,burn:0,burnT:0,burnBy:-1,dmgT:9,rev:st.revive,alive:true,k:0,pk:0,latch:0,seq:0,bot:s.bot,ai:{e:0,d:1,t:0,seen:new Set()},v:null,parts:s.parts,cnt:count(s.parts),full:true,combo:0,wu:0,et:0,en:0,tc:0,oc:{}})});
 if(typeof QK!=='undefined'&&(W.qk=QK[mi]))W.q=W.qk.init(W);return W}
const P=(W,i)=>W.players.find(p=>p.i===i);
const team=(W,i)=>W.teams?i%2:i,foe=(W,a,b)=>team(W,a)!==team(W,b);
const live=r=>!r.dead;
// a cut rope lets that end go: the ledge sinks for a moment, carrying whoever is on it, then swings away
const ropeX=(r,i)=>i?r.x+r.w-26:r.x+26,DROP=.42;
function hurtRope(W,r,i,d,em,y){if(W.frozen||!r.rope||r.rope[i]<=0)return;r.rope[i]-=d;const n=W.rects.indexOf(r);if(r.rope[i]>0)return em('y',n,i,Math.round(r.rope[i]),Math.round(y));em('n',n,i,Math.round(y));letGo(W,r)}
function letGo(W,r){if(r.dead||r.tipT!==undefined)return;r.t='solid';r.tipT=W.t;r.y1=r.y;r.dx=0;W.dv++}
function moveRects(W,t){for(const r of W.rects)if(r.tipT!==undefined&&!r.dead){const q=Math.max(0,t-r.tipT),y=r.y1+520*q*q;r.dy=y-r.y;r.y=y;if(q>DROP){r.dead=true;W.dv++}}
 for(const r of W.rects)if(r.t==='move'){const s=Math.sin(t/r.per*Math.PI*2),nx=r.ox+r.ax*s,ny=r.oy+r.ay*s;r.dx=nx-r.x;r.dy=ny-r.y;r.x=nx;r.y=ny}}
const over=(p,r)=>p.x+p.w/2>r.x&&p.x-p.w/2<r.x+r.w&&p.y+p.h/2>r.y&&p.y-p.h/2<r.y+r.h;
// a springy cap: land on it and it throws you, higher if you hold jump
function fling(p,r,emit){p.vy=-1374;p.gr=null;p.coy=0;p.jt=0;p.aj=p.s.jumps;p.wj=0;emit&&emit('u',p.i,Math.round(r.x+r.w/2),r.y)}
const thin=r=>r.h<=60&&!r.fat&&(r.t==='solid'||r.t==='move'); // ledges a gate or tunnel can knock you through
// a wall gives you two jumps, then your grip is gone until you land. Climbing forever is over
const WJ=2;
function movePlayer(W,p,dt,emit){if(p.sure){const e=p.eb;p.im=[p.x-e[0],p.y-e[1],p.vx-e[2],p.vy-e[3]]}const s=p.s,k=p.k,press=k&~p.pk,rg=(s.rage&&p.hp<s.hp*.5?1+.5*s.rage:1)*(p.frT>0?1.25+.1*s.frenzy:1),sl=p.slow>0?.5:1;
 if(p.gr&&live(p.gr)&&(p.gr.t==='move'||p.gr.tipT!==undefined)){p.x+=p.gr.dx;p.y+=p.gr.dy}
 const dir=(k&R?1:0)-(k&L?1:0),mx=s.speed*rg*sl,ice=!!(W.qk&&W.qk.ice&&p.gr),ac=(p.gr?ice?1150:5200:3400)*dt;
 if(p.wt>0)p.wt-=dt;
 if(dir&&!ice&&p.wt<=0&&Math.abs(p.vx)<=mx*1.2&&p.vx*dir<mx*(p.gr?.6:.3))p.vx=dir*mx*(p.gr?.6:.3);
 if(dir&&p.wt<=0){const tv=dir*mx;if(Math.abs(p.vx)<mx||Math.sign(p.vx)!==dir)p.vx+=clamp(tv-p.vx,-ac,ac);else p.vx+=clamp(tv-p.vx,-ac*.25,ac*.25)}
 else if(!dir){const f=ac*(Math.abs(p.vx)>mx*1.2?(p.gr?.55:.2):(p.gr?1.5:.75));p.vx-=clamp(p.vx,-f,f)}
 if(press&J)p.jb=.12;else p.jb-=dt;
 p.coy=p.gr?.09:p.coy-dt;
 if(p.jb>0){let ok=0;if(p.coy>0){p.vy=-s.jump;ok=1}else if(p.wall&&(p.wj||0)<WJ+3*s.cling){p.vy=-s.jump*(p.wj?.82:.95);p.vx=-p.wall*460;p.wt=.13;p.wj=(p.wj||0)+1;ok=1}else if(p.aj>0){p.vy=-s.jump*.92;p.aj--;ok=2}
  if(ok){p.jt=.13;p.jb=0;p.coy=0;p.gr=null;emit&&emit('j',p.i,ok-1)}}
 // let go early and the jump stays low
 if(p.jt>0){p.jt-=dt;if(!(k&J)){if(p.vy<-200)p.vy*=1-.5*Math.min(1,p.jt/.1);p.jt=0}}
 p.vy+=s.grav*(p.vy<0?(k&J)?2200:3000:3225)*dt; // quick off the ground, short hang, heavy fall. Same height as ever
 if(p.wall&&dir===p.wall){const left=(p.wj||0)<WJ+3*s.cling,m=left?s.cling?0:170:520;if(p.vy>m)p.vy=m}
 if(s.glide&&(k&J)&&p.vy>0&&!p.gr)p.vy=Math.min(p.vy,Math.max(70,190-50*s.glide));
 p.vy=clamp(p.vy,-1900,1600);p.vx=clamp(p.vx,-1800,1800); // whatever threw you, never fast enough to pass through a wall
 p.x+=p.vx*dt;p.wall=0;
 for(const r of W.rects)if(live(r)&&!same(r,p.thru)&&r.t!=='hot'&&over(p,r)){if(p.y+p.h/2-r.y<9){p.y=r.y-p.h/2;continue}
  if(p.x<r.x+r.w/2){p.x=r.x-p.w/2;p.wall=1}else{p.x=r.x+r.w+p.w/2;p.wall=-1}if(p.vx*p.wall>0)p.vx=0}
 if(OPEN.has(W.mi)&&W.water<9000){const e=p.x<-20?-1:p.x>VW+20?1:0;if(e){p.x=e<0?-20:VW+20;p.vx=-e*980;p.vy=Math.min(p.vy,p.bt>0?-1180:-760);p.wt=.3;p.gr=null;p.aj=s.jumps;p.wj=0;emit&&emit('E',e)}}
 else{if(p.x<p.w/2+18){p.x=p.w/2+18;p.wall=-1;if(p.vx<0)p.vx=0}if(p.x>VW-18-p.w/2){p.x=VW-18-p.w/2;p.wall=1;if(p.vx>0)p.vx=0}}if(p.y<70){p.wall=0;if(p.y<-60){p.y=-60;if(p.vy<0)p.vy=0}}
 const wasG=p.gr,vy=p.vy;p.y+=p.vy*dt;p.gr=null;
 for(const r of W.rects)if(live(r)&&!same(r,p.thru)&&r.t!=='hot'&&over(p,r)){if(r.y<=-400&&p.y<r.y+r.h-p.h){p.x=r.x>=200&&(r.x+r.w>VW-200||p.x<r.x+r.w/2)?r.x-p.w/2-1:r.x+r.w+p.w/2+1;continue}if(p.y<r.y+r.h/2){p.y=r.y-p.h/2;if(r.t==='pad'){fling(p,r,emit);continue}p.gr=r;p.aj=s.jumps;p.wj=0;if(p.vy>0)p.vy=0}else{p.y=r.y+r.h+p.h/2;if(p.vy<0)p.vy=0}}
 if(!p.gr&&p.vy>=0)for(const r of W.rects)if(live(r)&&!same(r,p.thru)&&r.t!=='hot'&&Math.abs(p.y+p.h/2-r.y)<3&&p.x+p.w/2>r.x&&p.x-p.w/2<r.x+r.w){if(r.t==='pad'){fling(p,r,emit);break}p.gr=r;p.y=r.y-p.h/2;p.aj=s.jumps;p.wj=0;p.vy=0}
 if(p.gr&&!wasG&&vy>260)emit&&emit('l',p.i,Math.round(vy));
 if(p.thru&&!over(p,p.thru)&&!(p.thru.par&&W.rects.some(r=>live(r)&&r.par===p.thru.par&&over(p,r))))p.thru=null;
 p.pk=k;if(p.sure)p.eb=[p.x,p.y,p.vx,p.vy]}
function shoot(W,p,a,o={}){if(W.bullets.length>150)return;const s=p.s,m=o.m||1,q=.72+.28*Math.sqrt(m);W.bullets.push({id:W.nid++,o:p.i,x:(o.x??p.x)+Math.cos(a)*(o.off??30)*p.sc,y:(o.y??p.y)+Math.sin(a)*(o.off??30)*p.sc-2,vx:Math.cos(a)*s.bspd*(o.v||1),vy:Math.sin(a)*s.bspd*(o.v||1),g:s.bgrav,r:clamp(s.brad*(o.r||1)*(.6+s.dmg/90)*q,3.5,26),d:s.dmg*(o.d||1)*m,b:s.bounce,pi:s.pierce,th:s.thru,hs:[],life:s.short?(470+rand(130))/(s.bspd*(o.v||1)):4.5,age:0,fly:0,crumb:o.crumb||0,cu:o.x===undefined?p.lag||0:0,s})}
// Nobody goes from full to gone in a blink by accident. Hits landing close together count in full up to 55% of your health,
// then at a third strength, so only a build made for it (a shot worth 1.9 times your health) drops you at once
function soften(p,d){const room=Math.max(0,p.s.hp*.55-(p.bst||0)),v=Math.min(d,room)+Math.max(0,d-room)*.33;p.bst=(p.bst||0)+v;return v}
function hurt(W,p,d,by,em,o={}){if(!p.alive||W.over>0)return false;if(p.bt>0&&!o.raw)return false;
 if(p.s.bub&&!(p.bubT>0)&&!o.raw&&!o.dot){p.bubT=Math.max(2.5,8-1.5*p.s.bub);em('o',p.i);return false}
 if(p.mkT>0&&!o.raw)d*=p.mkA||1.25;
 const A_=by>=0&&by!==p.i?P(W,by):null,far=A_?Math.hypot(A_.x-p.x,A_.y-p.y):1e9;if(p.s.tough&&far<330&&!o.raw)d*=Math.max(.45,1-.3*p.s.tough);
 if(A_&&A_.alive&&far<380&&!o.dot&&!o.raw&&A_.s.frenzy){A_.frT=2;if(A_.s.again&&A_.re<=0)A_.ammo=Math.min(A_.s.ammo,A_.ammo+1)}
 if(!o.raw){d*=p.s.armor;if(!o.dot)d=soften(p,d)}p.hp-=d;p.dmgT=0;if(p.lag>.03&&!o.dot&&!o.raw)p.lh=[W.t,d];const a=P(W,by);if(a&&a!==p&&a.alive&&a.s.steal&&!o.dot)a.hp=Math.min(a.s.hp,a.hp+d*a.s.steal);
 if(p.s.pay&&a&&a!==p&&a.alive&&!o.dot&&!(p.payT>0)&&p.hp>0){p.payT=.3;for(let i=0;i<p.s.pay;i++)shoot(W,p,Math.atan2(a.y-p.y-40,a.x-p.x)+(i?rand(-.25,.25):0),{d:.55})}
 if(!o.dot)em('h',Math.round(p.x),Math.round(p.y),p.i,Math.round(d),by);
 if(p.hp<=0){if(p.rev>0){p.rev--;p.hp=p.s.hp*.5;p.bt=.8;p.burn=0;const q=W.sp[rand(4)|0];em('d',p.i,Math.round(p.x),Math.round(p.y));p.x=q[0];p.y=Math.min(q[1],W.water-120);p.vx=p.vy=0;em('v',p.i)}
  else{p.alive=false;p.hp=0;p.by=by;if(a&&a!==p&&a.alive&&a.s.snow){a.sn=(a.sn||0)+1;a.hp=Math.min(a.s.hp,a.hp+45*a.s.snow)}em('d',p.i,Math.round(p.x),Math.round(p.y),by);if(p.s.last)boom(W,p.x,p.y,170+40*p.s.last,70*p.s.last,p.i,em)}}
 return true}
function boom(W,x,y,r,d,by,em,skip){em('x',Math.round(x),Math.round(y),Math.round(r),by);
 for(const p of W.players)if(p.alive&&p!==skip&&foe(W,p.i,by)){const q=Math.hypot(p.x-x,p.y-y);if(q<r+p.w/2){const f=1-.5*q/(r+p.w/2);if(hurt(W,p,d*f,by,em)){p.vx+=(p.x-x)/(q||1)*420*f;p.vy+=(p.y-y)/(q||1)*420*f-160}}}
 for(const c of W.rects)if(c.rope){for(const i of[0,1])if(c.rope[i]>0){const X=ropeX(c,i),dx=Math.abs(X-x),on=y<c.y+c.h+r*.6;if(dx<r*.8&&on)hurtRope(W,c,i,Math.max(d,45)*1.8,em,Math.min(y,c.y-30))}}else if(c.qk&&W.qk.hit&&live(c)){const X=clamp(x,c.x,c.x+c.w),Y=clamp(y,c.y,c.y+c.h);if(Math.hypot(X-x,Y-y)<r*.85)W.qk.hit(W,W.q,c,Math.max(d,45),em,null,X,Y)}else if((c.t==='crate'||c.br)&&live(c)){const q=Math.hypot(clamp(x,c.x,c.x+c.w)-x,clamp(y,c.y,c.y+c.h)-y);if(q<r*.85)hitCrate(W,c,Math.max(d,45)*2.4*(1-.55*q/r),em,x)}}
// bricks with no way back to something solid come down
function loose(W,em){const L=W.rects.filter(r=>r.br&&live(r)),ok=new Set(),by=(a,b)=>a.x<=b.x+b.w+1&&a.x+a.w>=b.x-1&&a.y<=b.y+b.h+1&&a.y+a.h>=b.y-1&&!(Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)<3&&Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y)<3);let q=W.rects.filter(r=>live(r)&&r.t==='solid'&&!r.br&&!r.hung);while(q.length){const n=[];for(const b of L)if(!ok.has(b)&&q.some(a=>by(a,b))){ok.add(b);n.push(b)}q=n}for(const b of L)if(!ok.has(b)){b.dead=true;W.dv++;em('c',W.rects.indexOf(b),0)}}
function hitCrate(W,c,d,em,x=c.x){if(!live(c)||W.frozen)return;c.hp-=d;const i=W.rects.indexOf(c);if(c.hp<=0){c.dead=true;W.dv++;em('c',i,Math.round(x));if(c.br)loose(W,em)}else em('e',i,Math.round(c.hp/(c.hp0||70)*100)/100,Math.round(x))}
const near=(W,p,x=p.x,y=p.y,ex)=>{let b=null,bd=1e9;for(const q of W.players)if(q.alive&&q!==ex&&foe(W,q.i,p.i)){const d=Math.hypot(q.x-x,q.y-y);if(d<bd){bd=d;b=q}}return b};
function doBlock(W,p,em,again){const s=p.s;if(p.lag>.03&&p.lh&&W.t-p.lh[0]<p.lag+.03){p.hp=Math.min(s.hp,p.hp+p.lh[1]);p.lh=null}p.bt=Math.max(p.bt,s.guard);if(!again){p.bc=s.bcd;p.en=s.echo;p.et=.55}em('b',p.i);if(s.wind)p.wu=s.wind;
 if(s.pool)W.zones.push({k:1,x:p.x,y:p.y+p.h/2,r:110+15*s.pool,l:3,o:p.i,n:s.pool});
 if(s.pull){em('p',Math.round(p.x),Math.round(p.y),360);for(const q of W.players)if(q.alive&&foe(W,q.i,p.i)&&q.bt<=0){const d=Math.hypot(q.x-p.x,q.y-p.y);if(d<330+40*s.pull&&d>40){q.vx-=(q.x-p.x)/d*(650+200*s.pull);q.vy-=(q.y-p.y)/d*(500+150*s.pull)+250}}}
 if(s.sentry&&!again){const mine=W.zones.filter(z=>z.k===4&&z.o===p.i);if(mine.length>=s.sentry)mine[0].l=0;W.zones.push({k:4,x:p.x,y:p.y+p.h/2,r:20,l:5,o:p.i,n:1,ft:.5})}
 if(s.brel){p.ammo=s.ammo;p.re=0}
 if(s.blast){em('x',Math.round(p.x),Math.round(p.y),170,p.i);for(const q of W.players)if(q.alive&&foe(W,q.i,p.i)){const d=Math.hypot(q.x-p.x,q.y-p.y);if(d<190&&hurt(W,q,16*s.blast,p.i,em)){q.vx+=(q.x-p.x)/(d||1)*1000;q.vy+=(q.y-p.y)/(d||1)*700-300}}}
 if(s.frost){em('f',Math.round(p.x),Math.round(p.y),230);for(const q of W.players)if(q.alive&&foe(W,q.i,p.i)&&q.bt<=0&&Math.hypot(q.x-p.x,q.y-p.y)<250)q.slow=Math.max(q.slow,1.4+.6*s.frost)}
 for(let i=0;i<s.ring;i++)shoot(W,p,i/s.ring*Math.PI*2,{d:.45,r:.8,v:.8,off:30});
 if(s.dash){p.vx=Math.cos(p.aim)*(900+150*s.dash);p.vy=Math.sin(p.aim)*(900+150*s.dash)}
 if(s.blink){for(let d=240+60*s.blink;d>30;d-=15){const g={x:p.x+Math.cos(p.aim)*d,y:p.y+Math.sin(p.aim)*d,w:p.w,h:p.h};if(g.x<50||g.x>VW-50||g.y<30||g.y>W.water-30||W.rects.some(r=>live(r)&&over(g,r)))continue;em('t',Math.round(p.x),Math.round(p.y),Math.round(g.x),Math.round(g.y),p.i);p.x=g.x;p.y=g.y;p.vy=Math.min(p.vy,0);break}}}
const orbAt=(W,p,k)=>{const a=W.t*2.7+k/p.s.orb*Math.PI*2,R=62+22*p.sc;return{x:p.x+Math.cos(a)*R,y:p.y+Math.sin(a)*R*(p.calm?.3:.8)}};
function step(W,dt){const em=(...a)=>W.ev.push(a);W.t+=dt;moveRects(W,W.t);
 if(!W.frozen&&W.t>38&&!(W.over>0))W.water=Math.max(-300,W.water-30*VH/1350*dt);
 for(const p of W.players){if(!p.alive)continue;const s=p.s;
  if(p.bot)bot(W,p,dt);const raw=p.k;p.k=W.frozen?0:p.k|p.latch;p.latch=0;
  if(!W.frozen){const rg=s.rage&&p.hp<s.hp*.5?1+.5*s.rage:1;
   p.ft-=dt;p.idle+=dt;p.tc-=dt;for(const k in p.oc)p.oc[k]-=dt;if(p.en>0&&(p.et-=dt)<=0){p.en--;p.et=.45;doBlock(W,p,em,true)}p.bt-=dt;p.bc-=dt;p.slow-=dt;p.dmgT+=dt;if(p.bst>0)p.bst=Math.max(0,p.bst-s.hp*.5*dt);p.bubT-=dt;p.payT-=dt;p.mkT-=dt;p.swT-=dt;p.still=p.gr&&Math.abs(p.vx)<30?(p.still||0)+dt:0;if(p.idle>.45+s.rate)p.heat=0;
   if(p.rq)for(const q of p.rq)if(!q.x&&(q.t-=dt)<=0){q.x=1;shoot(W,p,q.a,{m:q.m,d:.45*s.stut,r:.85})}if(p.rq)p.rq=p.rq.filter(q=>!q.x);
   if(p.toxT>0){p.toxT-=dt;hurt(W,p,p.s.hp*p.tox*dt,p.toxBy,em,{dot:1});if(!p.alive)continue}
   if(s.trail&&p.gr&&Math.abs(p.vx)>60&&!((p.trT=(p.trT||0)-dt)>0)&&W.zones.length<30){p.trT=.28;W.zones.push({k:2,x:p.x,y:p.y+p.h/2,r:46+6*s.trail,l:1.5+.7*s.trail,o:p.i,n:s.trail})}
   if((p.k&B)&&!(p.pk&B)&&p.bc<=0)doBlock(W,p,em);
   if(p.re>0){p.re-=dt;if(p.re<=0){p.ammo=s.ammo;p.combo=0;em('q',p.i);if(s.mine&&p.gr){const m=W.zones.filter(z=>z.k===3&&z.o===p.i);if(m.length>=2+s.mine)m[0].l=0;W.zones.push({k:3,x:p.x,y:p.y+p.h/2,r:16,l:14,o:p.i,n:s.mine})}}}
   else if(p.ammo<=0||(p.ammo<s.ammo&&p.idle>.8+s.rate))p.re=s.reload;
   if((p.k&F)&&p.ft<=0&&p.ammo>0&&p.re<=0||((p.k&F)&&p.ft<=0&&p.ammo>0&&p.re>0)){let m=1;if(s.first&&p.ammo>=s.ammo)m+=.6*s.first;if(s.mom)m+=.55*s.mom*Math.min(1,Math.hypot(p.vx,p.vy)/800);if(s.perch&&p.still>.3)m+=.4*s.perch;if(s.hoard)m+=.07*s.hoard*Math.min(12,p.ammo);if(s.snow)m+=.35*s.snow*(p.sn||0);if(s.price)p.hp=Math.max(1,p.hp-s.price);p.heat=Math.min(8,(p.heat||0)+1);p.re=0;p.ammo--;p.idle=0;p.ft=s.rate/rg/(p.frT>0?1.2:1)/(1+.13*s.over*p.heat);if(s.finale&&!p.ammo)m+=s.finale;if(p.wu){m+=p.wu;p.wu=0}if(s.streak)m+=.2*s.streak*Math.min(6,p.combo);
    for(let n=0;n<s.pel;n++)shoot(W,p,p.aim+(n-(s.pel-1)/2)*.11+rand(-s.spread,s.spread),{m:s.crit&&rand()<s.crit?m*s.critm:m});
    for(let n=0;n<s.behind;n++)shoot(W,p,p.aim+Math.PI+(n-(s.behind-1)/2)*.2,{m,d:.8});if(s.stut)(p.rq=p.rq||[]).push({t:.15,a:p.aim,m});
    const kb=clamp(s.dmg*Math.sqrt(s.pel)*2.6,30,240);p.vx-=Math.cos(p.aim)*kb;p.vy-=Math.sin(p.aim)*kb*.7;em('s',p.i,Math.round(p.x+Math.cos(p.aim)*36*p.sc),Math.round(p.y+Math.sin(p.aim)*36*p.sc),+p.aim.toFixed(2),Math.round(s.dmg*m))}
   if(p.burnT>0){p.burnT-=dt;hurt(W,p,p.burn*dt,p.burnBy,em,{dot:1});if(p.burnT<=0)p.burn=0;if(!p.alive)continue}
   if(s.regen&&p.dmgT>2.5)p.hp=Math.min(s.hp,p.hp+s.hp*s.regen*dt);
   if(s.aura)for(const q of W.players)if(q.alive&&foe(W,q.i,p.i)&&Math.hypot(q.x-p.x,q.y-p.y)<175)hurt(W,q,s.aura*dt,p.i,em,{dot:1});
   if(s.thorn)for(const q of W.players)if(q.alive&&q.tc<=0&&foe(W,q.i,p.i)&&Math.abs(q.x-p.x)<(q.w+p.w)/2+8&&Math.abs(q.y-p.y)<(q.h+p.h)/2+8){q.tc=.45;if(hurt(W,q,22*s.thorn,p.i,em)){q.vx+=Math.sign(q.x-p.x||1)*620;q.vy-=300}}
   p.frT-=dt;if(s.punch&&(p.pu=(p.pu||0)-dt)<=0){let q=null,bd=74*p.sc;for(const z of W.players)if(z.alive&&foe(W,z.i,p.i)){const d=Math.hypot(z.x-p.x,z.y-p.y)-z.w*.5;if(d<bd&&!seg(p.x,p.y,z.x,z.y,W)){bd=d;q=z}}if(q){p.pu=.95*s.fist;const d=Math.hypot(q.x-p.x,q.y-p.y)||1,hit=hurt(W,q,(22+8*s.punch)*Math.sqrt(s.dmg*Math.min(3,s.pel)/46),p.i,em);em('m',p.i,q.i);if(hit){q.vx+=(q.x-p.x)/d*430;q.vy+=(q.y-p.y)/d*200-230;q.gr=null}}}
   if(s.ram){const v=Math.hypot(p.vx,p.vy);p.rm=(p.rm||0)-dt;if(v>370&&p.rm<=0)for(const q of W.players)if(q.alive&&foe(W,q.i,p.i)&&Math.abs(q.x-p.x)<(q.w+p.w)/2+14&&Math.abs(q.y-p.y)<(q.h+p.h)/2+10&&p.vx*(q.x-p.x)+p.vy*(q.y-p.y)>0){p.rm=.55;const f=clamp((v-200)/450,.4,1.7);if(hurt(W,q,24*s.ram*f,p.i,em)){q.vx+=p.vx*.9;q.vy+=p.vy*.35-280;q.gr=null;em('w',Math.round((p.x+q.x)/2),Math.round((p.y+q.y)/2),p.i);p.vx*=.35}break}
    if(s.wreck&&v>600&&p.wall){const x=p.x+p.wall*(p.w/2+8);for(const r of W.rects)if((r.br||r.t==='crate')&&live(r)&&x>r.x&&x<r.x+r.w&&p.y+p.h/2>r.y&&p.y-p.h/2<r.y+r.h)hitCrate(W,r,200,em,p.x)}}
   for(let k=0;k<s.orb;k++){const o=orbAt(W,p,k);for(const q of W.players)if(q.alive&&foe(W,q.i,p.i)&&!(p.oc[q.i]>0)&&Math.abs(q.x-o.x)<q.w/2+13&&Math.abs(q.y-o.y)<q.h/2+13){p.oc[q.i]=.4;if(hurt(W,q,13,p.i,em)){q.vx+=(q.x-p.x)*3;q.vy-=160}}}
   for(const r of W.rects)if(r.t==='hot'&&over(p,r)&&p.bt<=0){hurt(W,p,14,-1,em);p.vy=-983;p.vx+=rand(-200,200)}
   if(!p.alive)continue}
  movePlayer(W,p,dt,(k,a,b)=>{if(k==='E'){em('E',p.i,a,Math.round(p.y),p.bt>0?1:0);if(!(p.bt>0))hurt(W,p,s.hp*.3,-1,em,{raw:1});return}em(k,a,b);if(k==='l'&&s.slam&&b>650)boom(W,p.x,p.y+p.h/2,115+25*s.slam,15*s.slam,p.i,em);});p.k=raw;
  // swapped, grown or thrown into a block: climb out of it
  if(W.rects.some(r=>live(r)&&r.t!=='hot'&&p.x>r.x+6&&p.x<r.x+r.w-6&&p.y>r.y+6&&p.y<r.y+r.h-6)){p.stk=(p.stk||0)+dt;if(p.stk>.15){p.stk=0;const q=W.sp.reduce((a,b)=>Math.hypot(a[0]-p.x,a[1]-p.y)<Math.hypot(b[0]-p.x,b[1]-p.y)?a:b),free=(x,y)=>x>50&&x<VW-50&&y>40&&!W.rects.some(r=>live(r)&&r.t!=='hot'&&over({x,y,w:p.w,h:p.h},r));let hit=null;for(let R_=30;R_<=420&&!hit;R_+=30)for(let i=0;i<12&&!hit;i++){const a=-Math.PI/2+i*Math.PI/6,x=p.x+Math.cos(a)*R_,y=p.y+Math.sin(a)*R_;if(free(x,y))hit=[x,y]}[p.x,p.y]=hit||[q[0],Math.min(q[1],W.water-120)];p.vx=p.vy=0;p.gr=null}}else p.stk=0;
  if(p.y+p.h/2>W.water){em('z',p.i,Math.round(p.x));p.y=W.water-p.h/2-2;p.vy=-1508;p.vx=(VW/2-p.x)*.4;p.aj=s.jumps;p.wj=0;if(!(p.bt>0))hurt(W,p,s.hp*(W.t>66?.6:.3),-1,em,{raw:1})}}
 for(const z of W.zones){z.l-=dt;if(z.k>1){zone(W,z,dt,em);continue}for(const q of W.players)if(q.alive&&Math.abs(q.x-z.x)<z.r&&q.y+q.h/2>z.y-60&&q.y-q.h/2<z.y+20){if(z.k===1){if(!foe(W,q.i,z.o)||q.i===z.o)q.hp=Math.min(q.s.hp,q.hp+16*z.n*dt)}else if(foe(W,q.i,z.o))hurt(W,q,15*z.n*dt,z.o,em,{dot:1})}}W.zones=W.zones.filter(z=>z.l>0);
 // bullets
 const D0=dt,out=[],RP=W.rects.filter(r=>r.rope);for(const b of W.bullets){const ex=b.cu>0?Math.min(b.cu,D0*1.5):0;if(ex)b.cu-=ex;const dt=D0+ex;b.life-=dt;b.age+=dt;let dead=b.life<=0;const o=P(W,b.o),s=b.s;
  if(b.st){if(dead)boom(W,b.x,b.y,95+20*s.stick,b.d*(.7+.35*s.stick),b.o,em);else out.push(b);continue}
  if(s.back&&!b.crumb&&b.age>.7&&o&&o.alive){const dx=o.x-b.x,dy=o.y-b.y,d=Math.hypot(dx,dy)||1;b.vx+=(dx/d*s.bspd-b.vx)*5*dt;b.vy+=(dy/d*s.bspd-b.vy)*5*dt-b.g*dt;if(!b.bk){b.bk=1;b.hs=[]}if(d<o.w*.7){if(o.re<=0)o.ammo=Math.min(s.ammo,o.ammo+1);continue}}
  if(s.homing&&!b.crumb&&o){const q=near(W,o,b.x,b.y);if(q&&Math.hypot(q.x-b.x,q.y-b.y)<740){const v=Math.hypot(b.vx,b.vy),a=Math.atan2(b.vy,b.vx);let d=Math.atan2(q.y-b.y,q.x-b.x)-a;d=Math.atan2(Math.sin(d),Math.cos(d));const n=a+clamp(d,-3.2*s.homing*dt,3.2*s.homing*dt);b.vx=Math.cos(n)*v;b.vy=Math.sin(n)*v}}
  if(s.snake&&!b.crumb){const w=Math.cos(b.age*15)*5.4*Math.min(1.6,.8+.2*s.snake)*dt,c=Math.cos(w),n=Math.sin(w),x=b.vx;b.vx=x*c-b.vy*n;b.vy=x*n+b.vy*c}
  for(const q of W.players)if(q.s.repel&&q.alive&&foe(W,q.i,b.o)){const dx=b.x-q.x,dy=b.y-q.y,d=Math.hypot(dx,dy);if(d<230&&d>1){const v=Math.hypot(b.vx,b.vy)||1,side=(b.vx*dy-b.vy*dx)>=0===b.vx>=0?1:-1,f=(1-d/230)*5200*Math.min(1.6,(v/1000)**2)*q.s.repel*dt;b.vx-=b.vy/v*f*side*Math.sign(b.vx||1);b.vy+=Math.abs(b.vx)/v*f*side}}
  b.vy+=b.g*dt*(s.homing?.35:1);{const v=Math.hypot(b.vx,b.vy);if(v>3400){b.vx*=3400/v;b.vy*=3400/v}}const dist=Math.hypot(b.vx,b.vy)*dt,n=Math.min(90,Math.max(1,Math.ceil(dist/10)));b.fly+=dist;const pad=dist+b.r+4,RN=[],PN=[];for(const r of W.rects)if(!r.dead&&r.t!=='hot'&&b.x+pad>r.x&&b.x-pad<r.x+r.w&&b.y+pad>r.y&&b.y-pad<r.y+r.h)RN.push(r);for(const q of W.players)if(q.alive&&Math.abs(b.x-q.x)<q.w/2+pad+b.r&&Math.abs(b.y-q.y)<q.h/2+pad+b.r)PN.push(q);
  for(let i=0;i<n&&!dead;i++){const ox=b.x,oy=b.y;b.x+=b.vx*dt/n;b.y+=b.vy*dt/n;let hx=0,hy=0,hr=null;
   for(let u=0;u<RP.length;u++){const r=RP[u];if(b.y<(r.dead?r.y1:r.y)&&b.y>-400)for(const i of[0,1])if(r.rope[i]>0){const X=ropeX(r,i);if(((ox-X)*(b.x-X)<=0&&ox!==b.x||Math.abs(b.x-X)<b.r*.6)&&!(b.rp&&b.rp.includes(u*2+i))){(b.rp=b.rp||[]).push(u*2+i);hurtRope(W,r,i,Math.max(b.d*1.9,30),em,b.y)}}}
   for(const r of RN)if(live(r)&&b.x+b.r*.6>r.x&&b.x-b.r*.6<r.x+r.w&&b.y+b.r*.6>r.y&&b.y-b.r*.6<r.y+r.h){hr=r;(ox<=r.x-b.r*.55||ox>=r.x+r.w+b.r*.55)?hx=1:hy=1;break}
   if(W.open){if(b.x<-160||b.x>VW+160){dead=true;b.gone=1;break}}else if(b.x<18||b.x>VW-18)hx=2;
   if(b.in&&hr===b.in){hr=null;hx=hx===2?2:0;hy=0}else if(b.in&&!hr)b.in=null;
   const rf=hr&&hr.qk&&W.qk.hit&&W.qk.hit(W,W.q,hr,b.d,em,b,b.x,b.y);if(hr||hx){if(hr&&hr.rope)hurtRope(W,hr,b.x<hr.x+hr.w/2?0:1,b.d*.8,em,hr.y-60);else if(hr&&(hr.t==='crate'||hr.br))hitCrate(W,hr,b.d,em,b.x);
    if(rf){if(hx)b.vx*=-1;else b.vy*=-1;b.x=ox;b.y=oy}
    else if(hr&&b.pi>0&&hx!==2){b.pi--;b.in=hr;em('k',Math.round(b.x),Math.round(b.y),b.o,0)}
    else if(b.b>0){b.b--;b.d*=1+s.bgain;if(hx)b.vx*=-1;else b.vy*=-1;b.x=ox;b.y=oy;if(s.sbounce&&o){const q=near(W,o,b.x,b.y);if(q&&!seg(b.x,b.y,q.x,q.y,W)){const v=Math.hypot(b.vx,b.vy),a=Math.atan2(q.y-b.y,q.x-b.x);b.vx=Math.cos(a)*v;b.vy=Math.sin(a)*v-b.g*Math.hypot(q.x-b.x,q.y-b.y)/v*.5}}em('k',Math.round(b.x),Math.round(b.y),b.o,1);if(s.boom&&!b.crumb)boom(W,b.x,b.y,70+20*s.boom,b.d*.3*s.boom,b.o,em)}
    else if(s.stick&&!b.crumb){b.st=1;b.x=ox;b.y=oy;b.vx=b.vy=b.g=0;b.life=.8;em('k',Math.round(b.x),Math.round(b.y),b.o,1);break}
    else{dead=true;b.x=ox;b.y=oy;end(W,b,em,null)}}
   if(dead)break;
   for(const q of PN)if(q.alive&&q.i!==b.o&&foe(W,q.i,b.o)&&!b.hs.includes(q.i)&&Math.abs(b.x-q.x)<q.w/2+b.r&&Math.abs(b.y-q.y)<q.h/2+b.r){
    // a blocked shot can be sent back three times at most, never twice in one blink, and never past top speed
    if(q.bt>0){if(b.rf>=3||b.rt>W.t){dead=true;end(W,b,em,null);break}b.rf=(b.rf||0)+1;b.rt=W.t+.04;const m=q.s.mirror,v=Math.hypot(b.vx,b.vy)*1.15;if(m&&o&&o.alive){const a=Math.atan2(o.y-b.y,o.x-b.x);b.vx=Math.cos(a)*v;b.vy=Math.sin(a)*v-60;b.d*=1+.6*m;b.g*=.4}else{b.vx*=-1.15;b.vy=-b.vy*1.15-60}{const v=Math.hypot(b.vx,b.vy);if(v>2600){b.vx*=2600/v;b.vy*=2600/v}}b.o=q.i;b.life=Math.min(2.5,b.life+1);b.s={...b.s,back:0};b.hs=[];em('r',Math.round(b.x),Math.round(b.y),q.i);break}
    let d=b.d*(1+Math.min(1,b.fly/1500)*s.grow);if(s.high&&o&&q.y>o.y+50)d*=1+.35*s.high;if(s.close)d*=1+.85*s.close*Math.max(0,1-b.fly/560);if(s.breaker&&q.slow>0)d*=1+.6*s.breaker;
    const v=Math.hypot(b.vx,b.vy)||1,kn=clamp(d*7,40,420)*s.knock/(1+2.5*q.s.anchor)/(s.pel>2?Math.sqrt(s.pel/2):1);q.vx+=b.vx/v*kn;q.vy+=b.vy/v*kn*.6-60;q.gr=null;
    if(s.chill)q.slow=Math.max(q.slow,.7+.7*s.chill);if(s.burn){q.burn=(q.burnT>0?q.burn*.6:0)+d*s.burn/3;q.burnT=3;q.burnBy=b.o}
    const real=hurt(W,q,d,b.o,em);if(real&&q.alive){if(s.tox){q.tox=.022*s.tox;q.toxT=4;q.toxBy=b.o}if(s.mark){q.mkT=3;q.mkA=1.15+.1*s.mark}if(s.exec&&q.hp<q.s.hp*(.1+.08*s.exec))hurt(W,q,q.hp+1,b.o,em,{raw:1});
     if(s.swap&&q.alive&&o&&o.alive&&!b.crumb&&!(o.swT>0)){o.swT=1.2;const x=o.x,y=o.y+o.h/2;em('t',Math.round(o.x),Math.round(o.y),Math.round(q.x),Math.round(q.y),o.i);o.x=q.x;o.y=q.y+q.h/2-o.h/2;q.x=x;q.y=y-q.h/2;o.vx=o.vy=q.vx=q.vy=0;o.gr=q.gr=null}}
    if(s.reel&&!b.crumb&&real&&q.alive&&o&&o.alive){const X=o.x-q.x,Y=o.y-q.y,D=Math.hypot(X,Y)||1;if(D>90&&D<1000&&!(o.rlT>W.t)){o.rlT=W.t+.12;const f=Math.min(1,D/420);q.vx+=X/D*820*f;q.vy+=Y/D*620*f-190*f;q.gr=null;o.vx-=X/D*430*f;o.vy-=Y/D*330*f+90*f;o.gr=null;em('g',o.i,q.i);if(s.hook)o.pu=Math.min(o.pu||0,.12)}}
    if(s.jam)q.ammo=Math.max(0,q.ammo-s.jam);if(o&&s.streak)o.combo++;
    if(s.arc&&o){const z=near(W,o,q.x,q.y,q);if(z&&Math.hypot(z.x-q.x,z.y-q.y)<600){em('a',Math.round(q.x),Math.round(q.y),Math.round(z.x),Math.round(z.y));hurt(W,z,d*s.arc,b.o,em)}}
    if(b.th>0){b.th--;b.hs.push(q.i);break}dead=true;end(W,b,em,q);break}}
  if(b.y>W.water)dead=true;
  if(!dead)out.push(b)}
 W.bullets=W.add?out.concat(W.add).slice(0,170):out;W.add=null;
 if(W.qk)quirkStep(W,dt,em);
 if(!(W.over>0)&&!W.frozen){const al=new Set(W.players.filter(p=>p.alive).map(p=>team(W,p.i)));if(al.size<=1){W.over=1e-6;W.win=al.size?[...al][0]:-1}}else if(W.over>0)W.over+=dt/W.ts;if(W.ev.length>1)W.ev=tidy(W.ev)}
// pellets that land together count as one hit: one flash, one thump, one message to the others. The damage is already done
function tidy(ev){const o=[];for(const e of ev){const k=e[0];let m=null;if(k==='h')m=o.find(z=>z[0]===k&&z[3]===e[3]&&z[5]===e[5]);else if(k==='k'||k==='x'){const s=o.filter(z=>z[0]===k&&z[k==='k'?3:4]===e[k==='k'?3:4]);m=s.find(z=>Math.hypot(z[1]-e[1],z[2]-e[2])<(k==='k'?90:60))||(s.length>3?s[0]:null)}else if(k==='r')m=o.filter(z=>z[0]===k&&z[3]===e[3])[1];else if(k==='Q')m=o.filter(z=>z[0]===k&&z[1]===e[1])[1];else if('eyaogp'.includes(k)&&k!=='p')m=o.find(z=>z[0]===k&&z[1]===e[1]&&(k!=='y'||z[2]===e[2])&&(k!=='g'||z[2]===e[2]));
  if(!m){o.push(e);continue}if(k==='h')m[4]+=e[4];else if(k==='x')m[3]=Math.max(m[3],e[3]);else if(k==='e')m[2]=e[2];else if(k==='y')m[3]=e[3]}return o}
// the first floor below a point, so spills land on something
function ground(W,x,y){let m=1e9;for(const r of W.rects)if(live(r)&&r.t!=='hot'&&x>r.x-4&&x<r.x+r.w+4&&r.y>=y-4&&r.y<m)m=r.y;return Math.min(m,W.water)}
function end(W,b,em,hit){em('k',Math.round(b.x),Math.round(b.y),b.o,0);const s=b.s;if(b.crumb)return;
 if(s.well){em('p',Math.round(b.x),Math.round(b.y),300);for(const q of W.players)if(q.alive&&foe(W,q.i,b.o)&&q.bt<=0){const d=Math.hypot(q.x-b.x,q.y-b.y);if(d<280+30*s.well&&d>45){q.vx-=(q.x-b.x)/d*(520+140*s.well);q.vy-=(q.y-b.y)/d*(420+100*s.well)+180}}}
 if(s.pud&&W.zones.length<16)W.zones.push({k:0,x:b.x,y:ground(W,b.x,hit?hit.y:b.y-8),r:46+14*s.pud,l:2.2,o:b.o,n:s.pud});
 if(s.rain){W.add=W.add||[];for(let i=0;i<Math.min(8,2*s.rain);i++)W.add.push({id:W.nid++,o:b.o,x:b.x+rand(-70,70),y:Math.max(-30,b.y-330-i*50),vx:0,vy:620,g:900,r:5,d:b.d*.3,b:0,pi:0,th:0,hs:[],life:1.6,age:0,fly:0,crumb:1,s:{...s,grow:0,homing:0}})}
 if(s.boom)boom(W,b.x,b.y,85+25*s.boom,b.d*.8*s.boom,b.o,em,hit);
 if(s.split){W.add=W.add||[];for(let i=0;i<s.split;i++){const a=rand(Math.PI*2);W.add.push({id:W.nid++,o:b.o,x:b.x,y:b.y-3,vx:Math.cos(a)*480,vy:Math.sin(a)*480-220,g:1100,r:4,d:b.d*.35,b:1,pi:0,th:0,hs:[],life:1.1,age:0,fly:0,crumb:1,s:{...s,grow:0}})}}}
// things left lying around: 2 slime, 3 mine, 4 helper
function zone(W,z,dt,em){const o=P(W,z.o);if(z.k===2){for(const q of W.players)if(q.alive&&foe(W,q.i,z.o)&&Math.abs(q.x-z.x)<z.r&&Math.abs(q.y+q.h/2-z.y)<24)q.slow=Math.max(q.slow,.3);return}
 if(W.over>0)return;
 if(z.k===3){if(z.l<13.3)for(const q of W.players)if(q.alive&&foe(W,q.i,z.o)&&Math.abs(q.x-z.x)<q.w/2+26&&Math.abs(q.y+q.h/2-z.y)<46){z.l=0;boom(W,z.x,z.y-12,135,34+12*z.n,z.o,em);break}return}
 if((z.ft-=dt)>0||!o)return;const q=near(W,o,z.x,z.y);if(q&&Math.hypot(q.x-z.x,q.y-z.y)<950&&!seg(z.x,z.y-24,q.x,q.y,W)){z.ft=.85;const m=Math.hypot(q.x-z.x,q.y-z.y)/o.s.bspd;shoot(W,o,Math.atan2(q.y-.5*o.s.bgrav*m*m-z.y+24,q.x+q.vx*m*.5-z.x),{x:z.x,y:z.y-24,off:18,d:.4,r:.8});em('k',Math.round(z.x),Math.round(z.y-24),z.o,1)}else z.ft=.2}
// bots
function seg(x1,y1,x2,y2,W){for(const r of W.rects){if(!live(r)||r.t==='hot'||r.t==='crate')continue;let a=0,b=1;const dx=x2-x1,dy=y2-y1;let ok=1;
 for(const[p,d,l,h]of[[x1,dx,r.x,r.x+r.w],[y1,dy,r.y,r.y+r.h]]){if(Math.abs(d)<1e-6){if(p<l||p>h)ok=0}else{let t1=(l-p)/d,t2=(h-p)/d;if(t1>t2)[t1,t2]=[t2,t1];a=Math.max(a,t1);b=Math.min(b,t2)}}if(ok&&a<b)return true}return false}
function bot(W,p,dt){const ai=p.ai,t=near(W,p);let k=0;if(!t||W.frozen){p.k=0;return}
 const g=x=>!(W.open&&(x<40||x>VW-40))&&W.rects.some(r=>live(r)&&x>r.x&&x<r.x+r.w&&r.y>p.y&&r.y<Math.min(p.y+620,W.water)&&r.t!=='hot');
 ai.t-=dt;if(ai.t<=0){ai.t=rand(.3,1);ai.d=rand()<.5?-1:1;ai.e=rand(-.1,.1);ai.w=p.s.punch||p.s.short||p.s.ram||p.s.tough||p.s.close||p.s.thorn||p.s.aura?rand(40,170):rand(420,760);ai.h=rand()<.35}
 const dx=t.x-p.x,ad=Math.abs(dx),hid=seg(p.x,p.y,t.x,t.y,W);let d=ad>ai.w+90||hid?Math.sign(dx):ad<ai.w-180?-Math.sign(dx):ai.d,jump=ai.h&&p.gr;
 ai.go=(ai.go||0)-dt;if(p.gr){if(!g(p.x+d*75)){if(Math.sign(dx)===d||rand()<.3){jump=true;ai.go=1.1;ai.gd=d}else d=-d}if(p.wall===d)jump=true;if(t.y<p.y-120&&hid)jump=true}
 else if(ai.go>0){d=ai.gd;if(p.vy>-60&&p.aj>0)jump=true;if(p.wall===d&&p.vy>0)jump=true;if(ai.go<.55&&g(p.x))ai.go=0}
 else{if(!g(p.x)){let bx=VW/2,bd=1e9;for(const r of W.rects)if(live(r)&&r.t!=='hot'&&r.y>p.y-60){const cx=clamp(p.x,r.x+20,r.x+r.w-20),q=Math.abs(cx-p.x)+Math.max(0,p.y-r.y)*2;if(q<bd){bd=q;bx=cx}}d=Math.sign(bx-p.x)||1;if(p.vy>120)jump=true}else if(p.wall===d&&p.vy>0)jump=true}
 if(d>0)k|=R;if(d<0)k|=L;
 if(jump&&!(p.pk&J)||(p.pk&J&&p.vy<-200))k|=J;
 // now and then a bot goes for the trick in the room
 if((ai.q=(ai.q||0)-dt)<=0){ai.q=rand(1.2,3);ai.qb=rand()<.45?.9:0}const Bt=(ai.qb=(ai.qb||0)-dt)>0&&W.qk&&W.qk.bait&&W.qk.bait(W,W.q,p,t),go_=Bt&&!seg(p.x,p.y,Bt[0]+Math.sign(p.x-Bt[0])*40,Bt[1]-34,W);
 const ds=Math.hypot(dx,t.y-p.y),tm=ds/p.s.bspd,a=Math.atan2(t.y+t.vy*tm*.3-.5*p.s.bgrav*tm*tm-p.y,dx+t.vx*tm*.55)+ai.e,a_=go_?Math.atan2(Bt[1]-p.y-.5*p.s.bgrav*(Math.hypot(Bt[0]-p.x,Bt[1]-p.y)/p.s.bspd)**2,Bt[0]-p.x):a;
 let q=a_-p.aim;q=Math.atan2(Math.sin(q),Math.cos(q));p.aim+=clamp(q,-9*dt,9*dt);
 if(Math.abs(q)<.2&&(go_||!hid||p.s.bounce||p.s.pierce)&&(ai.f=(ai.f||0)+dt)>.16)k|=F;if(ai.f>1.1)ai.f=-.35;
 if(p.bc<=0){for(const b of W.bullets)if(foe(W,b.o,p.i)&&!ai.seen.has(b.id)&&Math.hypot(b.x-p.x,b.y-p.y)<120&&(b.x-p.x)*b.vx<0){ai.seen.add(b.id);if(rand()<.4)k|=B}
  if((p.s.blast||p.s.frost||p.s.ring||p.s.pull)&&ds<150&&rand()<.04)k|=B}
 p.k=k}
