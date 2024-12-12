import * as THREE from 'three';

const renderer = new THREE.WebGLRenderer();
renderer.setSize( window.innerWidth, window.innerHeight );
document.body.appendChild( renderer.domElement );

const camera = new THREE.PerspectiveCamera( 35, window.innerWidth / window.innerHeight, 1, 500 );
camera.position.set( 0, 0, 100 );
camera.lookAt( 0, 0, 0 );

const scene = new THREE.Scene();

const circle = new THREE.BoxGeometry(5, 5, 5);
const material = new THREE.MeshPhongMaterial({color: 0x44aa88});

const sphere = new THREE.Mesh(circle, material)


scene.add( sphere );

const color = 0xFFFFFF;
const intensity = 3;
const light = new THREE.DirectionalLight(color, intensity);
light.position.set(-1, 2, 4);
scene.add(light);

renderer.render( scene, camera );

function render(time) {
    time *= 0.001;  // convert time to seconds
   
    sphere.rotation.x = time;
    sphere.rotation.y = time;
   
    renderer.render(scene, camera);
   
    requestAnimationFrame(render);
  }
  requestAnimationFrame(render);