import { TILE_SIZE, DEATH_TYPE } from "../utils/constants.js";

/**
 * Spike - Espinas venenosas que matan al jugador
 * Tiene animación de 3 frames
 */
export default class Spike extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y, rotation = 0) {
        // Verificar si el sprite existe, sino usar placeholder
        const textureKey = scene.textures.exists('spikes1') ? 'spikes1' : null;
        super(scene, x, y, textureKey);

        this.scene = scene;
        this.spikeRotation = rotation;

        // Añadir al scene y físicas
        scene.add.existing(this);
        scene.physics.add.existing(this, true); // true = static body

        // Configurar origen en esquina superior izquierda
        this.setOrigin(0, 0);

        // Escalar al tamaño de tile (16px * 4 = 64px)
        const scale = 4;
        this.setScale(scale);

        // Configurar hitbox (casi del tamaño del tile, un poco menos alto)
        const hitboxWidth = 14 * scale; // 14px base * 4 = 56px
        const hitboxHeight = 12 * scale; // 12px base * 4 = 48px
        const offsetX = (16 * scale - hitboxWidth) / 2;
        const offsetY = (16 * scale - hitboxHeight) / 2;
        this.body.setSize(hitboxWidth, hitboxHeight);
        this.body.setOffset(offsetX, offsetY);

        // Rotar sprite visualmente
        this.setAngle(rotation);

        // Ajustar posición visual según rotación
        this.adjustForRotation(rotation);

        // Crear animación si no existe y hay sprites
        if (textureKey && !scene.anims.exists('spike_idle')) {
            scene.anims.create({
                key: 'spike_idle',
                frames: [
                    { key: 'spikes1' },
                    { key: 'spikes2' },
                    { key: 'spikes3' },
                ],
                frameRate: 4,
                repeat: -1
            });
        }

        // Iniciar animación
        if (textureKey) {
            this.play('spike_idle');
        } else {
            this.createPlaceholder();
        }

        // Marcar como zona de muerte
        this.deathType = DEATH_TYPE.SPIKE;
    }

    /**
     * Ajusta la posición visual según la rotación
     */
    adjustForRotation(rotation) {
        // Cuando rotamos, el origen cambia, así que ajustamos
        if (rotation === 90) {
            this.setOrigin(0, 1);
        } else if (rotation === 180) {
            this.setOrigin(1, 1);
        } else if (rotation === 270) {
            this.setOrigin(1, 0);
        }
    }

    /**
     * Crea un placeholder si no hay sprites
     */
    createPlaceholder() {
        const size = TILE_SIZE;
        const key = 'spike_placeholder';

        if (!this.scene.textures.exists(key)) {
            const graphics = this.scene.add.graphics();
            graphics.fillStyle(0x00ff00, 1);
            graphics.fillRect(0, 0, size, size);
            graphics.fillStyle(0xff0000, 1);
            // Triángulos para indicar espinas
            graphics.fillTriangle(size/2, 0, 0, size, size, size);
            graphics.generateTexture(key, size, size);
            graphics.destroy();
        }

        this.setTexture(key);
        this.setScale(1); // Ya está al tamaño correcto
    }

    /**
     * Obtiene este sprite como zona de muerte (para compatibilidad)
     */
    getDeathZone() {
        return this;
    }

    /**
     * Método de fábrica para crear espinas fácilmente
     * @param {number} tileX - Posición X en tiles
     * @param {number} tileY - Posición Y en tiles
     * @param {number} rotation - Rotación (0=arriba, 90=derecha, 180=abajo, 270=izquierda)
     */
    static create(scene, tileX, tileY, rotation = 0) {
        return new Spike(scene, tileX * TILE_SIZE, tileY * TILE_SIZE, rotation);
    }

    /**
     * Crea una fila de espinas
     */
    static createRow(scene, startTileX, tileY, count, rotation = 0) {
        const spikes = [];
        for (let i = 0; i < count; i++) {
            spikes.push(Spike.create(scene, startTileX + i, tileY, rotation));
        }
        return spikes;
    }

    /**
     * Crea una columna de espinas
     */
    static createColumn(scene, tileX, startTileY, count, rotation = 0) {
        const spikes = [];
        for (let i = 0; i < count; i++) {
            spikes.push(Spike.create(scene, tileX, startTileY + i, rotation));
        }
        return spikes;
    }
}

