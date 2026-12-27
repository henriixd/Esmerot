// Esmerot: mascotes. Seguem o dono, todo mundo vê, e cada um dá uma ajuda
'use strict';
const PETS={rat:{n:'Ratinho Sortudo',p:300,d:'+15% de ouro',ouro:.15},frog:{n:'Sapinho Pulador',p:800,d:'+10% de vida',hp:.1},wolf:{n:'Lobinho Fiel',p:2000,d:'+10% de experiência',xp:.1},ghost:{n:'Fantasminha',p:5000,d:'10% mais rápido',vel:.1},pbear:{n:'Ursinho Polar',p:10000,d:'+20% de vida e +15% de ouro',hp:.2,ouro:.15},hhound:{n:'Cãozinho de Fogo',p:25000,d:'+15% de dano',dmg:.15},gdrag:{n:'Dragãozinho Dourado',p:100000,d:'+20% de dano, +20% de experiência e +20% de ouro',dmg:.2,xp:.2,ouro:.2}};
const okPet=k=>typeof k=='string'&&Object.hasOwn(PETS,k)?k:'',petB=a=>S&&S.pet&&PETS[S.pet]&&PETS[S.pet][a]||0;
function petIni(){S.pets=Array.isArray(S.pets)?S.pets.filter(okPet):[];S.pet=S.pets.includes(S.pet)?S.pet:''}
function usaPet(k){S.pet=S.pet==k?'':k;calc();S.hp=Math.min(S.hp,ST.hp);P.pp=null;dirty=1;sendMe();save();SFX.page?.()}
function compraPet(k){const K=PETS[k];if(S.pets.includes(k)||!gemPay(K.p))return;S.pets.push(k);S.pet='';usaPet(k);big(K.n+'!','#8ff08a');SFX.rare();puffs(P.x,P.y,30,['#8ff08a','#fff'],1.6,1.4);log(`${K.n} agora é seu mascote! ${K.d}.`,'epic');save(true)}
const petImg=k=>{const c=el('canvas'),R=mobL(k);c.width=UI.PW;c.height=UI.PH;c.getContext('2d').drawImage(pose(R.L,'',R.ty,'idle',0),0,0);return c};
// anda para o quadrado que o dono acabou de deixar
function petPos(o){const t=now();let q=o.pp;if(!q||Math.max(Math.abs(q.x-o.x),Math.abs(q.y-o.y))>4)q=o.pp={x:o.fx,y:o.fy,fx:o.fx,fy:o.fy,t0:t,dur:1,ot:o.t0,id:7};
 if(q.ot!=o.t0){q.ot=o.t0;if(o.fx!=q.x||o.fy!=q.y){const l=lerp(q);q.fx=l[0];q.fy=l[1];if(o.fx!=q.x)q.flip=o.fx>q.fx;q.x=o.fx;q.y=o.fy;q.t0=t;q.dur=Math.max(90,o.dur)}}
 else if(q.x==o.x&&q.y==o.y&&t>q.t0+q.dur+200){q.fx=q.x;q.x+=o.flip?-1:1;q.fy=q.y;q.t0=t;q.dur=260}return q}
function petsTab(bd,re){const li=UI.li,nf=UI.nf;bd.append(el('p','','O mascote anda atrás de você, todo mundo vê, e ele nunca morre. Use um de cada vez.'));for(const k in PETS){const K=PETS[k],o=S.pets.includes(k);bd.append(li(petImg(k),K.n,K.d,o?(S.pet==k?'Guardar':'Usar'):`${nf(K.p)} gemas`,()=>{o?usaPet(k):compraPet(k);re()}))}}
