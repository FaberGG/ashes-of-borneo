import {
    COLORS,
    TILE_SIZE,
    GAME_CONFIG,
    CAMERA_MODE,
    DEATH_CONFIG,
    DEATH_TYPE,
    DEBUG_CONFIG,
} from "../utils/constants.js";
import Player from "../entities/Player.js";
import Platform from "../objects/Platform.js";
import TransitionZone from "../objects/TransitionZone.js";
import InputManager from "../managers/InputManager.js";

/**
 * BaseLevelScene - Clase base para todas las escenas de nivel
 * Maneja la configuración común: mundo, cámara, colisiones, transiciones
 */
export default class BaseLevelScene extends Phaser.Scene {
    constructor(config) {
        super(config);

        // Configuración por defecto del nivel (puede ser sobrescrita)
        this.levelConfig = {
            width: GAME_CONFIG.WIDTH,
            height: GAME_CONFIG.HEIGHT,
            cameraMode: CAMERA_MODE.STATIC,
            backgroundColor: COLORS.BACKGROUND_FOREST,
        };
    }

    /**
     * Configura el nivel - llamar desde create() de la escena hija
     * @param {Object} data - Datos pasados desde otra escena
     * @param {Object} levelConfig - Configuración específica del nivel
     */
    initLevel(data = {}, levelConfig = {}) {
        // Merge configuración
        this.levelConfig = {...this.levelConfig, ...levelConfig};

        this.isTransitioning = false;
        this.transitionZones = [];
        this.deathZones = [];

        this.setupWorld();
        this.setupCamera();
        this.createPlatforms();
        this.createDeathZones();
        this.createTransitionZones();
        this.player = this.createPlayer(data.fromZone);
        this.inputManager = new InputManager(this);
        this.setupCollisions();
        this.setupDeathHandling();

        this.cameras.main.fadeIn(500);
    }

    /**
     * Configura el mundo físico según el tamaño del nivel
     */
    setupWorld() {
        const {width, height, backgroundColor} = this.levelConfig;

        this.physics.world.setBounds(0, 0, width, height);
        this.cameras.main.setBackgroundColor(backgroundColor);
    }

    /**
     * Configura la cámara según el modo del nivel
     */
    setupCamera() {
        const {width, height, cameraMode} = this.levelConfig;
        const camera = this.cameras.main;

        // Establecer límites de la cámara al tamaño del nivel
        camera.setBounds(0, 0, width, height);

        if (cameraMode === CAMERA_MODE.FOLLOW) {
            // La cámara seguirá al jugador (se configura después de crear el player)
            this.shouldFollowPlayer = true;
        } else {
            // Cámara estática centrada
            this.shouldFollowPlayer = false;
        }
    }

    /**
     * Configura la cámara para seguir al jugador
     * @param {Player} player - El jugador a seguir
     */
    setupCameraFollow(player) {
        if (this.shouldFollowPlayer && player) {
            const camera = this.cameras.main;

            // Seguir al jugador con un pequeño deadzone para suavidad
            camera.startFollow(player, true, 0.1, 0.1);

            // Deadzone: área donde el jugador puede moverse sin que la cámara se mueva
            camera.setDeadzone(GAME_CONFIG.WIDTH * 0.2, GAME_CONFIG.HEIGHT * 0.2);
        }
    }

    /**
     * Crea las plataformas del nivel
     * DEBE ser sobrescrito por las escenas hijas
     */
    createPlatforms() {
        this.platforms = this.physics.add.staticGroup();

        // Suelo por defecto - las escenas hijas pueden sobrescribir
        const tilesCount = Math.ceil(this.levelConfig.width / TILE_SIZE);
        for (let i = 0; i < tilesCount; i++) {
            const platform = Platform.create(
                this,
                i * TILE_SIZE,
                this.levelConfig.height - TILE_SIZE
            );
            this.platforms.add(platform);
        }
    }

    /**
     * Crea las zonas de transición del nivel
     * DEBE ser sobrescrito por las escenas hijas
     */
    createTransitionZones() {
        // Las escenas hijas definen sus propias zonas
        this.transitionZones = [];
    }

    /**
     * Crea el jugador en la posición correcta según de dónde viene
     * Soporta spawn point de debug para testing
     *
     * Prioridad de spawn:
     * 1. DEBUG_CONFIG.CUSTOM_SPAWN (si debug activo)
     * 2. fromZone (si viene de otra escena)
     * 3. levelConfig.defaultSpawnZone (zona de transición como spawn por defecto)
     * 4. levelConfig.spawnPoint (coordenadas personalizadas en tiles)
     * 5. Posición por defecto (tile 2, 3 tiles arriba del suelo)
     */
    createPlayer(fromZone) {
        let spawnX = TILE_SIZE * 2;
        let spawnY = this.levelConfig.height - TILE_SIZE * 3;

        // Debug: usar spawn point personalizado si está configurado
        if (DEBUG_CONFIG.ENABLED && DEBUG_CONFIG.CUSTOM_SPAWN) {
            spawnX = DEBUG_CONFIG.CUSTOM_SPAWN.x * TILE_SIZE;
            spawnY = DEBUG_CONFIG.CUSTOM_SPAWN.y * TILE_SIZE;
            console.log(`[DEBUG] Custom spawn: tile (${DEBUG_CONFIG.CUSTOM_SPAWN.x}, ${DEBUG_CONFIG.CUSTOM_SPAWN.y})`);
        } else if (fromZone) {
            // Si viene de otra escena, aparecer en la zona correspondiente
            const entryZone = this.transitionZones.find(z => z.id === fromZone);
            if (entryZone) {
                const spawn = entryZone.getSpawnPosition();
                spawnX = spawn.x;
                spawnY = spawn.y;
            }
        } else if (this.levelConfig.defaultSpawnZone) {
            // Usar una zona de transición como spawn por defecto
            const defaultZone = this.transitionZones.find(z => z.id === this.levelConfig.defaultSpawnZone);
            if (defaultZone) {
                const spawn = defaultZone.getSpawnPosition();
                spawnX = spawn.x;
                spawnY = spawn.y;
                console.log(`[SPAWN] Using zone "${this.levelConfig.defaultSpawnZone}" as default spawn`);
            }
        } else if (this.levelConfig.spawnPoint) {
            // Usar spawn point personalizado del nivel (en tiles)
            spawnX = this.levelConfig.spawnPoint.x * TILE_SIZE;
            spawnY = this.levelConfig.spawnPoint.y * TILE_SIZE;
        }

        // Guardar spawn point para respawn
        this.spawnPoint = {x: spawnX, y: spawnY};

        const player = new Player(this, spawnX, spawnY);

        // Configurar seguimiento de cámara después de crear el player
        this.setupCameraFollow(player);

        return player;
    }

    /**
     * Configura las colisiones
     */
    setupCollisions() {
        this.physics.add.collider(this.player, this.platforms);

        // Delay para evitar transición inmediata al aparecer
        this.time.delayedCall(500, () => {
            this.transitionZones.forEach(zone => {
                this.physics.add.overlap(this.player, zone, () => {
                    this.changeLevel(zone.targetScene, zone.targetZoneId);
                });
            });
        });
    }

    /**
     * Update base - las escenas hijas pueden extender
     */
    update() {
        if (!this.player || !this.inputManager) return;

        const cursors = this.inputManager.getCursors();
        this.player.update(cursors);

        if (this.inputManager.isRestartPressed()) {
            this.scene.restart();
        }
    }

    /**
     * Cambia a otra escena
     */
    changeLevel(targetScene, targetZoneId) {
        if (this.isTransitioning) return;
        this.isTransitioning = true;

        this.physics.pause();
        this.cameras.main.fadeOut(300);
        this.time.delayedCall(300, () => {
            this.scene.start(targetScene, {fromZone: targetZoneId});
        });
    }

    /**
     * Helper para obtener el tamaño del nivel actual
     */
    getLevelSize() {
        return {
            width: this.levelConfig.width,
            height: this.levelConfig.height,
        };
    }

    /**
     * Crea las zonas de muerte del nivel
     * PUEDE ser sobrescrito por las escenas hijas
     */
    createDeathZones() {
        this.deathZones = [];
    }

    /**
     * Crea una zona de muerte por caída (vacío)
     * @param {number} x - Posición X (en pixels)
     * @param {number} y - Posición Y (en pixels)
     * @param {number} width - Ancho (en pixels)
     * @param {number} height - Alto (en pixels)
     */
    createFallZone(x, y, width, height) {
        const zone = this.add.zone(x + width / 2, y + height / 2, width, height);
        this.physics.add.existing(zone, true);
        zone.deathType = DEATH_TYPE.FALL;
        this.deathZones.push(zone);

        // Debug visual
        if (this.physics.world.drawDebug) {
            const graphics = this.add.graphics();
            graphics.fillStyle(0xff0000, 0.3);
            graphics.fillRect(x, y, width, height);
        }

        return zone;
    }

    /**
     * Crea una zona de muerte por fuego
     */
    createBurnZone(x, y, width, height) {
        const zone = this.add.zone(x + width / 2, y + height / 2, width, height);
        this.physics.add.existing(zone, true);
        zone.deathType = DEATH_TYPE.BURN;
        this.deathZones.push(zone);

        // Debug visual
        if (this.physics.world.drawDebug) {
            const graphics = this.add.graphics();
            graphics.fillStyle(0xff6600, 0.3);
            graphics.fillRect(x, y, width, height);
        }

        return zone;
    }

    /**
     * Crea una zona de muerte por espinas
     */
    createSpikeZone(x, y, width, height) {
        const zone = this.add.zone(x + width / 2, y + height / 2, width, height);
        this.physics.add.existing(zone, true);
        zone.deathType = DEATH_TYPE.SPIKE;
        this.deathZones.push(zone);

        // Debug visual
        if (this.physics.world.drawDebug) {
            const graphics = this.add.graphics();
            graphics.fillStyle(0x00ff00, 0.3);
            graphics.fillRect(x, y, width, height);
        }

        return zone;
    }

    /**
     * Configura el manejo de muerte del jugador
     */
    setupDeathHandling() {
        // Escuchar evento de muerte del jugador
        this.events.on("playerDeath", (deathType) => {
            this.handlePlayerDeath(deathType);
        });

        // Configurar colisiones con zonas de muerte
        this.deathZones.forEach(zone => {
            this.physics.add.overlap(this.player, zone, () => {
                this.player.die(zone.deathType);
            });
        });
    }

    /**
     * Maneja la muerte del jugador
     */
    handlePlayerDeath(deathType) {
        // Respawnear después de un delay
        this.time.delayedCall(DEATH_CONFIG.RESPAWN_DELAY, () => {
            this.respawnPlayer();
        });
    }

    /**
     * Respawnea al jugador en el spawn point
     */
    respawnPlayer() {
        if (this.player && this.spawnPoint) {
            this.player.respawn(this.spawnPoint.x, this.spawnPoint.y);
        }
    }
}

