/* Curtir / não curtir / comentários + comentar no Facebook.
   O plugin de comentários do Facebook foi aposentado pelo Meta em
   10/02/2026, então o comentário fica no nosso site (contagem real)
   e o botão azul leva para a nossa página no Facebook. */
(function () {
  var FB_PAGE = "https://www.facebook.com/profile.php?id=61597283650954";
  var thumb = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M7 22V11M3 13v8a1 1 0 0 0 1 1h3V11H4a1 1 0 0 0-1 1v1zm4-2 4.2-7.2c.9.3 1.3 1.1 1.1 2.2L11.6 9H20a2 2 0 0 1 2 2.4l-1.2 7A2 2 0 0 1 18.8 20H7"/></svg>';
  var thumbDown = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true" style="transform:rotate(180deg)"><path d="M7 22V11M3 13v8a1 1 0 0 0 1 1h3V11H4a1 1 0 0 0-1 1v1zm4-2 4.2-7.2c.9.3 1.3 1.1 1.1 2.2L11.6 9H20a2 2 0 0 1 2 2.4l-1.2 7A2 2 0 0 1 18.8 20H7"/></svg>';
  var balao = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M21 12a8 8 0 0 1-8 8H4l2.3-2.9A8 8 0 1 1 21 12z"/></svg>';
  var pontos = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>';

  function slugAtual(el) {
    if (el.dataset.slug) return el.dataset.slug;
    var m = location.pathname.match(/\/noticia\/([a-z0-9-]+)\//);
    if (m) return m[1];
    m = (location.hash || "").match(/#\/noticia\/([a-z0-9-]+)/);
    return m ? m[1] : "";
  }
  function urlMateria(slug) { return "https://aconteceuconfere.com.br/noticia/" + slug + "/"; }
  function esc(s) { var d = document.createElement("div"); d.textContent = s; return d.innerHTML; }
  function quando(iso) {
    try { return new Date(iso).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" }); }
    catch (e) { return ""; }
  }

  function montar(el) {
    var slug = slugAtual(el);
    if (!slug || el.dataset.pronto === slug) return;
    el.dataset.pronto = slug;
    var meuVoto = "none";
    try { meuVoto = localStorage.getItem("ac-voto-" + slug) || "none"; } catch (e) {}
    var url = urlMateria(slug);
    el.innerHTML =
      '<div class="ac-pill" role="group" aria-label="Você gostou desta notícia?">' +
      '<button type="button" class="ac-like" aria-pressed="false" aria-label="Curtir">' + thumb + '<span>0</span></button>' +
      '<span class="sep"></span>' +
      '<button type="button" class="ac-dislike" aria-pressed="false" aria-label="Não curtir">' + thumbDown + '<span>0</span></button>' +
      '<span class="sep"></span>' +
      '<button type="button" class="ac-go-comments" aria-label="Comentários">' + balao + '<span>0</span></button>' +
      '<span class="sep"></span>' +
      '<span class="ac-share"><button type="button" class="ac-more" aria-label="Compartilhar" aria-haspopup="true" aria-expanded="false">' + pontos + '</button>' +
      '<span class="ac-menu" hidden>' +
      '<a target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(document.title + " " + url) + '">Compartilhar no WhatsApp</a>' +
      '<a target="_blank" rel="noopener" href="https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(url) + '">Compartilhar no Facebook</a>' +
      '<button type="button" class="ac-copy">Copiar link da matéria</button>' +
      "</span></span></div>" +
      '<section class="ac-comments" id="ac-comentarios-' + slug + '">' +
      "<h2>Comente aí</h2>" +
      '<p class="hint">Deixe sua opinião aqui no site ou comente na nossa página do Facebook.</p>' +
      '<a class="ac-fb" target="_blank" rel="noopener" href="' + FB_PAGE + '">Comentar no Facebook</a>' +
      '<form class="ac-form"><input name="nome" maxlength="40" placeholder="Seu nome" autocomplete="name" required>' +
      '<textarea name="texto" maxlength="600" rows="3" placeholder="Escreva seu comentário (sem link)" required></textarea>' +
      '<input class="hp" name="site" tabindex="-1" autocomplete="off" aria-hidden="true">' +
      '<p class="ac-msg" role="status"></p><button type="submit">Enviar comentário</button></form>' +
      '<div class="ac-list"><p class="ac-empty">Carregando comentários…</p></div></section>';

    var likeBtn = el.querySelector(".ac-like"), dislikeBtn = el.querySelector(".ac-dislike");
    var likeN = likeBtn.querySelector("span"), dislikeN = dislikeBtn.querySelector("span");
    var comN = el.querySelector(".ac-go-comments span"), lista = el.querySelector(".ac-list");

    function pintarVoto() {
      likeBtn.setAttribute("aria-pressed", meuVoto === "like" ? "true" : "false");
      dislikeBtn.setAttribute("aria-pressed", meuVoto === "dislike" ? "true" : "false");
    }
    function pintarComentarios(comentarios) {
      comN.textContent = comentarios.length;
      if (!comentarios.length) { lista.innerHTML = '<p class="ac-empty">Ainda sem comentários. Seja o primeiro: comente aí!</p>'; return; }
      lista.innerHTML = comentarios.map(function (c) {
        return '<div class="ac-item"><b>' + esc(c.nome) + "</b><time>" + quando(c.quando) + "</time><p>" + esc(c.texto) + "</p></div>";
      }).join("");
    }
    function carregar() {
      fetch("/api/engajamento?slug=" + encodeURIComponent(slug))
        .then(function (r) { return r.json(); })
        .then(function (d) {
          likeN.textContent = d.likes || 0; dislikeN.textContent = d.dislikes || 0;
          pintarComentarios(d.comentarios || []); pintarVoto();
        })
        .catch(function () { lista.innerHTML = '<p class="ac-empty">Comentários indisponíveis agora.</p>'; });
    }
    function votar(voto) {
      var anterior = meuVoto;
      meuVoto = meuVoto === voto ? "none" : voto;
      try { localStorage.setItem("ac-voto-" + slug, meuVoto); } catch (e) {}
      pintarVoto();
      fetch("/api/engajamento", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ acao: "voto", slug: slug, voto: meuVoto, anterior: anterior }),
      }).then(function (r) { return r.json(); }).then(function (d) {
        if (typeof d.likes === "number") { likeN.textContent = d.likes; dislikeN.textContent = d.dislikes; }
      }).catch(function () {});
    }
    likeBtn.addEventListener("click", function () { votar("like"); });
    dislikeBtn.addEventListener("click", function () { votar("dislike"); });
    el.querySelector(".ac-go-comments").addEventListener("click", function () {
      el.querySelector(".ac-comments").scrollIntoView({ behavior: "smooth", block: "start" });
    });
    var menu = el.querySelector(".ac-menu"), more = el.querySelector(".ac-more");
    more.addEventListener("click", function () {
      menu.hidden = !menu.hidden;
      more.setAttribute("aria-expanded", menu.hidden ? "false" : "true");
    });
    el.querySelector(".ac-copy").addEventListener("click", function () {
      var btn = this;
      function ok() { btn.textContent = "Link copiado!"; setTimeout(function () { btn.textContent = "Copiar link da matéria"; }, 2000); }
      if (navigator.clipboard) navigator.clipboard.writeText(url).then(ok).catch(function () {});
    });
    el.querySelector(".ac-form").addEventListener("submit", function (ev) {
      ev.preventDefault();
      var f = ev.target, msg = el.querySelector(".ac-msg");
      msg.textContent = "Enviando…";
      fetch("/api/engajamento", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ acao: "comentario", slug: slug, nome: f.nome.value, texto: f.texto.value, site: f.site.value }),
      }).then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
        .then(function (res) {
          if (!res.ok) { msg.textContent = res.d.erro || "Não deu para enviar."; return; }
          msg.style.color = "#067647"; msg.textContent = "Comentário publicado. Obrigado!";
          f.texto.value = ""; pintarComentarios(res.d.comentarios || []);
        }).catch(function () { msg.textContent = "Sem conexão agora. Tente de novo."; });
    });
    carregar();
  }

  function iniciar() { document.querySelectorAll("[data-ac-engage]").forEach(montar); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar);
  else iniciar();
  window.addEventListener("hashchange", function () { setTimeout(iniciar, 50); });
  window.acEngajamento = iniciar;
})();
