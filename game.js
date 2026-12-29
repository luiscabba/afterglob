'use strict';
// Match flow, lobby line-up, networking and input. The host's browser runs the rules.
const $=i=>document.getElementById(i),Q=new URLSearchParams(location.search),BN=['Blip','Mochi','Dollop','Smidge'];
let role='menu',M=null,me=0,peer=null,conn=null,keys=0,latch=0,md=0,mx=innerWidth/2,my=innerHeight/2,usedTouch=TOUCH,taim=0,seq=0,hist=[],lastKey=-1,frameN=0,outEv=[],heard=0,prevPh='',hintDone=false,hover=-1,S=null,slowT=0;
const guests=new Map(),clean=n=>String(n||'').replace(/\s+/g,' ').trim().slice(0,12),myName=()=>clean($('name').value)||'Player',note=s=>{$('msg').textContent=s};
try{$('name').value=localStorage.getItem('ag-name')||''}catch{}$('name').oninput=()=>{try{localStorage.setItem('ag-name',$('name').value)}catch{}};
const inFight=()=>M&&(M.ph==='count'||M.ph==='fight'||M.ph==='point');
// ---------- match (host only)
function savedOpt(){try{const o=JSON.parse(localStorage.getItem('ag-opt'));if([2,3,5,7].includes(o.win))return{win:o.win,teams:!!o.teams}}catch{}return{win:3,teams:false}}
const saveOpt=()=>{try{localStorage.setItem('ag-opt',JSON.stringify(M.opt))}catch{}};
const mk=()=>({ph:'lobby',code:'',seats:[null,null,null,null],opt:savedOpt(),pts:[0,0,0,0],rnd:[0,0,0,0],mi:0,T:0,win:-1,big:false,picked:[0,0,0,0],need:[0,0,0,0],hands:[0,0,0,0],bag:[],botT:[0,0,0,0]});
const tm=i=>M.opt.teams?i%2:i;
function startMatch(){M.pts.fill(0);M.rnd.fill(0);M.win=-1;M.bag=[];for(const s of M.seats)if(s){s.parts=[];s.ready=0}pickPhase(M.seats.map(s=>s?1:0))}
function pickPhase(need){M.pts.fill(0);M.ph='pick';M.T=30;M.need=need;M.picked=[0,0,0,0];M.hands=need.map((n,i)=>n?drawHand(Math.random,5,M.seats[i].parts):0);M.botT=need.map(()=>rand(1,3.2));sync()}
function leader(i){let b=-1,v=-1;M.seats.forEach((s,j)=>{if(s&&j!==i&&s.parts.length){const q=M.rnd[tm(j)]*20+s.parts.length;if(q>v){v=q;b=j}}});return b}
function doPick(i,n){if(M.ph!=='pick'||!M.need[i]||M.picked[i]||!Number.isInteger(n)||!M.hands[i]||!M.hands[i][n])return;const id=M.hands[i][n],real=()=>POWERS.filter(p=>p.id!=='copy'&&p.id!=='grab');let got=[id];
 if(id==='copy'){const l=leader(i),pool=l>=0?M.seats[l].parts:real().map(p=>p.id);got=[pool[rand(pool.length)|0]]}if(id==='grab'){const q=real().filter(p=>p.r===0);got=[q[rand(q.length)|0].id,q[rand(q.length)|0].id]}
 M.picked[i]=got;M.seats[i].parts.push(...got);if(M.seats.every((s,j)=>!s||!M.need[j]||M.picked[j])){M.ph='reveal';M.T=2.1}sync()}
function startFight(){if(!M.bag.length)M.bag=MAPS.map((_,i)=>i).sort(()=>rand()-.5);M.mi=M.bag.pop();M.rot=M.opt.teams?0:rand(4)|0;M.ph='count';M.T=1.95;build();sync()}
function build(){teams=M.opt.teams;W=newWorld(M.mi,M.seats.map(s=>s&&{bot:s.bot&&role!=='guest',parts:s.parts}),teams,M.rot|0);W.players.forEach(p=>p.v=soft(p));clearFx();hist=[];outEv=[];shots=[];clk=null;cam.z=.8;cam.x=VW/2;cam.y=VH/2}
function flow(dt){M.T-=dt;
 if(M.ph==='pick')M.seats.forEach((s,i)=>{if(s&&M.need[i]&&!M.picked[i]&&((s.bot&&(M.botT[i]-=dt)<0)||M.T<=0))doPick(i,rand(5)|0)});
 else if(M.ph==='reveal'&&M.T<=0)startFight();
 else if(M.ph==='count'&&M.T<=0){M.ph='fight';W.frozen=false;sync()}
 else if(M.ph==='fight'&&W.over>0){M.win=W.win;M.big=false;if(W.win>=0&&++M.pts[W.win]>=2){M.rnd[W.win]++;M.big=true}M.ph='point';M.T=2;sync()}
 else if(M.ph==='point'&&M.T<=0){if(!M.big)startFight();else if(M.rnd[M.win]>=M.opt.win){M.ph='end';sync()}else pickPhase(M.seats.map((s,i)=>s&&tm(i)!==M.win?1:0))}}
const pub=i=>({t:'st',you:i,ph:M.ph,code:M.code,seats:M.seats.map((s,j)=>s&&{name:s.name,bot:s.bot,parts:s.parts,ready:j===0||s.bot||s.ready?1:0}),opt:M.opt,pts:M.pts,rnd:M.rnd,mi:M.mi,rot:M.rot,T:M.T,win:M.win,big:M.big,picked:M.picked,need:M.need,hand:M.hands[i]});
function sync(){for(const[c,i]of guests)if(c.open)c.send(pub(i));if(role==='host')onState(pub(me))}
let phT=0,seatN=0,pings=[];
// Inputs arrive bunched up. Taking one per step keeps a guest's own prediction and the host in agreement;
// the line grows a little when packets come late and shrinks again when they do not
function feed(dt){for(const[c,i]of guests){const p=P(W,i);if(!p||p.bot||!p.alive)continue;const l=p.iq||(p.iq=[]);p.lag=Math.min(.11,(c.rtt||0)/2000);if(!l.length){p.dry=(p.dry||0)+1;if(p.dry===1&&p.qs)p.room=Math.min(6,(p.room||2)+1);if(p.dry>24)p.k=0;continue}p.dry=0;p.room=Math.max(2,(p.room||2)-dt*.35);let q=l.shift();while(l.length>p.room+1){p.latch|=q[1];q=l.shift()}p.k=q[1];p.latch|=q[1];p.aim=q[2];p.seq=q[0]}}
// ---------- shared state handler
function onState(s){me=meI=s.you;const ch=s.ph!==prevPh;if(role==='guest'){M=Object.assign(M||mk(),s);M.hands[me]=s.hand;if(s.ph==='count'&&(ch||!W||W.mi!==s.mi))build();if(s.ph==='fight'&&W)W.frozen=false}teams=s.opt.teams;
 if(ch&&(s.ph==='lobby'||s.ph==='pick'))sheetOn=false;const ph=s.ph,h=role==='host',lob=ph==='lobby',end=ph==='end';busy('');phT=ch?performance.now():phT;$('menu').hidden=true;$('x').hidden=false;document.body.classList.toggle('play',!lob);document.body.classList.toggle('stage',!inFight());
 $('code').hidden=!lob||!s.code;if(lob&&s.code)$('code').replaceChildren(s.code,Object.assign(document.createElement('small'),{textContent:'Share'}));
 $('bar').hidden=!(lob||end);$('mode').hidden=!lob;$('to').hidden=!lob&&!h;$('mode').disabled=$('to').disabled=!h;$('mode').textContent=s.opt.teams?'2 v 2':'Free for all';$('to').textContent=end?'Lobby':'First to '+s.opt.win;
 $('start').textContent=h?(end?'Again':'Start'):end?'Waiting for host':s.seats[me]?.ready?'Ready':'Ready up';const c=s.seats.filter(Boolean).length;if(lob&&!ch&&c!==seatN)c>seatN?SFX.join():SFX.gone();seatN=c;$('start').disabled=h?!end&&(c<2||s.opt.teams&&!((s.seats[0]||s.seats[2])&&(s.seats[1]||s.seats[3]))):end;
 if(ch){hover=-1;if(ph==='pick'||ph==='reveal'||end||lob){clearFx();if(end)snd?SFX.win():Score.sting(1)}if(ph==='count')SFX.beep();if(ph==='fight')SFX.go();if(ph==='point'&&s.win>=0)snd?s.big&&SFX.pick():Score.sting(0);
  if(ph==='count'&&!hintDone){if(!TOUCH)tip('A D to move, W to jump, click to shoot, right click to block',7000);setTimeout(()=>hintDone=true,12000)}}
 if(!inFight())stage();cv.style.cursor=inFight()?'none':'';prevPh=ph;wake()}
// ---------- the line-up: lobby, power picking and results all happen on one ledge
const SX=i=>305+i*330,SY=640;
const focus=()=>M&&M.ph==='pick'&&M.need[me]&&!M.picked[me];
function stage(){if(!S)S={mi:0,t:0,rects:[{x:-1500,y:SY,w:4600,h:1500,t:'solid'}],players:[],bullets:[],zones:[],water:9999,over:0};
 S.players=M.seats.map((s,i)=>{if(!s)return null;let p=P(S,i);const ids=s.parts.concat(i===me&&focus()&&hover>=0&&!['copy','grab'].includes(M.hands[me][hover])?M.hands[me][hover]:[]),st=statsOf(ids),sc=Math.min(2.2,st.size*clamp(1+(st.hp-100)*.0009,.9,1.5)),h=54*sc;if(!p)p={i,x:SX(i),y:SY-h/2,vx:0,vy:0,aim:i<2?0:Math.PI,alive:true,calm:true,k:0,re:0,bt:0,bc:0,slow:0,burnT:0,v:null,ph:rand(6)};
  const old=p.key;Object.assign(p,{s:st,sc,w:46*sc,h,hp:st.hp,ammo:st.ammo,cnt:count(ids),key:ids.join(),gr:{}});if(!p.v)p.v=soft(p);else if(old!==p.key)for(const q of p.v.pt){q.vx+=rand(-200,200);q.vy+=rand(-240,40)}p.v.lv=p.hp;return p}).filter(Boolean)}
function stageStep(dt){S.t+=dt;for(const p of S.players){const win=M.ph==='end'&&tm(p.i)===M.win,hp=p.hop>0?Math.sin(Math.PI*(p.hop=Math.max(0,p.hop-dt*2.3))):0,j=win?Math.abs(Math.sin(t*5+p.i)):hp*1.15,y=SY-p.h/2-j*70;p.vy=(y-p.y)/dt*.2;p.y=y;p.gr=j<.1?{}:null;if(p.i===me){const w=wpt();p.aim=Math.atan2(w.y-p.y,w.x-p.x)}else p.aim=Math.PI/2+Math.sin(t*.5+p.ph)*1.3;for(let i=0;i<2;i++)softStep(S,p,dt/2)}}
const HY=SY-(TOUCH?222:262),spot=i=>({x:SX(me)+(i-2)*158,y:HY});
function text(s,x,y,sz,c,w=400,tk=.24,caps=1){if(caps)s=s.toUpperCase();g.font=`${w} ${sz}px Jost,"Century Gothic",Futura,sans-serif`;g.textAlign='left';g.fillStyle=c;const k=sz*tk,ch=[...s],W=ch.map(q=>g.measureText(q).width);let X=x-(W.reduce((a,b)=>a+b,0)+k*(ch.length-1))/2;ch.forEach((q,i)=>{g.fillText(q,X,y);X+=W[i]+k})}
const rule=(x,y,w,c,h=1)=>{g.fillStyle=c;g.fillRect(x-w/2,y,w,h)};
function pips(i,x,y){const k=tm(i),n=M.rnd[k];for(let j=0;j<M.opt.win;j++){g.fillStyle=j<n?col(i):'#3f3429';g.fillRect(x+(j-(M.opt.win-1)/2)*24-9,y,18,2)}}
function stageDraw(){if(focus()){const hd=M.hands[me],ct=count(M.seats[me].parts),y=HY,X=SX(me);rule(X,y+72,158*5,'#6b5c4a');
  hd.forEach((id,i)=>{const x=spot(i).x,p=PW[id],on=i===hover;if(!p)return;glyph(p,x,y,1.1,on?col(me):RC[p.r],on?2:1.5);text(p.name,x,y+54,13,on?'#f7ead6':'#b3a28a');if(on)rule(x,y+71,158,col(me),2);if(pairOf(id,M.seats[me].parts)){g.fillStyle='#e39a45';g.beginPath();g.arc(x+24,y-22,4,0,T);g.fill()}const n=Math.min(6,ct[id]||0);for(let k=0;k<n;k++){g.fillStyle=col(me);g.fillRect(x+(k-(n-1)/2)*12-4,y+82,8,2)}});
  if(hover>=0&&PW[hd[hover]])text(PW[hd[hover]].txt,X,SY+(TOUCH?46:50),18,'#e6d8c0',400,.05,0);const q=hover>=0&&pairOf(hd[hover],M.seats[me].parts);if(q)text('With '+PW[q.a===hd[hover]?q.b:q.a].name+' you also get '+q.name+': '+q.txt,X,SY+(TOUCH?70:78),15,'#e39a45',400,.03,0);if(M.T<9)text(String(Math.max(0,Math.ceil(M.T))),X,SY+(TOUCH?93:112),18,'#b3a28a');return}
 for(let i=0;i<4;i++){const s=M.seats[i],x=SX(i);if(!s){if(M.ph==='lobby'){rule(x,SY-40,26,'#6b5c4a',1.5);if(role==='host'){g.fillRect(x-.75,SY-52.5,1.5,26)}}continue}
  text(s.name,x,SY+46,TOUCH?21:17,i===me?col(i):'#e6d8c0');if(M.ph!=='lobby')pips(i,x,SY+66);else if(M.seats.some((q,j)=>j&&q&&!q.bot)){if(pings[i]>150)text(pings[i]+' ms',x,SY+92,TOUCH?17:13,'#e39a45',400,.1,0);rule(x,SY+66,s.ready||i===0||s.bot?64:20,s.ready||i===0||s.bot?col(i):'#6b5c4a',2)}const y=SY-218;
  if((M.ph==='pick'||M.ph==='reveal')&&M.need[i]){if(M.picked[i])M.picked[i].forEach((id,k,a)=>{const q=PW[id];if(!q)return;const X=x+(k-(a.length-1)/2)*(TOUCH?172:150);glyph(q,X,y,TOUCH?1.4:1.1,RC[q.r]);text(q.name,X,y+54,TOUCH?19:13,'#e6d8c0');const had=s.parts.slice(0,s.parts.length-a.length);if(k===a.length-1&&M.ph==='reveal')fused(s.parts).filter(f=>!fused(had).includes(f)).slice(0,1).forEach(f=>text(f.name,x,y+86,TOUCH?19:15,'#e39a45'))});else rule(x,y+46,40+30*Math.sin(t*2.4+i),'#b3a28a')}}}
function stageTap(x,y,touch){if(sheetOn){sheetOn=false;return}if(onStrip(x,y)){sheetOn=true;return}mx=x;my=y;const w=wpt();if(focus()){let b=-1,bd=touch?74:64;M.hands[me].forEach((_,i)=>{const o=spot(i),d=Math.hypot(o.x-w.x,o.y+15-w.y);if(d<bd){bd=d;b=i}});if(b>=0){if(b===hover)take();else setHover(b)}else if(touch&&hover>=0&&Math.hypot(w.x-SX(me),w.y-SY+40)<80)take();return}
 if(Math.abs(w.x-SX(me))<95&&Math.abs(w.y-SY+40)<110)return hopMe();
 if(M.ph==='lobby'&&role==='host')for(let i=1;i<4;i++)if(Math.abs(w.x-SX(i))<100&&Math.abs(w.y-SY+30)<130){const s=M.seats[i];if(!s)M.seats[i]={name:BN[i],bot:true,parts:[]};else if(s.bot)M.seats[i]=null;SFX.tick();sync()}}
function setHover(b){if(b===hover)return;hover=b;SFX.tick();stage()}
function take(){if(!focus()||hover<0)return;SFX.pick();const n=hover;if(role==='host')doPick(me,n);else conn?.send({t:'pick',n})}
// while you wait: tap yourself, or press jump, to hop
function hop(i){const p=S&&P(S,i);if(p&&!(p.hop>0)){p.hop=1;SFX.hop()}}
function hopMe(){if(role==='host')hopAll(me);else{hop(me);conn?.open&&conn.send({t:'hop'})}}
function hopAll(i){hop(i);for(const[c,j]of guests)if(j!==i&&c.open)c.send({t:'hop',i})}
// ---------- network
// raise this with every release. Only the same version can play together
const VER='0.6',PRE='afterglob-'+VER.replace('.','-')+'-',AL='ABCDEFGHJKLMNPQRSTUVWXYZ',cfg=()=>{const b=Q.get('broker');return b?{host:b.split(':')[0],port:+b.split(':')[1],path:'/',secure:false}:{}},boxed=()=>!!self.claude||/claude/.test(location.hostname);
let lp=null,job=0,reN=0,gone=false;const loadPeer=()=>self.Peer?Promise.resolve():lp||(lp=['https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js','https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js'].reduce((p,u)=>p.catch(()=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=Q.get('peer')||u;s.onload=ok;s.onerror=no;document.head.append(s)})),Promise.reject()).catch(e=>{lp=null;throw e}));
if(!boxed())addEventListener('load',()=>setTimeout(()=>loadPeer().catch(()=>{}),500)); // fetched early so Host and Join open at once
const cid=(()=>{try{let c=sessionStorage.getItem('ag-cid');if(!c)sessionStorage.setItem('ag-cid',c=Math.random().toString(36).slice(2)+Date.now().toString(36));return c}catch{return Math.random().toString(36).slice(2)}})(); // lets you back into your own seat
const busy=s=>{$('load').hidden=!s;$('lt').textContent=s||'';document.body.classList.toggle('busy',!!s);if(s){$('x').hidden=false;note('')}};
// a dropped player tries to get back in before giving up
function again(){const c=M?.code||lastCode;if(!c||reN>=4){leave();return note('Lost the host.')}reN++;leave(true);busy('Reconnecting');const k=job;setTimeout(()=>{if(k===job)join(c,true)},reN*900)}
let lastCode='';
async function host(){if(boxed())return note('Online play is on the public link. Practice works here.');busy('Opening lobby');const k=++job;try{await loadPeer()}catch{if(k===job){leave();note('No connection. Try again.')}return}if(k!==job)return;
 const code=Array.from(crypto.getRandomValues(new Uint8Array(4)),x=>AL[x%AL.length]).join('');peer?.destroy();const pr=peer=new Peer(PRE+code,cfg());
 pr.on('open',()=>{if(role!=='menu'||peer!==pr)return;role='host';me=0;M=mk();M.code=code;M.seats[0]={name:myName(),bot:false,parts:[]};note('');sync()});
 pr.on('error',e=>{if(role==='menu'&&peer===pr){leave();note(e.type==='unavailable-id'?'Try again.':'Could not open a lobby. Try again.')}});
 pr.on('disconnected',()=>{if(peer===pr&&!pr.destroyed)setTimeout(()=>{try{if(!pr.destroyed)pr.reconnect()}catch{}},2000)});
 pr.on('connection',c=>{let i=-1;c.T=Date.now();
  c.gone=()=>{if(!guests.has(c))return;guests.delete(c);if(!M||role!=='host'||peer!==pr)return;if(M.ph==='lobby')M.seats[i]=null;else if(M.seats[i]){M.seats[i].bot=true;const p=W&&P(W,i);if(p){p.bot=true;p.k=0}M.botT[i]=1}sync()};
  const got=d=>{c.T=Date.now();if(d&&d.t==='hb'){if(Number.isFinite(d.r))c.rtt=c.rtt?c.rtt*.6+clamp(d.r,0,800)*.4:clamp(d.r,0,800);if(Number.isFinite(d.n))quick(c,{t:'po',n:d.n});return}if(!d||typeof d!=='object'||peer!==pr||role!=='host')return;
   if(d.t==='hi'&&i<0){const id=String(d.cid||'').slice(0,40);let k=-1;if(id){for(const[oc,oi]of guests)if(M.seats[oi]?.cid===id){guests.delete(oc);k=oi;try{oc.close()}catch{}break}}const used=[...guests.values()];if(k<0&&id)k=M.seats.findIndex((s,j)=>s&&s.cid===id&&!used.includes(j));if(k<0)k=M.seats.findIndex(s=>!s);if(k<0||M.ph!=='lobby'&&M.seats[k]?.cid!==id)k=M.seats.findIndex((s,j)=>s&&s.bot&&!used.includes(j));if(k<0){c.send({t:'full',mid:M.ph!=='lobby'});return}
    i=k;const nm=clean(d.name)||'Guest';if(M.seats[i]){M.seats[i].bot=false;M.seats[i].name=nm;const p=W&&P(W,i);if(p)p.bot=false}else M.seats[i]={name:nm,bot:false,parts:[]};M.seats[i].cid=id;guests.set(c,i);sync();if(inFight())c.send({t:'boot',mi:M.mi,f:W.frozen});return}
   if(i<0)return;if(d.t==='in'){const p=W&&P(W,i);if(p&&!p.bot&&Array.isArray(d.q)){const s=d.s|0,l=d.q.slice(-8);p.iq=p.iq||[];l.forEach((q,j)=>{const n=s-(l.length-1-j);if(n>(p.qs||0)&&Number.isFinite(q[1])){p.iq.push([n,q[0]&63,q[1]]);p.qs=n}});if(p.iq.length>16)p.iq.splice(0,p.iq.length-16)}}else if(d.t==='pick')doPick(i,d.n);else if(d.t==='rdy'&&M.ph==='lobby'){const s=M.seats[i];if(s){s.ready=s.ready?0:1;if(s.ready)SFX.ready();sync()}}else if(d.t==='hop'&&!inFight())hopAll(i)};c.on('data',got);c.on('open',()=>fast(c,got));
  c.on('close',c.gone);c.on('error',c.gone)})}
async function join(code,re=false){code=String(code).trim().toUpperCase();if(!/^[A-Z]{4}$/.test(code))return note('Codes are 4 letters.');if(boxed())return note('Online play is on the public link. Practice works here.');lastCode=code;gone=false;busy(re?'Reconnecting':'Joining '+code);const k=++job;try{await loadPeer()}catch{if(k===job){leave();note('No connection. Try again.')}return}if(k!==job)return;
 peer?.destroy();const pr=peer=new Peer(undefined,cfg());let got=false;const fail=(m,hard)=>{if(peer!==pr)return;clearTimeout(to);if(re&&!hard)return again();leave();note(m)},to=setTimeout(()=>{if(!got)fail('Could not reach that lobby. Try another network.')},16000);
 pr.on('error',e=>{if(!got)fail(e.type==='peer-unavailable'?'No lobby with that code.':'Could not connect. Try again.')});
 pr.on('open',()=>{if(conn&&got)return;conn=pr.connect(PRE+code,{reliable:true});const got2=d=>{heard=Date.now();if(peer!==pr||!d)return;if(d.t==='po'){ping=Math.round(performance.now()-d.n);return}if(d.t==='hb'){pings=Array.isArray(d.p)?d.p:[];return}if(d.t==='full')return fail(d.mid?'That match is full right now.':'That lobby is full.',1);if(d.t==='bye'){gone=true;leave();return note('The host left.')}if(d.t==='hop')return hop(d.i|0);
   if(d.t==='st'){if(!got){reN=0;heard=Date.now();try{history.replaceState(null,'',location.pathname+location.search+'#'+code)}catch{}}got=true;clearTimeout(to);if(role!=='guest'){role='guest';snapSeen=0;prevPh='';M=null;W=null;S=null;note('')}onState(d)}else if(d.t==='boot'&&M){M.mi=d.mi;build();W.frozen=d.f}else if(d.t==='ev'){if(W&&d.mi===W.mi)events(d.e)}else if(d.t==='sn')snapIn(d)};conn.on('data',got2);conn.on('open',()=>{fast(conn,got2);conn.send({t:'hi',name:myName(),cid})});
  conn.on('close',()=>{if(peer!==pr||gone)return;clearTimeout(to);got?again():fail('Could not connect. Try again.')})})}
setInterval(()=>{const n=Date.now();if(role==='host'){pings=[0,0,0,0];for(const[c,i]of guests)pings[i]=Math.round(c.rtt||0)}if(role==='host')for(const[c]of[...guests]){if(n-c.T>9000){c.gone();c.close()}else if(c.open)c.send({t:'hb',p:pings})}else if(role==='guest'){if(conn?.open)quick(conn,{t:'hb',n:performance.now(),r:ping});if(n-heard>6500)again()}},1000);
// lost packets are skipped here instead of holding up newer ones
function fast(c,fn){try{const ch=c.peerConnection.createDataChannel('fast',{negotiated:true,id:77,ordered:false,maxRetransmits:0});ch.binaryType='arraybuffer';ch.onmessage=e=>{let d=null;try{d=typeof e.data==='string'?JSON.parse(e.data):unpack(e.data)}catch{}if(d)fn(d)};c.fast=ch}catch{}}
addEventListener('beforeunload',e=>{if(role==='host'&&guests.size)e.preventDefault()});addEventListener('pagehide',()=>{if(role==='host')for(const[c]of guests)if(c.open)c.send({t:'bye'})});
const quick=(c,d)=>{if(c.fast?.readyState==='open'){try{c.fast.send(d.t==='sn'?d.raw||(d.raw=pack(d)):JSON.stringify(d));return}catch{}}if(c.open)c.send(d.raw?{...d,raw:undefined}:d)};
// a snapshot as raw numbers: about a third of the size, so it fits in one packet and three guests cost less than one did
function pack(d){const n=22+d.c.length+d.z.length*8+d.p.length*30+d.b.length*17,v=new DataView(new ArrayBuffer(n));let o=0;const u8=x=>{v.setUint8(o,clamp(Math.round(x),0,255));o++},i16=x=>{v.setInt16(o,clamp(Math.round(x),-32768,32767));o+=2},u32=x=>{v.setUint32(o,x>>>0);o+=4},f32=x=>{v.setFloat32(o,x);o+=4};
 u8(1);u32(d.n);u8(d.mi);i16(d.w*10);f32(d.W);u8(d.o);u8(d.c.length);for(const x of d.c)u8(x);u8(d.z.length);for(const z of d.z){u8(z[0]);i16(z[1]);i16(z[2]);u8(z[3]);u8(z[4]*16);u8(z[5])}
 u8(d.p.length);for(const p of d.p){u8(p[0]);i16(p[1]*10);i16(p[2]*10);i16(p[3]);i16(p[4]);i16(Math.atan2(Math.sin(p[5]),Math.cos(p[5]))*10000);f32(p[6]);u8(p[7]);u8(p[8]*50);u8(p[9]*40);u8(p[10]*100);u8(p[11]);u32(p[12])}
 u8(d.b.length);for(const b of d.b){v.setUint16(o,b[0]&65535);o+=2;i16(b[1]);i16(b[2]);i16(b[3]);i16(b[4]);u8(b[5]*8);u8(b[6]);i16(b[7]);u8(b[8]/10)}return v.buffer.slice(0,o)}
function unpack(buf){const v=new DataView(buf);let o=0;const u8=()=>v.getUint8(o++),i16=()=>{o+=2;return v.getInt16(o-2)},u16=()=>{o+=2;return v.getUint16(o-2)},u32=()=>{o+=4;return v.getUint32(o-4)},f32=()=>{o+=4;return v.getFloat32(o-4)},rep=(n,f)=>Array.from({length:n},f);if(u8()!==1)return null;
 const d={t:'sn',n:u32(),mi:u8(),w:i16()/10,W:f32(),o:u8()};d.c=rep(u8(),u8);d.z=rep(u8(),()=>[u8(),i16(),i16(),u8(),u8()/16,u8()]);d.p=rep(u8(),()=>[u8(),i16()/10,i16()/10,i16(),i16(),i16()/10000,f32(),u8(),u8()/50,u8()/40,u8()/100,u8(),u32()]);d.b=rep(u8(),()=>[u16(),i16(),i16(),i16(),i16(),u8()/8,u8(),i16(),u8()*10]);return d}
const r1=x=>Math.round(x*10)/10,r2=x=>Math.round(x*100)/100;
function snapOut(){const ev=outEv;outEv=[];const d={t:'sn',n:++snapN,mi:W.mi,w:r1(W.water),W:r2(W.t),c:W.rects.map((r,i)=>r.dead?i:-1).filter(i=>i>=0),z:W.zones.map(z=>[z.k,Math.round(z.x),Math.round(z.y),z.r,r2(z.l),z.o]),
 p:W.players.map(p=>[p.i,r1(p.x),r1(p.y),Math.round(p.vx),Math.round(p.vy),r2(p.aim),r1(p.hp),p.ammo,r2(Math.max(0,p.re)),r2(Math.max(0,p.bc)),r2(Math.max(0,p.bt)),(p.alive?1:0)|(p.gr?2:0)|(p.slow>0?4:0)|(p.burnT>0?8:0)|(p.toxT>0?16:0)|(p.mkT>0?32:0)|(p.bubT>0?64:0),p.seq]),
 b:W.bullets.map(b=>[b.id,Math.round(b.x),Math.round(b.y),Math.round(b.vx),Math.round(b.vy),r1(b.r),b.o,Math.round(b.g),Math.round(b.fly)]),o:W.over>0?1:0};
 for(const[c]of guests){if(ev.length&&c.open)c.send({t:'ev',mi:W.mi,e:ev});const full=(c.fast?.bufferedAmount||0)>2500;if(full)c.ease=60;else if(c.ease>0)c.ease--;if(full||c.ease>0&&snapN%2)continue;quick(c,d)}}
let snapN=0,snapSeen=0,clk=null;
function snapIn(d){if(!W||!M||d.mi!==W.mi||!Array.isArray(d.p)||d.n<=snapSeen)return;snapSeen=d.n;W.water=d.w;const raw=performance.now()/1000-d.W;clk=clk===null||raw<clk?raw:clk+Math.min(.0015,raw-clk);const late=W.over>0||d.o?0:clamp(raw-clk,0,.16),now_=d.W+late;if(Math.abs(W.t-now_)>.12)W.t=now_;else W.t+=(now_-W.t)*.12;W.over=d.o?Math.max(W.over||0,1e-6):0;for(const i of d.c)if(W.rects[i])W.rects[i].dead=true;W.zones=d.z.map(z=>({k:z[0],x:z[1],y:z[2],r:z[3],l:z[4],o:clamp(z[5]|0,0,3)}));
 for(const a of d.p){const p=P(W,a[0]);if(!p)continue;const was=p.alive;p.hp=a[6];p.ammo=p.i===me?Math.max(0,a[7]-shots.length):a[7];p.re=a[8];p.bc=a[9];p.bt=a[10];p.alive=!!(a[11]&1);p.slow=a[11]&4?.2:0;p.burnT=a[11]&8?.2:0;p.toxT=a[11]&16?.2:0;p.mkT=a[11]&32?.2:0;p.bubT=a[11]&64?.2:0;
  if(p.i===me&&p.alive&&was){const h=hist.find(h=>h.s===a[12]),ex=a[1]-(h?h.x:p.x),ey=a[2]-(h?h.y:p.y),e=Math.hypot(ex,ey);if(e>140){p.x=a[1];p.y=a[2];p.vx=a[3];p.vy=a[4];hist=[]}else if(e>1.5){const k=e>60?.4:e>18?.22:.12;p.x+=ex*k;p.y+=ey*k;for(const q of hist){q.x+=ex*k;q.y+=ey*k}}
   if(h&&e<=140){const dx=a[3]-h.vx,dy=a[4]-h.vy;if(Math.hypot(dx,dy)>200){p.vx+=dx;p.vy+=dy;for(const q of hist){q.vx+=dx;q.vy+=dy}}}}
  else{p.vx=a[3];p.vy=a[4];p.tx=clamp(a[1]+a[3]*late,30,VW-30);p.ty=a[2]+(a[11]&2?0:a[4]*late);p.ta=a[5];if(p.i!==me||!p.alive)p.gr=a[11]&2?{}:null;if(!was&&p.alive||Math.hypot(p.x-p.tx,p.y-p.ty)>160){p.x=p.tx;p.y=p.ty}}}
 const old=new Map(W.bullets.map(b=>[b.id,b]));W.bullets=d.b.map(a=>{let b=old.get(a[0]);if(!b){const q=a[6]===me&&W.ghost&&W.ghost.shift();b={id:a[0],x:q?q.x:a[1],y:q?q.y:a[2],tr:q?q.tr:[]}}{const X=a[1]+a[3]*late,Y=a[2]+a[4]*late,k=Math.hypot(X-b.x,Y-b.y)>160?1:.35;b.x+=(X-b.x)*k;b.y+=(Y-b.y)*k}b.vx=a[3];b.vy=a[4];b.r=a[5];b.o=clamp(a[6]|0,0,3);b.g=a[7];b.fly=a[8];b.gr=P(W,b.o)?.s.grow||0;return b});}
// my own shots and blocks were already shown the moment I pressed
let shots=[],blockAt=0;
function events(l){if(!Array.isArray(l))return;for(const e of l){if(!Array.isArray(e))continue;if(e[1]===me&&e[0]==='s'&&shots.length){shots.shift();continue}if(e[1]===me&&e[0]==='b'&&performance.now()-blockAt<500){blockAt=0;continue}fx(e)}}
function guestStep(dt){if(latch){tapK=latch;tapN=3}const k=keys|md|(tapN>0?tapK:0);if(tapN>0)tapN--;latch=0;W.t+=dt;moveRects(W,W.t);for(const p of W.players){if(!p.alive)continue;if(p.i===me){p.k=W.frozen?0:k;p.aim=r2(aim(p));predict(p,dt);movePlayer(W,p,dt);if(p.y+p.h/2>W.water)p.y=W.water-p.h/2;hist.push({s:++seq,x:p.x,y:p.y,vx:p.vx,vy:p.vy});if(hist.length>120)hist.shift()}
  else if(p.tx!==undefined){p.tx+=p.vx*dt;p.ty+=p.vy*dt;const k=Math.min(1,dt*28);p.x+=(p.tx-p.x)*k;p.y+=(p.ty-p.y)*k;let q=p.ta-p.aim;q=Math.atan2(Math.sin(q),Math.cos(q));p.aim+=q*Math.min(1,dt*22)}}
 for(const b of W.bullets){b.vy+=b.g*dt;b.x+=b.vx*dt;b.y+=b.vy*dt}
 const p=P(W,me);if(p&&conn&&p.alive){sent.push([k,r2(p.aim)]);if(sent.length>5)sent.shift();quick(conn,{t:'in',s:seq,q:sent})}if(W.ghost)W.ghost=W.ghost.filter(b=>{b.life-=dt;b.vy+=b.g*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;return b.life>0&&!W.rects.some(q=>live(q)&&q.t!=='hot'&&b.x>q.x&&b.x<q.x+q.w&&b.y>q.y&&b.y<q.y+q.h)})}
let tapK=0,tapN=0,sent=[];
// joined players see their own shot and block at once; the host confirms a moment later
function predict(p,dt){const s=p.s,now=performance.now();shots=shots.filter(x=>now-x<700);p.ft=(p.ft||0)-dt;if(W.frozen||W.over>0)return;
 if(p.k&B&&!(p.pk&B)&&p.bc<=0&&now-blockAt>500){blockAt=now;fx(['b',me])}
 if(p.k&F&&p.ft<=0&&p.ammo>0){p.ft=s.rate/(s.rage&&p.hp<s.hp*.4?1+.5*s.rage:1);p.ammo--;shots.push(now);const c=Math.cos(p.aim),q=Math.sin(p.aim);const kb=clamp(s.dmg*Math.sqrt(s.pel)*2.6,30,240);p.vx-=c*kb;p.vy-=q*kb*.7;fx(['s',me,p.x+c*36*p.sc,p.y+q*36*p.sc,p.aim,Math.round(s.dmg)]);W.ghost=W.ghost||[];if(W.ghost.length<24)for(let n=0;n<s.pel;n++){const a=p.aim+(n-(s.pel-1)/2)*.11;W.ghost.push({o:me,x:p.x+Math.cos(a)*30*p.sc,y:p.y+Math.sin(a)*30*p.sc-2,vx:Math.cos(a)*s.bspd,vy:Math.sin(a)*s.bspd,g:s.bgrav,r:clamp(s.brad*(.6+s.dmg/90),3.5,26),life:.35})}}}
// ---------- input
const wpt=()=>{const d=cv.width/cv.clientWidth;return{x:(mx*d-cv.width/2)/Z+cam.x,y:(my*d-cv.height/2)/Z+cam.y}};
// where a shot must point to reach the nearest rival, allowing for drop and movement
function lead(p,q=near(W,p)){if(!q)return null;const m=Math.hypot(q.x-p.x,q.y-p.y)/p.s.bspd;return Math.atan2(q.y+q.vy*m*.3-.5*p.s.bgrav*m*m-p.y,q.x+q.vx*m*.6-p.x)}
function aim(p){if(!usedTouch){const w=wpt();return Math.atan2(w.y-p.y,w.x-p.x)}let s=null;for(const k in th)if(th[k].fire)s=th[k];if(s)touchAim(p,s);return taim}
// a shot goes to the spot you touch; touching a rival also allows for drop and movement
function touchAim(p,s){mx=s.x;my=s.y;const w=wpt();let b=null,bd=95;for(const q of W.players){if(!q.alive||q.i===p.i||tm(q.i)===tm(p.i))continue;const d=Math.hypot(q.x-w.x,q.y-w.y);if(d<bd){bd=d;b=q}}taim=b?lead(p,b):Math.atan2(w.y-p.y,w.x-p.x)}
const KM={KeyA:L,ArrowLeft:L,KeyD:R,ArrowRight:R,KeyW:J,ArrowUp:J,Space:J,KeyS:DN,ArrowDown:DN,ShiftLeft:B,ShiftRight:B,KeyE:B};
addEventListener('keydown',e=>{audio();if(e.target.tagName==='INPUT')return;usedTouch=false;if(e.code==='Tab'){e.preventDefault();if(M&&M.ph!=='lobby')sheetOn=true;return}if(e.code==='KeyM')soundNext();if(e.code==='KeyF'&&!e.repeat)toggleFull();const k=KM[e.code];
 if(M&&focus()){if(k===L||k===R){setHover((hover+(k===R?1:hover<0?5:4))%5)}else if(/^Digit[1-5]$/.test(e.code)){const n=+e.code[5]-1;n===hover?take():setHover(n)}else if((e.code==='Enter'||e.code==='Space')&&!e.repeat)take();return}
 if(k===J&&M&&!inFight()&&!e.repeat)hopMe();
 if(k&&inFight()){e.preventDefault();if(!e.repeat){keys|=k;latch|=k}}});
addEventListener('keyup',e=>{if(e.code==='Tab')sheetOn=false;keys&=~(KM[e.code]||0)});addEventListener('blur',()=>keys=md=0);
addEventListener('mousemove',e=>{if(usedTouch&&TOUCH&&!e.movementX&&!e.movementY)return;mx=e.clientX;my=e.clientY;if(!TOUCH)usedTouch=false;if(M&&focus()){const w=wpt();let b=-1;M.hands[me].forEach((_,i)=>{const o=spot(i);if(Math.hypot(o.x-w.x,o.y+15-w.y)<64)b=i});if(b>=0)setHover(b)}});
cv.addEventListener('mousedown',e=>{audio();mx=e.clientX;my=e.clientY;if(!M)return;if(!inFight())return stageTap(mx,my,false);const k=e.button===2?B:F;md|=k;latch|=k});
addEventListener('mouseup',e=>{md&=~(e.button===2?B:F)});addEventListener('contextmenu',e=>e.preventDefault());addEventListener('touchend',audio);
// ---------- phone controls: left thumb moves, touch anywhere else to shoot there, plus jump and block
const th={},on=(n,f)=>cv.addEventListener(n,e=>{e.preventDefault();usedTouch=true;document.activeElement?.blur?.();for(const c of e.changedTouches)f(c)},{passive:false});
let lefty=false;try{lefty=localStorage.getItem('ag-left')==='1'}catch{}let safe={l:0,r:0,b:0};const readSafe=()=>{const s=getComputedStyle($('safe'));safe={l:parseFloat(s.paddingLeft)||0,r:parseFloat(s.paddingRight)||0,b:parseFloat(s.paddingBottom)||0}};readSafe();addEventListener('resize',readSafe);
const pads=()=>{const w=cv.clientWidth,q=cv.clientHeight,b=q-Math.max(safe.b+6,14);const m=x=>lefty?w-x:x,l=lefty?safe.r:safe.l,e=lefty?safe.l:safe.r;return{mv:[m(l+100),b-84,46],jp:[m(w-e-62),b-48,36],bl:[m(w-e-154),b-40,30]}};
const buzz=n=>{try{navigator.vibrate?.(n)}catch{}};
function held(){let k=0,f=0;for(const i in th){const s=th[i];if(s.b==='jp')k|=J;if(s.left)k|=s.d;if(s.fire)f=F}keys=k;md=f}
on('touchstart',c=>{const x=c.clientX,y=c.clientY;if(!M)return;if(!inFight())return stageTap(x,y,true);if(sheetOn){sheetOn=false;return}const p=pads(),hit=k=>Math.hypot(x-p[k][0],y-p[k][1])<p[k][2]*1.45,home=(k,q)=>Math.hypot(x-p[k][0],y-p[k][1])<q?p[k]:[x,y];
 if(hit('jp')){th[c.identifier]={b:'jp'};latch|=J;buzz(8)}else if(hit('bl')){th[c.identifier]={b:'bl'};latch|=B;buzz(12)}
 else if((lefty?cv.clientWidth-x:x)<cv.clientWidth*.4&&y>cv.clientHeight*.3&&!Object.values(th).some(s=>s.left)){const o=home('mv',80),ax=clamp(o[0],x-14,x+14),dx=x-ax;th[c.identifier]={x0:o[0],y0:o[1],ax,x,y,left:1,oy:y,d:dx>7?R:dx<-7?L:0}}
 else{const s=th[c.identifier]={x,y,fire:1},me_=W&&P(W,me);if(me_)touchAim(me_,s);latch|=F}held()});
on('touchmove',c=>{const s=th[c.identifier];if(!s||s.b)return;s.x=c.clientX;s.y=c.clientY;if(s.left){s.ax=clamp(s.ax,s.x-14,s.x+14);const dx=s.x-s.ax;s.d=dx>4?R:dx<-4?L:0;if(y_(s)<0)s.oy=s.y;if(y_(s)>30&&Math.abs(s.y-s.oy)>Math.abs(s.x-(s.lx??s.x))){latch|=DN;s.oy=s.y+9;buzz(6)}s.lx=s.lx===undefined?s.x:s.lx+(s.x-s.lx)*.3}held()});
const y_=s=>s.y-s.oy;const lift=c=>{if(!th[c.identifier])return;delete th[c.identifier];held()};on('touchend',lift);on('touchcancel',lift);
function thumbs(){if(!usedTouch)return;const d=cv.width/cv.clientWidth,p=pads(),me_=P(W,me);if(!me_||!me_.alive)return;g.setTransform(d,0,0,d,0,0);g.strokeStyle=g.fillStyle='#e6d8c0';g.lineWidth=1.2;let L_=null,A_=null,on={};for(const k in th){const s=th[k];if(s.b)on[s.b]=1;else if(s.left)L_=s;else A_=s}
 const ring=(x,y,q,a)=>{g.globalAlpha=a;g.beginPath();g.arc(x,y,q,0,T);g.stroke()},knob=(s,q,m,x,y)=>{const o=s?[s.x0,s.y0]:[x,y];ring(o[0],o[1],q,s?.42:.2);let X=o[0],Y=o[1];if(s&&s.left)X+=s.d===R?30:s.d===L?-30:0;g.globalAlpha=s?.5:.16;g.beginPath();g.arc(X,Y,13,0,T);g.fill()};
 knob(L_,p.mv[2],44,p.mv[0],p.mv[1]);if(A_)ring(A_.x,A_.y,34,.4);
 for(const k of['jp','bl']){const[x,y,q]=p[k],cd=k==='bl'&&me_.bc>0;ring(x,y,q,on[k]?.8:cd?.14:.34);if(cd){g.globalAlpha=.8;g.beginPath();g.arc(x,y,q,-1.57,-1.57+T*(1-me_.bc/me_.s.bcd));g.stroke()}if(on[k]){g.globalAlpha=.16;g.beginPath();g.arc(x,y,q,0,T);g.fill()}
  g.globalAlpha=cd?.25:.75;g.beginPath();if(k==='jp'){g.moveTo(x-8,y+4);g.lineTo(x,y-5);g.lineTo(x+8,y+4)}else{g.moveTo(x,y-9);g.lineTo(x+8,y-5);g.lineTo(x+8,y+2);g.quadraticCurveTo(x+6,y+8,x,y+11);g.quadraticCurveTo(x-6,y+8,x-8,y+2);g.lineTo(x-8,y-5);g.closePath()}g.stroke()}
 if(!hintDone){g.globalAlpha=.85;const n=(s,k,o)=>text(s,p[k][0],p[k][1]+o,12,'#e6d8c0');n('Move','mv',-58);text('Touch to shoot',cv.clientWidth*(lefty?.32:.68),cv.clientHeight*.3,12,'#e6d8c0');n('Jump','jp',-48);n('Block','bl',-42)}g.globalAlpha=1}
// the path a shot will take, only while the aim thumb is down
function sight(){if(!usedTouch||!Object.values(th).some(s=>s.fire))return;const p=P(W,me);if(!p||!p.alive)return;const a=aim(p),s=p.s;g.fillStyle=col(me);for(let i=2;i<13;i++){const m=i*.034*1050/s.bspd,x=p.x+Math.cos(a)*s.bspd*m,y=p.y+Math.sin(a)*s.bspd*m+.5*s.bgrav*m*m;if(W.rects.some(q=>live(q)&&x>q.x&&x<q.x+q.w&&y>q.y&&y<q.y+q.h))break;g.globalAlpha=.75*(1-i/14);g.beginPath();g.arc(x,y,3,0,T);g.fill()}g.globalAlpha=1}
// a bar on the screen edge for rivals out of view
function edges(vw,vh){for(const p of W.players){if(!p.alive||p.i===me)continue;const l=cam.x-vw/2,q=cam.y-vh/2;if(p.x>l-10&&p.x<l+vw+10&&p.y>q-10&&p.y<q+vh+10)continue;const x=clamp(p.x,l+12,l+vw-12),y=clamp(p.y,q+12,q+vh-12),sd=p.x<l||p.x>l+vw;g.fillStyle=col(p.i);g.fillRect(x-(sd?2:17),y-(sd?17:2),sd?4:34,sd?34:4)}}
// drop the drawing resolution a step when frames come in slow
let slowN=0,fps=0;function pace(ms){if(!inFight()||document.hidden||ms>200)return;fps+=(ms-fps)*.03;if(fps>21&&++slowN>40&&cap>.8){cap=cap>1.2?1.1:.8;size();slowN=0;fps=16}else if(fps<=21)slowN=0}
// ---------- loop. A worker keeps the host going when its tab is behind another window
let last=performance.now(),acc=0;
function attract(){teams=false;const pk=['cold','split','seek','prickle'];W={mi:0,t:0,rects:[{x:-2500,y:SY,w:6600,h:1500,t:'solid'}],bullets:[],zones:[],water:9999,over:0,ev:[],players:[0,1,2,3].map(i=>{const s=statsOf([pk[i]]),sc=.95,h=54*sc;const p={i,x:575+i*150,y:SY-h/2,vx:0,vy:0,aim:0,s,sc,w:46*sc,h,hp:s.hp,ammo:3,re:0,bt:0,bc:0,slow:0,burnT:0,alive:true,calm:true,gr:{},cnt:{[pk[i]]:1},parts:[]};p.v=soft(p);return p})};clearFx();cam.x=800;cam.y=450;cam.z=1}
function one(){t+=DT;const sl=W&&W.over>0&&W.over<.75?.28:1;
 if(role==='menu'){for(const p of W.players){p.aim=Math.PI/2+Math.sin(t*.35+p.i*1.7)*1.5;for(let i=0;i<2;i++)softStep(W,p,DT/2)}fxStep(W,DT);return}
 if(role==='host'){if(inFight()){const p=P(W,me);if(p){p.k=keys|md;p.latch|=latch;p.aim=aim(p)}latch=0;if(guests.size)feed(DT);step(W,DT*sl);for(const e of W.ev){fx(e);if(guests.size)outEv.push(e)}W.ev=[];if(++frameN%2===0&&guests.size)snapOut()}flow(DT)}
 else{if(inFight()&&W)guestStep(DT*sl);if(M&&M.T>0)M.T-=DT}
 if(inFight()&&W){for(const p of W.players)for(let i=0;i<2;i++)softStep(W,p,DT*sl/2);fxStep(W,DT*sl)}else if(S&&M){stageStep(DT);fxStep(S,DT)}else latch=0}
function tick(){const n=performance.now();acc+=Math.min(.3,(n-last)/1000);last=n;let k=0;while(acc>=DT&&k++<20){acc-=DT;one()}if(k>19)acc=0;mood()}
// tells the music what is happening
let sandy=false;function mood(){if(!ac)return;if(!inFight()||!W){sandy=false;return Score.set('stage',0,false)}const al=W.players.filter(p=>p.alive),m=P(W,me),f=M.ph==='fight';if(f&&W.t>35.5&&!sandy){sandy=true;SFX.sand()}if(W.t<30)sandy=false;Score.set(String(M.mi),!f?(M.ph==='count'?0:1):W.t>35.5?3:al.length<3||m&&m.alive&&m.hp<m.s.hp*.35?2:1,!!m&&!m.alive);if(f)roomSound(M.mi,t)}
// add ?fps to the address to see real speed on a device
const STAT=Q.has('fps');let ping=0,rate=0,rn=0,rt=0;function stat(){rn++;const n=performance.now();if(n-rt>500){rate=Math.round(rn*1000/(n-rt));rn=0;rt=n}const d=cv.width/cv.clientWidth;g.setTransform(d,0,0,d,0,0);text(rate+' fps'+(role==='guest'?'  '+ping+' ms':'')+'  x'+cap,cv.clientWidth/2,20,12,'#e6d8c0')}
let lf=0,camT=0;function frame(now){requestAnimationFrame(frame);if(STAT)queueMicrotask(stat);if(now&&lf)pace(now-lf);lf=now||lf;tick();const fight=inFight()||!M;let z=1,x=800,y=450;const base=Math.min(cv.width/UW,cv.height/UH),cw=cv.width/base,chh=cv.height/base;if(!fight&&!S)return;
 if(fight){if(!W)return;const al=W.players.filter(p=>p.alive);if(M&&al.length){const a=al.map(p=>p.x),b=al.map(p=>p.y),x1=Math.max(...a),x0=Math.min(...a),y1=Math.max(...b),y0=Math.min(...b);z=clamp(Math.min(cw/(x1-x0+(TOUCH?460:720)),chh/(y1-y0+(TOUCH?330:480))),TOUCH?1.04:Math.min(cw/VW,chh/VH),TOUCH?1.5:1.1);x=(x1+x0)/2;y=(y1+y0)/2;const m=al.find(p=>p.i===me);if(TOUCH&&m){const ex=cw/z*.3,ey=chh/z*.27;x=clamp(x,m.x-ex,m.x+ex);y=clamp(y,m.y-ey,m.y+ey)}}}
 else if(focus()){z=TOUCH?Math.min(2.15,cw/880):1.5;x=SX(me);y=TOUCH?532:540}else{y=TOUCH?525:500;z=TOUCH?Math.min(1.36,cw/1400):1.04}
 const e=1-Math.exp(-(TOUCH?9:4.4)*Math.min(.05,(performance.now()-camT)/1000));camT=performance.now();cam.z+=(z-cam.z)*e;if(fight){const hx=Math.min(VW/2,cw/cam.z/2),hy=Math.min(VH/2,chh/cam.z/2);x=clamp(x,hx,VW-hx);y=clamp(y+(TOUCH?45:0),hy,VH-hy+(TOUCH?75:0))}cam.x+=(x-cam.x)*e;cam.y+=(y-cam.y)*e;if(M&&M.ph==='count'&&M.T>.75){cam.z=Math.min(cw/VW,chh/VH);cam.x=VW/2;cam.y=VH/2}Z=base*cam.z; // each round opens on the whole room

 const s=calm?0:tr*tr*11,ox=Math.sin(t*70)*s+kx,oy=Math.sin(t*83+1)*s+ky,xf=(c,k)=>{c.setTransform(1,0,0,1,0,0);c.translate(cv.width*k/2,cv.height*k/2);c.scale(Z*k,Z*k);c.translate(-cam.x+ox,-cam.y+oy)};xf(g,1);
 if(fight){drawWorld(W,xf,M?{}:{noEdge:1});if(!M)return;sight();if(TOUCH)edges(cv.width/Z,cv.height/Z);
  if(M.ph==='count'){for(const p of W.players)if(p.i===me){const yy=p.y-p.h/2-26+Math.sin(t*9)*5;g.fillStyle=col(me);g.beginPath();g.moveTo(p.x-11,yy-10);g.lineTo(p.x+11,yy-10);g.lineTo(p.x,yy+5);g.fill()}}
  if(M.ph==='point'){g.setTransform(1,0,0,1,0,0);const u=Math.min(cv.width/UW,cv.height/UH);g.translate(cv.width/2,58*u);g.scale(u*1.2,u*1.2);const ks=[...new Set(M.seats.map((s,i)=>s?tm(i):-1).filter(k=>k>=0))];ks.forEach((k,j)=>{const X=(j-(ks.length-1)/2)*220;for(let n=0;n<M.opt.win;n++){const cx=X+(n-(M.opt.win-1)/2)*30,half=n===M.rnd[k]&&M.pts[k]===1&&!M.big;g.fillStyle='#6b5c4a';g.fillRect(cx-12,0,24,2);if(n<M.rnd[k]||half){g.fillStyle=col(k);g.fillRect(cx-12,-.5,half?12:24,3)}}})}
  if(M.ph!=='count'||M.T<.75)thumbs();if(!usedTouch&&(M.ph!=='count'||M.T<.75)){g.setTransform(1,0,0,1,0,0);const d=cv.width/cv.clientWidth;g.strokeStyle=INK;g.lineWidth=3.5*d;g.beginPath();g.arc(mx*d,my*d,6*d,0,T);g.stroke();g.strokeStyle='#e6d8c0';g.lineWidth=1.3*d;g.stroke()}}
 else{const f=focus();drawWorld(S,xf,{wall:'#93795a',noEdge:1,show:p=>!f||p.i===me});stageDraw()}strip();veil();sheet()}
try{const w=new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),16)'])));w.onmessage=()=>{if(document.hidden)tick()}}catch{setInterval(()=>{if(document.hidden)tick()},16)}
let lock=null;async function wake(){if(lock||!navigator.wakeLock||document.hidden)return;try{lock=await navigator.wakeLock.request('screen');lock.addEventListener('release',()=>lock=null)}catch{}}document.addEventListener('visibilitychange',()=>{if(M)wake()});
// ---------- what you own: a row at the top while you pick, never during a fight, and the full list behind it (tap the row, or hold Tab)
let sheetOn=false,stripW=0;const lt=(s,x,y,sz,c,w=400)=>{g.font=`${w} ${sz}px Jost,"Century Gothic",Futura,sans-serif`;g.textAlign='left';g.fillStyle=c;g.fillText(s,x,y);return g.measureText(s).width};
const owned=ids=>{const c=count(ids),f=fused(ids),out=[];for(const q of f)for(const i of[q.a,q.b])if(!out.includes(i))out.push(i);for(const i of ids)if(PW[i]&&!out.includes(i))out.push(i);return out.map(i=>[PW[i],c[i],f.some(q=>q.a===i||q.b===i)])};
const cssFrame=()=>{const d=cv.width/cv.clientWidth;g.setTransform(d,0,0,d,0,0)};
function strip(){stripW=0;const s=M&&M.seats[me];if(!s||!s.parts.length||sheetOn||M.ph!=='pick'&&M.ph!=='end')return;cssFrame();const l=owned(s.parts),w=cv.clientWidth,k=Math.min(TOUCH?30:34,(w-(TOUCH?330:360))/l.length),y=TOUCH?24:28;stripW=k*l.length;l.forEach(([p,n,f],i)=>{const x=w/2+(i-(l.length-1)/2)*k;g.globalAlpha=.92;glyph(p,x,y,k*.0165,f?'#e39a45':'#e6d8c0',1.3);if(n>1)lt(String(n),x+k*.24,y+k*.42,10,'#f7ead6')});g.globalAlpha=1;if(M.ph==='pick'&&!stripTip){stripTip=true;try{if(!localStorage.getItem('ag-st')){localStorage.setItem('ag-st','1');tip(TOUCH?'Tap your powers up top to read them':'Click your powers up top to read them',5000)}}catch{}}}
let stripTip=false;const onStrip=(x,y)=>stripW>0&&y<50&&Math.abs(x-cv.clientWidth/2)<stripW/2+16;
function sheet(){if(!sheetOn||!M)return;$('hint').style.opacity=0;cssFrame();const w=cv.clientWidth,q=cv.clientHeight,pad=Math.max(28,w*.05,safe.l+(TOUCH?62:20)),top=TOUCH?44:84;g.globalAlpha=.93;g.fillStyle=INK;g.fillRect(0,0,w,q);g.globalAlpha=1;const seats=M.seats.map((s,i)=>s&&[s,i]).filter(Boolean),mine=seats.find(a=>a[1]===me),rest=seats.filter(a=>a!==mine),mw=(w-pad*2)*.54;
 const col_=(s,i,x,cw,full)=>{lt(s.name,x,top,TOUCH?15:17,col(i),400);const l=owned(s.parts),f=fused(s.parts),n=l.length+f.length+(f.length?.6:0),h=Math.min(TOUCH?25:34,(q-top-(TOUCH?22:50))/Math.max(1,n)),z=clamp(h*.56,8.5,15);let y=top+(TOUCH?24:36);if(!l.length)return lt('Nothing yet',x,y,z,'#8a7a64');
  for(const[p,k,fz]of l){glyph(p,x+h*.35,y-z*.33,h*.017,fz?'#e39a45':RC[p.r],1.2);const a=lt(p.name+(k>1?'  \u00d7'+k:''),x+h*.95,y,z,'#f7ead6');if(full){g.save();g.beginPath();g.rect(x,0,cw,q);g.clip();lt(p.txt,x+Math.max(h*.95+a+16,h*.95+z*8.6),y,z*.93,'#a8967c');g.restore()}y+=h}
  if(f.length)y+=h*.4;for(const p of f){const a=lt(p.name,x+h*.95,y,z,'#e39a45');g.fillStyle='#e39a45';g.fillRect(x+h*.12,y-z*.38,h*.46,1.5);if(full)lt(p.txt,x+Math.max(h*.95+a+16,h*.95+z*8.6),y,z*.93,'#a8967c');y+=h}};
 if(mine)col_(...mine,pad,mw,true);const rw=(w-pad*2-mw)/Math.max(1,rest.length);rest.forEach((a,j)=>col_(...a,pad+mw+j*rw+12,rw-12,false))}
// cover the cut between rooms, and say which room this is
function veil(){if(!M)return;let v=0;const T_=M.T,since=performance.now()-phT;if(M.ph==='count')v=clamp((T_-1.6)/.3,0,1);else if(M.ph==='point'||M.ph==='reveal')v=clamp(1-T_/.22,0,1);else if(M.ph==='pick'||M.ph==='end')v=clamp(1-since/260,0,1);
 if(M.ph==='count'&&W){const a=clamp((1.7-T_)/.25,0,1)*clamp((T_-.2)/.35,0,1);if(a>0){g.setTransform(1,0,0,1,0,0);const sz=Math.min(cv.width*.042,cv.height*.075);g.globalAlpha=a;g.shadowColor=INK;g.shadowBlur=sz*.9;for(let i=0;i<2;i++)text(ROOMS[M.mi].name,cv.width/2,cv.height*.17,sz,'#f7ead6',300,.4);g.shadowBlur=0;g.globalAlpha=1}}
 if(v>0){g.setTransform(1,0,0,1,0,0);g.globalAlpha=v;g.fillStyle=INK;g.fillRect(0,0,cv.width,cv.height);g.globalAlpha=1}}
// ---------- buttons
const D=document,isFull=()=>!!(D.fullscreenElement||D.webkitFullscreenElement)||matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches||navigator.standalone===true,canFull=()=>!!(D.fullscreenEnabled||D.webkitFullscreenEnabled);
let tipT;function tip(s,ms=5000){$('hint').textContent=s;$('hint').style.opacity=1;clearTimeout(tipT);tipT=setTimeout(()=>$('hint').style.opacity=0,ms)}
async function goFull(){const e=D.documentElement;try{await(e.requestFullscreen?e.requestFullscreen({navigationUI:'hide'}):e.webkitRequestFullscreen())}catch{return false}try{await screen.orientation?.lock?.('landscape')}catch{}return true}
const full=()=>{if(TOUCH&&!isFull()&&canFull())goFull()},fsState=()=>{$('fs').hidden=isFull()&&TOUCH;setTimeout(size,250)};
async function toggleFull(){if(D.fullscreenElement||D.webkitFullscreenElement)return(D.exitFullscreen||D.webkitExitFullscreen).call(D);if(!canFull())return tip(boxed()?'Full screen works on the public link':'For full screen: tap Share, then Add to Home Screen',7000);if(!await goFull())tip('Full screen is blocked here. Open the public link instead')}
$('fs').onclick=()=>{toggleFull();$('fs').blur()};for(const e of['fullscreenchange','webkitfullscreenchange'])D.addEventListener(e,fsState);fsState();
for(const e of['name','join']){$(e).addEventListener('focus',()=>TOUCH&&D.body.classList.add('typing'));$(e).addEventListener('blur',()=>setTimeout(()=>{if(!/^(name|join)$/.test(D.activeElement?.id||''))D.body.classList.remove('typing')},350))}
function leave(keep){const was=role;role='menu';job++;const p=peer;peer=null;conn=null;if(was==='host')for(const[c]of guests)if(c.open)c.send({t:'bye'});const end=()=>{try{p?.destroy()}catch{}};was==='host'&&guests.size?setTimeout(end,300):end();guests.clear();busy('');sheetOn=false;if(!keep){reN=0;document.body.classList.remove('inv');try{history.replaceState(null,'',location.pathname+location.search)}catch{}}M=null;S=null;prevPh='';keys=md=latch=0;for(const k in th)delete th[k];for(const i of['bar','code','x'])$(i).hidden=true;$('menu').hidden=false;$('hint').style.opacity=0;document.body.classList.remove('play');cv.style.cursor='';note('');attract()}
// one stray tap should not end a match
let xT=-1e9;function askLeave(){if(M&&role!=='menu'&&M.ph!=='lobby'&&M.ph!=='end'&&performance.now()-xT>2500){xT=performance.now();return tip('Press again to leave',2400)}xT=-1e9;$('hint').style.opacity=0;leave()}
$('host').onclick=()=>{audio();full();host()};$('bjoin').onclick=()=>{audio();full();join($('join').value)};$('join').onkeydown=e=>{if(e.key==='Enter')$('bjoin').click()};
$('prac').onclick=()=>{audio();full();role='host';me=0;M=mk();M.seats=[{name:myName(),bot:false,parts:[]},...[1,2,3].map(i=>({name:BN[i],bot:true,parts:[]}))];sync()};
$('mode').onclick=()=>{M.opt.teams=!M.opt.teams;saveOpt();sync()};$('to').onclick=()=>{if(M.ph==='end'){M.ph='lobby';for(const s of M.seats)if(s){s.parts=[];s.ready=0}return sync()}M.opt.win={3:5,5:7,7:2,2:3}[M.opt.win];saveOpt();sync()};$('start').onclick=()=>{if(role==='guest'){if(conn?.open)conn.send({t:'rdy'});SFX.ready()}else startMatch();$('start').blur()};$('ver').textContent='v'+VER;const hand=()=>{$('hand').hidden=!TOUCH;$('hand').style.transform=lefty?'scaleX(-1)':'';$('hand').setAttribute('aria-label',lefty?'Left-handed controls':'Right-handed controls')};hand();$('hand').onclick=()=>{lefty=!lefty;try{localStorage.setItem('ag-left',lefty?'1':'0')}catch{}hand();tip(lefty?'Left-handed: move on the right':'Right-handed: move on the left',1800);$('hand').blur()};
$('x').onclick=askLeave;
const SI=['M8 14.5a2.2 2.2 0 1 1-2-2.2 2.2 2.2 0 0 1 2 2.2zM8 14.5V4.5l7-1.5v9.5M15 12.5a2.2 2.2 0 1 1-2-2.2 2.2 2.2 0 0 1 2 2.2z','M3 8v4h3l4 3.5v-11L6 8zM13 7.5a4 4 0 0 1 0 5M15 5.5a7 7 0 0 1 0 9','M3 8v4h3l4 3.5v-11L6 8zM13 8l4 4M17 8l-4 4'],SL=['Music and effects','Effects only','Sound off'],soundIcon=()=>{$('sn').querySelector('path').setAttribute('d',SI[snd]);$('sn').setAttribute('aria-label','Sound: '+SL[snd])};function soundNext(){audio();setSnd((snd+1)%3);soundIcon();tip(SL[snd],1400)}soundIcon();$('sn').onclick=()=>{soundNext();$('sn').blur()};
$('name').onkeydown=e=>{if(e.key==='Enter')$('join').value.length===4?$('bjoin').click():$('host').click()};
$('code').onclick=async()=>{const url=location.origin+location.pathname+'#'+M.code,s=$('code').querySelector('small');try{if(TOUCH&&navigator.share)await navigator.share({title:'Afterglob',url});else{await navigator.clipboard.writeText(url);s.textContent='Link copied'}}catch(e){if(e.name!=='AbortError')s.textContent=url}};
const fromHash=()=>{if(/^#[A-Za-z]{4}$/.test(location.hash)&&role==='menu'){$('join').value=location.hash.slice(1).toUpperCase();document.body.classList.add('inv');if($('name').value.trim()&&!boxed())join($('join').value)}};addEventListener('hashchange',fromHash);
document.fonts?.load?.('400 16px Jost').catch(()=>{});attract();fromHash();requestAnimationFrame(frame);