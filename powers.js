'use strict';
// Powers. Each one can be owned once; what stacks is how they work together.
// [id, name, rarity 0-2, kind, what it does, apply(stats), body mark, icon path on a 48 grid]
// Rule for every one: big enough to change how you play, and it costs something. Shots cost reload, blocks and close range pay you in health
const BASE=()=>({hp:100,dmg:46,bspd:850,bgrav:570,ammo:3,reload:1.7,rate:.48,pel:1,spread:.02,bounce:0,brad:9,steal:0,speed:345,jump:1005,jumps:1,grav:1,size:1.35,bcd:4,knock:1,armor:1,guard:.3,
 homing:0,boom:0,burn:0,chill:0,grow:0,bgain:0,pierce:0,split:0,arc:0,blast:0,frost:0,dash:0,ring:0,blink:0,brel:0,regen:0,rage:0,revive:0,aura:0,last:0,
 thorn:0,cling:0,slam:0,orb:0,thru:0,rain:0,back:0,jam:0,first:0,finale:0,crit:0,critm:2,streak:0,stick:0,pool:0,pud:0,pull:0,echo:0,mirror:0,wind:0,bloom:0,
 glide:0,mom:0,perch:0,high:0,trail:0,snake:0,behind:0,stut:0,mine:0,sentry:0,tox:0,mark:0,well:0,swap:0,breaker:0,close:0,sbounce:0,exec:0,hoard:0,price:0,bub:0,pay:0,repel:0,anchor:0,snow:0,over:0,punch:0,short:0,reel:0,tough:0,ram:0,frenzy:0,fist:1,radd:0,cadd:0});
const POWERS=[
// shot: how your gun behaves. Paid for with reload time, fire rate or ammo
['heavy','Heavy',0,'S','+100% damage. 1 less ammo, slower reload',s=>{s.dmg*=2;s.ammo--;s.bspd*=.9;s.radd+=.45;s.brad*=1.25},'','M24 12a13 13 0 1 0 .1 0M19 19a7 7 0 0 0-3 6'],
['split','Split',0,'S','+2 shots at once, weaker each. Slower reload',s=>{s.pel+=2;s.dmg*=.64;s.radd+=.25},'','M8 24h14M22 24l18-12M22 24h18M22 24l18 12'],
['rapid','Rapid',0,'S','Twice the fire rate. Slower reload',s=>{s.rate/=2;s.dmg*=1.05;s.radd+=.15},'','M8 14h12M8 24h20M8 34h12M28 12l12 12-12 12'],
['pocket','Pocket',0,'S','+3 ammo. Slower reload',s=>{s.ammo+=3;s.radd+=.2},'','M10 12h28v16a14 14 0 0 1-28 0zM18 20v6M24 20v6M30 20v6'],
['refill','Refill',0,'S','Reload twice as fast',s=>{s.reload*=.5},'','M24 6c8 11 12 16 12 23a12 12 0 0 1-24 0c0-7 4-12 12-23M24 36a7 7 0 0 0 7-7'],
['swift','Swift Shot',0,'S','Shots fly 70% faster. Slower reload',s=>{s.bspd*=1.7;s.radd+=.15},'','M4 16h14M8 24h14M4 32h14M24 14h8l10 10-10 10h-8z'],
['flat','Level',0,'S','Shots barely drop, +30% damage. Slower reload',s=>{s.bgrav*=.3;s.dmg*=1.3;s.bspd*=1.1;s.radd+=.15},'','M6 24h36M6 38C16 38 24 34 28 30M36 18l6 6-6 6'],
['beam','Dead Straight',2,'S','Shots never drop and fly fast. Slower reload',s=>{s.bgrav=0;s.bspd*=1.5;s.dmg*=1.2;s.radd+=.3},'feel','M4 24h40M24 8v8M24 32v8M14 24a10 10 0 1 0 20 0 10 10 0 1 0-20 0'],
['zip','Zip',1,'S','Very fast shots, +20% damage. Fires slower',s=>{s.bspd*=2;s.bgrav*=.4;s.dmg*=1.2;s.rate*=1.4},'feel','M6 24h34M30 14l10 10-10 10'],
['bounce','Bounce',0,'S','3 bounces, +20% damage. Slower reload',s=>{s.bounce+=3;s.dmg*=1.2;s.radd+=.25},'stud','M6 12l12 24 10-20 8 16 6-10'],
['rebound','Rebound',1,'S','Each bounce adds 80% damage. Weaker before one',s=>{s.bounce+=2;s.bgain+=.8;s.dmg*=.85;s.radd+=.2},'stud','M8 38L20 12l10 22L40 8M33 8h7v7'],
['burst','Kaboom',1,'S','Shots explode. Fires a little slower',s=>{s.boom++;s.rate*=1.25;s.radd+=.15;s.dmg*=1.2},'core','M24 18a6 6 0 1 0 .1 0M24 4v7M24 37v7M4 24h7M37 24h7M10 10l5 5M38 38l-5-5M38 10l-5 5M10 38l5-5'],
['ember','Ember',1,'S','Hits keep burning for 3 seconds. Slower reload',s=>{s.burn+=1;s.radd+=.25},'core','M24 6c2 9 12 12 12 23a12 12 0 0 1-24 0c0-6 4-8 5-13 4 2 6 5 6 8 3-5 2-12 1-18'],
['cold','Frost',0,'S','Hits slow rivals down a lot. Slower reload',s=>{s.chill+=1.5;s.dmg*=1.1;s.radd+=.2},'ice','M24 6v36M8 15l32 18M40 15L8 33'],
['seek','Seek',1,'S','Shots curve toward rivals. 25% less damage',s=>{s.homing++;s.bspd*=.8;s.dmg*=.75;s.radd+=.3},'feel','M8 38c0-18 10-26 26-26M27 5l8 7-8 7M36 30a5 5 0 1 0 .1 0'],
['swell','Swell',1,'S','Shots grow the further they fly. Slower reload',s=>{s.grow+=1.6;s.radd+=.2},'spot','M10 34a4 4 0 1 0 .1 0M21 26a7 7 0 1 0 .1 0M34 10a11 11 0 1 0 .1 0'],
['shove','Shove',0,'S','Shots send rivals flying. Slower reload',s=>{s.knock+=2.2;s.dmg*=1.25;s.radd+=.15},'','M8 12v24M16 24h24M31 15l9 9-9 9'],
['drill','Drill',1,'S','Shots pass through a wall. Slower reload',s=>{s.pierce++;s.dmg*=1.05;s.radd+=.4},'feel','M20 6h10v36H20zM4 24h14M32 24h12M38 18l6 6-6 6'],
['skewer','Skewer',1,'S','Shots pass through rivals, +40% damage. Slower reload',s=>{s.thru+=2;s.dmg*=1.4;s.radd+=.15},'feel','M5 24h38M36 17l7 7-7 7M20 14a10 10 0 1 0 .1 0'],
['sticky','Sticky',2,'S','Shots stick, then explode. Slower reload',s=>{s.stick++;s.dmg*=1.25;s.radd+=.25},'spot','M6 38h36M24 20a9 9 0 1 0 .1 0M29 14l6-7M35 7h5'],
['spray','Sneeze',2,'S','Lots of wild, weak shots. Slower reload',s=>{s.ammo+=10;s.rate/=3;s.dmg*=.48;s.spread+=.1;s.radd+=.35},'','M8 24h6M20 14h.1M20 24h.1M20 34h.1M30 10h.1M30 19h.1M30 29h.1M30 38h.1M40 14h.1M40 24h.1M40 34h.1'],
['lob','Lob',0,'S','+80% damage. Shots arc high and drop fast',s=>{s.dmg*=1.8;s.bgrav*=2.1;s.brad*=1.15},'','M6 38C10 6 34 4 40 32M33 27l7 6 4-8'],
['snake','Serpent',1,'S','Shots weave from side to side, +40% damage',s=>{s.snake++;s.dmg*=1.4;s.radd+=.1},'feel','M4 24c5-14 10-14 14 0s9 14 14 0 7-10 10-8M36 12l6 4-3 7'],
['behind','Backfire',0,'S','Also shoots behind you, +20% damage',s=>{s.behind++;s.dmg*=1.2;s.radd+=.1},'','M24 18a6 6 0 1 0 .1 0M34 24h10M39 19l5 5-5 5M14 24H4M9 19l-5 5 5 5'],
['stut','Repeat',1,'S','Every shot is followed by another. Slower reload',s=>{s.stut+=1.7;s.radd+=.2},'','M8 14l10 10L8 34M22 14l10 10-10 10M38 20v8'],
['comeback','Comeback',1,'S','Shots fly back. Catch one to keep it. Slower reload',s=>{s.back++;s.dmg*=1.35;s.radd+=.15},'','M10 14h18a10 10 0 0 1 0 20H12M19 26l-8 8 8 8'],
['ambush','Ambush',0,'S','First shot of a full clip hits twice as hard',s=>{s.first+=1.7;s.radd+=.1},'brow','M8 24c8-12 24-12 32 0-8 12-24 12-32 0M24 19a5 5 0 1 0 .1 0'],
['finale','Finale',1,'S','Last shot of a clip hits 2.5 times as hard. Slower reload',s=>{s.finale+=1.5;s.radd+=.2},'crack','M10 34h6M20 34h6M34 34V10M27 17l7-7 7 7'],
['quick','Quick Hands',0,'S','+30% fire rate, reload 25% faster. Weaker shots',s=>{s.rate/=1.3;s.reload*=.75;s.dmg*=.95},'','M10 38V22a4 4 0 0 1 8 0v-8a4 4 0 0 1 8 0v8a4 4 0 0 1 8 0v8c0 8-6 12-12 12-8 0-12-4-12-4M36 8h8M34 14h6'],
['over','Overclock',1,'S','Fire rate climbs while you keep shooting',s=>{s.over+=1.4;s.ammo+=3;s.dmg*=.95},'core','M8 34a17 17 0 1 1 32 0M24 32l9-13M12 22l3 2M24 13v4'],
['hoard','Full Pockets',0,'S','+9% damage for every shot left. Slower reload',s=>{s.hoard+=1.25;s.ammo+=1;s.radd+=.3},'','M10 18h28v22H10zM16 18c0-12 16-12 16 0M18 26v8M24 26v8M30 26v8'],
['sbounce','Trick Shot',1,'S','After a bounce, shots turn to a rival. 15% less damage',s=>{s.sbounce++;s.bounce++;s.dmg*=.85;s.radd+=.25},'stud','M6 10l14 28L34 14M27 15l8-2 1 8M38 32a4 4 0 1 0 .1 0'],
['puddle','Hot Spill',1,'S','Shots leave burning puddles. Slower reload',s=>{s.pud+=1.6;s.dmg*=1.1;s.radd+=.15},'core','M8 36c0-6 32-6 32 0s-32 6-32 0M17 24c-3-5 4-6 0-12M29 24c-3-5 4-6 0-12'],
['breaker','Icebreaker',1,'S','+90% damage to slowed rivals. Hits slow a little',s=>{s.breaker+=1.5;s.chill+=.7;s.radd+=.1},'ice','M24 4l12 14-12 26-12-26zM12 18h24M24 4v40M30 26l8 4M18 26l-8 4'],
// block: what your block does. Pays you in health, block returns a little later
['guard','Guard',0,'B','Block again 35% sooner, +20% health',s=>{s.bcd*=.65;s.hp*=1.2},'belt','M24 6l15 6v12c0 9-7 15-15 18C16 39 9 33 9 24V12zM17 24l5 5 9-10'],
['long','Long Guard',0,'B','Blocks last twice as long, +30% health',s=>{s.guard+=.3;s.hp*=1.3;s.cadd+=.25},'belt','M18 6l11 5v13c0 9-5 14-11 18C12 38 7 33 7 24V11zM35 12v24M42 16v16'],
['wave','Big Push',1,'B','Blocking blasts rivals away, +40% health',s=>{s.blast+=1.6;s.hp*=1.4;s.cadd+=.25},'stud','M24 20a4 4 0 1 0 .1 0M15 15a13 13 0 0 0 0 18M33 15a13 13 0 0 1 0 18M9 9a21 21 0 0 0 0 30M39 9a21 21 0 0 1 0 30'],
['front','Cold Front',1,'B','Blocking freezes the air around you, +40% health',s=>{s.frost+=1.5;s.hp*=1.4;s.cadd+=.25},'ice','M24 6v36M8 15l32 18M40 15L8 33M19 9l5 5 5-5M19 39l5-5 5 5'],
['lunge','Lunge',1,'B','Blocking launches you where you aim, +30% health',s=>{s.dash++;s.bcd*=.75;s.hp*=1.3},'','M8 10l14 14L8 38M24 10l14 14-14 14'],
['blink','Blink',2,'B','Blocking teleports you where you aim, +20% health',s=>{s.blink++;s.bcd*=.65;s.hp*=1.2},'','M10 24a5 5 0 1 0 .1 0M20 24h.1M27 21h.1M34 16a6 6 0 1 0 .1 0'],
['nova','Nova',1,'B','Blocking fires a ring of shots, +30% health',s=>{s.ring+=10;s.hp*=1.3;s.cadd+=.25},'','M24 6v8M24 34v8M6 24h8M34 24h8M11 11l6 6M31 31l6 6M37 11l-6 6M17 31l-6 6'],
['catch','Catch',0,'B','Blocking refills your ammo, +10% health',s=>{s.brel++;s.ammo++;s.bcd*=.85;s.hp*=1.1},'','M8 22a16 16 0 0 0 32 0M24 6v18M17 17l7 7 7-7'],
['oasis','Oasis',1,'B','Blocking leaves a healing pool, +30% health',s=>{s.pool+=1.4;s.hp*=1.3;s.cadd+=.25},'spot','M8 36c0-6 32-6 32 0s-32 6-32 0M24 8v14M17 15h14'],
['sink','Sinkhole',1,'B','Blocking drags rivals in, +45% health',s=>{s.pull++;s.hp*=1.45;s.cadd+=.1},'','M24 21a3 3 0 1 0 .1 0M24 14a10 10 0 1 1-10 10M24 6A18 18 0 1 1 6 24'],
['echo','Twice',2,'B','Your block goes off again, +20% health',s=>{s.echo++;s.hp*=1.2},'','M18 14a10 10 0 1 0 .1 0M30 14a10 10 0 1 0 .1 0'],
['mirror','Mirror',1,'B','Blocked shots fly back at the shooter, +15% health',s=>{s.mirror+=1.5;s.bcd*=.8;s.guard+=.1;s.hp*=1.15},'stud','M24 6v36M8 14l10 10L8 34M40 14L30 24l10 10'],
['wind','Saved Up',0,'B','After a block, your next shot hits 2.5 times as hard',s=>{s.wind+=1.5;s.hp*=1.25;s.bcd*=.85},'brow','M14 38V22a6 6 0 0 1 12 0v8a4 4 0 0 0 8 0V10M27 16l7-7 7 7'],
['sentry','Little Helper',2,'B','Blocking leaves a small copy that shoots, +20% health',s=>{s.sentry++;s.hp*=1.2;s.cadd+=.25},'spot','M8 40c-2-14 4-20 10-20s12 6 10 20zM15 29v3M21 29v3M30 28h12M37 23l5 5-5 5'],
// body: how long you last and how you move
['thick','Thick',0,'M','+80% health. A little slower',s=>{s.hp*=1.8;s.speed*=.95},'belt','M10 14h28v22H10zM17 21h14v8H17z'],
['tiny','Tiny',0,'M','Much smaller and faster. 15% less health',s=>{s.size*=.7;s.speed*=1.18;s.hp*=.85},'','M18 20h12v12H18zM7 7l7 7M41 7l-7 7M7 41l7-7M41 41l-7-7'],
['slick','Slick',0,'M','+35% move speed, +20% health',s=>{s.speed*=1.35;s.hp*=1.2},'','M8 16h22M8 24h30M8 32h16M32 16l8 8-8 8'],
['spring','Spring',0,'M','One more air jump, jump higher, +15% health',s=>{s.jumps++;s.jump*=1.08;s.hp*=1.15},'spring','M14 40h20L14 32h20L14 24h20M24 18V6M17 13l7-7 7 7'],
['airy','Airy',0,'M','Fall slower, +10% health',s=>{s.grav*=.68;s.hp*=1.1},'','M30 8a17 17 0 1 0 10 24A15 15 0 0 1 30 8'],
['mend','Mend',1,'M','Heal fast while nobody hits you',s=>{s.regen+=.12;s.hp*=1.1},'spot','M18 8h12v10h10v12H30v10H18V30H8V18h10z'],
['fang','Fang',0,'M','Heal from half the damage you deal. Slower reload',s=>{s.steal+=.5;s.hp*=1.15;s.radd+=.15},'fang','M10 12h28M14 12l5 20 5-20M24 12l5 20 5-20'],
['fury','Fury',1,'M','Under half health you move and shoot 70% faster',s=>{s.rage+=1.4;s.hp*=1.15},'brow','M8 14l12 7M40 14l-12 7M14 36q10-9 20 0'],
['crust','Crust',1,'M','Take 30% less damage. A little slower',s=>{s.armor*=.7;s.speed*=.94},'belt','M24 6l15 6v12c0 9-7 15-15 18C16 39 9 33 9 24V12z'],
['colossus','Colossus',2,'M','+120% health. Much bigger and slower',s=>{s.hp*=2.2;s.size*=1.32;s.speed*=.85},'belt','M12 40V20a12 12 0 0 1 24 0v20M12 40h24M19 22v2M29 22v2'],
['glide','Glide',0,'M','Hold jump to glide down, +25% health',s=>{s.glide++;s.hp*=1.25},'','M6 22c6-10 14-12 18-6 4-6 12-4 18 6M24 16v20M18 30l6 6 6-6'],
['cling','Cling',0,'M','Hold on to walls and climb them longer, +35% health',s=>{s.cling++;s.hp*=1.35;s.jump*=1.04},'stud','M38 6v36M10 24a8 8 0 0 1 16 0 8 8 0 0 1-16 0M26 18h12M26 30h12'],
['bub','Bubble',1,'M','A bubble eats one hit, then grows back. 30% less health',s=>{s.bub++;s.hp*=.7},'belt','M24 6a18 18 0 1 0 .1 0M14 20a11 11 0 0 1 7-7'],
['repel','Repel',1,'M','Shots bend away from you. 10% less damage',s=>{s.repel++;s.dmg*=.9},'','M24 19a5 5 0 1 0 .1 0M6 8c14 4 14 28 0 32M42 8c-14 4-14 28 0 32'],
['pay','Payback',1,'M','When you are hit, you shoot back, +30% health',s=>{s.pay++;s.hp*=1.3},'thorn','M6 16h18a10 10 0 0 1 0 20h-4M27 29l-7 7 7 7M6 10v12'],
['anchor','Anchor',0,'M','Hits barely move you, +55% health',s=>{s.anchor++;s.hp*=1.55},'belt','M24 14v26M16 20h16M24 6a4 4 0 1 0 .1 0M8 28c2 8 8 12 16 12s14-4 16-12'],
['perch','Perch',0,'M','+70% damage while you stand still, +15% health',s=>{s.perch+=1.75;s.hp*=1.15},'brow','M8 40h32M24 40V26M16 26h16M24 6v6M24 18v2M14 12l4 3M34 12l-4 3'],
['high','High Ground',0,'M','+60% damage to rivals below you. Jump higher',s=>{s.high+=1.7;s.jump*=1.06;s.hp*=1.1},'','M6 40h12V28h12V16h12M36 4v8M32 8l4-4 4 4'],
['allr','All-Rounder',1,'M','+15% health, damage, speed and fire rate',s=>{s.hp*=1.15;s.dmg*=1.15;s.speed*=1.15;s.rate/=1.15},'belt','M24 6l4 13 14-1-11 8 5 13-12-8-12 8 5-13-11-8 14 1z'],
// close: get in, stay in, hit hard. Paid in health so you live long enough to arrive
['prickle','Prickle',1,'C','Touching you really hurts, +50% health',s=>{s.thorn+=1.6;s.hp*=1.5;s.speed*=1.12},'thorn','M24 12l3 8 8-3-3 7 8 4-8 3 2 8-8-4-2 8-3-8-8 3 3-8-8-3 8-4-3-7 8 3z'],
['flop','Belly Flop',1,'C','Landing sends out a shockwave, +40% health',s=>{s.slam+=1.7;s.hp*=1.4;s.jump*=1.05},'spring','M24 6v18M16 17l8 8 8-8M6 38h36M10 30l-4 4M38 30l4 4'],
['fever','Fever',2,'C','Burn anyone near you, +65% health',s=>{s.aura+=34;s.hp*=1.65;s.speed*=1.1},'core','M24 18a6 6 0 1 0 .1 0M10 10c-3 9-3 19 0 28M38 10c3 9 3 19 0 28'],
['moon','Satellite',1,'C','Three blobs circle you and hit rivals, +35% health',s=>{s.orb+=3;s.hp*=1.35;s.speed*=1.1},'','M24 17a7 7 0 1 0 .1 0M8 32c10 8 30 0 33-14M40 10a4 4 0 1 0 .1 0'],
['close','Point Blank',0,'C','Up to twice the damage up close, +35% health',s=>{s.close+=1.4;s.hp*=1.35;s.speed*=1.1},'brow','M6 14v20M12 14v20M18 24h8M30 12l3 7 7-3-3 8 7 3-7 3 2 7-7-4'],
['punch','Haymaker',1,'C','Your free hand punches anyone in reach, +45% health',s=>{s.punch+=1.5;s.hp*=1.45;s.speed*=1.15},'','M0 0'],
['buck','Buckshot',1,'C','+5 pellets, gone at range. +40% health',s=>{s.pel+=5;s.dmg*=.5;s.spread+=.04;s.short=1;s.hp*=1.4;s.speed*=1.12},'','M0 0'],
['reel','Reel In',1,'C','Hits yank you and your rival together, +45% health',s=>{s.reel++;s.hp*=1.45;s.dmg*=1.2;s.speed*=1.08},'feel','M0 0'],
['tough','Clinch',0,'C','Rivals near you deal 40% less damage, +35% health',s=>{s.tough+=1.35;s.hp*=1.35;s.speed*=1.08},'belt','M0 0'],
['ram','Battering Ram',1,'C','Crash into rivals at speed to hurt them, +45% health',s=>{s.ram+=1.7;s.speed*=1.25;s.hp*=1.45},'brow','M0 0'],
['frenzy','Frenzy',0,'C','Hits up close make you much faster, +45% health',s=>{s.frenzy+=2;s.hp*=1.45;s.dmg*=1.2},'fang','M0 0'],
['mom','Momentum',1,'C','The faster you move, the harder you hit',s=>{s.mom+=1.5;s.speed*=1.2;s.hp*=1.2},'feel','M6 34h14M4 26h12M8 18h10M22 34a10 10 0 1 0 10-10M32 24l-6-10M26 14h10'],
['trail','Slime Trail',1,'C','The ground you cross slows rivals, +35% health',s=>{s.trail+=1.5;s.speed*=1.2;s.hp*=1.35},'spot','M6 36c4-6 8 4 12-2s8 4 12-2 8 4 12-2M30 24a7 7 0 1 0 .1 0M8 28h8'],
// wild: changes the plan. Big swings, odd rules
['encore','Encore',2,'W','Come back once more. Half your health',s=>{s.revive++;s.hp*=.5},'','M12 24a12 12 0 1 0 5-10M18 6l-2 9 9 2'],
['grudge','Grudge',1,'W','Explode when you go down, +40% health',s=>{s.last+=1.6;s.hp*=1.4},'brow','M24 4l5 12 13-3-8 11 8 11-13-3-5 12-5-12-13 3 8-11-8-11 13 3z'],
['shatter','Shatter',2,'W','Shots break into pieces on impact. Slower reload',s=>{s.split+=6;s.radd+=.3},'spot','M24 8v14M24 22L10 38M24 22l-5 18M24 22l5 18M24 22l14 16'],
['jumper','Jumper',2,'W','Hits leap to the next nearest rival. Slower reload',s=>{s.arc+=.8;s.dmg*=1.15;s.radd+=.25},'feel','M27 5L12 27h11l-3 16 16-23H25z'],
['fragile','Fragile',2,'W','+130% damage. Half your health',s=>{s.dmg*=2.3;s.hp*=.5},'crack','M12 8h24l-3 34H15zM26 8l-6 12 8 6-5 16'],
['drizzle','Drizzle',1,'W','Impacts call down drops from above. Slower reload',s=>{s.rain+=1.6;s.dmg*=1.1;s.radd+=.2},'spot','M12 20a8 8 0 0 1 5-14 10 10 0 0 1 18 3 6 6 0 0 1 1 11zM15 28l-2 8M25 28l-2 8M35 28l-2 8'],
['jam','Jam',0,'W',"Hits empty two shots from a rival's clip",s=>{s.jam+=2;s.dmg*=1.15},'stud','M10 10l28 28M38 10L10 38M24 6v6M24 36v6'],
['lucky','Lucky',1,'W','One shot in four hits 2.5 times as hard',s=>{s.crit+=.25;s.critm=2.5;s.dmg*=.95},'spot','M10 10h28v28H10zM17 17h.1M31 17h.1M24 24h.1M17 31h.1M31 31h.1'],
['streak','Streak',1,'W','Each hit in a row makes the next much stronger',s=>{s.streak+=2.2;s.dmg*=1.1},'brow','M8 38h7V28H8zM20 38h7V19h-7zM32 38h7V9h-7z'],
['late','Late Bloom',2,'W','Weak now. Every power you own makes you stronger',s=>{s.bloom+=.1;s.hp*=.85},'spot','M24 42V22M24 30c-9 0-12-5-12-9 8 0 12 3 12 9M24 26c0-8 4-12 12-13 0 8-4 13-12 13'],
['mine','Leftovers',1,'W','Reloading leaves a mine at your feet, +20% health',s=>{s.mine+=1.6;s.reload*=.8;s.hp*=1.2},'stud','M8 36h32M14 36a10 10 0 0 1 20 0M24 26v-8M17 28l-5-6M31 28l5-6'],
['tox','Toxin',1,'W','Hits poison. Worse for big health. Slower reload',s=>{s.tox+=1.4;s.hp*=1.05;s.radd+=.15},'spot','M18 6h12M20 6v12L10 36a5 5 0 0 0 5 6h18a5 5 0 0 0 5-6L28 18V6M15 30h18'],
['mark','Marked',1,'W','Rivals you hit take 50% more for 3 seconds',s=>{s.mark+=3.5;s.dmg*=1.05},'brow','M24 14a10 10 0 1 0 .1 0M24 4v10M24 34v10M4 24h10M34 24h10'],
['well','Heavy Air',2,'W','Where a shot lands, rivals are dragged in',s=>{s.well++;s.dmg*=1.3;s.radd+=.1},'core','M24 20a4 4 0 1 0 .1 0M8 8l9 9M17 9v8H9M40 8l-9 9M31 9v8h8M8 40l9-9M9 31h8v8M40 40l-9-9M39 31h-8v8'],
['swap','Trade Places',2,'W','A hit swaps you with your rival, +25% damage',s=>{s.swap++;s.dmg*=1.25;s.hp*=1.15},'','M10 16h26M29 9l7 7-7 7M38 32H12M19 25l-7 7 7 7'],
['exec','Finisher',1,'W','Rivals low on health go down at once',s=>{s.exec+=1.6},'crack','M10 38L34 14M28 8l12 12M34 14l6-6M8 32l8 8'],
['price','Blood Price',2,'W','+100% damage. Each shot costs 6 health',s=>{s.dmg*=2;s.price+=6;s.hp*=1.1},'crack','M24 6c8 11 12 16 12 23a12 12 0 0 1-24 0c0-7 4-12 12-23M18 28h12M24 22v12'],
['snow','Snowball',2,'W','Each rival you drop heals you and adds 50% damage',s=>{s.snow+=1.4},'spot','M30 14a13 13 0 1 0 .1 0M4 20l8 4M4 10l12 6M6 32l6 0'],
['grab','Grab Bag',1,'W','Two random powers from other kinds',s=>{},'','M12 18h24l4 24H8zM17 18c0-14 14-14 14 0M20 28h.1M28 34h.1'],
['copy','Copycat',2,'W','Copy a random power from the leader',s=>{},'','M8 8h22v22H8zM18 34v6h22V18h-6'],
].map(([id,name,r,kind,txt,f,mark,ic])=>({id,name,r,kind,txt,f,mark,ic}));
const PW=Object.fromEntries(POWERS.map(p=>[p.id,p]));for(const p of POWERS)if(self.Path2D)p.path=new Path2D(p.ic);
// Pairs. Own both and a third effect joins in for free
const FUSE=[
['ember','puddle','Wildfire','Your fires burn hotter and wider',s=>{s.pud++;s.burn+=.45}],
['cold','breaker','Deep Freeze','Slows last longer, and blocking freezes',s=>{s.chill++;s.frost++}],
['bounce','sbounce','Pinball','3 more bounces, each one stronger',s=>{s.bounce+=3;s.bgain+=.2}],
['split','spray','Swarm','Shots home in, +4 ammo',s=>{s.homing+=.7;s.ammo+=4}],
['burst','sticky','Demolition','Bigger blasts',s=>{s.boom++;s.stick++}],
['fang','fury','Bloodlust','Heal more, rage harder',s=>{s.steal+=.25;s.rage++}],
['thick','crust','Fortress','+20% health, take 10% less',s=>{s.hp*=1.2;s.armor*=.9}],
['guard','mirror','Duelist','Block far more often',s=>{s.bcd*=.7;s.mirror++}],
['lunge','blink','Phantom','Your blocks strike whoever is near',s=>{s.bcd*=.75;s.blast++}],
['moon','sentry','Entourage','Two more satellites',s=>{s.orb+=2}],
['zip','drill','Needle','Straight through two more walls',s=>{s.bspd*=1.25;s.pierce+=2;s.bgrav*=.2;s.dmg*=1.12}],
['swift','flat','Arrow','+25% damage on every shot',s=>{s.dmg*=1.25}],
['beam','skewer','Lance','Shots pass through everyone, and one wall',s=>{s.thru+=3;s.pierce++}],
['heavy','shove','Cannon','+20% damage, huge push',s=>{s.dmg*=1.2;s.knock+=1.5}],
['tox','trail','Swamp','Deeper slime, stronger poison',s=>{s.tox++;s.trail++}],
['airy','glide','Cloud','One more air jump, stronger from above',s=>{s.jumps++;s.high++}],
['comeback','skewer','Boomerang','Shots pass through 2 more rivals',s=>{s.thru+=2;s.dmg*=1.1}],
['lucky','streak','Hot Hand','Luck and streaks both climb',s=>{s.crit+=.15;s.streak++}],
['mine','burst','Minefield','More mines, bigger blasts',s=>{s.mine++;s.boom++}],
['flop','heavy','Meteor','Your landings shake the room',s=>{s.slam+=2}],
['encore','grudge','Unfinished','Return with more, leave with a bang',s=>{s.last+=2;s.hp*=1.2}],
['rapid','over','Engine','+20% fire rate, +5 ammo',s=>{s.rate/=1.2;s.ammo+=5}],
['punch','prickle','Knuckles','Punches land twice as often',s=>{s.fist*=.5}],
['buck','close','Sawn-Off','+2 pellets, reload 25% faster',s=>{s.pel+=2;s.reload*=.75}],
['reel','punch','Hook','Reeling someone in lands a free punch',s=>{s.hook=1}],
['ram','lunge','Wrecking Ball','Crashes hit twice as hard and break bricks',s=>{s.ram++;s.wreck=1}],
['tough','fang','Brawler','Take even less up close, heal more',s=>{s.tough++;s.steal+=.15}],
['frenzy','slick','Runaway','Close hits also give back a shot',s=>{s.frenzy++;s.again=1}],
['repel','bub','Aura','Shots bend further, the bubble returns sooner',s=>{s.repel++;s.bub++}],
['perch','ambush','Sharpshooter','Flat, fast first shots',s=>{s.bspd*=1.25;s.bgrav*=.5;s.first++}],
].map(([a,b,name,txt,f])=>({a,b,name,txt,f}));
const fused=ids=>FUSE.filter(q=>ids.includes(q.a)&&ids.includes(q.b)),pairOf=(id,ids)=>ids.includes(id)?null:FUSE.find(q=>q.a===id&&ids.includes(q.b)||q.b===id&&ids.includes(q.a));
const DCAP=.88,HCAP=.74;
function statsOf(ids){const s=BASE();let n=0;for(const i of ids)if(PW[i]){PW[i].f(s);n++}for(const q of fused(ids))q.f(s);
 // prices are added up first, so the order you pick in never matters
 s.reload*=1+s.radd*.75/1.7;s.bcd*=1+s.cadd/4;s.hp*=1+s.bloom*n;s.dmg*=1+s.bloom*n;s.dmg=Math.max(3,s.dmg);
 // stacking the same thing keeps helping, a little less each time. Damage is trimmed less than health, so later rounds get deadlier
 if(s.dmg>46)s.dmg=46*(s.dmg/46)**DCAP;if(s.hp>100)s.hp=100*(s.hp/100)**HCAP;s.hp=Math.max(30,s.hp);s.ammo=Math.max(1,s.ammo);
 s.bcd=Math.max(.7,s.bcd);s.reload=Math.max(.2,s.reload);s.rate=Math.max(.1,s.rate);s.size=Math.min(2.3,Math.max(.6,s.size));s.pel=Math.min(s.pel,13);s.ammo=Math.min(s.ammo,40);s.speed=Math.min(s.speed,900);s.jump=Math.min(s.jump,1285);s.grav=Math.max(.3,s.grav);s.bspd=Math.min(2600,Math.max(420,s.bspd));s.guard=Math.min(1,s.guard);s.crit=Math.min(.9,s.crit);s.orb=Math.min(8,s.orb);s.ring=Math.min(28,s.ring);s.split=Math.min(12,s.split);return s}
// Each match plays with half of the powers, ten of every kind, so no two matches have the same favourites.
// Pairs go in together, so there is always something to build toward
const PKINDS=['S','B','M','C','W'],PER=10,ODDS=[1,.9,.6];
function makeDeck(rnd=Math.random){const mix=l=>l.map(x=>[rnd(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]),deck=[],n=k=>deck.filter(i=>PW[i].kind===k).length,add=i=>{if(!deck.includes(i))deck.push(i)};
 for(const q of mix(FUSE)){if(deck.length>=22)break;const l=[q.a,q.b].filter(i=>!deck.includes(i));if(l.every(i=>n(PW[i].kind)<PER-(l.length>1&&PW[l[0]].kind===PW[l[1]].kind?1:0)))l.forEach(add)}
 for(const k of PKINDS)for(const p of mix(POWERS.filter(p=>p.kind===k)))if(n(k)<PER)add(p.id);return deck}
// A hand is one of each kind: a shot, a block, a body, a close range and a wild one. The choice is always between playstyles
function drawHand(rnd,have=[],deck=POWERS.map(p=>p.id)){const pick=l=>{let t=l.reduce((s,p)=>s+ODDS[p.r],0)*rnd();for(const p of l)if((t-=ODDS[p.r])<=0)return p.id;return l[0].id},free=POWERS.filter(p=>!have.includes(p.id)),out=[];
 for(const k of PKINDS){const own=free.filter(p=>p.kind===k&&!out.includes(p.id)),l=own.filter(p=>deck.includes(p.id));out.push(pick(l.length?l:own.length?own:free.filter(p=>!out.includes(p.id))))}
 // now and then one of the five completes a pair you have started. It takes the place of its own kind
 if(have.length&&rnd()<.4){const m=[...new Set(have)].flatMap(i=>FUSE.filter(q=>q.a===i||q.b===i).map(q=>q.a===i?q.b:q.a)).filter(i=>deck.includes(i)&&!have.includes(i)&&!out.includes(i));if(m.length){const i=m[rnd()*m.length|0];out[PKINDS.indexOf(PW[i].kind)]=i}}
 for(let i=4;i>0;i--){const j=rnd()*(i+1)|0;[out[i],out[j]]=[out[j],out[i]]}return out}
