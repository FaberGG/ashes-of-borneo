import {SCENES, COLORS, DEBUG_CONFIG} from "../utils/constants.js";

/**
 * MenuScene - Pantalla de inicio del juego
 * Muestra título y botón de inicio
 */
export default class MenuScene extends Phaser.Scene {
    constructor() {
        super({key: SCENES.MENU});
    }

    create() {
        // Debug: saltar menú e ir directo al nivel configurado
        if (DEBUG_CONFIG.ENABLED && DEBUG_CONFIG.SKIP_MENU && DEBUG_CONFIG.START_SCENE) {
            console.log(`[DEBUG] Saltando menú, iniciando: ${DEBUG_CONFIG.START_SCENE}`);
            this.scene.start(DEBUG_CONFIG.START_SCENE);
            return;
        }

        const {width, height} = this.cameras.main;

        // Fondo
        this.add
            .rectangle(0, 0, width, height, COLORS.BACKGROUND_FOREST)
            .setOrigin(0);

        // Título del juego (texto grande legible)
        this.add
            .text(width / 2, height * 0.3, "ORANGUTÁN\nESCAPE", {
                fontSize: "64px",
                fill: "#ffffff",
                fontFamily: "Arial",
                align: "center",
                fontStyle: "bold",
            })
            .setOrigin(0.5);

        // Subtítulo
        this.add
            .text(width / 2, height * 0.5, "Bosque de Borneo", {
                fontSize: "24px",
                fill: "#aaaaaa",
                fontFamily: "Arial",
            })
            .setOrigin(0.5);

        // Botón de inicio
        this.createStartButton();

        // Instrucciones básicas
        this.add
            .text(width / 2, height * 0.85, "Flechas: Mover | Espacio: Saltar", {
                fontSize: "20px",
                fill: "#cccccc",
                fontFamily: "Arial",
            })
            .setOrigin(0.5);
    }

    createStartButton() {
        const {width, height} = this.cameras.main;
        const buttonX = width / 2;
        const buttonY = height * 0.65;

        // Botón visual (escalado)
        const button = this.add
            .rectangle(buttonX, buttonY, 240, 80, 0xff6b35)
            .setInteractive({useHandCursor: true});

        const buttonText = this.add
            .text(buttonX, buttonY, "EMPEZAR", {
                fontSize: "28px",
                fill: "#ffffff",
                fontFamily: "Arial",
                fontStyle: "bold",
            })
            .setOrigin(0.5);

        // Efectos hover
        button.on("pointerover", () => {
            button.setFillStyle(0xff8c5a);
        });

        button.on("pointerout", () => {
            button.setFillStyle(0xff6b35);
        });

        // Clic para iniciar
        button.on("pointerdown", () => {
            button.setFillStyle(0xcc5530);
            this.startGame();
        });

        // También permitir inicio con tecla Enter o Espacio
        this.input.keyboard.on("keydown-ENTER", this.startGame, this);
        this.input.keyboard.on("keydown-SPACE", this.startGame, this);
    }

    startGame() {
        // Evitar múltiples clics
        this.input.keyboard.off("keydown-ENTER", this.startGame, this);
        this.input.keyboard.off("keydown-SPACE", this.startGame, this);

        // Determinar nivel inicial
        const startScene = (DEBUG_CONFIG.ENABLED && DEBUG_CONFIG.START_SCENE)
            ? DEBUG_CONFIG.START_SCENE
            : SCENES.LEVEL_1;

        // Transición al nivel
        this.cameras.main.fade(300, 0, 0, 0);
        this.time.delayedCall(300, () => {
            this.scene.start(startScene);
        });
    }
}
