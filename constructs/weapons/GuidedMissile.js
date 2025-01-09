import * as THREE from 'three';
import { Weapon } from './Weapon';

class GuidedMissile extends Weapon {
    constructor(scene, RAPIER, world, camera) {
        super(scene, RAPIER, world, camera);
        
        // Missile-specific properties
        this.mouse = new THREE.Vector3();
        this.target = null;
        this.isLaunched = false;
        this.launchVelocity = 20;
        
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

    launch(){
        console.log("LAUNCH THE ROCKETS")
        this.isLaunched = true;

    }

    explode(){
    
    }

    update(){
        this.updateMeshAndCollider();

        if (!this.isLaunched) {
            console.log("we are attaching to the mouse")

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
        else{
            console.log("we are flying")

            const missilePos = this.rigidBody.translation();
            const distance = new THREE.Vector3(
                missilePos.x - this.target.head.mesh.position.x,
                missilePos.y - this.target.head.mesh.position.y,
                missilePos.z - this.target.head.mesh.position.z
            ).length();
            
            if (distance < 2){
                console.log("TOO CLOSE! HERE COMES THE BOOM")
                this.explode();
            }
            this.isLaunched = false;
        }
    }

}

export { GuidedMissile };