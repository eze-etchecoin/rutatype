const CONFIG = {
    MONEY_PER_KM: 3,
    BASE_KM_PER_KEYSTROKE: 2,
    START_CITY: 'Córdoba, Argentina',
    OSRM_URL: 'https://router.project-osrm.org/route/v1/driving/',
};

const CITY_COORDS = {
    'Córdoba, Argentina':      { lat: -31.4201, lon: -64.1888 },
    'Buenos Aires, Argentina': { lat: -34.6037, lon: -58.3816 },
    'Rosario, Argentina':      { lat: -32.9468, lon: -60.6393 },
    'Mendoza, Argentina':      { lat: -32.8895, lon: -68.8458 },
    'Salta, Argentina':        { lat: -24.7821, lon: -65.4232 },
    'Santiago, Chile':         { lat: -33.4489, lon: -70.6693 },
    'Lima, Perú':              { lat: -12.0464, lon: -77.0428 },
    'São Paulo, Brasil':       { lat: -23.5505, lon: -46.6333 },
    'Montevideo, Uruguay':     { lat: -34.9011, lon: -56.1645 },
    'Ciudad de México, México':{ lat: 19.4326,  lon: -99.1332 },
    'Ciudad de Panamá, Panamá':{ lat: 8.9824,   lon: -79.5199 },
    'Miami, USA':              { lat: 25.7617,  lon: -80.1918 },
    'Nueva York, USA':         { lat: 40.7128,  lon: -74.0060 },
    'Madrid, España':          { lat: 40.4168,  lon: -3.7038 },
    'Tokio, Japón':            { lat: 35.6762,  lon: 139.6503 },
    'Sydney, Australia':       { lat: -33.8688, lon: 151.2093 },
    'Ciudad del Cabo, Sudáfrica': { lat: -33.9249, lon: 18.4241 },
    'París, Francia':          { lat: 48.8566,  lon: 2.3522 },
    'Londres, Reino Unido':    { lat: 51.5074,  lon: -0.1278 },
    'Moscú, Rusia':            { lat: 55.7558,  lon: 37.6173 },
};

const VEHICLES = [
    {
        id: 'citadino',
        name: 'Citadino',
        model: 'Fiat Cronos 1.3',
        description: 'Auto urbano, económico y ágil. Ideal para comenzar.',
        speed: 2.0,
        cost: 0,
        emoji: '\u{1F697}',
        color: '#3498db',
    },
    {
        id: 'alta_performance',
        name: 'Alta Performance',
        model: 'Volkswagen Vento 2.0 TSI',
        description: 'Sedán con excelente respuesta y confort en ruta.',
        speed: 3.5,
        cost: 8000,
        emoji: '\u{1F3CE}\uFE0F',
        color: '#2ecc71',
    },
    {
        id: 'deportivo',
        name: 'Deportivo',
        model: 'Chevrolet Camaro SS',
        description: 'Potencia y estilo americano. Para devorar kilómetros.',
        speed: 5.5,
        cost: 25000,
        emoji: '\u{1F697}',
        color: '#e74c3c',
    },
    {
        id: 'super_deportivo',
        name: 'Super Deportivo',
        model: 'Porsche 911 Carrera',
        description: 'Ingeniería alemana de élite. La máquina definitiva.',
        speed: 8.0,
        cost: 80000,
        emoji: '\u{1F3CE}\uFE0F',
        color: '#f1c40f',
    },
];

const ENGINE_UPGRADES = [
    { level: 1, name: 'Motor Standard', multiplier: 1.0, cost: 0 },
    { level: 2, name: 'Motor Stage 1', multiplier: 1.4, cost: 5000 },
    { level: 3, name: 'Motor Stage 2', multiplier: 1.8, cost: 15000 },
];

const LEVELS = {
    facil: {
        name: 'Fácil - Nacional',
        description: 'Rutas argentinas desde Córdoba',
        icon: '\u{1F1E6}\u{1F1F7}',
        destinations: [
            { city: 'Rosario, Argentina',     distance: 400 },
            { city: 'Buenos Aires, Argentina',distance: 700 },
            { city: 'Mendoza, Argentina',     distance: 650 },
            { city: 'Salta, Argentina',       distance: 850 },
        ],
    },
    intermedio: {
        name: 'Intermedio - Sudamérica',
        description: 'Cruzando fronteras sudamericanas',
        icon: '\u{1F30E}',
        destinations: [
            { city: 'Montevideo, Uruguay',  distance: 1000 },
            { city: 'Santiago, Chile',      distance: 1100 },
            { city: 'São Paulo, Brasil',    distance: 2000 },
            { city: 'Lima, Perú',           distance: 2500 },
        ],
    },
    dificil: {
        name: 'Difícil - Centro y Norteamérica',
        description: 'Recorriendo el continente americano',
        icon: '\u{1F30E}',
        destinations: [
            { city: 'Ciudad de Panamá, Panamá', distance: 4800 },
            { city: 'Miami, USA',               distance: 6700 },
            { city: 'Ciudad de México, México', distance: 6800 },
            { city: 'Nueva York, USA',          distance: 8200 },
        ],
    },
    trotamundos: {
        name: 'Trotamundos - Global',
        description: 'Los destinos más lejanos del planeta',
        icon: '\u{1F30D}',
        destinations: [
            { city: 'Ciudad del Cabo, Sudáfrica', distance: 8000 },
            { city: 'Madrid, España',              distance: 10000 },
            { city: 'Sydney, Australia',           distance: 12000 },
            { city: 'Tokio, Japón',                distance: 18000 },
        ],
    },
};

const TEXT_POOL = [
    'La arquitectura de microservicios propone dividir una aplicación en servicios pequeños, independientes y autónomos que se comunican mediante APIs bien definidas. Cada microservicio puede desarrollarse, desplegarse y escalarse de forma independiente, utilizando diferentes tecnologías y equipos. Esta arquitectura favorece la resiliencia, la escalabilidad y la velocidad de desarrollo en equipos distribuidos.',

    'El cloud computing permite acceder a recursos informáticos bajo demanda a través de internet, eliminando la necesidad de invertir en infraestructura física propia. Los principales proveedores como AWS, Azure y Google Cloud ofrecen servicios de cómputo, almacenamiento, bases de datos, redes y análisis. El modelo de pago por uso optimiza costos y permite escalar globalmente en minutos.',

    'Los contenedores Docker empaquetan una aplicación junto con todas sus dependencias en una unidad ligera y portable que puede ejecutarse de manera consistente en cualquier entorno. A diferencia de las máquinas virtuales, los contenedores comparten el kernel del sistema operativo anfitrión, lo que los hace más eficientes en uso de recursos y más rápidos de iniciar.',

    'Kubernetes es una plataforma de orquestación de contenedores que automatiza el despliegue, escalado y gestión de aplicaciones contenerizadas. Permite distribuir cargas de trabajo entre múltiples nodos, autorreparar servicios fallidos, escalar automáticamente según la demanda y realizar actualizaciones sin tiempo de inactividad mediante estrategias de rolling updates.',

    'La integración continua y el despliegue continuo forman la base de las prácticas DevOps modernas. Cada cambio en el código fuente dispara automáticamente una pipeline que compila, prueba y despliega la aplicación. Herramientas como Jenkins, GitHub Actions y GitLab CI permiten automatizar este flujo, reduciendo errores humanos y acelerando el time-to-market.',

    'Las APIs RESTful constituyen el estándar de facto para la comunicación entre servicios web. Se basan en los principios de transferencia de estado representacional, utilizando los verbos HTTP para operaciones CRUD. Un diseño REST bien implementado debe ser stateless, utilizar URIs significativas, soportar cacheo y devolver códigos de estado HTTP apropiados.',

    'GraphQL es un lenguaje de consulta para APIs desarrollado por Facebook que permite a los clientes solicitar exactamente los datos que necesitan, ni más ni menos. A diferencia de REST donde cada endpoint devuelve una estructura fija, GraphQL expone un esquema tipado que los clientes pueden consultar de forma flexible, reduciendo el over-fetching y under-fetching de datos.',

    'Las bases de datos NoSQL surgieron para manejar volúmenes masivos de datos no estructurados y semiestructurados con alta disponibilidad y escalabilidad horizontal. MongoDB, Cassandra y Redis son ejemplos populares que ofrecen modelos de datos flexibles como documentos, clave-valor, columnas anchas y grafos, cada uno optimizado para diferentes patrones de acceso y casos de uso.',

    'La arquitectura dirigida por eventos permite que los componentes de un sistema se comuniquen de forma asíncrona mediante la producción y consumo de eventos. Cuando un servicio genera un evento, otros servicios interesados reaccionan sin necesidad de conocer al emisor. Apache Kafka y RabbitMQ son brokers de mensajes que facilitan este patrón y garantizan la entrega confiable de eventos.',

    'La inteligencia artificial moderna abarca técnicas que permiten a las máquinas realizar tareas que normalmente requieren inteligencia humana. El machine learning, un subcampo de la IA, entrena modelos matemáticos sobre grandes conjuntos de datos para reconocer patrones, hacer predicciones y tomar decisiones sin ser programados explícitamente para cada escenario.',

    'El aprendizaje profundo o deep learning utiliza redes neuronales artificiales con múltiples capas para modelar abstracciones de alto nivel en los datos. Estas arquitecturas profundas han revolucionado campos como el procesamiento de lenguaje natural, la visión por computadora y el reconocimiento de voz, superando en muchos casos el rendimiento humano en tareas específicas.',

    'La metodología Agile promueve el desarrollo iterativo e incremental, donde los requisitos y las soluciones evolucionan mediante la colaboración de equipos autoorganizados y multidisciplinarios. Scrum y Kanban son frameworks ágiles populares que enfatizan la entrega continua de valor, la adaptación al cambio y la mejora constante de los procesos.',

    'Los principios SOLID constituyen cinco directrices fundamentales para el diseño de software orientado a objetos. Single Responsibility, Open-Closed, Liskov Substitution, Interface Segregation y Dependency Inversion. Aplicar estos principios produce código más mantenible, extensible y menos propenso a errores a lo largo del ciclo de vida del software.',

    'El patrón CQRS separa las operaciones de lectura de las de escritura en un sistema. Mientras que los comandos modifican el estado y se procesan de forma síncrona o asíncrona a través de un modelo de dominio rico, las consultas se optimizan para recuperar datos de manera eficiente desde vistas materializadas o réplicas de solo lectura, mejorando el rendimiento y la escalabilidad.',

    'La infraestructura como código permite gestionar y aprovisionar recursos de infraestructura mediante archivos de configuración versionables en lugar de procesos manuales. Herramientas como Terraform, Pulumi y AWS CloudFormation permiten definir redes, servidores, bases de datos y otros recursos usando lenguajes declarativos, garantizando entornos reproducibles y consistentes.',

    'El testing automatizado es una práctica esencial en el desarrollo de software moderno. Las pruebas unitarias validan componentes individuales, las pruebas de integración verifican la interacción entre módulos, y las pruebas end-to-end simulan el comportamiento del usuario final. Una estrategia de testing en pirámide balancea velocidad, cobertura y confiabilidad.',

    'El patrón API Gateway actúa como punto único de entrada para todas las solicitudes de los clientes en una arquitectura de microservicios. Centraliza preocupaciones transversales como autenticación, limitación de tasa, transformación de protocolos y enrutamiento inteligente, simplificando los clientes y permitiendo que cada servicio se enfoque en su lógica de negocio.',

    'La observabilidad va más allá del monitoreo tradicional al proporcionar visibilidad sobre el estado interno de un sistema a partir de sus salidas externas. Se sustenta en tres pilares fundamentales: métricas para cuantificar el rendimiento, trazas distribuidas para seguir el flujo de solicitudes, y logs estructurados para registrar eventos. Prometheus, Jaeger y ELK Stack son herramientas clave.',

    'El diseño guiado por dominio busca alinear el modelo de software con el modelo mental de los expertos del negocio. Utiliza conceptos como entidades, objetos de valor, agregados y repositorios para modelar dominios complejos. Los bounded contexts delimitan fronteras explícitas donde términos y modelos tienen significados específicos y consistentes.',

    'La arquitectura hexagonal propone aislar la lógica de negocio central de las preocupaciones externas mediante puertos y adaptadores. Los puertos definen interfaces que el núcleo espera, mientras que los adaptadores implementan esas interfaces para conectar con bases de datos, APIs externas, interfaces de usuario y otros sistemas. Esto facilita el testing y el reemplazo de componentes.',

    'La computación serverless permite ejecutar código sin gestionar servidores. El proveedor cloud asigna recursos dinámicamente y cobra solo por el tiempo de ejecución real. AWS Lambda, Azure Functions y Google Cloud Functions son plataformas serverless populares. Este modelo es ideal para cargas de trabajo event-driven y aplicaciones con tráfico variable o impredecible.',

    'El patrón Saga gestiona transacciones distribuidas en arquitecturas de microservicios donde cada servicio tiene su propia base de datos. En lugar de usar transacciones ACID tradicionales, una saga coordina una secuencia de transacciones locales, donde cada paso tiene una acción compensatoria para deshacer cambios en caso de fallo, manteniendo la consistencia eventual del sistema.',

    'La seguridad en el desarrollo de software debe ser un proceso continuo integrado desde las etapas iniciales del ciclo de vida. Prácticas como el modelado de amenazas, el análisis estático de código, las pruebas de penetración y la gestión de vulnerabilidades ayudan a identificar y mitigar riesgos. El principio de mínimo privilegio y la defensa en profundidad son pilares fundamentales.',

    'El procesamiento de lenguaje natural combina lingüística computacional con machine learning para que las máquinas comprendan, interpreten y generen lenguaje humano. Los modelos transformer como GPT y BERT han revolucionado el campo al utilizar mecanismos de atención que capturan relaciones contextuales complejas, permitiendo aplicaciones como traducción automática y asistentes conversacionales.',

    'Los patrones de diseño son soluciones probadas a problemas recurrentes en el desarrollo de software. El patrón Singleton garantiza una única instancia, Factory Method delega la creación de objetos a subclases, Observer notifica cambios de estado a múltiples suscriptores, y Strategy permite intercambiar algoritmos en tiempo de ejecución. Conocer estos patrones acelera la resolución de problemas comunes.',

    'La arquitectura limpia propuesta por Robert Martin organiza el código en capas concéntricas donde las dependencias apuntan hacia adentro. Las entidades de negocio ocupan el centro, rodeadas por casos de uso, adaptadores de interfaz y frameworks externos en las capas exteriores. Esta estructura mantiene el dominio independiente de detalles de infraestructura y facilita la evolución del sistema.',

    'La escalabilidad horizontal consiste en agregar más instancias de un servicio para distribuir la carga, en contraste con la escalabilidad vertical que aumenta los recursos de una única instancia. Los sistemas diseñados para escalar horizontalmente deben ser stateless, utilizar balanceadores de carga y evitar puntos únicos de fallo. Esta arquitectura permite manejar picos de tráfico sin degradar el servicio.',

    'El lenguaje de programación Python se ha convertido en el estándar de facto para ciencia de datos e inteligencia artificial gracias a su sintaxis clara y su extenso ecosistema de bibliotecas. NumPy y Pandas facilitan la manipulación de datos, Scikit-learn ofrece algoritmos de machine learning clásicos, y TensorFlow y PyTorch son los frameworks dominantes para deep learning.',

    'Los sistemas distribuidos modernos enfrentan desafíos únicos relacionados con la latencia de red, la consistencia de datos y la tolerancia a fallos parciales. El teorema CAP establece que un sistema distribuido solo puede garantizar dos de tres propiedades: consistencia, disponibilidad y tolerancia a particiones de red. Comprender estas limitaciones es crucial para diseñar sistemas robustos.',

    'La automatización de infraestructura con enfoque GitOps extiende las prácticas DevOps utilizando repositorios Git como fuente única de verdad para la configuración declarativa de infraestructura y aplicaciones. Herramientas como ArgoCD y Flux monitorean repositorios Git y reconcilian automáticamente el estado deseado con el estado real del clúster, proporcionando auditoría y trazabilidad.',

    'El lenguaje de programación TypeScript extiende JavaScript agregando tipado estático opcional. Desarrollado por Microsoft, permite detectar errores en tiempo de compilación, mejora la experiencia del desarrollador con autocompletado inteligente y facilita el mantenimiento de codebases grandes. Se ha convertido en el estándar para aplicaciones frontend modernas con frameworks como Angular, React y Vue.',

    'Las bases de datos relacionales como PostgreSQL y MySQL siguen siendo fundamentales en el ecosistema de software moderno. Ofrecen transacciones ACID, garantías de integridad referencial y un potente lenguaje de consulta SQL. Los ORMs como Entity Framework, Hibernate y Prisma abstraen la complejidad del mapeo objeto-relacional, acelerando el desarrollo sin sacrificar el control sobre las consultas.',

    'El diseño de software resiliente anticipa fallos y los maneja de manera elegante sin afectar la experiencia del usuario. Patrones como circuit breaker previenen llamadas a servicios fallidos, retry con backoff exponencial maneja errores transitorios, bulkhead aísla fallos en compartimentos, y timeout evita bloqueos indefinidos. Netflix Hystrix y Resilience4j implementan estos patrones.',

    'La comunicación entre servicios en arquitecturas distribuidas puede ser síncrona mediante HTTP y gRPC, o asíncrona mediante colas de mensajes y streams de eventos. La comunicación síncrona es más simple pero acopla temporalmente a los servicios, mientras que la asíncrona desacopla productores y consumidores a costa de mayor complejidad y latencia eventual.',

    'El versionado semántico es una convención para numerar versiones de software que comunica el impacto de los cambios. Usa el formato MAYOR.MENOR.PARCHE donde MAYOR indica cambios incompatibles, MENOR agrega funcionalidad compatible hacia atrás, y PARCHE corrige errores sin afectar la API. Seguir esta convención facilita la gestión de dependencias y la comunicación con los usuarios.',

    'Los embeddings son representaciones vectoriales densas que capturan el significado semántico de palabras, frases o documentos en un espacio continuo. Modelos como Word2Vec, GloVe y los embeddings contextuales de transformers permiten que las máquinas realicen operaciones semánticas como búsqueda por similitud, clasificación de texto y recomendación de contenido con alta precisión.',

    'Las arquitecturas orientadas a servicios y los microservicios comparten el objetivo de descomponer sistemas monolíticos, pero difieren en granularidad y acoplamiento. Los microservicios son más pequeños y autónomos, con equipos dueños de todo el ciclo de vida del servicio. La comunicación se realiza preferentemente mediante eventos y cada servicio gestiona su propia persistencia de datos.',

    'La entrega continua extiende la integración continua automatizando el despliegue en entornos productivos. Cada cambio que pasa las pruebas se despliega automáticamente, reduciendo el tiempo entre escribir código y verlo en producción. Esta práctica requiere madurez en testing automatizado, monitoreo robusto y la capacidad de realizar rollbacks rápidos en caso de incidentes.',

    'El edge computing acerca el procesamiento de datos al lugar donde se generan, reduciendo la latencia y el ancho de banda necesario hacia la nube central. Es fundamental para aplicaciones de IoT, vehículos autónomos y realidad aumentada donde las decisiones deben tomarse en milisegundos. Plataformas como AWS Wavelength y Cloudflare Workers permiten ejecutar código en el borde de la red.',

    'La refactorización es el proceso de reestructurar código existente sin cambiar su comportamiento externo para mejorar su diseño interno, legibilidad y mantenibilidad. Técnicas como extraer método, mover campo, reemplazar condicional con polimorfismo y descomponer condicional son parte del catálogo de refactorizaciones documentado por Martin Fowler.',

    'Las pruebas de carga y estrés validan el comportamiento de un sistema bajo condiciones extremas. Herramientas como JMeter, K6 y Locust simulan miles de usuarios concurrentes para identificar cuellos de botella, límites de capacidad y modos de degradación. Estos tests son esenciales antes de lanzamientos importantes y eventos de alto tráfico como Black Friday.',

    'El lenguaje Rust está ganando adopción en sistemas de infraestructura crítica gracias a su modelo de memoria sin garbage collector y su sistema de tipos que garantiza seguridad de memoria en tiempo de compilación. Es ideal para herramientas de línea de comandos, servicios de red de alto rendimiento y componentes de sistemas operativos donde la eficiencia y la seguridad son primordiales.',

    'La inteligencia artificial generativa ha emergido como una de las tecnologías más transformadoras de la década. Modelos como GPT, DALL-E, Stable Diffusion y Midjourney pueden crear texto, imágenes, música y código a partir de descripciones en lenguaje natural. Están impulsando una nueva generación de herramientas creativas y asistentes de productividad.',

    'La arquitectura de software evoluciona constantemente para adaptarse a nuevos paradigmas y necesidades del negocio. El desarrollo de software moderno requiere profesionales con pensamiento crítico, capacidad de abstracción y una comprensión profunda de los fundamentos de la computación más allá de las tecnologías y frameworks de moda.',
];

function getTextForDistance(distanceKm, kmPerKeystroke) {
    const charsNeeded = Math.ceil(distanceKm / kmPerKeystroke);
    const passages = [];
    let totalChars = 0;

    const shuffled = [...TEXT_POOL].sort(() => Math.random() - 0.5);

    for (const text of shuffled) {
        passages.push(text);
        totalChars += text.length;
        if (totalChars >= charsNeeded) break;
    }

    while (totalChars < charsNeeded) {
        const extra = shuffled[Math.floor(Math.random() * shuffled.length)];
        passages.push(extra);
        totalChars += extra.length;
    }

    const combined = passages.join(' ');
    if (combined.length > charsNeeded) {
        return combined.substring(0, charsNeeded);
    }
    return combined;
}

function getRouteCoords(fromCity) {
    return CITY_COORDS[fromCity] || null;
}

function normalizeChar(c) {
    return c.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}
