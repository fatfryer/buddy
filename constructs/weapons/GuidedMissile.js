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
        this.rewardAmount = 99;
        
        // // Setup event listeners
        document.addEventListener('mousemove', (event) => {
            this.mouse.x = event.clientX;
            this.mouse.y = event.clientY;
        });

        document.addEventListener('click', (event) => {
            this.launch();
        });

        // this.pane = new Pane();
        // this.pane.addBinding({})
        

    }

    setTarget(target){
        this.target = target;
    }

    launch(){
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

    explode(){
        console.log("explosion");
        this.createExplosionParticles();


    
    }

    createExplosionParticles() {
    }

    update(){
        this.updateMeshAndCollider();

        if (!this.isLaunched) {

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

export { GuidedMissile };