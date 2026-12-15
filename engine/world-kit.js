import * as THREE from 'three';

export function toonMat(color, map = null, extra = {}) {
  const cleanExtra = { ...extra };
  delete cleanExtra.gradientMap;
  const opts = {
    color,
    roughness: 0.84,
    metalness: 0.04,
    ...cleanExtra,
  };
  if (map) opts.map = map;
  return new THREE.MeshStandardMaterial(opts);
}

/**
 * Reference-Grade 3-Stop Atmospheric Sky Dome with Creamy-White Horizon Haze Band.
 * Melts distant patchwork terrain smoothly into the sky (zero hard flat cutoffs!).
 */
export function createSkyDome(
  scene,
  {
    top = '#0b5fd6',
    mid = '#52a8f5',
    horizon = '#f4f1e4',
    sunColor = '#fff0b8',
    sunDir = [0.36, 0.28, -0.89],
    sunSize = 1.0,
    hazeBand = 0.22,
  } = {}
) {
  const uniforms = {
    uTop: { value: new THREE.Color(top) },
    uMid: { value: new THREE.Color(mid) },
    uHor: { value: new THREE.Color(horizon) },
    uSunCol: { value: new THREE.Color(sunColor) },
    uSunDir: { value: new THREE.Vector3(sunDir[0], sunDir[1], sunDir[2]).normalize() },
    uSunSize: { value: sunSize },
    uHazeBand: { value: hazeBand },
  };

  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(260, 32, 24),
    new THREE.ShaderMaterial({
      uniforms,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      vertexShader: /* glsl */ `
        varying vec3 vDir;
        void main() {
          vDir = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uTop, uMid, uHor, uSunCol, uSunDir;
        uniform float uSunSize, uHazeBand;
        varying vec3 vDir;
        void main() {
          vec3 d = normalize(vDir);
          float y = d.y;

          // Rich cobalt-blue zenith -> crisp pastel mid-sky -> luminous creamy-white horizon band!
          float h = clamp(y * 1.95, 0.0, 1.0);
          vec3 col = mix(uHor, uMid, smoothstep(0.02, 0.34, h));
          col = mix(col, uTop, smoothstep(0.28, 0.92, h));

          // Extra glowing warm atmospheric horizon haze ribbon right along y = 0
          float band = exp(-abs(y) * 9.5) * uHazeBand;
          col = mix(col, uHor * 1.06, clamp(band, 0.0, 0.65));

          // Visible glowing sun disc + atmospheric scatter
          float sDot = max(0.0, dot(d, normalize(uSunDir)));
          if (uSunSize > 0.01) {
            col += uSunCol * 0.18 * pow(sDot, 6.0) * min(uSunSize, 1.4);
            col += uSunCol * 0.45 * pow(sDot, 36.0) * min(uSunSize, 1.4);
            float disc = smoothstep(1.0 - uSunSize * 0.0042, 1.0 - uSunSize * 0.0014, sDot);
            col = mix(col, uSunCol * 1.38, disc);
          }

          // Smooth ground-side blend to horizon color (prevents dark band under high-altitude terrain!)
          col = mix(uHor * 0.92, col, smoothstep(-0.18, 0.01, y));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    })
  );
  mesh.userData.isSky = true;
  mesh.userData.hideInNd = true;
  scene.add(mesh);
  return { mesh, uniforms };
}

/**
 * Crisp 2-Step Cel-Shaded 3D Clouds (bright sunlit white tops + clean soft blue-gray undersides)
 */
export function createCloudCluster(parent, count = 14, spreadX = 40, y = 11.5, z = -42) {
  const group = new THREE.Group();
  const uniforms = {
    uSunDir: { value: new THREE.Vector3(0.36, 0.65, 0.55).normalize() },
    uTopColor: { value: new THREE.Color('#ffffff') },
    uBotColor: { value: new THREE.Color('#b6cce6') },
  };

  const mat = new THREE.ShaderMaterial({
    uniforms,
    fog: false,
    vertexShader: /* glsl */ `
      varying vec3 vWorldNormal;
      void main() {
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uSunDir, uTopColor, uBotColor;
      varying vec3 vWorldNormal;
      void main() {
        vec3 n = normalize(vWorldNormal);
        float up = n.y * 0.5 + 0.5;
        float sunLit = max(0.0, dot(n, normalize(uSunDir)));
        float shade = clamp(up * 0.65 + sunLit * 0.40, 0.0, 1.0);
        // Clean 2-step cel-shaded light/shadow separation!
        float cel = smoothstep(0.46, 0.58, shade);
        vec3 col = mix(uBotColor, uTopColor, cel);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });

  const clouds = [];
  for (let i = 0; i < count; i++) {
    const cg = new THREE.Group();
    const parts = [
      [0, 0.12, 0, 1.65],
      [-1.48, -0.22, 0.15, 1.22],
      [1.55, -0.18, -0.12, 1.28],
      [-0.55, 0.72, 0.12, 1.12],
      [0.65, 0.62, -0.08, 1.15],
      [2.40, -0.35, 0.05, 0.88],
    ];
    for (const [px, py, pz, r] of parts) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), mat);
      m.position.set(px, py, pz);
      m.scale.set(1.32, 0.70, 0.86);
      m.userData.isCloud = true;
      m.userData.hideInNd = true;
      cg.add(m);
    }

    const baseX = ((i / count) - 0.5) * spreadX * 2;
    const cy = y + (i % 3) * 2.4 - 1.2;
    const cz = z - (i % 4) * 6.5;
    cg.position.set(baseX, cy, cz);
    cg.scale.setScalar(1.05 + (i % 3) * 0.35);
    group.add(cg);
    clouds.push({ cg, baseX, speed: 0.012 + (i % 3) * 0.005 });
  }

  parent.add(group);
  return {
    group,
    uniforms,
    update(f, anchorX = 0) {
      group.position.x = anchorX;
      const span = spreadX * 2;
      for (const c of clouds) {
        c.cg.position.x = ((((c.baseX + f * c.speed) + spreadX) % span) + span) % span - spreadX;
      }
    },
  };
}

export function createStylizedTree(parent, x, z, { scale = 1, leafColor = '#3f8a3c', trunkColor = '#6b4428' } = {}) {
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
        vec3 col = mix(uDeep, uFoam, glint * 0.45);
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
