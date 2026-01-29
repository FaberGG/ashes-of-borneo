/**
 * InputManager - Gestiona los controles del jugador
 * Centraliza la configuración de teclas
 */
export default class InputManager {
    constructor(scene) {
        this.scene = scene;
        this.cursors = null;

        this.setupControls();
    }

    setupControls() {
        // Controles por defecto de Phaser (flechas)
        this.cursors = this.scene.input.keyboard.createCursorKeys();

        // Añadir teclas adicionales
        this.cursors.space = this.scene.input.keyboard.addKey(
            Phaser.Input.Keyboard.KeyCodes.SPACE
        );
        this.cursors.shift = this.scene.input.keyboard.addKey(
            Phaser.Input.Keyboard.KeyCodes.SHIFT
        );
        this.cursors.q = this.scene.input.keyboard.addKey(
            Phaser.Input.Keyboard.KeyCodes.Q
        );

        // Tecla de reinicio (R)
        this.cursors.r = this.scene.input.keyboard.addKey(
            Phaser.Input.Keyboard.KeyCodes.R
        );

        // Tecla de pausa (ESC o P)
        this.cursors.esc = this.scene.input.keyboard.addKey(
            Phaser.Input.Keyboard.KeyCodes.ESC
        );
        this.cursors.p = this.scene.input.keyboard.addKey(
            Phaser.Input.Keyboard.KeyCodes.P
        );
    }

    getCursors() {
        return this.cursors;
    }

    isJumpPressed() {
        return (
            Phaser.Input.Keyboard.JustDown(this.cursors.up) ||
            Phaser.Input.Keyboard.JustDown(this.cursors.space)
        );
    }

    isDashPressed() {
        return this.cursors.shift.isDown;
    }

    isSlowMotionPressed() {
        return Phaser.Input.Keyboard.JustDown(this.cursors.q);
    }

    isRestartPressed() {
        return Phaser.Input.Keyboard.JustDown(this.cursors.r);
    }

    isPausePressed() {
        return (
            Phaser.Input.Keyboard.JustDown(this.cursors.esc) ||
            Phaser.Input.Keyboard.JustDown(this.cursors.p)
        );
    }

    destroy() {
        // Limpiar listeners si es necesario
        if (this.cursors) {
            // Phaser maneja esto automáticamente al cambiar de escena
        }
    }
}
