// Curtir / não curtir / comentários do Aconteceu, Confere?
// Dados no KV (binding ENGAJAMENTO). Sem login: voto guardado no aparelho
// da pessoa (localStorage) para não contar duas vezes no mesmo navegador.
const SLUG_OK = /^[a-z0-9][a-z0-9-]{2,120}$/;

function json(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}
async function ler(env, slug) {
  const raw = await env.ENGAJAMENTO.get("materia:" + slug);
  if (!raw) return { likes: 0, dislikes: 0, comentarios: [] };
  try {
    const d = JSON.parse(raw);
    return { likes: d.likes | 0, dislikes: d.dislikes | 0, comentarios: Array.isArray(d.comentarios) ? d.comentarios : [] };
  } catch { return { likes: 0, dislikes: 0, comentarios: [] }; }
}
async function gravar(env, slug, d) {
  await env.ENGAJAMENTO.put("materia:" + slug, JSON.stringify(d));
}
function mesmoSite(request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try { return new URL(origin).host === new URL(request.url).host; } catch { return false; }
}

export async function onRequestGet({ request, env }) {
  const slug = new URL(request.url).searchParams.get("slug") || "";
  if (!SLUG_OK.test(slug)) return json({ erro: "slug inválido" }, 400);
  const d = await ler(env, slug);
  return json({ likes: d.likes, dislikes: d.dislikes, comentarios: d.comentarios.slice(-50).reverse() });
}

export async function onRequestPost({ request, env }) {
  if (!mesmoSite(request)) return json({ erro: "origem não permitida" }, 403);
  let body;
  try { body = await request.json(); } catch { return json({ erro: "json inválido" }, 400); }
  const slug = String(body.slug || "");
  if (!SLUG_OK.test(slug)) return json({ erro: "slug inválido" }, 400);
  const d = await ler(env, slug);

  if (body.acao === "voto") {
    const novo = ["like", "dislike", "none"].includes(body.voto) ? body.voto : "none";
    const anterior = ["like", "dislike", "none"].includes(body.anterior) ? body.anterior : "none";
    if (anterior === "like") d.likes = Math.max(0, d.likes - 1);
    if (anterior === "dislike") d.dislikes = Math.max(0, d.dislikes - 1);
    if (novo === "like") d.likes += 1;
    if (novo === "dislike") d.dislikes += 1;
    await gravar(env, slug, d);
    return json({ likes: d.likes, dislikes: d.dislikes, comentarios: d.comentarios.length });
  }

  if (body.acao === "comentario") {
    if (body.site) return json({ erro: "spam" }, 400); // honeypot
    const nome = String(body.nome || "").trim().slice(0, 40);
    const texto = String(body.texto || "").trim().slice(0, 600);
    if (nome.length < 2 || texto.length < 2) return json({ erro: "Escreva seu nome e o comentário." }, 400);
    if (/https?:\/\/|www\./i.test(texto)) return json({ erro: "Comentário sem link, por favor." }, 400);
    const c = { nome, texto, quando: new Date().toISOString() };
    d.comentarios.push(c);
    d.comentarios = d.comentarios.slice(-100);
    await gravar(env, slug, d);
    return json({ ok: true, comentario: c, comentarios: d.comentarios.slice(-50).reverse() });
  }
  return json({ erro: "ação inválida" }, 400);
}
