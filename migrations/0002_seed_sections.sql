-- Secciones iniciales de la comunidad (idempotente).
-- Son secciones públicas sin dueño: cualquiera con cuenta puede agregar participantes.

INSERT OR IGNORE INTO sections (slug, name, emoji, description, created_by) VALUES
  ('personajes-ficticios', 'Personajes ficticios', '', 'Los personajes más queridos (y temidos) del cómic, el anime, el cine y la literatura.', NULL),
  ('celebridades', 'Celebridades', '', '¿Quién es más guapa? Las famosas más icónicas enfrentadas una a una.', NULL),
  ('redes-sociales', 'Redes sociales', '', '¿Cuál es la mejor red social? La comunidad decide.', NULL),
  ('aplicaciones', 'Aplicaciones', '', 'Apps que usamos todos los días, enfrentadas una a una.', NULL),
  ('plataformas-digitales', 'Plataformas digitales', '', 'Streaming, música, videojuegos y más: ¿qué plataforma prefieres?', NULL),
  ('mejores-asesinos-en-serie', 'Mejores asesinos en serie', '', 'Los asesinos en serie más mediáticos de la ficción, enfrentados en duelo.', NULL),
  ('mejores-criminales', 'Mejores criminales', '', 'Criminales y casos que se volvieron leyenda.', NULL),
  ('mejores-asesinatos', 'Mejores asesinatos', '', 'Los asesinatos y magnicidios más recordados de la historia, enfrentados en duelo.', NULL),
  ('mejores-guerras', 'Mejores guerras', '', 'Las guerras y conflictos más estudiados de la historia. ¿Cuál cambió más el mundo?', NULL),
  ('mejores-dictadores', 'Mejores dictadores', '', 'Figuras históricas que concentraron todo el poder. ¿Cuál dejó mayor huella?', NULL),
  ('anime-waifus', 'Waifus de anime', '', '¿Quién es más guapa? Las waifus más queridas del anime enfrentadas una a una.', NULL),
  ('musica', 'Música', '', 'Artistas y bandas que todos hemos cantado a todo volumen.', NULL),
  ('comida', 'Comida', '', 'Platos y antojos que nunca fallan. ¿Cuál se lleva el trono?', NULL),
  ('lugares-del-mundo', 'Lugares del mundo', '', 'Destinos que dan ganas de hacer la maleta y desaparecer un rato.', NULL);

UPDATE sections
SET description = '¿Quién es más guapa? Las famosas más icónicas enfrentadas una a una.',
    updated_at = datetime('now')
WHERE slug = 'celebridades' AND created_by IS NULL;

UPDATE sections
SET description = '¿Quién es más guapa? Las waifus más queridas del anime enfrentadas una a una.',
    updated_at = datetime('now')
WHERE slug = 'anime-waifus' AND created_by IS NULL;
