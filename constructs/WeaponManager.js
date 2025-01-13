import { Pane } from 'tweakpane';
import { Weapon } from './weapons/Weapon';
import * as THREE from 'three';

class WeaponManager {
    constructor(scene, RAPIER, world, camera) {
        this.scene = scene;
        this.RAPIER = RAPIER;
        this.world = world;
        this.camera = camera;
        this.currentWeapon = null;
        this.weaponTypes = {
            missile: {
                class: Weapon,
                modelPath: './models/nuke.glb',
                params: {}
            }
        }

        this.setupPane();
    }

    setupPane() {
        this.pane = new Pane();

        const weapons = Object.keys(this.weaponTypes);
        pane.addBinding({ weapon: weapons[0] }, 'weapon', {
            options: weapons.reduce((acc, weapon) => {
                acc[weapon] = weapon;
                return acc;
            }, {})
        }).on('change', (ev) => {
            this.switchWeapon(ev.value);
        });
    }

    switchWeapon(weapon) {
        if (this.currentWeapon) {
            this.currentWeapon.deactivate();
        }

        this.currentWeapon = new this.weaponTypes[weapon].class(this.scene, this.RAPIER, this.world, this.camera);
        this.currentWeapon.loadModel(this.weaponTypes[weapon].modelPath, this.weaponTypes[weapon].params);
    }

    setTarget(target) {
        this.target = target;
        if (this.currentWeapon) {
            this.currentWeapon.setTarget(target);
        }
    }

    update() {
        if (this.currentWeapon) {
            this.currentWeapon.update();
        }
    }
}