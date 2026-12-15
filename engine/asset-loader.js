import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

const dracoLoader = new DRACOLoader();
dracoLoader.setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/libs/draco/gltf/');
dracoLoader.preload();

const gltfLoader = new GLTFLoader();
gltfLoader.setDRACOLoader(dracoLoader);
gltfLoader.setMeshoptDecoder(MeshoptDecoder);

const cache = new Map();
const animCache = new Map();

function configureMaterials(root, { castShadow = true, receiveShadow = true, isSkinned = false } = {}) {
  root.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = castShadow;
    o.receiveShadow = receiveShadow;
    if (isSkinned || o.isSkinnedMesh) {
      // Prevent SkinnedMesh body parts from disappearing near camera edges
      o.frustumCulled = false;
    }

    const mats = Array.isArray(o.material) ? o.material : [o.material];
    for (const m of mats) {
      if (!m) continue;
      if (m.isMeshStandardMaterial) {
        m.envMapIntensity = 0.65;
      }
      if ((m.transparent || m.alphaTest > 0) && m.map) {
        m.alphaTest = Math.max(m.alphaTest || 0, 0.35);
        m.transparent = false;
        m.side = THREE.DoubleSide;
        if (castShadow && !o.customDepthMaterial && !o.isSkinnedMesh) {
          o.customDepthMaterial = new THREE.MeshDepthMaterial({
            depthPacking: THREE.RGBADepthPacking,
            map: m.map,
            alphaTest: 0.35,
          });
        }
      }
    }
  });
}

/**
 * Load static Draco/Meshopt-compressed .glb prop with auto scaling & floor grounding (y=0).
 */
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

  configureMaterials(baseScene, { castShadow, receiveShadow, isSkinned: false });

  wrapper.position.set(pos[0], pos[1], pos[2]);
  wrapper.rotation.y = rotY;
  return wrapper;
}

/**
 * Load a Rigged & Animated 3D Character (.glb) with SkeletonUtils cloning
 * and deterministic frame-exact AnimationMixer scrubbing (perfect for 30fps MP4 Export!).
 */
export async function loadAnimatedCharacter(
  url,
  {
    targetHeight = 1.72,
    rotY = 0,
    castShadow = true,
    receiveShadow = true,
  } = {}
) {
  const rig = new THREE.Group();
  const inner = new THREE.Group();
  inner.rotation.y = rotY;
  rig.add(inner);

  let entry = null;
  try {
    if (animCache.has(url)) {
      entry = animCache.get(url);
    } else {
      const gltf = await gltfLoader.loadAsync(url);
      entry = { scene: gltf.scene, animations: gltf.animations || [] };
      animCache.set(url, entry);
      console.log(`[V8 Character] Loaded ${url} | Clips:`, entry.animations.map((a) => a.name));
    }
  } catch (err) {
    console.warn(`[V8 Character] โหลดตัวละครไม่ได้ (${url}):`, err?.message || err);
    return {
      group: rig,
      inner,
      clips: [],
      clipNames: [],
      setAnim() {},
    };
  }

  const model = SkeletonUtils.clone(entry.scene);
  const clips = entry.animations;
  const mixer = new THREE.AnimationMixer(model);

  // Pick a clean default non-TPose clip before measuring bounding box
  const nonTPose = clips.filter((c) => !/t[\s_-]?pose|bind/i.test(c.name));
  const defaultClip = nonTPose.find((c) => /idle|stand|breath/i.test(c.name)) || nonTPose[0] || clips[0] || null;

  let currentClip = null;
  let currentAction = null;

  if (defaultClip) {
    currentAction = mixer.clipAction(defaultClip);
    currentAction.play();
    mixer.setTime(0);
    currentClip = defaultClip;
  }

  model.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(model);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  const scale = size.y > 1e-4 ? targetHeight / size.y : 1;
  model.scale.setScalar(scale);
  model.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);
  inner.add(model);

  configureMaterials(model, { castShadow, receiveShadow, isSkinned: true });

  function pickClip(hints = []) {
    if (!clips.length) return null;
    const list = Array.isArray(hints) ? hints : [hints];
    for (const h of list) {
      const key = String(h).toLowerCase();
      const found = clips.find((c) => c.name.toLowerCase().includes(key));
      if (found) return found;
    }
    return defaultClip;
  }

  function setAnim(hints, timeSec, { speed = 1.0, loop = true } = {}) {
    const chosen = pickClip(hints);
    if (!chosen) return;
    if (chosen !== currentClip) {
      mixer.stopAllAction();
      currentAction = mixer.clipAction(chosen);
      currentAction.reset();
      currentAction.setLoop(loop ? THREE.LoopRepeat : THREE.LoopOnce, Infinity);
      currentAction.clampWhenFinished = !loop;
      currentAction.play();
      currentClip = chosen;
    }
    const dur = Math.max(chosen.duration, 0.01);
    const t = loop
      ? (((timeSec * speed) % dur) + dur) % dur
      : Math.min(Math.max(timeSec * speed, 0), dur);
    mixer.setTime(t);
  }

  return {
    group: rig,
    inner,
    model,
    mixer,
    clips,
    clipNames: clips.map((c) => c.name),
    setAnim,
  };
}
