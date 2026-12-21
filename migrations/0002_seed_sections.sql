-- Secciones iniciales de la comunidad (idempotente).
-- Son secciones públicas sin dueño: cualquiera con cuenta puede agregar participantes.

INSERT OR IGNORE INTO sections (slug, name, emoji, description, created_by) VALUES
  ('personajes-ficticios', 'Personajes ficticios', '', 'Los personajes más queridos (y temidos) del cómic, el anime, el cine y la literatura.', NULL),
  ('celebridades', 'Celebridades', '', 'Famosos de todos los ámbitos: ¿cuál gana el duelo de popularidad?', NULL),
  ('internet-y-tecnologia', 'Internet y tecnología', '', 'El mundo digital cara a cara: del hardware a las grandes plataformas.', NULL),
  ('redes-sociales', 'Redes sociales', '', '¿Cuál es la mejor red social? La comunidad decide.', NULL),
  ('aplicaciones', 'Aplicaciones', '', 'Apps que usamos todos los días, enfrentadas una a una.', NULL),
  ('plataformas-digitales', 'Plataformas digitales', '', 'Streaming, música, videojuegos y más: ¿qué plataforma prefieres?', NULL),
  ('tecnologia', 'Tecnología', '', 'Dispositivos, sistemas y avances que dividen opiniones.', NULL),
  ('historia-y-guerras', 'Historia y guerras', '', 'Conflictos y épocas pasadas: ¿cuál es la mejor historia?', NULL),
  ('guerras', 'Guerras', '', 'Las guerras más importantes de la historia, frente a frente.', NULL),
  ('batallas-historicas', 'Batallas históricas', '', 'Batallas decisivas y legendarias, votadas por la comunidad.', NULL),
  ('imperios', 'Imperios', '', 'Imperios que dominaron el mundo: ¿cuál fue el mayor?', NULL),
  ('acontecimientos-historicos', 'Acontecimientos históricos', '', 'Momentos que cambiaron el rumbo de la historia.', NULL),
  ('personajes-historicos', 'Personajes históricos', '', 'Déspotas, líderes y figuras de todos los tiempos.', NULL),
  ('dictadores', 'Dictadores', '', 'Los dictadores más conocidos de la historia, del peor modo posible.', NULL),
  ('lideres-historicos', 'Líderes históricos', '', 'Grandes líderes que marcaron una época.', NULL),
  ('gobernantes', 'Gobernantes', '', 'Reyes, emperadores y presidentes: ¿quién gobernó mejor?', NULL),
  ('figuras-politicas', 'Figuras políticas', '', 'Personajes de la política que marcaron al mundo.', NULL),
  ('misterio-y-curiosidades', 'Misterio y curiosidades', '', 'Enigmas, crímenes y datos que sorprenden a todos.', NULL),
  ('muertes-historicas', 'Muertes históricas', '', 'Muertes misteriosas y curiosas que dieron de qué hablar.', NULL),
  ('mejores-asesinos-en-serie', 'Mejores asesinos en serie', '', 'Los asesinos en serie más mediáticos, enfrentados en duelo.', NULL),
  ('mejores-criminales', 'Mejores criminales', '', 'Criminales y casos que se volvieron leyenda.', NULL);
