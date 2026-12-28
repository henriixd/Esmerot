// Esmerot: voo das armaduras com asas (Rei Sol e Imperador Dragão). Passa por cima de parede, água, casa e monstro
'use strict';
const podeVoar=()=>!!(S&&!(S.rc&&S.rc[0]==7)&&(S.rc&&(S.rc[0]==3||RACAS[S.rc[0]].voa)||S.skin&&SKINS[S.skin]&&SKINS[S.skin].voa)),VOO=.5;
// no ar só não dá para sair do lugar onde você está (cada masmorra tem seu limite)
function ceu(x,y){const r=REG[regOf(P.x,P.y)];return!!r&&x>r.x&&y>r.y&&x<r.x+r.w-1&&y<r.y+r.h-1&&regOf(x,y)==regOf(P.x,P.y)}
const chao=(x,y)=>ceu(x,y)&&!!REACH[I(x,y)]&&!blockedT(x,y)&&!occ(x,y)&&!PORT[I(x,y)];
function lugarPouso(){if(chao(P.x,P.y))return[P.x,P.y];for(let r=1;r<40;r++){let b=null,bd=1e9;for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if(Math.max(Math.abs(i),Math.abs(j))==r&&chao(P.x+i,P.y+j)){const d=Math.hypot(i,j);if(d<bd){bd=d;b=[P.x+i,P.y+j]}}if(b)return b}return null}
function voar(on){if(!playing||!S||S.hp<=0)return;if(on===undefined)on=!P.voa;if(on==!!P.voa)return;if(on&&!podeVoar())return log(S.rc[0]==7?'O Dragão de três cabeças é pesado demais para voar. Mas olha a força!':'Só voa quem virou uma forma com asas, ou quem usa a Armadura do Rei Sol ou a do Imperador Dragão.','warn');
 path=null;if(!on){const q=lugarPouso();if(q&&(q[0]!=P.x||q[1]!=P.y)){const l=lerp(P);P.fx=l[0];P.fy=l[1];P.d=q[0]>P.x?1:q[0]<P.x?3:q[1]>P.y?2:0;P.x=q[0];P.y=q[1];P.t0=now();P.dur=clamp(Math.hypot(P.x-P.fx,P.y-P.fy)*70,120,900);reveal()}else if(!q)return tp(60,62)}
 P.voa=on?1:0;P.vt=now();nearT=0;const C=EHC(S.rc)?[HC.COLP[S.rc[1]].l,HC.COLP[S.rc[1]].e[4]]:S.skin=='dragao'?['#ff8a2b','#ffd84a']:['#fff2a8','#ffc21e'];puffs(P.x,P.y+.3,22,C,1.8,1);SFX.portal();if(on&&!voar.d){voar.d=1;log('Você está voando! Passe por cima de paredes, água e monstros. Aperte F ou toque em Pousar para descer.','good')}dirty=1;sendMe();voarBtn()}
function voarBtn(){const b=$('#bvoar');b.hidden=!playing||!podeVoar();if(!b.hidden){const t=P.voa?'Pousar':'Voar';if(b.textContent!=t)b.textContent=t;b.classList.toggle('on',!!P.voa)}if(playing&&P.voa&&(!podeVoar()||S.hp<=0)){if(S.hp<=0){P.voa=0;P.vt=now()}else voar(false)}}
// altura do boneco no ar, com subida e descida macias
const altura=o=>{const k=clamp((now()-(o.vt||-1e4))/280,0,1);return(o.voa?k:1-k)};
$('#bvoar').onclick=()=>voar();setInterval(voarBtn,200);
