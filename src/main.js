import config from "./config/GameConfig.js";

/**
 * Punto de entrada principal del juego
 * Inicializa Phaser con la configuración
 */
window.addEventListener("load", () => {
    const game = new Phaser.Game(config);

    // Guardar referencia global para debugging (opcional)
    window.game = game;
});
