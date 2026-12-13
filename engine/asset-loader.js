import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

const dracoLoader = new DRACOLoader();
dracoLoader.setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/libs/draco/gltf/');
dracoLoader.preload();

const gltfLoader = new GLTFLoader();
gltfLoader.setDRACOLoader(dracoLoader);
gltfLoader.setMeshoptDecoder(MeshoptDecoder);

const cache = new Map();

export async function loadGlbModel(
  url,
  {
    targetHeight = 1.6,
    targetLength = null,
    pos = [0, 0, 0],
    rotY = 0,
    castShadow = true,
    receiveShadow = true,
    fallback = null,
  } = {}
) {
  let baseScene = null;

  try {
    if (cache.has(url)) {
      baseScene = cache.get(url).clone(true);
    } else {
      const gltf = await gltfLoader.loadAsync(url);
      cache.set(url, gltf.scene);
      baseScene = gltf.scene.clone(true);
    }
  } catch (err) {
    console.warn(`[V8 AssetLoader] โหลดไฟล์ไม่ได้ (${url}) -> ใช้โมเดลสำรอง:`, err?.message || err);
    if (typeof fallback === 'function') {
      const fb = fallback();
      fb.position.set(pos[0], pos[1], pos[2]);
      fb.rotation.y = rotY;
      return fb;
    }
    return new THREE.Group();
  }

  const wrapper = new THREE.Group();
  wrapper.add(baseScene);

  baseScene.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(baseScene);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  let scale = 1;
  if (typeof targetLength === 'number' && targetLength > 0) {
    const maxHoriz = Math.max(size.x, size.z, 1e-4);
    scale = targetLength / maxHoriz;
  } else if (size.y > 1e-4) {
    scale = targetHeight / size.y;
  }

  baseScene.scale.setScalar(scale);
  baseScene.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);

  baseScene.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = castShadow;
    o.receiveShadow = receiveShadow;

    const mats = Array.isArray(o.material) ? o.material : [o.material];
    for (const m of mats) {
      if (!m) continue;
      if (m.isMeshStandardMaterial) {
        m.envMapIntensity = 0.55;
      }
      // Enable crisp shadow casting for alpha-textured foliage (.glb tree leaves)
      if ((m.transparent || m.alphaTest > 0) && m.map) {
        m.alphaTest = Math.max(m.alphaTest || 0, 0.35);
        m.transparent = false;
        m.side = THREE.DoubleSide;
        if (castShadow && !o.customDepthMaterial) {
          o.customDepthMaterial = new THREE.MeshDepthMaterial({
            depthPacking: THREE.RGBADepthPacking,
            map: m.map,
            alphaTest: 0.35,
          });
        }
      }
    }
  });

  wrapper.position.set(pos[0], pos[1], pos[2]);
  wrapper.rotation.y = rotY;
  return wrapper;
}
