/**
 * Pruebas de integración de la API de Duelo 1v1.
 *
 * Levanta `wrangler dev` en un puerto y una base D1 local temporales,
 * ejecuta el esquema y prueba el flujo completo con fetch.
 *
 * Ejecutar con: npm test
 */

import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { spawn, execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const PORT = 8799;
const BASE = `http://127.0.0.1:${PORT}/api`;
const persistDir = mkdtempSync(join(tmpdir(), "duelo-test-"));
let server;
let serverLog = "";

const wrangler = (...args) =>
  execFileSync("npx", ["wrangler", ...args], { cwd: ROOT, env: { ...process.env, WRANGLER_SEND_METRICS: "false" }, stdio: "pipe" });

async function waitForServer(timeoutMs = 45000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    if (server.exitCode !== null) {
      throw new Error(`wrangler dev terminó antes de tiempo:\n${serverLog}`);
    }
    try {
      const res = await fetch(`${BASE}/health`);
      if (res.ok) return;
    } catch {
      /* aún arrancando */
    }
    await new Promise((resolve) => setTimeout(resolve, 400));
  }
  throw new Error(`wrangler dev no respondió a tiempo:\n${serverLog}`);
}

/** Cliente mínimo con cookie jar propio. */
function client() {
  const jar = new Map();
  return async function request(path, { method = "GET", body } = {}) {
    const headers = {};
    if (body !== undefined) headers["Content-Type"] = "application/json";
    if (jar.size) {
      headers.Cookie = [...jar.entries()].map(([k, v]) => `${k}=${v}`).join("; ");
    }
    const res = await fetch(`${BASE}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    for (const line of res.headers.getSetCookie()) {
      const [pair, ...attrs] = line.split(";");
      const idx = pair.indexOf("=");
      const name = pair.slice(0, idx).trim();
      const value = pair.slice(idx + 1).trim();
      const expired = attrs.some((a) => /max-age=0/i.test(a.trim()));
      if (!value || expired) jar.delete(name);
      else jar.set(name, value);
    }
    const text = await res.text();
    let data = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = text;
    }
    return { status: res.status, data };
  };
}

before(async () => {
  wrangler("d1", "execute", "duelo-1v1", "--local", "--persist-to", persistDir, "--file=migrations/0001_schema.sql");
  wrangler("d1", "execute", "duelo-1v1", "--local", "--persist-to", persistDir, "--file=migrations/0006_comments.sql");
  server = spawn("npx", ["wrangler", "dev", "--port", String(PORT), "--ip", "127.0.0.1", "--persist-to", persistDir], {
    cwd: ROOT,
    env: { ...process.env, WRANGLER_SEND_METRICS: "false" },
    stdio: ["ignore", "pipe", "pipe"],
  });
  server.stdout.on("data", (chunk) => (serverLog += chunk));
  server.stderr.on("data", (chunk) => (serverLog += chunk));
  await waitForServer();
});

after(() => {
  if (server && server.exitCode === null) server.kill("SIGTERM");
  try {
    rmSync(persistDir, { recursive: true, force: true });
  } catch {
    /* limpieza best-effort */
  }
});

test("salud y base vacía", async () => {
  const salud = await fetch(`${BASE}/health`).then((r) => r.json());
  assert.equal(salud.status, "ok");
  const res = await client()("/sections");
  assert.equal(res.status, 200);
  assert.deepEqual(res.data.sections, []);
  assert.deepEqual(res.data.totals, { sections: 0, items: 0, votes: 0 });
});

test("registro, sesión y validaciones de cuenta", async () => {
  const api = client();
  const malo = await api("/auth/register", { method: "POST", body: { name: "X", email: "mal", password: "corta" } });
  assert.equal(malo.status, 422);

  const reg = await api("/auth/register", {
    method: "POST",
    body: { name: "Ana", email: "ana@ejemplo.com", password: "secreta123" },
  });
  assert.equal(reg.status, 201);
  assert.equal(reg.data.user.name, "Ana");
  assert.equal(reg.data.user.password_hash, undefined);

  const dup = await client()("/auth/register", {
    method: "POST",
    body: { name: "Otra", email: "ana@ejemplo.com", password: "secreta123" },
  });
  assert.equal(dup.status, 409);

  const me = await api("/auth/me");
  assert.equal(me.status, 200);
  assert.equal(me.data.user.email, "ana@ejemplo.com");

  const malLogin = await client()("/auth/login", {
    method: "POST",
    body: { email: "ana@ejemplo.com", password: "incorrecta1" },
  });
  assert.equal(malLogin.status, 401);

  await api("/auth/logout", { method: "POST" });
  const anon = await api("/auth/me");
  assert.equal(anon.status, 401);
});

test("flujo completo: sección, participantes, duelos, votos y ranking", async () => {
  const api = client();
  const registro = await api("/auth/register", {
    method: "POST",
    body: { name: "Bea", email: "bea@ejemplo.com", password: "clave1234" },
  });

  const sinSesion = await client()("/sections", { method: "POST", body: { name: "Anime" } });
  assert.equal(sinSesion.status, 401);

  const creada = await api("/sections", {
    method: "POST",
    body: { name: "Anime Clásico", emoji: "🎌", description: "Duelos de leyenda" },
  });
  assert.equal(creada.status, 201);
  const slug = creada.data.section.slug;
  assert.equal(slug, "anime-clasico");
  assert.equal(creada.data.section.created_by, registro.data.user.id);

  const itemPayload = (name, emoji) => ({ method: "POST", body: { name, emoji } });
  const a = await api(`/sections/${slug}/items`, itemPayload("Goku", "🐉"));
  const b = await api(`/sections/${slug}/items`, itemPayload("Naruto", "🍥"));
  const c = await api(`/sections/${slug}/items`, itemPayload("Luffy", "🏴‍☠️"));
  assert.equal(a.status, 201);
  assert.equal(a.data.item.elo, 1000);

  const dupItem = await api(`/sections/${slug}/items`, itemPayload("Goku", "🐉"));
  assert.equal(dupItem.status, 409);

  const duel = await api(`/sections/${slug}/duel`);
  assert.equal(duel.status, 200);
  assert.notEqual(duel.data.left.id, duel.data.right.id);

  // Voto anónimo: Goku gana a Naruto.
  const anon = client();
  const voto = await anon(`/sections/${slug}/vote`, {
    method: "POST",
    body: { winner_id: a.data.item.id, loser_id: b.data.item.id },
  });
  assert.equal(voto.status, 200);
  assert.equal(voto.data.winner.wins, 1);
  assert.equal(voto.data.winner.elo, 1016);
  assert.equal(voto.data.loser.elo, 984);
  assert.equal(voto.data.winner_delta, 16);
  assert.equal(voto.data.record.winner_percent, 100);
  assert.equal(voto.data.ranking[0].id, a.data.item.id);
  assert.equal(voto.data.ranking.at(-1).id, b.data.item.id);

  // Votos inválidos.
  const mismo = await anon(`/sections/${slug}/vote`, {
    method: "POST",
    body: { winner_id: a.data.item.id, loser_id: a.data.item.id },
  });
  assert.equal(mismo.status, 422);
  const ajeno = await anon(`/sections/${slug}/vote`, {
    method: "POST",
    body: { winner_id: a.data.item.id, loser_id: 99999 },
  });
  assert.equal(ajeno.status, 404);

  // Ahora Luffy (1000) vence a Goku (1016): Luffy sube, Goku baja.
  const voto2 = await anon(`/sections/${slug}/vote`, {
    method: "POST",
    body: { winner_id: c.data.item.id, loser_id: a.data.item.id },
  });
  assert.equal(voto2.status, 200);
  assert.equal(voto2.data.winner.elo, 1016.74);
  assert.equal(voto2.data.loser.elo, 999.26);
  assert.equal(voto2.data.ranking[0].id, c.data.item.id);
  assert.equal(voto2.data.ranking[1].id, a.data.item.id);

  // Ranking público y búsqueda.
  const listado = await anon(`/sections/${slug}/items?q=luf`);
  assert.equal(listado.status, 200);
  assert.equal(listado.data.section.vote_count, 2);
  assert.equal(listado.data.items.length, 1);
  assert.equal(listado.data.items[0].name, "Luffy");
  assert.equal(listado.data.reactions.find((r) => r.reaction === "🔥").count, 0);

  // Reacciones anónimas con emoji: alternar, contar y validar.
  const reaccion = await anon(`/sections/${slug}/reactions`, {
    method: "POST",
    body: { reaction: "🔥" },
  });
  assert.equal(reaccion.status, 200);
  assert.equal(reaccion.data.added, true);
  assert.equal(reaccion.data.reactions.find((r) => r.reaction === "🔥").count, 1);
  assert.equal(reaccion.data.reactions.find((r) => r.reaction === "🔥").reacted, true);

  const otraReaccion = await anon(`/sections/${slug}/reactions`, {
    method: "POST",
    body: { reaction: "😂" },
  });
  assert.equal(otraReaccion.status, 200);

  const listadoReacciones = await anon(`/sections/${slug}/items`);
  const fuego = listadoReacciones.data.reactions.find((r) => r.reaction === "🔥");
  assert.equal(fuego.count, 1);
  assert.equal(fuego.reacted, true);

  const visitante = client();
  const sumaReaccion = await visitante(`/sections/${slug}/reactions`, {
    method: "POST",
    body: { reaction: "🔥" },
  });
  assert.equal(sumaReaccion.data.reactions.find((r) => r.reaction === "🔥").count, 2);
  assert.equal(sumaReaccion.data.reactions.find((r) => r.reaction === "🔥").reacted, true);

  // La cookie anónima emitida permite alternar la propia reacción.
  const quitarVisitante = await visitante(`/sections/${slug}/reactions`, {
    method: "POST",
    body: { reaction: "🔥" },
  });
  assert.equal(quitarVisitante.data.added, false);
  assert.equal(quitarVisitante.data.reactions.find((r) => r.reaction === "🔥").count, 1);

  const reaccionInvalida = await anon(`/sections/${slug}/reactions`, {
    method: "POST",
    body: { reaction: "💣" },
  });
  assert.equal(reaccionInvalida.status, 422);

  const quitarReaccion = await anon(`/sections/${slug}/reactions`, {
    method: "POST",
    body: { reaction: "🔥" },
  });
  assert.equal(quitarReaccion.status, 200);
  assert.equal(quitarReaccion.data.added, false);
  assert.equal(quitarReaccion.data.reactions.find((r) => r.reaction === "🔥").count, 0);
  assert.equal(quitarReaccion.data.reactions.find((r) => r.reaction === "🔥").reacted, false);

  // Comentarios: usuario registrado, visitante anónimo y borrado por el autor.
  const comentario = await api(`/sections/${slug}/comments`, {
    method: "POST",
    body: { body: "Comentario de prueba" },
  });
  assert.equal(comentario.status, 201);
  assert.equal(comentario.data.comment.author_name, "Bea");
  const comentarioAnon = await visitante(`/sections/${slug}/comments`, {
    method: "POST",
    body: { body: "Hola desde el anonimato" },
  });
  assert.equal(comentarioAnon.status, 201);
  const listaComentarios = await anon(`/sections/${slug}/comments`);
  assert.equal(listaComentarios.status, 200);
  assert.equal(listaComentarios.data.comments.length, 2);
  const borrarComentario = await api(`/comments/${comentario.data.comment.id}`, { method: "DELETE" });
  assert.equal(borrarComentario.status, 204);

  // Solo el creador de la sección administra sus participantes.
  const otro = client();
  await otro("/auth/register", {
    method: "POST",
    body: { name: "Carlos", email: "carlos@ejemplo.com", password: "clave1234" },
  });
  const prohibido = await otro(`/items/${b.data.item.id}`, { method: "DELETE" });
  assert.equal(prohibido.status, 403);

  // El dueño edita un participante y borra otro.
  const editado = await api(`/items/${b.data.item.id}`, {
    method: "PATCH",
    body: { name: "Naruto Uzumaki", emoji: "🌀", description: "Hokage" },
  });
  assert.equal(editado.status, 200);
  assert.equal(editado.data.item.name, "Naruto Uzumaki");
  assert.equal(editado.data.item.elo, 984);

  const borrado = await api(`/items/${c.data.item.id}`, { method: "DELETE" });
  assert.equal(borrado.status, 204);

  // Panel y estadísticas.
  const stats = await api("/stats");
  assert.equal(stats.status, 200);
  assert.equal(stats.data.totals.votes, 1); // el voto de Luffy se borró junto con él
  assert.equal(stats.data.mine.sections, 1);
  assert.equal(stats.data.my_sections[0].slug, slug);

  // Ranking global de todas las secciones.
  const lbVotes = await anon("/leaderboard?sort=votes");
  assert.equal(lbVotes.status, 200);
  assert.equal(lbVotes.data.sort, "votes");
  assert.equal(lbVotes.data.items.length, 2);
  assert.equal(lbVotes.data.items[0].total_duels, 2);
  assert.equal(lbVotes.data.items[1].total_duels, 1);
  assert.equal(lbVotes.data.items[0].name, "Goku");
  const lbElo = await anon("/leaderboard?sort=elo");
  assert.equal(lbElo.status, 200);
  assert.equal(lbElo.data.sort, "elo");
  assert.ok(lbElo.data.items[0].elo >= lbElo.data.items[1].elo);

  // Borrar la sección elimina todo en cascada.
  const del = await api(`/sections/${slug}`, { method: "DELETE" });
  assert.equal(del.status, 204);
  const vacio = await anon(`/sections/${slug}/items`);
  assert.equal(vacio.status, 404);
  const totales = await anon("/sections");
  assert.deepEqual(totales.data.totals, { sections: 0, items: 0, votes: 0 });
});
