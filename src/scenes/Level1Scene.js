import {
  SCENES,
  COLORS,
  GAME_CONFIG,
  CAMERA_MODE,
} from "../utils/constants.js";
import BaseLevelScene from "./BaseLevelScene.js";
import TransitionZone, { ZONE_POSITION } from "../objects/TransitionZone.js";

/**
 * Level1Scene - Primer nivel jugable (cámara estática)
 */
export default class Level1Scene extends BaseLevelScene {
  constructor() {
    super({ key: SCENES.LEVEL_1 });
  }

  create(data = {}) {
    // Configuración del nivel: cámara estática, tamaño de pantalla
    this.initLevel(data, {
      width: GAME_CONFIG.WIDTH,
      height: GAME_CONFIG.HEIGHT,
      cameraMode: CAMERA_MODE.STATIC,
      backgroundColor: COLORS.BACKGROUND_FOREST,
    });
  }

  /**
   * Define las zonas de transición del nivel
   */
  createTransitionZones() {
    this.transitionZones = [];

    // Salida hacia Level2 - pared derecha
    const exitToLevel2 = TransitionZone.create(this, {
      id: "level1_exit_right",
      position: ZONE_POSITION.RIGHT,
      offset: 8,
      size: 3,
      targetScene: SCENES.LEVEL_2,
      targetZoneId: "level2_entry_left",
    });
    this.transitionZones.push(exitToLevel2);
  }
}
