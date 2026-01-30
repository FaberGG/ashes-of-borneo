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
 * Level1Scene - Primer nivel jugable (cámara estática)
 *
 * Layout del nivel:
 * - Suelo con hueco en tiles 7, 8, 9 (caída al vacío)
 * - Torre de 3 bloques en esquina inferior derecha para subir
 * - Plataforma intermedia para saltar hacia la salida
 * - Salida en parte superior izquierda
 */
export default class Level1Scene extends BaseLevelScene {
    constructor() {
        super({key: SCENES.LEVEL_1});
    }

    create(data = {}) {
        this.initLevel(data, {
            width: GAME_CONFIG.WIDTH,
            height: GAME_CONFIG.HEIGHT,
            cameraMode: CAMERA_MODE.STATIC,
            backgroundColor: COLORS.BACKGROUND_FOREST,
            // Spawn por defecto: posición inicial del jugador (suelo, lado izquierdo)
            spawnPoint: {x: 2, y: 8}, // tile (2, 8) - sobre el suelo izquierdo
        });
        
        // Agregar imagen de fondo
        if (this.textures.exists('bg_scene1')) {
            const bg = this.add.image(0, 0, 'bg_scene1');
            bg.setOrigin(0, 0);
            bg.setDisplaySize(GAME_CONFIG.WIDTH, GAME_CONFIG.HEIGHT);
            bg.setDepth(-100);
            bg.setAlpha(0.4); // Opacidad reducida ejecuta discor
            // dev y donde ejecuto eso joven

        }
    }

    /**
     * Crea las plataformas del nivel
     */
    createPlatforms() {
        this.platforms = this.physics.add.staticGroup();

        const tilesX = Math.ceil(GAME_CONFIG.WIDTH / TILE_SIZE);  // 20 tiles
        const groundY = GAME_CONFIG.HEIGHT - TILE_SIZE;

        // === SUELO ===
        // Suelo izquierdo (tiles 0-6)
        for (let i = 0; i <= 6; i++) {
            this.platforms.add(
                Platform.createGround(this, i * TILE_SIZE, groundY)
            );
        }
        // Hueco en tiles 7, 8, 9 (vacío - no crear plataformas)

        // Suelo derecho (tiles 10-19)
        for (let i = 10; i < tilesX; i++) {
            this.platforms.add(
                Platform.createGround(this, i * TILE_SIZE, groundY)
            );
        }

        // === TORRE EN ESQUINA INFERIOR DERECHA ===
        // 3 bloques de altura para que el jugador suba
        const towerX = (tilesX - 3) * TILE_SIZE; // Tile 18
        for (let i = 1; i <= 3; i++) {
            this.platforms.add(
                Platform.createWall(this, towerX, groundY - i * TILE_SIZE)
            );
            this.platforms.add(
                Platform.createWall(this, (tilesX - 1) * TILE_SIZE, groundY - i * TILE_SIZE)
            );
            this.platforms.add(
                Platform.createWall(this, (tilesX - 2) * TILE_SIZE, groundY - i * TILE_SIZE)
            );
        }

        // === PLATAFORMA INTERMEDIA ===
        // A la izquierda de la torre, el jugador salta aquí
        // Debe estar a 5 tiles de distancia de la salida
        const platformY = groundY - 5 * TILE_SIZE; // 5 bloques arriba del suelo
        const platformX = 10 * TILE_SIZE; // Comienza en tile 10
        for (let i = 0; i < 4; i++) { // 4 tiles de ancho
            this.platforms.add(
                Platform.createPlatform(this, platformX + i * TILE_SIZE, platformY)
            );
        }

        // === PLATAFORMA DE SALIDA (superior izquierda) ===
        // A 5 tiles de distancia horizontal desde la plataforma intermedia
        const exitPlatformY = groundY - 6 * TILE_SIZE; // Más arriba
        const exitPlatformX = 0; // Pegada a la pared izquierda
        for (let i = 0; i < 5; i++) { // 3 tiles de ancho
            this.platforms.add(
                Platform.createPlatform(this, exitPlatformX + i * TILE_SIZE, exitPlatformY)
            );
        }

        // === PARED IZQUIERDA (para la zona de salida) ===
        this.platforms.add(
            Platform.createWall(this, 0, 0)
        );

    }

    /**
     * Crea las zonas de muerte del nivel
     */
    createDeathZones() {
        this.deathZones = [];

        // Zona de muerte por caída (debajo del hueco tiles 7-9)
        this.createFallZone(
            7 * TILE_SIZE,
            GAME_CONFIG.HEIGHT - TILE_SIZE / 2,
            3 * TILE_SIZE,
            TILE_SIZE
        );
    }

    /**
     * Define las zonas de transición del nivel
     */
    createTransitionZones() {
        this.transitionZones = [];

        // Salida hacia Level2 - parte superior izquierda
        const exitToLevel2 = TransitionZone.create(this, {
            id: "level1_exit_top_left",
            position: ZONE_POSITION.LEFT,
            offset: 1,  // 1 tile desde arriba
            size: 3,    // 3 tiles de alto
            targetScene: SCENES.LEVEL_2,
            targetZoneId: "level2_entry_right",
        });
        this.transitionZones.push(exitToLevel2);
    }
}
