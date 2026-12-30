# Conferência do site Aconteceu, Confere? — regras atuais

- Página principal enxuta (reforçado em 2026-12-18): **no máximo 10**
  nos **Principais do dia** (lista `PRINCIPAIS` no `index.html`,
  cortada em `.slice(0, 10)`) na grade de cima. O restante fica
  separado por categoria, em carrosséis que giram com setas —
  Política, Geral, Futebol, Esporte, Saúde, Curiosidades e É Fake?
  — 4 cards por vez no computador, deslizando no celular.
  Destaque do topo e principal não repetem nos carrosséis, nem a
  mesma matéria por outro registro (dedupe por slug).
- O resto das matérias fica nas **editorias** (menu: lista completa
  da editoria) e na **busca**. Nada some do site.
- Painel de postar em `#/postar` (link no rodapé): monta título,
  editoria, capa, texto, vídeo, fonte, marca principal ou não e
  gera rascunho copiável/baixável. É local, sem senha, não publica
  sozinho; rascunho fica guardado no navegador do aparelho.
- Antes de publicar notícia: fonte primária primeiro (documento,
  Diário Oficial, órgão, decisão). Sem fonte primária nem
  confirmação independente, não postar como fato.
- Cada notícia com capa temática própria, sem repetir capa.
- Pop-up: no máximo 1 por sessão, após 45s, nunca em
  Sobre/Contato/Privacidade/Achadinhos/Postar.
- Conferir no celular antes de anunciar: busca em cima, menu
  legível, card abre a matéria com o título visível.
- Leitura (2026-12-18): fundo branco sempre, sem modo escuro
  automático do celular; letras maiores no celular (base 19px,
  texto da matéria ~24px) para ler sem zoom.
- Capa de destaque/slide sempre HD 1920px (2026-12-21): imagem
  embutida de 480px embaça no computador. Servir separada em
  `capas-hd/<nome>-1920.jpg.b64.txt` e ligar no mapa `HD_SLIDES`
  do carrossel; card pode seguir leve.
- AdSense (2026-12-24): popup cookies estilo AdOpt (Aceitar/Rejeitar/Minhas
  opções com análise/publicidade), página /cookies/, sem link público
  "Postar notícia", legenda sem "undefined." (alt cai para o título) e
  URLs reais /noticia/<slug>/ + institucionais /sobre/ /contato/
  /privacidade/ /termos/ /cookies/ geradas como HTML estático; hash antigo
  #/noticia/... redireciona para a URL real. Sitemap só com URLs reais.
  Ao publicar matéria nova, gerar também a página estática dela.

- Engajamento (2026-12-24): barra curtir/não curtir/comentários (pílula)
  em toda matéria (estática e SPA) via `/engajamento.js` + `/engajamento.css`
  + função `/api/engajamento` (KV ENGAJAMENTO). Contagem real, voto guardado
  no aparelho. Plugin de comentários do Facebook foi aposentado pelo Meta
  em 10/02/2026: comentário fica no site + botão para a página do Facebook.
  Matéria nova: incluir o bloco `data-ac-engage` com o slug.
- Visitas: sem Google Analytics instalado; medir pelo Cloudflare
  (pageViews/uniques da zona aconteceuconfere.com.br, inclui robôs e
  nossos testes). Relatório em `relatorio-visitas-2026-12-24.md`.
- Indexação (2026-12-30): robots.txt bloqueia /cdn-cgi/, /videos/,
  /capas-hd/ e /*.b64.txt$ (arquivos técnicos, sem excluir matéria);
  rodapé da home tem "Todas as matérias" com link real /noticia/<slug>/
  para cada matéria do sitemap, para o Google achar sem depender do JS.
  Matéria nova: entrar também nessa lista.
