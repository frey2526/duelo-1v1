# ⚔️ Duelo 1v1

**English** | [Español](#-duelo-1v1-1)

**Two options. One click. You decide.**

Duelo 1v1 is an open space where the community proposes topics, pits them against each other in pairs and votes for its favorite. Anyone can vote without creating an account, the Elo ranking reorders live while people vote, and any registered person can publish their own sections and contestants (anime, movies, food, music… whatever comes to mind).

🌐 **Live demo:** <https://duelosrandomxd.shocking-freezer-136.workers.dev>
💻 **Open source** under the MIT license.

The interface is **bilingual (Spanish / English)**: it detects the browser language automatically and includes a manual language switcher (🌐) in the header. The default theme is **Grafito (Graphite)**, a neutral dark theme with a turquoise accent.

---

## ✨ What's included

- **Random 1v1 duels** in every section: tap the option you prefer and your vote is recorded instantly.
- **Live Elo ranking**: every vote recalculates Elo (K = 32, starting Elo 1000). The ranking refreshes on its own every ~10 s, and after a vote it reorders from top to bottom with ▲▼ arrows showing how many places each contestant moved.
- **Head-to-head percentage**: after voting, you see how often each contender won in that direct matchup.
- **Account-free voting**: anonymous visitors get a `duelo_voter` cookie to associate their votes; logged-in users also add their votes to their dashboard.
- **Community-created public sections**: anyone with an account can create a section with a name, emoji and description, and add contestants.
- **Clear permissions**:
  - Whoever creates a section can edit it, delete it and manage all its contestants.
  - Whoever creates a contestant can edit and delete it (even if they don't own the section).
  - Everyone else can vote and view the ranking, without being able to modify anything.
- **Search** for sections on the home page and a contestant filter inside each section.
- **Personal dashboard** (`#/panel`): your sections, your contestants, your votes, your favorite contestant and your latest duels.
- **7 color themes** that recolor the whole page: Grafito (dark, default), Tokyo Night, Papel/Paper (light), Catppuccin, Gruvbox, Everforest and Rosé Pine. Switch them from the picker at the top or with the `T` key; the preference is saved in the browser.
- **Cursor-following glow**: a soft halo of the accent color follows the mouse smoothly (only on fine-pointer devices and respecting `prefers-reduced-motion`).
- **Emoji reactions per section** (👍 ❤️ 🔥 😂 😮 🤔): anyone can react without an account and toggle their reaction; counts update live and appear in the section and on the home cards.
- **Responsive design** with editorial typography and no frameworks or build step on the frontend.
- **Site profile photo**: `public/img/perfil.jpg` (square crop of the cover illustration; see credits) and a favicon derived from it.
- **Security**: passwords with PBKDF2-SHA256 (50,000 iterations), session with JWT HS256 in an `HttpOnly` + `SameSite=Lax` cookie (and `Secure` over HTTPS), validation of every field and server-side ownership checks.
- **Starter community sections**: migrations `0002_seed_sections.sql` through `0005_fix_images_and_sections.sql` load 17 varied topics (Fictional characters, Celebrities, Social networks, Apps, Digital platforms, Best serial killers, Best criminals, Best assassinations, Best wars, Best dictators, Anime waifus, Music, Food, Places in the world, Best movie, Best TV series, Best anime) with contestants and sample votes, all unowned; anyone with an account can add contestants and create more sections.
- **Covers with remote photos**: every starter section displays a themed image loaded directly from Wikimedia Commons (no copies stored in the project). New sections use their emoji or initial. Credits and links to each file are at `/creditos.html`.

---

## 🧱 Architecture

```
public/                 Static frontend (HTML + CSS + vanilla JS, no build)
  index.html
  creditos.html         Photo credits (bilingual)
  css/styles.css
  js/app.js             SPA + ES/EN i18n + themes
  img/                  Site profile photo and favicon
src/
  worker.js             API + Cloudflare Worker router (localized errors ES/EN)
migrations/
  0001_schema.sql       D1 schema (SQLite): users, sections, items, votes, section_reactions, comments
  0002_seed_sections.sql Starter community sections (idempotent)
  0003_seed_items.sql   Sample contestants and votes for the starter sections (idempotent)
  0004_more_items.sql   More contestants and votes
  0005_fix_images_and_sections.sql Image and section fixes
  0006_comments.sql     Comments table
tests/
  api.test.mjs          Integration tests with node:test + wrangler dev
wrangler.toml           Cloudflare Workers + D1 + Assets configuration
package.json            Development and deploy scripts
.dev.vars.example       Local variables template (copy to .dev.vars)
```

- **Backend:** Cloudflare Workers (a single `fetch`) + **Cloudflare D1** (managed SQLite).
- **Frontend:** static files served by the Worker's `ASSETS` binding with `run_worker_first = ["/api/*"]` (`/api/*` routes go to the Worker; everything else is served statically).
- **Cost:** the Cloudflare Workers + D1 free plan easily covers a ~100-user project.
- **No server to maintain:** no containers, processes or database to administer.

### Tables

| Table | Purpose |
|---|---|
| `users` | Accounts (name, unique email, password hash). |
| `sections` | Public sections/topics (unique `slug`, unique name, emoji, description, `created_by`). |
| `items` | Section contestants (`elo`, `wins`, `losses`, optional `image_url`). |
| `votes` | Each vote (`winner_id`, `loser_id`, `user_id` if logged in, anonymous `voter_token`). |
| `section_reactions` | Anonymous emoji reactions per section. |
| `comments` | Comments on sections. |

---

## 🚀 Local development

Requirements: Node.js 20+ (tested with 26) and npm.

```bash
npm install
cp .dev.vars.example .dev.vars    # set a long random SECRET_KEY
npm run db:init                   # create tables and load starter sections into local D1 (.wrangler/state)
npm run dev                       # http://localhost:8787
```

`db:init` applies the schema, the starter sections and their sample contestants/votes (unowned topics, with duels and rankings ready from the start). You can also delete `.wrangler/state` and run `npm run db:init` again to start fresh, or open `http://localhost:8787`, register and create your own topics.

> To use another port: `npx wrangler dev --port 8788`.

### Tests

```bash
npm test
```

Starts a `wrangler dev` and a temporary D1 database on a separate port, applies the schema and tests the whole flow: register/login/logout, validations, permissions, section and contestant creation, duels, Elo voting, ranking, stats and cascade deletion.

---

## ☁️ Deploying to Cloudflare (free)

Only done once. You need a free Cloudflare account.

```bash
# 1. Log in (opens the browser)
npx wrangler login

# 2. Create the D1 database
npx wrangler d1 create duelo-1v1
```

The previous command prints a `database_id`. Copy it into `wrangler.toml`, replacing the `database_id` value:

```toml
[[d1_databases]]
binding = "DB"
database_name = "duelo-1v1"
database_id = "PASTE_YOUR_DATABASE_ID_HERE"
migrations_dir = "migrations"
```

Then:

```bash
# 3. Generate a long secret key (e.g. with: openssl rand -base64 48)
npx wrangler secret put SECRET_KEY

# 4. Create the tables in the remote database
npm run db:init:remote

# 5. Deploy the Worker
npm run deploy
```

Wrangler will give you a URL like `https://duelo-1v1.<your-subdomain>.workers.dev`. Done! Whenever you change the code, run `npm run deploy` again.

> If you later want a custom domain, add a custom route in the Cloudflare dashboard or in `wrangler.toml` (`routes`) without changing any code.

### Production notes

- `SECRET_KEY` must be a long random string; session JWTs are signed with it. Locally it lives in `.dev.vars` (git-ignored).
- Session cookies are marked `Secure` automatically when the request arrives over HTTPS (i.e. always in production).
- The Workers free-plan CPU limit is enough for PBKDF2 with 50,000 iterations; to harden it, adjust `PBKDF2_ITERATIONS` in `src/worker.js`.

---

## 🔌 API

All routes return JSON and, on error, `{ "detail": "message" }`. Error messages are returned in Spanish by default, or in English when the request sends `Accept-Language: en...`.

| Method | Route | Description |
|---|---|---|
| `GET` | `/api/health` | Service status. |
| `POST` | `/api/auth/register` | `{ name, email, password }` → creates an account and logs in. |
| `POST` | `/api/auth/login` | `{ email, password }` → logs in. |
| `POST` | `/api/auth/logout` | Logs out. |
| `GET` | `/api/auth/me` | Authenticated user (401 if no session). |
| `GET` | `/api/sections?q=` | Lists sections + global totals. |
| `POST` | `/api/sections` | Creates a section `{ name, emoji?, description? }` (requires session). |
| `GET` | `/api/sections/:slug` | Section details. |
| `PATCH` | `/api/sections/:slug` | Edits a section (creator only). |
| `DELETE` | `/api/sections/:slug` | Deletes section, contestants and votes (creator only). |
| `GET` | `/api/sections/:slug/items?q=` | Contestants sorted by Elo (ranking) + section reactions. |
| `POST` | `/api/sections/:slug/items` | Adds a contestant `{ name, emoji?, description?, image_url? }` (requires session). |
| `POST` | `/api/sections/:slug/reactions` | `{ reaction }` (👍 ❤️ 🔥 😂 😮 🤔) → toggles your anonymous reaction and returns the counts. |
| `GET` | `/api/sections/:slug/comments` | Lists section comments. |
| `POST` | `/api/sections/:slug/comments` | Adds a comment (requires session). |
| `DELETE` | `/api/comments/:id` | Deletes a comment (author only). |
| `PATCH` | `/api/items/:id` | Edits a contestant (its creator or the section owner). |
| `DELETE` | `/api/items/:id` | Deletes a contestant and its votes (its creator or the section owner). |
| `GET` | `/api/sections/:slug/duel` | Returns two random contestants for a duel. |
| `POST` | `/api/sections/:slug/vote` | `{ winner_id, loser_id }` → applies Elo, returns the result and full ranking. |
| `GET` | `/api/leaderboard?sort=votes\|elo` | Overall ranking across all sections (most voted first or by Elo). |
| `GET` | `/api/stats` | Dashboard stats (requires session). |

### Elo

- Starting rating: `1000`.
- Factor `K = 32`.
- Winner's expected probability: `1 / (1 + 10^((eloLoser − eloWinner) / 400))`.
- Winner: `+ K × (1 − expected)`; the loser loses exactly the same amount (zero sum). Rounded to 2 decimals.
- Ranking tie-breaker: Elo descending, then wins, then name.

---

## 🗺️ Frontend routes

- `#/` — Home: hero, totals, search and section grid.
- `#/s/:slug` — Section: duel arena + live ranking.
- `#/panel` — Personal dashboard (requires session).
- `/creditos.html` — Photo credits.

---

## 🙏 Credits

- **Site profile photo and icon:** crop of the illustration *"Hollow Knight drinks Monster Energy"* by **Creativworld** published on Displate (<https://displate.com/displate/9314061>). The rights to the work belong to its author; it is used here as the project's profile image. If the project grows, it should be replaced with an original or licensed image.
- **Section covers:** free images hosted on Wikimedia Commons, linked directly without copying them into the project. The full list with links to each file page (author, license and source) is in [`public/creditos.html`](public/creditos.html) and on the site's `/creditos.html` page.

---

## 📄 License

MIT © 2026 Freybert Gonzaléz. See [LICENSE](LICENSE).

---
---

# ⚔️ Duelo 1v1

[English](#-duelo-1v1) | **Español**

**Dos opciones. Un clic. Tú decides.**

Duelo 1v1 es un espacio abierto donde la comunidad propone temas, los enfrenta de a dos y vota cuál prefiere. Cualquiera puede votar sin crear cuenta, el ranking Elo se reordena en vivo mientras la gente vota y cualquier persona registrada puede publicar sus propias secciones y participantes (anime, cine, comida, música… lo que se te ocurra).

🌐 **Demo en vivo:** <https://duelosrandomxd.shocking-freezer-136.workers.dev>
💻 **Código abierto** bajo licencia MIT.

La interfaz es **bilingüe (español / inglés)**: detecta automáticamente el idioma del navegador e incluye un selector manual de idioma (🌐) en la cabecera. El tema por defecto es **Grafito**, un tema oscuro neutro con acento turquesa.

---

## ✨ Qué incluye

- **Duelos 1v1 aleatorios** en cada sección: tocas la opción que prefieres y tu voto se registra al instante.
- **Ranking Elo en vivo**: cada voto recalcula el Elo (K = 32, Elo inicial 1000). El ranking se actualiza solo cada ~10 s y al votar se reordena de arriba a abajo con flechas ▲▼ que indican cuántos puestos subió o bajó cada participante.
- **Porcentaje de enfrentamiento directo**: al votar se muestra cuántas veces ganó cada uno en ese duelo cara a cara.
- **Votación sin cuenta**: los visitantes anónimos reciben una cookie `duelo_voter` para asociar sus votos; quien inicia sesión también suma sus votos a su panel.
- **Secciones públicas creadas por la comunidad**: cualquiera con cuenta puede crear una sección con nombre, emoji y descripción, y agregar participantes.
- **Permisos claros**:
  - Quien crea una sección puede editarla, eliminarla y administrar todos sus participantes.
  - Quien crea un participante puede editarlo y eliminarlo (aunque no sea dueño de la sección).
  - El resto del mundo puede votar y ver el ranking, sin poder modificar nada.
- **Buscador** de secciones en el inicio y filtro de participantes dentro de cada sección.
- **Panel personal** (`#/panel`): tus secciones, tus participantes, tus votos, tu participante favorita y tus últimos duelos.
- **7 temas de color** que recolorean toda la página: Grafito (oscuro, por defecto), Tokyo Night, Papel (claro), Catppuccin, Gruvbox, Everforest y Rosé Pine. Se cambian desde el selector de arriba o con la tecla `T`, y la preferencia queda guardada en el navegador.
- **Luz que sigue al cursor**: un halo suave del color de acento persigue el mouse con suavizado (solo en dispositivos con puntero fino y respetando `prefers-reduced-motion`).
- **Reacciones con emoji por sección** (👍 ❤️ 🔥 😂 😮 🤔): cualquiera puede reaccionar sin cuenta y alternar su reacción; los conteos se actualizan en vivo y se muestran en la sección y en las tarjetas del inicio.
- **Diseño responsive** con tipografía editorial y sin frameworks ni paso de build en el frontend.
- **Foto de perfil del sitio**: `public/img/perfil.jpg` (recorte cuadrado de la ilustración de portada; ver créditos) y favicon derivado de ella.
- **Seguridad**: contraseñas con PBKDF2-SHA256 (50 000 iteraciones), sesión con JWT HS256 en cookie `HttpOnly` + `SameSite=Lax` (y `Secure` en HTTPS), validación de todos los campos y delimitación por dueño en el servidor.
- **Secciones iniciales de la comunidad**: las migraciones `0002_seed_sections.sql` a `0005_fix_images_and_sections.sql` cargan 17 temáticas variadas (Personajes ficticios, Celebridades, Redes sociales, Aplicaciones, Plataformas digitales, Mejores asesinos en serie, Mejores criminales, Mejores asesinatos, Mejores guerras, Mejores dictadores, Waifus de anime, Música, Comida, Lugares del mundo, Mejor película, Mejor serie y Mejor anime) con participantes y votos de ejemplo, sin dueño; cualquiera con cuenta puede sumar participantes y crear más secciones.
- **Portadas con fotos remotas**: cada sección inicial muestra una imagen temática cargada directamente desde Wikimedia Commons (sin guardar copias en el proyecto). Las secciones nuevas usan su emoji o inicial. Los créditos y enlaces a cada archivo están en `/creditos.html`.

---

## 🧱 Arquitectura

```
public/                 Frontend estático (HTML + CSS + JS vanilla, sin build)
  index.html
  creditos.html         Créditos de las fotos (bilingüe)
  css/styles.css
  js/app.js             SPA + i18n ES/EN + temas
  img/                  Foto de perfil del sitio y favicon
src/
  worker.js             API + router del Worker de Cloudflare (errores localizados ES/EN)
migrations/
  0001_schema.sql       Esquema D1 (SQLite): users, sections, items, votes, section_reactions, comments
  0002_seed_sections.sql Secciones iniciales de la comunidad (idempotente)
  0003_seed_items.sql   Participantes y votos de ejemplo para las secciones iniciales (idempotente)
  0004_more_items.sql   Más participantes y votos
  0005_fix_images_and_sections.sql Correcciones de imágenes y secciones
  0006_comments.sql     Tabla de comentarios
tests/
  api.test.mjs          Pruebas de integración con node:test + wrangler dev
wrangler.toml           Configuración de Cloudflare Workers + D1 + Assets
package.json            Scripts de desarrollo y despliegue
.dev.vars.example       Plantilla de variables locales (copia a .dev.vars)
```

- **Backend:** Cloudflare Workers (un único `fetch`) + **Cloudflare D1** (SQLite gestionado).
- **Frontend:** archivos estáticos servidos por el binding `ASSETS` del Worker con `run_worker_first = ["/api/*"]` (las rutas `/api/*` van al Worker; el resto se sirve como estático).
- **Coste:** el plan gratuito de Cloudflare Workers + D1 cubre de sobra un proyecto de ~100 usuarios.
- **Sin servidor que mantener:** no hay contenedores, procesos ni base de datos que administrar.

### Tablas

| Tabla | Uso |
|---|---|
| `users` | Cuentas (nombre, correo único, hash de contraseña). |
| `sections` | Secciones/temáticas públicas (`slug` único, nombre único, emoji, descripción, `created_by`). |
| `items` | Participantes de una sección (`elo`, `wins`, `losses`, `image_url` opcional). |
| `votes` | Cada voto (`winner_id`, `loser_id`, `user_id` si hay sesión, `voter_token` anónimo). |
| `section_reactions` | Reacciones anónimas con emoji por sección. |
| `comments` | Comentarios en las secciones. |

---

## 🚀 Desarrollo local

Requisitos: Node.js 20+ (probado con 26) y npm.

```bash
npm install
cp .dev.vars.example .dev.vars    # pon una SECRET_KEY larga y aleatoria
npm run db:init                   # crea las tablas y carga las secciones iniciales en la D1 local (.wrangler/state)
npm run dev                       # http://localhost:8787
```

`db:init` aplica el esquema, las secciones iniciales y sus participantes/votos de ejemplo (temáticas sin dueño, con duelos y ranking listos desde el arranque). También puedes borrar `.wrangler/state` y volver a ejecutar `npm run db:init` para empezar de cero; o abrir `http://localhost:8787`, registrarte y crear tus propias temáticas.

> Si quieres usar otro puerto: `npx wrangler dev --port 8788`.

### Pruebas

```bash
npm test
```

Levanta un `wrangler dev` y una base D1 temporal en un puerto aparte, aplica el esquema y prueba todo el flujo: registro/login/logout, validaciones, permisos, creación de secciones y participantes, duelos, votación con Elo, ranking, estadísticas y borrado en cascada.

---

## ☁️ Despliegue en Cloudflare (gratis)

Solo se hace una vez. Necesitas una cuenta gratuita de Cloudflare.

```bash
# 1. Inicia sesión (abre el navegador)
npx wrangler login

# 2. Crea la base de datos D1
npx wrangler d1 create duelo-1v1
```

El comando anterior imprime un `database_id`. Cópialo en `wrangler.toml`, reemplazando el valor de `database_id`:

```toml
[[d1_databases]]
binding = "DB"
database_name = "duelo-1v1"
database_id = "PEGA_AQUI_TU_DATABASE_ID"
migrations_dir = "migrations"
```

Luego:

```bash
# 3. Genera una clave secreta larga (por ejemplo con: openssl rand -base64 48)
npx wrangler secret put SECRET_KEY

# 4. Crea las tablas en la base remota
npm run db:init:remote

# 5. Publica el Worker
npm run deploy
```

Wrangler te dará una URL `https://duelo-1v1.<tu-subdominio>.workers.dev`. ¡Listo! Cada vez que cambies el código, vuelve a ejecutar `npm run deploy`.

> Si más adelante quieres un dominio propio, puedes añadir una ruta personalizada en el panel de Cloudflare o en `wrangler.toml` (`routes`), sin cambiar nada del código.

### Notas de producción

- `SECRET_KEY` debe ser una cadena larga y aleatoria; con ella se firman los JWT de sesión. En local se usa `.dev.vars` (ignorado por git).
- Las cookies de sesión se marcan `Secure` automáticamente cuando la petición llega por HTTPS (es decir, siempre en producción).
- El límite de CPU del plan gratuito de Workers es suficiente para PBKDF2 con 50 000 iteraciones; si quieres endurecerlo, ajusta `PBKDF2_ITERATIONS` en `src/worker.js`.

---

## 🔌 API

Todas las rutas devuelven JSON y, en caso de error, `{ "detail": "mensaje" }`. Los mensajes de error salen en español por defecto, o en inglés cuando la petición envía `Accept-Language: en...`.

| Método | Ruta | Descripción |
|---|---|---|
| `GET` | `/api/health` | Estado del servicio. |
| `POST` | `/api/auth/register` | `{ name, email, password }` → crea cuenta e inicia sesión. |
| `POST` | `/api/auth/login` | `{ email, password }` → inicia sesión. |
| `POST` | `/api/auth/logout` | Cierra la sesión. |
| `GET` | `/api/auth/me` | Usuario autenticado (401 si no hay sesión). |
| `GET` | `/api/sections?q=` | Lista secciones + totales globales. |
| `POST` | `/api/sections` | Crea sección `{ name, emoji?, description? }` (requiere sesión). |
| `GET` | `/api/sections/:slug` | Detalle de una sección. |
| `PATCH` | `/api/sections/:slug` | Edita sección (solo su creador). |
| `DELETE` | `/api/sections/:slug` | Borra sección, participantes y votos (solo su creador). |
| `GET` | `/api/sections/:slug/items?q=` | Participantes ordenados por Elo (ranking) + reacciones de la sección. |
| `POST` | `/api/sections/:slug/items` | Agrega participante `{ name, emoji?, description?, image_url? }` (requiere sesión). |
| `POST` | `/api/sections/:slug/reactions` | `{ reaction }` (👍 ❤️ 🔥 😂 😮 🤔) → alterna tu reacción anónima y devuelve los conteos. |
| `GET` | `/api/sections/:slug/comments` | Lista los comentarios de la sección. |
| `POST` | `/api/sections/:slug/comments` | Agrega un comentario (requiere sesión). |
| `DELETE` | `/api/comments/:id` | Borra un comentario (solo su autor). |
| `PATCH` | `/api/items/:id` | Edita participante (su creador o el de la sección). |
| `DELETE` | `/api/items/:id` | Borra participante y sus votos (su creador o el de la sección). |
| `GET` | `/api/sections/:slug/duel` | Devuelve dos participantes al azar para un duelo. |
| `POST` | `/api/sections/:slug/vote` | `{ winner_id, loser_id }` → aplica Elo, devuelve resultado y ranking completo. |
| `GET` | `/api/leaderboard?sort=votes\|elo` | Ranking general de todas las secciones (de más votado a menos o por Elo). |
| `GET` | `/api/stats` | Estadísticas del panel (requiere sesión). |

### Elo

- Puntuación inicial: `1000`.
- Factor `K = 32`.
- Probabilidad esperada del ganador: `1 / (1 + 10^((eloPerdedor − eloGanador) / 400))`.
- Ganador: `+ K × (1 − esperado)`; el perdedor pierde exactamente lo mismo (suma cero). Redondeo a 2 decimales.
- Desempate del ranking: Elo descendente, luego victorias, luego nombre.

---

## 🗺️ Rutas del frontend

- `#/` — Inicio: hero, totales, buscador y grid de secciones.
- `#/s/:slug` — Sección: arena de duelos + ranking en vivo.
- `#/panel` — Panel personal (requiere sesión).
- `/creditos.html` — Créditos de las fotos.

---

## 🙏 Créditos

- **Foto de perfil e icono del sitio:** recorte de la ilustración *"Hollow Knight drinks Monster Energy"* de **Creativworld** publicada en Displate (<https://displate.com/displate/9314061>). Los derechos de la obra son de su autor; se usa aquí como imagen de perfil del proyecto. Si el proyecto crece, conviene reemplazarla por una imagen propia o autorizada.
- **Portadas de las secciones:** imágenes libres alojadas en Wikimedia Commons, enlazadas directamente sin copiarlas al proyecto. La lista completa con enlaces a la ficha de cada archivo (autor, licencia y origen) está en [`public/creditos.html`](public/creditos.html) y en la página `/creditos.html` del sitio.

---

## 📄 Licencia

MIT © 2026 Freybert Gonzaléz. Consulta [LICENSE](LICENSE).
