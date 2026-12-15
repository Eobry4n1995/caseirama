// Põe os achadinhos de links.json direto no index.html, para a lista aparecer mesmo antes do script rodar.
// Uso: node tools/montar.js
const fs=require('fs'),path=require('path');
const raiz=path.join(__dirname,'..');
const seta='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg>';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=n=>String(n).padStart(2,'0');
const okLink=u=>/^https:\/\/(meli\.la|(www\.)?mercadolivre\.com\.br|produto\.mercadolivre\.com\.br)\//.test(u);
const d=JSON.parse(fs.readFileSync(path.join(raiz,'links.json'),'utf8'));
const vistos=new Set();
const itens=d.filter(r=>r&&Number.isInteger(r.n)&&r.nome&&okLink(r.link)).sort((a,b)=>b.n-a.n).filter(r=>!vistos.has(r.n)&&vistos.add(r.n));
const item=r=>`<li class="item" id="${r.n}"><span class="tag" aria-hidden="true">${num(r.n)}</span><div><div class="nome">${esc(r.nome)}</div><div class="loja">Nº ${num(r.n)} · Mercado Livre</div></div><a class="btn" href="${esc(r.link)}" target="_blank" rel="noopener sponsored" aria-label="Ver o nº ${num(r.n)}, ${esc(r.nome)}, no Mercado Livre">Ver ${seta}</a></li>`;
const r=itens[0];
const dest=r?`<div class="novo"><span class="tag" aria-hidden="true">${num(r.n)}</span><div><span class="rot">Novo achadinho</span><p class="nome">${esc(r.nome)}</p><a class="btn" href="${esc(r.link)}" target="_blank" rel="noopener sponsored">Ver no Mercado Livre ${seta}</a></div></div>`:'';
const f=path.join(raiz,'index.html');
let s=fs.readFileSync(f,'utf8');
s=s.replace(/<!--destaque-->[\s\S]*?<!--\/destaque-->/,`<!--destaque-->${dest}<!--/destaque-->`);
s=s.replace(/<!--lista-->[\s\S]*?<!--\/lista-->/,`<!--lista-->\n${itens.map(item).join('\n')}\n<!--/lista-->`);
fs.writeFileSync(f,s);
console.log(`${itens.length} achadinhos no index.html`);
