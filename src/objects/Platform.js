import { TILE_SIZE, COLORS } from "../utils/constants.js";

/**
 * Platform - Plataforma estática
 * Representa bloques/plataformas del nivel
 */
export default class Platform extends Phaser.Physics.Arcade.Image {
  constructor(scene, x, y, width = TILE_SIZE, height = TILE_SIZE) {
    // Crear textura antes de llamar al constructor
    const key = Platform.getOrCreateTexture(scene, width, height);

    // Llamar constructor con la textura ya creada
    super(scene, x, y, key);

    this.scene = scene;
    this.platformWidth = width;
    this.platformHeight = height;

    // Configurar origen ANTES de añadir al scene
    this.setOrigin(0, 0);

    // Añadir al scene y físicas
    scene.add.existing(this);
    scene.physics.add.existing(this, true); // true = static body

    // Configurar el cuerpo físico
    this.body.setSize(width, height);
    this.body.setOffset(0, 0);
  }

  static getOrCreateTexture(scene, width, height) {
    const key = `platform_${width}x${height}`;

    if (!scene.textures.exists(key)) {
      const graphics = scene.add.graphics();
      graphics.fillStyle(COLORS.PLATFORM, 1);
      graphics.fillRect(0, 0, width, height);

      // Borde para visibilidad
      graphics.lineStyle(1, 0x1a3a2e, 1);
      graphics.strokeRect(0, 0, width, height);

      graphics.generateTexture(key, width, height);
      graphics.destroy();
    }

    return key;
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
