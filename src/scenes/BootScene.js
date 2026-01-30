import {SCENES} from "../utils/constants.js";

/**
 * BootScene - Escena de inicialización
 * Carga assets iniciales y configuraciones
 */
export default class BootScene extends Phaser.Scene {
    constructor() {
        super({key: SCENES.BOOT});
    }

    preload() {
        // Mostrar texto de carga
        this.createLoadingText();

        // Cargar tilesets
        this.load.image('floor1', 'assets/tileset/floor1.png');
        this.load.image('floor2', 'assets/tileset/floor2.png');

        // Cargar sprites del jugador (mono)
        this.load.image('monkey_run1', 'assets/sprites/monkey/monkeyrun1.png');
        this.load.image('monkey_run2', 'assets/sprites/monkey/monkeyrun2.png');
        this.load.image('monkey_run3', 'assets/sprites/monkey/monkeyrun3.png');

        // Cargar sprites de espinas
        this.load.image('spikes1', 'assets/sprites/leaves/spikes1.png');
        this.load.image('spikes2', 'assets/sprites/leaves/spikes2.png');
        this.load.image('spikes3', 'assets/sprites/leaves/spikes3.png');

        // Cargar fondos
        this.load.image('bg_scene1', 'assets/background/scene1bg.png');
    }

    createLoadingText() {
        const centerX = this.cameras.main.width / 2;
        const centerY = this.cameras.main.height / 2;

        this.add
            .text(centerX, centerY, "Cargando...", {
                fontSize: "8px",
                fill: "#ffffff",
                fontFamily: "Arial",
            })
            .setOrigin(0.5);
    }

    create() {
        // Configuración de datos globales del juego
        this.registry.set("abilities", {
            doubleJump: false,
            dash: false,
            slowMotion: false,
        });

        this.registry.set("currentLevel", 1);

        // Transición a la pantalla de menú
        this.time.delayedCall(500, () => {
            this.scene.start(SCENES.MENU);
        });
    }
}
