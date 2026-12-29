import { SubjectActivity, SubjectId } from '../../types/planning';
import { ARTES_OTROS_ACTIVITIES } from './artes_otros';
import { CIENCIAS_MATE_ACTIVITIES } from './ciencias_mate';
import { FD_ACTIVITIES } from './fd';
import { HUMANIDADES_ACTIVITIES } from './humanidades';

export const ACTIVITIES_BY_SUBJECT: Record<SubjectId, string[]> = {
  ...HUMANIDADES_ACTIVITIES,
  ...CIENCIAS_MATE_ACTIVITIES,
  ...ARTES_OTROS_ACTIVITIES,
  ...FD_ACTIVITIES,
};

export const SUBJECT_TOPICS: Record<SubjectId, Record<1 | 2 | 3 | 4, { label: string; keywords: RegExp }>> = {
  lenguaje: {
    1: { label: 'Tema 1: Lectura y análisis literario (Narrativa y Lírica)', keywords: /narrativ|personaj|poema|líric|metáfora|mito|leyenda|epopeya|novela|microcuento|símbol|dramat|traged|comedia|monólogo|intertextual|cosmovisi/i },
    2: { label: 'Tema 2: Argumentación y medios de comunicación', keywords: /argument|debate|opinión|editorial|falacia|publicidad|prensa|noticia|mediátic|persuadir|discurso|mesa redonda|foro|estereotipo|carta|reseña/i },
    3: { label: 'Tema 3: Producción escrita, cohesión y ortografía', keywords: /escritura|redact|ensayo|ortograf|cohesi|conector|puntuaci|morfosint|crónica|paráfrasis|borrador|vocabulario|glosario|resumen|síntesis/i },
    4: { label: 'Tema 4: Oralidad, investigación y comunicación multimodal', keywords: /oral|exposici|podcast|entrevista|audienci|investigaci|fuente|apa|infografía|cómic|booktrailer|conversatorio|estaciones|ticket|metacognitiv/i },
  },
  matematica: {
    1: { label: 'Tema 1: Números, potencias, raíces y porcentajes', keywords: /entero|racional|fracci|decimal|porcentaje|potencia|raí|logaritm|pi|financiero|iva|interés|estimaci|cálculo mental|recta numérica|irracional/i },
    2: { label: 'Tema 2: Álgebra, ecuaciones y funciones', keywords: /algebra|ecuaci|inecuaci|funci|factoriz|sistema|pendiente|parábola|discriminante|vértice|patrón|proporcional|lineal|exponencial|cuadrática|vector/i },
    3: { label: 'Tema 3: Geometría, teoremas y cuerpos geométricos', keywords: /geométric|pitágoras|tales|euclides|trigonometr|homotecia|área|volumen|prisma|cilindro|cono|esfera|ángulo|teselaci|triángulo|círculo|cuerpo/i },
    4: { label: 'Tema 4: Estadística, datos y probabilidad', keywords: /estadístic|probabilid|dato|histograma|dispersión|muestreo|encuesta|azar|combinatoria|permutaci|percentil|cuartil|gráfico|árbol|correlación|incertidumbre/i },
  },
  historia: {
    1: { label: 'Tema 1: Historia universal, civilizaciones y modernidad', keywords: /civilizaci|antigua|edad media|hominiz|humanismo|ilustración|colonial|independencia|guerra fría|descolonización|totalitar|industrializ|línea de tiempo/i },
    2: { label: 'Tema 2: Historia de Chile, Estado y sociedad', keywords: /chile|araucanía|salitrera|sufragio|mujer|república|constitución|patrimonio|memoria|pueblos|transición|siglo xx|local|testimonio/i },
    3: { label: 'Tema 3: Geografía, territorio y sustentabilidad', keywords: /mapa|geográf|territori|riesgo|cuenca|satelit|climograma|ambiental|sustentab|ferroviaria|demográf|pirámide|migraci|globalizaci/i },
    4: { label: 'Tema 4: Ciudadanía, economía y análisis de fuentes', keywords: /económic|inflación|pib|presupuesto|ahorro|boleta|electoral|poderes del estado|ciudadan|políticas públicas|fuente|caricatura|ine|ensayo|juicio/i },
  },
  ciencias_naturales: {
    1: { label: 'Tema 1: Biología celular, cuerpo humano y salud', keywords: /célula|microscop|nutrici|digest|circulat|respirat|inmune|vacuna|patógeno|microorganis|sexual|menstrual|autocuidado|tejido/i },
    2: { label: 'Tema 2: Ecosistemas, fotosíntesis y medioambiente', keywords: /ecosistema|trófica|biodiversidad|fotosíntes|agua|suelo|araucanía|flora|fauna|invernadero|climátic|erosión|contaminaci|planta/i },
    3: { label: 'Tema 3: Física: fuerzas, electricidad, calor y Tierra', keywords: /fuerza|circuito|eléctric|calor|luz|espejo|prisma|imán|tectónica|sismo|volcán|presión|densidad|hooke|energía/i },
    4: { label: 'Tema 4: Química: materia, mezclas, átomos y gases', keywords: /mezcla|separación|filtración|destilación|átom|tabla periódica|gas|disoluci|soluto|cambio.*químic|laboratorio|hipótesis|gráfico|informe/i },
  },
  biologia: {
    1: { label: 'Tema 1: Genética, ADN y reproducción celular', keywords: /adn|genétic|punnett|mitosis|meiosis|mutaci|proteína|cariotipo|crispr|clonaci|transgénic|alélic|herencia|genealógic/i },
    2: { label: 'Tema 2: Evolución y biodiversidad', keywords: /evolu|selección natural|fósil|filogenétic|deriva|hardy|endosimbiótica|adaptaci|especie|biodiversidad|bosque|humedal/i },
    3: { label: 'Tema 3: Fisiología, sistema nervioso, endocrino e inmunidad', keywords: /nervioso|sinapsis|hormonal|endocrin|enzima|inmun|vacuna|glicemia|insulina|homeostasis|célula madre|receptor|pcr|membrana|ósmosis/i },
    4: { label: 'Tema 4: Ecología, flujos de energía y sustentabilidad', keywords: /ecológic|poblacion|trófica|biomasa|carbono|nitrógeno|sucesión|biomagnific|conservación|incendio|contaminante|campaña/i },
  },
  fisica: {
    1: { label: 'Tema 1: Ondas, sonido, luz y óptica', keywords: /onda|sonido|doppler|lente|espejo|luz|óptica|espectro|acústica|decibel|musical|polarización|electromagnético/i },
    2: { label: 'Tema 2: Cinemática, fuerzas y leyes de Newton', keywords: /rapidez|movimiento|aceleración|newton|cuerpo libre|fricción|roce|proyectil|circular|torque|palanca|vector|péndulo|gravedad/i },
    3: { label: 'Tema 3: Energía, momentum, fluidos y termodinámica', keywords: /energía|trabajo|potencia|colisi|momentum|impulso|térmic|calor|termodinámica|arquímedes|pascal|fluido|presión/i },
    4: { label: 'Tema 4: Electricidad, magnetismo, sismos y universo', keywords: /eléctric|ohm|circuito|multímetro|imán|inducci|sismo|richter|gravitación|orbital|telescopio|cosmolog|nuclear|radiacti/i },
  },
  quimica: {
    1: { label: 'Tema 1: Estructura atómica, enlace y nomenclatura', keywords: /modelos atómicos|isótopo|electrónica|periódica|lewis|enlace|rpecv|geometría|nomenclatura|iupac|\biones\b|cationes|llama|intermoleculares|tarjetas de iones|reactivos|hds|pictogramas/i },
    2: { label: 'Tema 2: Reacciones químicas, leyes ponderales y estequiometría', keywords: /ecuaci|balanceo|lavoisier|masa molar|moles|avogadro|estequiom|limitante|rendimiento|combustión|fermentación|fórmula empírica|gases ideales|entalpía|hess|oxidación|redox|masa y volumen/i },
    3: { label: 'Tema 3: Disoluciones, velocidad de reacción y equilibrio', keywords: /disoluci|solubilidad|soluciones|molares|dilución|coligativa|velocidad|activación|chatelier|equilibrio|cinética|agua|cristaliz/i },
    4: { label: 'Tema 4: Ácido-base, electroquímica, orgánica y química verde', keywords: /\bph\b|\bpoh\b|titulación|ácido|pila|electroquím|corrosión|hidrocarburo|funcional|orgánic|polímero|cromatografía|química verde|litio|ambiental|cocina/i },
  },
  ciencias_ciudadania: {
    1: { label: 'Tema 1: Bienestar y salud humana', keywords: /salud|nutric|sueño|enfermedad|vacuna|antibiótico|medicamento|adiccion|sexual|autocuidado|ergonomía|masa|auditiv/i },
    2: { label: 'Tema 2: Seguridad, prevención y gestión de riesgos', keywords: /riesgo|emergencia|sismo|volcán|incendio|vial|frenado|eléctrica|tóxic|primeros auxilios|evacuación|araucanía/i },
    3: { label: 'Tema 3: Ambiente, agua, energía y sostenibilidad', keywords: /agua|hídrica|carbono|aire|climátic|energía|electromovilidad|circular|residuo|humedal|leña|microplástico|agroecología/i },
    4: { label: 'Tema 4: Tecnología, ética y comunicación científica', keywords: /tecnolog|ia|biotecnolog|ético|biométrica|pseudociencia|stem|prototipo|divulgación|ciudadana|encuesta|boleta|pública/i },
  },
  educacion_ciudadana: {
    1: { label: 'Tema 1: Institucionalidad democrática y Constitución', keywords: /constituci|congreso|ley|estado|poderes|electoral|regímenes|plebiscito|cabildo|municipal|descentralización|justicia penal/i },
    2: { label: 'Tema 2: Derechos humanos, inclusión y justicia', keywords: /derechos|garantía|amparo|protección|discriminación|género|migración|indígena|niñez|indh|accesibilidad|consumidor/i },
    3: { label: 'Tema 3: Economía, impuestos y políticas públicas', keywords: /presupuesto|impuesto|tributari|laboral|previsional|boleta|sueldo|políticas públicas|desigualdad|servicios|vivienda/i },
    4: { label: 'Tema 4: Participación, medios digitales y proyecto ciudadano', keywords: /participación|desinformación|redes|algoritmo|podcast|campaña|comunitario|ong|voluntariado|mediación|probidad|transparencia/i },
  },
  filosofia: {
    1: { label: 'Tema 1: Naturaleza de la filosofía y preguntas fundamentales', keywords: /socrático|platón|existencia|sentido|finitud|mítico|cotidiana|aforismo|amistad|alteridad|ramas de la filosofía|supuestos implícitos|helenísticas|identidad y realidad|coloquio final|autoevaluación|diálogos filosóficos|preguntas/i },
    2: { label: 'Tema 2: Lógica, argumentación y falacias', keywords: /lógica|lógico|premisa|conclusi|falacia|silogismo|validez|solidez|contraejemplo|paradoja|árboles argumentativos|definición|ensayos|escucha activa|lectura lenta/i },
    3: { label: 'Tema 3: Epistemología, conocimiento, ciencia y mente', keywords: /epistemolog|epistémica|racionalismo|empirismo|verdad|popper|inducción|ciencia|pseudociencia|mente-cuerpo|cartesiano|conocimiento|glosario|progreso técnico/i },
    4: { label: 'Tema 4: Ética, política, estética y sociedad contemporánea', keywords: /ética|ético|moral|dilema|kant|utilitaris|justicia|rawls|libertad|contrato|estético|arte|desobediencia|ambiental|tranvía|alienación|intercultural|relativismo|vigilancia|publicitarios|género/i },
  },
  ingles: {
    1: { label: 'Tema 1: Comprensión auditiva (Listening)', keywords: /listening|podcast|audio|spoken|pronunciation|phonetic|intonation|dictogloss|announcements|song/i },
    2: { label: 'Tema 2: Comprensión lectora y vocabulario (Reading)', keywords: /reading|text|article|vocabulary|glossary|skimming|infographic|jigsaw|biographies|clues|stories/i },
    3: { label: 'Tema 3: Expresión oral e interacción (Speaking)', keywords: /oral|speaking|role-play|debate|interview|presentation|dialogue|chatting|describing|broadcast|conversation/i },
    4: { label: 'Tema 4: Expresión escrita y gramática (Writing)', keywords: /writing|email|blog|review|paragraph|grammar|editing|checklist|persuasive|brochure|conditional|cloze|letter/i },
  },
  artes_visuales: {
    1: { label: 'Tema 1: Dibujo, pintura, color y composición', keywords: /bocet|proporción|cromático|acrílico|acuarela|sombreado|perspectiva|monocromía|plein air|retrato|croquera/i },
    2: { label: 'Tema 2: Volumen, escultura, grabado y técnicas mixtas', keywords: /grabado|escultura|arcilla|collage|alambre|máscara|mosaico|tinte|frottage|encuadernación|objeto/i },
    3: { label: 'Tema 3: Fotografía, diseño y artes mediales', keywords: /fotografía|digital|afiche|tipografía|stop-motion|fanzine|logotipo|empaque|storyboard|videoarte|caligrafía/i },
    4: { label: 'Tema 4: Patrimonio, muralismo, espacio público y curaduría', keywords: /patrimonial|mural|instalación|arquitectura|curaduría|exposición|museo|urbano|land art|crítica|pares|fichas/i },
  },
  musica: {
    1: { label: 'Tema 1: Audición analítica y patrimonio musical', keywords: /audición|escucha|folclor|raíces|originarios|orquesta|docta|mundo|historia|nueva canción|videoclip|sociedad/i },
    2: { label: 'Tema 2: Práctica vocal e instrumental', keywords: /vocal|cantar|instrument|guitarra|teclado|percusión|ensamble|afinación|digitación|canon|repertorio|pulso|solista/i },
    3: { label: 'Tema 3: Lenguaje musical y lectura rítmico-melódica', keywords: /pentagrama|intervalo|escala|acorde|compás|lectura|dictado|armónica|articulación|partitura|timbre|dinámica/i },
    4: { label: 'Tema 4: Creación sonora, producción digital y concierto', keywords: /creación|composi|improvis|daw|multipista|paisaje sonoro|cotidiáfonos|jingle|beatmaking|maqueta|concierto|muestra/i },
  },
  educacion_fisica: {
    1: { label: 'Tema 1: Condición física, entrenamiento y salud', keywords: /condición física|resistencia|fuerza|flexibilidad|cardíaca|calentamiento|entrenamiento|trote|core|funcional|pausas|re-test/i },
    2: { label: 'Tema 2: Deportes colectivos e individuales', keywords: /básquetbol|vóleibol|balonmano|futsal|atlética|salto|lanzamiento|tenis|hockey|arbitraje|táctica|ofensiva|desmarque/i },
    3: { label: 'Tema 3: Expresión motriz, danzas y vida al aire libre', keywords: /danza|coreografía|gimnasia|naturaleza|caminata|tradicionales|cuerda|yoga|equilibrio|adaptados|cooperativos/i },
    4: { label: 'Tema 4: Autocuidado, nutrición, seguridad y liderazgo', keywords: /hidratación|nutrición|postural|primeros auxilios|fair play|campeonato|sedentarismo|estereotipo|bitácora|liderazgo|suplementación/i },
  },
  tecnologia: {
    1: { label: 'Tema 1: Necesidades, investigación y diseño técnico', keywords: /necesidad|entrevista|boceto|cad|ergonómico|materiales|costo|presupuesto|gantt|empaque|wireframe|ficha/i },
    2: { label: 'Tema 2: Construcción, prototipos y mecanismos', keywords: /prototipo|maqueta|construcción|herramienta|reparación|mecanismo|estructura|circuito|arduino|electrónica|impresión 3d/i },
    3: { label: 'Tema 3: Tecnología digital, programación y datos', keywords: /planilla|sitio web|programación|algoritmo|presentación|nube|seguridad digital|pensamiento computacional|flujo|ia|tutorial|software libre/i },
    4: { label: 'Tema 4: Sustentabilidad, evaluación e impacto social', keywords: /impacto|ciclo de vida|economía circular|eficiencia|obsolescencia|accesibilidad|brecha|feria|testeo|validación|piloto|pares/i },
  },
  orientacion: {
    1: { label: 'Tema 1: Identidad, autoconocimiento y regulación emocional', keywords: /identidad|fortaleza|emocional|autoestima|estrés|mindfulness|adolescencia|personal|pertenencia|gratitud/i },
    2: { label: 'Tema 2: Bienestar, autocuidado y prevención de riesgos', keywords: /autocuidado|sustancias|redes sociales|pantallas|sexualidad|pololeo|sueño|salud mental|presión de grupo|riesgo/i },
    3: { label: 'Tema 3: Convivencia escolar, empatía y ciudadanía', keywords: /convivencia|empatía|conflicto|acoso|asertiva|género|democrática|diversidad|rice|solidario|equipo|vínculo/i },
    4: { label: 'Tema 4: Hábitos de estudio, finanzas y proyecto vocacional', keywords: /estudio|tiempo|vocacional|superior|fuas|electivos|currículum|metas|paes|financiera|trayectoria|egreso|postescolar/i },
  },
  educacion_diferencial: {
    1: { label: 'Tema 1: Comunicación integral, lectura funcional y DUA/SAAC', keywords: /lectura|texto|saac|pictograma|vocabulario|fonológica|instrucciones|comunicativo|mensaje|narraciones|escritura|audiolibros|pragmáticas|dua/i },
    2: { label: 'Tema 2: Razonamiento lógico-matemático funcional y vida diaria', keywords: /aritmétic|dinero|vuelto|presupuesto|calculadora|reloj|calendario|medición|gráficos|boletas|clasificación|geometría|plano|espacial|parte-todo/i },
    3: { label: 'Tema 3: Funciones ejecutivas, autorregulación y apoyos PACI/PIE', keywords: /atención|memoria de trabajo|planificación|agenda visual|flexibilidad|control inhibitorio|sensorial|emociones|frustración|autoinstrucciones|co-docencia|paci|subrayado|pie/i },
    4: { label: 'Tema 4: Autonomía, inclusión, autocuidado y transición post-escolar', keywords: /habilidades sociales|conflictos|cooperativo|traslados|vial|autocuidado|internet|compras|cocina|motrices|vocacional|portafolio|familias|pre-laborales|transición|multiprofesional/i },
  },
  fd_1: {
    1: { label: 'Tema 1: Biología celular, metabolismo y biotecnología molecular', keywords: /célula|celulares|transmembrana|enzim|metabólic|respiración|adn|pcr|genétic|crispr|cariotipo|pigmentos|vacunas|bioseguridad/i },
    2: { label: 'Tema 2: Enlace molecular, termoquímica, cinética y electroquímica', keywords: /rpecv|polaridad|entalpía|hess|cinética|chatelier|equilibrio|titulación|buffer|galvánica|óxido-reducción|electrólisis|corrosión|litio|química verde/i },
    3: { label: 'Tema 3: Límites, derivadas, optimización e integrales aplicadas', keywords: /límite|continuidad|asíntota|derivada|tangente|razón de cambio|reglas de derivación|curvas|optimización|tasas|riemann|integral|ecuaciones diferenciales|cálculo/i },
    4: { label: 'Tema 4: Indagación científica avanzada y comunicación académica', keywords: /control|errores experimentales|imryd|póster|peer review|regresión|mineros|conflictos de interés|rúbrica|simposio|defensa oral|paes|metacognitiva|feria/i },
  },
  fd_2: {
    1: { label: 'Tema 1: Mecánica avanzada, fluidos y electromagnetismo', keywords: /centrípeta|torque|momentum|pascal|arquímedes|venturi|coulomb|kirchhoff|magnético|faraday|transformadores|fotoeléctrico|espectroscopía|nuclear|exoplanetas/i },
    2: { label: 'Tema 2: Estadística descriptiva, inferencia y análisis de datos', keywords: /bases de datos|boxplot|percentiles|varianza|infografías|urna|binomial|normal estándar|límite central|intervalos de confianza|hipótesis|valor p|regresión|muestreo|tablero/i },
    3: { label: 'Tema 3: Argumentación crítica, falacias y deliberación democrática', keywords: /toulmin|falacias|aceptabilidad|contraargumentación|oratoria|parlamentario|editoriales|deliberación|columna|escucha activa|verificación|consejo consultivo|retórico|coevaluación|mesa redonda/i },
    4: { label: 'Tema 4: Termodinámica, proyectos integrados y evaluación crítica', keywords: /calorimétrica|gases ideales|máquinas térmicas|huella energética|recolección|reporte técnico|cosmológicos|mal aplicada|ciudadana clara|ponencia|autoevaluación|revisión cruzada|escrita integradora|democráticas|cursos menores/i },
  },
  fd_3: {
    1: { label: 'Tema 1: Ciencias de la salud, epidemiología, bioética y autocuidado', keywords: /salud|signos vitales|nutricional|inmunización|sueño|epidemiológico|contagio|bioético|primeros auxilios|cardiovasculares|araucanía|promoción|terapias|aire interior|farmacología/i },
    2: { label: 'Tema 2: Pensamiento computacional, programación y ciencia de datos', keywords: /pseudocódigo|python|modulares|depuración|csv|gráficos e indicadores|simulación computacional|algoritmos|sesgos algorítmicos|ciberseguridad|prototipo de aplicación|versiones|clasificación|privacidad|computacionales/i },
    3: { label: 'Tema 3: Economía, políticas públicas y territorio sustentable', keywords: /presupuesto|oferta|mercado|financieros|macroeconómicos|fiscal|tributación|villarrica|economía circular|políticas públicas|comercio internacional|emprendimiento|ahorro|digitalización|foro económico/i },
    4: { label: 'Tema 4: Lectura especializada, escritura académica y proyecto final', keywords: /especializados|repositorios|fichas|citación|esquema jerárquico|marco teórico|estilística|multimodales|abstract|borradores|integración|defensa oral|comisión|autoevaluación integral|clausura/i },
  },
};

export function getActivitiesForSubject(subjectId: SubjectId): string[] {
  return ACTIVITIES_BY_SUBJECT[subjectId] ?? [];
}

export function getTaggedActivitiesForSubject(subjectId: SubjectId): SubjectActivity[] {
  const list = ACTIVITIES_BY_SUBJECT[subjectId] ?? [];
  const themes = SUBJECT_TOPICS[subjectId];

  // Assign best-matching theme unit (1..4) and balance evenly if any unit has few regex hits
  return list.map((text, idx) => {
    let matchedUnit: 1 | 2 | 3 | 4 | null = null;
    for (const u of [1, 2, 3, 4] as const) {
      if (themes[u].keywords.test(text)) {
        matchedUnit = u;
        break;
      }
    }
    const unit: 1 | 2 | 3 | 4 = matchedUnit ?? (((idx % 4) + 1) as 1 | 2 | 3 | 4);
    return {
      id: `${subjectId}-act-${idx + 1}`,
      text,
      unit,
      topic: themes[unit].label,
    };
  });
}
