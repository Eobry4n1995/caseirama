// Põe os achadinhos de links.json direto no index.html, para a lista aparecer mesmo antes do script rodar.
// Uso: node tools/montar.js
const fs=require('fs'),path=require('path');
const raiz=path.join(__dirname,'..');
const C=require(path.join(raiz,'render.js'));
const itens=C.limpar(JSON.parse(fs.readFileSync(path.join(raiz,'links.json'),'utf8')));
const h=C.hoje();
const f=path.join(raiz,'index.html');
let s=fs.readFileSync(f,'utf8');
s=s.replace(/<!--stats-->[\s\S]*?<!--\/stats-->/,`<!--stats-->${C.confianca(itens)}<!--/stats-->`);
s=s.replace(/<!--destaque-->[\s\S]*?<!--\/destaque-->/,`<!--destaque-->${C.destaque(itens[0],h)}<!--/destaque-->`);
s=s.replace(/<!--lista-->[\s\S]*?<!--\/lista-->/,`<!--lista-->\n${itens.map(r=>C.item(r,h)).join('\n')}\n<!--/lista-->`);
fs.writeFileSync(f,s);
console.log(`${itens.length} achadinhos no index.html`);
