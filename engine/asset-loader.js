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

const TRANSLUCENT_NAME_RE = /(prop|blade|rotor|disc|blur|glass|window|windshield|canopy|lens)/i;

function configureMaterials(root, { castShadow = true, receiveShadow = true, isSkinned = false } = {}) {
  root.traverse((o) => {
    if (!o.isMesh) return;
    if (isSkinned || o.isSkinnedMesh) {
      o.frustumCulled = false;
    }

    const mats = Array.isArray(o.material) ? o.material : [o.material];
    let skipOutline = TRANSLUCENT_NAME_RE.test(o.name || '');

    for (const m of mats) {
      if (!m) continue;
      const matName = m.name || '';
      const isGlassOrProp = skipOutline || TRANSLUCENT_NAME_RE.test(matName) || (m.transparent && m.opacity < 0.92);

      if (m.isMeshStandardMaterial) {
        m.envMapIntensity = 0.65;
      }

      if (isGlassOrProp) {
        // Keep translucent propeller blur discs & cockpit glass smooth and 100% outline-free!
        skipOutline = true;
        o.castShadow = false;
        o.receiveShadow = false;
        m.depthWrite = false;
      } else if ((m.transparent || m.alphaTest > 0) && m.map) {
        // Foliage / palm fronds: crisp alpha-tested cutout shadows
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

    if (skipOutline) {
      o.userData.hideInNd = true;
      o.userData.noInk = true;
    } else {
      o.castShadow = castShadow;
      o.receiveShadow = receiveShadow;
    }
  });
}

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
  let entry = null;

  try {
    if (cache.has(url)) {
      entry = cache.get(url);
    } else {
      const gltf = await gltfLoader.loadAsync(url);
      entry = { scene: gltf.scene, animations: gltf.animations || [] };
      cache.set(url, entry);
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

  let hasSkinned = false;
  entry.scene.traverse((o) => { if (o.isSkinnedMesh) hasSkinned = true; });

  const baseScene = hasSkinned ? SkeletonUtils.clone(entry.scene) : entry.scene.clone(true);

  if (hasSkinned && entry.animations.length > 0) {
    const mixer = new THREE.AnimationMixer(baseScene);
    const clip = entry.animations.find((c) => /idle|stand/i.test(c.name)) || entry.animations[0];
    mixer.clipAction(clip).play();
    mixer.setTime(0);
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

  configureMaterials(baseScene, { castShadow, receiveShadow, isSkinned: hasSkinned });

  wrapper.position.set(pos[0], pos[1], pos[2]);
  wrapper.rotation.y = rotY;
  return wrapper;
}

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
    }
  } catch (err) {
    console.warn(`[V8 Character] โหลดตัวละครไม่ได้ (${url}):`, err?.message || err);
    return { group: rig, inner, clips: [], clipNames: [], setAnim() {} };
  }

  const model = SkeletonUtils.clone(entry.scene);
  const clips = entry.animations;
  const mixer = new THREE.AnimationMixer(model);

  const nonTPose = clips.filter((c) => !/t[\s_-]?pose|bind/i.test(c.name));
  const defaultClip = nonTPose.find((c) => /idle|stand|breath/i.test(c.name)) || nonTPose[0] || clips[0] || null;

  let currentClip = null;
  if (defaultClip) {
    mixer.clipAction(defaultClip).play();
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
      const action = mixer.clipAction(chosen);
      action.reset();
      action.setLoop(loop ? THREE.LoopRepeat : THREE.LoopOnce, Infinity);
      action.clampWhenFinished = !loop;
      action.play();
      currentClip = chosen;
    }
    const dur = Math.max(chosen.duration, 0.01);
    const t = loop
      ? (((timeSec * speed) % dur) + dur) % dur
      : Math.min(Math.max(timeSec * speed, 0), dur);
    mixer.setTime(t);
  }

  return { group: rig, inner, model, mixer, clips, clipNames: clips.map((c) => c.name), setAnim };
}
