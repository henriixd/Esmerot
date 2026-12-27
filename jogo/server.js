// Esmerot: servidor próprio (Supabase). Contas com senha e um mundo só para todos os jogadores.
// url e key são públicas; sem elas o jogo funciona em modo solo. A senha nunca sai do aparelho: vai só uma chave derivada dela.
'use strict';
const SERVER=window.SERVER_TEST||{url:'https://jkznlbqcujcjswpncron.supabase.co',key:'sb_publishable_Urtzy0qF1M-K2E1nFEqWrg_ab465NHw'};
const SV={
 on:()=>!!(window.APP&&SERVER.url&&SERVER.key),
 async call(fn,a){const c=new AbortController(),t=setTimeout(()=>c.abort(),9000);try{const r=await fetch(SERVER.url+'/rest/v1/rpc/'+fn,{method:'POST',signal:c.signal,headers:{'content-type':'application/json',apikey:SERVER.key},body:JSON.stringify(a)});if(!r.ok)return{erro:'rede'};return await r.json()||{erro:'rede'}}catch(e){return{erro:'rede'}}finally{clearTimeout(t)}},
 async key(id,pw){const e=new TextEncoder(),k=await crypto.subtle.importKey('raw',e.encode(pw.normalize('NFC')),'PBKDF2',false,['deriveBits']);return b64(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:e.encode('esmerot|'+id),iterations:200000},k,256))},
 msg:e=>({calma:'Muita gente criando conta agora. Tente de novo daqui a pouco.',fechado:'O servidor não está aceitando contas novas.',existe:'Já existe uma conta com esse nome no servidor. Escolha outro ou entre nela.',espera:'Muitas senhas erradas. Espere 2 minutos.',senha:'Senha errada.',cheio:'O servidor está cheio.',dados:'O servidor recusou os dados da conta.',rede:'Sem conexão com o servidor. Confira a internet.'}[e]||'O servidor não respondeu.'),
 // sala: mesma forma da sala do Claude, por cima do Realtime
 join(canal){const me=Math.random().toString(36).slice(2,12),topic='realtime:'+canal,ps=new Map();let ws,ref=0,mine={},ok=false,dead=false,last=0,dirty_=false,back=1000,hb=0,LP=[],LC=[];
  const mk=(p,d)=>({peer:p,by:null,isMe:p==me,sameTab:p==me,kind:'viewer',guest:false,presence:d,seen:Date.now()});ps.set(me,mk(me,{}));
  const fire=()=>LP.forEach(f=>f({peers:[...ps.values()]})),con=v=>{if(ok!=v){ok=v;LC.forEach(f=>f(v))}};
  const push=(event,payload,t=topic)=>{if(ws&&ws.readyState==1)ws.send(JSON.stringify({topic:t,event,payload,ref:String(++ref),join_ref:t==topic?'1':undefined}))};
  const cast_=(event,payload)=>push('broadcast',{type:'broadcast',event,payload});
  const send=()=>{if(!ok||mine.v==null)return;last=Date.now();dirty_=false;cast_('s',{p:me,d:mine})};
  const open=()=>{if(dead)return;try{ws=new WebSocket(SERVER.url.replace(/^http/,'ws')+'/realtime/v1/websocket?apikey='+encodeURIComponent(SERVER.key)+'&vsn=1.0.0')}catch(e){return}const W_=ws;
   ws.onopen=()=>push('phx_join',{config:{broadcast:{ack:false,self:false},presence:{enabled:false},private:false}});
   ws.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(x){return}if(m.topic!=topic)return;if(m.event=='phx_reply'&&!ok&&m.payload){if(m.payload.status=='ok'){back=1000;con(true);send()}else W_.close()}
    else if(m.event=='phx_error'||m.event=='phx_close')W_.close();
    else if(m.event=='broadcast'&&m.payload){const q=m.payload.payload;if(!q||typeof q.p!='string'||q.p==me||q.p.length>16)return;if(m.payload.event=='x'){if(ps.delete(q.p))fire();return}if(!q.d||typeof q.d!='object')return;const novo=!ps.has(q.p);if(novo&&ps.size>60)return;ps.set(q.p,mk(q.p,q.d));fire();if(novo)setTimeout(send,Math.random()*300)}};
   ws.onclose=()=>{if(W_!=ws)return;con(false);if(!dead){setTimeout(open,back);back=Math.min(20000,back*2)}}};open();
  // manda rápido só quando tem alguém por perto, para gastar pouco do plano grátis
  const tm=setInterval(()=>{const n=Date.now();if(n-hb>25000){hb=n;push('heartbeat',{},'phoenix')}let ch=0;for(const[k,p]of ps)if(k!=me&&n-p.seen>13000){ps.delete(k);ch=1}if(ch)fire();
   let near=0,far=0;for(const[k,p]of ps)if(k!=me){const d=p.presence;if(regOf(d.x,d.y)==regOf(mine.x,mine.y)&&Math.max(Math.abs(d.x-mine.x),Math.abs(d.y-mine.y))<=26)near=1;else far=1}
   const iv_=near?(dirty_?380:3000):far?(dirty_?1500:4000):5000;if(n-last>=iv_)send()},120);
  let sig='';
  return{presence:async d=>{mine=d;const s=JSON.stringify(d);if(s!=sig){sig=s;dirty_=true}},onPeers:f=>{LP.push(f);setTimeout(fire,5)},onConnection:f=>{LC.push(f);f(ok)},id:me,leave(){dead=true;cast_('x',{p:me});clearInterval(tm);const w=ws;setTimeout(()=>w&&w.close(),150);LP=[];LC=[]}}}
};
let svT=0,svBusy=false;
// guarda a conta no servidor
async function svSave(force){if(!SV.on()||!ME||!ME.tok||svBusy||Date.now()-svT<(force?4000:25000))return;svT=Date.now();svBusy=true;const me=ME,r=await SV.call('es_salvar',{p_id:me.id,p_token:me.tok,p_save:pack(),p_t:S.t});svBusy=false;if(r.erro=='sessao'&&ME==me){me.tok=null;log('Sua conta foi aberta em outro aparelho. Este aqui saiu do servidor.','bad');svLeave()}}
function svLeave(){if(room&&room.leave)room.leave();room=null;online=false;peers={};dirty=1}
function svEnter(me,r){me.tok=r.token;me.canal=r.canal}
function svRoom(){if(!SV.on()||!ME||!ME.canal)return;svLeave();room=SV.join(ME.canal);myPeer=room.id;room.onPeers(onPeers);room.onConnection(v=>{if(v&&!online)log('Conectado ao servidor de Esmerot!','net');online=v;dirty=1})}
