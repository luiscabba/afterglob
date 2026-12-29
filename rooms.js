'use strict';
// Fourteen rooms of one palace, left the night the sand came in. Each block of an arena is a real object in its
// room, each room keeps one thing people left behind, and one thing in it still moves.
// back = wall and furniture behind the fight (dim, no bright top edge, so it never reads as a platform)
// face = what is drawn on the blocks themselves. live = the one thing that moves
const F_='#33281e',F2='#4a3a2a',GO='#a8803f';
const lit=(r,g,b)=>`rgb(${Math.min(255,r/.57)|0},${Math.min(255,g/.48)|0},${Math.min(255,b/.39)|0})`; // the colour wanted once the arena light is on it
const bx=(c,f,x,y,w,h)=>{c.fillStyle=f;c.fillRect(x,y,w,h)};
const ln=(c,s,w,...p)=>{c.strokeStyle=s;c.lineWidth=w;c.beginPath();for(let i=0;i<p.length;i+=2)i?c.lineTo(p[i],p[i+1]):c.moveTo(p[i],p[i+1]);c.stroke()};
const poly=(c,f,...p)=>{c.fillStyle=f;c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.fill()};
const disc=(c,f,x,y,r,q=r)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,r,q,0,0,T);c.fill()};
const arch=(c,x,y,w,h)=>{c.moveTo(x,y+h);c.lineTo(x,y+w/2);c.arc(x+w/2,y+w/2,w/2,Math.PI,0);c.lineTo(x+w,y+h);c.closePath()};
const both=(c,f)=>{f(0);c.save();c.translate(VW,0);c.scale(-1,1);f(1);c.restore()};
const rnd=s=>{let a=s;return()=>(a=(a*16807+11)%2147483647)/2147483647};
function wall(c,f,holes){c.fillStyle=f;c.fillRect(-1500,-1500,5400,4500);if(!holes)return;c.globalCompositeOperation='destination-out';c.beginPath();holes(c);c.fill();c.globalCompositeOperation='source-over'}
function stones(c,s,x,y,w,h,bw,bh,seed){const r=rnd(seed);c.strokeStyle=s;c.lineWidth=2;c.beginPath();for(let j=0;j*bh<h;j++){const Y=y+j*bh;if(j){c.moveTo(x,Y);c.lineTo(x+w,Y)}for(let X=x+(j%2?bw/2:bw);X<x+w-6;X+=bw)if(r()<.8){c.moveTo(X,Y);c.lineTo(X,Math.min(y+h,Y+bh))}}c.stroke()}
function books(c,x,y,w,h,seed,cs,full=.8){const r=rnd(seed);let X=x;while(X<x+w-6){const bw=6+r()*9,bh=h*(.6+r()*.34);if(X+bw>x+w)break;if(r()<full){c.fillStyle=cs[r()*cs.length|0];if(r()<.1){c.save();c.translate(X+bw+7,y+h);c.rotate(-.25);c.fillRect(-bw,-bh,bw-1.5,bh);c.restore();X+=11}else c.fillRect(X,y+h-bh,bw-1.5,bh)}else X+=14*r();X+=bw}}
function gear(c,f,x,y,r,n,a,hub){c.save();c.translate(x,y);c.rotate(a);c.fillStyle=f;c.beginPath();for(let i=0;i<n;i++){const s=T/n;c.arc(0,0,r,i*s,i*s+s*.42);c.arc(0,0,r*.86,i*s+s*.52,i*s+s*.92)}c.closePath();c.arc(0,0,r*.66,0,T,true);c.closePath();c.fill();c.lineWidth=r*.1;c.strokeStyle=f;c.beginPath();for(let i=0;i<4;i++){c.moveTo(0,0);c.lineTo(Math.cos(i*T/4)*r*.7,Math.sin(i*T/4)*r*.7)}c.stroke();c.beginPath();c.arc(0,0,r*.17,0,T);c.fill();c.restore()}
const blob=(c,f,x,y,s)=>{c.fillStyle=f;c.beginPath();c.moveTo(x-26*s,y);c.bezierCurveTo(x-32*s,y-34*s,x-18*s,y-54*s,x,y-54*s);c.bezierCurveTo(x+18*s,y-54*s,x+32*s,y-34*s,x+26*s,y);c.fill()};
const glow=(x,y,R,a,c='#ffb45e')=>halo(c,x,y,R,a);

const ROOMS=[
{name:'Throne Room',sky:'#d9a05c',
 back(c){const w=lit(47,27,20),d=lit(33,19,15),h=lit(66,40,27),go=lit(112,78,34);
  wall(c,w,c=>{for(const x of[330,600,1660,1930])arch(c,x,170,140,560)});
  bx(c,d,-60,860,2520,16);for(let x=-40;x<2460;x+=100){c.strokeStyle=d;c.lineWidth=3;c.strokeRect(x,900,76,400)}
  for(const x of[330,600,1660,1930]){c.strokeStyle=d;c.lineWidth=14;c.beginPath();arch(c,x,170,140,560);c.stroke();ln(c,d,5,x+70,170,x+70,730);for(const y of[330,470,610])ln(c,d,4,x,y,x+140,y);bx(c,h,x-22,730,184,16)}
  // the throne, far too big for whoever sat in it
  poly(c,go,1098,574,1098,330,1120,290,1200,250,1280,290,1302,330,1302,574);poly(c,d,1112,574,1112,338,1130,304,1200,270,1270,304,1288,338,1288,574);poly(c,lit(94,30,24),1132,520,1132,350,1200,300,1268,350,1268,520);
  bx(c,go,1076,470,46,104);bx(c,go,1278,470,46,104);disc(c,go,1099,466,27,14);disc(c,go,1301,466,27,14);bx(c,lit(112,36,28),1122,500,156,26);bx(c,go,1122,526,156,8);
  // the crown, dropped on the way down
  c.save();c.translate(935,749);c.rotate(.42);poly(c,lit(196,146,62),-34,0,-38,-36,-20,-18,0,-44,20,-18,38,-36,34,0);bx(c,lit(140,98,40),-34,-9,68,9);c.restore()},
 face(c){both(c,m=>{bx(c,'#2c1512',132,-400,96,930);poly(c,'#2c1512',132,528,180,556,228,528);bx(c,GO+'88',132,500,96,3);
   blob(c,m?'#1a0d0b':'#7a5a2c',180,330,1.1);if(!m){for(const x of[172,188])disc(c,'#2c1512',x,298,4,7)}else{ln(c,'#5a3a24',4,142,262,218,350);ln(c,'#5a3a24',4,214,256,150,356);ln(c,'#5a3a24',3,150,300,222,312)}
   for(const[x,y,w]of[[300,1110,270],[570,930,240],[810,750,240]])for(let X=x+30;X<x+w-10;X+=60)ln(c,F_,2,X,y+26,X,y+58)});
  poly(c,'#4a1a16',1135,573,1265,573,1282,750,1118,750);poly(c,'#40160f',1118,750,1282,750,1300,930,1100,930);poly(c,'#36120e',1100,930,1300,930,1318,1110,1082,1110);poly(c,'#2a0f0c',1082,1110,1318,1110,1336,1350,1064,1350);
  for(const[y,l,r]of[[573,1135,1265],[750,1118,1282],[930,1100,1300],[1110,1082,1318]]){bx(c,'#7a2a20',l,y,r-l,4)}ln(c,GO+'77',3,1147,573,1078,1350);ln(c,GO+'77',3,1253,573,1322,1350);
  bx(c,'#2c1512',960,-400,480,640);for(let i=0;i<8;i++){c.fillStyle=i%2?'#3a1a15':'#2c1512';c.beginPath();c.arc(990+i*60,240,30,0,Math.PI);c.fill()}bx(c,GO+'99',960,236,480,3);for(let x=960;x<1440;x+=60)ln(c,'#20100d',3,x,-300,x,232)},
 live(t){glow(935,735,90,.16+.07*Math.sin(t*1.7),'#e39a45')}},

{name:'Gatehouse',sky:'#e08a58',
 back(c){const w=lit(44,29,22),d=lit(30,20,16),s=lit(74,44,29),far=lit(86,52,34);
  // out there: the last of the caravan
  const y0=742;for(const[x,k]of[[840,.6],[905,.7],[1375,1.05],[1492,1.15]]){const y=y0+(k-.6)*30;c.save();c.translate(x,y);c.scale(k,k);poly(c,s,-34,-12,-30,-34,-14,-46,14,-46,30,-34,34,-12);c.strokeStyle=s;c.lineWidth=4;for(const q of[-18,18]){c.beginPath();c.arc(q,-6,10,0,T);c.stroke()}c.restore()}
  for(const[x,k]of[[868,.3],[882,.26],[935,.32],[1330,.42],[1425,.46],[1446,.36],[1540,.5]])blob(c,s,x,y0+8+k*30,k);
  const hole=c=>arch(c,760,210,880,1000);c.save();c.globalCompositeOperation='source-over';const l=document.createElement('canvas');l.width=c.canvas.width;l.height=c.canvas.height;const q=l.getContext('2d');q.setTransform(c.getTransform());wall(q,w,hole);
  stones(q,d,-60,-140,2520,1600,120,60,7);q.globalCompositeOperation='destination-out';q.beginPath();hole(q);q.fill();q.globalCompositeOperation='source-over';
  for(let i=0;i<13;i++){const a=Math.PI+i/12*Math.PI;q.save();q.translate(1200,650);q.rotate(a);q.fillStyle=i===6?far:lit(56,37,28);q.fillRect(440,-52,64,104);q.strokeStyle=d;q.lineWidth=3;q.strokeRect(440,-52,64,104);q.restore()}
  both(q,()=>{bx(q,d,290,420,34,150);disc(q,d,307,420,17,17);bx(q,lit(24,16,13),715,650,45,680)});
  c.setTransform(1,0,0,1,0,0);c.drawImage(l,0,0);c.restore();
  // a cart that did not make it
  const k=lit(120,80,50);c.save();c.translate(1385,1160);c.rotate(-.16);poly(c,k,-120,-30,120,-30,104,-84,-112,-84);for(let x=-80;x<100;x+=45)ln(c,d,3,x,-82,x,-32);ln(c,k,8,118,-40,215,-8);c.restore();c.strokeStyle=k;c.lineWidth=8;c.beginPath();c.arc(1440,1132,34,0,T);c.stroke();for(let i=0;i<4;i++)ln(c,k,4,1440-32*Math.cos(i*.785),1132-32*Math.sin(i*.785),1440+32*Math.cos(i*.785),1132+32*Math.sin(i*.785));disc(c,k,1010,1161,44,9);c.beginPath();c.lineWidth=6;c.ellipse(1010,1158,40,10,0,0,T);c.stroke()},
 face(c){both(c,m=>{stones(c,'#231a13',420,660,240,690,80,46,3);stones(c,'#231a13',0,900,210,450,70,46,5);for(const y of[735,960]){c.fillStyle=m?'#1c1510':'#c98138';c.beginPath();arch(c,528,y,24,84);c.fill()}
   for(let x=425;x<650;x+=60)bx(c,'#1d1610',x,642,30,20);ln(c,F2,4,664,822,900,792);ln(c,F_,3,676,840,690,860)});
  for(let x=1128;x<1290;x+=36)ln(c,F2,8,x,-400,x,574);for(let y=20;y<580;y+=62)ln(c,F2,6,1110,y,1290,y);for(let x=1128;x<1290;x+=36)poly(c,F2,x-9,562,x+9,562,x,590);
  for(let x=930;x<1490;x+=48)ln(c,F_,2,x,788,x,838);for(let x=905;x<1500;x+=590)disc(c,F2,x,800,6);stones(c,'#231a13',840,1200,720,150,90,46,9)},
 live(t){glow(540,775,70,.3+.04*Math.sin(t*9)+.03*Math.sin(t*23));glow(540,1000,70,.3+.04*Math.sin(t*8+2))}},

{name:'Cistern',sky:'#8fb0a4',
 back(c){const w=lit(24,38,37),d=lit(16,26,26),h=lit(40,58,54),pale=lit(66,82,74);
  wall(c,w,c=>{arch(c,985,150,130,190);arch(c,1285,150,130,190)});
  stones(c,d,-60,-140,2520,1600,150,75,21);
  both(c,()=>{for(const x of[500,700]){c.fillStyle=d;c.beginPath();arch(c,x,560,150,700);c.fill();c.strokeStyle=h;c.lineWidth=10;c.beginPath();arch(c,x,560,150,700);c.stroke()}});
  for(const x of[985,1285]){c.strokeStyle=d;c.lineWidth=10;c.beginPath();arch(c,x,150,130,190);c.stroke();for(let i=1;i<4;i++)ln(c,d,6,x+i*32,150,x+i*32,340)}
  // every tide line the water left as it dropped, closer and closer together
  let y=400;for(let i=0;i<9;i++){c.globalAlpha=.75-i*.05;c.strokeStyle=pale;c.lineWidth=i?3:9;c.beginPath();for(let x=-60;x<=2460;x+=40)c.lineTo(x,y+Math.sin(x*.02+i*3)*2);c.stroke();y+=118-i*10}c.globalAlpha=1;
  // somebody kept count
  let q=430;for(let i=0;i<7;i++){for(let k=0;k<(i===6?2:4);k++)ln(c,pale,4,918+k*12,q,916+k*12,q+34);if(i<6)ln(c,pale,4,910,q+28,962,q+6);q+=58}},
 face(c){const p='#22302e',e='#3a4c47';both(c,()=>{for(const[x,w,y]of[[780,90,500]]){bx(c,'#141d1c',x+8,-400,w-16,y+400);bx(c,p,x+16,-400,16,y+400);for(let Y=60;Y<y;Y+=180){bx(c,'#1c2726',x-0,Y,w,22);bx(c,e,x,Y,w,2)}bx(c,'#1c2726',x,y-30,w,30);bx(c,e,x,y-30,w,2)}
   stones(c,'#182220',0,570,450,780,110,52,2);stones(c,'#182220',450,810,210,540,105,52,4);for(let y=600;y<1340;y+=44)ln(c,e,5,392,y,428,y);ln(c,e,4,392,570,392,1350);ln(c,e,4,428,570,428,1350)});
  bx(c,'#141d1c',1150,-400,100,870);bx(c,p,1162,-400,20,870);for(let Y=40;Y<480;Y+=170){bx(c,'#1c2726',1140,Y,120,24);bx(c,e,1140,Y,120,2)}bx(c,'#1c2726',1140,444,120,36);bx(c,e,1140,444,120,2);
  stones(c,'#182220',1140,780,120,330,60,48,8);c.strokeStyle=e;c.lineWidth=5;c.beginPath();c.arc(1200,905,36,0,T);c.stroke();for(let i=0;i<3;i++)ln(c,e,4,1200-34*Math.cos(i*1.047),905-34*Math.sin(i*1.047),1200+34*Math.cos(i*1.047),905+34*Math.sin(i*1.047));stones(c,'#182220',900,1140,600,210,120,52,6);
  disc(c,'#3d5a58',1200,1112,24,2.5)},
 live(t){g.fillStyle='#a8cfc4';for(const[x,y0,y1,s]of[[825,500,1330,.0],[1575,500,1330,1.7],[1200,480,748,.9]]){const k=(t*.42+s)%2.4,h=1100*k*k*.6;if(y0+h<y1){g.globalAlpha=.75;g.beginPath();g.ellipse(x,y0+h,2.6,3+k*9,0,0,T);g.fill()}else{const e=k-Math.sqrt((y1-y0)/660);if(e<.6&&y1<900){g.globalAlpha=.5*(1-e/.6);g.strokeStyle='#a8cfc4';g.lineWidth=2;g.beginPath();g.ellipse(x,y1,8+e*70,2+e*7,0,0,T);g.stroke()}}}g.globalAlpha=1}},

{name:'Library',sky:'#e0b868',
 back(c){const w=lit(45,32,21),d=lit(29,21,15),h=lit(62,44,28),cs=[lit(64,34,24),lit(50,42,28),lit(38,44,40),lit(72,52,28),lit(44,28,26)];
  wall(c,w,c=>{for(const x of[790,1470])arch(c,x,130,140,420)});
  both(c,m=>{for(const x of[20,250,480]){const n=x===480?200:210;bx(c,h,x,150,n,970);for(let i=0;i<9;i++){bx(c,d,x+12,168+i*106,n-24,92);books(c,x+16,168+i*106,n-32,92,x+i*37+m*911,cs,.34+i*.05)}}
   c.strokeStyle=d;c.lineWidth=12;c.beginPath();arch(c,790,130,140,420);c.stroke();ln(c,d,5,860,130,860,550);ln(c,d,5,790,300,930,300);ln(c,d,5,790,430,930,430)});
  bx(c,h,-60,128,900,22);bx(c,h,1560,128,900,22);
  // a ladder somebody was still using
  ln(c,h,9,735,1108,650,330);ln(c,h,9,790,1108,705,330);for(let i=1;i<14;i++){const q=i/14;ln(c,h,6,735-85*q,1108-778*q,790-85*q,1108-778*q)}
  // the map, with a way out drawn on it
  const p=lit(110,86,52),k=lit(64,38,24);bx(c,k,990,428,420,16);bx(c,k,990,790,420,16);poly(c,p,1004,444,1396,444,1390,620,1396,790,1004,790,1010,610);c.strokeStyle=k;c.lineWidth=3;for(let i=0;i<4;i++){c.beginPath();for(let x=1020;x<=1380;x+=12)c.lineTo(x,520+i*68+Math.sin(x*.02+i*1.9)*20);c.stroke()}
  c.strokeStyle=lit(150,46,30);c.lineWidth=5;c.setLineDash([13,10]);c.beginPath();c.moveTo(1050,740);c.bezierCurveTo(1130,560,1230,770,1335,500);c.stroke();c.setLineDash([]);ln(c,lit(150,46,30),6,1036,726,1064,754);ln(c,lit(150,46,30),6,1064,726,1036,754);poly(c,lit(150,46,30),1312,492,1362,492,1350,510,1324,510);ln(c,lit(150,46,30),4,1337,490,1337,462);poly(c,lit(150,46,30),1340,464,1340,484,1356,484);
  const r=rnd(5);for(const x of[330,560,985,1420,1760,2010])for(let i=0;i<4;i++){bx(c,cs[r()*5|0],x+r()*16,1098-i*12,52+r()*18,11)}},
 face(c){const cs=['#4a2a20','#3d3424','#2c3634','#54401f','#3a2422'];const caseOf=(x,y,w,h,s,f)=>{for(let Y=y+22;Y<y+h-30;Y+=72){bx(c,'#17110c',x+10,Y,w-20,62);books(c,x+13,Y,w-26,62,s+Y,cs,f);bx(c,F_,x+6,Y+62,w-12,3)}};
  both(c,m=>{caseOf(420,870,120,240,31+m*50,.75);caseOf(810,690,120,420,12+m*77,.7);caseOf(600,-14,120,440,64+m*9,.85);for(let X=30;X<180;X+=50)ln(c,F_,3,X,712,X+20,746)});
  caseOf(1080,-14,240,420,99,.8);bx(c,F_,1100,930,90,70);bx(c,F_,1210,930,90,70);bx(c,F_,1100,1012,90,70);bx(c,F_,1210,1012,90,70);for(const x of[1145,1255])for(const y of[965,1047])disc(c,'#6d5230',x,y,5);
  // lamp and open book: whoever was reading meant to come back
  poly(c,'#5e4a30',1118,900,1150,900,1138,892,1138,846,1130,846,1130,892);poly(c,'#e8a850',1108,850,1160,850,1148,812,1120,812);poly(c,'#b49a70',1200,899,1244,888,1288,899,1288,891,1244,878,1200,891);ln(c,'#5e4a30',2,1244,879,1244,890);for(let x=230;x<2200;x+=120)ln(c,'#201812',2,x,1140,x+70,1140)},
 live(t){glow(1134,850,230,.42+.02*Math.sin(t*11)+.02*Math.sin(t*5.3));g.fillStyle='#ffe2ab';for(let i=0;i<(LITE?5:10);i++){const a=t*.14+i*2.4;g.globalAlpha=.32*Math.max(0,Math.sin(a*2+i));g.fillRect(1134+Math.sin(a*1.3+i)*110,850-((t*9+i*37)%170)+30,2.4,2.4)}g.globalAlpha=1}},

{name:'Clock Tower',sky:'#d8ae86',
 back(c){const w=lit(40,29,31),d=lit(26,19,21),h=lit(60,43,38),X=1200,Y=470,R=430;
  wall(c,w,c=>{c.arc(X,Y,R,0,T)});c.fillStyle=lit(120,84,58);c.globalAlpha=.5;c.beginPath();c.arc(X,Y,R,0,T);c.fill();c.globalAlpha=1;
  c.strokeStyle=d;c.lineWidth=34;c.beginPath();c.arc(X,Y,R+8,0,T);c.stroke();c.lineWidth=5;c.beginPath();c.arc(X,Y,R-96,0,T);c.stroke();
  for(let i=0;i<60;i++){const a=i/60*T,q=i%5?20:78;ln(c,d,i%5?5:17,X+Math.sin(a)*(R-10-q),Y-Math.cos(a)*(R-10-q),X+Math.sin(a)*(R-10),Y-Math.cos(a)*(R-10))}
  for(let i=0;i<8;i++){const a=i/8*T+.2;ln(c,d,4,X,Y,X+Math.sin(a)*(R-98),Y-Math.cos(a)*(R-98))}
  // stopped at seven minutes to eight, seen from behind
  const hand=(a,l,w)=>{const s=Math.sin(a),k=-Math.cos(a);poly(c,INK,X-k*w-s*60,Y+s*w-k*60,X+s*l*.72-k*w*1.5,Y+k*l*.72+s*w*1.5,X+s*l,Y+k*l,X+s*l*.72+k*w*1.5,Y+k*l*.72-s*w*1.5,X+k*w-s*60,Y-s*w-k*60)};hand(T*7/60,R-40,9);hand(T*4.12/12,R-170,14);
  both(c,()=>{for(let x=20;x<700;x+=170)bx(c,d,x,930,12,420);bx(c,h,-60,925,820,14)});bx(c,h,470,-140,22,800);bx(c,h,1908,-140,22,800)},
 face(c){both(c,()=>{for(let Y=700;Y<1340;Y+=110){bx(c,'#241a16',608,Y,104,60);bx(c,F_,608,Y,104,2);disc(c,F2,624,Y+30,5);disc(c,F2,696,Y+30,5)}stones(c,'#211815',0,900,420,450,105,56,12);for(let x=316;x<420;x+=26)ln(c,F_,3,x,684,x,780);bx(c,'#2b1f1a',252,-400,96,790);bx(c,GO+'66',252,386,96,3);for(let X=740;X<890;X+=36)disc(c,F2,X,1050,4)});
  // the great weight
  bx(c,'#241a16',1122,-400,156,1000);bx(c,GO+'88',1122,560,156,4);bx(c,GO+'88',1122,-20,156,4);c.strokeStyle=GO+'88';c.lineWidth=3;c.strokeRect(1140,20,120,500);blob(c,'#3a2a20',1200,330,1.4)},
 mid(t){const m='#47332a',k=Math.floor(t),e=Math.min(1,(t-k)*9),j=(k%2?1-e:e)*.075;gear(g,m,190,470,170,20,j*.9);gear(g,m,428,560,92,11,-j*1.66+.2);gear(g,m,560,390,74,9,j*2);gear(g,m,2210,470,170,20,-j*.9);gear(g,m,1972,560,92,11,j*1.66+.2);gear(g,m,1840,390,74,9,-j*2)},
 live(t){const k=Math.floor(t),e=Math.min(1,(t-k)*9),j=(k%2?1-e:e)*.075,a=T*7/60+j*.35;ln(g,INK,5,1200,470,1200+Math.sin(a+.6)*360,470-Math.cos(a+.6)*360);disc(g,INK,1200,470,30)}},

{name:'Kitchen',sky:'#e08f55',
 back(c){const w=lit(52,31,21),d=lit(36,21,15),h=lit(74,46,29),pot=lit(92,50,28);
  wall(c,w,c=>{both(c,()=>c.rect(420,250,210,230))});
  c.strokeStyle=d;c.lineWidth=2;c.beginPath();for(let y=610;y<1110;y+=62){c.moveTo(-60,y);c.lineTo(2460,y)}for(let j=0;j<9;j++)for(let x=-60+(j%2)*50;x<2460;x+=100){c.moveTo(x,610+j*62);c.lineTo(x,672+j*62)}c.stroke();bx(c,h,-60,596,2520,14);
  for(const x of[420,1770]){c.strokeStyle=d;c.lineWidth=14;c.strokeRect(x,250,210,230);ln(c,d,6,x+105,250,x+105,480);ln(c,d,6,x,365,x+210,365);bx(c,h,x-20,480,250,14)}
  bx(c,d,1030,-140,340,1250);stones(c,lit(28,17,12),1030,-140,340,1250,86,54,3);c.fillStyle=lit(20,10,7);c.beginPath();arch(c,960,760,480,360);c.fill();c.strokeStyle=h;c.lineWidth=16;c.beginPath();arch(c,960,760,480,360);c.stroke();
  // pans under the shelf
  both(c,()=>{ln(c,d,6,700,150,1000,150);[[730,34],[800,26],[868,38],[945,24]].forEach(([x,r],i)=>{ln(c,d,3,x,150,x,206);bx(c,pot,x-3,200,6,44);disc(c,pot,x,244+r,r);disc(c,lit(60,32,20),x,244+r,r*.72)})});
  // supper for four, poured and never touched
  const T0=1985;bx(c,h,T0-160,985,320,14);bx(c,d,T0-130,999,14,111);bx(c,d,T0+116,999,14,111);[[232,64,50],[60,150,96],[66,110,190],[142,98,200]].forEach((q,i)=>{const x=T0-112+i*75;c.fillStyle=lit(q[0]*.62,q[1]*.62,q[2]*.62);c.beginPath();c.arc(x,966,24,0,Math.PI);c.fill();bx(c,lit(q[0]*.8,q[1]*.8,q[2]*.8),x-26,963,52,5);bx(c,lit(q[0]*.4,q[1]*.4,q[2]*.4),x-9,980,18,6)});
  for(const x of[T0-205,T0+205]){bx(c,d,x-26,1040,52,10);bx(c,d,x-22,1050,7,60);bx(c,d,x+15,1050,7,60)}
  bx(c,h,395,985,150,14);bx(c,d,408,999,12,111);bx(c,d,520,999,12,111);poly(c,lit(96,74,44),430,985,445,952,490,944,515,985);disc(c,lit(90,40,24),462,1090,20);disc(c,lit(84,56,26),500,1092,18)},
 face(c){both(c,m=>{bx(c,F_,614,900,152,84);bx(c,F_,614,996,152,96);bx(c,'#17100b',622,908,136,68);bx(c,'#17100b',622,1004,136,80);bx(c,'#8a6234',666,938,48,5);bx(c,'#8a6234',666,1040,48,5);
   for(let x=20;x<320;x+=60)bx(c,F_,x,806,34,3);const js=['#5a3020','#3e4a34','#6a4a22','#33403f'];const r=rnd(8+m*40);for(let x=30;x<270;x+=52){const h=28+r()*26,q=js[r()*4|0];bx(c,q,x,780-h,32,h);bx(c,'#8a6a42',x-1,780-h-6,34,7)}
   for(const[x,q]of[[890,40],[960,28],[1030,46]]){const y=600;disc(c,'#3a2417',x+20,y-3,q*.7,4);c.strokeStyle='#5a3a24';c.lineWidth=3;c.beginPath();c.arc(x+20,y-q*.5-2,q*.5,0,T);c.stroke()}});
  bx(c,'#1f1510',1152,-400,96,1230);stones(c,'#2c1e16',1140,-20,120,850,60,44,7);bx(c,F2,1140,816,120,4);for(let x=890;x<1520;x+=70)ln(c,F_,2,x,616,x,646);for(let x=270;x<2140;x+=110)ln(c,'#211710',2,x,1136,x+60,1136);
  // the pot on its chain
  ln(c,'#3a2a1f',4,1200,840,1200,930);c.strokeStyle='#4a3426';c.lineWidth=5;c.beginPath();c.arc(1200,968,42,Math.PI,0);c.stroke()},
 live(t){glow(1200,1070,430,.5+.05*Math.sin(t*7)+.04*Math.sin(t*17),'#ff7a35');for(let i=0;i<9;i++){const x=985+i*54,h=30+12*Math.sin(t*(5+i%3)+i*1.9)+7*Math.sin(t*13+i*4),w=26;for(const[k,f]of[[1,'#c9451f'],[.62,'#ff8a3a'],[.32,'#ffd27a']]){g.fillStyle=f;g.beginPath();g.moveTo(x-w*k,1096);g.quadraticCurveTo(x-w*k*.8,1096-h*k*.6,x+Math.sin(t*6+i)*7*k,1096-h*k*1.35);g.quadraticCurveTo(x+w*k*.8,1096-h*k*.6,x+w*k,1096);g.fill()}}
  g.fillStyle='#120c08';g.beginPath();g.arc(1200,962,48,0,Math.PI);g.fill();g.fillRect(1146,956,108,9);
  g.strokeStyle='#e9d3b0';g.lineWidth=3;for(let i=0;i<4;i++){const x=1873+i*75,q=(t*.35+i*.27)%1;g.globalAlpha=.24*Math.sin(q*Math.PI);g.beginPath();for(let k=0;k<6;k++)g.lineTo(x+Math.sin(k*1.1+t*2+i)*5,950-q*36-k*9);g.stroke()}g.globalAlpha=1}},

{name:'Cellar',sky:'#a89a80',
 back(c){const w=lit(35,31,26),d=lit(22,19,17),h=lit(52,45,35),wd=lit(58,40,26);
  wall(c,w);stones(c,d,-60,-140,2520,1600,130,58,33);
  both(c,()=>{for(const x of[270,600]){c.strokeStyle=h;c.lineWidth=26;c.beginPath();arch(c,x,330,290,900);c.stroke();c.fillStyle=d;c.beginPath();arch(c,x+8,338,274,900);c.fill()}
   for(const[x,y]of[[340,985],[480,985],[410,870]]){disc(c,wd,x,y,64);c.strokeStyle=d;c.lineWidth=5;for(const q of[62,44])c.beginPath(),c.arc(x,y,q,0,T),c.stroke();ln(c,d,3,x-60,y,x+60,y);ln(c,d,3,x-52,y-28,x+52,y-28);ln(c,d,3,x-52,y+28,x+52,y+28);disc(c,h,x,y+36,7)}
   for(let i=0;i<4;i++)for(let k=0;k<4;k++)disc(c,lit(34,46,34),668+k*50,470+i*62,17);c.strokeStyle=wd;c.lineWidth=6;for(let i=0;i<=4;i++)ln(c,wd,6,640,440+i*62,845,440+i*62)});
  // the door they barred from this side
  c.fillStyle=h;c.beginPath();arch(c,985,560,430,520);c.fill();c.fillStyle=wd;c.beginPath();arch(c,1010,585,380,480);c.fill();for(let x=1048;x<1390;x+=48)ln(c,d,4,x,600,x,1052);for(const y of[770,960]){bx(c,d,1010,y,380,18);for(const x of[1030,1370])disc(c,h,x,y+9,5)}
  const pl=lit(82,60,38);for(const[x,y,a]of[[1060,800,-.13],[1340,850,.17],[1335,905,-.08],[1060,900,.1]]){c.save();c.translate(x,y);c.rotate(a);bx(c,pl,-125,-15,250,30);disc(c,d,-108,0,4);disc(c,d,108,0,4);c.restore()}
  c.strokeStyle=lit(96,78,56);c.lineWidth=3;for(let i=0;i<4;i++){c.beginPath();c.moveTo(1322+i*11,985);c.quadraticCurveTo(1312+i*11,1010,1326+i*11,1044);c.stroke()}},
 face(c){both(c,m=>{stones(c,'#211c17',0,780,240,570,80,50,14);bx(c,'#1e1915',784,-400,52,1000);for(let X=850;X<970;X+=36)ln(c,F_,3,X,584,X,622);const r=rnd(3+m*8);for(let x=850;x<970;x+=30){const h=30+r()*14;bx(c,r()<.5?'#34402f':'#4a2c22',x,570-h*.62,16,h*.62);bx(c,r()<.5?'#34402f':'#4a2c22',x+5,570-h,6,h*.5)}});
  bx(c,'#1e1915',1122,-400,156,1100);stones(c,'#2a231c',1122,0,156,700,78,50,5);bx(c,F2,1110,700,180,3);stones(c,'#1d1814',360,1080,1680,270,120,52,11)},
 live(t){const k=t%11,sh=k>4&&k<6.4?(k-4)/1.4:-1,j=k>8&&k<8.9?Math.max(0,Math.sin((k-8)*21))*1:0;g.fillStyle='#ffca7a';g.globalAlpha=.85;g.fillRect(1012,1044,96,6);g.fillRect(1292,1044,96,6);if(sh>=0){g.fillStyle=INK;g.globalAlpha=1;g.fillRect(1000+sh*400-45,1043,90,8)}g.globalAlpha=1;glow(1060,1046,110,.2+.1*j);glow(1340,1046,110,.2+.1*j);
  if(j>0){g.fillStyle='#8d7a5c';for(let i=0;i<8;i++){g.globalAlpha=.5*j;g.fillRect(1015+i*52,590+((t*160+i*61)%420),3,5)}g.globalAlpha=1}}},

{name:'Boathouse',sky:'#78a6ff',
 back(c){const w=lit(33,34,36),d=lit(20,21,24),rib=lit(70,50,34),rb=lit(48,35,26),h=lit(52,46,40);
  wall(c,w,c=>{c.moveTo(380,1400);c.lineTo(380,420);c.lineTo(1200,90);c.lineTo(2020,420);c.lineTo(2020,1400);c.closePath()});
  for(let y=-140;y<1350;y+=54){ln(c,d,3,-60,y,372,y);ln(c,d,3,2028,y,2460,y)}
  c.strokeStyle=h;c.lineWidth=26;c.beginPath();c.moveTo(380,1400);c.lineTo(380,420);c.lineTo(1200,90);c.lineTo(2020,420);c.lineTo(2020,1400);c.stroke();ln(c,h,16,380,470,2020,470);ln(c,h,12,790,255,790,470);ln(c,h,12,1610,255,1610,470);
  // the ship that was meant to carry everyone. Half its ribs were never cut
  c.strokeStyle=rb;c.lineWidth=13;for(let i=0;i<15;i++){const x=610+i*84,q=(x-1200)/640,top=640+q*q*90+(i>8?(i-8)*46:0),bot=1172-q*q*150;c.beginPath();c.moveTo(x-26,top);c.quadraticCurveTo(x-52+q*30,(top+bot)/2+40,x+4,bot);c.stroke()}
  c.fillStyle=rib;c.beginPath();c.moveTo(520,650);c.quadraticCurveTo(640,1175,1200,1190);c.quadraticCurveTo(1690,1185,1850,1000);c.lineTo(1862,1030);c.quadraticCurveTo(1710,1222,1200,1226);c.quadraticCurveTo(600,1212,492,640);c.fill();
  c.strokeStyle=rib;c.lineWidth=20;for(let i=0;i<6;i++){c.beginPath();c.moveTo(548+i*14,790+i*62);c.quadraticCurveTo(700+i*18,880+i*56,930-i*18,905+i*52);c.stroke()}
  ln(c,rib,16,520,655,492,560);disc(c,rib,488,556,22);both(c,()=>{ln(c,h,14,700,1350,760,1180);ln(c,h,14,930,1350,930,1210)});
  // hooks for the small boats: three empty, all gone
  for(let i=0;i<3;i++){const y=600+i*165;bx(c,h,70,y,250,10);for(const x of[100,280]){ln(c,h,7,x,y,x,y+44);c.lineWidth=7;c.strokeStyle=h;c.beginPath();c.arc(x+14,y+44,14,0,Math.PI);c.stroke()}}
  bx(c,h,2080,600,230,10);for(const[x,l]of[[2110,110],[2160,86],[2210,120],[2265,70]]){ln(c,rb,7,x,610,x,610+l);bx(c,h,x-13,600+l,26,30)}},
 face(c){both(c,()=>{for(let y=724;y<1340;y+=48)ln(c,'#26211d',2,0,y,330,y);for(let y=1084;y<1340;y+=48)ln(c,'#26211d',2,330,y,540,y);for(let x=40;x<330;x+=96)ln(c,F_,3,x,692,x,722);bx(c,F2,300,662,14,28);bx(c,F2,294,656,26,8);
   bx(c,'#1c1816',672,-400,126,880);for(let y=0;y<480;y+=80)ln(c,F_,4,672,y,798,y+60);disc(c,F2,735,452,18);disc(c,INK,735,452,8);for(let x=860;x<1010;x+=50)ln(c,F_,2,x,1222,x+26,1222)});
  bx(c,'#1c1816',1152,-400,96,1080);for(let y=0;y<680;y+=68)ln(c,F_,4,1152,y,1248,y+50);disc(c,F2,1200,650,20);disc(c,INK,1200,650,9);stones(c,'#231e1a',1110,1080,180,270,90,46,4)},
 live(t){const a=Math.sin(t*.9)*.2,X=735,Y=490,x=X+Math.sin(a)*92,y=Y+Math.cos(a)*92;ln(g,'#1c1816',3,X,Y,x,y);glow(x,y+18,170,.42,'#ffb45e');poly(g,'#1c1816',x-13,y,x+13,y,x+16,y+36,x-16,y+36);g.fillStyle='#ffca7a';g.fillRect(x-8,y+8,16,20)}},

{name:'Observatory',sky:'#5a72e8',
 back(c){const w=lit(30,29,40),d=lit(20,19,28),h=lit(48,45,58),br=lit(108,80,44),b2=lit(74,54,32);
  // the dome, open to the sky, and one low window
  const slit=c=>{c.moveTo(1010,-160);c.lineTo(1390,-160);c.lineTo(1330,420);c.lineTo(1070,420);c.closePath()};const r=rnd(11);c.fillStyle=lit(17,20,46);c.fillRect(980,-160,440,600);c.fillStyle=lit(190,186,170);for(let i=0;i<90;i++){const q=r();c.globalAlpha=.3+q*.7;disc(c,lit(190,186,170),1010+r()*380,-140+r()*560,1+q*2.4)}c.globalAlpha=1;
  const l=document.createElement('canvas');l.width=c.canvas.width;l.height=c.canvas.height;const q=l.getContext('2d');q.setTransform(c.getTransform());wall(q,w,c=>{slit(c);c.moveTo(1990,560);c.arc(1860,560,130,0,T)});
  for(let i=0;i<9;i++){q.strokeStyle=i%2?d:h;q.lineWidth=i%2?4:9;q.beginPath();q.ellipse(1200,980,1240-i*36,1180-i*70,0,Math.PI,T);if(i<4)q.stroke()}
  for(const k of[-3,-2,-1,1,2,3]){q.strokeStyle=d;q.lineWidth=6;q.beginPath();q.moveTo(1200+k*70,-160);q.quadraticCurveTo(1200+k*330,260,1200+k*395,980);q.stroke()}
  q.globalCompositeOperation='destination-out';q.beginPath();slit(q);q.moveTo(1990,560);q.arc(1860,560,130,0,T);q.fill();q.globalCompositeOperation='source-over';q.strokeStyle=h;q.lineWidth=14;q.beginPath();slit(q);q.stroke();q.lineWidth=18;q.beginPath();q.arc(1860,560,130,0,T);q.stroke();
  c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(l,0,0);c.restore();
  // through the window: the storm, standing on the horizon
  c.save();c.beginPath();c.arc(1860,560,121,0,T);c.clip();bx(c,lit(96,66,46),1730,430,260,260);for(let i=0;i<7;i++)disc(c,lit(58+i*7,38+i*4,28+i*2),1745+i*40,600-((i*53)%60),58,74);bx(c,lit(38,28,24),1730,630,260,70);c.restore();
  // the telescope is not pointed at the stars
  c.save();c.translate(1200,700);c.rotate(-.205);bx(c,b2,-330,-34,340,68);bx(c,br,0,-46,300,92);bx(c,b2,300,-58,190,116);bx(c,br,486,-66,22,132);bx(c,br,-350,-22,24,44);bx(c,lit(140,106,60),0,-46,12,92);bx(c,lit(140,106,60),288,-52,14,104);c.restore();disc(c,b2,1200,712,46);disc(c,br,1200,712,22);poly(c,b2,1168,730,1232,730,1262,842,1138,842);
  // charts, all crossed out but one
  for(let i=0;i<3;i++){const x=250+i*150,y=360+(i%2)*26;poly(c,lit(82,74,62),x,y,x+118,y+4,x+114,y+150,x-4,y+146);c.strokeStyle=lit(40,34,34);c.lineWidth=2;for(const s of[24,42]){c.beginPath();c.arc(x+58,y+74,s,0,T);c.stroke()}if(i<2){ln(c,lit(120,44,34),5,x+14,y+20,x+102,y+130);ln(c,lit(120,44,34),5,x+102,y+20,x+14,y+130)}else{c.strokeStyle=lit(196,146,62);c.lineWidth=5;c.beginPath();c.arc(x+82,y+52,15,0,T);c.stroke()}}},
 face(c){both(c,()=>{stones(c,'#1d1a24',0,990,360,360,90,56,3);stones(c,'#1d1a24',630,960,120,390,60,56,6);for(const[x,y,w]of[[270,570,180],[420,780,150],[780,630,180]]){for(let X=x+16;X<x+w-10;X+=30)ln(c,'#3a3444',2,X,y+20,X+14,y+46);ln(c,GO+'66',3,x,y+56,x+w,y+56)}});
  stones(c,'#1d1a24',900,1110,600,240,120,56,9);bx(c,'#241f2c',1126,860,148,200);c.strokeStyle=GO+'88';c.lineWidth=3;c.strokeRect(1140,874,120,172);disc(c,GO+'66',1200,960,34);disc(c,'#241f2c',1200,960,24);bx(c,'#201c28',1152,-400,96,770);bx(c,GO+'77',1140,360,120,4)},
 mid(t){const X=560,Y=230;for(const[R,s,z,f]of[[150,.16,13,'#7d5f38'],[104,.27,9,'#5b6f8f'],[62,.5,7,'#8c4a3a']]){g.strokeStyle='#4a4250';g.lineWidth=2;g.beginPath();g.ellipse(X,Y,R,R*.3,0,0,T);g.stroke();disc(g,f,X+Math.cos(t*s)*R,Y+Math.sin(t*s)*R*.3,z)}ln(g,'#4a4250',3,X,-160,X,Y);disc(g,'#a8803f',X,Y,17)},
 live(t){for(let i=0;i<5;i++){const k=Math.sin(t*(.7+i*.23)+i*2);if(k>.6){g.fillStyle='#e8ecff';g.globalAlpha=(k-.6)*1.6;g.fillRect(1090+i*52,60+((i*97)%260),3,3)}}g.globalAlpha=1}},

{name:'Greenhouse',sky:'#a4d49a',
 back(c){const fr=lit(38,42,34),d=lit(24,28,23),lf=lit(38,58,36),l2=lit(30,45,30),dry=lit(66,52,32);
  // glass from wall to wall
  wall(c,fr,c=>{for(let i=0;i<8;i++)for(let j=0;j<4;j++){const x=20+i*300;c.rect(x,30+j*230,272,j===3?120:214)}});
  c.strokeStyle=fr;c.lineWidth=22;for(let i=0;i<4;i++){c.beginPath();c.moveTo(-60,i*200-100);c.quadraticCurveTo(1200,i*200-560,2460,i*200-100);c.stroke()}for(let i=0;i<8;i++)ln(c,fr,5,156+i*300,0,156+i*300,850);
  c.fillStyle=lit(82,64,42);c.beginPath();c.moveTo(-60,850);for(let x=-60;x<=2460;x+=40)c.lineTo(x,760-60*Math.sin(x*.0016+.7)-((x>1500)?(x-1500)*.09:0));c.lineTo(2460,850);c.fill();for(let i=0;i<=8;i++)bx(c,fr,-8+i*300,0,28,860);
  bx(c,d,-60,850,2520,600);for(let x=-60;x<2460;x+=120){c.strokeStyle=fr;c.lineWidth=3;c.strokeRect(x,850,120,500)}
  const leaf=(x,y,a,s,f)=>{c.save();c.translate(x,y);c.rotate(a);c.fillStyle=f;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-s*.32,-s*.5,0,-s);c.quadraticCurveTo(s*.32,-s*.5,0,0);c.fill();c.restore()};const bush=(x,y,n,s,f,f2)=>{for(let i=0;i<n;i++){const a=(i/(n-1)-.5)*2.5;leaf(x,y,a,s*(1-.28*Math.abs(a)/1.25)*(.85+((i*37)%10)/33),i%2?f:f2)}};
  // everything here died except what somebody kept watering
  for(const[x,s,k]of[[90,240,1],[360,190,1],[700,220,0],[930,170,0],[1480,180,0],[1690,230,0],[2030,200,1],[2300,260,1]]){bush(x,1055,9,s,k?dry:lf,k?lit(52,42,28):l2);poly(c,lit(70,44,30),x-46,1050,x+46,1050,x+34,1110,x-34,1110)}
  for(const[x,l]of[[210,250],[1000,190],[1400,230],[2190,270]]){ln(c,d,4,x,-140,x,l);poly(c,lit(70,44,30),x-32,l,x+32,l,x+22,l+42,x-22,l+42);for(let i=0;i<5;i++){c.strokeStyle=x>900&&x<1500?lf:dry;c.lineWidth=5;c.beginPath();c.moveTo(x-26+i*13,l);c.quadraticCurveTo(x-50+i*25,l+50,x-44+i*22,l+110+(i*41)%50);c.stroke()}}},
 face(c){both(c,m=>{// caps
   const x=510,y=1200;bx(c,'#4a3f34',576,1222,48,140);c.fillStyle=m?'#6a4a78':'#8a3f34';c.beginPath();c.moveTo(x-4,y+38);c.quadraticCurveTo(x+4,y,x+44,y);c.lineTo(x+136,y);c.quadraticCurveTo(x+176,y,x+184,y+38);c.quadraticCurveTo(x+90,y+60,x-4,y+38);c.fill();for(const[a,b,q]of[[40,18,9],[88,14,12],[136,20,8],[64,34,5],[116,34,6]])disc(c,'#e6d2b0',x+a,y+b,q,q*.7);
   stones(c,'#1a2018',0,1080,420,270,105,54,3);for(let X=276;X<480;X+=40)ln(c,'#2c3a28',3,X,744,X+20,776);
   bx(c,'#33241a',788,972,74,378);bx(c,'#4a3424',780,960,90,16);for(let i=0;i<5;i++)disc(c,'#2f4a2c',792+i*17,956-(i%2)*8,13,9);
   bx(c,'#171c15',612,-400,36,1040);for(let Y=20;Y<640;Y+=44){disc(c,'#2f4a2c',612+((Y/44|0)%2)*36,Y,15,9);disc(c,'#263d25',622+((Y/44|0)%2)*14,Y+20,12,8)}});
  stones(c,'#1a2018',870,1140,660,210,110,54,8);bx(c,'#2d2018',1122,796,156,314);for(let y=850;y<1100;y+=64)bx(c,'#3d2c20',1110,y,180,8);bx(c,'#3a2a1c',1110,790,180,14);
  // the one still alive, and its watering can
  ln(c,'#5f9a4c',5,1200,784,1200,742);c.fillStyle='#7cc060';for(const a of[-.9,.9,-.3,.35]){c.save();c.translate(1200,750);c.rotate(a);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-9,-16,0,-32);c.quadraticCurveTo(9,-16,0,0);c.fill();c.restore()}poly(c,'#6d7f86',1240,752,1270,752,1272,780,1238,780);ln(c,'#6d7f86',4,1240,770,1222,754)},
 live(t){glow(1200,735,120,.3+.04*Math.sin(t*2),'#9be07a');for(const x of[600,1800]){const e=t-(pads_[x]??-9);if(e<.5){const k=Math.sin(e*24)*(1-e/.5)*10;g.fillStyle='#e6d2b0';g.globalAlpha=1-e*2;for(let i=0;i<6;i++)g.fillRect(x-70+i*28,1190-e*150-(i%3)*16+k,4,4)}}g.globalAlpha=1;for(let i=0;i<(LITE?5:11);i++){const a=t*.23+i*1.9;g.globalAlpha=.5*Math.max(0,Math.sin(a*2.1));g.fillStyle='#d8f0a0';g.fillRect(((i*263+t*9)%2200)+100+Math.sin(a)*40,560+Math.sin(a*1.4+i)*260,3,3)}g.globalAlpha=1}},

{name:'Theatre',sky:'#a06a50',
 back(c){const w=lit(44,20,20),d=lit(27,13,14),h=lit(66,32,28),go=lit(118,82,38),cu=lit(84,24,24),c2=lit(62,17,19);
  wall(c,w);for(let x=-60;x<2460;x+=80)bx(c,d,x,-140,3,1500);
  // the last set: a paper sea, a paper moon, a paper ship
  bx(c,lit(28,36,52),560,120,1280,760);disc(c,lit(150,132,96),1560,330,78);disc(c,lit(28,36,52),1530,312,66);const r=rnd(4);for(let i=0;i<34;i++)disc(c,lit(130,120,96),600+r()*1200,150+r()*330,2.5);
  poly(c,lit(104,74,48),850,640,1070,640,1034,706,886,706);ln(c,lit(80,56,38),8,960,640,960,470);poly(c,lit(150,134,104),966,478,966,626,1058,626);poly(c,lit(134,118,90),954,500,954,626,886,626);
  for(let k=0;k<3;k++){c.fillStyle=lit(30+k*9,52+k*10,70+k*8);c.beginPath();c.moveTo(560,880);for(let x=560;x<=1840;x+=20)c.lineTo(x,690+k*46-Math.abs(Math.sin(x*.02+k*.8))*24);c.lineTo(1840,880);c.fill()}
  // the arch and its curtains
  bx(c,go,520,60,1360,26);bx(c,d,520,86,1360,40);both(c,()=>{bx(c,go,520,60,34,830);bx(c,h,488,60,32,830);for(let i=0;i<5;i++){c.fillStyle=i%2?cu:c2;c.beginPath();c.moveTo(554+i*30,90);c.lineTo(584+i*30,90);c.quadraticCurveTo(580+i*16,600,566+i*12,868);c.lineTo(548+i*12,868);c.quadraticCurveTo(556+i*18,600,554+i*30,90);c.fill()}bx(c,go,548,560,96,12);
   // boxes for people who are not coming
   bx(c,d,40,360,200,270);c.fillStyle=lit(18,9,10);c.beginPath();arch(c,60,380,160,250);c.fill();for(const s of[0,1]){c.fillStyle=s?cu:c2;c.beginPath();c.moveTo(60+s*160,400);c.quadraticCurveTo(100+s*80,500,66+s*148,630);c.lineTo(52+s*176,630);c.lineTo(52+s*176,400);c.fill()}});
  // under the stage: props, and a rack of costumes
  bx(c,d,540,930,1320,270);for(let x=600;x<1860;x+=210)bx(c,lit(44,28,22),x,930,14,270);for(const[x,f]of[[700,cu],[746,lit(40,48,62)],[792,lit(84,66,40)],[838,c2]])poly(c,f,x,1010,x+34,1010,x+42,1130,x-8,1130);ln(c,h,6,680,1004,890,1004);
  c.strokeStyle=lit(66,48,34);c.lineWidth=9;c.beginPath();c.arc(1500,1130,54,0,T);c.stroke();for(let i=0;i<4;i++)ln(c,lit(66,48,34),6,1500-54*Math.cos(i*.785),1130-54*Math.sin(i*.785),1500+54*Math.cos(i*.785),1130+54*Math.sin(i*.785))},
 face(c){both(c,m=>{// front row: four seats, three stuffed guests
   for(let i=0;i<4;i++){const x=22+i*106;c.fillStyle='#4a1a18';c.beginPath();c.moveTo(x,1200);c.lineTo(x,1104);c.quadraticCurveTo(x+40,1072,x+80,1104);c.lineTo(x+80,1200);c.fill();bx(c,'#31110f',x-6,1150,92,50);if(!m&&i<3){blob(c,['#5c4a36','#54503c','#5a4038'][i],x+40,1152,.86);for(const q of[-6,7])ln(c,'#1a0f0c',3,x+40+q-3,1122,x+40+q+3,1128)}}
   bx(c,'#2a1512',462,850,66,500);bx(c,GO+'88',450,846,90,5);stones(c,'#2a1512',0,1215,450,135,90,44,2);bx(c,GO+'77',0,684,270,4);for(let X=12;X<270;X+=36){c.strokeStyle='#4a2a1c';c.lineWidth=3;c.beginPath();c.arc(X+14,662,12,0,T);c.stroke()}
   for(let i=0;i<4;i++)bx(c,i%2?'#4a1716':'#381110',600+i*30,-400,30,1000);bx(c,GO+'99',600,584,120,5);for(let X=606;X<720;X+=12)ln(c,GO+'77',2,X,590,X,600)});
  for(let X=690;X<1710;X+=60)ln(c,'#3a281c',2,X,888,X,926);bx(c,'#2a1c14',690,926,1020,4);stones(c,'#231310',540,1230,1320,120,110,48,7);
  // a painted tower, held up by a stick
  bx(c,'#3c3346',1146,668,108,202);for(let j=0;j<4;j++)for(let i=0;i<3;i++)bx(c,(i+j)%2?'#4a4056':'#352d40',1150+i*34,676+j*48,32,46);c.fillStyle='#e0b050';c.beginPath();arch(c,1186,740,28,50);c.fill();for(let i=0;i<4;i++)bx(c,'#4a4056',1140+i*33,650,20,14);
  for(let i=0;i<8;i++)bx(c,i%2?'#4a1716':'#381110',1080+i*30,-400,30,760);bx(c,GO+'99',1080,344,240,5)},
 live(t){for(const[x,l,s]of[[1000,300,0],[1430,240,2]]){const a=Math.sin(t*.7+s)*.05,X=x+Math.sin(a)*l,Y=90+Math.cos(a)*l;ln(g,'#3a2a20',2,x,90,X,Y);g.fillStyle='#6d5638';g.beginPath();g.ellipse(X,Y+26,17,28,a,0,T);g.fill()}
  g.strokeStyle='#7fa0b8';g.lineWidth=3;g.globalAlpha=.35;g.beginPath();for(let x=730;x<=1670;x+=20)g.lineTo(x,832+Math.sin(x*.03+t*1.6)*5);g.stroke();g.globalAlpha=1}},

{name:'Bathhouse',sky:'#c4e2da',
 back(c){const w=lit(40,54,52),d=lit(27,38,38),h=lit(66,82,76),ti=lit(48,64,62),sa=lit(122,94,58);
  wall(c,w,c=>{for(const x of[520,860,1540,1880]){c.moveTo(x+62,110);c.arc(x,110,62,0,T)}});
  c.strokeStyle=d;c.lineWidth=2;c.beginPath();for(let y=420;y<1350;y+=46){c.moveTo(-60,y);c.lineTo(2460,y)}for(let x=-60;x<2460;x+=46){c.moveTo(x,420);c.lineTo(x,1350)}c.stroke();for(let x=-60;x<2460;x+=46)bx(c,(x/46|0)%2?ti:h,x,398,46,22);
  both(c,()=>{for(const x of[60,310]){c.fillStyle=d;c.beginPath();arch(c,x,480,190,430);c.fill();c.strokeStyle=h;c.lineWidth=12;c.beginPath();arch(c,x,480,190,430);c.stroke()}for(const x of[520,860]){c.strokeStyle=d;c.lineWidth=14;c.beginPath();c.arc(x,110,62,0,T);c.stroke()}});
  // four towels, four hooks
  ln(c,h,8,1790,560,2090,560);[[232,64,50],[60,150,96],[66,110,190],[142,98,200]].forEach((q,i)=>{const x=1812+i*68;poly(c,lit(q[0]*.55,q[1]*.55,q[2]*.55),x,562,x+48,562,x+46,700,x+2,692);bx(c,lit(q[0]*.72,q[1]*.72,q[2]*.72),x+2,664,45,9)});
  // the water line, and sand where the water was
  bx(c,h,540,1046,1320,5);c.fillStyle=sa;c.beginPath();c.moveTo(720,1230);c.quadraticCurveTo(860,1160,1000,1200);c.quadraticCurveTo(1200,1130,1390,1196);c.quadraticCurveTo(1560,1150,1680,1230);c.fill();both(c,()=>{c.strokeStyle=h;c.lineWidth=20;c.beginPath();c.moveTo(600,800);c.lineTo(690,800);c.quadraticCurveTo(730,800,730,846);c.stroke();disc(c,h,640,768,20,8)})},
 face(c){const t1='#1f2b2a',t2='#34504c';both(c,()=>{for(let y=930;y<1350;y+=40)ln(c,t1,2,0,y,540,y);for(let x=45;x<540;x+=45)ln(c,t1,2,x,912,x,1350);bx(c,t2,0,908,540,8);for(let y=1080;y<1350;y+=40)ln(c,t1,2,540,y,720,y);for(let x=585;x<720;x+=45)ln(c,t1,2,x,1062,x,1350);bx(c,t2,540,1058,180,6);for(let X=700;X<870;X+=28)ln(c,t2,2,X,712,X,742);
   bx(c,'#1b2625',368,-400,74,1000);for(const x of[384,404,424])ln(c,t2,3,x,-400,x,596);bx(c,t2,356,590,98,10);bx(c,t2,356,612,98,6)});
  for(let x=765;x<1680;x+=45)ln(c,t1,2,x,1240,x,1350);bx(c,'#1f2b2a',1124,1030,152,200);c.fillStyle='#2b403d';c.beginPath();c.moveTo(1050,976);c.lineTo(1350,976);c.quadraticCurveTo(1300,1022,1200,1020);c.quadraticCurveTo(1100,1022,1050,976);c.fill();bx(c,t2,1050,974,300,5);
  bx(c,'#1b2625',1150,-400,100,1250);for(const x of[1168,1200,1232])ln(c,t2,3,x,-400,x,850);bx(c,t2,1134,846,132,10);blob(c,'#2b403d',1200,836,1.1)},
 live(t){// the taps still run
  for(const x of[730,1670]){g.fillStyle='#b08a56';g.globalAlpha=.8;g.fillRect(x-4+Math.sin(t*9)*.6,850,8,350);g.fillStyle='#d6b07a';for(let i=0;i<4;i++)g.fillRect(x-3+(i*5)%7,850+((t*420+i*90)%340),2,12)}g.globalAlpha=1;
  for(let i=0;i<5;i++){const q=(t*.07+i*.21)%1,x=300+i*440+Math.sin(t*.3+i)*60;halo('#cfe8e0',x,1000-q*420,150+q*120,.12*Math.sin(q*Math.PI))}}},

{name:'Crypt',sky:'#8a7fae',
 back(c){const w=lit(30,28,37),d=lit(19,18,25),h=lit(48,45,57),st=lit(62,58,70);
  wall(c,w);stones(c,d,-60,-140,2520,1600,110,62,17);
  both(c,m=>{for(const x of[440,690]){c.fillStyle=d;c.beginPath();arch(c,x,520,170,330);c.fill();c.strokeStyle=h;c.lineWidth=12;c.beginPath();arch(c,x,520,170,330);c.stroke()}
   // the old rulers, one niche each. One is empty
   if(!m){blob(c,st,525,822,1.7);poly(c,lit(120,92,46),490,744,486,716,506,730,525,708,544,730,564,716,560,744)}blob(c,st,775,822,1.45);poly(c,lit(120,92,46),744,756,742,732,760,745,775,727,790,745,808,732,806,756);bx(c,h,430,846,190,16);bx(c,h,680,846,190,16);
   for(let i=0;i<3;i++){bx(c,d,40+i*100,620+((i%2)*110),76,64);disc(c,st,78+i*100,668+((i%2)*110),19);bx(c,d,70+i*100,664+((i%2)*110),6,8);bx(c,d,81+i*100,664+((i%2)*110),6,8)}});
  bx(c,h,900,846,600,16);const x=1200;c.fillStyle=d;c.beginPath();arch(c,1010,440,380,400);c.fill();c.strokeStyle=h;c.lineWidth=16;c.beginPath();arch(c,1010,440,380,400);c.stroke();
  // a carving of four small ones setting out
  for(let i=0;i<4;i++)blob(c,st,1075+i*78,700-i*16,.72);ln(c,st,6,1030,712,1370,642);disc(c,st,1330,540,22);for(let i=0;i<8;i++){const a=i*.785;ln(c,st,4,1330+32*Math.cos(a),540+32*Math.sin(a),1330+44*Math.cos(a),540+44*Math.sin(a))}},
 face(c){both(c,m=>{stones(c,'#1b1922',0,-400,660,880,110,60,m+3);bx(c,'#2b2836',0,470,660,10);stones(c,'#1b1922',0,960,390,390,98,54,5);bx(c,'#252231',306,826,78,104);bx(c,'#3a3548',300,822,90,5);stones(c,'#1b1922',390,1110,270,240,90,52,6);for(let X=552;X<780;X+=34)bx(c,'#2b2836',X,764,22,34)});
  stones(c,'#1b1922',660,-400,1080,740,120,60,4);bx(c,'#2b2836',660,330,1080,10);stones(c,'#1b1922',780,1140,840,210,120,52,8);
  // his tomb: open, and nobody in it
  bx(c,'#2a2734',1086,884,228,226);bx(c,'#3a3548',1080,874,240,12);c.strokeStyle='#4a4459';c.lineWidth=4;c.strokeRect(1106,910,188,170);blob(c,'#3a3548',1200,1056,1.9);c.save();c.translate(1330,1108);c.rotate(-.5);bx(c,'#3a3548',0,-14,190,14);c.restore();for(const[x,f]of[[1130,'#c9604a'],[1146,'#d8a050'],[1162,'#c9604a']]){ln(c,'#4a6a40',2,x,838,x+2,822);disc(c,f,x+2,820,5)}},
 live(t){for(const[x,y,s]of[[345,806,0],[2055,806,1.3],[930,846,2],[1470,846,3.1],[470,1078,4],[1930,1078,5]]){const f=1+.12*Math.sin(t*11+s)+.08*Math.sin(t*19+s*2);bx(g,'#cfc0a0',x-5,y-20,10,20);g.fillStyle='#ffc46a';g.beginPath();g.ellipse(x+Math.sin(t*7+s),y-30,4,10*f,0,0,T);g.fill();glow(x,y-28,150*f,.34)}}},

{name:'Rooftop',sky:'#3f5fd8',
 back(c){const ro=lit(28,28,40),r2=lit(22,22,33),wi=lit(140,100,52);const r=rnd(23);
  c.fillStyle=lit(170,170,160);for(let i=0;i<150;i++){c.globalAlpha=.25+r()*.75;disc(c,lit(180,178,168),r()*2520-60,r()*620-130,.8+r()*2)}c.globalAlpha=1;
  disc(c,lit(196,186,156),1730,210,104);disc(c,lit(172,162,136),1700,190,18);disc(c,lit(172,162,136),1762,240,26);disc(c,lit(172,162,136),1752,168,10);
  // the rest of the palace, up to its neck in sand
  for(const[x,y,w,k]of[[60,760,150,1],[250,700,90,2],[760,740,120,1],[860,690,70,2],[1500,730,110,2],[1610,770,160,1],[2180,700,120,1],[2310,750,90,2]]){const f=k===1?ro:r2;bx(c,f,x,y,w,700);poly(c,f,x-14,y,x+w+14,y,x+w/2,y-90-w*.3);if((x/10|0)%3===0)bx(c,wi,x+w/2-8,y+50,16,26)}
  c.fillStyle=lit(34,32,40);c.beginPath();c.moveTo(-60,1350);for(let x=-60;x<=2460;x+=40)c.lineTo(x,900+Math.sin(x*.0031+1)*34+Math.sin(x*.0083)*12);c.lineTo(2460,1350);c.fill();
  // washing nobody took in
  ln(c,ro,4,300,700,520,640)},
 face(c){const s='#24212e',e='#3b3648';const tiles=(x,y,w,h)=>{for(let j=0;y+j*34<y+h;j++)for(let i=0;i<w/34+1;i++){c.strokeStyle=s;c.lineWidth=2;c.beginPath();c.arc(x+17+i*34-(j%2)*17,y+j*34,17,0,Math.PI);c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.beginPath();c.arc(x+17+i*34-(j%2)*17,y+j*34,17,0,Math.PI);c.stroke();c.restore()}};
  both(c,m=>{tiles(0,1040,300,310);tiles(420,860,300,150);bx(c,e,410,1006,320,10);for(const x of[470,600]){c.fillStyle=m?'#191722':'#d89a48';c.beginPath();arch(c,x,1060,54,110);c.fill();ln(c,'#191722',5,x+27,1060,x+27,1170)}stones(c,s,510,650,90,190,45,34,4);bx(c,e,502,626,106,14)});
  tiles(900,980,600,140);bx(c,e,890,1116,620,10);for(const x of[960,1090,1256,1386]){c.fillStyle=x===1090?'#d89a48':'#191722';c.beginPath();arch(c,x,1170,54,110);c.fill();ln(c,'#191722',5,x+27,1170,x+27,1280)}stones(c,s,1110,750,180,210,60,40,5);bx(c,e,1100,716,200,12);c.fillStyle='#d89a48';c.beginPath();arch(c,1174,800,52,90);c.fill();ln(c,'#191722',5,1200,800,1200,890)},
 mid(t){// they made it: one light, a long way out, still moving
  const x=2300-((t*7+640)%2300),y=868+Math.sin(x*.0031+1)*30;g.fillStyle='#2b2838';g.beginPath();g.moveTo(x-40,y);g.lineTo(x+42,y);g.lineTo(x+28,y+20);g.lineTo(x-28,y+20);g.fill();ln(g,'#2b2838',4,x,y,x,y-62);poly(g,'#6a6478',x-4,y-60,x-4,y-8,x-38,y-8);poly(g,'#585268',x+4,y-56,x+4,y-8,x+30,y-8);glow(x+36,y-4,60,.6);disc(g,'#ffd48a',x+36,y-4,3)},
 live(t){const a=Math.sin(t*.5)*.6+Math.sin(t*1.7)*.12,k=Math.cos(a);ln(g,'#3b3648',5,1200,716,1200,640);poly(g,'#3b3648',1200-52*k,652,1200+40*k,644,1200+40*k,632,1200+64*k,650,1200+40*k,668,1200+40*k,656,1200-52*k,664);blob(g,'#3b3648',1200,640,.5);
  for(let i=0;i<3;i++){const x=350+i*56,y=686-i*15,s=Math.sin(t*2.2+i)*7;g.fillStyle=['#5b4a55','#6a5f52','#454f63'][i];g.beginPath();g.moveTo(x-18,y);g.lineTo(x+18,y-5);g.quadraticCurveTo(x+22+s,y+24,x+16+s*1.6,y+56);g.lineTo(x-20+s*1.6,y+60);g.quadraticCurveTo(x-14+s,y+26,x-18,y);g.fill()}
  for(const x of[555,1845])for(let i=0;i<4;i++){const q=(t*.16+i*.25)%1;g.globalAlpha=.16*Math.sin(q*Math.PI);disc(g,'#a8a2b8',x+q*70+Math.sin(t+i)*8,620-q*190,14+q*34)}g.globalAlpha=1}}
];
ROOMS.forEach((r,i)=>MAPS[i][0]=r.sky);
// Both layers of a room are painted once, when its round starts
let roomKey=-1,rBack=null,rFace=null;const RX=-60,RY=-140,RW=VW+120,RH=VH+260;
// painted at the size it will be seen, so it is as sharp as the screen allows
let artK=0;const artScale=()=>{const base=Math.min(cv.width/UW,cv.height/UH);return clamp(Math.ceil(base*(TOUCH?1.25:1)*10)/10,1,TOUCH?1.7:1.8)};
function roomArt(mi){const K=artScale();if(roomKey===mi&&artK===K)return;roomKey=mi;artK=K;const mk=(o,k)=>{const c=o||document.createElement('canvas');c.width=RW*k;c.height=RH*k;const q=c.getContext('2d');q.setTransform(k,0,0,k,-RX*k,-RY*k);q.lineJoin='round';return[c,q]};let q;[rBack,q]=mk(rBack,K);ROOMS[mi].back(q);[rFace,q]=mk(rFace,K);ROOMS[mi].face(q)}
// only the parts of the room art that sit on blocks and are on screen get drawn
function faces(W,vw,vh){const k=rFace.width/RW,L=cam.x-vw/2-20,T_=cam.y-vh/2-20,Q=L+vw+40,B_=T_+vh+40;for(const r of W.rects){if(r.t!=='solid'&&r.t!=='pad')continue;const hang=r.y<=0,x=Math.max(L,r.x-14,RX),y=Math.max(T_,hang?RY:r.y-62,RY),x2=Math.min(Q,r.x+r.w+14,RX+RW),y2=Math.min(B_,r.y+r.h+(hang?190:4),RY+RH);if(x2>x&&y2>y)g.drawImage(rFace,(x-RX)*k,(y-RY)*k,(x2-x)*k,(y2-y)*k,x,y,x2-x,y2-y)}}
// the floor is sand, and late in a round it pours in through the ceiling
function pour(W){if(W.t<35.5||W.over>.8)return;const k=Math.min(1,(W.t-35.5)/2);for(const[i,x]of[[0,300],[1,735],[2,1010],[3,1390],[4,1665],[5,2100]]){const w=(3+3*((i*7)%3))*k,s=Math.sin(t*3+i)*1.5;let y=W.water;for(const r of W.rects)if(live(r)&&x>r.x&&x<r.x+r.w&&r.y>0)y=Math.min(y,r.y);if(W.rects.some(r=>live(r)&&x>r.x&&x<r.x+r.w&&r.y<=0))continue;g.fillStyle='#8f7148';g.globalAlpha=.62;g.beginPath();g.moveTo(x-w,-600);g.lineTo(x+w,-600);g.lineTo(x+w*1.5+s,y);g.lineTo(x-w*1.5+s,y);g.fill();g.globalAlpha=.9;g.fillStyle='#c39c66';for(let n=0;n<4;n++)g.fillRect(x-w+((n*37+i*11)%(2*w+1)),((t*900+n*331+i*97)%(y+300))-300,2,22);g.fillStyle='#8f7148';g.beginPath();g.ellipse(x+s,y,Math.max(0,w*4+Math.sin(t*20+i)*2*k),5*k,0,Math.PI,0);g.fill()}g.globalAlpha=1}
