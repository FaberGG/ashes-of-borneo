import {PLAYER_CONFIG, ABILITIES, PLAYER_STATE, DEATH_CONFIG} from "../utils/constants.js";

/**
 * Player - Entidad del jugador (Orangután)
 * Maneja física, movimiento y habilidades
 */
export default class Player extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y) {
        super(scene, x, y);

        this.scene = scene;

        // Añadir al scene y físicas
        scene.add.existing(this);
        scene.physics.add.existing(this);

        // Configurar propiedades físicas
        this.setupPhysics();

        // Estado del jugador
        this.abilities = {
            doubleJump: false,
            dash: false,
            slowMotion: false,
        };

        this.jumpsAvailable = 1;
        this.isOnGround = false;
        this.isDashing = false;
        this.dashCooldownActive = false;
        this.slowMotionActive = false;

        // Estado del salto variable
        this.isJumping = false;
        this.jumpStartTime = 0;

        // Estado de vida del jugador
        this.state = PLAYER_STATE.IDLE;
        this.isAlive = true;

        // Crear representación visual temporal (placeholder)
        this.createPlaceholder();
        this.createSleepingPlaceholder();
    }

    setupPhysics() {
        // Configurar hitbox
        this.setSize(PLAYER_CONFIG.HITBOX_WIDTH, PLAYER_CONFIG.HITBOX_HEIGHT);
        this.setOffset(
            (PLAYER_CONFIG.WIDTH - PLAYER_CONFIG.HITBOX_WIDTH) / 2,
            PLAYER_CONFIG.HEIGHT - PLAYER_CONFIG.HITBOX_HEIGHT
        );

        // Propiedades físicas (escaladas)
        this.setCollideWorldBounds(true);
        this.setBounce(0);
        this.setDrag(400 * PLAYER_CONFIG.SCALE, 0);
        this.setMaxVelocity(300 * PLAYER_CONFIG.SCALE, 600 * PLAYER_CONFIG.SCALE);
    }

    createPlaceholder() {
        // Placeholder visual hasta tener sprites (cuadrado 16x16 escalado)
        const size = PLAYER_CONFIG.WIDTH; // 16 * SCALE = 64px (cuadrado)

        const graphics = this.scene.add.graphics();

        // Fondo naranja (cuerpo)
        graphics.fillStyle(0xff6b35, 1);
        graphics.fillRect(0, 0, size, size);

        // Indicador de dirección (línea al frente)
        graphics.fillStyle(0x00ff00, 1); // Verde para indicar "frente"
        graphics.fillRect(size - 8, size / 2 - 4, 8, 8);

        // Crear textura del placeholder
        graphics.generateTexture("player_placeholder", size, size);
        graphics.destroy();

        this.setTexture("player_placeholder");

        // Asegurar que el display size sea cuadrado
        this.setDisplaySize(size, size);
    }

    createSleepingPlaceholder() {
        // Placeholder para estado sleeping (color más oscuro con "Z")
        const size = PLAYER_CONFIG.WIDTH;

        if (!this.scene.textures.exists("player_sleeping")) {
            const graphics = this.scene.add.graphics();

            // Fondo naranja oscuro (dormido)
            graphics.fillStyle(0xcc5522, 1);
            graphics.fillRect(0, 0, size, size);

            // Indicador de "Z" (dormido)
            graphics.fillStyle(0xffffff, 1);
            graphics.fillRect(size / 2 - 8, size / 4, 16, 4);
            graphics.fillRect(size / 2, size / 4, 4, 12);
            graphics.fillRect(size / 2 - 8, size / 4 + 12, 16, 4);

            graphics.generateTexture("player_sleeping", size, size);
            graphics.destroy();
        }
    }

    /**
     * Mata al jugador
     * @param {string} deathType - Tipo de muerte (DEATH_TYPE)
     */
    die(deathType) {
        if (!this.isAlive) return;

        this.isAlive = false;
        this.state = PLAYER_STATE.DEAD;

        // Detener movimiento
        this.setVelocity(0, 0);
        this.body.enable = false;

        // Efecto visual de muerte (parpadeo)
        this.scene.tweens.add({
            targets: this,
            alpha: 0,
            duration: 100,
            yoyo: true,
            repeat: 2,
            onComplete: () => {
                // Emitir evento para que la escena maneje el respawn
                this.scene.events.emit("playerDeath", deathType);
            }
        });
    }

    /**
     * Respawnea al jugador en una posición
     * @param {number} x - Posición X
     * @param {number} y - Posición Y
     */
    respawn(x, y) {
        // Mover a posición de spawn
        this.setPosition(x, y);
        this.setVelocity(0, 0);

        // Activar estado sleeping
        this.state = PLAYER_STATE.SLEEPING;
        this.isAlive = true;
        this.body.enable = true;
        this.alpha = 1;

        // Mostrar sprite sleeping
        this.setTexture("player_sleeping");

        // Después de un tiempo, volver al estado normal
        this.scene.time.delayedCall(DEATH_CONFIG.SLEEP_DURATION, () => {
            this.wakeUp();
        });
    }

    /**
     * Despierta al jugador del estado sleeping
     */
    wakeUp() {
        this.state = PLAYER_STATE.IDLE;
        this.setTexture("player_placeholder");

        // Resetear saltos
        this.jumpsAvailable = this.abilities.doubleJump ? 2 : 1;
        this.isJumping = false;
    }

    update(cursors) {
        // No actualizar si está muerto o durmiendo
        if (!this.isAlive || this.state === PLAYER_STATE.SLEEPING) return;
        // Verificar si está en el suelo
        this.checkGroundStatus();

        // Movimiento horizontal
        this.handleHorizontalMovement(cursors);

        // Salto
        this.handleJump(cursors);

        // Habilidades
        if (this.abilities.dash) {
            this.handleDash(cursors);
        }

        if (this.abilities.slowMotion) {
            this.handleSlowMotion(cursors);
        }
    }

    checkGroundStatus() {
        const wasOnGround = this.isOnGround;
        this.isOnGround = this.body.touching.down;

        // Resetear saltos cuando toca el suelo
        if (this.isOnGround && !wasOnGround) {
            this.jumpsAvailable = this.abilities.doubleJump ? 2 : 1;
            this.isJumping = false; // Resetear estado de salto variable
        }
    }

    handleHorizontalMovement(cursors) {
        if (this.isDashing) return;

        if (cursors.left.isDown) {
            this.setVelocityX(-PLAYER_CONFIG.WALK_SPEED);
            this.setFlipX(true);
        } else if (cursors.right.isDown) {
            this.setVelocityX(PLAYER_CONFIG.WALK_SPEED);
            this.setFlipX(false);
        } else {
            // Dejar que el drag detenga al jugador
            if (this.isOnGround) {
                this.setVelocityX(0);
            }
        }
    }

    handleJump(cursors) {
        const jumpPressed = cursors.up.isDown || cursors.space.isDown;
        const jumpJustPressed = Phaser.Input.Keyboard.JustDown(cursors.up) ||
            Phaser.Input.Keyboard.JustDown(cursors.space);

        // Iniciar salto - SOLO si está en el suelo
        if (jumpJustPressed && this.isOnGround) {
            // Salto normal - iniciar con velocidad mínima
            this.setVelocityY(PLAYER_CONFIG.JUMP_VELOCITY_MIN);
            this.isJumping = true;
            this.jumpStartTime = this.scene.time.now;
            this.jumpsAvailable--;
        }

        // Doble salto - SOLO si tiene la habilidad y está en el aire
        if (jumpJustPressed && !this.isOnGround && this.abilities.doubleJump && this.jumpsAvailable > 0) {
            this.performDoubleJump(cursors);
            return;
        }

        // Mantener salto - aumentar altura mientras se mantiene presionado
        if (this.isJumping && jumpPressed) {
            const holdDuration = this.scene.time.now - this.jumpStartTime;

            if (holdDuration < PLAYER_CONFIG.JUMP_HOLD_TIME) {
                // Interpolar entre velocidad mínima y máxima según tiempo presionado
                const progress = holdDuration / PLAYER_CONFIG.JUMP_HOLD_TIME;
                const velocity = Phaser.Math.Linear(
                    PLAYER_CONFIG.JUMP_VELOCITY_MIN,
                    PLAYER_CONFIG.JUMP_VELOCITY_MAX,
                    progress
                );
                this.setVelocityY(velocity);
            } else {
                // Tiempo máximo alcanzado
                this.isJumping = false;
            }
        }

        // Soltar el botón - terminar el salto variable
        if (this.isJumping && !jumpPressed) {
            this.isJumping = false;
        }

        // Cancelar salto si empieza a caer (golpeó algo arriba)
        if (this.isJumping && this.body.velocity.y > 0) {
            this.isJumping = false;
        }
    }

    performDoubleJump(cursors) {
        // Doble salto con impulso horizontal (parabólico)
        this.setVelocityY(PLAYER_CONFIG.DOUBLE_JUMP_VELOCITY);

        // Dirección del doble salto
        if (cursors.left.isDown) {
            this.setVelocityX(-PLAYER_CONFIG.WALK_SPEED * 1.5);
        } else if (cursors.right.isDown) {
            this.setVelocityX(PLAYER_CONFIG.WALK_SPEED * 1.5);
        }

        this.jumpsAvailable--;
    }

    handleDash(cursors) {
        if (this.isDashing || this.dashCooldownActive) return;

        // Tecla Shift para dash
        if (cursors.shift.isDown) {
            this.performDash(cursors);
        }
    }

    performDash(cursors) {
        this.isDashing = true;
        this.dashCooldownActive = true;

        const currentVelX = this.body.velocity.x;
        const currentVelY = this.body.velocity.y;

        // Determinar dirección del dash
        if (cursors.down.isDown) {
            // Dash hacia abajo
            this.setVelocity(currentVelX, PLAYER_CONFIG.DASH_SPEED);
        } else {
            // Dash horizontal (mantiene dirección actual)
            const direction = this.flipX ? -1 : 1;
            this.setVelocityX(PLAYER_CONFIG.DASH_SPEED * direction);
        }

        // Terminar dash y conservar inercia
        this.scene.time.delayedCall(PLAYER_CONFIG.DASH_DURATION, () => {
            this.isDashing = false;
            // La inercia se conserva automáticamente con la física de Phaser
        });

        // Cooldown del dash
        this.scene.time.delayedCall(PLAYER_CONFIG.DASH_COOLDOWN, () => {
            this.dashCooldownActive = false;
        });
    }

    handleSlowMotion(cursors) {
        // Tecla Q para activar slow motion
        if (Phaser.Input.Keyboard.JustDown(cursors.q) && !this.slowMotionActive) {
            this.activateSlowMotion();
        }
    }

    activateSlowMotion() {
        this.slowMotionActive = true;

        // Ralentizar el tiempo del juego
        this.scene.physics.world.timeScale = 1 / PLAYER_CONFIG.SLOW_MO_FACTOR;
        this.scene.tweens.timeScale = PLAYER_CONFIG.SLOW_MO_FACTOR;

        // Desactivar después de la duración
        this.scene.time.delayedCall(
            PLAYER_CONFIG.SLOW_MO_DURATION * PLAYER_CONFIG.SLOW_MO_FACTOR,
            () => {
                this.deactivateSlowMotion();
            }
        );
    }

    deactivateSlowMotion() {
        this.scene.physics.world.timeScale = 1;
        this.scene.tweens.timeScale = 1;
        this.slowMotionActive = false;
    }

    unlockAbility(abilityName) {
        if (ABILITIES[abilityName.toUpperCase()]) {
            this.abilities[abilityName] = true;
            console.log(`Habilidad desbloqueada: ${abilityName}`);

            // Actualizar jumps disponibles si se desbloquea doble salto
            if (abilityName === ABILITIES.DOUBLE_JUMP && this.isOnGround) {
                this.jumpsAvailable = 2;
            }
        }
    }
}
