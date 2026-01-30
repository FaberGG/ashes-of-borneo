import {GAME_CONFIG} from "../utils/constants.js";
import BootScene from "../scenes/BootScene.js";
import MenuScene from "../scenes/MenuScene.js";
import Level1Scene from "../scenes/Level1Scene.js";
import Level2Scene from "../scenes/Level2Scene.js";
import Level3Scene from "../scenes/Level3Scene.js";
import Level4Scene from "../scenes/Level4Scene.js";

/**
 * Configuración principal del juego Phaser
 */
const config = {
    type: Phaser.AUTO,
    // Resolución final (ancho fijo sin scroll) - ya escalada en constants.js
    width: GAME_CONFIG.WIDTH,
    height: GAME_CONFIG.HEIGHT,
    parent: "game-container",
    backgroundColor: "#1a4d2e",

    // Configuración de escala
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
    },

    // Configuración de física
    physics: {
        default: "arcade",
        arcade: {
            gravity: {y: 600 * GAME_CONFIG.SCALE},
            debug: true, // Activado para ver hitboxes (verde = cuerpo, amarillo = velocidad)
        },
    },

    // Configuración de renderizado para pixel art
    // pixelArt: true mantiene los sprites nítidos sin blur al escalar
    render: {
        pixelArt: true,
        antialias: false,
        roundPixels: true,
    },

    // Escenas del juego
    scene: [BootScene, MenuScene, Level1Scene, Level2Scene, Level3Scene, Level4Scene],
};

export default config;
