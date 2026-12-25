// Armazenamento do app: tudo fica no aparelho, em IndexedDB. Tem a mesma forma que a página espera (db e assets).
{
const COLS=['pecas','looks','usos'],urls=window.armarioUrls={},subs={},mem={pecas:{},looks:{},usos:{}};
const pede=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const abre=new Promise((ok,no)=>{const r=indexedDB.open('armario-leila',1);r.onupgradeneeded=()=>[...COLS,'fotos'].forEach(c=>r.result.createObjectStore(c));r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
// Espera a transação terminar: só então o dado está gravado
const escreve=async(col,f)=>{const t=(await abre).transaction(col,'readwrite');f(t.objectStore(col));return new Promise((ok,no)=>{t.oncomplete=()=>ok();t.onerror=t.onabort=()=>no(t.error)})};
const tudo=async col=>{const s=(await abre).transaction(col).objectStore(col);const k=pede(s.getAllKeys()),v=pede(s.getAll());const[a,b]=[await k,await v];return a.map((id,i)=>[id,b[i]])};
const foto=f=>f.dados?new Blob([f.dados],{type:f.tipo}):f;
const carga=(async()=>{for(const c of COLS)mem[c]=Object.fromEntries(await tudo(c));for(const[id,f]of await tudo('fotos'))urls[id]=URL.createObjectURL(foto(f))})();
const snap=c=>({docs:Object.entries(mem[c]).map(([id,d])=>({id,data:()=>d})),metadata:{fromCache:false}});
const avisa=c=>(subs[c]||[]).forEach(f=>f(snap(c)));
const db={doc:p=>{const[c,id]=p.split('/');return{set:async d=>{await escreve(c,s=>s.put(d,id));mem[c][id]=d;avisa(c)},delete:async()=>{await escreve(c,s=>s.delete(id));delete mem[c][id];avisa(c)}}},
  collection:c=>({onSnapshot(f,erro){(subs[c]??=[]).push(f);carga.then(()=>f(snap(c)),erro)}})};
const assets={upload:async b=>{const id=crypto.randomUUID();const dados=await b.arrayBuffer();await escreve('fotos',s=>s.put({dados,tipo:b.type},id));urls[id]=URL.createObjectURL(b);return{id}},delete:async id=>{await escreve('fotos',s=>s.delete(id));delete urls[id]}};
window.claude={use:async n=>({db,assets})[n]??null};
navigator.storage?.persist?.().catch(()=>{});
const b64=b=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=()=>no(r.error);r.readAsDataURL(b)});
window.copia={
  async exporta(){await carga;const o={app:'armario',v:1,fotos:{}};for(const c of COLS)o[c]=mem[c];for(const[id,f]of await tudo('fotos'))o.fotos[id]=await b64(foto(f));return new File([JSON.stringify(o)],'armario-leila-copia.json',{type:'application/json'})},
  async importa(file){const o=JSON.parse(await file.text());if(o?.app!=='armario'||typeof o.pecas!=='object')throw new Error('arquivo');
    for(const[id,d]of Object.entries(o.fotos||{})){const m=/^data:(image\/(?:png|jpeg|webp));base64,(.+)$/.exec(d);if(!m||!/^[\w-]+$/.test(id))continue;const bin=Uint8Array.from(atob(m[2]),c=>c.charCodeAt(0));await escreve('fotos',s=>s.put({dados:bin.buffer,tipo:m[1]},id));urls[id]=URL.createObjectURL(new Blob([bin],{type:m[1]}))}
    for(const c of COLS){const e=Object.entries(o[c]||{});await escreve(c,s=>e.forEach(([id,d])=>s.put(d,id)));Object.assign(mem[c],o[c]);avisa(c)}return Object.keys(o.pecas).length}};
if('serviceWorker'in navigator&&location.protocol==='https:'||location.hostname==='localhost')addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(console.error));
}
