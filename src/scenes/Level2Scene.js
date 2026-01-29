import {
  SCENES,
  COLORS,
  GAME_CONFIG,
  CAMERA_MODE,
} from "../utils/constants.js";
import BaseLevelScene from "./BaseLevelScene.js";
import TransitionZone, { ZONE_POSITION } from "../objects/TransitionZone.js";

/**
 * Level2Scene - Segundo nivel (ejemplo con cámara que sigue al jugador)
 * Este nivel es más grande que la pantalla (2x ancho)
 */
export default class Level2Scene extends BaseLevelScene {
  constructor() {
    super({ key: SCENES.LEVEL_2 });
  }

  create(data = {}) {
    // Configuración del nivel: cámara follow, doble de ancho
    this.initLevel(data, {
      width: GAME_CONFIG.WIDTH * 2,  // Doble de ancho (requiere scroll)
      height: GAME_CONFIG.HEIGHT,
      cameraMode: CAMERA_MODE.FOLLOW,
      backgroundColor: COLORS.BACKGROUND_FOREST,
    });
  }

  /**
   * Define las zonas de transición del nivel
   */
  createTransitionZones() {
    this.transitionZones = [];

    // Entrada desde Level1 - pared izquierda (parte superior, coincide con salida de Level1)
    const entryFromLevel1 = TransitionZone.create(this, {
      id: "level2_entry_right",
      position: ZONE_POSITION.RIGHT ,
      offset: 1,  // Coincide con la salida de Level1
      size: 3,
      targetScene: SCENES.LEVEL_1,
      targetZoneId: "level1_exit_top_left",
    });
    this.transitionZones.push(entryFromLevel1);

    // Salida hacia Level3 - pared derecha (al final del nivel largo)
    const exitToLevel3 = TransitionZone.create(this, {
      id: "level2_exit_right",
      position: ZONE_POSITION.RIGHT,
      offset: 8,
      size: 3,
      targetScene: SCENES.LEVEL_3,
      targetZoneId: "level3_entry_left",
    });
    this.transitionZones.push(exitToLevel3);
  }
}
