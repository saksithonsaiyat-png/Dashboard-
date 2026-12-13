import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const loader = new GLTFLoader();
const cache = new Map();

/**
 * Optional .glb 3D model loader with automatic height scaling, floor grounding, and shadow setup.
 */
export async function loadGlbModel(url, { targetHeight = 1.6, pos = [0, 0, 0], rotY = 0, castShadow = true, receiveShadow = true } = {}) {
  let baseScene;
  if (cache.has(url)) {
    baseScene = cache.get(url).clone(true);
  } else {
    const gltf = await loader.loadAsync(url);
    cache.set(url, gltf.scene);
    baseScene = gltf.scene.clone(true);
  }

  const wrapper = new THREE.Group();
  wrapper.add(baseScene);

  // Auto-scale to targetHeight and sit cleanly on Y = 0
  const box = new THREE.Box3().setFromObject(baseScene);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  const scale = size.y > 1e-4 ? targetHeight / size.y : 1;
  baseScene.scale.setScalar(scale);
  baseScene.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);

  baseScene.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = castShadow;
      o.receiveShadow = receiveShadow;
    }
  });

  wrapper.position.set(pos[0], pos[1], pos[2]);
  wrapper.rotation.y = rotY;
  return wrapper;
}
