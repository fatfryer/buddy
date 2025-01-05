import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import RAPIER from '@dimforge/rapier3d-compat';
import { Avatar } from './avatar';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

import {Pane} from 'tweakpane';
import { texture } from 'three/tsl';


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
  let groundColliderDesc = RAPIER.ColliderDesc.cuboid(50, 0.1, 50)
    .setTranslation(0.0, -6.0, 0.0);
  world.createCollider(groundColliderDesc);

  const floorGeo = new THREE.BoxGeometry(50, 0.1, 50);
  const floorMat = new THREE.MeshLambertMaterial({
    color: 0xffffff,
  });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.position.set(0.0, -6, 0.0);
  scene.add(floor);

  // const avatar = await getAvatar(RAPIER, world);

  const loader = new GLTFLoader();
  loader.load('./models/nuke.glb', (gltf) => {
    scene.add(gltf.scene);
  })


  // // scene.add(avatar.head.mesh);
  // // scene.add(avatar.body.mesh);
  // scene.add(avatar.leftArm.mesh);
  // scene.add(avatar.rightArm.mesh);
  // scene.add(avatar.leftLeg.mesh);
  // scene.add(avatar.rightLeg.mesh);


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


//   let aball = await getBall(RAPIER, world, 2, 0.0, 15.0, 0.0);
//   let ball = await getBall(RAPIER, world, 5, 0.0, 8.0, 0.0);
//   let leftArm = await getBall(RAPIER, world, 1.2, -6.0, 10.0, 0.0);
//   let rightArm = await getBall(RAPIER, world, 1.2, 6.0, 10.0, 0.0);
//   let leftLeg = await getBall(RAPIER, world, 1.2, -4.0, 3.0, 0.0);
//   let rightLeg = await getBall(RAPIER, world, 1.2, 4.0, 3.0, 0.0);


//   scene.add(aball.mesh);
//   scene.add(ball.mesh);
//   scene.add(leftArm.mesh);
//   scene.add(rightArm.mesh)
//   scene.add(leftLeg.mesh);
//   scene.add(rightLeg.mesh);

//   let params = RAPIER.JointData.spherical(
//     { x: 0, y: -2, z: 0 },
//     { x: 0, y: 5, z: 0 });
//   let joint = world.createImpulseJoint(params, aball.rigid, ball.rigid, true);

//   let paramsleftArm = RAPIER.JointData.spherical(
//     { x: 6, y: -2, z: 0 },   // anchor on body (left side)
//     { x: 0, y: 0, z: 0 }     // anchor on arm
// );
//   let jointleftArm = world.createImpulseJoint(params, ball.rigid, leftArm.rigid, true);

//   let paramsRightArm = RAPIER.JointData.spherical(
//     { x: 0, y: 0, z: 0 },
//     { x: 0, y: 0, z: 0 });
//   let jointRightArm = world.createImpulseJoint(params, ball.rigid, rightArm.rigid, true);

//   let paramsLeftLeg = RAPIER.JointData.spherical(
//     { x: 0, y: 0, z: 0 },
//     { x: 2, y: 0, z: 0 });
//   let jointLeftLeg = world.createImpulseJoint(params, leftLeg.rigid, ball.rigid, true);

//   let paramsRightLeg = RAPIER.JointData.spherical(
//     { x: 5, y: 5, z: 0 },
//     { x: -2, y: 0, z: 0 });
//   let jointRightLeg = world.createImpulseJoint(params, rightLeg.rigid, ball.rigid, true);

  // console.log(joint);

  // const avatar = new Avatar(RAPIER, world);



  /////

  renderer.render( scene, camera );

  // const ball = await getBall(RAPIER, world, 2);
  // scene.add(ball.mesh)

  // const balltest = await getBallTest(RAPIER, world);
  // scene.add(balltest.mesh)


  // messing around with pane stuff
  const pane = new Pane();
  const title = {title: "string"}
  pane.addBinding(title, 'title');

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
  

  function animate() {
    requestAnimationFrame(animate)


    world.step()

    // avatar.update();
    // ball.update();
    // balltest.update();
    // ball.update();
    // aball.update();
    // leftArm.update();
    // rightArm.update();
    // leftLeg.update();
    // rightLeg.update();
    avatar.update();
  
    ctrls.update();
    renderDebugView();
  
    renderer.render(scene, camera);

    }
    animate()


}
main()
