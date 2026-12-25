{
const $=i=>document.getElementById(i), esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const TIPOS=[['casacos','Casacos','Casaco'],['cima','Partes de cima','Parte de cima'],['baixo','Partes de baixo','Parte de baixo'],['calcados','Calçados','Calçado'],['acessorios','Acessórios','Acessório']];
const CORES=[['Preto','#26252a'],['Grafite','#4a4c52'],['Cinza','#8d9096'],['Branco','#f7f6f3'],['Off-white','#e9e2d0'],['Bege','#d9c3a0'],['Marrom','#75492f'],['Verde-militar','#5d6344'],['Jeans','#4a6d99'],['Azul-marinho','#1f2c52'],['Vermelho','#cc2f2c'],['Vinho','#6a1f33'],['Rosa','#ef9db5'],['Laranja','#ec7a2c'],['Amarelo','#f2c638'],['Verde','#3f7d4c'],['Azul-claro','#8fb9e3'],['Azul royal','#2546c7'],['Roxo','#71489c'],['Estampado','url(#estampa)']];
const HEX=Object.fromEntries(CORES);
const SIL={
casacos:'<path class="f" d="M36 10 14 20 5 78l14 3 6-34v45h50V47l6 34 14-3-9-58-22-10-14 9z"/><path class="g" d="M50 19v73M36 10l14 30 14-30M31 66h11M58 66h11"/>',
cima:'<path class="f" d="M36 12 12 24 4 46l16 6 5-10v48h50V42l5 10 16-6-8-22-24-12c-5 9-23 9-28 0z"/><path class="g" d="M33 14c6 13 28 13 34 0M25 42v-9M75 42v-9"/>',
baixo:'<path class="f" d="M28 5h44l8 90H57L50 36l-7 59H20z"/><path class="g" d="M27 14h46M50 14v22M30 15c0 8-3 11-6 12M70 15c0 8 3 11 6 12"/>',
calcados:'<path class="f" d="M8 40c8 5 17 5 24-4 9 14 23 20 44 22 13 2 17 9 16 18H8z"/><path class="s" d="M6 74h88v7a5 5 0 0 1-5 5H11a5 5 0 0 1-5-5z"/><path class="g" d="m39 45-8 8M47 51l-8 9M56 55l-7 9"/>',
acessorios:'<path class="f" d="M12 62c0-28 15-42 34-42s33 14 33 40z"/><path class="f" d="M40 60c20-6 46-2 55 10-16 0-36 0-55-3z"/><path class="g" d="M46 20c-7 12-9 26-8 41M46 20c10 8 15 22 15 37"/>'};
const HOOK='<svg class="hook" viewBox="0 0 64 34" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M27 7a5.5 5.5 0 1 1 7 5.200c-2 .8-2 2-2 4.800L6 31h52L32 17"/></svg>';
const sil=(t,cor)=>{const c=HEX[cor]||'#8d9096',dark=/^(Branco|Off-white|Estampado|Bege|Amarelo|Rosa|Azul-claro)$/.test(cor);return `<svg class="sil" viewBox="0 0 100 100" aria-hidden="true">${SIL[t]||SIL.cima}</svg>`.replace(/class="f"/g,`fill="${c}" stroke="#241512" stroke-opacity="${dark?.45:.25}" stroke-width="1.4" stroke-linejoin="round"`).replace(/class="s"/g,'fill="#fff" stroke="#241512" stroke-opacity=".4" stroke-width="1.4"').replace(/class="g"/g,`fill="none" stroke="${dark?'#241512':'#fff'}" stroke-opacity=".45" stroke-width="1.8" stroke-linecap="round"`)};
const pic=p=>`<span class="im">${p.foto&&(/^[\w-]+$/.test(p.foto)||S.urls[p.foto])?`<img alt="" loading="lazy" src="${esc(S.urls[p.foto]||'/_blob/'+p.foto)}">`:sil(p.tipo,p.cor)}</span>`;

const S={pecas:new Map(),looks:new Map(),usos:new Map(),urls:window.armarioUrls||{},tab:'armario',sel:{},ready:false};
let db=null,assets=null,sample=null;
const dia=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
let tt;const toast=m=>{$('toast').textContent=m;$('toast').hidden=false;clearTimeout(tt);tt=setTimeout(()=>$('toast').hidden=true,3600)};
// Gravação: uma por vez, na ordem dos toques
let fila=Promise.resolve();
const grava=(col,id,data)=>{data?S[col].set(id,data):S[col].delete(id);render();if(!db)return fila;const go=()=>data?db.doc(col+'/'+id).set(data):db.doc(col+'/'+id).delete();return fila=fila.then(go).catch(e=>{console.error(e);toast('Não consegui salvar. Confira a conexão e tente de novo.')})};
const usosDe=id=>[...S.usos].filter(([,u])=>(u.pecas||[]).includes(id)).map(([d])=>d).sort();
const quando=d=>{if(!d)return 'Nunca usada';const [y,m,n]=d.split('-').map(Number),k=Math.round((new Date(new Date().setHours(0,0,0,0))-new Date(y,m-1,n))/864e5);return k<=0?'Usada hoje':k===1?'Usada ontem':`Há ${k} dias`};
const lista=()=>[...S.pecas].map(([id,p])=>({id,...p}));

function render(){
  const all=lista();
  $('title').innerHTML={armario:'Meu <span>armário</span>',montar:'Montar <span>look</span>',looks:'Meus <span>looks</span>'}[S.tab];
  $('sub').textContent=!S.ready?'Abrindo as portas…':S.tab==='montar'?'Deslize cada fileira até combinar':S.tab==='looks'?`${S.looks.size} ${S.looks.size===1?'look salvo':'looks salvos'}`:`${all.length} ${all.length===1?'peça':'peças'}`;
  for(const t of['armario','montar','looks'])$('v-'+t).hidden=S.tab!==t;
  document.querySelectorAll('nav [data-tab]').forEach(b=>b.dataset.tab===S.tab?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
  ({armario:rArmario,montar:rMontar,looks:rLooks})[S.tab](all);
}
function rArmario(all){
  rHoje();
  $('tools').hidden=!all.length;
  const q=$('busca').value.trim().toLowerCase(),o=$('ordem').value,n=new Map(all.map(p=>[p.id,usosDe(p.id)]));
  const cmp={novas:(a,b)=>(b.criada||0)-(a.criada||0),usadas:(a,b)=>n.get(b.id).length-n.get(a.id).length,paradas:(a,b)=>(n.get(a.id).at(-1)||'').localeCompare(n.get(b.id).at(-1)||'')}[o];
  const pos=[...document.querySelectorAll('#closet .row')].map(r=>r.scrollLeft);
  $('closet').innerHTML=TIPOS.map(([t,nome,um])=>{
    const todos=all.filter(p=>p.tipo===t),ps=todos.filter(p=>!q||(p.nome+' '+p.cor).toLowerCase().includes(q)).sort(cmp),shelf=t==='calcados'||t==='acessorios';
    if(q&&!ps.length)return '';
    const itens=ps.map(p=>{const u=n.get(p.id).length;return `<button class="pc" data-id="${esc(p.id)}">${shelf?'':HOOK}${pic(p)}<b>${esc(p.nome)}</b><small>${u?u+(u===1?' uso':' usos'):'Sem uso'}</small></button>`}).join('')||(`<span class="pc ghost" aria-hidden="true">${shelf?'':HOOK}<span class="im">${sil(t,'Cinza')}</span></span>`).repeat(3);
    return `<section class="panel rack${shelf?' shelf':''}"><div><h2><span class="tag t-${t}">${nome}</span></h2><span class="n">${todos.length||''}</span><button class="plus" data-add="${t}" aria-label="Adicionar ${um.toLowerCase()}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button></div>${shelf?'':'<div class="rail"></div>'}<div class="row">${itens}</div>${shelf?'<div class="rail"></div>':''}</section>`}).join('')||'<p class="panel none">Nenhuma peça com esse nome ou cor.</p>';
  if(!q)document.querySelectorAll('#closet .row').forEach((r,i)=>r.scrollLeft=pos[i]||0);
}
const opcoes=t=>[null,...lista().filter(p=>p.tipo===t).sort((a,b)=>(b.criada||0)-(a.criada||0))];
let sig='';
function rMontar(all){
  const s=JSON.stringify(all.map(p=>[p.id,p.nome,p.tipo,p.cor,p.foto]));
  $('ask').hidden=!sample||all.length<3;
  if(s!==sig||!$('stage').children.length){sig=s;
    $('stage').innerHTML=TIPOS.map(([t,nome,um])=>`<div class="slot s-${t}" data-t="${t}"><button class="arr l" data-mv="-1" aria-label="${um} anterior">‹</button><div class="track" tabindex="0" role="group" aria-label="${nome}">${opcoes(t).map(p=>p?`<div class="opt" data-id="${esc(p.id)}">${pic(p)}<b>${esc(p.nome)}</b></div>`:`<div class="opt" data-id=""><span class="im"><em>Sem ${um.toLowerCase()}</em></span></div>`).join('')}</div><button class="arr r" data-mv="1" aria-label="Próximo: ${um.toLowerCase()}">›</button></div>`).join('');
    document.querySelectorAll('.track').forEach(tr=>{let k;tr.addEventListener('scroll',()=>{clearTimeout(k);k=setTimeout(()=>{const i=perto(tr),el=tr.children[i];if(el){S.sel[tr.parentNode.dataset.t]=el.dataset.id;marca()}},90)},{passive:true});tr.addEventListener('keydown',e=>{const m={ArrowLeft:-1,ArrowRight:1}[e.key];if(m){e.preventDefault();move(tr,m)}})});
    requestAnimationFrame(()=>poe(false));
  }
  marca();
}
const perto=tr=>{const c=tr.scrollLeft+tr.clientWidth/2;let b=0,m=1e9;[...tr.children].forEach((e,i)=>{const d=Math.abs(e.offsetLeft+e.offsetWidth/2-c);if(d<m)m=d,b=i});return b};
const vai=(tr,i,suave)=>{const e=tr.children[i];if(e)tr.scrollTo({left:e.offsetLeft+e.offsetWidth/2-tr.clientWidth/2,behavior:suave&&!matchMedia('(prefers-reduced-motion:reduce)').matches?'smooth':'instant'})};
const move=(tr,m)=>{const t=tr.parentNode.dataset.t,ks=[...tr.children],i=Math.max(0,ks.findIndex(e=>e.dataset.id===(S.sel[t]||''))),j=(i+m+ks.length)%ks.length;S.sel[t]=ks[j].dataset.id;vai(tr,j,true);marca()};
const poe=suave=>document.querySelectorAll('.track').forEach(tr=>{const t=tr.parentNode.dataset.t,ks=[...tr.children];if(S.sel[t]===undefined)S.sel[t]=(t==='casacos'||t==='acessorios'?ks[0]:ks[1]||ks[0]).dataset.id;let i=ks.findIndex(e=>e.dataset.id===S.sel[t]);if(i<0){i=0;S.sel[t]=''}vai(tr,i,suave);marca()});
const escolhidas=()=>TIPOS.map(([t])=>S.sel[t]).filter(id=>id&&S.pecas.has(id));
function marca(){document.querySelectorAll('.track').forEach(tr=>[...tr.children].forEach(e=>e.classList.toggle('on',e.dataset.id===(S.sel[tr.parentNode.dataset.t]||''))));const es=escolhidas(),n=es.length;$('resumo').innerHTML=es.map(i=>pic(S.pecas.get(i))).join('')||'<p>Escolha uma peça para começar</p>';$('vestir').disabled=$('salvar').disabled=!n;$('sortear').disabled=S.pecas.size<2;$('bRef').disabled=!S.pecas.size}
function rLooks(all){
  const mini=ids=>ids.map(i=>S.pecas.get(i)).filter(Boolean);
  $('week').innerHTML=Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);const ps=mini((S.usos.get(dia(d))||{}).pecas||[]);return `<div class="day${i===6?' hj':''}">${esc(d.toLocaleDateString('pt-BR',{weekday:'short'}).replace('.',''))}<b>${d.getDate()}</b>${ps.slice(0,2).map(pic).join('')}</div>`}).join('');
  $('looks').innerHTML=[...S.looks].sort((a,b)=>(b[1].criado||0)-(a[1].criado||0)).map(([id,l])=>{const ps=mini(l.pecas||[]);return `<article class="look" data-look="${esc(id)}"><div class="col">${ps.map(pic).join('')||'<span class="hint">As peças deste look foram apagadas.</span>'}</div><h3>${esc(l.nome)}</h3><div class="tg">${ps.map(p=>`<span class="tag t-${esc(p.tipo)}">${esc(p.nome)}</span>`).join('')}</div><div class="b"><button data-a="vestir">Vestir</button><button data-a="abrir">Abrir</button><button data-a="apagar">Apagar</button></div></article>`}).join('')||'<p style="grid-column:1/-1">Combine peças em Montar e salve aqui.</p>';
  const idle=all.map(p=>({p,u:usosDe(p.id).at(-1)||''})).filter(x=>x.u!==dia()).sort((a,b)=>a.u.localeCompare(b.u)||(a.p.criada||0)-(b.p.criada||0)).slice(0,5);
  $('idleS').hidden=!idle.length;
  $('idle').innerHTML=idle.map(({p,u})=>`<button data-id="${esc(p.id)}">${pic(p)}<b>${esc(p.nome)}</b><span>${quando(u)}</span></button>`).join('');
}
const veste=ids=>{const d=dia(),antes=S.usos.get(d);grava('usos',d,{pecas:[...new Set([...(antes?.pecas||[]),...ids])],em:Date.now()});toast('Registrado como look de hoje.')};

// Foto: reduz, tira o fundo liso e apara as bordas
let F=null;
const limpaF=()=>({id:null,tipo:'cima',cor:'Preto',nome:'',clima:null,chuva:false,trabalho:null,src:null,cv:null,foto:null,fila:[],n:0,tot:0});
async function abreImg(file){const url=URL.createObjectURL(file);try{const im=new Image();im.src=url;await im.decode();const k=Math.min(1,720/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.naturalWidth*k));c.height=Math.max(1,Math.round(im.naturalHeight*k));c.getContext('2d',{willReadFrequently:true}).drawImage(im,0,0,c.width,c.height);return c}finally{URL.revokeObjectURL(url)}}
function borda(c){const {width:w,height:h}=c,d=c.getContext('2d').getImageData(0,0,w,h).data,s=[];let vaz=0;const p=(x,y)=>{const i=(y*w+x)*4;if(d[i+3]<30)vaz++;s.push([d[i],d[i+1],d[i+2]])};for(let x=0;x<w;x+=4){p(x,0);p(x,h-1)}for(let y=0;y<h;y+=4){p(0,y);p(w-1,y)}const med=[0,1,2].map(k=>s.map(v=>v[k]).sort((a,b)=>a-b)[s.length>>1]);const perto=s.filter(v=>Math.hypot(v[0]-med[0],v[1]-med[1],v[2]-med[2])<60).length/s.length;return{med,liso:perto>.7,vazio:vaz/s.length>.4}}
function recorta(c,tol){const w=c.width,h=c.height,x=c.getContext('2d'),I=x.getImageData(0,0,w,h),d=I.data,{med}=borda(c),out=new Uint8Array(w*h),q=new Int32Array(w*h);let a=0,b=0;
  const ok=(i,j)=>{const p=i*4,dm=Math.hypot(d[p]-med[0],d[p+1]-med[1],d[p+2]-med[2]);if(dm<tol)return true;if(j<0||dm>tol*2.2)return false;const o=j*4;return Math.hypot(d[p]-d[o],d[p+1]-d[o+1],d[p+2]-d[o+2])<tol*.14};
  const add=(i,j)=>{if(!out[i]&&ok(i,j)){out[i]=1;q[b++]=i}};
  for(let X=0;X<w;X++){add(X,-1);add((h-1)*w+X,-1)}for(let Y=0;Y<h;Y++){add(Y*w,-1);add(Y*w+w-1,-1)}
  while(a<b){const i=q[a++],X=i%w;if(X)add(i-1,i);if(X<w-1)add(i+1,i);if(i>=w)add(i-w,i);if(i<w*(h-1))add(i+w,i)}
  if(b>w*h*.97)return c;
  for(let i=0;i<w*h;i++){if(out[i])d[i*4+3]=0;else{const X=i%w;let n=0;if(X&&out[i-1])n++;if(X<w-1&&out[i+1])n++;if(i>=w&&out[i-w])n++;if(i<w*(h-1)&&out[i+w])n++;if(n)d[i*4+3]*=1-n*.22}}
  const r=document.createElement('canvas');r.width=w;r.height=h;r.getContext('2d').putImageData(I,0,0);return r}
function apara(c){const w=c.width,h=c.height,d=c.getContext('2d').getImageData(0,0,w,h).data;let l=w,t=h,r=0,b=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>40){if(x<l)l=x;if(x>r)r=x;if(y<t)t=y;if(y>b)b=y}if(r<=l||b<=t)return c;const o=document.createElement('canvas');o.width=r-l+1;o.height=b-t+1;o.getContext('2d').drawImage(c,-l,-t);return o}
const blobDe=(c,png=true)=>new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(new Error('imagem')),png?'image/png':'image/jpeg',.86));
function previa(){
  if(F.src){F.cv=$('recorta').checked?apara(recorta(F.src,+$('forca').value)):apara(F.src);F.cv.style.cssText='max-width:100%;max-height:196px';$('prev').replaceChildren(F.cv)}
  else $('prev').innerHTML=pic({foto:F.foto,tipo:F.tipo,cor:F.cor});
  $('corNome').textContent=F.cor;$('cut').hidden=!F.src;$('bFoto').textContent=F.src||F.foto?'Trocar foto':'Escolher foto';$('bAuto').hidden=!F.src||!sample||!sample.temImg;
}
// Cor principal: a mais comum entre as cores da lista, só nos pontos visíveis do meio da peça
function corDe(c){const w=c.width,h=c.height,d=c.getContext('2d').getImageData(0,0,w,h).data,n={},P=CORES.filter(c=>c[1][0]==='#').map(([k,x])=>[k,...[1,3,5].map(i=>parseInt(x.slice(i,i+2),16))]);for(let y=h>>3;y<h*7/8;y+=5)for(let x=0;x<w;x+=5){const i=(y*w+x)*4;if(d[i+3]<200)continue;let m=1e9,q;for(const[k,r,g,b]of P){const e=2*(d[i]-r)**2+4*(d[i+1]-g)**2+3*(d[i+2]-b)**2;if(e<m)m=e,q=k}n[q]=(n[q]||0)+1}return Object.entries(n).sort((a,b)=>b[1]-a[1])[0]?.[0]||'Preto'}
async function usaFoto(file){try{F.src=await abreImg(file);const b=borda(F.src);$('recorta').checked=!b.vazio&&b.liso;previa();if(!F.id&&(b.vazio||b.liso)){F.cor=corDe(F.cv);preenche()}}catch(e){console.error(e);F.src=null;previa();toast('Não consegui abrir essa imagem. Tente em JPEG ou PNG.')}}
const marcaClima=()=>{const c=F.clima||palpite(F.nome,F.tipo);document.querySelectorAll('[name=clima]').forEach(r=>r.checked=r.value===c);$('trab').checked=F.trabalho??vaiTrab(F.nome)};
function preenche(){marcaClima();$('chuva').checked=!!F.chuva;$('nome').value=F.nome;document.querySelectorAll('[name=tipo]').forEach(r=>r.checked=r.value===F.tipo);document.querySelectorAll('[name=cor]').forEach(r=>r.checked=r.value===F.cor);$('fT').textContent=F.id?'Editar peça':F.tot>1?`Nova peça, ${F.n} de ${F.tot}`:'Nova peça';$('bSalva').textContent=F.id?'Salvar mudanças':F.fila.length?'Guardar e ir para a próxima':'Guardar no armário';previa()}
function abreForm(o={}){F={...limpaF(),...o};$('forca').value=34;preenche();if(!$('dForm').open)$('dForm').showModal();$('dForm').scrollTop=0}
$('pTipo').innerHTML=TIPOS.map(([t,,um])=>`<label><input type="radio" name="tipo" value="${t}"><span>${um}</span></label>`).join('');
$('pCor').innerHTML=CORES.map(([n,h])=>`<label title="${n}"><input type="radio" name="cor" value="${n}" aria-label="${n}"><span><i style="background:${h[0]==='#'?h:'conic-gradient(#cc2f2c 0 25%,#f2c638 0 50%,#2546c7 0 75%,#3f7d4c 0)'}"></i></span></label>`).join('');
$('form').addEventListener('change',e=>{if(e.target.name==='tipo'){F.tipo=e.target.value;marcaClima()}else if(e.target.name==='clima')F.clima=e.target.value;else if(e.target.id==='chuva')F.chuva=e.target.checked;else if(e.target.id==='trab')F.trabalho=e.target.checked;else if(e.target.name==='cor')F.cor=e.target.value;else if(e.target.id!=='recorta'&&e.target.id!=='forca')return;previa()});
$('nome').addEventListener('input',()=>{F.nome=$('nome').value;marcaClima()});
$('nova').onclick=()=>abreForm();$('bFoto').onclick=()=>$('file').click();
$('file').onchange=async()=>{const fs=[...$('file').files];$('file').value='';if(!fs.length)return;if(!F.id&&fs.length>1){F.fila=fs.slice(1);F.tot=fs.length;F.n=1;preenche()}await usaFoto(fs[0])};
$('dForm').addEventListener('paste',e=>{const f=[...(e.clipboardData?.files||[])].find(f=>f.type.startsWith('image/'));if(f){e.preventDefault();usaFoto(f)}});
$('bAuto').onclick=async()=>{const b=$('bAuto'),alvo=F;b.disabled=true;b.textContent='Olhando a foto…';try{
  const c=document.createElement('canvas'),k=Math.min(1,512/Math.max(F.src.width,F.src.height));c.width=F.src.width*k;c.height=F.src.height*k;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(F.src,0,0,c.width,c.height);
  const r=await sample.fn.json(`A foto mostra uma peça de roupa. Responda só com JSON {"nome","tipo","cor"}. nome: em português do Brasil, até 4 palavras, descritivo (ex.: "Camisa xadrez flanela"). tipo: um de ${TIPOS.map(t=>t[0]).join(', ')}. cor: a principal, um de ${CORES.map(c=>c[0]).join(', ')}.`,{images:[await blobDe(c,false)],modelTier:'quick'});
  if(F!==alvo)return;if(typeof r?.nome==='string')F.nome=r.nome.slice(0,60);if(TIPOS.some(t=>t[0]===r?.tipo))F.tipo=r.tipo;if(HEX[r?.cor])F.cor=r.cor;preenche();
}catch(e){console.error(e);toast(e?.code==='rate_limited'?'Limite atingido por agora. Preencha à mão.':'O Claude não conseguiu ler a foto. Preencha à mão.')}finally{b.disabled=false;b.textContent='Preencher com Claude'}};
$('form').onsubmit=async e=>{e.preventDefault();const f=F,b=$('bSalva');if(b.disabled)return;const um=TIPOS.find(t=>t[0]===f.tipo)[2],nome=f.nome.trim()||`${um} ${f.cor.toLowerCase()}`;b.disabled=true;let foto=f.foto;const velha=f.foto;
  try{if(f.src){b.textContent='Guardando…';const blob=await blobDe(f.cv);if(assets){foto=(await assets.upload(blob)).id}else{foto=uid()}S.urls[foto]=URL.createObjectURL(blob)}
    const antes=f.id?S.pecas.get(f.id):null;grava('pecas',f.id||uid(),{nome,tipo:f.tipo,cor:f.cor,clima:f.clima||palpite(nome,f.tipo),chuva:!!f.chuva,trabalho:f.trabalho??vaiTrab(nome),foto:foto||null,criada:antes?.criada||Date.now()});
    if(f.id&&velha&&velha!==foto&&assets)assets.delete(velha).catch(console.error);
    if(f.fila.length){const [p,...resto]=f.fila;abreForm({fila:resto,n:f.n+1,tot:f.tot,tipo:f.tipo});await usaFoto(p)}else{$('dForm').close();toast(f.id?'Mudanças salvas.':'Peça guardada.')}
  }catch(e){console.error(e);toast('Não consegui enviar a foto. Tente de novo.')}finally{b.disabled=false;if($('dForm').open)$('bSalva').textContent=F.id?'Salvar mudanças':F.fila.length?'Guardar e ir para a próxima':'Guardar no armário'}};

let det=null;
function abreDet(id){const p=S.pecas.get(id);if(!p)return;det=id;const u=usosDe(id),h=u.includes(dia());$('dT').textContent=p.nome;$('dimg').innerHTML=pic(p);const i=$('dimg').firstChild;i.style.height='100%';$('ddl').innerHTML=[['Tipo',TIPOS.find(t=>t[0]===p.tipo)?.[2]],['Cor',p.cor],['Bom para',CLIMAS.find(c=>c[0]===climaDe(p))[1]+(p.chuva?' e chuva':'')],['Trabalho',serveTrab(p)?'Sim':'Não'],['Usos',u.length],['Última vez',quando(u.at(-1))]].map(([a,b])=>`<dt>${a}</dt><dd>${esc(b)}</dd>`).join('');$('dUsei').textContent=h?'Desfazer uso de hoje':'Usei hoje';$('dDel').textContent='Apagar';$('dDel').dataset.ok='';if(!$('dDet').open)$('dDet').showModal()}
$('dUsei').onclick=()=>{const d=dia(),a=S.usos.get(d)?.pecas||[],n=a.includes(det)?a.filter(x=>x!==det):[...a,det];grava('usos',d,n.length?{pecas:n,em:Date.now()}:null);abreDet(det)};
$('dMontar').onclick=()=>{const p=S.pecas.get(det);S.sel[p.tipo]=det;$('dDet').close();troca('montar')};
$('dEdit').onclick=()=>{const p=S.pecas.get(det);$('dDet').close();abreForm({id:det,nome:p.nome,tipo:p.tipo,cor:p.cor,foto:p.foto,clima:p.clima,chuva:p.chuva,trabalho:p.trabalho??null})};
$('dDel').onclick=()=>{const b=$('dDel');if(!b.dataset.ok){b.dataset.ok='1';b.textContent='Toque de novo para apagar';return}const p=S.pecas.get(det);$('dDet').close();grava('pecas',det,null);if(p.foto&&assets)assets.delete(p.foto).catch(console.error);toast('Peça apagada.')};

// Claro é o padrão; o escuro só entra se a pessoa ligar, e fica lembrado neste aparelho
const tema=liga=>{document.documentElement.classList.toggle('escuro',liga);$('tema').setAttribute('aria-checked',liga);const m=document.querySelector('meta[name=theme-color]');if(m)m.content=liga?'#0f0f10':'#ffffff'};
tema(document.documentElement.classList.contains('escuro'));
$('tema').onclick=()=>{const l=!document.documentElement.classList.contains('escuro');tema(l);try{localStorage.setItem('tema',l?'escuro':'claro')}catch{}};
const troca=t=>{S.tab=t;$('why').textContent='';render();scrollTo(0,0);if(t==='montar')requestAnimationFrame(()=>poe(false))};
document.querySelector('nav').onclick=e=>{const b=e.target.closest('[data-tab]');if(b)troca(b.dataset.tab)};
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
$('closet').onclick=e=>{const a=e.target.closest('[data-add]'),p=e.target.closest('[data-id]');if(a)abreForm({tipo:a.dataset.add});else if(p)abreDet(p.dataset.id)};
$('idle').onclick=e=>{const p=e.target.closest('[data-id]');if(p)abreDet(p.dataset.id)};
$('busca').oninput=$('ordem').onchange=()=>render();
$('stage').onclick=e=>{const b=e.target.closest('.arr'),o=e.target.closest('.opt');if(b)move(b.parentNode.querySelector('.track'),+b.dataset.mv);else if(o){const tr=o.parentNode;S.sel[tr.parentNode.dataset.t]=o.dataset.id;vai(tr,[...tr.children].indexOf(o),true);marca()}};
$('vestir').onclick=()=>veste(escolhidas());
$('sortear').onclick=()=>{$('why').textContent='';for(const[t]of TIPOS){const o=opcoes(t),op=t==='casacos'||t==='acessorios'||o.length===1?o:o.slice(1);S.sel[t]=op[Math.floor(Math.random()*op.length)]?.id||''}poe(true)};
// Look de referência: a pessoa aponta as peças na foto, o app lê a cor de cada ponto e acha a mais parecida no armário
const lab=c=>{const [r,g,b]=c.map(v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4),f=t=>t>.008856?Math.cbrt(t):7.787*t+16/116,x=f((.4124*r+.3576*g+.1805*b)/.95047),y=f(.2126*r+.7152*g+.0722*b),z=f((.0193*r+.1192*g+.9505*b)/1.08883);return[116*y-16,500*(x-y),200*(y-z)]};
const LABS=Object.fromEntries(CORES.filter(c=>c[1][0]==='#').map(([n,h])=>[n,lab([1,3,5].map(i=>parseInt(h.slice(i,i+2),16)))])),longe=(a,b)=>Math.hypot((a[0]-b[0])*.7,a[1]-b[1],a[2]-b[2]);
let R=null;const PONTOS={casacos:[32,38,false],cima:[50,34,true],baixo:[50,62,true],calcados:[50,90,true],acessorios:[50,10,false]};
function leCor(p){const c=R.cv,r=Math.max(4,Math.round(Math.min(c.width,c.height)*.035)),x=Math.max(0,Math.min(c.width-2*r,Math.round(p.x*c.width/100-r))),y=Math.max(0,Math.min(c.height-2*r,Math.round(p.y*c.height/100-r))),d=c.getContext('2d').getImageData(x,y,2*r,2*r).data,L=[];for(let i=0;i<d.length;i+=4)L.push(lab([d[i],d[i+1],d[i+2]]));
  const med=[0,1,2].map(k=>L.map(v=>v[k]).sort((a,b)=>a-b)[L.length>>1]),dp=k=>Math.sqrt(L.reduce((s,v)=>s+(v[k]-med[k])**2,0)/L.length);p.lab=med;p.estampa=Math.hypot(dp(1),dp(2))>20||dp(0)>27;p.cor=p.estampa?'Estampado':Object.entries(LABS).sort((a,b)=>longe(med,a[1])-longe(med,b[1]))[0][0]}
function pinos(){$('rFoto').querySelectorAll('.pin').forEach(e=>e.remove());for(const[t,,um]of TIPOS){const p=R.p[t];if(!p.on)continue;const b=document.createElement('button');b.type='button';b.className='pin';b.innerHTML=`<i></i><b class="t-${t}"></b>`;
    const pinta=()=>{leCor(p);b.style.left=p.x+'%';b.style.top=p.y+'%';b.classList.toggle('e',p.x>55);b.firstChild.style.background=p.estampa?'conic-gradient(#cc2f2c 0 25%,#f2c638 0 50%,#2546c7 0 75%,#3f7d4c 0)':HEX[p.cor];b.lastChild.textContent=p.cor;b.setAttribute('aria-label',`${um}: ${p.cor}. Use as setas para mover`)},poeP=(x,y)=>{p.x=Math.max(2,Math.min(98,x));p.y=Math.max(2,Math.min(98,y));pinta()};
    b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);b.onpointermove=m=>{const q=R.cv.getBoundingClientRect();poeP((m.clientX-q.left)/q.width*100,(m.clientY-q.top)/q.height*100)}};b.onpointerup=b.onpointercancel=()=>b.onpointermove=null;
    b.onkeydown=e=>{const m={ArrowLeft:[-2,0],ArrowRight:[2,0],ArrowUp:[0,-2],ArrowDown:[0,2]}[e.key];if(m){e.preventDefault();poeP(p.x+m[0],p.y+m[1])}};pinta();$('rFoto').append(b)}
  $('rMonta').disabled=!Object.values(R.p).some(p=>p.on)}
$('bRef').onclick=$('rTroca').onclick=()=>$('fRef').click();
$('fRef').onchange=async()=>{const f=$('fRef').files[0];$('fRef').value='';if(!f)return;try{const cv=await abreImg(f);R={cv,p:Object.fromEntries(Object.entries(PONTOS).map(([t,[x,y,on]])=>[t,{x,y,on}]))};$('rFoto').replaceChildren(cv);$('rTipos').innerHTML=TIPOS.map(([t,,um])=>`<label><input type="checkbox" value="${t}" ${R.p[t].on?'checked':''}><span>${um}</span></label>`).join('');pinos();if(!$('dRef').open)$('dRef').showModal();$('dRef').scrollTop=0}catch(e){console.error(e);toast('Não consegui abrir essa imagem. Tente em JPEG ou PNG.')}};
$('rTipos').onchange=e=>{R.p[e.target.value].on=e.target.checked;pinos()};
$('dRef').addEventListener('close',()=>{R=null;$('rFoto').replaceChildren()});
$('rMonta').onclick=()=>{const diz=[],falta=[];for(const[t,,um]of TIPOS){const p=R.p[t];S.sel[t]='';if(!p.on)continue;
    const d=q=>q.cor==='Estampado'?(p.estampa?0:45):longe(p.lab,LABS[q.cor]||LABS.Cinza)+(p.estampa?25:0)-(q.cor===p.cor?8:0),m=lista().filter(q=>q.tipo===t).map(q=>({q,d:d(q),u:usosDe(q.id).at(-1)||''})).sort((a,b)=>a.d-b.d||a.u.localeCompare(b.u))[0];
    if(!m){falta.push(um.toLowerCase());continue}S.sel[t]=m.q.id;diz.push(m.q.cor===p.cor||m.d<14?m.q.nome:`${m.q.nome} (a mais próxima de ${p.cor.toLowerCase()})`)}
  $('dRef').close();poe(true);marca();$('why').textContent=(diz.length?`Pela foto: ${diz.join(', ')}.`:'')+(falta.length?` Falta cadastrar: ${falta.join(', ')}.`:'');toast($('why').textContent);scrollTo({top:0,behavior:'smooth'})};
$('salvar').onclick=()=>{$('lNome').value='';$('dLook').showModal()};
$('lForm').onsubmit=e=>{e.preventDefault();grava('looks',uid(),{nome:$('lNome').value.trim()||`Look ${S.looks.size+1}`,pecas:escolhidas(),criado:Date.now()});$('dLook').close();toast('Look salvo.')};
$('looks').onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;const id=b.closest('[data-look]').dataset.look,l=S.looks.get(id);if(b.dataset.a==='vestir')veste((l.pecas||[]).filter(i=>S.pecas.has(i)));else if(b.dataset.a==='abrir'){for(const[t]of TIPOS)S.sel[t]='';for(const i of l.pecas||[]){const p=S.pecas.get(i);if(p)S.sel[p.tipo]=i}troca('montar')}else if(b.dataset.ok)grava('looks',id,null);else{b.dataset.ok=1;b.textContent='Certeza?'}};
$('ask').onsubmit=async e=>{e.preventDefault();const b=$('sugerir');if(b.disabled)return;b.disabled=true;$('why').textContent='Pensando na combinação…';const ps=lista();try{
  const r=await sample.fn.json(`Monte um look com peças deste guarda-roupa. Ocasião (texto do usuário): ${JSON.stringify($('ocasiao').value||'dia comum')}. Peças: ${JSON.stringify(ps.map((p,i)=>({n:i,nome:p.nome,tipo:p.tipo,cor:p.cor,ultimo_uso:usosDe(p.id).at(-1)||'nunca'})))}. No máximo uma peça por tipo; casacos e acessorios são opcionais; prefira peças paradas quando combinarem. Responda só com JSON {"pecas":[números],"motivo":"uma frase curta em português do Brasil"}.`,{cache:false});
  const ids=(Array.isArray(r?.pecas)?r.pecas:[]).map(i=>ps[i]).filter(p=>p&&S.pecas.has(p.id));if(!ids.length)throw new Error('vazio');for(const[t]of TIPOS)S.sel[t]='';ids.forEach(p=>S.sel[p.tipo]=p.id);poe(true);$('why').textContent=String(r.motivo||'');
}catch(e){console.error(e);$('why').textContent=e?.code==='rate_limited'?'Limite atingido por agora. Tente mais tarde.':'Não veio sugestão agora. Tente de novo ou use Sortear.'}finally{b.disabled=false}};
$('bExp').onclick=async()=>{try{const f=await window.copia.exporta();if(navigator.canShare?.({files:[f]}))await navigator.share({files:[f]});else{const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}}catch(e){if(e.name!=='AbortError'){console.error(e);toast('Não consegui criar a cópia. Tente de novo.')}}};
$('bImp').onclick=()=>$('fImp').click();$('fImp').onchange=async()=>{const f=$('fImp').files[0];$('fImp').value='';if(!f)return;try{const n=await window.copia.importa(f);render();toast(n+(n===1?' peça restaurada.':' peças restauradas.'))}catch(e){console.error(e);toast('Esse arquivo não é uma cópia do armário.')}};
addEventListener('resize',()=>{if(S.tab==='montar')poe(false)});

// LOOK DE HOJE: previsão (Open-Meteo) + clima de cada peça + cores + peças paradas
const CLIMAS=[['leve','Calor',28],['medio','Ameno',21],['quente','Frio',13]],ALVO={leve:28,medio:21,quente:13};
const palpite=(nome,tipo)=>{const n=(nome||'').toLowerCase();if(/moletom|l[ãa]\b|tric[ôo]|su[ée]ter|flanela|puffer|sobretudo|t[ée]rmic|veludo|fleece|forrad|gola alta|cachecol|gorro|luva|bota/.test(n))return'quente';if(/bermuda|short|regata|camiseta|sand[áa]lia|chinelo|linho|polo|bon[ée]|[óo]culos/.test(n))return'leve';return tipo==='cima'?'leve':'medio'};
const climaDe=p=>ALVO[p.clima]?p.clima:palpite(p.nome,p.tipo);
// Trabalho: de segunda a sexta, menos feriado nacional; a pessoa pode trocar o dia no cartão
const vaiTrab=nome=>!/bermuda|short|regata|chinelo|sand[áa]lia|crocs|sunga|pijama|academia/i.test(nome||''),serveTrab=p=>p.trabalho??vaiTrab(p.nome);
const FERIADOS=['01-01','04-21','05-01','09-07','10-12','11-02','11-15','11-20','12-25'];
const sextaSanta=a=>{const f=Math.floor,g=a%19,c=f(a/100),h=(c-f(c/4)-f((8*c+13)/25)+19*g+15)%30,i=h-f(h/28)*(1-f(29/(h+1))*f((21-g)/11)),j=(a+f(a/4)+i+2-c+f(c/4))%7,l=i-j,m=3+f((l+40)/44);return dia(new Date(a,m-1,l+28-31*f(m/4)-2))};
const feriado=d=>FERIADOS.includes(d.slice(5))||d===sextaSanta(+d.slice(0,4)),util=d=>{const s=new Date(d+'T12:00').getDay();return s>0&&s<6&&!feriado(d)};
const guarda=(k,v)=>{try{v===undefined?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch{}},le=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};
let T=le('tempo'),LUGAR=le('lugar'),HOJE=le('lookHoje'),MODO=le('modoDia'),tErro='',tBusca=false;
const TIC={sol:'<circle cx="12" cy="12" r="4.2"/><path d="M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M5.300 18.700l1.400-1.400M17.300 6.700l1.400-1.400"/>',nuvem:'<path d="M7 19h10a4.200 4.200 0 0 0 .6-8.350A6 6 0 0 0 6.100 11.200 4 4 0 0 0 7 19z"/>',chuva:'<path d="M7 15.500h10a4 4 0 0 0 .6-7.950A6 6 0 0 0 6.100 8 3.800 3.800 0 0 0 7 15.500zM8.500 18.500l-1 2.500M12.500 18.500l-1 2.500M16.500 18.500l-1 2.500"/>'};
const icoT=c=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${TIC[c<=1?'sol':c<51?'nuvem':'chuva']}</svg>`;
const nomeT=c=>c<=1?'Céu limpo':c===2?'Parcialmente nublado':c<=48?(c>=45?'Neblina':'Nublado'):c<=57?'Garoa':c<=67||(c>=80&&c<=82)?'Chuva':c>=95?'Trovoadas':'Neve';
// Resume as horas acordadas que ainda faltam hoje; depois das 21h, vale o dia seguinte
function resumo(j){const h=j.hourly,agora=j.current.time,d0=agora.slice(0,10),hr=+agora.slice(11,13),dias=[...new Set(h.time.map(t=>t.slice(0,10)))],amanha=hr>=21&&dias.length>1,d=amanha?dias[dias.indexOf(d0)+1]:d0,ini=amanha?7:Math.min(Math.max(hr,7),20);
  const ix=h.time.map((t,i)=>i).filter(i=>h.time[i].slice(0,10)===d&&+h.time[i].slice(11,13)>=ini&&+h.time[i].slice(11,13)<=22),v=k=>ix.map(i=>h[k][i]).filter(Number.isFinite),s=v('apparent_temperature'),c=v('precipitation_probability');if(!s.length||!Number.isFinite(j.current.temperature_2m))throw new Error('previsão vazia');
  return{em:Date.now(),dia:d,amanha,agora:Math.round(j.current.temperature_2m),cod:j.current.weather_code|0,min:Math.round(Math.min(...s)),max:Math.round(Math.max(...s)),chuva:c.length?Math.max(...c):0,lat:LUGAR.lat,lon:LUGAR.lon}}
async function buscaTempo(forca){if(!LUGAR||tBusca)return;if(!forca&&T&&T.lat===LUGAR.lat&&T.lon===LUGAR.lon&&Date.now()-T.em<18e5)return;tBusca=true;try{
  const r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${LUGAR.lat}&longitude=${LUGAR.lon}&current=temperature_2m,weather_code&hourly=apparent_temperature,precipitation_probability&timezone=auto&forecast_days=2`);if(!r.ok)throw new Error('HTTP '+r.status);T=resumo(await r.json());tErro='';guarda('tempo',T)
}catch(e){console.error(e);tErro=navigator.onLine===false?'Sem internet para ver a previsão.':'A previsão não respondeu agora.'}finally{tBusca=false;render()}}
const tempoVale=()=>T&&LUGAR&&T.lat===LUGAR.lat&&T.lon===LUGAR.lon&&T.dia>=dia()&&Date.now()-T.em<432e5;
const trabalha=()=>MODO?.dia===T.dia?MODO.trabalho:util(T.dia);
const NEUTRA=new Set(['Preto','Cinza','Branco','Bege','Marrom','Jeans','Azul-marinho','Grafite','Off-white','Verde-militar']);
function sugere(n){const hj=T.dia,tr=trabalha(),semente=hj+n,acaso=id=>{let h=7;for(const c of id+semente)h=(h*31+c.charCodeAt(0))>>>0;return h%1000/1000};
  const meio=(T.min+T.max)/2,molha=T.chuva>=50,frioFim=T.min<19;
  const nota=(p,alvo)=>{const u=usosDe(p.id).filter(d=>d<hj).at(-1),ds=u?(Date.now()-new Date(u+'T12:00'))/864e5:30;return -Math.abs(ALVO[climaDe(p)]-alvo)/3.500+Math.min(ds,30)/20-(ds<2.500?1.500:0)+(molha&&p.chuva?2.500:0)+acaso(p.id)*(n?2.200:.8)};
  const top=(t,alvo)=>lista().filter(p=>p.tipo===t&&(!tr||serveTrab(p))).map(p=>({p,v:nota(p,alvo)})).sort((a,b)=>b.v-a.v).slice(0,7),ou=a=>a.length?a:[{p:null,v:0}];
  const A=ou(top('cima',Math.max(meio,frioFim?19:0))),B=ou(top('baixo',meio-1)),C=ou(top('calcados',molha?18:meio-2)),K=frioFim||(molha&&S.pecas.size&&lista().some(p=>p.tipo==='casacos'&&p.chuva&&(!tr||serveTrab(p))))?ou(top('casacos',T.min+(T.min<14?0:4))):[{p:null,v:0}];
  let m=null;for(const a of A)for(const b of B)for(const c of C)for(const k of K){const ps=[k.p,a.p,b.p,c.p].filter(Boolean),vivas=new Set(ps.filter(p=>!NEUTRA.has(p.cor)).map(p=>p.cor));let v=a.v+b.v+c.v+k.v-Math.max(0,vivas.size-1)*2;if(a.p&&b.p&&a.p.cor===b.p.cor&&!NEUTRA.has(a.p.cor))v-=2;v-=Math.max(0,ps.filter(p=>p.cor==='Estampado').length-1)*2;if(vivas.size===1)v+=.4;if(!m||v>m.v)m={v,ids:ps.map(p=>p.id)}}
  return m.ids}
const chaveT=()=>`${T.dia}|${Math.round((T.min+T.max)/8)}|${T.min<19}|${T.chuva>=50}|${trabalha()}|${TIPOS.map(([t])=>lista().some(p=>p.tipo===t&&(!trabalha()||serveTrab(p)))?1:0).join('')}`;
const vestiu=()=>HOJE?.vestido===dia()&&!T?.amanha;
function lookHoje(){if(!tempoVale()||!S.pecas.size)return[];const k=chaveT();if(!HOJE||(HOJE.k!==k&&!vestiu())||HOJE.ids.some(i=>!S.pecas.has(i))){HOJE={k,n:0,ids:sugere(0)};guarda('lookHoje',HOJE)}return HOJE.ids}
function motivo(ids){const ps=ids.map(i=>S.pecas.get(i)),tem=t=>ps.some(p=>p.tipo===t),f=[];
  if(T.min<19)f.push(tem('casacos')?(T.max-T.min>=6?`Leve o casaco: a sensação cai para ${T.min}°.`:`Dia frio, com sensação de até ${T.min}°.`):`Esfria até ${T.min}° e falta um casaco${trabalha()?' de trabalho':''} no armário.`);else if(T.max>=28)f.push(`Dia quente, com sensação de até ${T.max}°.`);else f.push('Temperatura amena o dia todo.');
  if(T.chuva>=50)f.push(ps.some(p=>p.chuva)?`${T.chuva}% de chance de chuva: escolhi peça que pode molhar.`:`${T.chuva}% de chance de chuva: leve guarda-chuva.`);
  const falta=[['cima','parte de cima'],['baixo','parte de baixo'],['calcados','calçado']].filter(([t])=>!tem(t)).map(x=>x[1]);if(falta.length)f.push(`Para completar, cadastre${trabalha()?' para o trabalho':''}: ${falta.join(', ')}.`);return f.join(' ')}
function rHoje(){const el=$('hoje');if(!S.ready)return el.hidden=true;el.hidden=false;
  if(!LUGAR){el.innerHTML='<div class="hv"><h2>Look de hoje</h2><p>Diga onde você está e eu combino suas roupas com a previsão do tempo.</p><button class="btn w" data-h="lugar">Escolher local</button></div>';return}
  const v=tempoVale();
  const topo=`<div class="ht"><h2>${v&&T.amanha?'Look de amanhã':'Look de hoje'}</h2><button data-h="lugar">${esc(LUGAR.nome)}</button></div>`;
  if(!v){el.innerHTML=topo+`<p class="hm">${esc(tErro||'Vendo a previsão…')}</p>${tErro?'<button class="btn w" data-h="tenta">Tentar de novo</button>':''}`;return}
  const tr=trabalha(),ids=lookHoje(),modo=vestiu()?'':`<div class="hd" role="group" aria-label="Tipo de dia"><button data-h="trab" aria-pressed="${tr}">Trabalho</button><button data-h="livre" aria-pressed="${!tr}">Livre</button></div>`,tempo=`<div class="hc">${icoT(T.cod)}<b>${T.agora}°</b><span>${nomeT(T.cod)}<br>Sensação de ${T.min}° a ${T.max}°<br>Chuva: ${T.chuva}%</span></div>`;
  el.innerHTML=topo+modo+tempo+(ids.length?`<div class="hp">${ids.map(i=>{const p=S.pecas.get(i);return `<button data-id="${esc(i)}" aria-label="${esc(p.nome)}">${pic(p)}</button>`}).join('')}</div><p class="hm">${esc(motivo(ids))}</p><div class="hb">${T.amanha?'':`<button class="btn w" data-h="vestir" ${vestiu()?'disabled':''}>${vestiu()?'Vestido hoje':'Vestir hoje'}</button>`}<button class="btn g" data-h="outra">Outra sugestão</button></div>`:'<p class="hm">Cadastre suas roupas para receber a primeira sugestão.</p>')+'<a href="https://open-meteo.com/" target="_blank" rel="noopener">Previsão: Open-Meteo</a>'}
$('hoje').onclick=e=>{const p=e.target.closest('[data-id]'),b=e.target.closest('[data-h]');if(p)return abreDet(p.dataset.id);if(!b)return;const h=b.dataset.h;
  if(h==='lugar'){$('achados').innerHTML='';$('cidade').value='';$('lMsg').textContent='';$('dLugar').showModal()}
  else if(h==='tenta'){tErro='';render();buscaTempo(true)}
  else if(h==='trab'||h==='livre'){MODO={dia:T.dia,trabalho:h==='trab'};guarda('modoDia',MODO);render();$('hoje').querySelector('[data-h='+h+']')?.focus()}
  else if(h==='vestir'){HOJE.vestido=dia();guarda('lookHoje',HOJE);veste(HOJE.ids)}
  else if(h==='outra'){const antes=HOJE.ids.join();let n=HOJE.n,ids;do ids=sugere(++n);while(ids.join()===antes&&n<HOJE.n+25);if(ids.join()===antes)toast('Com as peças de agora, esta é a melhor combinação.');HOJE={k:HOJE.k,n,ids};guarda('lookHoje',HOJE);render()}};
const poeLugar=l=>{LUGAR=l;guarda('lugar',l);tErro='';$('dLugar').close();render();buscaTempo(true)},duas=x=>Math.round(x*100)/100;
$('bGps').onclick=()=>{if(!navigator.geolocation)return $('lMsg').textContent='Este navegador não informa o local. Busque sua cidade.';$('lMsg').textContent='Procurando você…';navigator.geolocation.getCurrentPosition(p=>poeLugar({nome:'Meu local',lat:duas(p.coords.latitude),lon:duas(p.coords.longitude)}),()=>$('lMsg').textContent='Não consegui o seu local. Busque sua cidade abaixo.',{timeout:12000,maximumAge:6e5})};
$('fLugar').onsubmit=async e=>{e.preventDefault();const q=$('cidade').value.trim();if(q.length<2)return;$('lMsg').textContent='Buscando…';$('achados').innerHTML='';try{const r=await fetch('https://geocoding-api.open-meteo.com/v1/search?count=6&language=pt&format=json&name='+encodeURIComponent(q));if(!r.ok)throw new Error('HTTP '+r.status);const a=(await r.json()).results||[];$('lMsg').textContent=a.length?'':'Nenhuma cidade com esse nome.';a.forEach(c=>{const b=document.createElement('button');b.type='button';b.textContent=[c.name,c.admin1,c.country].filter(Boolean).join(', ');b.onclick=()=>poeLugar({nome:c.name,lat:duas(c.latitude),lon:duas(c.longitude)});$('achados').append(b)})}catch(e){console.error(e);$('lMsg').textContent='A busca não respondeu. Tente de novo.'}};
document.addEventListener('visibilitychange',()=>{if(!document.hidden){render();buscaTempo()}});addEventListener('online',()=>buscaTempo(true));
$('pClima').innerHTML=CLIMAS.map(([v,n])=>`<label><input type="radio" name="clima" value="${v}"><span>${n}</span></label>`).join('');

const aviso=m=>{$('note').textContent=m;$('note').hidden=!m};
async function liga(){
  const usar=n=>window.claude?.use?window.claude.use(n).catch(()=>null):Promise.resolve(null);
  usar('assets').then(a=>assets=a);
  usar('sample').then(async s=>{if(!s)return;const l=await Promise.resolve(s.limits?.()).catch(()=>null);sample={fn:s,temImg:!!l?.images};render();if(F&&$('dForm').open)previa()});
  const lento=setTimeout(()=>{if(!S.ready)aviso('O armário está demorando para abrir. Se continuar assim, recarregue a página.')},10000);
  db=await usar('db');
  if(!db){clearTimeout(lento);S.ready=true;aviso('Este navegador bloqueou o armazenamento: o que você adicionar some ao fechar.');return render()}
  const veio=new Set();
  for(const col of['pecas','looks','usos'])db.collection(col).onSnapshot(sn=>{S[col]=new Map(sn.docs.map(d=>[d.id,d.data()]));if(!sn.metadata?.fromCache||sn.docs.length)veio.add(col);if(veio.has('pecas')){S.ready=true;clearTimeout(lento);aviso('')}render()},e=>{console.error(e);clearTimeout(lento);aviso('Não consegui abrir o armário. Feche o app e abra de novo.')});
}
const hot=window.claude?.hot;
function inicia(d){if(d?.tab)S.tab=d.tab;if(d?.sel)S.sel=d.sel;render();if(d?.f)abreForm(d.f);liga();buscaTempo()}
hot?.snapshot?.(()=>({tab:S.tab,sel:S.sel,f:$('dForm').open&&F?{id:F.id,nome:F.nome,tipo:F.tipo,cor:F.cor,foto:F.foto,clima:F.clima,chuva:F.chuva,trabalho:F.trabalho}:null}));
hot?.ready?hot.ready(inicia):inicia(hot?.data);
}
