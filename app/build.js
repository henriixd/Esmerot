// Monta o pacote do jogo (jogo.json) usado pelos aplicativos. Uso: node build.js <versao>
const fs=require('fs'),D=(process.env.JOGO||'/home/claude/esmerot')+'/',v=+process.argv[2]||1,r=f=>fs.readFileSync(D+f);
const h=r('index.html').toString(),body=h.slice(h.indexOf('>',h.indexOf('<body'))+1,h.indexOf('</body>')),js=[...body.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m=>m[1]);
const b={v,body:body.replace(/<script[^]*?<\/script>/g,''),icon:h.match(/id="icone" href="([^"]+)"/)[1],css:r('style.css').toString(),js:js.map(f=>r(f).toString()),assets:Object.fromEntries(['atlas.png','panel.png'].map(f=>[f,r(f).toString('base64')]))};
fs.mkdirSync('site',{recursive:true});fs.writeFileSync('site/jogo.json',JSON.stringify(b));fs.writeFileSync('site/versao.json',JSON.stringify({v}));fs.writeFileSync('shell/jogo.js','window.BUNDLE='+JSON.stringify(b)+';');console.log('versão',v,js.length,'scripts',(JSON.stringify(b).length/1e6).toFixed(2)+' MB');
