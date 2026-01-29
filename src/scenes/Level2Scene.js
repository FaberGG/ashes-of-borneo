import {
    SCENES,
    COLORS,
    GAME_CONFIG,
    CAMERA_MODE,
    TILE_SIZE,
} from "../utils/constants.js";
import BaseLevelScene from "./BaseLevelScene.js";
import TransitionZone, {ZONE_POSITION} from "../objects/TransitionZone.js";

/**
 * Level2Scene - Segundo nivel (ejemplo con cámara que sigue al jugador)
 * Este nivel es más grande que la pantalla (2x ancho)
 */
export default class Level2Scene extends BaseLevelScene {
    constructor() {
        super({key: SCENES.LEVEL_2});
    }

    create(data = {}) {
        // Configuración del nivel: cámara follow, doble de ancho
        this.initLevel(data, {
            width: GAME_CONFIG.WIDTH * 2,  // Doble de ancho (requiere scroll)
            height: GAME_CONFIG.HEIGHT,
            cameraMode: CAMERA_MODE.FOLLOW,
            backgroundColor: COLORS.BACKGROUND_FOREST,
            // Spawn por defecto en la entrada del nivel (desde Level1)
            defaultSpawnZone: "level2_entry_right",
        });
    }

    /**
     * Crea las plataformas del nivel
     * * */


    createPlatforms() {


    }

    /**
     * Define las zonas de transición del nivel
     */
    createTransitionZones() {
        this.transitionZones = [];

        // Entrada desde Level1 - pared DERECHA (el jugador viene desde Level1 por la izquierda)
        const entryFromLevel1 = TransitionZone.create(this, {
            id: "level2_entry_right",
            position: ZONE_POSITION.RIGHT,
            offset: 1,  // Posición vertical (en tiles desde arriba)
            size: 3,
            targetScene: SCENES.LEVEL_1,
            targetZoneId: "level1_exit_top_left",
        });
        this.transitionZones.push(entryFromLevel1);

        // Salida hacia Level3 - pared izquierda (al final del nivel, avanzando hacia la izquierda)
        const exitToLevel3 = TransitionZone.create(this, {
            id: "level2_exit_left",
            position: ZONE_POSITION.LEFT,
            offset: 8,
            size: 3,
            targetScene: SCENES.LEVEL_3,
            targetZoneId: "level3_entry_right",
        });
        this.transitionZones.push(exitToLevel3);
    }
}
