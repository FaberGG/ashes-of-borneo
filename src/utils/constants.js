/**
 * Constantes globales del juego
 * Siguiendo las especificaciones de diseño pixel art
 */

// Factor de escala para sprites pixel art
const SPRITE_SCALE = 4;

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
  JUMP_VELOCITY: -250 * SPRITE_SCALE,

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

export const LEVEL_CONFIG = {
  // Tamaño de los niveles en píxeles (ya no se usa para scroll)
  MIN_WIDTH: GAME_CONFIG.WIDTH,
  MAX_WIDTH: GAME_CONFIG.WIDTH,
  MIN_HEIGHT: GAME_CONFIG.HEIGHT,
  MAX_HEIGHT: GAME_CONFIG.HEIGHT,
};

export const ABILITIES = {
  DOUBLE_JUMP: "doubleJump",
  DASH: "dash",
  SLOW_MOTION: "slowMotion",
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
};
