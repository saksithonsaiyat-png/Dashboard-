import * as THREE from 'three';

let sharedGrad3 = null;
function getToonGrad3() {
  if (!sharedGrad3) {
    // 3-step stylized toon ramp for rich light, midtone, and deep shadow
    const data = new Uint8Array([
      82, 82, 92, 255,
      172, 172, 178, 255,
      255, 255, 255, 255,
    ]);
    sharedGrad3 = new THREE.DataTexture(data, 3, 1);
    sharedGrad3.minFilter = sharedGrad3.magFilter = THREE.NearestFilter;
    sharedGrad3.needsUpdate = true;
  }
  return sharedGrad3;
}

export function toonMat(color, map = null, extra = {}) {
  const opts = { color, gradientMap: getToonGrad3(), ...extra };
  if (map) opts.map = map;
  return new THREE.MeshToonMaterial(opts);
}

/**
 * Gradient Sky Dome with Sun Disc & Atmospheric Glow (hidden in ND Pass).
 */
export function createSkyDome(scene, { top = '#2b7de9', horizon = '#b9e2ff', sunColor = '#fff2b2', sunSize = 0.7 } = {}) {
  const uniforms = {
    uTop: { value: new THREE.Color(top) },
    uHor: { value: new THREE.Color(horizon) },
    uSunCol: { value: new THREE.Color(sunColor) },
    uSunDir: { value: new THREE.Vector3(0.45, 0.35, -0.82).normalize() },
    uSunSize: { value: sunSize },
  };
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(115, 28, 18),
    new THREE.ShaderMaterial({
      uniforms, side: THREE.BackSide, depthWrite: false,
      vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `
        uniform vec3 uTop, uHor, uSunCol, uSunDir; uniform float uSunSize; varying vec3 vD;
        void main(){
          float h = clamp(vD.y * 1.4 + 0.08, 0.0, 1.0);
          vec3 col = mix(uHor, uTop, pow(h, 0.65));
          float d = dot(normalize(vD), normalize(uSunDir));
          if (uSunSize > 0.01) {
            col += uSunCol * smoothstep(1.0 - uSunSize * 0.022, 1.0 - uSunSize * 0.005, d);
            col += uSunCol * 0.32 * pow(max(0.0, d), 16.0);
          }
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    })
  );
  mesh.userData.isSky = true;
  scene.add(mesh);
  return { mesh, uniforms };
}

/**
 * Fluffy 3D Toon Clouds (marked isCloud so Ink Pass keeps them soft and clean).
 */
export function createCloudCluster(parent, count = 8, spreadX = 36, y = 11, z = -22) {
  const group = new THREE.Group();
  const mat = toonMat('#ffffff');
  const clouds = [];
  for (let i = 0; i < count; i++) {
    const cg = new THREE.Group();
    const parts = [
      [0, 0, 0, 1.35], [-1.1, -0.2, 0.1, 0.95], [1.15, -0.15, -0.1, 1.05], [0.35, 0.55, 0.1, 0.9],
    ];
    for (const [px, py, pz, r] of parts) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), mat);
      m.position.set(px, py, pz);
      m.scale.set(1.25, 0.78, 0.85);
      m.userData.isCloud = true;
      cg.add(m);
    }
    const baseX = ((i / count) - 0.5) * spreadX * 2;
    cg.position.set(baseX, y + (i % 3) * 1.6, z - (i % 4) * 4.5);
    cg.scale.setScalar(0.85 + (i % 3) * 0.35);
    group.add(cg);
    clouds.push({ cg, baseX, speed: 0.008 + (i % 3) * 0.004 });
  }
  parent.add(group);
  return {
    group,
    update(f) {
      for (const c of clouds) {
        const span = spreadX * 2;
        c.cg.position.x = ((((c.baseX + f * c.speed) + spreadX) % span) + span) % span - spreadX;
      }
    },
  };
}

/**
 * Multi-puff stylized 3D tree with organic silhouette (replaces plain cones).
 */
export function createStylizedTree(parent, x, z, { scale = 1, leafColor = '#468a3d', trunkColor = '#6b4428' } = {}) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.scale.setScalar(scale);

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 1.9, 8), toonMat(trunkColor));
  trunk.position.y = 0.95; trunk.castShadow = true; trunk.receiveShadow = true;
  g.add(trunk);

  const lMat = toonMat(leafColor);
  const puffs = [[0, 2.55, 0, 1.05], [-0.68, 2.05, 0.25, 0.78], [0.72, 2.12, -0.18, 0.82], [0.1, 2.15, 0.65, 0.72]];
  for (const [px, py, pz, r] of puffs) {
    const p = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), lMat);
    p.position.set(px, py, pz);
    p.castShadow = true; p.receiveShadow = true;
    g.add(p);
  }
  parent.add(g);
  return g;
}

/**
 * Animated Stylized 3D Water Surface with flowing wave stripes.
 */
export function createWaterSurface(parent, w = 24, d = 24, y = 0.05, { deepColor = '#1e78b8', foamColor = '#b8e8ff' } = {}) {
  const uniforms = {
    uTime: { value: 0 },
    uDeep: { value: new THREE.Color(deepColor) },
    uFoam: { value: new THREE.Color(foamColor) },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms, transparent: true,
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      uniform float uTime; uniform vec3 uDeep, uFoam; varying vec2 vUv;
      void main(){
        float w1 = sin(vUv.x * 26.0 + uTime * 2.2 + sin(vUv.y * 14.0) * 1.5);
        float w2 = cos(vUv.y * 22.0 - uTime * 1.6);
        float glint = smoothstep(0.62, 0.92, (w1 + w2) * 0.5);
        vec3 col = mix(uDeep, uFoam, glint * 0.42);
        gl_FragColor = vec4(col, 0.88);
      }
    `,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = y;
  mesh.userData.hideInNd = true;
  parent.add(mesh);
  return { mesh, update(t) { uniforms.uTime.value = t; } };
}

/**
 * Ready-made 3D Cross-Section Cutaway Stage (for "ที่แท้ก็เพราะ..." mechanism explanations).
 */
export function createCrossSectionBox(parent, x, y, z, { width = 5.4, depth = 3.2, soilHeight = 1.6, topColor = '#5da649', soilColor = '#7c5134' } = {}) {
  const g = new THREE.Group();
  g.position.set(x, y, z);

  const soil = new THREE.Mesh(new THREE.BoxGeometry(width, soilHeight, depth), toonMat(soilColor));
  soil.position.y = soilHeight * 0.5;
  soil.castShadow = true; soil.receiveShadow = true;
  g.add(soil);

  const turf = new THREE.Mesh(new THREE.BoxGeometry(width + 0.08, 0.22, depth + 0.08), toonMat(topColor));
  turf.position.y = soilHeight + 0.11;
  turf.castShadow = true; turf.receiveShadow = true;
  g.add(turf);

  parent.add(g);
  return g;
}
