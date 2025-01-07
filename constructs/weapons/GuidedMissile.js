import * as THREE from 'three';
import { Weapon } from './Weapon';

class GuidedMissile extends Weapon {
    constructor(scene, RAPIER, world) {
        super(scene, RAPIER, world);
        
        // Missile-specific properties
        this.mouse = new THREE.Vector2();
        this.raycaster = new THREE.Raycaster();
        this.target = null;
        this.isLaunched = false;
        this.launchVelocity = 20;
        
        // Bind methods
        this.handleMouseMove = this.handleMouseMove.bind(this);
        this.handleClick = this.handleClick.bind(this);
        
        // Setup event listeners
        document.addEventListener('mousemove', this.handleMouseMove);
        document.addEventListener('click', this.handleClick);
    }

    handleMouseMove(event) {
        if (!this.active || this.isLaunched) return;
        
        this.mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
        this.mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
    }

    handleClick() {
        if (!this.active || this.isLaunched) return;
        this.launch();
    }

    setTarget(targetMesh) {
        this.target = targetMesh;
    }

    launch() {
        this.isLaunched = true;
        
        if (this.target && this.rigidBody) {
            // Calculate direction to target
            const missilePos = this.rigidBody.translation();
            const targetPos = this.target.position;
            
            const direction = new THREE.Vector3(
                targetPos.x - missilePos.x,
                targetPos.y - missilePos.y,
                targetPos.z - missilePos.z
            ).normalize();

            // Apply initial velocity using Rapier
            const linvel = direction.multiplyScalar(this.launchVelocity);
            this.rigidBody.setLinvel({ x: linvel.x, y: linvel.y, z: linvel.z }, true);
        }
    }

    updateMousePosition(camera) {
        if (!this.active || this.isLaunched) return;

        this.raycaster.setFromCamera(this.mouse, camera);
        const intersects = this.raycaster.intersectObjects(this.scene.children, true);
        
        if (intersects.length > 0) {
            const point = intersects[0].point;
            this.rigidBody.setTranslation({ x: point.x, y: point.y, z: point.z }, true);
            
            // Update rotation to face target if one exists
            if (this.target) {
                const targetPos = this.target.position;
                const direction = new THREE.Vector3()
                    .subVectors(targetPos, point)
                    .normalize();
                
                // Convert direction to quaternion
                const quaternion = new THREE.Quaternion();
                quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), direction);
                
                this.rigidBody.setRotation({
                    x: quaternion.x,
                    y: quaternion.y,
                    z: quaternion.z,
                    w: quaternion.w
                }, true);
            }
        }
    }

    createExplosion() {
        const position = this.model.position;
        const particleCount = 20;
        const particles = new THREE.Group();
        
        for (let i = 0; i < particleCount; i++) {
            const geometry = new THREE.SphereGeometry(0.1);
            const material = new THREE.MeshBasicMaterial({ color: 0xff5500 });
            const particle = new THREE.Mesh(geometry, material);
            
            particle.position.set(
                position.x + (Math.random() - 0.5) * 2,
                position.y + (Math.random() - 0.5) * 2,
                position.z + (Math.random() - 0.5) * 2
            );
            
            particle.userData.velocity = new THREE.Vector3(
                (Math.random() - 0.5) * 2,
                (Math.random() - 0.5) * 2,
                (Math.random() - 0.5) * 2
            );
            
            particles.add(particle);
        }
        
        this.scene.add(particles);
        
        // Remove particles after animation
        setTimeout(() => {
            particles.children.forEach(particle => {
                particle.geometry.dispose();
                particle.material.dispose();
            });
            this.scene.remove(particles);
        }, 1000);
        
        return particles;
    }

    update(camera) {
        if (!this.active || !this.model) return;

        if (!this.isLaunched) {
            // Update position based on mouse
            this.updateMousePosition(camera);
        } else {
            // Use parent class update for physics
            super.update();
            
            // Check for collision with target
            if (this.target) {
                const missilePos = this.rigidBody.translation();
                const targetPos = this.target.position;
                const distance = new THREE.Vector3(
                    missilePos.x - targetPos.x,
                    missilePos.y - targetPos.y,
                    missilePos.z - targetPos.z
                ).length();
                
                if (distance < 2) { // Adjust collision threshold as needed
                    const explosion = this.createExplosion();
                    this.handleCollision();
                    this.deactivate();
                    return explosion;
                }
            }
        }
    }

    // Override deactivate to clean up
    deactivate() {
        super.deactivate();
        this.isLaunched = false;
    }
}

export { GuidedMissile };