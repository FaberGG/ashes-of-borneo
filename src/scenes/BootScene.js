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
        // Aquí se cargarían los assets cuando estén disponibles
        // Por ahora, solo mostramos un texto de carga
        this.createLoadingText();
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
