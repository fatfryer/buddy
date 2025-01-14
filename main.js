import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import RAPIER from '@dimforge/rapier3d-compat';
import { Avatar } from './constructs/Avatar';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

import {Pane} from 'tweakpane';
import { label, texture } from 'three/tsl';
import { Weapon } from './constructs/weapons/Weapon';
import { WeaponManager } from './constructs/WeaponManager';


async function main() {

  await RAPIER.init();
  let world = new RAPIER.World({ x: 0.0, y: -9.81, z: 0.0 });

  // add renderer
  const renderer = new THREE.WebGLRenderer();
  renderer.setSize( window.innerWidth, window.innerHeight );
  document.body.appendChild( renderer.domElement );

  // init camera
  const camera = new THREE.PerspectiveCamera( 35, window.innerWidth / window.innerHeight, 1, 500 );
  camera.position.set( 0, 0, 100 );
  camera.lookAt( 0, 0, 0 );


  //make the scene
  const scene = new THREE.Scene();
  renderer.render( scene, camera );

  // init ctrls
  const ctrls = new OrbitControls(camera, renderer.domElement);
  ctrls.enableDamping = true;

  // add lighting
  const ambientLight = new THREE.AmbientLight(0xffffff, 1); // Adjust color and intensity
  scene.add(ambientLight);


  //create ground 
  let groundColliderDesc = RAPIER.ColliderDesc.cuboid(200, 0.1, 200)
    .setTranslation(0.0, -6.0, 0.0);
  world.createCollider(groundColliderDesc);

  const floorGeo = new THREE.BoxGeometry(500, 0.1, 500);
  const floorMat = new THREE.MeshLambertMaterial({
    color: 0x1ea112,
  });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.position.set(0.0, -6, 0.0);
  scene.add(floor);

//   // create walls
// // Wall dimensions
// const wallWidth = 400;
// const wallHeight = 200;

// // Create walls and colliders
// const walls = [];
// for (let i = 0; i < 4; i++) {
//   const angle = Math.PI * i / 2; // 0, PI/2, PI, 3*PI/2 for each wall
//   const x = 200 * Math.cos(angle);
//   const z = 200 * Math.sin(angle);

//   // Create a Rigid Body
//   const wallRigidBodyDesc = RAPIER.RigidBodyDesc().kinem 
//       .setTranslation(x, wallHeight / 2, z); 

//   // Rotate the Rigid Body
//   wallRigidBodyDesc.setRotation(new THREE.Quaternion(0, angle + Math.PI / 2, 0)); 

//   const rigidBody = world.createRigidBody(wallRigidBodyDesc);


//   // Create Rapier collider
//   const wallColliderDesc = RAPIER.ColliderDesc.cuboid(wallWidth / 2, wallHeight / 2, 0.1)
//     .setTranslation(x, wallHeight / 2, z);
//   const wallCollider = world.createCollider(wallColliderDesc);

//   // Create Three.js mesh
//   const wallGeo = new THREE.BoxGeometry(wallWidth, wallHeight, 0.1);
//   const wallMat = new THREE.MeshLambertMaterial({ color: 0x808080 }); 
//   const wall = new THREE.Mesh(wallGeo, wallMat);
//   wall.position.set(x, wallHeight / 2, z);
//   wall.rotation.y = angle + Math.PI / 2; // Rotate walls to face inwards
//   scene.add(wall);

//   walls.push({ collider: wallCollider, mesh: wall }); 
// }

  let missileParams = {
    rotation: {
      w: 0.1,
      x: 0.0,
      y: 0.0,
      z: 0.4,
    }
  }

  let avatarParams = {

    head: {
      size: 2.3,
      x: 0.0,
      y: 15.0,
      z: 0.0,
    },
    body: {
      size: 5,
      x: 0.0,
      y: 8.0,
      z: 0.0,
    },
    leftArm: {
      size: 1.6,
      x: -6.0,
      y: 10.0,
      z: 0.0,
    },
    rightArm: {
      size: 1.6,
      x: 6.0,
      y: 10.0,
      z: 0.0,
    },
    leftLeg: {
      size: 1.6,
      x: -4.0,
      y: 3.0,
      z: 0.0,
    },
    rightLeg: {
      size: 1.6,
      x: 4.0,
      y: 3.0,
      z: 0.0,
    }
  }

  let avatar = new Avatar(RAPIER, world, avatarParams, scene);


  const manager = new WeaponManager(scene, RAPIER, world, camera, avatar);

  

  // debug stuff

  const pointsGeo = new THREE.BufferGeometry();
    const pointsMat = new THREE.PointsMaterial({
      size:1,
      vertexColors: true,
    });
    const points = new THREE.Points(pointsGeo, pointsMat);
    scene.add(points);

  function renderDebugView(){
    const {vertices, colors} = world.debugRender();
    pointsGeo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    pointsGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));

  }

  let eventQueue = new RAPIER.EventQueue(true);
  function animate() {
    requestAnimationFrame(animate)
    world.step(eventQueue);

    // collision detection
    eventQueue.drainContactForceEvents( event => {
      let handle1 = event.collider1();
      let handle2 = event.collider2();

      const collider2 = world.getCollider(handle2);
      const collider1 = world.getCollider(handle1);

      const body1 = collider1.parent();
      const body2 = collider2.parent();


      if (body1.userData?.type === 'avatar' && body2.userData?.type === 'weapon' ||
          body1.userData?.type === 'weapon' && body2.userData?.type === 'avatar'){

        const missileRigidBody = body1.userData?.type === 'weapon' ? body1 : body2;
        const avatarRigidBody = body1.userData?.type === 'avatar' ? body1 : body2;

        // TODO: now that we know that it's the avatar and the weapon now what? I don't think we need either of them. 

        manager.handleCollision();

    }

    })

    avatar.update();
    manager.update();  
    ctrls.update();

    // add or remove for debug stuff
    renderDebugView();
  
    renderer.render(scene, camera);

    }
    animate()


}
main()
