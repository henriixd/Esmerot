// Esmerot: patas de verdade. O corpo vem do desenho; as quatro patas são montadas com coxa, canela e pé, e andam uma de cada vez
'use strict';
// er: pedaços do desenho com as patas antigas. p: [quadrilx, quadrily, chão, grossura de cima, de baixo, atrás do corpo?, pata de trás?]. pe: cor do pé
const RIG={
 cavm:{er:[[0,20,26,31],[0,13,8,24]],p:[[10,17,28,4,2,1,0],[21,17,28,4,2,1,1],[13,17,30,4,2,0,0],[24,16,30,5,2,0,1]],pe:'#2a2320'},cavb:{er:[[0,20,26,31],[0,13,8,24]],p:[[10,17,28,4,2,1,0],[21,17,28,4,2,1,1],[13,17,30,4,2,0,0],[24,16,30,5,2,0,1]],pe:'#2a2320'},cavp:{er:[[0,20,26,31],[0,13,8,24]],p:[[10,17,28,4,2,1,0],[21,17,28,4,2,1,1],[13,17,30,4,2,0,0],[24,16,30,5,2,0,1]],pe:'#2a2320'},
 raiju:{er:[[9,22,18,31],[18,16,22,31],[23,17,31,31],[0,28,12,31]],p:[[17,18,27,4,3,1,0],[21,14,24,4,3,1,1],[13,19,29,4,3,0,0],[25,13,26,5,3,0,1]],pe:'#e8ffff'},
 cato:{er:[[13,25,31,31]],p:[[14,21,28,4,3,1,0],[23,21,28,4,3,1,1],[17,21,30,5,3,0,0],[27,19,30,5,3,0,1]],pe:'#ff60e0'},
 mant:{er:[[0,27,14,31],[20,18,28,31]],p:[[6,21,28,4,3,1,0],[19,15,26,4,3,1,1],[13,18,30,5,4,0,0],[24,13,28,5,4,0,1]],pe:'#f0e0c0',pal:{0:'#5a4000 #9a7200 #c89a10',1:'#5a4000 #9a7200 #c89a10',2:'#5a4000 #9a7200 #c89a10',3:'#5a4000 #9a7200 #c89a10'}},
 mamu:{pal:{0:'#25284c #3a3d62 #50547c',2:'#25284c #3a3d62 #50547c'},er:[[6,27,13,31],[14,24,31,31]],p:[[11,21,28,6,5,1,0],[21,20,28,6,5,1,1],[16,21,30,6,6,0,0],[25,18,30,7,6,0,1]],pe:'#c08840'},
 mamd:{pal:{0:'#4a1a20 #6e2c34 #8a3e46',2:'#4a1a20 #6e2c34 #8a3e46'},er:[[12,26,31,31]],p:[[11,21,28,6,5,1,0],[21,20,28,6,5,1,1],[16,21,30,6,6,0,0],[25,18,30,7,6,0,1]],pe:'#e0d0b0'},
 hhog:{er:[[7,24,31,31],[24,21,31,31]],p:[[9,21,26,3,3,1,0],[20,20,26,3,3,1,1],[13,21,28,4,3,0,0],[25,18,28,5,3,0,1]],pe:'#ffd040'},
 griz:{er:[[0,20,9,31],[7,22,31,31]],p:[[6,18,28,5,4,1,0],[19,19,28,5,4,1,1],[12,18,30,5,5,0,0],[24,18,30,6,5,0,1]]},
 wolf:{er:[[9,22,18,31],[18,15,22,24],[23,17,31,31]],p:[[17,18,27,4,3,1,0],[21,14,24,4,3,1,1],[13,19,29,4,3,0,0],[25,13,26,5,3,0,1]]},
 hhound:{er:[[12,20,19,31],[19,18,31,31],[2,26,8,31]],p:[[11,21,27,4,3,1,0],[21,14,24,4,3,1,1],[16,18,29,4,3,0,0],[26,13,26,5,3,0,1]],pe:'#ffb020'},
 yak:{er:[[4,22,31,31]],p:[[8,20,26,4,3,1,0],[20,20,26,4,3,1,1],[12,20,28,4,3,0,0],[25,19,28,4,3,0,1]],pe:'#3a2a1c'},
 bear:{er:[[2,22,31,31]],p:[[8,20,28,5,4,1,0],[18,20,28,5,4,1,1],[12,20,30,5,5,0,0],[23,19,30,6,5,0,1]]},
 pbear:{er:[[0,20,9,31],[7,22,31,31]],p:[[6,18,28,5,4,1,0],[19,19,28,5,4,1,1],[12,18,30,5,5,0,0],[24,18,30,6,5,0,1]]},
 elef:{pal:{0:'#4a4240 #6e625e #8a7c76',2:'#4a4240 #6e625e #8a7c76'},er:[[6,26,13,31],[14,22,31,31]],p:[[11,21,28,6,5,1,0],[21,20,28,6,5,1,1],[16,19,30,6,6,0,0],[25,18,30,7,6,0,1]],pe:'#c8b49a'},
 grif:{er:[[0,22,31,31]],p:[[9,18,28,4,3,1,0],[19,18,28,4,3,1,1],[13,19,30,4,3,0,0],[24,17,30,5,4,0,1]],pe:'#e08020'},
 hipo:{er:[[0,22,15,31],[17,21,31,31]],p:[[8,18,28,4,3,1,0],[19,17,27,4,3,1,1],[12,19,30,4,3,0,0],[24,16,29,5,3,0,1]],pe:'#ffe9a0'},
 tart:{er:[[7,24,14,31],[24,21,31,31]],p:[[14,21,26,4,4,1,0],[21,20,25,4,4,1,1],[10,21,27,4,4,0,0],[25,18,26,4,4,0,1]]},
 ibeast:{er:[[0,18,8,31],[8,19,31,31]],p:[[7,15,24,4,3,1,0],[19,15,24,4,3,1,1],[11,15,26,4,4,0,0],[23,14,26,5,4,0,1]],pe:'#eaffff'},
 hog:{er:[[7,24,31,31],[23,20,31,31]],p:[[9,21,26,3,3,1,0],[20,20,26,3,3,1,1],[13,21,28,4,3,0,0],[25,18,28,5,3,0,1]],pe:'#8a4a4a'},
 sphinx:{pal:{0:'#6a6a68 #9a9a98 #c0c0be',2:'#6a6a68 #9a9a98 #c0c0be'},er:[[0,22,31,31]],p:[[6,18,28,4,3,1,0],[19,19,28,4,3,1,1],[11,17,30,4,4,0,0],[24,17,30,5,4,0,1]]}},
 PULA={frog:9,rat:6},QM=8,QW=48,QH=48,rigDe=L=>RIG[(L[0]||'').slice(2)];
const hexI=h=>{const n=parseInt(h.slice(1),16);return PRETO|(n&255)<<16|(n>>8&255)<<8|n>>16&255},tomI=(c,f)=>PRETO|clamp((c>>16&255)*f,0,255)<<16|clamp((c>>8&255)*f,0,255)<<8|clamp((c&255)*f,0,255),luz=c=>(c&255)*.3+(c>>8&255)*.6+(c>>16&255)*.1;
// corpo limpo, sem as patas antigas nem a sombra pintada, e as cores do pelo perto de cada pata
const corpoQ=L=>memo('Q'+L.join(),()=>{const s=lay(L),R=rigDe(L);if(!s.px)return null;const q=new Uint32Array(32*32);for(let y=0;y<32;y++)for(let x=0;x<32;x++)q[y*32+x]=s.px[(y+4)*32+x];const cor=(x,y)=>x>=0&&y>=0&&x<32&&y<32&&q[y*32+x]>>>24&&(q[y*32+x]&0xffffff)!=0;
 const T=R.p.map(([hx,hy])=>{const l=[];for(let r=2;r<6&&l.length<9;r++)for(let y=hy-r;y<=hy+r;y++)for(let x=hx-r;x<=hx+r;x++)if(cor(x,y))l.push(q[y*32+x]);l.sort((a,b)=>luz(a)-luz(b));return l.length?[l[l.length*.15|0],l[l.length*.45|0],l[l.length*.75|0]]:[hexI('#333333'),hexI('#555555'),hexI('#777777')]});
 for(const[a,b,c,d]of R.er)for(let y=b;y<=Math.min(31,d);y++)for(let x=a;x<=Math.min(31,c);x++)q[y*32+x]=0;
 // preto que não está dentro do corpo era contorno ou sombra: sai, e o contorno é refeito depois
 const z=q.slice();for(let y=0;y<32;y++)for(let x=0;x<32;x++)if(q[y*32+x]&&!cor(x,y)){let n=0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++)n+=cor(x+i,y+j)?1:0;if(n<5)z[y*32+x]=0}
 // pontinhos soltos
 const v=z.slice();for(let y=0;y<32;y++)for(let x=0;x<32;x++)if(z[y*32+x]){let n=0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++)if((i||j)&&x+i>=0&&x+i<32&&y+j>=0&&y+j<32&&z[(y+j)*32+x+i])n++;if(n<2)v[y*32+x]=0}
 if(R.pal)for(const k in R.pal)T[k]=R.pal[k].split(' ').map(hexI);return{q:v,T}});
// f: momento do passo, de 0 a 1. mov: 0 parado, 1 andando
function patasQ(L,f,mov){const C=corpoQ(L),R=rigDe(L);if(!C)return null;const o=new Uint32Array(QW*QH),put=(x,y,c)=>{x=Math.round(x)+QM;y=Math.round(y)+QM;if(x>=0&&y>=0&&x<QW&&y<QH)o[y*QW+x]=c},parte=fn=>{const a=o.slice();o.fill(0);fn();const k=contorno(o,QW,QH);for(let j=0;j<k.length;j++)o[j]=k[j]||a[j]};
 const sobe=mov?-Math.round(Math.abs(Math.sin(f*Math.PI*2))*1):0,cab=mov?Math.round(Math.sin(f*Math.PI*4)*.9):0,fx=R.p[2][0];
 const osso=(ax,ay,bx,by,e0,e1,T)=>{const n=Math.ceil(Math.hypot(bx-ax,by-ay)*2)+1;for(let k=0;k<=n;k++){const t=k/n,x=ax+(bx-ax)*t,y=ay+(by-ay)*t,e=e0+(e1-e0)*t,w=Math.max(1,Math.round(e));for(let j=0;j<w;j++){const u=j-(w-1)/2;put(x+u,y,T[w<3?1:j==0?2:j>=w-1?0:1])}}};
 // pata reta, sem joelho para fora: quem levanta só encolhe um pouco e vai para a frente
 const pata=(k)=>{const[hx,hy0,gy,e0,e1,atras,tras]=R.p[k],alt=gy-hy0,A=clamp(alt*.24,1.6,2.8),[dx,dy]=mov?passoP(f+[.5,0,0,.5][k],A,clamp(alt*.2,1.4,2.4)):[0,0],hy=hy0+sobe,X=hx+dx-(tras?.6:0),Y=gy-1+dy,T=atras?C.T[k].map(c=>tomI(c,.62)):C.T[k],my=Y-Math.max(2,alt*.3),mx=hx+(X-hx)*.72;
  parte(()=>{osso(hx,hy,mx,my,e0,e1,T);osso(mx,my,X,Y,e1,e1,T);const w=Math.round(e1),c=R.pe?atras?tomI(hexI(R.pe),.65):hexI(R.pe):T[2];for(let j=-1;j<w;j++)put(X-(w-1)/2+j,Y+1,c)})};
 pata(0);pata(1);
 parte(()=>{for(let y=0;y<32;y++)for(let x=0;x<32;x++){const c=C.q[y*32+x];if(c)put(x,y+sobe+(x<fx-3?cab:0),c)}
  // emenda do pescoço quando a cabeça balança
  if(cab)for(let y=1;y<31;y++){const x=fx-4;if(x>0&&C.q[y*32+x]&&!o[(y+sobe+QM)*QW+x+QM])put(x,y+sobe,C.q[y*32+x])}});
 // coxa e ombro sem contorno em cima, para emendar no corpo
 for(const k of[2,3]){const a=o.slice();pata(k);const[hx,hy,,e]=R.p[k],r=e*.75;for(let y=-3;y<=2;y++)for(let x=-6;x<=6;x++){const u=hx+x+QM,v=hy+sobe+y+QM,i=v*QW+u;if(a[i]&&(a[i]&0xffffff)&&!(o[i]&0xffffff)&&Math.hypot(x,y)<r+2)o[i]=a[i]}}
 return o}
const poseQ=(L,kind,i)=>memo('q'+L.join()+(kind=='walk'||kind=='walkv'?'w'+i:'p'),()=>{const an=kind=='walk'||kind=='walkv',o=patasQ(L,an?i/16:0,an?1:0);if(!o)return null;const f=mk(QW,QH);f.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(o.buffer),QW,QH),0,0);const t=mk(PW*DX,PH*DX),g=t.getContext('2d');g.scale(DX,DX);g.imageSmoothingEnabled=false;g.drawImage(f,FX-16-QM,FY-32-QM,QW,QH);return t});
// passo contínuo: cada quadrado anda meio ciclo
const passoQ=(o,k)=>{if(o._qx!=o.x||o._qy!=o.y){o._qx=o.x;o._qy=o.y;o._qf=o._qf?0:1}return((o._qf||0)*8+Math.min(7,Math.max(0,k)*8|0))%16};
