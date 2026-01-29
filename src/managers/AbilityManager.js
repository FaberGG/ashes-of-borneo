import {ABILITIES} from "../utils/constants.js";

/**
 * AbilityManager - Gestiona las habilidades del jugador
 * Centraliza la lógica de habilidades
 */
export default class AbilityManager {
    constructor(scene, player) {
        this.scene = scene;
        this.player = player;

        // Cargar habilidades guardadas del registro
        this.loadAbilities();
    }

    loadAbilities() {
        const savedAbilities = this.scene.registry.get("abilities");

        if (savedAbilities) {
            // Aplicar habilidades guardadas al jugador
            Object.keys(savedAbilities).forEach((ability) => {
                if (savedAbilities[ability]) {
                    this.player.unlockAbility(ability);
                }
            });
        }
    }

    hasAbility(abilityType) {
        return this.player.abilities[abilityType] || false;
    }

    unlockAbility(abilityType) {
        this.player.unlockAbility(abilityType);
    }

    resetAbilities() {
        this.player.abilities = {
            doubleJump: false,
            dash: false,
            slowMotion: false,
        };

        this.scene.registry.set("abilities", {
            doubleJump: false,
            dash: false,
            slowMotion: false,
        });
    }

    getAbilityStatus() {
        return {...this.player.abilities};
    }
}
