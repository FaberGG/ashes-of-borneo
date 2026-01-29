import {
  COLORS,
  TILE_SIZE,
  GAME_CONFIG,
  CAMERA_MODE,
} from "../utils/constants.js";
import Player from "../entities/Player.js";
import Platform from "../objects/Platform.js";
import TransitionZone from "../objects/TransitionZone.js";
import InputManager from "../managers/InputManager.js";

/**
 * BaseLevelScene - Clase base para todas las escenas de nivel
 * Maneja la configuración común: mundo, cámara, colisiones, transiciones
 */
export default class BaseLevelScene extends Phaser.Scene {
  constructor(config) {
    super(config);

    // Configuración por defecto del nivel (puede ser sobrescrita)
    this.levelConfig = {
      width: GAME_CONFIG.WIDTH,
      height: GAME_CONFIG.HEIGHT,
      cameraMode: CAMERA_MODE.STATIC,
      backgroundColor: COLORS.BACKGROUND_FOREST,
    };
  }

  /**
   * Configura el nivel - llamar desde create() de la escena hija
   * @param {Object} data - Datos pasados desde otra escena
   * @param {Object} levelConfig - Configuración específica del nivel
   */
  initLevel(data = {}, levelConfig = {}) {
    // Merge configuración
    this.levelConfig = { ...this.levelConfig, ...levelConfig };

    this.isTransitioning = false;
    this.transitionZones = [];

    this.setupWorld();
    this.setupCamera();
    this.createPlatforms();
    this.createTransitionZones();
    this.player = this.createPlayer(data.fromZone);
    this.inputManager = new InputManager(this);
    this.setupCollisions();

    this.cameras.main.fadeIn(500);
  }

  /**
   * Configura el mundo físico según el tamaño del nivel
   */
  setupWorld() {
    const { width, height, backgroundColor } = this.levelConfig;

    this.physics.world.setBounds(0, 0, width, height);
    this.cameras.main.setBackgroundColor(backgroundColor);
  }

  /**
   * Configura la cámara según el modo del nivel
   */
  setupCamera() {
    const { width, height, cameraMode } = this.levelConfig;
    const camera = this.cameras.main;

    // Establecer límites de la cámara al tamaño del nivel
    camera.setBounds(0, 0, width, height);

    if (cameraMode === CAMERA_MODE.FOLLOW) {
      // La cámara seguirá al jugador (se configura después de crear el player)
      this.shouldFollowPlayer = true;
    } else {
      // Cámara estática centrada
      this.shouldFollowPlayer = false;
    }
  }

  /**
   * Configura la cámara para seguir al jugador
   * @param {Player} player - El jugador a seguir
   */
  setupCameraFollow(player) {
    if (this.shouldFollowPlayer && player) {
      const camera = this.cameras.main;

      // Seguir al jugador con un pequeño deadzone para suavidad
      camera.startFollow(player, true, 0.1, 0.1);

      // Deadzone: área donde el jugador puede moverse sin que la cámara se mueva
      camera.setDeadzone(GAME_CONFIG.WIDTH * 0.2, GAME_CONFIG.HEIGHT * 0.2);
    }
  }

  /**
   * Crea las plataformas del nivel
   * DEBE ser sobrescrito por las escenas hijas
   */
  createPlatforms() {
    this.platforms = this.physics.add.staticGroup();

    // Suelo por defecto - las escenas hijas pueden sobrescribir
    const tilesCount = Math.ceil(this.levelConfig.width / TILE_SIZE);
    for (let i = 0; i < tilesCount; i++) {
      const platform = Platform.create(
        this,
        i * TILE_SIZE,
        this.levelConfig.height - TILE_SIZE
      );
      this.platforms.add(platform);
    }
  }

  /**
   * Crea las zonas de transición del nivel
   * DEBE ser sobrescrito por las escenas hijas
   */
  createTransitionZones() {
    // Las escenas hijas definen sus propias zonas
    this.transitionZones = [];
  }

  /**
   * Crea el jugador en la posición correcta según de dónde viene
   */
  createPlayer(fromZone) {
    let spawnX = TILE_SIZE * 2;
    let spawnY = this.levelConfig.height - TILE_SIZE * 3;

    if (fromZone) {
      const entryZone = this.transitionZones.find(z => z.id === fromZone);
      if (entryZone) {
        const spawn = entryZone.getSpawnPosition();
        spawnX = spawn.x;
        spawnY = spawn.y;
      }
    }

    const player = new Player(this, spawnX, spawnY);

    // Configurar seguimiento de cámara después de crear el player
    this.setupCameraFollow(player);

    return player;
  }

  /**
   * Configura las colisiones
   */
  setupCollisions() {
    this.physics.add.collider(this.player, this.platforms);

    // Delay para evitar transición inmediata al aparecer
    this.time.delayedCall(500, () => {
      this.transitionZones.forEach(zone => {
        this.physics.add.overlap(this.player, zone, () => {
          this.changeLevel(zone.targetScene, zone.targetZoneId);
        });
      });
    });
  }

  /**
   * Update base - las escenas hijas pueden extender
   */
  update() {
    if (!this.player || !this.inputManager) return;

    const cursors = this.inputManager.getCursors();
    this.player.update(cursors);

    if (this.inputManager.isRestartPressed()) {
      this.scene.restart();
    }
  }

  /**
   * Cambia a otra escena
   */
  changeLevel(targetScene, targetZoneId) {
    if (this.isTransitioning) return;
    this.isTransitioning = true;

    this.physics.pause();
    this.cameras.main.fadeOut(300);
    this.time.delayedCall(300, () => {
      this.scene.start(targetScene, { fromZone: targetZoneId });
    });
  }

  /**
   * Helper para obtener el tamaño del nivel actual
   */
  getLevelSize() {
    return {
      width: this.levelConfig.width,
      height: this.levelConfig.height,
    };
  }
}

