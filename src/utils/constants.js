/**
 * Constantes globales del juego
 * Siguiendo las especificaciones de diseño pixel art
 */

// Factor de escala para sprites pixel art
const SPRITE_SCALE = 4;

/**
 * Configuración de DEBUG
 * Cambiar estos valores para testing rápido
 */
export const DEBUG_CONFIG = {
    // Activar modo debug (muestra hitboxes, zonas de muerte, etc.)
    ENABLED: true,

    // Nivel inicial para debug (null = flujo normal desde menú)
    // Opciones: 'Level1Scene', 'Level2Scene', 'Level3Scene', etc.
    START_SCENE: 'Level1Scene',

    // Spawn point personalizado (null = spawn por defecto del nivel)
    // Ejemplo: { x: 5, y: 8 } (en tiles, no pixels)
    CUSTOM_SPAWN: null,

    // Saltar menú e ir directo al nivel
    SKIP_MENU: true,
};

export const GAME_CONFIG = {
    // Resolución base del juego (lógica pixel art)
    BASE_WIDTH: 320,
    BASE_HEIGHT: 180,

    // Factor de escala para pantallas modernas
    SCALE: SPRITE_SCALE, // 320x180 * 4 = 1280x720

    // Resolución final del juego (ancho fijo, sin scroll de cámara)
    WIDTH: 320 * SPRITE_SCALE, // 1280
    HEIGHT: 180 * SPRITE_SCALE, // 720
};

export const PLAYER_CONFIG = {
    // Tamaño del sprite del jugador (escalado)
    WIDTH: 16 * SPRITE_SCALE,
    HEIGHT: 16 * SPRITE_SCALE,

    // Hitbox (más pequeña que el sprite, escalada)
    HITBOX_WIDTH: 12 * SPRITE_SCALE,
    HITBOX_HEIGHT: 14 * SPRITE_SCALE,

    // Física (escalada para la nueva resolución)
    GRAVITY: 600 * SPRITE_SCALE,
    WALK_SPEED: 80 * SPRITE_SCALE,

    // Salto variable (mantener botón = más altura)
    JUMP_VELOCITY_MIN: -150 * SPRITE_SCALE,  // Salto mínimo (soltar rápido)
    JUMP_VELOCITY_MAX: -168 * SPRITE_SCALE,  // Salto máximo (reducido 40%)
    JUMP_HOLD_TIME: 350,                      // Tiempo máximo para mantener (ms) - más tolerante
    JUMP_VELOCITY: -160 * SPRITE_SCALE,       // Legacy (para doble salto)

    // Habilidades (escaladas)
    DOUBLE_JUMP_VELOCITY: -200 * SPRITE_SCALE,
    DASH_SPEED: 300 * SPRITE_SCALE,
    DASH_DURATION: 200, // milisegundos
    DASH_COOLDOWN: 500, // milisegundos

    // Slow motion
    SLOW_MO_DURATION: 3000, // 3 segundos
    SLOW_MO_FACTOR: 0.4, // 40% de velocidad

    // Factor de escala para referencia
    SCALE: SPRITE_SCALE,
};

// Tile size escalado
export const TILE_SIZE = 16 * SPRITE_SCALE;

/**
 * Configuración de cámara para niveles
 */
export const CAMERA_MODE = {
    STATIC: "static",     // Cámara fija, nivel del tamaño de pantalla
    FOLLOW: "follow",     // Cámara sigue al jugador, nivel más grande
};

/**
 * Configuración base de niveles
 * Siguiendo guía de pixel art: 3-6 pantallas ancho, 2-4 pantallas alto
 * (960px-1920px ancho, 360px-720px alto en resolución base 320×180)
 */
export const LEVEL_CONFIG = {
    // Tamaño por defecto (pantalla completa, cámara estática)
    DEFAULT_WIDTH: GAME_CONFIG.WIDTH,
    DEFAULT_HEIGHT: GAME_CONFIG.HEIGHT,

    // Límites para niveles con scroll (recomendación pixel art)
    MIN_WIDTH: GAME_CONFIG.WIDTH,               // 1 pantalla mínimo
    MIN_HEIGHT: GAME_CONFIG.HEIGHT,             // 1 pantalla mínimo
    MAX_WIDTH: GAME_CONFIG.WIDTH * 6,           // Hasta 6 pantallas de ancho (1920px base)
    MAX_HEIGHT: GAME_CONFIG.HEIGHT * 4,         // Hasta 4 pantallas de alto (720px base)

    // Tamaños recomendados típicos (en pantallas)
    RECOMMENDED_WIDTH_SCREENS: {min: 3, max: 6},
    RECOMMENDED_HEIGHT_SCREENS: {min: 2, max: 4},
};

export const ABILITIES = {
    DOUBLE_JUMP: "doubleJump",
    DASH: "dash",
    SLOW_MOTION: "slowMotion",
};

/**
 * Tipos de muerte del jugador
 */
export const DEATH_TYPE = {
    FALL: "fall",         // Caída al vacío
    BURN: "burn",         // Quemado
    SPIKE: "spike",       // Espinas venenosas
};

/**
 * Estados del jugador
 */
export const PLAYER_STATE = {
    IDLE: "idle",
    WALKING: "walking",
    JUMPING: "jumping",
    FALLING: "falling",
    SLEEPING: "sleeping", // Estado al hacer respawn
    DEAD: "dead",
};

/**
 * Configuración de muerte y respawn
 */
export const DEATH_CONFIG = {
    RESPAWN_DELAY: 500,       // Delay antes de respawnear (ms)
    SLEEP_DURATION: 800,      // Duración del estado sleeping (ms)
    FALL_DEATH_Y_OFFSET: 100, // Offset Y para detectar caída al vacío
};

export const COLORS = {
    // Paleta temporal hasta tener sprites
    PLAYER: 0xff6b35,
    PLATFORM: 0x2d4a3e,
    MASK_DOUBLE_JUMP: 0x4ecdc4,
    MASK_DASH: 0xf7b731,
    MASK_SLOW_MO: 0x9b59b6,
    BACKGROUND_FOREST: 0x1a4d2e,
    BACKGROUND_FIRE: 0xff6b35,
};

export const SCENES = {
    BOOT: "BootScene",
    MENU: "MenuScene",
    LEVEL_1: "Level1Scene",
    LEVEL_2: "Level2Scene",
    LEVEL_3: "Level3Scene",
    LEVEL_4: "Level4Scene",
};
