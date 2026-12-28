// Hidra Colossal: a forma do nível 1000. O desenho inteiro é montado aqui, ponto a ponto, e guardado pronto
'use strict';
const HC=(()=>{
// Hidra colossal: corpo de dragão do pacote, nove pescoços, asas e fogo. Montada em ponto baixo e ampliada em 2x sem borrar
const LW=140,LH=104,CW=280,CH=208,LX0=70,LCH=101;
const CORPO=`............#######............
.........###7889887###.........
........#6587899987856#........
.......#865678999876568#.......
......##588369353963885##......
.....#1#658636868636856#1#.....
......#38965535553556983#......
....###86883653135638868###....
....#856865158989851568658#....
...##986551316898613155689##...
...#38996##635555536##69983#...
..##55683##515868515##38655##..
##668655#.#636999636#.#556866##
#W55868#.#15568986551#.#86855W#
#W383#W#.#56586868565#.#W#383W#
#W#W##W##3653589853563##W##W#W#
###W####169515686515961####W###
..###.##886311555113688##.###..
......#996533#363#335699#......
.....##9633335#3#5333369##.....
.....#3683535#####5353863#.....
.....#586563##...##365685#.....
....##86533##.....##33568##....
..###365335##.....##533563###..
..#W33W33W31#.....#13W33W33W#..
..##########.......##########..`.split('\n');
const CABS=[
{nx:12,ny:9,p:['..........##.......','.........#WW##.....','.######.##34WW#....','#45443###3345#W##..','#WW54333456#33#W#..','#W5W443321E2333##..','.#W#WW3322212333#..','..#L##WW33233332#..','..#LL###W4322332##.','.#W#LLLWW3222222#..','##WWW#WW234432222#.','#345WW443211232###.','#3443321133222#....','.#####21122##......','......####.........']},
{nx:12,ny:9,p:['...........##......','..........#WW#.....','.........#W5W#.#...','.......###5W#.#W#..','.....##4433###W5#..','...##444334433W#...','.##4433EE334433##..','#445433322333343#..','#23333332233233#...','#W#W2W3W322333 3#..'.replace(' ',''),'.#1#1#1#22223333#..','.#233332221122332#.','..####3322112223##.','......####2222##...','..........####.....']},
{nx:12,ny:9,p:['..........##..##...','.........#WW##WW#..','........#9W###W#...','......##897#98#....','....##99886688#.##.','...#8898E9988776W#.','.##99889987789#W#..','#989989#8#7788#....','#7#6#5#9988877#....','.#.#9#8#66#899#....','.##8#7#8#8988#.....','.#898898877889#....','..####988###7##....','......####.###.....']},
{nx:12,ny:9,p:['....#..#..#........','...#W##W##W#.......','...#W5W#WW#.##.....','....#WWW5##4L#.....','..##.#WW55#4LL#....','.#L##443554443L#...','#LL#44E5443344L4#..','.##45443344333LL#..','##54433333443344#..','#4W#W3W3333333LL#..','.#L##L##L23333344#.','#LL#LL#L#2222333#..','.##.##.###22333#...','..........####.....']}];
// paletas: escama escura até clara, barriga, asa, dente, olho, brilho
const hx=s=>[parseInt(s.slice(1,3),16),parseInt(s.slice(3,5),16),parseInt(s.slice(5,7),16)];
const COLP=[
{n:'Fogo',cab:0,e:['#2c0606','#5e0c08','#a01c0e','#dc3c14','#ff7a2a','#ffc070'],b:['#5a2a08','#96560f','#d08c1c','#f4c43c','#ffec90'],a:['#1c0404','#3c0808','#6a1008','#9c220c','#d04814'],d:['#8a8478','#d8d0c0','#ffffff'],o:'#fff23a',l:'#ff8a1a'},
{n:'Gelo',cab:1,e:['#0a1a38','#16386a','#2a68a8','#4ea0dc','#90d4f8','#e0f8ff'],b:['#284868','#4c80a4','#84b8d4','#c0e4f0','#ffffff'],a:['#0a1430','#142850','#224880','#3a74b4','#74b0e0'],d:['#7a90a8','#c8dcec','#ffffff'],o:'#ff4ab0',l:'#b8f0ff'},
{n:'Veneno',cab:0,e:['#06200c','#0c4418','#187428','#34a83a','#7cdc4a','#d4ff8c'],b:['#3a3808','#686410','#9c9820','#d0cc3c','#f8f890'],a:['#04180a','#0a3012','#14541e','#2a7c2a','#5cb03c'],d:['#8a8468','#d8d4b0','#ffffe8'],o:'#ff3a3a',l:'#a8ff3a'},
{n:'Trovão',cab:1,e:['#1c0a38','#3a1470','#6424ac','#9444e0','#c488ff','#f0d8ff'],b:['#4a4008','#8a7810','#ccb41c','#fce84c','#fffcc0'],a:['#14062c','#280e50','#461a80','#6c30b4','#9c5ce0'],d:['#8880a0','#d4cce8','#ffffff'],o:'#fff84a',l:'#ffe84a'},
{n:'Ossos',cab:2,e:['#26221c','#54503f','#8c8670','#bcb69c','#e4e0cc','#ffffff'],b:['#083038','#0c5c68','#14949c','#38d0d0','#a8fff8'],a:['#100e0c','#24201a','#403a30','#645c4c','#8c8470'],d:['#8c8670','#d8d4c0','#ffffff'],o:'#ff2ab0',l:'#38f0e8'},
{n:'Imperador de Ouro',cab:3,e:['#3a1a04','#7c4006','#c07c0e','#f0b428','#ffe070','#fffad0'],b:['#4c0808','#84100e','#c02418','#ec5030','#ffa070'],a:['#380608','#64100e','#981c14','#cc3820','#f07040'],d:['#a8946c','#f0e4c0','#ffffff'],o:'#40f0ff',l:'#ffe070'},
{n:'Sombras',cab:0,e:['#08060e','#181226','#2c2244','#483a6c','#7460a4','#b4a0e0'],b:['#38041c','#6c0834','#a81450','#e83078','#ff90b8'],a:['#040308','#0c0814','#1a1228','#2c2044','#443264'],d:['#706880','#c0b8d0','#ffffff'],o:'#ff2a5a',l:'#ff3a7a'},
{n:'Cristal',cab:3,e:['#0a2a2c','#0e5a58','#18948a','#3ccfb8','#94f8e0','#f0fffa'],b:['#480c40','#84206c','#c4409c','#f47cc8','#ffc8ec'],a:['#200a30','#401458','#6a2484','#9c40b0','#d070d8'],d:['#88a0a0','#d0ece8','#ffffff'],o:'#fff46a',l:'#ff8ae0'}];
const colU=c=>((255<<24)|(c[2]<<16)|(c[1]<<8)|c[0])>>>0;

const K_=0xff000000>>>0,clampC=v=>v<0?0:v>1?1:v;
// amplia 2x arredondando os degraus (Scale2x)
function epx(a,w,h){const o=new Uint32Array(w*h*4),g=(x,y)=>x<0||y<0||x>=w||y>=h?0:a[y*w+x];for(let y=0;y<h;y++)for(let x=0;x<w;x++){const p=a[y*w+x],A=g(x,y-1),B=g(x+1,y),C=g(x-1,y),D=g(x,y+1),i=y*2*w*2+x*2;let e=p,f=p,u=p,v=p;if(A!=D&&B!=C){if(C==A)e=A;if(A==B)f=B;if(D==C)u=C;if(B==D)v=D}o[i]=e;o[i+1]=f;o[i+w*2]=u;o[i+w*2+1]=v}return o}
// corpo ampliado 3x com bordas arredondadas (Scale3x)
function s3(a,w,h){const o=new Uint32Array(w*h*9),g=(x,y)=>x<0||y<0||x>=w||y>=h?0:a[y*w+x];for(let y=0;y<h;y++)for(let x=0;x<w;x++){const A=g(x-1,y-1),B=g(x,y-1),C=g(x+1,y-1),D=g(x-1,y),E=g(x,y),F=g(x+1,y),G=g(x-1,y+1),H=g(x,y+1),I=g(x+1,y+1),r=Array(9).fill(E);if(B!=H&&D!=F){r[0]=D==B?D:E;r[1]=D==B&&E!=C||B==F&&E!=A?B:E;r[2]=B==F?F:E;r[3]=D==B&&E!=G||D==H&&E!=A?D:E;r[5]=B==F&&E!=I||H==F&&E!=C?F:E;r[6]=D==H?D:E;r[7]=D==H&&E!=I||H==F&&E!=G?H:E;r[8]=H==F?F:E}for(let j=0;j<9;j++)o[(y*3+(j/3|0))*w*3+x*3+j%3]=r[j]}return o}
const RUI=(x,y)=>{const v=Math.sin(x*12.9898+y*78.233)*43758.5453;return v-Math.floor(v)};
const QUADROS={idle:12,walk:8,voo:8,dorme:8,ruge:8,morde:8,garra:8,cauda:8,carga:8,fogo:4,dor:5,pousa:6,sobe:6},CORPOS={};
// textura tirada das próprias cabeças: manchas claras e escuras da pele, espelhadas para não aparecer emenda
const TEX=(()=>{const H=CABS[1].p,x0=5,y0=4,w=10,h=8,g=(x,y)=>{const t=(H[y]||'')[x];return t>='0'&&t<='9'?+t:null},o=[];for(let y=0;y<h;y++)for(let x=0;x<w;x++){let v=g(x0+x,y0+y);let s=0,n=0;for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++){const q=g(x0+x+a,y0+y+b);if(q!=null){s+=q;n++}}o.push(v==null?0:v-s/n)}return(x,y)=>{x=((x%(w*2))+w*2)%(w*2);y=((y%(h*2))+h*2)%(h*2);return o[(y<h?y:h*2-1-y)*w+(x<w?x:w*2-1-x)]}})();
function corpoFino(mod,R,B,D,bk){const k_=mod+(bk?'b':'');if(CORPOS[k_])return CORPOS[k_];const bw=31,bh=CORPO.length,w=bw*2,h=bh*2,tp=new Uint32Array(bw*bh);
 // 1 contorno, 2 garra, 3 pele, 4 barriga
 const T=(x,y)=>x<0||y<0||x>=bw||y>=bh?'.':CORPO[y][x];for(let y=0;y<bh;y++)for(let x=0;x<bw;x++){const t=T(x,y),dx=Math.abs(x-15);tp[y*bw+x]=t=='.'?0:t=='#'?1:t=='W'?(dx<6?3:2):!bk&&dx<=(y<2?2:y<5?3:y<11?3:y<15?2:y<18?1:0)?4:3}
 const m=epx(tp,bw,bh),M=(x,y)=>x<0||y<0||x>=w||y>=h?0:m[y*w+x],px=new Uint32Array(w*h),ti=new Float32Array(w*h).fill(-9),val=(x,y)=>{let s=0,n=0;const u=x/2-.25,v=y/2-.25;for(let b=Math.floor(v)-1;b<=Math.floor(v)+2;b++)for(let a=Math.floor(u)-1;a<=Math.floor(u)+2;a++){const t=T(a,b);if(!(t>='0'&&t<='9'))continue;const d=Math.max(0,1.5-Math.hypot(a-u,b-v));s+=+t*d;n+=d}return n?s/n:3};
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const t=M(x,y);if(!t)continue;const dx=x-30.5,j=y*w+x,v=val(x,y);
  if(t==1){const c=[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>M(x+a,y+b)),n=c.filter(q=>q>1).length;if(!n)continue;const dentro=[[2,0],[-2,0],[0,2],[0,-2]].filter(([a,b])=>M(x+a,y+b)>1).length+n>=3;px[j]=dentro&&(M(x+1,y)>1||M(x,y+1)>1)?R[0]:K_;continue}
  if(t==2){px[j]=M(x+1,y)==1||M(x,y+1)==1?D[0]:(M(x-1,y)==1?D[1]:D[2]);continue}
  if(t==4){const larg=Math.abs(dx),faixa=(y+Math.round(larg*larg*.035))%4;px[j]=B[Math.max(0,Math.min(4,Math.round(1.1+v*.33-(dx>2?.8:dx<-1?-.3:0)-larg*.1+(faixa==0?-1.6:faixa==1?.7:0))))];if(M(x+1,y)==3||M(x-1,y)==3)px[j]=B[0];continue}
  const vz=[[1,0],[0,1],[1,1]].some(([a,b])=>M(x+a,y+b)==1),lz=[[-1,0],[0,-1],[-1,-1]].some(([a,b])=>M(x+a,y+b)==1),q=v*.42+.55-(dx>7?.55:0)+TEX(x+(y>>3)*3,y)*.75+(vz?-1.1:lz?.8:0);px[j]=R[Math.max(0,Math.min(5,Math.round(q)))];ti[j]=v*.42+.3-(dx>7?.55:0)+(vz?-1.1:lz?.8:0)}
 return CORPOS[k_]={px,w,h,ti}}
function colDraw(mod,kind,i,arm=null,bk=false,vd=0,ncab=9){const lat=Math.abs(vd)==1?vd:0,M_=q=>arm&&arm[q]?arm[q].map(colU):null,aP=M_('p'),aE=M_('e'),aC=M_('c'),aB=M_('b'),TR=(arm&&arm.ouro?['#6a1008','#b02418','#ff5a3a','#ffd0a0']:['#5a3204','#b87814','#f8c83c','#fff4b8']).map(hx).map(colU),mt=(r,v)=>r[Math.max(0,Math.min(4,Math.round(v)))];const P=COLP[mod],U=a=>a.map(hx).map(colU),R=U(P.e),B=U(P.b),A=U(P.a),D=U(P.d),olho=colU(hx(P.o)),lin=colU(hx(P.l));
 // cada animação diz o que fazem as cabeças, os braços, as asas, o rabo e o corpo
 const an=kind=='walk',voo=kind=='voo',NQ=QUADROS[kind]||8,ph=i/NQ*Math.PI*2,re=Math.sin(ph),A8=l=>l[Math.min(l.length-1,i|0)],pul=Math.sin(Math.min(1,i/(NQ-1))*Math.PI),
  bob=an?-Math.abs(Math.sin(ph))*1.4:voo?-Math.sin(ph)*2.5:kind=='dorme'?3+re*.5:kind=='pousa'?A8([-3,3,6,5,3,1]):kind=='sobe'?A8([2,5,7,4,-2,-4]):kind=='dor'?pul*2:kind=='ruge'?-pul*1.5:kind=='garra'?A8([0,-2,-3,2,4,3,1,0]):kind=='morde'?A8([-2,0,3,3,2,1,1,0]):re*.7,
  mord=kind=='morde'?A8([.1,.5,1,1,.7,.3,.5,0]):0,fogo=kind=='fogo',fecha=kind=='dorme'||kind=='carga',abre=fogo||kind=='ruge'||kind=='dor'||mord>.4,olhoF=kind=='dorme'||kind=='idle'&&i==6||kind=='dor',
  ata=fogo?.8+Math.sin(i*2.6)*.2:0,asaF=voo?Math.sin(ph)*20:an?re*4:kind=='ruge'?-pul*15:kind=='dorme'?9+re:kind=='pousa'?A8([-16,-6,10,7,3,0]):kind=='sobe'?A8([-8,-16,-18,8,20,14]):kind=='garra'?-pul*6:kind=='cauda'?-pul*9:fogo?-9+Math.sin(i*2.6)*2:kind=='carga'?-i*1.1:kind=='dor'?pul*8:re*2.4,dobra=kind=='dorme'?.74:kind=='dor'?1-pul*.12:1,
  braco=sg=>an?re*sg*3.4:voo?3+re*1.5:kind=='ruge'?pul*15:kind=='garra'?(sg<0?A8([6,15,22,4,-9,-6,-2,0]):A8([0,0,5,15,22,4,-9,-4])):kind=='carga'?i*.6:fogo?4:kind=='dorme'?-1:kind=='cauda'?pul*3:re*.8,
  rabo=kind=='cauda'?A8([4,9,12,-6,-24,-32,-18,-4]):kind=='ruge'?-pul*7:kind=='dorme'?5:0;
 const cab_=(x,y,f,k)=>{const s=x<0||k==0?-1:1;if(kind=='dorme')return[[-8,64],[-26,50],[26,50],[-40,58],[40,58],[-50,72],[50,72],[-32,72],[32,72]][k].map((v,q)=>q?v+re*.5:v);if(kind=='ruge')return[x*(1+pul*(k<3?.35:.06))+(i%2?1:-1)*pul*.8,y-pul*(k<3?1:7)+(k%2)*pul*1.5];if(kind=='carga'){const c=i/7;return[x*(1-c*.13),y+c*(k<3?3:-3)]}if(mord){const q=(k%3==i%3?1:.55)*mord;return[x+s*q*(k<3?9:k<7?6:10)+(i<2?-s*3:0),y+q*(k<3?17:k<5?15:k<7?17:20)-(i<1?4:0)]}if(kind=='dor')return[x*(1-pul*.08),y+pul*4];if(kind=='garra')return[x,y+pul*(f?-2:2)];if(kind=='pousa'||kind=='sobe')return[x,y+bob*.4];return[x,y]};
 let px;
 const S=(x,y,c)=>{x=Math.round(x);y=Math.round(y);if(x>=0&&y>=0&&x<LW&&y<LH)px[y*LW+x]=c},nova=()=>px=new Uint32Array(LW*LH);
 const curva=(p,n)=>{const o=[],m=p.length-1;for(let k=0;k<=n;k++){const f=k/n*m,j=Math.min(m-1,f|0),t=f-j,g=q=>p[Math.max(0,Math.min(m,j+q))],c=a=>.5*(2*g(0)[a]+(g(1)[a]-g(-1)[a])*t+(2*g(-1)[a]-5*g(0)[a]+4*g(1)[a]-g(2)[a])*t*t+(3*g(0)[a]-g(-1)[a]-3*g(1)[a]+g(2)[a])*t*t*t);o.push([c(0),c(1)])}return o};
 const reta=(a,b,c)=>{const n=Math.ceil(Math.max(Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1])))||1;for(let k=0;k<=n;k++)S(a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n,c)};
 // pescoço e cauda: faixas de escama em ângulo, barriga clara de um lado, tudo em pontos inteiros
 function tubo(pts,r0,r1,o){const n=120,raio=k=>o.fun?r1+(r0-r1)*Math.pow(1-k/n,2.6):r0+(r1-r0)*k/n,C=curva(pts,n),best=new Float32Array(LW*LH).fill(99),id=new Int16Array(LW*LH);C.forEach((c,k)=>{const r=raio(k);for(let y=Math.floor(c[1]-r-1);y<=c[1]+r+1;y++)for(let x=Math.floor(c[0]-r-1);x<=c[0]+r+2;x++){if(x<0||y<0||x>=LW||y>=LH)continue;const d=Math.hypot(x-c[0],y-c[1])-r,j=y*LW+x;if(d<best[j]){best[j]=d;id[j]=k}}});let len=0;const Q=C.map((c,k)=>{if(k)len+=Math.hypot(c[0]-C[k-1][0],c[1]-C[k-1][1]);return len});
  if(o.esp)for(let k=o.som||o.fun?40:8;k<n-6;k+=o.passo||11){const c=C[k],e=C[k+2],r=raio(k),tx=e[0]-c[0],ty=e[1]-c[1],l=Math.hypot(tx,ty)||1,s=-o.b,nx=-ty/l*s,ny=tx/l*s,q=[c[0]+nx*(r+2.4)-tx/l*2.4,c[1]+ny*(r+2.4)-ty/l*2.4],a=[c[0]+nx*r*.8,c[1]+ny*r*.8];for(const[u,v]of[[1,0],[-1,0],[0,-1],[0,1]])reta([a[0]+u,a[1]+v],[q[0]+u,q[1]+v],K_);reta(a,q,D[1]);S(q[0],q[1],D[2])}
  for(let j=0;j<LW*LH;j++){const d=best[j];if(d>1)continue;const k=id[j];if(o.fun&&k<2)continue;if(d>0){if(!o.fun||k>n*.2||!px[j])px[j]=K_;else if(k>n*.1)px[j]=R[0];continue}const so=o.som?(k<n*.3?2:k<n*.4?1:0):0,c=C[k],e=C[Math.min(n,k+2)],f=C[Math.max(0,k-2)],r=raio(k),tx=e[0]-f[0],ty=e[1]-f[1],l=Math.hypot(tx,ty)||1,x=j%LW,y=j/LW|0,v=((x-c[0])*-ty+(y-c[1])*tx)/l/r*o.b,cima=-(((x-c[0])*.45+(y-c[1])*.9))/r;
   const u=Math.min(1,k/n*2.2),lo=o.fun==2?-.62+u*.92:o.fun?1.1-Math.min(1,k/n*3)*.8:.3,hi=o.fun==2?.62+u*.6:9;if(kind=='carga'&&(o.som||o.fun)){const g=Math.abs(k/n-i/7*1.05);if(g<.09){px[j]=g<.045?D[2]:lin;continue}if(g<.14){px[j]=R[5];continue}}if(!bk&&v>lo&&v<hi){const a=(o.fun==2?(j/LW|0)%4==0&&u<.5||u>=.5&&Q[k]%3<1:Q[k]%3<1);px[j]=B[Math.max(0,Math.min(4,(a?1:3)+(cima>.2?1:cima<-.5?-1:0)-(o.esc||0)-so))]}
   else{const t=Math.round(2.55+cima*.95+TEX(Math.floor(Q[k]),Math.floor((v+1)*r)+o.b*3)*.8-(o.esc||0)*.7-so*.8);px[j]=R[Math.max(0,Math.min(5,t))]}}}
 const X0=LX0,by=bob;
 // ---------- atrás: asas, cauda e pescoços
 nova();for(const s of[-1,1]){const f=asaF,X=v=>X0+s*(v>20?20+(v-20)*dobra:v),o=[X(12),62+by],cot=[X(29),31+by+f*.35],P0=[[X(68),8+f*1.3],[X(67),36+f*1.15],[X(60),58+f*.9],[X(45),72+f*.55],[X(26),76+by]];
  const poly=(V,g)=>{const ys=V.map(v=>v[1]);for(let y=Math.floor(Math.min(...ys));y<=Math.max(...ys);y++){const it=[];V.forEach((p,k)=>{const q=V[(k+1)%V.length];if((p[1]<=y)!=(q[1]<=y))it.push(p[0]+(y-p[1])/(q[1]-p[1])*(q[0]-p[0]))});it.sort((a,b)=>a-b);for(let k=0;k+1<it.length;k+=2)for(let x=Math.ceil(it[k]);x<=it[k+1];x++)g(x,y)}};
  for(let k=0;k<4;k++){const p=P0[k],q=P0[k+1],mx=(p[0]+q[0])/2,my=(p[1]+q[1])/2,cx=mx+(cot[0]-mx)*.5,cy=my+(cot[1]-my)*.5,b=[];for(let t=0;t<=12;t++){const u=t/12;b.push([(1-u)*(1-u)*p[0]+2*u*(1-u)*cx+u*u*q[0],(1-u)*(1-u)*p[1]+2*u*(1-u)*cy+u*u*q[1]])}poly([...(k==3?[o]:[]),cot,...b],(x,y)=>{const dl=Math.hypot(p[0]-cot[0],p[1]-cot[1])||1,d1=Math.abs((p[0]-cot[0])*(cot[1]-y)-(cot[0]-x)*(p[1]-cot[1]))/dl,d=Math.hypot(x-cot[0],y-cot[1])/dl;S(x,y,A[Math.max(0,Math.min(4,(d1<2?3:d1<5?2:1)+(d>.72?1:0)-(d<.25?1:0)-(RUI(x>>1,y)>.86?1:0)))])});for(let t=1;t<b.length;t++)reta(b[t-1],b[t],K_)}
  const osso=(a,b,c)=>{const dx=b[0]-a[0],dy=b[1]-a[1],h=Math.abs(dx)>Math.abs(dy);for(const q of c?[-2,2]:[-1,1])reta([a[0]+(h?0:q),a[1]+(h?q:0)],h||c?[b[0]+(h?0:q*.5),b[1]+(h?q*.5:0)]:[b[0]+q,b[1]],K_);if(c){reta([a[0]+(h?0:1),a[1]+(h?1:0)],[b[0]+(h?0:1),b[1]+(h?1:0)],R[1]);reta([a[0]-(h?0:1),a[1]-(h?1:0)],[b[0]-(h?0:1),b[1]-(h?1:0)],R[4])}reta(a,b,c?R[3]:R[3])};
  for(let k=3;k>=0;k--){const p=P0[k],m=[(cot[0]+p[0])/2,(cot[1]+p[1])/2];osso(cot,m,k==0);osso(m,p,0)}osso(o,cot,1);for(const[u,v,c]of[[0,-1,D[1]],[0,-2,D[2]],[s,-3,D[2]],[s,-4,D[2]],[2*s,-5,D[1]]]){S(cot[0]+u-1,cot[1]+v-1,K_);S(cot[0]+u+1,cot[1]+v-1,K_);S(cot[0]+u,cot[1]+v-1,c)}}
 {const w=Math.sin(ph)*2+rabo,sw=rabo<0?rabo*.25:0;tubo([[X0+8,86+by],[X0+24,95],[X0+42,Math.min(97,96+w*.3)],[X0+55+sw,Math.min(96,89+w)],[X0+54+sw*1.5,Math.min(94,80+w*1.4)],[X0+Math.min(64,61+sw*2-rabo*.3),Math.min(90,73+w*1.6)]],4.8,1.1,{b:1,esp:1,passo:13,esc:0});const e=[X0+Math.min(64,62+sw*2-rabo*.3),Math.min(89,72+w*1.6)];['....#...','...#4#..','..#34#..','.#334#..','#2334#..','.##23#..','...##...'].forEach((l,y)=>[...l].forEach((c,x)=>c!='.'&&S(e[0]+x-4,e[1]+y-6,c=='#'?K_:R[+c])))}
 const T=[[0,18,0],[-21,18,0],[21,18,0],[-39,27,0],[39,27,0],[-52,40,0],[52,40,0],[-27,37,1],[27,37,1]].slice(0,ncab),cabs=T.map(([x_,y_,f],k)=>{const s=x_<0||k==0?-1:1,z=k*2.1+1,[x,y]=cab_(x_,y_,f,k);const h=lat||s;return{x:X0+x+Math.sin(ph+z)*1.6+(lat?lat*(ata*5+(h!=s?7:0)+(fogo||kind=='carga'?2:0)):vd?0:s*ata*3),y:y+Math.cos(ph+z*1.7)*1.4+by+(vd==3?-ata*2:ata*4)+(vd==2?-3:0),h,s,f,k}});
 const pesc=c=>{const dx=c.x-X0,s=c.s,m=Math.abs(dx),fr=c.f||!c.k;tubo(c.k==0?kind=='dorme'?[[X0,63+by],[X0+2,55+by],[X0+11,53+by],[c.x+5,c.y+2]]:[[X0,63+by],[X0+1,51+by],[X0-1,Math.min(46,34+by+Math.max(0,c.y-18)*.6)],[c.x+4,c.y+3]]:c.f?kind=='dorme'?[[X0+s*11,65+by],[X0+s*17,60+by],[X0+s*22,61+by],[c.x-s*4,c.y+2]]:[[X0+s*11,65+by],[X0+s*14,55+by],[X0+s*15,45+by+Math.max(0,c.y-41)*.5],[c.x-s*4,c.y+3]]:[[X0+s*(2+m*.12),62+by],[X0+dx*.4+s*2,51+by-(52-m)*.12],[X0+dx*.5,c.y+(m>45?12:18)],[c.x-s*4,c.y+3]],fr?c.k?8.5:9.5:4.6,2.9,{b:s,esp:1,fun:c.k?c.f:2,som:fr?0:1,esc:fr?0:c.k<3?1:0,passo:14})};
 const cabeca=c=>{const n=P.cab>1?P.cab:abre?0:fecha?1:P.cab<2?(c.k+P.cab)%3==0?1-P.cab:P.cab:P.cab,H=CABS[n],ox=c.x-(c.h<0?H.nx:-H.nx),oy=c.y-H.ny,PC=vd>1?(x,y,q)=>{const a=x-H.nx,b=y-H.ny,e=c.s<0?1:-1;S(c.x+e*b,c.y+(vd==2?-a:a),q)}:(x,y,q)=>S(c.h<0?ox+x:ox-x,oy+y,q);H.p.forEach((l,y)=>{for(let x=0;x<l.length;x++){const t=l[x];if(t=='.'||t==' ')continue;PC(x,y,t=='#'?K_:t=='W'?D[(x+y)%3?2:1]:t=='E'?(olhoF?R[1]:olho):t=='L'?lin:n==2?R[Math.max(0,Math.min(5,(+t-3.4)|0))]:R[Math.max(0,Math.min(5,+t))])}});if(aE){const eo=[[12,4],[8,6],[8,5],[8,6]][n],put=PC;
   // chifres para trás: um grande e um pequeno
   for(const[P0,P1,P2,g]of[[[13,eo[1]+3],[18,eo[1]+5],[21,eo[1]+3],1],[[12,eo[1]-1],[19,eo[1]-1],[22,eo[1]-6],1.7]]){const L=[];for(let k=0;k<=16;k++){const t=k/16;L.push([(1-t)*(1-t)*P0[0]+2*t*(1-t)*P1[0]+t*t*P2[0],(1-t)*(1-t)*P0[1]+2*t*(1-t)*P1[1]+t*t*P2[1],g*(1-t*.75)])}
    for(const[x,y,q]of L)for(let b=-3;b<=3;b++)for(let a=-3;a<=3;a++)if(Math.hypot(a,b)<=q+1)put(Math.round(x)+a,Math.round(y)+b,K_);L.forEach(([x,y,q],k)=>{for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++)if(Math.hypot(a,b)<=q-.1)put(Math.round(x)+a,Math.round(y)+b,k<4?TR[2]:k%4==0?mt(aE,1):mt(aE,b<0||a<0?3.8:2.2))})}
   H.p.forEach((l,y)=>{for(let x=0;x<l.length;x++){const t=l[x];if(!(t>='0'&&t<='9')&&!(t=='W'&&x>9&&y<5))continue;const cr=x>=eo[0]-3&&y<eo[1],bo=x>=eo[0]+3&&y<=eo[1]+(n?4:5)&&x<16,na=x<eo[0]-2&&x>eo[0]-6&&y<=eo[1]-1;if(!cr&&!bo&&!na)continue;const v=n==2?(+t||8)*.45:(+t||3)*.75,bd_=y==eo[1]-1&&x<eo[0]+4||bo&&(y==eo[1]+(n?4:5)||x==15);put(x,y,bd_?TR[x<eo[0]?3:2]:mt(aE,v+.7-(x>14?.8:0)))}})}};
 for(const c of [...cabs].reverse())if(!c.f&&c.k)pesc(c);for(const c of cabs)if(!c.f&&c.k)cabeca(c);const O=epx(px,LW,LH);
 // ---------- corpo de dragão no mesmo tamanho de ponto das cabeças: escamas, faixas na barriga e garras finas
 const bd=corpoFino(mod,R,B,D,bk),gx=LX0-31,gy=LCH-bd.h+2;nova();for(let Y=gy-6;Y<LH;Y++)for(let X=gx-4;X<gx+bd.w+4;X++){const e=X<LX0?-1:1,pr=clampC((Y-gy-30)/8),up=an?Math.max(0,Math.sin(ph)*e)*4.5*pr:voo?-2.5*pr:0,x=X-gx+(voo?Math.round(e*2*pr):0),ax_=Math.abs(x-30.5),yb=Y-gy,mb=ax_>=12?Math.pow(clampC((ax_-11)/12),1.2)*braco(e):0,y0=Math.round(Y-gy-by*(an||bob>0?1-pr:1)+up),yA=Math.round(yb-by+mb),noB=ax_>=12&&yA>=8&&yA<(ax_<18?31:35)&&x>=0&&x<bd.w&&bd.px[yA*bd.w+x],y=noB?yA:y0;if(!noB&&ax_>=12&&y0<(ax_<18?31:35)&&y0>=8)continue;if(x<0||y<0||x>=bd.w||y>=bd.h)continue;let c=bd.px[y*bd.w+x];if(!c)continue;const tq=bd.ti[y*bd.w+x],ax=Math.abs(x-30.5);if(tq>-9){const rg=y>=bd.h-9?aB:y>=bd.h-21&&ax>5?aC:ax>=17&&y>=20&&y<27?aP:null;if(rg){const f=rg==aP?(y-20)%7:(y+Math.round(ax*.3))%6;c=f==0&&rg!=aB?K_:mt(rg,tq*.8+.9+(f==1?1:f==5?-.8:0)+(x<30.5?.2:-.3));if(y==bd.h-9||rg==aP&&(y==21||y==25)||rg==aC&&y==bd.h-20)c=TR[x<30.5?2:1]}}S(X,Y,c)}
 // ---------- frente: os pescoços nascem do peito, sem linha no meio
 for(const c of [...cabs].reverse())if(c.f||!c.k)pesc(c);
 if(bk)for(let y=0;y<9;y++){const Y=60+y*3.6+by,l=3+(y<5?1:0);for(let q=-l;q<=l;q++){S(X0+q,Y+Math.abs(q)*.6,K_);if(Math.abs(q)<l)S(X0+q,Y-1+Math.abs(q)*.6,q<0?D[2]:D[1]);if(Math.abs(q)<l-1)S(X0+q,Y-2+Math.abs(q)*.6,D[q<0?2:1])}}
 if(aP){const Y0=64+by,hw=y=>y<1?10:y<2?12:y<7?13:y<14?13-(y-7)*.62:Math.max(0,8.6-(y-14)*1.55),gola=x=>Math.max(0,3.4-x*.42),dentro=(x,y)=>y>=gola(Math.abs(x))&&y<=19&&Math.abs(x)<=hw(y);
  for(let y=-1;y<=20;y++)for(let x=-15;x<=15;x++){const e=dentro(x,y);if(!e){if([[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>dentro(x+a,y+b)))S(X0+x,Y0+y,K_);continue}const borda=[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>!dentro(x+a,y+b)),ax=Math.abs(x);if(borda){S(X0+x,Y0+y,TR[x<0?(y<8?3:2):1]);continue}const pt=y<9?Math.abs(ax-6)<5&&y>3:0,lin=y==9||y==13||y==16;S(X0+x,Y0+y,lin&&ax<hw(y)-1?mt(aP,.2):x==0?mt(aP,3.6):mt(aP,2.3-x*.13+(pt?1-(y-4)*.28:0)+(y==10||y==14?.9:0)-(y>13?.5:0)))}
  if(!bk)for(const[a,b,c]of[[0,4,3],[-1,5,2],[0,5,3],[1,5,1],[-1,6,2],[0,6,2],[1,6,1],[0,7,1]])S(X0+a,Y0+b,[0,B[1],B[3],B[4]][c]);if(!bk)for(const[a,b]of[[0,3],[-1,4],[1,4],[-2,5],[2,5],[-2,6],[2,6],[-1,7],[1,7],[0,8]])S(X0+a,Y0+b,K_);
  const lamina=(V,sg)=>{const lado=(p,q,x,y)=>(q[0]-p[0])*(y-p[1])-(q[1]-p[1])*(x-p[0]),em=(x,y)=>{const a=lado(V[0],V[1],x,y),b=lado(V[1],V[2],x,y),c_=lado(V[2],V[0],x,y);return a>=0&&b>=0&&c_>=0||a<=0&&b<=0&&c_<=0};const xs=V.map(v=>v[0]),ys=V.map(v=>v[1]);for(let y=Math.min(...ys)-1;y<=Math.max(...ys)+1;y++)for(let x=Math.min(...xs)-1;x<=Math.max(...xs)+1;x++){const X=X0+sg*x,Y=y+by;if(em(x,y)){const top=!em(x,y-1)||!em(x,y-2)&&x<17,bx=!em(x,y+1);S(X,Y,top?TR[sg<0?3:2]:mt(aP,(sg<0?3.1:2.1)-(bx?1.4:0)+(x>19?.7:0)-(em(x,y-4)?.6:0)))}else if([[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>em(x+a,y+b)))S(X,Y,K_)}};
  for(const sg of[-1,1]){lamina([[13,70],[15,77],[25,72]],sg);lamina([[11,65],[15,74],[28,63]],sg);lamina([[9,60],[14,70],[27,52]],sg)}}
 for(const c of cabs)if(c.f||!c.k)cabeca(c);const F=epx(px,LW,LH);for(let j=0;j<F.length;j++)if(F[j])O[j]=F[j];O.bocas=cabs.map(c=>vd>1?[c.x*2,(c.y+(vd==2?12:-12))*2,c.s]:[(c.x+c.h*12)*2,(c.y+1)*2,c.h]);return O}

 // cada quadro pronto fica guardado; para não travar, nasce no máximo um por vez e enquanto isso vale o último
 let F=new Map(),ult=0;const faz=(R,kind,i)=>{const [,m,p,e,cc,b,au]=R.L,ch=[m,p,e,cc,b,au,R.bk?1:0,kind,i,R.vd||0].join('|'),v=F.get(ch);if(v){F.delete(ch);F.set(ch,v);return v}const n=now();if(n-ult<45&&R.o_&&R.o_._hc)return R.o_._hc;const fx_=s=>s=='ouro'?OURO:s?escala(claro(s)):null,a=p||e||cc||b?{p:fx_(p),e:fx_(e),c:fx_(cc),b:fx_(b),ouro:au}:null,px=colDraw(m,kind,i,a,R.bk,R.vd||0),q=mk(CW,CH);q.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(px.buffer),CW,CH),0,0);q.bocas=px.bocas;while(F.size>250)F.delete(F.keys().next().value);F.set(ch,q);ult=now();return q};
 // cor média do item, puxada para ficar viva no metal
 const claro=s=>{const c=hexRgb(s),m=Math.max(...c)||1,k=Math.max(1,150/m);return`rgb(${c.map(v=>Math.min(255,v*k)|0).join(',')})`};
 return{faz,QUADROS,CW,CH,FX:CW/2,FY:LCH*2+2,COLP}})();
const EHC=r=>!!r&&r[0]==24,COLEL=['fogo','gelo','terra','energia','sombra','sol','sombra','gelo'];
// tamanho no mapa
const HCE=2/3,HCD={ruge:1150,morde:430,garra:430,cauda:480,carga:420,fogo:1150,dor:330,pousa:420,sobe:330};
// escolhe a animação do momento
function colAni(o,k,t){const faz=n=>{o._ac=n;o._at0=t},ter=o._ac&&t-o._at0<HCD[o._ac];
 if(o._hc0===undefined){o._hc0=1;o._lu=o.lunge;o._fl=o.flash;o._ca=o.castT;o._vo=!!o.voa;o._pa=t;o._ru=t+rnd(4000,9000)}
 if(o._fg){const a=t-o._fg;if(a<420)return['carga',a/420];if(a<1600)return['fogo',(a-420)/300%1];o._fg=0;o._pa=t}
 if(!!o.voa!=o._vo){o._vo=!!o.voa;faz(o.voa?'sobe':'pousa');if(!o.voa){setTimeout(()=>{if(playing){puffs(o.x-1,o.y+.2,14,['#c9b48a','#8a7a5a'],2.4,.7);puffs(o.x+1,o.y+.2,14,['#c9b48a','#8a7a5a'],2.4,.7);if(o==P)shake=now()+220}},130)}}
 else if(o.lunge!=o._lu){o._lu=o.lunge;if(!ter||o._ac=='dor'||o._ac=='ruge'){o._gi=((o._gi||0)+1)%3;faz(['morde','garra','cauda'][o._gi]);o._pa=t}}
 else if(o.castT!=o._ca){o._ca=o.castT;if(t-o.castT<500)faz('ruge');o._pa=t}
 else if(o.flash!=o._fl){o._fl=o.flash;if(!ter&&t-(o._du||0)>3500){o._du=t;faz('dor')}o._pa=t}
 if(o._ac&&t-o._at0<HCD[o._ac])return[o._ac,(t-o._at0)/HCD[o._ac]];o._ac='';
 if(o.voa)return['voo',t/640%1];
 if(k>=0||t-(o._an||0)<90){if(k>=0)o._an=t;o._pa=t;return['walk',t/600%1]}
 if(t-o._pa>22000)return['dorme',t/2600%1];
 if(t>o._ru){o._ru=t+rnd(9000,16000);faz('ruge')}
 return['idle',t/1700%1]}
function corpoCol(R,o,X,Y,k){const t=now(),E=HCE,alt=o.voa||o.vt?altura(o):0,[kind,q_]=colAni(o,k,t),i=Math.min(HC.QUADROS[kind]-1,q_*HC.QUADROS[kind]|0);
 if(kind=='walk'&&(i==1||i==5)&&o._hp!=i){puffs(X+(i>3?.6:-.6),Y+.2,4,['#c9b48a','#8a7a5a'],1,.4)}o._hp=i;
 {const D=kind=='carga'||kind=='fogo'?o._fd:o.d;R.vd=kind=='idle'||kind=='dorme'||kind=='ruge'||kind=='dor'||kind=='pousa'?0:D==1?1:D==3?-1:D==2&&['carga','fogo','morde'].includes(kind)?2:D==0&&['carga','fogo','morde'].includes(kind)?3:0;if(kind=='carga'||kind=='fogo')R.bk=D==0}
 R.o_=o;const q=HC.faz(R,kind,i);o._hc=q;const sx=Math.round(X*32-ox)+16,sy=Math.round(Y*32-oy)+31,so=(1-alt*.25)*E,h=Math.round(alt*(24+Math.sin(t/190)*4)),P_=HC.COLP[R.L[1]];lc.fillStyle='rgba(0,0,0,.26)';for(const[w,v]of[[62,13],[52,10],[40,7]]){lc.beginPath();lc.ellipse(sx,sy-3,w*so,v*so,0,0,7);lc.fill()}
 // inclina um pouco para onde vai, e treme quando ruge
 const inc=k>=0?(o.d==1?.05:o.d==3?-.05:0)*(o.voa?2:1):0;o._in=(o._in||0)+(inc-(o._in||0))*.16;const tr=kind=='ruge'&&q_>.2&&q_<.8?Math.round(Math.sin(t/16)):0;
 lc.save();lc.imageSmoothingEnabled=false;if(o!=P&&playing&&Y>P.y+.4&&Y-P.y<4.6&&Math.abs(X-P.x)<3)lc.globalAlpha=.45;
 lc.translate(sx+tr,sy-h);if(Math.abs(o._in)>.004)lc.rotate(o._in);lc.drawImage(q,-HC.FX*E,-HC.FY*E,HC.CW*E,HC.CH*E);lc.restore();GL.push([sx,sy-60-h,5]);
 const pt=(b,vx,vy,c,l,z)=>parts.push({x:sx+ox+(b[0]-HC.FX)*E+rnd(-2,2),y:sy+oy+(b[1]-HC.FY)*E-h,vx,vy,c,t,l,s:z}),bo=q.bocas;if(!bo)return;
 if(kind=='ruge'&&q_>.2&&q_<.75){const b=bo[Math.random()*9|0];pt(b,b[2]*rnd(20,60),rnd(-20,6),Math.random()<.5?P_.l:'#fff',360,2);if(!o._ro||t-o._ro>1500){o._ro=t;ESC.push({f:RUGE,x:X,y:Y,t})}}
 else if(kind=='carga'){for(let n=0;n<2;n++){const b=bo[Math.random()*9|0],a=rnd(0,6.28);parts.push({x:sx+ox+(b[0]-HC.FX)*E+Math.cos(a)*13,y:sy+oy+(b[1]-HC.FY)*E-h+Math.sin(a)*13,vx:-Math.cos(a)*44,vy:-Math.sin(a)*44-8,c:n?P_.l:P_.e[4],t,l:280,s:2})}GL.push([sx,sy-80-h,4+q_*5])}
 else if(kind=='dorme'){if(Math.random()<.02)pt(bo[Math.random()*9|0],rnd(-4,4),-16,'#d8d8e8',900,2);for(let n=0;n<3;n++){const u=(t/2600+n/3)%1,z=2+u*2|0,x=Math.round(sx+20+Math.sin(u*5+n)*6+u*16),y=Math.round(sy-78-u*34);lc.globalAlpha=Math.sin(u*Math.PI);lc.fillStyle='#fff';lc.fillRect(x,y,z*4,z);lc.fillRect(x+z*2,y+z,z,z);lc.fillRect(x+z,y+z*2,z,z);lc.fillRect(x,y+z*3,z*4,z)}lc.globalAlpha=1}
 else if(Math.random()<.16)pt(bo[Math.random()*9|0],rnd(-6,6),-14,Math.random()<.5?P_.l:P_.e[4],rnd(300,600),2);
 // riscos da garra e arco da rabada
 if(kind=='garra'||kind=='cauda'){const D=o.d!=null?DIR[o.d]:[1,0],u=clamp((q_-.25)/.5,0,1);if(u>0&&u<1){lc.save();lc.translate(sx+D[0]*62,sy-34-h+D[1]*44);lc.globalAlpha=1-u*u;if(kind=='garra')for(let n=-1;n<2;n++){for(let m=0;m<=12;m++){const v=m/12;if(v>u*1.5||v<u*1.5-.8)continue;const w=Math.sin(v*Math.PI)*4+1|0,x=-20+v*40+n*3,y=-22+v*44-Math.sin(v*Math.PI)*9+n*9;lc.fillStyle=P_.l;lc.fillRect(x-1|0,y-1|0,w+2,w+1);lc.fillStyle='#fff';lc.fillRect(x|0,y|0,w,Math.max(1,w-2))}}else for(let m=0;m<18;m++){const v=m/17;if(v>u*1.6||v<u*1.6-.7)continue;const a=-2.6+v*3.4,w=3+Math.sin(v*Math.PI)*4|0;lc.fillStyle=m%2?P_.l:'#fff';lc.fillRect(Math.cos(a)*44|0,Math.sin(a)*22|0,w,w)}lc.restore();lc.globalAlpha=1}}}
// onda do rugido: anéis de ar saindo das bocas
const RUGE=['',900,(q,x,y)=>{lc.save();for(let n=0;n<3;n++){const u=q*1.5-n*.2;if(u<=0||u>=1)continue;lc.globalAlpha=(1-u)*.5;lc.strokeStyle=n%2?'#ffe9a8':'#fff';lc.lineWidth=2;lc.beginPath();lc.ellipse(x,y-88,30+u*110,18+u*62,0,0,7);lc.stroke()}lc.restore();lc.globalAlpha=1}];
// prepara os quadros aos poucos para nada engasgar depois
let hcQ=[],hcCh='';setInterval(()=>{if(typeof playing=='undefined'||!playing||!S||!EHC(S.rc)||document.hidden){hcCh='';return}const L=dollL(S.sex,S.hair,outfit(),false,S.skin,S.voc,S.rc).L,ch=L.join('|');if(ch!=hcCh){hcCh=ch;hcQ=[];for(const n of['carga','fogo','walk','morde','garra','cauda'])for(const v of[1,-1])for(let i=0;i<HC.QUADROS[n];i++)hcQ.push([n,i,v]);for(const n of['ruge','pousa','dor'])for(let i=0;i<HC.QUADROS[n];i++)hcQ.push([n,i,0])}if(hcQ.length){const[n,i,v]=hcQ.shift();HC.faz({L,bk:false,vd:v},n,i)}},110);
// ---------- o fogão: as nove bocas cospem juntas
const CHAMA=new Map();function chama(m){let v=CHAMA.get(m);if(v)return v;const P_=HC.COLP[m],C=m==0?['#5a0c04','#b02208','#f2601a','#ffc040','#fff6c8']:[P_.e[1],P_.e[2],P_.e[4],P_.l,'#ffffff'],r=C.map(c=>[1,3,5].map(k=>parseInt(c.slice(k,k+2),16)));v=[0,1,2].map(n=>{const c=mk(32,32),g=c.getContext('2d',{willReadFrequently:true});g.drawImage(atlas,...spr('e_cloud_fire'+n),32,32,0,0,32,32);try{const im=g.getImageData(0,0,32,32),d=im.data;for(let i=0;i<d.length;i+=4){if(d[i+3]<20)continue;const l=clamp((d[i]*.45+d[i+1]*.45+d[i+2]*.1)/225,0,1)*3.99,k=l|0,f=l-k;for(let q=0;q<3;q++)d[i+q]=r[k][q]+(r[Math.min(4,k+1)][q]-r[k][q])*f}g.putImageData(im,0,0)}catch(e){}return c});CHAMA.set(m,v);return v}
function fogao(o){const t=now(),D=o.d!=null?DIR[o.d]:[o.flip?1:-1,0],m=(o==P?S.rc:o.rc)[1]|0;o.castT=t;o._ca=t;o._fg=t;o._fd=o.d!=null?o.d:o.flip?1:3;fx.push({t:t+400,k:'fogao',x:o.x,y:o.y,dx:D[0],dy:D[1],m,o,h:o.voa?26:0});setTimeout(()=>{if(playing){shake=now()+700;SFX.fire()}},400);setTimeout(()=>SFX.fire(),620);setTimeout(()=>SFX.fire(),880);const c=HC.COLP[m];for(let i=0;i<14;i++)setTimeout(()=>{if(playing)for(let j=-2;j<=2;j++)puffs(o.x+D[0]*(3+i*.7)-D[1]*j*(1+i*.13),o.y+D[1]*(3+i*.7)+D[0]*j*(1+i*.13),3,[c.l,c.e[4],c.e[3],c.e[2]],1.8,1.6)},640+i*70)}
function fogaoDraw(f,a){const D=1700,q=f.o&&f.o._hc,B=q&&q.bocas;if(!B)return D;const C=chama(f.m),X0=f.x*32-ox+16,Y0=f.y*32-oy+31;for(let b=0;b<B.length;b++){const bx=X0+(B[b][0]-HC.FX)*HCE,by=Y0+(B[b][1]-HC.FY)*HCE-f.h,l=(b-4)*.95,tx=X0+f.dx*12.5*32-f.dy*l*52,ty=Y0-14+f.dy*12.5*32+f.dx*l*52;for(let i=0;i<17;i++){const s=((a-b*22)/620-i/17),u=s;if(u<=0||u>=1||a-b*22-u*620>D-640)continue;const w=Math.sin(i*2.1+a/60)*u*9,e=Math.pow(u,1.15),x=bx+(tx-bx)*e+w*Math.abs(f.dy),y=by+(ty-by)*e+w*Math.abs(f.dx),z=Math.round(12+u*70);lc.globalAlpha=u>.6?(1-u)*2.4:.96;lc.drawImage(C[(i+(a/70|0)+b)%3],Math.round(x-z/2),Math.round(y-z/2),z,z)}}lc.globalAlpha=1;for(let i=1;i<6;i++)GL.push([X0+f.dx*i*70,Y0+f.dy*i*70,4]);return D}
