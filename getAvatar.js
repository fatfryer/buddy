import * as THREE from "three";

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

// class Avatar {
//   headParams;
//   bodyParams;
//   leftArmParams;
//   rightArmParams;
//   leftLegParams;
//   rightLegParams;

//   head;
//   body;
//   leftArm;
//   rightArm;
//   leftLeg;
//   rightLeg;

//   headJoint;
//   leftArmJoint;
//   rightArmJoint;
//   leftLegJoint;
//   rightLegJoint;

//   constructor(RAPIER, world, avatarParams: AvatarParams) {
//     this.headParams = avatarParams.head;
//     this.bodyParams = avatarParams.body;
//     this.leftArmParams = avatarParams.leftArm;
//     this.rightArmParams = avatarParams.rightArm;
//     this.leftLegParams = avatarParams.leftLeg;
//     this.rightLegParams = avatarParams.rightLeg;

//     this.initBalls(RAPIER, world);


//     this.headJoint = RAPIER.JointData.spherical({ x: 0.0, y: -this.headParams.size, z: 0.0 }, { x: 0.0, y: bodySize, z: 0.0 });
//   };

//   initBalls(RAPIER, world) {

//     this.head = getBall(RAPIER, world, this.headParams.size, this.headParams.x, this.headParams.y, this.headParams.z);
//     this.body = getBall(RAPIER, world, this.bodyParams.size, this.bodyParams.x, this.bodyParams.y, this.bodyParams.z);
//     this.leftArm = getBall(RAPIER, world, this.leftArmParams.size, this.leftArmParams.x, this.leftArmParams.y, this.leftArmParams.z);
//     this.rightArm = getBall(RAPIER, world, this.rightArmParams.size, this.rightArmParams.x, this.rightArmParams.y, this.rightArmParams.z);
//     this.leftLeg = getBall(RAPIER, world, this.leftLegParams.size, this.leftLegParams.x, this.leftLegParams.y, this.leftLegParams.z);
//     this.rightLeg = getBall(RAPIER, world, this.rightLegParams.size, this.rightLegParams.x, this.rightLegParams.y, this.rightLegParams.z);
//   }

//  update() {
//     this.head.update();
//     this.body.update();
//     this.leftArm.update();
//     this.rightArm.update();
//     this.leftLeg.update();
//     this.rightLeg.update();

//     // // Synchronize mesh positions with rigid body positions
//     // this.head.mesh.position.copy(this.head.rigid.translation());
//     // this.body.mesh.position.copy(this.body.rigid.translation());
//     // this.leftArm.mesh.position.copy(this.leftArm.rigid.translation());
//     // this.rightArm.mesh.position.copy(this.rightArm.rigid.translation());
//     // this.leftLeg.mesh.position.copy(this.leftLeg.rigid.translation());
//     // this.rightLeg.mesh.position.copy(this.rightLeg.rigid.translation());
    
//   }

// }

async function getAvatar(RAPIER, world) {
  const head = await getBall(RAPIER, world, headSize, 0, 15, 0);
  const body = await getBall(RAPIER, world, bodySize, 0, 5, 0);
  const leftArm = await getBall(RAPIER, world, memberSize, 0, 0, 0);
  const rightArm = await getBall(RAPIER, world, memberSize, 0, 0, 0);
  const leftLeg = await getBall(RAPIER, world, memberSize, 0, 0, 0);
  const rightLeg = await getBall(RAPIER, world, memberSize, 0, 0, 0);

  // // Translate meshes to match rigid body positions
  // head.mesh.position.set(0, bodySize + headSize, 0);
  // body.mesh.position.set(0, bodySize / 2, 0);
  // leftArm.mesh.position.set(-bodySize / 2, bodySize / 2, 0);
  // rightArm.mesh.position.set(bodySize / 2, bodySize / 2, 0);
  // leftLeg.mesh.position.set(-bodySize / 4, 0, 0);
  // rightLeg.mesh.position.set(bodySize / 4, 0, 0);

  // Create joints
  let headJointParams = RAPIER.JointData.spherical({ x: 0.0, y: 0.0, z: 0.0 }, { x: 0.0, y: bodySize, z: 0.0 });
  let headJoint = world.createImpulseJoint(headJointParams, head.rigid, body.rigid, true);

  let leftArmJointParams = RAPIER.JointData.spherical({ x: 0.0, y: 0.0, z: 0.0 }, { x: -bodySize / 2, y: bodySize / 2, z: 0.0 });
  let leftArmJoint = world.createImpulseJoint(leftArmJointParams, leftArm.rigid, body.rigid, true);

  let rightArmJointParams = RAPIER.JointData.spherical({ x: 0.0, y: 0.0, z: 0.0 }, { x: bodySize / 2, y: bodySize / 2, z: 0.0 });
  let rightArmJoint = world.createImpulseJoint(rightArmJointParams, rightArm.rigid, body.rigid, true);

  let leftLegJointParams = RAPIER.JointData.spherical({ x: 0.0, y: 0.0, z: 0.0 }, { x: -bodySize / 4, y: 0.0, z: 0.0 });
  let leftLegJoint = world.createImpulseJoint(leftLegJointParams, leftLeg.rigid, body.rigid, true);

  let rightLegJointParams = RAPIER.JointData.spherical({ x: 0.0, y: 0.0, z: 0.0 }, { x: bodySize / 4, y: 0.0, z: 0.0 });
  let rightLegJoint = world.createImpulseJoint(rightLegJointParams, rightLeg.rigid, body.rigid, true);

  // Update function
  const update = () => {
    head.update();
    body.update();
    leftArm.update();
    rightArm.update();
    leftLeg.update();
    rightLeg.update();

    // Synchronize mesh positions with rigid body positions
    head.mesh.position.copy(head.rigid.translation());
    body.mesh.position.copy(body.rigid.translation());
    leftArm.mesh.position.copy(leftArm.rigid.translation());
    rightArm.mesh.position.copy(rightArm.rigid.translation());
    leftLeg.mesh.position.copy(leftLeg.rigid.translation());
    rightLeg.mesh.position.copy(rightLeg.rigid.translation());
  };

  // Return avatar object
  return {
    head,
    body,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    update,
  };
}

async function getBall(RAPIER, world, bodySize, x, y, z, density = 0.1) {
    let rigidBodyDesc = RAPIER.RigidBodyDesc.dynamic()
    .setTranslation(x, y, z);
    
    let rigid = world.createRigidBody(rigidBodyDesc)

    let colliderDesc = RAPIER.ColliderDesc.ball(bodySize).setDensity(density);
    world.createCollider(colliderDesc, rigid);

    const geometry = new THREE.SphereGeometry(bodySize, 30, 15);
    
    const material = new THREE.MeshStandardMaterial({
        color: 0x00ff00,
        flatShading: true
    })
    const mesh = new THREE.Mesh(geometry, material);

    function update () {
        rigid.resetForces(true); 
        let { x, y, z } = rigid.translation();
        let pos = new THREE.Vector3(x, y, z);
        let dir = pos.clone().sub(sceneMiddle).normalize();
        rigid.addForce(dir.multiplyScalar(-0.5), true);
        mesh.position.set(x, y, z);
    }
    return { mesh, rigid, update };
}

async function getBallTest(RAPIER, world){
  let ball = await getBall(RAPIER, world, 5);

   // Initial positions (adjust as needed)
  //  ball.rigid.setTranslation([0, bodySize + headSize, 0]);
 
  //  // Translate meshes to match rigid body positions
  //  ball.mesh.position.set(0, bodySize + headSize, 0);

   console.log("ballrigid test")
   console.log(ball.rigid);

   return { mesh: ball.mesh, rigid: ball.rigid, update: ball.update };
}

export { getAvatar, getBall, getBallTest };