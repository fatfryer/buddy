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
        this.rewardAmount = 99;
        this.target = null;
        this.isLaunched = false;
        this.launchVelocity = 20;
        this.mouse = new THREE.Vector3();
        

        // // Setup event listeners
        document.addEventListener('mousemove', (event) => {
            this.mouse.x = event.clientX;
            this.mouse.y = event.clientY;
        });

        document.addEventListener('click', (event) => {
            this.launch();
        });

    }

    setTarget(target){
        this.target = target;
    }

    loadModel(path, loadParams){
        const loader = new GLTFLoader();
    
        loader.load(path, (gltf) => {
            this.model = gltf.scene;
            // this.model.rotateY(-Math.PI/2);
            // this.model.scale.set(5, 3, 5)
            
        });

        
        // this.model.visible = false;
    }

    launch(){
        if (this.active) {
            console.log("LAUNCH THE ROCKETS")
            this.isLaunched = true;

            const missilePos = this.rigidBody.translation();
            const targetPos = this.target.head.mesh.position;

            const direction = new THREE.Vector3()
            .subVectors(targetPos, missilePos)
            .normalize();

            const launchVelocity = 100;
            const linvel = direction.multiplyScalar(launchVelocity);
            this.rigidBody.setLinvel(linvel, true);
        }



    }

    explode(){
        console.log("explosion");
        this.deactivate();
        this.activate();
    }

    activate(){
        if (!this.active){
            this.scene.add(this.model);

            let rigidBodyDesc = this.RAPIER.RigidBodyDesc.dynamic()
            .setGravityScale(0)
                // .setRotation(loadParams.rotation)
            // .setRotation(loadParams.rotation.w, loadParams.rotation.x, loadParams.rotation.y, loadParams.rotation.z)
            this.rigidBody = this.world.createRigidBody(rigidBodyDesc);

            this.rigidBody.userData = {
                type: "weapon",
                instance: this
            }

            this.collider =  this.RAPIER.ColliderDesc.capsule(3, 1)
            .setActiveEvents(RAPIER.ActiveEvents.CONTACT_FORCE_EVENTS);
            this.world.createCollider(this.collider, this.rigidBody);

            this.active = true;


        }
    }

    deactivate(){
        if (this.active){
            this.active = false;
            this.isLaunched = false;
            this.world.removeCollider(this.rigidBody.collider());
            this.scene.remove(this.model);
            this.world.removeRigidBody(this.rigidBody);
        }
    }

    updateMeshAndCollider(){
        this.rigidBody.resetForces();
        let {x, y, z} = this.rigidBody.translation();
        let pos = new THREE.Vector3(x, y, z);
        let dir = pos.clone().sub(sceneMiddle).normalize();
        this.rigidBody.addForce(dir.multiplyScalar(-0.5), true);
        this.model.position.set(x, y, z);
    }

    update(){
        if (this.active){
            this.updateMeshAndCollider();
        }

        if (!this.isLaunched && this.active) {
            const vector = new THREE.Vector3();
            vector.set(
                (this.mouse.x / window.innerWidth) * 2 - 1,
                -(this.mouse.y / window.innerHeight) * 2 + 1,
                0.9
            );
            vector.unproject(this.camera);
            
            this.rigidBody.setTranslation(vector, true);

            

            const up = new THREE.Vector3(0,1,0);
            const matrix = new THREE.Matrix4();
            matrix.lookAt(vector, this.target.head.mesh.position, up);


            let quaternion = new THREE.Quaternion();
            quaternion.setFromRotationMatrix(matrix);

            const adjustment = new THREE.Quaternion();
            adjustment.setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI/2);

            quaternion.multiply(adjustment);

            this.rigidBody.setRotation(quaternion, true);

            // const modelQuaternion = quaternion.clone();
            // const yRotation = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI/2);
            // modelQuaternion.multiply(yRotation);

            this.model.quaternion.copy(quaternion);



        }
    }
}



export { Weapon };