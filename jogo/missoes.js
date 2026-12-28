// Esmerot: missões. Caçadas até a parte X, limpeza de cada lugar, caça por nível e caça de chefes. São 12.927 no total
'use strict';
for(let i=ROMA.length;i<60;i++)ROMA.push('X'.repeat((i+1)/10|0)+['','I','II','III','IV','V','VI','VII','VIII','IX'][(i+1)%10]);for(let i=39;i<60;i++)ROMA[i]=ROMA[i].replace('XXXXX','L').replace('XXXX','XL');
const EVN={pesca:['Mestre da pesca','Pesque com a tecla E do lado da água.'],torre:['Escalada da Torre','Vença andares da Torre Infinita.'],bau:['Caçador de baús','Abra baús no mapa ou nas masmorras.'],ouro:['Febre do ouro','Derrote monstros dourados.'],sant:['Peregrino','Reze nos santuários.'],dung:['Explorador de masmorras','Vença qualquer masmorra.'],grup:['Time unido','Vença masmorras com um grupo.'],chefe:['Terror dos chefes','Derrote qualquer chefe.']},
// 9.800 missões novas: as 1.000 masmorras, monstros até a parte XXX, lugares e níveis novos e desafios
 QX=[60,75,90,110,130,150,175,200,230,260,300,340,380,420,460,500,550,600,650,700];
function maisMiss(poe,cheio,NB,perto,chef){const nv=lv=>chef(Math.min(100000,lv))||'fiend_16';
 for(const e in EVN)for(let r=0;r<50;r++)poe({id:'v'+e+'.'+r,t:'v',e,k:'wolf',lv:1+r*r*8,q:{pesca:5,torre:3,bau:5,ouro:2,sant:2,dung:2,grup:1,chefe:3}[e]*(r+1),r,ant:r?'v'+e+'.'+(r-1):''});
 for(const lv of[50000,52000,54000,56000,58000,60000,62000,64000,66000,68000,70000,72500,75000,77500,80000,82500,85000,87500,90000,92500,95000,98000])for(let r=0;r<20;r++)poe({id:'n'+lv+'.'+r,t:'n',k:perto(lv),lv,q:20+r*r*9+r*30,r,ant:r?'n'+lv+'.'+(r-1):''});
 for(const lv of[62500,75000,87500,100000])for(let r=0;r<10;r++)poe({id:'b'+lv+'.'+r,t:'b',k:chef(lv),lv,q:[1,3,5,8,12,16,20,25,30,40][r],r,ant:r?'b'+lv+'.'+(r-1):''});
 for(let r=0;r<2;r++)for(let d=0;d<1000;d++)poe({id:'d'+d+'.'+r,t:'d',d,k:DGS[d].b,lv:DGS[d].lv,q:[1,3][r],r,ant:r?'d'+d+'.0':''});
 for(let d=0;d<1000;d++)poe({id:'e'+d+'.0',t:'d',g:1,d,k:DGS[d].b,lv:DGS[d].lv,q:1,r:0,ant:''});
 for(let j=0;j<20;j++)for(const k of NB){const b=MON[k].boss,r=(b?8:10)+j;poe({id:k+'.'+r,k,q:b?35+j*8:QX[j]*20,r,lv:MON[k].lv,ant:k+'.'+(r-1)})}
 for(let r=2;r<8&&!cheio();r++)for(let d=0;d<1000;d++)poe({id:'d'+d+'.'+r,t:'d',d,k:DGS[d].b,lv:DGS[d].lv,q:[0,0,5,8,12,20,30,50][r],r,ant:'d'+d+'.'+(r-1)})}
// progresso que não vem de matar monstro
function missEv(e,n=1,f){for(const id in S.task){const m=MISSI[id];if(!m||S.task[id]>=m.q||!(m.t=='v'&&m.e==e||f&&f(m)))continue;S.task[id]=Math.min(m.q,S.task[id]+n);dirty=1;if(S.task[id]>=m.q){log(`Missão completa: ${missN(m)}! Fale com a Capitã Bruna.`,'good');big('Missão completa!','#7de03a')}}}
const missN=m=>m.t=='z'?`Limpeza: ${REG[m.z].n} ${ROMA[m.r]}`:m.t=='d'?`${dgNome(m.d)}: ${m.g?'em grupo':'vencer'} ${ROMA[m.r]}`:m.t=='v'?`${EVN[m.e][0]} ${ROMA[m.r]}`:m.t=='b'?`Caça-chefes nível ${m.lv.toLocaleString('pt-BR')} ${ROMA[m.r]}`:m.t=='n'?`Caçador nível ${m.lv.toLocaleString('pt-BR')} ${ROMA[m.r]}`:`${MON[m.k].n} ${ROMA[m.r]}`,
 missD=m=>m.t=='d'?`Masmorra ${m.d+1}, nível ${m.lv.toLocaleString('pt-BR')}. Fale com o Guia das Masmorras. `:m.t=='v'?EVN[m.e][1]+' ':m.t=='z'?'Vale qualquer monstro desse lugar. ':m.t=='b'?`Vale qualquer chefe do nível ${m.lv.toLocaleString('pt-BR')} para cima. `:`Vale qualquer monstro do nível ${m.lv.toLocaleString('pt-BR')} para cima. `,
 missOk=(m,b)=>m.t=='d'||m.t=='v'?false:m.t=='z'?b.reg==m.z:m.t=='b'?!!MON[b.k].boss&&MON[b.k].lv>=m.lv:m.t=='n'?MON[b.k].lv>=m.lv:m.k==b.k,
 missK=m=>m.t=='d'||m.t=='v'?[]:m.t=='z'?[...new Set(REG[m.z].m||MB.filter(b=>b.reg==m.z&&!MON[b.k].boss).map(b=>b.k))]:m.t=='n'?[m.k]:[m.k];
{const alvo=12927,cheio=()=>MISS.length>=alvo,poe=m=>{if(!cheio()){MISS.push(m);MISSI[m.id]=m}},NB=Object.keys(MON).filter(k=>k!='mundo');
 for(const m of MISS){m.ant=m.r?m.k+'.'+(m.r-1):'';m.last=false}
 for(const k of NB){const M=MON[k],b=M.boss,q0=b?1:Math.max(10,Math.min(40,Math.round(10+M.lv*.35)));(b?[12,16,20,25,30]:[20,25,30,40,50]).forEach((x,j)=>{const r=(b?3:5)+j;poe({id:k+'.'+r,k,q:q0*x,r,lv:M.lv,ant:k+'.'+(r-1)})})}
 const perto=lv=>NB.filter(k=>!MON[k].boss).sort((a,b)=>Math.abs(MON[a].lv-lv)-Math.abs(MON[b].lv-lv))[0];
 REG.forEach((R,z)=>{if(R.priv||R.dg)return;const lv=z?Math.max(1,R.lv):1,k=z?R.m[2]||R.m[0]:'wolf';[25,60,120,200,300,450,600,800,1000,1500,1700,1900,2100,2300,2500,2700,2900,3100,3300,3500].forEach((q,r)=>poe({id:'z'+z+'.'+r,t:'z',z,k,q,r,lv:Math.max(1,Math.round(lv+r*lv*.03)),ant:r?'z'+z+'.'+(r-1):''}))});
 const NV=[10,20,30,40,50,60,70,100,150,200,250,300,400,500,600,700,800,900,1000,1200,1400,1600,1800,2000,2300,2600,2900,3200,3600,4000,4400,4800,5200,5600,6000,6400,6800,7200,7600,8000,8300,8600,8900,9200,9500],NN=[...NV,9800,10500,11500,12500,13500,14500,15500,16500,17500,18500,19500,20500,21500,22500,23500,24500,25500,26500,27500,28500,29500,30500,32000,33500,35000,36500,38000,39500,41000,42500,44000,45500,46500,47500,48000],
  QN=[30,75,150,250,400,600,800,1000,1300,1700,1900,2100,2300,2500,2700,2900,3100,3300,3500,4000],chef=lv=>NB.filter(k=>MON[k].boss&&MON[k].lv>=lv).sort((a,b)=>MON[a].lv-MON[b].lv)[0];
 // caça de chefes
 for(let r=0;r<10;r++)for(const lv of [15,40,70,280,600,1500,2900,4400,6100,8100,10000,16500,25500,37500,50000]){const k=chef(lv);if(k)poe({id:'b'+lv+'.'+r,t:'b',k,lv,q:[1,3,5,8,12,16,20,25,30,40][r],r,ant:r?'b'+lv+'.'+(r-1):''})}
 for(let r=0;r<20&&!cheio();r++)for(const lv of NN)poe({id:'n'+lv+'.'+r,t:'n',k:perto(lv),lv,q:QN[r],r,ant:r?'n'+lv+'.'+(r-1):''});
 maisMiss(poe,cheio,NB,perto,chef);
 // a última parte de cada caçada pode ser repetida
 const fim={};for(const m of MISS){const g=m.id.slice(0,m.id.lastIndexOf('.'));if(!fim[g]||m.r>fim[g].r)fim[g]=m}for(const g in fim)fim[g].last=true;
 MISS.sort((a,b)=>a.lv-b.lv||a.r-b.r)}
