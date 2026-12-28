// Esmerot: botão Seguir (anda sozinho até o lugar da missão, sem atacar) e ataque pelo toque
'use strict';
const SEG={on:false,t:0,id:'',falha:0},TOQUE=matchMedia('(pointer:coarse)').matches;
// para onde ir: missão pronta, missão de caça, história ou treino
function segAlvo(){const act=Object.keys(S.task).filter(i=>MISSI[i]),br=NPC.find(n=>n.t=='task');if(act.some(i=>S.task[i]>=MISSI[i].q))return{n:br.n,x:br.x,y:br.y,fim:'Missão pronta! Fale com a Capitã Bruna para receber o prêmio.',npc:br};
 if(lvOf(S.xp)>=EVONV&&!S.evoN&&!RACAS[S.rc[0]].evo||lvOf(S.xp)>=EVONV2&&!S.evoN2&&RACAS[S.rc[0]].evo==1){const m=NPC.find(n=>n.t=='evo');return{n:m.n,x:m.x,y:m.y,fim:'Este é o Mestre Aurion. Ele cuida das evoluções.',npc:m}}
 const c=act.filter(i=>S.task[i]<MISSI[i].q).flatMap(i=>missK(MISSI[i]));if(c.length)return{k:c,fim:'Chegamos! Aqui ficam os monstros da sua missão.'};
 const F=hFase(),h=hProx(),b=F==1?CHAVE:F==2?FINAL:h&&h[0];if(b&&F<3&&ST.lv>=MON[b].lv*.8)return{k:[b],fim:`Chegamos! ${MON[b].n} está logo ali. Prepare as poções!`};
 let top=null;for(const m of MB){const M=MON[m.k];if(!M.boss&&M.lv<=ST.lv*1.05+1&&(!top||M.lv>MON[top].lv))top=m.k}return{k:[top],fim:`Chegamos! Treine com ${MON[top].n} para ficar mais forte.`,tr:1}}
// caminho pelo mundo inteiro, passando pelas entradas das masmorras
function caminho(a){const alvo=new Uint8Array(W*H);let tem=0;const mk=(x,y,r)=>{for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const u=x+i,v=y+j;if(u<0||v<0||u>=W||v>=H||blockedT(u,v)||PORT[I(u,v)]||regOf(u,v)!=regOf(x,y)||!los(u,v,x,y))continue;alvo[I(u,v)]=1;tem=1}};
 if(a.npc)mk(a.x,a.y,2);else for(const m of MB)if(a.k.includes(m.k)&&(!m.dead||MON[m.k].boss))mk(m.hx,m.hy,MON[m.k].boss?6:3);if(!tem)return null;
 const pr=new Int32Array(W*H).fill(-1),s=I(P.x,P.y),q=[s];pr[s]=-2;for(let n=0;n<q.length;n++){const c=q[n];if(alvo[c]&&n){const p=[];let k=c;while(pr[k]!=-2){p.push([k%W,k/W|0]);k=pr[k]}p.reverse();let u=[P.x,P.y],i=0;for(;i<p.length;i++){if(Math.max(Math.abs(p[i][0]-u[0]),Math.abs(p[i][1]-u[1]))>1)break;u=p[i]}return{p:p.slice(0,i),total:p.length}}
  if(alvo[c])return{p:[],total:0};const x=c%W,y=c/W|0,po=PORT[c];if(po&&n){const d=I(po.x,po.y);if(pr[d]==-1){pr[d]=c;q.push(d)}continue}
  for(const[i,j]of[[0,-1],[1,0],[0,1],[-1,0],[1,-1],[1,1],[-1,1],[-1,-1]]){const u=x+i,v=y+j;if(u<0||v<0||u>=W||v>=H)continue;const d=I(u,v);if(pr[d]!=-1||!passa(u,v)||(i&&j&&(!passa(x+i,y)||!passa(x,y+j))))continue;pr[d]=c;q.push(d)}}return null}
function seguir(on){if(!playing||S.hp<=0)return;if(on===undefined)on=!SEG.on;if(!on){if(SEG.on){SEG.on=false;path=null;log('Parou de seguir a missão.','warn')}return segBtn()}
 if(S.botOn)return log('Desligue o Bot primeiro para seguir a missão.','warn');if(P.voa)voar(false);const a=segAlvo();target=null;held.clear();P.talk=null;path=null;SEG.on=true;SEG.falha=0;SEG.t=0;log(a.npc?`Indo até ${a.n}.`:`Indo até ${a.k.map(k=>MON[k].n).slice(0,2).join(' ou ')}${a.k[0]&&MB.some(m=>m.k==a.k[0])?`, em ${REG[MB.find(m=>m.k==a.k[0]).reg].n}`:''}. Toque no direcional para parar.`,'good');segTick();segBtn()}
function segTick(){if(!SEG.on)return;if(!playing||S.hp<=0||S.botOn||P.voa){SEG.on=false;return segBtn()}if(held.size){SEG.on=false;log('Você assumiu o controle.','warn');return segBtn()}target=null;
 const t=now();if(t<P.t0+P.dur||t<(P.lock||0)||path&&path.length)return;const a=segAlvo(),c=caminho(a);if(!c){if(++SEG.falha>8){SEG.on=false;log('Não achei um caminho a pé até lá. Tente pelo teleportador.','warn');segBtn()}return}SEG.falha=0;
 if(!c.p.length){SEG.on=false;SFX.page();log(a.fim,'good');big('Chegamos!','#8ff08a');if(a.npc)talk(a.npc);return segBtn()}path=c.p}
function segBtn(){const b=$('#chase'),t=SEG.on?'Parar':'Seguir';if(b.textContent!=t)b.textContent=t;b.classList.toggle('on',SEG.on)}
$('#chase').onclick=()=>seguir();setInterval(()=>{try{segTick()}catch(e){console.error(e)}},60);
// Atacar no celular: continua no mesmo alvo até ele cair e já solta uma habilidade
function atacar(){if(!playing||S.hp<=0)return;SEG.on&&seguir(false);P.atkT=now();if(P.voa&&target&&target.dead)target=null;if(!target||target.dead||target.reg!=regOf(P.x,P.y)||dist(target,P)>9){const l=MB.filter(m=>!m.dead&&m.reg==regOf(P.x,P.y)&&dist(m,P)<=9).sort((a,b)=>dist(a,P)-dist(b,P)||a.hp-b.hp),v=l.find(m=>los(P.x,P.y,m.x,m.y))||l[0];if(!v)return log('Nenhum monstro por perto.','warn');setTarget(v)}P.solto=0;if(dist(P,target)>ST.rng)log(`${target.isP?target.n:MON[target.k].n} está longe. Chegue mais perto para bater.`,'warn');if(!safe(P))botCast(1)}
$('#atk').onclick=atacar;
// apanhando ou no meio da briga: mira sozinho no mais perto, mas só vai atrás se você mandou atacar
setInterval(()=>{if(!playing||!S||S.hp<=0||S.botOn||SEG.on||target&&!target.dead||safe(P))return;const t=now(),br=t-(P.atkT||-1e5)<6000;if(!br&&t-(P.flash||-1e5)>2500)return;const m=nearest(br?5:2);if(m){setTarget(m);if(!br)P.solto=1;else P.atkT=t}},250);
