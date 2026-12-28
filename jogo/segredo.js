// Esmerot: personagem secreto da vila. Só aparece de perto e tem uma missão única por conta
const SG={q:100,xp:90000,g:1000,perto:false,ouviu:-1e9};
// S.sg: f 1 = missão aceita, 2 = prêmio recebido; n = monstros; b = chefe derrotado
const visN=n=>n.t!='oculto'||playing&&!!S&&dist(n,P)<=3;
const sgOk=()=>S.sg&&S.sg.f==1&&S.sg.n>=SG.q&&S.sg.b;
const sgLinha=()=>!S.sg||S.sg.f!=1?null:['Pacto secreto',sgOk()?'Pronta!':`${Math.min(SG.q,S.sg.n)}/${SG.q}, chefe ${S.sg.b?1:0}/1`];
function sgMata(m){const s=S&&S.sg;if(!s||s.f!=1||sgOk())return;if(MON[m.k].boss||m.k=='mundo')s.b=1;else if(s.n<SG.q)s.n++;dirty=1;if(sgOk()){big('Pacto cumprido!','#c77dff');log('Pacto cumprido! Volte ao Encapuzado, no beco da vila.','epic')}}
function sgWin(n){UI.win(n.n,(bd,b,re)=>{const s=S.sg,p=t=>bd.append(el('p','',t)),bt=(t,f)=>{const x=el('button','btn go',t);x.style.width='100%';x.onclick=f;bd.append(x)};
 if(s&&s.f==2){p('Nosso pacto já foi cumprido. Guarde o meu segredo: não conte a ninguém onde eu me escondo.');return}
 if(!s){p('Shhh... Você me achou. Quase ninguém olha neste beco.');p(`Tenho um pacto para você: derrote ${SG.q} monstros e 1 chefe, de qualquer lugar. Depois volte aqui.`);bd.append(el('p','tm',`Prêmio: ${UI.nf(SG.xp)} de xp e ${UI.nf(SG.g)} gemas. Só uma vez!`));
  bt('Aceitar o pacto',()=>{if(S.sg)return;S.sg={f:1,n:0,b:0};log('Pacto secreto aceito: 100 monstros e 1 chefe.','epic');SFX.legend();dirty=1;save(true);re()});return}
 if(!sgOk()){p('Ainda não terminou. Eu espero nas sombras.');p(`Monstros: ${s.n} de ${SG.q}. Chefe: ${s.b?'derrotado':'falta derrotar 1'}.`);return}
 p('Você cumpriu o pacto. Impressionante!');bt(`Receber ${UI.nf(SG.xp)} de xp e ${UI.nf(SG.g)} gemas`,()=>{if(!sgOk())return;S.sg.f=2;S.gems+=SG.g;gainXp(SG.xp);log(`O Encapuzado deu ${UI.nf(SG.xp)} de xp e ${UI.nf(SG.g)} gemas!`,'epic');big('+1.000 gemas!','#ff9be6');SFX.legend();dirty=1;save(true);re()})})}
// ao chegar perto ele surge numa fumaça; de longe só dá para ouvir um sussurro
setInterval(()=>{if(!playing||!S)return;const n=NPC.find(n=>n.t=='oculto'),d=regOf(P.x,P.y)==regOf(n.x,n.y)?dist(n,P):99,v=d<=3;if(v!=SG.perto){SG.perto=v;if(d<9)fx.push({t:now(),k:'puff',x:n.x,y:n.y})}if(!v&&d<=7&&!S.sg&&now()-SG.ouviu>90000){SG.ouviu=now()||1;log('Você ouve um sussurro vindo de trás das casas...','say')}},250);
