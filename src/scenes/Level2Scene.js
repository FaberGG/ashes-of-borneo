import {
  SCENES,
  COLORS,
  TILE_SIZE,
  GAME_CONFIG,
} from "../utils/constants.js";
import Player from "../entities/Player.js";
import Platform from "../objects/Platform.js";
import InputManager from "../managers/InputManager.js";

/**
 * Level2Scene - Segundo nivel
 */
export default class Level2Scene extends Phaser.Scene {
  constructor() {
    super({ key: SCENES.LEVEL_2 });
  }

  create() {
    this.setupWorld();
    this.createPlatforms();
    this.player = this.createPlayer();
    this.inputManager = new InputManager(this);
    this.setupCollisions();

    this.cameras.main.fadeIn(500);
  }

  setupWorld() {
    const levelWidth = GAME_CONFIG.WIDTH;
    const levelHeight = GAME_CONFIG.HEIGHT;

    this.physics.world.setBounds(0, 0, levelWidth, levelHeight);
    this.cameras.main.setBackgroundColor(COLORS.BACKGROUND_FOREST);
  }

  createPlatforms() {
    this.platforms = this.physics.add.staticGroup();

    // Suelo completo
    const tilesCount = Math.ceil(GAME_CONFIG.WIDTH / TILE_SIZE);
    for (let i = 0; i < tilesCount; i++) {
      const platform = Platform.create(
        this,
        i * TILE_SIZE,
        GAME_CONFIG.HEIGHT - TILE_SIZE
      );
      this.platforms.add(platform);
    }
  }

  createPlayer() {
    const player = new Player(
      this,
      TILE_SIZE * 2,
      GAME_CONFIG.HEIGHT - TILE_SIZE * 3
    );
    return player;
  }

  setupCollisions() {
    this.physics.add.collider(this.player, this.platforms);
  }

  update() {
    const cursors = this.inputManager.getCursors();
    this.player.update(cursors);

    // Al llegar al borde derecho, cargar nivel 3
    if (this.player.x >= GAME_CONFIG.WIDTH - TILE_SIZE) {
      this.changeLevel(SCENES.LEVEL_3);
    }

    // Al llegar al borde izquierdo, volver al nivel 1
    if (this.player.x <= TILE_SIZE) {
      this.changeLevel(SCENES.LEVEL_1);
    }

    // Reiniciar nivel con R
    if (this.inputManager.isRestartPressed()) {
      this.scene.restart();
    }
  }

  changeLevel(targetScene) {
    this.physics.pause();
    this.cameras.main.fadeOut(300);
    this.time.delayedCall(300, () => {
      this.scene.start(targetScene);
    });
  }
}
