// Esmerot: no computador o Bot não aparece na tela. Quem tem o Passe Bot liga e desliga na tecla '
addEventListener('keydown',e=>{if(!playing||!S||!S.bot||MQ.matches||e.repeat||e.ctrlKey||e.altKey||e.metaKey||/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)||!$('#modal').hidden)return;
 if(e.key!="'"&&e.key!='"'&&e.code!='Backquote'&&!(e.key=='Dead'&&e.code=='Quote'))return;e.preventDefault();togBot();big(S.botOn?'Bot ligado':'Bot desligado',S.botOn?'#8fe3ff':'#ff9f5a')});
