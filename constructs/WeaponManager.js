import { Pane } from 'tweakpane';
import { Weapon } from './weapons/Weapon';
import * as THREE from 'three';
import * as TweakpaneFileImportPlugin from 'tweakpane-plugin-file-import';
// For Node.js environment
// import fetch from 'node-fetch';  // or const fetch = require('node-fetch');
// import { JSDOM } from 'jsdom';   // or const { JSDOM } = require('jsdom');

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

        this.XParams = {user: "@ifnneedtechhelp"}
        this.fileParams = {file: ''}


        this.unlockedWeapons = new Set([]);
        this.money = {balance: 0};
        this.weaponTypes = {
            missile: {
                class: Weapon,
                displayName: 'Missile',
                modelPath: `${import.meta.env.BASE_URL}models/nuke.glb`,
                cost: 0,
                params: {
                  launchVelocity: 300,
                  rewardAmount: 9,
                  soundPath: `${import.meta.env.BASE_URL}sounds/tnt.mp3`

                }
            },

            anvil: {
                class: Weapon,
                displayName: 'Anvil',
                modelPath: `${import.meta.env.BASE_URL}models/anvil.glb`,
                cost: 100,
                params: {
                  launchVelocity: 100,
                  rewardAmount: 99,
                  soundPath: `${import.meta.env.BASE_URL}sounds/anvil.mp3`

                }
            },
            baseballBat: {
              class: Weapon,
              displayName: 'Baseball Bat',
              modelPath: `${import.meta.env.BASE_URL}models/baseball.glb`,
              cost: 1000,
              params: {
                launchVelocity: 250,
                rewardAmount: 199,
                soundPath: `${import.meta.env.BASE_URL}sounds/baseball.mp3`,
                scale: {
                  x: 4,
                  y: 2,
                  z: 4
                },
                angVel: {
                  x: 0,
                  y: 0,
                  z: 50,
                }
              }
          }
        }

        this.setupPane();

        // this.currentWeapon.activate();
    }

    setupPane() {
        this.pane = new Pane();
        this.pane.registerPlugin(TweakpaneFileImportPlugin);

        this.tabs = this.pane.addTab({
            pages: [
                {title: 'Loadout'},
                {title: 'Shop'}
            ]
        })

        this.moneyBinding = this.pane.addBinding(
            this.money,
            'balance', {
                readonly: true
            }
        )

        

        this.skinsFolder = this.tabs.pages[1].addFolder({title: "Skins"})

        this.skinsFolder.addBinding(this.fileParams, 'file', {
          view: 'file-input',
					invalidFiletypeMessage: "We can't accept those filetypes! Only (.png, .jpeg)",
					lineCount: 3,
					filetypes: ['.png', '.jpeg'],
        })

        this.reskin = this.skinsFolder.addButton({title: "Reskin"})

        this.reskin.on('click', () => {
            this.reSkinAvatar();
        })

        this.weaponsFolder = this.tabs.pages[1].addFolder({title: "Weapons"})

        // this.XBinding = this.tabs.pages[1].addButton({
        //   title: "Dirty X User Skin ($0)"
        // })

        // this.XBinding.on('click', () => {
        //   if (this.money.balance >= 0) {
        //       this.XBinding.dispose();
        //   }

        //   this.XBindingLoad = this.tabs.pages[0].addBinding(this.XParams, 'user')
        //   this.XBindingSubmit = this.tabs.pages[0].addButton({title: "Reskin"})

        //   this.XBindingSubmit.on('click', () => {
        //       this.grabXPic(this.XParams.user);
        //   })

        // })




        this.deactivateBinding = this.tabs.pages[0].addButton({
            title: 'Deactivate'
        });


        this.deactivateBinding.on('click', () => {
            if (this.currentWeapon) {
                this.currentWeapon.deactivate();
            }
        })

        

        Object.entries(this.weaponTypes).forEach(([weaponKey, weaponData]) => {
              const button = this.weaponsFolder.addButton({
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

    reSkinAvatar() {
      console.log("hitting")
      if (this.fileParams.file == '') return;

      console.log(this.fileParams.file)

      const objectUrl = URL.createObjectURL(this.fileParams.file);

      const textureLoader = new THREE.TextureLoader();
      const texture = textureLoader.load(
        objectUrl,
        (texture) => {

            this.target.head.mesh.material.map = texture;
            this.target.head.mesh.material.needsUpdate = true;
            this.target.head.mesh.material.color = null;

            this.target.body.mesh.material.map = texture;
            this.target.body.mesh.material.needsUpdate = true;
            this.target.body.mesh.material.color = null;

            this.target.leftArm.mesh.material.map = texture;
            this.target.leftArm.mesh.material.needsUpdate = true;
            this.target.leftArm.mesh.material.color = null;

            this.target.rightArm.mesh.material.map = texture;
            this.target.rightArm.mesh.material.needsUpdate = true;
            this.target.rightArm.mesh.material.color = null;

            this.target.leftLeg.mesh.material.map = texture;
            this.target.leftLeg.mesh.material.needsUpdate = true;
            this.target.leftLeg.mesh.material.color = null;

            this.target.rightLeg.mesh.material.map = texture;
            this.target.rightLeg.mesh.material.needsUpdate = true;
            this.target.rightLeg.mesh.material.color = null;
            
            // Clean up the object URL after the texture is loaded
            URL.revokeObjectURL(objectUrl);
        },
        undefined, // Progress callback (optional)
        (error) => {
            // Error callback
            console.error('Error loading texture:', error);
            URL.revokeObjectURL(objectUrl);
        }
    );

    }

  //   grabXPic(handle){
  //     const path = 'https://nitter.poast.org/' + handle;
  //     const payload = this.getProfileImageFromUrl(path)
  //     console.log("we did it")

  //   }

  //   async getProfileImageFromUrl(url) {
  //     try {
  //         const response = await fetch(url);
  //         const html = await response.text();
          
  //         // Create a DOM parser
  //         const parser = new DOMParser();
  //         const doc = parser.parseFromString(html, 'text/html');
          
  //         // Find the elements
  //         const bannerDiv = doc.querySelector('.profile-banner');
  //         if (!bannerDiv) {
  //             throw new Error("Could not find div with class 'profile-banner'");
  //         }
          
  //         const aTag = bannerDiv.querySelector('a');
  //         if (!aTag) {
  //             throw new Error("Could not find <a> tag within the banner div");
  //         }
  //         console.log(aTag);
  //         const href = aTag.getAttribute('href');
  //         const imgTag = aTag.querySelector('img');
  //         const src = imgTag ? imgTag.getAttribute('src') : null;
          
  //         return { href, src };
  //     } catch (error) {
  //         console.error('Error:', error);
  //         return { href: null, src: null };
  //     }
  // }

  


  async switchWeapon(weaponType) {
    if (this.currentWeapon) {
      this.currentWeapon.deactivate();
    }
    
    const weaponConfig = this.weaponTypes[weaponType];
    this.currentWeapon = new weaponConfig.class(
      this.scene,
      this.RAPIER,
      this.world,
      this.camera,
      this.target,
      weaponConfig.params
    );

    await this.currentWeapon.loadModel(weaponConfig.modelPath)

    this.currentWeapon.activate();
  }

    purchaseWeapon(weaponKey) {
        const weapon = this.weaponTypes[weaponKey];
        // const weapon = this.weaponTypes[weapon];
        if (this.money.balance >= weapon.cost && !this.unlockedWeapons.has(weaponKey)) {
            console.log("purchase")
            this.money.balance -= weapon.cost;


            this.tabs.pages[0].addButton({
              title: weapon.displayName
            }).on('click', () => {
              this.switchWeapon(weaponKey);
            });
        
        
            this.weaponButtonBindings[weaponKey].dispose();
        }
    }

    setTarget(target) {
        this.target = target;
        if (this.currentWeapon) {
            this.currentWeapon.setTarget(target);
        }
    }

    handleCollision() {
      if (this.currentWeapon.isLaunched){ 
        this.money.balance += this.currentWeapon.rewardAmount;
      }
      this.currentWeapon.explode();
      
    }

    update() {
        if (this.currentWeapon) {
            this.currentWeapon.update();
        }
    }
}

export { WeaponManager };
