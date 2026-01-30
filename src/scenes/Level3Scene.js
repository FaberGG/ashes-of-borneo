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
import Spike from "../objects/Spike.js";
/**
 * Level3Scene - Tercer nivel (cámara estática)
 * El jugador entra desde abajo (desde Level2) y debe subir
 *
 * Layout:
 * - Entrada desde el suelo a partir del tile 6
 * - Plataforma segura donde aparece el jugador
 * - Plataformas para ascender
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
            // Spawn por defecto: usar la zona de entrada desde Level2
            defaultSpawnZone: "level3_entry_bottom",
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
        // primera seccion
        for (let x = 5; x < 20; x++) {
            this.platforms.add(Platform.createCeiling(this, x * TILE_SIZE, 0));
        }

        // === SUELO BASE ===
        // Suelo izquierdo (tiles 4-6) - antes de la entrada
        for (let x = 4; x <= 7; x++) {
            this.platforms.add(Platform.createGround(this, x * TILE_SIZE, (tilesY - 1) * TILE_SIZE));
        }

        // Suelo derecho (tiles 11-18) - después de la entrada (spawn point aquí)
        for (let x = 16; x < tilesX; x++) {
            this.platforms.add(Platform.createGround(this, x * TILE_SIZE, (tilesY - 1) * TILE_SIZE));
        }


        // === PAREDES ===
        // Pared izquierda
        for (let y = 3; y < tilesY ; y++) {
            this.platforms.add(Platform.createWall(this, 0, y * TILE_SIZE));
        }
        // Pared derecha
        for (let y = 4; y < 7; y++) {
            this.platforms.add(Platform.createWall(this, (tilesX - 1) * TILE_SIZE, y * TILE_SIZE));
        }



        // === PLATAFORMAS ADICIONALES PARA ASCENDER ===
        // Plataforma izquierda (tiles 2-5, altura 5)
        for (let x = 1; x < 4; x++) {
            this.platforms.add(Platform.createPlatform(this, x * TILE_SIZE, 7 * TILE_SIZE));
        }

        // Plataforma izq en forma de L invertida
        for (let x = 6; x <= 8; x++) {
            this.platforms.add(Platform.createPlatform(this, x * TILE_SIZE, 4 * TILE_SIZE));
        }
        for(let y = 5; y <=6; y++) {
            this.platforms.add(Platform.createWall(this, 8 * TILE_SIZE, y * TILE_SIZE));
        }


        //pared al final del spawn
        for (let y = 6; y < tilesY ; y++) {
            this.platforms.add(Platform.createWall(this, 12 * TILE_SIZE, y * TILE_SIZE));
        }
        //bloque adicional
        this.platforms.add(Platform.createWall(this, 11 * TILE_SIZE, 6 * TILE_SIZE));
    }

    /**
     * Crea las espinas/zonas de muerte del nivel
     */
    createDeathZones() {
        this.deathZones = [];
        this.spikes = [];

        // === ESPINAS EN EL TECHO ===
        for(let x = 0; x < 5 ; x++) {
            const spike = Spike.create(this, x, 0, 180);
            this.spikes.push(spike);
        }
        for(let x = 0; x < 3 ; x++) {
            const spike = Spike.create(this, x, 1, 180);
            this.spikes.push(spike);
        }
        this.spikes.push(Spike.create(this, 0, 2, 180));
        this.spikes.push(Spike.create(this, 1, 2, 180));
        this.spikes.push(Spike.create(this, 1, 3, 180));

        //seccion 2
        for(let x = 11; x <= 13 ; x++) {
            const spike = Spike.create(this, x, 1, 180);
            this.spikes.push(spike);
        }
        this.spikes.push(Spike.create(this, 12, 2, 180));


        // espinas esquina superior derecha
        for(let x = 16; x < 20 ; x++) {
            this.spikes.push(Spike.create(this, x, 1, 180));
            this.spikes.push(Spike.create(this, x, 2, 180));
        }
        for(let x = 17; x < 20 ; x++) {
            this.spikes.push(Spike.create(this, x, 3, 180));
        }

        // == ESPINAS DEL SUELO ==
        //espinas esquina inferior izquierda
        for(let x = 1; x <= 4 ; x++) {
            this.spikes.push(Spike.create(this, x, 10, 0));
            this.spikes.push(Spike.create(this, x, 9, 0));
            this.spikes.push(Spike.create(this, x, 8, 0));
        }
        this.spikes.push(Spike.create(this, 5, 9, 0));


        for(let x = 13; x < 16 ; x++) {
            this.spikes.push(Spike.create(this, x, 10, 0));
            this.spikes.push(Spike.create(this, x, 9, 0));
            this.spikes.push(Spike.create(this, x, 8, 0));
        }
        this.spikes.push(Spike.create(this, 13, 7, 0));
        this.spikes.push(Spike.create(this, 14, 7, 0));
        this.spikes.push(Spike.create(this, 13, 6, 0));


        for(let x = 9; x <= 10 ; x++) {
            this.spikes.push(Spike.create(this, x, 6, 0));
            this.spikes.push(Spike.create(this, x, 5, 0));
        }
        this.spikes.push(Spike.create(this, 9, 4, 0));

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

        // Entrada desde Level2 - suelo (BOTTOM) a partir del tile 6
        // spawnOffset mueve el spawn a la izquierda sobre el suelo seguro
        const entryFromLevel2 = TransitionZone.create(this, {
            id: "level3_entry_bottom",
            position: ZONE_POSITION.BOTTOM,
            offset: 8,
            size: 4,
            targetScene: SCENES.LEVEL_2,
            targetZoneId: "level2_exit_top",
            spawnOffset: { x: -3, y: 0 },  // 3 tiles a la izquierda (sobre el suelo izquierdo)
        });
        this.transitionZones.push(entryFromLevel2);

        // Salida hacia Level4 - pared derecha (tiles Y 8, 9, 10)
        const exitToLevel4 = TransitionZone.create(this, {
            id: "level3_exit_right",
            position: ZONE_POSITION.RIGHT,
            offset: 7,  // Empieza en tile Y 8
            size: 3,    // 3 tiles de alto (8, 9, 10)
            targetScene: SCENES.LEVEL_4,
            targetZoneId: "level4_entry_left",
        });
        this.transitionZones.push(exitToLevel4);
    }
}
