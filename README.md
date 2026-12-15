# Caseirama: página de links

Página de links da bio da Caseirama, publicada no GitHub Pages.

## Como pôr um achadinho novo

Acrescente uma linha no topo de `links.json`, no mesmo formato das outras:

```json
{"n": 46, "nome": "Nome curto do produto", "link": "https://meli.la/XXXXXXX"},
```

- `n`: o número da etiqueta do vídeo.
- `nome`: nome curto, como no vídeo.
- `link`: o link de afiliado do Mercado Livre (só links meli.la ou mercadolivre.com.br aparecem).

O maior número vira o destaque "Novo achadinho" sozinho. Depois do commit, o site atualiza em cerca de 1 minuto.

Para mandar alguém direto a um produto, use o número no fim do link, por exemplo `/#28`.

## Lista já dentro da página

A página também traz os achadinhos escritos direto no `index.html`, para a lista aparecer na hora, mesmo antes do script carregar o `links.json`.
Se você só mexer no `links.json`, a lista nova aparece do mesmo jeito (o script lê o arquivo). Para atualizar também a cópia de dentro do `index.html`, rode `node tools/montar.js`.
