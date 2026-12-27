// Esmerot: contas. O personagem é guardado criptografado; sem a senha não dá para abrir.
'use strict';
let db=null,uid=null,lastDb=0,ME=null,busy=null,again=false;
const ACC={};// id -> {n,voc,lv,t,it,salt,iv,ct}
const b64=u=>{let s='';u=new Uint8Array(u);for(let i=0;i<u.length;i++)s+=String.fromCharCode(u[i]);return btoa(s)},ub=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const accId=n=>'c'+Array.from(new TextEncoder().encode(n.trim().toLowerCase()),b=>b.toString(16).padStart(2,'0')).join('');
const okS=s=>s&&s.v===1&&typeof s.n=='string'&&VOC[s.voc]&&Array.isArray(s.bag)&&s.eq&&s.sk&&Number.isFinite(s.xp),okA=a=>a&&typeof a.n=='string'&&VOC[a.voc]&&['salt','iv','ct'].every(k=>typeof a[k]=='string')&&Number.isFinite(a.t);
const hasCrypto=()=>!!(self.crypto&&crypto.subtle);
async function mkKey(pw,salt,it){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pw.normalize('NFC')),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:it},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
async function lock(me,s){const iv=crypto.getRandomValues(new Uint8Array(12)),ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},me.key,new TextEncoder().encode(JSON.stringify(s)));return{n:s.n,voc:s.voc,lv:lvOf(s.xp),t:s.t,it:me.it,salt:me.salt,iv:b64(iv),ct:b64(ct)}}
async function unlock(a,pw){const it=clamp(a.it|0,1e4,2e6),key=await mkKey(pw,ub(a.salt),it);const p=await crypto.subtle.decrypt({name:'AES-GCM',iv:ub(a.iv)},key,ub(a.ct));const s=JSON.parse(new TextDecoder().decode(p));if(!okS(s))throw Error('dados');return{s,me:{id:accId(a.n),key,salt:a.salt,it}}}
async function newMe(n,pw){const salt=crypto.getRandomValues(new Uint8Array(16)),it=250000;return{id:accId(n),key:await mkKey(pw,salt,it),salt:b64(salt),it}}
// com dois jogos abertos, cada um respeita o que o outro gravou
const putLocal=()=>{try{const j=JSON.parse(localStorage.getItem('esmerot.acc.v2')||'{}');for(const k in j)if(okA(j[k])&&accId(j[k].n)==k&&(!ACC[k]||j[k].t>ACC[k].t))ACC[k]=j[k];localStorage.setItem('esmerot.acc.v2',JSON.stringify(ACC));return true}catch(e){return false}};
const pack=()=>{S.x=P.x;S.y=P.y;S.t=Date.now();return S};
// grava uma vez por vez, sempre com o estado mais novo
function save(force){if(!S||!playing||!ME)return Promise.resolve();try{localStorage.setItem('esmerot.map',seenStr())}catch(e){}if(busy){again=true;return busy}
 const me=ME;busy=(async()=>{const a=await lock(me,pack());ACC[me.id]=a;const ok=putLocal();svSave(force);if(db&&uid&&(Date.now()-lastDb>45000||(force&&Date.now()-lastDb>6000))){lastDb=Date.now();await db.doc('data/users/'+uid+'/'+me.id).set(a).catch(()=>{})}return ok})().catch(()=>false).finally(()=>{busy=null;if(again){again=false;save()}});return busy}
function loadLocal(){try{const j=JSON.parse(localStorage.getItem('esmerot.acc.v2')||'{}');for(const k in j)if(okA(j[k])&&accId(j[k].n)==k)if(!ACC[k]||j[k].t>=ACC[k].t)ACC[k]=j[k]}catch(e){}}
// personagem criado antes de existir senha
const legacy=()=>{try{const s=JSON.parse(localStorage.getItem('esmerot.save.v1'));return okS(s)?s:null}catch(e){return null}};
const dropLegacy=()=>{try{localStorage.removeItem('esmerot.save.v1')}catch(e){}};
async function cloud(){try{const c=window.claude;if(!c||!c.use)return;const[d,u]=await Promise.all([c.use('db'),c.use('user')]);if(!d||!u)return;const id=await u.id();if(!id)return;db=d;uid=id;const q=await d.collection('data/users/'+id).get();for(const s of q.docs){const a=s.data(),k=s.id;if(okA(a)&&accId(a.n)==k&&(!ACC[k]||a.t>ACC[k].t))ACC[k]={...a}}putLocal()}catch(e){}}
