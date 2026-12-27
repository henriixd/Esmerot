// Esmerot: dois jogos ao mesmo tempo, lado a lado na mesma janela do aplicativo. Cada lado entra em uma conta
'use strict';
let DUO=false;const naDuo=window.parent!==window&&location.hash=='#lado';
// aplicativo novo do PC: abre outra janela de verdade; o antigo divide a tela
const JAN=/EsmerotPC\/([2-9])/.test(navigator.userAgent),outraJan=()=>window.open('https://janela.esmerot/');
const podeDuo=()=>!!window.APP&&!naDuo&&(JAN||innerWidth>=900);
function duo(){if(DUO||!podeDuo())return;DUO=true;const d=el('div');d.id='duo';const F=[1,2].map(n=>{const f=document.createElement('iframe');f.title='Esmerot, jogo '+n;f.allow='autoplay';f.src=location.href.split('#')[0]+'#lado';return f});
 const b=el('button','btn','Voltar para 1 jogo');b.onclick=()=>{b.disabled=true;b.textContent='Salvando...';for(const f of F)f.contentWindow.postMessage('esmerot-sair','*');setTimeout(()=>{d.remove();DUO=false;loadLocal();UI.home();resize()},2500)};
 // o segundo abre um pouco depois, para os dois não baixarem a mesma atualização juntos
 d.append(F[0],b);document.body.append(d);setTimeout(()=>d.isConnected&&d.insertBefore(F[1],b),1200);F[0].onload=()=>F[0].focus()}
const duoBtn=()=>{const b=$('#bduo');b.hidden=!podeDuo();if(JAN)b.textContent='Abrir outra janela'};$('#bduo').onclick=()=>JAN?outraJan():duo();addEventListener('resize',duoBtn);duoBtn();
if(naDuo)addEventListener('message',e=>{if(e.source==parent&&e.data=='esmerot-sair'&&playing&&ME){svT=0;save(true)}});
