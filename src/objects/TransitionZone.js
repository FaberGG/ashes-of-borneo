import {TILE_SIZE, GAME_CONFIG} from "../utils/constants.js";

/**
 * Tipos de posición para las zonas de transición
 */
export const ZONE_POSITION = {
    LEFT: "left",
    RIGHT: "right",
    TOP: "top",
    BOTTOM: "bottom",
};

/**
 * TransitionZone - Zona invisible que detecta al jugador para cambiar de escena
 * Permite definir entradas/salidas en cualquier lado de la pantalla
 * Soporta niveles de diferentes tamaños
 */
export default class TransitionZone extends Phaser.GameObjects.Zone {
    /**
     * @param {Phaser.Scene} scene - Escena actual
     * @param {Object} config - Configuración de la zona
     * @param {string} config.position - Posición: 'left', 'right', 'top', 'bottom'
     * @param {number} config.offset - Offset desde el inicio del borde (en tiles)
     * @param {number} config.size - Tamaño de la zona (en tiles)
     * @param {string} config.targetScene - Escena destino
     * @param {string} config.targetZoneId - ID de la zona de entrada en la escena destino
     * @param {string} config.id - Identificador único de esta zona
     */
    constructor(scene, config) {
        // Obtener tamaño del nivel (soporta niveles más grandes que la pantalla)
        const levelSize = TransitionZone.getLevelSize(scene);
        const {x, y, width, height} = TransitionZone.calculateBounds(config, levelSize);

        super(scene, x, y, width, height);

        this.scene = scene;
        this.config = config;
        this.levelSize = levelSize;
        this.id = config.id;
        this.targetScene = config.targetScene;
        this.targetZoneId = config.targetZoneId;
        this.position = config.position;

        // Añadir al scene y físicas
        scene.add.existing(this);
        scene.physics.add.existing(this, true); // static body

        // Debug: visualizar la zona (remover en producción)
        if (scene.physics.world.drawDebug) {
            this.createDebugVisual();
        }
    }

    /**
     * Obtiene el tamaño del nivel desde la escena
     */
    static getLevelSize(scene) {
        // Si la escena tiene getLevelSize (BaseLevelScene), usarlo
        if (scene.getLevelSize) {
            return scene.getLevelSize();
        }
        // Si la escena tiene levelConfig, usar eso
        if (scene.levelConfig) {
            return {
                width: scene.levelConfig.width,
                height: scene.levelConfig.height,
            };
        }
        // Fallback al tamaño de pantalla
        return {
            width: GAME_CONFIG.WIDTH,
            height: GAME_CONFIG.HEIGHT,
        };
    }

    /**
     * Calcula las coordenadas y dimensiones de la zona según su posición
     */
    static calculateBounds(config, levelSize) {
        const {position, offset = 0, size = 2} = config;
        const {width: levelWidth, height: levelHeight} = levelSize;
        const offsetPx = offset * TILE_SIZE;
        const sizePx = size * TILE_SIZE;

        switch (position) {
            case ZONE_POSITION.LEFT:
                return {
                    x: TILE_SIZE / 2,
                    y: offsetPx + sizePx / 2,
                    width: TILE_SIZE,
                    height: sizePx,
                };

            case ZONE_POSITION.RIGHT:
                return {
                    x: levelWidth - TILE_SIZE / 2,
                    y: offsetPx + sizePx / 2,
                    width: TILE_SIZE,
                    height: sizePx,
                };

            case ZONE_POSITION.TOP:
                return {
                    x: offsetPx + sizePx / 2,
                    y: TILE_SIZE / 2,
                    width: sizePx,
                    height: TILE_SIZE,
                };

            case ZONE_POSITION.BOTTOM:
                return {
                    x: offsetPx + sizePx / 2,
                    y: levelHeight - TILE_SIZE / 2,
                    width: sizePx,
                    height: TILE_SIZE,
                };

            default:
                return {x: 0, y: 0, width: TILE_SIZE, height: TILE_SIZE};
        }
    }

    /**
     * Calcula la posición de spawn del jugador al entrar por esta zona
     * Soporta spawnOffset para ajustar la posición de spawn
     */
    getSpawnPosition() {
        const {position, offset = 0, size = 2, spawnOffset = {x: 0, y: 0}} = this.config;
        const {width: levelWidth, height: levelHeight} = this.levelSize;
        const offsetPx = offset * TILE_SIZE;
        const sizePx = size * TILE_SIZE;
        const centerOffset = sizePx / 2;

        // El jugador aparece fuera de la zona de transición (2.5 tiles del borde)
        const spawnDistance = TILE_SIZE * 2.5;

        // Offset adicional en tiles
        const extraOffsetX = (spawnOffset.x || 0) * TILE_SIZE;
        const extraOffsetY = (spawnOffset.y || 0) * TILE_SIZE;

        switch (position) {
            case ZONE_POSITION.LEFT:
                return {
                    x: spawnDistance + extraOffsetX,
                    y: offsetPx + centerOffset + extraOffsetY,
                };

            case ZONE_POSITION.RIGHT:
                return {
                    x: levelWidth - spawnDistance + extraOffsetX,
                    y: offsetPx + centerOffset + extraOffsetY,
                };

            case ZONE_POSITION.TOP:
                return {
                    x: offsetPx + centerOffset + extraOffsetX,
                    y: spawnDistance + extraOffsetY,
                };

            case ZONE_POSITION.BOTTOM:
                return {
                    x: offsetPx + centerOffset + extraOffsetX,
                    y: levelHeight - spawnDistance + extraOffsetY,
                };

            default:
                return {x: TILE_SIZE * 2, y: TILE_SIZE * 2};
        }
    }

    /**
     * Crea un visual de debug para la zona
     */
    createDebugVisual() {
        const graphics = this.scene.add.graphics();
        graphics.fillStyle(0x00ff00, 0.3);
        graphics.fillRect(
            this.x - this.width / 2,
            this.y - this.height / 2,
            this.width,
            this.height
        );
        graphics.lineStyle(2, 0x00ff00, 1);
        graphics.strokeRect(
            this.x - this.width / 2,
            this.y - this.height / 2,
            this.width,
            this.height
        );
    }

    /**
     * Método de fábrica para crear zonas fácilmente
     */
    static create(scene, config) {
        return new TransitionZone(scene, config);
    }
}

