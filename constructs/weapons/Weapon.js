import * as THREE from 'three';
import RAPIER from '@dimforge/rapier3d-compat';
import { Pane } from 'tweakpane';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const sceneMiddle = new THREE.Vector3(0, 0, 0);


class Weapon {
    constructor(scene, RAPIER, world, camera) {
        this.model = null;
        this.scene = scene;
        this.RAPIER = RAPIER;
        this.camera = camera;
        this.world = world;
        this.rigidBody = null;
        this.active = false;
        this.cost = 0;
        this.rewardAmount = 0;
    }

    loadModel(path, loadParams){
        const loader = new GLTFLoader();
    
        loader.load(path, (gltf) => {
            this.model = gltf.scene;
            // this.model.rotateY(-Math.PI/2);
            this.model.scale.set(5, 3, 5)
            
        });

        
        // this.model.visible = false;
    }

    activate(){
        
        this.scene.add(this.model);

        let rigidBodyDesc = this.RAPIER.RigidBodyDesc.dynamic()
            // .setRotation(loadParams.rotation)
        // .setRotation(loadParams.rotation.w, loadParams.rotation.x, loadParams.rotation.y, loadParams.rotation.z)
        this.rigidBody = this.world.createRigidBody(rigidBodyDesc);

        this.rigidBody.userData = {
            type: "weapon",
            instance: this
        }

        this.collider =  this.RAPIER.ColliderDesc.capsule(3, 1)
        .setActiveEvents(RAPIER.ActiveEvents.COLLISION_EVENTS);
        this.world.createCollider(this.collider, this.rigidBody);

        this.active = true;
    }

    deactivate(){
        this.active = false;
        this.world.removeCollider(this.rigidBody.collider());
        this.scene.remove(this.model);
        // this.world.removeRigidBody(this.rigidBody);
    }

    updateMeshAndCollider(){
        this.rigidBody.resetForces();
        let {x, y, z} = this.rigidBody.translation();
        let pos = new THREE.Vector3(x, y, z);
        let dir = pos.clone().sub(sceneMiddle).normalize();
        this.rigidBody.addForce(dir.multiplyScalar(-0.5), true);
        this.model.position.set(x, y, z);
    }

    handleCollision(){
        return this.rewardAmount;
    }
}



export { Weapon };