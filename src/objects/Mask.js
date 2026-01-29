import {TILE_SIZE, COLORS, ABILITIES} from "../utils/constants.js";

/**
 * Mask - Máscara que desbloquea habilidades
 * Representa los power-ups del juego
 */
export default class Mask extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y, abilityType) {
        super(scene, x, y);

        this.scene = scene;
        this.abilityType = abilityType;

        // Añadir al scene y físicas
        scene.add.existing(this);
        scene.physics.add.existing(this);

        // Configurar propiedades
        this.setupMask();

        // Crear representación visual temporal
        this.createPlaceholder();

        // Animación de flotación
        this.createFloatingAnimation();
    }

    setupMask() {
        this.setSize(TILE_SIZE, TILE_SIZE);
        this.body.setAllowGravity(false);
        this.setImmovable(true);
    }

    createPlaceholder() {
        // Color según tipo de habilidad
        let color;
        switch (this.abilityType) {
            case ABILITIES.DOUBLE_JUMP:
                color = COLORS.MASK_DOUBLE_JUMP;
                break;
            case ABILITIES.DASH:
                color = COLORS.MASK_DASH;
                break;
            case ABILITIES.SLOW_MOTION:
                color = COLORS.MASK_SLOW_MO;
                break;
            default:
                color = 0xffffff;
        }

        // Placeholder visual hasta tener sprites
        const graphics = this.scene.add.graphics();

        // Forma de máscara (rectángulo con bordes)
        graphics.fillStyle(color, 1);
        graphics.fillRect(0, 0, TILE_SIZE, TILE_SIZE);

        // Borde
        graphics.lineStyle(2, 0xffffff, 1);
        graphics.strokeRect(0, 0, TILE_SIZE, TILE_SIZE);

        // Detalles (3 líneas verticales simulando plumas)
        graphics.lineStyle(1, 0xffffff, 0.8);
        graphics.lineBetween(
            TILE_SIZE * 0.25,
            TILE_SIZE * 0.8,
            TILE_SIZE * 0.25,
            TILE_SIZE * 0.4
        );
        graphics.lineBetween(
            TILE_SIZE * 0.5,
            TILE_SIZE * 0.8,
            TILE_SIZE * 0.5,
            TILE_SIZE * 0.3
        );
        graphics.lineBetween(
            TILE_SIZE * 0.75,
            TILE_SIZE * 0.8,
            TILE_SIZE * 0.75,
            TILE_SIZE * 0.4
        );

        // Crear textura
        const key = `mask_${this.abilityType}`;
        if (!this.scene.textures.exists(key)) {
            graphics.generateTexture(key, TILE_SIZE, TILE_SIZE);
        }
        graphics.destroy();

        this.setTexture(key);
    }

    createFloatingAnimation() {
        // Animación de flotación suave
        this.scene.tweens.add({
            targets: this,
            y: this.y - 4,
            duration: 1000,
            yoyo: true,
            repeat: -1,
            ease: "Sine.easeInOut",
        });

        // Rotación suave
        this.scene.tweens.add({
            targets: this,
            angle: 10,
            duration: 2000,
            yoyo: true,
            repeat: -1,
            ease: "Sine.easeInOut",
        });
    }

    collect(player) {
        // Desbloquear habilidad en el jugador
        player.unlockAbility(this.abilityType);

        // Guardar en el registro global
        const abilities = this.scene.registry.get("abilities");
        abilities[this.abilityType] = true;
        this.scene.registry.set("abilities", abilities);

        // Efecto visual de recolección
        this.scene.tweens.add({
            targets: this,
            alpha: 0,
            scale: 1.5,
            duration: 300,
            ease: "Power2",
            onComplete: () => {
                this.destroy();
            },
        });

        // Mostrar mensaje de habilidad desbloqueada
        this.showUnlockMessage();
    }

    showUnlockMessage() {
        const {width, height} = this.scene.cameras.main;

        let message = "";
        switch (this.abilityType) {
            case ABILITIES.DOUBLE_JUMP:
                message = "Doble Salto Desbloqueado!\n(Flecha + Espacio en el aire)";
                break;
            case ABILITIES.DASH:
                message = "Dash Desbloqueado!\n(Shift)";
                break;
            case ABILITIES.SLOW_MOTION:
                message = "Cámara Lenta Desbloqueada!\n(Q)";
                break;
        }

        const text = this.scene.add
            .text(width / 2, height / 2, message, {
                fontSize: "6px",
                fill: "#ffffff",
                fontFamily: "Arial",
                align: "center",
                backgroundColor: "#000000",
                padding: {x: 8, y: 4},
            })
            .setOrigin(0.5)
            .setScrollFactor(0)
            .setDepth(100);

        // Desvanecer mensaje
        this.scene.time.delayedCall(2000, () => {
            this.scene.tweens.add({
                targets: text,
                alpha: 0,
                duration: 500,
                onComplete: () => text.destroy(),
            });
        });
    }

    /**
     * Método de fábrica para crear máscaras
     */
    static create(scene, x, y, abilityType) {
        return new Mask(scene, x, y, abilityType);
    }
}
