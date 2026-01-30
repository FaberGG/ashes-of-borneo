import {PLAYER_CONFIG, ABILITIES, PLAYER_STATE, DEATH_CONFIG} from "../utils/constants.js";

/**
 * Player - Entidad del jugador (Orangután)
 * Maneja física, movimiento y habilidades
 */
export default class Player extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y) {
        // Inicializar con textura si existe, sino sin textura
        const textureKey = scene.textures.exists('monkey_run1') ? 'monkey_run1' : null;
        super(scene, x, y, textureKey);

        this.scene = scene;

        // Añadir al scene y físicas
        scene.add.existing(this);
        scene.physics.add.existing(this);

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

        // Dirección actual (para el flip)
        this.facingRight = true;

        // Configurar sprites y animaciones
        this.setupSprites();

        // Configurar propiedades físicas DESPUÉS de los sprites
        this.setupPhysics();
    }

    setupPhysics() {
        // Con setScale, el body se configura en coordenadas del sprite BASE (16x16)
        // La hitbox base es 12x14, el sprite base es 16x16
        const baseWidth = 16;
        const baseHeight = 16;
        const hitboxWidth = 12;
        const hitboxHeight = 14;

        // Configurar hitbox en coordenadas base
        this.body.setSize(hitboxWidth, hitboxHeight);

        // Centrar la hitbox en el sprite base
        const offsetX = (baseWidth - hitboxWidth) / 2;
        const offsetY = baseHeight - hitboxHeight;
        this.body.setOffset(offsetX, offsetY);

        // Propiedades físicas (escaladas)
        this.setCollideWorldBounds(true);
        this.setBounce(0);
        this.setDrag(400 * PLAYER_CONFIG.SCALE, 0);
        this.setMaxVelocity(300 * PLAYER_CONFIG.SCALE, 600 * PLAYER_CONFIG.SCALE);
    }

    setupSprites() {
        // Verificar si los sprites están cargados
        if (this.scene.textures.exists('monkey_run1')) {
            // Escalar el sprite (16px * 4 = 64px)
            this.setScale(PLAYER_CONFIG.SCALE);

            // Crear animación de correr si no existe
            if (!this.scene.anims.exists('monkey_run')) {
                this.scene.anims.create({
                    key: 'monkey_run',
                    frames: [
                        { key: 'monkey_run1' },
                        { key: 'monkey_run2' },
                        { key: 'monkey_run3' },
                    ],
                    frameRate: 10,
                    repeat: -1
                });
            }

            // Crear animación de idle (solo el primer frame estático)
            if (!this.scene.anims.exists('monkey_idle')) {
                this.scene.anims.create({
                    key: 'monkey_idle',
                    frames: [{ key: 'monkey_run1' }],
                    frameRate: 1,
                    repeat: 0
                });
            }

            // Crear animación de salto (segundo frame)
            if (!this.scene.anims.exists('monkey_jump')) {
                this.scene.anims.create({
                    key: 'monkey_jump',
                    frames: [{ key: 'monkey_run2' }],
                    frameRate: 1,
                    repeat: 0
                });
            }

            // Iniciar en idle
            this.play('monkey_idle');
        } else {
            // Fallback a placeholder si no hay sprites
            this.createPlaceholder();
        }

        // Crear placeholder para sleeping (aún no hay sprite)
        this.createSleepingPlaceholder();
    }

    createPlaceholder() {
        // Placeholder visual hasta tener sprites (cuadrado 16x16 escalado)
        const size = PLAYER_CONFIG.WIDTH;

        if (!this.scene.textures.exists("player_placeholder")) {
            const graphics = this.scene.add.graphics();

            // Fondo naranja (cuerpo)
            graphics.fillStyle(0xff6b35, 1);
            graphics.fillRect(0, 0, size, size);

            // Indicador de dirección (línea al frente)
            graphics.fillStyle(0x00ff00, 1);
            graphics.fillRect(size - 8, size / 2 - 4, 8, 8);

            // Crear textura del placeholder
            graphics.generateTexture("player_placeholder", size, size);
            graphics.destroy();
        }

        this.setTexture("player_placeholder");
        // No necesita escala porque el placeholder ya está al tamaño correcto
        this.setScale(1);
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
        // Ajustar Y para que el jugador aparezca ENCIMA del punto, no centrado
        // El sprite sleeping tiene escala 1 y tamaño 64x64, con origen en centro
        const adjustedY = y - PLAYER_CONFIG.HEIGHT / 2;

        // Mover a posición de spawn
        this.setPosition(x, adjustedY);
        this.setVelocity(0, 0);

        // Activar estado sleeping
        this.state = PLAYER_STATE.SLEEPING;
        this.isAlive = true;
        this.body.enable = true;
        this.alpha = 1;

        // Mostrar sprite sleeping y mantener escala
        this.setTexture("player_sleeping");
        this.setScale(1); // El placeholder sleeping ya está al tamaño correcto (64x64)

        // Reconfigurar física para el placeholder (tamaño completo, no escalado)
        this.body.setSize(PLAYER_CONFIG.HITBOX_WIDTH, PLAYER_CONFIG.HITBOX_HEIGHT);
        const offsetX = (PLAYER_CONFIG.WIDTH - PLAYER_CONFIG.HITBOX_WIDTH) / 2;
        const offsetY = PLAYER_CONFIG.HEIGHT - PLAYER_CONFIG.HITBOX_HEIGHT;
        this.body.setOffset(offsetX, offsetY);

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

        // Usar animación idle o placeholder
        if (this.scene.anims.exists('monkey_idle')) {
            this.setTexture('monkey_run1');
            this.setScale(PLAYER_CONFIG.SCALE); // Restaurar escala del sprite del mono
            this.play('monkey_idle');

            // Reconfigurar física para sprite escalado (coordenadas base 16x16)
            this.body.setSize(12, 14);
            this.body.setOffset(2, 2);
        } else {
            this.setTexture("player_placeholder");
            this.setScale(1);

            // Física para placeholder (ya está al tamaño correcto)
            this.body.setSize(PLAYER_CONFIG.HITBOX_WIDTH, PLAYER_CONFIG.HITBOX_HEIGHT);
            const offsetX = (PLAYER_CONFIG.WIDTH - PLAYER_CONFIG.HITBOX_WIDTH) / 2;
            const offsetY = PLAYER_CONFIG.HEIGHT - PLAYER_CONFIG.HITBOX_HEIGHT;
            this.body.setOffset(offsetX, offsetY);
        }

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

        const isMoving = cursors.left.isDown || cursors.right.isDown;

        if (cursors.left.isDown) {
            this.setVelocityX(-PLAYER_CONFIG.WALK_SPEED);
            this.setFlipX(true);
            this.facingRight = false;
        } else if (cursors.right.isDown) {
            this.setVelocityX(PLAYER_CONFIG.WALK_SPEED);
            this.setFlipX(false);
            this.facingRight = true;
        } else {
            // Dejar que el drag detenga al jugador
            if (this.isOnGround) {
                this.setVelocityX(0);
            }
        }

        // Actualizar animaciones
        this.updateAnimations(isMoving);
    }

    /**
     * Actualiza las animaciones según el estado del jugador
     */
    updateAnimations(isMoving) {
        // No cambiar animación si no hay animaciones cargadas
        if (!this.scene.anims.exists('monkey_run')) return;

        // En el aire - animación de salto
        if (!this.isOnGround) {
            if (this.anims.currentAnim?.key !== 'monkey_jump') {
                this.play('monkey_jump');
            }
        }
        // En el suelo moviéndose - animación de correr
        else if (isMoving) {
            if (this.anims.currentAnim?.key !== 'monkey_run') {
                this.play('monkey_run');
            }
        }
        // En el suelo quieto - animación idle
        else {
            if (this.anims.currentAnim?.key !== 'monkey_idle') {
                this.play('monkey_idle');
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
