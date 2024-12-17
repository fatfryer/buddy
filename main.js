import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import RAPIER from 'https://cdn.skypack.dev/@dimforge/rapier3d-compat';
import { getAvatar } from './getAvatar';

import {Pane} from 'https://cdn.jsdelivr.net/npm/tweakpane@4.0.5/dist/tweakpane.min.js';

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

  // add rotating circle
  const circle = new THREE.BoxGeometry(5, 5, 5);
  const material = new THREE.MeshPhongMaterial({color: 0x44aa88});
  const sphere = new THREE.Mesh(circle, material)
  scene.add( sphere );

  // add lighting
  const color = 0xFFFFFF;
  const intensity = 3;
  const light = new THREE.DirectionalLight(color, intensity);
  light.position.set(-1, 2, 4);
  scene.add(light);

  //create ground 
  let groundColliderDesc = RAPIER.ColliderDesc.cuboid(5.0, 0.1, 5.0)
    .setTranslation(0.0, -5.0, 0.0);
  world.createCollider(groundColliderDesc);

  const floorGeo = new THREE.BoxGeometry(50, 0.1, 50, 5, 1, 5);
  const floorMat = new THREE.MeshLambertMaterial({
    color: 0xffffff,
  });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.position.set(0.0, -6, 0.0);
  floor.receiveShadow = true;
  scene.add(floor);

  // Create the avatar
  const avatar = await getAvatar(RAPIER, world);
  console.log(avatar)
  console.log(avatar.head)

  // Add meshes to the scene
  scene.add(avatar.head.mesh);
  scene.add(avatar.body.mesh);
  scene.add(avatar.leftArm.mesh);
  scene.add(avatar.rightArm.mesh);
  scene.add(avatar.leftLeg.mesh);
  scene.add(avatar.rightLeg.mesh);

  renderer.render( scene, camera );

  // messing around with pane stuff
  const pane = new Pane();
  const title = {title: "string"}
  pane.addBinding(title, 'title');

  function render(time) {
      world.step()
      time *= 0.001;  // convert time to seconds
    
      sphere.rotation.x = time;
      sphere.rotation.y = time;

      avatar.update();
    
      renderer.render(scene, camera);
      ctrls.update();
    
      requestAnimationFrame(render);
      //console.log(title)
    }
  requestAnimationFrame(render);
}
main()