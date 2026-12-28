// Esmerot: as 800 missões novas. Caçadas até a parte X, limpeza de cada lugar e caça por nível
'use strict';
const missN=m=>m.t=='z'?`Limpeza: ${REG[m.z].n} ${ROMA[m.r]}`:m.t=='n'?`Caçador nível ${m.lv.toLocaleString('pt-BR')} ${ROMA[m.r]}`:`${MON[m.k].n} ${ROMA[m.r]}`,
 missD=m=>m.t=='z'?'Vale qualquer monstro desse lugar. ':`Vale qualquer monstro do nível ${m.lv.toLocaleString('pt-BR')} para cima. `,
 missOk=(m,b)=>m.t=='z'?b.reg==m.z:m.t=='n'?MON[b.k].lv>=m.lv:m.k==b.k,
 missK=m=>m.t=='z'?[...new Set(REG[m.z].m||MB.filter(b=>b.reg==m.z&&!MON[b.k].boss).map(b=>b.k))]:m.t=='n'?[m.k]:[m.k];
{const antes=327,alvo=antes+800,cheio=()=>MISS.length>=alvo,poe=m=>{if(!cheio()){MISS.push(m);MISSI[m.id]=m}},NB=Object.keys(MON).filter(k=>k!='mundo');
 for(const m of MISS){m.ant=m.r?m.k+'.'+(m.r-1):'';m.last=false}
 for(const k of NB){const M=MON[k],b=M.boss,q0=b?1:Math.max(10,Math.min(40,Math.round(10+M.lv*.35)));(b?[12,16,20,25,30]:[20,25,30,40,50]).forEach((x,j)=>{const r=(b?3:5)+j;poe({id:k+'.'+r,k,q:q0*x,r,lv:M.lv,ant:k+'.'+(r-1)})})}
 const perto=lv=>NB.filter(k=>!MON[k].boss).sort((a,b)=>Math.abs(MON[a].lv-lv)-Math.abs(MON[b].lv-lv))[0];
 REG.forEach((R,z)=>{const lv=z?Math.max(1,R.lv):1,k=z?R.m[2]||R.m[0]:'wolf';[25,60,120,200,300,450,600,800,1000,1500].forEach((q,r)=>poe({id:'z'+z+'.'+r,t:'z',z,k,q,r,lv:Math.max(1,Math.round(lv+r*lv*.03)),ant:r?'z'+z+'.'+(r-1):''}))});
 const NV=[10,20,30,40,50,60,70,100,150,200,250,300,400,500,600,700,800,900,1000,1200,1400,1600,1800,2000,2300,2600,2900,3200,3600,4000,4400,4800,5200,5600,6000,6400,6800,7200,7600,8000,8300,8600,8900,9200,9500];
 for(let r=0;r<10&&!cheio();r++)for(const lv of NV)poe({id:'n'+lv+'.'+r,t:'n',k:perto(lv),lv,q:[30,75,150,250,400,600,800,1000,1300,1700][r],r,ant:r?'n'+lv+'.'+(r-1):''});
 // a última parte de cada caçada pode ser repetida
 const fim={};for(const m of MISS){const g=m.id.slice(0,m.id.lastIndexOf('.'));if(!fim[g]||m.r>fim[g].r)fim[g]=m}for(const g in fim)fim[g].last=true;
 MISS.sort((a,b)=>a.lv-b.lv||a.r-b.r)}
