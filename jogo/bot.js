// Esmerot: Passe Bot. Caça sozinho, equipa o melhor, usa poções e magias, vende o que não serve e volta a caçar se morrer
'use strict';
const BOT={n:0,xp:0,f:.8,ok:0,next:0,skip:new Map(),stuck:0,sig:'',cool:0};
const botLv=()=>Math.max(2,ST.lv*BOT.f);
function togBot(on){if(!S.bot)return loja('passe');S.botOn=on===undefined?!S.botOn:on;target=null;path=null;if(S.botOn){Object.assign(BOT,{n:0,xp:S.xp,ok:0,stuck:0,next:0,last:now()});BOT.skip.clear();log('Bot ligado! Ele caça sozinho enquanto o jogo estiver aberto na tela.','good')}else log('Bot desligado.','warn');dirty=1;drawBot();save()}
function drawBot(){const b=$('#bbot');if(!b)return;b.hidden=!playing||!S||!S.bot;if(b.hidden)return;const t=S.botOn?`Bot ligado: ${UI.nf(BOT.n)} ${BOT.n==1?'monstro':'monstros'}`:'Ligar o Bot';if(b.textContent!=t)b.textContent=t;b.classList.toggle('on',!!S.botOn)}
// equipa sem encher o chat e vende o que ficou pior. Nunca vende item épico, lendário, pergaminho ou poção
function botBag(){let ch=0;for(let k=0;k<30;k++){const b=S.bag.filter(better).sort((a,c)=>power(c)-power(a))[0];if(!b)break;const n=S.bag.length;equip(b);if(S.bag.includes(b))break;ch=1}
 if(S.bag.length>=bagCap()-4){const J=S.bag.filter(b=>ITEMS[b.i].s&&(b.r||0)<2&&!(b.u>=5)&&(!canUse(b)?ITEMS[b.i].lv<=ST.lv||!ITEMS[b.i].v||!ITEMS[b.i].v.includes(S.voc):true));if(J.length){const g=J.reduce((a,b)=>a+sellP(b),0);S.bag=S.bag.filter(b=>!J.includes(b));S.gold+=g;log(`Bot vendeu ${J.length} ${J.length>1?'itens':'item'} por ${UI.nf(g)} de ouro.`,'loot');ch=1}}
 for(const u of['hp','mp']){const k=ST.lv>=30?u+'2':u,c=price(k);if(count(k)<4&&S.gold>=c*10&&(S.bag.length<bagCap()||count(k))){S.gold-=c*10;give({i:k,q:10});ch=1}}
 if(ch){dirty=1;sendMe()}}
const botOk=m=>!m.dead&&!MON[m.k].boss&&MON[m.k].lv<=botLv()&&!((BOT.skip.get(m)||0)>now());
function botTravel(){let L=MB.filter(botOk);if(!L.length){L=MB.filter(m=>!m.dead&&!MON[m.k].boss).sort((a,b)=>MON[a.k].lv-MON[b.k].lv).slice(0,12)}const top=Math.max(...L.map(m=>MON[m.k].lv));L=L.filter(m=>MON[m.k].lv>=top*.75);
 for(let n=0;n<12&&L.length;n++){const m=L.splice(Math.random()*L.length|0,1)[0];for(let r=3;r<6;r++)for(const[a,b]of[[r,0],[-r,0],[0,r],[0,-r]]){const x=m.x+a,y=m.y+b;if(regOf(x,y)==m.reg&&!blockedT(x,y)&&!PORT[I(x,y)]&&!inTown(x,y)&&los(x,y,m.x,m.y)){tp(x,y);setTarget(m);BOT.cool=now()+6000;return true}}}return false}
function botCast(so){if(S.hp<=0)return;const t=now(),near=target&&!target.dead?dist(P,target):99;let used=0;for(const i of[5,0,1,2,3,4,8,9,10,11,12]){let s;if(i==5)s=S.skin=='dragao'&&S.rc[0]!=7?{...BREATH,id:'st',m:20+ST.lv}:S.skin=='ouro'?{...SOLPOW,id:'st',m:20+ST.lv}:soproDe()?{...soproDe(),id:'st',m:20+ST.lv}:STAFF[ST.el]?{...STAFF[ST.el],id:'st',m:25+ST.lv}:null;else s=slotHab(i);
 if(!s||(i!=5&&!knows(s))||(P.cd[s.id]||0)>t||S.mp<manaOf(s))continue;
 if(so&&['heal','bigheal','buff','bless'].includes(s.t))continue;if(s.t=='heal'||s.t=='bigheal'){if(S.hp>ST.hp*.6)continue}else if(s.t=='buff'||s.t=='bless'){if(near>8||s.b&&P.buff[s.b]>t||S.mp<ST.mp*.35)continue}
 else{if(!so&&S.mp<ST.mp*.25&&i!=5)continue;const R=s.t=='area'||s.t=='reap'?Math.max(1,(s.r||2)-1):s.t=='wave'?Math.min(4,s.r||3):['strike','drain','dash','multi'].includes(s.t)?s.r||1:6;if(near>R||!los(P.x,P.y,target.x,target.y))continue}
 cast(i);if(++used>=1)return}}
function botTick(){if(!playing||!S||!S.botOn||!S.bot){return}const t=now();
 if(S.hp<=0){if(!BOT.dead){BOT.dead=t;BOT.f=Math.max(.15,BOT.f*.8);BOT.ok=0}else if(t-BOT.dead>2500){BOT.dead=0;respawn();log('O Bot voltou e vai caçar monstros mais fracos.','good')}return}BOT.dead=0;
 if(t-(BOT.last||=t)>12000){BOT.last=t;BOT.f=Math.max(.15,BOT.f*.75);BOT.ok=0;BOT.next=0;target=null;BOT.cool=0}
 if(held.size){BOT.last=t;BOT.cool=t+1500;target=target&&!target.dead?target:null;return}
 if(P.voa)voar(false);S.auto=true;chase=true;P.solto=0;if(t>BOT.next){BOT.next=t+3000;botBag();BOT.top=MB.reduce((a,m)=>botOk(m)?Math.max(a,MON[m.k].lv):a,1)}
 if(S.hp<ST.hp*.22&&!safe(P)&&!S.bag.some(b=>ITEMS[b.i].use=='hp'&&ITEMS[b.i].lv<=ST.lv)&&S.skin!='ouro'){tp(60,62);S.hp=ST.hp;S.mp=ST.mp;BOT.f=Math.max(.15,BOT.f*.9);BOT.cool=0;return}
 if(target&&(target.dead||target.reg!=regOf(P.x,P.y)||target.isP&&!(P.pvBy&&t-P.pvBy.t<8000)))target=null;
 if(target){const g=[P.x,P.y,Math.round(target.hp)].join();if(g!=BOT.sig){BOT.sig=g;BOT.stuck=t}else if(t-BOT.stuck>3500){BOT.skip.set(target,t+30000);target=null}}
 if(!target){const c=NEAR.length||1,L=nearM().filter(m=>dist(m,P)<=11&&(botOk(m)&&MON[m.k].lv>=(BOT.top||1)*.5||dist(m,P)<=1.5&&!m.dead&&MON[m.k].lv>=ST.lv*.3)).sort((a,b)=>dist(a,P)-dist(b,P)).slice(0,6);let f=null;for(const m of L){const R=ST.rng>1?ST.rng-1:1;if(dist(P,m)<=R&&los(P.x,P.y,m.x,m.y)||bfs(P.x,P.y,m.x,m.y,12,R,(x,y)=>blockedT(x,y)||occ(x,y,m)||!!PORT[I(x,y)])){f=m;break}}
  if(f){setTarget(f);BOT.sig='';BOT.stuck=t}else if(t>BOT.cool)botTravel()}
 if(!safe(P))botCast()}
function botKill(){if(!S||!S.botOn)return;BOT.n++;if(++BOT.ok>=25){BOT.ok=0;BOT.f=Math.min(1.15,BOT.f*1.12)}BOT.last=now()}
setInterval(()=>{try{botTick()}catch(e){console.error(e)}drawBot()},250);
$('#bbot').onclick=()=>playing&&togBot();
