/**
 * Duelo 1v1 — API sobre Cloudflare Workers + D1
 *
 * Rutas:
 *   GET    /api/health
 *   POST   /api/auth/register        POST /api/auth/login      POST /api/auth/logout   GET /api/auth/me
 *   GET    /api/sections             POST /api/sections
 *   GET    /api/sections/:slug       PATCH /api/sections/:slug DELETE /api/sections/:slug
 *   GET    /api/sections/:slug/items POST /api/sections/:slug/items
 *   POST   /api/sections/:slug/reactions (alterna una reacción con emoji)
 *   GET    /api/sections/:slug/comments
 *   POST   /api/sections/:slug/comments
 *   DELETE /api/comments/:id
 *   GET    /api/sections/:slug/duel
 *   POST   /api/sections/:slug/vote
 *   GET    /api/leaderboard
 *   PATCH  /api/items/:id            DELETE /api/items/:id
 *   GET    /api/stats                (requiere sesión)
 */

const enc = new TextEncoder();
const dec = new TextDecoder();

const SESSION_COOKIE = "duelo_session";
const VOTER_COOKIE = "duelo_voter";
const SESSION_MAX_AGE = 7 * 24 * 3600; // 7 días
const TOKEN_TTL_SECONDS = SESSION_MAX_AGE;
const PBKDF2_ITERATIONS = 50000;
const ELO_K = 32;
const SECRET_FALLBACK = "dev-secret-solo-para-local";
const ALLOWED_IMAGE_PREFIX = "/img/";
const ALLOWED_REACTIONS = ["👍", "❤️", "🔥", "😂", "😮", "🤔"];

class HttpError extends Error {
  constructor(status, detail) {
    super(detail);
    this.status = status;
  }
}

// ---------------------------------------------------------------------------
// Utilidades generales
// ---------------------------------------------------------------------------

function jsonResponse(data, status = 200, cookies = []) {
  const headers = new Headers({
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  for (const cookie of cookies) headers.append("Set-Cookie", cookie);
  if (status === 204 || data === undefined) {
    return new Response(null, { status, headers });
  }
  return new Response(JSON.stringify(data), { status, headers });
}

function respond(result = {}) {
  return jsonResponse(result.body, result.status || 200, result.cookies || []);
}

function parseCookies(header) {
  const out = {};
  if (!header) return out;
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const value = part.slice(idx + 1).trim();
    if (key) out[key] = decodeURIComponent(value);
  }
  return out;
}

function isHttps(request) {
  return new URL(request.url).protocol === "https:";
}

function likePattern(q) {
  return "%" + q.replace(/[\\%_]/g, "\\$&") + "%";
}

function slugify(text) {
  return (
    text
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "seccion"
  );
}

async function readJson(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    throw new HttpError(400, "El cuerpo de la petición debe ser JSON válido");
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new HttpError(400, "El cuerpo de la petición debe ser un objeto JSON");
  }
  return body;
}

// ---------------------------------------------------------------------------
// Validaciones
// ---------------------------------------------------------------------------

function requireString(body, field, label, min, max) {
  const value = body[field];
  if (typeof value !== "string") throw new HttpError(422, `${label} es obligatorio`);
  const clean = value.trim();
  if (clean.length < min) {
    throw new HttpError(422, `${label} debe tener al menos ${min} caracteres`);
  }
  if (clean.length > max) {
    throw new HttpError(422, `${label} no puede superar los ${max} caracteres`);
  }
  return clean;
}

function optionalString(body, field, label, max) {
  const value = body[field];
  if (value === undefined || value === null) return undefined;
  if (typeof value !== "string") throw new HttpError(422, `${label} no es válido`);
  const clean = value.trim();
  if (clean.length > max) {
    throw new HttpError(422, `${label} no puede superar los ${max} caracteres`);
  }
  return clean;
}

function validateItemInput(body, partial) {
  const data = {};
  if (!partial || body.name !== undefined) {
    data.name = requireString(body, "name", "El nombre", 2, 60);
  }
  if (!partial || body.emoji !== undefined) {
    const emoji = optionalString(body, "emoji", "El emoji", 20);
    data.emoji = emoji ? emoji : null;
  }
  if (!partial || body.description !== undefined) {
    const desc = optionalString(body, "description", "La descripción", 200);
    data.description = desc ? desc : null;
  }
  if (!partial || body.image_url !== undefined) {
    const img = optionalString(body, "image_url", "La URL de la imagen", 500);
    if (img && !/^https?:\/\//i.test(img) && !img.startsWith(ALLOWED_IMAGE_PREFIX)) {
      throw new HttpError(
        422,
        "La imagen debe ser una URL que empiece con http(s):// o una ruta /img/",
      );
    }
    data.image_url = img ? img : null;
  }
  return data;
}

// ---------------------------------------------------------------------------
// Contraseñas (PBKDF2-SHA256) y tokens (JWT HS256) con WebCrypto
// ---------------------------------------------------------------------------

function toB64(bytes) {
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
}

function fromB64(b64) {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function toB64Url(bytes) {
  return toB64(bytes).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromB64Url(value) {
  let s = value.replace(/-/g, "+").replace(/_/g, "/");
  while (s.length % 4) s += "=";
  return fromB64(s);
}

async function pbkdf2(password, salt, iterations) {
  const material = await crypto.subtle.importKey(
    "raw",
    enc.encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations, hash: "SHA-256" },
    material,
    256,
  );
  return new Uint8Array(bits);
}

async function hashPassword(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const hash = await pbkdf2(password, salt, PBKDF2_ITERATIONS);
  return `pbkdf2$${PBKDF2_ITERATIONS}$${toB64(salt)}$${toB64(hash)}`;
}

async function verifyPassword(password, stored) {
  try {
    const [scheme, iterStr, saltB64, hashB64] = stored.split("$");
    if (scheme !== "pbkdf2") return false;
    const iterations = parseInt(iterStr, 10);
    if (!Number.isFinite(iterations) || iterations < 1) return false;
    const salt = fromB64(saltB64);
    const expected = fromB64(hashB64);
    const actual = await pbkdf2(password, salt, iterations);
    if (actual.length !== expected.length) return false;
    let diff = 0;
    for (let i = 0; i < actual.length; i++) diff |= actual[i] ^ expected[i];
    return diff === 0;
  } catch {
    return false;
  }
}

function getSecret(env) {
  return env.SECRET_KEY || SECRET_FALLBACK;
}

async function hmacKey(env) {
  return crypto.subtle.importKey(
    "raw",
    enc.encode(getSecret(env)),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

async function signToken(payload, env) {
  const now = Math.floor(Date.now() / 1000);
  const header = toB64Url(enc.encode(JSON.stringify({ alg: "HS256", typ: "JWT" })));
  const body = toB64Url(
    enc.encode(JSON.stringify({ ...payload, iat: now, exp: now + TOKEN_TTL_SECONDS })),
  );
  const data = `${header}.${body}`;
  const sig = await crypto.subtle.sign("HMAC", await hmacKey(env), enc.encode(data));
  return `${data}.${toB64Url(new Uint8Array(sig))}`;
}

async function verifyToken(token, env) {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const data = `${parts[0]}.${parts[1]}`;
    const ok = await crypto.subtle.verify(
      "HMAC",
      await hmacKey(env),
      fromB64Url(parts[2]),
      enc.encode(data),
    );
    if (!ok) return null;
    const payload = JSON.parse(dec.decode(fromB64Url(parts[1])));
    if (!payload.exp || payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}

function sessionCookie(token, request, maxAge = SESSION_MAX_AGE) {
  const secure = isHttps(request) ? "; Secure" : "";
  return `${SESSION_COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure}`;
}

function clearSessionCookie(request) {
  return sessionCookie("", request, 0);
}

function voterCookie(token, request) {
  const secure = isHttps(request) ? "; Secure" : "";
  return `${VOTER_COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=31536000${secure}`;
}

async function getAuthUser(request, env) {
  const cookies = parseCookies(request.headers.get("Cookie") || "");
  let token = cookies[SESSION_COOKIE];
  const authHeader = request.headers.get("Authorization") || "";
  if (/^Bearer\s+/i.test(authHeader)) token = authHeader.replace(/^Bearer\s+/i, "").trim();
  if (!token) return null;
  const payload = await verifyToken(token, env);
  if (!payload || !payload.sub) return null;
  const user = await env.DB.prepare(
    "SELECT id, name, email, created_at FROM users WHERE id = ?",
  )
    .bind(payload.sub)
    .first();
  return user || null;
}

async function requireUser(request, env) {
  const user = await getAuthUser(request, env);
  if (!user) throw new HttpError(401, "Inicia sesión para continuar");
  return user;
}

// ---------------------------------------------------------------------------
// Autenticación
// ---------------------------------------------------------------------------

async function register({ request, env }) {
  const body = await readJson(request);
  const name = requireString(body, "name", "El nombre", 2, 40);
  const email = requireString(body, "email", "El correo", 3, 254).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    throw new HttpError(422, "El correo electrónico no es válido");
  }
  const password = body.password;
  if (typeof password !== "string" || password.length < 8) {
    throw new HttpError(422, "La contraseña debe tener al menos 8 caracteres");
  }
  if (password.length > 128) {
    throw new HttpError(422, "La contraseña es demasiado larga");
  }
  if (!/\p{L}/u.test(password) || !/\d/.test(password)) {
    throw new HttpError(422, "La contraseña debe incluir al menos una letra y un número");
  }
  const existing = await env.DB.prepare("SELECT id FROM users WHERE email = ?")
    .bind(email)
    .first();
  if (existing) throw new HttpError(409, "Ya existe una cuenta con ese correo");

  const passwordHash = await hashPassword(password);
  const user = await env.DB.prepare(
    "INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?) RETURNING id, name, email, created_at",
  )
    .bind(name, email, passwordHash)
    .first();
  const token = await signToken({ sub: String(user.id) }, env);
  return {
    status: 201,
    body: { user },
    cookies: [sessionCookie(token, request)],
  };
}

async function login({ request, env }) {
  const body = await readJson(request);
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";
  if (!email || !password) {
    throw new HttpError(422, "Correo y contraseña son obligatorios");
  }
  const row = await env.DB.prepare(
    "SELECT id, name, email, password_hash, created_at FROM users WHERE email = ?",
  )
    .bind(email)
    .first();
  const valid = row ? await verifyPassword(password, row.password_hash) : false;
  if (!row || !valid) throw new HttpError(401, "Correo o contraseña incorrectos");
  const token = await signToken({ sub: String(row.id) }, env);
  return {
    body: { user: { id: row.id, name: row.name, email: row.email, created_at: row.created_at } },
    cookies: [sessionCookie(token, request)],
  };
}

function logout({ request }) {
  return {
    body: { detail: "Sesión cerrada" },
    cookies: [clearSessionCookie(request)],
  };
}

async function me({ request, env }) {
  const user = await requireUser(request, env);
  return { body: { user } };
}

// ---------------------------------------------------------------------------
// Secciones
// ---------------------------------------------------------------------------

const SECTION_FIELDS = `
  s.id, s.slug, s.name, s.emoji, s.description, s.created_by, s.created_at, s.updated_at,
  COALESCE(u.name, 'Comunidad') AS creator_name,
  (SELECT COUNT(*) FROM items i WHERE i.section_id = s.id) AS item_count,
  (SELECT COUNT(*) FROM votes v WHERE v.section_id = s.id) AS vote_count,
  (SELECT COUNT(*) FROM section_reactions r WHERE r.section_id = s.id) AS reaction_count
`;

async function getSectionBySlug(env, slug) {
  const section = await env.DB.prepare(
    `SELECT ${SECTION_FIELDS}
     FROM sections s LEFT JOIN users u ON u.id = s.created_by
     WHERE s.slug = ?`,
  )
    .bind(slug)
    .first();
  if (!section) throw new HttpError(404, "Sección no encontrada");
  return section;
}

async function listSections({ env, url }) {
  const q = (url.searchParams.get("q") || "").trim().slice(0, 80);
  let sql = `
    SELECT ${SECTION_FIELDS},
      (SELECT i.name FROM items i WHERE i.section_id = s.id ORDER BY i.elo DESC, i.wins DESC, i.name ASC LIMIT 1) AS top_name,
      (SELECT i.emoji FROM items i WHERE i.section_id = s.id ORDER BY i.elo DESC, i.wins DESC, i.name ASC LIMIT 1) AS top_emoji,
      (SELECT i.elo FROM items i WHERE i.section_id = s.id ORDER BY i.elo DESC, i.wins DESC, i.name ASC LIMIT 1) AS top_elo
    FROM sections s LEFT JOIN users u ON u.id = s.created_by`;
  const binds = [];
  if (q) {
    sql +=
      " WHERE (s.name LIKE ? ESCAPE '\\' OR s.description LIKE ? ESCAPE '\\')";
    const pattern = likePattern(q);
    binds.push(pattern, pattern);
  }
  sql += " ORDER BY vote_count DESC, item_count DESC, s.name ASC";
  const { results } = await env.DB.prepare(sql).bind(...binds).all();
  const totals = await env.DB.prepare(
    `SELECT
       (SELECT COUNT(*) FROM sections) AS sections,
       (SELECT COUNT(*) FROM items) AS items,
       (SELECT COUNT(*) FROM votes) AS votes`,
  ).first();
  return { body: { sections: results, totals } };
}

async function getSection({ env, slug }) {
  const section = await getSectionBySlug(env, slug);
  return { body: { section } };
}

async function createSection({ request, env }) {
  const user = await requireUser(request, env);
  const body = await readJson(request);
  const name = requireString(body, "name", "El nombre", 3, 60);
  const emojiRaw = optionalString(body, "emoji", "El emoji", 20);
  const emoji = emojiRaw ? emojiRaw : "";
  const description = optionalString(body, "description", "La descripción", 200) || "";

  const duplicate = await env.DB.prepare(
    "SELECT id FROM sections WHERE name = ?",
  )
    .bind(name)
    .first();
  if (duplicate) throw new HttpError(409, "Ya existe una sección con ese nombre");

  const base = slugify(name);
  let slug = base;
  let n = 2;
  while (
    await env.DB.prepare("SELECT 1 FROM sections WHERE slug = ?").bind(slug).first()
  ) {
    slug = `${base}-${n++}`;
  }

  const row = await env.DB.prepare(
    "INSERT INTO sections (slug, name, emoji, description, created_by) VALUES (?, ?, ?, ?, ?) RETURNING id",
  )
    .bind(slug, name, emoji, description, user.id)
    .first();
  const section = await getSectionBySlug(env, slug);
  void row;
  return { status: 201, body: { section } };
}

async function updateSection({ request, env, slug }) {
  const user = await requireUser(request, env);
  const section = await getSectionBySlug(env, slug);
  if (section.created_by !== user.id) {
    throw new HttpError(403, "Solo quien creó la sección puede editarla");
  }
  const body = await readJson(request);
  const data = {};
  if (body.name !== undefined) data.name = requireString(body, "name", "El nombre", 3, 60);
  if (body.emoji !== undefined) {
    const emoji = optionalString(body, "emoji", "El emoji", 20);
    data.emoji = emoji ? emoji : "";
  }
  if (body.description !== undefined) {
    data.description = optionalString(body, "description", "La descripción", 200) || "";
  }
  const fields = Object.keys(data);
  if (!fields.length) throw new HttpError(422, "No enviaste ningún cambio");
  if (data.name) {
    const duplicate = await env.DB.prepare(
      "SELECT id FROM sections WHERE name = ? AND id != ?",
    )
      .bind(data.name, section.id)
      .first();
    if (duplicate) throw new HttpError(409, "Ya existe una sección con ese nombre");
  }
  const sets = fields.map((field) => `${field} = ?`).join(", ");
  await env.DB.prepare(
    `UPDATE sections SET ${sets}, updated_at = datetime('now') WHERE id = ?`,
  )
    .bind(...fields.map((field) => data[field]), section.id)
    .run();
  const updated = await getSectionBySlug(env, section.slug);
  return { body: { section: updated } };
}

async function deleteSection({ request, env, slug }) {
  const user = await requireUser(request, env);
  const section = await getSectionBySlug(env, slug);
  if (section.created_by !== user.id) {
    throw new HttpError(403, "Solo quien creó la sección puede eliminarla");
  }
  await env.DB.batch([
    env.DB.prepare("DELETE FROM section_reactions WHERE section_id = ?").bind(section.id),
    env.DB.prepare("DELETE FROM votes WHERE section_id = ?").bind(section.id),
    env.DB.prepare("DELETE FROM items WHERE section_id = ?").bind(section.id),
    env.DB.prepare("DELETE FROM sections WHERE id = ?").bind(section.id),
  ]);
  return { status: 204 };
}

// ---------------------------------------------------------------------------
// Reacciones por sección
// ---------------------------------------------------------------------------

function voterTokenFrom(request) {
  const cookies = parseCookies(request.headers.get("Cookie") || "");
  return cookies[VOTER_COOKIE] || null;
}

function formatReactions(rows) {
  const byReaction = new Map();
  for (const row of rows || []) byReaction.set(row.reaction, row);
  return ALLOWED_REACTIONS.map((reaction) => {
    const row = byReaction.get(reaction);
    return {
      reaction,
      count: Number(row?.count || 0),
      reacted: Boolean(Number(row?.reacted || 0)),
    };
  });
}

async function getSectionReactions(env, sectionId, voterToken) {
  const { results } = await env.DB.prepare(
    `SELECT reaction, COUNT(*) AS count,
            MAX(CASE WHEN reactor_token = ? THEN 1 ELSE 0 END) AS reacted
     FROM section_reactions
     WHERE section_id = ?
     GROUP BY reaction`,
  )
    .bind(voterToken || "__sin_token__", sectionId)
    .all();
  return formatReactions(results);
}

async function toggleReaction({ request, env, slug }) {
  const section = await getSectionBySlug(env, slug);
  const body = await readJson(request);
  const reaction = typeof body.reaction === "string" ? body.reaction.trim() : "";
  if (!ALLOWED_REACTIONS.includes(reaction)) {
    throw new HttpError(422, "Esa reacción no está disponible");
  }
  let voterToken = voterTokenFrom(request);
  const newCookies = [];
  if (!voterToken) {
    voterToken = crypto.randomUUID();
    newCookies.push(voterCookie(voterToken, request));
  }
  const user = await getAuthUser(request, env);
  const existing = await env.DB.prepare(
    "SELECT id FROM section_reactions WHERE section_id = ? AND reaction = ? AND reactor_token = ?",
  )
    .bind(section.id, reaction, voterToken)
    .first();
  if (existing) {
    await env.DB.prepare("DELETE FROM section_reactions WHERE id = ?").bind(existing.id).run();
  } else {
    await env.DB.prepare(
      "INSERT INTO section_reactions (section_id, reaction, user_id, reactor_token) VALUES (?, ?, ?, ?)",
    )
      .bind(section.id, reaction, user ? user.id : null, voterToken)
      .run();
  }
  const reactions = await getSectionReactions(env, section.id, voterToken);
  return { body: { reactions, added: !existing }, cookies: newCookies };
}

// ---------------------------------------------------------------------------
// Comentarios por sección
// ---------------------------------------------------------------------------

async function listComments({ env, slug }) {
  const section = await getSectionBySlug(env, slug);
  const { results } = await env.DB.prepare(
    `SELECT id, section_id, user_id, author_name, body, created_at
     FROM section_comments
     WHERE section_id = ?
     ORDER BY id DESC
     LIMIT 60`,
  )
    .bind(section.id)
    .all();
  return { body: { comments: results } };
}

async function createComment({ request, env, slug }) {
  const section = await getSectionBySlug(env, slug);
  const body = await readJson(request);
  const text = requireString(body, "body", "El comentario", 1, 400);
  const user = await getAuthUser(request, env);
  const rawAuthor = optionalString(body, "author_name", "El nombre", 32);
  const authorName = user ? user.name : rawAuthor || "Anónimo";

  const inserted = await env.DB.prepare(
    `INSERT INTO section_comments (section_id, user_id, author_name, body)
     VALUES (?, ?, ?, ?)
     RETURNING id, section_id, user_id, author_name, body, created_at`,
  )
    .bind(section.id, user ? user.id : null, authorName, text)
    .first();
  return { status: 201, body: { comment: inserted } };
}

async function deleteComment({ request, env, id }) {
  const user = await requireUser(request, env);
  const comment = await env.DB.prepare(
    `SELECT c.id, c.user_id, s.created_by AS section_owner
     FROM section_comments c
     JOIN sections s ON s.id = c.section_id
     WHERE c.id = ?`,
  )
    .bind(id)
    .first();
  if (!comment) throw new HttpError(404, "Comentario no encontrado");
  if (comment.user_id !== user.id && comment.section_owner !== user.id) {
    throw new HttpError(403, "No puedes eliminar este comentario");
  }
  await env.DB.prepare("DELETE FROM section_comments WHERE id = ?").bind(id).run();
  return { status: 204 };
}

// ---------------------------------------------------------------------------
// Participantes (items)
// ---------------------------------------------------------------------------

const ITEM_COLUMNS =
  "id, section_id, name, emoji, image_url, description, elo, wins, losses, created_by, created_at";

async function listItems({ request, env, slug, url }) {
  const section = await getSectionBySlug(env, slug);
  const q = (url.searchParams.get("q") || "").trim().slice(0, 80);
  let sql = `SELECT ${ITEM_COLUMNS} FROM items WHERE section_id = ?`;
  const binds = [section.id];
  if (q) {
    sql += " AND (name LIKE ? ESCAPE '\\' OR COALESCE(description, '') LIKE ? ESCAPE '\\')";
    const pattern = likePattern(q);
    binds.push(pattern, pattern);
  }
  sql += " ORDER BY elo DESC, wins DESC, name ASC";
  const { results } = await env.DB.prepare(sql).bind(...binds).all();
  const reactions = await getSectionReactions(env, section.id, voterTokenFrom(request));
  return { body: { section, items: results, reactions } };
}

async function createItem({ request, env, slug }) {
  const user = await requireUser(request, env);
  const section = await getSectionBySlug(env, slug);
  const body = await readJson(request);
  const data = validateItemInput(body, false);
  const duplicate = await env.DB.prepare(
    "SELECT id FROM items WHERE section_id = ? AND name = ?",
  )
    .bind(section.id, data.name)
    .first();
  if (duplicate) {
    throw new HttpError(409, `Ya existe un participante llamado "${data.name}" en esta sección`);
  }
  const item = await env.DB.prepare(
    `INSERT INTO items (section_id, name, emoji, image_url, description, created_by)
     VALUES (?, ?, ?, ?, ?, ?) RETURNING ${ITEM_COLUMNS}`,
  )
    .bind(
      section.id,
      data.name,
      data.emoji ?? null,
      data.image_url ?? null,
      data.description ?? null,
      user.id,
    )
    .first();
  return { status: 201, body: { item } };
}

async function getItemWithSection(env, id) {
  const item = await env.DB.prepare(
    `SELECT i.*, s.created_by AS section_created_by
     FROM items i JOIN sections s ON s.id = i.section_id
     WHERE i.id = ?`,
  )
    .bind(id)
    .first();
  if (!item) throw new HttpError(404, "Participante no encontrado");
  return item;
}

function canManageItem(user, item) {
  return Boolean(
    user && (item.created_by === user.id || item.section_created_by === user.id),
  );
}

async function updateItem({ request, env, id }) {
  const user = await requireUser(request, env);
  const item = await getItemWithSection(env, id);
  if (!canManageItem(user, item)) {
    throw new HttpError(403, "No tienes permiso para editar este participante");
  }
  const body = await readJson(request);
  const data = validateItemInput(body, true);
  const fields = Object.keys(data);
  if (!fields.length) throw new HttpError(422, "No enviaste ningún cambio");
  if (data.name !== undefined) {
    const duplicate = await env.DB.prepare(
      "SELECT id FROM items WHERE section_id = ? AND name = ? AND id != ?",
    )
      .bind(item.section_id, data.name, id)
      .first();
    if (duplicate) {
      throw new HttpError(409, `Ya existe un participante llamado "${data.name}" en esta sección`);
    }
  }
  const sets = fields.map((field) => `${field} = ?`).join(", ");
  const row = await env.DB.prepare(
    `UPDATE items SET ${sets}, updated_at = datetime('now') WHERE id = ? RETURNING ${ITEM_COLUMNS}`,
  )
    .bind(...fields.map((field) => data[field]), id)
    .first();
  return { body: { item: row } };
}

async function deleteItem({ request, env, id }) {
  const user = await requireUser(request, env);
  const item = await getItemWithSection(env, id);
  if (!canManageItem(user, item)) {
    throw new HttpError(403, "No tienes permiso para eliminar este participante");
  }
  await env.DB.batch([
    env.DB.prepare("DELETE FROM votes WHERE winner_id = ? OR loser_id = ?").bind(id, id),
    env.DB.prepare("DELETE FROM items WHERE id = ?").bind(id),
  ]);
  return { status: 204 };
}

// ---------------------------------------------------------------------------
// Duelos y votos
// ---------------------------------------------------------------------------

async function nextDuel({ env, slug }) {
  const section = await getSectionBySlug(env, slug);
  const { results } = await env.DB.prepare(
    `SELECT ${ITEM_COLUMNS} FROM items WHERE section_id = ? ORDER BY RANDOM() LIMIT 2`,
  )
    .bind(section.id)
    .all();
  if (results.length < 2) {
    throw new HttpError(
      404,
      "Esta sección necesita al menos 2 participantes para empezar a votar",
    );
  }
  return { body: { left: results[0], right: results[1] } };
}

async function castVote({ request, env, slug }) {
  const section = await getSectionBySlug(env, slug);
  const body = await readJson(request);
  const winnerId = Number(body.winner_id);
  const loserId = Number(body.loser_id);
  if (!Number.isInteger(winnerId) || !Number.isInteger(loserId)) {
    throw new HttpError(422, "Faltan los participantes del duelo");
  }
  if (winnerId === loserId) {
    throw new HttpError(422, "No puedes votar por el mismo participante");
  }
  const { results } = await env.DB.prepare(
    `SELECT ${ITEM_COLUMNS} FROM items WHERE section_id = ? AND id IN (?, ?)`,
  )
    .bind(section.id, winnerId, loserId)
    .all();
  const winner = results.find((row) => row.id === winnerId);
  const loser = results.find((row) => row.id === loserId);
  if (!winner || !loser) {
    throw new HttpError(404, "Uno de los participantes no existe en esta sección");
  }

  // Elo: cero suma. El ganador gana exactamente lo que el perdedor pierde.
  const expected = 1 / (1 + 10 ** ((loser.elo - winner.elo) / 400));
  const delta = ELO_K * (1 - expected);
  const winnerElo = Math.round((winner.elo + delta) * 100) / 100;
  const loserElo = Math.round((loser.elo - delta) * 100) / 100;

  const user = await getAuthUser(request, env);
  const cookies = parseCookies(request.headers.get("Cookie") || "");
  let voterToken = cookies[VOTER_COOKIE];
  const newCookies = [];
  if (!voterToken) {
    voterToken = crypto.randomUUID();
    newCookies.push(voterCookie(voterToken, request));
  }

  await env.DB.batch([
    env.DB.prepare(
      "UPDATE items SET elo = ?, wins = wins + 1, updated_at = datetime('now') WHERE id = ?",
    ).bind(winnerElo, winnerId),
    env.DB.prepare(
      "UPDATE items SET elo = ?, losses = losses + 1, updated_at = datetime('now') WHERE id = ?",
    ).bind(loserElo, loserId),
    env.DB.prepare(
      "INSERT INTO votes (section_id, winner_id, loser_id, user_id, voter_token) VALUES (?, ?, ?, ?, ?)",
    ).bind(section.id, winnerId, loserId, user ? user.id : null, voterToken),
  ]);

  const { results: ranking } = await env.DB.prepare(
    `SELECT ${ITEM_COLUMNS} FROM items WHERE section_id = ? ORDER BY elo DESC, wins DESC, name ASC`,
  )
    .bind(section.id)
    .all();
  const newWinner = ranking.find((row) => row.id === winnerId);
  const newLoser = ranking.find((row) => row.id === loserId);

  const record = await env.DB.prepare(
    `SELECT
        COUNT(*) AS total,
        COALESCE(SUM(CASE WHEN winner_id = ? THEN 1 ELSE 0 END), 0) AS winner_votes
     FROM votes
     WHERE section_id = ?
       AND ((winner_id = ? AND loser_id = ?) OR (winner_id = ? AND loser_id = ?))`,
  )
    .bind(winnerId, section.id, winnerId, loserId, loserId, winnerId)
    .first();
  const total = record.total || 1;
  const winnerVotes = record.winner_votes || 0;

  return {
    body: {
      winner: newWinner,
      loser: newLoser,
      winner_delta: Math.round((newWinner.elo - winner.elo) * 100) / 100,
      record: {
        winner_id: winnerId,
        loser_id: loserId,
        winner_votes: winnerVotes,
        loser_votes: total - winnerVotes,
        total,
        winner_percent: Math.round((winnerVotes / total) * 100),
      },
      ranking,
    },
    cookies: newCookies,
  };
}

// ---------------------------------------------------------------------------
// Ranking global (todas las secciones)
// ---------------------------------------------------------------------------

async function getLeaderboard({ env, url }) {
  const sortParam = (url.searchParams.get("sort") || "votes").toLowerCase();
  const limitRaw = parseInt(url.searchParams.get("limit") || "100", 10);
  const limit = Number.isFinite(limitRaw) ? Math.min(Math.max(limitRaw, 1), 200) : 100;
  const orderBy =
    sortParam === "elo"
      ? "i.elo DESC, i.wins DESC, i.name ASC"
      : "(i.wins + i.losses) DESC, i.wins DESC, i.elo DESC, i.name ASC";
  const { results } = await env.DB.prepare(
    `SELECT i.id, i.section_id, i.name, i.emoji, i.image_url, i.description,
            i.elo, i.wins, i.losses,
            (i.wins + i.losses) AS total_duels,
            s.slug AS section_slug, s.name AS section_name, s.emoji AS section_emoji
     FROM items i
     JOIN sections s ON s.id = i.section_id
     ORDER BY ${orderBy}
     LIMIT ?`,
  )
    .bind(limit)
    .all();
  return {
    body: {
      sort: sortParam === "elo" ? "elo" : "votes",
      items: results,
    },
  };
}

// ---------------------------------------------------------------------------
// Estadísticas del panel
// ---------------------------------------------------------------------------

async function getStats({ request, env }) {
  const user = await requireUser(request, env);
  const totals = await env.DB.prepare(
    `SELECT
       (SELECT COUNT(*) FROM sections) AS sections,
       (SELECT COUNT(*) FROM items) AS items,
       (SELECT COUNT(*) FROM votes) AS votes`,
  ).first();
  const mine = await env.DB.prepare(
    `SELECT
       (SELECT COUNT(*) FROM sections WHERE created_by = ?) AS sections,
       (SELECT COUNT(*) FROM items WHERE created_by = ?) AS items,
       (SELECT COUNT(*) FROM votes WHERE user_id = ?) AS votes`,
  )
    .bind(user.id, user.id, user.id)
    .first();
  const { results: mySections } = await env.DB.prepare(
    `SELECT s.slug, s.name, s.emoji,
       (SELECT COUNT(*) FROM items i WHERE i.section_id = s.id) AS item_count,
       (SELECT COUNT(*) FROM votes v WHERE v.section_id = s.id) AS vote_count
     FROM sections s WHERE s.created_by = ? ORDER BY s.created_at DESC`,
  )
    .bind(user.id)
    .all();
  const favorite = await env.DB.prepare(
    `SELECT i.id, i.name, i.emoji, i.image_url, i.elo, s.slug AS section_slug, s.name AS section_name,
            COUNT(*) AS times
     FROM votes v
     JOIN items i ON i.id = v.winner_id
     JOIN sections s ON s.id = i.section_id
     WHERE v.user_id = ?
     GROUP BY v.winner_id
     ORDER BY times DESC, i.name ASC
     LIMIT 1`,
  )
    .bind(user.id)
    .first();
  const { results: recentVotes } = await env.DB.prepare(
    `SELECT v.id, v.created_at,
            w.name AS winner_name, w.emoji AS winner_emoji,
            l.name AS loser_name, l.emoji AS loser_emoji,
            s.slug AS section_slug, s.name AS section_name, s.emoji AS section_emoji
     FROM votes v
     JOIN items w ON w.id = v.winner_id
     JOIN items l ON l.id = v.loser_id
     JOIN sections s ON s.id = v.section_id
     WHERE v.user_id = ?
     ORDER BY v.id DESC
     LIMIT 8`,
  )
    .bind(user.id)
    .all();
  return {
    body: {
      totals,
      mine,
      my_sections: mySections,
      favorite: favorite || null,
      recent_votes: recentVotes,
    },
  };
}

// ---------------------------------------------------------------------------
// Router
// ---------------------------------------------------------------------------

async function handleApi(request, env) {
  const url = new URL(request.url);
  const path = url.pathname;
  const method = request.method.toUpperCase();
  try {
    if (path === "/api/health" && method === "GET") {
      return jsonResponse({ status: "ok", name: "Duelo 1v1" });
    }
    if (path === "/api/auth/register" && method === "POST") {
      return respond(await register({ request, env }));
    }
    if (path === "/api/auth/login" && method === "POST") {
      return respond(await login({ request, env }));
    }
    if (path === "/api/auth/logout" && method === "POST") {
      return respond(await logout({ request }));
    }
    if (path === "/api/auth/me" && method === "GET") {
      return respond(await me({ request, env }));
    }
    if (path === "/api/sections" && method === "GET") {
      return respond(await listSections({ env, url }));
    }
    if (path === "/api/sections" && method === "POST") {
      return respond(await createSection({ request, env }));
    }
    if (path === "/api/stats" && method === "GET") {
      return respond(await getStats({ request, env }));
    }
    if (path === "/api/leaderboard" && method === "GET") {
      return respond(await getLeaderboard({ env, url }));
    }

    let m;
    if ((m = path.match(/^\/api\/sections\/([^/]+)$/))) {
      const slug = decodeURIComponent(m[1]);
      if (method === "GET") return respond(await getSection({ env, slug }));
      if (method === "PATCH") return respond(await updateSection({ request, env, slug }));
      if (method === "DELETE") return respond(await deleteSection({ request, env, slug }));
    }
    if ((m = path.match(/^\/api\/sections\/([^/]+)\/items$/))) {
      const slug = decodeURIComponent(m[1]);
      if (method === "GET") return respond(await listItems({ request, env, slug, url }));
      if (method === "POST") return respond(await createItem({ request, env, slug }));
    }
    if ((m = path.match(/^\/api\/sections\/([^/]+)\/reactions$/)) && method === "POST") {
      return respond(await toggleReaction({ request, env, slug: decodeURIComponent(m[1]) }));
    }
    if ((m = path.match(/^\/api\/sections\/([^/]+)\/comments$/))) {
      const slug = decodeURIComponent(m[1]);
      if (method === "GET") return respond(await listComments({ env, slug }));
      if (method === "POST") return respond(await createComment({ request, env, slug }));
    }
    if ((m = path.match(/^\/api\/comments\/(\d+)$/)) && method === "DELETE") {
      return respond(await deleteComment({ request, env, id: parseInt(m[1], 10) }));
    }
    if ((m = path.match(/^\/api\/sections\/([^/]+)\/duel$/)) && method === "GET") {
      return respond(await nextDuel({ env, slug: decodeURIComponent(m[1]) }));
    }
    if ((m = path.match(/^\/api\/sections\/([^/]+)\/vote$/)) && method === "POST") {
      return respond(await castVote({ request, env, slug: decodeURIComponent(m[1]) }));
    }
    if ((m = path.match(/^\/api\/items\/(\d+)$/))) {
      const id = parseInt(m[1], 10);
      if (method === "PATCH") return respond(await updateItem({ request, env, id }));
      if (method === "DELETE") return respond(await deleteItem({ request, env, id }));
    }
    throw new HttpError(404, "Ruta no encontrada");
  } catch (err) {
    if (err instanceof HttpError) {
      return jsonResponse({ detail: localizeDetail(err.message, request) }, err.status);
    }
    const message = String((err && err.message) || err);
    if (/UNIQUE constraint failed/i.test(message)) {
      return jsonResponse({ detail: localizeDetail("Ese valor ya existe", request) }, 409);
    }
    console.error("API error:", err);
    return jsonResponse({ detail: localizeDetail("Error interno del servidor", request) }, 500);
  }
}

// ---------------------------------------------------------------------------
// Mensajes de error en inglés (según cabecera Accept-Language)
// ---------------------------------------------------------------------------

const EN_LABELS = {
  "El nombre": "Name",
  "El emoji": "Emoji",
  "La descripción": "Description",
  "La URL de la imagen": "Image URL",
  "El correo": "Email",
  "El comentario": "Comment",
};

const EN_DETAILS = {
  "El cuerpo de la petición debe ser JSON válido": "The request body must be valid JSON",
  "El cuerpo de la petición debe ser un objeto JSON": "The request body must be a JSON object",
  "Inicia sesión para continuar": "Log in to continue",
  "El correo electrónico no es válido": "The email address is not valid",
  "La contraseña debe tener al menos 8 caracteres": "The password must be at least 8 characters long",
  "La contraseña es demasiado larga": "The password is too long",
  "La contraseña debe incluir al menos una letra y un número": "The password must include at least one letter and one number",
  "Ya existe una cuenta con ese correo": "An account with that email already exists",
  "Correo y contraseña son obligatorios": "Email and password are required",
  "Correo o contraseña incorrectos": "Incorrect email or password",
  "Sesión cerrada": "Logged out",
  "Sección no encontrada": "Section not found",
  "Ya existe una sección con ese nombre": "A section with that name already exists",
  "Solo quien creó la sección puede editarla": "Only the section's creator can edit it",
  "Solo quien creó la sección puede eliminarla": "Only the section's creator can delete it",
  "No enviaste ningún cambio": "You did not send any changes",
  "Esa reacción no está disponible": "That reaction is not available",
  "Comentario no encontrado": "Comment not found",
  "No puedes eliminar este comentario": "You cannot delete this comment",
  "Participante no encontrado": "Contestant not found",
  "No tienes permiso para editar este participante": "You do not have permission to edit this contestant",
  "No tienes permiso para eliminar este participante": "You do not have permission to delete this contestant",
  "La imagen debe ser una URL que empiece con http(s):// o una ruta /img/": "The image must be a URL starting with http(s):// or an /img/ path",
  "Faltan los participantes del duelo": "The duel contestants are missing",
  "No puedes votar por el mismo participante": "You cannot vote for the same contestant",
  "Uno de los participantes no existe en esta sección": "One of the contestants does not exist in this section",
  "Esta sección necesita al menos 2 participantes para empezar a votar": "This section needs at least 2 contestants to start voting",
  "Ruta no encontrada": "Route not found",
  "Ese valor ya existe": "That value already exists",
  "Error interno del servidor": "Internal server error",
};

function localizeDetail(detail, request) {
  const header = request.headers.get("Accept-Language") || "";
  if (!header.toLowerCase().startsWith("en")) return detail;
  if (EN_DETAILS[detail]) return EN_DETAILS[detail];
  let m;
  if ((m = detail.match(/^Ya existe un participante llamado "(.*)" en esta sección$/))) {
    return `A contestant named "${m[1]}" already exists in this section`;
  }
  if ((m = detail.match(/^(El nombre|El emoji|La descripción|La URL de la imagen|El correo|El comentario) (.+)$/))) {
    const label = EN_LABELS[m[1]];
    const rest = m[2];
    if (rest === "es obligatorio") return `${label} is required`;
    if (rest === "no es válido") return `${label} is not valid`;
    if ((m = rest.match(/^debe tener al menos (\d+) caracteres$/))) {
      return `${label} must be at least ${m[1]} characters long`;
    }
    if ((m = rest.match(/^no puede superar los (\d+) caracteres$/))) {
      return `${label} cannot exceed ${m[1]} characters`;
    }
  }
  return detail;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/")) {
      return handleApi(request, env);
    }
    // Google Search Console verifica con la URL exacta terminada en .html;
    // se sirve desde el Worker para evitar el redirect limpio de Assets.
    if (url.pathname === "/google77e113a1136fd62b.html") {
      return new Response("google-site-verification: google77e113a1136fd62b.html\n", {
        headers: { "Content-Type": "text/html; charset=utf-8" },
      });
    }
    return env.ASSETS.fetch(request);
  },
};
