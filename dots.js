'use strict';
// Every power is drawn with round dots only: one colour family, one arrangement, one way of moving.
// k deep colour, l lit colour, hi its brightest. Drawn inside a circle about 24 across the radius.
const DCOL={
 cold:['#1f5cff','#86f4ff'],heavy:['#6a2ee0','#f0a6ff'],bounce:['#e0246e','#ffb08a'],ember:['#e8321c','#ffc24a'],seek:['#08907c','#b8ff8c'],tox:['#6f8f00','#efff6a'],burst:['#e8680c','#ffe98a'],
 body:['#8d5a34','#ffe3b0'],move:['#0a7f9c','#9dfbe9'],block:['#3346d6','#bccaff'],shot:['#a63a86','#ffc4ec'],risk:['#a3122f','#ff8a86'],near:['#3d4f63','#f2f6ff']};
const TAU=Math.PI*2,sn=Math.sin,cs=Math.cos,fr=x=>x-Math.floor(x),ez=k=>{k=clamp(k,0,1);return k*k*(3-2*k)};
let dg=null; // the canvas dots go to
const d_=(x,y,r,c)=>{if(r<=.05)return;dg.fillStyle=c;dg.beginPath();dg.arc(x,y,r,0,TAU);dg.fill()};
const ring_=(n,R,r,c,a=0,f)=>{for(let i=0;i<n;i++){const q=a+i/n*TAU;d_(cs(q)*R,sn(q)*R,f?r*f(i):r,c)}};
const lineD=(n,x0,y0,x1,y1,r,c,f)=>{for(let i=0;i<n;i++){const u=n>1?i/(n-1):0;d_(x0+(x1-x0)*u,y0+(y1-y0)*u,f?r*f(u,i):r,c)}};
const wrapIn=v=>Math.min(1,v*5,(1-v)*5); // dots that loop grow in and shrink out, never pop
const mv=(w,s=1)=>s*(1+.6*w);
const DOTS={
 // elements and the shapes of shots: the same moves as their blasts
 burst:['burst',(k,l,h,t,w)=>{const p=1+.07*sn(t*5)*(1+w);ring_(7,13*p,8,l,t*.25);d_(0,0,11*p,h)}],
 ember:['ember',(k,l,h,t,w)=>{for(let i=0;i<4;i++){const u=fr(t*(.35+.2*w)+i/4);d_(sn(u*5+i)*3.4,16-u*40,10*(1-u)+1,mix(h,l,u))}}],
 cold:['cold',(k,l,h,t,w)=>{dg.rotate(t*.22*(1+w));d_(0,0,6,h);ring_(6,13,4,l);ring_(6,21.5,2.3,l)}],
 tox:['tox',(k,l,h,t)=>{const u=fr(t*.5),y=u<.55?-8+ez(u/.55)*17:9+(u-.55)**2*150;d_(0,-8,13,l);d_(0,y,5.5*Math.min(1,u*4),l);d_(-4,-12,3,mix(l,k,.35))}],
 heavy:['heavy',(k,l)=>d_(0,7,19,l)],
 bounce:['bounce',(k,l,h,t,w)=>{const s=t*mv(w,1.1),y=u=>14-4*u*(1-u)*31;for(let i=3;i>0;i--)d_(0,y(fr(s-i*.045+9)),8.5,mix(k,l,.75-i*.18));const u=fr(s),q=Math.max(0,1-4*u*(1-u)*7)*.3;dg.translate(0,y(u)+q*6);dg.scale(1+q,1-q);d_(0,0,8.5,h)}],
 seek:['seek',(k,l,h,t,w,look)=>{dg.rotate(look??1.57);for(let i=4;i>=0;i--)d_(15-i*8.4,sn(t*3.2-i*.75)*(1.2+i*1.7),7.6-i*1.3,i?l:h)}],
 // body
 thick:['body',(k,l,h,t)=>{const p=1+.03*sn(t*2);d_(0,0,21*p,mix(k,l,.55));d_(0,0,15*p,l);d_(0,0,8*p,h)}],
 tiny:['body',(k,l,h,t)=>{d_(sn(t*3)*9,4-Math.abs(sn(t*6))*6,4,h);ring_(10,20,1.6,mix(k,l,.6),t*.2)}],
 mend:['body',(k,l,h,t)=>{const p=1+.1*sn(t*3);d_(0,0,7*p,h);for(const[x,y]of[[1,0],[-1,0],[0,1],[0,-1]])d_(x*13,y*13,6.2*p,l)}],
 encore:['body',(k,l,h,t)=>{const u=fr(t*.35);d_(0,8+ez(u*2.5)*13,9*(1-ez(u*2.5)),mix(k,l,.6));d_(0,12-ez(u*1.8-.5)*16,9*ez(u*1.8-.5),h);lineD(5,-16,18,16,18,2.2,l)}],
 crust:['body',(k,l,h,t)=>{d_(0,2,9,h);for(let i=0;i<7;i++){const a=Math.PI+i/6*Math.PI;d_(cs(a)*19,2+sn(a)*19,5,l)}}],
 colossus:['body',(k,l,h,t)=>{d_(0,2+sn(t*1.4),22,l);d_(-14,19,3,h);d_(0,20,3,h);d_(14,19,3,h)}],
 anchor:['body',(k,l,h,t)=>{d_(0,-17,5,h);lineD(4,0,-8,0,14,3.4,l);for(let i=-2;i<=2;i++)d_(i*8.5,17-Math.abs(i)**1.6*3.2,4.6,l)}],
 cling:['body',(k,l,h,t)=>{lineD(6,17,-21,17,21,3.4,mix(k,l,.55));const y=sn(t*1.3)*7;d_(4,y,9.5,l);d_(1,y-2,3.4,h)}],
 bub:['cold',(k,l,h,t)=>{d_(0,0,8,h);ring_(14,20,2.8,l,t*.3,i=>.7+.3*sn(t*3+i))}],
 late:['body',(k,l,h,t)=>{const p=.75+.25*sn(t*1.4);for(let i=0;i<5;i++){const a=-1.57+(i-2)*.62;d_(cs(a)*17*p,8+sn(a)*22*p,6.4*p,l)}d_(0,9,6,h);d_(0,19,3,mix(k,l,.6))}],
 allr:['body',(k,l,h,t)=>{ring_(5,14.5,6.8,l,-1.57+t*.3);d_(0,0,5,h)}],
 thorn_:0,
 prickle:['near',(k,l,h,t,w)=>{d_(0,0,11,l);const p=17+sn(t*4)*(1+w);ring_(10,p,2.8,h)}],
 fang:['risk',(k,l,h,t)=>{const o=1.5*Math.abs(sn(t*3));for(const s of[-1,1]){d_(s*9,-11-o,7,l);d_(s*9,-1,5,l);d_(s*9,7+o,3.2,l);d_(s*9,13+o,1.8,h)}}],
 fury:['risk',(k,l,h,t)=>{for(const s of[-1,1])lineD(3,s*18,-14,s*6,-6,3.6,h);const j=sn(t*24)*.9;d_(j,9,11,l)}],
 grudge:['risk',(k,l,h,t)=>{const u=fr(t*.55),e=u<.7?0:ez((u-.7)/.3);d_(0,0,(9+sn(t*16)*1.2*u)*(1-e),h);ring_(8,6+e*16,4.4*(1-e*.4)*(u<.7?.7:1),l)}],
 fever:['ember',(k,l,h,t)=>{d_(0,0,8,h);for(let i=0;i<9;i++){const u=fr(t*.6+i*.37),a=i*2.4;d_(cs(a)*(10+u*13),sn(a)*(10+u*13)-u*4,4.4*(1-u),l)}}],
 moon:['body',(k,l,h,t,w)=>{d_(0,0,10,l);const a=t*mv(w,1.7);d_(cs(a)*20,sn(a)*14,4.6,h)}],
 fragile:['risk',(k,l,h,t)=>{const o=1.5+sn(t*2);for(const[x,y,r]of[[-8,-7,9],[9,-8,7],[-7,10,7],[9,9,9.5]])d_(x+Math.sign(x)*o,y+Math.sign(y)*o,r,l)}],
 price:['risk',(k,l,h,t)=>{const u=fr(t*.7);d_(0,-7,12,l);lineD(3,0,6+u*9,0,6+u*9+10,3,h,(q)=>(1-q*.5)*wrapIn(u))}],
 // moving
 slick:['move',(k,l,h,t,w)=>{for(let j=-1;j<2;j++)for(let i=0;i<4;i++){const u=fr(t*mv(w,.8)+i/4+j*.13);d_(-22+u*44,j*11,(j?3:4.4)*wrapIn(u),j?l:h)}}],
 spring:['move',(k,l,h,t)=>{const u=Math.abs(sn(t*2.6));lineD(4,0,18,0,-4-u*9,4.4,l,(q)=>1-q*.35);d_(0,-12-u*9,6,h)}],
 airy:['move',(k,l,h,t)=>{const y=sn(t*1.1)*5;d_(sn(t*.8)*5,y-4,9,h);lineD(3,-12,17,12,17,2.4,l,(q)=>.7+y*.05)}],
 glide:['move',(k,l,h,t)=>{const y=sn(t*1.2)*3;for(let i=-3;i<=3;i++)d_(i*6.6,y-7+Math.abs(i)**1.7*1.9,4.2,l);d_(0,y+8,5.6,h)}],
 flop:['near',(k,l,h,t)=>{const u=fr(t*.8),f=u<.45?(u/.45)**2:1,s=u<.45?0:ez((u-.45)/.45);d_(0,-14+f*20,9,h);for(const q of[-1,1])for(let i=0;i<3;i++)d_(q*(7+s*(8+i*6)),17-(s*(1-s))*14,4.4*(1-i*.2)*(1-s*.6),l)}],
 mom:['move',(k,l,h,t,w)=>{const u=ez(fr(t*.6));for(let i=0;i<5;i++)d_(11-i*8*u,0,9-i*1.7,i?mix(l,k,i*.14):h)}],
 trail:['tox',(k,l,h,t)=>{const x=sn(t*.9)*7;lineD(6,-20,16,20,16,4.2,l,(q,i)=>.8+.2*sn(t*2+i));d_(x,3,9,h)}],
 perch:['shot',(k,l,h,t)=>{lineD(5,-17,17,17,17,3.4,mix(k,l,.7));d_(0,3,9,l);d_(0,-15,3,h)}],
 high:['shot',(k,l,h,t)=>{const n=fr(t*.4)*3|0;[[-15,14],[0,3],[15,-9]].forEach(([x,y],i)=>d_(x,y,6.8,i===n?h:l))}],
 lunge:['move',(k,l,h,t)=>{const u=ez(fr(t*.75)*1.5);for(let i=3;i>=0;i--)d_(-14+28*Math.max(0,u-i*.14),0,8.5-i*1.7,i?mix(l,k,i*.2):h)}],
 blink:['move',(k,l,h,t)=>{const u=fr(t*.55),a=ez(u*5-1.2)*(1-ez(u*5-3.6)),q=1-a;d_(-13,0,9*q,h);d_(13,0,9*a,h);lineD(3,-4,0,4,0,1.8,l)}],
 swap:['move',(k,l,h,t)=>{const a=ez(fr(t*.45)*1.7)*Math.PI;d_(cs(a)*13,sn(a)*9,7.6,h);d_(-cs(a)*13,-sn(a)*9,7.6,l)}],
 // the gun
 split:['shot',(k,l,h,t,w)=>{const u=ez(.5+.5*sn(t*2));d_(-15,0,6,h);for(const s of[-1,0,1]){d_(0,s*6*u,4.4,l);d_(14,s*13*u,5.6,l)}}],
 rapid:['shot',(k,l,h,t,w)=>{for(let i=0;i<5;i++){const u=fr(t*mv(w,1.9)+i/5);d_(-22+u*44,0,5*wrapIn(u),i%2?l:h)}}],
 pocket:['shot',(k,l,h,t)=>{for(let j=0;j<2;j++)for(let i=0;i<3;i++)d_((i-1)*13,(j-.5)*13+sn(t*2+i)*.8,5.4,j?l:h)}],
 refill:['shot',(k,l,h,t,w)=>{const n=fr(t*mv(w,.7))*9;for(let i=0;i<8;i++){const a=-1.57+i/8*TAU;d_(cs(a)*17,sn(a)*17,i<n?4.8:2.2,i<n?h:mix(k,l,.6))}}],
 swift:['shot',(k,l,h,t)=>{const x=sn(t*2)*1.5;for(let i=4;i>=0;i--)d_(14-i*8+x,0,7.4-i*1.4,i?l:h)}],
 flat:['shot',(k,l,h,t)=>{lineD(6,-20,0,20,0,3.2,l);d_(-20+fr(t*.7)*40,0,5.6*wrapIn(fr(t*.7)),h)}],
 beam:['shot',(k,l,h,t)=>{lineD(9,-21,0,21,0,3.4,h);for(const s of[-1,1])lineD(5,-11,s*11,11,s*11,1.7,l)}],
 zip:['shot',(k,l,h,t,w)=>{const u=fr(t*1.1);d_(-24+u*48,0,6*wrapIn(u),h);for(let i=1;i<5;i++){const v=u-i*.09;if(v>0)d_(-24+v*48,0,4.6-i*.8,l)}for(const s of[-1,1])lineD(3,-8,s*12,8,s*12,1.6,mix(k,l,.7))}],
 rebound:['bounce',(k,l,h,t)=>{const P=[[-19,12,3.4],[-9,-8,5],[2,12,6.6],[14,-7,8.6]],n=fr(t*.5)*4|0;P.forEach(([x,y,r],i)=>d_(x,y,r,i===n?h:l))}],
 sbounce:['bounce',(k,l,h,t)=>{const u=fr(t*.6);lineD(4,-18,-10,-2,13,3,l);lineD(3,4,6,12,-6,3,l);d_(17,-13,6.4,h);const v=u*2;d_(v<1?-18+16*v:-2+19*(v-1),v<1?-10+23*v:13-26*(v-1),4.6,h)}],
 swell:['shot',(k,l,h,t)=>{const u=fr(t*.45);[[-18,2.4],[-10,4.4],[0,7],[14,10]].forEach(([x,r],i)=>d_(x,0,r*(1+.12*sn(t*3-i)),i===3?h:l))}],
 shove:['shot',(k,l,h,t)=>{const u=ez(fr(t*.8)*1.8);lineD(4,-12+u*7,-15,-12+u*7,15,4.4,l);d_(3+u*12,0,8,h)}],
 drill:['shot',(k,l,h,t)=>{const u=fr(t*.7);for(const y of[-17,-8.5,8.5,17])d_(0,y,4.6,mix(k,l,.6));d_(-22+u*44,0,5.4*wrapIn(u),h)}],
 skewer:['shot',(k,l,h,t)=>{d_(0,0,12,mix(k,l,.6));lineD(7,-22,0,22,0,2.8,h)}],
 shatter:['shot',(k,l,h,t)=>{const e=ez(fr(t*.6)*1.7);for(let i=0;i<6;i++){const a=i*1.05+.3;d_(cs(a)*(5+e*14),sn(a)*(5+e*14),5.6-e*1.8,i%2?l:h)}}],
 jumper:['shot',(k,l,h,t)=>{const P=[[-15,10],[0,-13],[15,8]],n=fr(t*.9)*3|0;P.forEach(([x,y],i)=>d_(x,y,6.6,i===n?h:l));lineD(3,-10.5,3,-4.5,-6,1.7,l);lineD(3,4.5,-7,10.5,2,1.7,l)}],
 spray:['shot',(k,l,h,t,w)=>{d_(-17,0,5,h);for(let i=0;i<11;i++){const u=fr(t*mv(w,.9)+i*.271),a=sn(i*7.3)*.75;d_(-14+cs(a)*u*36,sn(a)*u*32,2.8*wrapIn(u),l)}}],
 drizzle:['cold',(k,l,h,t)=>{lineD(3,-9,-14,9,-14,7,h);for(let i=0;i<5;i++){const u=fr(t*1.1+i*.37);d_(-13+i*6.5,-4+u*24,2.7*wrapIn(u),l)}}],
 comeback:['shot',(k,l,h,t)=>{const a=t*2;for(let i=5;i>=0;i--){const q=a-i*.34;d_(cs(q)*17,sn(q)*9,6.4-i*.9,i?l:h)}}],
 jam:['shot',(k,l,h,t)=>{for(const s of[-1,1])lineD(5,-13,-13*s,13,13*s,4.2,s>0?l:h)}],
 ambush:['shot',(k,l,h,t)=>{d_(-13,0,10,h);d_(5,0,3.6,l);d_(14,0,3.6,l);d_(22,0,3.6,l)}],
 finale:['shot',(k,l,h,t)=>{d_(-22,0,3.6,l);d_(-14,0,3.6,l);d_(-5,0,3.6,l);d_(12,0,10+sn(t*4),h)}],
 lucky:['burst',(k,l,h,t)=>{const n=[1,2,3,5][fr(t*.35)*4|0],P={1:[[0,0]],2:[[-9,-9],[9,9]],3:[[-11,-11],[0,0],[11,11]],5:[[-11,-11],[11,-11],[0,0],[-11,11],[11,11]]}[n];for(const[x,y]of P)d_(x,y,5.4,h);ring_(14,22,1.3,l)}],
 streak:['shot',(k,l,h,t)=>{const n=fr(t*.5)*4;for(let j=0;j<3;j++)for(let i=0;i<=j;i++)d_((j-1)*13,14-i*11,4.8,j<n?h:mix(k,l,.55))}],
 sticky:['burst',(k,l,h,t)=>{lineD(6,-20,17,20,17,3.4,mix(k,l,.6));const b=fr(t*1.6)<.5;d_(0,6,9,l);d_(0,4,3.6,b?h:mix(k,l,.4))}],
 puddle:['ember',(k,l,h,t)=>{lineD(5,-17,15,17,15,5,l);for(let i=0;i<4;i++){const u=fr(t*.6+i*.29);d_(-12+i*8,12-u*26,4.6*(1-u),h)}}],
 lob:['shot',(k,l,h,t)=>{const u=fr(t*.6),f=q=>[-19+q*38,14-4*q*(1-q)*30];for(let i=0;i<7;i++)d_(...f(i/6),2.2,l);d_(...f(u),7*wrapIn(u),h)}],
 snake:['shot',(k,l,h,t)=>{for(let i=6;i>=0;i--){const x=18-i*6.2;d_(x,sn(t*4-i*.95)*9,5.6-i*.5,i?l:h)}}],
 behind:['shot',(k,l,h,t)=>{const u=fr(t*.8);d_(0,0,7.6,h);for(const s of[-1,1])d_(s*(8+u*15),0,4.8*wrapIn(u),l)}],
 stut:['shot',(k,l,h,t)=>{const x=sn(t*2.4)*1.5;d_(9+x,0,9,h);d_(-11+x*.6,0,5.6,l)}],
 close:['near',(k,l,h,t)=>{d_(-15,0,7,l);for(let i=0;i<9;i++){const a=(i%3-1)*.62,R=9+(i/3|0)*10;d_(-13+cs(a)*R,sn(a)*R,5.2-(i/3|0)*1.7,i<3?h:l)}}],
 exec:['risk',(k,l,h,t)=>{const u=ez(fr(t*.6)*2);d_(0,12,8*(1-u*.6),l);d_(0,-17+u*17,5.4,h);lineD(2,-15,18,15,18,2.4,mix(k,l,.6))}],
 hoard:['shot',(k,l,h,t)=>{for(let j=0;j<3;j++)for(let i=0;i<=2-j;i++)d_((i-(2-j)/2)*12,14-j*11,6,j===2?h:l)}],
 mark:['risk',(k,l,h,t,w)=>{d_(0,0,5,h);ring_(4,17,4.4,l,t*.7);ring_(8,11,1.5,mix(k,l,.7),-t*.4)}],
 over:['ember',(k,l,h,t)=>{const n=fr(t*.45)*8;for(let i=0;i<7;i++){const a=Math.PI+i/6*Math.PI;d_(cs(a)*18,7+sn(a)*18,i<n?5:2.6,i<n?h:l)}}],
 quick:['shot',(k,l,h,t)=>{for(const s of[0,1])for(let i=0;i<3;i++){const u=fr(t*1.4+i/3+s*.17);d_(-20+u*40,s?8:-8,4.4*wrapIn(u),s?l:h)}}],
 snow:['cold',(k,l,h,t)=>{const u=fr(t*.35);d_(-14+u*24,10-u*4,(4+u*11)*Math.min(1,(1-u)*8),h);lineD(5,-20,19,20,15,1.9,l)}],
 breaker:['cold',(k,l,h,t)=>{const o=ez(fr(t*.55)*1.8)*4;for(const s of[-1,1]){d_(s*(5+o),-8,6.6,l);d_(s*(5+o),5,6.6,l);d_(s*(4+o),15,3.6,l)}d_(0,-19+o*2,4,h)}],
 pay:['risk',(k,l,h,t)=>{const u=fr(t*.7)*2;d_(-13,0,9,l);d_(u<1?20-u*24:-4+(u-1)*24,0,4.6*Math.min(1,u*5,(2-u)*5),h)}],
 // close quarters: bone white on slate
 punch:['near',(k,l,h,t,w)=>{const u=ez(fr(t*mv(w,.8))*3)*(1-ez(fr(t*mv(w,.8))*3-1.4)),x=-9+u*20;lineD(4,-20,4,x-8,1,3.6,mix(k,l,.55));d_(x,0,10.5,h);for(let i=-1;i<2;i++)d_(x+8.5,i*6,3.6,l)}],
 buck:['near',(k,l,h,t,w)=>{const u=ez(fr(t*mv(w,.8))*2);d_(-17,0,6,h);for(let i=-2;i<=2;i++)for(let j=0;j<2;j++)d_(-13+cs(i*.36)*(12+j*11)*(.35+.65*u),sn(i*.36)*(12+j*11)*(.35+.65*u),4.2-j*1.1,j?l:h)}],
 reel:['near',(k,l,h,t,w)=>{const u=.5+.5*sn(t*mv(w,2)),x=10+u*8;d_(-x,0,7.5,h);d_(x,0,7.5,l);lineD(4,-x+9,0,x-9,0,2,mix(k,l,.7))}],
 tough:['near',(k,l,h,t)=>{const p=sn(t*2)*1.2;d_(-7-p,0,11.5,l);d_(7+p,0,11.5,h);ring_(12,22,1.6,mix(k,l,.6),t*.2)}],
 ram:['near',(k,l,h,t,w)=>{const u=fr(t*mv(w,.8)),x=u<.5?-18+ez(u*2)*20:2-(u-.5)*40,b=u>.5?ez((u-.5)*2):0;for(let i=3;i>0;i--)d_(x-i*6*(u<.5?1:0),0,8-i*1.6,mix(k,l,.7-i*.13));d_(x,0,9,h);for(let i=-1;i<2;i++)d_(15+b*7,i*(9+b*4),4.6*(1-b*.5),l)}],
 frenzy:['near',(k,l,h,t,w)=>{for(let i=0;i<9;i++){const a=t*mv(w,3.4)-i*.38;d_(cs(a)*(17-i*.7),sn(a)*(17-i*.7),5.8-i*.55,i?l:h)}d_(0,0,4,h)}],
 // blocking
 guard:['block',(k,l,h,t,w)=>{for(let i=-2;i<=2;i++)d_(cs(i*.5)*17-3,sn(i*.5)*19,5,h);d_(-11,0,8,l)}],
 long:['block',(k,l,h,t)=>{for(let j=0;j<2;j++)for(let i=-2;i<=2;i++)d_(cs(i*.46)*(14+j*10)-4,sn(i*.46)*(16+j*8),3.8,j?l:h);d_(-13,0,6,l)}],
 wave:['block',(k,l,h,t)=>{d_(0,0,6,h);for(let j=0;j<2;j++){const u=fr(t*.8+j*.5);ring_(10,7+u*16,3.6*(1-u)+.6,l)}}],
 front:['cold',(k,l,h,t)=>{d_(0,0,7,h);const p=1+.08*sn(t*2);ring_(8,14*p,3.4,l,t*.2);ring_(8,21*p,2,l,t*.2+.39)}],
 nova:['block',(k,l,h,t)=>{const u=fr(t*.75);d_(0,0,6,h);ring_(8,8+u*15,4.4*wrapIn(u),l)}],
 catch:['block',(k,l,h,t)=>{for(let i=0;i<5;i++){const a=.35+i/4*(Math.PI-.7);d_(cs(a)*17,1+sn(a)*15,4.4,l)}const u=fr(t*.9);d_(0,-20+u*24,5*wrapIn(u),h)}],
 oasis:['seek',(k,l,h,t)=>{lineD(5,-17,15,17,15,5,l);const y=-5+sn(t*2)*2;d_(0,y,4.6,h);for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])d_(a*7,y+b*7,3.4,h)}],
 sink:['block',(k,l,h,t)=>{d_(0,0,5,h);for(let i=0;i<10;i++){const u=fr(t*.5+i/10),a=i*1.9+u*3;d_(cs(a)*(23-u*19),sn(a)*(23-u*19),3.9*wrapIn(u),l)}}],
 well:['heavy',(k,l,h,t)=>{d_(0,0,10,k);d_(0,0,7,mix(k,'#000000',.5));for(let i=0;i<9;i++){const u=fr(t*.45+i/9),a=i*2.2+u*2.4;d_(cs(a)*(24-u*14),sn(a)*(24-u*14),3.8*wrapIn(u),l)}}],
 echo:['block',(k,l,h,t)=>{const u=sn(t*2)*2;d_(7+u,0,10,mix(k,l,.55));d_(-7-u,0,10,l)}],
 mirror:['block',(k,l,h,t)=>{lineD(6,0,-20,0,20,3.4,l);const u=fr(t*.8)*2,x=u<1?20-u*14:6+(u-1)*14;d_(x,(u-1)*9,4.8,h);d_(-x,(u-1)*9,3.4,mix(k,l,.6))}],
 wind:['block',(k,l,h,t)=>{const u=fr(t*.5);d_(0,0,4+ez(u*1.3)*8,h);ring_(8,20-ez(u*1.3)*9,2.8*(1-u*.6),l,t)}],
 repel:['block',(k,l,h,t)=>{d_(0,0,7,h);for(const s of[-1,1])for(let i=0;i<6;i++){const v=(i/5-.5)*2;d_(s*(19-9*v*v+Math.abs(v)*6),v*21,2.9,l)}}],
 // things left behind
 mine:['burst',(k,l,h,t)=>{for(let i=0;i<5;i++){const a=Math.PI+i/4*Math.PI;d_(cs(a)*12,13+sn(a)*12,4.8,l)}d_(0,12,8,l);d_(0,6,3.6,fr(t)<.5?h:k)}],
 sentry:['shot',(k,l,h,t)=>{d_(-8,6,10,l);const u=fr(t*.9);d_(6+u*17,3,3.8*wrapIn(u),h);d_(-8,-10,4,h)}],
 grab:['shot',(k,l,h,t)=>{const a=t*.8;[['ember',0],['cold',1],['tox',2]].forEach(([c,i])=>d_(cs(a+i*2.09)*10,sn(a+i*2.09)*10,7.6,DCOL[c][1]))}],
 copy:['block',(k,l,h,t)=>{for(const[o,c]of[[7,mix(k,l,.5)],[-6,h]])for(const[x,y]of[[-6,-6],[6,-6],[-6,6],[6,6]])d_(x+o,y+o,4.8,c)}],
};
delete DOTS.thorn_;
const dotCol=p=>DCOL[(DOTS[p.id]||['shot'])[0]];
// draws the dots of a power centred at x,y. s: size, 1 = fills a drop of radius 40
function dotsOf(c,p,x,y,s,t=.62,w=0,look){const D=DOTS[p.id];if(!D)return;const[k,l]=DCOL[D[0]],L_=mix(l,'#ffffff',.25);c.save();c.translate(x,y);c.scale(s,s);dg=c;D[1](mix(k,INK,.25),L_,mix(l,'#ffffff',.7),t,w,look);c.restore()}
// small still versions, kept as pictures
const dotPic=new Map();
function dotIcon(c,p,x,y,r){if(!(r>.5))return;const q=Math.ceil(r*2*Math.max(1,c.getTransform().a)/16)*16,key=p.id+q;let m=dotPic.get(key);if(!m){if(dotPic.size>400)dotPic.clear();m=document.createElement('canvas');m.width=m.height=Math.min(256,q);const x=m.getContext('2d'),c_=m.width/2;x.fillStyle=mix(dotCol(p)[0],INK,.12);x.beginPath();x.arc(c_,c_,c_*.97,0,TAU);x.fill();dotsOf(x,p,c_,c_,m.width/76);dotPic.set(key,m)}c.drawImage(m,x-r,y-r,r*2,r*2)}
