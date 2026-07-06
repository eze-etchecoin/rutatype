# Documento de Arquitectura — RutaType

## 1. Visión General de la Arquitectura

RutaType es una **Single Page Application (SPA)** puramente client-side. Toda la lógica de negocio, renderizado, enrutamiento y persistencia se ejecuta en el navegador. No existe backend propio, base de datos servidor, ni API interna.

```
┌─────────────────────────────────────────────────────────┐
│                     Navegador Web                         │
│                                                           │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐ │
│  │ index.html│  │ style.css│  │  data.js │  │ app.js   │ │
│  │  (HTML)   │  │  (CSS)   │  │ (config) │  │(controller│ │
│  └─────┬─────┘  └──────────┘  └────┬─────┘  └────┬─────┘ │
│        │                           │              │       │
│  ┌─────┴───────────────────────────┴──────┐  ┌────┴─────┐ │
│  │              DOM (UI Shell)             │  │ storage  │ │
│  │    Pantallas: login|menu|levels|game    │  │  .js     │ │
│  │    |garage|stats|completion             │  │ (model)  │ │
│  └──────────────────────┬─────────────────┘  └────┬─────┘ │
│                         │                         │       │
│  ┌──────────────────────┴─────────────────┐  ┌────┴─────┐ │
│  │               game.js                  │  │localStor-│ │
│  │  (GameState: tipeo + ruteo + progreso) │  │  age     │ │
│  └──────────────────────┬─────────────────┘  └──────────┘ │
│                         │                                  │
└─────────────────────────┼──────────────────────────────────┘
                          │
              ┌───────────┴───────────┐
              │       Internet        │
              └───────────┬───────────┘
         ┌────────────────┼────────────────┐
         │                │                 │
   ┌─────┴─────┐   ┌──────┴──────┐   ┌─────┴──────┐
   │  Leaflet  │   │ OpenStreet  │   │   OSRM     │
   │  (unpkg   │   │ Map Tiles   │   │  Routing   │
   │   CDN)    │   │             │   │   API      │
   └───────────┘   └─────────────┘   └────────────┘
```

---

## 2. Stack Tecnológico

| Capa | Tecnología | Versión | Origen |
|---|---|---|---|
| Lenguaje | JavaScript ES6+ | — | Nativo del navegador |
| UI / DOM | HTML5 + CSS3 | — | Nativo |
| Mapas | Leaflet.js | 1.9.4 | CDN (`unpkg.com`) |
| Tiles de mapa | OpenStreetMap | — | `tile.openstreetmap.org` |
| Ruteo | OSRM API (pública) | v1 | `router.project-osrm.org` |
| Audio | Web Audio API | — | Nativo del navegador |
| Persistencia | `localStorage` | — | Nativo del navegador |
| Build / Bundler | Ninguno | — | — |
| Gestor de paquetes | Ninguno | — | — |

---

## 3. Estructura del Proyecto

```
rutatype/
├── index.html          # Shell de la aplicación: todas las pantallas como <div>
├── css/
│   └── style.css       # Estilos globales, diseño responsive, animaciones
├── js/
│   ├── data.js         # Capa de datos estáticos y configuración
│   ├── storage.js      # Capa de modelo y persistencia (PlayerData)
│   ├── game.js         # Capa de lógica de juego (GameState)
│   └── app.js          # Capa de controlador y orquestación (App)
└── docs/
    ├── requerimientos.md
    └── arquitectura.md
```

---

## 4. Diseño de Capas

### 4.1. Capa de Presentación — `index.html` + `style.css`

**Patrón**: Navegación por pantallas (screen-based SPA).

Cada pantalla es un `<div class="screen">` con un `id` único. La visibilidad se controla con la clase CSS `.active` (`display: flex` para pantalla activa, `display: none` para ocultas).

| Pantalla | ID | Descripción |
|---|---|---|
| Login | `screen-login` | Entrada de nombre, lista de usuarios, crear/eliminar |
| Menú | `screen-menu` | Header de stats + 3 cards: Viajar, Garaje, Estadísticas |
| Niveles | `screen-levels` | Grid de destinos agrupados por dificultad |
| Juego | `screen-game` | Mapa Leaflet + sidebar de tipeo |
| Garaje | `screen-garage` | Grid de vehículos + grid de motores |
| Estadísticas | `screen-stats` | Panel de todos los stats acumulados |
| Completitud | (overlay dinámico) | Creado en JS al finalizar viaje |

**Responsive**: Media queries en `768px` y `480px`. El layout de juego (mapa + sidebar) se apila verticalmente en mobile.

---

### 4.2. Capa de Datos y Configuración — `js/data.js`

Este módulo define todas las **constantes del juego** como variables globales. No exporta ni importa — todo queda en el scope global.

**Estructuras exportadas (globales)**:

| Nombre | Tipo | Contenido |
|---|---|---|
| `CONFIG` | `Object` | Constantes de configuración (URL de ruteo, dinero/km, ciudad inicial) |
| `CITY_COORDS` | `Object` | Mapa `{ nombre_ciudad: { lat, lon } }` con 20 ciudades |
| `VEHICLES` | `Array<Object>` | 4 vehículos con id, modelo, velocidad, costo |
| `ENGINE_UPGRADES` | `Array<Object>` | 3 niveles de motor con multiplicador y costo |
| `LEVELS` | `Object` | Grupos de dificultad, cada uno con array de destinos `{ city, country, distance }` |
| `TEXT_POOL` | `Array<string>` | 44 párrafos en español sobre tecnología |
| `getTextForDistance(distanceKm, kmPerKeystroke)` | `Function` | Genera texto de tipeo proporcional a la distancia |
| `normalizeChar(c)` | `Function` | Normalización Unicode (NFD + lowerCase + strip diacritics) |

---

### 4.3. Capa de Modelo y Persistencia — `js/storage.js`

**Clase principal**: `PlayerData`

Representa el perfil de un jugador. Sigue un patrón **Active Record simplificado**: la misma clase contiene los datos y los métodos de persistencia.

```
PlayerData
├── Propiedades
│   ├── username: string
│   ├── money: number
│   ├── totalKm: number
│   ├── currentVehicle: string         (ID del vehículo equipado)
│   ├── ownedVehicles: string[]        (IDs de vehículos comprados)
│   ├── engineLevel: number             (1-3)
│   ├── completedLevels: string[]       (IDs de niveles completados)
│   ├── currentCity: string
│   ├── stats: { totalKeystrokes, totalErrors, levelsCompleted, maxKmSingleTrip }
│   └── createdAt: string (ISO date)
│
├── Métodos estáticos (acceso a datos)
│   ├── load(username): PlayerData|null    ← Lee de localStorage
│   ├── getAllUsers(): PlayerData[]         ← Escanea todas las keys
│   └── deleteUser(username): void
│
└── Métodos de instancia (lógica de negocio)
    ├── save(): void                        ← Escribe a localStorage
    ├── getVehicle(): Object
    ├── getEngineUpgrade(): Object
    ├── getKmPerKeystroke(): number
    ├── addMoney(amount) / deductMoney(amount)
    ├── buyVehicle(id) / equipVehicle(id)
    ├── buyEngineUpgrade()
    ├── completeLevel(...): void            ← Actualiza stats y ciudad
    └── hasCompleted(levelId): boolean
```

**Persistencia**:
- Clave en `localStorage`: `rutatype_player_<username>`
- Valor: JSON serializado de la instancia `PlayerData`
- Sin encriptación ni compresión
- Sin manejo de concurrencia (single-user por navegador)

---

### 4.4. Capa de Lógica de Juego — `js/game.js`

**Clase principal**: `GameState`

Maneja una sesión de tipeo activa. Se crea una instancia nueva cada vez que el jugador inicia un viaje.

```
GameState
├── Constructor(player, levelId, destination, distance)
│   ├── Genera texto de tipeo: getTextForDistance(distance, player.getKmPerKeystroke())
│   ├── Inicializa contadores (position=0, errors=0, keystrokes=0)
│   ├── Busca coordenadas origen/destino en CITY_COORDS
│   └── Dispara fetchRoute() (asíncrono)
│
├── Propiedades de estado
│   ├── position: number                   ← índice en el texto (0..text.length)
│   ├── errors: number
│   ├── keystrokes: number
│   ├── completed: boolean                 ← true cuando position === text.length
│   ├── routeCoordinates: [lat, lng][]     ← coordenadas de la ruta (OSRM o fallback)
│   └── text: string                       ← texto a tipear
│
├── Getters
│   ├── progressKm: number                 ← position × kmPerKeystroke
│   ├── progressPercent: number            ← (progressKm / distance) × 100, cap 100%
│   ├── moneyEarned: number                ← floor(progressKm × $3)
│   └── currentChar: string                ← text[position]
│
├── Ruteo
│   ├── fetchRoute(): Promise              ← GET a OSRM API, parsea GeoJSON
│   └── _fallbackRoute(): void             ← Línea recta con ~50 puntos interpolados
│
├── Posición en ruta
│   └── getCurrentPositionOnRoute(): [lat, lng]
│       └── Interpola coordenadas según progressPercent
│
├── Mecánica de tipeo
│   └── handleKeystroke(key): { correct, completed }
│       ├── Ignora teclas no-imprimibles (length !== 1)
│       ├── Compara key con currentChar usando normalizeChar()
│       ├── Correcto: position++
│       ├── Incorrecto: errors++ (position no avanza)
│       └── Detecta completitud
│
└── Finalización
    └── complete(): number
        ├── Calcula dinero ganado
        ├── Llama a player.completeLevel()
        ├── Guarda player
        └── Retorna dinero
```

**Flujo de ruteo**:
```
fetchRoute()
  ├── GET OSRM API (/route/v1/driving/{origen};{destino}?overview=full&geometries=geojson)
  ├── Timeout: 10s (AbortController)
  ├── Éxito → Extrae coordinates del GeoJSON (route[0].geometry.coordinates)
  └── Error/Timeout → _fallbackRoute()
       └── Genera línea recta con interpolación (fórmula Haversine)
```

---

### 4.5. Capa de Controlador — `js/app.js`

**Clase principal**: `App`

Orquesta toda la aplicación. Es el punto de entrada y contiene la lógica de UI, eventos y flujo de pantallas.

```
App
├── Constructor()
│   ├── Inicializa audio (Web Audio API)
│   ├── Inicializa estado: player=null, game=null, map=null
│   └── Muestra login
│
├── Audio (_initAudio, _playBeep, _playCorrectKey, _playErrorKey, _playComplete)
│   └── Síntesis de tonos con oscillator + gainNode + decaimiento exponencial
│
├── Navegación de pantallas
│   ├── showScreen(id): void
│   │   └── Oculta todas las .screen, muestra la target con .active
│   ├── showMainMenu(): void
│   └── logout(): void
│
├── Login (_bindLoginEvents, _renderUserList, handleLogin)
│   ├── Crear/cargar PlayerData
│   ├── Listar usuarios existentes
│   └── Eliminar usuario
│
├── Selección de niveles (showLevelSelect, _renderLevelCards)
│   ├── Agrupa por dificultad
│   ├── Marca completados (checkmark + opacidad)
│   └── Muestra distancia, keystrokes estimados, dinero estimado por nivel
│
├── Juego (startGame, _setupGameUI, _initMap, _renderRoute, _renderGameText, _updateGameUI, handleGameKeydown, _onGameComplete)
│   ├── Crea GameState
│   ├── Inicializa mapa Leaflet con tiles OSM
│   ├── Renderiza ruta (dashed blue), marcadores (start=verde, end=rojo, auto=círculo coloreado)
│   ├── Renderiza texto de tipeo con spans coloreados
│   ├── Captura keydown global → handleGameKeydown
│   │   ├── Llama a game.handleKeystroke(key)
│   │   ├── Actualiza barra de progreso, dinero, contador de errores
│   │   ├── Mueve auto sobre la ruta
│   │   ├── Auto-scroll al carácter actual
│   │   └── Si completed → _onGameComplete()
│   └── Overlay de completitud con confeti, resumen y botones
│
├── Garaje (showGarage, _renderGarage)
│   ├── Grid de vehículos con compra/equipar
│   └── Grid de motores con compra
│
├── Estadísticas (showStats, _renderStats)
│   └── Panel con todos los datos de player.stats
│
└── Evento DOMContentLoaded
    ├── Crea instancia App
    ├── Vincula eventos de botones y keydown global
    └── Foco en input de username
```

**Manejo del mapa Leaflet**:
- Se crea una instancia de `L.map` por sesión de juego.
- Se destruye con `.remove()` al salir de la pantalla de juego o al logout.
- Solo hay un mapa activo a la vez.
- La capa de tiles usa `https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png`.
- Capa de ruta: `L.polyline` con `dashArray: "10, 10"`.
- Marcadores: `L.circleMarker` para start, end, y auto — sin íconos de imagen (puros círculos SVG coloreados).
- Posicionamiento del auto: interpolación lineal sobre segmentos de la polyline según porcentaje de progreso.

---

## 5. Flujo de Datos

### 5.1. Flujo Principal de un Viaje

```
1. Selección de nivel (showLevelSelect)
   └─ Level card click → startGame(levelId, city, distance)

2. Inicio de juego (startGame)
   ├─ Crea: new GameState(player, levelId, city, distance)
   ├─ GameState genera text = getTextForDistance(distance, kmPerKeystroke)
   ├─ GameState.fetchRoute() (async)
   │   ├─ GET OSRM → polyline coordinates
   │   └─ O SRM falla → fallback línea recta
   ├─ _initMap(): nuevo L.map con tiles OSM
   ├─ _renderRoute(): polyline + marcadores
   ├─ _renderGameText(): spans coloreados en #game-text-container
   └─ Vincula keydown → handleGameKeydown

3. Durante el juego (handleGameKeydown)
   ├─ event.key → game.handleKeystroke(key)
   ├─ result.correct → _playCorrectKey(), advance car, update progress
   ├─ result.error → _playErrorKey(), flash error, increment counter
   ├─ result.completed → _onGameComplete()
   └─ _updateGameUI(): refresca barra, dinero, errores

4. Completitud (_onGameComplete)
   ├─ game.complete() → player.completeLevel() → player.save()
   ├─ _playComplete(): melodía ascendente
   ├─ Spawn confetti (50 partículas animadas)
   ├─ Bounce arrival marker
   └─ Muestra overlay de resumen con botones
```

### 5.2. Flujo de Persistencia

```
Cualquier acción que modifica estado:
  ├─ player.addMoney() / deductMoney()
  ├─ player.buyVehicle() / equipVehicle()
  ├─ player.buyEngineUpgrade()
  └─ player.completeLevel()  ← unifica addMoney + stats + completedLevels

  └─ Inmediatamente después: player.save()
       └─ localStorage.setItem('rutatype_player_<username>', JSON.stringify(this))
```

La carga ocurre una sola vez en el login:
```
PlayerData.load(username)
  └─ localStorage.getItem('rutatype_player_<username>')
       └─ JSON.parse → new PlayerData(data)
```

---

## 6. Dependencias Externas

| Servicio | Endpoint | Propósito | Fallback |
|---|---|---|---|
| Leaflet CSS | `unpkg.com/leaflet@1.9.4/dist/leaflet.css` | Estilos del mapa | Ninguno (crítico) |
| Leaflet JS | `unpkg.com/leaflet@1.9.4/dist/leaflet.js` | Librería de mapas interactivos | Ninguno (crítico) |
| OSM Tiles | `tile.openstreetmap.org/{z}/{x}/{y}.png` | Imágenes del mapa | Ninguno |
| OSRM Routing | `router.project-osrm.org/route/v1/driving/...` | Ruta real entre ciudades | Línea recta (calculada localmente con Haversine) |

---

## 7. Modelo de Datos

### 7.1. Esquema de PlayerData (JSON en localStorage)

```json
{
  "username": "string (máx 20 caracteres)",
  "money": "integer >= 0",
  "totalKm": "float >= 0",
  "currentVehicle": "string (id de VEHICLES)",
  "ownedVehicles": ["string", "..."],
  "engineLevel": "integer (1-3)",
  "completedLevels": ["string (formato: 'dificultad_Ciudad, País')", "..."],
  "currentCity": "string (nombre de ciudad en CITY_COORDS)",
  "stats": {
    "totalKeystrokes": "integer >= 0",
    "totalErrors": "integer >= 0",
    "levelsCompleted": "integer >= 0",
    "maxKmSingleTrip": "float >= 0"
  },
  "createdAt": "string (ISO 8601 date)"
}
```

### 7.2. Esquema de GameState (en memoria, no persistido)

```json
{
  "player": "PlayerData (referencia)",
  "levelId": "string",
  "destination": "string (nombre de ciudad)",
  "distance": "float (km)",
  "text": "string (texto generado para tipeo)",
  "position": "integer (0..text.length)",
  "errors": "integer",
  "keystrokes": "integer",
  "completed": "boolean",
  "startCoords": "{ lat, lon }",
  "endCoords": "{ lat, lon }",
  "routeCoordinates": "[[lat, lng], ...]"
}
```

---

## 8. Decisiones de Diseño

### 8.1. ¿Por qué vanilla JavaScript sin framework?

El proyecto es un prototipo/juego de alcance acotado. No requiere la complejidad de un framework SPA (React/Vue). La navegación por pantallas con clases CSS es suficiente para 7 vistas. El scope global compartido entre archivos es aceptable para esta escala (~800 líneas de JS).

### 8.2. ¿Por qué localStorage y no una base de datos?

Es un juego single-player de navegador. No hay necesidad de backend, autenticación real, ni sincronización multi-dispositivo. `localStorage` provee persistencia inmediata sin infraestructura.

### 8.3. ¿Por qué OSRM público?

Provee rutas de conducción reales sin costo ni API key. El fallback a línea recta con Haversine garantiza que el juego funcione incluso si el servicio está caído.

### 8.4. ¿Por qué Web Audio API en vez de archivos de audio?

Elimina la necesidad de assets externos. Los tonos sintetizados son livianos, no requieren descarga y se generan proceduralmente.

### 8.5. ¿Por qué normalización Unicode en vez de comparación exacta?

El texto está en español y contiene tildes (á, é, í, ó, ú, ü, ñ). La normalización NFD + strip de diacríticos permite que el jugador escriba sin preocuparse por acentos ni mayúsculas, mejorando la experiencia de tipeo.

---

## 9. Extensibilidad y Mejoras Potenciales

| Área | Mejora posible |
|---|---|
| Backend | Agregar un servidor Node.js/Python con base de datos para rankings globales, sincronización multi-dispositivo y autenticación real |
| Build | Agregar un bundler (Vite/webpack) para minificación, tree-shaking, y TypeScript |
| Testing | Agregar tests unitarios con Vitest/Jest para `GameState`, `PlayerData` y funciones de `data.js` |
| Contenido | Ampliar `TEXT_POOL` con más categorías, o cargar textos dinámicamente desde una API |
| Multijugador | Carreras en tiempo real entre jugadores usando WebSockets |
| Logros | Sistema de logros/achievements desbloqueables por kilómetros, precisión, etc. |
| Móvil | Mejorar soporte táctil y agregar teclado virtual para dispositivos móviles |
| i18n | Soporte multi-idioma para la UI y los textos de tipeo |
| Tema | Modo claro/oscuro con toggle |
