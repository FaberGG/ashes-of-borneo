import {
    SCENES,
    COLORS,
    GAME_CONFIG,
    CAMERA_MODE,
    TILE_SIZE,
} from "../utils/constants.js";
import BaseLevelScene from "./BaseLevelScene.js";
import Platform from "../objects/Platform.js";
import TransitionZone, {ZONE_POSITION} from "../objects/TransitionZone.js";

/**
 * Level4Scene - Cuarto nivel (cámara estática)
 * El jugador entra desde la izquierda (desde Level3)
 *
 * Layout:
 * - Entrada desde la izquierda (tiles Y 8, 9, 10)
 */
export default class Level4Scene extends BaseLevelScene {
    constructor() {
        super({key: SCENES.LEVEL_4});
    }

    create(data = {}) {
        // Configuración del nivel: cámara estática
        this.initLevel(data, {
            width: GAME_CONFIG.WIDTH,
            height: GAME_CONFIG.HEIGHT,
            cameraMode: CAMERA_MODE.STATIC,
            backgroundColor: COLORS.BACKGROUND_FOREST,
            // Spawn por defecto: usar la zona de entrada desde Level3
            defaultSpawnZone: "level4_entry_left",
        });
    }

    /**
     * Crea las plataformas del nivel
     */
    createPlatforms() {
        this.platforms = this.physics.add.staticGroup();

        const tilesX = 20; // Ancho en tiles
        const tilesY = 11; // Alto en tiles

        // === TECHO ===
        for (let x = 1; x < tilesX - 1; x++) {
            this.platforms.add(Platform.createCeiling(this, x * TILE_SIZE, 0));
        }

        // === SUELO BASE ===
        for (let x = 1; x < tilesX - 1; x++) {
            this.platforms.add(Platform.createGround(this, x * TILE_SIZE, (tilesY - 1) * TILE_SIZE));
        }
    }

    /**
     * Crea las espinas/zonas de muerte del nivel
     */
    createDeathZones() {
        this.deathZones = [];
        this.spikes = [];
        // Agregar espinas según el diseño del nivel
    }

    /**
     * Sobrescribe setupCollisions para agregar colisiones con espinas
     */
    setupCollisions() {
        // Llamar al padre para colisiones básicas
        super.setupCollisions();

        // Agregar colisiones con espinas
        this.spikes.forEach(spike => {
            this.physics.add.overlap(this.player, spike, () => {
                this.player.die(spike.deathType);
            });
        });
    }

    /**
     * Define las zonas de transición del nivel
     */
    createTransitionZones() {
        this.transitionZones = [];

        // Entrada desde Level3 - pared izquierda (tiles Y 8, 9, 10)
        const entryFromLevel3 = TransitionZone.create(this, {
            id: "level4_entry_left",
            position: ZONE_POSITION.LEFT,
            offset: 8,  // Empieza en tile Y 8
            size: 3,    // 3 tiles de alto (8, 9, 10)
            targetScene: SCENES.LEVEL_3,
            targetZoneId: "level3_exit_right",
        });
        this.transitionZones.push(entryFromLevel3);
    }
}

