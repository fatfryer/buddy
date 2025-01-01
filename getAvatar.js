import * as THREE from "three";

const sceneMiddle = new THREE.Vector3(0, 0, 0);
const bodySize = 0.5;
const memberSize = 0.1;
const headSize = 0.2

async function getAvatar(RAPIER, world) {
  const head = await getBall(RAPIER, world, headSize);
  const body = await getBall(RAPIER, world, bodySize);
  const leftArm = await getBall(RAPIER, world, memberSize);
  const rightArm = await getBall(RAPIER, world, memberSize);
  const leftLeg = await getBall(RAPIER, world, memberSize);
  const rightLeg = await getBall(RAPIER, world, memberSize);

  // offsets
  let xOff = 0.5;
  let yoff = 0.5;
  let zoff = 0;

  // Initial positions (adjust as needed)
  head.rigid.setTranslation([0, bodySize + headSize, 0]);
  body.rigid.setTranslation([0, bodySize / 2, 0]);
  leftArm.rigid.setTranslation([-bodySize / 2, bodySize / 2, 0]);
  rightArm.rigid.setTranslation([bodySize / 2, bodySize / 2, 0]);
  leftLeg.rigid.setTranslation([-bodySize / 4, 0, 0]);
  rightLeg.rigid.setTranslation([bodySize / 4, 0, 0]);

  // Translate meshes to match rigid body positions
  head.mesh.position.set(0, bodySize + headSize, 0);
  body.mesh.position.set(0, bodySize / 2, 0);
  leftArm.mesh.position.set(-bodySize / 2, bodySize / 2, 0);
  rightArm.mesh.position.set(bodySize / 2, bodySize / 2, 0);
  leftLeg.mesh.position.set(-bodySize / 4, 0, 0);
  rightLeg.mesh.position.set(bodySize / 4, 0, 0);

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