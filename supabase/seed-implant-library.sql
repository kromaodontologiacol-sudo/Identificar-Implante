-- ============================================================================
-- SEED: Biblioteca de implantes dentales para RAG
-- Ejecutar en Supabase SQL Editor
-- ============================================================================

-- Asegurarse que la tabla existe
CREATE TABLE IF NOT EXISTS implant_brand_library (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  brand_name TEXT NOT NULL,
  model_name TEXT NOT NULL,
  connection_type TEXT,
  platform TEXT,
  implant_body_shape TEXT,
  thread_pattern TEXT,
  apex_shape TEXT,
  collar_design TEXT,
  internal_geometry TEXT,
  radiographic_features TEXT[],
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Limpiar datos anteriores si existen
TRUNCATE implant_brand_library;

-- ============================================================================
-- NOBEL BIOCARE
-- ============================================================================
INSERT INTO implant_brand_library (brand_name, model_name, connection_type, implant_body_shape, thread_pattern, apex_shape, collar_design, radiographic_features, notes) VALUES
('Nobel Biocare', 'Nobel Active', 'Conexión cónica interna (Conical Connection)', 'Cónico agresivo (>15°)', 'Espiras variables: más profundas en zona coronal, más finas en ápice. Rosca en V con pitch variable', 'Autoroscante con 4 ranuras de corte', 'Microroscas cervicales (0.5mm)', ARRAY[
  'Silueta cónica muy marcada y agresiva',
  'Espiras profundas y variables a lo largo del cuerpo',
  'Ápice con cámaras de corte visibles en RX de calidad',
  'Plataforma más estrecha que el cuerpo (platform switching)',
  'Transición abrupta entre cuerpo y plataforma'
], 'Implante bandera de Nobel. Conicity muy reconocible. Frecuente en Colombia.'),

('Nobel Biocare', 'Nobel Replace CC', 'Tri-canal / Tri-lobe (TiUnite)', 'Cilíndrico-cónico moderado', 'Espiras trapezoidales uniformes, profundidad moderada', 'Redondeado atraumático', 'Cuello maquinado corto (0.8mm)', ARRAY[
  'Cuerpo cilíndrico-cónico con transición suave',
  'Espiras trapezoidales uniformes y regulares',
  'Sin microroscas cervicales prominentes',
  'Conexión Tri-canal no visible en RX convencional',
  'Ápice redondeado sin ranuras visibles'
], 'Diseño clásico de Nobel. Muy usado en restauraciones unitarias.'),

('Nobel Biocare', 'Brånemark MK III', 'Hexágono externo (External Hex)', 'Cilíndrico puro', 'Rosca en V clásica, profundidad baja-moderada, paso uniforme', 'Redondeado plano', 'Cuello pulido de 1.8mm a 3.4mm según versión', ARRAY[
  'Cuerpo perfectamente cilíndrico - diagnóstico diferencial clave',
  'Espiras finas y uniformes en toda la longitud',
  'Cuello pulido claramente visible como banda lisa en zona cervical',
  'Hexágono externo visible si hay componente protésico',
  'Imagen clásica - muy reproducible entre operadores'
], 'Implante original de Brånemark. Muchos en pacientes tratados antes del 2010.'),

('Nobel Biocare', 'Nobel Parallel CC', 'Conexión cónica interna (CC)', 'Cilíndrico puro bone level', 'Espiras moderadas uniformes, doble rosca en zona apical', 'Autoroscante suave', 'Sin cuello, bone level con microroscas', ARRAY[
  'Cilíndrico recto desde plataforma hasta ápice',
  'Doble rosca visible en tercio apical',
  'Sin cuello pulido - bone level',
  'Plataforma al nivel o ligeramente bajo el hueso crestal'
], 'Versión moderna bone level de Nobel. Alternativa al Brånemark.');

-- ============================================================================
-- STRAUMANN
-- ============================================================================
INSERT INTO implant_brand_library (brand_name, model_name, connection_type, implant_body_shape, thread_pattern, apex_shape, collar_design, radiographic_features, notes) VALUES
('Straumann', 'Bone Level Tapered (BLT)', 'Conexión cónica interna CrossFit RC/NC', 'Cónico moderado (8-12°)', 'Espiras en S (buttress invertido), paso variable con apretamiento progresivo', 'Autoroscante con cámaras apicales', 'Festoneado (scalloped) sin cuello pulido', ARRAY[
  'Silueta cónica moderada, más suave que Nobel Active',
  'Espiras en S características: asimetría visible en RX de alta resolución',
  'Festoneado cervical: borde superior ondulado no recto',
  'Conexión interna más ancha que el cuello del implante',
  'Ápice con diseño de láminas de corte'
], 'Implante más vendido de Straumann actualmente. Muy frecuente en clínicas especializadas.'),

('Straumann', 'Bone Level (BL)', 'Conexión cónica interna CrossFit RC/NC', 'Cilíndrico-cónico suave', 'Espiras moderadas uniformes SLA/SLActive', 'Redondeado atraumático', 'Sin cuello, bone level recto', ARRAY[
  'Cuerpo más cilíndrico que el BLT, conicidad mínima',
  'Espiras uniformes sin variación de profundidad',
  'Plataforma perpendicular al eje del implante',
  'Sin festoneado cervical - diferencia clave vs BLT'
], 'Predecesor del BLT. Frecuente en pacientes tratados 2005-2015.'),

('Straumann', 'Tissue Level (TL) Regular Neck', 'Octógono interno', 'Cilíndrico con hombro', 'Espiras finas SLA en zona apical, cuello liso cervical', 'Redondeado', 'Cuello pulido maquinado de 2.8mm - DISTINTIVO', ARRAY[
  'DIAGNÓSTICO: Banda cervical lisa/pulida de 2.8mm claramente visible en RX',
  'Transición abrupta entre cuello liso y cuerpo rugoso con espiras',
  'Cuello más ancho que el cuerpo del implante en algunos modelos',
  'Hombro plano visible a nivel de cresta ósea o supracrestal'
], 'El cuello pulido de 2.8mm es PATOGNOMÓNICO. Inconfundible en RX.'),

('Straumann', 'Tissue Level (TL) Narrow Neck', 'Octógono interno', 'Cilíndrico estrecho', 'Espiras finas', 'Redondeado', 'Cuello pulido de 1.8mm', ARRAY[
  'Cuello pulido de 1.8mm más estrecho - diferencia vs Regular Neck',
  'Diámetro total más estrecho, indicado en espacios reducidos',
  'La banda cervical pulida es visible pero más fina que el Regular'
], 'Para espacios reducidos. Diferenciarlo del TL Regular por grosor del cuello.');

-- ============================================================================
-- ASTRA TECH (Dentsply Sirona)
-- ============================================================================
INSERT INTO implant_brand_library (brand_name, model_name, connection_type, implant_body_shape, thread_pattern, apex_shape, collar_design, radiographic_features, notes) VALUES
('Astra Tech / Dentsply Sirona', 'OsseoSpeed EV', 'Conexión cónica interna 11° (Astra EV)', 'Cilíndrico-cónico suave', 'Doble rosca (double lead) con espiras en S', 'Autoroscante moderado', 'MicroThread™ cervical - PATOGNOMÓNICO', ARRAY[
  'DIAGNÓSTICO: MicroThread™ = microroscas muy finas y densas en zona cervical (1-2mm apical a plataforma)',
  'Las microroscas cervicales son más finas y apretadas que el resto del cuerpo',
  'Doble rosca en cuerpo principal da apariencia de espiras más densas',
  'Conexión cónica interna no visible pero ángulo 11° diferencia de Straumann 15°',
  'Zona de transición cuello-cuerpo claramente definida'
], 'El MicroThread cervical es inconfundible. Alta frecuencia en mercado latinoamericano.'),

('Astra Tech / Dentsply Sirona', 'OsseoSpeed TX', 'Conexión cónica interna 11°', 'Cónico', 'Espiras variables con modificación en S', 'Autoroscante', 'MicroThread™ cervical', ARRAY[
  'Similar al EV pero versión anterior',
  'MicroThread cervical presente y distintivo',
  'Conicidad más marcada que el EV'
], 'Predecesor del EV. Mismo criterio diagnóstico: MicroThread.'),

('Dentsply Sirona', 'XiVE S', 'Hexágono interno profundo', 'Cilíndrico con ápice cónico', 'Espiras con doble paso (self-tapping)', 'Autoroscante con ranuras', 'Cuello maquinado de 1.6mm', ARRAY[
  'Cuello pulido corto visible en zona cervical',
  'Transición cuerpo-ápice cónico marcada',
  'Espiras de doble paso: apariencia densa en cuerpo'
], 'Menos frecuente actualmente. Reconocible por cuello + transición cilíndrico-cónica.');

-- ============================================================================
-- ZIMMER BIOMET
-- ============================================================================
INSERT INTO implant_brand_library (brand_name, model_name, connection_type, implant_body_shape, thread_pattern, apex_shape, collar_design, radiographic_features, notes) VALUES
('Zimmer Biomet', 'Tapered Screw-Vent (TSV)', 'Hexágono interno profundo (2.4mm)', 'Cónico agresivo', 'Espiras profundas tipo buttress, paso variable', 'Autoroscante con cámaras múltiples', 'Microroscas cervicales moderadas', ARRAY[
  'Conicidad agresiva similar al Nobel Active pero con espiras buttress no en V',
  'Espiras buttress: cara mesial casi perpendicular, cara distal inclinada',
  'Múltiples cámaras apicales visibles en buena RX',
  'Microroscas cervicales menos prominentes que Astra'
], 'Competidor directo del Nobel Active en el segmento premium.'),

('Zimmer Biomet', '3i T3', 'Hexágono interno', 'Cilíndrico-cónico', 'Rosca triangular con sección transversal única - DISTINTIVA', 'Autoroscante moderado', 'Sin cuello prominente', ARRAY[
  'DIAGNÓSTICO: Rosca triangular única - en sección transversal forma triángulo equilátero',
  'Las espiras tienen aspecto diferente a cualquier otro implante',
  'Cuerpo con mezcla cilíndrico-cónico suave',
  'Vista periapical muestra espiras con patrón triangular reconocible'
], 'La rosca triangular T3 es única en el mercado. Si se ve ese patrón = 3i T3.'),

('Zimmer Biomet', 'Contour', 'Hexágono interno', 'Festoneado (scalloped body)', 'Espiras festoneadas siguiendo contorno', 'Redondeado', 'Perfil anatómico', ARRAY[
  'Contorno festoneado del cuerpo: forma ondulada no cilíndrica',
  'Diseño anatómico para preservar hueso interproximal',
  'Poco frecuente - diagnóstico diferencial por forma irregular'
], 'Poco común. Su forma festoneada lo hace inconfundible si se identifica.');

-- ============================================================================
-- BIOHORIZONS
-- ============================================================================
INSERT INTO implant_brand_library (brand_name, model_name, connection_type, implant_body_shape, thread_pattern, apex_shape, collar_design, radiographic_features, notes) VALUES
('BioHorizons', 'Tapered Internal', 'Conexión cónica interna 3.0mm', 'Cónico moderado', 'Espiras profundas tipo buttress con microhilos cervicales', 'Autoroscante', 'Laser-Lok™ - microranuras por láser', ARRAY[
  'Laser-Lok: zona cervical con microranuras por láser - aspecto diferente en RX de alta res.',
  'Conexión interna cónica de 3.0mm más pequeña que competidores',
  'Espiras buttress en cuerpo principal',
  'Zona Laser-Lok puede verse como banda diferenciada bajo microscopio'
], 'El Laser-Lok es diferenciador pero requiere buena calidad de imagen para verlo.'),

('BioHorizons', 'Tapered Pro', 'Conexión cónica interna', 'Cónico moderado', 'Espiras profundas variables', 'Autoroscante con cámaras', 'Microhilos cervicales', ARRAY[
  'Similar al Tapered Internal pero más reciente',
  'Conicidad moderada-alta',
  'Espiras variables con profundidad mayor en zona media'
], 'Versión evolucionada del Tapered Internal.');

-- ============================================================================
-- MIS IMPLANTS
-- ============================================================================
INSERT INTO implant_brand_library (brand_name, model_name, connection_type, implant_body_shape, thread_pattern, apex_shape, collar_design, radiographic_features, notes) VALUES
('MIS Implants', 'Seven', 'Hexágono interno', 'Cilíndrico-cónico', 'Doble rosca con espiras profundas en zona media', 'Autoroscante con ranuras', 'Microroscas cervicales', ARRAY[
  'Doble rosca: las espiras aparecen más juntas/densas que implantes de simple rosca',
  'Zona media con espiras más profundas que zona cervical y apical',
  'Cuello con pequeñas microroscas de transición',
  'Imagen general: compacto y con espiras muy regulares'
], 'Implante popular en Latinoamérica por costo-efectividad. Frecuente en Colombia.'),

('MIS Implants', 'C1', 'Conexión cónica (cono morse)', 'Cónico', 'Espiras únicas con patrón en espiral diferenciado', 'Autoroscante', 'Sin cuello prominente', ARRAY[
  'Conexión cónica tipo cono morse más pronunciado',
  'Espiras con patrón en espiral claramente diferente al Seven',
  'Conicidad más agresiva que el Seven'
], 'La conexión cónica lo diferencia del Seven. Menos frecuente.');

-- ============================================================================
-- OSSTEM
-- ============================================================================
INSERT INTO implant_brand_library (brand_name, model_name, connection_type, implant_body_shape, thread_pattern, apex_shape, collar_design, radiographic_features, notes) VALUES
('Osstem', 'TS III', 'Conexión cónica interna (16°)', 'Cónico moderado', 'Doble rosca con espiras moderadas, paso variable', 'Autoroscante moderado', 'Sin cuello - bone level', ARRAY[
  'Conexión cónica interna 16° - similar a Neodent Grand Morse',
  'Doble rosca visible como espiras más densas',
  'Conicidad moderada uniforme',
  'Frecuente en mercado asiático y latinoamericano por precio'
], 'Implante coreano muy popular en Latinoamérica. Precio competitivo.'),

('Osstem', 'SS III', 'Hexágono interno', 'Cilíndrico', 'Espiras uniformes moderadas', 'Redondeado', 'Cuello corto maquinado', ARRAY[
  'Cilíndrico puro con hexágono interno',
  'Espiras regulares y uniformes sin variación',
  'Cuello maquinado corto visible como banda lisa',
  'Similar al Brånemark pero con conexión interna'
], 'Versión tissue level de Osstem. Diferenciarlo del Brånemark por conexión interna vs externa.');

-- ============================================================================
-- NEODENT (Straumann Group)
-- ============================================================================
INSERT INTO implant_brand_library (brand_name, model_name, connection_type, implant_body_shape, thread_pattern, apex_shape, collar_design, radiographic_features, notes) VALUES
('Neodent', 'Grand Morse (GM)', 'Cono Morse 16° - DIAGNÓSTICO', 'Cilíndrico-cónico suave', 'Espiras helicoidal tipo Helix con profundidad moderada', 'Autoroscante con ranuras', 'Sin cuello - bone level', ARRAY[
  'DIAGNÓSTICO: Cono Morse 16° muy pronunciado internamente',
  'Sin escalón en plataforma (platform switching integrado)',
  'Espiras Helix: perfil suave y regular en toda la longitud',
  'Difícil ver el cono morse sin componente protésico visible'
], 'Parte del grupo Straumann. Muy popular en Brasil y creciendo en Colombia. El cono morse 16° es su sello.'),

('Neodent', 'Helix CM', 'Cono Morse', 'Cónico', 'Espiras helicoidal profundas', 'Autoroscante', 'Microroscas', ARRAY[
  'Conicidad más marcada que el Grand Morse',
  'Espiras helicoidales profundas y regulares',
  'Conexión cono morse similar al GM'
], 'Variante más cónica del GM. Indicado para hueso comprometido.');

-- ============================================================================
-- MEGAGEN
-- ============================================================================
INSERT INTO implant_brand_library (brand_name, model_name, connection_type, implant_body_shape, thread_pattern, apex_shape, collar_design, radiographic_features, notes) VALUES
('MegaGen', 'AnyRidge', 'Conexión cónica interna Multi-Unit', 'Cónico agresivo con espiras extremas', 'Espiras tipo cuchilla PATOGNOMÓNICAS - profundidad extrema >1mm', 'Autoroscante agresivo con cámaras grandes', 'Sin cuello - bone level', ARRAY[
  'PATOGNOMÓNICO: Espiras tipo cuchilla con profundidad >1mm, inconfundible',
  'Las espiras son las más profundas de cualquier implante comercial',
  'Conicidad muy agresiva combinada con espiras extremas',
  'Apariencia radiográfica: como un tornillo de madera por lo profundo de las espiras',
  'Si las espiras son extremadamente profundas = AnyRidge con >90% probabilidad'
], 'Las espiras tipo cuchilla lo hacen inconfundible. Si se ve ese patrón, confirmar AnyRidge.'),

('MegaGen', 'AnyOne', 'Hexágono interno / cónica', 'Cilíndrico-cónico', 'Espiras moderadas con paso variable', 'Autoroscante', 'Sin cuello', ARRAY[
  'Menos agresivo que el AnyRidge',
  'Espiras moderadas no tan profundas como el AnyRidge',
  'Patrón de espiras variable moderado'
], 'Versión más conservadora del AnyRidge.');

-- ============================================================================
-- BICON
-- ============================================================================
INSERT INTO implant_brand_library (brand_name, model_name, connection_type, implant_body_shape, thread_pattern, apex_shape, collar_design, radiographic_features, notes) VALUES
('Bicon', 'Short Implant', 'Conexión tipo latch (aletas internas)', 'Corto y ancho con aletas laterales en lugar de espiras', 'ALETAS en lugar de espiras - PATOGNOMÓNICO', 'Redondeado plano', 'Sin cuello, entrada al hueso directa', ARRAY[
  'INCONFUNDIBLE: Aletas laterales en lugar de espiras rosca convencional',
  'Cuerpo muy corto (5-6mm) y ancho comparado con otros implantes',
  'Imagen RX: parece un disco ancho con alas laterales',
  'Sin ningún parecido a otros implantes del mercado'
], 'Imposible confundir si se conoce. Las aletas son su firma única. Indicado en hueso corto.');

-- ============================================================================
-- DENTIUM
-- ============================================================================
INSERT INTO implant_brand_library (brand_name, model_name, connection_type, implant_body_shape, thread_pattern, apex_shape, collar_design, radiographic_features, notes) VALUES
('Dentium', 'Superline', 'Hexágono interno', 'Cilíndrico-cónico moderado', 'Espiras profundas con diseño de doble rosca en zona media', 'Autoroscante con ranuras', 'Microroscas cervicales', ARRAY[
  'Espiras profundas en zona media que se reducen hacia ápice y cuello',
  'Doble rosca en zona de mayor carga',
  'Microroscas cervicales menos prominentes que Astra'
], 'Implante coreano con buena presencia en mercado latinoamericano.'),

('Dentium', 'NR Line', 'Conexión cónica interna', 'Cónico', 'Espiras variables profundas', 'Autoroscante', 'Sin cuello bone level', ARRAY[
  'Conicidad moderada-alta',
  'Espiras variables con mayor profundidad en zona media',
  'Sin cuello visible'
], 'Versión bone level de Dentium.');

-- ============================================================================
-- ALPHA-BIO TEC (ICX)
-- ============================================================================
INSERT INTO implant_brand_library (brand_name, model_name, connection_type, implant_body_shape, thread_pattern, apex_shape, collar_design, radiographic_features, notes) VALUES
('Alpha-Bio Tec', 'ICX', 'Hexágono interno', 'Cilíndrico-cónico', 'Triple paso de rosca - DISTINTIVO', 'Autoroscante', 'Microroscas cervicales finas', ARRAY[
  'Triple paso de rosca: las espiras aparecen muy densas y juntas',
  'Mayor densidad de espiras que la mayoría de implantes por triple paso',
  'Microroscas cervicales finas',
  'Imagen: cuerpo muy "lleno" de espiras en toda la longitud'
], 'El triple paso de rosca crea una densidad de espiras característica.'),

('Alpha-Bio Tec', 'AB Implant', 'Hexágono interno', 'Cilíndrico', 'Rosca estándar uniforme', 'Redondeado', 'Cuello maquinado corto', ARRAY[
  'Diseño más conservador y clásico que el ICX',
  'Espiras uniformes moderadas',
  'Cuello maquinado visible'
], 'Línea más antigua de Alpha-Bio. Menos frecuente.');

-- ============================================================================
-- VERIFICACIÓN FINAL
-- ============================================================================
SELECT
  brand_name,
  COUNT(*) as modelos,
  array_agg(model_name ORDER BY model_name) as lista_modelos
FROM implant_brand_library
GROUP BY brand_name
ORDER BY brand_name;
