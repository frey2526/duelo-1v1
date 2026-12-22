-- Participantes y votos iniciales de ejemplo (idempotente).
-- Dan vida a los duelos y al ranking Elo desde el primer arranque.
-- Cualquiera puede votar sin cuenta y mover el ranking de verdad.

-- Participantes
WITH seed(slug, name, emoji, description) AS (VALUES
  ('personajes-ficticios', 'Goku', '🐉', 'Entrena para ser el más fuerte del universo.'),
  ('personajes-ficticios', 'Batman', '🦇', 'Sin poderes, pero con mucho drama y dinero.'),
  ('personajes-ficticios', 'Darth Vader', '🌑', 'El lado oscuro tiene mejor respiración.'),
  ('personajes-ficticios', 'Sherlock Holmes', '🕵️', 'Resuelve lo que todos vieron y nadie entendió.'),
  ('celebridades', 'Taylor Swift', '🎤', 'Cada canción es una era.'),
  ('celebridades', 'Zendaya', '✨', 'Cine, series y alfombras rojas.'),
  ('celebridades', 'Margot Robbie', '🎬', 'De Barbie al caos de Harley.'),
  ('celebridades', 'Scarlett Johansson', '🌹', 'Clásico moderno de la pantalla.'),
  ('redes-sociales', 'Instagram', '📸', 'Fotos, filtros y comparaciones.'),
  ('redes-sociales', 'TikTok', '🎵', 'Videos de 30 segundos que se comen la tarde.'),
  ('redes-sociales', 'Reddit', '👽', 'Foros dentro de foros.'),
  ('redes-sociales', 'X (Twitter)', '🐦', 'El patio de recreo de internet.'),
  ('aplicaciones', 'WhatsApp', '💬', 'El grupo de la familia te espera.'),
  ('aplicaciones', 'YouTube', '▶️', 'De un video a las 3 de la mañana.'),
  ('aplicaciones', 'Spotify', '🎧', 'La playlist lo sabe todo de ti.'),
  ('aplicaciones', 'Google Maps', '🗺️', 'Sin él volveríamos perdidos.'),
  ('plataformas-digitales', 'Netflix', '🍿', '¿Qué vemos hoy? Nada, nunca.'),
  ('plataformas-digitales', 'Steam', '🕹️', 'Compras juegos que nunca jugarás.'),
  ('plataformas-digitales', 'Twitch', '📺', 'Ver a otros jugar también cuenta.'),
  ('plataformas-digitales', 'Disney+', '🏰', 'Te acordaste de tu infancia.'),
  ('mejores-asesinos-en-serie', 'Dexter Morgan', '🔪', 'Asesino de asesinos con mucha sangre fría.'),
  ('mejores-asesinos-en-serie', 'Hannibal Lecter', '🍷', 'Malos modales no, los suyos son peores.'),
  ('mejores-asesinos-en-serie', 'Villanelle', '🎭', 'Elegante, peligrosa y sin remordimientos.'),
  ('mejores-asesinos-en-serie', 'Light Yagami', '📓', 'Una libreta y una idea terrible.'),
  ('mejores-criminales', 'Robin Hood', '🏹', 'Robaba a los ricos, según la leyenda.'),
  ('mejores-criminales', 'Arsène Lupin', '🎩', 'El ladrón de guante blanco más famoso.'),
  ('mejores-criminales', 'Zorro', '🦊', 'Enmascarado, espada y marca en la pared.'),
  ('mejores-criminales', 'Carmen Sandiego', '🕵️', '¿Dónde en el mundo está?'),
  ('mejores-asesinatos', 'Asesinato de Julio César', '🏛️', 'Los idus de marzo que cambiaron Roma.'),
  ('mejores-asesinatos', 'Asesinato de Lincoln', '🎩', 'El magnicidio en el teatro Ford en 1865.'),
  ('mejores-asesinatos', 'Asesinato de Francisco Fernando', '👑', 'La chispa que encendió 1914.'),
  ('mejores-asesinatos', 'Asesinato de JFK', '📰', 'Dallas, 1963 y mil teorías.'),
  ('mejores-guerras', 'Segunda Guerra Mundial', '🌍', 'El conflicto que redibujó el planeta.'),
  ('mejores-guerras', 'Guerra de Troya', '🐴', 'Un caballo de madera y diez años de asedio.'),
  ('mejores-guerras', 'Guerras Napoleónicas', '⚔️', 'Europa entera en el tablero.'),
  ('mejores-guerras', 'Guerra Fría', '🧊', 'Espías, cohetes y mucha tensión.'),
  ('mejores-dictadores', 'Julio César', '🏛️', 'Dictador perpetuo de la antigua Roma.'),
  ('mejores-dictadores', 'Napoleón Bonaparte', '🦅', 'Del caos revolucionario al imperio europeo.'),
  ('mejores-dictadores', 'César Augusto', '🌿', 'Concentró toda Roma y la llamó paz.'),
  ('mejores-dictadores', 'Gengis Kan', '🐎', 'Unificó las estepas y armó el mayor imperio.'),
  ('anime-waifus', 'Nezuko Kamado', '🌸', 'Dulce, decidida y con el corazón enorme.'),
  ('anime-waifus', 'Zero Two', '🌺', 'La chica de los cuernos que rompió internet.'),
  ('anime-waifus', 'Hinata Hyuga', '💜', 'Tímida al hablar, gigante en el campo de batalla.'),
  ('anime-waifus', 'Marin Kitagawa', '💖', 'Energía pura y amor por el cosplay.'),
  ('musica', 'Queen', '👑', 'Himnos que todo el estadio se sabe.'),
  ('musica', 'Michael Jackson', '🕺', 'El rey del pop, sin discusión.'),
  ('musica', 'Shakira', '💃', 'Las caderas no mienten.'),
  ('musica', 'Los Beatles', '🎸', 'Cuatro de Liverpool que cambiaron todo.'),
  ('comida', 'Pizza', '🍕', 'Nunca falla, aunque le pongan piña.'),
  ('comida', 'Tacos', '🌮', 'El clásico que se come con las manos.'),
  ('comida', 'Hamburguesa', '🍔', 'La favorita de las madrugadas.'),
  ('comida', 'Sushi', '🍣', 'Pequeño, elegante y caro.'),
  ('lugares-del-mundo', 'Machu Picchu', '⛰️', 'Ruinas incas entre nubes.'),
  ('lugares-del-mundo', 'París', '🗼', 'La ciudad de la luz y las fotos.'),
  ('lugares-del-mundo', 'Tokio', '🏮', 'Neón, ramen y calles que no duermen.'),
  ('lugares-del-mundo', 'Venecia', '🛶', 'Canales y gondolas al atardecer.')
)
INSERT OR IGNORE INTO items (section_id, name, emoji, description)
SELECT s.id, seed.name, seed.emoji, seed.description
FROM seed JOIN sections s ON s.slug = seed.slug;

-- Votos de ejemplo (4 por sección) y Elo resultante
INSERT INTO votes (section_id, winner_id, loser_id, voter_token)
SELECT s.id, w.id, l.id, 'personajes-ficticios-seed-1'
FROM sections s
JOIN items w ON w.section_id = s.id AND w.name = 'Goku'
JOIN items l ON l.section_id = s.id AND l.name = 'Batman'
WHERE s.slug = 'personajes-ficticios'
  AND NOT EXISTS (
    SELECT 1 FROM votes v
    WHERE v.section_id = s.id AND v.voter_token = 'personajes-ficticios-seed-1'
  );
INSERT INTO votes (section_id, winner_id, loser_id, voter_token)
SELECT s.id, w.id, l.id, 'personajes-ficticios-seed-2'
FROM sections s
JOIN items w ON w.section_id = s.id AND w.name = 'Darth Vader'
JOIN items l ON l.section_id = s.id AND l.name = 'Sherlock Holmes'
WHERE s.slug = 'personajes-ficticios'
  AND NOT EXISTS (
    SELECT 1 FROM votes v
    WHERE v.section_id = s.id AND v.voter_token = 'personajes-ficticios-seed-2'
  );
INSERT INTO votes (section_id, winner_id, loser_id, voter_token)
SELECT s.id, w.id, l.id, 'personajes-ficticios-seed-3'
FROM sections s
JOIN items w ON w.section_id = s.id AND w.name = 'Goku'
JOIN items l ON l.section_id = s.id AND l.name = 'Darth Vader'
WHERE s.slug = 'personajes-ficticios'
  AND NOT EXISTS (
    SELECT 1 FROM votes v
    WHERE v.section_id = s.id AND v.voter_token = 'personajes-ficticios-seed-3'
  );
INSERT INTO votes (section_id, winner_id, loser_id, voter_token)
SELECT s.id, w.id, l.id, 'personajes-ficticios-seed-4'
FROM sections s
JOIN items w ON w.section_id = s.id AND w.name = 'Batman'
JOIN items l ON l.section_id = s.id AND l.name = 'Darth Vader'
WHERE s.slug = 'personajes-ficticios'
  AND NOT EXISTS (
    SELECT 1 FROM votes v
    WHERE v.section_id = s.id AND v.voter_token = 'personajes-ficticios-seed-4'
  );
UPDATE items SET elo = 1032.00, wins = 2, losses = 0, updated_at = datetime('now') WHERE section_id = (SELECT id FROM sections WHERE slug = 'personajes-ficticios') AND name = 'Goku';
UPDATE items SET elo = 1000.74, wins = 1, losses = 1, updated_at = datetime('now') WHERE section_id = (SELECT id FROM sections WHERE slug = 'personajes-ficticios') AND name = 'Batman';
UPDATE items SET elo = 983.26, wins = 1, losses = 2, updated_at = datetime('now') WHERE section_id = (SELECT id FROM sections WHERE slug = 'personajes-ficticios') AND name = 'Darth Vader';
UPDATE items SET elo = 984.00, wins = 0, losses = 1, updated_at = datetime('now') WHERE section_id = (SELECT id FROM sections WHERE slug = 'personajes-ficticios') AND name = 'Sherlock Holmes';

INSERT INTO votes (section_id, winner_id, loser_id, voter_token)
SELECT s.id, w.id, l.id, 'celebridades-seed-1'
FROM sections s
JOIN items w ON w.section_id = s.id AND w.name = 'Taylor Swift'
JOIN items l ON l.section_id = s.id AND l.name = 'Zendaya'
WHERE s.slug = 'celebridades'
  AND NOT EXISTS (
    SELECT 1 FROM votes v
    WHERE v.section_id = s.id AND v.voter_token = 'celebridades-seed-1'
  );
INSERT INTO votes (section_id, winner_id, loser_id, voter_token)
SELECT s.id, w.id, l.id, 'celebridades-seed-2'
FROM sections s
JOIN items w ON w.section_id = s.id AND w.name = 'Margot Robbie'
JOIN items l ON l.section_id = s.id AND l.name = 'Scarlett Johansson'
WHERE s.slug = 'celebridades'
  AND NOT EXISTS (
    SELECT 1 FROM votes v
    WHERE v.section_id = s.id AND v.voter_token = 'celebridades-seed-2'
  );
INSERT INTO votes (section_id, winner_id, loser_id, voter_token)
SELECT s.id, w.id, l.id, 'celebridades-seed-3'
FROM sections s
JOIN items w ON w.section_id = s.id AND w.name = 'Taylor Swift'
JOIN items l ON l.section_id = s.id AND l.name = 'Margot Robbie'
WHERE s.slug = 'celebridades'
  AND NOT EXISTS (
    SELECT 1 FROM votes v
    WHERE v.section_id = s.id AND v.voter_token = 'celebridades-seed-3'
  );
INSERT INTO votes (section_id, winner_id, loser_id, voter_token)
SELECT s.id, w.id, l.id, 'celebridades-seed-4'
FROM sections s
JOIN items w ON w.section_id = s.id AND w.name = 'Zendaya'
JOIN items l ON l.section_id = s.id AND l.name = 'Margot Robbie'
WHERE s.slug = 'celebridades'
  AND NOT EXISTS (
    SELECT 1 FROM votes v
    WHERE v.section_id = s.id AND v.voter_token = 'celebridades-seed-4'
  );
UPDATE items SET elo = 1032.00, wins = 2, losses = 0, updated_at = datetime('now') WHERE section_id = (SELECT id FROM sections WHERE slug = 'celebridades') AND name = 'Taylor Swift';
UPDATE items SET elo = 1000.74, wins = 1, losses = 1, updated_at = datetime('now') WHERE section_id = (SELECT id FROM sections WHERE slug = 'celebridades') AND name = 'Zendaya';
UPDATE items SET elo = 983.26, wins = 1, losses = 2, updated_at = datetime('now') WHERE section_id = (SELECT id FROM sections WHERE slug = 'celebridades') AND name = 'Margot Robbie';
UPDATE items SET elo = 984.00, wins = 0, losses = 1, updated_at = datetime('now') WHERE section_id = (SELECT id FROM sections WHERE slug = 'celebridades') AND name = 'Scarlett Johansson';

INSERT INTO votes (section_id, winner_id, loser_id, voter_token)
SELECT s.id, w.id, l.id, 'redes-sociales-seed-1'
FROM sections s
JOIN items w ON w.section_id = s.id AND w.name = 'Instagram'
JOIN items l ON l.section_id = s.id AND l.name = 'TikTok'
WHERE s.slug = 'redes-sociales'
  AND NOT EXISTS (
    SELECT 1 FROM votes v
    WHERE v.section_id = s.id AND v.voter_token = 'redes-sociales-seed-1'
  );
INSERT INTO votes (section_id, winner_id, loser_id, voter_token)
SELECT s.id, w.id, l.id, 'redes-sociales-seed-2'
FROM sections s
JOIN items w ON w.section_id = s.id AND w.name = 'Reddit'
JOIN items l ON l.section_id = s.id AND l.name = 'X (Twitter)'
WHERE s.slug = 'redes-sociales'
  AND NOT EXISTS (
    SELECT 1 FROM votes v
    WHERE v.section_id = s.id AND v.voter_token = 'redes-sociales-seed-2'
  );
INSERT INTO votes (section_id, winner_id, loser_id, voter_token)
SELECT s.id, w.id, l.id, 'redes-sociales-seed-3'
FROM sections s
JOIN items w ON w.section_id = s.id AND w.name = 'Instagram'
JOIN items l ON l.section_id = s.id AND l.name = 'Reddit'
WHERE s.slug = 'redes-sociales'
  AND NOT EXISTS (
    SELECT 1 FROM votes v
    WHERE v.section_id = s.id AND v.voter_token = 'redes-sociales-seed-3'
  );
INSERT INTO votes (section_id, winner_id, loser_id, voter_token)
SELECT s.id, w.id, l.id, 'redes-sociales-seed-4'
FROM sections s
JOIN items w ON w.section_id = s.id AND w.name = 'TikTok'
JOIN items l ON l.section_id = s.id AND l.name = 'Reddit'
WHERE s.slug = 'redes-sociales'
  AND NOT EXISTS (
    SELECT 1 FROM votes v
    WHERE v.section_id = s.id AND v.voter_token = 'redes-sociales-seed-4'
  );
UPDATE items SET elo = 1032.00, wins = 2, losses = 0, updated_at = datetime('now') WHERE section_id = (SELECT id FROM sections WHERE slug = 'redes-sociales') AND name = 'Instagram';
UPDATE items SET elo = 1000.74, wins = 1, losses = 1, updated_at = datetime('now') WHERE section_id = (SELECT id FROM sections WHERE slug = 'redes-sociales') AND name = 'TikTok';
UPDATE items SET elo = 983.26, wins = 1, losses = 2, updated_at = datetime('now') WHERE section_id = (SELECT id FROM sections WHERE slug = 'redes-sociales') AND name = 'Reddit';
UPDATE items SET elo = 984.00, wins = 0, losses = 1, updated_at = datetime('now') WHERE section_id = (SELECT id FROM sections WHERE slug = 'redes-sociales') AND name = 'X (Twitter)';

INSERT INTO votes (section_id, winner_id, loser_id, voter_token)
SELECT s.id, w.id, l.id, 'aplicaciones-seed-1'
FROM sections s
JOIN items w ON w.section_id = s.id AND w.name = 'WhatsApp'
JOIN items l ON l.section_id = s.id AND l.name = 'YouTube'
WHERE s.slug = 'aplicaciones'
  AND NOT EXISTS (
    SELECT 1 FROM votes v
    WHERE v.section_id = s.id AND v.voter_token = 'aplicaciones-seed-1'
  );
INSERT INTO votes (section_id, winner_id, loser_id, voter_token)
SELECT s.id, w.id, l.id, 'aplicaciones-seed-2'
FROM sections s
JOIN items w ON w.section_id = s.id AND w.name = 'Spotify'
JOIN items l ON l.section_id = s.id AND l.name = 'Google Maps'
WHERE s.slug = 'aplicaciones'
  AND NOT EXISTS (
    SELECT 1 FROM votes v
    WHERE v.section_id = s.id AND v.voter_token = 'aplicaciones-seed-2'
  );
INSERT INTO votes (section_id, winner_id, loser_id, voter_token)
SELECT s.id, w.id, l.id, 'aplicaciones-seed-3'
FROM sections s
JOIN items w ON w.section_id = s.id AND w.name = 'WhatsApp'
JOIN items l ON l.section_id = s.id AND l.name = 'Spotify'
WHERE s.slug = 'aplicaciones'
  AND NOT EXISTS (
    SELECT 1 FROM votes v
    WHERE v.section_id = s.id AND v.voter_token = 'aplicaciones-seed-3'
  );
INSERT INTO votes (section_id, winner_id, loser_id, voter_token)
SELECT s.id, w.id, l.id, 'aplicaciones-seed-4'
FROM sections s
JOIN items w ON w.section_id = s.id AND w.name = 'YouTube'
JOIN items l ON l.section_id = s.id AND l.name = 'Spotify'
WHERE s.slug = 'aplicaciones'
  AND NOT EXISTS (
    SELECT 1 FROM votes v
    WHERE v.section_id = s.id AND v.voter_token = 'aplicaciones-seed-4'
  );
UPDATE items SET elo = 1032.00, wins = 2, losses = 0, updated_at = datetime('now') WHERE section_id = (SELECT id FROM sections WHERE slug = 'aplicaciones') AND name = 'WhatsApp';
UPDATE items SET elo = 1000.74, wins = 1, losses = 1, updated_at = datetime('now') WHERE section_id = (SELECT id FROM sections WHERE slug = 'aplicaciones') AND name = 'YouTube';
UPDATE items SET elo = 983.26, wins = 1, losses = 2, updated_at = datetime('now') WHERE section_id = (SELECT id FROM sections WHERE slug = 'aplicaciones') AND name = 'Spotify';
UPDATE items SET elo = 984.00, wins = 0, losses = 1, updated_at = datetime('now') WHERE section_id = (SELECT id FROM sections WHERE slug = 'aplicaciones') AND name = 'Google Maps';

INSERT INTO votes (section_id, winner_id, loser_id, voter_token)
SELECT s.id, w.id, l.id, 'plataformas-digitales-seed-1'
FROM sections s
JOIN items w ON w.section_id = s.id AND w.name = 'Netflix'
JOIN items l ON l.section_id = s.id AND l.name = 'Steam'
WHERE s.slug = 'plataformas-digitales'
  AND NOT EXISTS (
    SELECT 1 FROM votes v
    WHERE v.section_id = s.id AND v.voter_token = 'plataformas-digitales-seed-1'
  );
INSERT INTO votes (section_id, winner_id, loser_id, voter_token)
SELECT s.id, w.id, l.id, 'plataformas-digitales-seed-2'
FROM sections s
JOIN items w ON w.section_id = s.id AND w.name = 'Twitch'
JOIN items l ON l.section_id = s.id AND l.name = 'Disney+'
WHERE s.slug = 'plataformas-digitales'
  AND NOT EXISTS (
    SELECT 1 FROM votes v
    WHERE v.section_id = s.id AND v.voter_token = 'plataformas-digitales-seed-2'
  );
INSERT INTO votes (section_id, winner_id, loser_id, voter_token)
SELECT s.id, w.id, l.id, 'plataformas-digitales-seed-3'
FROM sections s
JOIN items w ON w.section_id = s.id AND w.name = 'Netflix'
JOIN items l ON l.section_id = s.id AND l.name = 'Twitch'
WHERE s.slug = 'plataformas-digitales'
  AND NOT EXISTS (
    SELECT 1 FROM votes v
    WHERE v.section_id = s.id AND v.voter_token = 'plataformas-digitales-seed-3'
  );
INSERT INTO votes (section_id, winner_id, loser_id, voter_token)
SELECT s.id, w.id, l.id, 'plataformas-digitales-seed-4'
FROM sections s
JOIN items w ON w.section_id = s.id AND w.name = 'Steam'
JOIN items l ON l.section_id = s.id AND l.name = 'Twitch'
WHERE s.slug = 'plataformas-digitales'
  AND NOT EXISTS (
    SELECT 1 FROM votes v
    WHERE v.section_id = s.id AND v.voter_token = 'plataformas-digitales-seed-4'
  );
UPDATE items SET elo = 1032.00, wins = 2, losses = 0, updated_at = datetime('now') WHERE section_id = (SELECT id FROM sections WHERE slug = 'plataformas-digitales') AND name = 'Netflix';
UPDATE items SET elo = 1000.74, wins = 1, losses = 1, updated_at = datetime('now') WHERE section_id = (SELECT id FROM sections WHERE slug = 'plataformas-digitales') AND name = 'Steam';
UPDATE items SET elo = 983.26, wins = 1, losses = 2, updated_at = datetime('now') WHERE section_id = (SELECT id FROM sections WHERE slug = 'plataformas-digitales') AND name = 'Twitch';
UPDATE items SET elo = 984.00, wins = 0, losses = 1, updated_at = datetime('now') WHERE section_id = (SELECT id FROM sections WHERE slug = 'plataformas-digitales') AND name = 'Disney+';

INSERT INTO votes (section_id, winner_id, loser_id, voter_token)
SELECT s.id, w.id, l.id, 'mejores-asesinos-en-serie-seed-1'
FROM sections s
JOIN items w ON w.section_id = s.id AND w.name = 'Dexter Morgan'
JOIN items l ON l.section_id = s.id AND l.name = 'Hannibal Lecter'
WHERE s.slug = 'mejores-asesinos-en-serie'
  AND NOT EXISTS (
    SELECT 1 FROM votes v
    WHERE v.section_id = s.id AND v.voter_token = 'mejores-asesinos-en-serie-seed-1'
  );
INSERT INTO votes (section_id, winner_id, loser_id, voter_token)
SELECT s.id, w.id, l.id, 'mejores-asesinos-en-serie-seed-2'
FROM sections s
JOIN items w ON w.section_id = s.id AND w.name = 'Villanelle'
JOIN items l ON l.section_id = s.id AND l.name = 'Light Yagami'
WHERE s.slug = 'mejores-asesinos-en-serie'
  AND NOT EXISTS (
    SELECT 1 FROM votes v
    WHERE v.section_id = s.id AND v.voter_token = 'mejores-asesinos-en-serie-seed-2'
  );
INSERT INTO votes (section_id, winner_id, loser_id, voter_token)
SELECT s.id, w.id, l.id, 'mejores-asesinos-en-serie-seed-3'
FROM sections s
JOIN items w ON w.section_id = s.id AND w.name = 'Dexter Morgan'
JOIN items l ON l.section_id = s.id AND l.name = 'Villanelle'
WHERE s.slug = 'mejores-asesinos-en-serie'
  AND NOT EXISTS (
    SELECT 1 FROM votes v
    WHERE v.section_id = s.id AND v.voter_token = 'mejores-asesinos-en-serie-seed-3'
  );
INSERT INTO votes (section_id, winner_id, loser_id, voter_token)
SELECT s.id, w.id, l.id, 'mejores-asesinos-en-serie-seed-4'
FROM sections s
JOIN items w ON w.section_id = s.id AND w.name = 'Hannibal Lecter'
JOIN items l ON l.section_id = s.id AND l.name = 'Villanelle'
WHERE s.slug = 'mejores-asesinos-en-serie'
  AND NOT EXISTS (
    SELECT 1 FROM votes v
    WHERE v.section_id = s.id AND v.voter_token = 'mejores-asesinos-en-serie-seed-4'
  );
UPDATE items SET elo = 1032.00, wins = 2, losses = 0, updated_at = datetime('now') WHERE section_id = (SELECT id FROM sections WHERE slug = 'mejores-asesinos-en-serie') AND name = 'Dexter Morgan';
UPDATE items SET elo = 1000.74, wins = 1, losses = 1, updated_at = datetime('now') WHERE section_id = (SELECT id FROM sections WHERE slug = 'mejores-asesinos-en-serie') AND name = 'Hannibal Lecter';
UPDATE items SET elo = 983.26, wins = 1, losses = 2, updated_at = datetime('now') WHERE section_id = (SELECT id FROM sections WHERE slug = 'mejores-asesinos-en-serie') AND name = 'Villanelle';
UPDATE items SET elo = 984.00, wins = 0, losses = 1, updated_at = datetime('now') WHERE section_id = (SELECT id FROM sections WHERE slug = 'mejores-asesinos-en-serie') AND name = 'Light Yagami';

INSERT INTO votes (section_id, winner_id, loser_id, voter_token)
SELECT s.id, w.id, l.id, 'mejores-criminales-seed-1'
FROM sections s
JOIN items w ON w.section_id = s.id AND w.name = 'Robin Hood'
JOIN items l ON l.section_id = s.id AND l.name = 'Arsène Lupin'
WHERE s.slug = 'mejores-criminales'
  AND NOT EXISTS (
    SELECT 1 FROM votes v
    WHERE v.section_id = s.id AND v.voter_token = 'mejores-criminales-seed-1'
  );
INSERT INTO votes (section_id, winner_id, loser_id, voter_token)
SELECT s.id, w.id, l.id, 'mejores-criminales-seed-2'
FROM sections s
JOIN items w ON w.section_id = s.id AND w.name = 'Zorro'
JOIN items l ON l.section_id = s.id AND l.name = 'Carmen Sandiego'
WHERE s.slug = 'mejores-criminales'
  AND NOT EXISTS (
    SELECT 1 FROM votes v
    WHERE v.section_id = s.id AND v.voter_token = 'mejores-criminales-seed-2'
  );
INSERT INTO votes (section_id, winner_id, loser_id, voter_token)
SELECT s.id, w.id, l.id, 'mejores-criminales-seed-3'
FROM sections s
JOIN items w ON w.section_id = s.id AND w.name = 'Robin Hood'
JOIN items l ON l.section_id = s.id AND l.name = 'Zorro'
WHERE s.slug = 'mejores-criminales'
  AND NOT EXISTS (
    SELECT 1 FROM votes v
    WHERE v.section_id = s.id AND v.voter_token = 'mejores-criminales-seed-3'
  );
INSERT INTO votes (section_id, winner_id, loser_id, voter_token)
SELECT s.id, w.id, l.id, 'mejores-criminales-seed-4'
FROM sections s
JOIN items w ON w.section_id = s.id AND w.name = 'Arsène Lupin'
JOIN items l ON l.section_id = s.id AND l.name = 'Zorro'
WHERE s.slug = 'mejores-criminales'
  AND NOT EXISTS (
    SELECT 1 FROM votes v
    WHERE v.section_id = s.id AND v.voter_token = 'mejores-criminales-seed-4'
  );
UPDATE items SET elo = 1032.00, wins = 2, losses = 0, updated_at = datetime('now') WHERE section_id = (SELECT id FROM sections WHERE slug = 'mejores-criminales') AND name = 'Robin Hood';
UPDATE items SET elo = 1000.74, wins = 1, losses = 1, updated_at = datetime('now') WHERE section_id = (SELECT id FROM sections WHERE slug = 'mejores-criminales') AND name = 'Arsène Lupin';
UPDATE items SET elo = 983.26, wins = 1, losses = 2, updated_at = datetime('now') WHERE section_id = (SELECT id FROM sections WHERE slug = 'mejores-criminales') AND name = 'Zorro';
UPDATE items SET elo = 984.00, wins = 0, losses = 1, updated_at = datetime('now') WHERE section_id = (SELECT id FROM sections WHERE slug = 'mejores-criminales') AND name = 'Carmen Sandiego';

INSERT INTO votes (section_id, winner_id, loser_id, voter_token)
SELECT s.id, w.id, l.id, 'anime-waifus-seed-1'
FROM sections s
JOIN items w ON w.section_id = s.id AND w.name = 'Nezuko Kamado'
JOIN items l ON l.section_id = s.id AND l.name = 'Zero Two'
WHERE s.slug = 'anime-waifus'
  AND NOT EXISTS (
    SELECT 1 FROM votes v
    WHERE v.section_id = s.id AND v.voter_token = 'anime-waifus-seed-1'
  );
INSERT INTO votes (section_id, winner_id, loser_id, voter_token)
SELECT s.id, w.id, l.id, 'anime-waifus-seed-2'
FROM sections s
JOIN items w ON w.section_id = s.id AND w.name = 'Hinata Hyuga'
JOIN items l ON l.section_id = s.id AND l.name = 'Marin Kitagawa'
WHERE s.slug = 'anime-waifus'
  AND NOT EXISTS (
    SELECT 1 FROM votes v
    WHERE v.section_id = s.id AND v.voter_token = 'anime-waifus-seed-2'
  );
INSERT INTO votes (section_id, winner_id, loser_id, voter_token)
SELECT s.id, w.id, l.id, 'anime-waifus-seed-3'
FROM sections s
JOIN items w ON w.section_id = s.id AND w.name = 'Nezuko Kamado'
JOIN items l ON l.section_id = s.id AND l.name = 'Hinata Hyuga'
WHERE s.slug = 'anime-waifus'
  AND NOT EXISTS (
    SELECT 1 FROM votes v
    WHERE v.section_id = s.id AND v.voter_token = 'anime-waifus-seed-3'
  );
INSERT INTO votes (section_id, winner_id, loser_id, voter_token)
SELECT s.id, w.id, l.id, 'anime-waifus-seed-4'
FROM sections s
JOIN items w ON w.section_id = s.id AND w.name = 'Zero Two'
JOIN items l ON l.section_id = s.id AND l.name = 'Hinata Hyuga'
WHERE s.slug = 'anime-waifus'
  AND NOT EXISTS (
    SELECT 1 FROM votes v
    WHERE v.section_id = s.id AND v.voter_token = 'anime-waifus-seed-4'
  );
UPDATE items SET elo = 1032.00, wins = 2, losses = 0, updated_at = datetime('now') WHERE section_id = (SELECT id FROM sections WHERE slug = 'anime-waifus') AND name = 'Nezuko Kamado';
UPDATE items SET elo = 1000.74, wins = 1, losses = 1, updated_at = datetime('now') WHERE section_id = (SELECT id FROM sections WHERE slug = 'anime-waifus') AND name = 'Zero Two';
UPDATE items SET elo = 983.26, wins = 1, losses = 2, updated_at = datetime('now') WHERE section_id = (SELECT id FROM sections WHERE slug = 'anime-waifus') AND name = 'Hinata Hyuga';
UPDATE items SET elo = 984.00, wins = 0, losses = 1, updated_at = datetime('now') WHERE section_id = (SELECT id FROM sections WHERE slug = 'anime-waifus') AND name = 'Marin Kitagawa';

INSERT INTO votes (section_id, winner_id, loser_id, voter_token)
SELECT s.id, w.id, l.id, 'musica-seed-1'
FROM sections s
JOIN items w ON w.section_id = s.id AND w.name = 'Queen'
JOIN items l ON l.section_id = s.id AND l.name = 'Michael Jackson'
WHERE s.slug = 'musica'
  AND NOT EXISTS (
    SELECT 1 FROM votes v
    WHERE v.section_id = s.id AND v.voter_token = 'musica-seed-1'
  );
INSERT INTO votes (section_id, winner_id, loser_id, voter_token)
SELECT s.id, w.id, l.id, 'musica-seed-2'
FROM sections s
JOIN items w ON w.section_id = s.id AND w.name = 'Shakira'
JOIN items l ON l.section_id = s.id AND l.name = 'Los Beatles'
WHERE s.slug = 'musica'
  AND NOT EXISTS (
    SELECT 1 FROM votes v
    WHERE v.section_id = s.id AND v.voter_token = 'musica-seed-2'
  );
INSERT INTO votes (section_id, winner_id, loser_id, voter_token)
SELECT s.id, w.id, l.id, 'musica-seed-3'
FROM sections s
JOIN items w ON w.section_id = s.id AND w.name = 'Queen'
JOIN items l ON l.section_id = s.id AND l.name = 'Shakira'
WHERE s.slug = 'musica'
  AND NOT EXISTS (
    SELECT 1 FROM votes v
    WHERE v.section_id = s.id AND v.voter_token = 'musica-seed-3'
  );
INSERT INTO votes (section_id, winner_id, loser_id, voter_token)
SELECT s.id, w.id, l.id, 'musica-seed-4'
FROM sections s
JOIN items w ON w.section_id = s.id AND w.name = 'Michael Jackson'
JOIN items l ON l.section_id = s.id AND l.name = 'Shakira'
WHERE s.slug = 'musica'
  AND NOT EXISTS (
    SELECT 1 FROM votes v
    WHERE v.section_id = s.id AND v.voter_token = 'musica-seed-4'
  );
UPDATE items SET elo = 1032.00, wins = 2, losses = 0, updated_at = datetime('now') WHERE section_id = (SELECT id FROM sections WHERE slug = 'musica') AND name = 'Queen';
UPDATE items SET elo = 1000.74, wins = 1, losses = 1, updated_at = datetime('now') WHERE section_id = (SELECT id FROM sections WHERE slug = 'musica') AND name = 'Michael Jackson';
UPDATE items SET elo = 983.26, wins = 1, losses = 2, updated_at = datetime('now') WHERE section_id = (SELECT id FROM sections WHERE slug = 'musica') AND name = 'Shakira';
UPDATE items SET elo = 984.00, wins = 0, losses = 1, updated_at = datetime('now') WHERE section_id = (SELECT id FROM sections WHERE slug = 'musica') AND name = 'Los Beatles';

INSERT INTO votes (section_id, winner_id, loser_id, voter_token)
SELECT s.id, w.id, l.id, 'comida-seed-1'
FROM sections s
JOIN items w ON w.section_id = s.id AND w.name = 'Pizza'
JOIN items l ON l.section_id = s.id AND l.name = 'Tacos'
WHERE s.slug = 'comida'
  AND NOT EXISTS (
    SELECT 1 FROM votes v
    WHERE v.section_id = s.id AND v.voter_token = 'comida-seed-1'
  );
INSERT INTO votes (section_id, winner_id, loser_id, voter_token)
SELECT s.id, w.id, l.id, 'comida-seed-2'
FROM sections s
JOIN items w ON w.section_id = s.id AND w.name = 'Hamburguesa'
JOIN items l ON l.section_id = s.id AND l.name = 'Sushi'
WHERE s.slug = 'comida'
  AND NOT EXISTS (
    SELECT 1 FROM votes v
    WHERE v.section_id = s.id AND v.voter_token = 'comida-seed-2'
  );
INSERT INTO votes (section_id, winner_id, loser_id, voter_token)
SELECT s.id, w.id, l.id, 'comida-seed-3'
FROM sections s
JOIN items w ON w.section_id = s.id AND w.name = 'Pizza'
JOIN items l ON l.section_id = s.id AND l.name = 'Hamburguesa'
WHERE s.slug = 'comida'
  AND NOT EXISTS (
    SELECT 1 FROM votes v
    WHERE v.section_id = s.id AND v.voter_token = 'comida-seed-3'
  );
INSERT INTO votes (section_id, winner_id, loser_id, voter_token)
SELECT s.id, w.id, l.id, 'comida-seed-4'
FROM sections s
JOIN items w ON w.section_id = s.id AND w.name = 'Tacos'
JOIN items l ON l.section_id = s.id AND l.name = 'Hamburguesa'
WHERE s.slug = 'comida'
  AND NOT EXISTS (
    SELECT 1 FROM votes v
    WHERE v.section_id = s.id AND v.voter_token = 'comida-seed-4'
  );
UPDATE items SET elo = 1032.00, wins = 2, losses = 0, updated_at = datetime('now') WHERE section_id = (SELECT id FROM sections WHERE slug = 'comida') AND name = 'Pizza';
UPDATE items SET elo = 1000.74, wins = 1, losses = 1, updated_at = datetime('now') WHERE section_id = (SELECT id FROM sections WHERE slug = 'comida') AND name = 'Tacos';
UPDATE items SET elo = 983.26, wins = 1, losses = 2, updated_at = datetime('now') WHERE section_id = (SELECT id FROM sections WHERE slug = 'comida') AND name = 'Hamburguesa';
UPDATE items SET elo = 984.00, wins = 0, losses = 1, updated_at = datetime('now') WHERE section_id = (SELECT id FROM sections WHERE slug = 'comida') AND name = 'Sushi';

INSERT INTO votes (section_id, winner_id, loser_id, voter_token)
SELECT s.id, w.id, l.id, 'lugares-del-mundo-seed-1'
FROM sections s
JOIN items w ON w.section_id = s.id AND w.name = 'Machu Picchu'
JOIN items l ON l.section_id = s.id AND l.name = 'París'
WHERE s.slug = 'lugares-del-mundo'
  AND NOT EXISTS (
    SELECT 1 FROM votes v
    WHERE v.section_id = s.id AND v.voter_token = 'lugares-del-mundo-seed-1'
  );
INSERT INTO votes (section_id, winner_id, loser_id, voter_token)
SELECT s.id, w.id, l.id, 'lugares-del-mundo-seed-2'
FROM sections s
JOIN items w ON w.section_id = s.id AND w.name = 'Tokio'
JOIN items l ON l.section_id = s.id AND l.name = 'Venecia'
WHERE s.slug = 'lugares-del-mundo'
  AND NOT EXISTS (
    SELECT 1 FROM votes v
    WHERE v.section_id = s.id AND v.voter_token = 'lugares-del-mundo-seed-2'
  );
INSERT INTO votes (section_id, winner_id, loser_id, voter_token)
SELECT s.id, w.id, l.id, 'lugares-del-mundo-seed-3'
FROM sections s
JOIN items w ON w.section_id = s.id AND w.name = 'Machu Picchu'
JOIN items l ON l.section_id = s.id AND l.name = 'Tokio'
WHERE s.slug = 'lugares-del-mundo'
  AND NOT EXISTS (
    SELECT 1 FROM votes v
    WHERE v.section_id = s.id AND v.voter_token = 'lugares-del-mundo-seed-3'
  );
INSERT INTO votes (section_id, winner_id, loser_id, voter_token)
SELECT s.id, w.id, l.id, 'lugares-del-mundo-seed-4'
FROM sections s
JOIN items w ON w.section_id = s.id AND w.name = 'París'
JOIN items l ON l.section_id = s.id AND l.name = 'Tokio'
WHERE s.slug = 'lugares-del-mundo'
  AND NOT EXISTS (
    SELECT 1 FROM votes v
    WHERE v.section_id = s.id AND v.voter_token = 'lugares-del-mundo-seed-4'
  );
UPDATE items SET elo = 1032.00, wins = 2, losses = 0, updated_at = datetime('now') WHERE section_id = (SELECT id FROM sections WHERE slug = 'lugares-del-mundo') AND name = 'Machu Picchu';
UPDATE items SET elo = 1000.74, wins = 1, losses = 1, updated_at = datetime('now') WHERE section_id = (SELECT id FROM sections WHERE slug = 'lugares-del-mundo') AND name = 'París';
UPDATE items SET elo = 983.26, wins = 1, losses = 2, updated_at = datetime('now') WHERE section_id = (SELECT id FROM sections WHERE slug = 'lugares-del-mundo') AND name = 'Tokio';
UPDATE items SET elo = 984.00, wins = 0, losses = 1, updated_at = datetime('now') WHERE section_id = (SELECT id FROM sections WHERE slug = 'lugares-del-mundo') AND name = 'Venecia';

INSERT INTO votes (section_id, winner_id, loser_id, voter_token)
SELECT s.id, w.id, l.id, 'mejores-asesinatos-seed-1'
FROM sections s
JOIN items w ON w.section_id = s.id AND w.name = 'Asesinato de Julio César'
JOIN items l ON l.section_id = s.id AND l.name = 'Asesinato de Lincoln'
WHERE s.slug = 'mejores-asesinatos'
  AND NOT EXISTS (
    SELECT 1 FROM votes v
    WHERE v.section_id = s.id AND v.voter_token = 'mejores-asesinatos-seed-1'
  );
INSERT INTO votes (section_id, winner_id, loser_id, voter_token)
SELECT s.id, w.id, l.id, 'mejores-asesinatos-seed-2'
FROM sections s
JOIN items w ON w.section_id = s.id AND w.name = 'Asesinato de Francisco Fernando'
JOIN items l ON l.section_id = s.id AND l.name = 'Asesinato de JFK'
WHERE s.slug = 'mejores-asesinatos'
  AND NOT EXISTS (
    SELECT 1 FROM votes v
    WHERE v.section_id = s.id AND v.voter_token = 'mejores-asesinatos-seed-2'
  );
INSERT INTO votes (section_id, winner_id, loser_id, voter_token)
SELECT s.id, w.id, l.id, 'mejores-asesinatos-seed-3'
FROM sections s
JOIN items w ON w.section_id = s.id AND w.name = 'Asesinato de Julio César'
JOIN items l ON l.section_id = s.id AND l.name = 'Asesinato de Francisco Fernando'
WHERE s.slug = 'mejores-asesinatos'
  AND NOT EXISTS (
    SELECT 1 FROM votes v
    WHERE v.section_id = s.id AND v.voter_token = 'mejores-asesinatos-seed-3'
  );
INSERT INTO votes (section_id, winner_id, loser_id, voter_token)
SELECT s.id, w.id, l.id, 'mejores-asesinatos-seed-4'
FROM sections s
JOIN items w ON w.section_id = s.id AND w.name = 'Asesinato de Lincoln'
JOIN items l ON l.section_id = s.id AND l.name = 'Asesinato de Francisco Fernando'
WHERE s.slug = 'mejores-asesinatos'
  AND NOT EXISTS (
    SELECT 1 FROM votes v
    WHERE v.section_id = s.id AND v.voter_token = 'mejores-asesinatos-seed-4'
  );
UPDATE items SET elo = 1032.00, wins = 2, losses = 0, updated_at = datetime('now') WHERE section_id = (SELECT id FROM sections WHERE slug = 'mejores-asesinatos') AND name = 'Asesinato de Julio César';
UPDATE items SET elo = 1000.74, wins = 1, losses = 1, updated_at = datetime('now') WHERE section_id = (SELECT id FROM sections WHERE slug = 'mejores-asesinatos') AND name = 'Asesinato de Lincoln';
UPDATE items SET elo = 983.26, wins = 1, losses = 2, updated_at = datetime('now') WHERE section_id = (SELECT id FROM sections WHERE slug = 'mejores-asesinatos') AND name = 'Asesinato de Francisco Fernando';
UPDATE items SET elo = 984.00, wins = 0, losses = 1, updated_at = datetime('now') WHERE section_id = (SELECT id FROM sections WHERE slug = 'mejores-asesinatos') AND name = 'Asesinato de JFK';

INSERT INTO votes (section_id, winner_id, loser_id, voter_token)
SELECT s.id, w.id, l.id, 'mejores-guerras-seed-1'
FROM sections s
JOIN items w ON w.section_id = s.id AND w.name = 'Segunda Guerra Mundial'
JOIN items l ON l.section_id = s.id AND l.name = 'Guerra de Troya'
WHERE s.slug = 'mejores-guerras'
  AND NOT EXISTS (
    SELECT 1 FROM votes v
    WHERE v.section_id = s.id AND v.voter_token = 'mejores-guerras-seed-1'
  );
INSERT INTO votes (section_id, winner_id, loser_id, voter_token)
SELECT s.id, w.id, l.id, 'mejores-guerras-seed-2'
FROM sections s
JOIN items w ON w.section_id = s.id AND w.name = 'Guerras Napoleónicas'
JOIN items l ON l.section_id = s.id AND l.name = 'Guerra Fría'
WHERE s.slug = 'mejores-guerras'
  AND NOT EXISTS (
    SELECT 1 FROM votes v
    WHERE v.section_id = s.id AND v.voter_token = 'mejores-guerras-seed-2'
  );
INSERT INTO votes (section_id, winner_id, loser_id, voter_token)
SELECT s.id, w.id, l.id, 'mejores-guerras-seed-3'
FROM sections s
JOIN items w ON w.section_id = s.id AND w.name = 'Segunda Guerra Mundial'
JOIN items l ON l.section_id = s.id AND l.name = 'Guerras Napoleónicas'
WHERE s.slug = 'mejores-guerras'
  AND NOT EXISTS (
    SELECT 1 FROM votes v
    WHERE v.section_id = s.id AND v.voter_token = 'mejores-guerras-seed-3'
  );
INSERT INTO votes (section_id, winner_id, loser_id, voter_token)
SELECT s.id, w.id, l.id, 'mejores-guerras-seed-4'
FROM sections s
JOIN items w ON w.section_id = s.id AND w.name = 'Guerra de Troya'
JOIN items l ON l.section_id = s.id AND l.name = 'Guerras Napoleónicas'
WHERE s.slug = 'mejores-guerras'
  AND NOT EXISTS (
    SELECT 1 FROM votes v
    WHERE v.section_id = s.id AND v.voter_token = 'mejores-guerras-seed-4'
  );
UPDATE items SET elo = 1032.00, wins = 2, losses = 0, updated_at = datetime('now') WHERE section_id = (SELECT id FROM sections WHERE slug = 'mejores-guerras') AND name = 'Segunda Guerra Mundial';
UPDATE items SET elo = 1000.74, wins = 1, losses = 1, updated_at = datetime('now') WHERE section_id = (SELECT id FROM sections WHERE slug = 'mejores-guerras') AND name = 'Guerra de Troya';
UPDATE items SET elo = 983.26, wins = 1, losses = 2, updated_at = datetime('now') WHERE section_id = (SELECT id FROM sections WHERE slug = 'mejores-guerras') AND name = 'Guerras Napoleónicas';
UPDATE items SET elo = 984.00, wins = 0, losses = 1, updated_at = datetime('now') WHERE section_id = (SELECT id FROM sections WHERE slug = 'mejores-guerras') AND name = 'Guerra Fría';

INSERT INTO votes (section_id, winner_id, loser_id, voter_token)
SELECT s.id, w.id, l.id, 'mejores-dictadores-seed-1'
FROM sections s
JOIN items w ON w.section_id = s.id AND w.name = 'Julio César'
JOIN items l ON l.section_id = s.id AND l.name = 'Napoleón Bonaparte'
WHERE s.slug = 'mejores-dictadores'
  AND NOT EXISTS (
    SELECT 1 FROM votes v
    WHERE v.section_id = s.id AND v.voter_token = 'mejores-dictadores-seed-1'
  );
INSERT INTO votes (section_id, winner_id, loser_id, voter_token)
SELECT s.id, w.id, l.id, 'mejores-dictadores-seed-2'
FROM sections s
JOIN items w ON w.section_id = s.id AND w.name = 'César Augusto'
JOIN items l ON l.section_id = s.id AND l.name = 'Gengis Kan'
WHERE s.slug = 'mejores-dictadores'
  AND NOT EXISTS (
    SELECT 1 FROM votes v
    WHERE v.section_id = s.id AND v.voter_token = 'mejores-dictadores-seed-2'
  );
INSERT INTO votes (section_id, winner_id, loser_id, voter_token)
SELECT s.id, w.id, l.id, 'mejores-dictadores-seed-3'
FROM sections s
JOIN items w ON w.section_id = s.id AND w.name = 'Julio César'
JOIN items l ON l.section_id = s.id AND l.name = 'César Augusto'
WHERE s.slug = 'mejores-dictadores'
  AND NOT EXISTS (
    SELECT 1 FROM votes v
    WHERE v.section_id = s.id AND v.voter_token = 'mejores-dictadores-seed-3'
  );
INSERT INTO votes (section_id, winner_id, loser_id, voter_token)
SELECT s.id, w.id, l.id, 'mejores-dictadores-seed-4'
FROM sections s
JOIN items w ON w.section_id = s.id AND w.name = 'Napoleón Bonaparte'
JOIN items l ON l.section_id = s.id AND l.name = 'César Augusto'
WHERE s.slug = 'mejores-dictadores'
  AND NOT EXISTS (
    SELECT 1 FROM votes v
    WHERE v.section_id = s.id AND v.voter_token = 'mejores-dictadores-seed-4'
  );
UPDATE items SET elo = 1032.00, wins = 2, losses = 0, updated_at = datetime('now') WHERE section_id = (SELECT id FROM sections WHERE slug = 'mejores-dictadores') AND name = 'Julio César';
UPDATE items SET elo = 1000.74, wins = 1, losses = 1, updated_at = datetime('now') WHERE section_id = (SELECT id FROM sections WHERE slug = 'mejores-dictadores') AND name = 'Napoleón Bonaparte';
UPDATE items SET elo = 983.26, wins = 1, losses = 2, updated_at = datetime('now') WHERE section_id = (SELECT id FROM sections WHERE slug = 'mejores-dictadores') AND name = 'César Augusto';
UPDATE items SET elo = 984.00, wins = 0, losses = 1, updated_at = datetime('now') WHERE section_id = (SELECT id FROM sections WHERE slug = 'mejores-dictadores') AND name = 'Gengis Kan';

-- Fotos reales remotas (Wikimedia Commons, sin copias locales)
UPDATE items SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9f/Goku_cosplay.jpg/960px-Goku_cosplay.jpg' WHERE section_id = (SELECT id FROM sections WHERE slug = 'personajes-ficticios') AND name = 'Goku';
UPDATE items SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/30/Batman_Cosplay_-_Dragon_Con_2012.jpg/960px-Batman_Cosplay_-_Dragon_Con_2012.jpg' WHERE section_id = (SELECT id FROM sections WHERE slug = 'personajes-ficticios') AND name = 'Batman';
UPDATE items SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b4/Darth_Vader_cosplay.JPG/960px-Darth_Vader_cosplay.JPG' WHERE section_id = (SELECT id FROM sections WHERE slug = 'personajes-ficticios') AND name = 'Darth Vader';
UPDATE items SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/cd/Sherlock_Holmes_Portrait_Paget.jpg/960px-Sherlock_Holmes_Portrait_Paget.jpg' WHERE section_id = (SELECT id FROM sections WHERE slug = 'personajes-ficticios') AND name = 'Sherlock Holmes';
UPDATE items SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a8/Taylor_Swift_The_Eras_Tour_%2853109376836%29.jpg/960px-Taylor_Swift_The_Eras_Tour_%2853109376836%29.jpg' WHERE section_id = (SELECT id FROM sections WHERE slug = 'celebridades') AND name = 'Taylor Swift';
UPDATE items SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0c/Zendaya_2019_by_Glenn_Francis.jpg/960px-Zendaya_2019_by_Glenn_Francis.jpg' WHERE section_id = (SELECT id FROM sections WHERE slug = 'celebridades') AND name = 'Zendaya';
UPDATE items SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e8/Margot_Robbie_%2828316659170%29.jpg/960px-Margot_Robbie_%2828316659170%29.jpg' WHERE section_id = (SELECT id FROM sections WHERE slug = 'celebridades') AND name = 'Margot Robbie';
UPDATE items SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Scarlett_Johansson.jpg/960px-Scarlett_Johansson.jpg' WHERE section_id = (SELECT id FROM sections WHERE slug = 'celebridades') AND name = 'Scarlett Johansson';
UPDATE items SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/e/e7/Instagram_logo_2016.svg' WHERE section_id = (SELECT id FROM sections WHERE slug = 'redes-sociales') AND name = 'Instagram';
UPDATE items SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/a/a6/Tiktok_icon.svg' WHERE section_id = (SELECT id FROM sections WHERE slug = 'redes-sociales') AND name = 'TikTok';
UPDATE items SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/b/b4/Reddit_logo.svg' WHERE section_id = (SELECT id FROM sections WHERE slug = 'redes-sociales') AND name = 'Reddit';
UPDATE items SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/c/ce/X_logo_2023.svg' WHERE section_id = (SELECT id FROM sections WHERE slug = 'redes-sociales') AND name = 'X (Twitter)';
UPDATE items SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/6/6b/WhatsApp.svg' WHERE section_id = (SELECT id FROM sections WHERE slug = 'aplicaciones') AND name = 'WhatsApp';
UPDATE items SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/0/09/YouTube_full-color_icon_%282017%29.svg' WHERE section_id = (SELECT id FROM sections WHERE slug = 'aplicaciones') AND name = 'YouTube';
UPDATE items SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/8/84/Spotify_icon.svg' WHERE section_id = (SELECT id FROM sections WHERE slug = 'aplicaciones') AND name = 'Spotify';
UPDATE items SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/a/aa/Google_Maps_icon_%282020%29.svg' WHERE section_id = (SELECT id FROM sections WHERE slug = 'aplicaciones') AND name = 'Google Maps';
UPDATE items SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/1/18/Netflix_2016_N_logo.svg' WHERE section_id = (SELECT id FROM sections WHERE slug = 'plataformas-digitales') AND name = 'Netflix';
UPDATE items SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/8/83/Steam_icon_logo.svg' WHERE section_id = (SELECT id FROM sections WHERE slug = 'plataformas-digitales') AND name = 'Steam';
UPDATE items SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/d/d3/Twitch_Glitch_Logo_Purple.svg' WHERE section_id = (SELECT id FROM sections WHERE slug = 'plataformas-digitales') AND name = 'Twitch';
UPDATE items SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/3/3e/Disney%2B_logo.svg' WHERE section_id = (SELECT id FROM sections WHERE slug = 'plataformas-digitales') AND name = 'Disney+';
UPDATE items SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/cf/Michael_C._Hall_2011.jpg/960px-Michael_C._Hall_2011.jpg' WHERE section_id = (SELECT id FROM sections WHERE slug = 'mejores-asesinos-en-serie') AND name = 'Dexter Morgan';
UPDATE items SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/72/Anthony_Hopkins.jpg/960px-Anthony_Hopkins.jpg' WHERE section_id = (SELECT id FROM sections WHERE slug = 'mejores-asesinos-en-serie') AND name = 'Hannibal Lecter';
UPDATE items SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/45/Jodie_Comer_2023.jpg/960px-Jodie_Comer_2023.jpg' WHERE section_id = (SELECT id FROM sections WHERE slug = 'mejores-asesinos-en-serie') AND name = 'Villanelle';
UPDATE items SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a0/Light_Yagami_Cosplay.jpg/960px-Light_Yagami_Cosplay.jpg' WHERE section_id = (SELECT id FROM sections WHERE slug = 'mejores-asesinos-en-serie') AND name = 'Light Yagami';
UPDATE items SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/47/Louis_Rhead_Robin_Hood.jpg/960px-Louis_Rhead_Robin_Hood.jpg' WHERE section_id = (SELECT id FROM sections WHERE slug = 'mejores-criminales') AND name = 'Robin Hood';
UPDATE items SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b0/Arsene_Lupin_1907_French_edition.jpg/960px-Arsene_Lupin_1907_French_edition.jpg' WHERE section_id = (SELECT id FROM sections WHERE slug = 'mejores-criminales') AND name = 'Arsène Lupin';
UPDATE items SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a1/The_Mark_of_Zorro_%281920%29_-_3.jpg/960px-The_Mark_of_Zorro_%281920%29_-_3.jpg' WHERE section_id = (SELECT id FROM sections WHERE slug = 'mejores-criminales') AND name = 'Zorro';
UPDATE items SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d1/San_Diego_Comic-Con_2012_-_Carmen_Sandiego_%287585281394%29.jpg/960px-San_Diego_Comic-Con_2012_-_Carmen_Sandiego_%287585281394%29.jpg' WHERE section_id = (SELECT id FROM sections WHERE slug = 'mejores-criminales') AND name = 'Carmen Sandiego';
UPDATE items SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/eb/Vincenzo_Camuccini_-_La_morte_di_Cesare.jpg/960px-Vincenzo_Camuccini_-_La_morte_di_Cesare.jpg' WHERE section_id = (SELECT id FROM sections WHERE slug = 'mejores-asesinatos') AND name = 'Asesinato de Julio César';
UPDATE items SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/af/Assassination_of_President_Lincoln_%28color%29_-_Currier_and_Ives.jpg/960px-Assassination_of_President_Lincoln_%28color%29_-_Currier_and_Ives.jpg' WHERE section_id = (SELECT id FROM sections WHERE slug = 'mejores-asesinatos') AND name = 'Asesinato de Lincoln';
UPDATE items SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4b/DC-1914-27-d-Sarajevo.jpg/960px-DC-1914-27-d-Sarajevo.jpg' WHERE section_id = (SELECT id FROM sections WHERE slug = 'mejores-asesinatos') AND name = 'Asesinato de Francisco Fernando';
UPDATE items SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/40/Motorcade_on_Main.jpg/960px-Motorcade_on_Main.jpg' WHERE section_id = (SELECT id FROM sections WHERE slug = 'mejores-asesinatos') AND name = 'Asesinato de JFK';
UPDATE items SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/16/Raising_the_Flag_on_Iwo_Jima,_by_Joe_Rosenthal.jpg/960px-Raising_the_Flag_on_Iwo_Jima,_by_Joe_Rosenthal.jpg' WHERE section_id = (SELECT id FROM sections WHERE slug = 'mejores-guerras') AND name = 'Segunda Guerra Mundial';
UPDATE items SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/18/Giovanni_Domenico_Tiepolo_-_The_Procession_of_the_Trojan_Horse_in_Troy_-_WGA22382.jpg/960px-Giovanni_Domenico_Tiepolo_-_The_Procession_of_the_Trojan_Horse_in_Troy_-_WGA22382.jpg' WHERE section_id = (SELECT id FROM sections WHERE slug = 'mejores-guerras') AND name = 'Guerra de Troya';
UPDATE items SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/99/Sadler,_Battle_of_Waterloo.jpg/960px-Sadler,_Battle_of_Waterloo.jpg' WHERE section_id = (SELECT id FROM sections WHERE slug = 'mejores-guerras') AND name = 'Guerras Napoleónicas';
UPDATE items SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/25/BerlinWall-BrandenburgGate.jpg/960px-BerlinWall-BrandenburgGate.jpg' WHERE section_id = (SELECT id FROM sections WHERE slug = 'mejores-guerras') AND name = 'Guerra Fría';
UPDATE items SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/be/Bust_of_Gaius_Iulius_Caesar_in_Naples.jpg/960px-Bust_of_Gaius_Iulius_Caesar_in_Naples.jpg' WHERE section_id = (SELECT id FROM sections WHERE slug = 'mejores-dictadores') AND name = 'Julio César';
UPDATE items SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/31/David_-_Napoleon_crossing_the_Alps_-_Malmaison1.jpg/960px-David_-_Napoleon_crossing_the_Alps_-_Malmaison1.jpg' WHERE section_id = (SELECT id FROM sections WHERE slug = 'mejores-dictadores') AND name = 'Napoleón Bonaparte';
UPDATE items SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/eb/Statue-Augustus.jpg/960px-Statue-Augustus.jpg' WHERE section_id = (SELECT id FROM sections WHERE slug = 'mejores-dictadores') AND name = 'César Augusto';
UPDATE items SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/35/YuanEmperorAlbumGenghisPortrait.jpg/960px-YuanEmperorAlbumGenghisPortrait.jpg' WHERE section_id = (SELECT id FROM sections WHERE slug = 'mejores-dictadores') AND name = 'Gengis Kan';
UPDATE items SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Cosplayer_of_Nezuko_Kamado_20190728a.jpg/960px-Cosplayer_of_Nezuko_Kamado_20190728a.jpg' WHERE section_id = (SELECT id FROM sections WHERE slug = 'anime-waifus') AND name = 'Nezuko Kamado';
UPDATE items SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/38/Cosplayer_of_Zero_Two,_Darling_in_the_Franxx_20181209c.jpg/960px-Cosplayer_of_Zero_Two,_Darling_in_the_Franxx_20181209c.jpg' WHERE section_id = (SELECT id FROM sections WHERE slug = 'anime-waifus') AND name = 'Zero Two';
UPDATE items SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/14/Anime_Expo_2015_-_Hinata_Hyuga_%2819672623342%29.jpg/960px-Anime_Expo_2015_-_Hinata_Hyuga_%2819672623342%29.jpg' WHERE section_id = (SELECT id FROM sections WHERE slug = 'anime-waifus') AND name = 'Hinata Hyuga';
UPDATE items SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/88/Cosplay_of_Kitagawa_Marin_%28ICA,_2022_-_day_2%29.jpg/960px-Cosplay_of_Kitagawa_Marin_%28ICA,_2022_-_day_2%29.jpg' WHERE section_id = (SELECT id FROM sections WHERE slug = 'anime-waifus') AND name = 'Marin Kitagawa';
UPDATE items SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/ef/Freddie_Mercury_performing_in_New_Haven,_CT,_November_1977.jpg/960px-Freddie_Mercury_performing_in_New_Haven,_CT,_November_1977.jpg' WHERE section_id = (SELECT id FROM sections WHERE slug = 'musica') AND name = 'Queen';
UPDATE items SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/31/Michael_Jackson_in_1988.jpg/960px-Michael_Jackson_in_1988.jpg' WHERE section_id = (SELECT id FROM sections WHERE slug = 'musica') AND name = 'Michael Jackson';
UPDATE items SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/79/Shakira_2014.jpg/960px-Shakira_2014.jpg' WHERE section_id = (SELECT id FROM sections WHERE slug = 'musica') AND name = 'Shakira';
UPDATE items SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/61/The_Beatles_arrive_at_JFK_Airport.jpg/960px-The_Beatles_arrive_at_JFK_Airport.jpg' WHERE section_id = (SELECT id FROM sections WHERE slug = 'musica') AND name = 'Los Beatles';
UPDATE items SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/91/Pizza-3007395.jpg/960px-Pizza-3007395.jpg' WHERE section_id = (SELECT id FROM sections WHERE slug = 'comida') AND name = 'Pizza';
UPDATE items SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3a/Tacos_al_pastor.jpg/960px-Tacos_al_pastor.jpg' WHERE section_id = (SELECT id FROM sections WHERE slug = 'comida') AND name = 'Tacos';
UPDATE items SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0a/In-N-Out_Burger_hamburgers_and_cheeseburgers.jpg/960px-In-N-Out_Burger_hamburgers_and_cheeseburgers.jpg' WHERE section_id = (SELECT id FROM sections WHERE slug = 'comida') AND name = 'Hamburguesa';
UPDATE items SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/60/Sushi_platter.jpg/960px-Sushi_platter.jpg' WHERE section_id = (SELECT id FROM sections WHERE slug = 'comida') AND name = 'Sushi';
UPDATE items SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/eb/Machu_Picchu,_Peru.jpg/960px-Machu_Picchu,_Peru.jpg' WHERE section_id = (SELECT id FROM sections WHERE slug = 'lugares-del-mundo') AND name = 'Machu Picchu';
UPDATE items SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0b/Eiffel_Tower_Paris.JPG/960px-Eiffel_Tower_Paris.JPG' WHERE section_id = (SELECT id FROM sections WHERE slug = 'lugares-del-mundo') AND name = 'París';
UPDATE items SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b3/Shibuya_Crossing_at_night.jpg/960px-Shibuya_Crossing_at_night.jpg' WHERE section_id = (SELECT id FROM sections WHERE slug = 'lugares-del-mundo') AND name = 'Tokio';
UPDATE items SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f4/Venice_Gondola_Grand_Canal.jpg/960px-Venice_Gondola_Grand_Canal.jpg' WHERE section_id = (SELECT id FROM sections WHERE slug = 'lugares-del-mundo') AND name = 'Venecia';
