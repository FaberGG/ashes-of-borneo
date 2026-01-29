import {
    SCENES,
    COLORS,
    GAME_CONFIG,
    CAMERA_MODE,
} from "../utils/constants.js";
import BaseLevelScene from "./BaseLevelScene.js";
import TransitionZone, {ZONE_POSITION} from "../objects/TransitionZone.js";

/**
 * Level3Scene - Tercer nivel (cámara estática)
 */
export default class Level3Scene extends BaseLevelScene {
    constructor() {
        super({key: SCENES.LEVEL_3});
    }

    create(data = {}) {
        // Configuración del nivel: cámara estática
        this.initLevel(data, {
            width: GAME_CONFIG.WIDTH,
            height: GAME_CONFIG.HEIGHT,
            cameraMode: CAMERA_MODE.STATIC,
            backgroundColor: COLORS.BACKGROUND_FOREST,
            // Spawn por defecto en la entrada del nivel (desde Level2)
            defaultSpawnZone: "level3_entry_right",
        });
    }

    /**
     * Define las zonas de transición del nivel
     */
    createTransitionZones() {
        this.transitionZones = [];

        // Entrada desde Level2 - pared derecha (el jugador viene desde Level2 por la izquierda)
        const entryFromLevel2 = TransitionZone.create(this, {
            id: "level3_entry_right",
            position: ZONE_POSITION.RIGHT,
            offset: 8,
            size: 3,
            targetScene: SCENES.LEVEL_2,
            targetZoneId: "level2_exit_left",
        });
        this.transitionZones.push(entryFromLevel2);
    }
}
