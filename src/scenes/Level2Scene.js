import {
    SCENES,
    COLORS,
    GAME_CONFIG,
    CAMERA_MODE,
    TILE_SIZE,
} from "../utils/constants.js";
import BaseLevelScene from "./BaseLevelScene.js";
import Platform from "../objects/Platform.js";
import Spike from "../objects/Spike.js";
import TransitionZone, {ZONE_POSITION} from "../objects/TransitionZone.js";

/**
 * Level2Scene - Nivel con espinas
 * El jugador debe evitar las espinas del techo y descender por plataformas
 *
 * Layout (basado en la imagen):
 * - Spawn arriba a la derecha
 * - Espinas en el techo que impiden saltar
 * - Plataformas escalonadas hacia abajo-izquierda
 * - Salida en la parte inferior izquierda
 */
export default class Level2Scene extends BaseLevelScene {
    constructor() {
        super({key: SCENES.LEVEL_2});
    }

    create(data = {}) {
        // Nivel de tamaño normal con cámara estática
        this.initLevel(data, {
            width: GAME_CONFIG.WIDTH,
            height: GAME_CONFIG.HEIGHT,
            cameraMode: CAMERA_MODE.STATIC,
            backgroundColor: COLORS.BACKGROUND_FOREST,
            defaultSpawnZone: "level2_entry_right",
        });
    }

    /**
     * Crea las plataformas del nivel según el layout de la imagen
     */
    createPlatforms() {
        this.platforms = this.physics.add.staticGroup();

        const tilesX = 20; // Ancho en tiles
        const tilesY = 11; // Alto en tiles




        // === TECHO ===
        //seccion 1
        for (let x = 4; x <= 6; x++) {
            this.platforms.add(Platform.createCeiling(this, x * TILE_SIZE, 0));
        }
        this.platforms.add(Platform.createCeiling(this, 10 * TILE_SIZE, 0));
        //seccion 2
        for (let x = 12; x <tilesX; x++) {
            this.platforms.add(Platform.createCeiling(this, x * TILE_SIZE, 0));
        }


        // === SUELO BASE (parte inferior) ===
        // Suelo izquierdo (tiles 1-6)
        for (let x = 0; x <= tilesX; x++) {
            this.platforms.add(Platform.createGround(this, x * TILE_SIZE, (tilesY - 1) * TILE_SIZE));
        }

        // == PAREDES ===
        // Pared derecha
        for (let y = 5; y < tilesY -1; y++) {
            this.platforms.add(Platform.createWall(this, (tilesX - 1) * TILE_SIZE, y * TILE_SIZE));
        }
        this.platforms.add(Platform.createWall(this, (tilesX - 1) * TILE_SIZE, 1 * TILE_SIZE));

        // Pared Izquierda
        for (let y = 0; y <= tilesY -1; y++) {
            this.platforms.add(Platform.createWall(this, 0, y * TILE_SIZE));
        }

        //pared centrales
        for(let y = 0; y <=7; y++){
            this.platforms.add(Platform.createWall(this, 11 * TILE_SIZE, y * TILE_SIZE));
        }

        // === PLATAFORMAS ESCALONADAS HACIA ABAJO-IZQUIERDA ===
        // Plataforma 1
        for (let x = 12; x <= 13; x++) {
            this.platforms.add(Platform.createPlatform(this, x * TILE_SIZE, 7 * TILE_SIZE));
        }
        //plataforma 2
        for (let x = 5; x <= 10; x++) {
            this.platforms.add(Platform.createPlatform(this, x * TILE_SIZE, 4 * TILE_SIZE));
        }

        //plataforma esquina inferior izq
        for (let x = 1; x <= 2; x++) {
            this.platforms.add(Platform.createPlatform(this, x * TILE_SIZE, 7 * TILE_SIZE));
        }

        // === PLATAFORMA DE SPAWN (arriba derecha) ===
        // Plataforma donde aparece el jugador (3 bloques)
        for (let x = 15; x <= 20; x++) {
            this.platforms.add(Platform.createPlatform(this, x * TILE_SIZE, 5 * TILE_SIZE));
        }


    }

    /**
     * Crea las espinas del nivel
     */
    createDeathZones() {
        this.deathZones = [];
        this.spikes = [];


        // === ESPINAS ESQUINA SUPERIOR IZQUIERDA ===
        for (let y = 0; y <= 2; y++) {
            this.spikes.push(Spike.create(this, 1, y, 1));
            this.spikes.push(Spike.create(this, 2, y, 1));
        }
        this.spikes.push(Spike.create(this, 1, 3, 1));
        this.spikes.push(Spike.create(this, 1, 4, 1));
        this.spikes.push(Spike.create(this, 3, 0, 1));


        //esquina central
        for(let y = 1; y <=2; y++) {
            this.spikes.push(Spike.create(this, 12, y, 1));
            this.spikes.push(Spike.create(this, 13, y, 1));
        }
        this.spikes.push(Spike.create(this, 14, 1, 1));
        this.spikes.push(Spike.create(this, 12, 3, 1));


        // espinas suelo
        for (let x = 7; x <= 8; x++) {
            this.spikes.push(Spike.create(this, x, 9, 0));
        }
        this.spikes.push(Spike.create(this, 7, 8, 0));

        // esquina inferior izquierda
        for (let x = 1; x <=3; x++) {
            this.spikes.push(Spike.create(this, x, 9, 0));
            this.spikes.push(Spike.create(this, x, 8, 0));
        }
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

        // Entrada desde Level1 - pared DERECHA arriba
        const entryFromLevel1 = TransitionZone.create(this, {
            id: "level2_entry_right",
            position: ZONE_POSITION.RIGHT,
            offset: 2,  // Cerca del spawn
            size: 3,
            targetScene: SCENES.LEVEL_1,
            targetZoneId: "level1_exit_top_left",
        });
        this.transitionZones.push(entryFromLevel1);

        // Salida hacia Level3 - techo (tiles 6-8)
        const exitToLevel3 = TransitionZone.create(this, {
            id: "level2_exit_top",
            position: ZONE_POSITION.TOP,
            offset: 7,
            size: 3,
            targetScene: SCENES.LEVEL_3,
            targetZoneId: "level3_entry_bottom",
        });
        this.transitionZones.push(exitToLevel3);
    }
}
