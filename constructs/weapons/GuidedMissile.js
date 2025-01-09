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
            console.log("mouse moved")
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

            const direction = new THREE.Vector3()
            .subVectors(this.target.head.mesh.position, vector)
            .normalize();

            console.log(this.target.head.mesh.position)

            const quaternion = new THREE.Quaternion();
            quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), direction);

            this.rigidBody.setRotation(quaternion, true);
            this.model.quaternion.copy(quaternion);



        }
    }

}

export { GuidedMissile };