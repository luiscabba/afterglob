'use strict';
// Everything you hear is made here, no recordings. snd: 0 music and effects, 1 effects only, 2 off
let ac=null,master,sfx,mus,musF,rev,snd=0;try{const m=localStorage.getItem('ag-mute')==='1';snd=clamp(+(localStorage.getItem('ag-snd')??(m?2:0))|0,0,2)}catch{}
function audio(){if(ac){ac.state!=='running'&&ac.resume?.();return}try{ac=new AudioContext();build_(ac)}catch{ac=null}}
function build_(a){master=a.createGain();master.gain.value=snd===2?0:.5;const c=a.createDynamicsCompressor();master.connect(c);c.connect(a.destination);sfx=a.createGain();sfx.connect(master);
 mus=a.createGain();mus.gain.value=snd?0:1;musF=a.createBiquadFilter();musF.type='lowpass';musF.frequency.value=900;musF.connect(mus);mus.connect(master);
 // a stone hall: a short burst of fading noise
 const L=a.sampleRate*(LITE_?1.3:2.4)|0,b=a.createBuffer(LITE_?1:2,L,a.sampleRate);for(let k=0;k<b.numberOfChannels;k++){const d=b.getChannelData(k);let q=0;for(let i=0;i<L;i++){q+=((Math.random()*2-1)-q)*.42;d[i]=q*(1-i/L)**2.6}}rev=a.createConvolver();rev.buffer=b;const w=a.createGain();w.gain.value=.55;rev.connect(w);w.connect(musF);strings(a);Score.init(a)}
const LITE_=typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches;
function setSnd(n){snd=n;if(ac){const t=ac.currentTime;master.gain.setTargetAtTime(n===2?0:.5,t,.05);mus.gain.setTargetAtTime(n?0:1,t,.12)}try{localStorage.setItem('ag-snd',n)}catch{}}
function tone(f,f2,d,type='square',v=.2,at=0){if(!ac)return;const t=ac.currentTime+at,o=ac.createOscillator(),e=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f2),t+d);e.gain.setValueAtTime(v,t);e.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(e);e.connect(sfx);o.start(t);o.stop(t+d)}
let nb;function nbuf(a){if(!nb){nb=a.createBuffer(1,a.sampleRate*2,a.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}return nb}
function noise(d,f,v=.3,type='lowpass',q=1,out=sfx,at=0){if(!ac)return;const t=ac.currentTime+at,s=ac.createBufferSource(),l=ac.createBiquadFilter(),e=ac.createGain();s.buffer=nbuf(ac);l.type=type;l.frequency.setValueAtTime(f,t);l.frequency.exponentialRampToValueAtTime(Math.max(60,f*.2),t+d);l.Q.value=q;e.gain.setValueAtTime(v,t);e.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(l);l.connect(e);e.connect(out);s.start(t,Math.random());s.stop(t+d)}
const SFX={shot:d=>{const k=clamp(d/46,.45,2.2),q=Math.sqrt(k),j=rand(.94,1.06);tone(190*j/q,42,.13+.05*k,'sine',.5);tone(760*j/q,150/q,.055,'triangle',.24);noise(.035,6500,.2,'highpass');noise(.1+.05*k,1500/q,.3)},hit:(d=40)=>{const k=clamp(d/46,.5,2);tone(150,38,.16+.04*k,'sine',.5);tone(420,120,.07,'triangle',.26);noise(.09,2600,.34);tone(980,980,.03,'square',.06)},block:()=>{tone(300,900,.14,'triangle',.3);tone(600,1500,.1,'sine',.15,.03)},reflect:()=>{tone(1600,2600,.12,'triangle',.3);tone(2100,1200,.16,'sine',.2,.05)},jump:()=>tone(190,430,.1,'triangle',.16),land:v=>noise(.07,500,clamp(v/4000,.03,.25)),boom:()=>{noise(.45,1400,.55);tone(130,30,.4,'sine',.5)},tick:()=>{tone(210,80,.05,'sine',.14);noise(.05,1900,.13)},die:()=>{noise(.6,2600,.5);tone(400,40,.5,'sawtooth',.25);tone(1200,60,.3,'square',.1,.05)},zap:()=>{for(let i=0;i<4;i++)tone(rand(900,1800),120,.05,'square',.14,i*.04)},load:()=>{tone(900,900,.03,'square',.08);tone(1350,1350,.05,'square',.08,.05)},arc:()=>tone(2400,300,.12,'sawtooth',.13),pick:()=>[523,659,988].forEach((f,i)=>tone(f,f,.16,'triangle',.2,i*.06)),beep:()=>tone(440,440,.1,'square',.12),go:()=>tone(880,880,.3,'square',.14),win:()=>[392,523,659,784,1047].forEach((f,i)=>tone(f,f,.28,'triangle',.22,i*.1))};
Object.assign(SFX,{conf:d=>{const f=clamp(1500-d*4,1050,1500);tone(f,f*.98,.045,'triangle',.26);tone(f*1.5,f*1.5,.03,'sine',.12,.012)},down:()=>[740,554,370].forEach((f,i)=>tone(f,f*.99,.13,'triangle',.24,.05+i*.055)),join:()=>[392,587].forEach((f,i)=>tone(f,f,.22,'triangle',.18,i*.09)),gone:()=>[440,294].forEach((f,i)=>tone(f,f,.22,'triangle',.14,i*.09)),ready:()=>tone(660,662,.18,'triangle',.2),hop:()=>tone(240,520,.09,'triangle',.12),sand:()=>{noise(2.6,520,.5,'lowpass');tone(48,38,2.2,'sine',.5)}});

// ---------- the score
// One tune runs through the whole game. Every room plays it in its own scale, key, drum pattern and speed,
// and the arrangement grows with the fight: drums first, then the low string, the tune, and voices near the end.
const TUNE=[
 [0,,2,3, 4,,3,2, 3,,2,1, 0,,,,],
 [0,,2,3, 4,,5,4, 3,,2,3, 1,,,,],
 [4,,5,4, 6,,5,4, 5,4,3,2, 3,,2,,],
 [7,,6,5, 4,,5,3, 4,,3,2, 1,,0,,],
];
const HIJAZ=[0,1,4,5,7,8,10],MINOR=[0,2,3,5,7,8,10],HARM=[0,2,3,5,7,8,11],PHRYG=[0,1,3,5,7,8,10],DORIAN=[0,2,3,5,7,9,10],NIKRIZ=[0,2,3,6,7,9,10];
// root note, scale, beats a minute, drum pattern (D low, T sharp, k soft), order of the tune, notes thinned out (1 = all of it)
const SONGS={
 stage:{r:50,s:DORIAN,b:76,d:'D.......k...T...',o:[0,1,0,3],n:.75,v:.8},
 0:{r:50,s:HIJAZ,b:96,d:'D..kT...D.D.T..k',o:[0,1,2,3],n:1},
 1:{r:48,s:PHRYG,b:104,d:'D.kkD.k.T.kkD.T.',o:[2,3,2,0],n:1},
 2:{r:45,s:MINOR,b:84,d:'D.....k.T.....k.',o:[0,3,1,3],n:.7},
 3:{r:52,s:HARM,b:92,d:'D..k..T.D..k..T.',o:[0,2,1,3],n:.9},
 4:{r:47,s:NIKRIZ,b:120,d:'k.k.T.k.k.k.T.k.',o:[2,0,2,3],n:.85},
 5:{r:50,s:HIJAZ,b:112,d:'D.TkT.D.D.k.T.kk',o:[0,2,1,2],n:1},
 6:{r:43,s:PHRYG,b:80,d:'D.......D.....T.',o:[3,0,3,1],n:.6},
 7:{r:48,s:MINOR,b:90,d:'D..T..D.T..k..T.',o:[1,2,0,3],n:.95}};
const hz=m=>440*2**((m-69)/12);
let pluckB,lowB,bowB;
// a plucked string: a click travelling round a short loop, losing its edge as it goes
function strings(a){const sr=a.sampleRate,mk=(f,sec,br,dec)=>{const n=Math.round(sr/f),L=sr*sec|0,b=a.createBuffer(1,L,sr),d=b.getChannelData(0),q=new Float32Array(n);let l=0;for(let i=0;i<n;i++){l+=((Math.random()*2-1)-l)*br;q[i]=l*(i<n*.5?1:.6)}let m=0;for(let i=0;i<n;i++)m+=q[i];for(let i=0;i<n;i++)q[i]-=m/n;let pk=0;for(let i=0,k=0;i<L;i++){const j=(k+1)%n,v=q[k];d[i]=v;pk=Math.max(pk,Math.abs(v));q[k]=(v*.52+q[j]*.48)*dec;k=j}for(let i=0;i<L;i++)d[i]=d[i]/pk*Math.min(1,(L-i)/(sr*.1));b.f=sr/(n+.48);return b};
 pluckB=mk(293.66,1.9,.62,.9965);lowB=mk(73.42,2.2,.3,.9975);
 // a held voice: a few close, drifting tones
 const L=sr*4|0,b=a.createBuffer(1,L,sr),d=b.getChannelData(0);for(const[f,v]of[[146,1],[146.5,.8],[292.25,.4],[293.25,.3],[438.5,.16],[585,.07]]){const p=Math.random()*6;const F=Math.round(f*4)/4;for(let i=0;i<L;i++)d[i]+=Math.sin(i/sr*F*6.28318530718+p)*v*.3}bowB=b;b.f=146}
const Score={key:'',lvl:0,step:0,next:0,
 init(a){this.a=a;const g_=v=>{const n=a.createGain();n.gain.value=v;n.connect(musF);return n};this.g={dr:g_(0),lo:g_(0),tu:g_(0),vo:g_(0),air:g_(0)};this.next=a.currentTime+.15;
  // wind behind everything
  const s=a.createBufferSource(),f=a.createBiquadFilter(),l=a.createOscillator(),q=a.createGain(),e=a.createGain();s.buffer=nbuf(a);s.loop=true;f.type='bandpass';f.frequency.value=420;f.Q.value=1.3;e.gain.value=.05;l.frequency.value=.07;q.gain.value=220;l.connect(q);q.connect(f.frequency);s.connect(f);f.connect(e);e.connect(this.g.air);s.start();l.start();this.g.air.gain.setTargetAtTime(1,a.currentTime,2);
  // the drone under it, tuned to whichever room we are in
  this.dr=[[0,.5],[.12,.38],[7.02,.2],[12,.1]].map(([st,v],i)=>{const o=a.createOscillator(),n=a.createGain();o.type=i<2?'triangle':'sine';n.gain.value=v*.13;o.connect(n);n.connect(this.g.air);o.start();o.st=st;o.frequency.value=hz(26+st+12);return o})},
 play(b,m,t,v,out,len=0,wet=.35,pan=0){const a=this.a,s=a.createBufferSource(),e=a.createGain();s.buffer=b;s.playbackRate.value=hz(m)/b.f;e.gain.setValueAtTime(v,t);if(len){e.gain.setValueAtTime(v,t+len*.7);e.gain.linearRampToValueAtTime(0,t+len)}s.connect(e);e.connect(out);if(wet){const w=a.createGain();w.gain.value=wet;e.connect(w);w.connect(rev)}s.start(t);if(len)s.stop(t+len)},
 drum(k,t,v){const a=this.a,o=this.g.dr;if(k==='D'){const s=a.createOscillator(),e=a.createGain();s.frequency.setValueAtTime(128,t);s.frequency.exponentialRampToValueAtTime(52,t+.13);e.gain.setValueAtTime(v,t);e.gain.exponentialRampToValueAtTime(.001,t+.42);s.connect(e);e.connect(o);s.start(t);s.stop(t+.44)}
  const s=a.createBufferSource(),f=a.createBiquadFilter(),e=a.createGain(),d=k==='D'?.03:k==='T'?.12:.05;s.buffer=nbuf(a);f.type='bandpass';f.frequency.value=k==='D'?700:k==='T'?1900:3300;f.Q.value=k==='T'?2.2:1.2;e.gain.setValueAtTime(v*(k==='D'?.3:k==='T'?.75:.32),t);e.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(f);f.connect(e);e.connect(o);if(k==='T'){const w=a.createGain();w.gain.value=.4;e.connect(w);w.connect(rev)}s.start(t,Math.random());s.stop(t+d+.01)},
 // what the game is doing decides which parts play. l: 0 quiet, 1 fight, 2 two left or someone hurt, 3 sand rising
 set(key,l,dark){if(!ac)return;const t=ac.currentTime,G=this.g;if(key!==this.key){this.key=key;this.step=0;this.next=Math.max(this.next,t+.12);const r=SONGS[key].r;for(const o of this.dr)o.frequency.setTargetAtTime(hz(r-12+o.st-(r>50?12:0)),t,.25);this.lvl=-1}
  if(l!==this.lvl||dark!==this.dk){this.lvl=l;this.dk=dark;const q=.5,S=key==='stage';G.dr.gain.setTargetAtTime(S?.28:[.35,.62,.8,.95][l],t,q);G.lo.gain.setTargetAtTime(S?.26:[.24,.46,.56,.62][l],t,q);G.tu.gain.setTargetAtTime(S?.8:[.6,.66,.76,.82][l],t,q);G.vo.gain.setTargetAtTime(S?.34:[.2,.16,.34,.5][l],t,q);musF.frequency.setTargetAtTime(dark?750:S?5200:9000,t,dark?.12:.4)}},
 tick(){if(!ac||ac.state!=='running'||snd)return;const t=ac.currentTime;if(this.next<t-.2)this.next=t+.05;while(this.next<t+.28){this.beat(this.next);const s=SONGS[this.key]||SONGS.stage;this.next+=60/s.b/4*(1+(this.step%2?-.06:.06));this.step++}},
 beat(t){const s=SONGS[this.key];if(!s)return;const G=this.g,i=this.step,c=i%16,bar=i/16|0,l=Math.max(0,this.lvl),stage=this.key==='stage',deg=n=>s.r+12*Math.floor(n/7)+s.s[((n%7)+7)%7],bt=60/s.b;
  const h=s.d[c];if(h!=='.'&&!(stage&&bar%8<2))this.drum(h,t,.62*(.86+Math.random()*.2));if(l>1&&c%2&&Math.random()<.4)this.drum('k',t,.3);if(l>2&&c%4===2)this.drum('T',t,.34);if(bar%8===7&&c>11&&!stage)this.drum(c%2?'k':'T',t,.42);
  // low string: root, then the notes the tune is leaning on
  const lean=[0,0,-2,0,0,-1,-3,-2][bar%8];if(c===0)this.play(lowB,deg(lean)-12,t,.75,G.lo,bt*3.6,.12);else if((c===6||c===10)&&!stage)this.play(lowB,deg(lean+(c===10?4:0))-12,t,.5,G.lo,bt*1.4,.08);else if(l>1&&c===14)this.play(lowB,deg(lean-1)-12,t,.42,G.lo,bt,.08);
  // the tune: eight bars of it, two bars of rest
  const p=bar%10,line=TUNE[s.o[(p>>1)%4]],k=(p%2)*8+c/2;if(p<8&&c%2===0){const n=line[k];if(n!==undefined&&(k%4===0||((k*7+bar*3)%10)/10<s.n)){const m=deg(n),v=(k%4?.44:.6)*(.92+Math.random()*.12);this.play(pluckB,m,t+Math.random()*.008,v,G.tu,0,.5);this.play(pluckB,m+12,t+.012,v*(l>1&&k%4===0?.75:.45),G.tu,0,.6);if((k%8===4||n===0&&k%2===0)&&Math.random()<.3){const g_=deg(n+1);this.play(pluckB,g_,t-.0+.0,v*.28,G.tu,.09,.2)}
   if(k%4===0&&s.n<.8)this.play(pluckB,m-12,t+bt*.75,v*.3,G.tu,0,.7)}}
  // voices: slow chords
  if(c===0&&bar%2===0){const q=[0,-2,-1,-3][(bar>>1)%4];for(const[n,v]of[[0,.3],[4,.2],[2,.14]]){const a=this.a,b=a.createBufferSource(),e=a.createGain(),D=bt*8;b.buffer=bowB;b.loop=true;b.playbackRate.value=hz(deg(q+n))/bowB.f;e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(v,t+D*.35);e.gain.linearRampToValueAtTime(0,t+D*1.12);b.connect(e);e.connect(G.vo);const w=a.createGain();w.gain.value=.5;e.connect(w);w.connect(rev);b.start(t);b.stop(t+D*1.15)}}},
 // a phrase from the tune answers a round won, or a match won
 sting(big){if(!ac||snd)return;const s=SONGS[this.key]||SONGS.stage,t=ac.currentTime+.05,d=n=>s.r+12+12*Math.floor(n/7)+s.s[n%7];(big?[0,2,3,4,,4,5,7]:[0,2,4]).forEach((n,i)=>{if(n===undefined)return;this.play(pluckB,d(n),t+i*.13,.5,musF,0,.7);this.play(pluckB,d(n)-12,t+i*.13+.01,.3,musF,0,.5)});this.drum('D',t,.7)}};
setInterval(()=>Score.tick(),90);
// small sounds that belong to a room
let rs=0;function roomSound(mi,t){if(!ac||snd===2)return;const s=Math.floor(t*4);if(s===rs)return;rs=s;const r=Math.random();
 if(mi===2){if(r<.12){const f=rand(900,1500);tone(f,f*1.6,.07,'sine',.06);tone(f*.7,f*1.1,.06,'sine',.025,.16)}}
 else if(mi===4){if(s%4===0)noise(.02,s%8?2600:2000,.09,'bandpass',5)}
 else if(mi===5){if(r<.5)noise(rand(.01,.04),rand(1500,4200),rand(.02,.06),'highpass')}
 else if(mi===6){const k=t%11;if(k>8&&k<9.1&&s%2===0){tone(74,40,.16,'sine',.34);noise(.08,300,.14)}}
 else if(mi===7||mi===1){if(r<.02){const f=rand(90,150);tone(f,f*1.35,.5,'sawtooth',.012)}}}
