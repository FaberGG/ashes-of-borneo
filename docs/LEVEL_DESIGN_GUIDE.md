# Guía de Diseño de Niveles

Esta documentación explica cómo crear nuevos niveles para el juego, incluyendo plataformas, obstáculos, zonas de transición y configuración de spawn.

## Índice

1. [Especificaciones Pixel Art](#especificaciones-pixel-art)
2. [Estructura Básica de un Nivel](#estructura-básica-de-un-nivel)
3. [Configuración del Nivel](#configuración-del-nivel)
4. [Sistema de Coordenadas](#sistema-de-coordenadas)
5. [Crear Plataformas y Tiles](#crear-plataformas-y-tiles)
6. [Zonas de Muerte (Obstáculos)](#zonas-de-muerte-obstáculos)
7. [Zonas de Transición (Entradas/Salidas)](#zonas-de-transición-entradassalidas)
8. [Configuración de Spawn Point](#configuración-de-spawn-point)
9. [Debug y Testing](#debug-y-testing)
10. [Ejemplo Completo](#ejemplo-completo)

---

## Especificaciones Pixel Art

### Resolución Base del Juego

| Aspecto | Valor Base (px) | Valor Escalado (×4) |
|---------|-----------------|---------------------|
| **Resolución interna** | 320 × 180 | 1280 × 720 |
| **Factor de escala** | 1× | 4× |

> ⚠️ **IMPORTANTE**: Todo el diseño debe hacerse pensando en **320×180** como "la cámara". Los valores en el código están escalados ×4.

### Tamaños de Elementos

| Elemento | Tamaño Base | Tamaño Escalado | Constante |
|----------|-------------|-----------------|-----------|
| Personaje (sprite) | 16×16 px | 64×64 px | `PLAYER_CONFIG.WIDTH/HEIGHT` |
| Personaje (hitbox) | 12×14 px | 48×56 px | `PLAYER_CONFIG.HITBOX_WIDTH/HEIGHT` |
| Tile base | 16×16 px | 64×64 px | `TILE_SIZE` |

### Tamaños Recomendados por Nivel

El jugador siempre ve solo **1 pantalla** (320×180). El nivel se desplaza.

| Aspecto | Mínimo | Recomendado | Máximo |
|---------|--------|-------------|--------|
| **Ancho** | 1 pantalla (320px) | 3-6 pantallas (960-1920px) | 6 pantallas (1920px) |
| **Alto** | 1 pantalla (180px) | 2-4 pantallas (360-720px) | 4 pantallas (720px) |

En valores escalados (×4):

| Aspecto | Mínimo | Recomendado | Máximo |
|---------|--------|-------------|--------|
| **Ancho** | 1280px | 3840-7680px | 7680px |
| **Alto** | 720px | 1440-2880px | 2880px |

### Física del Salto (valores base)

| Métrica | Valor |
|---------|-------|
| Salto estándar altura | 3-4 tiles |
| Salto estándar largo | 4-5 tiles |

### Trampas Temáticas (Bosque en Llamas)

| Trampa | Tamaño Base | Descripción |
|--------|-------------|-------------|
| Arbustos venenosos | 16×16 o 32×16 | Espinas, muerte instantánea |
| Lenguas de fuego | 16×32 (vertical) | Animación cíclica, patrón fijo/variable |
| Troncos en caída | 32×16 o 48×16 | Empujan, no siempre letales |
| Humo denso | 16×16 zonas | Reduce visibilidad |
| Suelo ardiente | 16×16 | Mata tras 0.3s de contacto |

### Regla de Oro

> Si el jugador muere, debe saber **por qué** en menos de **0.5 segundos**.
> 
> Por eso:
> - Colores contrastados
> - Hitboxes honestas
> - Animaciones claras

---

## Estructura Básica de un Nivel

Todos los niveles heredan de `BaseLevelScene`. Crear un nuevo nivel requiere:

```javascript
import {
  SCENES,
  COLORS,
  GAME_CONFIG,
  CAMERA_MODE,
  TILE_SIZE,
} from "../utils/constants.js";
import BaseLevelScene from "./BaseLevelScene.js";
import Platform from "../objects/Platform.js";
import TransitionZone, { ZONE_POSITION } from "../objects/TransitionZone.js";

export default class MiNuevoNivel extends BaseLevelScene {
  constructor() {
    super({ key: SCENES.MI_NIVEL }); // Registrar en constants.js
  }

  create(data = {}) {
    this.initLevel(data, {
      // Configuración del nivel aquí
    });
  }

  // Sobrescribir métodos para personalizar el nivel
  createPlatforms() { /* ... */ }
  createDeathZones() { /* ... */ }
  createTransitionZones() { /* ... */ }
}
```

### Registrar el Nivel

En `constants.js`, añadir el identificador de la escena:

```javascript
export const SCENES = {
  // ... existentes
  MI_NIVEL: "MiNuevoNivel",
};
```

En `GameConfig.js`, importar y añadir la escena:

```javascript
import MiNuevoNivel from "../scenes/MiNuevoNivel.js";

// En el array de scenes:
scene: [BootScene, MenuScene, Level1Scene, /* ... */, MiNuevoNivel],
```

---

## Configuración del Nivel

En el método `create()`, llamar a `initLevel()` con la configuración:

```javascript
create(data = {}) {
  this.initLevel(data, {
    // Tamaño del nivel en pixels
    width: GAME_CONFIG.WIDTH,           // 1280px (20 tiles)
    height: GAME_CONFIG.HEIGHT,         // 720px (11.25 tiles)
    
    // Modo de cámara
    cameraMode: CAMERA_MODE.STATIC,     // o CAMERA_MODE.FOLLOW
    
    // Color de fondo
    backgroundColor: COLORS.BACKGROUND_FOREST,
  });
}
```

### Modos de Cámara

| Modo | Descripción | Uso |
|------|-------------|-----|
| `CAMERA_MODE.STATIC` | Cámara fija, muestra toda la pantalla | Niveles del tamaño de pantalla |
| `CAMERA_MODE.FOLLOW` | Cámara sigue al jugador | Niveles más grandes que la pantalla |

### Niveles con Scroll (más grandes que la pantalla)

```javascript
this.initLevel(data, {
  width: GAME_CONFIG.WIDTH * 2,    // Doble de ancho (scroll horizontal)
  height: GAME_CONFIG.HEIGHT * 1.5, // 1.5x alto (scroll vertical)
  cameraMode: CAMERA_MODE.FOLLOW,
});
```

---

## Sistema de Coordenadas

El juego usa un sistema de tiles de 64x64 pixels (16px base * 4 escala).

### Conversiones

```javascript
// Pixels a Tiles
const tileX = pixelX / TILE_SIZE;
const tileY = pixelY / TILE_SIZE;

// Tiles a Pixels
const pixelX = tileX * TILE_SIZE;
const pixelY = tileY * TILE_SIZE;
```

### Dimensiones de Pantalla

| Medida | Pixels | Tiles |
|--------|--------|-------|
| Ancho  | 1280   | 20    |
| Alto   | 720    | 11.25 |

### Origen de Coordenadas

- **(0, 0)** = Esquina superior izquierda
- **X** aumenta hacia la derecha
- **Y** aumenta hacia abajo

```
(0,0) ────────────────────► X (1280)
  │
  │    ┌─────────────────┐
  │    │                 │
  │    │     NIVEL       │
  │    │                 │
  │    └─────────────────┘
  ▼
  Y (720)
```

---

## Crear Plataformas y Tiles

Sobrescribir el método `createPlatforms()`:

```javascript
createPlatforms() {
  this.platforms = this.physics.add.staticGroup();
  
  // Crear plataformas aquí
}
```

### Tipos de Plataforma

```javascript
import Platform from "../objects/Platform.js";

// Suelo (verde oscuro, líneas horizontales)
Platform.createGround(scene, x, y, anchoEnTiles, altoEnTiles);

// Pared (marrón, líneas verticales)
Platform.createWall(scene, x, y, anchoEnTiles, altoEnTiles);

// Plataforma flotante (azul grisáceo, borde superior visible)
Platform.createPlatform(scene, x, y, anchoEnTiles, altoEnTiles);
```

### Ejemplos de Creación

#### Suelo Completo
```javascript
const tilesX = Math.ceil(GAME_CONFIG.WIDTH / TILE_SIZE); // 20 tiles
const groundY = GAME_CONFIG.HEIGHT - TILE_SIZE;          // Última fila

for (let i = 0; i < tilesX; i++) {
  this.platforms.add(
    Platform.createGround(this, i * TILE_SIZE, groundY)
  );
}
```

#### Suelo con Hueco
```javascript
const groundY = GAME_CONFIG.HEIGHT - TILE_SIZE;
const huecoInicio = 7;  // Tile donde empieza el hueco
const huecoFin = 10;    // Tile donde termina el hueco

for (let i = 0; i < 20; i++) {
  if (i >= huecoInicio && i < huecoFin) continue; // Saltar hueco
  
  this.platforms.add(
    Platform.createGround(this, i * TILE_SIZE, groundY)
  );
}
```

#### Torre/Columna de Bloques
```javascript
const torreX = 18 * TILE_SIZE;  // Posición X
const baseY = GAME_CONFIG.HEIGHT - TILE_SIZE;
const altura = 3;  // 3 bloques de alto

for (let i = 1; i <= altura; i++) {
  this.platforms.add(
    Platform.createWall(this, torreX, baseY - i * TILE_SIZE)
  );
}
```

#### Plataforma Flotante
```javascript
const platX = 10 * TILE_SIZE;
const platY = GAME_CONFIG.HEIGHT - 5 * TILE_SIZE; // 5 tiles arriba del suelo
const ancho = 4; // 4 tiles de ancho

for (let i = 0; i < ancho; i++) {
  this.platforms.add(
    Platform.createPlatform(this, platX + i * TILE_SIZE, platY)
  );
}
```

#### Métodos de Fábrica para Filas/Columnas
```javascript
// Fila de plataformas
Platform.createRow(scene, x, y, cantidad, tipo);

// Columna de plataformas
Platform.createColumn(scene, x, y, cantidad, tipo);
```

---

## Zonas de Muerte (Obstáculos)

Sobrescribir el método `createDeathZones()`:

```javascript
createDeathZones() {
  this.deathZones = [];
  
  // Crear zonas de muerte aquí
}
```

### Tipos de Zonas de Muerte

| Método | Tipo | Color Debug | Descripción |
|--------|------|-------------|-------------|
| `createFallZone()` | FALL | Rojo | Caída al vacío |
| `createBurnZone()` | BURN | Naranja | Fuego/Lava |
| `createSpikeZone()` | SPIKE | Verde | Espinas venenosas |

### Sintaxis

```javascript
this.createFallZone(x, y, width, height);  // En PIXELS
this.createBurnZone(x, y, width, height);
this.createSpikeZone(x, y, width, height);
```

### Ejemplos

#### Zona de Caída (debajo de un hueco)
```javascript
createDeathZones() {
  this.deathZones = [];
  
  // Hueco en tiles 7-9 (3 tiles de ancho)
  this.createFallZone(
    7 * TILE_SIZE,                    // X: tile 7
    GAME_CONFIG.HEIGHT - TILE_SIZE/2, // Y: debajo del suelo
    3 * TILE_SIZE,                    // Ancho: 3 tiles
    TILE_SIZE                         // Alto: 1 tile
  );
}
```

#### Zona de Fuego
```javascript
// Lava en el suelo (tiles 5-8)
this.createBurnZone(
  5 * TILE_SIZE,
  GAME_CONFIG.HEIGHT - TILE_SIZE,
  4 * TILE_SIZE,
  TILE_SIZE
);
```

#### Zona de Espinas
```javascript
// Espinas en una pared (tile 3, altura 2 tiles)
this.createSpikeZone(
  3 * TILE_SIZE,
  GAME_CONFIG.HEIGHT - 3 * TILE_SIZE,
  TILE_SIZE,
  2 * TILE_SIZE
);
```

---

## Zonas de Transición (Entradas/Salidas)

Sobrescribir el método `createTransitionZones()`:

```javascript
createTransitionZones() {
  this.transitionZones = [];
  
  // Crear zonas de transición aquí
}
```

### Posiciones Disponibles

```javascript
import TransitionZone, { ZONE_POSITION } from "../objects/TransitionZone.js";

ZONE_POSITION.LEFT    // Pared izquierda
ZONE_POSITION.RIGHT   // Pared derecha
ZONE_POSITION.TOP     // Techo
ZONE_POSITION.BOTTOM  // Suelo
```

### Configuración de una Zona

```javascript
const zona = TransitionZone.create(this, {
  id: "identificador_unico",        // ID único para esta zona
  position: ZONE_POSITION.RIGHT,    // Posición en el borde
  offset: 8,                        // Offset desde el inicio (en tiles)
  size: 3,                          // Tamaño de la zona (en tiles)
  targetScene: SCENES.OTRO_NIVEL,   // Escena destino
  targetZoneId: "zona_entrada",     // ID de la zona de entrada en destino
});
this.transitionZones.push(zona);
```

### Parámetros de Offset y Size

```
Para ZONE_POSITION.LEFT o RIGHT:
  - offset: tiles desde ARRIBA
  - size: altura en tiles

Para ZONE_POSITION.TOP o BOTTOM:
  - offset: tiles desde la IZQUIERDA
  - size: ancho en tiles
```

### Ejemplo Visual

```
Pared derecha con offset=2, size=3:

  tile 0  ┌───┐
  tile 1  │   │
  tile 2  │ Z │ ◄── Zona empieza aquí (offset=2)
  tile 3  │ O │
  tile 4  │ N │ ◄── Zona termina aquí (size=3)
  tile 5  │   │
  ...     └───┘
```

### Conectar Dos Niveles

**Level1Scene.js:**
```javascript
createTransitionZones() {
  this.transitionZones = [];
  
  // Salida hacia Level2
  const exitToLevel2 = TransitionZone.create(this, {
    id: "level1_exit_right",
    position: ZONE_POSITION.RIGHT,
    offset: 8,
    size: 3,
    targetScene: SCENES.LEVEL_2,
    targetZoneId: "level2_entry_left",  // Debe coincidir con Level2
  });
  this.transitionZones.push(exitToLevel2);
}
```

**Level2Scene.js:**
```javascript
createTransitionZones() {
  this.transitionZones = [];
  
  // Entrada desde Level1 (también sirve como salida de regreso)
  const entryFromLevel1 = TransitionZone.create(this, {
    id: "level2_entry_left",  // Coincide con targetZoneId de Level1
    position: ZONE_POSITION.LEFT,
    offset: 8,                // Mismo offset para alineación
    size: 3,
    targetScene: SCENES.LEVEL_1,
    targetZoneId: "level1_exit_right",
  });
  this.transitionZones.push(entryFromLevel1);
}
```

### Transiciones en Diferentes Posiciones

```javascript
// Salida por el techo
TransitionZone.create(this, {
  id: "exit_top",
  position: ZONE_POSITION.TOP,
  offset: 5,   // 5 tiles desde la izquierda
  size: 4,     // 4 tiles de ancho
  targetScene: SCENES.NIVEL_ARRIBA,
  targetZoneId: "entry_bottom",
});

// Salida por el suelo
TransitionZone.create(this, {
  id: "exit_bottom",
  position: ZONE_POSITION.BOTTOM,
  offset: 10,
  size: 3,
  targetScene: SCENES.NIVEL_ABAJO,
  targetZoneId: "entry_top",
});
```

---

## Configuración de Spawn Point

El sistema de spawn tiene una **prioridad** definida:

1. `DEBUG_CONFIG.CUSTOM_SPAWN` (si debug está activo)
2. `fromZone` (si el jugador viene de otra escena)
3. `levelConfig.defaultSpawnZone` ⭐ (zona de transición como spawn)
4. `levelConfig.spawnPoint` (coordenadas en tiles)
5. Posición por defecto (tile 2, 3 tiles arriba del suelo)

### Método Recomendado: Usar Zona de Transición como Spawn ⭐

La forma más fácil de establecer el spawn igual a la entrada del nivel:

```javascript
create(data = {}) {
  this.initLevel(data, {
    width: GAME_CONFIG.WIDTH,
    height: GAME_CONFIG.HEIGHT,
    cameraMode: CAMERA_MODE.STATIC,
    
    // El spawn por defecto será en la zona "level2_entry_left"
    defaultSpawnZone: "level2_entry_left",
  });
}
```

Esto hace que:
- Al iniciar el nivel directamente (o por debug), el jugador aparece en esa zona
- Al venir de otro nivel, aparece en la zona correspondiente (comportamiento normal)
- El respawn por muerte también usa esa posición

### Spawn Point por Defecto

El spawn point por defecto de cada nivel es:
- **X**: `TILE_SIZE * 2` (tile 2)
- **Y**: `levelConfig.height - TILE_SIZE * 3` (3 tiles arriba del suelo)

### Spawn Point con Coordenadas Personalizadas

Si necesitas un spawn específico que no coincide con ninguna zona:

```javascript
create(data = {}) {
  this.initLevel(data, {
    width: GAME_CONFIG.WIDTH,
    height: GAME_CONFIG.HEIGHT,
    
    // Spawn en tile (5, 8)
    spawnPoint: { x: 5, y: 8 },
  });
}
```

### Spawn Point Personalizado por Nivel (Método Avanzado)

Para cambiar el spawn por defecto de un nivel, sobrescribir `createPlayer()`:

```javascript
createPlayer(fromZone) {
  // Llamar al método padre pero modificar el spawnPoint después
  const player = super.createPlayer(fromZone);
  
  // Si no viene de otra zona, usar spawn personalizado
  if (!fromZone) {
    const customSpawnX = 5 * TILE_SIZE;
    const customSpawnY = GAME_CONFIG.HEIGHT - 4 * TILE_SIZE;
    
    player.setPosition(customSpawnX, customSpawnY);
    this.spawnPoint = { x: customSpawnX, y: customSpawnY };
  }
  
  return player;
}
```

### Spawn Point para Debug (Global)

En `constants.js`, configurar `DEBUG_CONFIG`:

```javascript
export const DEBUG_CONFIG = {
  // Activar modo debug
  ENABLED: true,
  
  // Nivel inicial para debug
  START_SCENE: 'Level1Scene',  // 'Level2Scene', 'Level3Scene', etc.
  
  // Spawn point personalizado (en TILES, no pixels)
  CUSTOM_SPAWN: { x: 15, y: 8 },  // null para usar el spawn por defecto
  
  // Saltar menú
  SKIP_MENU: true,
};
```

### Ejemplos de Configuración de Debug

#### Ir directo a Level2 con spawn por defecto:
```javascript
DEBUG_CONFIG = {
  ENABLED: true,
  START_SCENE: 'Level2Scene',
  CUSTOM_SPAWN: null,
  SKIP_MENU: true,
};
```

#### Testear zona específica del Level1:
```javascript
DEBUG_CONFIG = {
  ENABLED: true,
  START_SCENE: 'Level1Scene',
  CUSTOM_SPAWN: { x: 17, y: 6 },  // Cerca de la torre
  SKIP_MENU: true,
};
```

#### Desactivar debug (flujo normal):
```javascript
DEBUG_CONFIG = {
  ENABLED: false,
  START_SCENE: null,
  CUSTOM_SPAWN: null,
  SKIP_MENU: false,
};
```

---

## Debug y Testing

### Activar Visualización de Hitboxes

En `GameConfig.js`:

```javascript
physics: {
  default: "arcade",
  arcade: {
    gravity: { y: 600 * GAME_CONFIG.SCALE },
    debug: true,  // Mostrar hitboxes
  },
},
```

### Colores de Debug

| Color | Elemento |
|-------|----------|
| Verde | Hitboxes de física |
| Amarillo | Vector de velocidad |
| Rojo (translúcido) | Zonas de muerte (caída) |
| Naranja (translúcido) | Zonas de muerte (fuego) |
| Verde (translúcido) | Zonas de muerte (espinas) |
| Verde brillante | Zonas de transición |

### Teclas de Debug

| Tecla | Acción |
|-------|--------|
| R | Reiniciar nivel |

### Consola

Con `DEBUG_CONFIG.ENABLED = true`, se muestran mensajes:
- `[DEBUG] Saltando menú, iniciando: NombreEscena`
- `[DEBUG] Custom spawn: tile (x, y)`

---

## Ejemplo Completo

```javascript
// filepath: src/scenes/Level4Scene.js
import {
  SCENES,
  COLORS,
  GAME_CONFIG,
  CAMERA_MODE,
  TILE_SIZE,
} from "../utils/constants.js";
import BaseLevelScene from "./BaseLevelScene.js";
import Platform from "../objects/Platform.js";
import TransitionZone, { ZONE_POSITION } from "../objects/TransitionZone.js";

/**
 * Level4Scene - Nivel de ejemplo
 * 
 * Layout:
 * - Entrada desde Level3 por la izquierda
 * - Hueco con espinas en el centro
 * - Plataformas para atravesar
 * - Salida por la derecha hacia Level5
 */
export default class Level4Scene extends BaseLevelScene {
  constructor() {
    super({ key: SCENES.LEVEL_4 });
  }

  create(data = {}) {
    this.initLevel(data, {
      width: GAME_CONFIG.WIDTH,
      height: GAME_CONFIG.HEIGHT,
      cameraMode: CAMERA_MODE.STATIC,
      backgroundColor: COLORS.BACKGROUND_FOREST,
    });
  }

  createPlatforms() {
    this.platforms = this.physics.add.staticGroup();
    
    const groundY = GAME_CONFIG.HEIGHT - TILE_SIZE;
    
    // Suelo izquierdo (tiles 0-6)
    for (let i = 0; i <= 6; i++) {
      this.platforms.add(
        Platform.createGround(this, i * TILE_SIZE, groundY)
      );
    }
    
    // Suelo derecho (tiles 13-19)
    for (let i = 13; i < 20; i++) {
      this.platforms.add(
        Platform.createGround(this, i * TILE_SIZE, groundY)
      );
    }
    
    // Plataformas flotantes para cruzar
    // Plataforma 1: tile 8, altura 4
    this.platforms.add(
      Platform.createPlatform(this, 8 * TILE_SIZE, groundY - 4 * TILE_SIZE)
    );
    
    // Plataforma 2: tile 10-11, altura 6
    for (let i = 10; i <= 11; i++) {
      this.platforms.add(
        Platform.createPlatform(this, i * TILE_SIZE, groundY - 6 * TILE_SIZE)
      );
    }
  }

  createDeathZones() {
    this.deathZones = [];
    
    // Espinas en el hueco (tiles 7-12)
    this.createSpikeZone(
      7 * TILE_SIZE,
      GAME_CONFIG.HEIGHT - TILE_SIZE,
      6 * TILE_SIZE,
      TILE_SIZE
    );
  }

  createTransitionZones() {
    this.transitionZones = [];
    
    // Entrada desde Level3
    const entryFromLevel3 = TransitionZone.create(this, {
      id: "level4_entry_left",
      position: ZONE_POSITION.LEFT,
      offset: 8,
      size: 3,
      targetScene: SCENES.LEVEL_3,
      targetZoneId: "level3_exit_right",
    });
    this.transitionZones.push(entryFromLevel3);
    
    // Salida hacia Level5
    const exitToLevel5 = TransitionZone.create(this, {
      id: "level4_exit_right",
      position: ZONE_POSITION.RIGHT,
      offset: 8,
      size: 3,
      targetScene: SCENES.LEVEL_5,
      targetZoneId: "level5_entry_left",
    });
    this.transitionZones.push(exitToLevel5);
  }
}
```

### Para Testear este Nivel

En `constants.js`:

```javascript
export const DEBUG_CONFIG = {
  ENABLED: true,
  START_SCENE: 'Level4Scene',
  CUSTOM_SPAWN: null,  // Spawn por defecto
  SKIP_MENU: true,
};
```

O para testear cerca de las espinas:

```javascript
export const DEBUG_CONFIG = {
  ENABLED: true,
  START_SCENE: 'Level4Scene',
  CUSTOM_SPAWN: { x: 6, y: 8 },  // Justo antes del hueco
  SKIP_MENU: true,
};
```

---

## Checklist para Nuevos Niveles

- [ ] Crear archivo `LevelXScene.js` en `src/scenes/`
- [ ] Añadir `SCENES.LEVEL_X` en `constants.js`
- [ ] Importar y añadir escena en `GameConfig.js`
- [ ] Configurar `initLevel()` con tamaño y cámara
- [ ] Implementar `createPlatforms()` con el diseño del nivel
- [ ] Implementar `createDeathZones()` con obstáculos
- [ ] Implementar `createTransitionZones()` con entradas/salidas
- [ ] Conectar IDs de zonas con niveles adyacentes
- [ ] Testear con `DEBUG_CONFIG`
- [ ] Verificar transiciones bidireccionales

