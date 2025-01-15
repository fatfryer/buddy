import * as THREE from 'three';
import RAPIER from '@dimforge/rapier3d-compat';
import { Pane } from 'tweakpane';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const sceneMiddle = new THREE.Vector3(0, 0, 0);


class Weapon {
    constructor(scene, RAPIER, world, camera, target, params) {
        this.model = null;
        this.scene = scene;
        this.RAPIER = RAPIER;
        this.camera = camera;
        this.world = world;
        this.rigidBody = null;
        this.active = false;
        this.rewardAmount = 99;
        this.isLaunched = false;
        this.launchVelocity = 100;
        this.mouse = new THREE.Vector3();
        this.target = target;
        this.soundPath = null;
        this.scale = null;
        this. angVel = new THREE.Vector3(0, 0, 0)

        this.loadParams(params);



        // // Setup event listeners
        document.addEventListener('mousemove', (event) => {
            this.mouse.x = event.clientX;
            this.mouse.y = event.clientY;
        });

        document.addEventListener('click', (event) => {
            this.launch();
        });

    }

    loadParams(params) {
        this.rewardAmount = params?.rewardAmount || this.rewardAmount; 
        this.launchVelocity = params?.launchVelocity || this.launchVelocity;
        if (params.soundPath) {
            this.sound = new Audio(params.soundPath);
        }
        this.scale = params?.scale || this.scale;
        this.angVel = params?.angVel || this.scale;

        

    }

    loadModel(path){
        return new Promise((resolve) => {
            const loader = new GLTFLoader();
            loader.load(path, (gltf) => {
                this.model = gltf.scene;
                // this.model.scale.set(4, 2, 4)
                // console.log(this.scale)


                if (this.scale) {
                    this.model.scale.set(this.scale.x, this.scale.y, this.scale.z)
                }
                resolve(this.model);
            });
        });
        
    }

    launch(){
        if (this.active) {
            this.isLaunched = true;

            const missilePos = this.rigidBody.translation();
            const targetPos = this.target.head.mesh.position;

            const direction = new THREE.Vector3()
            .subVectors(targetPos, missilePos)
            .normalize();

            const linvel = direction.multiplyScalar(this.launchVelocity);
            this.rigidBody.setLinvel(linvel, true);

            const angvel = new THREE.Vector3(this.angVel.x, this.angVel.y, this.angVel.z)
            this.rigidBody.setAngvel(angvel)
        }



    }

    explode(){
        this.sound.currentTime = 0;
        this.sound.play();
        this.deactivate();
        this.activate();
    }

    activate(){
        if (!this.active){
            this.scene.add(this.model);

            const vector = new THREE.Vector3();
            vector.set(
                (this.mouse.x / window.innerWidth) * 2 - 1,
                -(this.mouse.y / window.innerHeight) * 2 + 1,
                0.9
            );
            vector.unproject(this.camera);

            const up = new THREE.Vector3(0,1,0);
            const matrix = new THREE.Matrix4();
            matrix.lookAt(vector, this.target.head.mesh.position, up);


            let quaternion = new THREE.Quaternion();
            quaternion.setFromRotationMatrix(matrix);

            const adjustment = new THREE.Quaternion();
            adjustment.setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI/2);

            quaternion.multiply(adjustment);
            
            let rigidBodyDesc = this.RAPIER.RigidBodyDesc.dynamic()
            .setGravityScale(0)
            .setTranslation(vector.x, vector.y, vector.z)
            .setRotation(quaternion)
                // .setRotation(loadParams.rotation)
            // .setRotation(loadParams.rotation.w, loadParams.rotation.x, loadParams.rotation.y, loadParams.rotation.z)
            this.rigidBody = this.world.createRigidBody(rigidBodyDesc);

            this.rigidBody.userData = {
                type: "weapon",
                instance: this
            }

            this.collider =  this.RAPIER.ColliderDesc.capsule(3, 1)
            .setActiveEvents(RAPIER.ActiveEvents.CONTACT_FORCE_EVENTS)
            .setRestitution(1);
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
        

        this.model.setRotationFromQuaternion(this.rigidBody.rotation());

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


            this.model.rotation.y = -Math.PI/2;

            this.model.quaternion.copy(quaternion);



        }


    }
}



export { Weapon };