// Esmerot: gera o mundo. É sempre igual para todos os jogadores (mesma semente).
const W=200,H=464,T=32;
function rngOf(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const REG=[{n:'Esmerot',x:0,y:0,w:120,h:120},{n:'Esgoto',x:124,y:2,w:34,h:32,g:9,w_:'w_slime4',m:['rat','rat','roach','bat','worm'],q:30,lv:1},{n:'Cripta de Mortgar',x:162,y:2,w:36,h:36,g:12,w_:'w_crypt6',m:['skel','ghoul','ghost','vamp','lich'],b:'lichb',q:34,lv:16},{n:'Ninho da Viúva',x:124,y:40,w:34,h:36,g:10,w_:'w_lair4',m:['spider','redb','tara','tara','wspi'],b:'orbs',q:34,lv:16},{n:'Covil dos Dragões',x:162,y:42,w:36,h:36,g:9,w_:'w_orc5',m:['drag','drag','firg','gdrag'],b:'sdrag',q:24,lv:45},{n:'Inferno',x:124,y:82,w:74,h:40,g:11,w_:'w_volc4',m:['hhound','rdev','demon','rdev'],b:'fiend',q:34,lv:55},{n:'Ruínas Ancestrais',x:2,y:126,w:60,h:40,g:8,w_:'w_stone4',m:DEEP[0].slice(0,5).map(a=>a[0]+'_1'),b:DEEP[0][5][0]+'_1',q:44,lv:110},{n:'Abismo',x:70,y:126,w:60,h:40,g:12,w_:'w_volc4',m:DEEP[1].slice(0,5).map(a=>a[0]+'_2'),b:DEEP[1][5][0]+'_2',q:46,lv:340},{n:'Céu Partido',x:138,y:126,w:60,h:40,g:5,w_:'w_gray4',m:DEEP[2].slice(0,5).map(a=>a[0]+'_3'),b:DEEP[2][5][0]+'_3',q:46,lv:900},{n:'Trono Primordial',x:2,y:170,w:90,h:42,g:11,w_:'w_crypt6',m:DEEP[3].slice(0,5).map(a=>a[0]+'_4'),b:DEEP[3][5][0]+'_4',q:60,lv:1850},
 ...[['Jardim Eterno',96,170,50,42,10,'w_lair4',3100],['Vazio Cósmico',148,170,50,42,12,'w_crypt6',4500],['Templo Divino',2,216,94,44,8,'w_gray4',6200],['Fim do Infinito',100,216,98,44,11,'w_volc4',8200]].map(([n,x,y,w,h,g,w_,lv],i)=>({n,x,y,w,h,g,w_,lv,m:DEEP[i+4].slice(0,5).map(a=>a[0]+'_'+(i+5)),b:DEEP[i+4][5][0]+'_'+(i+5),q:i>1?60:46})),
 ...[['Mar de Estrelas',2,264,94,38,5,'w_gray4',10400],['Relógio Quebrado',100,264,98,38,8,'w_brown4',16500],['Reino dos Pesadelos',2,306,94,38,12,'w_slime4',25500],['Palácio Supremo',100,306,98,38,11,'w_orc5',37500]].map(([n,x,y,w,h,g,w_,lv],i)=>({n,x,y,w,h,g,w_,lv,m:DEEP[i+8].slice(0,5).map(a=>a[0]+'_'+(i+9)),b:DEEP[i+8][5][0]+'_'+(i+9),q:58})),
 ...[['Cidade Esquecida',2,384,94,38,12,'w_gray4',50500],['Fenda das Dimensões',100,384,98,38,5,'w_crypt6',62500],['Coração do Sol',2,424,94,38,11,'w_volc4',75000],['Trono do Absoluto',100,424,98,38,8,'w_stone4',87500]].map(([n,x,y,w,h,g,w_,lv],i)=>({n,x,y,w,h,g,w_,lv,m:DEEP[i+12].slice(0,5).map(a=>a[0]+'_'+(i+13)),b:DEEP[i+12][5][0]+'_'+(i+13),q:58}))];
// chão: sprites, quantidade, bloqueia
const GR=[null,['grass',3],['ge_full',0],['sand',8],['swamp',4],['ice',4],['water',6,1],['cobble',7],['lime',6],['pebble',6],['lair',6],['volc',6],['rect',4],['lava',0,1],['deep',6,1]];
const MMC=['#000','#1f6b22','#b58a3c','#c9a457','#6b3f16','#4d86a8','#2fa8b8','#6b6b70','#d8bd82','#4a3520','#24421a','#5c1414','#3b3b40','#ff6a00','#1c3f9c'];
const OB=[null];const OBI={};
function ob(k,o={}){if(!(k in OBI)){OBI[k]=OB.length;OB.push({k,b:1,...o})}return OBI[k]}
const WALLC={w_gray4:'#9a9aa0',w_brown4:'#a4572c',w_slime4:'#3f6f4c',w_crypt6:'#5a5f6a',w_lair4:'#6d5a1a',w_orc5:'#5f4a14',w_volc4:'#a01212',w_stone4:'#8a8a92'};
for(const k in WALLC)ob(k,{s:1,wall:+k.slice(-1),c:WALLC[k],k:k.slice(0,-1)});
const TREEC='#0f4414';
const G=new Uint8Array(W*H),O=new Uint8Array(W*H),PORT={},NPC=[],TP=[],SPAWN=[],SANT=[],I=(x,y)=>y*W+x;
const TOWN={x:47,y:49,w:27,h:23,cx:60,cy:62};
const inTown=(x,y)=>x>=TOWN.x&&x<TOWN.x+TOWN.w&&y>=TOWN.y&&y<TOWN.y+TOWN.h;
const regOf=(x,y)=>{for(let i=0;i<REG.length;i++){const r=REG[i];if(x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h)return i}return-1};
const blockedT=(x,y)=>{if(x<0||y<0||x>=W||y>=H)return true;const g=G[I(x,y)],o=O[I(x,y)];return !g||!!GR[g][2]||!!(o&&OB[o].b)};
const sightT=(x,y)=>{const o=O[I(x,y)];return !G[I(x,y)]||!!(o&&OB[o].s)};
{
 let RR=rngOf(20261227);const R=()=>RR(),ri=(a,b)=>a+Math.floor(R()*(b-a+1)),pick=a=>a[Math.floor(R()*a.length)];
 const N=[];for(let i=0;i<400;i++)N.push(R());
 const ns=(x,y,s)=>{x/=s;y/=s;const a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b,f=(i,j)=>N[((i+50)*7+(j+50)*31)%400],h=t=>t*t*(3-2*t);return(f(a,b)*(1-h(u))+f(a+1,b)*h(u))*(1-h(v))+(f(a,b+1)*(1-h(u))+f(a+1,b+1)*h(u))*h(v)};
 // superfície
 for(let y=0;y<120;y++)for(let x=0;x<120;x++){
  const n=(ns(x,y,9)-.5)*14,e=Math.min(x,y,119-x,119-y)+(ns(x+300,y,6)-.5)*5;let g=1;
  if(y+n<32)g=5;else if(y+n>90)g=3;else if(x+n<30)g=4;
  if(e<4)g=14;else if(e<6.5)g=6;else if(e<8.5&&g==1)g=3;
  if(g==1&&ns(x+70,y+90,7)>.8&&Math.hypot(x-60,y-60)>20)g=6;
  if(g==4&&ns(x+10,y+40,5)>.68)g=6;
  G[I(x,y)]=g}
 // estradas
 const road=(x0,y0,x1,y1)=>{let x=x0,y=y0,k=0;while((x!=x1||y!=y1)&&k++<600){const dx=x1-x,dy=y1-y;if(R()*(Math.abs(dx)+Math.abs(dy))<Math.abs(dx))x+=Math.sign(dx);else y+=Math.sign(dy);
   for(let j=0;j<3;j++)for(let i=0;i<3;i++){const p=I(x+i-1,y+j-1);G[p]=G[p]==5||G[p]==3?G[p]:2;ROAD[p]=1}}};
 const ROAD=new Uint8Array(W*H);
 const ENT={cripta:[32,86],aranha:[33,36],dragao:[92,34]};
 road(60,72,60,104);road(60,49,60,16);road(47,60,16,60);road(74,60,104,60);road(47,60,40,74);road(40,74,...ENT.cripta);road(60,40,46,38);road(46,38,...ENT.aranha);road(84,60,86,46);road(86,46,...ENT.dragao);
 // vila
 const set=(x,y,g,o=0)=>{G[I(x,y)]=g;O[I(x,y)]=o};
 for(let y=TOWN.y;y<TOWN.y+TOWN.h;y++)for(let x=TOWN.x;x<TOWN.x+TOWN.w;x++){const b=x==TOWN.x||y==TOWN.y||x==TOWN.x+TOWN.w-1||y==TOWN.y+TOWN.h-1,gate=(Math.abs(x-60)<=1)||(Math.abs(y-60)<=1);set(x,y,7,b&&!gate?OBI.w_gray4:0)}
 const house=(x,y,w,h,dx,dy)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++){const b=!i||!j||i==w-1||j==h-1;set(x+i,y+j,8,b?OBI.w_brown4:0)}set(dx,dy,8,ob('door',{b:0}))};
 house(49,51,7,6,52,56);house(65,51,7,6,68,56);house(49,64,7,6,52,64);house(65,64,7,6,68,64);
 for(let y=57;y<=59;y++)for(let x=57;x<=63;x++)G[I(x,y)]=8;
 O[I(60,57)]=ob('fount',{an:2,l:3});
 const fire=ob('fire',{an:8,l:5}),col=ob('col1'),col4=ob('col4');
 for(const[x,y]of[[57,57],[63,57],[57,65],[63,65],[50,60-3+1],[71,58],[50,52],[66,52]])O[I(x,y)]=fire;
 O[I(58,52)]=ob('st_angel');O[I(62,52)]=ob('st_sword');O[I(58,69)]=ob('st_dragon');O[I(62,69)]=ob('st_hydra');
 NPC.push({x:53,y:53,s:'n_smith',n:'Ferreiro Tobias',t:'smith'},{x:69,y:53,s:'n_alch',n:'Alquimista Nira',t:'alch'},{x:55,y:61,s:'n_capt',n:'Capitã Bruna',t:'task'},{x:65,y:61,s:'n_mage',n:'Teleportador Eldrin',t:'tele'},{x:60,y:59,s:'n_heal',n:'Curandeira Lis',t:'heal'},{x:62,y:65-1,s:'n_merc',n:'Mercador Zaki',t:'merc'},{x:57,y:62+1,s:'n_evo',n:'Mestre Aurion',t:'evo'});
 for(const p of NPC)O[I(p.x,p.y)]=ob('npc',{b:1,inv:1});
 // decoração
 const tg=['mang0','mang1','tree_green1','tree_green2','tree_green1','tree_green2'].map(k=>ob(k,{c:TREEC,tree:1})),ts=['tree_snow1','tree_snow2'].map(k=>ob(k,{c:'#cfe6f2',tree:1})),to=['tree_red1','tree_lightred1','tree_yellow1'].map(k=>ob(k,{c:'#c0611c',tree:1})),tm=['mang0','mang1','mang2'].map(k=>ob(k,{c:'#2c3a12',tree:1})),bu=[0,1,2].map(i=>ob('bush'+i,{b:0,c:'#2a7a2a'})),fl=['flower_red','flower_yellow','flower_blue'].map(k=>ob(k,{b:0,flat:1})),grave=ob('grave'),rock=ob('volcano',{c:'#555'});
 for(let y=3;y<117;y++)for(let x=3;x<117;x++){const p=I(x,y),g=G[p];if(inTown(x,y)||ROAD[p]||O[p]||g==6||g==14)continue;const r=R(),d=ns(x+20,y+20,6);
  if(g==1){const orcs=x>84;if(r<(d>.55?.2:.07))O[p]=pick(orcs?to:tg);else if(r<.26&&r>.23)O[p]=pick(bu);else if(r>.93)O[p]=pick(fl)}
  else if(g==5){if(r<(d>.6?.16:.04))O[p]=pick(ts);else if(r>.99)O[p]=rock}
  else if(g==4){if(r<(d>.5?.16:.06))O[p]=pick(tm)}
  else if(g==3){if(r<.012)O[p]=col;else if(r<.02)O[p]=col4;else if(r>.985)O[p]=rock}
  if(g!=6&&Math.hypot(x-32,y-86)<9&&r>.8)O[p]=grave}
 // acampamentos dos orcs
 for(const[x,y]of[[96,52],[100,70],[90,78]]){for(let j=-4;j<=4;j++)for(let i=-5;i<=5;i++){const b=Math.abs(i)==5||Math.abs(j)==4;set(x+i,y+j,9,b&&Math.abs(i)>1&&Math.abs(j)>1||b&&R()<.35&&Math.abs(i)>1&&Math.abs(j)>1?OBI.w_orc5:0)}O[I(x,y)]=fire}
 // cavernas
 const RV=RR;for(let i=1;i<REG.length;i++){if(i==10)RR=rngOf(774411);if(i==14)RR=rngOf(550123);if(i==18)RR=rngOf(660199);const r=REG[i];let a=[];const at=(x,y)=>x<1||y<1||x>=r.w-1||y>=r.h-1?1:a[y*r.w+x];
  for(let k=0;k<r.w*r.h;k++)a.push(R()<.42?1:0);
  for(let s=0;s<5;s++){const b=[];for(let y=0;y<r.h;y++)for(let x=0;x<r.w;x++){let c=0;for(let j=-1;j<2;j++)for(let q=-1;q<2;q++)c+=at(x+q,y+j);b.push(c>=5?1:0)}a=b}
  // liga tudo com túneis
  const seen=new Int16Array(r.w*r.h).fill(-1),comps=[];
  for(let y=1;y<r.h-1;y++)for(let x=1;x<r.w-1;x++){if(at(x,y)||seen[y*r.w+x]>=0)continue;const q=[[x,y]],id=comps.length;seen[y*r.w+x]=id;for(let n=0;n<q.length;n++){const[c,d]=q[n];for(const[e,f]of[[1,0],[-1,0],[0,1],[0,-1]])if(!at(c+e,d+f)&&seen[(d+f)*r.w+c+e]<0){seen[(d+f)*r.w+c+e]=id;q.push([c+e,d+f])}}comps.push(q)}
  comps.sort((p,q)=>q.length-p.length);
  for(let c=1;c<comps.length;c++){if(comps[c].length<8){for(const[x,y]of comps[c])a[y*r.w+x]=1;continue}let[x,y]=pick(comps[c]);const[u,v]=pick(comps[0]);while(x!=u||y!=v){if(x!=u&&(R()<.5||y==v))x+=Math.sign(u-x);else y+=Math.sign(v-y);a[y*r.w+x]=0;if(x+1<r.w-1)a[y*r.w+x+1]=0}}
  const free=[];
  for(let y=0;y<r.h;y++)for(let x=0;x<r.w;x++){const p=I(r.x+x,r.y+y);if(!at(x,y)){G[p]=r.g;free.push([r.x+x,r.y+y])}else{let n=0;for(let j=-1;j<2;j++)for(let q=-1;q<2;q++)n+=!at(x+q,y+j);G[p]=n?r.g:0;if(n)O[p]=OBI[r.w_]}}
  // entrada no canto mais baixo à esquerda; chefe no ponto mais longe
  const open=([x,y])=>{for(let j=-1;j<2;j++)for(let q=-1;q<2;q++)if(blockedT(x+q,y+j))return 0;return 1};
  const op=free.filter(open);r.free=free;r.op=op;op.sort((p,q)=>(p[0]-p[1])-(q[0]-q[1]));r.in=op[0];r.far=op.reduce((m,p)=>Math.hypot(p[0]-r.in[0],p[1]-r.in[1])>Math.hypot(m[0]-r.in[0],m[1]-r.in[1])?p:m,op[0]);
  const lava=i==4||i==5||i==7||i==9?13:i==1||i==8?6:0;if(lava)for(let k=0;k<(i==5?26:9);k++){const[x,y]=pick(op);if(Math.hypot(x-r.in[0],y-r.in[1])>5&&Math.hypot(x-r.far[0],y-r.far[1])>4&&open([x,y]))G[I(x,y)]=lava}
  for(let k=0;k<(i==5?20:10);k++){const[x,y]=pick(op);if(Math.hypot(x-r.in[0],y-r.in[1])>2&&open([x,y])&&G[I(x,y)]==r.g&&!(x==r.far[0]&&y==r.far[1]))O[I(x,y)]=k%3==0?fire:i==2?pick([grave,ob('sarc')]):i==5?pick([ob('st_imp'),ob('st_wraith')]):pick([col4,ob('col6')])}
 }
 RR=RV;const link=(x,y,s1,r,s2,n)=>{const[ix,iy]=r.in;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){O[I(x+i,y+j)]=0;if(GR[G[I(x+i,y+j)]][2])G[I(x+i,y+j)]=2}O[I(x,y)]=ob(s1,{b:0,c:'#ff40ff',l:2});O[I(ix,iy)]=ob(s2,{b:0,c:'#ff40ff',l:3});PORT[I(x,y)]={x:ix,y:iy+1,r};PORT[I(ix,iy)]={x,y:y+1};r.gate=[x,y+1];for(const[a,b]of[[ix,iy+1],[x,y+1]])if(blockedT(a,b)){O[I(a,b)]=0}};
 link(57,67,'grate',REG[1],'up');link(...ENT.cripta,'crypt',REG[2],'up');link(...ENT.aranha,'lairdoor',REG[3],'up');link(...ENT.dragao,'down',REG[4],'up');
 {const f=REG[4].op.slice().sort((a,b)=>Math.hypot(b[0]-REG[4].in[0],b[1]-REG[4].in[1])-Math.hypot(a[0]-REG[4].in[0],a[1]-REG[4].in[1]));const q=f.find(p=>Math.hypot(p[0]-REG[4].far[0],p[1]-REG[4].far[1])>8)||f[3];link(q[0],q[1],'hellgate',REG[5],'portal0')}
 // masmorras profundas: a primeira abre no deserto, as outras no fundo da anterior
 link(60,106,'crypt',REG[6],'up');for(let i=6;i<REG.length-1;i++){const r=REG[i],q=r.op.slice().sort((a,b)=>Math.hypot(b[0]-r.in[0],b[1]-r.in[1])-Math.hypot(a[0]-r.in[0],a[1]-r.in[1])).find(p=>Math.hypot(p[0]-r.far[0],p[1]-r.far[1])>9)||r.op[5];link(q[0],q[1],i>=8?'portal0':'hellgate',REG[i+1],'up')}
 // teleportadores: um em cada bioma e um na entrada de cada masmorra
 const tele=(x,y,n)=>{for(let j=-1;j<3;j++)for(let i=-1;i<2;i++){const p=I(x+i,y+j);if(PORT[p])continue;if(!G[p]||GR[G[p]][2])G[p]=regOf(x,y)?REG[regOf(x,y)].g:2;O[p]=0}O[I(x,y)]=OBI.npc;NPC.push({x,y,s:'n_tele',n,t:'tele'});return{x,y:y+1}};
 TP.push({id:'vila',n:'Vila',x:60,y:62,c:0,lv:1,i:'fount0'});
 for(const[id,n,x,y,c,lv,i]of[['floresta','Floresta',63,40,500,5,'tree_green1'],['pantano','Pântano',20,57,3000,12,'mang1'],['orcs','Terra dos Orcs',88,62,8000,18,'w_orc0'],['deserto','Deserto',63,97,15000,20,'sand0'],['gelo','Terra Gelada',63,20,25000,30,'tree_snow1']])TP.push({id,n,...tele(x,y,'Teleportador: '+n),c,lv,i});
 const C=[0,1000,40000,60000,250000,600000,2e6,1e7,5e7,2.5e8,4e8,7e8,1.1e9,1.6e9,3e9,6e9,1.2e10,2.5e10,5e10,1e11,2e11,4e11],IC=['','grate','crypt','lairdoor','down','hellgate','crypt','hellgate','ice0','portal0','tree_yellow1','portal0','st_angel','volc0','ice1','portal1','hellgate','st_dragon','sarc','portal1','volc0','o_ouro1'];
 for(let i=1;i<REG.length;i++){const r=REG[i],q=r.op.filter(p=>{const d=Math.hypot(p[0]-r.in[0],p[1]-r.in[1]);return d>2.9&&d<9&&!blockedT(p[0],p[1]+2)}).sort((a,b)=>Math.hypot(a[0]-r.in[0],a[1]-r.in[1])-Math.hypot(b[0]-r.in[0],b[1]-r.in[1]))[0]||r.op[8];TP.push({id:'m'+i,n:r.n,...tele(q[0],q[1],'Teleportador: '+r.n),c:C[i],lv:r.lv,i:IC[i]})}
 // acessível a pé
 var REACH=new Uint8Array(W*H);{const q=[[60,62]];REACH[I(60,62)]=1;for(let n=0;n<q.length;n++){const[x,y]=q[n],po=PORT[I(x,y)];if(po&&!REACH[I(po.x,po.y)]){REACH[I(po.x,po.y)]=1;q.push([po.x,po.y])}for(const[e,f]of[[1,0],[-1,0],[0,1],[0,-1]]){const a=x+e,b=y+f;if(!blockedT(a,b)&&!REACH[I(a,b)]){REACH[I(a,b)]=1;q.push([a,b])}}}}
 // criaturas
 const used=new Set(),sp=(k,x,y)=>{const p=I(x,y);if(used.has(p)||!REACH[p]||PORT[p]||inTown(x,y)||NPC.some(n=>Math.max(Math.abs(n.x-x),Math.abs(n.y-y))<5))return 0;used.add(p);SPAWN.push([k,x,y]);return 1};
 const near=(x,y)=>Math.hypot(x-60,y-60);
 for(let k=0,c=0;k<9000&&c<340;k++){const nr=c<110,x=nr?ri(26,94):ri(6,113),y=nr?ri(30,90):ri(6,113),g=G[I(x,y)],d=near(x,y);let m;
  if(d<15||nr&&d>37)continue;
  if(g==5)m=y>24?['pbear','ibeast','pbear']:d>50&&R()<.12?['idrag']:['ibeast','fgiant','fgiant'];
  else if(g==3&&y>78)m=y<96?['scor','scor','anub']:d>54&&R()<.3?['sphinx']:['anub','escor'];
  else if(g==4)m=x>22?['frog','mocc','mocc']:R()<.18?['hydra']:['naga','mocc'];
  else if(g==1||g==2)m=x>82?['orc','orc','orcw','orcm']:Math.hypot(x-32,y-86)<12?['skel','skel','ghoul']:d<24?['adder','hog','rat','bat','hog']:d<34?['wolf','spider','goblin','hog']:['wolf','goblin','bear','spider'];
  else continue;
  if(sp(pick(m),x,y))c++}
 for(const[x,y]of[[96,52],[100,70],[90,78]])for(let k=0;k<7;k++)sp(pick(['orcw','orck','orcm','orck']),x+ri(-3,3),y+ri(-2,2));
 sp('orcb',100,72);
 const enche=(de,ate)=>{for(let i=de;i<ate;i++){const r=REG[i];let c=0;for(let k=0;k<900&&c<r.q;k++){const[x,y]=pick(r.free),d=Math.hypot(x-r.in[0],y-r.in[1])/Math.hypot(r.far[0]-r.in[0],r.far[1]-r.in[1]);if(d<.14)continue;const n=r.m.length;if(sp(r.m[Math.max(0,Math.min(n-1,Math.floor(d*n*(.55+R()*.6))))],x,y))c++}if(r.b)sp(r.b,...r.far)}};enche(1,10);
 // chefe que não coube no lugar dele: fica no espaço livre mais perto
 const chefes=L=>{for(const r of L)if(r.b&&!SPAWN.some(s=>s[0]==r.b))for(const[x,y]of r.free.slice().sort((a,b)=>Math.hypot(a[0]-r.far[0],a[1]-r.far[1])-Math.hypot(b[0]-r.far[0],b[1]-r.far[1])))if(sp(r.b,x,y))break};chefes(REG.slice(0,10));
 SPAWN.push(['mundo',44,98]);
 // masmorras novas entram no fim da lista, para não trocar o número dos monstros antigos
 RR=rngOf(991177);enche(10,14);chefes(REG.slice(10,14));RR=rngOf(330877);enche(14,18);chefes(REG.slice(14,18));
 // personagem secreto, no beco atrás da casa da vila
 NPC.push({x:72,y:67,s:'n_sombra',n:'O Encapuzado',t:'oculto'});O[I(72,67)]=ob('npc',{b:1,inv:1});
 // aventura: guardião da torre, pescador, monstros da noite e santuários. Tudo no fim, sem mexer no que já existia
 for(const n of[{x:67,y:58,s:'n_torre',n:'Guardião da Torre',t:'torre'},{x:53,y:62,s:'n_pesca',n:'Pescadora Marina',t:'pesca'},{x:55,y:58,s:'n_guia',n:'Guia das Masmorras',t:'guia'}]){NPC.push(n);O[I(n.x,n.y)]=OBI.npc}
 RR=rngOf(445566);for(let k=0,c=0;k<4000&&c<44;k++){const x=ri(12,108),y=ri(12,108),d=near(x,y),g=G[I(x,y)];if(d<30||g==6||g==14)continue;if(sp(pick(d<40?['skel','ghost']:['ghoul','ghost','vamp']),x,y)){SPAWN[SPAWN.length-1][3]=1;c++}}
 for(let i=0,k=0;i<5&&k<4000;k++){const x=ri(16,104),y=ri(16,104),p=I(x,y);if(O[p]||!REACH[p]||GR[G[p]][2]||used.has(p)||PORT[p]||near(x,y)<18||SANT.some(s=>Math.hypot(s.x-x,s.y-y)<26)||NPC.some(n=>Math.hypot(n.x-x,n.y-y)<5))continue;O[p]=ob('o_altar'+i,{b:0,tree:0,sant:1,l:3,c:'#ffe14a'});SANT.push({x,y,i});i++}
 RR=rngOf(880031);enche(18,22);chefes(REG.slice(18,22));
 // torre e casa: salas só do jogador
 for(const[n,x,y,w,h,t]of[['Torre Infinita',2,348,17,17,'torre'],['Sua casa',24,348,15,13,'casa']]){REG.push({n,x,y,w,h,g:12,w_:'w_stone4',lv:1,priv:t,m:[],op:[],free:[]});for(let j=0;j<h;j++)for(let i=0;i<w;i++){const b=!i||!j||i==w-1||j==h-1,p=I(x+i,y+j);G[p]=t=='casa'?8:12;O[p]=b?t=='casa'?OBI.w_brown4:OBI.w_stone4:0;REACH[p]=b?0:1}const q=I(x+(w>>1),y+h-2);O[q]=ob('door',{b:0});PORT[q]={x:60,y:63,r:REG[0]}}
 REG.push({n:'Masmorra',x:44,y:348,w:46,h:34,g:12,w_:'w_stone4',lv:1,dg:1,m:[],op:[],free:[]});
}
