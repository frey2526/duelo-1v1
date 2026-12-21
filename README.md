# ⚔️ Duelo 1v1

**Dos opciones. Un clic. Tú decides.**

Duelo 1v1 es un espacio abierto donde la comunidad propone temas, los enfrenta de a dos y vota cuál prefiere. Cualquiera puede votar sin crear cuenta, el ranking Elo se reordena en vivo mientras la gente vota y cualquier persona registrada puede publicar sus propias secciones y participantes (anime, cine, comida, música… lo que se te ocurra).

🌐 **Demo / producción:** _pendiente de desplegar en Cloudflare_
💻 **Código abierto** bajo licencia MIT.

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
- **6 temas de color** que recolorean toda la página: Tokyo Night (oscuro, por defecto), Papel (claro), Catppuccin, Gruvbox, Everforest y Rosé Pine. Se cambian desde el selector arriba a la izquierda o con la tecla `T`, y la preferencia queda guardada en el navegador.
- **Luz que sigue al cursor**: un halo suave del color de acento persigue el mouse con suavizado (solo en dispositivos con puntero fino y respetando `prefers-reduced-motion`).
- **Reacciones con emoji por sección** (👍 ❤️ 🔥 😂 😮 🤔): cualquiera puede reaccionar sin cuenta y alternar su reacción; los conteos se actualizan en vivo y se muestran en la sección y en las tarjetas del inicio.
- **Diseño responsive** con tipografía editorial y sin frameworks ni paso de build en el frontend.
- **Foto de perfil del sitio**: `public/img/perfil.jpg` (recorte cuadrado de la ilustración de portada; ver créditos) y favicon derivado de ella.
- **Seguridad**: contraseñas con PBKDF2-SHA256 (50 000 iteraciones), sesión con JWT HS256 en cookie `HttpOnly` + `SameSite=Lax` (y `Secure` en HTTPS), validación de todos los campos y delimitación por dueño en el servidor.
- **Secciones iniciales de la comunidad**: la migración `0002_seed_sections.sql` carga temáticas base (Personajes ficticios, Celebridades, Internet y tecnología, Historia y guerras, Personajes históricos, Misterio y curiosidades y sus subtemas) sin dueño; cualquiera con cuenta puede sumar participantes y crear más secciones.

---

## 🧱 Arquitectura

```
public/                 Frontend estático (HTML + CSS + JS vanilla, sin build)
  index.html
  css/styles.css
  js/app.js
  img/                  Foto de perfil del sitio y favicon
src/
  worker.js             API + router del Worker de Cloudflare
migrations/
  0001_schema.sql       Esquema D1 (SQLite): users, sections, items, votes, section_reactions
  0002_seed_sections.sql Secciones iniciales de la comunidad (idempotente)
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

---

## 🚀 Desarrollo local

Requisitos: Node.js 20+ (probado con 26) y npm.

```bash
npm install
cp .dev.vars.example .dev.vars    # pon una SECRET_KEY larga y aleatoria
npm run db:init                   # crea las tablas y carga las secciones iniciales en la D1 local (.wrangler/state)
npm run dev                       # http://localhost:8787
```

`db:init` aplica el esquema y la migración de secciones iniciales (temáticas sin dueño, listas para agregar participantes). También puedes borrar `.wrangler/state` y volver a ejecutar `npm run db:init` para empezar de cero; o abrir `http://localhost:8787`, registrarte y crear tus propias temáticas.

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

El comando anterior imprime un `database_id`. Cópialo en `wrangler.toml`, reemplazando el valor de ejemplo `00000000-0000-0000-0000-000000000000`:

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

Todas las rutas devuelven JSON y, en caso de error, `{ "detail": "mensaje en español" }`.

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
| `PATCH` | `/api/items/:id` | Edita participante (su creador o el de la sección). |
| `DELETE` | `/api/items/:id` | Borra participante y sus votos (su creador o el de la sección). |
| `GET` | `/api/sections/:slug/duel` | Devuelve dos participantes al azar para un duelo. |
| `POST` | `/api/sections/:slug/vote` | `{ winner_id, loser_id }` → aplica Elo, devuelve resultado y ranking completo. |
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

---

## 🙏 Créditos

- **Foto de perfil e icono del sitio:** recorte de la ilustración *"Hollow Knight drinks Monster Energy"* de **Creativworld** publicada en Displate (<https://displate.com/displate/9314061>). Los derechos de la obra son de su autor; se usa aquí como imagen de perfil del proyecto. Si el proyecto crece, conviene reemplazarla por una imagen propia o autorizada.

---

## 📄 Licencia

MIT © 2026 Freybert Gonzaléz. Consulta [LICENSE](LICENSE).
