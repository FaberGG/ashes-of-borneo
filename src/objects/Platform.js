import { TILE_SIZE, COLORS } from "../utils/constants.js";

/**
 * Platform - Plataforma estática
 * Representa bloques/plataformas del nivel
 */
export default class Platform extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, width = TILE_SIZE, height = TILE_SIZE) {
    super(scene, x, y);

    this.scene = scene;
    this.platformWidth = width;
    this.platformHeight = height;

    // Añadir al scene y físicas
    scene.add.existing(this);
    scene.physics.add.existing(this, true); // true = static body

    // Configurar propiedades
    this.setupPlatform();

    // Crear representación visual temporal
    this.createPlaceholder();
  }

  setupPlatform() {
    this.setSize(this.platformWidth, this.platformHeight);
    this.setOrigin(0, 0);
  }

  createPlaceholder() {
    // Placeholder visual hasta tener sprites
    const graphics = this.scene.add.graphics();
    graphics.fillStyle(COLORS.PLATFORM, 1);
    graphics.fillRect(0, 0, this.platformWidth, this.platformHeight);

    // Borde para visibilidad
    graphics.lineStyle(1, 0x1a3a2e, 1);
    graphics.strokeRect(0, 0, this.platformWidth, this.platformHeight);

    // Crear textura única para esta plataforma
    const key = `platform_${this.platformWidth}x${this.platformHeight}`;
    if (!this.scene.textures.exists(key)) {
      graphics.generateTexture(key, this.platformWidth, this.platformHeight);
    }
    graphics.destroy();

    this.setTexture(key);
  }

  /**
   * Método de fábrica para crear plataformas fácilmente
   */
  static create(scene, x, y, width = TILE_SIZE, height = TILE_SIZE) {
    return new Platform(scene, x, y, width, height);
  }

  /**
   * Método de fábrica para crear una fila de plataformas
   */
  static createRow(scene, x, y, count, spacing = 0) {
    const platforms = [];
    for (let i = 0; i < count; i++) {
      const platform = Platform.create(scene, x + i * (TILE_SIZE + spacing), y);
      platforms.push(platform);
    }
    return platforms;
  }
}
