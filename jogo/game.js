// Esmerot: motor do jogo
'use strict';
const $=q=>document.querySelector(q),now=()=>performance.now(),clamp=(v,a,b)=>v<a?a:v>b?b:v,rnd=(a,b)=>a+Math.random()*(b-a),dist=(a,b)=>Math.max(Math.abs(a.x-b.x),Math.abs(a.y-b.y));
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const RATE=8,DIR=[[0,-1],[1,0],[0,1],[-1,0]];
const cv=$('#game'),cx=cv.getContext('2d'),lo=document.createElement('canvas'),lc=lo.getContext('2d'),li=document.createElement('canvas'),lic=li.getContext('2d');
const atlas=new Image();
// ---------- som (gerado na hora)
let AC=null,mute=false;try{mute=localStorage.getItem('esmerot.mute')=='1'}catch(e){}
function snd(f,d=.1,type='square',v=.05,to){if(!AC||mute)return;const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime;o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+d)}
// sons prontos: decodificados quando o jogo começa; os sintetizados ficam de reserva
const BUF={};let sndOn=false,vol=.7;try{const v=localStorage.getItem('esmerot.vol');if(v!=null)vol=clamp(+v,0,1)}catch(e){}
async function sndLoad(){if(sndOn||!AC||typeof SONS=='undefined')return;sndOn=true;for(const k in SONS){BUF[k]=[];for(const s of SONS[k])try{BUF[k].push(await AC.decodeAudioData(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer))}catch(e){}}}
const lastS={};
function play(k,v=1,rate=1){if(!AC||mute||!vol)return true;const l=BUF[k];if(!l||!l.length)return false;const t=AC.currentTime;if(t-(lastS[k]||-1)<.045)return true;lastS[k]=t;const s=AC.createBufferSource(),g=AC.createGain();s.buffer=l[Math.random()*l.length|0];s.playbackRate.value=rate*rnd(.94,1.06);g.gain.value=v*vol;s.connect(g).connect(AC.destination);s.start();return true}
let amb=null;function ambient(k,v){if(amb&&amb.k==k&&!mute){amb.g.gain.setTargetAtTime(v*vol,AC.currentTime,.8);return}if(amb){const a=amb;a.g.gain.setTargetAtTime(0,AC.currentTime,.5);setTimeout(()=>{try{a.s.stop()}catch(e){}},2500);amb=null}if(!k||mute||!BUF[k]||!BUF[k][0])return;const s=AC.createBufferSource(),g=AC.createGain();s.buffer=BUF[k][0];s.loop=true;g.gain.value=0;g.gain.setTargetAtTime(v*vol,AC.currentTime,1.2);s.connect(g).connect(AC.destination);s.start();amb={k,s,g}}
function ambTick(){if(!AC||!sndOn)return;if(!playing||document.hidden)return ambient(null);const r=regOf(P.x,P.y),g=G[I(P.x,P.y)];if(r==8||!r&&g==5)ambient('a_vento',.35);else if(r)ambient(r==4||r==5||r==7||r==9?'a_fogo':'a_caverna',.35);else ambient(dayA>.3?'a_noite':'a_floresta',safe(P)?.1:.22)}
const VOZ={wolf:'lobo',hhound:'lobo',hog:'porco',frog:'sapo',adder:'cobra',mocc:'cobra',naga:'cobra',worm:'cobra',ghoul:'zumbi',skel:'zumbi',vamp:'zumbi',lich:'zumbi',lichb:'zumbi',ghost:'zumbi',bat:'asa',spider:'aranha',redb:'aranha',tara:'aranha',wspi:'aranha',orbs:'aranha',scor:'aranha',escor:'aranha',roach:'aranha',bear:'rugido',pbear:'rugido',ibeast:'rugido',fgiant:'rugido',firg:'rugido',drag:'rugido',gdrag:'rugido',idrag:'rugido',sdrag:'rugido',hydra:'rugido',demon:'rugido',fiend:'rugido',sphinx:'rugido',rdev:'rugido'};
function voz(m,v){const k=VOZ[MON[m.k].sp_||m.k];if(k)play(k,v*Math.max(0,1-dist(m,P)/12),MON[m.k].boss?.7:1)}
const ELS={sol:'explosao',fogo:'fogo',gelo:'gelo',energia:'energia',terra:'terra',fisico:'espada'};
const SFX={hit:()=>play('acerto',.5)||snd(160,.08,'square',.05,70),crit:()=>play('critico',.8),swing:()=>play('espada',.45),arrow:()=>play('flecha',.5)||snd(420,.06,'triangle',.05,200),hurt:()=>play('ferido',.6)||snd(110,.12,'sawtooth',.05,55),block:()=>play('bloqueio',.45)||snd(700,.05,'square',.03),magic:()=>play('magia',.5)||snd(520,.22,'triangle',.09,180),fire:()=>play('fogo',.5)||snd(300,.28,'sawtooth',.05,50),el:e=>play(ELS[e]||'magia',.5)||snd(520,.22,'triangle',.09,180),boom:()=>play('explosao',.7),heal:()=>play('cura',.55)||snd(780,.16,'triangle',.08),drink:()=>play('pocao',.7)||snd(300,.14,'sine',.12,620),eat:()=>play('comer',.7),coin:()=>play('moeda',.45)||snd(980,.05,'square',.03),lvl:()=>play('nivel',.9)||snd(784,.2,'square',.05),rare:()=>play('raro',.8)||snd(1100,.2,'triangle',.1),legend:()=>play('lendario',.9),die:()=>play('morte',.9)||snd(220,.7,'sawtooth',.07,40),no:()=>play('erro',.4)||snd(130,.1,'square',.04),portal:()=>play('portal',.7)||snd(200,.3,'sine',.1,600),click:()=>play('clique',.4),page:()=>play('pagina',.7),forge:()=>play('forja',.8),step:()=>{const g=G[I(P.x,P.y)];play(g==5?'neve':g==1||g==2||g==3||g==4||g==10?'grama':'passo',.16)}};
// ---------- jogador
let S=null,playing=false,P={x:60,y:62,d:2,fx:60,fy:62,t0:0,dur:1,buff:{},cd:{},atk:0,flash:0,lunge:0,lx:0,ly:0},target=null,path=null,chase=true,food=0,dirty=1,hov=null;
const xpFor=l=>Math.round(50/3*(l*l*l-6*l*l+17*l-12)),lvOf=x=>{let a=1,b=MAXLV;while(a<b){const m=a+b+1>>1;xpFor(m)<=x?a=m:b=m-1}return a};
const SKN=lv=>Math.round(20*Math.pow(1.07,lv-10));
function newSave(n,voc,sex,hair,rc){const s={v:1,n,voc,sex,hair,rc:okRc(rc),xp:0,gold:60,x:60,y:62,sk:{a:[10,0],d:[10,0],m:[voc>1?5:1,0]},bag:[{i:'hp',q:8},{i:'mp',q:8},{i:'apple',q:5}],eq:{},bl:0,task:{},done:{},kills:{},vis:[0],play:0,t:Date.now()};
 VOC[voc].start.forEach(k=>s.eq[ITEMS[k].s]={i:k,r:0,u:0});S=s;const st=calc();s.hp=st.hp;s.mp=st.mp;return s}
const iv=(it,k)=>{const b=ITEMS[it.i][k]||0;return b?Math.max(b,Math.round(b*RAR[it.r||0].m*(1+(it.u||0)*.06))):0};
// vida, mana, dano, armadura e tempo do passo de cada raça
const RBON=[[1,1,1,1,1],[1,1.25,1.15,1,1],[1.1,1,1.05,1,1],[1.2,1,1.2,1,1],[1.35,1,1.15,1.2,1],[1.1,1,1.15,1,.77],[1.2,1.2,1,1,1],[1.7,1.2,1.7,1.35,1]];
let ST={};
// sereia nada: água rasa e funda viram caminho
const naAgua=o=>{const g=G[I(o.x,o.y)];return g==6||g==14},passa=(x,y)=>{if(!blockedT(x,y))return true;if(!S||!S.rc||S.rc[0]!=1||x<1||y<1||x>=W-1||y>=H-1)return false;const g=G[I(x,y)],o=O[I(x,y)];return(g==6||g==14)&&!(o&&OB[o].b)};
function calc(){const l=lvOf(S.xp),v=VOC[S.voc],s={lv:l,hp:150+v.hp*(l-1),mp:60+v.mp*(l-1),atk:0,def:0,arm:0,ml:S.sk.m[0],crit:3,spd:0,rng:1,el:'fisico'};
 for(const k in S.eq){const it=S.eq[k];if(!it)continue;for(const a of['hp','mp','atk','def','arm','ml','crit','spd'])s[a]+=iv(it,a);if(it.r>=2)s.hp+=it.r*ITEMS[it.i].lv;if(k=='arma'){s.rng=ITEMS[it.i].rng||1;s.el=ITEMS[it.i].el||'fisico'}}
 const pt=S.pt||{};s.hp+=(pt.v||0)*5;s.mp+=(pt.i||0)*10;s.arm+=Math.round((pt.d||0)*.3);s.crit=Math.round((s.crit+Math.min(25,Math.sqrt(pt.a||0)*.9))*10)/10;s.spd+=Math.min(30,Math.sqrt(pt.a||0)*1.2);s.fo=(pt.f||0)*.35;s.in=(pt.i||0)*.45+(pt.f||0)*.2;
 const K=S.skin&&SKINS[S.skin]&&SKINS[S.skin].b;s.dmg=1;if(K){s.hp=Math.round(s.hp*(1+K.hp/100));s.arm=Math.round((s.arm+5)*(1+K.arm/100));s.spd+=K.spd;s.dmg=1+K.dmg/100}
 s.step=clamp(245-l*.8-s.spd*1.5,140,245)*(P.buff.spd>now()?.68:1)*(K?SKINS[S.skin].run||1:1);s.as=K&&SKINS[S.skin].as||1;const ra=S.rc?S.rc[0]:0;const B=RBON[ra];s.hp*=B[0];s.mp=Math.round(s.mp*B[1]);s.dmg*=B[2];s.arm=Math.round(s.arm*B[3]);s.step*=B[4];if(ra==1&&naAgua(P))s.step*=.6;s.hp=Math.round(s.hp*(1+petB('hp')));s.dmg*=1+petB('dmg');s.step*=1-petB('vel');return ST=s}
const bagCap=()=>BAGS[S.bl][0],count=i=>S.bag.reduce((n,b)=>n+(b.i==i?b.q||1:0),0);
function price(k){const t=ITEMS[k];return t.p||Math.round(Math.pow(t.lv,1.75)*11+30)}
const sellP=it=>Math.max(1,Math.round(price(it.i)*(ITEMS[it.i].st?.4:.28)*RAR[it.r||0].m**2*(1+(it.u||0)*.15)));
function give(it){it={...it};if(ITEMS[it.i].st){const b=S.bag.find(b=>b.i==it.i);if(b){b.q+=it.q||1;dirty=1;return true}it.q=it.q||1}
 if(S.bag.length>=bagCap()){const g=sellP(it)*(it.q||1);S.gold+=g;log(`Mochila cheia! ${ITEMS[it.i].n} foi vendido por ${g} de ouro.`,'warn');return false}S.bag.push(it);dirty=1;return true}
function take(i,q){const b=S.bag.find(b=>b.i==i);if(!b||b.q<q)return false;b.q-=q;if(!b.q)S.bag.splice(S.bag.indexOf(b),1);dirty=1;return true}
function skill(k,n){if(k=='m'&&S.voc<2)n*=.5;const s=S.sk[k];s[1]+=n;const need=()=>k=='m'?Math.round(400*Math.pow(S.voc>1?1.1:1.6,s[0]-(S.voc>1?5:1))):SKN(s[0]);while(s[1]>=need()){s[1]-=need();s[0]++;log(`Você avançou em ${k=='m'?'Magia':k=='d'?'Defesa':VOC[S.voc].n=='Arqueiro'?'Distância':'Combate'}: ${s[0]}!`,'good');dirty=1}s[2]=need()}
const xpX=()=>S.x10?10:S.x2?2:1; // os passes de xp não multiplicam um ao outro: vale o maior
function gainXp(n){const a=lvOf(S.xp);S.xp=Math.min(xpFor(MAXLV),S.xp+n);const b=lvOf(S.xp);dirty=1;if(b>a){S.gems+=5*(b-a);calc();S.hp=ST.hp;S.mp=ST.mp;log(`Você subiu do nível ${a} para o nível ${b}!`,'good');if(a<EVONV2&&b>=EVONV2&&S.rc[0]==3)setTimeout(()=>{if(!playing)return;SFX.legend();log('Terceira forma liberada! Fale com o Mestre Aurion, na vila: você pode virar o Dragão de três cabeças. Toque em Seguir para ir até ele.','epic');big('Três cabeças liberado!','#7fd8ff')},1500);if(a<EVONV&&b>=EVONV&&!S.evoN&&!RACAS[S.rc[0]].evo)setTimeout(()=>{if(!playing)return;SFX.legend();log(`Evolução liberada! Fale com o Mestre Aurion, na vila: você pode virar ${RACAS[evoDe(S.rc[0]==2?2:0,S.voc)].n}. Toque em Seguir para ir até ele.`,'epic');big('Evolução liberada!','#7fd8ff')},2600);big(b>=MAXLV?'NÍVEL MÁXIMO!':`Nível ${b}!`,'#ffd84a');log(`Você ganhou ${3*(b-a)} pontos de status!`,'good');SFX.lvl();fx.push({t:now(),k:'ring',x:P.x,y:P.y});
  const nh=HAB[S.voc].filter(s=>s.lv>a&&s.lv<=b);for(const s of nh.slice(-4))log(`Nova habilidade: ${s.n}!`,'good');if(nh.length>4)log(`E mais ${nh.length-4} habilidades novas! Veja em Magias.`,'good');fillSlots();save(true)}}
let talk=()=>{};
// ---------- textos e efeitos
const fl=[],fx=[];let bigT=null;
const ptFree=()=>Math.max(0,3*(lvOf(S.xp)-1)-Object.values(S.pt).reduce((a,b)=>a+b,0));
const float=(x,y,t,c)=>{fl.push({x,y,t,c,s:now(),o:rnd(-6,6)});if(fl.length>60)fl.shift()};
const big=(t,c)=>{bigT={t,c,s:now()}};
const logEl=$('#log');function log(t,c='',who){const p=el('p',c);if(who)p.append(el('b','',who+': '));p.append(t);const d=new Date();p.prepend(el('time','',String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')+' '));logEl.append(p);while(logEl.childElementCount>90)logEl.firstChild.remove();logEl.scrollTop=1e6}
const dirIdx=(dx,dy)=>(Math.round(Math.atan2(dx,-dy)/(Math.PI/4))+8)%8;
function area(x,y,r){const a=[];for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if(i*i+j*j<=r*r+r*.6&&!sightT(x+i,y+j))a.push([x+i,y+j]);return a}
function wave(x,y,d,r){const a=[],[dx,dy]=DIR[d];for(let i=1;i<=r;i++){const w=i>>1;if(sightT(x+dx*i,y+dy*i))break;for(let j=-w;j<=w;j++){const u=x+dx*i+dy*j,v=y+dy*i+dx*j;if(!sightT(u,v))a.push([u,v,i])}}return a}
// tipos: 0 golpe, 1 projétil, 2 área, 3 onda, 4 cura
function sopro(o,tri){if(tri){const D=o.d!=null?DIR[o.d]:[o.flip?1:-1,0];for(const k of[-1,1])fx.push({t:now()+90,k:'sopro',x:o.x-D[1]*k*.8,y:o.y+D[0]*k*.8-.5,dx:D[0]-D[1]*k*.28,dy:D[1]+D[0]*k*.28})}const t=now(),D=o.d!=null?DIR[o.d]:[o.flip?1:-1,0];fx.push({t,k:'sopro',x:o.x,y:o.y,dx:D[0],dy:D[1]});SFX.fire();for(let i=0;i<9;i++)setTimeout(()=>puffs(o.x+D[0]*(1+i*.55),o.y+D[1]*(1+i*.55)-.3,7,['#fff2a8','#ffb020','#ff5a1a','#c01515'],1.6,1.7),i*55)}
function playFx(k,x,y,tx,ty,e,r){if(Math.abs(x-P.x)>16||Math.abs(y-P.y)>14)return;const t=now();if(!EL[e])e='fisico';
 if(k==1){const D=Math.hypot(tx-x,ty-y);fx.push({t,k:'proj',x,y,tx,ty,e,dur:60+D*45});fx.push({t:t+60+D*45,k:'hit',x:tx,y:ty,e})}
 else if(k==2){for(const[a,b]of area(tx,ty,clamp(r|0,1,5)))fx.push({t:t+Math.hypot(a-tx,b-ty)*50,k:'hit',x:a,y:b,e});(r>4&&k==2?SFX.boom():SFX.el(e))}
 else if(k==3){for(const[a,b,i]of wave(x,y,clamp(r>>4,0,3),clamp(r&15,1,6)))fx.push({t:t+i*60,k:'hit',x:a,y:b,e});(r>4&&k==2?SFX.boom():SFX.el(e))}
 else if(k==4){fx.push({t,k:'heal',x:tx,y:ty});SFX.heal()}
 else fx.push({t,k:'hit',x:tx,y:ty,e:'fisico'},{t,k:'slash',x,y,dx:tx-x,dy:ty-y})}
// ---------- criaturas
const MB=SPAWN.map(([k,x,y],id)=>({id,k,hx:x,hy:y,reg:regOf(x,y),x,y,fx:x,fy:y,t0:0,dur:1,hp:MON[k].hp,dead:0,mv:0,atk:0,ratk:0,by:{},flash:0,lunge:0,flip:0,own:0,lx:0,ly:0}));
let NEAR=[],nearT=0;
const nearM=()=>{const t=now();if(t-nearT>400||t<nearT){nearT=t;const r=regOf(P.x,P.y);NEAR=MB.filter(m=>m.reg==r&&Math.max(Math.abs(m.x-P.x),Math.abs(m.y-P.y))<48)}return NEAR};
const occ=(x,y,me)=>nearM().some(m=>m!=me&&!m.dead&&m.x==x&&m.y==y);
const free=(x,y)=>!blockedT(x,y)&&!occ(x,y);
const safe=o=>inTown(o.x,o.y);
function moveM(m,x,y){m.fx=m.x;m.fy=m.y;m.x=x;m.y=y;m.t0=now();m.dur=MON[m.k].sp*(x!=m.fx&&y!=m.fy?1.4:1);if(x!=m.fx)m.flip=x>m.fx}
function bfs(sx,sy,gx,gy,R,adj,block){ // caminho mais curto em volta
 const w=R*2+1,pr=new Int32Array(w*w).fill(-1),q=[[sx,sy]],ix=(x,y)=>(y-sy+R)*w+x-sx+R;pr[ix(sx,sy)]=-2;
 for(let n=0;n<q.length;n++){const[x,y]=q[n];if(adj?Math.max(Math.abs(x-gx),Math.abs(y-gy))<=adj&&(adj==1||los(x,y,gx,gy)):x==gx&&y==gy){const p=[];let c=ix(x,y);while(pr[c]!=-2){p.push([c%w-R+sx,(c/w|0)-R+sy]);c=pr[c]}return p.reverse()}
  for(const[a,b]of[[0,-1],[1,0],[0,1],[-1,0],[1,-1],[1,1],[-1,1],[-1,-1]]){const u=x+a,v=y+b;if(Math.abs(u-sx)>R||Math.abs(v-sy)>R)continue;const i=ix(u,v);if(pr[i]!=-1||block(u,v)||(a&&b&&blockedT(x+a,y)&&blockedT(x,y+b)))continue;pr[i]=ix(x,y);q.push([u,v])}}return null}
function los(x,y,u,v){const n=Math.max(Math.abs(u-x),Math.abs(v-y));for(let i=1;i<n;i++)if(sightT(Math.round(x+(u-x)*i/n),Math.round(y+(v-y)*i/n)))return false;return true}
const others=()=>Object.values(peers).filter(p=>p.ok&&!p.z&&p.hp>0);
function ownerOf(m){let best='me',id=myPeer||'~',ok=regOf(P.x,P.y)==m.reg&&Math.max(Math.abs(P.x-m.hx),Math.abs(P.y-m.hy))<=18&&!document.hidden;if(!ok){best=null;id='~~'}
 for(const p of others())if(p.reg==m.reg&&Math.max(Math.abs(p.x-m.hx),Math.abs(p.y-m.hy))<=18&&p.peer<id){best=p.peer;id=p.peer}return best}
const CERCO={};
function thinkMobs(){for(const k in CERCO)delete CERCO[k];const t=now(),reg=regOf(P.x,P.y),oth=others();
 for(const m of MB){if(m.reg!=reg||Math.max(Math.abs(P.x-m.hx),Math.abs(P.y-m.hy))>19)continue;const M=MON[m.k];m.own=ownerOf(m);
  if(m.dead){if(t>m.dead&&(m.own=='me'||m.own==null)){m.dead=0;m.hp=M.hp;m.x=m.fx=m.hx;m.y=m.fy=m.hy;m.by={};m.born=t;fx.push({t,k:'puff',x:m.x,y:m.y})}continue}
  if(m.own!='me'||t<m.t0+m.dur)continue;
  let tg=null,bd=99;const R=M.boss?9:7;
  if(S.hp>0&&playing&&!safe(P)){bd=dist(m,P);tg=P}
  for(const p of oth)if(p.reg==m.reg&&!safe(p)&&dist(m,p)<bd){bd=dist(m,p);tg=p}
  const hurt=m.hp<M.hp;if(bd>(hurt?11:R)||Math.max(Math.abs(m.x-m.hx),Math.abs(m.y-m.hy))>15)tg=null;
  if(tg&&!M.boss&&bd<=5){const k=tg==P?'eu':tg.peer;if((CERCO[k]=(CERCO[k]||0)+1)>4){if(bd<=2&&t>m.mv){m.mv=t+650;step(m)}continue}}
  if(tg){m.wake=1;
   if(bd<=1){if(t>m.atk){m.atk=t+1700;hitP(m,tg,Math.round(rnd(.25,1)*M.dm),'fisico')}else if(t>m.mv&&bd==0)step(m)}
   if(M.r&&bd<=M.r[2]&&t>m.ratk&&los(m.x,m.y,tg.x,tg.y)){m.ratk=t+rnd(2300,3600);hitP(m,tg,Math.round(rnd(.35,1)*M.r[1]),M.r[0])}
   if(bd>1&&t>m.mv){const p=bfs(m.x,m.y,tg.x,tg.y,11,1,(x,y)=>(blockedT(x,y)&&!M.fly)||(M.fly&&sightT(x,y))||inTown(x,y)||!!PORT[I(x,y)]||occ(x,y,m));if(p&&p.length)moveM(m,p[0][0],p[0][1]);else m.mv=t+500}}
  else{if(hurt&&t>(m.rg||0)){m.rg=t+1000;m.hp=Math.min(M.hp,m.hp+M.hp*.06);if(m.hp>=M.hp)m.by={}}
   if(t>m.mv){m.mv=t+rnd(900,3800);step(m)}}
 }}
function step(m){const far=Math.max(Math.abs(m.x-m.hx),Math.abs(m.y-m.hy))>4;const[a,b]=far?[Math.sign(m.hx-m.x),Math.sign(m.hy-m.y)]:DIR[Math.random()*4|0],x=m.x+a,y=m.y+b;if(free(x,y)&&!inTown(x,y)&&!PORT[I(x,y)])moveM(m,x,y)}
function hitP(m,tg,d,e){if(Math.random()<.3)voz(m,.5);const r=e!='fisico'||dist(m,tg)>1;m.far=r;lungeAt(m,tg);if(r)playFx(1,m.x,m.y,tg.x,tg.y,e);
 if(tg==P)setTimeout(()=>hurt(d,MON[m.k].n,e,MON[m.k].lv),r?60+dist(m,tg)*45:60);ring('a',[m.id,tg==P?myPeer:tg.peer,d,e])}
function lungeAt(o,t){o.lunge=now();o.lx=Math.sign(t.x-o.x);o.ly=Math.sign(t.y-o.y);if(o.lx)o.flip=o.lx>0}
function hurt(d,from,e,ml=1,pv=0){if(!playing||S.hp<=0||safe(P))return;if(from==MON.mundo.n)return munFere(e);if(e=='fisico'){if(Math.random()*100<12+ST.def*.55)d=Math.max(0,d-ST.def*.9);skill('d',1)}
 const K=Math.max(100,ml*1.6);d=Math.round(d*K/(K+ST.arm*1.5+S.sk.d[0]*.6));if(d<=0){fx.push({t:now(),k:'block',x:P.x,y:P.y});SFX.block();return}
 if(d>=1&&P.buff.mana>now()){const u=Math.min(S.mp,d);S.mp-=u;d-=u;if(u)float(P.x,P.y,'-'+u,'#6aa8ff')}
 if(d>0){S.hp-=d;P.flash=now();float(P.x,P.y,'-'+d,'#ff4b3e');SFX.hurt()}dirty=1;if(S.hp<=0)die(from,pv)}
function die(from,pv){if(pv&&P.pvBy)ring('u',[P.pvBy.peer]);S.hp=0;SFX.die();target=null;path=null;const l=lvOf(S.xp),loss=pv?0:Math.min(S.xp-xpFor(l),Math.round((xpFor(l+1)-xpFor(l))*.1));S.xp-=loss;log(`Você foi derrotado por ${from}. Perdeu ${loss} de experiência.`,'bad');
 $('#dead b').textContent=from;$('#dead i').textContent=loss;$('#dead').hidden=false;save(true)}
function respawn(){calc();S.hp=ST.hp;S.mp=ST.mp;tp(60,62);$('#dead').hidden=true}
function tp(x,y){nearT=0;P.x=P.fx=x;P.y=P.fy=y;P.dur=1;path=null;target=null;fx.push({t:now(),k:'puff',x,y});reveal();const r=regOf(x,y);if(!S.vis.includes(r)){S.vis.push(r);log(`Você descobriu: ${REG[r].n}! `,'good')}big(REG[r].n,'#fff');dirty=1;save()}
function dmgMob(m,d,e){if(m.dead)return;if(m.isP)return dmgPl(m,d,e);const kb=S.kills[m.k]||0;d*=1+(kb>=500?.1:kb>=100?.06:kb>=25?.03:0);d*=ST.dmg||1;if(P.buff.dmg>now())d*=1.35;let cr=Math.random()*100<ST.crit;if(cr)d*=1.8;d=Math.max(1,Math.round(d));if(m.k=='mundo')d=munDano(d);
 m.flash=now();puffs(m.x,m.y,cr?10:4,EL[e][0],cr?1.8:1);if(cr)shake=now()+110;float(m.x,m.y,d+(cr?'!':''),cr?'#ffe14a':EL[e][0]);cr?SFX.crit():SFX.hit();if(m.own=='me'||!m.own){m.by.me=1;m.hp-=d;if(m.hp<=0)killM(m)}else{m.hp=Math.max(1,m.hp-d);ring('h',[m.id,d])}}
function killM(m){const by=Object.keys(m.by);deadM(m);ring('k',[m.id,by.map(p=>p=='me'?myPeer:p)]);if(m.by.me||Object.keys(m.by).some(k=>inPt(peers[k]))&&dist(m,P)<16)reward(m)}
function deadM(m){if(m.dead)return;m.hp=0;m.dead=now()+(MON[m.k].boss?240000:rnd(22000,38000));voz(m,.7);fx.push({t:now(),k:'corpse',x:m.x,y:m.y,s:m.k,f:m.flip,b:MON[m.k].boss});puffs(m.x,m.y,MON[m.k].boss?50:16,['#fff','#c9c2b2','#8b8577'],1.6);if(MON[m.k].boss)shake=now()+700;if(target==m)target=null}
// loot: quanto mais tempo sem equipamento, maior a chance; na 9ª criatura vem com certeza
function roll(M){const bag=[],r=Math.random,big_=M.lv>=30;
 if(r()<.3)bag.push({i:big_&&r()<.6?'hp2':'hp',q:1+(r()*3|0)});if(r()<.3)bag.push({i:big_&&r()<.6?'mp2':'mp',q:1+(r()*3|0)});if(M.food&&r()<.6)bag.push({i:M.food,q:1});if(M.boss||r()<.06)bag.push({i:'gem',q:M.boss?6:1});if(r()<(M.boss?1:.006))bag.push({i:'xpot',q:1});if(r()<.015)bag.push({i:'scroll',q:1});
 S.dry=(S.dry||0)+1;const ok=M.boss||S.dry>=9||r()<.3;if(!ok)return bag;S.dry=0;
 for(let n=M.boss?4:1;n--;){const all=Object.keys(ITEMS).filter(k=>ITEMS[k].s&&ITEMS[k].lv<=M.lv+5&&ITEMS[k].lv>=M.lv*.45-4),me=all.filter(k=>!ITEMS[k].v||ITEMS[k].v.includes(S.voc)),l=me.length&&r()<.85?me:all;if(l.length){const q=r()*(M.boss?.25:1);bag.push({i:l[r()*l.length|0],r:q<.025?3:q<.12?2:q<.42?1:0,u:0})}}return bag}
function reward(m){if(m.k=='mundo'){petMata(m);return munPremio()}histKill(m.k);petMata(m);botKill();const M=MON[m.k],gp=mates().filter(p=>p.reg==m.reg&&dist(p,m)<20).length,mult=(P.buff.xp>now()?1.5:1)*xpX()*(1+gp*.15)*(1+petB('xp'))*(S.rc&&S.rc[0]==0?1.1:1),x=Math.round(M.xp*RATE*mult);float(m.x,m.y-.5,'+'+x+' xp','#fff');S.kills[m.k]=(S.kills[m.k]||0)+1;const gm=M.boss?40+Math.min(M.lv,260):Math.random()<.12?1+Math.floor(Math.sqrt(M.lv)/2):0;if(gm){S.gems+=gm;log(`Você achou ${gm} ${gm>1?'gemas':'gema'}!`,'epic');fx.push({t:now()+220,k:'item',i:'i_gema',c:'#ff5ad0',x:m.x,y:m.y,dx:.3,dy:.2})}const kb=S.kills[m.k];if(kb==25||kb==100||kb==500)log(`Bestiário: ${kb}x ${M.n}! Dano extra contra essa criatura.`,'good');
 const g=Math.round(M.g*rnd(.5,1.5)*2*(1+petB('ouro')));S.gold+=g;const L=roll(M);if(M.boss&&SECR[m.k]&&!L.some(i=>i.i[0]=='p')){S.pg=(S.pg||0)+1;if(S.pg>=4||Math.random()<.35){S.pg=0;L.unshift({i:'perg_'+m.k,q:1});big('Pergaminho secreto!','#ff5ad0')}}const names=[g+' de ouro'];fx.push({t:now()+120,k:'item',i:'i_gold',x:m.x,y:m.y,dx:rnd(-.5,.5),dy:rnd(-.2,.5)});for(const it of L){fx.push({t:now()+180,k:'item',i:ITEMS[it.i].ic||'i_'+ITEMS[it.i].i,c:it.r?RAR[it.r].c:'',x:m.x,y:m.y,dx:rnd(-.9,.9),dy:rnd(-.3,.8)});give(it);const R=RAR[it.r||0];names.push((it.q>1?it.q+'x ':'')+ITEMS[it.i].n+(it.r?` (${R.n})`:''));if(it.r>=1){fx.push({t:now(),k:'beam',x:m.x,y:m.y,c:R.c});if(it.r>=3)SFX.legend();if(it.r>=2){big(`${ITEMS[it.i].n} ${R.n}!`,R.c);SFX.rare()}}}
 log(`Loot de ${M.n}: ${names.join(', ')}`,L.some(i=>i.r>=2)?'epic':L.some(i=>i.r)?'rare':'loot');SFX.coin();
 const Q=S.st;Q.kills=(Q.kills||0)+1;if(M.boss)Q.boss=(Q.boss||0)+1;Q.ouro=(Q.ouro||0)+g;for(const it of L){if(it.r>=1)Q.raro=(Q.raro||0)+1;if(it.r>=3)Q.lend=(Q.lend||0)+1}
 for(const id in S.task){const T_=MISSI[id];if(!T_||T_.k!=m.k||S.task[id]>=T_.q)continue;if(++S.task[id]>=T_.q){log(`Missão completa: ${M.n} ${ROMA[T_.r]}! Fale com a Capitã Bruna.`,'good');big('Missão completa!','#7de03a')}}
 gainXp(x);dirty=1}
// ---------- ataque e magias
const manual=()=>held.size>0;
function wdmg(){const l=ST.lv,sk=S.voc>1?ST.ml*1.6+8:S.sk.a[0];return(ST.atk*.85+sk*ST.atk*.032+l*.5+ST.fo)*rnd(.45,1)}
const sdmg=k=>(ST.lv*1+(S.voc>1?ST.ml*2.2:S.sk.a[0]*1)+ST.atk*.9+ST.in)*k*rnd(.8,1.15);
function autoAtk(){if(!target||S.hp<=0)return;const m=target;if(m.dead||m.reg!=regOf(P.x,P.y)||dist(P,m)>14){target=null;dirty=1;return}
 const t=now();if(t<P.atk||safe(P))return;const D=dist(P,m);if(D>ST.rng||(D>1&&!los(P.x,P.y,m.x,m.y)))return;P.atk=t+1000/(ST.as||1);const d=wdmg(),r=ST.rng>1;P.far=r;lungeAt(P,m);face(m);if(S.voc>1)P.castT=t-60;
 if(r){playFx(1,P.x,P.y,m.x,m.y,ST.el);ring('e',[1,P.x,P.y,m.x,m.y,ST.el,0]);(S.voc>1?SFX.el(ST.el):SFX.arrow());setTimeout(()=>dmgMob(m,d,ST.el),60+D*45)}else{ring('e',[0,P.x,P.y,m.x,m.y,'fisico',0]);SFX.swing();setTimeout(()=>{playFx(0,P.x,P.y,m.x,m.y,'fisico');dmgMob(m,d,'fisico')},130)}
 if(S.voc>1)skill('m',4);else skill('a',1)}
function face(m){const dx=m.x-P.x,dy=m.y-P.y;P.d=Math.abs(dx)>Math.abs(dy)?(dx>0?1:3):(dy>0?2:0)}
const say=t=>{float(P.x,P.y-.4,t,'#ffd84a')};
const glow=(o,e)=>{o.castT=now();const c=EL[e]?EL[e][0]:'#ffd84a';fx.push({t:now(),k:'rune',x:o.x,y:o.y,c});puffs(o.x,o.y,8,c,.8,1.5)};
const power=it=>{const t=ITEMS[it.i];return iv(it,'atk')*3+iv(it,'arm')*3+iv(it,'def')*1.5+iv(it,'ml')*8+iv(it,'hp')*.25+iv(it,'mp')*.12+iv(it,'crit')*4+iv(it,'spd')*.7+(it.r>=2?it.r*t.lv*.25:0)};
const canUse=it=>{const t=ITEMS[it.i];return t.s&&t.lv<=ST.lv&&(!t.v||t.v.includes(S.voc))};
const better=it=>canUse(it)&&(!S.eq[ITEMS[it.i].s]||power(it)>power(S.eq[ITEMS[it.i].s])+.5);
function equipBest(){let n=0;for(let k=0;k<30;k++){const b=S.bag.filter(better).sort((a,c)=>power(c)-power(a))[0];if(!b)break;equip(b);n++}log(n?`${n} ${n>1?'itens melhores equipados':'item melhor equipado'}!`:'Você já está com os melhores itens.','good')}
function autoPot(){if(!S.auto||S.hp<=0||(P.cd.pot||0)>now())return;const has=u=>S.bag.some(b=>ITEMS[b.i].use==u&&ITEMS[b.i].lv<=ST.lv);if(S.hp<ST.hp*.45&&has('hp'))quick('hp');else if(S.mp<ST.mp*.2&&has('mp'))quick('mp')}
function quick(u){const b=S.bag.filter(b=>ITEMS[b.i].use==u&&ITEMS[b.i].lv<=ST.lv).sort((a,b)=>ITEMS[b.i].pow-ITEMS[a.i].pow)[0];if(!b){SFX.no();return log(u=='hp'?'Sem poções de vida!':'Sem poções de mana!','warn')}use(b)}
function use(b){const t=ITEMS[b.i],n=now();if(t.lv>ST.lv)return log(`Precisa ser nível ${t.lv}.`,'warn');if(t.use=='hp'||t.use=='mp'){if((P.cd.pot||0)>n)return;P.cd.pot=n+1000;const mx=t.use=='hp'?ST.hp:ST.mp,v=Math.round(Math.max(t.pow,mx*(t.lv>1?.22:.07))*rnd(.85,1.15));if(t.use=='hp')S.hp=Math.min(ST.hp,S.hp+v);else S.mp=Math.min(ST.mp,S.mp+v);float(P.x,P.y,'+'+v,t.use=='hp'?'#6dff7a':'#6aa8ff');SFX.drink()}
 else if(t.use=='food'){if(food>n+240000)return log('Você está cheio.','warn');food=Math.max(food,n)+t.pow*1000;log(`Você comeu ${t.n}. Regeneração aumentada.`);SFX.eat()}
 else if(t.use=='xp'){P.buff.xp=Math.max(P.buff.xp||0,n)+t.pow*1000;log('+50% de experiência por 10 minutos!','good');SFX.lvl()}
 else if(t.use=='learn'){if(!learn(t.sec))return}
 else if(t.use=='town'){SFX.page();tp(60,62)}take(b.i,1)}
function equip(b){const t=ITEMS[b.i];if(t.lv>ST.lv)return log(`${t.n} precisa de nível ${t.lv}.`,'warn');if(t.v&&!t.v.includes(S.voc))return log(`${t.n} não serve para ${VOC[S.voc].n}.`,'warn');const o=S.eq[t.s];S.bag.splice(S.bag.indexOf(b),1);S.eq[t.s]=b;if(o)S.bag.push(o);calc();S.hp=Math.min(S.hp,ST.hp);S.mp=Math.min(S.mp,ST.mp);snd(260,.06,'square',.04,400);dirty=1;sendMe();save()}
function unequip(s){if(S.bag.length>=bagCap())return log('Mochila cheia.','warn');S.bag.push(S.eq[s]);delete S.eq[s];calc();S.hp=Math.min(S.hp,ST.hp);S.mp=Math.min(S.mp,ST.mp);dirty=1;sendMe()}
function nearest(r){let b=null,d=r+1;for(const m of MB)if(!m.dead&&m.reg==regOf(P.x,P.y)&&dist(m,P)<d&&los(P.x,P.y,m.x,m.y)){d=dist(m,P);b=m}return b}
function setTarget(m){target=m;P.solto=0;path=null;dirty=1}
function nextTarget(){const l=MB.filter(m=>!m.dead&&m.reg==regOf(P.x,P.y)&&dist(m,P)<=8).sort((a,b)=>dist(a,P)-dist(b,P)||a.id-b.id);if(!l.length)return;setTarget(l[(l.indexOf(target)+1)%l.length])}
// ---------- andar
const held=new Set();
function walk(){const t=now();if(S.hp<=0||t<P.t0+P.dur||t<(P.lock||0))return;let d=null;
 if(held.size){path=null;let a=0,b=0;for(const h of held){a+=DIR[h][0];b+=DIR[h][1]}d=[Math.sign(a),Math.sign(b)]}
 else if(path&&path.length){const n=path[0];path.shift();d=[n[0]-P.x,n[1]-P.y]}
 else if(target&&chase&&!target.dead&&!P.solto){const D=dist(P,target),R=ST.rng>1?ST.rng-1:1;if(D>R||(D>1&&!los(P.x,P.y,target.x,target.y))){const p=bfs(P.x,P.y,target.x,target.y,12,R,(x,y)=>P.voa?!ceu(x,y):!passa(x,y)||!!PORT[I(x,y)]);if(p&&p.length)d=[p[0][0]-P.x,p[0][1]-P.y]}}
 if(!d||(!d[0]&&!d[1]))return;const ok=(a,b)=>P.voa?ceu(P.x+a,P.y+b):passa(P.x+a,P.y+b);let[a,b]=d;if(Math.abs(a)>1||Math.abs(b)>1){path=null;return}if(!ok(a,b)){if(a&&b&&ok(a,0))b=0;else if(a&&b&&ok(0,b))a=0;else{P.d=a?(a>0?1:3):(b>0?2:0);if(held.size&&!P.voa){const m=MB.find(m=>!m.dead&&m.x==P.x+a&&m.y==P.y+b);if(m&&!target)setTarget(m)}return}}
 P.d=a?(a>0?1:3):(b>0?2:0);if(a)P.flip=a>0;if(S.skin=='ouro')puffs(P.x,P.y,3,['#fff2a8','#ffc21e'],.5,.8);P.fx=P.x;P.fy=P.y;P.x+=a;P.y+=b;if(S.rc[0]==1&&naAgua(P)!=naAgua({x:P.fx,y:P.fy})){calc();puffs(P.x,P.y+.3,14,['#9fe0ff','#fff','#58b8ff'],1.4,1.3)}P.t0=t-Math.min(45,t-(P.t0+P.dur));P.dur=ST.step*(a&&b?1.35:1)*(P.voa?VOO:1);if(P.voa)puffs(P.fx,P.fy-.2,2,S.skin=='dragao'?['#ff8a2b','#ffd84a']:['#fff2a8','#ffc21e'],.5,.9);else SFX.step();reveal();
 const po=!P.voa&&PORT[I(P.x,P.y)];if(po){P.lock=t+P.dur+60;setTimeout(()=>{SFX.portal();tp(po.x,po.y)},P.dur)}}
function goTo(x,y){if(regOf(x,y)!=regOf(P.x,P.y))return;const n=NPC.find(n=>n.x==x&&n.y==y);if(n){if(dist(n,P)<=3)return talk(n);path=bfs(P.x,P.y,x,y,22,2,(a,b)=>!passa(a,b));P.talk=n;return}P.talk=null;if(P.voa){path=ceu(x,y)?bfs(P.x,P.y,x,y,26,0,(a,b)=>!ceu(a,b)):null;if(path)fx.push({t:now(),k:'mark',x,y});return}path=bfs(P.x,P.y,x,y,22,0,(a,b)=>!passa(a,b)||(!!PORT[I(a,b)]&&!(a==x&&b==y)));if(!path)path=bfs(P.x,P.y,x,y,22,2,(a,b)=>!passa(a,b)||!!PORT[I(a,b)]);if(path){fx.push({t:now(),k:'mark',x,y})}}
// ---------- multijogador
let room=null,myPeer='',peers={},seq=Date.now()%1e6|0,rings={a:[],h:[],k:[],e:[],c:[],b:[],t:[],q:[],u:[],w:[]},online=false;
function ring(k,v){if(!room)return;const t=now();rings[k].push([++seq,...v]);rings[k].t=t;const cap=k=='c'?4:k=='e'?6:14;while(rings[k].length>cap)rings[k].shift()}
const okSkin=k=>typeof k=='string'&&Object.hasOwn(SKINS,k)?k:'';
const outfit=()=>['cabeça','corpo','escudo','arma','pernas','pés'].map(s=>S.eq[s]?S.eq[s].i:'');
function sendMe(){if(!room||!S||!playing)return;const ms=[];for(const m of MB)if(m.own=='me'&&Math.max(Math.abs(P.x-m.hx),Math.abs(P.y-m.hy))<=19&&(m.wake||m.dead)&&ms.length<44)ms.push([m.id,m.x,m.y,m.dead?0:Math.max(1,Math.round(m.hp))]);
 const o={v:1,n:S.n,vo:S.voc,sx:S.sex,hr:S.hair,l:ST.lv,x:P.x,y:P.y,d:P.d,hp:S.hp<=0?0:Math.max(1,Math.round(S.hp/ST.hp*100)),o:outfit(),ro:okSkin(S.skin),au:S.aura|0,ti:S.hist&&S.hist.fim?1:0,pe:S.pet||'',pl:S.pet?nvPet(S.pet):0,rc:S.rc,fy:P.voa?1:0,pt:PT.id,pv:S.pvp?1:0,sl:(S.sell||[]).slice(0,20).map(l=>[l.id,l.it.i,l.it.q||1,l.it.r||0,l.it.u||0,l.p]),z:document.hidden?1:0,m:ms,s:Math.round(P.dur)};for(const k in rings)o[k]=rings[k].slice();
 room.presence(o).catch(()=>{if(ms.length){o.m=ms.slice(0,20);o.a=o.a.slice(-6);room.presence(o).catch(()=>{})}})}
const num=(v,a,b,d=0)=>Number.isFinite(v)?clamp(v,a,b):d;
function onPeers(ch){const seen=new Set();for(const q of ch.peers){if(q.sameTab){myPeer=q.peer;continue}if(q.kind!='viewer')continue;const d=q.presence;if(!d||d.v!==1)continue;seen.add(q.peer);let p=peers[q.peer];const x=num(d.x,0,W-1)|0,y=num(d.y,0,H-1)|0;
  if(!p){p=peers[q.peer]={peer:q.peer,ok:1,x,y,fx:x,fy:y,t0:0,dur:1,sq:0,raw:null};for(const k in rings)for(const r of Array.isArray(d[k])?d[k]:[])if(Array.isArray(r))p.sq=Math.max(p.sq,num(r[0],0,1e9));log(`${String(d.n||'Alguém').slice(0,16)} entrou no jogo.`,'net')}
  if(p.raw===d)continue;p.raw=d;p.n=String(d.n||'Alguém').slice(0,16);p.vo=num(d.vo,0,3)|0;p.l=num(d.l,1,MAXLV,1)|0;p.hp=num(d.hp,0,100);p.z=!!d.z;p.sex=d.sx?1:0;p.hair=num(d.hr,0,4)|0;p.o=(Array.isArray(d.o)?d.o:[]).slice(0,6).map(k=>typeof k=='string'&&Object.hasOwn(ITEMS,k)?k:'');p.d=num(d.d,0,3)|0;p.ro=okSkin(d.ro);p.isP=1;p.au=AURAS[d.au]?d.au:0;p.ti=!!d.ti;p.pe=okPet(d.pe);p.rc=okRc(d.rc);p.pl=num(d.pl,1,100,1)|0;if(!!d.fy!=!!p.voa){p.voa=d.fy?1:0;p.vt=now()}p.pt=typeof d.pt=='string'?d.pt.slice(0,12):'';p.pv=!!d.pv;p.dead=!(p.hp>0);p.sl=(Array.isArray(d.sl)?d.sl:[]).slice(0,20).filter(r=>Array.isArray(r)&&typeof r[1]=='string'&&(Object.hasOwn(ITEMS,r[1])||bem(r[1]))).map(r=>r[1][0]=='$'?{id:num(r[0],0,1e9)|0,it:{i:r[1],q:r[1]=='$ouro'?Math.floor(num(r[2],1,1e15,1)):1,u:num(r[4],0,100)|0},p:Math.floor(num(r[5],1,1e12,1))}:({id:num(r[0],0,1e9)|0,it:{i:r[1],q:ITEMS[r[1]].st?num(r[2],1,9999,1)|0:1,r:ITEMS[r[1]].s?num(r[3],0,3)|0:0,u:ITEMS[r[1]].s?num(r[4],0,10)|0:0},p:Math.floor(num(r[5],1,1e12,1))}));
  if(x!=p.x||y!=p.y){const far=Math.max(Math.abs(x-p.x),Math.abs(y-p.y))>(d.fy?18:8),dq=Math.max(Math.abs(x-p.x),Math.abs(y-p.y));p.fx=far?x:p.x;p.fy=far?y:p.y;if(x!=p.x)p.flip=x>p.x;p.x=x;p.y=y;p.t0=now();p.dur=far?1:clamp(num(d.s,50,500,260)*dq,120,480)}p.reg=regOf(x,y);
  if(Array.isArray(d.m))for(const r of d.m.slice(0,60)){if(!Array.isArray(r))continue;const m=MB[r[0]];if(!m||m.own=='me'||ownerOf(m)!=p.peer)continue;const X=num(r[1],0,W-1)|0,Y=num(r[2],0,H-1)|0,h=num(r[3],0,MON[m.k].hp);if(!h){deadM(m);continue}if(m.dead){m.dead=0;m.x=m.fx=X;m.y=m.fy=Y}m.hp=h;if(X!=m.x||Y!=m.y){if(Math.max(Math.abs(X-m.x),Math.abs(Y-m.y))>3){m.x=m.fx=X;m.y=m.fy=Y}else moveM(m,X,Y)}}
  let mx=p.sq;const ev=k=>(Array.isArray(d[k])?d[k]:[]).filter(r=>{if(!Array.isArray(r)||!(r[0]>p.sq))return false;mx=Math.max(mx,num(r[0],0,1e9));return true});
  for(const r of ev('h')){const m=MB[r[1]],v=num(r[2],1,m&&m.k=='mundo'?80:5e6);if(m&&!m.dead&&ownerOf(m)=='me'){m.by[p.peer]=1;m.hp-=v;m.flash=now();m.wake=1;float(m.x,m.y,Math.round(v),'#c9c2b2');if(m.hp<=0)killM(m)}}
  for(const r of ev('k')){const m=MB[r[1]];if(m){const w=!m.dead||m.own!='me';deadM(m);if(w&&Array.isArray(r[2])&&(r[2].includes(myPeer)||r[2].some(x=>typeof x=='string'&&Object.hasOwn(peers,x)&&inPt(peers[x])))&&playing&&dist(m,P)<16)reward(m)}}
  for(const r of ev('a')){const m=MB[r[1]];if(!m)continue;const e=EL[r[4]]?r[4]:'fisico',tg=r[2]==myPeer?P:peers[r[2]];if(!tg)continue;lungeAt(m,tg);if(e!='fisico')playFx(1,m.x,m.y,tg.x,tg.y,e);if(tg==P&&dist(m,P)<12)hurt(num(r[3],0,MON[m.k].r?Math.max(MON[m.k].dm,MON[m.k].r[1]):MON[m.k].dm),MON[m.k].n,e,MON[m.k].lv)}
  for(const r of ev('e')){const a=r.slice(2,6).map(v=>num(v,0,W)|0);if(r[1]==5){if(playing&&S.hp>0&&dist(p,P)<=3&&S.hp<ST.hp){const h=num(r[7],0,30000)|0;S.hp=Math.min(ST.hp,S.hp+h);float(P.x,P.y,'+'+h,'#6dff7a');dirty=1}continue}playFx(num(r[1],0,4)|0,...a,r[6],num(r[7],0,80)|0);p.far=ITEMS[p.o[3]]&&ITEMS[p.o[3]].rng>1;if(r[1]==3&&r[6]=='fogo'&&(p.ro=='dragao'||p.rc&&(p.rc[0]==3||p.rc[0]==7)))sopro(p,p.rc&&p.rc[0]==7);if(r[1]<2)lungeAt(p,{x:a[2],y:a[3]});else glow(p,r[6])}
  for(const r of ev('q'))if(r[1]==myPeer)hitByPl(p,num(r[2],0,5e6),EL[r[3]]?r[3]:'fisico');
  for(const r of ev('u'))if(r[1]==myPeer&&playing){S.st.pvp=(S.st.pvp||0)+1;log(`Você derrotou ${p.n} no PvP!`,'epic');big('Vitória!','#ff5a4a');SFX.legend();if(target==p)target=null}
  for(const r of ev('w'))if(r[1]==myPeer&&playing)invited(p,String(r[2]));
  for(const r of ev('b'))if(r[1]==myPeer&&playing)sold(p,num(r[2],0,1e9)|0,Math.floor(num(r[3],0,1e12)));
  for(const r of ev('t'))if(r[1]==myPeer&&playing)bought(p,num(r[2],0,1e9)|0,r[3]===1);
  for(const r of ev('c')){const t=String(r[1]||'').slice(0,120);if(muted(p)||CHNO.test(t))continue;log(t,'say',`${p.n} [${p.l}]`);p.say={t:t.slice(0,60),s:now()}}
  p.sq=mx}
 for(const k in peers)if(!seen.has(k)){log(`${peers[k].n} saiu do jogo.`,'net');peers[k].dead=1;if(target==peers[k])target=null;delete peers[k]}dirty=1}
async function net(){if(SV.on())return;try{const c=window.claude;room=c&&c.use?await c.use('room'):null}catch(e){room=null}if(!room){online=false;dirty=1;return}
 const off=()=>{online=false;peers={};room=null;dirty=1};room.onPeers(onPeers,off);room.onConnection(v=>{online=v;dirty=1},()=>{})}
// chat aberto: nada de telefone nem link, e dá para silenciar qualquer jogador
const CHNO=/https?:|www\.|\.(com|net|br|gg|io|me)\b|(\d[\s.()+-]*){8,}/i,muted=p=>(S?.mut||[]).includes(p.n.toLowerCase());
function chat(t){t=t.trim().slice(0,120);if(!t)return;if(CHNO.test(t))return log('Por segurança, não dá para mandar telefone nem link no chat.','warn');log(t,'say',`${S.n} [${ST.lv}]`);P.say={t:t.slice(0,60),s:now()};ring('c',[t]);sendMe()}
// ---------- mapa
const seen=new Uint8Array(W*H),mm=document.createElement('canvas');mm.width=W;mm.height=H;const mc=mm.getContext('2d');
const mcol=(x,y)=>{const p=I(x,y),o=O[p]&&OB[O[p]];return o&&o.c?o.c:MMC[G[p]]};
function reveal(){let c=0;const r=regOf(P.x,P.y);for(let j=-8;j<=8;j++)for(let i=-10;i<=10;i++){const x=P.x+i,y=P.y+j;if(x<0||y<0||x>=W||y>=H||regOf(x,y)!=r)continue;const p=I(x,y);if(!seen[p]){seen[p]=1;mc.fillStyle=mcol(x,y);mc.fillRect(x,y,1,1);c=1}}return c}
function seenStr(){let s='';for(let i=0;i<seen.length;i+=8){let b=0;for(let j=0;j<8;j++)b|=(seen[i+j]||0)<<j;s+=String.fromCharCode(b)}return btoa(s)}
function seenLoad(){try{const s=atob(localStorage.getItem('esmerot.map')||'');for(let i=0;i<s.length;i++)for(let j=0;j<8;j++)if(s.charCodeAt(i)>>j&1){const p=i*8+j;if(p<seen.length){seen[p]=1;mc.fillStyle=mcol(p%W,p/W|0);mc.fillRect(p%W,p/W|0,1,1)}}}catch(e){}}
let mz=3;
function drawMini(c,z){const g=c.getContext('2d'),w=c.width,h=c.height;g.imageSmoothingEnabled=false;g.fillStyle='#000';g.fillRect(0,0,w,h);const r=REG[Math.max(0,regOf(P.x,P.y))],vw=w/z,vh=h/z,ox=Math.round(P.x-vw/2),oy=Math.round(P.y-vh/2);g.save();g.beginPath();g.rect((r.x-ox)*z,(r.y-oy)*z,r.w*z,r.h*z);g.clip();g.drawImage(mm,-ox*z,-oy*z,W*z,H*z);
 const dot=(x,y,c,s=z+1)=>{g.fillStyle='#000';g.fillRect((x-ox)*z-1,(y-oy)*z-1,s+2,s+2);g.fillStyle=c;g.fillRect((x-ox)*z,(y-oy)*z,s,s)};for(const n of NPC)dot(n.x,n.y,'#ffe14a',z);for(const k in peers)dot(peers[k].x,peers[k].y,inPt(peers[k])?'#7de03a':'#5fe0ff');dot(P.x,P.y,'#fff');g.restore()}
// ---------- desenho
const spr=(k)=>{const i=ATLAS[k];return[i%24*32,(i/24|0)*32]};
// ---------- poses: cada quadro é montado a partir do sprite e guardado
const PW=52,PH=46,FX=26,FY=42;let cache=new Map();
const mk=(w=32,h=32)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const memo=(k,f)=>{let v=cache.get(k);if(!v){if(cache.size>2600)cache=new Map();cache.set(k,v=f())}return v};
// camadas em alta: junta em 32x32, suaviza em 4x (Scale2x duas vezes), ilumina e guarda em 2x com 4 linhas de folga em cima
const DX=2,TOPO=4,CAB=1,ROSTO=1;
function dobra(d,w,h){const o=new Uint32Array(w*h*4),W2=w*2;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const p=y*w+x,E=d[p],B=y?d[p-w]:E,H_=y<h-1?d[p+w]:E,D=x?d[p-1]:E,F=x<w-1?d[p+1]:E,q=y*2*W2+x*2;let a=E,b=E,c=E,e=E;if(B!=H_&&D!=F){if(D==B)a=D;if(B==F)b=F;if(D==H_)c=D;if(H_==F)e=F}o[q]=a;o[q+1]=b;o[q+W2]=c;o[q+W2+1]=e}return o}
// luz vem de cima à esquerda; o contorno preto vira um tom escuro da cor vizinha
function ilumina(d,w,h){const n=new Uint8ClampedArray(d);const L=(x,y)=>x<0||y<0||x>=w||y>=h?-1:(d[(y*w+x)*4+3]<128?-1:d[(y*w+x)*4]*.3+d[(y*w+x)*4+1]*.59+d[(y*w+x)*4+2]*.11);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;if(d[i+3]<128)continue;const l=L(x,y);if(l<14){let r=0,g=0,b=0,c=0,fora=0;for(let v=-3;v<=3;v++)for(let u=-3;u<=3;u++){const k=L(x+u,y+v);if(k<0)fora=1;else if(k>=30){const q=((y+v)*w+x+u)*4;r+=d[q];g+=d[q+1];b+=d[q+2];c++}}if(c){const f=fora?.2:.34;n[i]=r/c*f+6;n[i+1]=g/c*f+3;n[i+2]=b/c*f+8}continue}
  let m=1.05;const q=(u,v)=>{const k=L(x+u,y+v);return k<14};if(q(-2,-2)||q(0,-3))m+=.17;if(q(3,3)||q(4,1))m-=.15;m+=.07-.17*(y/h);const g_=l;for(let c=0;c<3;c++){const z=d[i+c];n[i+c]=(g_+(z-g_)*1.12)*m+(m>1.12?8:0)}}return n}
// armadura no dragão: o peito é recortado na forma do corpo dele, o elmo vai na cabeça e as botas nas patas de trás
const PEITO=[[14,19],[12,20],[12,21],[12,21],[13,21],[13,21],[13,21],[13,21],[13,21],[12,22],[11,22],[11,22],[11,22]];
function vesteDrg(g,k,onde){const tint=k.split('>')[1];k=k.split('>')[0];if(!(k in ATLAS))return;const p=spr(k),t=mk(),u=t.getContext('2d',{willReadFrequently:true});u.imageSmoothingEnabled=false;
 if(onde=='c'){u.drawImage(atlas,p[0]+10,p[1]+9,12,13,11,10,12,13);const q=mk(),z=q.getContext('2d');PEITO.forEach(([a,b],i)=>z.fillRect(a,10+i,b-a+1,1));u.globalCompositeOperation='destination-in';u.drawImage(q,0,0);u.globalCompositeOperation='destination-over';u.fillStyle='#000';PEITO.forEach(([a,b],i)=>{if(i>9)return;u.fillRect(a-1,10+i,1,1);u.fillRect(b+1,10+i,1,1)});g.drawImage(t,0,0)}
 else if(onde=='h'){u.translate(22.6,8.2);u.rotate(.3);u.drawImage(atlas,p[0]+9,p[1],14,9,-6.2,-7.2,12.5,8);g.drawImage(t,0,0)}
 else{const d=(u.drawImage(atlas,p[0],p[1],32,32,0,0,32,32),u.getImageData(0,20,32,12).data);let R=0,G_=0,B=0,n=0;for(let i=0;i<d.length;i+=4)if(d[i+3]>200&&d[i]+d[i+1]+d[i+2]>90){R+=d[i];G_+=d[i+1];B+=d[i+2];n++}if(!n)return;g.save();g.globalCompositeOperation='source-atop';for(const[x,y,w]of[[7,26,7],[23,26,6]]){g.fillStyle=`rgb(${R/n|0},${G_/n|0},${B/n|0})`;g.globalAlpha=.92;g.fillRect(x,y,w,3);g.fillStyle='#fff';g.globalAlpha=.3;g.fillRect(x,y,w,1);g.fillStyle='#000';g.globalAlpha=.55;g.fillRect(x,y+3,w,1)}g.restore()}}
const lay=L=>memo('L'+L.join(),()=>{const c=mk(),g=c.getContext('2d',{willReadFrequently:true});for(const l of L)if(l in ATLAS)g.drawImage(atlas,...spr(l),32,32,0,0,32,32);else if(l&&l.includes('@'))vesteDrg(g,...l.split('@'));else if(l&&l.endsWith('^')&&l.slice(0,-1)in ATLAS){const p=spr(l.slice(0,-1));g.drawImage(atlas,p[0],p[1],32,18,0,0,32,18)}else if(l&&l.includes('>')){const[k,cor]=l.split('>'),t=mk(),u=t.getContext('2d');u.drawImage(atlas,...spr(k),32,32,0,0,32,32);u.globalCompositeOperation='color';u.fillStyle=cor;u.fillRect(0,0,32,32);u.globalCompositeOperation='destination-in';u.drawImage(atlas,...spr(k),32,32,0,0,32,32);g.drawImage(t,0,0)}else if(l&&l[0]=='#'){g.globalCompositeOperation='source-atop';g.globalAlpha=.34;g.fillStyle=l;g.fillRect(0,0,32,32);g.globalAlpha=1;g.globalCompositeOperation='source-over'}
 // o desenho do dragão olha para a direita; aqui ele vira para o lado dos outros
 if((L[0]||'').startsWith('d_drg')){const t=mk(),u=t.getContext('2d');u.translate(32,0);u.scale(-1,1);u.drawImage(c,0,0);g.clearRect(0,0,32,32);g.drawImage(t,0,0)}
 let im;try{im=g.getImageData(0,0,32,32)}catch(e){const o=mk(32*DX,(32+TOPO)*DX),h=o.getContext('2d');h.imageSmoothingEnabled=false;h.drawImage(c,0,TOPO*DX,32*DX,32*DX);return o}
 const px=new Uint32Array(im.data.buffer);for(let i=0;i<px.length;i++)if((px[i]>>>24)<110)px[i]=0;else px[i]|=0xff000000;const G4=dobra(dobra(px,32,32),64,64),b=mk(128,128),bg=b.getContext('2d'),id=bg.createImageData(128,128);id.data.set(ilumina(new Uint8ClampedArray(G4.buffer),128,128));bg.putImageData(id,0,0);
 const o=mk(32*DX,(32+TOPO)*DX),h=o.getContext('2d');h.scale(DX,DX);h.translate(0,TOPO);h.imageSmoothingEnabled=true;h.imageSmoothingQuality='high';const hum=/^d_(human|costas|ser_|cen|nag)/.test(L[0]||'');
 if(!hum)h.drawImage(b,0,0,128,128,0,0,32,32);
 else{const N=8.5;h.drawImage(b,0,N*4,128,128-N*4,0,N,32,32-N);h.drawImage(b,0,0,128,N*4+2,15.5-15.5*CAB,N+.6-N*CAB,32*CAB,(N+.5)*CAB);
  // rosto discreto: só dois pontinhos, se ele estiver à mostra
  if(ROSTO&&!L.some(l=>l.startsWith('d_costas'))){const d=im.data,pele=(x,y)=>{const i=(y*32+x)*4;return d[i]>150&&d[i+1]>95&&d[i+2]>70&&d[i]>d[i+2]+25&&d[i+2]>d[i+1]*.55};h.fillStyle='#3a2018';for(const x of[14,16])if(pele(x,6))h.fillRect(15.5+(x+.5-15.5)*CAB,N+.6+(5.9-N)*CAB,.62,.95)}}
 return o});
const BOB=[0,1,2,1,0,1,2,1],SW=[.65,1,-1.25,-.8,-.25],BK=[2,3,-5,-4,-1];
function pose(L,wp,ty,kind,i,bow,sh='',cl='',bk=false){if(ty=='hid')return poseH(L,wp,sh,kind,i,bow);return memo([L.join(),wp,sh,cl,bk,ty,kind,i].join('|'),()=>{const src=lay(L),t=mk(PW*DX,PH*DX),g=t.getContext('2d'),X=FX-16,Y=FY-32;g.scale(DX,DX);g.imageSmoothingEnabled=false;let lean=.1,up=0,ph=i/8*Math.PI*2;
 const put=(sx,sy,w,h,dx,dy)=>{const u=sy?0:TOPO;g.drawImage(src,sx*DX,(sy+TOPO-u)*DX,w*DX,(h+u)*DX,X+sx+dx,Y+sy-u+dy,w,h+u)};
 // perna: o quadril fica preso ao corpo e só o pé anda, linha por linha
 const leg=(sx,w,hip,dx,lift,rise)=>{const y0=hip-rise,y1=32-lift,n=(y1-y0)*DX;for(let y=0;y<n;y++){const q=(y+.5)/n;g.drawImage(src,sx*DX,(hip+TOPO)*DX+Math.min((32-hip)*DX-1,Math.floor(q*(32-hip)*DX)),w*DX,1,X+sx+Math.round(dx*q*q*DX)/DX,Y+y0+y/DX,w,1/DX)}};
 const sld=dy=>{if(sh)g.drawImage(lay(sh.split('|')),X,Y+dy-TOPO,32,32+TOPO)},cape=(dy,s)=>{if(cl)for(let y=0;y<32*DX;y++)g.drawImage(lay([cl]),0,y+TOPO*DX,32*DX,1,X+Math.round(s*Math.max(0,y/DX-10)/8*DX)/DX,Y+y/DX+(y<20*DX?dy:0),32,1/DX)};
 const wd=(a,dx,dy)=>{if(!wp)return;g.save();g.translate(X+9+dx,Y+18+dy);g.rotate(a);g.drawImage(lay(wp.split('|')),-9,-18-TOPO,32,32+TOPO);g.restore()};
 if(kind=='walk'){up=-BOB[i];lean=.17;
  if(ty=='h'||ty=='r'){cape(up,Math.sin(ph)*1.2+1);if(bk)sld(up);
   if(ty=='r'){leg(0,32,20,Math.sin(ph)*1.6,0,-up)}else for(const[s,w,p]of[[0,16,0],[16,16,Math.PI]])leg(s,w,21,Math.sin(ph+p)*3,Math.max(0,Math.round(Math.cos(ph+p)*2.6)),-up);
   wd(Math.sin(ph)*.14,0,up);put(0,0,32,ty=='r'?20:21,0,up);if(!bk)sld(up)}
  else if(ty=='b'){up=-(BOB[i]>1?1:0);for(let n=0;n<4;n++){const p=ph+(n%2?Math.PI:0)+(n>1?.6:0);leg(n*8,8,20,Math.sin(p)*2.4,Math.max(0,Math.round(Math.cos(p)*2)),-up)}lean=.05+Math.sin(ph)*.04;put(0,0,32,20,0,up)}
  else if(ty=='s'){lean=.06;for(let y=0;y<32;y++)put(0,y,32,1,Math.round(Math.sin(y/4+ph*2)*2),0)}}
 else if(kind=='att'){lean=.1-BK[i]/34;if(ty=='h'||ty=='r'){const d=i<2?-1:0;cape(0,1-BK[i]*.3);if(bk)sld(0);leg(0,32,21,i==2||i==3?-1:0,0,d);wd(bow?0:SW[i],bow?BK[i]*.4:0,-d);put(0,0,32,21,0,-d);if(!bk)sld(-d)}else{const q=i<2?2:0;g.drawImage(src,0,TOPO*DX,32*DX,32*DX,X-(q?0:1),Y+q*2,32+(q?0:2),32-q*2)}}
 else if(kind=='cast'){lean=.02;cape(-1,Math.sin(i*1.6)*1.5);if(bk)sld(-1);leg(0,32,21,0,0,1);wd(.12+Math.sin(i*1.6)*.1,0,-5-(i==2?1:0));put(0,0,32,21,0,-1);if(!bk)sld(-1)}
 else{const d=i>1?1:0;if(ty=='s'){for(let y=0;y<32;y++)put(0,y,32,1,Math.round(Math.sin(y/5+i*Math.PI/2)),0);lean=.05}else{cape(-d,0);if(bk)sld(-d);leg(0,32,20,0,0,d);wd(d*.05,0,-d);put(0,0,32,20,0,-d);if(!bk)sld(-d)}if(ty=='b')lean=.04}
 if(ty=='f'){g.clearRect(0,0,PW,PH);const q=[1,.86,.72,.86][i%4];g.drawImage(src,0,TOPO*DX,32*DX,32*DX,X-(1-q)*8,Y+(1-q)*20,32+(1-q)*16,32*q)}
 // inclina o corpo para a frente, linha por linha
 const o=mk(PW*DX,PH*DX),h=o.getContext('2d');for(let y=0;y<PH*DX;y++)h.drawImage(t,0,y,PW*DX,1,-Math.round((FY*DX-y)*lean),y,PW*DX,1);return o})}
// dragão de três cabeças: 32x48, montado em 4x. As peças são encaixadas no corpo, nas três cabeças, nas coxas e nos pés
const TRONCO=[[10,17],[10,18],[10,20],[10,20],[10,20],[9,20],[10,20],[10,19],[10,19],[10,19],[9,19],[9,19],[9,20],[9,20],[9,19]];
function corDe(k,y0,h){const c=mk(),u=c.getContext('2d',{willReadFrequently:true});u.drawImage(atlas,...spr(k),32,32,0,0,32,32);let R=0,G_=0,B=0,n=0;try{const d=u.getImageData(0,y0,32,h).data;for(let i=0;i<d.length;i+=4)if(d[i+3]>200&&d[i]+d[i+1]+d[i+2]>90){R+=d[i];G_+=d[i+1];B+=d[i+2];n++}}catch(e){}return n?`rgb(${R/n|0},${G_/n|0},${B/n|0})`:''}
const layH=L=>memo('H'+L.join(),()=>{const[k,pe,ar,el,ca,bo,tom]=L,c=mk(32,53),g=c.getContext('2d',{willReadFrequently:true}),ok=k=>k&&k in ATLAS,p=spr(k),q=spr('d_hip'+k.slice(5)+'_'+pe);g.imageSmoothingEnabled=false;g.translate(0,5);g.drawImage(atlas,p[0],p[1],32,32,0,0,32,32);g.drawImage(atlas,q[0],q[1],32,16,0,32,32,16);
 const faixa=(cor,R)=>{if(!cor)return;g.save();g.globalCompositeOperation='source-atop';for(const[x,y,w,h]of R){g.globalAlpha=.8;g.fillStyle=cor;g.fillRect(x,y,w,h);g.globalAlpha=.35;g.fillStyle='#fff';g.fillRect(x,y,w,1);g.globalAlpha=.55;g.fillStyle='#000';g.fillRect(x,y+h,w,1)}g.restore()};
 if(ok(ca))faixa(corDe(ca,18,12),pe?[[9,35,11,3]]:[[5,36,6,3],[17,33,5,4]]);
 if(ok(bo))faixa(corDe(bo,20,12),pe?[[0,40,6,2],[7,41,9,2],[19,41,8,2],[27,40,5,2]]:[[7,42,5,3],[23,42,5,3]]);
 if(ok(ar)){const a=spr(ar),t=mk(32,48),u=t.getContext('2d'),m=mk(32,48),z=m.getContext('2d');u.imageSmoothingEnabled=false;u.drawImage(atlas,a[0]+10,a[1]+9,12,13,9,20,12,15);TRONCO.forEach(([a,b],i)=>z.fillRect(a,20+i,b-a+1,1));u.globalCompositeOperation='destination-in';u.drawImage(m,0,0);u.globalCompositeOperation='destination-over';u.fillStyle='#000';TRONCO.forEach(([a,b],i)=>{u.fillRect(a-1,20+i,1,1);u.fillRect(b+1,20+i,1,1)});g.drawImage(t,0,0);const cr=corDe(ar,9,12);faixa(cr,[[5,29-7,3,2],[24,22,3,2]])}
 if(ok(el)){const e=spr(el);for(const[x,y,w,a]of[[7.2,8.8,8.5,-.12],[25,12.4,8.5,-.1],[18.6,2.2,11,.12]]){g.save();g.translate(x,y);g.rotate(a);g.drawImage(atlas,e[0]+9,e[1],14,9,-w/2,-w*.36,w,w*.64);g.restore()}}
 if(tom){g.globalCompositeOperation='source-atop';g.globalAlpha=.34;g.fillStyle=tom;g.fillRect(0,-5,32,53);g.globalAlpha=1}
 let im;try{im=g.getImageData(0,0,32,53)}catch(e){const o=mk(128,212),h=o.getContext('2d');h.imageSmoothingEnabled=false;h.drawImage(c,0,0,128,212);return o}
 const px=new Uint32Array(im.data.buffer);for(let i=0;i<px.length;i++)if((px[i]>>>24)<110)px[i]=0;else px[i]|=0xff000000;const G4=dobra(dobra(px,32,53),64,106),b=mk(128,212),bg=b.getContext('2d'),id=bg.createImageData(128,212);id.data.set(ilumina(new Uint8ClampedArray(G4.buffer),128,212));bg.putImageData(id,0,0);return b});
function poseH(L,wp,sh,kind,i,bow){return memo(['P',L.join(),wp,sh,kind,i].join('|'),()=>{const s=layH(L),t=mk(263,233),g=t.getContext('2d'),X=67,Y=20,ph=kind=='walk'?i/8*Math.PI*2:i/4*Math.PI*2,at=kind=='att'?[-3,-4,5,4,1][i]:0,up=kind=='walk'?Math.abs(Math.sin(ph))*5:kind=='idle'?Math.sin(ph)*2+2:kind=='cast'?7:0,ten=L[1];
 const dxL=y=>{const q=1-y/192;return Math.round(Math.sin(ph+q*2)*q*5-at*q*q*9)};
 // pernas ou tentáculos
 if(ten)for(let y=136;y<192;y++){const q=(y-136)/56;g.drawImage(s,0,y+20,128,1,X+Math.round(Math.sin(y/9+ph)*(kind=='walk'?6:3.5)*q),Y+y,128,1)}
 else for(const[x,w,f]of[[56,72,Math.PI],[0,56,0]]){const a=kind=='walk'?Math.sin(ph+f)*9:0,li=kind=='walk'?Math.max(0,Math.cos(ph+f))*9:0;for(let y=132;y<192;y++){const q=(y-132)/60;g.drawImage(s,x,y+20,w,1,X+x+Math.round(a*q),Y+y-Math.round(li*q),w,1)}}
 const h=mk(263,233),z=h.getContext('2d');for(let y=-20;y<140;y++)z.drawImage(s,0,y+20,128,1,X+dxL(y),Y+y-up*(1-(y>120?(y-120)/20:0)),128,1.6);
 g.drawImage(h,0,0);const mao=(k,hx,hy,cx,cy,e,a)=>{if(!k)return;const o=dxL(hy);g.save();g.imageSmoothingEnabled=true;g.translate(X+hx+o,Y+hy-up);g.rotate(a);g.scale(e,e);g.drawImage(lay(k.split('|')),-cx,-cy-TOPO,32,32+TOPO);g.restore()};
 mao(sh,104,104,24,19,5,0);mao(wp,14,112,9,18,5.4,(kind=='att'&&!bow?[.5,.8,-.9,-.6,-.2][i]:kind=='cast'?.15:-.06));
 // a garra segura o cabo
 if(wp)g.drawImage(h,X,Y+100-up,36,30,X,Y+100-up,36,30);
 const o=mk(PW*4,PH*4),u=o.getContext('2d');u.imageSmoothingQuality='high';u.drawImage(t,0,0,262.7,232.4,0,0,PW*4,PH*4);return o})}
const white=(c,k)=>memo('W'+k,()=>{const o=mk(PW*DX,PH*DX),g=o.getContext('2d');g.scale(DX,DX);g.drawImage(c,0,0,PW,PH);g.globalCompositeOperation='source-atop';g.fillStyle='#fff';g.fillRect(0,0,PW,PH);return o});
const sunTint=(c,k)=>memo('G'+k,()=>{const o=mk(PW*DX,PH*DX),g=o.getContext('2d');g.scale(DX,DX);g.drawImage(c,0,0,PW,PH);g.globalCompositeOperation='source-atop';g.fillStyle='#ffcf3a';g.fillRect(0,0,PW,PH);return o});
const mobL=k=>{const M=MON[k];return{L:M&&M.tc?['m_'+M.sp_,M.tc]:['m_'+k],ty:MOVE[k]||'h'}};
// monta o boneco: rc=[raça,cor,modelo]. O modelo aparece onde não há peça equipada; a túnica inicial usa a roupa do modelo
const okRc=r=>{if(!Array.isArray(r))return[0,0,0];const a=num(r[0],0,7)|0,C=RACAS[a].cores;return[a,num(r[1],0,C?C.length-1:5)|0,num(r[2],0,2)|0]};
function dollL(sex,hair,o,back,skin,voc,rc){const K=SKINS[skin],w=ITEMS[o[3]],vc=voc!=null?voc:w&&w.v?w.v[0]:0,[ra,cor,mo]=rc||[0,0,0],M=MODELOS[vc*3+mo],D=o.map(k=>k&&ITEMS[k]?'d_'+ITEMS[k].d:''),b=sex?'f':'m';
 if(!o[1]||o[1]=='robe')D[1]=M.b;const elmo=D[0];if(!D[0])D[0]=M.k||'';if(!D[4])D[4]=M.l||'d_pants';if(!D[5])D[5]=M.f||'d_bo1';
 if(K){D[1]='d_'+K.k;if(K.h)D[0]='d_'+K.h;if(K.l)D[4]='d_'+K.l;if(K.f)D[5]='d_'+K.f;if(K.gold){if(D[2])D[2]+='|#ffc21e';if(D[3])D[3]+='|#ffc21e'}}
 if(ra==7){const R={L:['d_hid'+cor,mo?1:0,o[1]=='robe'&&!K?'d_b_robe':o[1]||K?D[1]:'',elmo||K&&K.h?D[0]:'',o[4]||K&&K.l?D[4]:'',o[5]||K&&K.f?D[5]:'',K&&K.gold?'#ffc21e':''],wp:D[3],sh:D[2],bk:false,cl:'',ty:'hid',bow:!!(w&&w.v&&w.v[0]==1),hid:1};return R}
 if(ra==3){const rb=o[1]&&o[1]!='robe'||K?D[1]:'',R={L:['d_drg'+(K&&K.gold?2:cor),D[5]&&(o[5]||K&&K.f)?D[5]+'@f':'',rb?rb+'@c':'',elmo||K&&K.h?D[0]+'@h':''].filter(Boolean),wp:D[3],sh:D[2],bk:false,cl:'',ty:'r',bow:!!(w&&w.v&&w.v[0]==1),drg:1};if(K&&K.gold)R.L.push('#ffc21e');return R}
 let L,cl=K&&K.c?'d_'+K.c:M.c||'',rb=K?K.r:/robe/.test(D[1]);
 if(ra==1){L=['d_ser_'+b,'d_ser_cauda>'+(K&&K.gold?'#ffc21e':RACAS[1].cores[cor][1]),D[1]+'^',back&&D[0]?'':back?'':'d_hair'+hair,D[0]];if(back)L.splice(1,0,`d_costas_${b}${hair}^`);rb=1}
 else if(ra==2){L=[`d_dr${cor}_${b}`,D[4],D[5],D[1],K&&K.h||elmo?D[0]:'d_drh'+cor];if(!(K&&K.c))cl='d_drw'+cor}
 else if(ra==4)L=['d_min'+cor,D[4],D[5],D[1],K&&K.h||elmo?D[0]:'','d_corno'];
 else if(ra>4){L=[`d_${ra==5?'cen':'nag'}${cor}_${b}`,back?`d_costas_${b}${hair}^`:'',D[1]+'^',back?'':'d_hair'+hair,D[0]];if(ra==5)cl='';rb=1}
 else L=[back?`d_costas_${b}${hair}`:'d_human_'+b,D[4],D[5],D[1],back&&D[0]?'':'d_hair'+hair,D[0]];
 return{L:L.filter(Boolean),wp:D[3],sh:D[2],bk:!!back,cl,tam:ra==4||ra==5?1.14:1,ty:rb?'r':'h',bow:!!(w&&w.v&&w.v[0]==1)}}
const showL=(sex,hair,v,rc)=>{const M=MODELOS[v*3+((rc&&rc[2])||0)],R=dollL(sex,hair,['','','','','',''],false,'',v,rc);R.wp=M.w;R.sh=M.s||'';R.bow=v==1;return R};
let shake=0;const parts=[];
const puffs=(x,y,n,c,v=1,up=1)=>{for(let i=0;i<n;i++)parts.push({x:x*32+16+rnd(-7,7),y:y*32+rnd(14,28),vx:rnd(-26,26)*v,vy:rnd(-46,-8)*up,c:Array.isArray(c)?c[i%c.length]:c,t:now(),l:rnd(260,620),s:Math.random()<.4?3:2});if(parts.length>420)parts.splice(0,parts.length-420)};
// o quadro é desenhado na resolução da tela (até 3x) para os personagens ficarem nítidos
const ZOOM=[['Normal',1],['Perto',1.35],['Longe',.72]];let zoom=0;try{zoom=clamp(+localStorage.getItem('esmerot.zoom')||0,0,2)}catch(e){}
let HS=2;function quadro(w,h){if(lo.width==w*HS&&lo.height==h*HS)return;lo.width=w*HS;lo.height=h*HS;lc.setTransform(HS,0,0,HS,0,0);lc.imageSmoothingEnabled=false}
let camX=60*32,camY=62*32,Z=2,VW=0,VH=0,ox=0,oy=0;
function resize(){const r=$('#stage').getBoundingClientRect(),d=Math.min(3,window.devicePixelRatio||1);cv.width=Math.max(64,Math.round(r.width*d));cv.height=Math.max(64,Math.round(r.height*d));const cel=r.width<=760,k=ZOOM[zoom][1];Z=Math.max(1,Math.round(k*(cel?d*Math.min(r.width,r.height*1.1)/(8.4*32):Math.min(cv.width/(12*32),cv.height/(10*32)))));HS=Z<4?Z:Z%2==0?2:Z%3==0?3:Z;VW=Math.ceil(cv.width/Z);VH=Math.ceil(cv.height/Z);quadro(VW,VH);li.width=Math.ceil(VW/4);li.height=Math.ceil(VH/4)}
const lerp=o=>{const k=clamp((now()-o.t0)/o.dur,0,1);return[o.fx+(o.x-o.fx)*k,o.fy+(o.y-o.fy)*k,k<1?k:-1]};
const hsh=(x,y)=>((x*73856093^y*19349663)>>>3);
function tile(k,x,y){const s=spr(k);lc.drawImage(atlas,s[0],s[1],32,32,x,y,32,32)}
// brilho da armadura de ouro: raios, sol no chão, contorno e um reflexo que passa pelo metal
const shC=mk(PW*DX,PH*DX),shG=shC.getContext('2d');shG.scale(DX,DX);
function sunFx(q,v,t){lc.save();lc.translate(q+16,v+12);lc.globalCompositeOperation='lighter';for(let i=0;i<10;i++){const a=t/2600+i*Math.PI/5,l=(i%2?25:34)+Math.sin(t/300+i)*4;lc.fillStyle=i%2?'rgba(255,190,40,.13)':'rgba(255,226,120,.17)';lc.beginPath();lc.moveTo(0,0);lc.lineTo(Math.cos(a-.12)*l,Math.sin(a-.12)*l);lc.lineTo(Math.cos(a+.12)*l,Math.sin(a+.12)*l);lc.fill()}lc.restore();
 lc.save();lc.translate(q+16,v+30);lc.scale(1,.45);lc.rotate(t/1500);lc.strokeStyle='rgba(255,214,84,.75)';lc.lineWidth=2;for(const r of[15,20]){lc.strokeRect(-r,-r,r*2,r*2);lc.rotate(.785)}lc.restore()}
function sunFront(q,v,t){for(let i=0;i<5;i++){const a=t/620+i*1.2566,f=Math.sin(a)>-.2;if(!f)continue;const x=q+16+Math.cos(a)*21|0,y=v+10+Math.sin(a)*9+Math.sin(t/400+i)*4|0;lc.fillStyle='#fffbe0';lc.fillRect(x,y-2,1,5);lc.fillRect(x-2,y,5,1);lc.fillStyle='#ffd23a';lc.fillRect(x,y,1,1)}}
function body(R,o,X,Y,k,scale=1){if(R.hid)scale*=1.8;else if(R.drg)scale*=1.5;else if(R.tam)scale*=R.tam;const t=now(),sun=(o==P?S.skin:o.ro)=='ouro';if(sun){scale*=SKINS.ouro.size;sunFx(Math.round(X*32-ox),Math.round(Y*32-oy),t);if(Math.random()<.16)puffs(X,Y-.2,1,Math.random()<.5?'#fff2a8':'#ffc21e',.5,1.1);GL.push([Math.round(X*32-ox)+16,Math.round(Y*32-oy)+14,4.2])}if((o==P?S.skin:o.ro)=='dragao'){if(Math.random()<.25)puffs(X,Y+.1,1,Math.random()<.5?'#ff8a2b':'#ffd84a',.5,1.6);lc.fillStyle=`rgba(255,120,20,${(.22+Math.sin(t/130)*.08).toFixed(2)})`;const q=Math.round(X*32-ox),v=Math.round(Y*32-oy);lc.fillRect(q-1,v+25,34,7);lc.fillRect(q+4,v+22,24,12)}const fly=R.ty=='f',L=t-(o.lunge||-1e4),C=t-(o.castT||-1e4),hit=t-(o.flash||-1e4);let kind='idle',i=((t/240|0)+(o.id||0)*3)%4,lx=0,ly=0;
 if(C<420){kind='cast';i=Math.min(4,C/84|0)}else if(L<320){kind='att';i=Math.min(4,L/64|0);const q=R.bow||o.far?0:[-3,-4,11,7,2][i];lx=o.lx*q;ly=o.ly*q}else if(k>=0&&!o.voa){kind='walk';i=(((o.x+o.y)&1)*4+Math.min(3,k*4|0))%8;if(i%4==1&&o.st!=i+o.x*9+o.y*99&&!fly){o.st=i+o.x*9+o.y*99;puffs(X,Y+.1,2,'#c9b48a88',.35,.25)}}
 if(fly)i=(t/70|0)%4;const key=R.L.join()+R.wp+(R.sh||'')+(R.bk||'')+kind+i,p=pose(R.L,R.wp,R.ty,kind,i,R.bow,R.sh,R.cl,R.bk);if(hit<160){lx-=(o.lx||0)*0+Math.round(Math.sin(hit/14)*2)}
 const sx=Math.round(X*32-ox)+16+lx,sy=Math.round(Y*32-oy)+31+ly,alt=o.voa||o.vt?altura(o):0,bob=fly?Math.round(Math.sin(t/160+(o.id||0))*2)-4:alt?-Math.round(alt*(20+Math.sin(t/190)*4)):0,born=o.born?clamp((t-o.born)/450,0,1):1;
 const w=scale*(10-(o.voa||o.vt?altura(o)*3:0));lc.fillStyle='rgba(0,0,0,.2)';lc.beginPath();lc.ellipse(sx,sy-1.5,w+2,scale*4.2,0,0,7);lc.fill();lc.fillStyle='rgba(0,0,0,.28)';lc.beginPath();lc.ellipse(sx,sy-1.5,w-1,scale*2.8,0,0,7);lc.fill();
 const nada=!o.voa&&(o==P?S.rc&&S.rc[0]==1:o.rc&&o.rc[0]==1)&&naAgua(o);if(nada){lc.strokeStyle='#cfefff';for(let i=0;i<2;i++){const q=(t/1100+i/2)%1;lc.globalAlpha=(1-q)*.7;lc.beginPath();lc.ellipse(sx,sy-3,8+q*11,3+q*4,0,0,7);lc.stroke()}lc.globalAlpha=1}
 lc.save();if(nada){lc.beginPath();lc.rect(sx-90,sy-120,180,118);lc.clip();lc.translate(0,7+Math.sin(t/300)*1.2)}if(born<1)lc.globalAlpha=born;lc.translate(sx,sy+bob);if(o.flip)lc.scale(-1,1);if(alt)lc.scale(1+Math.sin(t/75)*.09*alt,1-Math.sin(t/75)*.03*alt);let im=hit<70?white(p,key):p;if(sun&&hit>=70){const W1=PW*scale,H1=PH*scale,wh=white(p,key);lc.globalAlpha=.32+Math.sin(t/240)*.12;for(const[a,b]of[[-1,0],[1,0],[0,-1]])lc.drawImage(sunTint(wh,key),-FX*scale+a*1.5,-FY*scale+b*1.5,W1,H1);lc.globalAlpha=1;shG.globalCompositeOperation='source-over';shG.clearRect(0,0,PW,PH);shG.drawImage(p,0,0,PW,PH);shG.globalCompositeOperation='source-atop';const z=(t%2200)/2200*110-30;shG.fillStyle='rgba(255,255,235,.72)';shG.beginPath();shG.moveTo(z,0);shG.lineTo(z+5,0);shG.lineTo(z-15,PH);shG.lineTo(z-20,PH);shG.fill();shG.fillStyle='rgba(255,240,170,.4)';shG.beginPath();shG.moveTo(z+8,0);shG.lineTo(z+10,0);shG.lineTo(z-10,PH);shG.lineTo(z-12,PH);shG.fill();im=shC}
 lc.imageSmoothingEnabled=R.hid||HS*scale%DX!=0;lc.imageSmoothingQuality='medium';lc.drawImage(im,-FX*scale,-FY*scale,PW*scale,PH*scale);lc.restore();lc.imageSmoothingEnabled=false;if(sun)sunFront(Math.round(X*32-ox),Math.round(Y*32-oy),t)}
let dayA=0;const GL=[];
// ---------- capa: heróis contra o dragão, tudo com os sprites do jogo
const CV={h:rngOf(77)};CV.m=[...Array(90)].map(()=>CV.h());
function cover(){const t=now(),pt=cv.width<cv.height*1.05,z=Math.max(1,pt?Math.floor(cv.width/200):Math.round(cv.height/260)),w=Math.ceil(cv.width/z),h=Math.ceil(cv.height/z);quadro(w,h);const g=lc;g.imageSmoothingEnabled=false;const gy=Math.round(pt?h*.44:h*.8),ds=pt?3:5,dx=Math.round(pt?w*.72:w*.8);
 const sky=['#0b0618','#180923','#2a0d2c','#43122f','#641a2c','#8a2824','#b53d1c','#dd5f1a','#f58a2a'],bh=Math.ceil(gy/9);sky.forEach((c,i)=>{g.fillStyle=c;g.fillRect(0,i*bh,w,bh+1);if(i){g.fillStyle=sky[i-1];for(let x=(i%2)*2;x<w;x+=4)g.fillRect(x,i*bh,2,2)}});
 for(let i=0;i<40;i++){const a=CV.m[i],b=CV.m[i+40];if(b<.55&&Math.sin(t/500+i*9)>-.5){g.fillStyle='#fff2c4';g.fillRect(a*w|0,b*gy*.6|0,1,1)}}
 const mr=pt?44:74,mx=dx-6,my=gy-(pt?66:108);for(const[r,c]of[[mr+8,'#ffb03a55'],[mr,'#ffd676'],[mr-8,'#ffe9a8']]){g.fillStyle=c;for(let y=-r;y<=r;y+=2){const q=Math.round(Math.sqrt(r*r-y*y)/2)*2;g.fillRect(mx-q,my+y,q*2,2)}}
 const ridge=(c,amp,base,st,o)=>{g.fillStyle=c;for(let x=0;x<w;x+=2){const k=x/st+o,i=Math.floor(k),f=k-i,a=CV.m[i%90],b=CV.m[(i+1)%90],y=Math.round((base-(a+(b-a)*f)*amp)/2)*2;g.fillRect(x,y,2,gy-y+2)}};ridge('#5a1a22',58,gy-14,34,3);ridge('#33101a',40,gy-4,22,40);
 const cx0=pt?w*.2:w*.47;g.fillStyle='#1d0a13';for(const[x,y,a,b]of[[0,-46,14,46],[14,-30,34,30],[48,-58,16,58],[20,-42,8,14],[34,-42,8,14]])g.fillRect(cx0+x|0,gy+y,a,b);for(const x of[0,5,10,48,54,60])g.fillRect(cx0+x|0,gy-(x<20?50:62),3,5);g.fillStyle='#ffcf4a';for(const[x,y]of[[5,-34],[54,-46],[26,-20],[40,-20]])if(Math.sin(t/300+x)>-.8)g.fillRect(cx0+x|0,gy+y,3,5);
 for(let y=gy-6;y<h;y+=32)for(let x=0;x<w;x+=32)tile('volc'+((x/32*5+(y-gy+6)/32*3)%6),x,y);g.fillStyle='#0006';g.fillRect(0,gy-6,w,3);for(let y=gy+34;y<h;y+=32){g.fillStyle=`rgba(0,0,0,${Math.min(.75,(y-gy)/160)})`;g.fillRect(0,y,w,32)}
 for(let x=-(t/90%32);x<w;x+=32)if(gy+26<h)tile('lava',Math.round(x),gy+26);g.fillStyle='#ffd84a55';g.fillRect(0,gy+26,w,2);
 const put=(c,x,y,s,f)=>{g.save();g.translate(Math.round(x),Math.round(y));if(f)g.scale(-1,1);g.drawImage(c,-FX*s,-FY*s,PW*s,PH*s);g.restore()};const cyc=t%5200,fire=cyc>2600&&cyc<4300;
 const D=mobL('gdrag'),dp=pose(D.L,'',D.ty,fire?'att':'idle',fire?2:(t/260|0)%4);g.fillStyle='#0007';g.fillRect(dx-15*ds,gy+4,30*ds,6);put(dp,dx,gy+9+Math.sin(t/420)*2,ds);
 const hs=pt?1.5:2,hx=pt?w*.13:w*.49,gap=pt?20:31,H=[[2,'cast'],[1,'att'],[3,'cast'],[0,'walk']];H.forEach(([v,k],i)=>{const R=showL(v==1||v==3?1:0,v==1?1:v==3?2:0,v),q=(t+i*430)%1500,a=q<420,p=pose(R.L,R.wp,R.ty,a?(k=='walk'?'att':k):'idle',a?Math.min(4,q/84|0):(t/260+i|0)%4,R.bow,R.sh,R.cl);const X=hx+i*gap,Y=gy+(i%2?14:5);g.fillStyle='#0008';g.fillRect(X-9*hs,Y-1,18*hs,3);put(p,X,Y,hs,1);if(v&&q>300&&q<1000){const u=(q-300)/700,x=X+(dx-12*ds-X)*u,y=Y-26-Math.sin(u*Math.PI)*22;tile(v==2?'e_searing_ray'+(2+(t/50|0)%3):v==3?'e_icicle2':'e_stone_arrow2',Math.round(x-16),Math.round(y-16))}});
 if(fire){const n=Math.min(9,(cyc-2600)/60|0);for(let i=0;i<n;i++){const u=i/9,x=dx-11*ds-u*(pt?70:118),y=gy-15*ds+u*(12*ds),s=16+u*26,k=spr('e_cloud_fire'+((t/70+i|0)%3));g.drawImage(atlas,k[0],k[1],32,32,Math.round(x-s/2),Math.round(y-s/2),Math.round(s),Math.round(s))}g.fillStyle='#ff8a2b22';g.fillRect(0,0,w,h)}
 for(let i=0;i<46;i++){const a=CV.m[i],b=CV.m[89-i],u=(t/(3800+a*4200)+b)%1;g.fillStyle=i%3?'#ff8a2b':'#ffe08a';g.globalAlpha=1-u;g.fillRect((a*w+Math.sin(t/700+i)*8)|0,gy+30-u*gy*1.05|0,i%5?1:2,i%5?1:2)}g.globalAlpha=1;
 cx.imageSmoothingEnabled=false;cx.drawImage(lo,0,0,w*z,h*z)}
function draw(){if(!playing)return cover();quadro(VW,VH);const t=now(),me=playing?lerp(P):null;let tx,ty;if(playing){tx=me[0]*32+16;ty=me[1]*32+16}else{tx=(60+Math.sin(t/9000)*9)*32;ty=(61+Math.cos(t/7000)*6)*32}camX=tx;camY=ty;if(t<shake){camX+=rnd(-3,3);camY+=rnd(-3,3)}ox=Math.round(camX-VW/2);oy=Math.round(camY-VH/2);
 const R=playing?Math.max(0,regOf(P.x,P.y)):0,rg=REG[R],x0=Math.floor(ox/32)-1,y0=Math.floor(oy/32)-1,x1=x0+Math.ceil(VW/32)+2,y1=y0+Math.ceil(VH/32)+3,in_=(x,y)=>x>=rg.x&&y>=rg.y&&x<rg.x+rg.w&&y<rg.y+rg.h;lc.imageSmoothingEnabled=false;lc.fillStyle='#000';lc.fillRect(0,0,VW,VH);
 const objs=[],lights=[],an=t/260|0;
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){if(!in_(x,y))continue;const p=I(x,y),g=G[p];if(!g)continue;const X=x*32-ox,Y=y*32-oy,gr=GR[g],h=hsh(x,y);
  if(g==6||g==14){tile(gr[0]+((h+(t/420|0))%gr[1]),X,Y);const l=(a,b)=>{const q=in_(x+a,y+b)?G[I(x+a,y+b)]:6;return q!=6&&q!=14};if(l(0,-1))tile('wave_N',X,Y);if(l(1,0))tile('wave_E',X,Y);if(l(0,1))tile('wave_S',X,Y);if(l(-1,0))tile('wave_W',X,Y)}
  else if(g==13){tile('lava',X,Y);const f=(Math.sin(t/300+h)+1)*.18;lc.fillStyle=`rgba(255,220,60,${f.toFixed(2)})`;lc.fillRect(X,Y,32,32);if((h+an)%23==0)tile('e_flame'+an%3,X,Y);if((x+y)%2)lights.push([X+16,Y+16,3])}
  else if(g==2){const w=(a,b)=>G[I(x+a,y+b)]==1,n=w(0,-1),s=w(0,1),e=w(1,0),o=w(-1,0);tile('ge_'+(n&&e?'ne':n&&o?'nw':s&&e?'se':s&&o?'sw':n?'n':s?'s':e?'e':o?'w':'full'),X,Y)}
  else tile(gr[0]+(g==3?(h%9<7?h%4:h%8):h%gr[1]),X,Y);
  const q=O[p]&&OB[O[p]];if(q&&!q.inv){if(q.wall){tile(q.k+h%q.wall,X,Y);if(y+1<rg.y+rg.h&&!(O[p+W]&&OB[O[p+W]].wall)&&G[p+W]){lc.fillStyle='rgba(0,0,0,.45)';lc.fillRect(X,Y+26,32,6)}lc.fillStyle='rgba(255,255,255,.10)';if(!(y>0&&O[p-W]&&OB[O[p-W]].wall))lc.fillRect(X,Y,32,2)}else if(q.flat||!q.b&&!q.tree)tile(q.k+(q.an?(an+h)%q.an:''),X,Y);else objs.push([y,0,q,X,Y,h]);if(q.l)lights.push([X+16,Y+12,q.l])}
  else if(O[p-W]&&OB[O[p-W]].wall&&!(q&&q.wall)){lc.fillStyle='rgba(0,0,0,.3)';lc.fillRect(X,Y,32,5)}}
 for(const f of fx){if(f.k!='corpse'||t<f.t)continue;const a=(t-f.t)/2600;if(a>1)continue;const R_=mobL(f.s),p=pose(R_.L,'',R_.ty,'idle',0),s=f.b?1.6:1,q=clamp((t-f.t)/360,0,1),e=q*q;lc.save();lc.globalAlpha=a<.55?1:(1-a)/.45;lc.translate(f.x*32-ox+16,f.y*32-oy+30-Math.sin(q*Math.PI)*9);if(f.f)lc.scale(-1,1);lc.rotate(e*1.45);lc.drawImage(q<.25?white(p,R_.L.join()):p,-FX*s,-FY*s+e*6*s,PW*s,PH*s);lc.restore()}
 if(target&&!target.dead){const m=lerp(target);tile((t/300|0)%2?'cur_red':'cur_red',Math.round(m[0]*32-ox),Math.round(m[1]*32-oy))}
 const tags=[];
 for(const m of MB){if(m.dead||m.reg!=R||m.x<x0-1||m.x>x1+1||m.y<y0-1||m.y>y1+1)continue;const l=lerp(m);objs.push([l[1]+.01,1,m,l]);tags.push([l[0],l[1],MON[m.k].n,m.hp/MON[m.k].hp,MON[m.k].esc||(MON[m.k].boss?1.5:1),null,MON[m.k].boss])}
 for(const n of NPC)if(regOf(n.x,n.y)==R&&n.x>=x0&&n.x<=x1&&n.y>=y0&&n.y<=y1+1){objs.push([n.y,3,n]);tags.push([n.x,n.y,n.n,-1,1])}
 for(const k in peers){const p=peers[k];if(p.reg!=R)continue;const l=lerp(p);objs.push([l[1]+.02,2,p,l]);if(p.pe){const q=petPos(p,p.pe,p.pl),z=lerp(q);objs.push([z[1]+.005,5,q,z,p.pe,p.pl])}tags.push([l[0],l[1],`${p.n} [${p.l}]`,p.hp/100,(p.ro=='ouro'?1.25:1)*(p.rc&&p.rc[0]==7?2.05:p.rc&&p.rc[0]==3?1.4:1),p,0,undefined,inPt(p)?'#5fe0ff':S&&S.pvp&&p.pv&&!zonaSegura(p)?'#ff6a5a':''])}
 if(playing&&S.hp>0){objs.push([me[1]+.03,4,P,me]);if(S.pet){const n=nvPet(S.pet),q=petPos(P,S.pet,n),z=lerp(q);objs.push([z[1]+.005,5,q,z,S.pet,n])}tags.push([me[0],me[1],S.n,S.hp/ST.hp,(S.skin=='ouro'?1.25:1)*(S.rc[0]==7?2.05:S.rc[0]==3?1.4:1),P,0,S.mp/ST.mp])}
 if(SEG.on&&path){lc.fillStyle='#ffd84a';for(let i=0;i<path.length&&i<26;i++){const q=(Math.floor(t/120)-i)%6==0?7:4;lc.globalAlpha=.75-i*.022;lc.fillRect(Math.round(path[i][0]*32-ox)+16-(q>>1),Math.round(path[i][1]*32-oy)+18-(q>>1),q,q)}lc.globalAlpha=1}
 objs.sort((a,b)=>a[0]-b[0]);
 for(const o of objs){if(o[1]==0){const q=o[2];if(q.tree){const s=Math.round(Math.sin(t/900+o[5])*.8),k=spr(q.k);lc.drawImage(atlas,k[0],k[1]+14,32,18,o[3],o[4]+14,32,18);lc.drawImage(atlas,k[0],k[1],32,14,o[3]+s,o[4],32,14)}else tile(q.k+(q.an?(an+o[5])%q.an:''),o[3],o[4])}
  else if(o[1]==1){const M=MON[o[2].k];body(mobL(o[2].k),o[2],o[3][0],o[3][1],o[3][2],M.esc||(M.boss?1.6:1))}
  else if(o[1]==5)body(mobL(o[4]),o[2],o[3][0],o[3][1],o[3][2],escPet(o[4],o[5]));
  else if(o[1]==3)body({L:['m_'+o[2].s],ty:'h'},o[2],o[2].x,o[2].y,-1);
  else if(o[1]==2)body(dollL(o[2].sex,o[2].hair,o[2].o,!o[2].d,o[2].ro,o[2].vo,o[2].rc),o[2],o[3][0],o[3][1],o[3][2]);
  else{if(P.buff.mana>t||P.buff.dmg>t||P.buff.regen>t){lc.fillStyle=P.buff.mana>t?'#58a6ff55':P.buff.dmg>t?'#ff4b3e55':'#6dff7a55';const w=22+((t/120|0)%3)*3;lc.fillRect(Math.round(me[0]*32-ox)+16-w/2,Math.round(me[1]*32-oy)+25,w,6)}body(dollL(S.sex,S.hair,outfit(),!P.d,S.skin,S.voc,S.rc),P,me[0],me[1],me[2])}}
 // efeitos
 for(let i=fx.length;i--;){const f=fx[i],a=t-f.t;if(a<0)continue;const X=Math.round(f.x*32-ox),Y=Math.round(f.y*32-oy);let D=400;
  if(f.k=='proj'){D=f.dur;if(a<D){const q=a/D,x=Math.round((f.x+(f.tx-f.x)*q)*32-ox),y=Math.round((f.y+(f.ty-f.y)*q)*32-oy)-6,d=dirIdx(f.tx-f.x,f.ty-f.y);tile(f.e=='fogo'?'e_searing_ray'+(2+(a/50|0)%3):f.e=='gelo'?'e_icicle'+d:f.e=='terra'?'e_poison_arrow'+d:f.e=='energia'?'e_magic_dart'+(a/40|0)%6:'e_stone_arrow'+d,x,y);if(f.e!='fisico')lights.push([x+16,y+16,2.5])}}
  else if(f.k=='hit'){D=f.e=='fisico'?200:480;if(a<D){const q=a/D,n=q<.3?0:q<.55?2:q<.8?1:0;if(f.e=='fisico'){lc.strokeStyle='#fff';lc.lineWidth=2;lc.beginPath();const w=q*24;lc.moveTo(X+26-w,Y+4+w);lc.lineTo(X+28,Y+2);lc.moveTo(X+26-w*.7,Y+10+w*.7);lc.lineTo(X+30,Y+8);lc.stroke()}else if(f.e=='sol'){tile(a%140<70?'e_bolt06':'e_searing_ray'+(3+(f.x+f.y&1)),X,Y);if(a<200&&(f.x*3+f.y)%4==0&&!f.pz){f.pz=1;puffs(f.x,f.y,3,['#fff6c0','#ffd23a'],1.2,1.6)}}else if(f.e=='energia'){tile('e_zap'+((a/60|0)+f.x+f.y&3),X,Y);tile(a%120<60?'e_bolt05':'e_bolt07',X,Y)}else tile('e_'+EL[f.e][1]+n,X,Y);if(f.e!='fisico')lights.push([X+16,Y+16,2])}}
  else if(f.k=='sopro'){D=900;const px=-f.dy,py=f.dx;for(let i=0;i<13;i++){const q=i/12,ini=q*260,b=(a-ini)/520;if(b<0||b>1)continue;const d=1+q*4.6,w=Math.sin(i*2.4+t/70)*q*.9,s=(14+q*44)*(1-b*.35),z=spr('e_cloud_fire'+((t/60+i|0)%3)),x=(f.x+f.dx*d+px*w)*32-ox+16,y=(f.y+f.dy*d+py*w)*32-oy+6;lc.globalAlpha=1-b*b;lc.drawImage(atlas,z[0],z[1],32,32,x-s/2,y-s/2,s,s);if(i%3==0)lights.push([x,y,2+q*2])}lc.globalAlpha=1}
  else if(f.k=='heal'){D=600;for(let j=0;j<6;j++){const q=(a/600+j/6)%1;lc.fillStyle=j%2?'#6dff7a':'#eaffc0';lc.fillRect(X+4+(j*37%24),Y+30-q*30,2,j%3?2:4)}}
  else if(f.k=='ring'){D=700;const q=a/D;lc.strokeStyle='#ffd84a';lc.lineWidth=2;lc.globalAlpha=1-q;lc.strokeRect(X+16-q*40,Y+16-q*40,q*80,q*80);lc.strokeRect(X+16-q*24,Y+16-q*24,q*48,q*48);lc.globalAlpha=1}
  else if(f.k=='puff'){lc.globalAlpha=clamp(1-a/400,0,1);tile('e_smoke',X,Y);lc.globalAlpha=1}
  else if(f.k=='block'){D=250;lc.fillStyle='#ffe9a0';for(let j=0;j<5;j++)lc.fillRect(X+16+Math.cos(j*1.26)*a*.07,Y+14+Math.sin(j*1.26)*a*.07,2,2)}
  else if(f.k=='beam'){D=2200;lc.globalAlpha=(1-a/D)*.75;lc.fillStyle=f.c;const w=6+Math.sin(a/90)*2;lc.fillRect(X+16-w/2|0,Y-70,w|0,96);lc.fillStyle='#fff';lc.fillRect(X+15,Y-70,2,96);lc.globalAlpha=1;lights.push([X+16,Y+8,3])}
  else if(f.k=='item'){D=1500;let x=f.x+f.dx*Math.min(1,a/380),y=f.y+f.dy*Math.min(1,a/380)-(a<380?Math.sin(a/380*Math.PI)*.8:0);if(a>1050&&playing){const q=((a-1050)/450)**2;x+=(me[0]-x)*q;y+=(me[1]-y)*q}const u=Math.round(x*32-ox),v=Math.round(y*32-oy),s=spr(f.i);if(f.c){lc.globalAlpha=.5+Math.sin(a/80)*.2;lc.fillStyle=f.c;lc.fillRect(u+6,v+8,20,18);lc.globalAlpha=1}lc.drawImage(atlas,s[0],s[1],32,32,u+4,v+6,24,24)}
  else if(f.k=='slash'){D=230;const q=a/D,c=X+16,d=Y+15,b=Math.atan2(f.dy,f.dx);if(a<D){lc.save();lc.translate(c,d);lc.rotate(b);lc.globalAlpha=1-q*.8;for(let n=0;n<9;n++){const w=-1.2+n*.3;if(n/9>q*2.2)continue;lc.fillStyle=n%2?'#fff':'#ffe9a0';lc.fillRect(Math.cos(w)*17-2,Math.sin(w)*17-2,n>2&&n<7?5:3,n>2&&n<7?5:3)}lc.restore();lc.globalAlpha=1}}
  else if(f.k=='rune'){D=520;const q=a/D;if(a<D){lc.save();lc.translate(X+16,Y+28);lc.scale(1,.5);lc.rotate(t/260);lc.globalAlpha=1-q;lc.strokeStyle=f.c;lc.lineWidth=2;const r=10+q*14;lc.strokeRect(-r,-r,r*2,r*2);lc.rotate(.785);lc.strokeRect(-r,-r,r*2,r*2);lc.restore();lc.globalAlpha=1;lights.push([X+16,Y+16,3])}}
  else if(f.k=='mark'){D=350;tile('cur',X,Y)}
  else if(f.k=='corpse')D=2600;
  if(a>D)fx.splice(i,1)}
 for(let i=parts.length;i--;){const p=parts[i],a=(t-p.t)/p.l;if(a>1){parts.splice(i,1);continue}const s=(t-p.t)/1000;lc.globalAlpha=1-a*a;lc.fillStyle=p.c;lc.fillRect(Math.round(p.x+p.vx*s-ox),Math.round(p.y+p.vy*s+70*s*s-oy),p.s,p.s)}lc.globalAlpha=1;
 for(const l of GL)lights.push(l);GL.length=0;
 // luz: noite na superfície, escuro nas cavernas
 const hr=(Date.now()/60000%24)/24;dayA=R?.8:clamp((Math.cos(hr*Math.PI*2)-.25)*.75,0,.5);
 if(dayA>.02){lic.globalCompositeOperation='source-over';lic.clearRect(0,0,li.width,li.height);lic.fillStyle=R==5||R==4||R==7||R==9?`rgba(20,2,0,${dayA*.85})`:`rgba(4,6,26,${dayA})`;lic.fillRect(0,0,li.width,li.height);lic.globalCompositeOperation='destination-out';const L=(x,y,r)=>{const g=lic.createRadialGradient(x/4,y/4,1,x/4,y/4,r*8);g.addColorStop(0,'rgba(0,0,0,.95)');g.addColorStop(.5,'rgba(0,0,0,.6)');g.addColorStop(1,'rgba(0,0,0,0)');lic.fillStyle=g;lic.fillRect(x/4-r*8,y/4-r*8,r*16,r*16)};if(playing)L(me[0]*32-ox+16,me[1]*32-oy+16,6.5);for(const l of lights)L(l[0],l[1],l[2]*(1+Math.sin(t/110+l[0])*.04));lc.drawImage(li,0,0,li.width*4,li.height*4)}
 cx.imageSmoothingEnabled=false;cx.drawImage(lo,0,0,VW*Z,VH*Z);
 // nomes, barras e números
 const fs=Math.max(17,Math.round(Z*9),Math.round(Math.min(3,devicePixelRatio||1)*13));cx.textAlign='center';cx.lineJoin='round';
 const txt=(s,x,y,c,z=fs)=>{cx.font=`${z}px Jersey,monospace`;cx.lineWidth=Math.max(3,z/5);cx.strokeStyle='#000';cx.strokeText(s,x,y);cx.fillStyle=c;cx.fillText(s,x,y)};
 // nome com aura: brilho em volta, cores correndo e faíscas
 const aura=(n,x,y,id)=>{const C=AURAS[id].c,z=Math.round(fs*1.22),L=C.length;cx.font=`${z}px Jersey,monospace`;const w=cx.measureText(n).width,sh=t/1400;cx.save();cx.globalCompositeOperation='lighter';for(let i=3;i;i--){cx.globalAlpha=.13+Math.sin(t/260+i)*.04;cx.lineWidth=i*z*.24;cx.strokeStyle=C[(Math.floor(t/500)+i)%L];cx.strokeText(n,x,y)}cx.restore();cx.lineWidth=Math.max(3,z/5);cx.strokeStyle='#1a0d02';cx.strokeText(n,x,y);const g=cx.createLinearGradient(x-w/2,0,x+w/2,0);for(let i=0;i<=8;i++){const k=((i/8*L-sh*2)%L+L)%L;g.addColorStop(i/8,C[Math.floor(k)%L])}cx.fillStyle=g;cx.fillText(n,x,y);const u=Math.max(1,Math.round(Z*.7));for(let i=0;i<7;i++){const k=(t/1500+i/7)%1,X=x-w/2-4+((i*61)%100)/100*(w+8),Y_=y+2-k*z*1.35,s=k<.5?2:1;cx.globalAlpha=1-k;cx.fillStyle=C[i%L];cx.fillRect(X-u*s,Y_,u*(s*2+1),u);cx.fillRect(X,Y_-u*s,u,u*(s*2+1))}cx.globalAlpha=1};
 for(const[a,b,n,h,s,who,boss,mp,nc]of tags){const x=(a*32-ox+16)*Z,y=(b*32-oy-2-(s-1)*34-(who&&(who.voa||who.vt)?altura(who)*20:0))*Z,c=h<0?'#7ec8ff':h>.94?'#3be04b':h>.6?'#7bd44a':h>.3?'#e6cf2f':h>.1?'#ff5a2a':'#c01515',bw=(boss?44:26)*Z,bh=3*Z;const au=who&&(who==P?S.aura:who.au);if(au&&AURAS[au])aura(n,x,y-bh-3,au);else txt(n,x,y-bh-3,nc||(boss?'#ffb020':c));if(h>=0){cx.fillStyle='#000';cx.fillRect(x-bw/2-Z/2,y-bh,bw+Z,bh+Z/2);cx.fillStyle=c;cx.fillRect(x-bw/2,y-bh+Z/2,Math.round(bw*clamp(h,0,1)),bh-Z/2);if(mp>=0){cx.fillStyle='#000';cx.fillRect(x-bw/2-Z/2,y+Z/2,bw+Z,2*Z);cx.fillStyle='#3f7bff';cx.fillRect(x-bw/2,y+Z/2,bw*clamp(mp,0,1),1.5*Z)}}
  let up=0;if(who&&(who==P?S.hist&&S.hist.fim:who.ti)){up=fs*.95;txt('Salvador de Esmerot',x,y-bh-fs-(au?6:2),'#ffd23a',Math.round(fs*.82))}
  if(who&&ehTop(n.replace(/ \[\d+\]$/,''))){const u=Math.max(1,Math.round(Z*.8)),X=Math.round(x),Y_=Math.round(y-bh-fs-up-(au?7:3));cx.fillStyle='#4a2304';cx.fillRect(X-6*u,Y_-8*u,12*u,8*u);cx.fillStyle='#ffcf4a';cx.fillRect(X-5*u,Y_-3*u,10*u,2*u);for(const k of[-5,-1,3])cx.fillRect(X+k*u,Y_-7*u,2*u,4*u);cx.fillStyle='#ff5a4a';cx.fillRect(X-u,Y_-3*u,2*u,u);up+=9*u}
  if(who&&who.say&&t-who.say.s<5000)txt(who.say.t,x,y-bh-fs-8-up,'#ffe14a')}
 for(let i=fl.length;i--;){const f=fl[i],a=(t-f.s)/1000;if(a>1){fl.splice(i,1);continue}cx.globalAlpha=a>.7?(1-a)/.3:1;txt(String(f.t),(f.x*32-ox+16+f.o)*Z,(f.y*32-oy+8-a*30)*Z,f.c,fs+2);cx.globalAlpha=1}
 if(bigT){const a=(t-bigT.s)/2400;if(a>1)bigT=null;else{cx.globalAlpha=a>.7?(1-a)/.3:1;const z=Math.min(fs*2.2,cv.width/(bigT.t.length*.62));txt(bigT.t,cv.width/2,cv.height*.24-(a<.1?(1-a*10)*20:0),bigT.c,Math.round(z));cx.globalAlpha=1}}
 }
