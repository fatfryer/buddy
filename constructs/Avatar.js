import * as THREE from "three";
import wazowskiTextureUrl from "../textures/wazowski.png";

const sceneMiddle = new THREE.Vector3(0, 0, 0);
const bodySize = 5;
const memberSize = 1;
const headSize = 2

// interface AvatarParams {

//   head: {
//     size: number;
//     x: number;
//     y: number;
//     z: number;
//   };

//   body: {
//     size: number;
//     x: number;
//     y: number;
//     z: number;
//   };

//   leftArm: {
//     size: number;
//     x: number;
//     y: number;
//     z: number;
//   };

//   rightArm: {
//     size: number;
//     x: number;
//     y: number;
//     z: number;
//   };

//   leftLeg: {
//     size: number;
//     x: number;
//     y: number;
//     z: number;
//   };

//   rightLeg: {
//     size: number;
//     x: number;
//     y: number;
//     z: number;
//   };
// }

class Avatar {
  headParams;
  bodyParams;
  leftArmParams;
  rightArmParams;
  leftLegParams;
  rightLegParams;

  head;
  body;
  leftArm;
  rightArm;
  leftLeg;
  rightLeg;

  headJoint;
  leftArmJoint;
  rightArmJoint;
  leftLegJoint;
  rightLegJoint;
  
// static async create(RAPIER, world, avatarParams) {
//     const avatar = new Avatar(RAPIER, world, avatarParams);
//     await avatar.initBalls(RAPIER, world);
//     return avatar;
//     }

  constructor(RAPIER, world, avatarParams, scene) {
    this.headParams = avatarParams.head;
    this.bodyParams = avatarParams.body;
    this.leftArmParams = avatarParams.leftArm;
    this.rightArmParams = avatarParams.rightArm;
    this.leftLegParams = avatarParams.leftLeg;
    this.rightLegParams = avatarParams.rightLeg;

    this.initBalls(RAPIER, world, scene);

    this.headJointParams = RAPIER.JointData.spherical({ x: 0.0, y: -this.headParams.size, z: 0.0 }, { x: 0.0, y: bodySize, z: 0.0 });
  };


  async initBalls(RAPIER, world, scene) {

    this.head = await getBall(RAPIER, world, this.headParams.size, this.headParams.x, this.headParams.y, this.headParams.z);
    this.body = await getBall(RAPIER, world, this.bodyParams.size, this.bodyParams.x, this.bodyParams.y, this.bodyParams.z);
    this.leftArm = await getBall(RAPIER, world, this.leftArmParams.size, this.leftArmParams.x, this.leftArmParams.y, this.leftArmParams.z);
    this.rightArm = await getBall(RAPIER, world, this.rightArmParams.size, this.rightArmParams.x, this.rightArmParams.y, this.rightArmParams.z);
    this.leftLeg = await getBall(RAPIER, world, this.leftLegParams.size, this.leftLegParams.x, this.leftLegParams.y, this.leftLegParams.z);
    this.rightLeg = await getBall(RAPIER, world, this.rightLegParams.size, this.rightLegParams.x, this.rightLegParams.y, this.rightLegParams.z);

    this.head.rigid.userData = {
      type: "avatar",
      instance: this
    }

    this.body.rigid.userData = {
      type: "avatar",
      instance: this
    }

    this.leftArm.rigid.userData = {
      type: "avatar",
      instance: this
    }

    this.rightArm.rigid.userData = {
      type: "avatar",
      instance: this
    }

    this.leftLeg.rigid.userData = {
      type: "avatar",
      instance: this
    }

    scene.add(this.head.mesh);
    scene.add(this.body.mesh);
    scene.add(this.leftArm.mesh);
    scene.add(this.rightArm.mesh)
    scene.add(this.leftLeg.mesh);
    scene.add(this.rightLeg.mesh);

      let paramsHead = RAPIER.JointData.spherical(
    { x: 0, y: -2, z: 0 },
    { x: 0, y: 5, z: 0 });
  let joint = world.createImpulseJoint(paramsHead, this.head.rigid, this.body.rigid, true);

  let paramsleftArm = RAPIER.JointData.spherical(
    { x: 1, y: -1, z: 0 },   // anchor on body (left side)
    { x: -5, y: 3, z: 0 }     // anchor on arm
);
  let jointleftArm = world.createImpulseJoint(paramsleftArm, this.leftArm.rigid, this.body.rigid, true);

  let paramsRightArm = RAPIER.JointData.spherical(
    { x: -1, y: -1, z: 0 },
    { x: 5, y: 3, z: 0 });
  let jointRightArm = world.createImpulseJoint(paramsRightArm, this.rightArm.rigid, this.body.rigid, true);

  let paramsLeftLeg = RAPIER.JointData.spherical(
    { x: 1, y: 1, z: 0 },
    { x: -3, y: -5, z: 0 });
  let jointLeftLeg = world.createImpulseJoint(paramsLeftLeg, this.leftLeg.rigid, this.body.rigid, true);

  let paramsRightLeg = RAPIER.JointData.spherical(
    { x: -1, y: 1, z: 0 },
    { x: 3, y: -5, z: 0 });
  let jointRightLeg = world.createImpulseJoint(paramsRightLeg, this.rightLeg.rigid, this.body.rigid, true);
  }

 update() {
    this.head.update();
    this.body.update();
    this.leftArm.update();
    this.rightArm.update();
    this.leftLeg.update();
    this.rightLeg.update();

    // // Synchronize mesh positions with rigid body positions
    // this.head.mesh.position.copy(this.head.rigid.translation());
    // this.body.mesh.position.copy(this.body.rigid.translation());
    // this.leftArm.mesh.position.copy(this.leftArm.rigid.translation());
    // this.rightArm.mesh.position.copy(this.rightArm.rigid.translation());
    // this.leftLeg.mesh.position.copy(this.leftLeg.rigid.translation());
    // this.rightLeg.mesh.position.copy(this.rightLeg.rigid.translation());
    
  }

}

async function getBall(RAPIER, world, bodySize, x, y, z, density = 0.1) {
    let rigidBodyDesc = RAPIER.RigidBodyDesc.dynamic()
    .setTranslation(x, y, z);
    
    let rigid = world.createRigidBody(rigidBodyDesc)

    let colliderDesc = RAPIER.ColliderDesc.ball(bodySize).setDensity(density);
    world.createCollider(colliderDesc, rigid);

    const geometry = new THREE.SphereGeometry(bodySize, 30, 15);

    const TextureLoader = new THREE.TextureLoader();
    const texture = TextureLoader.load(wazowskiTextureUrl);
    
    const material = new THREE.MeshPhongMaterial({
        map: texture,
        color: 0x44aa88
    })
    const mesh = new THREE.Mesh(geometry, material);

    function update () {
        rigid.resetForces(true); 
        let { x, y, z } = rigid.translation();
        let pos = new THREE.Vector3(x, y, z);
        let dir = pos.clone().sub(sceneMiddle).normalize();
        rigid.addForce(dir.multiplyScalar(-0.5), true);

        // 1. Get rotation
        const rotation = rigid.rotation();
       // 2. Create the quaternion
        const quaternion = new THREE.Quaternion(rotation.x, rotation.y, rotation.z, rotation.w);
      // 3. Set the rotation to the mesh
        mesh.quaternion.copy(quaternion)
        
        mesh.position.set(x, y, z);
    }
    return { mesh, rigid, update };
}

export { Avatar };
