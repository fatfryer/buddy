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
  camera.position.set( 0, 70, 130 );
  camera.lookAt( 0, 0, 0 );


  //make the scene
  const scene = new THREE.Scene();
  renderer.render( scene, camera );

  // init ctrls
  const ctrls = new OrbitControls(camera, renderer.domElement);
  ctrls.enableDamping = true;

  // add lighting
  const ambientLight = new THREE.AmbientLight(0xffffff, 2); // Adjust color and intensity
  scene.add(ambientLight);

  const color = 0xffffff;
  const intensity = 3;
  const light = new THREE.DirectionalLight(color, intensity);
  light.position.set(-1, 4, 4);
  scene.add(light);


  //create ground 
  let groundColliderDesc = RAPIER.ColliderDesc.cuboid(250, 0.1, 250)
    .setTranslation(0.0, 0.0, 0.0);
  world.createCollider(groundColliderDesc);

const gridHelper = new THREE.GridHelper( 300, 80 ); // size, divisions
scene.add( gridHelper );

// Dimensions based on your grid size (500)
const GRID_SIZE = 300;
const WALL_HEIGHT = 200; // Adjust height as needed
const WALL_THICKNESS = 1;

// Create four walls around the grid
// For walls, we'll use cuboid colliders rotated appropriately

// Front wall (Z = GRID_SIZE/2)
let frontWallDesc = RAPIER.ColliderDesc.cuboid(GRID_SIZE/2, WALL_HEIGHT, WALL_THICKNESS)
    .setTranslation(0.0, WALL_HEIGHT, GRID_SIZE/2);
world.createCollider(frontWallDesc);

// Back wall (Z = -GRID_SIZE/2)
let backWallDesc = RAPIER.ColliderDesc.cuboid(GRID_SIZE/2, WALL_HEIGHT, WALL_THICKNESS)
    .setTranslation(0.0, WALL_HEIGHT, -GRID_SIZE/2);
world.createCollider(backWallDesc);

// Left wall (X = -GRID_SIZE/2)
let leftWallDesc = RAPIER.ColliderDesc.cuboid(WALL_THICKNESS, WALL_HEIGHT, GRID_SIZE/2)
    .setTranslation(-GRID_SIZE/2, WALL_HEIGHT, 0.0);
world.createCollider(leftWallDesc);

// Right wall (X = GRID_SIZE/2)
let rightWallDesc = RAPIER.ColliderDesc.cuboid(WALL_THICKNESS, WALL_HEIGHT, GRID_SIZE/2)
    .setTranslation(GRID_SIZE/2, WALL_HEIGHT, 0.0);
world.createCollider(rightWallDesc);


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
      y: 20.0,
      z: 0.0,
    },
    body: {
      size: 5,
      x: 0.0,
      y: 13.0,
      z: 0.0,
    },
    leftArm: {
      size: 1.6,
      x: -6.0,
      y: 15.0,
      z: 0.0,
    },
    rightArm: {
      size: 1.6,
      x: 6.0,
      y: 15.0,
      z: 0.0,
    },
    leftLeg: {
      size: 1.6,
      x: -4.0,
      y: 8.0,
      z: 0.0,
    },
    rightLeg: {
      size: 1.6,
      x: 4.0,
      y: 8.0,
      z: 0.0,
    }
  }

  let avatar = new Avatar(RAPIER, world, avatarParams, scene);


  const manager = new WeaponManager(scene, RAPIER, world, camera, avatar);

  

  // debug stuff

  // const pointsGeo = new THREE.BufferGeometry();
  //   const pointsMat = new THREE.PointsMaterial({
  //     size:1,
  //     vertexColors: true,
  //   });
  //   const points = new THREE.Points(pointsGeo, pointsMat);
  //   scene.add(points);

  // function renderDebugView(){
  //   const {vertices, colors} = world.debugRender();
  //   pointsGeo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  //   pointsGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  // }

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
    // renderDebugView();
  
    renderer.render(scene, camera);

    }
    animate()

    function handleWindowResize () {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    }
    window.addEventListener('resize', handleWindowResize, false);

    


}
main()
