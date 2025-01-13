import { Pane } from 'tweakpane';
import { Weapon } from './weapons/Weapon';
import * as THREE from 'three';

/** connects the weapon selection interface with the weapon class
 * 
 * collisions are handled by the weapon class
 * 
 * 
 * 
 */

class WeaponManager {
    constructor(scene, RAPIER, world, camera, target) {
        this.scene = scene;
        this.RAPIER = RAPIER;
        this.world = world;
        this.camera = camera;
        this.currentWeapon = null;
        this.target = target;


        this.unlockedWeapons = new Set(['missile']);
        this.money = 0;
        this.weaponTypes = {
            missile: {
                class: Weapon,
                displayName: 'Missile',
                modelPath: './models/nuke.glb',
                cost: 0,
                params: {}
            },
            baseballBat: {
                class: Weapon,
                displayName: 'Baseball Bat',
                modelPath: './models/baseball.glb',
                cost: 400,
                params: {}
            },
            anvil: {
                class: Weapon,
                displayName: 'Anvil',
                modelPath: './models/anvil.glb',
                cost: 800,
                params: {}
            }
        }

        this.setupPane();
    }

    setupPane() {
        this.pane = new Pane();

        const tabs = this.pane.addTab({
            pages: [
                {title: 'Loadout'},
                {title: 'Shop'}
            ]
        })

        this.moneyBinding = this.pane.addBinding(
            {balance: this.money},
            'balance', {
                readonly: true
            }
        )
        this.weaponSelector = tabs.pages[0].addBinding(
            {
              weapon: Array.from(this.unlockedWeapons)[0]
            },
            'weapon',
            {
              options: this.getUnlockedWeaponsOptions(),
              label: 'Select Weapon'
            }
          ).on('change', (ev) => {
            this.switchWeapon(ev.value);
          })
        

        Object.entries(this.weaponTypes).forEach(([weaponKey, weaponData]) => {
            if (weaponKey !== 'missile') {  // Skip the free weapon
              tabs.pages[1].addButton({
                title: `${weaponData.displayName} ($${weaponData.cost})`
              }).on('click', () => {
                this.purchaseWeapon(weaponKey);
              });
            }
          });

    }


  getUnlockedWeaponsOptions() {
    return Object.fromEntries(
      Array.from(this.unlockedWeapons).map(key => [
        this.weaponTypes[key].displayName,
        key
      ])
    );
  }

//   switchWeapon(weaponType) {
//     if (this.currentWeapon) {
//       this.currentWeapon.deactivate();
//     }
    
//     const weaponConfig = this.weaponTypes[weaponType];
//     this.currentWeapon = new weaponConfig.class(
//       this.scene,
//       this.RAPIER,
//       this.world,
//       this.camera
//     );
    
//     this.currentWeapon.loadModel(weaponConfig.modelPath, {
//       rotation: { w: 0.1, x: 0.0, y: 0.0, z: 0.4 }
//     });

//     this.currentWeapon.activate();
//   }

    purchaseWeapon(weaponKey) {
        const weapon = this.weaponTypes[weaponKey];
        // const weapon = this.weaponTypes[weapon];
        if (this.money >= weapon.cost && !this.unlockedWeapons.has(weaponKey)) {
            console.log("purchase")
            this.money -= weapon.cost;


            this.unlockedWeapons.add(weaponKey);



        //     // this.switchWeapon(weapon);
        }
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

export { WeaponManager };