// Esmerot: missões. Caçadas até a parte X, limpeza de cada lugar, caça por nível e caça de chefes. São 3.127 no total
'use strict';
const missN=m=>m.t=='z'?`Limpeza: ${REG[m.z].n} ${ROMA[m.r]}`:m.t=='b'?`Caça-chefes nível ${m.lv.toLocaleString('pt-BR')} ${ROMA[m.r]}`:m.t=='n'?`Caçador nível ${m.lv.toLocaleString('pt-BR')} ${ROMA[m.r]}`:`${MON[m.k].n} ${ROMA[m.r]}`,
 missD=m=>m.t=='z'?'Vale qualquer monstro desse lugar. ':m.t=='b'?`Vale qualquer chefe do nível ${m.lv.toLocaleString('pt-BR')} para cima. `:`Vale qualquer monstro do nível ${m.lv.toLocaleString('pt-BR')} para cima. `,
 missOk=(m,b)=>m.t=='z'?b.reg==m.z:m.t=='b'?!!MON[b.k].boss&&MON[b.k].lv>=m.lv:m.t=='n'?MON[b.k].lv>=m.lv:m.k==b.k,
 missK=m=>m.t=='z'?[...new Set(REG[m.z].m||MB.filter(b=>b.reg==m.z&&!MON[b.k].boss).map(b=>b.k))]:m.t=='n'?[m.k]:[m.k];
{const alvo=3127,cheio=()=>MISS.length>=alvo,poe=m=>{if(!cheio()){MISS.push(m);MISSI[m.id]=m}},NB=Object.keys(MON).filter(k=>k!='mundo');
 for(const m of MISS){m.ant=m.r?m.k+'.'+(m.r-1):'';m.last=false}
 for(const k of NB){const M=MON[k],b=M.boss,q0=b?1:Math.max(10,Math.min(40,Math.round(10+M.lv*.35)));(b?[12,16,20,25,30]:[20,25,30,40,50]).forEach((x,j)=>{const r=(b?3:5)+j;poe({id:k+'.'+r,k,q:q0*x,r,lv:M.lv,ant:k+'.'+(r-1)})})}
 const perto=lv=>NB.filter(k=>!MON[k].boss).sort((a,b)=>Math.abs(MON[a].lv-lv)-Math.abs(MON[b].lv-lv))[0];
 REG.forEach((R,z)=>{if(R.priv)return;const lv=z?Math.max(1,R.lv):1,k=z?R.m[2]||R.m[0]:'wolf';[25,60,120,200,300,450,600,800,1000,1500,1700,1900,2100,2300,2500,2700,2900,3100,3300,3500].forEach((q,r)=>poe({id:'z'+z+'.'+r,t:'z',z,k,q,r,lv:Math.max(1,Math.round(lv+r*lv*.03)),ant:r?'z'+z+'.'+(r-1):''}))});
 const NV=[10,20,30,40,50,60,70,100,150,200,250,300,400,500,600,700,800,900,1000,1200,1400,1600,1800,2000,2300,2600,2900,3200,3600,4000,4400,4800,5200,5600,6000,6400,6800,7200,7600,8000,8300,8600,8900,9200,9500],NN=[...NV,9800,10500,11500,12500,13500,14500,15500,16500,17500,18500,19500,20500,21500,22500,23500,24500,25500,26500,27500,28500,29500,30500,32000,33500,35000,36500,38000,39500,41000,42500,44000,45500,46500,47500,48000],
  QN=[30,75,150,250,400,600,800,1000,1300,1700,1900,2100,2300,2500,2700,2900,3100,3300,3500,4000],chef=lv=>NB.filter(k=>MON[k].boss&&MON[k].lv>=lv).sort((a,b)=>MON[a].lv-MON[b].lv)[0];
 // caça de chefes
 for(let r=0;r<10;r++)for(const lv of [15,40,70,280,600,1500,2900,4400,6100,8100,10000,16500,25500,37500,50000]){const k=chef(lv);if(k)poe({id:'b'+lv+'.'+r,t:'b',k,lv,q:[1,3,5,8,12,16,20,25,30,40][r],r,ant:r?'b'+lv+'.'+(r-1):''})}
 for(let r=0;r<20&&!cheio();r++)for(const lv of NN)poe({id:'n'+lv+'.'+r,t:'n',k:perto(lv),lv,q:QN[r],r,ant:r?'n'+lv+'.'+(r-1):''});
 // a última parte de cada caçada pode ser repetida
 const fim={};for(const m of MISS){const g=m.id.slice(0,m.id.lastIndexOf('.'));if(!fim[g]||m.r>fim[g].r)fim[g]=m}for(const g in fim)fim[g].last=true;
 MISS.sort((a,b)=>a.lv-b.lv||a.r-b.r)}
