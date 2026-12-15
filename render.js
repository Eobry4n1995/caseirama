// Monta o HTML de cada achadinho. Usado pela página (no navegador) e por tools/montar.js.
(function(g){
const seta='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg>';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=n=>String(n).padStart(2,'0');
const okLink=u=>/^https:\/\/(meli\.la|(www\.)?mercadolivre\.com\.br|produto\.mercadolivre\.com\.br)\//.test(u);
const okData=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s);
const okNota=s=>typeof s==='string'&&/^[0-5](\.\d)?$/.test(s);
const okVend=s=>typeof s==='string'&&/^\+?[\d.]+\s?(mil)?$/.test(s);
// Data de hoje no fuso de Cuiabá, no formato AAAA-MM-DD.
const hoje=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/Cuiaba'}).format(new Date());
const dias=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/864e5);

function limpar(d){
  const vistos=new Set();
  return (Array.isArray(d)?d:[]).filter(r=>r&&Number.isInteger(r.n)&&r.nome&&okLink(r.link))
    .sort((a,b)=>b.n-a.n).filter(r=>!vistos.has(r.n)&&vistos.add(r.n));
}
// Selo só sai com data de verdade: "Chegou hoje" no dia, "Novo" até 3 dias depois.
function selo(r,h){
  if(!okData(r.data))return '';
  const d=dias(r.data,h);
  return d===0?'Chegou hoje':(d>0&&d<=3?'Novo':'');
}
// Nota e vendas: só o que o Mercado Livre mostra no produto. Sem dado, não aparece nada.
function ml(r){
  const p=[];
  if(okNota(r.nota))p.push(`<span class="est" aria-label="Nota ${r.nota.replace('.',',')} de 5">★ ${r.nota.replace('.',',')}</span>`);
  if(okVend(r.vendidos))p.push(`${esc(r.vendidos)} vendidos`);
  return p.length?p.join(' · ')+' no Mercado Livre':'Mercado Livre';
}
function item(r,h){
  const s=selo(r,h);
  return `<li class="item" id="${r.n}"><span class="tag" aria-hidden="true">${num(r.n)}</span><div><div class="nome">${esc(r.nome)}${s?` <span class="selo">${s}</span>`:''}</div><div class="loja">Nº ${num(r.n)} · ${ml(r)}</div></div><a class="btn" href="${esc(r.link)}" target="_blank" rel="noopener sponsored" aria-label="Ver o nº ${num(r.n)}, ${esc(r.nome)}, no Mercado Livre">Ver ${seta}</a></li>`;
}
function destaque(r,h){
  if(!r)return '';
  const rot=selo(r,h)==='Chegou hoje'?'Achadinho do dia':'Novo achadinho';
  return `<div class="novo"><span class="tag" aria-hidden="true">${num(r.n)}</span><div><span class="rot">${rot}</span><p class="nome">${esc(r.nome)}</p><p class="ml">${ml(r)}</p><a class="btn" href="${esc(r.link)}" target="_blank" rel="noopener sponsored">Ver no Mercado Livre ${seta}</a></div></div>`;
}
const api={esc,num,hoje,limpar,item,destaque};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else g.Caseirama=api;
})(this);
