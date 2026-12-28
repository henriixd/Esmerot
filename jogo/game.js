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
function newSave(n,voc,sex,hair,rc){const s={v:1,n,voc,sex,hair,rc:okRc(rc),xp:0,gold:60,x:60,y:62,sk:{a:[10,0],d:[10,0],m:[magico(voc)?5:1,0]},bag:[{i:'hp',q:8},{i:'mp',q:8},{i:'apple',q:5}],eq:{},bl:0,task:{},done:{},kills:{},vis:[0],play:0,t:Date.now()};
 VOC[voc].start.forEach(k=>s.eq[ITEMS[k].s]={i:k,r:0,u:0});S=s;const st=calc();s.hp=st.hp;s.mp=st.mp;return s}
const iv=(it,k)=>{const b=ITEMS[it.i][k]||0;return b?Math.max(b,Math.round(b*RAR[it.r||0].m*(1+(it.u||0)*.06))):0};
// vida, mana, dano, armadura e tempo do passo de cada raça
const RBON=[[1,1,1,1,1],[1,1.25,1.15,1,1],[1.1,1,1.05,1,1],[1.2,1,1.2,1,1],[1.35,1,1.15,1.2,1],[1.1,1,1.15,1,.77],[1.2,1.2,1,1,1],[1.7,1.2,2.5,1.35,1],
 [1.1,1.1,1.25,1,.85],[1.15,1.3,1.2,1,1],[1.2,1,1.2,1.1,.85],[1.45,1,1.2,1.1,1],[1.25,1.2,1.1,1.15,1],[1.25,1,1.15,1.35,1],
 [1.45,1.2,1.95,1.2,.8],[1.55,1.5,1.65,1.25,1],[1.5,1.3,1.75,1.2,.75],[2,1.1,1.7,1.3,1],[1.65,1.4,1.55,1.4,1],[1.75,1.1,1.55,1.7,1],[1.85,1.1,1.65,1.45,1],[1.5,1.3,1.75,1.2,.75],[1.5,1.6,1.75,1.2,1],[1.75,1.5,1.5,1.35,1],[5,3,8,3,.8]];
let ST={};
// sereia nada: água rasa e funda viram caminho
const nada_=a=>a==1||a==22,naAgua=o=>{const g=G[I(o.x,o.y)];return g==6||g==14},passa=(x,y)=>{if(!blockedT(x,y))return true;if(!S||!S.rc||!nada_(S.rc[0])||x<1||y<1||x>=W-1||y>=H-1)return false;const g=G[I(x,y)],o=O[I(x,y)];return(g==6||g==14)&&!(o&&OB[o].b)};
function calc(){const l=lvOf(S.xp),v=VOC[S.voc],s={lv:l,hp:150+v.hp*(l-1),mp:60+v.mp*(l-1),atk:0,def:0,arm:0,ml:S.sk.m[0],crit:3,spd:0,rng:1,el:'fisico'};
 for(const k in S.eq){const it=S.eq[k];if(!it)continue;for(const a of['hp','mp','atk','def','arm','ml','crit','spd'])s[a]+=iv(it,a);if(it.r>=2)s.hp+=it.r*ITEMS[it.i].lv;if(k=='arma'){s.rng=ITEMS[it.i].rng||1;s.el=ITEMS[it.i].el||'fisico'}}
 const pt=S.pt||{};s.hp+=(pt.v||0)*5;s.mp+=(pt.i||0)*10;s.arm+=Math.round((pt.d||0)*.3);s.crit=Math.round((s.crit+Math.min(25,Math.sqrt(pt.a||0)*.9))*10)/10;s.spd+=Math.min(30,Math.sqrt(pt.a||0)*1.2);s.fo=(pt.f||0)*.35;s.in=(pt.i||0)*.45+(pt.f||0)*.2;
 const K=S.skin&&SKINS[S.skin]&&SKINS[S.skin].b;s.dmg=1;if(K){s.hp=Math.round(s.hp*(1+K.hp/100));s.arm=Math.round((s.arm+5)*(1+K.arm/100));s.spd+=K.spd;s.dmg=1+K.dmg/100;s.crit+=K.crit||0;s.mp=Math.round(s.mp*(1+(K.mp||0)/100))}
 s.step=clamp(245-l*.8-s.spd*1.5,140,245)*(P.buff.spd>now()?.68:1)*(K?SKINS[S.skin].run||1:1);s.as=K&&SKINS[S.skin].as||1;const ra=S.rc?S.rc[0]:0;const B=RBON[ra];s.hp*=B[0];s.mp=Math.round(s.mp*B[1]);s.dmg*=B[2];if(S.voc==4){s.crit+=12;s.step*=.93}if(S.voc==6)s.as*=1.35;if(ra==7)s.rng=s.rng>1?s.rng+1:2;if(ra==24)s.rng=Math.max(4,s.rng+2);s.arm=Math.round(s.arm*B[3]);s.step*=B[4];if(nada_(ra)&&naAgua(P))s.step*=.6;s.hp=Math.round(s.hp*(1+petB('hp')));s.dmg*=1+petB('dmg');s.step*=1-petB('vel');if(S.av&&S.av.m&&!P.voa)s.step*=1-MONTA[S.av.m].v;if(P.buff.sant>now())s.dmg*=1.2;return ST=s}
const bagCap=()=>BAGS[S.bl][0],count=i=>S.bag.reduce((n,b)=>n+(b.i==i?b.q||1:0),0);
function price(k){const t=ITEMS[k];return t.p||Math.round(Math.pow(t.lv,1.75)*11+30)}
const sellP=it=>Math.max(1,Math.round(price(it.i)*(ITEMS[it.i].st?.4:.28)*RAR[it.r||0].m**2*(1+(it.u||0)*.15)));
function give(it){it={...it};if(ITEMS[it.i].st){const b=S.bag.find(b=>b.i==it.i);if(b){b.q+=it.q||1;dirty=1;return true}it.q=it.q||1}
 if(S.bag.length>=bagCap()){const g=sellP(it)*(it.q||1);S.gold+=g;log(`Mochila cheia! ${ITEMS[it.i].n} foi vendido por ${g} de ouro.`,'warn');return false}S.bag.push(it);dirty=1;return true}
function take(i,q){const b=S.bag.find(b=>b.i==i);if(!b||b.q<q)return false;b.q-=q;if(!b.q)S.bag.splice(S.bag.indexOf(b),1);dirty=1;return true}
function skill(k,n){if(k=='m'&&!magico(S.voc))n*=.5;const s=S.sk[k];s[1]+=n;const need=()=>k=='m'?Math.round(400*Math.pow(magico(S.voc)?1.1:1.6,s[0]-(magico(S.voc)?5:1))):SKN(s[0]);while(s[1]>=need()){s[1]-=need();s[0]++;log(`Você avançou em ${k=='m'?'Magia':k=='d'?'Defesa':HER[S.voc]==1?'Distância':'Combate'}: ${s[0]}!`,'good');dirty=1}s[2]=need()}
const xpX=()=>S.x50?50:S.x10?10:S.x2?2:1; // os passes de xp não multiplicam um ao outro: vale o maior
function gainXp(n){const a=lvOf(S.xp);S.xp=Math.min(xpFor(MAXLV),S.xp+n);const b=lvOf(S.xp);dirty=1;if(b>a){S.gems+=5*(b-a);calc();S.hp=ST.hp;S.mp=ST.mp;log(`Você subiu do nível ${a} para o nível ${b}!`,'good');if(a<EVONV3&&b>=EVONV3&&S.rc[0]==7)setTimeout(()=>{if(!playing)return;SFX.legend();log('A forma colossal foi liberada! Fale com o Mestre Aurion, na vila: você pode virar a Hidra Colossal de nove cabeças!','epic');big('HIDRA COLOSSAL liberada!','#ff5a1a')},1700);if(a<EVONV2&&b>=EVONV2&&RACAS[S.rc[0]].evo==1&&!S.evoN2)setTimeout(()=>{if(!playing)return;SFX.legend();log(`Última forma liberada! Fale com o Mestre Aurion, na vila: você pode virar ${RACAS[evo2De(S.rc[0])].n}. Toque em Seguir para ir até ele.`,'epic');big('Última forma liberada!','#7fd8ff')},1500);if(a<EVONV&&b>=EVONV&&!S.evoN&&!RACAS[S.rc[0]].evo)setTimeout(()=>{if(!playing)return;SFX.legend();log(`Evolução liberada! Fale com o Mestre Aurion, na vila: você pode virar ${RACAS[evoDe(S.rc[0]==2?2:0,S.voc)].n}. Toque em Seguir para ir até ele.`,'epic');big('Evolução liberada!','#7fd8ff')},2600);big(b>=MAXLV?'NÍVEL MÁXIMO!':`Nível ${b}!`,'#ffd84a');log(`Você ganhou ${3*(b-a)} pontos de status!`,'good');SFX.lvl();fx.push({t:now(),k:'ring',x:P.x,y:P.y});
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
function sopro(o,tri){const g=tri?1.55:1;if(tri){const D=o.d!=null?DIR[o.d]:[o.flip?1:-1,0];for(const k of[-1,1])fx.push({t:now()+90,k:'sopro',g,x:o.x-D[1]*k*.8,y:o.y+D[0]*k*.8-.5,dx:D[0]-D[1]*k*.28,dy:D[1]+D[0]*k*.28})}const t=now(),D=o.d!=null?DIR[o.d]:[o.flip?1:-1,0];fx.push({t,k:'sopro',g,x:o.x,y:o.y,dx:D[0],dy:D[1]});SFX.fire();for(let i=0;i<9;i++)setTimeout(()=>puffs(o.x+D[0]*(1+i*.55),o.y+D[1]*(1+i*.55)-.3,7,['#fff2a8','#ffb020','#ff5a1a','#c01515'],1.6,1.7),i*55)}
function playFx(k,x,y,tx,ty,e,r){if(Math.abs(x-P.x)>16||Math.abs(y-P.y)>14)return;const t=now();if(!EL[e])e='fisico';
 if(k==1){const D=Math.hypot(tx-x,ty-y);fx.push({t,k:'proj',x,y,tx,ty,e,dur:60+D*45});fx.push({t:t+60+D*45,k:'hit',x:tx,y:ty,e})}
 else if(k==2){for(const[a,b]of area(tx,ty,clamp(r|0,1,8)))fx.push({t:t+Math.hypot(a-tx,b-ty)*50,k:'hit',x:a,y:b,e});(r>4&&k==2?SFX.boom():SFX.el(e))}
 else if(k==3){for(const[a,b,i]of wave(x,y,clamp(r>>4,0,3),clamp(r&15,1,9)))fx.push({t:t+i*60,k:'hit',x:a,y:b,e});(r>4&&k==2?SFX.boom():SFX.el(e))}
 else if(k==4){fx.push({t,k:'heal',x:tx,y:ty});SFX.heal()}
 else fx.push({t,k:'hit',x:tx,y:ty,e:'fisico'},{t,k:'slash',x,y,dx:tx-x,dy:ty-y})}
// ---------- criaturas
const MB=SPAWN.map(([k,x,y,nt],id)=>({id,k,nt,hx:x,hy:y,reg:regOf(x,y),x,y,fx:x,fy:y,t0:0,dur:1,hp:MON[k].hp,dead:nt?1:0,mv:0,atk:0,ratk:0,by:{},flash:0,lunge:0,flip:0,own:0,lx:0,ly:0}));
let NEAR=[],nearT=0;
const nearM=()=>{const t=now();if(t-nearT>400||t<nearT){nearT=t;const r=regOf(P.x,P.y);NEAR=MB.filter(m=>m.reg==r&&Math.max(Math.abs(m.x-P.x),Math.abs(m.y-P.y))<48)}return NEAR};
const occ=(x,y,me)=>nearM().some(m=>m!=me&&!m.dead&&m.x==x&&m.y==y);
const free=(x,y)=>!blockedT(x,y)&&!occ(x,y);
// colisão: bicho grande ocupa o lugar dele. Nunca prende ninguém: dá para sair de cima, e quem insiste 1 segundo empurra e passa
const GRANDE=new Set(['bear','pbear','hydra','sphinx','fgiant','firg','idrag','drag','gdrag','sdrag','demon','ibeast','escor','naga','orck','anub','fiend']),grande=m=>!m.isP&&(MON[m.k].boss||GRANDE.has(MON[m.k].sp_||m.k)),solido=(x,y)=>!P.voa&&!(x==P.x&&y==P.y)&&nearM().some(m=>!m.dead&&m.x==x&&m.y==y&&grande(m)),passaL=(x,y)=>passa(x,y)&&!solido(x,y);
const safe=o=>inTown(o.x,o.y);
function moveM(m,x,y){m.fx=m.x;m.fy=m.y;m.x=x;m.y=y;m.t0=now();m.dur=MON[m.k].sp*(x!=m.fx&&y!=m.fy?1.4:1);if(x!=m.fx)m.flip=x>m.fx}
function bfs(sx,sy,gx,gy,R,adj,block){ // caminho mais curto em volta
 const w=R*2+1,pr=new Int32Array(w*w).fill(-1),q=[[sx,sy]],ix=(x,y)=>(y-sy+R)*w+x-sx+R;pr[ix(sx,sy)]=-2;
 for(let n=0;n<q.length;n++){const[x,y]=q[n];if(adj?Math.max(Math.abs(x-gx),Math.abs(y-gy))<=adj&&(adj==1||los(x,y,gx,gy)):x==gx&&y==gy){const p=[];let c=ix(x,y);while(pr[c]!=-2){p.push([c%w-R+sx,(c/w|0)-R+sy]);c=pr[c]}return p.reverse()}
  for(const[a,b]of[[0,-1],[1,0],[0,1],[-1,0],[1,-1],[1,1],[-1,1],[-1,-1]]){const u=x+a,v=y+b;if(Math.abs(u-sx)>R||Math.abs(v-sy)>R)continue;const i=ix(u,v);if(pr[i]!=-1||block(u,v)||(a&&b&&blockedT(x+a,y)&&blockedT(x,y+b)))continue;pr[i]=ix(x,y);q.push([u,v])}}return null}
function los(x,y,u,v){const n=Math.max(Math.abs(u-x),Math.abs(v-y));for(let i=1;i<n;i++)if(sightT(Math.round(x+(u-x)*i/n),Math.round(y+(v-y)*i/n)))return false;return true}
const DGR=REG.findIndex(r=>r.dg),DG={on:false,key:'',id:0,ba:[],t0:0,fim:0};
const priv=()=>{const r=REG[regOf(P.x,P.y)];return r&&r.priv||''},others=()=>priv()?[]:Object.values(peers).filter(p=>p.ok&&!p.z&&!p.iv&&p.hp>0);
function ownerOf(m){let best='me',id=myPeer||'~',ok=regOf(P.x,P.y)==m.reg&&Math.max(Math.abs(P.x-m.hx),Math.abs(P.y-m.hy))<=18&&!document.hidden;if(!ok){best=null;id='~~'}
 for(const p of others())if(p.reg==m.reg&&Math.max(Math.abs(p.x-m.hx),Math.abs(p.y-m.hy))<=18&&p.peer<id){best=p.peer;id=p.peer}return best}
const CERCO={};
function thinkMobs(){for(const k in CERCO)delete CERCO[k];const t=now(),reg=regOf(P.x,P.y),oth=others();
 for(const m of MB){if(m.reg!=reg||Math.max(Math.abs(P.x-m.hx),Math.abs(P.y-m.hy))>19)continue;const M=MON[m.k];m.own=ownerOf(m);
  if(m.dead){if(t>m.dead&&(!m.nt||noite())&&(m.own=='me'||m.own==null)){m.dead=0;m.hp=M.hp;m.x=m.fx=m.hx;m.y=m.fy=m.hy;m.by={};m.born=t;fx.push({t,k:'puff',x:m.x,y:m.y})}continue}
  if(m.own!='me'||t<m.t0+m.dur)continue;
  let tg=null,bd=99;const R=M.boss?9:7;
  if(S.hp>0&&playing&&!safe(P)&&!(P.buff.inv>t)){bd=dist(m,P);tg=P}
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
function step(m){const far=Math.max(Math.abs(m.x-m.hx),Math.abs(m.y-m.hy))>4;const[a,b]=far?[Math.sign(m.hx-m.x),Math.sign(m.hy-m.y)]:DIR[Math.random()*4|0],x=m.x+a,y=m.y+b;if(free(x,y)&&!inTown(x,y)&&!PORT[I(x,y)]&&!(grande(m)&&x==P.x&&y==P.y))moveM(m,x,y)}
function hitP(m,tg,d,e){if(Math.random()<.3)voz(m,.5);const r=e!='fisico'||dist(m,tg)>1;m.far=r;lungeAt(m,tg);if(r)playFx(1,m.x,m.y,tg.x,tg.y,e);
 if(tg==P)setTimeout(()=>hurt(Math.round(d*fraco(m)),MON[m.k].n,e,MON[m.k].lv),r?60+dist(m,tg)*45:60);ring('a',[m.id,tg==P?myPeer:tg.peer,d,e])}
function lungeAt(o,t){o.lunge=now();o.lx=Math.sign(t.x-o.x);o.ly=Math.sign(t.y-o.y);if(o.lx)o.flip=o.lx>0}
function hurt(d,from,e,ml=1,pv=0){if(!playing||S.hp<=0||safe(P)&&!(pv&&DU))return;if(intocavel()){float(P.x,P.y,'Esquivou!','#bfe6ff');return}if(from==MON.mundo.n)return munFere(e);if(e=='fisico'){if(Math.random()*100<12+ST.def*.55)d=Math.max(0,d-ST.def*.9);skill('d',1)}
 const K=Math.max(100,ml*1.6);d=Math.round(d*K/(K+ST.arm*1.5+S.sk.d[0]*.6)*(S.voc==8?.85:1)*(P.buff.esc>now()?.5:1));if(d<=0){fx.push({t:now(),k:'block',x:P.x,y:P.y});SFX.block();return}
 if(d>=1&&P.buff.mana>now()){const u=Math.min(S.mp,d);S.mp-=u;d-=u;if(u)float(P.x,P.y,'-'+u,'#6aa8ff')}
 if(d>0){S.hp-=d;P.flash=now();float(P.x,P.y,'-'+d,'#ff4b3e');SFX.hurt()}dirty=1;if(S.hp<=0)die(from,pv)}
function die(from,pv){if(pv&&duSalva())return;if(pv&&P.pvBy){S.st.pvd=(S.st.pvd||0)+1;honra(-4)}if(pv&&P.pvBy)ring('u',[P.pvBy.peer]);S.hp=0;SFX.die();target=null;path=null;const l=lvOf(S.xp),loss=pv||priv()||DG.on?0:Math.min(S.xp-xpFor(l),Math.round((xpFor(l+1)-xpFor(l))*.1));S.xp-=loss;log(`Você foi derrotado por ${from}. Perdeu ${loss} de experiência.`,'bad');
 $('#dead b').textContent=from;$('#dead i').textContent=loss;$('#dead').hidden=false;save(true)}
function respawn(){P.prot=now()+5000;calc();S.hp=ST.hp;S.mp=ST.mp;tp(60,62);$('#dead').hidden=true}
function tp(x,y){nearT=0;setTimeout(()=>estChega(P,S&&S.es&&S.es.on.c),0);P.x=P.fx=x;P.y=P.fy=y;P.dur=1;path=null;target=null;fx.push({t:now(),k:'puff',x,y});reveal();const r=regOf(x,y);if(!REG[r].priv&&!REG[r].dg&&!S.vis.includes(r)){S.vis.push(r);log(`Você descobriu: ${REG[r].n}! `,'good')}big(REG[r].n,'#fff');dirty=1;save()}
function dmgMob(m,d,e){if(m.dead)return;if(m.isP)return dmgPl(m,d,e);const kb=S.kills[m.k]||0;d*=1+(kb>=500?.1:kb>=100?.06:kb>=25?.03:0);d*=ST.dmg||1;d*=passiva(m)*comboB();if(P.buff.dmg>now())d*=1.35;let cr=Math.random()*100<ST.crit;if(cr)d*=1.8;d=Math.max(1,Math.round(d));if(m.k=='mundo')d=munDano(d);
 comboMais();setTimeout(()=>efeito(m,d,e));m.flash=now();puffs(m.x,m.y,cr?10:4,EL[e][0],cr?1.8:1);if(cr)shake=now()+110;float(m.x,m.y,d+(cr?'!':''),cr?'#ffe14a':EL[e][0]);cr?SFX.crit():SFX.hit();if(m.own=='me'||!m.own){m.by.me=1;m.hp-=d;if(m.hp<=0)killM(m)}else{m.hp=Math.max(1,m.hp-d);ring('h',[m.id,d])}}
function killM(m){const by=Object.keys(m.by);deadM(m);if(m.by.me)estMata(m,S.es&&S.es.on.g);ring('k',[m.id,by.map(p=>p=='me'?myPeer:p)]);if(m.by.me||by.some(k=>peers[k]&&ptXp(peers[k]))&&m.reg==regOf(P.x,P.y)&&dist(m,P)<30)reward(m,by.filter(k=>peers[k]))}
function deadM(m){if(m.dead)return;m.hp=0;m.dead=m.tw||m.dg?Infinity:now()+(MON[m.k].boss?240000:rnd(22000,38000));voz(m,.7);fx.push({t:now(),k:'corpse',x:m.x,y:m.y,s:m.k,f:m.flip,b:MON[m.k].boss});puffs(m.x,m.y,MON[m.k].boss?50:16,['#fff','#c9c2b2','#8b8577'],1.6);if(MON[m.k].boss)shake=now()+700;if(target==m)target=null}
// loot: quanto mais tempo sem equipamento, maior a chance; na 9ª criatura vem com certeza
function roll(M){const bag=[],r=Math.random,big_=M.lv>=30;
 if(r()<.3)bag.push({i:big_&&r()<.6?'hp2':'hp',q:1+(r()*3|0)});if(r()<.3)bag.push({i:big_&&r()<.6?'mp2':'mp',q:1+(r()*3|0)});if(M.food&&r()<.6)bag.push({i:M.food,q:1});if(M.boss||r()<.06)bag.push({i:'gem',q:M.boss?6:1});if(r()<(M.boss?1:.006))bag.push({i:'xpot',q:1});if(r()<.015)bag.push({i:'scroll',q:1});
 S.dry=(S.dry||0)+1;const ok=M.boss||S.dry>=9||r()<.3;if(!ok)return bag;S.dry=0;
 for(let n=M.boss?4:1;n--;){const all=Object.keys(ITEMS).filter(k=>ITEMS[k].s&&ITEMS[k].lv<=M.lv+5&&ITEMS[k].lv>=M.lv*.45-4),me=all.filter(k=>!ITEMS[k].v||ITEMS[k].v.includes(S.voc)),l=me.length&&r()<.85?me:all;if(l.length){const q=r()*(M.boss?.25:1);bag.push({i:l[r()*l.length|0],r:q<.025?3:q<.12?2:q<.42?1:0,u:0})}}return bag}
function reward(m,by=[]){sgMata(m);const OU=avMata(m);if(m.tw)return twMata(m);gwPonto(m.k=='mundo'||MON[m.k].boss?GWP.chefe:GWP.monstro);if(m.k=='mundo'){petMata(m);return munPremio()}histKill(m.k);petMata(m);botKill();const M=MON[m.k],gp=mates().filter(p=>ptXp(p)&&p.reg==m.reg&&dist(p,m)<30).length,mult=(P.buff.xp>now()?1.5:1)*xpX()*(1+gp*.15)*(1+petB('xp'))*(S.rc&&S.rc[0]==0?1.1:1),x=ptForte(by)?0:Math.round(M.xp*RATE*mult*(OU?5:1));if(x)float(m.x,m.y-.5,'+'+x+' xp','#fff');else if(now()-(PT.av||0)>30000){PT.av=now();log(`Sem XP: seu amigo do grupo está mais de ${PTDIF} níveis acima de você.`,'warn')}S.kills[m.k]=(S.kills[m.k]||0)+1;const gm=M.boss?40+Math.min(M.lv,260):Math.random()<.12?1+Math.floor(Math.sqrt(M.lv)/2):0;if(gm){S.gems+=gm;log(`Você achou ${gm} ${gm>1?'gemas':'gema'}!`,'epic');fx.push({t:now()+220,k:'item',i:'i_gema',c:'#ff5ad0',x:m.x,y:m.y,dx:.3,dy:.2})}const kb=S.kills[m.k];if(kb==25||kb==100||kb==500)log(`Bestiário: ${kb}x ${M.n}! Dano extra contra essa criatura.`,'good');
 const g=Math.round(M.g*rnd(.5,1.5)*2*(1+petB('ouro'))*(OU?5:1)*(horaOuro()?2:1));S.gold+=g;const L=roll(M);if(M.boss&&SECR[m.k]&&!L.some(i=>i.i[0]=='p')){S.pg=(S.pg||0)+1;if(S.pg>=4||Math.random()<.35){S.pg=0;L.unshift({i:'perg_'+m.k,q:1});big('Pergaminho secreto!','#ff5ad0')}}const names=[g+' de ouro'];fx.push({t:now()+120,k:'item',i:'i_gold',x:m.x,y:m.y,dx:rnd(-.5,.5),dy:rnd(-.2,.5)});for(const it of L){fx.push({t:now()+180,k:'item',i:ITEMS[it.i].ic||'i_'+ITEMS[it.i].i,c:it.r?RAR[it.r].c:'',x:m.x,y:m.y,dx:rnd(-.9,.9),dy:rnd(-.3,.8)});give(it);const R=RAR[it.r||0];names.push((it.q>1?it.q+'x ':'')+ITEMS[it.i].n+(it.r?` (${R.n})`:''));if(it.r>=1){fx.push({t:now(),k:'beam',x:m.x,y:m.y,c:R.c});if(it.r>=3)SFX.legend();if(it.r>=2){big(`${ITEMS[it.i].n} ${R.n}!`,R.c);SFX.rare()}}}
 log(`Loot de ${M.n}: ${names.join(', ')}`,L.some(i=>i.r>=2)?'epic':L.some(i=>i.r)?'rare':'loot');SFX.coin();
 const Q=S.st;Q.kills=(Q.kills||0)+1;if(M.boss)Q.boss=(Q.boss||0)+1;Q.ouro=(Q.ouro||0)+g;for(const it of L){if(it.r>=1)Q.raro=(Q.raro||0)+1;if(it.r>=3)Q.lend=(Q.lend||0)+1}
 for(const id in S.task){const T_=MISSI[id];if(!T_||!missOk(T_,m)||S.task[id]>=T_.q)continue;if(++S.task[id]>=T_.q){log(`Missão completa: ${missN(T_)}! Fale com a Capitã Bruna.`,'good');big('Missão completa!','#7de03a')}}
 gainXp(x);dirty=1}
// ---------- ataque e magias
const HM={id:null,on:false,t:0};const manual=()=>held.size>0||HM.on;
function wdmg(){const l=ST.lv,sk=magico(S.voc)?ST.ml*1.6+8:S.sk.a[0];return(ST.atk*.85+sk*ST.atk*.032+l*.5+ST.fo)*rnd(.45,1)}
const sdmg=k=>(ST.lv*1+(magico(S.voc)?ST.ml*2.2:S.sk.a[0]*1)+ST.atk*.9+ST.in)*k*rnd(.8,1.15);
function autoAtk(){if(!target||S.hp<=0)return;const m=target;if(m.dead||m.reg!=regOf(P.x,P.y)||dist(P,m)>14){target=null;dirty=1;return}
 const t=now();if(t<P.atk||safe(P)&&!(m.isP&&emDuelo(m)))return;const D=dist(P,m);if(D>ST.rng||(D>1&&!los(P.x,P.y,m.x,m.y)))return;P.atk=t+1000/(ST.as||1);const d=wdmg(),r=ST.rng>1;P.far=r;lungeAt(P,m);face(m);if(magico(S.voc))P.castT=t-60;
 if(r){playFx(1,P.x,P.y,m.x,m.y,ST.el);ring('e',[1,P.x,P.y,m.x,m.y,ST.el,0]);(magico(S.voc)?SFX.el(ST.el):SFX.arrow());setTimeout(()=>dmgMob(m,d,ST.el),60+D*45)}else{ring('e',[0,P.x,P.y,m.x,m.y,'fisico',0]);SFX.swing();setTimeout(()=>{playFx(0,P.x,P.y,m.x,m.y,'fisico');dmgMob(m,d,'fisico')},130)}
 if(magico(S.voc))skill('m',4);else skill('a',1)}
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
 else if(target&&S.bot&&S.botOn&&!target.dead&&!P.solto){const D=dist(P,target),R=ST.rng>1?ST.rng-1:1;if(D>R||(D>1&&!los(P.x,P.y,target.x,target.y))){const p=bfs(P.x,P.y,target.x,target.y,12,R,(x,y)=>P.voa?!ceu(x,y):!passaL(x,y)||!!PORT[I(x,y)])||bfs(P.x,P.y,target.x,target.y,12,R,(x,y)=>P.voa?!ceu(x,y):!passa(x,y)||!!PORT[I(x,y)]);if(p&&p.length)d=[p[0][0]-P.x,p[0][1]-P.y]}}
 if(!d||(!d[0]&&!d[1])){P.emp=0;return}
 // no caminho automático, desvia do bicho que entrou na frente; se não tiver outro jeito, passa
 if(!held.size&&path&&Math.abs(d[0])<2&&Math.abs(d[1])<2&&solido(P.x+d[0],P.y+d[1])){const f=path.length?path[path.length-1]:null,p=f&&bfs(P.x,P.y,f[0],f[1],22,0,(a,b)=>!passaL(a,b)||!!PORT[I(a,b)]&&!(a==f[0]&&b==f[1]));if(p&&p.length){path=p;const n=path.shift();d=[n[0]-P.x,n[1]-P.y]}}
 let barra=false;if(held.size&&!P.voa){barra=[[d[0],d[1]],d[0]&&d[1]?[d[0],0]:0,d[0]&&d[1]?[0,d[1]]:0].some(q=>q&&solido(P.x+q[0],P.y+q[1]));if(!barra)P.emp=0;else{P.emp=P.emp||t;if(t-P.emp>1000)barra=false}}
 const ok=(a,b)=>P.voa?ceu(P.x+a,P.y+b):passa(P.x+a,P.y+b)&&!(barra&&solido(P.x+a,P.y+b));let[a,b]=d;if(Math.abs(a)>1||Math.abs(b)>1){path=null;return}if(!ok(a,b)){if(a&&b&&ok(a,0))b=0;else if(a&&b&&ok(0,b))a=0;else{P.d=a?(a>0?1:3):(b>0?2:0);if(held.size&&!P.voa){const m=MB.find(m=>!m.dead&&m.x==P.x+a&&m.y==P.y+b);if(m&&!target)setTarget(m)}return}}
 P.d=a?(a>0?1:3):(b>0?2:0);if(a)P.flip=a>0;if(S.skin=='ouro')puffs(P.x,P.y,3,['#fff2a8','#ffc21e'],.5,.8);P.fx=P.x;P.fy=P.y;P.x+=a;P.y+=b;if(nada_(S.rc[0])&&naAgua(P)!=naAgua({x:P.fx,y:P.fy})){calc();puffs(P.x,P.y+.3,14,['#9fe0ff','#fff','#58b8ff'],1.4,1.3)}P.t0=t-Math.min(45,t-(P.t0+P.dur));P.dur=ST.step*(a&&b?1.35:1)*(P.voa?VOO:1);if(P.voa)puffs(P.fx,P.fy-.2,2,S.skin=='dragao'?['#ff8a2b','#ffd84a']:['#fff2a8','#ffc21e'],.5,.9);else SFX.step();reveal();
 const po=!P.voa&&PORT[I(P.x,P.y)];if(po){P.lock=t+P.dur+60;setTimeout(()=>{SFX.portal();tp(po.x,po.y)},P.dur)}}
function goTo(x,y){if(regOf(x,y)!=regOf(P.x,P.y))return;const n=NPC.find(n=>n.x==x&&n.y==y&&visN(n));if(n){if(dist(n,P)<=3)return talk(n);path=bfs(P.x,P.y,x,y,22,2,(a,b)=>!passa(a,b));P.talk=n;return}P.talk=null;if(P.voa){path=ceu(x,y)?bfs(P.x,P.y,x,y,26,0,(a,b)=>!ceu(a,b)):null;if(path)fx.push({t:now(),k:'mark',x,y});return}path=bfs(P.x,P.y,x,y,22,0,(a,b)=>!passaL(a,b)||(!!PORT[I(a,b)]&&!(a==x&&b==y)))||bfs(P.x,P.y,x,y,22,0,(a,b)=>!passa(a,b)||(!!PORT[I(a,b)]&&!(a==x&&b==y)));if(!path)path=bfs(P.x,P.y,x,y,22,2,(a,b)=>!passa(a,b)||!!PORT[I(a,b)]);if(path){fx.push({t:now(),k:'mark',x,y})}}
// ---------- multijogador
let room=null,myPeer='',peers={},seq=Date.now()%1e6|0,rings={a:[],h:[],k:[],e:[],c:[],b:[],t:[],q:[],u:[],w:[],j:[],g:[]},online=false;
function ring(k,v){if(!room||'ahke'.includes(k)&&priv())return;const t=now();rings[k].push([++seq,...v]);rings[k].t=t;const cap=k=='c'?4:k=='e'?6:14;while(rings[k].length>cap)rings[k].shift()}
const okSkin=k=>typeof k=='string'&&Object.hasOwn(SKINS,k)?k:'';
const outfit=()=>['cabeça','corpo','escudo','arma','pernas','pés'].map(s=>S.eq[s]?S.eq[s].i:'');
function sendMe(){if(!room||!S||!playing)return;const ms=[];for(const m of MB)if(m.own=='me'&&!m.tw&&Math.max(Math.abs(P.x-m.hx),Math.abs(P.y-m.hy))<=19&&(m.wake||m.dead)&&ms.length<44)ms.push([m.id,m.x,m.y,m.dead?0:Math.max(1,Math.round(m.hp))]);
 const o={v:1,n:S.n,vo:S.voc,sx:S.sex,hr:S.hair,l:ST.lv,x:P.x,y:P.y,d:P.d,hp:S.hp<=0?0:Math.max(1,Math.round(S.hp/ST.hp*100)),o:outfit(),ro:okSkin(S.skin),au:S.aura|0,ti:S.hist&&S.hist.fim?1:0,pe:S.pet||'',pl:S.pet?nvPet(S.pet):0,rc:S.rc,gu:minhaG(),fy:P.voa?1:0,mo:S.av&&S.av.m||'',dg:DG.on?DG.key:'',es:esMeu(),tr:S.av&&S.av.tw||0,pt:PT.id,pv:S.pvp?1:0,ho:S.st.honra|0,sl:(S.sell||[]).slice(0,20).map(l=>[l.id,l.it.i,l.it.q||1,l.it.r||0,l.it.u||0,l.p]),iv:P.buff.inv>now()?1:0,z:document.hidden?1:0,m:ms,s:Math.round(P.dur)};for(const k in rings)o[k]=rings[k].slice();
 room.presence(o).catch(()=>{if(ms.length){o.m=ms.slice(0,20);o.a=o.a.slice(-6);room.presence(o).catch(()=>{})}})}
const num=(v,a,b,d=0)=>Number.isFinite(v)?clamp(v,a,b):d;
function onPeers(ch){const seen=new Set();for(const q of ch.peers){if(q.sameTab){myPeer=q.peer;continue}if(q.kind!='viewer')continue;const d=q.presence;if(!d||d.v!==1)continue;seen.add(q.peer);let p=peers[q.peer];const x=num(d.x,0,W-1)|0,y=num(d.y,0,H-1)|0;
  if(!p){p=peers[q.peer]={peer:q.peer,ok:1,x,y,fx:x,fy:y,t0:0,dur:1,sq:0,raw:null};for(const k in rings)for(const r of Array.isArray(d[k])?d[k]:[])if(Array.isArray(r))p.sq=Math.max(p.sq,num(r[0],0,1e9));log(`${String(d.n||'Alguém').slice(0,16)} entrou no jogo.`,'net')}
  if(p.raw===d)continue;p.raw=d;p.n=String(d.n||'Alguém').slice(0,16);p.vo=num(d.vo,0,VOC.length-1)|0;p.l=num(d.l,1,MAXLV,1)|0;p.hp=num(d.hp,0,100);p.z=!!d.z;p.iv=!!d.iv;p.ho=num(d.ho,0,1e6)|0;p.sex=d.sx?1:0;p.hair=okCab(d.hr);p.o=(Array.isArray(d.o)?d.o:[]).slice(0,6).map(k=>typeof k=='string'&&Object.hasOwn(ITEMS,k)?k:'');p.d=num(d.d,0,3)|0;p.ro=okSkin(d.ro);p.isP=1;p.au=AURAS[d.au]?d.au:0;p.ti=!!d.ti;p.pe=okPet(d.pe);p.rc=okRc(d.rc);p.gu=okGu(d.gu);p.pl=num(d.pl,1,100,1)|0;p.mo=okMo(d.mo);p.tr=num(d.tr,0,9999)|0;p.dg=typeof d.dg=='string'?d.dg.slice(0,40):'';esPeer(p,d.es);if(!!d.fy!=!!p.voa){p.voa=d.fy?1:0;p.vt=now()}p.pt=typeof d.pt=='string'?d.pt.slice(0,12):'';p.pv=!!d.pv;p.dead=!(p.hp>0);p.sl=(Array.isArray(d.sl)?d.sl:[]).slice(0,20).filter(r=>Array.isArray(r)&&typeof r[1]=='string'&&(Object.hasOwn(ITEMS,r[1])||bem(r[1]))).map(r=>r[1][0]=='$'?{id:num(r[0],0,1e9)|0,it:{i:r[1],q:r[1]=='$ouro'?Math.floor(num(r[2],1,1e15,1)):1,u:num(r[4],0,100)|0},p:Math.floor(num(r[5],1,1e12,1))}:({id:num(r[0],0,1e9)|0,it:{i:r[1],q:ITEMS[r[1]].st?num(r[2],1,9999,1)|0:1,r:ITEMS[r[1]].s?num(r[3],0,3)|0:0,u:ITEMS[r[1]].s?num(r[4],0,10)|0:0},p:Math.floor(num(r[5],1,1e12,1))}));
  if(x!=p.x||y!=p.y){const far=Math.max(Math.abs(x-p.x),Math.abs(y-p.y))>(d.fy?18:8),dq=Math.max(Math.abs(x-p.x),Math.abs(y-p.y));p.fx=far?x:p.x;p.fy=far?y:p.y;if(x!=p.x)p.flip=x>p.x;p.x=x;p.y=y;if(far)estChega(p,p.es&&p.es.c);p.t0=now();p.dur=far?1:clamp(num(d.s,50,500,260)*dq,120,480)}p.reg=regOf(x,y);if(p.reg==DGR&&p.dg!=DG.key)p.reg=-1;const fora=p.reg<0;
  if(Array.isArray(d.m))for(const r of d.m.slice(0,60)){if(!Array.isArray(r))continue;const m=MB[r[0]];if(!m||m.tw||m.dg&&fora||m.own=='me'||ownerOf(m)!=p.peer)continue;const X=num(r[1],0,W-1)|0,Y=num(r[2],0,H-1)|0,h=num(r[3],0,MON[m.k].hp);if(!h){deadM(m);continue}if(m.dead){m.dead=0;m.x=m.fx=X;m.y=m.fy=Y}m.hp=h;if(X!=m.x||Y!=m.y){if(Math.max(Math.abs(X-m.x),Math.abs(Y-m.y))>3){m.x=m.fx=X;m.y=m.fy=Y}else moveM(m,X,Y)}}
  let mx=p.sq;const ev=k=>(Array.isArray(d[k])?d[k]:[]).filter(r=>{if(!Array.isArray(r)||!(r[0]>p.sq))return false;mx=Math.max(mx,num(r[0],0,1e9));return true});
  for(const r of ev('h')){const m=MB[r[1]],v=num(r[2],1,m&&m.k=='mundo'?80:1e8);if(m&&!m.dead&&!m.tw&&!(m.dg&&fora)&&ownerOf(m)=='me'){m.by[p.peer]=1;m.hp-=v;m.flash=now();m.wake=1;float(m.x,m.y,Math.round(v),'#c9c2b2');if(m.hp<=0)killM(m)}}
  for(const r of ev('k')){const m=MB[r[1]];if(m&&!m.tw&&!(m.dg&&fora)){const w=!m.dead||m.own!='me';if(!m.dead)estMata(m,p.es&&p.es.g);deadM(m);if(w&&Array.isArray(r[2])&&playing&&(r[2].includes(myPeer)&&dist(m,P)<16||r[2].some(x=>typeof x=='string'&&Object.hasOwn(peers,x)&&ptXp(peers[x]))&&m.reg==regOf(P.x,P.y)&&dist(m,P)<30))reward(m,r[2].filter(x=>typeof x=='string'&&Object.hasOwn(peers,x)))}}
  for(const r of ev('a')){const m=MB[r[1]];if(!m||m.tw||m.dg&&fora)continue;const e=EL[r[4]]?r[4]:'fisico',tg=r[2]==myPeer?P:peers[r[2]];if(!tg)continue;lungeAt(m,tg);if(e!='fisico')playFx(1,m.x,m.y,tg.x,tg.y,e);if(tg==P&&dist(m,P)<12)hurt(num(r[3],0,MON[m.k].r?Math.max(MON[m.k].dm,MON[m.k].r[1]):MON[m.k].dm),MON[m.k].n,e,MON[m.k].lv)}
  for(const r of ev('e')){const a=r.slice(2,6).map(v=>num(v,0,H)|0);if(r[1]==5){if(playing&&S.hp>0&&dist(p,P)<=3&&S.hp<ST.hp){const h=num(r[7],0,30000)|0;S.hp=Math.min(ST.hp,S.hp+h);float(P.x,P.y,'+'+h,'#6dff7a');dirty=1}continue}playFx(num(r[1],0,4)|0,...a,r[6],num(r[7],0,80)|0);p.far=ITEMS[p.o[3]]&&ITEMS[p.o[3]].rng>1;if(r[1]==3&&EHC(p.rc)&&num(r[7],0,80)%16>=12)fogao(p);else if(r[1]==3&&r[6]=='fogo'&&(p.ro=='dragao'||p.rc&&(p.rc[0]==3||p.rc[0]==7)))sopro(p,p.rc&&p.rc[0]==7);if(r[1]<2)lungeAt(p,{x:a[2],y:a[3]});else glow(p,r[6])}
  for(const r of ev('q'))if(r[1]==myPeer)hitByPl(p,num(r[2],0,1e8),EL[r[3]]?r[3]:'fisico');
  for(const r of ev('u'))if(r[1]==myPeer&&playing){S.st.pvp=(S.st.pvp||0)+1;log(`Você derrotou ${p.n} no PvP!`,'epic');honra(12+(p.l>ST.lv?6:0),p.peer);if(S.hp>0)ring('c',[`derrotou ${p.n} no PvP!`]);big('Vitória!','#ff5a4a');SFX.legend();if(target==p)target=null}
  for(const r of ev('j'))if(r[1]==myPeer&&playing)duMsg(p,String(r[2]));
  for(const r of ev('w'))if(r[1]==myPeer&&playing)invited(p,String(r[2]));
  for(const r of ev('b'))if(r[1]==myPeer&&playing)sold(p,num(r[2],0,1e9)|0,Math.floor(num(r[3],0,1e12)));
  for(const r of ev('t'))if(r[1]==myPeer&&playing)bought(p,num(r[2],0,1e9)|0,r[3]===1);
  for(const r of ev('g'))gVem(p,r);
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
 const dot=(x,y,c,s=z+1)=>{g.fillStyle='#000';g.fillRect((x-ox)*z-1,(y-oy)*z-1,s+2,s+2);g.fillStyle=c;g.fillRect((x-ox)*z,(y-oy)*z,s,s)};for(const n of NPC)if(n.t!='oculto')dot(n.x,n.y,'#ffe14a',z);avMini(dot);for(const k in peers)dot(peers[k].x,peers[k].y,inPt(peers[k])?'#7de03a':'#5fe0ff');dot(P.x,P.y,'#fff');g.restore()}
// ---------- desenho
const spr=(k)=>{const i=ATLAS[k];return[i%24*32,(i/24|0)*32]};
// ---------- poses: cada quadro é montado a partir do sprite e guardado
const PW=52,PH=46,FX=26,FY=42;let cache=new Map();
const mk=(w=32,h=32)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const memo=(k,f)=>{let v=cache.get(k);if(!v){if(cache.size>1800)cache=new Map();cache.set(k,v=f())}return v};
// camadas em alta: junta em 32x32, suaviza em 4x (Scale2x duas vezes), ilumina e guarda em 2x com 4 linhas de folga em cima
const DX=2,TOPO=4,CAB=1;
// todo boneco ganha contorno preto, igual aos desenhos originais: por fora do corpo inteiro, sem borrar nada
const PRETO=0xff000000;function contorno(px,w,h){const o=new Uint32Array(px),A=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&px[y*w+x]>>>24>0&&(px[y*w+x]&0xffffff)>0x0;for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(px[y*w+x]>>>24)continue;if(A(x-1,y)||A(x+1,y)||A(x,y-1)||A(x,y+1))o[y*w+x]=PRETO}return o}
// armadura no dragão: o peito é recortado na forma do corpo dele, o elmo vai na cabeça e as botas nas patas de trás
const PEITO=[[14,19],[12,20],[12,21],[12,21],[13,21],[13,21],[13,21],[13,21],[13,21],[12,22],[11,22],[11,22],[11,22]];
function vesteDrg(g,k,onde){if(onde[0]=='F'||onde[0]=='H'){const F=+onde.slice(1)==2?DRC:FORMA[+onde.slice(1)],p=spr(k.split('>')[0]);if(!F||!p)return;g.save();g.imageSmoothingEnabled=false;if(onde[0]=='F'){const[x,y,w,h]=F.p;g.globalCompositeOperation='source-atop';const m=/robe/.test(k)&&F==DRC;g.drawImage(atlas,p[0]+10,p[1]+9,12,m?22:13,x,y,w,m?22:h)}else for(const[x,y,w]of F.h)g.drawImage(atlas,p[0]+9,p[1],14,9,x-w/2,y-w*.36,w,w*.64);g.restore();return}const tint=k.split('>')[1];k=k.split('>')[0];if(!(k in ATLAS))return;const p=spr(k),t=mk(),u=t.getContext('2d',{willReadFrequently:true});u.imageSmoothingEnabled=false;
 if(onde=='c'){u.drawImage(atlas,p[0]+10,p[1]+9,12,13,11,10,12,13);const q=mk(),z=q.getContext('2d');PEITO.forEach(([a,b],i)=>z.fillRect(a,10+i,b-a+1,1));u.globalCompositeOperation='destination-in';u.drawImage(q,0,0);u.globalCompositeOperation='destination-over';u.fillStyle='#000';PEITO.forEach(([a,b],i)=>{if(i>9)return;u.fillRect(a-1,10+i,1,1);u.fillRect(b+1,10+i,1,1)});g.drawImage(t,0,0)}
 else if(onde=='h'){u.translate(22.6,8.2);u.rotate(.3);u.drawImage(atlas,p[0]+9,p[1],14,9,-6.2,-7.2,12.5,8);g.drawImage(t,0,0)}
 else pinta(g,escala(corDe(k,20,12)),[[5,26,10,6],[21,26,10,6]],0,32)}
// ---------- cabelo, rosto e pele: tudo num número só (corte + cor*10 + rosto*1000 + pele*100000)
const cabDe=h=>[h%10,(h/10|0)%100,(h/1000|0)%100,(h/1e5|0)%10],cabNo=(e,c,f,p)=>e+c*10+f*1000+p*1e5,okCab=h=>{const[e,c,f,p]=cabDe(num(h,0,999999)|0);return cabNo(Math.min(e,4),CABCOR[c]?c:0,ROSTOS[f]?f:0,PELES[p]?p:0)};
// repinta os pontos do cabelo ou da pele que já estão no desenho
function tinge(u,tipo,n,ate,de=0){const im=u.getImageData(0,0,32,32),d=im.data;let mx=1;if(tipo=='H')for(let i=0;i<ate*128;i+=4)if(d[i+3]>200)mx=Math.max(mx,d[i]*.35+d[i+1]*.45+d[i+2]*.2);const T=tipo=='H'?CABCOR[n][1].map(hexN):0,P_=tipo=='P'?PELES[n][1]:0;
 for(let i=de*128;i<ate*128;i+=4){if(d[i+3]<200)continue;const a=d[i],b=d[i+1],c=d[i+2];if(T){const l=(a*.35+b*.45+c*.2)/mx;if(Math.max(a,b,c)<26)continue;const k=.25+Math.pow(l,1.5)*1.2,j=Math.min(1,k|0),f=k-j;for(let q=0;q<3;q++)d[i+q]=T[j][q]+(T[j+1][q]-T[j][q])*f}else if(a>c+25&&a>70&&c>b*.5&&b>c*.8)for(let q=0;q<3;q++)d[i+q]=Math.min(255,d[i+q]*P_[q])}u.putImageData(im,0,0)}
const rampaDe=k=>memo('r'+k,()=>{const c=mk(),u=c.getContext('2d',{willReadFrequently:true});u.drawImage(atlas,...spr(k),32,32,0,0,32,32);const d=u.getImageData(0,0,32,32).data,P=[];for(let i=0;i<d.length;i+=4)if(d[i+3]>200&&d[i]+d[i+1]+d[i+2]>50)P.push([d[i],d[i+1],d[i+2]]);P.sort((a,b)=>a[0]*.3+a[1]*.6+a[2]*.1-b[0]*.3-b[1]*.6-b[2]*.1);return{d,T:P.length?[.2,.4,.55,.7,.85].map(f=>P[Math.floor(P.length*f)]):null}});
function porTras(g,k,cab){const{d,T}=rampaDe(k);if(!T)return;const op=(x,y)=>x>=0&&x<32&&y>=0&&y<32&&d[(y*32+x)*4+3]>150,cor=(x,y)=>{const i=(y*32+x)*4;return op(x,y)&&d[i]+d[i+1]+d[i+2]>50},im=g.getImageData(0,0,32,32),o=im.data,poe=(x,y,t)=>{const i=(y*32+x)*4,c=T[clamp(Math.round(t),0,4)];if(o[i+3]<150)return;o[i]=c[0];o[i+1]=c[1];o[i+2]=c[2]};
 // capuz e elmo fecham atrás; a roupa perde o decote, o cinto e os botões da frente
 for(let y=cab?2:9;y<(cab?11:/robe/.test(k)?29:21);y++){let a=-1,b=-1;for(let x=cab?12:10;x<(cab?20:22);x++)if(cor(x,y)){if(a<0)a=x;b=x}if(a<0||b-a<(cab?3:4))continue;for(let x=a;x<=b;x++)poe(x,y,2.6-(x-a)/(b-a)*2+(((x*5+y*3)%7)-3)*.18-(cab?0:Math.abs(x-15.5)<.6?.9:0))}g.putImageData(im,0,0)}
const hexN=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
function rosto(g,f,cor){const im=g.getImageData(13,4,6,6),d=im.data,pele=(x,y)=>{const i=((y-4)*6+x-13)*4;return d[i+3]>200&&d[i]>70&&d[i]>d[i+2]+18},p=(x,y,c,sempre)=>{if(sempre||pele(x,y)){g.fillStyle=c;g.fillRect(x,y,1,1)}},R=ROSTOS[f][1]||{},b=CABCOR[cor][1]||['#3a1c08','#6a3410','#9a5a20'];
 for(const x of[14,16])p(x,6,R.olho||'#3a2018');if(R.barba)for(const[x,y]of R.barba)p(x,y,b[(x+y)%2?1:0],y>7);if(R.pts)for(const[x,y,c]of R.pts)p(x,y,c)}
const lay=L=>memo('L'+L.join(),()=>{const c=mk(),g=c.getContext('2d',{willReadFrequently:true});for(const l of L)if(l in ATLAS)g.drawImage(atlas,...spr(l),32,32,0,0,32,32);else if(l[0]=='&'){try{const[,k,n,ate]=l.split('&'),t=mk(),u=t.getContext('2d',{willReadFrequently:true}),[q,op]=k.split('~');u.drawImage(atlas,...spr(q),32,32,0,0,32,32);if(+n)tinge(u,q.startsWith('d_hair')?'H':'P',+n,+ate||32,op?8:0);if(+op)tinge(u,'H',+op,8);if(ate=='18')u.clearRect(0,18,32,q.includes('costas')?14:0);g.drawImage(t,0,0)}catch(e){}}else if(l[0]=='%'){try{const[,k,c]=l.split('%');porTras(g,k,+c)}catch(e){}}else if(l[0]=='!'){try{const[,a,b]=l.split('!');rosto(g,+a,+b)}catch(e){}}else if(l=='ouro!')pinta(g,OURO,[[0,0,32,32]],0,32);else if(l&&l.endsWith('$')){const t=mk(),u=t.getContext('2d',{willReadFrequently:true});u.drawImage(atlas,...spr(l.slice(0,-1)),32,32,0,0,32,32);pinta(u,OURO,[[0,0,32,32]],0,32);g.drawImage(t,0,0)}else if(l&&l.includes('@'))vesteDrg(g,...l.split('@'));else if(l&&l.endsWith('^')&&l.slice(0,-1)in ATLAS){const p=spr(l.slice(0,-1));g.drawImage(atlas,p[0],p[1],32,18,0,0,32,18)}else if(l&&l.includes('>')){const[k,cor]=l.split('>'),t=mk(),u=t.getContext('2d');u.drawImage(atlas,...spr(k),32,32,0,0,32,32);u.globalCompositeOperation='color';u.fillStyle=cor;u.fillRect(0,0,32,32);u.globalCompositeOperation='destination-in';u.drawImage(atlas,...spr(k),32,32,0,0,32,32);g.drawImage(t,0,0)}else if(l&&l[0]=='#'){g.globalCompositeOperation='source-atop';g.globalAlpha=.34;g.fillStyle=l;g.fillRect(0,0,32,32);g.globalAlpha=1;g.globalCompositeOperation='source-over'}
 // o desenho do dragão olha para a direita; aqui ele vira para o lado dos outros
 if((L[0]||'').startsWith('d_drg')){const t=mk(),u=t.getContext('2d');u.translate(32,0);u.scale(-1,1);u.drawImage(c,0,0);g.clearRect(0,0,32,32);g.drawImage(t,0,0)}
 // folga de 1 ponto em volta para o contorno não ser cortado na borda
 const f=mk(32,32+TOPO),v=f.getContext('2d',{willReadFrequently:true});v.drawImage(c,0,TOPO);const o=mk(32*DX,(32+TOPO)*DX),h=o.getContext('2d');h.imageSmoothingEnabled=false;
 try{const im=v.getImageData(0,0,32,32+TOPO),px=new Uint32Array(im.data.buffer);for(let i=0;i<px.length;i++)if((px[i]>>>24)<110)px[i]=0;else px[i]|=PRETO;px.set(contorno(px,32,32+TOPO));
  v.putImageData(im,0,0);o.px=px;o.pw=32;o.ph=32+TOPO;o.pt=TOPO}catch(e){}
 h.drawImage(f,0,0,32*DX,(32+TOPO)*DX);return o});
// ---------- animação: o desenho inteiro dobra como borracha. Nada é cortado: cada ponto da tela procura de onde veio no desenho
const ss=(a,b,x)=>{const t=x<=a?0:x>=b?1:(x-a)/(b-a);return t*t*(3-2*t)},curva=(T,i)=>{const n=T.length,k=Math.floor(i),f=i-k,a=T[Math.min(k,n-1)],b=k+1<n?T[k+1]:0;return a+(b-a)*(f*f*(3-2*f))};
// passo de verdade: metade do tempo o pé fica no chão e empurra, na outra metade ele levanta, dobra o joelho e vai para a frente (a frente é a esquerda)
const passoP=(p,A,L)=>{p-=Math.floor(p);if(p<.5)return[-A+p*4*A,0];const t=(p-.5)*2,e=t*t*(3-2*t);return[A-2*A*e,-Math.sin(t*Math.PI)*L]};
// ---------- estilo antigo: poucos quadros, tudo em ponto inteiro. Parado é parado; andando só mexem as pernas (e o corpo sobe 1 ponto no meio do passo); no golpe só a arma
const PASSO=[0,1,2,1,0,-1,-2,-1];
function campo(ty,kind,i,H=32,bk=false,sol=false){const fr=kind=='walkv',an=kind=='walk'||fr,vo=kind=='voo',k=H/32,tri=ty=='hid'||ty=='tent',G=ty=='drg'||tri,f=an?PASSO[(i|0)%8]:0,lado=Math.sign(f),n=Math.abs(f)/2,R=Math.round,
  lean=fr||bk?0:ty=='b'||ty=='s'?.05:G?.03:.1,bob=an&&n==1?-1:0,ph=i/8*Math.PI*2,S_=Math.sin(ph),bote=kind=='att'?[0,0,-3,-2,0][i|0]||0:0;
 return(x,Y)=>{const y=Y/k,c=x-15.5;let u=-(32-y)*lean,v=0;
  // inseto: as perninhas mexem alternadas, o corpo fica firme
  if(ty=='i'){if(!an)return[0,0];const w=Math.min(1,ss(3.5,9,Math.abs(c))+ss(18,24,y))*ss(8,13,y),l=c<0?1:-1;return[Math.sin(ph+y*.45)*1.7*w*l,Math.sin(ph+c*.55)*1.5*w-(Math.abs(Math.sin(ph))*.8)*(1-w)]}
  if(ty=='s')return[u+(an?R(Math.sin(y/4+ph)*1.6*(.35+.65*y/32)):0),0];
  if(ty=='f')return[u,(vo||an||kind=='idle'?Math.sin(i/(an||vo?8:4)*Math.PI*2):0)*Math.pow(Math.abs(c)/16,1.3)*4-1];
  const q=ss(19,27,y),q1=ss(19,21,y);v+=bob*(1-q1);
  if(an){
   if(ty=='b'||ty=='cen'){const z=ty=='b'?ss(8,13,x):1,p=[1,-1,1,-1][clamp((x-5)/5.5|0,0,3)]*lado*n;u-=p*1.8*q*z;v-=(p>0?1.8:0)*q*z}
   else if(ty=='tent')u+=R(Math.sin(ph-y*.7+x*.12)*2)*ss(21,31,y);
   else{const w=fr?ss(-.8,.8,c-(G?.5:0)):ss(-2.8,2.8,c-(G?.5:0)),L=ty=='r'?.55:1;
    // um pé levanta e passa, o outro fica no chão
    if(fr){const e=lado>0?1-w:lado<0?w:0;v-=e*n*(G?3:2.6)*L*q}
    else{const e=lado>0?1-w:w,D=G?3:lado>0?.7:2.3,ju=G?0:.9;u+=(w-(1-w))*(lado*n*D-ju)*L*q;v-=e*n*2.4*L*q}}}
  // armadura do Rei Sol: pés mais juntos também parado
  if(sol){const w=ss(-2.8,2.8,c);u+=(1-2*w)*(an?.8:1.7)*ss(20,27,y)}
  // asas e rabo: só andando ou voando
  if(ty=='drg'){const asa=ss(17,27,x)*(1-ss(11,18,y));if(vo){v+=asa*(S_*5.5-1.5)-q*1.5;u+=asa*Math.cos(ph)*1.5}else if(an)v+=asa*f*.7;if(an)v+=ss(21,30,x)*ss(14,19,y)*(1-ss(25,28,y))*f*.6;u+=bote*(1-ss(12,17,x))*(1-ss(11,16,y))}
  if(tri){u+=bote*(1-ss(10.5,17,Y));if(ty=='hid'&&an)v+=ss(22,29,x)*ss(30,35,Y)*(1-ss(42,45,Y))*f*.6}
  if(ty=='anjo'){const w=ss(6,11,Math.abs(c))*(1-ss(20,26,y))*Math.abs(c)/16;v+=w*(vo?S_*7-2:an?f:0)}
  if(kind=='cast'&&!G&&ty!='b'&&i>=.5&&i<4)v-=2*ss(3.6,5.5,Math.abs(c))*ss(10,14,y)*(1-ss(19,22,y));
  return[u,v]}}
// W,H em pontos do desenho; X,Y é onde fica o canto do boneco. extra soma um balanço (capa)
function dobraDes(g,src,X,Y,F,extra){const w=src.pw,h=src.ph,t=src.pt,px=src.px;if(!px){g.drawImage(src,X,Y-t,w,h);return}const x0=-9,x1=w+9,y0=-t-4,y1=h-t+1,W2=(x1-x0)*DX,H2=(y1-y0)*DX,o=new Uint32Array(W2*H2);
 for(let b=0;b<H2;b++){const y=y0+(b+.5)/DX;for(let a=0;a<W2;a++){const x=x0+(a+.5)/DX;let d=F(x,y),e=extra?extra(x,y):0;d=F(x-d[0]-e,y-d[1]);if(extra)e=extra(x-d[0]-e,y-d[1]);d=F(x-d[0]-e,y-d[1]);const p=Math.floor(x-d[0]-e),q=Math.floor(y-d[1])+t;if(p>=0&&p<w&&q>=0&&q<h)o[b*W2+a]=px[q*w+p]}}
 const c=mk(W2,H2);c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(o.buffer),W2,H2),0,0);g.drawImage(c,X+x0,Y+y0,W2/DX,H2/DX)}
// os desenhos de arma vêm com um buraco onde fica a mão: aqui o cabo é completado
const layW=k=>memo('w'+k,()=>{const s=lay(k.split('|'));if(!s.px)return s;const h=s.ph,q=s.px.slice(),R=[];for(let y=0;y<h;y++){let a=99,b=-1;for(let x=0;x<32;x++)if(q[y*32+x]>>>24){if(x<a)a=x;b=x}R.push(b<0?null:[a,b])}const cor=y=>{let n=0;for(let x=0;x<32;x++){const c=q[y*32+x];if(c>>>24&&(c&0xffffff))n++}return n};let u=-1;for(let y=0;y<h;y++){if(!cor(y))continue;if(u>=0&&y-u>1&&y-u<12){const A=R[u],B=R[y],w=Math.min(A[1]-A[0],B[1]-B[0],5);for(let j=u+1;j<y;j++){const f=(j-u)/(y-u),m=Math.round((A[0]+A[1])/2*(1-f)+(B[0]+B[1])/2*f);let src=[];for(let x=0;x<32;x++){const c=q[(f<.5?u:y)*32+x];if(c>>>24&&(c&0xffffff))src.push(c)}const n=Math.max(1,Math.min(src.length,w-1));for(let x=0;x<32;x++)q[j*32+x]=0;for(let e=0;e<n+2;e++){const x=m-(n+2>>1)+e;if(x>=0&&x<32)q[j*32+x]=e==0||e==n+1?PRETO:src[Math.min(src.length-1,e-1)]}}}u=y}
 const f=mk(32,h);f.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(q.buffer),32,h),0,0);const o=mk(32*DX,h*DX),z=o.getContext('2d');z.imageSmoothingEnabled=false;z.drawImage(f,0,0,32*DX,h*DX);return o});
const GIRO=[0,.7,-1.5,-1,-.3];
function pose(L,wp,ty,kind,i,bow,sh='',cl='',bk=false){if(ty=='col')return poseC(L,kind,i,bk);if(ty=='hid')return poseH(L,wp,sh,kind,i,bow,bk);if(rigDe(L)){const q=poseQ(L,kind,i);if(q)return q}return memo([L.join(),wp,sh,cl,bk,ty,kind,i].join('|'),()=>{const src=lay(L),t=mk(PW*DX,PH*DX),g=t.getContext('2d'),X=FX-16,Y=FY-32,F=campo((L[0]||'').startsWith('d_drg')?'drg':ty,kind,i,32,bk,L.includes('d_kb_ouro')),fr=kind=='walkv',an=kind=='walk'||fr,ph=i/(an||kind=='voo'?8:4)*Math.PI*2;g.scale(DX,DX);g.imageSmoothingEnabled=false;
 const meio=v=>Math.round(v*DX)/DX,sld=()=>{if(!sh)return;const[u,v]=F(21,18);g.drawImage(lay(sh.split('|')),X+meio(u)+(/^d_(f_|drc)/.test(L[0])?2:0),Y-TOPO+meio(v),32,32+TOPO)};
 const capa=()=>{if(cl){const asa=/^(d_drw|d_kw_)/.test(cl);dobraDes(g,lay([cl]),X,Y,asa?(x,y)=>{const[u,v]=F(x,y),w=Math.pow(Math.abs(x-15.5)/16,1.3);return[u,v+Math.sin(ph)*w*(kind=='voo'?5:an?1.6:0)]}:F,asa?null:(x,y)=>Math.sin(ph-y/5)*0+(an?PASSO[(i|0)%8]*.6*ss(14,30,y)+(fr?0:ss(12,30,y)):0))}};if(!bk)capa();
 if(bk)sld();if(wp){const fm=(L[0]||'').startsWith('d_drc')?DRC:(L[0]||'').startsWith('d_f_')&&Object.values(FORMA).find(f=>'d_f_'+f.k==L[0].replace(/_b$/,'')),[hx,hy]=fm&&fm.mao||[9,18],[u,v]=F(hx,hy);const gira=j=>bow?0:kind=='att'?curva(GIRO,j):0,ar=(j,al)=>{g.save();g.globalAlpha=al;g.translate(X+hx+meio(u),Y+hy+meio(v));g.rotate(gira(j));g.drawImage(layW(wp),-hx-(hx!=9?9-hx:0),-18-TOPO,32,32+TOPO);g.restore()};if(kind=='att'&&!bow&&i>=1.5&&i<=3){ar(Math.max(1,i-.7),.18);ar(Math.max(1,i-.35),.35)}ar(i,1)}
 dobraDes(g,src,X,Y,F);if(bk)capa();else sld();return t})}
// dragão de três cabeças: 32x48, montado em 4x. As peças são encaixadas no corpo, nas três cabeças, nas coxas e nos pés
const TRONCO=[[10,17],[10,18],[10,20],[10,20],[10,20],[9,20],[10,20],[10,19],[10,19],[10,19],[9,19],[9,19],[9,20],[9,20],[9,19]];
function corDe(k,y0,h){const c=mk(),u=c.getContext('2d',{willReadFrequently:true});u.drawImage(atlas,...spr(k),32,32,0,0,32,32);let R=0,G_=0,B=0,n=0;try{const d=u.getImageData(0,y0,32,h).data;for(let i=0;i<d.length;i+=4)if(d[i+3]>200&&d[i]+d[i+1]+d[i+2]>90){R+=d[i];G_+=d[i+1];B+=d[i+2];n++}}catch(e){}return n?`rgb(${R/n|0},${G_/n|0},${B/n|0})`:''}
// pinta as escamas com uma escala de cor, do escuro ao claro, sem mexer no contorno, nos dentes e nas garras
const OURO=[[58,26,4],[132,70,6],[206,134,14],[250,190,40],[255,240,170]],hexRgb=c=>{const m=/(\d+),(\d+),(\d+)/.exec(c);return m?[+m[1],+m[2],+m[3]]:[150,150,150]},escala=c=>{const[r,g_,b]=hexRgb(c),q=k=>[r,g_,b].map(v=>k<=1?v*k:v+(255-v)*(k-1));return[q(.3),q(.6),q(.95),q(1.25),q(1.6)]};
function pinta(g,T,R,S_=5,H=53){let im;try{im=g.getImageData(0,0,32,H)}catch(e){return}const d=im.data;for(const[x0,y0,w,h]of R)for(let y=Math.max(0,y0+S_);y<Math.min(H,y0+h+S_);y++)for(let x=x0;x<x0+w&&x<32;x++){const i=(y*32+x)*4,a=d[i],b=d[i+1],c=d[i+2],mx=Math.max(a,b,c),mn=Math.min(a,b,c);if(d[i+3]<200||mx<26||mx-mn<34&&mx>120)continue;const l=clamp(Math.pow((a*.35+b*.45+c*.2)/205,.6),0,1)*4,k=Math.min(3,l|0),f=l-k;for(let j=0;j<3;j++)d[i+j]=T[k][j]+(T[k+1][j]-T[k][j])*f}g.putImageData(im,0,0)}
const layH=L=>memo('H'+L.join(),()=>{const[k,pe,ar,el,ca,bo,tom]=L,c=mk(32,53),g=c.getContext('2d',{willReadFrequently:true}),ok=k=>k&&k in ATLAS,p=spr(k),q=spr('d_hip'+k.slice(5,6)+'_'+pe+(k.endsWith('_b')?'_b':''));g.imageSmoothingEnabled=false;g.translate(0,5);g.drawImage(atlas,p[0],p[1],32,32,0,0,32,32);g.drawImage(atlas,q[0],q[1],32,16,0,32,32,16);
 if(tom)pinta(g,OURO,[[0,-5,32,53]]);
 const veste=(cor,R)=>{if(cor&&!tom)pinta(g,escala(cor),R)};
 const bk_=k.endsWith('_b')&&!pe;if(ok(ca))veste(corDe(ca,18,12),pe?[[8,34,13,4]]:bk_?[[3,33,9,8],[21,34,7,6]]:[[3,34,9,7],[16,31,6,10]]);
 if(ok(bo))veste(corDe(bo,20,12),pe?[[0,42,32,6]]:bk_?[[3,41,9,6]]:[[2,41,11,7],[21,41,8,7]]);
 const cs=k.endsWith('_b');if(cs&&ok(ar))veste(corDe(ar,9,13),[[9,19,14,14]]);
 if(ok(ar)&&!cs){const a=spr(ar),t=mk(32,48),u=t.getContext('2d'),m=mk(32,48),z=m.getContext('2d');u.imageSmoothingEnabled=false;u.drawImage(atlas,a[0]+10,a[1]+9,12,13,9,20,12,15);TRONCO.forEach(([a,b],i)=>z.fillRect(a,20+i,b-a+1,1));u.globalCompositeOperation='destination-in';u.drawImage(m,0,0);u.globalCompositeOperation='destination-over';u.fillStyle='#000';TRONCO.forEach(([a,b],i)=>{u.fillRect(a-1,20+i,1,1);u.fillRect(b+1,20+i,1,1)});g.drawImage(t,0,0);}
 if(ok(el)){const e=spr(el);for(const[x,y,w,a]of cs?[[7,8.6,8.5,-.05],[25,8.6,8.5,.05],[16,4.4,10,0]]:[[7.2,8.8,8.5,-.12],[25,12.4,8.5,-.1],[18.6,2.2,11,.12]]){g.save();g.translate(x,y);g.rotate(a);g.drawImage(atlas,e[0]+9,e[1],14,9,-w/2,-w*.36,w,w*.64);g.restore()}}
 if(cs&&ok('d_hiw'+k[5])){const a=spr('d_hiw'+k[5]),q=mk(32,53),u=q.getContext('2d',{willReadFrequently:true});u.drawImage(atlas,a[0],a[1],32,32,0,13,32,32);if(tom)pinta(u,OURO,[[0,0,32,53]],0);g.drawImage(q,0,-5)}
 const b=mk(128,212),h=b.getContext('2d');h.imageSmoothingEnabled=false;try{const im=g.getImageData(0,0,32,53),px=new Uint32Array(im.data.buffer);for(let i=0;i<px.length;i++)if((px[i]>>>24)<110)px[i]=0;else px[i]|=PRETO;px.set(contorno(px,32,53));g.setTransform(1,0,0,1,0,0);g.putImageData(im,0,0);b.px=px;b.pw=32;b.ph=53;b.pt=5}catch(e){}h.drawImage(c,0,0,128,212);return b});
const HW=68,HH=60;
function poseH(L,wp,sh,kind,i,bow,bk){return memo(['P',L.join(),wp,sh,kind,i].join('|'),()=>{const s=layH(L),t=mk(HW*DX,HH*DX),g=t.getContext('2d'),X=18,Y=7,F=campo(L[1]?'tent':'hid',kind,i,48,bk),ph=i/4*Math.PI*2,meio=v=>Math.round(v*DX)/DX;g.scale(DX,DX);g.imageSmoothingEnabled=false;
 const mao=(k,hx,hy,cx,cy,e,a)=>{if(!k)return;const[u,v]=F(hx,hy);g.save();g.translate(X+hx+meio(u),Y+hy+meio(v));g.rotate(a);g.drawImage((k==wp?layW(k):lay(k.split('|'))),-cx*e,(-cy-TOPO)*e,32*e,(32+TOPO)*e);g.restore()};
 // arma atrás da garra: a garra fecha por cima do cabo e nada fica cortado
 if(bk)mao(sh,27,30,24,19,1.15,0);mao(wp,3.5,28,9,18,1.35,bow?0:kind=='att'?curva(GIRO,i)*.7:-.12);
 dobraDes(g,s,X,Y,F);if(wp&&s.px&&!bk){const m={px:s.px.map((c,j)=>{const x=j%32,y=(j/32|0)-5;return x>=1&&x<=6&&y>=28&&y<=30&&(c&0xffffff)?c:0}),pw:32,ph:53,pt:5};dobraDes(g,m,X,Y,F)}
 if(!bk)mao(sh,27,30,24,19,1.15,0);return t})}
const white=(c,k)=>memo('W'+k,()=>{const o=mk(PW*DX,PH*DX),g=o.getContext('2d');g.scale(DX,DX);g.drawImage(c,0,0,PW,PH);g.globalCompositeOperation='source-atop';g.fillStyle='#fff';g.fillRect(0,0,PW,PH);return o});
const sunTint=(c,k)=>memo('G'+k,()=>{const o=mk(PW*DX,PH*DX),g=o.getContext('2d');g.scale(DX,DX);g.drawImage(c,0,0,PW,PH);g.globalCompositeOperation='source-atop';g.fillStyle='#ffcf3a';g.fillRect(0,0,PW,PH);return o});
const mobL=k=>{const M=MON[k];return{L:M&&M.tc?['m_'+M.sp_,M.tc]:['m_'+k],ty:MOVE[k]||'h'}};
// monta o boneco: rc=[raça,cor,modelo]. O modelo aparece onde não há peça equipada; a túnica inicial usa a roupa do modelo
// dracônico: dragão-guerreiro de corpo inteiro, com a roupa no peito e a arma no punho
const DRC={p:[9,9,12,13],h:[[17.4,2.6,8]],mao:[5,16]};
const arco=w=>!!(w&&w.v&&(w.v[0]==1||w.v[0]==9));
const okRc=r=>{if(!Array.isArray(r))return[0,0,0];const a=num(r[0],0,RACAS.length-1)|0,C=RACAS[a].cores;return[a,num(r[1],0,C?C.length-1:5)|0,num(r[2],0,2)|0]};
function dollL(sex,cab,o,back,skin,voc,rc){const[hair,cc,rs,pl]=cabDe(cab||0);const K=SKINS[skin],w=ITEMS[o[3]],vc=voc!=null?voc:w&&w.v?w.v[0]:0,[ra,cor,mo]=rc||[0,0,0],M=MODELOS[vc*3+mo],D=o.map(k=>k&&ITEMS[k]?'d_'+ITEMS[k].d:''),b=sex?'f':'m';
 if(!o[1]||o[1]=='robe')D[1]=M.b;const elmo=D[0];if(!D[0])D[0]=M.k||'';if(!D[4])D[4]=M.l||'d_pants';if(!D[5])D[5]=M.f||'d_bo1';
 if(K){D[1]='d_'+K.k;if(K.h)D[0]='d_'+K.h;if(K.l)D[4]='d_'+K.l;if(K.f)D[5]='d_'+K.f;if(K.gold){if(D[2])D[2]+='|#ffc21e';if(D[3])D[3]+='|#ffc21e'}}
 // dragão não segura cajado: o poder dele continua valendo, só não aparece
 if((ra==7||ra==3)&&w&&w.v&&(w.v.includes(2)||w.v.includes(5)))D[3]='';
 if(FORMA[ra]){const F=FORMA[ra],ar=o[1]&&o[1]!='robe'||K,au=K&&K.gold;return{L:['d_f_'+F.k+(back?'_b':''),au?'ouro!':'',F.p&&ar?D[1]+'@F'+ra:'',F.h&&(elmo||K&&K.h)?(au?'d_kh_real':D[0])+'@H'+ra:''].filter(Boolean),wp:F.mao?D[3]:'',sh:F.mao?D[2]:'',bk:!!back,cl:'',tam:F.tam,ty:F.ty,bow:arco(w)}}
 if(ra==24){const g=K&&K.gold,q=k=>k&&k in ATLAS?corDe(k,0,32):'',tem=o[1]&&o[1]!='robe';return{L:['hc',cor,g?'ouro':K?q('d_'+K.k):tem?q(D[1]):'',g?'ouro':K&&K.h?q('d_'+K.h):elmo?q(elmo):'',g?'ouro':K&&K.l?q('d_'+K.l):o[4]?q(D[4]):'',g?'ouro':K&&K.f?q('d_'+K.f):o[5]?q(D[5]):'',g?1:0],wp:'',sh:'',bk:!!back,cl:'',ty:'col',col:1,bow:false}}
 if(ra==7){const R={L:['d_hid'+cor+(back?'_b':''),mo?1:0,o[1]&&o[1]!='robe'||K?D[1]:'',K&&K.gold?'d_kh_real':elmo||K&&K.h?D[0]:'',o[4]||K&&K.l?D[4]:'',o[5]||K&&K.f?D[5]:'',K&&K.gold?'#ffc21e':''],wp:D[3],sh:D[2],bk:!!back,cl:'',ty:'hid',bow:arco(w),hid:1};return R}
 if(ra==3){const rb=o[1]&&o[1]!='robe'||K?D[1]:'',R={L:['d_drg'+(K&&K.gold?2:cor)+(back?'_b':''),D[5]&&(o[5]||K&&K.f)?D[5]+'@f':'',rb?rb+'@c':'',elmo||K&&K.h?D[0]+'@h':''].filter(Boolean),wp:D[3],sh:D[2],bk:!!back,cl:'',ty:'r',bow:arco(w),drg:1};if(K&&K.gold)R.L=[R.L[0],'ouro!',D[1]+'@c'];return R}
 let L,cl=K&&K.c?'d_'+K.c:M.c||'',rb=K?K.r:/robe/.test(D[1]);
 if(ra==22&&!elmo&&!(K&&K.h))D[0]='d_kh_real';if(ra==22&&(!w||magico(w.v?w.v[0]:0)))D[3]='d_x_trid';
 if(ra==1||ra==22){L=['d_ser_'+b,'d_ser_cauda>'+(K&&K.gold?'#ffc21e':RACAS[1].cores[cor][1]),D[1]+'^',back&&D[0]?'':back?'':'d_hair'+hair,D[0]];if(back)L.splice(1,0,`d_costas_${b}${hair}^`);rb=1}
 else if(ra==2){const au=K&&K.gold;return{L:['d_drc'+cor+(back?'_b':''),au?'ouro!':'',o[5]||K&&K.f?D[5]+'@f':'',K&&K.job||back?D[1]:D[1]+'@F2',back&&D[1].replace('^','')in ATLAS?`%${D[1]}%0`:'','d_drk'+cor+(back?'_b':'')+(au?'$':''),elmo||K&&K.h?(au?'d_kh_real':D[0])+'@H2':''].filter(Boolean),wp:D[3],sh:D[2],bk:!!back,cl:K&&K.c&&!/kw_/.test(K.c)?'d_'+K.c:'',tam:1.14,ty:'drg',bow:arco(w)}}
 else if(ra==4)L=['d_min'+cor+(back?'_b':''),D[4],D[5],D[1],K&&K.h||elmo?D[0]:'','d_corno'];
 else if(ra>4){L=[`d_${ra==5?'cen':'nag'}${cor}_${b}`,back?`d_costas_${b}${hair}^`:'',D[1]+'^',back?'':'d_hair'+hair,D[0]];if(ra==5)cl='';rb=1}
 else L=[back?`d_costas_${b}${hair}`:'d_human_'+b,D[4],D[5],D[1],back&&D[0]?'':'d_hair'+hair,D[0]];
 L=L.filter(Boolean);if(ra!=2&&ra!=4){L=L.map(k=>/^d_human/.test(k)||/^d_ser_[mf]$/.test(k)?pl?`&${k}&${pl}&32`:k:/^d_(cen|nag)/.test(k)?pl?`&${k}&${pl}&17`:k:k.startsWith('d_costas')?pl||cc?`&${k.replace('^','')}~${cc}&${pl}&${k.endsWith('^')?18:32}`:k:k.startsWith('d_hair')&&cc?`&${k}&${cc}&32`:k);if(!back){const i=L.findIndex(k=>/^&?d_hair/.test(k));L.splice(i<0?L.length:i+1,0,`!${rs}!${cc}`)}}if(back){const s=k=>k&&k.replace('^','')in ATLAS?k.replace('^',''):0,c=s(D[1]),h=s(ra==4?'':D[0]),i=L.findIndex(k=>k==D[1]||k==D[1]+'^');if(c&&i>=0)L.splice(i+1,0,`%${c}%0`);if(h)L.push(`%${h}%1`)}
 return{L,wp:D[3],sh:D[2],bk:!!back,cl,tam:tamR(ra),ty:ra==5?'cen':rb?'r':'h',bow:arco(w)}}
const showL=(sex,hair,v,rc)=>{const M=MODELOS[v*3+((rc&&rc[2])||0)],R=dollL(sex,hair,['','','','','',''],false,'',v,rc);R.wp=M.w;R.sh=M.s||'';R.bow=v==1;return R};
let shake=0;const parts=[];
const puffs=(x,y,n,c,v=1,up=1)=>{for(let i=0;i<n;i++)parts.push({x:x*32+16+rnd(-7,7),y:y*32+rnd(14,28),vx:rnd(-26,26)*v,vy:rnd(-46,-8)*up,c:Array.isArray(c)?c[i%c.length]:c,t:now(),l:rnd(260,620),s:Math.random()<.4?3:2});if(parts.length>420)parts.splice(0,parts.length-420)};
// o quadro é desenhado na resolução da tela (até 3x) para os personagens ficarem nítidos
const ZOOM=[['Normal',1],['Perto',1.35],['Longe',.72]];let zoom=0;try{zoom=clamp(+localStorage.getItem('esmerot.zoom')||0,0,2)}catch(e){}
let HS=2,HSq=0;function quadro(w,h){if(lo.width==w*HS&&lo.height==h*HS&&HSq==HS)return;HSq=HS;lo.width=w*HS;lo.height=h*HS;lc.setTransform(HS,0,0,HS,0,0);lc.imageSmoothingEnabled=false}
let camX=60*32,camY=62*32,Z=2,VW=0,VH=0,ox=0,oy=0;
function resize(){const r=$('#stage').getBoundingClientRect(),d=Math.min(3,window.devicePixelRatio||1);cv.width=Math.max(64,Math.round(r.width*d));cv.height=Math.max(64,Math.round(r.height*d));const cel=r.width<=760||!!(window.MQ&&MQ.matches),gig=playing&&S&&EHC(S.rc),k=ZOOM[zoom][1],zb=k*(cel?d*Math.min(r.width,r.height*1.1)/(8.4*32):Math.min(cv.width/(12*32),cv.height/(10*32)))*(gig?.8:1);Z=Math.max(1,Math.round(zb));if(gig&&zb<2.3)Z=Math.max(1,Math.round(zb*2)/2);HS=Z%1?Z*2:Z<4?Z:Z%2==0?2:Z%3==0?3:Z;VW=Math.ceil(cv.width/Z);VH=Math.ceil(cv.height/Z);quadro(VW,VH);li.width=Math.ceil(VW/4);li.height=Math.ceil(VH/4)}
const lerp=o=>{const k=clamp((now()-o.t0)/o.dur,0,1);return[o.fx+(o.x-o.fx)*k,o.fy+(o.y-o.fy)*k,k<1?k:-1]};
const hsh=(x,y)=>((x*73856093^y*19349663)>>>3);
function tile(k,x,y){const s=spr(k);lc.drawImage(atlas,s[0],s[1],32,32,x,y,32,32)}
// brilho da armadura de ouro: raios, sol no chão, contorno e um reflexo que passa pelo metal
const altN=(sk,rc)=>{const o=sk=='ouro',a=rc?rc[0]:0;return a==24?4.2:a==2?o?1.55:1.16:a>7?tamR(a)*(o?1.25:1)+.1:a==7?o?2.95:2.3:a==3?o?1.95:1.5:o?1.5:1.08};
const shC=mk(PW*DX,PH*DX),shG=shC.getContext('2d');shG.scale(DX,DX);
function sunFx(q,v,t){lc.save();lc.translate(q+16,v+12);lc.globalCompositeOperation='lighter';for(let i=0;i<10;i++){const a=t/2600+i*Math.PI/5,l=(i%2?25:34)+Math.sin(t/300+i)*4;lc.fillStyle=i%2?'rgba(255,190,40,.13)':'rgba(255,226,120,.17)';lc.beginPath();lc.moveTo(0,0);lc.lineTo(Math.cos(a-.12)*l,Math.sin(a-.12)*l);lc.lineTo(Math.cos(a+.12)*l,Math.sin(a+.12)*l);lc.fill()}lc.restore();
 lc.save();lc.translate(q+16,v+30);lc.scale(1,.45);lc.rotate(t/1500);lc.strokeStyle='rgba(255,214,84,.75)';lc.lineWidth=2;for(const r of[15,20]){lc.strokeRect(-r,-r,r*2,r*2);lc.rotate(.785)}lc.restore()}
function sunFront(q,v,t){for(let i=0;i<5;i++){const a=t/620+i*1.2566,f=Math.sin(a)>-.2;if(!f)continue;const x=q+16+Math.cos(a)*21|0,y=v+10+Math.sin(a)*9+Math.sin(t/400+i)*4|0;lc.fillStyle='#fffbe0';lc.fillRect(x,y-2,1,5);lc.fillRect(x-2,y,5,1);lc.fillStyle='#ffd23a';lc.fillRect(x,y,1,1)}}
// ---------- montado: boneco sentado de lado, com a perna dobrada na sela e a mão na rédea. A frente é a esquerda
const senta=R=>!R.drg&&!R.hid&&!['b','s','f','cen','tent','drg','hid'].includes(R.ty);
function poseS(R,kind,i){return memo(['S',R.L.join(),R.wp,R.sh,R.cl,kind,i].join('|'),()=>{const s=lay(R.L),t=mk(PW*DX,PH*DX),g=t.getContext('2d'),X=FX-16,Y=FY-32;g.scale(DX,DX);g.imageSmoothingEnabled=false;if(!s.px){g.drawImage(s,X,Y-TOPO,32,32+TOPO);return t}
 const N=36,q=new Uint32Array(32*N),S_=(x,y)=>x<0||x>31||y+4<0||y+4>=N?0:s.px[(y+4)*32+x],viva=c=>c>>>24&&((c&255)+(c>>8&255)+(c>>16&255))>80,put=(x,y,c)=>{x=Math.round(x);y=Math.round(y)+4;if(x>=0&&x<32&&y>=0&&y<N&&c)q[y*32+x]=c};
 // três tons tirados da própria roupa
 const tons=(x0,x1,y0,y1,pad)=>{const l=[];for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const c=S_(x,y);if(viva(c))l.push(c)}if(l.length<3)return pad;const n={};for(const c of l){const k=c&0xc0c0c0;(n[k]=n[k]||[]).push(c)}const m=Object.values(n).sort((a,b)=>b.length-a.length)[0],c=m[m.length>>1];return[tomI(c,.68),c,tomI(c,1.28)]},
  rgb=(a,b,c)=>PRETO|c<<16|b<<8|a,calca=tons(11,20,23,27,[rgb(70,45,25),rgb(100,65,35),rgb(130,90,50)]),bota=tons(10,21,29,31,[rgb(50,30,15),rgb(80,50,25),rgb(110,70,35)]),manga=tons(8,11,12,15,tons(12,19,12,18,calca)),pele=rgb(222,170,125),luva=rgb(170,115,75);
 // tronco de perfil: mais estreito, um pouco inclinado para a frente
 for(let y=10;y<=21;y++){const w=y<13?9:8,x0=16-(w>>1)-(y<14?1:0);for(let x=0;x<w;x++){let c=S_(12+Math.round(x*7/(w-1)),Math.min(y,20));if(!(c>>>24))c=S_(15,Math.min(y,20))||manga[1];put(x0+x,y,c)}}
 // cabeça inteira, olhando para a frente
 for(let y=-4;y<=10;y++)for(let x=8;x<24;x++){const c=S_(x,y);if(c>>>24&&(y<9||x>12&&x<19))put(x-1,y,c)}
 const graos=(ax,ay,bx,by,e,T)=>{const n=Math.ceil(Math.hypot(bx-ax,by-ay)*2);for(let k=0;k<=n;k++){const x=ax+(bx-ax)*k/n,y=ay+(by-ay)*k/n,dx=by-ay,dy=ax-bx,m=Math.hypot(dx,dy)||1;for(let j=0;j<e*2;j++){const u=(j/(e*2-1)-.5)*(e-1);let a=x+dx/m*u,b=y+dy/m*u;put(a,b,T[Math.abs(dx)>Math.abs(dy)?u<-.6?0:u>.6?2:1:u*Math.sign(dy)<-.6?2:u*Math.sign(dy)>.6?0:1])}}};
 // contorno por parte: a perna e o braço aparecem por cima do corpo
 const parte=f=>{const a=q.slice();q.fill(0);f();const o=contorno(q,32,N);for(let j=0;j<o.length;j++)q[j]=o[j]||a[j]};
 q.set(contorno(q,32,N));
 // a coxa desce pela lateral do bicho, o joelho fica um pouco à frente e o pé volta para o estribo
 parte(()=>{graos(16,20,12.5,24.5,5,calca);graos(12.5,24.5,14,28,3.4,calca);graos(14,28,14,30,3,bota);graos(14.5,31,9.8,31,2,bota)});
 const at=kind=='att'||kind=='cast',mx=at?[8,7,8,9,9][Math.min(4,i|0)]:10,my=at?[14,10,12,16,17][Math.min(4,i|0)]:17;
 const braco=()=>parte(()=>{graos(17,12.5,16,16.5,3,manga);graos(16,16.5,mx+1.5,my,2.4,manga);put(mx,my,pele);put(mx-1,my,pele);put(mx,my+1,luva);put(mx-1,my+1,luva)});
 braco();
 const f=mk(32,N),v=f.getContext('2d');v.putImageData(new ImageData(new Uint8ClampedArray(q.buffer),32,N),0,0);
 // capa voa para trás; escudo nas costas; arma na mão
 if(R.cl){const c=lay([R.cl]);g.save();g.beginPath();g.rect(X+15,Y-6,30,31);g.clip();g.translate(X+17,Y+11);g.rotate(-.16);g.drawImage(c,-14,-11-TOPO,32,32+TOPO);g.restore()}
 if(R.sh)g.drawImage(lay(R.sh.split('|')),X+1,Y-TOPO-2,32,32+TOPO);
 if(R.wp){g.save();g.translate(X+mx,Y+my);g.rotate(R.bow?0:kind=='att'?curva(GIRO,i):-.12);g.drawImage(layW(R.wp),-9,-18-TOPO,32,32+TOPO);g.restore()}
 g.drawImage(f,X,Y-TOPO,32,N);return t})}
// miniatura para as janelas
function poseC(L,kind,i,bk){const q=HC.faz({L,bk},kind=='cast'?'ruge':kind=='att'?'morde':kind=='idle'?'idle':kind=='voo'?'voo':'walk',(i|0)%8),t=mk(PW*DX,PH*DX),g=t.getContext('2d');g.imageSmoothingQuality='high';const w=PW*DX,h=w*HC.CH/HC.CW;g.drawImage(q,0,PH*DX-h-4,w,h);return t}
function body(R,o,X,Y,k,scale=1){if(R.col)return corpoCol(R,o,X,Y,k);if(o.d===2&&/^d_drc\d$/.test(R.L[0]))R={...R,L:[R.L[0]+'_v',...R.L.slice(1)]};if(R.hid)scale*=1.5;else if(R.drg)scale*=1.5;else if(R.tam)scale*=R.tam;const t=now(),sun=(o==P?S.skin:o.ro)=='ouro';if(sun){scale*=SKINS.ouro.size;sunFx(Math.round(X*32-ox),Math.round(Y*32-oy),t);if(Math.random()<.16)puffs(X,Y-.2,1,Math.random()<.5?'#fff2a8':'#ffc21e',.5,1.1);GL.push([Math.round(X*32-ox)+16,Math.round(Y*32-oy)+14,4.2])}if((o==P?S.skin:o.ro)=='dragao'){if(Math.random()<.25)puffs(X,Y+.1,1,Math.random()<.5?'#ff8a2b':'#ffd84a',.5,1.6);lc.fillStyle=`rgba(255,120,20,${(.22+Math.sin(t/130)*.08).toFixed(2)})`;const q=Math.round(X*32-ox),v=Math.round(Y*32-oy);lc.fillRect(q-1,v+25,34,7);lc.fillRect(q+4,v+22,24,12)}scale=Math.max(1,Math.round(HS*scale))/HS*(R.hid?HW/PW:1);const fly=R.ty=='f',L=t-(o.lunge||-1e4),C=t-(o.castT||-1e4),hit=t-(o.flash||-1e4);let kind='idle',i=0,lx=0,ly=0;
 if(C<420){kind='cast';i=Math.min(9,C/42|0)/2}else if(L<380){kind='att';i=Math.min(9,L/38|0)/2;const q=R.bow||o.far||o==P||o.isP?0:curva([0,-4,11,8,3],i);lx=o.lx*q;ly=o.ly*q}else if(k>=0&&!o.voa){kind='walk';i=(((o.x+o.y)&1)*4+Math.min(3,k*4|0))%8;if(i%4==1&&o.st!=i+o.x*9+o.y*99&&!fly){o.st=i+o.x*9+o.y*99;puffs(X,Y+.1,2,'#c9b48a88',.35,.25)}if(o.d===0||o.d===2)kind='walkv';if(rigDe(R.L))i=passoQ(o,k)}
 if(fly){if(kind!='att')kind='idle';i=(t/60|0)%8/2}else if(o.voa&&kind=='idle'){kind='voo';i=(t/45|0)%16/2}if(o._em){if(o._em.k)kind=o._em.k;if(o._em.i!=null)i=o._em.i}const key=R.L.join()+R.wp+(R.sh||'')+(R.bk||'')+(o.st_?'S':'')+kind+i,p=o.st_&&senta(R)?poseS(R,kind,i):pose(R.L,R.wp,R.ty,kind,i,R.bow,R.sh,R.cl,R.bk);if(hit<160){lx-=(o.lx||0)*0+Math.round(Math.sin(hit/14)*2)}
 const pu=k>=0&&PULA[(R.L[0]||'').slice(2)]||0,sx=Math.round(X*32-ox)+16+lx,sy=Math.round(Y*32-oy)+31+ly-Math.round(Math.sin(Math.min(1,Math.max(0,k))*Math.PI)*pu*scale),alt=o.voa||o.vt?altura(o):0,bob=fly?Math.round(Math.sin(t/160+(o.id||0))*2)-4:alt?-Math.round(alt*(20+Math.sin(t/190)*4)):0,born=o.born?clamp((t-o.born)/450,0,1):1;
 const w=scale*(10-(o.voa||o.vt?altura(o)*3:0));if(!o._mo||!o.isP&&o!=P){lc.fillStyle='rgba(0,0,0,.2)';lc.beginPath();lc.ellipse(sx,sy-1.5,w+2,scale*4.2,0,0,7);lc.fill();lc.fillStyle='rgba(0,0,0,.28)';lc.beginPath();lc.ellipse(sx,sy-1.5,w-1,scale*2.8,0,0,7);lc.fill()}
 const nada=!o.voa&&nada_(o==P?S.rc&&S.rc[0]:o.rc&&o.rc[0])&&naAgua(o);if(nada){lc.strokeStyle='#cfefff';for(let i=0;i<2;i++){const q=(t/1100+i/2)%1;lc.globalAlpha=(1-q)*.7;lc.beginPath();lc.ellipse(sx,sy-3,8+q*11,3+q*4,0,0,7);lc.stroke()}lc.globalAlpha=1}
 lc.save();if(nada){lc.beginPath();lc.rect(sx-90,sy-120,180,118);lc.clip();lc.translate(0,7+Math.sin(t/300)*1.2)}if(born<1)lc.globalAlpha=.5+born*.5;lc.translate(sx,sy+bob);if(born<1){const q=1-(1-born)*(1-born),e=Math.sin(born*Math.PI)*.16;lc.scale(.7+q*.3-e*.5,.35+q*.65+e)}if(o._em&&o._em.fl!=null?o._em.fl:o.flip)lc.scale(-1,1);if(alt)lc.scale(1+Math.sin(t/75)*.09*alt,1-Math.sin(t/75)*.03*alt);let im=hit<70?white(p,key):p;if(sun&&hit>=70&&!R.hid){const W1=PW*scale,H1=PH*scale,wh=white(p,key);lc.globalAlpha=.32+Math.sin(t/240)*.12;for(const[a,b]of[[-1,0],[1,0],[0,-1]])lc.drawImage(sunTint(wh,key),-FX*scale+a*1.5,-FY*scale+b*1.5,W1,H1);lc.globalAlpha=1;shG.globalCompositeOperation='source-over';shG.clearRect(0,0,PW,PH);shG.drawImage(p,0,0,PW,PH);shG.globalCompositeOperation='source-atop';const z=(t%2200)/2200*110-30;shG.fillStyle='rgba(255,255,235,.42)';shG.beginPath();shG.moveTo(z,0);shG.lineTo(z+5,0);shG.lineTo(z-15,PH);shG.lineTo(z-20,PH);shG.fill();shG.fillStyle='rgba(255,240,170,.22)';shG.beginPath();shG.moveTo(z+8,0);shG.lineTo(z+10,0);shG.lineTo(z-10,PH);shG.lineTo(z-12,PH);shG.fill();im=shC}
 lc.imageSmoothingEnabled=false;lc.imageSmoothingQuality='medium';if(o.st_&&!senta(R)){const d=im.width/PW,c=32;lc.drawImage(im,0,c*d,PW*d,(PH-c)*d,-FX*scale,(c-FY)*scale,PW*scale,(PH-c)*.55*scale);lc.drawImage(im,0,0,PW*d,c*d,-FX*scale,-FY*scale,PW*scale,c*scale)}else lc.drawImage(im,-FX*scale,-FY*scale,PW*scale,PH*scale);lc.restore();lc.imageSmoothingEnabled=false;if(sun)sunFront(Math.round(X*32-ox),Math.round(Y*32-oy),t)}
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
function draw(){if(!playing)return cover();quadro(VW,VH);const t=now(),me=playing?lerp(P):null;let tx,ty;if(playing){tx=me[0]*32+16;ty=me[1]*32+16}else{tx=(60+Math.sin(t/9000)*9)*32;ty=(61+Math.cos(t/7000)*6)*32}camX=tx;camY=ty-(playing&&EHC(S.rc)?Math.min(46,VH*.13):0);if(t<shake){camX+=rnd(-3,3);camY+=rnd(-3,3)}ox=Math.round(camX-VW/2);oy=Math.round(camY-VH/2);
 const R=playing?Math.max(0,regOf(P.x,P.y)):0,rg=REG[R],x0=Math.floor(ox/32)-1,y0=Math.floor(oy/32)-1,x1=x0+Math.ceil(VW/32)+2,y1=y0+Math.ceil(VH/32)+3,in_=(x,y)=>x>=rg.x&&y>=rg.y&&x<rg.x+rg.w&&y<rg.y+rg.h;lc.imageSmoothingEnabled=false;lc.fillStyle='#000';lc.fillRect(0,0,VW,VH);
 const objs=[],lights=[],an=t/260|0;
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){if(!in_(x,y))continue;const p=I(x,y),g=G[p];if(!g)continue;const X=x*32-ox,Y=y*32-oy,gr=GR[g],h=hsh(x,y);
  if(g==6||g==14){tile(gr[0]+((h+(t/420|0))%gr[1]),X,Y);const l=(a,b)=>{const q=in_(x+a,y+b)?G[I(x+a,y+b)]:6;return q!=6&&q!=14};if(l(0,-1))tile('wave_N',X,Y);if(l(1,0))tile('wave_E',X,Y);if(l(0,1))tile('wave_S',X,Y);if(l(-1,0))tile('wave_W',X,Y)}
  else if(g==13){tile('lava',X,Y);const f=(Math.sin(t/300+h)+1)*.18;lc.fillStyle=`rgba(255,220,60,${f.toFixed(2)})`;lc.fillRect(X,Y,32,32);if((h+an)%23==0)tile('e_flame'+an%3,X,Y);if((x+y)%2)lights.push([X+16,Y+16,3])}
  else if(g==2){const w=(a,b)=>G[I(x+a,y+b)]==1,n=w(0,-1),s=w(0,1),e=w(1,0),o=w(-1,0);tile('ge_'+(n&&e?'ne':n&&o?'nw':s&&e?'se':s&&o?'sw':n?'n':s?'s':e?'e':o?'w':'full'),X,Y)}
  else tile(gr[0]+(g==3?(h%9<7?h%4:h%8):h%gr[1]),X,Y);
  const q=O[p]&&OB[O[p]];if(q&&!q.inv){if(q.wall){tile(q.k+h%q.wall,X,Y);if(y+1<rg.y+rg.h&&!(O[p+W]&&OB[O[p+W]].wall)&&G[p+W]){lc.fillStyle='rgba(0,0,0,.45)';lc.fillRect(X,Y+26,32,6)}lc.fillStyle='rgba(255,255,255,.10)';if(!(y>0&&O[p-W]&&OB[O[p-W]].wall))lc.fillRect(X,Y,32,2)}else if(q.flat||!q.b&&!q.tree)tile(q.k+(q.an?(an+h)%q.an:''),X,Y);else objs.push([y,0,q,X,Y,h]);if(q.l)lights.push([X+16,Y+12,q.l])}
  else if(O[p-W]&&OB[O[p-W]].wall&&!(q&&q.wall)){lc.fillStyle='rgba(0,0,0,.3)';lc.fillRect(X,Y,32,5)}}
 if(R==DGR&&DG.on)bioChao();estChao(t,R,x0,y0,x1,y1);
 for(const f of fx){if(f.k!='corpse'||t<f.t)continue;const a=(t-f.t)/2600;if(a>1)continue;const R_=mobL(f.s),p=pose(R_.L,'',R_.ty,'idle',0),s=f.b?1.6:1,q=clamp((t-f.t)/360,0,1),e=q*q;lc.save();lc.globalAlpha=a<.55?1:(1-a)/.45;lc.translate(f.x*32-ox+16,f.y*32-oy+30-Math.sin(q*Math.PI)*9);if(f.f)lc.scale(-1,1);lc.rotate(e*1.45);lc.drawImage(q<.25?white(p,R_.L.join()):p,-FX*s,-FY*s+e*6*s,PW*s,PH*s);lc.restore()}
 if(target&&!target.dead){const m=lerp(target);tile((t/300|0)%2?'cur_red':'cur_red',Math.round(m[0]*32-ox),Math.round(m[1]*32-oy))}
 const tags=[];
 for(const m of MB){if(m.dead||m.reg!=R||m.x<x0-1||m.x>x1+1||m.y<y0-1||m.y>y1+1)continue;const l=lerp(m);objs.push([playing&&EHC(S.rc)&&l[1]<me[1]&&me[1]-l[1]<4.4&&Math.abs(l[0]-me[0])<3.2?me[1]+.04+l[1]/1e4:l[1]+.01,1,m,l]);tags.push([l[0],l[1],(dourado(m)?'★ ':'')+MON[m.k].n,m.hp/MON[m.k].hp,MON[m.k].esc||(MON[m.k].boss?1.5:1),null,MON[m.k].boss])}
 for(const n of NPC)if(regOf(n.x,n.y)==R&&visN(n)&&n.x>=x0&&n.x<=x1&&n.y>=y0&&n.y<=y1+1){objs.push([n.y,3,n]);tags.push([n.x,n.y,n.n,-1,1])}
 for(const k in peers){const p=peers[k];if(p.reg!=R||rg.priv)continue;const l=lerp(p);{const v=mAg(p,p.mo);if(v)objs.push([l[1]+.015,7,p,l,v])}objs.push([l[1]+.02,2,p,l]);if(p.pe){const q=petPos(p,p.pe,p.pl),z=lerp(q);objs.push([z[1]+.005,5,q,z,p.pe,p.pl])}tags.push([l[0],l[1],`${p.n} [${p.l}]`,p.hp/100,altN(p.ro,p.rc)+sela(p,p.mo),p,0,undefined,inPt(p)?'#5fe0ff':S&&S.pvp&&p.pv&&!zonaSegura(p)?'#ff6a5a':''])}
 for(const q of SERVOS){const z=lerp(q);objs.push([z[1]+.004,6,q,z])}avObjs(objs,R);if(playing&&S.hp>0){{const v=mAg(P,S.av&&S.av.m);if(v)objs.push([me[1]+.025,7,P,me,v])}objs.push([me[1]+.03,4,P,me]);if(S.pet){const n=nvPet(S.pet),q=petPos(P,S.pet,n),z=lerp(q);objs.push([z[1]+.005,5,q,z,S.pet,n])}tags.push([me[0],me[1],S.n,S.hp/ST.hp,altN(S.skin,S.rc)+sela(P,S.av&&S.av.m),P,0,S.mp/ST.mp])}
 if(SEG.on&&path){lc.fillStyle='#ffd84a';for(let i=0;i<path.length&&i<26;i++){const q=(Math.floor(t/120)-i)%6==0?7:4;lc.globalAlpha=.75-i*.022;lc.fillRect(Math.round(path[i][0]*32-ox)+16-(q>>1),Math.round(path[i][1]*32-oy)+18-(q>>1),q,q)}lc.globalAlpha=1}
 avisosDraw();objs.sort((a,b)=>a[0]-b[0]);
 for(const o of objs){if(o[1]==0){const q=o[2];if(q.tree){const s=Math.round(Math.sin(t/900+o[5])*.8),k=spr(q.k);lc.drawImage(atlas,k[0],k[1]+14,32,18,o[3],o[4]+14,32,18);lc.drawImage(atlas,k[0],k[1],32,14,o[3]+s,o[4],32,14)}else tile(q.k+(q.an?(an+o[5])%q.an:''),o[3],o[4])}
  else if(o[1]==1){const M=MON[o[2].k],ec=efCor(o[2]),mL=mobL(o[2].k);body(ec||dourado(o[2])?{...mL,L:[...mL.L,ec||'#ffcf2a']}:mL,o[2],o[3][0],o[3][1],o[3][2],M.esc||(M.boss?1.6:1))}
  else if(o[1]==6)body(mobL(o[2].k),o[2],o[3][0],o[3][1],o[3][2],1);
  else if(o[1]==5)body(mobL(o[4]),o[2],o[3][0],o[3][1],o[3][2],escPet(o[4],o[5]));
  else if(o[1]==7)montaDraw(o[2],o[3],o[4]);
  else if(o[1]==8)tile(o[2],Math.round(o[3]*32-ox),Math.round(o[0]*32-oy)+(o[4]|0));
  else if(o[1]==3)body({L:['m_'+o[2].s],ty:'h'},o[2],o[2].x,o[2].y,-1);
  else if(o[1]==2)estCorpo(o[2],o[3],()=>cavaleiro(o[2],o[3],o[2].mo,(y,x)=>body(dollL(o[2].sex,o[2].hair,o[2].o,costas_(o[2]),o[2].ro,o[2].vo,o[2].rc),o[2],o[3][0]+x,o[3][1]-sela(o[2],o[2].mo)-y,o[2]._mo?-1:o[3][2])));
  else{if(P.buff.mana>t||P.buff.dmg>t||P.buff.regen>t||P.buff.esc>t){lc.fillStyle=P.buff.esc>t?'#ffe08a66':P.buff.mana>t?'#58a6ff55':P.buff.dmg>t?'#ff4b3e55':'#6dff7a55';const w=22+((t/120|0)%3)*3;lc.fillRect(Math.round(me[0]*32-ox)+16-w/2,Math.round(me[1]*32-oy)+25,w,6)}if(P.buff.inv>t)lc.globalAlpha=.4;estCorpo(P,me,()=>cavaleiro(P,me,S.av&&S.av.m,(y,x)=>body(dollL(S.sex,S.hair,outfit(),costas_(P),S.skin,S.voc,S.rc),P,me[0]+x,me[1]-sela(P,S.av&&S.av.m)-y,P._mo?-1:me[2])));lc.globalAlpha=1}}
 // efeitos
 for(let i=fx.length;i--;){const f=fx[i],a=t-f.t;if(a<0)continue;const X=Math.round(f.x*32-ox),Y=Math.round(f.y*32-oy);let D=400;
  if(f.k=='proj'){D=f.dur;if(a<D){const q=a/D,x=Math.round((f.x+(f.tx-f.x)*q)*32-ox),y=Math.round((f.y+(f.ty-f.y)*q)*32-oy)-6,d=dirIdx(f.tx-f.x,f.ty-f.y);tile(f.e=='fogo'?'e_searing_ray'+(2+(a/50|0)%3):f.e=='gelo'?'e_icicle'+d:f.e=='terra'?'e_poison_arrow'+d:f.e=='energia'?'e_magic_dart'+(a/40|0)%6:'e_stone_arrow'+d,x,y);if(f.e!='fisico')lights.push([x+16,y+16,2.5])}}
  else if(f.k=='hit'){D=f.e=='fisico'?200:480;if(a<D){const q=a/D,n=q<.3?0:q<.55?2:q<.8?1:0;if(f.e=='fisico'){lc.strokeStyle='#fff';lc.lineWidth=2;lc.beginPath();const w=q*24;lc.moveTo(X+26-w,Y+4+w);lc.lineTo(X+28,Y+2);lc.moveTo(X+26-w*.7,Y+10+w*.7);lc.lineTo(X+30,Y+8);lc.stroke()}else if(f.e=='sol'){tile(a%140<70?'e_bolt06':'e_searing_ray'+(3+(f.x+f.y&1)),X,Y);if(a<200&&(f.x*3+f.y)%4==0&&!f.pz){f.pz=1;puffs(f.x,f.y,3,['#fff6c0','#ffd23a'],1.2,1.6)}}else if(f.e=='energia'){tile('e_zap'+((a/60|0)+f.x+f.y&3),X,Y);tile(a%120<60?'e_bolt05':'e_bolt07',X,Y)}else tile('e_'+EL[f.e][1]+n,X,Y);if(f.e!='fisico')lights.push([X+16,Y+16,2])}}
  else if(f.k=='sopro'){D=900;const px=-f.dy,py=f.dx;for(let i=0;i<13;i++){const q=i/12,ini=q*260,b=(a-ini)/520;if(b<0||b>1)continue;const g_=f.g||1,d=1+q*4.6*g_,w=Math.sin(i*2.4+t/70)*q*.9,s=(14+q*44)*g_*(1-b*.35),z=spr('e_cloud_fire'+((t/60+i|0)%3)),x=(f.x+f.dx*d+px*w)*32-ox+16,y=(f.y+f.dy*d+py*w)*32-oy+6;lc.globalAlpha=1-b*b;lc.drawImage(atlas,z[0],z[1],32,32,x-s/2,y-s/2,s,s);if(i%3==0)lights.push([x,y,2+q*2])}lc.globalAlpha=1}
  else if(f.k=='heal'){D=600;for(let j=0;j<6;j++){const q=(a/600+j/6)%1;lc.fillStyle=j%2?'#6dff7a':'#eaffc0';lc.fillRect(X+4+(j*37%24),Y+30-q*30,2,j%3?2:4)}}
  else if(f.k=='ring'){D=700;const q=a/D;lc.strokeStyle='#ffd84a';lc.lineWidth=2;lc.globalAlpha=1-q;lc.strokeRect(X+16-q*40,Y+16-q*40,q*80,q*80);lc.strokeRect(X+16-q*24,Y+16-q*24,q*48,q*48);lc.globalAlpha=1}
  else if(f.k=='puff'){lc.globalAlpha=clamp(1-a/400,0,1);tile('e_smoke',X,Y);lc.globalAlpha=1}
  else if(f.k=='block'){D=250;lc.fillStyle='#ffe9a0';for(let j=0;j<5;j++)lc.fillRect(X+16+Math.cos(j*1.26)*a*.07,Y+14+Math.sin(j*1.26)*a*.07,2,2)}
  else if(f.k=='beam'){D=2200;lc.globalAlpha=(1-a/D)*.75;lc.fillStyle=f.c;const w=6+Math.sin(a/90)*2;lc.fillRect(X+16-w/2|0,Y-70,w|0,96);lc.fillStyle='#fff';lc.fillRect(X+15,Y-70,2,96);lc.globalAlpha=1;lights.push([X+16,Y+8,3])}
  else if(f.k=='item'){D=1500;let x=f.x+f.dx*Math.min(1,a/380),y=f.y+f.dy*Math.min(1,a/380)-(a<380?Math.sin(a/380*Math.PI)*.8:0);if(a>1050&&playing){const q=((a-1050)/450)**2;x+=(me[0]-x)*q;y+=(me[1]-y)*q}const u=Math.round(x*32-ox),v=Math.round(y*32-oy),s=spr(f.i);if(f.c){lc.globalAlpha=.5+Math.sin(a/80)*.2;lc.fillStyle=f.c;lc.fillRect(u+6,v+8,20,18);lc.globalAlpha=1}lc.drawImage(atlas,s[0],s[1],32,32,u+4,v+6,24,24)}
  else if(f.k=='slash'){D=230;const q=a/D,c=X+16,d=Y+15,b=Math.atan2(f.dy,f.dx);if(a<D){lc.save();lc.translate(c,d);lc.rotate(b);lc.globalAlpha=1-q*.8;for(let n=0;n<9;n++){const w=-1.2+n*.3;if(n/9>q*2.2)continue;lc.fillStyle=n%2?'#fff':'#ffe9a0';lc.fillRect(Math.cos(w)*17-2,Math.sin(w)*17-2,n>2&&n<7?5:3,n>2&&n<7?5:3)}lc.restore();lc.globalAlpha=1}}
  else if(f.k=='rune'){D=520;const q=a/D;if(a<D){lc.save();lc.translate(X+16,Y+28);lc.scale(1,.5);lc.rotate(t/260);lc.globalAlpha=1-q;lc.strokeStyle=f.c;lc.lineWidth=2;const r=10+q*14;lc.strokeRect(-r,-r,r*2,r*2);lc.rotate(.785);lc.strokeRect(-r,-r,r*2,r*2);lc.restore();lc.globalAlpha=1;lights.push([X+16,Y+16,3])}}
  else if(f.k=='fogao')D=fogaoDraw(f,a);
  else if(f.k=='mark'){D=350;tile('cur',X,Y)}
  else if(f.k=='corpse')D=2600;
  if(a>D)fx.splice(i,1)}
 for(let i=parts.length;i--;){const p=parts[i],a=(t-p.t)/p.l;if(a>1){parts.splice(i,1);continue}const s=(t-p.t)/1000;lc.globalAlpha=1-a*a;lc.fillStyle=p.c;lc.fillRect(Math.round(p.x+p.vx*s-ox),Math.round(p.y+p.vy*s+70*s*s-oy),p.s,p.s)}lc.globalAlpha=1;
 for(const l of GL)lights.push(l);GL.length=0;
 if(R==0)tempoDraw(t);else if(R==DGR&&DG.on)bioAr(t);avDraw(t);estAr(t);
 // luz: noite na superfície, escuro nas cavernas
 const hr=(Date.now()/60000%24)/24;dayA=rg.priv?.18:rg.dg?DGS[DG.id].bio?.12:.45:R?.8:clamp((Math.cos(hr*Math.PI*2)-.25)*.75,0,.5);
 if(dayA>.02){lic.globalCompositeOperation='source-over';lic.clearRect(0,0,li.width,li.height);lic.fillStyle=R==5||R==4||R==7||R==9?`rgba(20,2,0,${dayA*.85})`:`rgba(4,6,26,${dayA})`;lic.fillRect(0,0,li.width,li.height);lic.globalCompositeOperation='destination-out';const L=(x,y,r)=>{const g=lic.createRadialGradient(x/4,y/4,1,x/4,y/4,r*8);g.addColorStop(0,'rgba(0,0,0,.95)');g.addColorStop(.5,'rgba(0,0,0,.6)');g.addColorStop(1,'rgba(0,0,0,0)');lic.fillStyle=g;lic.fillRect(x/4-r*8,y/4-r*8,r*16,r*16)};if(playing)L(me[0]*32-ox+16,me[1]*32-oy+(EHC(S.rc)?-45:16),EHC(S.rc)?10:6.5);for(const l of lights)L(l[0],l[1],l[2]*(1+Math.sin(t/110+l[0])*.04));lc.drawImage(li,0,0,li.width*4,li.height*4)}
 cx.imageSmoothingEnabled=Z%1!=0;cx.drawImage(lo,0,0,VW*Z,VH*Z);cx.imageSmoothingEnabled=false;
 // nomes, barras e números
 const fs=Math.max(17,Math.round(Z*9),Math.round(Math.min(3,devicePixelRatio||1)*13));cx.textAlign='center';cx.lineJoin='round';
 const txt=(s,x,y,c,z=fs)=>{cx.font=`${z}px Jersey,monospace`;cx.lineWidth=Math.max(3,z/5);cx.strokeStyle='#000';cx.strokeText(s,x,y);cx.fillStyle=c;cx.fillText(s,x,y)};
 // nome com aura: brilho em volta, cores correndo e faíscas
 const aura=(n,x,y,id)=>{const C=AURAS[id].c,z=Math.round(fs*1.22),L=C.length;cx.font=`${z}px Jersey,monospace`;const w=cx.measureText(n).width,sh=t/1400;cx.save();cx.globalCompositeOperation='lighter';for(let i=3;i;i--){cx.globalAlpha=.13+Math.sin(t/260+i)*.04;cx.lineWidth=i*z*.24;cx.strokeStyle=C[(Math.floor(t/500)+i)%L];cx.strokeText(n,x,y)}cx.restore();cx.lineWidth=Math.max(3,z/5);cx.strokeStyle='#1a0d02';cx.strokeText(n,x,y);const g=cx.createLinearGradient(x-w/2,0,x+w/2,0);for(let i=0;i<=8;i++){const k=((i/8*L-sh*2)%L+L)%L;g.addColorStop(i/8,C[Math.floor(k)%L])}cx.fillStyle=g;cx.fillText(n,x,y);const u=Math.max(1,Math.round(Z*.7));for(let i=0;i<7;i++){const k=(t/1500+i/7)%1,X=x-w/2-4+((i*61)%100)/100*(w+8),Y_=y+2-k*z*1.35,s=k<.5?2:1;cx.globalAlpha=1-k;cx.fillStyle=C[i%L];cx.fillRect(X-u*s,Y_,u*(s*2+1),u);cx.fillRect(X,Y_-u*s,u,u*(s*2+1))}cx.globalAlpha=1};
 for(const[a,b,n,h,s,who,boss,mp,nc]of tags){const x=(a*32-ox+16)*Z,y=(b*32-oy-2-(s-1)*34-(who&&(who.voa||who.vt)?altura(who)*20:0))*Z,c=h<0?'#7ec8ff':h>.94?'#3be04b':h>.6?'#7bd44a':h>.3?'#e6cf2f':h>.1?'#ff5a2a':'#c01515',bw=(boss?44:26)*Z,bh=3*Z;const au=who&&(who==P?S.aura:who.au);if(au&&AURAS[au])aura(n,x,y-bh-3,au);else txt(n,x,y-bh-3,nc||(boss?'#ffb020':c));const gu=who&&(who==P?minhaG():who.isP?who.gu:null);if(h>=0){cx.fillStyle='#000';cx.fillRect(x-bw/2-Z/2,y-bh,bw+Z,bh+Z/2);cx.fillStyle=c;cx.fillRect(x-bw/2,y-bh+Z/2,Math.round(bw*clamp(h,0,1)),bh-Z/2);if(mp>=0){cx.fillStyle='#000';cx.fillRect(x-bw/2-Z/2,y+Z/2,bw+Z,2*Z);cx.fillStyle='#3f7bff';cx.fillRect(x-bw/2,y+Z/2,bw*clamp(mp,0,1),1.5*Z)}}
  let up=0;if(gu){txt(`<${gu[1]}>`,x,y-bh-fs-(au?6:2),gwCamp(gu[0])?'#ffd84a':'#d9a6ff',Math.round(fs*.9));up=fs*.95}if(who&&(who==P?S.hist&&S.hist.fim:who.ti)){txt('Salvador de Esmerot',x,y-bh-fs-up-(au?6:2),'#ffd23a',Math.round(fs*.82));up+=fs*.95}
  if(who&&ehTop(n.replace(/ \[\d+\]$/,''))){const u=Math.max(1,Math.round(Z*.8)),X=Math.round(x),Y_=Math.round(y-bh-fs-up-(au?7:3));cx.fillStyle='#4a2304';cx.fillRect(X-6*u,Y_-8*u,12*u,8*u);cx.fillStyle='#ffcf4a';cx.fillRect(X-5*u,Y_-3*u,10*u,2*u);for(const k of[-5,-1,3])cx.fillRect(X+k*u,Y_-7*u,2*u,4*u);cx.fillStyle='#ff5a4a';cx.fillRect(X-u,Y_-3*u,2*u,u);up+=9*u}
  if(who&&who.say&&t-who.say.s<5000)txt(who.say.t,x,y-bh-fs-8-up,'#ffe14a')}
 for(let i=fl.length;i--;){const f=fl[i],a=(t-f.s)/1000;if(a>1){fl.splice(i,1);continue}cx.globalAlpha=a>.7?(1-a)/.3:1;txt(String(f.t),(f.x*32-ox+16+f.o)*Z,(f.y*32-oy+8-a*30)*Z,f.c,fs+2);cx.globalAlpha=1}
 if(bigT){const a=(t-bigT.s)/2400;if(a>1)bigT=null;else{cx.globalAlpha=a>.7?(1-a)/.3:1;const z=Math.min(fs*2.2,cv.width/(bigT.t.length*.62));txt(bigT.t,cv.width/2,cv.height*.24-(a<.1?(1-a*10)*20:0),bigT.c,Math.round(z));cx.globalAlpha=1}}
 }
