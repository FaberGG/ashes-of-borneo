# Orangután Escape - Juego de Plataformas Phaser

## 🎮 Descripción del Juego

Juego de plataformas pixel art donde un orangután debe escapar de su bosque en llamas en la isla de Borneo. A lo largo del camino, encuentra máscaras mágicas que le otorgan habilidades especiales para superar obstáculos cada vez más difíciles.

## 🎯 Características Principales

### Mecánicas de Movimiento

- **Movimiento básico**: Izquierda/Derecha con teclas de flechas
- **Salto**: Tecla Espacio o Flecha Arriba
- **Doble salto**: Salto aéreo con movimiento parabólico hacia izquierda o derecha
- **Dash**: Impulso rápido horizontal o vertical conservando inercia
- **Cámara lenta**: Ralentización del tiempo por unos segundos

### Progresión del Juego

- **Nivel 1**: Tutorial - Aprende movimiento básico y obtén doble salto
- **Nivel 2**: El fuego se acerca - Obtén dash y supera gaps más grandes
- **Nivel 3**: Escape final - Obtén slow motion y completa el desafío final

## 📁 Estructura del Proyecto

```
orangutan-escape/
├── index.html                      # Punto de entrada HTML
├── assets/                         # Assets del juego (vacío por ahora)
│   ├── sprites/                    # Sprites de personajes y objetos
│   ├── audio/                      # Efectos de sonido y música
│   └── tilesets/                   # Tilesets para niveles
├── src/
│   ├── main.js                     # Inicialización de Phaser
│   ├── config/
│   │   └── GameConfig.js          # Configuración principal del juego
│   ├── scenes/                     # Escenas del juego
│   │   ├── BootScene.js           # Carga inicial
│   │   ├── MenuScene.js           # Menú principal
│   │   ├── Level1Scene.js         # Nivel 1 - Tutorial
│   │   ├── Level2Scene.js         # Nivel 2 - Fuego se acerca
│   │   └── Level3Scene.js         # Nivel 3 - Escape final
│   ├── entities/
│   │   └── Player.js              # Clase del jugador
│   ├── objects/
│   │   ├── Platform.js            # Plataformas del nivel
│   │   └── Mask.js                # Máscaras (power-ups)
│   ├── managers/
│   │   ├── AbilityManager.js      # Gestión de habilidades
│   │   └── InputManager.js        # Gestión de controles
│   └── utils/
│       └── Constants.js           # Constantes y configuración
└── README.md
```

## 🎨 Especificaciones de Diseño

### Resolución

- **Base del juego**: 320 × 180 px
- **Factor de escala**: 4x (1280×720 en pantalla)

### Tamaños de Sprites

- **Personaje**: 16 × 16 px
- **Hitbox personaje**: 12 × 14 px
- **Tile base**: 16 × 16 px
- **Plataformas**: Múltiplos de 16px

### Niveles

- **Ancho**: 3-6 pantallas (960px - 1920px)
- **Alto**: 2-4 pantallas (360px - 720px)

## 🎮 Controles

### Controles Básicos

- **Flechas**: Mover izquierda/derecha
- **Espacio / Flecha Arriba**: Saltar
- **R**: Reiniciar nivel

### Habilidades (se desbloquean en el juego)

- **Doble Salto**: Presionar Espacio en el aire + dirección
- **Dash**: Shift (horizontal o con flecha abajo para vertical)
- **Slow Motion**: Q (ralentiza el tiempo por 3 segundos)

## 🚀 Cómo Ejecutar el Proyecto

### Método 1: Servidor Local Simple

```bash
# Con Python 3
python -m http.server 8000

# Con Node.js (http-server)
npx http-server
```

Luego abre `http://localhost:8000` en tu navegador.

### Método 2: Live Server (VS Code)

1. Instala la extensión "Live Server"
2. Click derecho en `index.html`
3. Selecciona "Open with Live Server"

## 🔧 Próximos Pasos de Desarrollo

### 1. Añadir Sprites Reales

- Reemplazar placeholders en `Player.createPlaceholder()`
- Reemplazar placeholders en `Platform.createPlaceholder()`
- Reemplazar placeholders en `Mask.createPlaceholder()`

### 2. Añadir Animaciones

- Crear animaciones de caminar/correr
- Crear animaciones de salto
- Crear animaciones de dash
- Efectos visuales de slow motion

### 3. Mecánicas Adicionales

- Implementar fuego ascendente (obstaculo que sube desde abajo)
- Añadir trampas (arbustos venenosos, lenguas de fuego)
- Implementar obstáculos móviles
- Sistema de partículas para fuego y humo

### 4. Niveles Adicionales

- Crear más niveles siguiendo el patrón establecido
- Diseñar niveles con dificultad progresiva
- Implementar diferentes ambientes

### 5. Polish y Mejoras

- Añadir efectos de sonido
- Añadir música de fondo
- Mejorar transiciones entre niveles
- Añadir sistema de puntuación/tiempo
- Implementar pantalla de pausa
- Añadir sistema de guardado

## 📝 Notas de Desarrollo

### Añadir un Nuevo Nivel

1. Crear nueva escena en `src/scenes/`:

```javascript
import { SCENES, COLORS, TILE_SIZE, GAME_CONFIG } from "../utils/Constants.js";
import Player from "../entities/Player.js";
import Platform from "../objects/Platform.js";
// ... otros imports

export default class Level4Scene extends Phaser.Scene {
  constructor() {
    super({ key: "Level4Scene" });
  }

  create() {
    // Configurar nivel aquí
  }

  update() {
    // Lógica de actualización
  }
}
```

2. Añadir la escena a `Constants.js`:

```javascript
export const SCENES = {
  // ... escenas existentes
  LEVEL_4: "Level4Scene",
};
```

3. Registrar en `GameConfig.js`:

```javascript
import Level4Scene from "../scenes/Level4Scene.js";

scene: [
  BootScene,
  MenuScene,
  Level1Scene,
  Level2Scene,
  Level3Scene,
  Level4Scene, // Nueva escena
];
```

### Programación Modular

El proyecto sigue principios de:

- **Separación de responsabilidades**: Cada clase tiene un propósito específico
- **Reutilización de código**: Métodos de fábrica y herencia
- **Configuración centralizada**: Todas las constantes en un solo lugar
- **Managers para lógica compleja**: InputManager, AbilityManager

### Buenas Prácticas Implementadas

- Uso de ES6 modules
- Nomenclatura clara y consistente
- Comentarios descriptivos
- Configuración centralizada
- Código DRY (Don't Repeat Yourself)
- Arquitectura escalable

## 🎓 Recursos de Aprendizaje

- [Documentación oficial de Phaser 3](https://photonstorm.github.io/phaser3-docs/)
- [Ejemplos de Phaser](https://phaser.io/examples)
- [Tutorial de Pixel Art](https://lospec.com/pixel-art-tutorials)

## 📄 Licencia

Proyecto educativo - Libre para modificar y distribuir

## 👥 Créditos

Desarrollado como proyecto base para un juego de plataformas con Phaser 3
