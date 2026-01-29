import { PLAYER_CONFIG, ABILITIES } from "../utils/constants.js";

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

    // Crear representación visual temporal (placeholder)
    this.createPlaceholder();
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
    // Placeholder visual hasta tener sprites
    const graphics = this.scene.add.graphics();
    graphics.fillStyle(0xff6b35, 1);
    graphics.fillRect(
      -PLAYER_CONFIG.WIDTH / 2,
      -PLAYER_CONFIG.HEIGHT / 2,
      PLAYER_CONFIG.WIDTH,
      PLAYER_CONFIG.HEIGHT
    );

    // Crear textura del placeholder
    graphics.generateTexture(
      "player_placeholder",
      PLAYER_CONFIG.WIDTH,
      PLAYER_CONFIG.HEIGHT
    );
    graphics.destroy();

    this.setTexture("player_placeholder");
  }

  update(cursors) {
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
    // Detectar presión de salto (JustDown para evitar saltos repetidos)
    if (
      Phaser.Input.Keyboard.JustDown(cursors.up) ||
      Phaser.Input.Keyboard.JustDown(cursors.space)
    ) {
      if (this.jumpsAvailable > 0) {
        // Doble salto con movimiento horizontal
        if (!this.isOnGround && this.abilities.doubleJump) {
          this.performDoubleJump(cursors);
        } else {
          // Salto normal
          this.setVelocityY(PLAYER_CONFIG.JUMP_VELOCITY);
          this.jumpsAvailable--;
        }
      }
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
