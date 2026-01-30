import {TILE_SIZE, COLORS} from "../utils/constants.js";

/**
 * Tipos de plataforma para diferentes sprites
 */
export const PLATFORM_TYPE = {
    GROUND: "ground",       // Suelo
    WALL: "wall",           // Pared
    PLATFORM: "platform",   // Plataforma flotante
    CEILING: "ceiling",     // Techo
};

/**
 * Colores placeholder para cada tipo de plataforma (fallback si no hay tileset)
 */
const PLATFORM_COLORS = {
    [PLATFORM_TYPE.GROUND]: 0x2d4a3e,    // Verde oscuro
    [PLATFORM_TYPE.WALL]: 0x4a3a2e,      // Marrón
    [PLATFORM_TYPE.PLATFORM]: 0x3a4a5e,  // Azul grisáceo
    [PLATFORM_TYPE.CEILING]: 0x5a4a3e,   // Marrón claro
};

/**
 * Tilesets disponibles para cada tipo de plataforma
 */
const PLATFORM_TILESETS = {
    [PLATFORM_TYPE.GROUND]: ['floor1', 'floor2'],
    [PLATFORM_TYPE.PLATFORM]: ['floor1', 'floor2'],
    [PLATFORM_TYPE.WALL]: ['floor1', 'floor2'],
    [PLATFORM_TYPE.CEILING]: ['floor1', 'floor2'],
};

/**
 * Contador para alternar tilesets y dar variedad
 */
let tileCounter = 0;

/**
 * Platform - Plataforma estática
 * Representa bloques/plataformas del nivel
 * Usa tilesets si están disponibles, sino usa colores placeholder
 */
export default class Platform extends Phaser.Physics.Arcade.Image {
    constructor(scene, x, y, width = TILE_SIZE, height = TILE_SIZE, type = PLATFORM_TYPE.GROUND, forceTexture = null) {
        // Obtener textura (tileset o placeholder)
        const key = forceTexture || Platform.getTexture(scene, width, height, type);

        // Llamar constructor con la textura
        super(scene, x, y, key);

        this.scene = scene;
        this.platformWidth = width;
        this.platformHeight = height;
        this.platformType = type;

        // Configurar origen ANTES de añadir al scene
        this.setOrigin(0, 0);

        // Añadir al scene y físicas
        scene.add.existing(this);
        scene.physics.add.existing(this, true); // true = static body

        // Escalar la imagen al tamaño del tile
        this.setDisplaySize(width, height);

        // Configurar el cuerpo físico
        this.body.setSize(width, height);
        this.body.setOffset(0, 0);
    }

    /**
     * Obtiene una textura de tileset o genera placeholder
     */
    static getTexture(scene, width, height, type) {
        const tilesets = PLATFORM_TILESETS[type] || PLATFORM_TILESETS[PLATFORM_TYPE.GROUND];

        // Verificar si algún tileset está cargado
        for (const tileset of tilesets) {
            if (scene.textures.exists(tileset)) {
                // Alternar entre tilesets para dar variedad
                tileCounter++;
                const index = tileCounter % tilesets.length;
                return tilesets[index];
            }
        }

        // Fallback: crear textura placeholder
        return Platform.getOrCreatePlaceholder(scene, width, height, type);
    }

    /**
     * Crea textura placeholder si no hay tileset disponible
     */
    static getOrCreatePlaceholder(scene, width, height, type) {
        const key = `platform_placeholder_${type}_${width}x${height}`;

        if (!scene.textures.exists(key)) {
            const graphics = scene.add.graphics();
            const color = PLATFORM_COLORS[type] || COLORS.PLATFORM;

            graphics.fillStyle(color, 1);
            graphics.fillRect(0, 0, width, height);

            // Borde para visibilidad
            graphics.lineStyle(2, 0x1a1a1a, 0.5);
            graphics.strokeRect(0, 0, width, height);

            // Patrón visual según tipo (placeholder)
            graphics.lineStyle(1, 0xffffff, 0.1);
            if (type === PLATFORM_TYPE.GROUND) {
                for (let i = 4; i < height; i += 8) {
                    graphics.moveTo(0, i);
                    graphics.lineTo(width, i);
                }
            } else if (type === PLATFORM_TYPE.WALL) {
                for (let i = 4; i < width; i += 8) {
                    graphics.moveTo(i, 0);
                    graphics.lineTo(i, height);
                }
            } else if (type === PLATFORM_TYPE.PLATFORM) {
                graphics.lineStyle(3, 0xffffff, 0.3);
                graphics.moveTo(0, 2);
                graphics.lineTo(width, 2);
            }
            graphics.strokePath();

            graphics.generateTexture(key, width, height);
            graphics.destroy();
        }

        return key;
    }

    /**
     * Método de fábrica para crear plataformas fácilmente
     */
    static create(scene, x, y, width = TILE_SIZE, height = TILE_SIZE, type = PLATFORM_TYPE.GROUND) {
        return new Platform(scene, x, y, width, height, type);
    }

    /**
     * Crea un bloque de suelo
     */
    static createGround(scene, x, y, widthInTiles = 1, heightInTiles = 1) {
        return Platform.create(
            scene, x, y,
            widthInTiles * TILE_SIZE,
            heightInTiles * TILE_SIZE,
            PLATFORM_TYPE.GROUND
        );
    }

    /**
     * Crea un bloque de pared
     */
    static createWall(scene, x, y, widthInTiles = 1, heightInTiles = 1) {
        return Platform.create(
            scene, x, y,
            widthInTiles * TILE_SIZE,
            heightInTiles * TILE_SIZE,
            PLATFORM_TYPE.WALL
        );
    }

    /**
     * Crea una plataforma flotante
     */
    static createPlatform(scene, x, y, widthInTiles = 1, heightInTiles = 1) {
        return Platform.create(
            scene, x, y,
            widthInTiles * TILE_SIZE,
            heightInTiles * TILE_SIZE,
            PLATFORM_TYPE.PLATFORM
        );
    }

    /**
     * Crea un bloque de techo
     */
    static createCeiling(scene, x, y, widthInTiles = 1, heightInTiles = 1) {
        return Platform.create(
            scene, x, y,
            widthInTiles * TILE_SIZE,
            heightInTiles * TILE_SIZE,
            PLATFORM_TYPE.CEILING
        );
    }

    /**
     * Método de fábrica para crear una fila de plataformas
     */
    static createRow(scene, x, y, count, type = PLATFORM_TYPE.GROUND) {
        const platforms = [];
        for (let i = 0; i < count; i++) {
            const platform = Platform.create(scene, x + i * TILE_SIZE, y, TILE_SIZE, TILE_SIZE, type);
            platforms.push(platform);
        }
        return platforms;
    }

    /**
     * Método de fábrica para crear una columna de plataformas (pared vertical)
     */
    static createColumn(scene, x, y, count, type = PLATFORM_TYPE.WALL) {
        const platforms = [];
        for (let i = 0; i < count; i++) {
            const platform = Platform.create(scene, x, y + i * TILE_SIZE, TILE_SIZE, TILE_SIZE, type);
            platforms.push(platform);
        }
        return platforms;
    }
}
