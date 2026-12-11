# 3ADS EDU AI Playbook

Playbook de Inteligência Artificial da 3ADS EDU, publicado como página estática.

**URL oficial:** https://playbook.3ads.com.br/

O GitHub Pages continua acessível como cópia. O HTML aponta para a URL oficial como canonical.

## Estrutura

```
.
├── index.html   # Conteúdo e lógica do Playbook
├── assets/      # CSS, runtime, bibliotecas locais, fontes e imagens
├── integracoes/
│   └── apps-script-cadastros.gs  # Recebe os cadastros e grava no Google Sheets
├── audio/
│   └── orbe-inicio.m4a  # Narração + música da apresentação do Orbe (38 s)
├── 3ads-favicon.png, favicon.ico, favicon-32.png, apple-touch-icon.png  # Ícone institucional da 3ADS
├── og-image.png  # Imagem de compartilhamento 1080x628 (conteúdo no quadrado central)
├── .nojekyll    # Publica no GitHub Pages sem processamento Jekyll
├── .htaccess, robots.txt, sitemap.xml  # Servidor e descoberta
├── .cpanel.yml # Publicação pelo Git Version Control
└── README.md
```

## Como visualizar localmente

Na pasta do repositório, execute `python3 -m http.server 8000` e abra `http://localhost:8000/`. A página precisa de JavaScript habilitado.

Para a narração do Orbe tocar, a pasta `audio/` precisa estar ao lado do `index.html`. Para trocar o áudio, substitua `audio/orbe-inicio.m4a` mantendo o mesmo nome. As legendas seguem os tempos da narração atual (começa em 1,2 s).

## Publicação

O GitHub Pages serve a branch `main`, pasta raiz (`/`). O cPanel 3ADS clona o mesmo repositório em `/home1/carlo589/repositories/3ads-edu-ai-playbook` e publica por `.cpanel.yml` na raiz de `playbook.3ads.com.br`. Após cada push, atualize o clone no Git Version Control e execute o deploy. Confirme o HEAD e teste a URL oficial.

A interface atual usa o runtime `x-dc`, que compila a lógica no navegador e exige `unsafe-eval` na CSP. A política restringe scripts à própria origem. Uma migração futura para build estático poderá remover essa exceção.

## Cadastro na primeira interação

Quem chega ao Playbook pode rolar a home à vontade. No primeiro clique ou toque em um botão, link ou campo, abre um formulário curto com nome, e-mail, WhatsApp e aceite dos termos. Depois do envio, o clique original continua normalmente e o formulário não aparece mais naquele navegador.

- Os dados vão para uma planilha Google Sheets da conta atendimento.3ads@gmail.com, por meio do Apps Script em `integracoes/apps-script-cadastros.gs` (o passo a passo de instalação está no topo do arquivo).
- A URL do app da Web fica em `PB_LEAD.endpoint`, no `index.html`. Com o campo vazio, o formulário fica desligado. O projeto no Apps Script se chama "Cadastros | Playbook de IA", na conta atendimento.3ads@gmail.com.
- O formulário só aparece em `playbook.3ads.com.br` e na cópia do GitHub Pages. No editor do design ele fica desligado.
- Planilha: "3ADS - Playbook de IA - Contatos gerados" (título na linha 1, cabeçalho na linha 2). Cada cadastro registra nome, e-mail, WhatsApp, data de envio, aceite dos termos, página de origem, link da página e a seção do Playbook em que a pessoa clicou. O script encontra as colunas pelo nome do cabeçalho e cria as que faltarem.
- Se o envio falhar, a pessoa segue navegando e o cadastro fica guardado no navegador para nova tentativa na próxima visita.
- A política de segurança no `.htaccess` libera `script.google.com` e `script.googleusercontent.com` em `connect-src` para esse envio.
