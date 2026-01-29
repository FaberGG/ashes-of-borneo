import {
  SCENES,
  COLORS,
  GAME_CONFIG,
  CAMERA_MODE,
} from "../utils/constants.js";
import BaseLevelScene from "./BaseLevelScene.js";
import TransitionZone, { ZONE_POSITION } from "../objects/TransitionZone.js";

/**
 * Level3Scene - Tercer nivel (cámara estática)
 */
export default class Level3Scene extends BaseLevelScene {
  constructor() {
    super({ key: SCENES.LEVEL_3 });
  }

  create(data = {}) {
    // Configuración del nivel: cámara estática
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

    // Entrada desde Level2 - pared izquierda
    const entryFromLevel2 = TransitionZone.create(this, {
      id: "level3_entry_left",
      position: ZONE_POSITION.LEFT,
      offset: 8,
      size: 3,
      targetScene: SCENES.LEVEL_2,
      targetZoneId: "level2_exit_right",
    });
    this.transitionZones.push(entryFromLevel2);
  }
}
