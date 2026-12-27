// Esmerot: grupos (party), PvP e zonas seguras
'use strict';
const PT={id:'',inv:null};
const inPt=p=>!!(PT.id&&p&&p.pt==PT.id),mates=()=>Object.values(peers).filter(inPt);
// centros: a vila e em volta de cada teleportador
const NPT=NPC.filter(n=>n.t=='tele');
const zonaSegura=o=>inTown(o.x,o.y)||NPT.some(n=>Math.max(Math.abs(n.x-o.x),Math.abs(n.y-o.y))<=4);
const PVLV=20;
function pvpNo(p){if(!S.pvp)return'Ligue o PvP para atacar jogadores.';if(!p.pv)return`${p.n} está com o PvP desligado.`;if(inPt(p))return'Vocês estão no mesmo grupo.';if(zonaSegura(P))return'Você está em uma zona segura.';if(zonaSegura(p))return`${p.n} está em uma zona segura.`;if(ST.lv<PVLV||p.l<PVLV)return`PvP só a partir do nível ${PVLV}.`;if(p.dead||p.reg!=regOf(P.x,P.y))return'Fora de alcance.';return''}
function dmgPl(p,d,e){if(pvpNo(p))return;if(P.buff.dmg>now())d*=1.35;d=Math.round(d*(ST.dmg||1));p.flash=now();puffs(p.x,p.y,5,EL[e][0]);SFX.hit();ring('q',[p.peer,d,e]);P.pvT=now()}
let pvQ=0,pvN=0;
// quem leva o golpe decide o dano: metade do normal e no máximo 12% da vida por golpe
function hitByPl(p,v,e){if(!playing||S.hp<=0||!S.pvp||!p.pv||inPt(p)||zonaSegura(P)||zonaSegura(p)||ST.lv<PVLV||p.l<PVLV||dist(p,P)>12)return;const t=now();if(t-pvQ>1000){pvQ=t;pvN=0}if(++pvN>8)return;P.pvBy={peer:p.peer,t};hurt(Math.min(v*.5,ST.hp*.12),p.n,e=='fisico'?'magia':e,p.l,1)}
const newId=()=>Array.from(crypto.getRandomValues(new Uint8Array(6)),b=>(b%36).toString(36)).join('');
function invite(p){if(!room)return;if(mates().length>=4)return log('O grupo já está cheio (5 jogadores).','warn');if(p.pt)return log(`${p.n} já está em um grupo.`,'warn');if(!PT.id)PT.id=newId();ring('w',[p.peer,PT.id]);sendMe();log(`Convite enviado para ${p.n}.`,'net');dirty=1}
function invited(p,id){if(muted(p)||!/^[a-z0-9]{4,12}$/.test(id)||PT.id||PT.inv&&now()-PT.inv.t<20000)return;PT.inv={peer:p.peer,n:p.n,id,t:now()};SFX.page();log(`${p.n} [${p.l}] convidou você para um grupo.`,'net');drawPt()}
function joinPt(){const i=PT.inv;PT.inv=null;if(!i)return;PT.id=i.id;log(`Você entrou no grupo de ${i.n}!`,'good');sendMe();dirty=1;drawPt()}
function leavePt(){PT.id='';log('Você saiu do grupo.','net');sendMe();dirty=1;drawPt()}
function togPvp(){if(P.pvT&&now()-P.pvT<15000||P.pvBy&&now()-P.pvBy.t<15000)return log('Você está em combate com um jogador. Espere 15 segundos.','warn');S.pvp=!S.pvp;log(S.pvp?'PvP ligado: na área de caça você pode atacar e ser atacado.':'PvP desligado: ninguém pode te atacar.',S.pvp?'bad':'good');if(target&&target.isP)target=null;sendMe();dirty=1;drawPt()}
function plWin(p){UI.win(`${p.n}, nível ${p.l}`,bd=>{const no=pvpNo(p);bd.append(el('p','',`${VOC[p.vo].n}. ${p.pt?(inPt(p)?'Está no seu grupo.':'Está em um grupo.'):'Sem grupo.'} PvP ${p.pv?'ligado':'desligado'}.`));const a=el('div','acts'),B=(x,f,d,c='btn')=>{const b=el('button',c,x);b.disabled=!!d;b.onclick=()=>{UI.close();f()};a.append(b)};B('Convidar para o grupo',()=>invite(p),!!p.pt);B('Atacar',()=>setTarget(p),!!no,'btn go');B(muted(p)?'Voltar a ouvir':'Silenciar',()=>{const n=p.n.toLowerCase();S.mut=muted(p)?S.mut.filter(m=>m!=n):[...S.mut,n];log(muted(p)?`${p.n} foi silenciado: você não vê mais as mensagens nem os convites dele.`:`Você voltou a ouvir ${p.n}.`,'good');save()});if(p.sl&&p.sl.length)B('Ver itens à venda',()=>loja('merco'));bd.append(a);if(no)bd.append(el('p','',no))})}
let ptK='';
function drawPt(){const z=$('#zone'),b=$('#party');if(!playing||!S){z.hidden=b.hidden=true;return}const sg=zonaSegura(P),m=mates(),k=JSON.stringify([sg,S.pvp,PT.id,PT.inv&&PT.inv.id,m.map(p=>[p.n,p.l,p.hp|0,p.reg])]);if(k==ptK&&!z.hidden)return;ptK=k;z.hidden=false;z.className=sg?'sg':S.pvp?'pv':'';$('#zt').textContent=sg?'Zona segura':'Área de caça';$('#bpvp').textContent=S.pvp?'PvP ligado':'PvP desligado';$('#bpvp').classList.toggle('on',!!S.pvp);
 b.hidden=!(PT.id||PT.inv);b.replaceChildren();if(PT.inv){const d=el('div','inv',`${PT.inv.n} convidou você`),y=el('button','btn go','Entrar'),n=el('button','btn','Recusar');y.onclick=joinPt;n.onclick=()=>{PT.inv=null;drawPt()};d.append(y,n);b.append(d)}
 if(PT.id){const h=el('div','ph',`Grupo (${m.length+1}/5)`),x=el('button','btn','Sair');x.onclick=leavePt;h.append(x);b.append(h);for(const p of m){const r=el('div','pm'),q=el('div','bar'),i=el('i');q.style.setProperty('--c','#d2302a');i.style.width=p.hp+'%';q.append(i);r.append(el('span','',`${p.n} [${p.l}]`),q);if(p.reg!=regOf(P.x,P.y))r.append(el('small','',REG[Math.max(0,p.reg)].n));r.onclick=()=>plWin(p);b.append(r)}if(!m.length)b.append(el('div','pm','Toque em um jogador para convidar'))}}
$('#bpvp').onclick=()=>playing&&togPvp();
