import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import RAPIER from '@dimforge/rapier3d-compat';
import { Avatar } from './constructs/Avatar';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

import {Pane} from 'tweakpane';
import { label, texture } from 'three/tsl';
import { Weapon } from './constructs/weapons/Weapon';
import { WeaponManager } from './constructs/WeaponManager';


// init physics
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

  // init ctrls
  const ctrls = new OrbitControls(camera, renderer.domElement);
  ctrls.enableDamping = true;

  //make the scene
  const scene = new THREE.Scene();

  // add lighting
  const ambientLight = new THREE.AmbientLight(0xffffff, 1); // Adjust color and intensity
  scene.add(ambientLight);


  //create ground 
  let groundColliderDesc = RAPIER.ColliderDesc.cuboid(500, 0.1, 500)
    .setTranslation(0.0, -6.0, 0.0);
  world.createCollider(groundColliderDesc);

  const floorGeo = new THREE.BoxGeometry(500, 0.1, 500);
  const floorMat = new THREE.MeshLambertMaterial({
    color: 0x1ea112,
  });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.position.set(0.0, -6, 0.0);
  scene.add(floor);

  // const avatar = await getAvatar(RAPIER, world);

  // const loader = new GLTFLoader();
  // loader.load('./models/nuke.glb', (gltf) => {
  //   scene.add(gltf.scene);
  // })
  let missileParams = {
    rotation: {
      w: 0.1,
      x: 0.0,
      y: 0.0,
      z: 0.4,
    }
  }

  // const missile = new Weapon(scene, RAPIER, world);
  // missile.loadModel('./models/nuke.glb', missileParams);



  //////


  // for adding some texture on the ball
  // const texture = new THREE.TextureLoader().load('./textures/uvgrid01.png');
  // const material = new THREE.MeshStandardMaterial({
  //   map:texture,
  // });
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

  // const missile = new Weapon(scene, RAPIER, world, camera);
  // missile.loadModel('./models/nuke.glb', missileParams);
  // missile.setTarget(avatar);

  // BELOW IS REALLY IMPORTANT, IT WILL BRING THE MISSILE MODEL FOR THE ABOVE CODE INTO THE RENDER.
  // don't forget the update function 
  // missile.activate();

  // missile.deactivate();

  const vector = new THREE.Vector3();
  

  



  /////

  renderer.render( scene, camera );

  // const pane = new Pane();
  // const params = {
  //   Money: 0,
  // }
  // pane.addBinding(params, 'Money', {
  //   readonly: true,
  // });

  // const btn = pane.addButton({
  //   title: 'Nah',
  //   label: 'Deactivate'});

  //   btn.on('click', () => {
  //     missile.deactivate();
  //   });

  //   const btn2 = pane.addButton({
  //     title:'Yah',
  //     label: 'Activate'});

  //   btn2.on('click', () => {
  //     missile.activate();
  //   });

  //   pane.containerElem_.addEventListener('click', (event) => {
  //     event.stopPropagation();
  //   }
  //   );
  const manager = new WeaponManager(scene, RAPIER, world, camera);



  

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
  const sceneMiddle = new THREE.Vector3(0, 0, 0);

  let eventQueue = new RAPIER.EventQueue(true);
  

  const lock = true;
  function animate() {
    requestAnimationFrame(animate)


    world.step(eventQueue);
    // eventQueue.drainCollisionEvents( (handle1, handle2, started) => {

    //   const collider2 = world.getCollider(handle2);
    //   const collider1 = world.getCollider(handle1);

    //   const body1 = collider1.parent();
    //   const body2 = collider2.parent();

    //   if (body1.userData?.type === 'avatar' && body2.userData?.type === 'weapon' ||
    //       body1.userData?.type === 'weapon' && body2.userData?.type === 'avatar'){

    //     const missileRigidBody = body1.userData?.type === 'weapon' ? body1 : body2;
    //     const avatarRigidBody = body1.userData?.type === 'avatar' ? body1 : body2;

    //     const missile = missileRigidBody.userData.instance;
    //     const avatar = avatarRigidBody.userData.instance;

    //     console.log("where is the collision")

    //     missile.explode();
    //     params.Money += missile.rewardAmount;



    //   }

    // })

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

        const missile = missileRigidBody.userData.instance;
        const avatar = avatarRigidBody.userData.instance;


        missile.explode();
        params.Money += missile.rewardAmount;

    }

    })

    avatar.update();
    manager.update();
    // missile.update(camera);
  
    ctrls.update();
    renderDebugView();
  
    renderer.render(scene, camera);

    }
    animate()


}
main()
