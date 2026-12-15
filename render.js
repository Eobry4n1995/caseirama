// Monta o HTML da página. Usado no navegador e por tools/montar.js.
// Regra: nota e vendas só aparecem como o Mercado Livre mostra. Nada de número inventado.
(function(g){
const seta='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg>';
const sacola='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 8h12l-1 12H7L6 8Z"/><path d="M9 8V7a3 3 0 0 1 6 0v1"/></svg>';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=n=>String(n).padStart(2,'0');
const okLink=u=>/^https:\/\/(meli\.la|(www\.)?mercadolivre\.com\.br|produto\.mercadolivre\.com\.br)\//.test(u);
const okData=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s);
const okNota=s=>typeof s==='string'&&/^[0-5](\.\d)?$/.test(s);
const okVend=s=>typeof s==='string'&&/^\+?\d+(\.\d+)?\s?(mil)?$/.test(s);
const virg=s=>String(s).replace('.',',');
const hoje=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/Cuiaba'}).format(new Date());
const dias=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/864e5);
// "+10mil" -> 10000 (o mínimo que o Mercado Livre garante)
const vendMin=s=>{if(!okVend(s))return 0;const m=/mil/.test(s);const v=parseFloat(s.replace(/[+\s]|mil/g,''));return Math.round(v*(m?1000:1));};
// "+10mil" -> "+10 mil"; "+1000" -> "+1.000"
const vendTxt=s=>{const m=/mil/.test(s);const v=s.replace(/[+\s]|mil/g,'');return '+'+(m?v+' mil':Number(v).toLocaleString('pt-BR'));};

function limpar(d){
  const vistos=new Set();
  return (Array.isArray(d)?d:[]).filter(r=>r&&Number.isInteger(r.n)&&r.nome&&okLink(r.link))
    .sort((a,b)=>b.n-a.n).filter(r=>!vistos.has(r.n)&&vistos.add(r.n));
}
function ordenar(itens,modo){
  const a=itens.slice();
  if(modo==='vendas')a.sort((x,y)=>vendMin(y.vendidos)-vendMin(x.vendidos)||y.n-x.n);
  else if(modo==='nota')a.sort((x,y)=>(okNota(y.nota)?+y.nota:0)-(okNota(x.nota)?+x.nota:0)||vendMin(y.vendidos)-vendMin(x.vendidos));
  return a;
}
// Soma das vendas (o mínimo de cada produto, sem repetir link) e média das notas.
function resumo(itens){
  const links=new Set();let soma=0,notas=[];
  for(const r of itens){if(links.has(r.link))continue;links.add(r.link);soma+=vendMin(r.vendidos);if(okNota(r.nota))notas.push(+r.nota);}
  const media=notas.length?Math.round(notas.reduce((a,b)=>a+b,0)/notas.length*10)/10:null;
  return {soma,media,comNota:notas.length,total:itens.length};
}
function somaTxt(n){
  if(n>=1e6){const v=Math.floor(n/1e5)/10;return {num:'+'+virg(v.toFixed(1).replace(/\.0$/,'')),uni:v>=2?'milhões':'milhão'};}
  if(n>=1e3)return {num:'+'+Math.floor(n/1e3),uni:'mil'};
  return {num:String(n),uni:''};
}
function selo(r,h){
  if(!okData(r.data))return '';
  const d=dias(r.data,h);
  return d===0?'Chegou hoje':(d>0&&d<=3?'Novo':'');
}
function estrelas(nota){
  const p=Math.max(0,Math.min(100,nota/5*100));
  return `<span class="stars" aria-hidden="true"><span class="vaz">★★★★★</span><span class="che" style="width:${p}%">★★★★★</span></span>`;
}
function prova(r,grande){
  const nota=okNota(r.nota)?r.nota:null,vend=okVend(r.vendidos)?r.vendidos:null;
  if(!nota&&!vend)return `<div class="prova vazia">Veja a nota e as vendas no Mercado Livre</div>`;
  return `<div class="prova${grande?' grande':''}">`+
    (nota?`<span class="nota" aria-label="Nota ${virg(nota)} de 5 no Mercado Livre">${estrelas(+nota)}<b>${virg(nota)}</b></span>`:'')+
    (vend?`<span class="vend">${sacola}<b>${vendTxt(vend)}</b> vendidos</span>`:'')+
    `</div>`;
}
function item(r,h){
  const s=selo(r,h),top=vendMin(r.vendidos)>=100000;
  return `<li class="item" id="${r.n}"><span class="tag" aria-hidden="true">${num(r.n)}</span>`+
    `<div class="txt"><div class="chips">${s?`<span class="selo">${s}</span>`:''}${top?`<span class="selo top">Top vendas</span>`:''}</div>`+
    `<div class="nome">${esc(r.nome)}</div>${prova(r)}</div>`+
    `<a class="btn" href="${esc(r.link)}" target="_blank" rel="noopener sponsored" aria-label="Ver o nº ${num(r.n)}, ${esc(r.nome)}, no Mercado Livre">Ver ${seta}</a></li>`;
}
function destaque(r,h){
  if(!r)return '';
  const rot=selo(r,h)==='Chegou hoje'?'Achadinho do dia':'Novo achadinho';
  return `<div class="novo"><div class="novo-top"><span class="tag" aria-hidden="true">${num(r.n)}</span><div><span class="rot">${rot}</span><p class="nome">${esc(r.nome)}</p></div></div>${prova(r,true)}<a class="btn" href="${esc(r.link)}" target="_blank" rel="noopener sponsored">Ver no Mercado Livre ${seta}</a></div>`;
}
function confianca(itens){
  const z=resumo(itens),s=somaTxt(z.soma);
  return `<div class="stat"><b>${s.num}<small> ${s.uni}</small></b><span>vendas dos produtos no Mercado Livre</span></div>`+
    (z.media?`<div class="stat"><b>${virg(z.media)}<small> ★</small></b><span>nota média dos produtos</span></div>`:'')+
    `<div class="stat"><b>${z.total}</b><span>achadinhos indicados</span></div>`;
}
const api={esc,num,hoje,limpar,ordenar,resumo,item,destaque,confianca};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else g.Caseirama=api;
})(this);
