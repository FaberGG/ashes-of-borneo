# 🚀 Guía Rápida de Desarrollo

## Inicio Rápido

### 1. Ejecutar el Juego

```bash
# Opción 1: Python
python3 -m http.server 8000

# Opción 2: PHP
php -S localhost:8000

# Opción 3: Node.js
npx http-server -p 8000
```

Luego abre: `http://localhost:8000`

### 2. Habilitar Debug Mode

En `src/config/GameConfig.js` cambia:

```javascript
physics: {
    default: 'arcade',
    arcade: {
        gravity: { y: 600 },
        debug: true, // <- Cambiar a true
    }
}
```

## 📝 Checklist de Integración de Sprites

### Paso 1: Añadir Sprite del Jugador

1. Coloca el sprite en `assets/sprites/player.png`
2. En `src/scenes/BootScene.js` en `preload()`:

```javascript
this.load.spritesheet("player", "assets/sprites/player.png", {
  frameWidth: 16,
  frameHeight: 16,
});
```

3. En `src/entities/Player.js` reemplaza `createPlaceholder()`:

```javascript
createPlaceholder() {
    this.setTexture('player');
    // Crear animaciones aquí
}
```

### Paso 2: Añadir Sprites de Plataformas

1. Coloca el tileset en `assets/tilesets/platforms.png`
2. Cargar en BootScene
3. Modificar `Platform.js` para usar el sprite real

### Paso 3: Añadir Sprites de Máscaras

1. Coloca sprites en `assets/sprites/masks/`
2. Cargar en BootScene
3. Modificar `Mask.js`

## 🎨 Crear Animaciones

Ejemplo en Player.js:

```javascript
this.anims.create({
  key: "walk",
  frames: this.anims.generateFrameNumbers("player", { start: 0, end: 3 }),
  frameRate: 10,
  repeat: -1,
});

this.anims.create({
  key: "jump",
  frames: [{ key: "player", frame: 4 }],
  frameRate: 20,
});

// Reproducir
this.play("walk");
```

## 🎯 Añadir Nuevos Obstáculos

1. Crear clase en `src/objects/`:

```javascript
export default class Fire extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y);
    // Configuración
  }
}
```

2. Importar en la escena:

```javascript
import Fire from "../objects/Fire.js";
```

3. Crear en el nivel:

```javascript
this.fire = new Fire(this, x, y);
this.physics.add.overlap(this.player, this.fire, this.playerDeath, null, this);
```

## 🔧 Ajustar Configuración

### Velocidades

En `src/utils/Constants.js`:

```javascript
export const PLAYER_CONFIG = {
  WALK_SPEED: 80, // Velocidad de caminar
  JUMP_VELOCITY: -250, // Fuerza de salto
  DASH_SPEED: 300, // Velocidad del dash
  // ...
};
```

### Física del Mundo

```javascript
PLAYER_CONFIG = {
  GRAVITY: 600, // Gravedad global
};
```

## 📐 Diseñar Niveles

### Plantilla de Nivel

```javascript
export default class LevelXScene extends Phaser.Scene {
  create() {
    this.setupWorld();
    this.createBackground();
    this.createPlatforms();
    this.player = this.createPlayer();
    this.setupCollisions();
    this.createUI();
  }

  createPlatforms() {
    this.platforms = this.physics.add.staticGroup();

    // Suelo
    for (let i = 0; i < 20; i++) {
      Platform.create(this, i * TILE_SIZE, GAME_CONFIG.HEIGHT - TILE_SIZE);
    }

    // Plataforma elevada
    Platform.create(this, x, y, width, height);
  }
}
```

## 🎮 Probar Habilidades

Para probar habilidades sin jugar:

```javascript
// En create() de cualquier nivel
this.player.unlockAbility("doubleJump");
this.player.unlockAbility("dash");
this.player.unlockAbility("slowMotion");
```

## 🐛 Debugging Común

### El personaje cae muy rápido

Reducir gravedad en Constants.js

### El dash no funciona

Verificar que la habilidad esté desbloqueada

### Colisiones no funcionan

Verificar que se llame `this.setupCollisions()`

### Salto muy alto/bajo

Ajustar `JUMP_VELOCITY` (valor negativo)

## 📊 Valores Recomendados

| Parámetro     | Valor       | Descripción        |
| ------------- | ----------- | ------------------ |
| WALK_SPEED    | 60-100      | Velocidad caminata |
| JUMP_VELOCITY | -200 a -300 | Fuerza salto       |
| GRAVITY       | 500-800     | Gravedad mundo     |
| DASH_SPEED    | 250-400     | Velocidad dash     |
| DASH_DURATION | 150-300ms   | Duración dash      |

## 🎨 Paleta de Colores Temporal

Mientras añades sprites:

```javascript
COLORS = {
  PLAYER: 0xff6b35, // Naranja
  PLATFORM: 0x2d4a3e, // Verde bosque
  MASK_DOUBLE_JUMP: 0x4ecdc4, // Turquesa
  MASK_DASH: 0xf7b731, // Amarillo
  MASK_SLOW_MO: 0x9b59b6, // Púrpura
};
```

## ✅ Lista de Tareas Sugeridas

- [ ] Añadir sprite del jugador
- [ ] Añadir sprites de plataformas
- [ ] Crear animaciones de caminar
- [ ] Crear animaciones de saltar
- [ ] Añadir efectos de sonido
- [ ] Implementar fuego ascendente
- [ ] Añadir sistema de partículas
- [ ] Crear más niveles
- [ ] Implementar menú de pausa
- [ ] Añadir pantalla de game over

## 🎵 Añadir Audio

```javascript
// En BootScene.js preload()
this.load.audio('jump', 'assets/audio/jump.mp3');
this.load.audio('collect', 'assets/audio/collect.mp3');

// En Player.js
handleJump() {
    if (this.jumpsAvailable > 0) {
        this.scene.sound.play('jump');
        // ...resto del código
    }
}
```

## 📱 Exportar para Web

1. Todos los archivos ya están listos
2. Sube la carpeta completa a un servidor
3. Asegúrate de que los paths sean relativos (ya lo están)
4. Funciona en cualquier hosting estático
