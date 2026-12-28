// Esmerot: tela limpa. No computador, quem tem o Passe Bot esconde a HUD toda e deixa só o botão -
(()=>{const H=document.documentElement,b=$('#blimpo'),pode=()=>playing&&!!S&&!!S.bot&&!MQ.matches;
const poe=v=>{if(H.classList.contains('limpo')==v)return;H.classList.toggle('limpo',v);b.title=v?'Mostrar a HUD (-)':'Esconder a HUD (-)';b.setAttribute('aria-label',v?'Mostrar a HUD':'Esconder a HUD');resize()};
const troca=()=>{if(!pode())return;ci_();b.blur();poe(!H.classList.contains('limpo'))},ci_=()=>$('#ci').blur();b.title='Esconder a HUD (-)';b.setAttribute('aria-label','Esconder a HUD');b.onclick=troca;
addEventListener('keydown',e=>{if(e.key=='-'&&!e.repeat&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)&&$('#modal').hidden)troca();else if(e.key=='Enter'&&H.classList.contains('limpo')&&$('#modal').hidden)poe(false)},true);
setInterval(()=>{const p=pode();if(b.hidden==p)b.hidden=!p;if(!p)poe(false)},250)})();
