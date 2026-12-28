// Esmerot: HUD do celular. Retrato, minimapa, alvo, botões com ícones e janela de chat. No computador nada muda
(()=>{const H=document.documentElement,mk=(t,i,c)=>{const e=el(t,c||'');if(i)e.id=i;return e},st=$('#stage'),bot=$('#bot'),mini=$('#mini'),hot=$('#hot'),tr=$('#tr'),miniC=mini.parentElement,trO=[...tr.children],NAV=['bst','bmg','bms','bshop'],mo=tr.querySelector('.m'),pa=tr.querySelector('.l');
const pos=k=>{const i=ATLAS[k];return`-${i%24*32}px -${(i/24|0)*32}px`},icone=(e,k)=>k in ATLAS&&e.style.setProperty('--ic',pos(k));
const ce=mk('div','cesq'),cd=mk('div','cdir'),nav=mk('div','nav'),hw=mk('div','hotw'),ch=mk('button','cchat','btn'),fc=mk('canvas','cface'),nm=mk('div','cnome'),al=mk('div','alvo');ce.hidden=cd.hidden=false;
const nn=el('span'),nl=el('b');nm.append(nn,nl);const an=el('b'),ab=el('div','bar'),ai=el('i'),ax=el('div');ab.style.setProperty('--c','#d2302a');ab.append(ai);ax.append(an,ab);al.hidden=true;fc.width=104;fc.height=96;fc.onclick=()=>UI.stat?UI.stat():$('#bst').click();ch.setAttribute('aria-label','Conversar');
hot.before(hw);hw.append(hot,ch);bot.append(nav);st.append(ce,cd);$('#tl').prepend(fc,nm);
for(const[s,t]of[['left','Painel'],['right','Mochila']]){const h=el('div','sh',t),x=el('button','btn','X');x.setAttribute('aria-label','Fechar');x.onclick=()=>$('#'+s).classList.remove('open');h.append(x);$('#'+s).prepend(h)}
for(const[e,k]of[[mo,'g_bag'],[pa,'i_sh3'],[$('#bst'),'i_h5'],[$('#bmg'),'i_bk3'],[$('#bms'),'i_scroll'],[$('#bshop'),'i_gema'],[$('#chase'),'g_goto_target'],[$('#ami'),'g_amigos'],[$('#bav'),'i_mapa'],[$('#best_'),'z_haste' in ATLAS?'z_haste':'i_xpot'],[$('#bpes'),'i_px4'],[$('#mute'),'g_horn'],[$('#help'),'g_lookup_help'],[ch,'g_keyboard'],[$('#atk'),'i_lsword'],[$('#esq'),'i_boots3'],[$('#bvoar'),'z_flight' in ATLAS?'z_flight':'z_swiftness']])icone(e,k);
const mc=mini.onclick;mini.onclick=e=>H.classList.contains('cel')?$('#zm').click():mc.call(mini,e);
ch.onclick=()=>{const o=H.classList.toggle('chat');ch.classList.toggle('on',o);$('#log').scrollTop=1e6;resize()};
let era=null;function arruma(){const c=MQ.matches,d=c&&innerWidth>innerHeight;H.classList.toggle('cel',c);H.classList.toggle('deit',d);
 if(c){ce.append($('#tl'),al,$('#grp'));cd.append(mini,tr);nav.append(mo,...NAV.map(i=>$('#'+i)))}
 else if(era!==false){st.prepend($('#tl'));$('#tl').after($('#grp'));miniC.prepend(mini);tr.append(...trO);H.classList.remove('chat');ch.classList.remove('on')}
 era=c;resize()}
addEventListener('resize',arruma);MQ.addEventListener('change',arruma);arruma();
let fk='',ak=null;setInterval(()=>{if(era!==true||!playing||!S)return;nn.textContent=S.n;nl.textContent='Nv '+ST.lv;
 const k=JSON.stringify([S.eq,S.skin,S.sex,S.hair,S.voc,S.rc]);if(k!=fk&&atlas.complete){fk=k;try{const o=outfit(),R=dollL(S.sex,S.hair,o,false,S.skin,S.voc,S.rc),g=fc.getContext('2d'),q=pose(R.L,R.wp,R.ty,'idle',0,R.bow,R.sh,R.cl,false),dr=S.rc[0];g.imageSmoothingEnabled=false;g.clearRect(0,0,104,96);g.drawImage(q,...(RACAS[dr]&&dr?[9*DX,8*DX,32*DX,29.5*DX]:[14*DX,8*DX,22*DX,20.3*DX]),0,0,104,96)}catch(e){}}
 const t=target;if(!t||t.dead){if(!al.hidden)al.hidden=true;ak=null;return}if(t!=ak){ak=t;al.replaceChildren(UI.ic(t.isP?'cur_red':'m_'+(MON[t.k].sp_||t.k)),ax);an.textContent=t.isP?`${t.n} [${t.l}]`:MON[t.k].n;al.hidden=false}ai.style.width=Math.max(0,Math.min(100,t.isP?t.hp:t.hp/MON[t.k].hp*100))+'%'},200)})();
