// Esmerot: combate. Esquiva, combo, efeitos dos elementos, golpes avisados dos chefes, duelo e honra no PvP
'use strict';
const ESQ={cd:2600,dur:420},COMBO={n:0,t:0},AVISOS=[];
// ---------- esquiva: pula 2 quadrados e não leva dano durante o pulo
function esquiva(){if(!playing||!S||S.hp<=0)return;const t=now();if((P.cd.esq||0)>t)return;let a=0,b=0;for(const h of held){a+=DIR[h][0];b+=DIR[h][1]}a=Math.sign(a);b=Math.sign(b);if(!a&&!b){[a,b]=DIR[P.d]}
 let x=P.x,y=P.y,n=0;for(let i=0;i<2;i++){const u=x+a,v=y+b,ok=P.voa?ceu(u,v):passaL(u,v)&&!PORT[I(u,v)]&&!(a&&b&&!passa(x+a,y)&&!passa(x,y+b));if(!ok)break;x=u;y=v;n++}
 P.cd.esq=t+ESQ.cd;P.esq=t+ESQ.dur;if(n){const l=lerp(P);P.fx=l[0];P.fy=l[1];P.x=x;P.y=y;P.t0=t;P.dur=150;path=null;if(a)P.flip=a>0;P.d=a?(a>0?1:3):(b>0?2:0);reveal()}puffs(P.fx,P.fy+.2,10,['#fff','#cfe6ff','#9fb8d8'],1.3,.8);SFX.step();SFX.swing();dirty=1;sendMe();esqBtn()}
function esqBtn(){const b=$('#esq');if(!b||!playing)return;const f=Math.max(0,(P.cd.esq||0)-now())/ESQ.cd;b.style.setProperty('--f',(f*100).toFixed(0)+'%');b.classList.toggle('off',f>0)}
$('#esq').onclick=esquiva;setInterval(esqBtn,90);
addEventListener('keydown',e=>{if(e.key=='Shift'&&!e.repeat&&playing&&document.activeElement!=$('#ci')&&$('#modal').hidden){e.preventDefault();esquiva()}});
const intocavel=()=>(P.esq||0)>now()||(P.prot||0)>now();
// ---------- combo: acertar sem parar aumenta o dano, até +30%
function comboMais(){const t=now();if(t-COMBO.t>3000)COMBO.n=0;COMBO.t=t;COMBO.n++;const e=$('#combo');e.hidden=COMBO.n<3;e.querySelector('b').textContent=COMBO.n+'x';e.querySelector('i').textContent='+'+Math.min(30,COMBO.n)+'% de dano';e.classList.remove('pop');void e.offsetWidth;e.classList.add('pop')}
const comboB=()=>1+(now()-COMBO.t<3000?Math.min(30,COMBO.n):0)/100;
setInterval(()=>{if(COMBO.n&&now()-COMBO.t>3000){COMBO.n=0;$('#combo').hidden=true}},200);
// ---------- efeitos dos elementos nos monstros
function tira(m,d,c){if(m.dead||!(d>0))return;d=Math.max(1,Math.round(d));float(m.x,m.y,d,c);puffs(m.x,m.y,3,c,.7);if(m.own=='me'||!m.own){m.by.me=1;m.hp-=d;if(m.hp<=0)killM(m)}else{m.hp=Math.max(1,m.hp-d);ring('h',[m.id,d])}}
function efeito(m,d,e){if(m.dead||m.isP||m.k=='mundo'||m.efN)return;const t=now(),E=m.ef||={},bs=MON[m.k].boss;
 const vezes=(n,ms,k,c)=>{for(let i=1;i<=n;i++)setTimeout(()=>{if(playing&&!m.dead)tira(m,d*k,c)},i*ms)};
 if((e=='fogo'||e=='terra')&&!(E[e]>t)){E[e]=t+3000;if(e=='fogo')vezes(3,700,.1,'#ff8a2b');else vezes(4,700,.07,'#7de03a')}
 else if(e=='gelo'){E.gelo=t+2200;m.mv=Math.max(m.mv,t+(bs?300:900))}
 else if(e=='energia'&&!(E.tonto>t)&&Math.random()<(bs?.04:.16)){E.tonto=t+4000;E.raio=t+900;m.mv=Math.max(m.mv,t+900);m.atk=Math.max(m.atk,t+900);m.ratk=Math.max(m.ratk,t+900);float(m.x,m.y-.6,'Atordoado!','#ffe14a')}
 else if(e=='sombra')E.sombra=t+3500}
const fraco=m=>m&&m.ef&&m.ef.sombra>now()?.75:1;
// cor por cima do monstro enquanto o efeito dura
function efCor(m){const E=m.ef,t=now();return!E?'':E.raio>t?'#ffe14a':E.gelo>t?'#7fd0ff':E.fogo>t-0&&E.fogo-t>800?'#ff8a2b':E.terra>t&&E.terra-t>200?'#7de03a':E.sombra>t?'#b86bff':''}
// ---------- chefes: marcam o chão antes de bater. Saia do vermelho!
function marca(x,y,r,ms,m){AVISOS.push({x,y,r,t:now(),ms,m})}
function chefeTick(){if(!playing||!S||S.hp<=0){AVISOS.length=0;return}const t=now(),R=regOf(P.x,P.y);
 for(const m of MB){const M=MON[m.k];if(!M.boss||m.k=='mundo'||m.dead||m.reg!=R||dist(m,P)>8||!(m.hp<M.hp||m.wake)||safe(P))continue;if(!m.gA)m.gA=t+2500;if(t<m.gA||m.ef&&m.ef.raio>t)continue;m.gA=t+rnd(4600,6800);const j=Math.random();
  if(j<.45){marca(P.x,P.y,1.6,1100,m)}
  else if(j<.75){marca(m.x,m.y,2.7,1300,m)}
  else for(let i=0;i<4;i++)setTimeout(()=>{if(playing&&!m.dead)marca(P.x+Math.round(rnd(-1,1)*(i?1:0)),P.y+Math.round(rnd(-1,1)*(i?1:0)),1,900,m)},i*420);
  if(!chefeTick.d){chefeTick.d=1;log('O chefe marcou o chão! Saia do vermelho ou use Esquivar (Shift).','warn')}}
 for(let i=AVISOS.length;i--;){const a=AVISOS[i];if(t<a.t+a.ms)continue;AVISOS.splice(i,1);const e=MON[a.m.k].r?MON[a.m.k].r[0]:'terra',c=EL[e]?EL[e][0]:'#ff5a1a';for(const[x,y]of area(a.x,a.y,Math.ceil(a.r)-.0))if(Math.hypot(x-a.x,y-a.y)<=a.r+.2)fx.push({t,k:'hit',x,y,e});puffs(a.x,a.y,24,[c,'#fff'],2,1.5);SFX.boom();shake=t+180;if(Math.hypot(P.x-a.x,P.y-a.y)<=a.r+.2&&!a.m.dead)hurt(Math.round(MON[a.m.k].dm*1.7),MON[a.m.k].n,e,MON[a.m.k].lv)}}
setInterval(()=>{try{chefeTick()}catch(e){AVISOS.length=0}},80);
function avisosDraw(){const t=now();for(const a of AVISOS){const f=clamp((t-a.t)/a.ms,0,1),X=a.x*32-ox+16,Y=a.y*32-oy+16,r=(a.r+.4)*32;lc.fillStyle=`rgba(255,40,20,${(.16+.1*Math.sin(t/60)).toFixed(2)})`;lc.beginPath();lc.ellipse(X,Y,r,r,0,0,7);lc.fill();lc.fillStyle='rgba(255,60,20,.34)';lc.beginPath();lc.ellipse(X,Y,r*f,r*f,0,0,7);lc.fill();lc.strokeStyle='#ff3a1a';lc.lineWidth=2;lc.beginPath();lc.ellipse(X,Y,r,r,0,0,7);lc.stroke()}}
// ---------- duelo: um contra um combinado, em qualquer lugar. Ninguém morre nem perde nada
let DU=null,DUC=null;
const emDuelo=p=>!!(DU&&p&&p.peer==DU.peer&&now()>=DU.ini);
function duPede(p){if(DU)return log('Você já está em um duelo.','warn');if(ST.lv<PVLV||p.l<PVLV)return log(`Duelo só a partir do nível ${PVLV}.`,'warn');if(dist(p,P)>10||p.reg!=regOf(P.x,P.y))return log(`Chegue mais perto de ${p.n} para desafiar.`,'warn');ring('j',[p.peer,'c']);sendMe();DUC={eu:1,peer:p.peer,t:now()};log(`Desafio enviado para ${p.n}. Espere a resposta.`,'net')}
function duComeca(p){DUC=null;UI.close();DU={peer:p.peer,n:p.n,ini:now()+3000,fim:now()+123000};S.hp=ST.hp;S.mp=ST.mp;target=null;for(let i=0;i<3;i++)setTimeout(()=>DU&&(big(String(3-i),'#ffd84a'),SFX.click()),i*1000);setTimeout(()=>{if(!DU)return;big('LUTEM!','#ff5a4a');SFX.legend();const q=peers[DU.peer];if(q)setTarget(q)},3000);log(`Duelo contra ${p.n}! Começa em 3 segundos.`,'epic');dirty=1}
function duFim(r,avisa){if(!DU)return;const d=DU;DU=null;if(target&&target.isP)target=null;if(avisa){ring('j',[d.peer,avisa]);sendMe()}P.prot=now()+2500;S.hp=Math.max(S.hp,Math.round(ST.hp*.5));if(r=='v'){S.st.duv=(S.st.duv||0)+1;honra(8,d.peer);big('Você venceu o duelo!','#ffd84a');SFX.legend();puffs(P.x,P.y,50,['#ffd84a','#fff','#ff9d00'],2.2,1.8);log(`Você venceu o duelo contra ${d.n}!`,'epic')}else if(r=='p'){S.st.dup=(S.st.dup||0)+1;big('Você perdeu o duelo','#ff9f5a');SFX.die();log(`${d.n} venceu o duelo. Você não perdeu nada!`,'warn')}else log(r||'O duelo terminou empatado.','net');dirty=1;save()}
// chamado quando a vida acabaria: no duelo ninguém morre
function duSalva(){if(!DU||now()<DU.ini)return false;S.hp=1;duFim('p','p');return true}
function duMsg(p,k){if(!playing||muted(p))return;if(k=='c'){if(DU||DUC&&!DUC.eu||S.botOn||!$('#modal').hidden){ring('j',[p.peer,'n']);return}DUC={peer:p.peer,t:now()};SFX.page();UI.win('Desafio de duelo',bd=>{bd.append(el('p','',`${p.n}, nível ${p.l}, desafiou você para um duelo! Ninguém morre e ninguém perde nada.`));const a=el('div','acts'),y=el('button','btn go','Aceitar'),n=el('button','btn','Agora não');y.onclick=()=>{ring('j',[p.peer,'a']);sendMe();duComeca(p)};n.onclick=()=>{DUC=null;UI.close();ring('j',[p.peer,'n']);sendMe()};a.append(y,n);bd.append(a)})}
 else if(k=='a'){if(DUC&&DUC.eu&&DUC.peer==p.peer&&now()-DUC.t<30000)duComeca(p)}
 else if(k=='n'){if(DUC&&DUC.eu&&DUC.peer==p.peer){DUC=null;log(`${p.n} não pode duelar agora.`,'net')}}
 else if(k=='p'){if(DU&&DU.peer==p.peer)duFim('v')}
 else if(k=='s'){if(DU&&DU.peer==p.peer)duFim(`${p.n} saiu do duelo.`)}}
setInterval(()=>{if(DUC&&now()-DUC.t>30000){if(!DUC.eu&&!$('#modal').hidden)UI.close();DUC=null}if(!DU)return;const p=peers[DU.peer];if(!p||!p.reg&&p.reg!==0)return duFim('O outro jogador saiu do duelo.');if(p.reg!=regOf(P.x,P.y)||dist(p,P)>18)return duFim('Vocês ficaram longe demais. O duelo acabou.','s');if(now()>DU.fim)duFim('O tempo acabou! O duelo terminou empatado.','s')},500);
// ---------- honra: ganha vencendo, perde perdendo. O mesmo rival só vale uma vez a cada 5 minutos
const HONRA=[[0,'Recruta','#c9c2b2'],[30,'Guerreiro','#7de03a'],[100,'Veterano','#5fb8ff'],[250,'Gladiador','#c07aff'],[600,'Campeão','#ffb02e'],[1500,'Lenda','#ff5a4a']],tituloH=h=>HONRA.filter(a=>h>=a[0]).at(-1),HVEZ={};
function honra(n,peer){if(n>0&&peer){if(now()-(HVEZ[peer]||-1e9)<300000)return log('Você já ganhou honra desse jogador há pouco tempo.','net');HVEZ[peer]=now();gwPonto(GWP.pvp)}const a=S.st.honra||0,b=Math.max(0,a+n),x=tituloH(a),y=tituloH(b);S.st.honra=b;log(`${n>0?'+':''}${b-a} de honra. Você tem ${b}.`,n>0?'good':'warn');if(b>a&&x!=y){big(`Título novo: ${y[1]}!`,y[2]);log(`Agora você é ${y[1]} no PvP!`,'epic')}}
function pvpWin(){UI.win('PvP',bd=>{const h=S.st.honra||0,t=tituloH(h),px=HONRA.find(a=>a[0]>h),R=(a,b,c)=>{const w=el('div','row'),q=el('b','',b);if(c)q.style.color=c;w.append(el('span','',a),q);bd.append(w)};R('Seu título',t[1],t[2]);R('Honra',px?`${h} (faltam ${px[0]-h} para ${px[1]})`:String(h));R('Vitórias no PvP',String(S.st.pvp||0));R('Derrotas no PvP',String(S.st.pvd||0));R('Duelos vencidos',`${S.st.duv||0} de ${(S.st.duv||0)+(S.st.dup||0)}`);
 const l=Object.values(peers).filter(p=>p.ok&&p.n).map(p=>[p.n,p.ho||0,p.l]).concat([[S.n+' (você)',h,ST.lv]]).sort((a,b)=>b[1]-a[1]).slice(0,10);bd.append(el('p','tm','Ranking de honra de quem está online'));l.forEach((a,i)=>R(`${i+1}. ${a[0]} [${a[2]}]`,`${a[1]}, ${tituloH(a[1])[1]}`,tituloH(a[1])[2]));
 bd.append(el('p','','Duelo: toque num jogador e em Desafiar. Ninguém morre. PvP livre: ligue e lute fora das zonas seguras. Vencer dá honra, perder tira um pouco. Use Esquivar (Shift) para fugir dos golpes.'));const b=el('button','btn go',S.pvp?'Desligar PvP livre':'Ligar PvP livre');b.style.width='100%';b.onclick=()=>{UI.close();togPvp()};bd.append(b)})}
