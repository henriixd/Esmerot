// Esmerot: o que cada classe nova tem de especial. Ajudantes do Necromante e robôs do Engenheiro
'use strict';
const SERVOS=[];
// dano especial: bárbaro ferido, golpe saindo do invisível, e a cura do paladino
function passiva(m){let k=1;if(S.voc==7)k*=1+(1-clamp(S.hp/ST.hp,0,1))*.7;if(P.buff.inv>now()){k*=2;P.buff.inv=0;sendMe()}if(S.voc==8&&S.hp>0&&S.hp<ST.hp&&!((P.cd.fe||0)>now())){P.cd.fe=now()+500;S.hp=Math.min(ST.hp,S.hp+ST.hp*.02);dirty=1}return k}
function chamaServos(s){const t=now(),torre=s.t=='torre',mx=torre?2:6;let n=s.h;for(let j=1;j<4&&n;j++)for(const[a,b]of[[-j,0],[j,0],[0,-j],[0,j],[-j,-j],[j,j],[j,-j],[-j,j]]){if(!n)break;const x=P.x+a,y=P.y+b;if(!free(x,y)||PORT[I(x,y)]||SERVOS.some(q=>q.x==x&&q.y==y))continue;n--;SERVOS.push({k:torre?'torre':'esq',x,y,fx:x,fy:y,t0:t,dur:1,ate:t+(torre?22000:20000),gol:0,mov:0,dm:s.k,id:n*5,born:t,reg:regOf(x,y)});fx.push({t,k:'puff',x,y});puffs(x,y,14,torre?['#ffd84a','#9ad8ff']:['#b86bff','#ddd'],1.4,1.4)}
 while(SERVOS.length>mx)tiraServo(SERVOS[0]);SFX.magic();log(torre?'Robô montado! Ele atira nos monstros perto dele.':'Levantem-se! Os esqueletos lutam ao seu lado.','good')}
function tiraServo(q){const i=SERVOS.indexOf(q);if(i>=0)SERVOS.splice(i,1);puffs(q.x,q.y,10,['#999','#555'],1.2,1.2)}
function servoTick(){if(!playing||!S){SERVOS.length=0;return}const t=now(),r=regOf(P.x,P.y);for(const q of SERVOS.slice()){if(t>q.ate||q.reg!=r||S.hp<=0){tiraServo(q);continue}
  const torre=q.k=='torre',al=target&&!target.dead&&!target.isP&&dist(q,target)<=9?target:MB.filter(m=>!m.dead&&m.reg==r&&dist(m,q)<=(torre?7:5)&&(m.hp<MON[m.k].hp||torre)).sort((a,b)=>dist(a,q)-dist(b,q))[0];
  if(torre){if(al&&dist(al,q)<=7&&los(q.x,q.y,al.x,al.y)&&t>q.gol){q.gol=t+750;lungeAt(q,al);playFx(1,q.x,q.y,al.x,al.y,'energia');ring('e',[1,q.x,q.y,al.x,al.y,'energia',0]);const m=al,d=sdmg(q.dm);setTimeout(()=>playing&&servoFere(m,d,'energia'),200)}continue}
  if(t<q.t0+q.dur)continue;if(al&&dist(al,q)<=1){if(t>q.gol){q.gol=t+900;lungeAt(q,al);const m=al,d=sdmg(q.dm);SFX.swing();setTimeout(()=>playing&&servoFere(m,d,'fisico'),130)}continue}
  const a=al||P;if(!al&&dist(q,P)<=2)continue;if(dist(q,P)>10){q.x=q.fx=P.x;q.y=q.fy=P.y;q.t0=t;q.dur=200;continue}const p=bfs(q.x,q.y,a.x,a.y,11,1,(x,y)=>blockedT(x,y)||!!PORT[I(x,y)]||SERVOS.some(z=>z!=q&&z.x==x&&z.y==y));if(p&&p.length){q.fx=q.x;q.fy=q.y;if(p[0][0]!=q.x)q.flip=p[0][0]>q.x;[q.x,q.y]=p[0];q.t0=t;q.dur=230}}}
function servoFere(m,d,e){if(!m.dead)dmgMob(m,d,e)}
setInterval(()=>{try{servoTick()}catch(e){}},120);
