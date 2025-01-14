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
        this.weaponButtonBindings = {};


        this.unlockedWeapons = new Set([]);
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
                cost: 0,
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

        // this.currentWeapon.activate();
    }

    setupPane() {
        this.pane = new Pane();

        this.tabs = this.pane.addTab({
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

        this.deactivateBinding = this.tabs.pages[0].addButton({
            title: 'Deactivate'
        });


        this.deactivateBinding.on('click', () => {
            if (this.currentWeapon) {
                this.currentWeapon.deactivate();
            }
        })

        // this.weaponSelector = this.tabs.pages[0].addBinding(
        //   {
        //     weapon: 'hi'
        //   },
        //   'weapon',
        //   {
        //     options: this.getUnlockedWeaponsOptions(),
        //     label: 'Select Weapon'
        //   }
        // ).on('change', (ev) => {
        //   this.switchWeapon(ev.value);
        // })

        

        Object.entries(this.weaponTypes).forEach(([weaponKey, weaponData]) => {
              const button = this.tabs.pages[1].addButton({
                title: `${weaponData.displayName} ($${weaponData.cost})`
              }).on('click', () => {
                this.purchaseWeapon(weaponKey);
              });

              this.weaponButtonBindings[weaponKey] = button;
          });

        this.pane.containerElem_.addEventListener('click', (event) => {
          event.stopPropagation();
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

  switchWeapon(weaponType) {
    if (this.currentWeapon) {
      this.currentWeapon.deactivate();
    }
    
    const weaponConfig = this.weaponTypes[weaponType];
    this.currentWeapon = new weaponConfig.class(
      this.scene,
      this.RAPIER,
      this.world,
      this.camera,
      weaponConfig.modelPath,
      this.target,
    );


    this.currentWeapon.activate();
  }

    purchaseWeapon(weaponKey) {
        const weapon = this.weaponTypes[weaponKey];
        // const weapon = this.weaponTypes[weapon];
        if (this.money >= weapon.cost && !this.unlockedWeapons.has(weaponKey)) {
            console.log("purchase")
            this.money -= weapon.cost;



            this.tabs.pages[0].addButton({
              title: weapon.displayName
            }).on('click', () => {
              this.switchWeapon(weaponKey);
            });
        
          
            this.weaponButtonBindings[weaponKey].dispose();


      //   this.deactivateBinding = this.pane.addButton({
      //     title: 'Deactivate'
      // });


      // this.deactivateBinding.on('click', () => {
      //     if (this.currentWeapon) {
      //         this.currentWeapon.deactivate();
      //     }
      // })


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