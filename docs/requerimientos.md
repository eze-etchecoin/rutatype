# Documento de Requerimientos — RutaType

## 1. Visión General

RutaType es un juego de tipeo single-player para navegador web donde el jugador recorre un mapa mundial escribiendo texto. A medida que escribe correctamente, avanza kilómetros sobre una ruta real entre ciudades, gana dinero virtual, mejora su vehículo y desbloquea destinos cada vez más lejanos.

---

## 2. Requerimientos Funcionales

### 2.1. Sistema de Usuarios

| ID | Requerimiento | Descripción |
|---|---|---|
| RF-01 | Crear jugador | El usuario ingresa un nombre de hasta 20 caracteres. Se crea un perfil nuevo con vehículo inicial (`citadino`), motor nivel 1, $0, y ciudad actual `Córdoba, Argentina`. |
| RF-02 | Cargar jugador existente | Al ingresar un nombre ya registrado, se carga el perfil guardado con todo su progreso. |
| RF-03 | Listar jugadores | En la pantalla de login se muestran todos los perfiles guardados en el navegador, ordenados del más reciente al más antiguo. |
| RF-04 | Eliminar jugador | Desde la lista de login, se puede eliminar un perfil con confirmación previa. |
| RF-05 | Cerrar sesión | Desde el menú principal, el jugador puede cerrar sesión y volver a la pantalla de login. |
| RF-06 | Persistencia local | Todo el progreso se guarda automáticamente en `localStorage` del navegador. No hay backend ni autenticación con contraseña. |

### 2.2. Mecánica de Tipeo y Viaje

| ID | Requerimiento | Descripción |
|---|---|---|
| RF-07 | Seleccionar destino | El jugador elige un nivel (ciudad destino) de entre 4 grupos de dificultad: Fácil (Argentina), Intermedio (Sudamérica), Difícil (Norte/Centroamérica), Trotamundos (Global). |
| RF-08 | Generar texto de tipeo | Se genera un texto en español cuya longitud en caracteres es proporcional a la distancia del viaje dividida por la velocidad del jugador (km por tecla). El texto proviene de un banco de párrafos sobre temas de tecnología y desarrollo de software. |
| RF-09 | Tipeo carácter por carácter | El jugador escribe el texto mostrado. Cada tecla presionada se compara con el carácter esperado usando normalización Unicode (insensible a mayúsculas/minúsculas y acentos). |
| RF-10 | Avance por acierto | Cada carácter correcto hace avanzar el auto sobre la ruta. La distancia avanzada = velocidad actual (km/keystroke). |
| RF-11 | Conteo de errores | Los caracteres incorrectos no hacen avanzar al jugador. Se contabiliza el error y el jugador debe reintentar el mismo carácter. |
| RF-12 | Barra de progreso | Se muestra visualmente el porcentaje del viaje completado mediante una barra de progreso. |
| RF-13 | Visualización de ruta en mapa | La ruta real entre la ciudad de origen y destino se dibuja en un mapa interactivo (Leaflet + OpenStreetMap). Si la API de ruteo (OSRM) falla, se usa una línea recta como fallback. |
| RF-14 | Auto sobre la ruta | Un marcador con ícono de auto se posiciona sobre la ruta proporcionalmente al progreso del viaje. |
| RF-15 | Completar viaje | Al escribir todo el texto, el viaje se completa: se otorga dinero, se actualiza la ciudad actual, se registra el nivel como completado y se actualizan las estadísticas. |
| RF-16 | Texto de tipeo aleatorio | El texto se mezcla aleatoriamente en cada viaje. Si un texto no alcanza, se concatenan múltiples pasajes. |

### 2.3. Sistema de Progresión y Economía

| ID | Requerimiento | Descripción |
|---|---|---|
| RF-17 | Ganar dinero | Al completar un viaje se gana `kilómetros recorridos × $3`. El cálculo se redondea hacia abajo. |
| RF-18 | Comprar vehículo | En el garaje, el jugador puede comprar vehículos con el dinero acumulado. Hay 4 vehículos con velocidades crecientes. |
| RF-19 | Equipar vehículo | El jugador puede equipar cualquier vehículo que posea. El vehículo equipado determina la velocidad base. |
| RF-20 | Comprar mejora de motor | Hay 3 niveles de motor con multiplicadores de velocidad crecientes (1.0×, 1.4×, 1.8×). |
| RF-21 | Velocidad compuesta | La velocidad final es `velocidad del vehículo × multiplicador del motor`. |
| RF-22 | Niveles completados | Los destinos ya visitados se marcan visualmente y no pueden repetirse. |
| RF-23 | Ciudad actual | Después de cada viaje completado, la ciudad actual del jugador se actualiza al destino alcanzado. |

### 2.4. Garaje

| ID | Requerimiento | Descripción |
|---|---|---|
| RF-24 | Visualizar vehículos | Se muestran todos los vehículos disponibles con emoji, nombre, modelo, velocidad, descripción y costo. |
| RF-25 | Visualizar motores | Se muestran todos los niveles de motor con nombre, multiplicador y costo. |
| RF-26 | Indicador de propiedad | Los vehículos y motores ya adquiridos se marcan visualmente. El vehículo equipado se destaca. |
| RF-27 | Velocidad actual | Se muestra la velocidad actual (km/keystroke) resultante del vehículo equipado y el motor. |
| RF-28 | Confirmación de compra | Toda compra requiere confirmación explícita del jugador. |

### 2.5. Estadísticas

| ID | Requerimiento | Descripción |
|---|---|---|
| RF-29 | Panel de estadísticas | Se muestran: dinero, kilómetros totales, vehículo equipado, motor, velocidad, total de teclas presionadas, total de errores, precisión (%), viajes completados, viaje más largo. |

### 2.6. Feedback y Experiencia de Usuario

| ID | Requerimiento | Descripción |
|---|---|---|
| RF-30 | Sonido de acierto | Tono agudo aleatorio (sine wave, 800-1000 Hz) al escribir un carácter correcto. |
| RF-31 | Sonido de error | Tono grave (sawtooth wave, ~200 Hz) al escribir un carácter incorrecto. |
| RF-32 | Sonido de completitud | Melodía ascendente de tres notas (C5, E5, G5) al terminar un viaje. |
| RF-33 | Animación de error | El carácter incorrecto se resalta en rojo con animación de sacudida. |
| RF-34 | Caracteres coloreados | El texto de tipeo se colorea: verde (escrito), azul con pulso (carácter actual), gris claro (pendiente). |
| RF-35 | Overlay de completitud | Al finalizar un viaje se muestra un resumen con animación: distancia, teclas, errores, precisión, dinero ganado. |
| RF-36 | Partículas de celebración | Efecto de confeti (50 partículas de colores) al completar un viaje. |
| RF-37 | Animación de llegada | El marcador de destino rebota al llegar. |
| RF-38 | Scroll automático | El carácter actual de tipeo se mantiene visible mediante scroll automático. |
| RF-39 | Diseño responsive | La interfaz se adapta a pantallas de escritorio (mapa + sidebar) y mobile (layout apilado). |

---

## 3. Requerimientos No Funcionales

| ID | Requerimiento | Descripción |
|---|---|---|
| RNF-01 | Sin dependencias de servidor | La aplicación funciona completamente en el navegador, sin backend propio. Las dependencias externas (CDN de Leaflet, tiles OSM, API OSRM) son servicios públicos. |
| RNF-02 | Vanilla JavaScript | No se utilizan frameworks ni librerías de UI (React, Vue, Angular). Solo JavaScript ES6+ nativo, HTML5 y CSS3. |
| RNF-03 | Sin build step | El proyecto no requiere compilación, transpilación ni bundling. Se ejecuta directamente abriendo `index.html`. |
| RNF-04 | Persistencia local | Los datos se almacenan en `localStorage`. No hay base de datos ni backend. |
| RNF-05 | Compatibilidad con navegadores modernos | La aplicación debe funcionar en navegadores actuales que soporten ES6, Web Audio API, Fetch API, y CSS Grid/Flexbox. |
| RNF-06 | Fallback de ruteo | Si la API pública de OSRM no responde en 10 segundos, se usa una ruta en línea recta como fallback. |
| RNF-07 | Normalización Unicode | El tipeo es insensible a acentos y mayúsculas/minúsculas mediante descomposición NFD y lowercasing. |

---

## 4. Reglas de Negocio

| ID | Regla |
|---|---|
| RN-01 | No se puede iniciar un viaje sin haber seleccionado un destino. |
| RN-02 | Un destino ya completado no puede volver a jugarse. |
| RN-03 | No se puede comprar un vehículo o motor ya adquirido. |
| RN-04 | No se puede comprar un vehículo o motor si el saldo es insuficiente. |
| RN-05 | No se puede equipar un vehículo no adquirido. |
| RN-06 | Las mejoras de motor se compran en orden secuencial (nivel 1 → 2 → 3). |
| RN-07 | El dinero se gana únicamente al completar viajes. No hay ingresos pasivos ni parciales. |

---

## 5. Datos del Juego

### 5.1. Vehículos

| Vehículo | Modelo | Velocidad (km/tecla) | Costo |
|---|---|---|---|
| Citadino | Fiat Cronos 1.3 | 2.0 | $0 (inicial) |
| Alta Performance | VW Vento 2.0 TSI | 3.5 | $8,000 |
| Deportivo | Chevrolet Camaro SS | 5.5 | $25,000 |
| Súper Deportivo | Porsche 911 Carrera | 8.0 | $80,000 |

### 5.2. Mejoras de Motor

| Nivel | Nombre | Multiplicador | Costo |
|---|---|---|---|
| 1 | Motor Standard | 1.0× | $0 (inicial) |
| 2 | Motor Stage 1 | 1.4× | $5,000 |
| 3 | Motor Stage 2 | 1.8× | $15,000 |

### 5.3. Niveles (Destinos)

| Dificultad | Destinos | Distancia aprox. (km) |
|---|---|---|
| Fácil (Argentina) | Rosario, Buenos Aires, Mendoza, Salta | 400 – 850 |
| Intermedio (Sudamérica) | Montevideo, Santiago, São Paulo, Lima | 1,000 – 2,500 |
| Difícil (Norte/Centroamérica) | Panama City, Miami, Mexico City, New York | 4,800 – 8,200 |
| Trotamundos (Global) | Cape Town, Madrid, Sydney, Tokyo | 8,000 – 18,000 |

### 5.4. Constantes de Configuración

| Constante | Valor |
|---|---|
| Dinero por km | $3 |
| Ciudad inicial | Córdoba, Argentina |
| API de ruteo | OSRM público (`router.project-osrm.org`) |
| Timeout de ruteo | 10 segundos |

---

## 6. Casos de Uso Principales

### CU-01: Iniciar Sesión
1. El jugador abre la aplicación.
2. Ve la lista de jugadores existentes (si los hay).
3. Ingresa un nombre y presiona "Nuevo jugador" o "Entrar", o hace clic en un nombre de la lista.
4. El sistema carga (o crea) el perfil y muestra el menú principal.

### CU-02: Realizar un Viaje
1. El jugador hace clic en "Viajar" desde el menú principal.
2. Elige un grupo de dificultad y un destino no completado.
3. El sistema genera la ruta en el mapa y el texto de tipeo.
4. El jugador escribe el texto carácter por carácter.
5. Al completar, el sistema muestra el resumen y otorga las recompensas.
6. El jugador elige volver a niveles, ir al garaje o al menú.

### CU-03: Comprar Mejora
1. Desde el menú principal o la pantalla de completitud, el jugador va al garaje.
2. Visualiza vehículos y motores disponibles.
3. Si tiene dinero suficiente, hace clic en "Comprar".
4. Confirma la compra.
5. El sistema descuenta el dinero, registra la propiedad y actualiza la vista.

### CU-04: Consultar Estadísticas
1. El jugador hace clic en "Estadísticas" desde el menú principal.
2. Visualiza todos sus datos acumulados.
3. Vuelve al menú principal.
