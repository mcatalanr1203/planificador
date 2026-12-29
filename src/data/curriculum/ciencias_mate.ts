import { GradeLevelId, LearningObjective } from '../../types/planning';

type PartialLevelMap = Partial<Record<GradeLevelId, LearningObjective[]>>;

export const MATEMATICA_OAS: PartialLevelMap = {
  '7B': [
    { id: 'mat-7b-oa1', code: 'OA 1', unit: 1, unitName: 'Unidad 1: Números enteros, fracciones, decimales y porcentajes', description: 'Mostrar que comprenden la adición y la sustracción de números enteros representándolas en la recta numérica y resolviendo problemas cotidianos.', prioritized: true },
    { id: 'mat-7b-oa2', code: 'OA 2', unit: 1, unitName: 'Unidad 1: Números enteros, fracciones, decimales y porcentajes', description: 'Explicar la multiplicación y la división de fracciones positivas utilizando representaciones concretas, pictóricas y simbólicas.' },
    { id: 'mat-7b-oa3', code: 'OA 3', unit: 1, unitName: 'Unidad 1: Números enteros, fracciones, decimales y porcentajes', description: 'Resolver problemas que involucren la multiplicación y la división de fracciones y de decimales positivos de manera concreta, pictórica y simbólica.', prioritized: true },
    { id: 'mat-7b-oa4', code: 'OA 4', unit: 1, unitName: 'Unidad 1: Números enteros, fracciones, decimales y porcentajes', description: 'Mostrar que comprenden el concepto de porcentaje representándolo pictóricamente, calculando porcentajes y aplicándolo en situaciones reales.', prioritized: true },
    { id: 'mat-7b-oa5', code: 'OA 5', unit: 1, unitName: 'Unidad 1: Números enteros, fracciones, decimales y porcentajes', description: 'Utilizar potencias de base 10 con exponente natural usando los términos potencia, base, exponente y descomposición aditiva en base 10.' },
    { id: 'mat-7b-oa6', code: 'OA 6', unit: 2, unitName: 'Unidad 2: Álgebra y proporcionalidad', description: 'Utilizar el lenguaje algebraico para generalizar relaciones entre números y establecer y formular reglas y propiedades.', prioritized: true },
    { id: 'mat-7b-oa7', code: 'OA 7', unit: 2, unitName: 'Unidad 2: Álgebra y proporcionalidad', description: 'Reducir expresiones algebraicas reuniendo términos semejantes para obtener expresiones de la forma ax + by + cz.' },
    { id: 'mat-7b-oa8', code: 'OA 8', unit: 2, unitName: 'Unidad 2: Álgebra y proporcionalidad', description: 'Mostrar que comprenden las proporciones directas e inversas realizando tablas, graficando valores y resolviendo problemas.', prioritized: true },
    { id: 'mat-7b-oa9', code: 'OA 9', unit: 2, unitName: 'Unidad 2: Álgebra y proporcionalidad', description: 'Modelar y resolver problemas diversos de la vida diaria que involucren ecuaciones e inecuaciones lineales de la forma ax = b; x/a = b; ax + b = c.', prioritized: true },
    { id: 'mat-7b-oa10', code: 'OA 10', unit: 3, unitName: 'Unidad 3: Geometría: polígonos, círculo y área', description: 'Descubrir relaciones que involucran ángulos exteriores o interiores de diferentes polígonos.' },
    { id: 'mat-7b-oa11', code: 'OA 11', unit: 3, unitName: 'Unidad 3: Geometría: polígonos, círculo y área', description: 'Mostrar que comprenden el círculo describiendo relaciones entre radio, diámetro y perímetro, y estimando el área de círculos.', prioritized: true },
    { id: 'mat-7b-oa12', code: 'OA 12', unit: 3, unitName: 'Unidad 3: Geometría: polígonos, círculo y área', description: 'Construir objetos geométricos de manera manual y/o con software educativo: líneas perpendiculares, paralelas, bisectrices y alturas en triángulos.' },
    { id: 'mat-7b-oa13', code: 'OA 13', unit: 3, unitName: 'Unidad 3: Geometría: polígonos, círculo y área', description: 'Desarrollar y aplicar la fórmula del área de triángulos, paralelogramos y trapecios en problemas geométricos y cotidianos.', prioritized: true },
    { id: 'mat-7b-oa14', code: 'OA 14', unit: 3, unitName: 'Unidad 3: Geometría: polígonos, círculo y área', description: 'Identificar puntos en el plano cartesiano usando pares ordenados y vectores de forma concreta y pictórica.' },
    { id: 'mat-7b-oa15', code: 'OA 15', unit: 4, unitName: 'Unidad 4: Estadística y probabilidad', description: 'Estimar el porcentaje de algunas características de una población desconocida por medio del muestreo.' },
    { id: 'mat-7b-oa16', code: 'OA 16', unit: 4, unitName: 'Unidad 4: Estadística y probabilidad', description: 'Representar datos obtenidos en una muestra mediante tablas de frecuencias absolutas y relativas y gráficos apropiados.', prioritized: true },
    { id: 'mat-7b-oa17', code: 'OA 17', unit: 4, unitName: 'Unidad 4: Estadística y probabilidad', description: 'Mostrar que comprenden las medidas de tendencia central y el rango determinándolas para realizar inferencias.' },
    { id: 'mat-7b-oa18', code: 'OA 18', unit: 4, unitName: 'Unidad 4: Estadística y probabilidad', description: 'Explicar las probabilidades de eventos obtenidos por medio de experimentos de manera manual y/o con software educativo.', prioritized: true },
    { id: 'mat-7b-oa19', code: 'OA 19', unit: 4, unitName: 'Unidad 4: Estadística y probabilidad', description: 'Comparar las frecuencias relativas de un evento obtenidas al repetir un experimento en forma manual o con software educativo con la probabilidad teórica.' },
  ],
  '8B': [
    { id: 'mat-8b-oa1', code: 'OA 1', unit: 1, unitName: 'Unidad 1: Números enteros, racionales y potencias', description: 'Mostrar que comprenden la multiplicación y la división de números enteros utilizando representaciones concretas, pictóricas y simbólicas.', prioritized: true },
    { id: 'mat-8b-oa2', code: 'OA 2', unit: 1, unitName: 'Unidad 1: Números enteros, racionales y potencias', description: 'Utilizar las operaciones de multiplicación y división con los números racionales en el contexto de la resolución de problemas.', prioritized: true },
    { id: 'mat-8b-oa3', code: 'OA 3', unit: 1, unitName: 'Unidad 1: Números enteros, racionales y potencias', description: 'Explicar la multiplicación, la división y el proceso de formar potencias de potencias de base natural y exponente natural hasta 3.', prioritized: true },
    { id: 'mat-8b-oa4', code: 'OA 4', unit: 1, unitName: 'Unidad 1: Números enteros, racionales y potencias', description: 'Mostrar que comprenden las raíces cuadradas de números naturales estimándolas de manera intuitiva y ubicándolas en la recta numérica.' },
    { id: 'mat-8b-oa5', code: 'OA 5', unit: 1, unitName: 'Unidad 1: Números enteros, racionales y potencias', description: 'Resolver problemas que involucran variaciones porcentuales en contextos diversos usando representaciones pictóricas y registro simbólico.' },
    { id: 'mat-8b-oa6', code: 'OA 6', unit: 2, unitName: 'Unidad 2: Álgebra y funciones lineales', description: 'Mostrar que comprenden las operaciones de expresiones algebraicas representándolas de manera pictórica y simbólica.' },
    { id: 'mat-8b-oa7', code: 'OA 7', unit: 2, unitName: 'Unidad 2: Álgebra y funciones lineales', description: 'Mostrar que comprenden la noción de función por medio de un cambio lineal utilizando tablas, diagramas y gráficos.', prioritized: true },
    { id: 'mat-8b-oa8', code: 'OA 8', unit: 2, unitName: 'Unidad 2: Álgebra y funciones lineales', description: 'Modelar situaciones de la vida diaria y de otras asignaturas usando ecuaciones lineales de la forma ax = b; x/a = b; ax + b = cx + d.', prioritized: true },
    { id: 'mat-8b-oa9', code: 'OA 9', unit: 2, unitName: 'Unidad 2: Álgebra y funciones lineales', description: 'Resolver inecuaciones lineales con coeficientes racionales en el contexto de la resolución de problemas.' },
    { id: 'mat-8b-oa10', code: 'OA 10', unit: 2, unitName: 'Unidad 2: Álgebra y funciones lineales', description: 'Mostrar que comprenden la función afín generalizándola como la suma de una constante con una función lineal.', prioritized: true },
    { id: 'mat-8b-oa11', code: 'OA 11', unit: 3, unitName: 'Unidad 3: Geometría: prismas, cilindros y Pitágoras', description: 'Desarrollar las fórmulas para encontrar el área de superficies y el volumen de prismas rectos con diferentes bases y cilindros.', prioritized: true },
    { id: 'mat-8b-oa12', code: 'OA 12', unit: 3, unitName: 'Unidad 3: Geometría: prismas, cilindros y Pitágoras', description: 'Explicar, de manera concreta, pictórica y simbólica, la validez del teorema de Pitágoras y aplicarlo a la resolución de problemas.', prioritized: true },
    { id: 'mat-8b-oa13', code: 'OA 13', unit: 3, unitName: 'Unidad 3: Geometría: prismas, cilindros y Pitágoras', description: 'Describir la posición y el movimiento (traslaciones, rotaciones y reflexiones) de figuras 2D de manera manual y/o con software educativo.' },
    { id: 'mat-8b-oa14', code: 'OA 14', unit: 3, unitName: 'Unidad 3: Geometría: prismas, cilindros y Pitágoras', description: 'Componer rotaciones, traslaciones y reflexiones en el plano cartesiano y en el espacio de manera manual y con software educativo.' },
    { id: 'mat-8b-oa15', code: 'OA 15', unit: 4, unitName: 'Unidad 4: Medidas de posición y probabilidad', description: 'Mostrar que comprenden las medidas de posición, percentiles y cuartiles identificando su significado en diagramas de cajón.', prioritized: true },
    { id: 'mat-8b-oa16', code: 'OA 16', unit: 4, unitName: 'Unidad 4: Medidas de posición y probabilidad', description: 'Evaluar la forma en que los datos están presentados comparando la información de los mismos datos en distintos tipos de gráficos.', prioritized: true },
    { id: 'mat-8b-oa17', code: 'OA 17', unit: 4, unitName: 'Unidad 4: Medidas de posición y probabilidad', description: 'Explicar el principio combinatorio multiplicativo a partir de situaciones concretas representadas con tablas y árboles.' },
  ],
  '1M': [
    { id: 'mat-1m-oa1', code: 'OA 1', unit: 1, unitName: 'Unidad 1: Números racionales y potencias', description: 'Calcular operaciones con números racionales en forma simbólica y resolver problemas contextualizados.', prioritized: true },
    { id: 'mat-1m-oa2', code: 'OA 2', unit: 1, unitName: 'Unidad 1: Números racionales y potencias', description: 'Mostrar que comprenden las potencias de base racional y exponente entero transfiriendo propiedades de la multiplicación y división.', prioritized: true },
    { id: 'mat-1m-oa3', code: 'OA 3', unit: 2, unitName: 'Unidad 2: Productos notables, factorización y sistemas lineales', description: 'Desarrollar los productos notables de manera concreta, pictórica y simbólica y utilizarlos en la factorización y simplificación algebraica.', prioritized: true },
    { id: 'mat-1m-oa4', code: 'OA 4', unit: 2, unitName: 'Unidad 2: Productos notables, factorización y sistemas lineales', description: 'Resolver sistemas de ecuaciones lineales (2x2) relacionados con problemas de la vida diaria mediante representaciones gráficas y simbólicas.', prioritized: true },
    { id: 'mat-1m-oa5', code: 'OA 5', unit: 2, unitName: 'Unidad 2: Productos notables, factorización y sistemas lineales', description: 'Graficar relaciones lineales en dos variables de la forma f(x, y) = ax + by y analizar pendientes e interceptos.' },
    { id: 'mat-1m-oa6', code: 'OA 6', unit: 3, unitName: 'Unidad 3: Geometría: sectores circulares, homotecia y Tales', description: 'Desarrollar la fórmula de los valores del área y del perímetro de sectores y segmentos circulares, respectivamente, a partir de ángulos centrales.' },
    { id: 'mat-1m-oa7', code: 'OA 7', unit: 3, unitName: 'Unidad 3: Geometría: sectores circulares, homotecia y Tales', description: 'Desarrollar las fórmulas del área de la superficie y del volumen del cono, de manera concreta, pictórica y simbólica.', prioritized: true },
    { id: 'mat-1m-oa8', code: 'OA 8', unit: 3, unitName: 'Unidad 3: Geometría: sectores circulares, homotecia y Tales', description: 'Mostrar que comprenden el concepto de homotecia relacionándola con la perspectiva y semejanza de figuras planas.', prioritized: true },
    { id: 'mat-1m-oa9', code: 'OA 9', unit: 3, unitName: 'Unidad 3: Geometría: sectores circulares, homotecia y Tales', description: 'Desarrollar el teorema de Tales mediante las propiedades de la homotecia para aplicarlo en la resolución de problemas.', prioritized: true },
    { id: 'mat-1m-oa10', code: 'OA 10', unit: 3, unitName: 'Unidad 3: Geometría: sectores circulares, homotecia y Tales', description: 'Aplicar propiedades de semejanza y de proporcionalidad a modelos a escala y otras situaciones de la vida diaria y otras asignaturas.' },
    { id: 'mat-1m-oa11', code: 'OA 11', unit: 3, unitName: 'Unidad 3: Geometría: sectores circulares, homotecia y Tales', description: 'Representar el concepto de homotecia de forma vectorial relacionándolo con el producto de un vector por un escalar.' },
    { id: 'mat-1m-oa12', code: 'OA 12', unit: 4, unitName: 'Unidad 4: Probabilidad y estadística bivariada', description: 'Registrar distribuciones de dos características distintas de una misma población en una tabla de doble entrada y en una nube de puntos.', prioritized: true },
    { id: 'mat-1m-oa13', code: 'OA 13', unit: 4, unitName: 'Unidad 4: Probabilidad y estadística bivariada', description: 'Comparar poblaciones mediante la confección de gráficos "xy" para dos atributos de muestras y determinar correlación cualitativa.' },
    { id: 'mat-1m-oa14', code: 'OA 14', unit: 4, unitName: 'Unidad 4: Probabilidad y estadística bivariada', description: 'Desarrollar las reglas de las probabilidades, la regla aditiva, la regla multiplicativa y la combinación de ambas en experimentos aleatorios.', prioritized: true },
    { id: 'mat-1m-oa15', code: 'OA 15', unit: 4, unitName: 'Unidad 4: Probabilidad y estadística bivariada', description: 'Mostrar que comprenden el concepto de azar experimentando con la tabla de Galton y paseos aleatorios sencillos.' },
  ],
  '2M': [
    { id: 'mat-2m-oa1', code: 'OA 1', unit: 1, unitName: 'Unidad 1: Números reales, raíces y logaritmos', description: 'Realizar cálculos y estimaciones que involucren operaciones con números reales utilizando descomposición de raíces y propiedades.', prioritized: true },
    { id: 'mat-2m-oa2', code: 'OA 2', unit: 1, unitName: 'Unidad 1: Números reales, raíces y logaritmos', description: 'Mostrar que comprenden las relaciones entre potencias, raíces enésimas y logaritmos resolviendo problemas rutinarios y no rutinarios.', prioritized: true },
    { id: 'mat-2m-oa3', code: 'OA 3', unit: 2, unitName: 'Unidad 2: Ecuación y función cuadrática', description: 'Mostrar que comprenden la función cuadrática f(x) = ax² + bx + c reconociendo su gráfica, vértice, ejes de simetría e interceptos.', prioritized: true },
    { id: 'mat-2m-oa4', code: 'OA 4', unit: 2, unitName: 'Unidad 2: Ecuación y función cuadrática', description: 'Resolver, de manera concreta, pictórica y simbólica, o usando herramientas tecnológicas, ecuaciones cuadráticas por factorización, completación y fórmula.', prioritized: true },
    { id: 'mat-2m-oa5', code: 'OA 5', unit: 2, unitName: 'Unidad 2: Ecuación y función cuadrática', description: 'Mostrar que comprenden la inversa de una función utilizando tablas y gráficos para funciones lineales y cuadráticas simples.' },
    { id: 'mat-2m-oa6', code: 'OA 6', unit: 2, unitName: 'Unidad 2: Ecuación y función cuadrática', description: 'Explicar el cambio porcentual constante en intervalos de tiempo por medio de situaciones de la vida real y de otras asignaturas.' },
    { id: 'mat-2m-oa7', code: 'OA 7', unit: 3, unitName: 'Unidad 3: Geometría: esfera y trigonometría', description: 'Desarrollar las fórmulas del área de la superficie y del volumen de la esfera conjeturando y resolviendo problemas.', prioritized: true },
    { id: 'mat-2m-oa8', code: 'OA 8', unit: 3, unitName: 'Unidad 3: Geometría: esfera y trigonometría', description: 'Mostrar que comprenden las razones trigonométricas de seno, coseno y tangente en triángulos rectángulos aplicándolas a mediciones.', prioritized: true },
    { id: 'mat-2m-oa9', code: 'OA 9', unit: 3, unitName: 'Unidad 3: Geometría: esfera y trigonometría', description: 'Aplicar las razones trigonométricas en diversos contextos para la composición y descomposición de vectores y determinación de proyecciones.' },
    { id: 'mat-2m-oa10', code: 'OA 10', unit: 4, unitName: 'Unidad 4: Probabilidad condicional y permutaciones', description: 'Mostrar que comprenden las variables aleatorias finitas definiendo la variable, determinando los posibles valores y su distribución.' },
    { id: 'mat-2m-oa11', code: 'OA 11', unit: 4, unitName: 'Unidad 4: Probabilidad condicional y permutaciones', description: 'Utilizar permutaciones y la combinatoria sencilla para calcular probabilidades de eventos y resolver problemas.', prioritized: true },
    { id: 'mat-2m-oa12', code: 'OA 12', unit: 4, unitName: 'Unidad 4: Probabilidad condicional y permutaciones', description: 'Mostrar que comprenden el rol de la probabilidad en la sociedad, revisando información en medios y tomando decisiones informadas.', prioritized: true },
  ],
  '3M': [
    { id: 'mat-3m-oa1', code: 'OA 1', unit: 1, unitName: 'Unidad 1: Números complejos y toma de decisiones financieras', description: 'Resolver problemas de adición, sustracción, multiplicación y división de números complejos C en forma de par ordenado y binomial.', prioritized: true },
    { id: 'mat-3m-oa2', code: 'OA 2', unit: 2, unitName: 'Unidad 2: Toma de decisiones en situaciones de incertidumbre', description: 'Tomar decisiones en situaciones de incerteza que involucren el análisis de datos estadísticos con medidas de dispersión y probabilidades condicionales.', prioritized: true },
    { id: 'mat-3m-oa3', code: 'OA 3', unit: 3, unitName: 'Unidad 3: Modelamiento con funciones exponenciales y logarítmicas', description: 'Aplicar modelos matemáticos que describen fenómenos o situaciones de crecimiento y decrecimiento que involucran las funciones exponencial y logarítmica.', prioritized: true },
    { id: 'mat-3m-oa4', code: 'OA 4', unit: 4, unitName: 'Unidad 4: Geometría en el plano y relaciones métricas', description: 'Resolver problemas de geometría euclidiana que involucran relaciones métricas entre ángulos, arcos, cuerdas y secantes en la circunferencia.', prioritized: true },
  ],
  '4M': [
    { id: 'mat-4m-oa1', code: 'OA 1', unit: 1, unitName: 'Unidad 1: Toma de decisiones en situaciones financieras y económicas', description: 'Fundamentar decisiones en el ámbito financiero y económico personal o comunitario, a partir de modelos que consideren tasas de interés, créditos e impuestos.', prioritized: true },
    { id: 'mat-4m-oa2', code: 'OA 2', unit: 2, unitName: 'Unidad 2: Probabilidades y distribuciones estadísticas', description: 'Tomar decisiones en situaciones de incerteza mediante el uso de distribución binomial y distribución normal en contextos reales.', prioritized: true },
    { id: 'mat-4m-oa3', code: 'OA 3', unit: 3, unitName: 'Unidad 3: Modelamiento matemático con función potencia y periódica', description: 'Construir modelos de situaciones o fenómenos de crecimiento, decrecimiento y periodicidad utilizando funciones potencia y trigonométricas.', prioritized: true },
    { id: 'mat-4m-oa4', code: 'OA 4', unit: 4, unitName: 'Unidad 4: Geometría analítica y vectores en el plano/espacio', description: 'Resolver problemas geométricos y algebraicos mediante vectores, ecuaciones de la recta y representaciones analíticas.', prioritized: true },
  ],
};

export const CIENCIAS_NATURALES_OAS: PartialLevelMap = {
  '7B': [
    { id: 'cn-7b-oa1', code: 'OA 1', unit: 1, unitName: 'Unidad 1: Comportamiento de la materia y clasificación', description: 'Explicar los aspectos biológicos, afectivos y sociales que se integran en la sexualidad, considerando la responsabilidad y autocuidado.', prioritized: true },
    { id: 'cn-7b-oa2', code: 'OA 2', unit: 1, unitName: 'Unidad 1: Comportamiento de la materia y clasificación', description: 'Explicar la formación de un nuevo individuo considerando el ciclo menstrual, los días fértiles, la participación de espermatozoides y ovocitos, y métodos de control.' },
    { id: 'cn-7b-oa3', code: 'OA 3', unit: 1, unitName: 'Unidad 1: Comportamiento de la materia y clasificación', description: 'Describir, por medio de la experimentación, los mecanismos de transmisión de enfermedades infectocontagiosas y medidas de prevención.' },
    { id: 'cn-7b-oa4', code: 'OA 4', unit: 2, unitName: 'Unidad 2: Microorganismos, sistema inmune y sexualidad', description: 'Desarrollar modelos que expliquen las barreras defensivas (primaria, secundaria y terciaria) del cuerpo humano frente a patógenos.', prioritized: true },
    { id: 'cn-7b-oa5', code: 'OA 5', unit: 2, unitName: 'Unidad 2: Microorganismos, sistema inmune y sexualidad', description: 'Comparar, usando modelos, microorganismos como virus, bacterias y hongos, en relación con sus características estructurales y rol biológico.' },
    { id: 'cn-7b-oa6', code: 'OA 6', unit: 2, unitName: 'Unidad 2: Microorganismos, sistema inmune y sexualidad', description: 'Investigar y explicar el rol de microorganismos beneficiosos y nocivos en la salud humana, alimentación y biotecnología.' },
    { id: 'cn-7b-oa7', code: 'OA 7', unit: 3, unitName: 'Unidad 3: Fuerza y ciencias de la Tierra', description: 'Planificar y conducir una investigación experimental para proveer evidencias que expliquen los efectos de las fuerzas gravitacional, de roce y elástica.', prioritized: true },
    { id: 'cn-7b-oa8', code: 'OA 8', unit: 3, unitName: 'Unidad 3: Fuerza y ciencias de la Tierra', description: 'Explorar y describir cualitativamente la presión, considerando sus efectos en sólidos, líquidos y gases.' },
    { id: 'cn-7b-oa9', code: 'OA 9', unit: 3, unitName: 'Unidad 3: Fuerza y ciencias de la Tierra', description: 'Explicar, con el modelo de la tectónica de placas, los patrones de distribución de la actividad geológica (volcanes y sismos) en Chile.', prioritized: true },
    { id: 'cn-7b-oa10', code: 'OA 10', unit: 3, unitName: 'Unidad 3: Fuerza y ciencias de la Tierra', description: 'Explicar, sobre la base de evidencias y por medio de modelos, la actividad volcánica y sus consecuencias en la naturaleza y la sociedad.' },
    { id: 'cn-7b-oa11', code: 'OA 11', unit: 3, unitName: 'Unidad 3: Fuerza y ciencias de la Tierra', description: 'Crear modelos que expliquen el ciclo de las rocas, la formación y modificación de las rocas ígneas, metamórficas y sedimentarias.' },
    { id: 'cn-7b-oa12', code: 'OA 12', unit: 4, unitName: 'Unidad 4: Comportamiento de gases y sustancias puras', description: 'Demostrar, por medio de modelos, que comprende que el clima en la Tierra, tanto local como global, es dinámico y se produce por interacción de sistemas.' },
    { id: 'cn-7b-oa13', code: 'OA 13', unit: 4, unitName: 'Unidad 4: Comportamiento de gases y sustancias puras', description: 'Investigar experimentalmente y explicar el comportamiento de gases ideales en situaciones cotidianas (presión, volumen y temperatura).', prioritized: true },
    { id: 'cn-7b-oa14', code: 'OA 14', unit: 4, unitName: 'Unidad 4: Comportamiento de gases y sustancias puras', description: 'Investigar experimentalmente y explicar la clasificación de la materia en sustancias puras y mezclas y los métodos de separación.', prioritized: true },
    { id: 'cn-7b-oa15', code: 'OA 15', unit: 4, unitName: 'Unidad 4: Comportamiento de gases y sustancias puras', description: 'Investigar experimentalmente los cambios de la materia y argumentar con evidencia empírica que pueden ser físicos o químicos.' },
  ],
  '8B': [
    { id: 'cn-8b-oa1', code: 'OA 1', unit: 1, unitName: 'Unidad 1: Nutrición y salud humana', description: 'Explicar los modelos de nutrición en el organismo humano considerando digestión, circulación, respiración y excreción.', prioritized: true },
    { id: 'cn-8b-oa2', code: 'OA 2', unit: 1, unitName: 'Unidad 1: Nutrición y salud humana', description: 'Desarrollar modelos que expliquen la relación entre la función de una célula y sus partes, comparando células eucariontes y procariontes.', prioritized: true },
    { id: 'cn-8b-oa3', code: 'OA 3', unit: 1, unitName: 'Unidad 1: Nutrición y salud humana', description: 'Explicar, por medio de la experimentación, los mecanismos de intercambio de partículas entre la célula y el ambiente por difusión y ósmosis.' },
    { id: 'cn-8b-oa4', code: 'OA 4', unit: 2, unitName: 'Unidad 2: La célula y el transporte celular', description: 'Crear modelos que expliquen que las plantas tienen estructuras especializadas para responder a estímulos del medioambiente y transportar agua y nutrientes.' },
    { id: 'cn-8b-oa5', code: 'OA 5', unit: 2, unitName: 'Unidad 2: La célula y el transporte celular', description: 'Analizar y evaluar, basados en evidencias, los factores que contribuyen a mantener un cuerpo saludable y proponer un plan de alimentación equilibrada.', prioritized: true },
    { id: 'cn-8b-oa6', code: 'OA 6', unit: 2, unitName: 'Unidad 2: La célula y el transporte celular', description: 'Investigar experimentalmente y explicar las características de los nutrientes en los alimentos y sus efectos para la salud humana.' },
    { id: 'cn-8b-oa7', code: 'OA 7', unit: 3, unitName: 'Unidad 3: Electricidad y calor', description: 'Analizar y evaluar, basado en evidencias, el consumo de energía eléctrica domiciliaria y proponer medidas para su uso eficiente.' },
    { id: 'cn-8b-oa8', code: 'OA 8', unit: 3, unitName: 'Unidad 3: Electricidad y calor', description: 'Analizar las fuerzas eléctricas, considerando los tipos de electricidad y los métodos de electrización (frotamiento, contacto e inducción).', prioritized: true },
    { id: 'cn-8b-oa9', code: 'OA 9', unit: 3, unitName: 'Unidad 3: Electricidad y calor', description: 'Investigar, explicar y evaluar las tecnologías que permiten la generación de energía eléctrica y su impacto ambiental.' },
    { id: 'cn-8b-oa10', code: 'OA 10', unit: 3, unitName: 'Unidad 3: Electricidad y calor', description: 'Analizar un circuito eléctrico domiciliario y comparar experimentalmente circuitos en serie y en paralelo en relación con corriente y voltaje.', prioritized: true },
    { id: 'cn-8b-oa11', code: 'OA 11', unit: 3, unitName: 'Unidad 3: Electricidad y calor', description: 'Desarrollar modelos e investigaciones experimentales que expliquen el calor como un proceso de transferencia de energía térmica entre cuerpos.' },
    { id: 'cn-8b-oa12', code: 'OA 12', unit: 4, unitName: 'Unidad 4: Estructura de la materia y tabla periódica', description: 'Investigar y analizar cómo ha evolucionado el conocimiento de la constitución de la materia considerando los modelos atómicos.', prioritized: true },
    { id: 'cn-8b-oa13', code: 'OA 13', unit: 4, unitName: 'Unidad 4: Estructura de la materia y tabla periódica', description: 'Desarrollar modelos que expliquen que la materia está constituida por átomos que interactúan generando diversas partículas y sustancias.' },
    { id: 'cn-8b-oa14', code: 'OA 14', unit: 4, unitName: 'Unidad 4: Estructura de la materia y tabla periódica', description: 'Usar la tabla periódica como un modelo para predecir las propiedades relativas de los elementos químicos basados en sus electrones de valencia.', prioritized: true },
    { id: 'cn-8b-oa15', code: 'OA 15', unit: 4, unitName: 'Unidad 4: Estructura de la materia y tabla periódica', description: 'Investigar y argumentar, en base a evidencias, que existen algunos elementos químicos más frecuentes en la Tierra que son comunes en los seres vivos.' },
  ],
};

export const BIOLOGIA_OAS: PartialLevelMap = {
  '1M': [
    { id: 'bio-1m-oa1', code: 'OA 1', unit: 1, unitName: 'Unidad 1: Evolución y biodiversidad', description: 'Explicar, basados en evidencias, que la clasificación de la diversidad de organismos se construye a través del tiempo sobre criterios evolutivos.', prioritized: true },
    { id: 'bio-1m-oa2', code: 'OA 2', unit: 1, unitName: 'Unidad 1: Evolución y biodiversidad', description: 'Analizar e interpretar datos para proveer de evidencias que apoyen que la diversidad de organismos es el resultado de la evolución.', prioritized: true },
    { id: 'bio-1m-oa3', code: 'OA 3', unit: 1, unitName: 'Unidad 1: Evolución y biodiversidad', description: 'Formular explicaciones y comparar las teorías sobre el origen de la biodiversidad considerando selección natural y especiación.' },
    { id: 'bio-1m-oa4', code: 'OA 4', unit: 2, unitName: 'Unidad 2: Organismos en ecosistemas', description: 'Investigar y explicar cómo se organizan e interactúan los seres vivos en diversos ecosistemas, considerando factores bióticos y abióticos.', prioritized: true },
    { id: 'bio-1m-oa5', code: 'OA 5', unit: 2, unitName: 'Unidad 2: Organismos en ecosistemas', description: 'Explicar e investigar el rol de la fotosíntesis y la respiración celular en el ecosistema considerando flujo de energía.' },
    { id: 'bio-1m-oa6', code: 'OA 6', unit: 3, unitName: 'Unidad 3: Materia y energía en ecosistemas', description: 'Desarrollar modelos que expliquen el flujo de energía y el ciclo de la materia en las redes tróficas de los ecosistemas.', prioritized: true },
    { id: 'bio-1m-oa7', code: 'OA 7', unit: 3, unitName: 'Unidad 3: Materia y energía en ecosistemas', description: 'Explicar, por medio de una investigación, el rol de los ciclos biogeoquímicos (carbono, nitrógeno, agua) en el mantenimiento de ecosistemas.' },
    { id: 'bio-1m-oa8', code: 'OA 8', unit: 4, unitName: 'Unidad 4: Impacto humano y sustentabilidad', description: 'Explicar y evaluar los efectos de acciones humanas sobre la estabilidad de los ecosistemas y proponer medidas de conservación.', prioritized: true },
  ],
  '2M': [
    { id: 'bio-2m-oa1', code: 'OA 1', unit: 1, unitName: 'Unidad 1: Coordinación y regulación corporal', description: 'Explicar cómo el sistema nervioso coordina las acciones del organismo para responder a estímulos del ambiente mediante receptores, neuronas y efectores.', prioritized: true },
    { id: 'bio-2m-oa2', code: 'OA 2', unit: 1, unitName: 'Unidad 1: Coordinación y regulación corporal', description: 'Crear modelos que expliquen la regulación de funciones corporales y la homeostasis mediante la interacción de sistemas nervioso y endocrino.', prioritized: true },
    { id: 'bio-2m-oa3', code: 'OA 3', unit: 1, unitName: 'Unidad 1: Coordinación y regulación corporal', description: 'Explicar los efectos que producen algunas drogas y fármacos en la salud y en el funcionamiento del sistema nervioso.' },
    { id: 'bio-2m-oa4', code: 'OA 4', unit: 2, unitName: 'Unidad 2: Sexualidad y reproducción', description: 'Explicar que la sexualidad humana y la reproducción son aspectos fundamentales de la vida, integrando dimensiones biológicas, afectivas y éticas.', prioritized: true },
    { id: 'bio-2m-oa5', code: 'OA 5', unit: 2, unitName: 'Unidad 2: Sexualidad y reproducción', description: 'Explicar y evaluar los métodos de regulación de la fertilidad e infecciones de transmisión sexual (ITS) basadas en evidencia científica.' },
    { id: 'bio-2m-oa6', code: 'OA 6', unit: 3, unitName: 'Unidad 3: Material genético y reproducción celular', description: 'Investigar y argumentar, en base a evidencias, que el material genético se transmite de generación en generación en mitosis y meiosis.', prioritized: true },
    { id: 'bio-2m-oa7', code: 'OA 7', unit: 3, unitName: 'Unidad 3: Material genético y reproducción celular', description: 'Explicar, por medio de modelos, la importancia de la meiosis en la variabilidad genética y en la reproducción sexual.' },
    { id: 'bio-2m-oa8', code: 'OA 8', unit: 4, unitName: 'Unidad 4: Manipulación genética y aplicaciones', description: 'Investigar y explicar las aplicaciones que han surgido a raíz de la manipulación genética para generar alimentos, fármacos y terapias.', prioritized: true },
  ],
  '3M': [
    { id: 'bio-3m-oa1', code: 'OA 1', unit: 1, unitName: 'Unidad 1: Genoma, expresión génica y biotecnología', description: 'Explicar la estructura y función del ADN y los procesos de transcripción y traducción en la expresión genética celular.', prioritized: true },
    { id: 'bio-3m-oa2', code: 'OA 2', unit: 2, unitName: 'Unidad 2: Homeostasis y metabolismo celular', description: 'Analizar procesos metabólicos celulares, catálisis enzimática y regulación del medio interno frente a demandas fisiológicas.', prioritized: true },
    { id: 'bio-3m-oa3', code: 'OA 3', unit: 3, unitName: 'Unidad 3: Inmunología y salud humana', description: 'Evaluar la respuesta inmunitaria celular y humoral, vacunas y alteraciones inmunológicas basadas en evidencia biomédica.', prioritized: true },
    { id: 'bio-3m-oa4', code: 'OA 4', unit: 4, unitName: 'Unidad 4: Ecología poblacional y conservación', description: 'Investigar dinámicas poblacionales, sucesión ecológica y estrategias de manejo sustentable de ecosistemas nativos.', prioritized: true },
  ],
  '4M': [
    { id: 'bio-4m-oa1', code: 'OA 1', unit: 1, unitName: 'Unidad 1: Biología molecular e ingeniería genética', description: 'Analizar técnicas moleculares modernas (PCR, secuenciación, CRISPR) y evaluar sus implicancias bioéticas y sociales.', prioritized: true },
    { id: 'bio-4m-oa2', code: 'OA 2', unit: 2, unitName: 'Unidad 2: Genética de poblaciones y evolución molecular', description: 'Explicar mecanismos de microevolución y macroevolución integrando equilibrio de Hardy-Weinberg y filogenia molecular.', prioritized: true },
    { id: 'bio-4m-oa3', code: 'OA 3', unit: 3, unitName: 'Unidad 3: Neurobiología y fisiología integrada', description: 'Analizar la integración neuroendocrina, plasticidad sináptica y respuesta fisiológica adaptativa al estrés.', prioritized: true },
    { id: 'bio-4m-oa4', code: 'OA 4', unit: 4, unitName: 'Unidad 4: Cambio global y servicios ecosistémicos', description: 'Evaluar científicamente los efectos del cambio climático sobre ciclos biogeoquímicos y resiliencia de la biodiversidad.', prioritized: true },
  ],
};

export const FISICA_OAS: PartialLevelMap = {
  '1M': [
    { id: 'fis-1m-oa9', code: 'OA 9', unit: 1, unitName: 'Unidad 1: Ondas y sonido', description: 'Demostrar que comprenden, por medio de la creación de modelos y experimentos, que las ondas transmiten energía y poseen propiedades características.', prioritized: true },
    { id: 'fis-1m-oa10', code: 'OA 10', unit: 1, unitName: 'Unidad 1: Ondas y sonido', description: 'Explicar fenómenos del sonido perceptibles por las personas, como el eco, la resonancia y el efecto Doppler, entre otros.', prioritized: true },
    { id: 'fis-1m-oa11', code: 'OA 11', unit: 2, unitName: 'Unidad 2: Luz y óptica geométrica', description: 'Explicar fenómenos luminosos como la reflexión, la refracción, la interferencia y el efecto Doppler en ondas electromagnéticas.', prioritized: true },
    { id: 'fis-1m-oa12', code: 'OA 12', unit: 2, unitName: 'Unidad 2: Luz y óptica geométrica', description: 'Explicar, por medio de investigaciones experimentales, el comportamiento de la luz en espejos planos y curvos y en lentes convergentes y divergentes.', prioritized: true },
    { id: 'fis-1m-oa13', code: 'OA 13', unit: 3, unitName: 'Unidad 3: Sismicidad y estructura de la Tierra', description: 'Describir la estructura interna de la Tierra y explicar la propagación de ondas sísmicas P, S y superficiales.' },
    { id: 'fis-1m-oa14', code: 'OA 14', unit: 3, unitName: 'Unidad 3: Sismicidad y estructura de la Tierra', description: 'Explicar la actividad sísmica y volcánica en Chile considerando propagación de ondas sísmicas y prevención de riesgos.', prioritized: true },
    { id: 'fis-1m-oa15', code: 'OA 15', unit: 4, unitName: 'Unidad 4: Estructuras cósmicas y telescopios', description: 'Describir el origen y evolución del universo, el sistema solar y las principales estructuras cósmicas mediante el modelo del Big Bang.' },
    { id: 'fis-1m-oa16', code: 'OA 16', unit: 4, unitName: 'Unidad 4: Estructuras cósmicas y telescopios', description: 'Explicar cómo la tecnología de telescopios y observatorios astronómicos permite estudiar las estructuras cósmicas y el origen del universo.', prioritized: true },
  ],
  '2M': [
    { id: 'fis-2m-oa9', code: 'OA 9', unit: 1, unitName: 'Unidad 1: Movimiento rectilíneo', description: 'Analizar, sobre la base de la experimentación, el movimiento rectilíneo uniforme y acelerado de un objeto respecto de un sistema de referencia.', prioritized: true },
    { id: 'fis-2m-oa10', code: 'OA 10', unit: 2, unitName: 'Unidad 2: Fuerzas y leyes de Newton', description: 'Explicar, por medio de investigaciones experimentales, los efectos que tiene una fuerza neta sobre un objeto utilizando las leyes de Newton.', prioritized: true },
    { id: 'fis-2m-oa11', code: 'OA 11', unit: 3, unitName: 'Unidad 3: Trabajo, energía mecánica y momentum', description: 'Explicar el trabajo mecánico, la potencia y el principio de conservación de la energía mecánica en diversas situaciones cotidianas.', prioritized: true },
    { id: 'fis-2m-oa12', code: 'OA 12', unit: 3, unitName: 'Unidad 3: Trabajo, energía mecánica y momentum', description: 'Analizar el momentum lineal y su conservación en colisiones unidimensionales elásticas e inelásticas.', prioritized: true },
    { id: 'fis-2m-oa13', code: 'OA 13', unit: 4, unitName: 'Unidad 4: Universo y gravitación', description: 'Explicar el movimiento de cuerpos celestes mediante la ley de gravitación universal de Newton y las leyes de Kepler.', prioritized: true },
  ],
  '3M': [
    { id: 'fis-3m-oa1', code: 'OA 1', unit: 1, unitName: 'Unidad 1: Movimiento circular y dinámica rotacional', description: 'Analizar el movimiento circular uniforme y la dinámica rotacional (torque y momento angular) en sistemas mecánicos.', prioritized: true },
    { id: 'fis-3m-oa2', code: 'OA 2', unit: 2, unitName: 'Unidad 2: Mecánica de fluidos', description: 'Aplicar principios de hidrostática e hidrodinámica (Pascal, Arquímedes, Bernoulli) en fenómenos naturales y tecnológicos.', prioritized: true },
    { id: 'fis-3m-oa3', code: 'OA 3', unit: 3, unitName: 'Unidad 3: Termodinámica y máquinas térmicas', description: 'Analizar las leyes de la termodinámica, calor específico, entropía y eficiencia energética en máquinas térmicas.', prioritized: true },
    { id: 'fis-3m-oa4', code: 'OA 4', unit: 4, unitName: 'Unidad 4: Electrostática y corriente eléctrica', description: 'Evaluar interacciones electrostáticas y circuitos eléctricos complejos mediante leyes de Coulomb, Ohm y Kirchhoff.', prioritized: true },
  ],
  '4M': [
    { id: 'fis-4m-oa1', code: 'OA 1', unit: 1, unitName: 'Unidad 1: Electromagnetismo e inducción', description: 'Explicar fenómenos magnéticos y la inducción electromagnética (Faraday-Lenz) aplicados a generadores y transformadores.', prioritized: true },
    { id: 'fis-4m-oa2', code: 'OA 2', unit: 2, unitName: 'Unidad 2: Física moderna: relatividad y cuántica', description: 'Comprender los fundamentos de la relatividad especial, el efecto fotoeléctrico y la dualidad onda-partícula.', prioritized: true },
    { id: 'fis-4m-oa3', code: 'OA 3', unit: 3, unitName: 'Unidad 3: Física nuclear y aplicaciones médicas', description: 'Analizar procesos de fisión, fusión y desintegración radiactiva evaluando usos médicos, energéticos y protección radiológica.', prioritized: true },
    { id: 'fis-4m-oa4', code: 'OA 4', unit: 4, unitName: 'Unidad 4: Astrofísica y cosmología contemporánea', description: 'Investigar evidencia observacional sobre expansión acelerada del universo, estrellas, agujeros negros y exoplanetas.', prioritized: true },
  ],
};

export const QUIMICA_OAS: PartialLevelMap = {
  '1M': [
    { id: 'qui-1m-oa17', code: 'OA 17', unit: 1, unitName: 'Unidad 1: Reacciones químicas cotidianas y energía', description: 'Investigar experimentalmente y explicar, usando evidencias, que la fermentación, la combustión provocada por un motor y la oxidación de metales son reacciones químicas.', prioritized: true },
    { id: 'qui-1m-oa18', code: 'OA 18', unit: 2, unitName: 'Unidad 2: Leyes ponderales y nomenclatura inorgánica', description: 'Desarrollar modelos que expliquen que la materia se conserva en las reacciones químicas (ley de Lavoisier, Proust y Dalton) y nombrar compuestos inorgánicos binarios y ternarios.', prioritized: true },
    { id: 'qui-1m-oa19', code: 'OA 19', unit: 3, unitName: 'Unidad 3: Cantidad de sustancia (mol) y masa molar', description: 'Aplicar el mol y la masa molar para establecer relaciones cuantitativas entre reactantes y productos en ecuaciones químicas balanceadas.', prioritized: true },
    { id: 'qui-1m-oa20', code: 'OA 20', unit: 4, unitName: 'Unidad 4: Estequiometría de reacción y reactivo limitante', description: 'Establecer relaciones cuantitativas en diversas reacciones químicas considerando reactivo limitante, reactivo en exceso y rendimiento porcentual.', prioritized: true },
    { id: 'qui-1m-oaa', code: 'OA a', unit: 1, unitName: 'Unidad 1: Reacciones químicas cotidianas y energía', description: 'Observar y describir detalladamente las características de objetos, procesos y fenómenos del mundo natural y tecnológico.' },
    { id: 'qui-1m-oad', code: 'OA d', unit: 2, unitName: 'Unidad 2: Leyes ponderales y nomenclatura inorgánica', description: 'Formular preguntas y/o problemas a partir de conocimiento científico y planificar investigaciones experimentales controlando variables.' },
    { id: 'qui-1m-oai', code: 'OA i', unit: 3, unitName: 'Unidad 3: Cantidad de sustancia (mol) y masa molar', description: 'Analizar las relaciones entre las partes de un sistema en fenómenos y problemas de interés, a partir de tablas, gráficos y modelos.' },
    { id: 'qui-1m-oal', code: 'OA l', unit: 4, unitName: 'Unidad 4: Estequiometría de reacción y reactivo limitante', description: 'Explicar y argumentar con evidencias provenientes de investigaciones científicas, en forma oral y escrita, conclusiones químicas.' },
  ],
  '2M': [
    { id: 'qui-2m-oa14', code: 'OA 14', unit: 1, unitName: 'Unidad 1: Disoluciones químicas y concentración', description: 'Explicar, por medio de modelos y la experimentación, las propiedades de las soluciones en ejemplos cercanos, considerando estado físico, solubilidad y electrolitos.' },
    { id: 'qui-2m-oa15', code: 'OA 15', unit: 1, unitName: 'Unidad 1: Disoluciones químicas y concentración', description: 'Explicar, por medio de modelos y la experimentación, la concentración de las soluciones (% m/m, % m/v, % v/v, molaridad, molalidad) y su preparación.', prioritized: true },
    { id: 'qui-2m-oa16', code: 'OA 16', unit: 2, unitName: 'Unidad 2: Propiedades coligativas', description: 'Investigar y explicar las propiedades coligativas de las disoluciones (presión de vapor, punto de ebullición, congelación y presión osmótica).', prioritized: true },
    { id: 'qui-2m-oa17', code: 'OA 17', unit: 3, unitName: 'Unidad 3: Química del carbono e hidrocarburos', description: 'Crear modelos del carbono y explicar sus propiedades como base para la formación de moléculas útiles para los seres vivos y la industria.', prioritized: true },
    { id: 'qui-2m-oa18', code: 'OA 18', unit: 4, unitName: 'Unidad 4: Grupos funcionales e isomería orgánica', description: 'Explicar la formación de compuestos orgánicos y biomoléculas reconociendo grupos funcionales, nomenclatura IUPAC e isomería estructural.', prioritized: true },
    { id: 'qui-2m-oa19', code: 'OA 19', unit: 4, unitName: 'Unidad 4: Grupos funcionales e isomería orgánica', description: 'Investigar y explicar los polímeros sintéticos y naturales y su impacto tecnológico, biológico y medioambiental.' },
  ],
  '3M': [
    { id: 'qui-3m-oa1', code: 'OA 1', unit: 1, unitName: 'Unidad 1: Estructura cuántica y enlace químico', description: 'Explicar propiedades periódicas, geometría molecular (RPECV) y fuerzas intermoleculares a partir de la estructura electrónica.', prioritized: true },
    { id: 'qui-3m-oa2', code: 'OA 2', unit: 2, unitName: 'Unidad 2: Termoquímica y espontaneidad', description: 'Calcular variaciones de entalpía, entropía y energía libre de Gibbs para predecir la espontaneidad de reacciones químicas.', prioritized: true },
    { id: 'qui-3m-oa3', code: 'OA 3', unit: 3, unitName: 'Unidad 3: Cinética química', description: 'Investigar experimentalmente los factores que modifican la velocidad de una reacción química y modelar leyes de velocidad.', prioritized: true },
    { id: 'qui-3m-oa4', code: 'OA 4', unit: 4, unitName: 'Unidad 4: Equilibrio químico', description: 'Aplicar la constante de equilibrio (Kc, Kp) y el principio de Le Chatelier para predecir desplazamientos en sistemas reversibles.', prioritized: true },
  ],
  '4M': [
    { id: 'qui-4m-oa1', code: 'OA 1', unit: 1, unitName: 'Unidad 1: Equilibrio ácido-base y titulaciones', description: 'Analizar teorías ácido-base (Arrhenius, Brønsted-Lowry, Lewis), calcular pH/pOH y ejecutar titulaciones volumétricas.', prioritized: true },
    { id: 'qui-4m-oa2', code: 'OA 2', unit: 2, unitName: 'Unidad 2: Electroquímica y reacciones redox', description: 'Balancear ecuaciones óxido-reducción y diseñar celdas galvánicas y electrolíticas calculando potenciales estándar.', prioritized: true },
    { id: 'qui-4m-oa3', code: 'OA 3', unit: 3, unitName: 'Unidad 3: Polímeros, biomoléculas y síntesis orgánica', description: 'Explicar reacciones de polimerización, síntesis orgánica y estructura química de proteínas, carbohidratos, lípidos y ácidos nucleicos.', prioritized: true },
    { id: 'qui-4m-oa4', code: 'OA 4', unit: 4, unitName: 'Unidad 4: Química verde, minería sustentable y energía', description: 'Evaluar procesos químicos industriales nacionales (litio, cobre, hidrógeno verde) desde los principios de la química sustentable.', prioritized: true },
  ],
};

export const CIENCIAS_CIUDADANIA_OAS: PartialLevelMap = {
  '3M': [
    // Módulo 1: Bienestar y Salud (OA 1..3)
    { id: 'cciu-3m-bs-oa1', code: 'M1 · OA 1', unit: 1, unitName: 'Unidad 1 (Módulo 1): Bienestar y Salud', description: 'Analizar, sobre la base de la investigación, factores biológicos, ambientales y sociales que influyen en la salud humana (nutrición, consumo de alimentos transgénicos, actividad física, estrés, consumo de sustancias, exposición a radiación UV, plaguicidas y contaminantes).', prioritized: true },
    { id: 'cciu-3m-bs-oa2', code: 'M1 · OA 2', unit: 1, unitName: 'Unidad 1 (Módulo 1): Bienestar y Salud', description: 'Investigar y comparar diversas medicinas (convencional, tradicional de nuestros pueblos originarios y complementaria alternativa), considerando su origen, conocimientos y prácticas para la resolución de problemas de salud cotidianos.', prioritized: true },
    { id: 'cciu-3m-bs-oa3', code: 'M1 · OA 3', unit: 1, unitName: 'Unidad 1 (Módulo 1): Bienestar y Salud', description: 'Analizar, a partir de evidencias, situaciones de transmisión de agentes infecciosos a nivel nacional y mundial (influenza, VIH-SIDA, hanta, hepatitis B, sarampión, entre otros), y evaluar críticamente medidas de prevención como vacunas.', prioritized: true },

    // Módulo 2: Seguridad, Prevención y Autocuidado (OA 1..3)
    { id: 'cciu-3m-sp-oa1', code: 'M2 · OA 1', unit: 2, unitName: 'Unidad 2 (Módulo 2): Seguridad, Prevención y Autocuidado', description: 'Investigar sustancias químicas de uso cotidiano en el hogar y el trabajo (medicamentos, detergentes, plaguicidas, entre otras), analizando su composición, reactividad, riesgos potenciales y medidas de seguridad asociadas.', prioritized: true },
    { id: 'cciu-3m-sp-oa2', code: 'M2 · OA 2', unit: 2, unitName: 'Unidad 2 (Módulo 2): Seguridad, Prevención y Autocuidado', description: 'Diseñar, evaluar y mejorar soluciones para reducir amenazas en el hogar y el trabajo (sistemas eléctricos, calefacción, radiaciones, seguridad vial y física) en favor del bienestar y el ambiente.', prioritized: true },
    { id: 'cciu-3m-sp-oa3', code: 'M2 · OA 3', unit: 2, unitName: 'Unidad 2 (Módulo 2): Seguridad, Prevención y Autocuidado', description: 'Analizar, a partir de modelos, riesgos de origen natural o antrópico en el contexto local (aludes, incendios, sismos, erupciones volcánicas, tsunamis e inundaciones) y evaluar las capacidades comunitarias de prevención y mitigación.', prioritized: true },

    // Módulo 3: Ambiente y Sostenibilidad (OA 1..3)
    { id: 'cciu-3m-as-oa1', code: 'M3 · OA 1', unit: 3, unitName: 'Unidad 3 (Módulo 3): Ambiente y Sostenibilidad', description: 'Investigar el ciclo de vida de productos de consumo cotidiano y proponer estrategias de consumo sostenible basadas en evidencia para mitigar impactos ambientales.' },
    { id: 'cciu-3m-as-oa2', code: 'M3 · OA 2', unit: 3, unitName: 'Unidad 3 (Módulo 3): Ambiente y Sostenibilidad', description: 'Diseñar proyectos locales basados en evidencia científica para la protección y uso sostenible de recursos naturales (eficiencia energética, reducción de emisiones, gestión hídrica y residuos).', prioritized: true },
    { id: 'cciu-3m-as-oa3', code: 'M3 · OA 3', unit: 3, unitName: 'Unidad 3 (Módulo 3): Ambiente y Sostenibilidad', description: 'Modelar los efectos del cambio climático en diversos ecosistemas y sus componentes biológicos, físicos y químicos, evaluando soluciones para su mitigación.' },

    // Módulo 4: Tecnología y Sociedad (OA 1..3)
    { id: 'cciu-3m-ts-oa1', code: 'M4 · OA 1', unit: 4, unitName: 'Unidad 4 (Módulo 4): Tecnología y Sociedad', description: 'Diseñar proyectos tecnológicos que permitan dar solución a problemas personales o locales en ámbitos de la vida diaria (vivienda, transporte, energía, comunicación).' },
    { id: 'cciu-3m-ts-oa2', code: 'M4 · OA 2', unit: 4, unitName: 'Unidad 4 (Módulo 4): Tecnología y Sociedad', description: 'Explicar, mediante investigaciones y modelos, cómo los avances tecnológicos (robótica, telecomunicaciones, astronomía, biotecnología y física moderna) amplían las capacidades humanas y la comprensión del entorno.' },
    { id: 'cciu-3m-ts-oa3', code: 'M4 · OA 3', unit: 4, unitName: 'Unidad 4 (Módulo 4): Tecnología y Sociedad', description: 'Evaluar los alcances y limitaciones de la tecnología y sus aplicaciones, argumentando sobre sus beneficios y riesgos desde perspectivas éticas, sociales, económicas, ambientales y de salud.', prioritized: true },
  ],
  '4M': [
    // Módulo 3: Ambiente y Sostenibilidad (énfasis 4° Medio)
    { id: 'cciu-4m-as-oa1', code: 'M3 · OA 1', unit: 1, unitName: 'Unidad 1 (Módulo 3): Ambiente y Sostenibilidad', description: 'Investigar el ciclo de vida y huella ecológica de productos y procesos productivos regionales, proponiendo estrategias de consumo sostenible basadas en evidencia.', prioritized: true },
    { id: 'cciu-4m-as-oa2', code: 'M3 · OA 2', unit: 1, unitName: 'Unidad 1 (Módulo 3): Ambiente y Sostenibilidad', description: 'Diseñar proyectos locales basados en evidencia científica para la protección de cuencas hídricas, suelos, eficiencia energética y economía circular en La Araucanía.', prioritized: true },
    { id: 'cciu-4m-as-oa3', code: 'M3 · OA 3', unit: 1, unitName: 'Unidad 1 (Módulo 3): Ambiente y Sostenibilidad', description: 'Modelar los efectos del cambio climático sobre ecosistemas y ciclos biogeoquímicos nacionales, evaluando estrategias de mitigación y adaptación.', prioritized: true },

    // Módulo 4: Tecnología y Sociedad (énfasis 4° Medio)
    { id: 'cciu-4m-ts-oa1', code: 'M4 · OA 1', unit: 2, unitName: 'Unidad 2 (Módulo 4): Tecnología y Sociedad', description: 'Diseñar soluciones o prototipos tecnológicos ciudadanos orientados a resolver problemas locales de conectividad, energía limpia, salud o seguridad.', prioritized: true },
    { id: 'cciu-4m-ts-oa2', code: 'M4 · OA 2', unit: 2, unitName: 'Unidad 2 (Módulo 4): Tecnología y Sociedad', description: 'Explicar, mediante investigaciones y modelos, cómo los avances tecnológicos en robótica, inteligencia artificial, telecomunicaciones y biotecnología amplían las capacidades humanas.', prioritized: true },
    { id: 'cciu-4m-ts-oa3', code: 'M4 · OA 3', unit: 2, unitName: 'Unidad 2 (Módulo 4): Tecnología y Sociedad', description: 'Evaluar alcances, sesgos y dilemas éticos, sociales, ambientales y sanitarios de tecnologías emergentes en la sociedad contemporánea.', prioritized: true },

    // Módulo 1: Bienestar y Salud (progresión 4° Medio)
    { id: 'cciu-4m-bs-oa1', code: 'M1 · OA 1', unit: 3, unitName: 'Unidad 3 (Módulo 1): Bienestar y Salud', description: 'Analizar factores biológicos, psicosociales y ambientales que condicionan la salud pública adulta joven (nutrición, estrés, salud mental, sueño y contaminantes).' },
    { id: 'cciu-4m-bs-oa2', code: 'M1 · OA 2', unit: 3, unitName: 'Unidad 3 (Módulo 1): Bienestar y Salud', description: 'Comparar evidencia científica de medicina convencional, medicina mapuche tradicional y terapias complementarias para el cuidado responsable de la salud.' },
    { id: 'cciu-4m-bs-oa3', code: 'M1 · OA 3', unit: 3, unitName: 'Unidad 3 (Módulo 1): Bienestar y Salud', description: 'Analizar evidencia epidemiológica sobre agentes infecciosos, inmunización y resistencia antimicrobiana en el contexto sanitario global.' },

    // Módulo 2: Seguridad, Prevención y Autocuidado (progresión 4° Medio)
    { id: 'cciu-4m-sp-oa1', code: 'M2 · OA 1', unit: 4, unitName: 'Unidad 4 (Módulo 2): Seguridad, Prevención y Autocuidado', description: 'Investigar sustancias químicas de uso cotidiano y laboral interpretando hojas de datos de seguridad (HDS), toxicología básica y medidas de mitigación.' },
    { id: 'cciu-4m-sp-oa2', code: 'M2 · OA 2', unit: 4, unitName: 'Unidad 4 (Módulo 2): Seguridad, Prevención y Autocuidado', description: 'Diseñar y evaluar protocolos científicos de prevención frente a riesgos eléctricos, incendios, ergonomía laboral y seguridad vial.' },
    { id: 'cciu-4m-sp-oa3', code: 'M2 · OA 3', unit: 4, unitName: 'Unidad 4 (Módulo 2): Seguridad, Prevención y Autocuidado', description: 'Analizar amenazas socionaturales en la región (erupciones volcánicas, sismos, remociones en masa e incendios forestales) evaluando resiliencia territorial.', prioritized: true },
  ],
};
